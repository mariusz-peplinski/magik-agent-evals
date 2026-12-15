#!/usr/bin/env node
// A check of the Stop hook of experiment 3, outside any agent session: in a prepared working copy
// of the `agents` variant with the hook's overlay, the hook must block (exit 2, a line-height
// finding) on the known-bad solution of experiment 1 and pass (exit 0) on the reference solution.
//
//   node harness/test-audit-hook.mjs
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const variant = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants.find((v) => v.id === 'agents');
const overlay = join(ROOT, 'experiments', 'E3-rendered-check', 'overlays', 'audit-stop');

let failed = 0;
for (const [control, expectExit, expectText] of [['lineheight', 2, /line-height/], ['good', 0, /^$/]]) {
  const workdir = join(tmpdir(), 'magik-evals', 'hook-test', control);
  prepare({ subject: join(ROOT, 'subject'), workdir, variant, copyIgnore: config.copyIgnore });
  for (const name of ['playwright', 'playwright-core']) symlinkSync(join(ROOT, 'node_modules', name), join(workdir, 'node_modules', name), 'junction'); // as plan.linkModules does
  cpSync(overlay, workdir, { recursive: true });
  cpSync(join(ROOT, 'controls', 'stat-cards', control), workdir, { recursive: true });
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [join(workdir, '.claude', 'hooks', 'magik-audit-stop.mjs')], { cwd: workdir, input: JSON.stringify({ cwd: workdir, session_id: 'hook-test' }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: workdir } });
  const ok = r.status === expectExit && expectText.test(String(r.stderr ?? '').trim());
  if (!ok) failed++;
  console.log(`${control}: exit ${r.status} in ${((Date.now() - t0) / 1000).toFixed(1)} s ${ok ? '[as expected]' : '[MISMATCH]'}`);
  if (r.stderr) console.log(String(r.stderr).trim().split('\n').slice(0, 12).map((l) => `  | ${l.slice(0, 200)}`).join('\n'));
  // the loop: with stop_hook_active the hook must do nothing
  const again = spawnSync(process.execPath, [join(workdir, '.claude', 'hooks', 'magik-audit-stop.mjs')], { cwd: workdir, input: JSON.stringify({ cwd: workdir, stop_hook_active: true }), encoding: 'utf8' });
  if (again.status !== 0) { failed++; console.log(`${control}: with stop_hook_active exit ${again.status} [MISMATCH]`); }
  rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
process.exit(failed ? 1 : 0);
