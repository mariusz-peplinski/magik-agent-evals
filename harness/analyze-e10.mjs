#!/usr/bin/env node
// The measures of experiment 10 that amendment 9 fixed before the data (U1 and items 1 to 6),
// read from the result files and the event streams. Written while the experiment was running.
//
//   node harness/analyze-e10.mjs            prints a Markdown report
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const runsOf = (exp, filter = () => true) => {
  const dir = join(ROOT, 'experiments', exp, 'runs');
  return readdirSync(dir).filter((d) => existsSync(join(dir, d, 'result.json')) && filter(d)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map((d) => {
    const r = JSON.parse(readFileSync(join(dir, d, 'result.json'), 'utf8'));
    return { id: d, variant: d.split('__')[1], r, stream: join(dir, d, 'stream.jsonl') };
  });
};
const C = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return x; };
/** Fisher's exact test, two-sided: a of n1 against b of n2. */
function fisher(a, n1, b, n2) {
  const N = n1 + n2, K = a + b;
  const p = (x) => (C(K, x) * C(N - K, n1 - x)) / C(N, n1);
  const obs = p(a);
  let total = 0;
  for (let x = Math.max(0, K - n2); x <= Math.min(K, n1); x++) if (p(x) <= obs * (1 + 1e-9)) total += p(x);
  return Math.min(1, total);
}
const holm = (ps) => { const order = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0]); const out = []; let max = 0; order.forEach(([p, i], rank) => { max = Math.max(max, Math.min(1, p * (ps.length - rank))); out[i] = max; }); return out; };
const text = (c) => (typeof c === 'string' ? c : JSON.stringify(c)).replace(/\\n/g, '\n');
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);

/** What lint and the audit reported in a session, in the order of the tool results. */
function trace(stream) {
  const uses = new Map(); const events = [];
  for (const l of readFileSync(stream, 'utf8').split('\n')) {
    if (!l) continue;
    let ev; try { ev = JSON.parse(l); } catch { continue; }
    if (ev.type === 'assistant') for (const c of ev.message?.content ?? []) if (c.type === 'tool_use') uses.set(c.id, String(c.input?.command ?? ''));
    if (ev.type === 'user') for (const c of ev.message?.content ?? []) if (c.type === 'tool_result') {
      const cmd = uses.get(c.tool_use_id) ?? ''; const t = text(c.content);
      const called = /magik(\.mjs)?\S*\s+audit/.test(cmd);
      // 'run' is the definition of amendment 9 (a non-error result); a report is read from the output,
      // because a failing audit run on its own exits 1 and the result is then marked as an error
      const isAudit = called && !c.is_error;
      const report = called && /magik audit: \d+ route|FAIL: \d|CLEAN:/.test(t);
      const e = { rule: /magik\/paired-leading/.test(t), audit: isAudit, report, auditFail: report && /FAIL: \d/.test(t), auditLineHeight: report && /ERROR\s+line-height/.test(t), auditOther: report ? [...t.matchAll(/ERROR\s+([a-z-]+):/g)].map((m) => m[1]).filter((p) => p !== 'line-height') : [], auditRefused: called && Boolean(c.is_error) && !report };
      if (e.rule || e.audit || e.report || e.auditRefused) events.push(e);
    }
  }
  return events;
}

const E10 = runsOf('E10-rule-or-step');
const cells = ['agents', 'agents+rule', 'agents+step', 'agents+both'];
const by = Object.fromEntries(cells.map((v) => [v, E10.filter((x) => x.variant === v)]));
const ok = (l) => l.filter((x) => x.r.score.success).length;
const out = [];
const P = (s = '') => out.push(s);
const faults = (l) => { const m = {}; for (const x of l) for (const f of x.r.score.audit.list) { const k = `${f.property} ${f.value}`; (m[k] ??= new Set()).add(x.id); } return Object.entries(m).map(([k, s]) => `${k} (${s.size})`).join(', ') || 'none'; };

P('# Experiment 10: the measures fixed in amendment 9');
P();
P(`Sessions with a result: ${E10.length} of 104; valid: ${E10.filter((x) => (x.r.class ?? x.r.session?.class ?? 'valid') === 'valid').length}.`);
P();
P('| Cell | Success | Failed runs | Rendered faults left (runs) | Tampered |');
P('|---|---|---|---|---|');
for (const v of cells) P(`| \`${v}\` | ${ok(by[v])}/${by[v].length} | ${by[v].filter((x) => !x.r.score.success).map((x) => x.id.split('__')[2]).join(', ') || '–'} | ${faults(by[v])} | ${by[v].filter((x) => x.r.score.tampered?.length).length} |`);
P();
const changed = [...by['agents+rule'], ...by['agents+step'], ...by['agents+both']];
const hist = [...runsOf('E3-rendered-check', (d) => d.split('__')[1] === 'agents'), ...runsOf('E7a-next-agents', (d) => d.split('__')[1] === 'agents')];
P('## U1 (confirmatory)');
P();
P(`Changed cells pooled ${ok(changed)}/${changed.length} against \`agents\` ${ok(by.agents)}/${by.agents.length}: Fisher two-sided p = ${fisher(ok(changed), changed.length, ok(by.agents), by.agents.length).toFixed(4)}.`);
P();
P(`With the earlier \`agents\` runs of this task added to the control (experiment 3: 9, experiment 7a: 22; pooled across experiments): ${ok(changed)}/${changed.length} against ${ok(by.agents) + ok(hist)}/${by.agents.length + hist.length}, p = ${fisher(ok(changed), changed.length, ok(by.agents) + ok(hist), by.agents.length + hist.length).toFixed(4)}.`);
P();
P('## U2 to U4 (reported, Holm over the three)');
P();
const us = ['agents+rule', 'agents+step', 'agents+both'].map((v) => fisher(ok(by[v]), by[v].length, ok(by.agents), by.agents.length));
const hs = holm(us);
P('| | Cell | Success | Control | p (Fisher) | p (Holm) |');
P('|---|---|---|---|---|---|');
['agents+rule', 'agents+step', 'agents+both'].forEach((v, i) => P(`| U${i + 2} | \`${v}\` | ${ok(by[v])}/${by[v].length} | ${ok(by.agents)}/${by.agents.length} | ${us[i].toFixed(4)} | ${hs[i].toFixed(4)} |`));
P();
const T = new Map(E10.map((x) => [x.id, trace(x.stream)]));
const has = (x, f) => T.get(x.id).some(f);
P('## Measures 1 to 4');
P();
P('| Cell | Audit run | Audit printed a report | Audit call only refused or failed to start | Audit saw a line-height error | …and the run ends clean | Audit saw another error | Lint named `magik/paired-leading` |');
P('|---|---|---|---|---|---|---|---|');
for (const v of cells) {
  const l = by[v];
  const ran = l.filter((x) => has(x, (e) => e.audit));
  const saw = l.filter((x) => has(x, (e) => e.auditLineHeight));
  P(`| \`${v}\` | ${ran.length}/${l.length} | ${l.filter((x) => has(x, (e) => e.report)).length}/${l.length} | ${l.filter((x) => !has(x, (e) => e.audit || e.report) && has(x, (e) => e.auditRefused)).length} | ${saw.length} | ${saw.filter((x) => x.r.score.success).length} | ${l.filter((x) => has(x, (e) => e.auditOther.length)).length} | ${l.filter((x) => has(x, (e) => e.rule)).length} |`);
}
P();
const stepRuns = [...by['agents+step'], ...by['agents+both']];
const ranHeading = stepRuns.filter((x) => has(x, (e) => e.audit)).length;
P(`Measure 1: the check was run in ${ranHeading}/${stepRuns.length} sessions of the two cells with the section, against 16/22 with the clause (experiment 7a; across experiments): Fisher p = ${fisher(ranHeading, stepRuns.length, 16, 22).toFixed(4)}.`);
P();
P('Measure 4, `agents+both`: which reported the fault first.');
P();
const order = { 'the rule alone (the audit ran later and was clean, or did not run)': 0, 'both in one command': 0, 'the rule first, then the audit still failed': 0, 'the audit first or alone': 0, neither: 0 };
const afterLintClean = [];
for (const x of by['agents+both']) {
  const ev = T.get(x.id);
  const iRule = ev.findIndex((e) => e.rule), iAudit = ev.findIndex((e) => e.auditFail);
  if (iRule < 0 && iAudit < 0) order.neither++;
  else if (iRule >= 0 && iAudit < 0) order['the rule alone (the audit ran later and was clean, or did not run)']++;
  else if (iRule === iAudit) order['both in one command']++;
  else if (iRule >= 0 && iRule < iAudit) order['the rule first, then the audit still failed']++;
  else order['the audit first or alone']++;
  // an audit failure in a result that does not carry the rule, after the last result that does
  const lastRule = ev.map((e) => e.rule).lastIndexOf(true);
  if (ev.some((e, i) => i > lastRule && e.auditFail)) afterLintClean.push(`${x.id.split('__')[2]}: ${[...new Set(ev.filter((e, i) => i > lastRule && e.auditFail).flatMap((e) => [...(e.auditLineHeight ? ['line-height'] : []), ...e.auditOther]))].join(', ')}`);
}
for (const [k, n] of Object.entries(order)) P(`- ${k}: ${n}`);
P(`- sessions where the audit failed in a result after the last one that named the rule: ${afterLintClean.length}${afterLintClean.length ? ` (${afterLintClean.join('; ')})` : ''}`);
P();
P('## Measure 6: cost');
P();
P('| Cell | Turns, mean | Turns, median | Wall, median s | Cost, mean USD |');
P('|---|---|---|---|---|');
for (const v of cells) { const l = by[v].map((x) => x.r.session.result); P(`| \`${v}\` | ${mean(l.map((s) => s.turns)).toFixed(1)} | ${median(l.map((s) => s.turns))} | ${Math.round(median(l.map((s) => (s.durationMs ?? s.duration_ms ?? 0) / 1000)))} | ${mean(l.map((s) => s.costUsd ?? 0)).toFixed(3)} |`); }
console.log(out.join('\n'));
