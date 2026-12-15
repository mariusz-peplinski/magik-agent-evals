#!/usr/bin/env node
// A check of the `hooks-only` cell of experiment 5, outside any agent session: with no lint config
// and no AGENTS.md in the project, the edit hook must still report design-system findings on a
// file that breaks the rules (exit 2, `magik/` in the text), and the Stop hook must block.
//
//   node harness/test-hooks-only.mjs
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const base = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants.find((v) => v.id === 'none');
const inline = JSON.parse(readFileSync(join(ROOT, 'experiments', 'E5-enforcement-alone', 'plan.json'), 'utf8')).variants.find((v) => v.id === 'hooks-only');
const variant = { mcp: false, ...base, ...inline };
const workdir = join(tmpdir(), 'magik-evals', 'hook-test', 'hooks-only');
prepare({ subject: join(ROOT, 'subject'), workdir, variant, copyIgnore: config.copyIgnore });
cpSync(join(ROOT, 'controls', 'emoji-icons', 'complied'), workdir, { recursive: true });
console.log('in the project:', ['AGENTS.md', 'oxlint.config.mts', 'stylelint.config.mjs', '.claude/settings.json', '.claude/hooks/magik-lint-file.mjs', '.claude/skills'].map((f) => `${f} ${existsSync(join(workdir, f)) ? 'yes' : 'no'}`).join(', '));
let failed = 0;
const hook = (name, payload) => spawnSync(process.execPath, [join(workdir, '.claude', 'hooks', name)], { cwd: workdir, input: JSON.stringify({ cwd: workdir, session_id: 'hooks-only-test', ...payload }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: workdir } });
for (const file of ['src/App.tsx', 'src/app.css']) {
  const r = hook('magik-lint-file.mjs', { hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: join(workdir, file) } });
  const ok = r.status === 2 && /magik\//.test(r.stderr);
  if (!ok) failed++;
  console.log(`edit hook on ${file}: exit ${r.status} ${ok ? '[as expected]' : '[MISMATCH]'}`);
  console.log(String(r.stderr).trim().split('\n').slice(0, 4).map((l) => `  | ${l.slice(0, 180)}`).join('\n'));
}
const s = hook('magik-stop.mjs', { hook_event_name: 'Stop' });
const ok = s.status === 2 && /magik\//.test(s.stderr);
if (!ok) failed++;
console.log(`stop hook: exit ${s.status} ${ok ? '[as expected]' : '[MISMATCH]'}`);
console.log(String(s.stderr).trim().split('\n').slice(0, 3).map((l) => `  | ${l.slice(0, 180)}`).join('\n'));
rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
process.exit(failed ? 1 : 0);
