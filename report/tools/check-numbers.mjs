// Lists every "n of N" in the two sources that data/numbers.json does not hold. node tools/check-numbers.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const numbers = JSON.parse(readFileSync(join(root, 'data', 'numbers.json'), 'utf8'));
const known = new Set([...Object.values(numbers.counts).map((c) => `${c[0]}/${c[1]}`), ...numbers.checked.map((c) => `${c[0]}/${c[1]}`)]);
let unknown = 0;
for (const file of ['paper/paper.src.md', 'article/index.src.md', 'article/index.en.src.md'].filter((f) => existsSync(join(root, f)))) {
  const text = readFileSync(join(root, file), 'utf8').replace(/```chart[\s\S]*?```/g, (m) => m.replace(/"k":"[^"]*"/g, ''));
  const re = /(\d+)(?:\/|(?: [\p{L}-]+){0,3}? (?:of|z|na) )(\d+)(?![\d.,]*\s?(?:px|KB|USD|%))/gu;
  let m;
  while ((m = re.exec(text))) {
    if (known.has(`${m[1]}/${m[2]}`)) continue;
    unknown++;
    console.log(`${file}: ${m[1]}/${m[2]}  …${text.slice(Math.max(0, m.index - 50), m.index + m[0].length + 30).replace(/\s+/g, ' ')}…`);
  }
}
console.log(unknown ? `${unknown} pair(s) not in numbers.json` : 'every pair is in numbers.json');
