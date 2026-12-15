// Asks a child `claude -p` session, started the way the study's harness starts one, which effort it runs with.
// The CLI exports its effective effort to its own shell tool as CLAUDE_EFFORT; the child prints it.
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const clean = {};
for (const [k, v] of Object.entries(process.env)) if (!/^(CLAUDE|ANTHROPIC|MCP_)/i.test(k)) clean[k] = v;
const userMd = join(homedir(), '.claude', 'CLAUDE.md').replace(/\\/g, '/');
const base = ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--no-session-persistence', '--max-budget-usd', '1',
  '--settings', JSON.stringify({ claudeMdExcludes: [userMd], autoMemoryEnabled: false }), '--strict-mcp-config', '--allowedTools', 'Bash(printenv CLAUDE_EFFORT)', 'Bash(printenv *)'];
const cases = JSON.parse(process.argv[2]);
for (const c of cases) {
  const args = [...base, '--model', c.model, ...(c.project ? ['--setting-sources', 'project'] : []), ...(c.effort ? ['--effort', c.effort] : [])];
  const out = await new Promise((ok) => {
    const child = spawn('claude', args, { cwd: join(here, 'work'), env: clean, windowsHide: true });
    let buf = ''; child.stdout.on('data', (d) => (buf += d)); child.stderr.on('data', () => {});
    child.on('close', () => ok(buf));
    child.stdin.end('Run exactly this shell command once: printenv CLAUDE_EFFORT\nThen reply with only what it printed, or the word EMPTY if it printed nothing.');
  });
  let toolOut = null, final = null, think = null, cost = null;
  for (const line of out.split('\n')) { let j; try { j = JSON.parse(line); } catch { continue; }
    if (j.type === 'user') for (const b of j.message?.content || []) if (b.type === 'tool_result') toolOut = JSON.stringify(b.content).slice(0, 120);
    if (j.type === 'result') { final = String(j.result).trim().slice(0, 60); cost = j.total_cost_usd; think = Object.values(j.modelUsage || {}).map((u) => u.thinkingTokens).join(','); } }
  console.log(`${c.model.padEnd(18)} setting-sources=${c.project ? 'project' : 'default'} --effort=${c.effort || '(none)'} -> tool output ${toolOut} | answer "${final}" | thinking tokens ${think} | cost ${cost}`);
}
