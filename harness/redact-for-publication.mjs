#!/usr/bin/env node
// Builds the public copy of this repository, and counts what names a machine or an account.
//
//   node harness/redact-for-publication.mjs build <source> <target>
//   node harness/redact-for-publication.mjs scan <directory>
//
// build copies <source> into a new <target>, without `.git`, without what `npm install` and
// `npm run build` recreate, and without the `.pid` files of finished runs. In every text file it
// replaces the strings that name the machine and the account the sessions ran on by the markers
// listed in README.md of the copy. A value always gets the same marker, so references between
// events of a session still match. In the records of a session it replaces the text of files that
// belong to a skill bundled with the command-line client by a marker with the length of the text.
// It then removes the "Not public" paragraph from README.md, appends the sections on redaction,
// history and licence, writes LICENSE, and lists the commits of <source> in HISTORY.md.
//
// scan prints two tables of counts per kind of file. The first holds what a public copy must not
// contain, and the exit code is 1 when any of its counts is above zero. The second holds what
// stays and is worth a look: e-mail-shaped strings, paths outside the home directory, IP addresses.
//
// The user name, the home directory, the temporary directory and the host name come from the
// operating system. --user, --home, --tmp and --host override them, for records made elsewhere.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args.splice(i, 2)[1];
};
const USER = option('user', os.userInfo().username);
const HOME = option('home', os.homedir());
const TMP = option('tmp', os.tmpdir());
const HOST = option('host', os.hostname());
const [command, first, second] = args;

const SKIP_ANYWHERE = new Set(['.git', 'node_modules']);
const SKIP_PATHS = new Set(['subject/dist']);

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Between two parts of a path: a slash, or a backslash as it is written at any depth of JSON.
const SEP = '(?:\\\\+|/)';

// A directory in every form the records hold: C:\a\b, C:\\a\\b, C:/a/b, /c/a/b.
function pathPattern(directory) {
  const parts = path.resolve(directory).split(/[\\/]+/).filter(Boolean);
  const drive = /^[A-Za-z]:$/.test(parts[0]) ? parts.shift()[0] : null;
  const head = drive ? `(?:${drive}:|/(?:mnt/)?${drive})${SEP}` : '/';
  return new RegExp(head + parts.map(literal).join(SEP) + '(?![A-Za-z0-9_-])', 'gi');
}

// The name Claude Code gives the folder of a project: the path with every other character as "-".
const slug = (directory) => path.resolve(directory).replace(/[^A-Za-z0-9]/g, '-');

function listFiles(root) {
  const files = [];
  (function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((x, y) => (x.name < y.name ? -1 : 1))) {
      const full = path.join(directory, entry.name);
      const rel = path.relative(root, full).replace(/\\/g, '/');
      if (SKIP_ANYWHERE.has(entry.name) || SKIP_PATHS.has(rel) || entry.name.endsWith('.pid')) continue;
      if (entry.isSymbolicLink()) throw new Error(`symbolic link, not copied: ${rel}`);
      if (entry.isDirectory()) walk(full);
      else files.push(rel);
    }
  })(root);
  return files;
}

const RUN_FILE = /^experiments\/([^/]+)\/runs\/([^/]+)\/(.+)$/;

function kindOf(rel) {
  const run = RUN_FILE.exec(rel);
  if (run) {
    if (run[3].startsWith('final/')) return 'runs/*/final/**';
    return ['stream.jsonl', 'result.json', 'changes.diff'].includes(run[3]) ? `runs/*/${run[3]}` : 'runs/*/ other';
  }
  if (rel.endsWith('.log')) return '*.log';
  if (['LEDGER.csv', 'JOURNAL.md', 'FINDINGS.md', 'PROTOCOL.md'].includes(rel)) return rel;
  return 'other';
}

function table(title, rows, kinds) {
  const lines = [`### ${title}`, '', `| | ${kinds.join(' | ')} | total |`, `| --- |${' ---: |'.repeat(kinds.length + 1)}`];
  for (const [name, counts] of Object.entries(rows)) {
    const total = kinds.reduce((sum, k) => sum + (counts[k] ?? 0), 0);
    lines.push(`| ${name} | ${kinds.map((k) => counts[k] ?? 0).join(' | ')} | ${total} |`);
  }
  return lines.join('\n');
}

// The files of a skill that ships inside the command-line client are its publisher's text. A
// record keeps which file a session opened and how long the text was, and not the text.
const BUNDLED = 'bundled-skills';
const SKILL_MARKER = '<BUNDLED-SKILL-TEXT';
const skillMarker = (text) => `${SKILL_MARKER}: ${text.length} characters>`;

function dropBundledSkillText(jsonl, onReplace) {
  const calls = new Set();
  return jsonl.split('\n').map((line) => {
    if (!line.includes(BUNDLED) && !calls.size) return line;
    let event;
    try { event = JSON.parse(line); } catch { return line; }
    const content = event.message?.content;
    if (!Array.isArray(content)) return line;
    let changed = false;
    for (const block of content) {
      if (block.type === 'tool_use' && JSON.stringify(block.input ?? '').includes(BUNDLED)) calls.add(block.id);
      if (block.type === 'text' && typeof block.text === 'string' && block.text.startsWith('Base directory for this skill:')) {
        const [head, ...rest] = block.text.split('\n');
        const body = rest.join('\n');
        if (head.includes(BUNDLED) && body.trim() && !body.includes(SKILL_MARKER)) {
          block.text = `${head}\n\n${skillMarker(body)}`;
          changed = true;
        }
      }
      if (block.type === 'tool_result' && calls.has(block.tool_use_id)) {
        const text = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
        if (text.startsWith(SKILL_MARKER)) continue;
        block.content = skillMarker(text);
        const result = event.tool_use_result;
        if (result && typeof result === 'object') {
          if (typeof result.content === 'string') result.content = skillMarker(result.content);
          if (typeof result.file?.content === 'string') result.file.content = skillMarker(result.file.content);
        }
        changed = true;
      }
    }
    if (!changed) return line;
    onReplace();
    return JSON.stringify(event);
  }).join('\n');
}

// ---- build

function build(source, target) {
  source = path.resolve(source);
  target = path.resolve(target);
  if (fs.existsSync(target)) throw new Error(`the target exists, choose a new folder: ${target}`);
  const inside = (parent, child) => !path.relative(parent, child).startsWith('..');
  if (inside(source, target) || inside(target, source)) throw new Error('source and target must be separate folders');

  const pseudonyms = new Map();
  const pseudonym = (kind, value) => {
    const short = createHash('sha256').update(`${kind}:${value}`).digest('hex').slice(0, 12);
    const seen = pseudonyms.get(`${kind}:${short}`);
    if (seen !== undefined && seen !== value) throw new Error(`two ${kind} values share the pseudonym ${short}`);
    pseudonyms.set(`${kind}:${short}`, value);
    return short;
  };

  // Longest directory first, so that the home directory does not take the start of the others.
  const directories = [
    { marker: '<TMP>', directory: TMP },
    { marker: '<REPO>', directory: source },
    { marker: '<HOME>', directory: HOME },
  ].sort((x, y) => path.resolve(y.directory).length - path.resolve(x.directory).length);
  const everywhere = [
    ...directories.map(({ marker, directory }) => ({ name: marker, pattern: pathPattern(directory), replace: () => marker })),
    { name: 'folder under <TMP>/claude', pattern: new RegExp(`(<TMP>${SEP}claude${SEP})([0-9a-f]{16})(?![0-9a-f])`, 'g'), replace: (m, head, id) => `${head}<${pseudonym('folder', id)}>` },
    { name: '<USER> in a project folder name', pattern: new RegExp(`${literal(slug(HOME))}(?![A-Za-z0-9])`, 'g'), replace: () => `${slug(path.dirname(HOME))}-<USER>` },
    { name: '<USER>', pattern: new RegExp(`(?<![A-Za-z0-9])${literal(USER)}(?![A-Za-z0-9])`, 'gi'), replace: () => '<USER>' },
  ];
  // Identifiers, only in the records of a session: everything in a run folder except final/.
  const inRecords = [
    { name: '<SIGNATURE>', pattern: /("signature":")[A-Za-z0-9+/=_-]{16,}(")/g, replace: (m, head, tail) => `${head}<SIGNATURE>${tail}` },
    { name: '<CREDENTIAL-EXPIRY>', pattern: /("credential_expires_at":")[^"]*(")/g, replace: (m, head, tail) => `${head}<CREDENTIAL-EXPIRY>${tail}` },
    { name: '<UUID-…>', pattern: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, replace: (m) => `<UUID-${pseudonym('uuid', m.toLowerCase())}>` },
    { name: 'req_<…>, msg_<…>, toolu_<…>', pattern: /\b(req|msg|toolu)_([A-Za-z0-9]{16,})/g, replace: (m, prefix, id) => `${prefix}_<${pseudonym(prefix, id)}>` },
    { name: 'cc-msg-<…>', pattern: /\bcc-msg-([0-9a-f]{16,})/g, replace: (m, id) => `cc-msg-<${pseudonym('socket', id)}>` },
  ];

  const replaced = {};
  const kinds = new Set();
  const count = (name, kind) => { ((replaced[name] ??= {})[kind] ??= 0); replaced[name][kind]++; kinds.add(kind); };
  const files = listFiles(source);
  let bytes = 0, binary = 0, largest = { size: 0, rel: '' };

  for (const rel of files) {
    const from = path.join(source, rel);
    const to = path.join(target, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const buffer = fs.readFileSync(from);
    const text = buffer.toString('utf8');
    if (buffer.includes(0) || !Buffer.from(text, 'utf8').equals(buffer)) {
      fs.writeFileSync(to, buffer);
      binary++; bytes += buffer.length;
      continue;
    }
    const kind = kindOf(rel);
    const run = RUN_FILE.exec(rel);
    const rules = [];
    if (run) rules.push({ name: '<WORKDIR>', pattern: pathPattern(path.join(TMP, 'magik-evals', run[1], run[2])), replace: () => '<WORKDIR>' });
    rules.push(...everywhere);
    if (run && !run[3].startsWith('final/')) rules.push(...inRecords);
    let out = text;
    for (const rule of rules) out = out.replace(rule.pattern, (...m) => { count(rule.name, kind); return rule.replace(...m); });
    if (run && run[3] === 'stream.jsonl' && out.includes(BUNDLED)) out = dropBundledSkillText(out, () => count(`${SKILL_MARKER}: …>`, kind));

    if (rel.endsWith('.json')) {
      let valid = true;
      try { JSON.parse(text); } catch { valid = false; }
      if (valid) JSON.parse(out);
    } else if (rel.endsWith('.jsonl')) {
      const before = text.split('\n'), after = out.split('\n');
      if (before.length !== after.length) throw new Error(`the number of lines changed: ${rel}`);
      before.forEach((line, i) => {
        let valid = true;
        try { JSON.parse(line); } catch { valid = false; }
        if (valid) JSON.parse(after[i]);
      });
    }
    const written = Buffer.from(out, 'utf8');
    fs.writeFileSync(to, written);
    bytes += written.length;
    if (written.length > largest.size) largest = { size: written.length, rel };
  }

  // The public README and the licence.
  const readmeFile = path.join(target, 'README.md');
  const readme = fs.readFileSync(readmeFile, 'utf8');
  const notPublic = /\n\*\*Not public\.\*\*[^]*?(?=\n\s*\n|\s*$)/;
  if (!notPublic.test(readme)) throw new Error('README.md has no "Not public" paragraph to remove');
  const opening = 'around it, and what does each part cost?\n';
  if (!readme.includes(opening)) throw new Error('README.md: the opening paragraph has changed, so the links to the results have no place');
  fs.writeFileSync(readmeFile, `${readme.replace(notPublic, '').replace(opening, `${opening}\n${README_RESULTS}`).trimEnd()}\n\n${README_SECTIONS}`);
  const licenceFile = path.join(target, 'LICENSE');
  if (!fs.existsSync(licenceFile)) fs.writeFileSync(licenceFile, LICENCE);
  const self = path.join(target, 'harness', path.basename(fileURLToPath(import.meta.url)));
  if (!fs.existsSync(self)) fs.copyFileSync(fileURLToPath(import.meta.url), self);

  // A public copy starts a history of its own, so the commits of the source go into a list.
  if (fs.existsSync(path.join(source, '.git'))) {
    const log = execFileSync('git', ['-C', source, 'log', '--reverse', '--format=%H%x09%aI%x09%s'], { encoding: 'utf8' }).trim().split('\n');
    const rows = log.map((line) => {
      const [hash, time, ...subject] = line.split('\t');
      return `| \`${hash}\` | ${time} | ${subject.join(' ').replace(/\|/g, '\\|')} |`;
    });
    fs.writeFileSync(path.join(target, 'HISTORY.md'), `${HISTORY_HEAD}\n| Commit | Time | Subject |\n| --- | --- | --- |\n${rows.join('\n')}\n`);
  }

  console.log(`${files.length} files copied (${binary} of them binary, byte for byte), ${(bytes / 1048576).toFixed(1)} MB`);
  console.log(`largest text file: ${(largest.size / 1024).toFixed(0)} KB ${largest.rel}`);
  console.log(`${pseudonyms.size} distinct identifiers given a pseudonym\n`);
  console.log(table('Replacements', replaced, [...kinds].sort()));
}

// Where the results are published; goes under the opening paragraph of the README.
const README_RESULTS = `The results: [the full report](https://cyrkumfleks.pl/en/reports/coding-agent-design-system/) and a shorter
[article](https://cyrkumfleks.pl/en/articles/coding-agents-design-system/) ([po polsku](https://cyrkumfleks.pl/artykuly/agenci-ai-design-system/)). Their sources and the tools that build them
are in \`report/\`.
`;

const README_SECTIONS = `## Redaction

The files here are a copy of the working repository, built by \`harness/redact-for-publication.mjs\`.
What names the machine and the account the sessions ran on is replaced by fixed markers. A value
always gets the same marker, so references between the events of a session still match.

| Marker | Stands for |
| --- | --- |
| \`<WORKDIR>\` | the temporary folder the session of that run worked in |
| \`<TMP>\` | the temporary directory of the operating system |
| \`<REPO>\` | the folder of this repository |
| \`<HOME>\`, \`<USER>\` | the home directory and the name of the system user |
| \`<UUID-…>\` | an identifier of a session, an event or a hook |
| \`req_<…>\`, \`msg_<…>\`, \`toolu_<…>\` | an identifier of a request, a message or a tool call |
| \`cc-msg-<…>\` | the name of the local socket of a session |
| \`<SIGNATURE>\` | the encrypted signature of a thinking block |
| \`<CREDENTIAL-EXPIRY>\` | the time the login of the command-line client expires |
| \`<BUNDLED-SKILL-TEXT: n characters>\` | the text of a file of a skill bundled with the command-line client, which a session loaded or read |

The twelve characters inside \`<…>\` are the start of a SHA-256 hash computed from the original value.

## History

The history of this repository starts at its publication. \`HISTORY.md\` lists the commits of
the working repository with their times and subjects. The \`harnessCommit\` of a run's
\`result.json\` is a hash from that list. Its \`baseline\` is the commit of the run's own working
copy, made before the agent started, and exists nowhere else. The other hashes in the journal
and the findings are commits of the design system and of the starter project.

## Licence

The code is under the MIT licence, see \`LICENSE\`: \`harness/\`, \`subject/\`, \`controls/\`,
\`overlays/\`, \`report/tools/\`, and the scripts and package sources an experiment keeps beside its
\`plan.json\`.
The protocol, the journal, the findings, the ledger, the tasks and everything under
\`experiments/*/runs/\`, with the analyses built from it, and the texts, figures and screenshots of
\`report/\`, are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The records of a session quote what the agent read and ran: files of npm packages, output of
tools, text produced by the models. Material of that kind that comes from someone else keeps
its own terms, and the two licences above do not cover it.
`;

const HISTORY_HEAD = `# History of the working repository

The commits of the working repository, oldest first, with the time and the subject of each.
The records and the documents refer to them by hash.
`;

const LICENCE = `MIT License

Copyright (c) 2026 Mariusz Peplinski

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

// ---- scan

function scan(root) {
  root = path.resolve(root);
  const mustBeAbsent = {
    'user name': new RegExp(literal(USER), 'gi'),
    'home directory of any user': /(?:[A-Za-z]:(?:\\+|\/)|\/(?:mnt\/)?[a-z]\/)Users(?:\\+|\/)[^\\/"'\s<>]+|(?<![\w.:/<>-])\/(?:home|Users)\/[^/"'\s<>]+/g,
    'temporary directory': /AppData(?:\\+|\/)Local(?:\\+|\/)Temp/gi,
    'user name in a project folder name': /\b[A-Za-z]--Users-[A-Za-z0-9]+/g,
    'host name': HOST.length > 3 ? new RegExp(literal(HOST), 'gi') : null,
    'UUID': /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
    'request id': /\breq_[A-Za-z0-9]{16,}/g,
    'message id': /\bmsg_[A-Za-z0-9]{16,}/g,
    'tool-call id': /\btoolu_[A-Za-z0-9]{16,}/g,
    'socket name': /\bcc-msg-[0-9a-f]{8,}/g,
    'thinking signature': /"signature":"[A-Za-z0-9+/=_-]{16,}/g,
    'credential expiry': /"credential_expires_at":"\d/g,
    'token or key': /sk-ant-[\w-]+|sk-[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w+|AKIA[0-9A-Z]{16}|xox[baprs]-[\w-]+|npm_[A-Za-z0-9]{30,}|eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}|-----BEGIN [A-Z ]*PRIVATE KEY|Bearer\s+[A-Za-z0-9._~+/-]{20,}/g,
  };
  const worthALook = {
    'e-mail-shaped': /[\w.+-]+@[\w-]+\.[\w.-]+/g,
    'path outside the home directory': /\b[A-Za-z]:(?:\\+|\/)(?:Program Files[^\\/"]*|ProgramData|Windows)(?:\\+|\/)[\w .()-]+|(?<![\w.<>])\/(?:tmp|var|etc|opt|usr)\/[\w.-]+/g,
    'IP address': /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
  };
  const absent = {}, look = {}, values = {}, kinds = new Set();
  for (const name of Object.keys(mustBeAbsent)) absent[name] = {};
  for (const name of Object.keys(worthALook)) { look[name] = {}; values[name] = new Map(); }
  const files = listFiles(root);
  let bytes = 0, largest = { size: 0, rel: '' };
  for (const rel of files) {
    const buffer = fs.readFileSync(path.join(root, rel));
    bytes += buffer.length;
    if (buffer.length > largest.size) largest = { size: buffer.length, rel };
    const text = buffer.toString(buffer.includes(0) ? 'latin1' : 'utf8');
    const kind = kindOf(rel);
    kinds.add(kind);
    for (const [name, pattern] of Object.entries(mustBeAbsent)) {
      if (!pattern) continue;
      const n = text.match(pattern)?.length ?? 0;
      if (n) absent[name][kind] = (absent[name][kind] ?? 0) + n;
    }
    for (const [name, pattern] of Object.entries(worthALook)) {
      for (const m of text.match(pattern) ?? []) {
        look[name][kind] = (look[name][kind] ?? 0) + 1;
        const value = m.replace(/\\+/g, '\\');
        values[name].set(value, (values[name].get(value) ?? 0) + 1);
      }
    }
  }
  const columns = [...kinds].sort();
  console.log(`${files.length} files, ${(bytes / 1048576).toFixed(1)} MB; largest: ${(largest.size / 1024).toFixed(0)} KB ${largest.rel}\n`);
  console.log(table('Must be absent from a public copy', absent, columns));
  console.log(`\n${table('Stays, worth a look', look, columns)}\n`);
  for (const [name, found] of Object.entries(values)) {
    const top = [...found].sort((x, y) => y[1] - x[1]);
    console.log(`${name}, ${top.length} distinct: ${top.slice(0, 15).map(([value, n]) => `${value} (${n})`).join(', ')}${top.length > 15 ? ', …' : ''}`);
  }
  if (Object.values(absent).some((counts) => Object.keys(counts).length)) process.exitCode = 1;
}

if (command === 'build' && first && second) build(first, second);
else if (command === 'scan' && first) scan(first);
else {
  console.error('usage: redact-for-publication.mjs build <source> <target> | scan <directory>');
  process.exitCode = 2;
}
