// Made-up data for the run details page. Replace with a real source later.

export type StatusTone = 'run' | 'review' | 'error' | 'done' | 'wait' | 'warn' | 'paused' | 'stopped';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  id: string;
  name: string;
  tone: StatusTone;
  label: string;
  seconds: number;
  retries: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: LogTone;
  message: string;
}

export interface Run {
  id: string;
  name: string;
  tone: StatusTone;
  label: string;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  steps: RunStep[];
  log: LogLine[];
}

export const run: Run = {
  id: 'R-1048',
  name: 'Release build 2.14',
  tone: 'done',
  label: 'Done',
  started: '2026-12-12 14:02:11',
  finished: '2026-12-12 14:11:38',
  triggeredBy: 'Zofia Żak',
  branch: 'release/2.14',
  commit: '8f3a1c2',
  steps: [
    { id: 's1', name: 'Check out', tone: 'done', label: 'Done', seconds: 14, retries: 0 },
    { id: 's2', name: 'Install dependencies', tone: 'done', label: 'Done', seconds: 92, retries: 1 },
    { id: 's3', name: 'Build', tone: 'done', label: 'Done', seconds: 187, retries: 0 },
    { id: 's4', name: 'Test', tone: 'done', label: 'Done', seconds: 241, retries: 1 },
    { id: 's5', name: 'Publish', tone: 'done', label: 'Done', seconds: 33, retries: 0 },
  ],
  log: [
    { time: '14:02:11', kind: 'start', tone: 'info', message: 'run R-1048 started by Zofia Żak' },
    { time: '14:02:12', kind: 'checkout', message: 'fetching release/2.14' },
    { time: '14:02:25', kind: 'checkout', tone: 'ok', message: 'at commit 8f3a1c2' },
    { time: '14:02:26', kind: 'install', message: 'resolving 412 packages' },
    { time: '14:03:09', kind: 'install', tone: 'warn', message: 'registry timed out, retrying' },
    { time: '14:03:41', kind: 'install', message: 'resolving 412 packages (retry 1)' },
    { time: '14:03:58', kind: 'install', tone: 'ok', message: '412 packages installed' },
    { time: '14:03:59', kind: 'build', message: 'compiling 238 modules' },
    { time: '14:05:02', kind: 'build', message: '120 of 238 modules' },
    { time: '14:06:31', kind: 'build', message: '238 of 238 modules' },
    { time: '14:07:06', kind: 'build', tone: 'ok', message: 'bundle written, 1.9 MB' },
    { time: '14:07:07', kind: 'test', message: 'running 1 126 tests' },
    { time: '14:08:15', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 5 s' },
    { time: '14:08:16', kind: 'test', tone: 'warn', message: 'retrying 1 failed test' },
    { time: '14:09:40', kind: 'test', message: '1 100 of 1 126 passed' },
    { time: '14:11:08', kind: 'test', tone: 'ok', message: '1 126 of 1 126 passed' },
    { time: '14:11:09', kind: 'publish', message: 'uploading release 2.14' },
    { time: '14:11:30', kind: 'publish', tone: 'ok', message: 'release 2.14 published' },
    { time: '14:11:37', kind: 'cleanup', tone: 'info', message: 'workspace removed' },
    { time: '14:11:38', kind: 'finish', tone: 'ok', message: 'run R-1048 done' },
  ],
};

export const totalSeconds = (r: Run) => r.steps.reduce((sum, s) => sum + s.seconds, 0);
export const totalRetries = (r: Run) => r.steps.reduce((sum, s) => sum + s.retries, 0);

/** 187 → "3 min 7 s"; 33 → "33 s". */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

/** The log as plain text, one line each, for the clipboard. */
export function logAsText(lines: readonly LogLine[]): string {
  return lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
}
