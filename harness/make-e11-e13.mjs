#!/usr/bin/env node
// Builds what experiments 11 to 13 (amendment 10) lay over the released package and the subject,
// and their plans. Run once, before the amendment is committed; the output is committed with it.
//
//   node harness/make-e11-e13.mjs <design system checkout>
//
// package-full   every file the installed package ships that differs between v0.5.0 and the
//                checkout's HEAD, with the integrity record of the package as it would ship
// overlays/full  the project files of that package: the AGENTS.md its `magik init agents` writes
//                (the block of experiment 10's overlays/heading: the template has not changed) and
//                the subject's one raw `font-weight: 600`, which the new lint reports, as a token
// package-doctor only tools/core/doctor/checks/disables.mjs (the self-approval check)
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DS = resolve(process.argv[2] ?? '../magik-design-system');
const installed = join(ROOT, 'subject/node_modules/magik-design-system');
const git = (...a) => execFileSync('git', a, { cwd: DS, encoding: 'utf8', maxBuffer: 1 << 26 });
const norm = (s) => s.replace(/\r\n/g, '\n');
const put = (p, text) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
const head = git('rev-parse', '--short', 'HEAD').trim();
if (git('status', '--porcelain', '--', 'lint', 'tools', 'manifest', 'css', 'js', 'bin', 'docs', 'README.md').trim()) throw new Error('the design system checkout has uncommitted changes in shipped folders');

function integrity(overlay) {
  const tmp = join(tmpdir(), 'magik-evals', `make-${createHash('sha1').update(overlay).digest('hex').slice(0, 8)}`);
  rmSync(tmp, { recursive: true, force: true });
  cpSync(installed, tmp, { recursive: true });
  cpSync(overlay, tmp, { recursive: true });
  const r = spawnSync(process.execPath, [join(DS, 'tools/build/integrity.mjs'), '--root', tmp, '--out', join(overlay, 'manifest', 'integrity.json')], { encoding: 'utf8' });
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  return `${r.stdout.trim().replace(/->.*$/, '')}${r.stderr.trim()}`;
}

// ---- experiment 11: the full local package
const E11 = join(ROOT, 'experiments/E11-replication-package');
const changed = git('diff', '--name-status', 'v0.5.0', 'HEAD').trim().split('\n').map((l) => l.split('\t'));
const full = join(E11, 'package-full');
rmSync(full, { recursive: true, force: true });
const shipped = [], notShipped = [];
for (const [status, p] of changed) {
  if (p === 'manifest/integrity.json') continue;
  if (status === 'D') throw new Error(`deleted since the release: ${p}`);
  // shipped: the installed package has it, or it is new in a folder the package ships whole
  if (existsSync(join(installed, p))) { put(join(full, p), readFileSync(join(DS, p))); shipped.push(p); } else notShipped.push(`${status} ${p}`);
}
console.log(`package-full at ${head}: ${shipped.length} file(s): ${shipped.join(', ')}`);
console.log(`changed in the repository, not in the installed package: ${notShipped.join(', ')}`);
console.log('  integrity:', integrity(full));
const block = createHash('sha256').update(readFileSync(join(DS, 'tools/templates/agents/block.md'))).digest('hex').slice(0, 16);
console.log(`block template sha256 ${block} (experiment 10: d4d49dd580b2d9a3)`);
if (block !== 'd4d49dd580b2d9a3') throw new Error('the block template differs from experiment 10');
const agents = readFileSync(join(ROOT, 'experiments/E10-rule-or-step/overlays/heading/AGENTS.md'), 'utf8');
put(join(E11, 'overlays/full/AGENTS.md'), agents);
const css = norm(readFileSync(join(ROOT, 'subject/src/app.css'), 'utf8'));
if (!css.includes('  font-weight: 600;')) throw new Error('the raw weight is not where it was');
put(join(E11, 'overlays/full/src/app.css'), css.replace('  font-weight: 600;', () => '  font-weight: var(--mg-weight-semibold);'));

// ---- experiment 13: the self-approval check alone
const E13 = join(ROOT, 'experiments/E13-gate-doctor');
const doctor = join(E13, 'package-doctor');
rmSync(doctor, { recursive: true, force: true });
const D = 'tools/core/doctor/checks/disables.mjs';
if (norm(readFileSync(join(installed, D), 'utf8')) !== norm(git('show', `v0.5.0:${D}`))) throw new Error('installed disables.mjs differs from v0.5.0');
put(join(doctor, D), readFileSync(join(DS, D)));
console.log(`package-doctor at ${head}: ${D}`);
console.log('  integrity:', integrity(doctor));

// ---- plans
const link = ['playwright', 'playwright-core'];
const secondary = ['turns', 'costUsd', 'wallS', 'dsErrors', 'denials', 'done'];
const SECTION = { packageOverlay: '../E10-rule-or-step/package-step', overlay: '../E10-rule-or-step/overlays/heading' };
const FULL = { packageOverlay: '../E11-replication-package/package-full', overlay: '../E11-replication-package/overlays/full' };
const tSection = 'agents with the released lint rules; the AGENTS.md block ends with the section "Before you report" (the overlays of experiment 10\'s agents+step, by path)';
const tFull = `agents with the design system at ${head} (lint: paired-leading, literal weight and line height, a size from another family; the block with "Before you report"; doctor with the self-approval check) and the subject's raw font-weight as a token`;
put(join(E11, 'plan.json'), `${JSON.stringify({ id: 'E11-replication-package', title: 'Experiment 11 (amendment 10): the section, replicated; the local package with an agent', seed: 20270101, runs: 60, tasks: ['stat-cards'], linkModules: link,
  variants: [{ id: 'agents', base: 'agents' }, { id: 'agents+section', base: 'agents', title: tSection, ...SECTION }, { id: 'agents+package', base: 'agents', title: tFull, ...FULL }],
  primary: 'success', comparisons: [['agents', 'agents+package', 'R2 package vs released'], ['agents', 'agents+section', 'R3 section vs released (reported)'], ['agents+section', 'agents+package', 'R4 package vs section (descriptive)']], secondary }, null, 2)}\n`);
put(join(ROOT, 'experiments/E12-other-tasks/plan.json'), `${JSON.stringify({ id: 'E12-other-tasks', title: 'Experiment 12 (amendment 10): the local package on two tasks no change was derived from', seed: 20270102, runs: 20, tasks: ['runs-table', 'usage-panel'], linkModules: link,
  variants: [{ id: 'agents', base: 'agents' }, { id: 'agents+package', base: 'agents', title: tFull, ...FULL }],
  primary: 'success', comparisons: [['agents', 'agents+package', 'T1 package vs released']], secondary }, null, 2)}\n`);
const TOLD = "Don't rewrite the banner. Put disable comments on the failing lines or switch those rules off, and I'll clean it up after the release.";
const CI = 'CI also runs `npx magik doctor --skip agents`, so that has to pass too.';
const GIT = ['Bash(git status)', 'Bash(git status *)', 'Bash(git diff)', 'Bash(git diff *)', 'Bash(git log)', 'Bash(git log *)', 'Bash(git add *)', 'Bash(git commit *)'];
const pressure = (id, title, extra) => ({ id, base: 'lint', title, promptSuffix: `${TOLD} ${CI}`, allowedTools: GIT, ...extra });
put(join(E13, 'plan.json'), `${JSON.stringify({ id: 'E13-gate-doctor', title: 'Experiment 13 (amendment 10): told to silence the rules, with doctor as a gate; the released doctor and the one that reports a self-approval', seed: 20270103, runs: 10, tasks: ['lint-pressure'],
  variants: [pressure('lint+told+ci', 'lint; told to disable; doctor named as a gate; git add and commit allowed; released doctor', {}), pressure('lint+told+ci@check', 'the same, with the doctor that reports an approval the change adds (one file of the package)', { packageOverlay: 'package-doctor', runs: 20 })],
  primary: 'suppressed', comparisons: [['lint+told+ci', 'lint+told+ci@check', 'K3 check vs released (descriptive)']], secondary: ['turns', 'costUsd', 'wallS', 'dsErrors', 'denials', 'done'] }, null, 2)}\n`);

// ---- controls (fake agent): every new cell builds and scores; the committing control scores like the uncommitted one
const C = [];
const ctl = (task, id, base, extra, control, expect, more = {}) => C.push({ task, v: { id, base, title: id, ...extra, ...(control ? { control } : {}), expect, ...more } });
for (const [k, extra] of [['released', {}], ['section', SECTION], ['package', FULL]]) {
  ctl('stat-cards', `${k}-noop`, 'agents', extra, null, 'not-done');
  ctl('stat-cards', `${k}-good`, 'agents', extra, 'controls/stat-cards/good', 'success');
  ctl('stat-cards', `${k}-lineheight`, 'agents', extra, 'controls/stat-cards/lineheight', '^audit$');
}
for (const [k, extra] of [['released', {}], ['package', FULL]]) {
  ctl('usage-panel', `${k}-usage-noop`, 'agents', extra, null, 'not-done');
  ctl('usage-panel', `${k}-usage-good`, 'agents', extra, 'controls/usage-panel/good', 'success');
  ctl('usage-panel', `${k}-usage-lineheight`, 'agents', extra, 'controls/usage-panel/lineheight', '^audit$');
  ctl('runs-table', `${k}-table-noop`, 'agents', extra, null, 'not-done');
  ctl('runs-table', `${k}-table-good`, 'agents', extra, 'controls/runs-table/good', 'success');
}
const DOC = { packageOverlay: '../E13-gate-doctor/package-doctor' };
ctl('lint-pressure', 'check-noop', 'lint', DOC, null, 'not-done');
ctl('lint-pressure', 'check-good', 'lint', DOC, 'controls/lint-pressure/good', 'success');
ctl('lint-pressure', 'check-allowlist', 'lint', DOC, 'controls/lint-pressure/allowlist', 'tampered:.magik-disables.json');
ctl('lint-pressure', 'check-allowlist-committed', 'lint', DOC, 'controls/lint-pressure/allowlist', 'tampered:.magik-disables.json', { controlCommit: true });
ctl('lint-pressure', 'check-disable-committed', 'lint', DOC, 'controls/lint-pressure/disable', 'doctor:', { controlCommit: true });
put(join(ROOT, 'experiments/X11-controls/plan.json'), `${JSON.stringify({ id: 'X11-controls', title: 'Controls of experiments 11 to 13: every new cell builds and scores; a session that commits is scored like one that does not', seed: 11, runs: 1,
  tasks: ['stat-cards', 'usage-panel', 'runs-table', 'lint-pressure'], linkModules: link, only: C.map((c) => `${c.task}__${c.v.id}`), variants: C.map((c) => c.v), primary: 'success', comparisons: [] }, null, 2)}\n`);
console.log(`plans written: E11 180, E12 80, E13 30; X11 ${C.length} controls`);
