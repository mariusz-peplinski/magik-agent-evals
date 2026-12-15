// Starts one agent session in a working copy and captures its whole event stream.
import { spawn, spawnSync } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** The child's environment: the parent's, without the variables of the Claude session that runs the harness. */
export function cleanEnv(scrubPattern) {
  const re = new RegExp(scrubPattern, 'i');
  const env = {};
  for (const [key, value] of Object.entries(process.env)) if (!re.test(key)) env[key] = value;
  return env;
}

/** The argv of one session (without the prompt, which goes in on stdin). */
export function agentArgs(config, { mcp, model, extraArgs = [], settings = {}, allowedTools = [] }) {
  const userClaudeMd = join(homedir(), '.claude', 'CLAUDE.md').replace(/\\/g, '/');
  const merged = JSON.stringify({ ...config.agent.settings, ...settings }).replaceAll('{USER_CLAUDE_MD}', userClaudeMd);
  return [
    ...config.agent.args,
    '--model', model ?? config.model,
    '--max-budget-usd', String(config.maxBudgetUsd),
    '--settings', merged,
    ...(mcp ? config.agent.mcpArgs : config.agent.noMcpArgs),
    ...extraArgs,
    // allowedTools: a variant's additions to the allow-list (experiment 13: git, in both arms)
    '--allowedTools', ...config.agent.allowedTools, ...allowedTools,
  ];
}

function killTree(pid) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
  else try { process.kill(-pid, 'SIGKILL'); } catch { /* gone */ }
}

/**
 * @returns {Promise<{ exit: number|null, timedOut: boolean, ms: number, startedAt: string, endedAt: string, problem?: string, stderr: string }>}
 */
export function runAgent({ config, workdir, prompt, args, streamFile }) {
  return new Promise((done) => {
    const startedAt = new Date();
    const child = spawn(config.agent.command, args, { cwd: workdir, env: cleanEnv(config.envScrub), windowsHide: true });
    const out = createWriteStream(streamFile);
    let stderr = '';
    let timedOut = false;
    child.stdout.pipe(out);
    child.stderr.on('data', (d) => { if (stderr.length < 20_000) stderr += d; });
    const timer = setTimeout(() => { timedOut = true; killTree(child.pid); }, config.timeoutMinutes * 60_000);
    const finish = (extra) => {
      clearTimeout(timer);
      out.end(() => done({ ms: Date.now() - startedAt.getTime(), startedAt: startedAt.toISOString(), endedAt: new Date().toISOString(), timedOut, stderr, ...extra }));
    };
    child.on('error', (e) => finish({ exit: null, problem: `could not start "${config.agent.command}": ${e.message}` }));
    child.on('close', (code) => {
      killTree(child.pid); // a dev server or watcher the agent left behind
      finish({ exit: code });
    });
    child.stdin.end(prompt);
  });
}
