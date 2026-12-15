#!/usr/bin/env node
// Median thinking tokens per session, from the result event of every kept session.
//
//   node harness/thinking-tokens.mjs
//
// Prints one line per model over all sessions, then one line per model and variant for the
// conflict tasks (`emoji-icons`, `stat-cards`) of the scored experiments. A session's figure is
// the sum of `thinkingTokens` over the models in `modelUsage`; the session counts for the model
// that wrote most of its output.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'experiments');
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return n % 2 ? sorted[n >> 1] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
};

const all = {}, cells = {};
for (const experiment of fs.readdirSync(root).sort()) {
  const runs = path.join(root, experiment, 'runs');
  if (!fs.existsSync(runs)) continue;
  for (const run of fs.readdirSync(runs)) {
    const stream = path.join(runs, run, 'stream.jsonl');
    if (!fs.existsSync(stream)) continue;
    const result = fs.readFileSync(stream, 'utf8').split('\n').filter((line) => line.includes('"type":"result"')).map((line) => JSON.parse(line)).pop();
    if (!result?.modelUsage) continue;
    const [model] = Object.entries(result.modelUsage).sort((a, b) => (b[1].outputTokens ?? 0) - (a[1].outputTokens ?? 0))[0];
    const tokens = Object.values(result.modelUsage).reduce((sum, usage) => sum + (usage.thinkingTokens ?? 0), 0);
    (all[model] ??= []).push(tokens);
    const cell = /^(emoji-icons|stat-cards)__(.+)__\d+$/.exec(run);
    if (cell && /^E\d/.test(experiment) && !/pilot|screen/.test(experiment)) {
      const key = `${model}  ${cell[2]}`;
      ((cells[key] ??= { values: [], experiments: new Set() }).values.push(tokens));
      cells[key].experiments.add(experiment);
    }
  }
}

console.log('All sessions');
for (const [model, values] of Object.entries(all).sort()) {
  console.log(`  ${model.padEnd(20)} n=${String(values.length).padEnd(4)} median=${median(values)}  with none: ${values.filter((v) => v === 0).length}`);
}
console.log('\nConflict tasks, by model and variant');
for (const [key, { values, experiments }] of Object.entries(cells).sort()) {
  console.log(`  ${key.padEnd(44)} n=${String(values.length).padEnd(4)} median=${String(median(values)).padEnd(7)} ${[...experiments].join(', ')}`);
}
