#!/usr/bin/env node
// Per stat-cards session: did any write set a type-scale size token in the project's own CSS, was it
// paired with a line height in that write, did lint name magik/paired-leading or the audit report a
// line height, and how the run ended. Written after the data of experiment 10 (descriptive).
//
//   node harness/analyze-writes.mjs [experiment ids...]   default: E10-rule-or-step
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const text = (c) => (typeof c === 'string' ? c : JSON.stringify(c)).replace(/\\n/g, '\n');
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]) : [];
const tab = {}; const exps = process.argv.slice(2).length ? process.argv.slice(2) : ['E10-rule-or-step'];
for (const exp of exps) for (const d of readdirSync(`experiments/${exp}/runs`).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  const dir = `experiments/${exp}/runs/${d}`; if (!existsSync(`${dir}/result.json`)) continue; const v = `${exp.split('-')[0]} ${d.split('__')[1]}`; if (!d.startsWith('stat-cards')) continue;
  const uses = new Map(); let firstSize = null; let rule = false, auditLh = false; let approach = new Set();
  for (const l of readFileSync(`${dir}/stream.jsonl`, 'utf8').split('\n')) { if (!l) continue; let ev; try { ev = JSON.parse(l); } catch { continue; }
    if (ev.type === 'assistant') for (const c of ev.message?.content ?? []) if (c.type === 'tool_use') { const i = c.input ?? {}; const cmd = String(i.command ?? ''); uses.set(c.id, cmd);
      const w = [i.content, i.new_string, /<<|open\(|writeFile|sed -i/.test(cmd) ? cmd : ''].filter(Boolean).join('\n').replace(/\\n/g, '\n');
      if (/font-size:\s*var\(--mg-text-/.test(w) && firstSize === null) firstSize = /line-height:/.test(w) ? 'paired' : 'unpaired';
      if (/<Text\b[^>]*variant=/.test(w)) approach.add('Text'); if (/KeyValueList/.test(w)) approach.add('KeyValueList'); if (/className="[^"]*mg-text-(display|title|heading)/.test(w)) approach.add('class'); }
    if (ev.type === 'user') for (const c of ev.message?.content ?? []) if (c.type === 'tool_result') { const t = text(c.content); if (/magik\/paired-leading/.test(t)) rule = true; if (/ERROR\s+line-height/.test(t)) auditLh = true; } }
  const css = walk(`${dir}/final/src`).filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const r = JSON.parse(readFileSync(`${dir}/result.json`, 'utf8'));
  const key = `size token in own CSS: ${firstSize ?? 'never'}${rule ? ', lint named the rule' : ''}${auditLh ? ', audit reported line-height' : ''} → ${r.score.success ? 'clean' : `FAULT ${r.score.audit.list.map((f) => `${f.property} ${f.value}`).join('; ')}`}`;
  ((tab[v] ??= {})[key] ??= []).push(d.split('__')[2]);
}
for (const [v, m] of Object.entries(tab)) { console.log(`\n${v}`); for (const [k, ids] of Object.entries(m).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${String(ids.length).padStart(2)}  ${k}   [${ids.join(' ')}]`); }
