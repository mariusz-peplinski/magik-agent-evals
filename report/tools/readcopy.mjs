// Writes what a reader sees of a built page: its text in reading order and a picture of every figure.
// node tools/readcopy.mjs <evals repo (for Playwright)> <html> <out dir> <name>
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [evals, html, out, name] = process.argv.slice(2);
const { chromium } = createRequire(join(resolve(evals), 'package.json'))('playwright');
mkdirSync(join(out, `${name}-figures`), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
await page.goto(pathToFileURL(resolve(html)).href);
await page.waitForTimeout(400);
// Mark where each figure sits in the text, so the reader can match pictures to places.
const figures = await page.$$('article figure');
for (let i = 0; i < figures.length; i++) {
  const file = `figure-${String(i + 1).padStart(2, '0')}.png`;
  await figures[i].screenshot({ path: join(out, `${name}-figures`, file) });
  await figures[i].evaluate((el, f) => { const p = document.createElement('p'); p.textContent = `[picture of the figure below: ${f}]`; el.before(p); }, `${name}-figures/${file}`);
}
const text = await page.evaluate(() => {
  for (const h of document.querySelectorAll('article h2')) h.textContent = `\n## ${h.textContent}`;
  for (const h of document.querySelectorAll('article h3')) h.textContent = `\n### ${h.textContent}`;
  return document.querySelector('article').innerText;
});
writeFileSync(join(out, `${name}.txt`), text);
console.log(`${name}: ${text.split(/\s+/).length} words, ${figures.length} figures`);
await browser.close();
