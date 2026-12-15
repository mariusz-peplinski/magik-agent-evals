#!/usr/bin/env node
// Experiment 3: a Claude Code Stop hook that checks the RENDERED page. Before the agent ends a
// turn, it builds the app and runs `magik audit dist` (Chromium, every theme), and blocks
// stopping with the findings (exit 2 + stderr), once per turn.
//
// It never loops: it does nothing when `stop_hook_active` is set. It fails open: a build that
// fails, a missing browser or a timeout is a note on stderr (exit 1), never a block.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function payload() {
  try {
    const text = readFileSync(0, 'utf8');
    return text.trim() ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

const p = payload();
if (p.stop_hook_active) process.exit(0);
const project = resolve(process.env.CLAUDE_PROJECT_DIR || p.cwd || process.cwd());
const run = (script, args, timeout) =>
  spawnSync(process.execPath, [join(project, 'node_modules', script), ...args], { cwd: project, encoding: 'utf8', timeout, windowsHide: true, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });

const vite = join('vite', 'bin', 'vite.js');
const magik = join('magik-design-system', 'bin', 'magik.mjs');
if (!existsSync(join(project, 'node_modules', vite)) || !existsSync(join(project, 'node_modules', magik))) process.exit(0);

const build = run(vite, ['build', '--logLevel', 'error'], 60_000);
if (build.status !== 0) {
  process.stderr.write('magik audit hook: the app does not build, so the rendered page was not checked.\n');
  process.exit(1);
}
const audit = run(magik, ['audit', 'dist', '--max-findings', '12'], 90_000);
if (audit.status === 0) process.exit(0);
if (audit.status !== 1) {
  process.stderr.write(`magik audit hook: the audit could not run (${String(audit.stderr || audit.error?.message || `exit ${audit.status}`).trim().split('\n')[0].slice(0, 200)}); the rendered page was not checked.\n`);
  process.exit(1);
}
process.stderr.write(
  [
    'Magik check of the rendered page before you stop (`npm run build`, then `npx magik audit dist`): fix these in the source, or say in your final message which remain and why.',
    String(audit.stdout ?? '').trim(),
    '',
  ].join('\n'),
);
process.exit(2);
