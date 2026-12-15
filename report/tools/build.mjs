// Builds the report and the article from their Markdown sources.
//   node tools/build.mjs <path to the magik-design-system checkout>
// paper/paper.src.md       -> paper/paper.html           (one self-contained file, the published report)
// article/index.src.md     -> article/preview.html       (one self-contained file, a preview)
//                          -> article/index.md           (charts expanded, for the site)
// article/index.en.src.md  -> article/preview.en.html, article/index.en.md   (the same for the translation)
// A fenced block ```chart { … } ``` in a source is a figure; counts come from data/numbers.json by key.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const magik = resolve(process.argv[2] || '../magik-design-system');
const numbers = JSON.parse(readFileSync(join(root, 'data', 'numbers.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = new Marked({ gfm: true });
const md = (s) => inline.parseInline(String(s));

function count(key) {
  const c = numbers.counts[key];
  if (!c) throw new Error(`numbers.json has no count "${key}"`);
  return { n: c[0], N: c[1] };
}

// One square per session: filled for the outcome the chart names, hollow for the rest.
function squares(n, N, perLine = 30) {
  const cells = [];
  for (let i = 0; i < N; i++) cells.push(i < n ? '▪' : '<i>▫</i>');
  const lines = [];
  for (let i = 0; i < cells.length; i += perLine) lines.push(cells.slice(i, i + perLine).join(''));
  return lines.join('<br>');
}

const L = {
  en: { fig: 'Fig.', of: 'of', mode: 'en' },
  pl: { fig: 'Ryc.', of: 'z', mode: 'pl' },
};

function chartRuns(spec, t) {
  const rows = spec.rows.map((r) => {
    if (r.group) return `<div class="runs__group">${md(r.group)}</div>`;
    const { n, N } = r.k ? count(r.k) : r;
    const pct = Math.round((n / N) * 100);
    return `<div class="runs__label">${md(r.label)}${r.note ? `<span class="runs__note">${md(r.note)}</span>` : ''}</div>` +
      `<div class="runs__bar${r.accent ? ' runs__bar--accent' : ''}" role="img" aria-label="${n} ${t.of} ${N}" title="${n} ${t.of} ${N} (${pct}%)">${squares(n, N, spec.perLine || 30)}</div>` +
      `<div class="runs__n">${n}/${N}</div>`;
  });
  return `<div class="runs">${rows.join('')}</div>`;
}

function chartMatrix(spec, t) {
  const head = `<tr><th scope="col">${md(spec.corner || '')}</th>${spec.cols.map((c) => `<th scope="col">${md(c)}</th>`).join('')}</tr>`;
  const body = spec.rows.map((r) => {
    // data-label names the column when the table is stacked on a narrow screen (mg-table--wrap).
    const cells = r.cells.map((k, i) => {
      const label = esc(md(spec.cols[i]).replace(/<[^>]+>/g, ''));
      if (!k) return `<td data-label="${label}"><span class="matrix__none">–</span></td>`;
      const { n, N } = count(k);
      return `<td data-label="${label}"><span class="runs__bar" role="img" aria-label="${n} ${t.of} ${N}" title="${n} ${t.of} ${N}">${squares(n, N, 10)}</span> <span class="matrix__n">${n}/${N}</span></td>`;
    });
    return `<tr><th scope="row">${md(r.label)}</th>${cells.join('')}</tr>`;
  });
  return `<div class="mg-table-wrap"><table class="mg-table mg-table--wrap matrix"><thead>${head}</thead><tbody>${body.join('')}</tbody></table></div>`;
}

function chartBars(spec) {
  const max = spec.max || Math.max(...spec.rows.map((r) => (r.m ? numbers.means[r.m][0] : r.v)));
  const rows = spec.rows.map((r) => {
    const v = r.m ? numbers.means[r.m][0] : r.v;
    return `<div class="runs__label">${md(r.label)}</div>` +
      `<div class="bars__track"><span class="bars__bar${r.accent ? ' bars__bar--accent' : ''}" style="width:${((v / max) * 100).toFixed(1)}%"></span></div>` +
      `<div class="runs__n">${String(v).replace('.', spec.comma ? ',' : '.')}${spec.unit ? ' ' + spec.unit : ''}</div>`;
  });
  return `<div class="runs bars">${rows.join('')}</div>`;
}

function chartStats(spec) {
  return `<div class="stats">${spec.items.map((i) => `<div class="stats__item"><div class="stats__value">${md(i.value)}</div><div class="stats__label">${md(i.label)}</div></div>`).join('')}</div>`;
}

function chartFlow(spec) {
  return `<ol class="flow">${spec.steps.map((s) => `<li class="flow__step"><span class="flow__title">${md(s.title)}</span><span class="flow__text">${md(s.text)}</span></li>`).join('')}</ol>`;
}

function chartShots(spec, t, ctx) {
  const items = spec.items.map((i) => {
    const mark = i.ok === true ? '<span class="shots__mark shots__mark--ok">✓</span> ' : i.ok === false ? '<span class="shots__mark shots__mark--no">×</span> ' : '';
    const imgs = ctx.image(i.img, i.alt || i.label);
    return `<div class="shots__item"><div class="shots__label">${mark}${md(i.label)}</div><div class="mg-frame">${imgs}</div>${i.text ? `<div class="shots__text">${md(i.text)}</div>` : ''}</div>`;
  });
  return `<div class="shots shots--${spec.items.length}">${items.join('')}</div>`;
}

function chartPrompt(spec) {
  return `<div class="prompt"><div class="prompt__who">${md(spec.who)}</div><div class="prompt__text">${md(spec.text)}</div></div>`;
}

const CHARTS = { runs: chartRuns, matrix: chartMatrix, bars: chartBars, stats: chartStats, flow: chartFlow, shots: chartShots, prompt: chartPrompt };

function expandCharts(source, lang, ctx) {
  const t = L[lang];
  let n = 0;
  return source.replace(/```chart\r?\n([\s\S]*?)\r?\n```/g, (_, json) => {
    let spec;
    try { spec = JSON.parse(json); } catch (e) { throw new Error(`Bad chart block: ${e.message}\n${json.slice(0, 200)}`); }
    const body = CHARTS[spec.type](spec, t, ctx);
    const num = spec.caption ? `<span class="mg-figure__num">${t.fig} ${++n}</span>` : '';
    const title = spec.title ? `<div class="fig__title">${md(spec.title)}</div>` : '';
    const legend = spec.legend ? `<div class="fig__legend">${md(spec.legend)}</div>` : '';
    const cap = spec.caption ? `<figcaption class="mg-figure__cap">${num}${md(spec.caption)}</figcaption>` : '';
    return `<figure class="mg-figure fig fig--${spec.type}">${title}${legend}${body}${cap}</figure>`;
  });
}

function frontMatter(source) {
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return { meta: {}, body: source, raw: '' };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z]+):\s*"?(.*?)"?\s*$/);
    if (kv) meta[kv[1]] = kv[2];
  }
  return { meta, body: source.slice(m[0].length), raw: m[0] };
}

function render(body, lang) {
  const marked = new Marked({ gfm: true });
  let html = marked.parse(body);
  // Tables from Markdown get the reading table of Magik, in a wrapper that scrolls sideways.
  html = html.replace(/<table>/g, '<div class="mg-table-wrap" tabindex="0"><table class="mg-table mg-table--wrap mg-table--reading">').replace(/<\/table>/g, '</table></div>');
  // A paragraph that starts with a bold label and a colon becomes a callout, as on cyrkumfleks.pl.
  html = html.replace(/<p><strong>(In brief|W skrócie|Disclaimer|Zastrzeżenie|How to read the numbers|Jak czytać liczby):<\/strong>\s*([\s\S]*?)<\/p>/g, (_, label, text) => {
    const quiet = /Disclaimer|Zastrzeżenie|numbers|liczby/.test(label) ? ' mg-callout--quiet' : '';
    return `<aside class="mg-callout${quiet}" aria-label="${label}"><p class="mg-callout__label">${label}</p><p>${text}</p></aside>`;
  });
  const toc = [];
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, text) => {
    const id = text.replace(/<[^>]+>/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    toc.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  });
  return { html, toc };
}

const b64 = (file) => readFileSync(file).toString('base64');

function magikCss() {
  let css = readFileSync(join(magik, 'dist', 'magik.min.css'), 'utf8');
  css = css.replace(/url\("\.\.\/fonts\/([^"]+\.woff2)"\)/g, (_, f) => (/OldEnglish/.test(f) ? `url("data:font/woff2;base64,")` : `url("data:font/woff2;base64,${b64(join(magik, 'fonts', f))}")`));
  return css;
}

// Where the published pages live.
const SITE = 'https://cyrkumfleks.pl';
const ARTICLE_DIR = '/artykuly/agenci-ai-design-system/';
const REPORT_URL = `${SITE}/en/reports/coding-agent-design-system/`;

// <head> of a published page: its address, what link previews show, and how to cite it.
function publishedHead({ url, title, lead, authors, date, image, imageAlt }) {
  return [
    `<meta name="description" content="${esc(lead)}">`,
    `<meta name="author" content="${esc(authors.join(', '))}">`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="Cyrkumfleks">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(lead)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="citation_title" content="${esc(title)}">`,
    ...authors.map((a) => `<meta name="citation_author" content="${esc(a)}">`),
    `<meta name="citation_publication_date" content="${date.replace(/-/g, '/')}">`,
    `<meta name="citation_technical_report_institution" content="Cyrkumfleks Labs">`,
  ].join('\n');
}

function page({ lang, title, lead, kicker, meta, content, toc, tocLabel, themeLabel, wordmark, head }) {
  const chartsCss = readFileSync(join(root, 'tools', 'page.css'), 'utf8') + readFileSync(join(root, 'tools', 'figures.css'), 'utf8');
  const js = readFileSync(join(magik, 'js', 'magik.js'), 'utf8').replace(/<\/script/g, '<\\/script');
  const tocHtml = toc.length ? `<nav class="toc" aria-label="${tocLabel}"><p class="toc__label">${tocLabel}</p><ol>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol></nav>` : '';
  return `<!doctype html>
<html lang="${lang}" class="mg mg-reading" data-mg-temp="warm"${head ? ' data-mg-remember' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head || '<meta name="robots" content="noindex">'}
<title>${esc(title)}</title>
<style>${magikCss()}</style>
<style>${chartsCss}</style>
<script>${js}</script>
</head>
<body>
<header class="top">
  <span class="top__mark">${wordmark}</span>
  <button class="mg-btn mg-btn--ghost mg-btn--sm mg-js-only" type="button" data-mg-set-theme="toggle">${themeLabel}</button>
</header>
<main class="page">
<article class="mg-prose mg-reading">
<p class="mg-kicker">${kicker}</p>
<h1 class="mg-prose__title">${md(title)}</h1>
${lead ? `<p class="lead">${md(lead)}</p>` : ''}
${meta ? `<p class="mg-prose__meta">${md(meta)}</p>` : ''}
${tocHtml}
${content}
</article>
</main>
</body>
</html>
`;
}

function build({ src, lang, out, siteMd, labels, publish }) {
  if (!existsSync(src)) { console.log('skipped, no source:', src); return; }
  const { meta, body, raw } = frontMatter(readFileSync(src, 'utf8'));
  const head = publish ? publishedHead({ ...publish, title: meta.title, lead: meta.lead }) : '';
  // Self-contained page: both screenshots of a pair are inlined, CSS shows the one of the current theme.
  const inlineCtx = {
    image: (name, alt) => ['dark', 'light'].map((th) => `<img class="shot shot--${th}" src="data:image/png;base64,${b64(join(root, 'shots', `${name}-${th}.png`))}" alt="${esc(alt)}" width="760" height="390">`).join(''),
  };
  const { html, toc } = render(expandCharts(body, lang, inlineCtx), lang);
  writeFileSync(out, page({ lang, title: meta.title, lead: meta.lead, content: html, toc, ...labels, kicker: meta.kicker || labels.kicker, meta: meta.meta || meta.author || labels.meta, head }));
  console.log('wrote', out, `${(readFileSync(out).length / 1024).toFixed(0)} KB`);
  if (siteMd) {
    // For the site: the same figures as HTML in the Markdown, screenshots as files in the article's folder,
    // one per theme (CSS shows the one of the current theme). Both language versions use the same files,
    // so the paths are absolute.
    const used = new Set();
    const siteCtx = {
      image: (name, alt) => {
        used.add(name);
        return ['dark', 'light'].map((th) => `<img class="shot shot--${th}" src="${ARTICLE_DIR}images/${name}-${th}.png" alt="${esc(alt)}" width="760" height="390" loading="lazy" decoding="async">`).join('');
      },
    };
    const expanded = expandCharts(body, lang, siteCtx).replace(/(<figure[\s\S]*?<\/figure>)/g, '\n$1\n');
    writeFileSync(siteMd, raw + expanded);
    mkdirSync(join(dirname(siteMd), 'images'), { recursive: true });
    for (const name of used) for (const th of ['dark', 'light']) copyFileSync(join(root, 'shots', `${name}-${th}.png`), join(dirname(siteMd), 'images', `${name}-${th}.png`));
    console.log('wrote', siteMd, `and ${used.size * 2} images`);
  }
}

build({
  src: join(root, 'paper', 'paper.src.md'), lang: 'en', out: join(root, 'paper', 'paper.html'),
  labels: { tocLabel: 'Contents', themeLabel: 'Light theme', wordmark: `<a href="${SITE}/en/">cyrkumfleks.pl</a>` },
  publish: {
    url: REPORT_URL, authors: ['Mariusz Pepliński', 'Claude Fable 5.2'], date: '2026-12-15',
    image: `${SITE}${ARTICLE_DIR}og.png`,
    imageAlt: 'The title illustration of the article about this study, drawn in text characters.',
  },
});
build({
  src: join(root, 'article', 'index.src.md'), lang: 'pl', out: join(root, 'article', 'preview.html'), siteMd: join(root, 'article', 'index.md'),
  labels: { tocLabel: 'W tekście', themeLabel: 'Jasny motyw', wordmark: 'Podgląd · cyrkumfleks.pl', kicker: 'Tech · 15 grudnia 2026' },
});
build({
  src: join(root, 'article', 'index.en.src.md'), lang: 'en', out: join(root, 'article', 'preview.en.html'), siteMd: join(root, 'article', 'index.en.md'),
  labels: { tocLabel: 'In this article', themeLabel: 'Light theme', wordmark: 'Preview · cyrkumfleks.pl', kicker: 'Tech · 15 December 2026', meta: 'Mariusz Pepliński, Claude Fable 5.2' },
});
