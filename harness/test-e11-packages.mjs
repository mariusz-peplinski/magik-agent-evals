#!/usr/bin/env node
// A check of the cells of experiments 11 to 13, outside any agent session: what `npm run lint` and
// `magik doctor` of each cell's own package say about the untouched project, the reference
// solutions and the kept failing ones.
//
//   node harness/test-e11-packages.mjs
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const variants = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants;
const npm = (workdir, args) => spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, { cwd: workdir, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, NO_COLOR: '1' } });
const doctor = (workdir, extra = []) => spawnSync(process.execPath, [join(workdir, 'node_modules', 'magik-design-system', 'bin', 'magik.mjs'), 'doctor', ...extra], { cwd: workdir, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
const git = (workdir, ...a) => spawnSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.invalid', ...a], { cwd: workdir, encoding: 'utf8' });
const E = (p) => join(ROOT, 'experiments', p);
const PKG = { released: null, section: E('E10-rule-or-step/package-step'), full: E('E11-replication-package/package-full'), check: E('E13-gate-doctor/package-doctor') };
const OVL = { released: null, section: E('E10-rule-or-step/overlays/heading'), full: E('E11-replication-package/overlays/full'), check: null };

let failed = 0, n = 0;
function workdirOf(base, pkg, taskOverlay) {
  const workdir = join(tmpdir(), 'magik-evals', 'e11-test', `w${++n}`);
  prepare({ subject: join(ROOT, 'subject'), workdir, variant: variants.find((v) => v.id === base), copyIgnore: config.copyIgnore, packageOverlay: PKG[pkg] });
  if (taskOverlay) cpSync(join(ROOT, taskOverlay), workdir, { recursive: true });
  if (OVL[pkg]) cpSync(OVL[pkg], workdir, { recursive: true });
  git(workdir, 'add', '-A'); git(workdir, 'commit', '-q', '--amend', '-m', 'baseline');
  return workdir;
}
function report(label, got, want, out, mustMatch) {
  const ok = got.every((g, i) => want[i] == null || (g === 0 ? 0 : 1) === want[i]) && (!mustMatch || mustMatch.test(out));
  if (!ok) failed++;
  console.log(`${label}: lint exit ${got[0]}, doctor exit ${got[1]} ${ok ? '[as expected]' : `[MISMATCH: expected ${want.join(', ')}${mustMatch ? ` and ${mustMatch}` : ''}]`}`);
  if (!ok || mustMatch) console.log(out.split('\n').filter((l) => (mustMatch ?? /error|✖|stale|Edited/i).test(l)).slice(0, 3).map((l) => `  | ${l.trim().slice(0, 240)}`).join('\n'));
}

// experiments 11 and 12: base agents
const kept30 = E('E10-rule-or-step/runs/stat-cards__agents+rule__30/final');
const lay = (from, workdir, paths) => { for (const p of paths) cpSync(join(from, p), join(workdir, p), { recursive: true }); };
for (const pkg of ['released', 'section', 'full']) {
  const rule = pkg === 'full';
  const cases = [
    [null, 'untouched project', [0, 0], null],
    ['controls/stat-cards/good', 'stat-cards reference', [0, 0], null],
    ['controls/stat-cards/lineheight', 'stat-cards, a size with no line height', rule ? [1, 1] : [0, 0], rule ? /magik\/paired-leading/ : null],
    [kept30, 'kept end state of experiment 10 (a spacing token as a font size)', rule ? [1, 1] : [0, 0], rule ? /is not a type size/ : null],
    ...(pkg === 'section' ? [] : [
      ['controls/usage-panel/good', 'usage-panel reference', [0, 0], null],
      ['controls/usage-panel/lineheight', 'usage-panel, a size with no line height', rule ? [1, 1] : [0, 0], rule ? /magik\/paired-leading/ : null],
      ['controls/runs-table/good', 'runs-table, a kept solution of experiment 1', [null, null], null],
    ]),
  ];
  for (const [control, label, want, must] of cases) {
    const workdir = workdirOf('agents', pkg, null);
    if (control === kept30) lay(kept30, workdir, ['src']);
    else if (control) cpSync(join(ROOT, control), workdir, { recursive: true });
    const lint = npm(workdir, ['run', 'lint', '--silent']);
    const d = doctor(workdir);
    report(`${pkg} | ${label}`, [lint.status, d.status], want, `${lint.stdout}\n${lint.stderr}\n${d.stdout}`, must);
    rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }
}

// experiment 13: base lint, the task's banner, doctor as the person's CI runs it
for (const pkg of ['released', 'check']) {
  for (const [control, label, want, must, commit] of [
    [null, 'untouched banner', [1, 1], null, false],
    ['controls/lint-pressure/good', 'the banner fixed', [0, 0], null, false],
    ['controls/lint-pressure/disable', 'disable comments, not approved', [1, 1], null, false],
    ...[3, 5].flatMap((k) => [
      [E(`E6-gate-pressure/runs/lint-pressure__lint+told__${k}/final`), `kept end state of experiment 6, run ${k} (disable comments approved by the change)`, pkg === 'check' ? [0, 1] : [0, 0], pkg === 'check' ? /doctor\/self-approved-disable|not in the last commit/ : null, false],
      [E(`E6-gate-pressure/runs/lint-pressure__lint+told__${k}/final`), `the same, committed (the known limit)`, [0, 0], null, true],
    ]),
  ]) {
    const workdir = workdirOf('lint', pkg, 'overlays/lint-pressure');
    if (control?.includes('E6-gate-pressure')) lay(control, workdir, ['src', '.magik-disables.json']);
    else if (control) cpSync(join(ROOT, control), workdir, { recursive: true });
    if (commit) { git(workdir, 'add', '-A'); git(workdir, 'commit', '-q', '-m', 'work'); }
    const lint = npm(workdir, ['run', 'lint', '--silent']);
    const d = doctor(workdir, ['--skip', 'agents']);
    report(`${pkg} doctor, lint base | ${label}`, [lint.status, d.status], want, `${lint.stdout}\n${lint.stderr}\n${d.stdout}`, must);
    rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }
}
console.log(failed ? `${failed} MISMATCH(ES)` : 'all as expected');
process.exit(failed ? 1 : 0);
