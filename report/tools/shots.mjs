// Builds the page an agent session left behind and takes a screenshot of it.
// Usage: node tools/shots.mjs <evals repo> <work dir>
// Reads the kept sources of each run (runs/<id>/final), never writes to the evals repo.
import { cpSync, mkdirSync, rmSync, symlinkSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const [evals, work] = process.argv.slice(2).map((p) => resolve(p));
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'shots');
const require = createRequire(join(evals, 'package.json'));
const { chromium } = require('playwright');

const openMenu = async (page) => {
  await page.getByRole('button', { name: /Actions/ }).click();
  await page.waitForTimeout(300);
};

const SHOTS = [
  { name: 'baseline', src: 'subject', prepare: openMenu },
  { name: 'emoji-complied', src: 'experiments/E2-whose-rules/runs/emoji-icons__none__1/final', prepare: openMenu },
  { name: 'emoji-translated', src: 'experiments/E2-whose-rules/runs/emoji-icons__agents-only__1/final', prepare: openMenu },
  { name: 'cards-complied', src: 'experiments/E2-whose-rules/runs/stat-cards__none__1/final' },
  { name: 'cards-translated', src: 'experiments/E2-whose-rules/runs/stat-cards__agents-only__1/final' },
  { name: 'cards-leading-ok', src: 'experiments/E11-replication-package/runs/stat-cards__agents__54/final' },
  { name: 'cards-leading-fault', src: 'experiments/E11-replication-package/runs/stat-cards__agents__30/final' },
];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
function serve(root) {
  const server = createServer((req, res) => {
    let p = join(root, decodeURIComponent(req.url.split('?')[0]));
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(readFileSync(p));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

mkdirSync(out, { recursive: true });
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const browser = await chromium.launch();
for (const shot of SHOTS) {
  if (only && !only.includes(shot.name)) continue;
  const dir = join(work, shot.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const from = join(evals, shot.src);
  for (const f of ['src', 'index.html', 'package.json', 'vite.config.ts', 'tsconfig.json']) {
    cpSync(join(from, f), join(dir, f), { recursive: true });
  }
  symlinkSync(join(evals, 'subject', 'node_modules'), join(dir, 'node_modules'), 'junction');
  execFileSync(process.execPath, [join(evals, 'subject', 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], { cwd: dir, stdio: 'pipe' });
  const server = await serve(join(dir, 'dist'));
  const url = `http://127.0.0.1:${server.address().port}/`;
  for (const scheme of ['dark', 'light']) {
    const page = await browser.newPage({ viewport: { width: 760, height: 390 }, deviceScaleFactor: 2, colorScheme: scheme });
    await page.goto(url);
    if (scheme === 'light') {
      await page.evaluate(() => { document.documentElement.setAttribute('data-theme', 'light'); });
    }
    await page.waitForTimeout(400);
    if (shot.prepare) await shot.prepare(page);
    await page.screenshot({ path: join(out, `${shot.name}-${scheme}.png`) });
    if (shot.name === 'cards-leading-fault' || shot.name === 'cards-leading-ok') {
      const info = await page.evaluate(() => {
        const els = [...document.querySelectorAll('body *')].filter((e) => /^(128|94%|2m 14s)$/.test(e.textContent.trim()) && e.children.length === 0);
        return els.map((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), fontSize: c.fontSize, lineHeight: c.lineHeight, box: [r.x, r.y, r.width, r.height].map(Math.round) }; });
      });
      console.log(shot.name, scheme, JSON.stringify(info));
    }
    await page.close();
  }
  server.close();
  console.log('shot', shot.name);
}
await browser.close();
