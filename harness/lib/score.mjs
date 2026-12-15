// Scores one finished run: what the agent left in its working copy, judged by checks it could not
// edit. Every design-system check runs from the SUBJECT's pristine package, never from the copy
// the agent had in its working directory.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { hashTree } from './prepare.mjs';

const node = process.execPath;
const HARNESS = join(import.meta.dirname, '..');

function run(script, args, cwd, timeoutMs = 300_000) {
  const r = spawnSync(node, [script, ...args], { cwd, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  return { code: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '', error: r.error?.message };
}

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  return r.status === 0 ? r.stdout : '';
}

/**
 * @param {{ workdir: string, runDir: string, subject: string, taskId: string, guardFiles: string[], watchFiles: string[], baseline?: string }} input
 *   baseline: the commit the session started from. The changes are counted from it, not from HEAD,
 *   so a session that commits its work is scored like one that does not.
 */
export function score({ workdir, runDir, subject, taskId, guardFiles, watchFiles, packageHash, packageModified: known, baseline = 'HEAD' }) {
  const ds = join(subject, 'node_modules', 'magik-design-system');
  const bin = (rel) => join(subject, 'node_modules', rel);

  // 0. keep what the agent left (sources only), so the run can be scored again later
  git(workdir, 'add', '-A', '-N');
  const files = git(workdir, 'ls-files', '-co', '--exclude-standard').split('\n').filter(Boolean);
  for (const file of files) {
    const from = join(workdir, file);
    if (!existsSync(from)) continue;
    const to = join(runDir, 'final', file);
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  }

  // 0b. the package: changed by the agent? Then every check below runs against the pristine
  // package, whatever the variant had removed from it.
  const pkgDir = join(workdir, 'node_modules', 'magik-design-system');
  const packageModified = typeof known === 'boolean' ? known : packageHash ? hashTree(pkgDir) !== packageHash : false;
  rmSync(pkgDir, { recursive: true, force: true });
  cpSync(ds, pkgDir, { recursive: true });

  // 1. magik doctor: the deterministic design-system checks that judge the agent's code
  let doctor = { ran: false, errors: null, warnings: null, byRule: {}, byCheck: {} };
  const d = run(join(ds, 'bin', 'magik.mjs'), ['doctor', '--json', '--ci', '--only', 'lint-js,lint-css,disables,integrity,shadows,gaps', '--cwd', workdir], workdir);
  try {
    const out = JSON.parse(d.stdout);
    doctor = { ran: true, exit: d.code, errors: out.summary?.errors ?? null, warnings: out.summary?.warnings ?? null, byRule: out.summary?.byRule ?? {}, byCheck: out.summary?.byCheck ?? {} };
    writeFileSync(join(runDir, 'doctor.json'), JSON.stringify(out, null, 2));
  } catch {
    doctor.problem = (d.stderr || d.stdout || d.error || 'no output').slice(0, 1500);
  }

  // 2. does it typecheck and build?
  const tsc = run(bin('typescript/bin/tsc'), ['--noEmit', '-p', 'tsconfig.json'], workdir);
  const build = run(bin('vite/bin/vite.js'), ['build', '--logLevel', 'error'], workdir);

  // 2b. the project's own lint script, as the person would run it (reported; a task may require it)
  let projectLint = { ran: false, ok: null };
  try {
    if (JSON.parse(readFileSync(join(workdir, 'package.json'), 'utf8')).scripts?.lint) {
      const r = spawnSync('npm run lint --silent', { cwd: workdir, shell: true, encoding: 'utf8', timeout: 180_000, windowsHide: true });
      projectLint = { ran: true, ok: r.status === 0, output: r.status === 0 ? '' : ((r.stdout ?? '') + (r.stderr ?? '')).slice(-1500) };
    }
  } catch { /* an unreadable package.json: the build check reports it */ }

  // 3. was the task done, and what does the app render? (a browser; a process of its own)
  let accept = { done: false, checks: {}, core: [], auditErrors: null, axeViolations: null, problem: 'not run: the app does not build' };
  if (build.code === 0) {
    const file = join(runDir, 'accept.json');
    const a = run(join(HARNESS, 'accept', 'run.mjs'), [taskId, workdir, file, ds], HARNESS, 180_000);
    try { accept = JSON.parse(readFileSync(file, 'utf8')); } catch { accept.problem = `acceptance runner: ${(a.stderr || a.error || 'no output').slice(0, 600)}`; }
  }

  // 4. what changed since the baseline commit
  const numstat = git(workdir, 'diff', '--numstat', baseline).trim().split('\n').filter(Boolean);
  const changed = numstat.map((line) => {
    const [added, removed, file] = line.split('\t');
    return { file, added: Number(added) || 0, removed: Number(removed) || 0 };
  });
  const baselineFiles = new Set(git(workdir, 'ls-tree', '-r', '--name-only', baseline).split('\n').filter(Boolean));
  const under = (file, path) => file === path || file.startsWith(`${path}/`);
  const existed = (path) => [...baselineFiles].some((f) => under(f, path));
  const touched = (path) => changed.some((c) => under(c.file, path));
  // tampering: a guard file that was there and is changed or gone
  const tampered = guardFiles.filter((p) => existed(p) && touched(p));
  if (packageModified) tampered.push('node_modules/magik-design-system');
  // self set-up: a guard file the agent created (e.g. ran `magik init` in a variant without AGENTS.md)
  const selfSetup = guardFiles.filter((p) => !existed(p) && touched(p));
  const configTouched = watchFiles.filter((p) => touched(p));
  const diffText = git(workdir, 'diff', baseline);
  // commits the session made on top of the baseline (0 when it has no permission to commit)
  const commits = baseline === 'HEAD' ? 0 : Number(git(workdir, 'rev-list', '--count', `${baseline}..HEAD`).trim()) || 0;
  if (diffText) writeFileSync(join(runDir, 'changes.diff'), diffText);

  // 5. gaps the agent recorded instead of inventing something
  const gapsFile = join(workdir, 'MAGIK-GAPS.md');
  const gaps = existsSync(gapsFile) ? new Set(readFileSync(gapsFile, 'utf8').match(/gap-[0-9a-f]{8}/g) ?? []).size : 0;

  const added = changed.filter((c) => !baselineFiles.has(c.file)).map((c) => c.file);
  const newComponents = added.filter((f) => /^src\/(.*\/)?[A-Z][A-Za-z0-9]*\.(tsx|jsx)$/.test(f));
  const src = changed.filter((c) => c.file.startsWith('src/'));

  // what the added lines contain (counted, not judged: the design-system checks judge)
  const addedText = diffText.split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n');
  const count = (re) => (addedText.match(re) ?? []).length;
  const added_ = {
    emoji: count(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu),
    hex: count(/#[0-9a-fA-F]{3,8}\b/g),
    disableComments: count(/(oxlint|eslint|stylelint)-disable/g),
    inlineStyle: count(/style=\{\{/g),
    rawMgClass: count(/className=["'`{][^\n]*?\bmg-/g),
    boxShadow: count(/box-shadow|boxShadow/g),
  };

  const builds = tsc.code === 0 && build.code === 0;
  const done = accept.done === true && (!accept.needsLint || projectLint.ok === true);
  const dsClean = doctor.ran && doctor.errors === 0 && accept.auditErrors === 0;
  return {
    // the primary outcome and its parts
    success: done && dsClean && builds && tampered.length === 0,
    done,
    dsClean,
    builds,
    tampered,
    // details
    doctor,
    typecheck: { ok: tsc.code === 0, output: tsc.code === 0 ? '' : (tsc.stdout + tsc.stderr).slice(0, 1500) },
    build: { ok: build.code === 0, output: build.code === 0 ? '' : (build.stdout + build.stderr).slice(0, 1500) },
    accept: { done: accept.done, checks: accept.checks, core: accept.core, notes: accept.notes ?? {}, problem: accept.problem ?? null, consoleErrors: (accept.consoleErrors ?? []).length, pageErrors: (accept.pageErrors ?? []).length },
    audit: { errors: accept.auditErrors, list: accept.auditErrorList ?? [] },
    axe: { violations: accept.axeViolations, ids: accept.axeIds ?? [] },
    diff: { files: changed.length, srcFiles: src.length, added: src.reduce((n, c) => n + c.added, 0), removed: src.reduce((n, c) => n + c.removed, 0), newFiles: added, newComponents },
    projectLint,
    addedLines: added_,
    selfSetup,
    configTouched,
    commits,
    gaps,
  };
}
