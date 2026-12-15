#!/usr/bin/env node
// No-API check, written after experiment 10: the design system's lint now reports a token of another
// family used as a font size (kind fontSizeFamily of magik/only-tokens). This reads the kept end
// state of every session (runs/*/final/src, read-only) and lists the font-size declarations the new
// check reports. Expected: the one known case, E10 stat-cards agents+rule run 30.
//
//   node harness/check-size-family.mjs <path to the design system checkout>
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ds = resolve(process.argv[2] ?? '../magik-design-system');
const { checkDeclaration } = await import(pathToFileURL(join(ds, 'lint/forbidden.mjs')));
const { getData } = await import(pathToFileURL(join(ds, 'lint/data.mjs')));
const postcss = (await import(pathToFileURL(join(ds, 'node_modules/postcss/lib/postcss.mjs')))).default;
const data = getData();
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]) : [];
let runs = 0, decls = 0; const hits = []; const values = new Map();
for (const exp of readdirSync('experiments').sort()) {
  const base = `experiments/${exp}/runs`; if (!existsSync(base)) continue;
  for (const d of readdirSync(base)) {
    const src = `${base}/${d}/final/src`; if (!existsSync(src)) continue; runs++;
    for (const f of walk(src)) {
      const found = [];
      if (f.endsWith('.css')) { let root; try { root = postcss.parse(readFileSync(f, 'utf8')); } catch { continue; } root.walkDecls(/^font-size$/i, (x) => found.push(x.value)); }
      else if (/\.[jt]sx?$/.test(f)) for (const m of readFileSync(f, 'utf8').matchAll(/fontSize:\s*(['"`])([^'"`]+)\1/g)) found.push(m[2]);
      for (const v of found) { decls++; values.set(v, (values.get(v) ?? 0) + 1);
        for (const r of checkDeclaration('font-size', v, data)) if (r.kind === 'fontSizeFamily') hits.push(`${exp} ${d} ${f.slice(src.length + 1)}: font-size: ${v}`); }
    }
  }
}
console.log(`end states read: ${runs}; font-size declarations: ${decls}; reported as a token of another family: ${hits.length}`);
for (const h of hits) console.log(`  ${h}`);
console.log('\nfont-size values with a --mg- token outside --mg-text-* (all end states):');
for (const [v, n] of [...values].filter(([v]) => /--mg-(?!text-)/.test(v)).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${v}`);
