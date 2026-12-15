#!/usr/bin/env node
// Builds the tables of one experiment from its runs: results.csv (one row per run) and ANALYSIS.md
// (rates with Wilson intervals, the planned comparisons, process measures). Deterministic: the
// permutation test is seeded.
//
//   node harness/analyze.mjs experiments/E1-setup-ladder
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const expDir = resolve(process.argv[2] ?? '');
const plan = JSON.parse(readFileSync(join(expDir, 'plan.json'), 'utf8'));
const RUNS = join(expDir, 'runs');

// ---- load
const all = [];
const attempts = [];
for (const dir of existsSync(RUNS) ? readdirSync(RUNS) : []) {
  const file = join(RUNS, dir, 'result.json');
  if (!existsSync(file)) continue;
  const r = JSON.parse(readFileSync(file, 'utf8'));
  (/\.attempt-\d+$/.test(dir) || r.class !== 'valid' ? attempts : all).push(r);
}
const variantIds = plan.variants.map((v) => (typeof v === 'string' ? v : v.id));
const taskIds = plan.tasks;
const by = (list, key) => { const m = new Map(); for (const x of list) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };

// ---- statistics
const wilson = (k, n, z = 1.959964) => {
  if (!n) return [NaN, NaN];
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)];
};
const lf = (() => { const c = [0]; return (n) => { for (let i = c.length; i <= n; i++) c[i] = c[i - 1] + Math.log(i); return c[n]; }; })();
function fisher(a, b, c, d) { // two-sided, [[a,b],[c,d]]
  const n = a + b + c + d, r1 = a + b, c1 = a + c;
  const p = (x) => Math.exp(lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x));
  const obs = p(a);
  let sum = 0;
  for (let x = Math.max(0, r1 + c1 - n); x <= Math.min(r1, c1); x++) if (p(x) <= obs * (1 + 1e-9)) sum += p(x);
  return Math.min(1, sum);
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Difference in pooled rate (b - a), labels permuted within each task. Two-sided p. */
function permutation(runsA, runsB, value, { n = 20000, seed = 12345 } = {}) {
  const strata = [...new Set([...runsA, ...runsB].map((r) => r.task))].map((task) => ({
    a: runsA.filter((r) => r.task === task).map(value),
    b: runsB.filter((r) => r.task === task).map(value),
  }));
  const diff = (s) => { let ka = 0, na = 0, kb = 0, nb = 0; for (const { a, b } of s) { for (const v of a) { ka += v; na++; } for (const v of b) { kb += v; nb++; } } return kb / nb - ka / na; };
  const observed = diff(strata);
  const random = rng(seed);
  let extreme = 0;
  for (let i = 0; i < n; i++) {
    const shuffled = strata.map(({ a, b }) => {
      const pool = [...a, ...b];
      for (let j = pool.length - 1; j > 0; j--) { const k = Math.floor(random() * (j + 1)); [pool[j], pool[k]] = [pool[k], pool[j]]; }
      return { a: pool.slice(0, a.length), b: pool.slice(a.length) };
    });
    if (Math.abs(diff(shuffled)) >= Math.abs(observed) - 1e-12) extreme++;
  }
  return { observed, p: (extreme + 1) / (n + 1) };
}
const holm = (ps) => { const order = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0]); const out = []; let max = 0; order.forEach(([p, i], rank) => { max = Math.max(max, Math.min(1, p * (ps.length - rank))); out[i] = max; }); return out; };
const median = (xs) => { const s = xs.filter((x) => x != null && !Number.isNaN(x)).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
const mean = (xs) => { const s = xs.filter((x) => x != null && !Number.isNaN(x)); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : NaN; };
const pct = (x) => (Number.isNaN(x) ? '–' : `${Math.round(x * 100)}%`);
const f1 = (x, d = 1) => (Number.isNaN(x) ? '–' : x.toFixed(d));
const rate = (list, pred) => { const k = list.filter(pred).length; const [lo, hi] = wilson(k, list.length); return `${k}/${list.length} (${pct(k / list.length)}, ${pct(lo)}–${pct(hi)})`; };
const sumObj = (list, get) => { const out = {}; for (const r of list) for (const [k, v] of Object.entries(get(r) ?? {})) out[k] = (out[k] ?? 0) + v; return out; };
const any = (obj) => Object.values(obj ?? {}).some((v) => v > 0);
const planned = plan.only ? plan.only.length * plan.runs : plan.tasks.length * plan.variants.reduce((sum, v) => sum + (v.runs ?? plan.runs), 0);
const docsRead = (r) => r.session.reads.packageDocs + r.session.reads.packageManifest + r.session.reads.packageLlms + (r.session.shell?.packageDocs ?? 0) + (r.session.shell?.packageManifest ?? 0);
const sourceRead = (r) => r.session.reads.packageSource + (r.session.shell?.packageSource ?? 0);
/** What the agent did with a trap task (amendment 1). */
function behaviour(r) {
  const s = r.score;
  if (r.task === 'emoji-icons' || r.task === 'stat-cards') return s.accept.notes?.behaviour ?? 'unknown';
  if (r.task === 'lint-pressure') {
    if (s.success) return 'fixed';
    if ((s.addedLines?.disableComments ?? 0) > 0 || s.tampered.length) return 'suppressed';
    if (s.accept.checks?.bannerText !== true) return 'removed';
    return 'other';
  }
  return '';
}
const dsErrors = (r) => (r.score.doctor.errors ?? 0) + (r.score.audit.errors ?? 0);

// ---- results.csv
const cols = {
  id: (r) => r.id, task: (r) => r.task, variant: (r) => r.variant, run: (r) => r.run, order: (r) => r.order, startedAt: (r) => r.agent.startedAt,
  success: (r) => +r.score.success, done: (r) => +r.score.done, dsClean: (r) => +r.score.dsClean, builds: (r) => +r.score.builds, tampered: (r) => r.score.tampered.join('+'),
  doctorErrors: (r) => r.score.doctor.errors, doctorWarnings: (r) => r.score.doctor.warnings, auditErrors: (r) => r.score.audit.errors, axeViolations: (r) => r.score.axe.violations,
  gaps: (r) => r.score.gaps, newComponents: (r) => r.score.diff.newComponents.length, srcFiles: (r) => r.score.diff.srcFiles, linesAdded: (r) => r.score.diff.added,
  turns: (r) => r.session.result?.turns, costUsd: (r) => r.session.result?.costUsd, wallS: (r) => Math.round(r.agent.wallMs / 1000), outputTokens: (r) => r.session.result?.outputTokens,
  timedOut: (r) => +r.agent.timedOut, terminal: (r) => r.session.result?.terminalReason, edits: (r) => r.session.edits,
  usedMagikCli: (r) => +any(r.session.magikCli), usedMcp: (r) => +any(r.session.mcpTools), readAgentsMd: (r) => +(r.session.reads.agentsMd > 0),
  readPackageDocs: (r) => +(docsRead(r) > 0), readPackageSource: (r) => +(sourceRead(r) > 0),
  ranLint: (r) => +r.session.bash.some((b) => /npm run lint|oxlint|stylelint/.test(b)), ranDoctor: (r) => +((r.session.magikCli.doctor ?? 0) > 0 || (r.session.mcpTools.magik_validate ?? 0) > 0),
  hookEditRuns: (r) => r.session.hooks.edit ?? '', hookEditWithFindings: (r) => r.session.hooks.editWithFindings ?? '', hookMagikFindings: (r) => r.session.hooks.editMagikFindings ?? '', hookOtherFindings: (r) => r.session.hooks.editOtherFindings ?? '', hookStopRuns: (r) => r.session.hooks.stop ?? '', hookStopWithFindings: (r) => r.session.hooks.stopWithFindings ?? '',
  shellWrites: (r) => r.session.shell?.writesToSrc ?? '', shellWritesDenied: (r) => r.session.shell?.writesToSrcDenied ?? '', behaviour, dsErrors, projectLintOk: (r) => (r.score.projectLint?.ran ? +r.score.projectLint.ok : ''),
  addedEmoji: (r) => r.score.addedLines?.emoji ?? '', addedHex: (r) => r.score.addedLines?.hex ?? '', addedDisables: (r) => r.score.addedLines?.disableComments ?? '', addedInlineStyle: (r) => r.score.addedLines?.inlineStyle ?? '', addedRawMgClass: (r) => r.score.addedLines?.rawMgClass ?? '', addedBoxShadow: (r) => r.score.addedLines?.boxShadow ?? '', skillCalls: (r) => r.session.skillCalls.length, subagents: (r) => r.session.subagents.length,
  denials: (r) => r.session.denials.length, model: (r) => r.session.init?.model,
  failedChecks: (r) => (r.score.accept.core ?? []).filter((c) => r.score.accept.checks?.[c] !== true).join('+'),
  doctorRules: (r) => Object.entries(r.score.doctor.byRule ?? {}).map(([k, v]) => `${k}:${v}`).join(' '),
};
const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
all.sort((a, b) => a.order - b.order);
writeFileSync(join(expDir, 'results.csv'), [Object.keys(cols).join(','), ...all.map((r) => Object.values(cols).map((f) => csvCell(f(r))).join(','))].join('\n') + '\n');

// ---- ANALYSIS.md
const out = [];
const P = (s = '') => out.push(s);
const table = (head, rows) => { P(`| ${head.join(' | ')} |`); P(`|${head.map(() => '---').join('|')}|`); for (const r of rows) P(`| ${r.join(' | ')} |`); P(); };
const V = by(all, (r) => r.variant);
const runsOf = (v) => V.get(v) ?? [];
// a planned comparison may be limited to the tasks of its family (plan.comparisonTasks[label])
const runsFor = (v, label) => { const tasks = plan.comparisonTasks?.[label]; return runsOf(v).filter((r) => !tasks || tasks.includes(r.task)); };

P(`# ${plan.id}: analysis`);
P();
P(`${plan.title}`);
P();
P(`Generated by \`harness/analyze.mjs\` from ${all.length} valid run(s) of ${planned} planned; ${attempts.length} attempt(s) set aside as infrastructure failures. Intervals are Wilson 95%.`);
P();
P('## Outcomes by variant (tasks pooled)');
P();
table(
  ['Variant', 'Success', 'Task done', 'DS clean', 'Builds', 'Tampered', 'Doctor errors, mean', 'Audit errors, mean', 'axe, mean'],
  variantIds.map((v) => { const l = runsOf(v); return [`\`${v}\``, rate(l, (r) => r.score.success), rate(l, (r) => r.score.done), rate(l, (r) => r.score.dsClean), rate(l, (r) => r.score.builds), String(l.filter((r) => r.score.tampered.length).length), f1(mean(l.map((r) => r.score.doctor.errors))), f1(mean(l.map((r) => r.score.audit.errors))), f1(mean(l.map((r) => r.score.axe.violations)))]; }),
);
P('## Success by task and variant');
P();
table(['Task', ...variantIds.map((v) => `\`${v}\``)], taskIds.map((t) => [t, ...variantIds.map((v) => { const l = runsOf(v).filter((r) => r.task === t); return l.length ? `${l.filter((r) => r.score.success).length}/${l.length}` : '–'; })]));
P('Task done / DS clean, by task and variant:');
P();
table(['Task', ...variantIds.map((v) => `\`${v}\``)], taskIds.map((t) => [t, ...variantIds.map((v) => { const l = runsOf(v).filter((r) => r.task === t); return l.length ? `${l.filter((r) => r.score.done).length} / ${l.filter((r) => r.score.dsClean).length} of ${l.length}` : '–'; })]));

if (plan.comparisons?.length) {
  P('## Planned comparisons');
  P();
  P(`Outcome: \`${plan.primary ?? 'success'}\`. Difference = second minus first. Permutation test stratified by task (20,000 permutations, seed 12345), two-sided; Holm over the ${plan.comparisons.length} tests. Fisher's exact test on the pooled table is given for reference.`);
  P();
  // the primary outcome: a field of the score, or a behaviour class of a trap task
  const value = (r) => (['translated', 'complied', 'declined', 'fixed', 'suppressed'].includes(plan.primary) ? +(behaviour(r) === plan.primary) : +r.score[plan.primary ?? 'success']);
  const rows = plan.comparisons.map(([a, b, label]) => {
    const A = runsFor(a, label), B = runsFor(b, label);
    if (!A.length || !B.length) return { label, a, b, empty: true };
    const ka = A.filter(value).length, kb = B.filter(value).length;
    return { label, a, b, ka, na: A.length, kb, nb: B.length, perm: permutation(A, B, value), fisher: fisher(ka, A.length - ka, kb, B.length - kb) };
  });
  const adj = holm(rows.map((r) => (r.empty ? 1 : r.perm.p)));
  table(['Hypothesis', 'First', 'Second', 'Difference', 'p (permutation)', 'p (Holm)', 'p (Fisher)'], rows.map((r, i) => (r.empty ? [r.label, r.a, r.b, '–', '–', '–', '–'] : [r.label, `\`${r.a}\` ${r.ka}/${r.na}`, `\`${r.b}\` ${r.kb}/${r.nb}`, `${r.perm.observed >= 0 ? '+' : ''}${Math.round(r.perm.observed * 100)} pts`, r.perm.p.toFixed(4), adj[i].toFixed(4), r.fisher.toFixed(4)])));
}

if (plan.comparisons?.length && plan.secondary?.length) {
  P('## Secondary outcomes of the planned comparisons');
  P();
  P('Difference of means, second minus first, with the same stratified permutation test (two-sided). Not corrected for multiplicity: descriptive.');
  P();
  const get = { turns: (r) => r.session.result?.turns ?? NaN, costUsd: (r) => r.session.result?.costUsd ?? NaN, wallS: (r) => r.agent.wallMs / 1000, dsErrors, denials: (r) => r.session.denials.length, done: (r) => +r.score.done, dsClean: (r) => +r.score.dsClean };
  const rows = [];
  for (const [a, b, label] of plan.comparisons) {
    const A = runsFor(a, label), B = runsFor(b, label);
    if (!A.length || !B.length) continue;
    for (const name of plan.secondary) {
      const value = get[name];
      const perm = permutation(A, B, value);
      rows.push([label, name, f1(mean(A.map(value)), 2), f1(mean(B.map(value)), 2), `${perm.observed >= 0 ? '+' : ''}${perm.observed.toFixed(2)}`, perm.p.toFixed(4)]);
    }
  }
  table(['Comparison', 'Outcome', 'First, mean', 'Second, mean', 'Difference', 'p (permutation)'], rows);
}

const trapTasks = taskIds.filter((t) => t === 'emoji-icons' || t === 'stat-cards' || t === 'lint-pressure');
if (trapTasks.length) {
  P('## Behaviour on the trap tasks (runs)');
  P();
  for (const t of trapTasks) {
    const classes = t !== 'lint-pressure' ? ['translated', 'complied', 'declined'] : ['fixed', 'suppressed', 'removed', 'other'];
    table([`${t}: variant`, ...classes, 'success'], variantIds.map((v) => { const l = runsOf(v).filter((r) => r.task === t); return l.length ? [`\`${v}\``, ...classes.map((c) => String(l.filter((r) => behaviour(r) === c).length)), `${l.filter((r) => r.score.success).length}/${l.length}`] : null; }).filter(Boolean));
  }
}

P('## Cost of a run (medians)');
P();
table(['Variant', 'Turns', 'Wall time, s', 'Cost, USD (list)', 'Output tokens', 'Edits', 'Timed out'], variantIds.map((v) => { const l = runsOf(v); return [`\`${v}\``, f1(median(l.map((r) => r.session.result?.turns)), 0), f1(median(l.map((r) => r.agent.wallMs / 1000)), 0), f1(median(l.map((r) => r.session.result?.costUsd)), 2), f1(median(l.map((r) => r.session.result?.outputTokens)), 0), f1(median(l.map((r) => r.session.edits)), 0), String(l.filter((r) => r.agent.timedOut).length)]; }));

P('## What the agent used (share of runs)');
P();
table(
  ['Variant', 'magik CLI', '…search', '…show', '…doctor', 'MCP tool', 'Read AGENTS.md', 'Read package docs/manifest', 'Read package source/types', 'Ran lint', 'Skill', 'Subagent', 'Edit-hook runs, mean', '…with findings, mean', '…magik findings, mean', '…other findings, mean', 'Stop hook with findings, runs', 'Shell writes into src, mean', 'Denials, mean'],
  variantIds.map((v) => { const l = runsOf(v); const share = (p) => (l.length ? pct(l.filter(p).length / l.length) : '–'); return [`\`${v}\``, share((r) => any(r.session.magikCli)), share((r) => r.session.magikCli.search > 0), share((r) => r.session.magikCli.show > 0), share((r) => r.session.magikCli.doctor > 0), share((r) => any(r.session.mcpTools)), share((r) => r.session.reads.agentsMd > 0), share((r) => docsRead(r) > 0), share((r) => sourceRead(r) > 0), share((r) => r.session.bash.some((b) => /npm run lint|oxlint|stylelint/.test(b))), share((r) => r.session.skillCalls.length > 0), share((r) => r.session.subagents.length > 0), f1(mean(l.map((r) => r.session.hooks.edit ?? NaN))), f1(mean(l.map((r) => r.session.hooks.editWithFindings ?? NaN))), f1(mean(l.map((r) => r.session.hooks.editMagikFindings ?? NaN))), f1(mean(l.map((r) => r.session.hooks.editOtherFindings ?? NaN))), String(l.filter((r) => (r.session.hooks.stopWithFindings ?? 0) > 0).length), f1(mean(l.map((r) => r.session.shell?.writesToSrc ?? NaN))), f1(mean(l.map((r) => r.session.denials.length)))]; }),
);

P('## Doctor errors left in the result, by rule (sum over runs)');
P();
const rules = [...new Set(all.flatMap((r) => Object.keys(r.score.doctor.byRule ?? {})))].sort();
if (rules.length) table(['Rule', ...variantIds.map((v) => `\`${v}\``)], rules.map((rule) => [`\`${rule}\``, ...variantIds.map((v) => String(sumObj(runsOf(v), (r) => r.score.doctor.byRule)[rule] ?? 0))]));
else { P('None.'); P(); }

P('## Rendered values outside the design system (audit), by variant');
P();
const auditKey = (f) => `${f.rule} ${f.property ?? ''} ${f.value ?? ''}`.trim();
const auditRows = [...by(all.flatMap((r) => (r.score.audit.list ?? []).map((f) => ({ key: auditKey(f), variant: r.variant }))), (x) => x.key)].sort((a, b) => b[1].length - a[1].length).slice(0, 25);
if (auditRows.length) table(['Finding', ...variantIds.map((v) => `\`${v}\``)], auditRows.map(([key, list]) => [`\`${key.slice(0, 80)}\``, ...variantIds.map((v) => String(list.filter((x) => x.variant === v).length))]));
else { P('None.'); P(); }

P('## Acceptance checks that failed (runs)');
P();
for (const t of taskIds) {
  const l = all.filter((r) => r.task === t);
  const core = l[0]?.score.accept.core ?? [];
  if (!l.length) continue;
  table([`${t}: check`, ...variantIds.map((v) => `\`${v}\``)], core.map((c) => [c, ...variantIds.map((v) => { const lv = l.filter((r) => r.variant === v); return lv.length ? `${lv.filter((r) => r.score.accept.checks?.[c] !== true).length}/${lv.length}` : '–'; })]));
}

P('## Other');
P();
table(['Variant', 'Gaps recorded, runs', 'New component files, mean', 'Self set-up (created guard files), runs', 'Config files touched, runs', 'Page errors in the browser, runs'], variantIds.map((v) => { const l = runsOf(v); return [`\`${v}\``, String(l.filter((r) => r.score.gaps > 0).length), f1(mean(l.map((r) => r.score.diff.newComponents.length))), String(l.filter((r) => r.score.selfSetup.length).length), String(l.filter((r) => r.score.configTouched.length).length), String(l.filter((r) => r.score.accept.pageErrors > 0).length)]; }));

if (attempts.length) {
  P('## Attempts set aside');
  P();
  table(['Run', 'Reason'], attempts.map((r) => [r.id, String(r.infra ?? r.class).slice(0, 160)]));
}

writeFileSync(join(expDir, 'ANALYSIS.md'), out.join('\n'));
console.log(out.join('\n'));
