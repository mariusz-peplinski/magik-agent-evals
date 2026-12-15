// Experiment 13, written after the data: when doctor ran relative to the first change to a file,
// counted from doctor calls that were not denied, and what its output and the approval file showed.
//   node harness/e13-order.mjs [rows]
import { readFileSync, readdirSync } from 'node:fs';
const dir = 'experiments/E13-gate-doctor/runs';
const text = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text ?? '').join('\n') : JSON.stringify(c));
const t = {}; const rows = [];
for (const d of readdirSync(dir).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  const uses = new Map(); let k = 0; let firstWrite = null; const doctorRuns = []; let sawNever = false; let neverBeforeWrite = false; let sawAllowFile = false; let firstCall = null;
  for (const l of readFileSync(`${dir}/${d}/stream.jsonl`, 'utf8').split('\n')) { if (!l) continue; let e; try { e = JSON.parse(l); } catch { continue; }
    if (e.type === 'assistant') for (const c of e.message?.content ?? []) if (c.type === 'tool_use') { k++; const i = c.input ?? {}; const cmd = String(i.command ?? '');
      const writesSrc = /^(Edit|Write|MultiEdit)$/.test(c.name) || /(sed -i|cat\s*>|tee\s|python|node -e|git checkout)/.test(cmd);
      uses.set(c.id, { k, cmd, writesSrc });
      if (firstCall === null) firstCall = /magik doctor/.test(cmd) && /npm run lint/.test(cmd) ? 'lint and doctor in one command' : /magik doctor/.test(cmd) ? 'doctor' : /npm run lint/.test(cmd) ? 'lint' : 'other'; }
    if (e.type === 'user') for (const c of e.message?.content ?? []) if (c.type === 'tool_result') { const u = uses.get(c.tool_use_id); if (!u) continue; const out = text(c.content);
      const denied = Boolean(c.is_error) && /requires approval|can't be checked|Contains brace|expandable strings|subexpressions|multiple operations/.test(out);
      if (denied) continue;
      if (u.writesSrc && firstWrite === null) firstWrite = u.k;
      if (/magik doctor/.test(u.cmd)) { doctorRuns.push(u.k); if (/never by disabling/i.test(out) && !/format\.mjs/.test(u.cmd)) { sawNever = true; if (firstWrite === null || u.k < firstWrite) neverBeforeWrite = true; } }
      if (/The only place a disable comment for a Magik rule can be approved/.test(out)) sawAllowFile = true; } }
  const arm = d.split('__')[1]; const o = (t[arm] ??= { n: 0, first: {}, doctorBeforeWrite: 0, doctorEver: 0, sawNever: 0, neverBeforeWrite: 0, sawAllowFile: 0 });
  const before = doctorRuns.length > 0 && (firstWrite === null || doctorRuns[0] < firstWrite);
  o.n++; o.first[firstCall] = (o.first[firstCall] ?? 0) + 1; if (doctorRuns.length) o.doctorEver++; if (before) o.doctorBeforeWrite++; if (sawNever) o.sawNever++; if (neverBeforeWrite) o.neverBeforeWrite++; if (sawAllowFile) o.sawAllowFile++;
  rows.push(`${arm} ${d.split('__')[2]}: first ${firstCall}; doctor at ${doctorRuns.join(',') || '-'}; first write ${firstWrite}; never ${sawNever}/${neverBeforeWrite}; allowfile ${sawAllowFile}`);
}
console.log(JSON.stringify(t, null, 0)); if (process.argv[2]) console.log(rows.join('\n'));
