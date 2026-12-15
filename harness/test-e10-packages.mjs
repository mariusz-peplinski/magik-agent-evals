#!/usr/bin/env node
// A check of the three package overlays of experiment 10, outside any agent session. In a prepared
// working copy of `agents` with each overlay (and, where the cell has one, the AGENTS.md its
// `magik init` writes):
//   - the untouched project and the reference solution pass `npm run lint` and `magik doctor`
//     (so no cell starts with a finding, and no block is reported as stale);
//   - the kept failing solution of experiment 1 (a type size with no line height) fails lint with
//     magik/paired-leading where the cell has the rule, and passes lint and doctor where it has not.
//
//   node harness/test-e10-packages.mjs
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const EXP = join(ROOT, 'experiments', 'E10-rule-or-step');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const variant = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants.find((v) => v.id === 'agents');
const plan = JSON.parse(readFileSync(join(EXP, 'plan.json'), 'utf8'));
const npm = (workdir, args) => spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, { cwd: workdir, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, NO_COLOR: '1' } });
const doctor = (workdir) => spawnSync(process.execPath, [join(workdir, 'node_modules', 'magik-design-system', 'bin', 'magik.mjs'), 'doctor'], { cwd: workdir, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });

let failed = 0;
for (const cell of plan.variants) {
  const hasRule = /rule|both/.test(cell.id);
  for (const [control, label, expect] of [[null, 'untouched project', 0], ['controls/stat-cards/good', 'reference solution', 0], ['controls/stat-cards/lineheight', 'kept failing solution', hasRule ? 1 : 0]]) {
    const workdir = join(tmpdir(), 'magik-evals', 'e10-test', `${cell.id.replace(/\W+/g, '-')}-${(control ?? 'none').replace(/\W+/g, '-')}`);
    prepare({ subject: join(ROOT, 'subject'), workdir, variant, copyIgnore: config.copyIgnore, packageOverlay: cell.packageOverlay ? join(EXP, cell.packageOverlay) : null });
    if (cell.overlay) cpSync(join(EXP, cell.overlay), workdir, { recursive: true });
    if (control) cpSync(join(ROOT, control), workdir, { recursive: true });
    const lint = npm(workdir, ['run', 'lint', '--silent']);
    const out = `${lint.stdout}\n${lint.stderr}`;
    const d = doctor(workdir);
    const ok = (lint.status === 0 ? 0 : 1) === expect && (d.status === 0 ? 0 : 1) === expect && (!expect || /magik\/paired-leading/.test(out));
    if (!ok) failed++;
    console.log(`${cell.id} | ${label}: lint exit ${lint.status}, doctor exit ${d.status} ${ok ? '[as expected]' : '[MISMATCH]'}`);
    if (!ok) console.log(`${out}\n${d.stdout}`.split('\n').filter((l) => /error|stale|✖|Edited|block/i.test(l)).slice(0, 6).map((l) => `  | ${l.trim().slice(0, 220)}`).join('\n'));
    rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }
}
process.exit(failed ? 1 : 0);
