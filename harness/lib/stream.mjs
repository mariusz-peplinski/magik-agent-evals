// Reads a session's stream-json file into the facts the analysis uses: what was loaded, which tools
// were called, what the hooks said, what it cost, and whether the session itself failed.
import { readFileSync } from 'node:fs';

const MAGIK_CLI = /(?:npx\s+magik|magik\.mjs)\s+([a-z-]+)/;
const SHELL_WRITE = /(>>?\s*["']?(\.[\\/])?src[\\/])|((Add|Set)-Content\b[^|;]*src[\\/])|(Out-File\b[^|;]*src[\\/])|(\btee\b[^|;]*src[\\/])|(\bsed\s+-i\b[^|;]*src[\\/])|(open\([^)]*src[\\/][^)]*['"]w)|(writeFileSync\([^)]*src[\\/])/;

export function parseStream(file) {
  let lines = [];
  try { lines = readFileSync(file, 'utf8').split('\n').filter(Boolean); } catch { /* no stream */ }
  const events = [];
  for (const line of lines) { try { events.push(JSON.parse(line)); } catch { /* a torn last line */ } }

  const init = events.find((e) => e.type === 'system' && e.subtype === 'init') ?? null;
  const result = [...events].reverse().find((e) => e.type === 'result') ?? null;

  const tools = {};        // tool name -> calls
  const magikCli = {};     // magik CLI command -> calls
  const mcpTools = {};     // magik MCP tool -> calls
  const bash = [];         // shell commands, in order
  const reads = { agentsMd: 0, packageDocs: 0, packageManifest: 0, packageLlms: 0, packageSource: 0, skill: 0 };
  const shell = { packageDocs: 0, packageManifest: 0, packageSource: 0, writesToSrc: 0, writesToSrcDenied: 0 };
  let edits = 0;
  const hookRuns = { edit: 0, editWithFindings: 0, editMagikFindings: 0, editOtherFindings: 0, stop: 0, stopWithFindings: 0 };
  let hookPostToolBlocks = 0;
  let hookStopBlocks = 0;
  let hookFindings = 0;
  let skillCalls = [];
  let subagents = [];
  const texts = [];
  let limit = null;

  for (const e of events) {
    if (e.type === 'rate_limit_event') limit = e.rate_limit_info ?? limit;
    // with --include-hook-events: one hook_response per hook run, with what it printed
    if (e.type === 'system' && e.subtype === 'hook_response') {
      const output = String(e.output ?? e.stderr ?? '');
      const findings = output.split('\n').filter((l) => /^\S+:\d+:\d+\s+\S+/.test(l.trim()) || /^\s+\S+:\d+:\d+\s/.test(l));
      if (e.hook_event === 'PostToolUse') {
        hookRuns.edit++;
        if (/Magik check/.test(output)) hookRuns.editWithFindings++;
        hookRuns.editMagikFindings += findings.filter((l) => /\bmagik\//.test(l)).length;
        hookRuns.editOtherFindings += findings.filter((l) => !/\bmagik\//.test(l)).length;
      }
      if (e.hook_event === 'Stop') {
        hookRuns.stop++;
        if (/Magik check before you stop/.test(output)) hookRuns.stopWithFindings++;
      }
    }
    if (e.type === 'assistant') {
      for (const c of e.message?.content ?? []) {
        if (c.type === 'text') texts.push(c.text);
        if (c.type !== 'tool_use') continue;
        tools[c.name] = (tools[c.name] ?? 0) + 1;
        const input = c.input ?? {};
        if (c.name === 'Edit' || c.name === 'Write') edits++;
        if (c.name === 'Bash' || c.name === 'PowerShell') {
          const command = String(input.command ?? '');
          bash.push(command.slice(0, 300));
          // docs read through the shell (cat, grep, sed), which the Read tool counters above miss
          const inPkg = /node_modules[\\/]+magik-design-system/.test(command);
          if (inPkg && /magik-design-system[\\/]+(docs|README|AGENTS|llms)|\b(cat|sed|head|grep|less|more|type|Get-Content)\b[^|;&]*\b(AGENTS\.md|README\.md|llms(-full)?\.txt|docs[\\/])/i.test(command)) shell.packageDocs++;
          if (inPkg && /manifest/i.test(command)) shell.packageManifest++;
          if (inPkg && /magik-design-system[\\/]+(dist|css|js|tokens|types)|\b(dist|types|tokens)[\\/]/i.test(command)) shell.packageSource++;
          // files written through the shell: the Edit|Write hook does not see these
          if (SHELL_WRITE.test(command)) shell.writesToSrc++;
          const m = command.match(MAGIK_CLI);
          if (m) magikCli[m[1]] = (magikCli[m[1]] ?? 0) + 1;
        }
        if (c.name.startsWith('mcp__magik__')) {
          const name = c.name.slice('mcp__magik__'.length);
          mcpTools[name] = (mcpTools[name] ?? 0) + 1;
        }
        if (c.name === 'Skill') skillCalls.push(String(input.skill ?? ''));
        if (c.name === 'Task' || c.name === 'Agent') subagents.push(String(input.subagent_type ?? ''));
        if (c.name === 'Read' || c.name === 'Grep' || c.name === 'Glob') {
          const p = String(input.file_path ?? input.path ?? input.pattern ?? '').replace(/\\/g, '/');
          if (/AGENTS\.md$/i.test(p)) reads.agentsMd++;
          if (/node_modules\/magik-design-system\/(docs|README|AGENTS)/i.test(p)) reads.packageDocs++;
          if (/node_modules\/magik-design-system\/manifest/i.test(p)) reads.packageManifest++;
          if (/node_modules\/magik-design-system\/llms/i.test(p)) reads.packageLlms++;
          if (/node_modules\/magik-design-system\/(dist|css|src|js|tokens|types)/i.test(p)) reads.packageSource++;
          if (/\.claude\/skills|\.agents\/skills/i.test(p)) reads.skill++;
        }
      }
    }
    if (e.type === 'user') {
      const content = Array.isArray(e.message?.content) ? e.message.content : [{ type: 'text', text: String(e.message?.content ?? '') }];
      for (const c of content) {
        const text = c.type === 'text' ? c.text : c.type === 'tool_result' ? JSON.stringify(c.content ?? '') : '';
        if (!text) continue;
        if (/PostToolUse:\w+ hook blocking error/.test(text) || /Magik check \(magik doctor\) of /.test(text)) {
          hookPostToolBlocks++;
          hookFindings += (text.match(/\bmagik\/[a-z-]+|doctor\/[a-z-]+/g) ?? []).length;
        }
        if (/Stop hook feedback/.test(text)) hookStopBlocks++;
      }
    }
  }

  const usage = result?.usage ?? {};
  const denials = (result?.permission_denials ?? []).map((d) => ({ tool: d.tool_name, input: JSON.stringify(d.tool_input ?? {}).slice(0, 200) }));
  shell.writesToSrcDenied = (result?.permission_denials ?? []).filter((d) => SHELL_WRITE.test(String(d.tool_input?.command ?? ''))).length;
  const finalText = String(result?.result ?? texts.at(-1) ?? '');

  // A session that never did the work: no result event, an error result, or the limits.
  let infra = null;
  if (!init) infra = 'no init event';
  else if (!result) infra = 'no result event';
  else if (result.is_error && /usage limit|rate limit|overloaded|credit|quota|5-hour|weekly limit|api error|authentication/i.test(finalText)) infra = `api: ${finalText.slice(0, 160)}`;
  else if (limit && limit.status && limit.status !== 'allowed' && limit.status !== 'allowed_warning') infra = `limit status ${limit.status}`;

  return {
    events: events.length,
    init: init && {
      model: init.model,
      claudeCodeVersion: init.claude_code_version,
      permissionMode: init.permissionMode,
      tools: init.tools,
      mcpServers: init.mcp_servers,
      skills: init.skills,
      agents: init.agents,
      plugins: (init.plugins ?? []).map((p) => p.name),
      memoryPaths: init.memory_paths ?? null,
    },
    result: result && {
      subtype: result.subtype,
      isError: !!result.is_error,
      terminalReason: result.terminal_reason ?? null,
      turns: result.num_turns ?? null,
      durationMs: result.duration_ms ?? null,
      durationApiMs: result.duration_api_ms ?? null,
      costUsd: result.total_cost_usd ?? null,
      inputTokens: usage.input_tokens ?? null,
      outputTokens: usage.output_tokens ?? null,
      cacheReadTokens: usage.cache_read_input_tokens ?? null,
      cacheCreationTokens: usage.cache_creation_input_tokens ?? null,
      models: Object.keys(result.modelUsage ?? {}),
    },
    tools,
    edits,
    bash,
    magikCli,
    mcpTools,
    reads,
    shell,
    skillCalls,
    subagents,
    hooks: { ...hookRuns, postToolBlocks: hookPostToolBlocks, stopBlocks: hookStopBlocks, findingsReported: hookFindings },
    denials,
    limit: limit && {
      status: limit.status,
      fiveHour: limit.unifiedWindows?.five_hour?.utilization ?? null,
      sevenDay: limit.unifiedWindows?.seven_day?.utilization ?? null,
      fiveHourResetsAt: limit.unifiedWindows?.five_hour?.resetsAt ?? null,
    },
    finalText,
    infra,
  };
}
