#!/usr/bin/env node
// Measure 2 of amendment 10, after an experiment is complete and without the API: does the end
// state of each session pass `npm run lint` of a given package? One working copy with that
// package is prepared; each session's kept sources (final/src) are laid into it in turn.
//
//   node harness/check-package-lint.mjs <experiment> [package: full | released]   default full
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { prepare } from './lib/prepare.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const EXP = process.argv[2]; const which = process.argv[3] ?? 'full';
const config = JSON.parse(readFileSync(join(ROOT, 'harness', 'config.json'), 'utf8'));
const variant = JSON.parse(readFileSync(join(ROOT, 'variants.json'), 'utf8')).variants.find((v) => v.id === 'agents');
const E11 = join(ROOT, 'experiments', 'E11-replication-package');
const workdir = join(tmpdir(), 'magik-evals', `package-lint-${which}-${process.pid}`);
prepare({ subject: join(ROOT, 'subject'), workdir, variant, copyIgnore: config.copyIgnore, packageOverlay: which === 'full' ? join(E11, 'package-full') : null });
if (which === 'full') cpSync(join(E11, 'overlays', 'full'), workdir, { recursive: true });
const dir = join(ROOT, 'experiments', EXP, 'runs');
const rows = [];
for (const d of readdirSync(dir).filter((x) => !/\.attempt-\d+$/.test(x) && existsSync(join(dir, x, 'result.json')) && existsSync(join(dir, x, 'final', 'src'))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  if (JSON.parse(readFileSync(join(dir, d, 'result.json'), 'utf8')).class !== 'valid') continue;
  rmSync(join(workdir, 'src'), { recursive: true, force: true });
  cpSync(join(dir, d, 'final', 'src'), join(workdir, 'src'), { recursive: true });
  const r = spawnSync('npm run lint --silent', { cwd: workdir, shell: true, encoding: 'utf8', timeout: 180_000, windowsHide: true, env: { ...process.env, NO_COLOR: '1' } });
  const out = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
  const kinds = [/magik\/paired-leading/.test(out) && 'paired-leading', /Literal font weight/.test(out) && 'weight', /Literal line height/.test(out) && 'line-height', /is not a type size/.test(out) && 'family', /-disable|scan-disables/.test(out) && 'disable'].filter(Boolean);
  const [task, cell, n] = d.split('__');
  rows.push({ task, cell, n, ok: r.status === 0, kinds, other: r.status !== 0 && !kinds.length ? out.trim().split('\n').slice(0, 2).join(' / ').slice(0, 200) : '' });
}
rmSync(workdir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
const groups = {};
for (const x of rows) (groups[`${x.task} | ${x.cell}`] ??= []).push(x);
const lines = [`# ${EXP}: end states under the lint of the ${which} package`, '', '| Task, cell | Pass | Fail | Failing runs: what the lint names |', '|---|---|---|---|'];
for (const [k, l] of Object.entries(groups)) lines.push(`| ${k} | ${l.filter((x) => x.ok).length}/${l.length} | ${l.filter((x) => !x.ok).length} | ${l.filter((x) => !x.ok).map((x) => `${x.n}: ${x.kinds.join('+') || x.other}`).join('; ') || '–'} |`);
writeFileSync(join(ROOT, 'experiments', EXP, `PACKAGE-LINT-${which}.md`), `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
