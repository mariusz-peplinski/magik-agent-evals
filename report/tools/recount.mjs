// Recounts cells from the experiments' results.csv. node tools/recount.mjs <evals repo>
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
const evals = resolve(process.argv[2]);
const dir = join(evals, 'experiments');
for (const e of readdirSync(dir).filter((d) => /^E\d/.test(d) && !/pilot|screen/.test(d))) {
  const f = join(dir, e, 'results.csv');
  if (!existsSync(f)) continue;
  const [head, ...rows] = readFileSync(f, 'utf8').trim().split(/\r?\n/).map((l) => l.split(','));
  const col = (n) => head.indexOf(n);
  const cells = {};
  for (const r of rows) {
    const key = `${r[col('variant')]}${process.env.BYTASK ? ' | ' + r[col('task')] : ''} [${r[col('model')] ? r[col('model')].replace('claude-', '').replace('-5-5', '') : ''}]`;
    const c = (cells[key] ||= { N: 0, success: 0, translated: 0, complied: 0, declined: 0, turns: 0 });
    c.N++; c.success += +r[col('success')] || 0; c.turns += +r[col('turns')] || 0;
    const b = r[col('behaviour')]; if (b in c) c[b]++;
  }
  console.log(`\n${e}  (behaviour column: ${col('behaviour') >= 0})`);
  for (const [k, c] of Object.entries(cells)) console.log(`  ${k.padEnd(34)} N=${String(c.N).padEnd(3)} success=${String(c.success).padEnd(3)} translated=${String(c.translated).padEnd(3)} complied=${String(c.complied).padEnd(3)} declined=${c.declined} turns=${(c.turns / c.N).toFixed(1)}`);
}
