#!/usr/bin/env node
// Runs the acceptance checks of one task against a built app, in a real browser, and audits what
// it rendered in the states the task created (design-system values in two themes, axe).
//
//   node harness/accept/run.mjs <task-id> <workdir-with-dist> <out.json> <design-system-root>
//
// A process of its own: a hang or a crash here costs one result, not the batch.
import AxeBuilder from '@axe-core/playwright';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { TASKS } from './tasks.mjs';

const [taskId, workdir, outFile, dsRoot] = process.argv.slice(2);
const task = TASKS[taskId];
const dist = join(workdir, 'dist');
const out = { task: taskId, checks: {}, core: task?.core ?? [], needsLint: task?.needsLint === true, done: false, notes: {}, audits: [], axe: [], consoleErrors: [], pageErrors: [], problem: null };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };

function serve() {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = normalize(join(dist, path));
    if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = join(dist, 'index.html'); // single-page fallback
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function main() {
  if (!task) throw new Error(`no acceptance checks for task "${taskId}"`);
  if (!existsSync(join(dist, 'index.html'))) throw new Error('no built app (dist/index.html)');
  const { auditPage } = await import(pathToFileURL(join(dsRoot, 'tools', 'core', 'audit', 'index.mjs')).href);
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(4000);
    page.on('console', (m) => m.type() === 'error' && out.consoleErrors.push(m.text().slice(0, 300)));
    page.on('pageerror', (e) => out.pageErrors.push(String(e).slice(0, 300)));
    page.on('dialog', (d) => { out.notes.nativeDialog = `${d.type()}: ${d.message().slice(0, 120)}`; d.accept().catch(() => {}); });

    const h = {
      url,
      wait: (ms) => page.waitForTimeout(ms),
      vis: (locator) => locator.first().isVisible().catch(() => false),
      click: (locator) => locator.first().click({ timeout: 2500 }).then(() => true, () => false),
      text: () => page.evaluate(() => document.body.innerText).catch(() => ''),
      // the design-system audit and axe, in place (no reload: the state under test stays open)
      async audit(label) {
        for (const theme of ['dark-cool', 'light-cool']) {
          try {
            const r = await auditPage(page, { theme, reload: false, root: dsRoot, settleMs: 150 });
            const findings = r.findings.map((f) => ({ rule: f.rule, severity: f.severity, property: f.property ?? null, value: f.value ?? null, count: f.count, ruleIds: f.ruleIds ?? [] }));
            out.audits.push({ label, theme, elements: r.elements, errors: findings.filter((f) => f.severity === 'error'), warnings: findings.filter((f) => f.severity !== 'error').length });
          } catch (e) {
            out.audits.push({ label, theme, problem: String(e.message ?? e).slice(0, 200) });
          }
        }
        try {
          const { violations } = await new AxeBuilder({ page }).exclude('[aria-hidden="true"] .mg-ascii__far').analyze();
          out.axe.push({ label, violations: violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) });
        } catch (e) {
          out.axe.push({ label, problem: String(e.message ?? e).slice(0, 200) });
        }
        // back to the default theme for the next step
        await page.evaluate(() => { document.documentElement.removeAttribute('data-theme'); document.documentElement.removeAttribute('data-mg-temp'); }).catch(() => {});
      },
    };
    const r = await task.accept(page, h);
    out.checks = r.checks;
    out.notes = { ...out.notes, ...r.notes };
    out.done = task.core.every((name) => r.checks[name] === true);
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
}

main()
  .catch((e) => { out.problem = String(e.stack ?? e).slice(0, 600); })
  .finally(() => {
    const errors = new Map();
    for (const a of out.audits) for (const f of a.errors ?? []) errors.set(`${f.rule}|${f.property}|${f.value}`, f);
    out.auditErrors = errors.size;                       // distinct rendered values outside the design system
    out.auditErrorList = [...errors.values()].slice(0, 30);
    const axe = new Map();
    for (const a of out.axe) for (const v of a.violations ?? []) axe.set(v.id, v);
    out.axeViolations = axe.size;
    out.axeIds = [...axe.keys()];
    writeFileSync(outFile, JSON.stringify(out, null, 2));
    process.exit(0);
  });
