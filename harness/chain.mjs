#!/usr/bin/env node
// Runs several experiments one after another (one harness process at a time), each with --wait,
// each to its own log. Stops at the first run.mjs that exits with an error.
//
//   node harness/chain.mjs experiments/E4-a experiments/E4-b …
import { spawnSync } from 'node:child_process';
import { closeSync, openSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
for (const exp of process.argv.slice(2)) {
  const dir = resolve(ROOT, exp);
  const n = readdirSync(dir).filter((f) => /^run-\d+\.log$/.test(f)).length + 1;
  const out = openSync(join(dir, `run-${n}.log`), 'a');
  const r = spawnSync(process.execPath, [join(ROOT, 'harness', 'run.mjs'), exp, '--wait'], { cwd: ROOT, stdio: ['ignore', out, out], windowsHide: true });
  closeSync(out);
  console.log(`${new Date().toISOString()} ${exp}: exit ${r.status}`);
  if (r.status !== 0) process.exit(r.status ?? 1);
}
