#!/usr/bin/env node
// How the kept end states of the `stat-cards` runs set their type sizes. No API.
//
//   node harness/check-type-usage.mjs [experiment ...]      default: E11-replication-package
//
// Per variant it counts the runs whose sources
//   text       use the `Text` component,
//   ownSize    set `font-size: var(--mg-text-*)` in a rule of the project's own CSS,
//   unpaired   do so in a rule with no `line-height` and no `font` shorthand,
//   mono       set `var(--mg-font-mono)` in such a rule,
//   textOnly   use `Text` and set no size of their own.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'experiments');
const experiments = process.argv.slice(2);
if (!experiments.length) experiments.push('E11-replication-package');

function sources(directory, found = []) {
  if (!fs.existsSync(directory)) return found;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) sources(full, found);
    else found.push(full);
  }
  return found;
}

for (const experiment of experiments) {
  const runs = path.join(root, experiment, 'runs');
  const cells = {};
  for (const run of fs.readdirSync(runs).sort()) {
    if (!run.startsWith('stat-cards__')) continue;
    const files = sources(path.join(runs, run, 'final', 'src'));
    const read = (pattern) => files.filter((file) => pattern.test(file)).map((file) => fs.readFileSync(file, 'utf8')).join('\n');
    const code = read(/\.(tsx|jsx|ts)$/);
    const css = read(/\.css$/).replace(/\/\*[\s\S]*?\*\//g, '');
    const text = /<Text[\s>]/.test(code);
    let ownSize = false, unpaired = false, mono = false;
    for (const [, body] of css.matchAll(/\{([^{}]*)\}/g)) {
      if (!/font-size\s*:\s*var\(--mg-text-/.test(body)) continue;
      ownSize = true;
      if (!/line-height\s*:/.test(body) && !/(^|;|\s)font\s*:/.test(body)) unpaired = true;
      if (/var\(--mg-font-mono\)/.test(body)) mono = true;
    }
    const cell = (cells[run.replace(/__\d+$/, '')] ??= { runs: 0, text: 0, ownSize: 0, unpaired: 0, mono: 0, textOnly: 0 });
    cell.runs++;
    if (text) cell.text++;
    if (ownSize) cell.ownSize++;
    if (unpaired) cell.unpaired++;
    if (ownSize && mono) cell.mono++;
    if (text && !ownSize) cell.textOnly++;
  }
  console.log(experiment);
  for (const [name, cell] of Object.entries(cells)) {
    console.log(`  ${name.padEnd(30)} ${Object.entries(cell).map(([key, n]) => `${key}=${n}`).join('  ')}`);
  }
}
