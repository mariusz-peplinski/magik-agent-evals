#!/usr/bin/env node
// A check of the changed package of experiment 7, outside any agent session. In a prepared working
// copy of `agents` with the package overlay (the changed package: the new stylelint rule
// magik/paired-leading, the new templates) and the project files its `magik init` writes:
//   - the untouched project and every reference solution still pass `npm run lint` and doctor;
//   - the kept failing solution of experiment 1 (a type size with no line height) now fails lint
//     with magik/paired-leading, and the edit hook of the changed set-up reports it.
//
//   node harness/test-next-package.mjs
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const EXP = join(ROOT, 'experiments', 'E7-next-package');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const variants = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants;
const npm = (workdir, args) => spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, { cwd: workdir, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, NO_COLOR: '1' } });
const doctor = (workdir) => spawnSync(process.execPath, [join(workdir, 'node_modules', 'magik-design-system', 'bin', 'magik.mjs'), 'doctor'], { cwd: workdir, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });

let failed = 0;
const cases = [
  ['agents', null, 'untouched project', 0, null],
  ['agents', 'controls/stat-cards/good', 'stat-cards reference', 0, null],
  ['agents', 'controls/emoji-icons/good', 'emoji-icons reference', 0, null],
  ['agents', 'controls/stat-cards/lineheight', 'kept failing solution (experiment 1)', 1, /magik\/paired-leading/],
  ['full', 'controls/stat-cards/lineheight', 'the same, full set-up with the new edit hook', 1, /magik\/paired-leading/],
];
for (const [variantId, control, label, expectLint, expectText] of cases) {
  const variant = variants.find((v) => v.id === variantId);
  const workdir = join(tmpdir(), 'magik-evals', 'next-test', `${variantId}-${(control ?? 'none').replace(/\W+/g, '-')}`);
  prepare({ subject: join(ROOT, 'subject'), workdir, variant, copyIgnore: config.copyIgnore, packageOverlay: join(EXP, 'package-next') });
  // the project files that `magik init` of the changed package writes (its doctor reports an older block as stale)
  cpSync(join(EXP, 'overlays', variantId === 'full' ? 'full-next' : 'step'), workdir, { recursive: true });
  if (control) cpSync(join(ROOT, control), workdir, { recursive: true });
  const lint = npm(workdir, ['run', 'lint', '--silent']);
  const out = `${lint.stdout}\n${lint.stderr}`;
  const d = doctor(workdir);
  const okLint = (lint.status === 0 ? 0 : 1) === expectLint && (!expectText || expectText.test(out));
  const okDoctor = (d.status === 0 ? 0 : 1) === expectLint;
  if (!okLint || !okDoctor) failed++;
  console.log(`${label}: lint exit ${lint.status}, doctor exit ${d.status} ${okLint && okDoctor ? '[as expected]' : '[MISMATCH]'}`);
  if (expectText) console.log(out.split('\n').filter((l) => /paired-leading/.test(l)).slice(0, 2).map((l) => `  | ${l.trim().slice(0, 230)}`).join('\n'));
  if (lint.status !== 0 && !expectLint) console.log(out.split('\n').slice(0, 8).map((l) => `  | ${l.slice(0, 200)}`).join('\n'));
  if (variantId === 'full') {
    const hook = spawnSync(process.execPath, [join(workdir, '.claude', 'hooks', 'magik-lint-file.mjs')], { cwd: workdir, input: JSON.stringify({ cwd: workdir, session_id: `next-test-${process.pid}`, hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: join(workdir, 'src', 'app.css') } }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: workdir } });
    const ok = hook.status === 2 && /magik\/paired-leading/.test(hook.stderr);
    if (!ok) failed++;
    console.log(`  edit hook on src/app.css: exit ${hook.status} ${ok ? '[as expected]' : '[MISMATCH]'}`);
    console.log(String(hook.stderr).trim().split('\n').slice(0, 3).map((l) => `  | ${l.slice(0, 200)}`).join('\n'));
  }
  rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
process.exit(failed ? 1 : 0);
