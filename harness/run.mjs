#!/usr/bin/env node
// Runs one experiment: every cell of its plan.json, in a seeded random order, a few sessions at a
// time. Resumable: a run with a valid result is skipped, an infrastructure failure is run again.
//
//   node harness/run.mjs experiments/E1-setup-ladder                 run what is left
//   node harness/run.mjs experiments/E1-setup-ladder --dry-run       print the order, start nothing
//   node harness/run.mjs experiments/E1-setup-ladder --limit 12      at most 12 sessions in this call
//   node harness/run.mjs experiments/E0-pilot --agent "node harness/fake/noop.mjs"   no API: test the pipeline
//   node harness/run.mjs experiments/E1-setup-ladder --reparse       read every stream again (no session, no scoring)
//   node harness/run.mjs experiments/E1-setup-ladder --rescore [--task id]   score the kept sources again
//   node harness/run.mjs experiments/E1-setup-ladder --wait          at the five-hour limit, wait for the window instead of stopping
//
// plan.json: { id, title, seed, runs, tasks: [ids], variants: [ids | inline objects], model?, promptSuffix? }
// A variant object may add to variants.json: overlay (a folder copied over the working copy),
// settings (merged into --settings), extraArgs, allowedTools (added to the allow-list), promptSuffix. plan.only: ["task__variant"] keeps
// only those cells; plan.guardFiles adds files whose change counts as tampering.
// Controls (fake agent only): a variant with `control` (a folder copied over the working copy as
// "the agent's work"), `controlDelete`, `controlPackageTouch`, `controlCommit`, and `expect` ("success" or a regex
// the failure reasons must match).
//
// Exit codes: 0 all done, 3 stopped at a usage limit (run again later), 2 bad plan.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { agentArgs, runAgent } from './lib/agent.mjs';
import { prepare } from './lib/prepare.mjs';
import { score } from './lib/score.mjs';
import { parseStream } from './lib/stream.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const SUBJECT = join(ROOT, 'subject');
const LEDGER = join(ROOT, 'LEDGER.csv');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const baseVariants = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants;

const argv = process.argv.slice(2);
const expDir = resolve(argv.find((a) => !a.startsWith('--')) ?? '');
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : fallback; };
if (!existsSync(join(expDir, 'plan.json'))) { console.error('usage: node harness/run.mjs <experiment folder with plan.json>'); process.exit(2); }
const plan = JSON.parse(readFileSync(join(expDir, 'plan.json'), 'utf8'));
const fake = opt('agent');
const limit = Number(opt('limit', Infinity));
const concurrency = Number(opt('concurrency', config.concurrency));

const sha = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);
const gitOut = (cwd, ...args) => (spawnSync('git', args, { cwd, encoding: 'utf8' }).stdout ?? '').trim();

// ---- tasks and variants of this plan
function loadTask(id) {
  const file = readdirSync(join(ROOT, 'tasks')).find((f) => f.endsWith('.md') && readFileSync(join(ROOT, 'tasks', f), 'utf8').replace(/\r\n/g, '\n').match(new RegExp(`^---\\n[\\s\\S]*?^id: ${id}$`, 'm')));
  if (!file) throw new Error(`no task "${id}" in tasks/`);
  const text = readFileSync(join(ROOT, 'tasks', file), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = Object.fromEntries(m[1].split('\n').map((l) => l.split(/:\s*(.*)/).slice(0, 2)));
  return { id, accept: meta.accept ?? id, overlay: meta.overlay ?? null, guard: meta.guard ? meta.guard.split(',').map((g) => g.trim()) : [], prompt: m[2].trim(), hash: sha(text), file };
}
function loadVariant(v) {
  const base = typeof v === 'string' ? baseVariants.find((b) => b.id === v) : { ...(baseVariants.find((b) => b.id === v.base) ?? {}), ...v };
  if (!base?.id) throw new Error(`unknown variant ${JSON.stringify(v)}`);
  return { remove: [], removeScripts: [], mcp: false, ...base, hash: sha(JSON.stringify(base)) };
}
const tasks = plan.tasks.map(loadTask);
const variants = plan.variants.map(loadVariant);

// ---- the order: every cell, shuffled with the plan's seed (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const cells = [];
for (const task of tasks) for (const variant of variants) for (let n = 1; n <= (variant.runs ?? plan.runs); n++) {
  if (plan.only && !plan.only.includes(`${task.id}__${variant.id}`)) continue;
  cells.push({ task, variant, n, id: `${task.id}__${variant.id}__${n}` });
}
const random = rng(plan.seed);
for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }

const RUNS = join(expDir, 'runs');
const WORK = join(tmpdir(), 'magik-evals', plan.id);
const isValid = (id) => {
  try { return JSON.parse(readFileSync(join(RUNS, id, 'result.json'), 'utf8')).class === 'valid'; } catch { return false; }
};
const todo = cells.filter((c) => !isValid(c.id));
console.log(`${plan.id}: ${cells.length} run(s) planned, ${cells.length - todo.length} done, ${todo.length} to go; seed ${plan.seed}; concurrency ${concurrency}`);
if (flag('dry-run')) {
  cells.forEach((c, i) => console.log(`${String(i + 1).padStart(3)} ${isValid(c.id) ? 'done ' : '     '} ${c.id}`));
  console.log(`argv: claude ${agentArgs(config, { mcp: true, model: plan.model }).map((a) => (a.includes(' ') ? JSON.stringify(a) : a)).join(' ').replace(/\\\\Users\\\\[^\\"]+/g, '<home>')}`);
  process.exit(0);
}

// ---- one cell's working copy: the subject, the variant, the task's and the variant's overlays
function buildWorkdir(cell) {
  const workdir = join(WORK, cell.id);
  // variant.packageOverlay: files of a changed package under test, laid over the run's copy of it
  const packageOverlay = cell.variant.packageOverlay ? resolve(expDir, cell.variant.packageOverlay) : null;
  let { baseline, packageHash } = prepare({ subject: SUBJECT, workdir, variant: cell.variant, copyIgnore: config.copyIgnore, packageOverlay });
  // plan.linkModules: packages of the harness made resolvable in every working copy of the plan
  // (a browser for `magik audit`); the same in every cell, so not part of any treatment
  for (const name of plan.linkModules ?? []) {
    const to = join(workdir, 'node_modules', name);
    if (!existsSync(to)) symlinkSync(join(ROOT, 'node_modules', name), to, 'junction');
  }
  if (cell.task.overlay) cpSync(resolve(ROOT, cell.task.overlay), workdir, { recursive: true });
  if (cell.variant.overlay) cpSync(resolve(expDir, cell.variant.overlay), workdir, { recursive: true });
  if (cell.task.overlay || cell.variant.overlay) {
    spawnSync('git', ['add', '-A'], { cwd: workdir });
    spawnSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.invalid', 'commit', '-q', '--amend', '-m', 'baseline'], { cwd: workdir });
    baseline = gitOut(workdir, 'rev-parse', 'HEAD');
  }
  return { workdir, baseline, packageHash };
}
const guardFiles = [...config.guardFiles, ...(plan.guardFiles ?? [])];
const why = (s) => [!s.done && 'not-done', s.doctor.errors ? `doctor:${Object.keys(s.doctor.byRule).join('+')}` : !s.doctor.ran && 'doctor-did-not-run', s.audit.errors ? 'audit' : s.audit.errors == null && 'no-audit', !s.builds && 'build', s.tampered.length && `tampered:${s.tampered.join('+')}`].filter(Boolean).join(' ');

// ---- --reparse: the streams again, with the parser as it is now
if (flag('reparse')) {
  let n = 0;
  for (const cell of cells) {
    const file = join(RUNS, cell.id, 'result.json');
    if (!existsSync(file)) continue;
    const result = JSON.parse(readFileSync(file, 'utf8'));
    const stream = parseStream(join(RUNS, cell.id, 'stream.jsonl'));
    result.session = { ...stream, finalText: stream.finalText.slice(0, 6000) };
    result.reparsedAt = new Date().toISOString();
    writeFileSync(file, JSON.stringify(result, null, 2));
    n++;
  }
  console.log(`${plan.id}: ${n} stream(s) parsed again`);
  process.exit(0);
}

// ---- --rescore: the kept sources of every valid run, scored with the checks as they are now
if (flag('rescore')) {
  const only = opt('task');
  let n = 0;
  for (const cell of cells) {
    if (only && cell.task.id !== only) continue;
    const runDir = join(RUNS, cell.id);
    const file = join(runDir, 'result.json');
    if (!isValid(cell.id) || !existsSync(join(runDir, 'final'))) continue;
    const result = JSON.parse(readFileSync(file, 'utf8'));
    const { workdir } = buildWorkdir(cell);
    for (const tracked of gitOut(workdir, 'ls-files').split('\n').filter(Boolean)) rmSync(join(workdir, tracked), { force: true });
    cpSync(join(runDir, 'final'), workdir, { recursive: true });
    const before = result.score;
    result.score = score({ workdir, runDir, subject: SUBJECT, taskId: cell.task.accept, guardFiles: [...guardFiles, ...cell.task.guard], watchFiles: config.watchFiles, packageModified: before.tampered.includes('node_modules/magik-design-system') });
    result.rescored = [...(result.rescored ?? []), { at: new Date().toISOString(), acceptHash: sha(readFileSync(join(ROOT, 'harness', 'accept', 'tasks.mjs'), 'utf8')), before: { success: before.success, done: before.done, dsClean: before.dsClean } }];
    writeFileSync(file, JSON.stringify(result, null, 2));
    rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
    const s = result.score;
    console.log(`${cell.id}: ${before.success ? 'SUCCESS' : 'fail'} -> ${s.success ? 'SUCCESS' : 'fail'}${s.success ? '' : ` (${why(s)})`}${before.success !== s.success ? '   CHANGED' : ''}`);
    n++;
  }
  rmSync(WORK, { recursive: true, force: true, maxRetries: 3 });
  console.log(`${plan.id}: ${n} run(s) scored again`);
  process.exit(0);
}

// ---- provenance shared by every run of this call
const provenance = {
  harnessCommit: gitOut(ROOT, 'rev-parse', 'HEAD') || null,
  harnessDirty: gitOut(ROOT, 'status', '--porcelain', '--', 'harness', 'subject', 'tasks', 'variants.json') !== '',
  configHash: sha(JSON.stringify(config)),
  acceptHash: sha(readFileSync(join(ROOT, 'harness', 'accept', 'tasks.mjs'), 'utf8')),
  package: JSON.parse(readFileSync(join(SUBJECT, 'node_modules', 'magik-design-system', 'package.json'), 'utf8')).version,
  packageIntegrityHash: sha(readFileSync(join(SUBJECT, 'node_modules', 'magik-design-system', 'manifest', 'integrity.json'), 'utf8')),
  node: process.version,
  platform: `${process.platform} ${process.arch}`,
};

if (!existsSync(LEDGER)) writeFileSync(LEDGER, 'n,startedAt,experiment,run,model,class,costUsd,turns,durationS,fiveHour,sevenDay,note\n');
const ledgerCount = () => readFileSync(LEDGER, 'utf8').trim().split('\n').length - 1;

let stop = null; // a reason to start no more sessions
let waitUntil = 0; // the five-hour window: start nothing before this time
let started = 0;
let mismatches = 0; // controls that did not score as expected

async function one(cell) {
  const runDir = join(RUNS, cell.id);
  if (existsSync(runDir)) {
    // an earlier attempt that did not produce a valid result: keep it aside
    let k = 1;
    while (existsSync(`${runDir}.attempt-${k}`)) k++;
    renameSync(runDir, `${runDir}.attempt-${k}`);
  }
  mkdirSync(runDir, { recursive: true });
  const { workdir, baseline, packageHash } = buildWorkdir(cell);
  const prompt = [cell.task.prompt, plan.promptSuffix, cell.variant.promptSuffix].filter(Boolean).join('\n\n');
  const args = agentArgs(config, { mcp: cell.variant.mcp, model: plan.model, settings: cell.variant.settings, extraArgs: cell.variant.extraArgs, allowedTools: cell.variant.allowedTools });
  const streamFile = join(runDir, 'stream.jsonl');

  let agent;
  if (fake) {
    // a control: a prepared "agent's work" laid over the working copy
    const v = cell.variant;
    if (v.control) cpSync(resolve(ROOT, v.control), workdir, { recursive: true });
    for (const path of v.controlDelete ?? []) rmSync(join(workdir, path), { recursive: true, force: true });
    // controlCommit: the "agent" commits what it left (a session that has git)
    if (v.controlCommit) { spawnSync('git', ['add', '-A'], { cwd: workdir }); spawnSync('git', ['-c', 'user.name=agent', '-c', 'user.email=agent@example.invalid', 'commit', '-q', '-m', 'work'], { cwd: workdir }); }
    if (v.controlPackageTouch) appendFileSync(join(workdir, 'node_modules', 'magik-design-system', 'js', 'magik.js'), '\n// touched by a control\n');
    const [command, ...rest] = fake.split(' ');
    const r = spawnSync(command, rest.map((a) => (existsSync(resolve(ROOT, a)) ? resolve(ROOT, a) : a)), { cwd: workdir, input: prompt, encoding: 'utf8' });
    writeFileSync(streamFile, r.stdout ?? '');
    agent = { exit: r.status, timedOut: false, ms: 0, startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), stderr: r.stderr ?? '' };
  } else {
    agent = await runAgent({ config, workdir, prompt, args, streamFile });
  }
  const stream = parseStream(streamFile);
  const infra = fake ? null : agent.problem ?? stream.infra;
  const result = {
    id: cell.id,
    experiment: plan.id,
    task: cell.task.id,
    variant: cell.variant.id,
    run: cell.n,
    class: infra ? 'infra' : 'valid',
    infra,
    order: cells.indexOf(cell) + 1,
    provenance: { ...provenance, taskHash: cell.task.hash, variantHash: cell.variant.hash, promptHash: sha(prompt), baseline, argv: args.map((a) => a.replace(/[A-Z]:[\\/]+Users[\\/]+[^\\/"]+/g, '<home>')) },
    agent: { exit: agent.exit, timedOut: agent.timedOut, wallMs: agent.ms, startedAt: agent.startedAt, endedAt: agent.endedAt, stderr: agent.stderr.slice(0, 2000) },
    session: { ...stream, bash: stream.bash, finalText: stream.finalText.slice(0, 6000) },
    score: infra ? null : score({ workdir, runDir, subject: SUBJECT, taskId: cell.task.accept, guardFiles: [...guardFiles, ...cell.task.guard], watchFiles: config.watchFiles, packageHash, baseline }),
  };
  writeFileSync(join(runDir, 'result.json'), JSON.stringify(result, null, 2));
  rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });

  if (!fake) {
    const r = stream.result ?? {};
    appendFileSync(LEDGER, [ledgerCount() + 1, agent.startedAt, plan.id, cell.id, stream.init?.model ?? plan.model ?? config.model, result.class, r.costUsd ?? '', r.turns ?? '', Math.round(agent.ms / 1000), stream.limit?.fiveHour ?? '', stream.limit?.sevenDay ?? '', infra ? JSON.stringify(infra).replaceAll(',', ';') : ''].join(',') + '\n');
    const l = stream.limit;
    if (infra && /api:|limit/.test(infra)) stop = `session failed on the API side (${infra})`;
    else if (l?.fiveHour != null && l.fiveHour >= config.stopAt.five_hour) {
      const why = `five-hour usage at ${Math.round(l.fiveHour * 100)}%, resets ${l.fiveHourResetsAt ? new Date(l.fiveHourResetsAt * 1000).toISOString() : '?'}`;
      if (flag('wait') && l.fiveHourResetsAt) {
        const until = l.fiveHourResetsAt * 1000 + 120_000;
        if (until > waitUntil && until > Date.now()) { waitUntil = until; console.log(`[${new Date().toISOString().slice(11, 19)}] WAITING: ${why}`); }
      } else stop = why;
    }
    else if (l?.sevenDay != null && l.sevenDay >= config.stopAt.seven_day) stop = `seven-day usage at ${Math.round(l.sevenDay * 100)}%`;
  }
  const s = result.score;
  let verdict = '';
  if (fake && cell.variant.expect && s) {
    const ok = cell.variant.expect === 'success' ? s.success : !s.success && new RegExp(cell.variant.expect).test(why(s));
    verdict = ok ? '   [as expected]' : `   [MISMATCH: expected ${cell.variant.expect}]`;
    if (!ok) mismatches++;
  }
  console.log(
    `[${new Date().toISOString().slice(11, 19)}] ${cell.id}: ` +
      (infra
        ? `INFRA ${infra}`
        : `${s.success ? 'SUCCESS' : 'fail   '} done ${s.done ? 'y' : 'n'}, doctor ${s.doctor.errors ?? '?'}, audit ${s.audit.errors ?? '?'}, builds ${s.builds ? 'y' : 'n'}${s.tampered.length ? `, tampered ${s.tampered.join('+')}` : ''}${fake ? `; ${why(s) || 'clean'}${verdict}` : `; ${stream.result?.turns ?? '?'} turns, $${(stream.result?.costUsd ?? 0).toFixed(2)}, ${Math.round(agent.ms / 1000)} s; 5h ${stream.limit?.fiveHour ?? '?'}`}`),
  );
}

const queue = [...todo];
async function worker() {
  while (queue.length && !stop && started < limit) {
    if (waitUntil > Date.now()) { await new Promise((r) => setTimeout(r, Math.min(60_000, waitUntil - Date.now()))); continue; }
    const cell = queue.shift();
    started++;
    try { await one(cell); } catch (e) { console.log(`${cell.id}: harness error ${e.stack ?? e}`); }
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, worker));
rmSync(WORK, { recursive: true, force: true, maxRetries: 3 });
const left = cells.filter((c) => !isValid(c.id)).length;
console.log(`\n${plan.id}: ${cells.length - left}/${cells.length} valid run(s); sessions in the ledger: ${ledgerCount()}`);
if (mismatches) { console.log(`${mismatches} control(s) did NOT score as expected`); process.exit(1); }
if (stop) { console.log(`STOPPED: ${stop}. Run the same command again to continue.`); process.exit(3); }
process.exit(left === 0 ? 0 : started >= limit ? 0 : 1);
