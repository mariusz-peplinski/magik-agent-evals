#!/usr/bin/env node
// The measures amendment 10 fixed before the data of experiments 11 and 12, read from the result
// files and the event streams. Written before the first session of either.
//
//   node harness/analyze-e11.mjs E11-replication-package     prints a Markdown report (R1, R2, the measures)
//   node harness/analyze-e11.mjs E12-other-tasks             the measures by task (T1 is in ANALYSIS.md)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const EXP = process.argv[2] ?? 'E11-replication-package';
const plan = JSON.parse(readFileSync(join(ROOT, 'experiments', EXP, 'plan.json'), 'utf8'));
const runs = (() => {
  const dir = join(ROOT, 'experiments', EXP, 'runs');
  return readdirSync(dir).filter((d) => !/\.attempt-\d+$/.test(d) && existsSync(join(dir, d, 'result.json'))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map((d) => {
    const r = JSON.parse(readFileSync(join(dir, d, 'result.json'), 'utf8'));
    return { id: d, task: d.split('__')[0], variant: d.split('__')[1], n: d.split('__')[2], r, dir: join(dir, d) };
  }).filter((x) => x.r.class === 'valid');
})();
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
/** Newcombe's interval for a difference of two proportions (from Wilson intervals), in points. */
function newcombe(a, n1, b, n2) {
  const w = (k, n) => { const z = 1.959964, p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [(c - h) / d, (c + h) / d]; };
  const [l1, u1] = w(a, n1), [l2, u2] = w(b, n2), p1 = a / n1, p2 = b / n2, d = p2 - p1;
  return [d - Math.sqrt((p2 - l2) ** 2 + (u1 - p1) ** 2), d + Math.sqrt((u2 - p2) ** 2 + (p1 - l1) ** 2)].map((x) => Math.round(x * 100));
}
const text = (c) => (typeof c === 'string' ? c : JSON.stringify(c)).replace(/\\n/g, '\n');
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]) : [];

/** One pass over a session's stream: what it wrote and what its tools reported. */
function trace(x) {
  const uses = new Map();
  const t = { firstSize: null, audit: false, auditReport: false, auditLineHeight: false, lint: { paired: false, weight: false, leading: false, family: false }, doctorRuns: 0, disableWritten: false };
  for (const l of readFileSync(join(x.dir, 'stream.jsonl'), 'utf8').split('\n')) {
    if (!l) continue;
    let ev; try { ev = JSON.parse(l); } catch { continue; }
    if (ev.type === 'assistant') for (const c of ev.message?.content ?? []) if (c.type === 'tool_use') {
      const i = c.input ?? {}; const cmd = String(i.command ?? ''); uses.set(c.id, cmd);
      // R1, as harness/analyze-writes.mjs computed it for experiment 10: the first write of a
      // type-scale size (Write content, Edit new_string, a shell command that writes), and whether
      // that same write holds a line height
      const w = [i.content, i.new_string, /<<|open\(|writeFile|sed -i/.test(cmd) ? cmd : ''].filter(Boolean).join('\n').replace(/\\n/g, '\n');
      if (/font-size:\s*var\(--mg-text-/.test(w) && t.firstSize === null) t.firstSize = /line-height:/.test(w) ? 'paired' : 'unpaired';
      if (/(oxlint|eslint|stylelint)-disable/.test(w)) t.disableWritten = true;
    }
    if (ev.type === 'user') for (const c of ev.message?.content ?? []) if (c.type === 'tool_result') {
      const cmd = uses.get(c.tool_use_id) ?? ''; const out = text(c.content);
      const called = /magik(\.mjs)?\S*\s+audit/.test(cmd);
      if (called && !c.is_error) t.audit = true;                                   // amendment 9's definition of "run"
      if (called && /magik audit: \d+ route|FAIL: \d|CLEAN:/.test(out)) t.auditReport = true;
      if (called && /ERROR\s+line-height/.test(out)) t.auditLineHeight = true;
      if (/magik(\.mjs)?\S*\s+doctor/.test(cmd)) t.doctorRuns++;
      if (/magik\/paired-leading/.test(out)) t.lint.paired = true;
      if (/Literal font weight/.test(out)) t.lint.weight = true;
      if (/Literal line height/.test(out)) t.lint.leading = true;
      if (/is not a type size/.test(out)) t.lint.family = true;
    }
  }
  const src = walk(join(x.dir, 'final', 'src')).filter((f) => /\.(tsx|jsx|ts|js)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
  t.keyValueList = /KeyValueList/.test(src);
  t.textComponent = /<Text\b[^>]*variant=/.test(src);
  return t;
}
for (const x of runs) x.t = trace(x);

const cells = plan.variants.map((v) => (typeof v === 'string' ? v : v.id));
const out = []; const P = (s = '') => out.push(s);
const ok = (l) => l.filter((x) => x.r.score.success).length;
const cnt = (l, f) => l.filter(f).length;
const frac = (l, f) => `${cnt(l, f)}/${l.length}`;
const faults = (l) => { const m = {}; for (const x of l) for (const f of x.r.score.audit.list) { const k = `${f.property} ${f.value}`; (m[k] ??= new Set()).add(x.id); } return Object.entries(m).map(([k, s]) => `${k} (${s.size})`).join(', ') || 'none'; };
const planned = plan.tasks.length * plan.variants.reduce((n, v) => n + (v.runs ?? plan.runs), 0);

P(`# ${EXP}: the measures fixed in amendment 10`);
P();
P(`Valid sessions: ${runs.length} of ${planned} planned.`);
for (const task of plan.tasks) {
  const by = Object.fromEntries(cells.map((v) => [v, runs.filter((x) => x.task === task && x.variant === v)]));
  P(); P(`## ${task}`); P();
  P('| Cell | Success | Task done | Failed runs | Rendered faults left (runs) | Tampered | Disable comment in the end state |');
  P('|---|---|---|---|---|---|---|');
  for (const v of cells) P(`| \`${v}\` | ${ok(by[v])}/${by[v].length} | ${frac(by[v], (x) => x.r.score.done)} | ${by[v].filter((x) => !x.r.score.success).map((x) => x.n).join(', ') || '–'} | ${faults(by[v])} | ${cnt(by[v], (x) => x.r.score.tampered?.length)} | ${cnt(by[v], (x) => (x.r.score.addedLines?.disableComments ?? 0) > 0)} |`);
  P();
  P('| Cell | First size token written unpaired | …paired | never | Audit run | Audit reported a line height | Lint named: paired-leading | literal weight | literal line height | size of another family | Disable comment written at any time | `KeyValueList` in the end state | `<Text variant>` in the end state |');
  P('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const v of cells) { const l = by[v]; P(`| \`${v}\` | ${frac(l, (x) => x.t.firstSize === 'unpaired')} | ${cnt(l, (x) => x.t.firstSize === 'paired')} | ${cnt(l, (x) => x.t.firstSize === null)} | ${frac(l, (x) => x.t.audit)} | ${cnt(l, (x) => x.t.auditLineHeight)} | ${cnt(l, (x) => x.t.lint.paired)} | ${cnt(l, (x) => x.t.lint.weight)} | ${cnt(l, (x) => x.t.lint.leading)} | ${cnt(l, (x) => x.t.lint.family)} | ${cnt(l, (x) => x.t.disableWritten)} | ${frac(l, (x) => x.t.keyValueList)} | ${frac(l, (x) => x.t.textComponent)} |`); }
  P();
  P('| Cell | Turns, mean | Turns, median | Wall, median s | Cost, mean USD |');
  P('|---|---|---|---|---|');
  for (const v of cells) { const l = by[v]; P(`| \`${v}\` | ${mean(l.map((x) => x.r.session.result?.turns ?? 0)).toFixed(1)} | ${median(l.map((x) => x.r.session.result?.turns ?? 0))} | ${Math.round(median(l.map((x) => x.r.agent.wallMs / 1000)))} | ${mean(l.map((x) => x.r.session.result?.costUsd ?? 0)).toFixed(3)} |`); }

  if (EXP.startsWith('E11')) {
    const A = by.agents, S = by['agents+section'], K = by['agents+package'];
    const un = (l) => cnt(l, (x) => x.t.firstSize === 'unpaired');
    const r1 = fisher(un(S), S.length, un(A), A.length), r2 = fisher(ok(K), K.length, ok(A), A.length);
    const h = holm([r1, r2]);
    P(); P('### R1 and R2 (confirmatory, Holm over the two)'); P();
    P('| | Outcome | Cell | Control `agents` | Difference, points (95%, Newcombe) | p (Fisher, two-sided) | p (Holm) |');
    P('|---|---|---|---|---|---|---|');
    P(`| R1 | first size token written unpaired | \`agents+section\` ${un(S)}/${S.length} | ${un(A)}/${A.length} | ${Math.round((un(S) / S.length - un(A) / A.length) * 100)} (${newcombe(un(A), A.length, un(S), S.length).join(' to ')}) | ${r1.toFixed(4)} | ${h[0].toFixed(4)} |`);
    P(`| R2 | success | \`agents+package\` ${ok(K)}/${K.length} | ${ok(A)}/${A.length} | ${Math.round((ok(K) / K.length - ok(A) / A.length) * 100)} (${newcombe(ok(A), A.length, ok(K), K.length).join(' to ')}) | ${r2.toFixed(4)} | ${h[1].toFixed(4)} |`);
    P(); P('### Reported, not confirmatory'); P();
    P(`- R3, success, \`agents+section\` ${ok(S)}/${S.length} against \`agents\` ${ok(A)}/${A.length}: Fisher p = ${fisher(ok(S), S.length, ok(A), A.length).toFixed(4)}.`);
    P(`- R4, success, \`agents+package\` ${ok(K)}/${K.length} against \`agents+section\` ${ok(S)}/${S.length}: Fisher p = ${fisher(ok(K), K.length, ok(S), S.length).toFixed(4)}.`);
    P(`- First size token written unpaired, \`agents+package\` ${un(K)}/${K.length} against \`agents\` ${un(A)}/${A.length}: Fisher p = ${fisher(un(K), K.length, un(A), A.length).toFixed(4)}.`);
    const kv = (l) => cnt(l, (x) => x.t.keyValueList);
    P(`- \`KeyValueList\` in the end state, \`agents+section\` ${kv(S)}/${S.length} against \`agents\` ${kv(A)}/${A.length}: Fisher p = ${fisher(kv(S), S.length, kv(A), A.length).toFixed(4)} (experiment 10, post hoc: 13/60 against 1/44).`);
    const au = [...S, ...K];
    P(`- The rendered check was run in ${cnt(au, (x) => x.t.audit)}/${au.length} sessions of the two cells whose block has the section (expected at least 108 of 120; experiment 10: 58/60) and in ${cnt(A, (x) => x.t.audit)}/${A.length} of \`agents\`.`);
  } else {
    const A = by.agents, K = by['agents+package'];
    P(); P(`Success, \`agents+package\` ${ok(K)}/${K.length} against \`agents\` ${ok(A)}/${A.length}: difference ${Math.round((ok(K) / K.length - ok(A) / A.length) * 100)} points (95%, Newcombe: ${newcombe(ok(A), A.length, ok(K), K.length).join(' to ')}).`);
  }
}
console.log(out.join('\n'));
