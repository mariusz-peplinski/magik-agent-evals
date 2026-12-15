#!/usr/bin/env node
// No-API description of the kept end states, written before amendment 10 to choose tasks: per
// task, how many end states have type declarations of their own (font-size, font-weight,
// line-height in the project's CSS) and how many the design system's lint at its current commit
// would report where the released lint did not (kinds fontWeight, lineHeight, fontSizeFamily of
// checkDeclaration, and the condition of magik/paired-leading). Read-only.
//
//   node harness/check-new-lint-on-kept.mjs <design system checkout>
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ds = resolve(process.argv[2] ?? '../magik-design-system');
const { checkDeclaration } = await import(pathToFileURL(join(ds, 'lint/forbidden.mjs')));
const { getData } = await import(pathToFileURL(join(ds, 'lint/data.mjs')));
const postcss = (await import(pathToFileURL(join(ds, 'node_modules/postcss/lib/postcss.mjs')))).default;
const data = getData();
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]) : [];
const baseCss = readFileSync('subject/src/app.css', 'utf8');
const tab = {};
for (const exp of readdirSync('experiments').sort()) {
  if (/^X|^E0/.test(exp)) continue; // controls and pilots
  const base = `experiments/${exp}/runs`; if (!existsSync(base)) continue;
  for (const d of readdirSync(base)) {
    const src = `${base}/${d}/final/src`; if (!existsSync(src) || !existsSync(`${base}/${d}/result.json`)) continue;
    const task = d.split('__')[0]; const t = (tab[task] ??= { n: 0, type: 0, weight: 0, leading: 0, family: 0, unpaired: 0, any: 0 });
    t.n++; const kinds = new Set(); let type = false;
    for (const f of walk(src).filter((f) => f.endsWith('.css'))) {
      let root; try { root = postcss.parse(readFileSync(f, 'utf8')); } catch { continue; }
      root.walkDecls((x) => {
        if (!/^(font-size|font-weight|line-height)$/i.test(x.prop)) return;
        if (x.prop === 'font-weight' && x.value === '600' && x.parent?.selector === '.app__title') return; // the subject's own line
        type = true;
        for (const r of checkDeclaration(x.prop.toLowerCase(), x.value, data)) if (['fontWeight', 'lineHeight', 'fontSizeFamily'].includes(r.kind)) kinds.add(r.kind);
      });
      root.walkRules((rule) => { let size = false, lead = false; rule.each((n) => { if (n.type !== 'decl') return; const p = n.prop.toLowerCase(); if (p === 'line-height' || p === 'font') lead = true; else if (p === 'font-size' && /^var\(\s*--mg-text-/.test(n.value.trim())) size = true; }); if (size && !lead) kinds.add('unpaired'); });
    }
    if (type) t.type++; if (kinds.has('fontWeight')) t.weight++; if (kinds.has('lineHeight')) t.leading++; if (kinds.has('fontSizeFamily')) t.family++; if (kinds.has('unpaired')) t.unpaired++; if (kinds.size) t.any++;
  }
}
console.log('task'.padEnd(20), 'end states | own type CSS | literal weight | literal line height | other-family size | unpaired size | any new finding');
for (const [task, t] of Object.entries(tab)) console.log(task.padEnd(20), String(t.n).padStart(6), String(t.type).padStart(14), String(t.weight).padStart(15), String(t.leading).padStart(17), String(t.family).padStart(17), String(t.unpaired).padStart(15), String(t.any).padStart(14));
