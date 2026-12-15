// Made-up data for the run details page.

export type StepState = 'done' | 'running' | 'failed' | 'waiting';
export type RunState = 'done' | 'running' | 'failed';

export interface RunStep {
  name: string;
  state: StepState;
  seconds: number;
}

export interface LogLine {
  time: string;
  level: 'info' | 'ok' | 'warn' | 'error';
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  state: RunState;
  retries: number;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  steps: RunStep[];
  log: LogLine[];
}

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  retries: 2,
  started: '2026-12-12 02:00:51',
  finished: '2026-12-12 02:10:51',
  triggeredBy: 'Schedule · nightly',
  branch: 'main',
  commit: '9f3c2ab',
  steps: [
    { name: 'Checkout', state: 'done', seconds: 14 },
    { name: 'Install', state: 'done', seconds: 92 },
    { name: 'Build', state: 'done', seconds: 185 },
    { name: 'Test', state: 'done', seconds: 261 },
    { name: 'Deploy', state: 'done', seconds: 48 },
  ],
  log: [
    { time: '02:08:41', level: 'info', message: 'test: 212 specs queued' },
    { time: '02:08:55', level: 'info', message: 'test: shard 1/4 started' },
    { time: '02:08:55', level: 'info', message: 'test: shard 2/4 started' },
    { time: '02:08:56', level: 'info', message: 'test: shard 3/4 started' },
    { time: '02:08:56', level: 'info', message: 'test: shard 4/4 started' },
    { time: '02:09:12', level: 'warn', message: 'test: shard 3/4 timed out after 15s' },
    { time: '02:09:12', level: 'warn', message: 'test: retry 1 of 2 for shard 3/4' },
    { time: '02:09:31', level: 'ok', message: 'test: shard 1/4 passed (53 specs)' },
    { time: '02:09:38', level: 'ok', message: 'test: shard 2/4 passed (53 specs)' },
    { time: '02:09:44', level: 'ok', message: 'test: shard 4/4 passed (52 specs)' },
    { time: '02:09:47', level: 'error', message: 'test: shard 3/4 failed, connection reset' },
    { time: '02:09:47', level: 'warn', message: 'test: retry 2 of 2 for shard 3/4' },
    { time: '02:10:01', level: 'ok', message: 'test: shard 3/4 passed (54 specs)' },
    { time: '02:10:01', level: 'ok', message: 'test: 212 of 212 specs passed' },
    { time: '02:10:02', level: 'info', message: 'deploy: uploading build (4.2 MB)' },
    { time: '02:10:19', level: 'info', message: 'deploy: switching traffic to 9f3c2ab' },
    { time: '02:10:33', level: 'ok', message: 'deploy: health check passed' },
    { time: '02:10:41', level: 'info', message: 'deploy: old release kept for rollback' },
    { time: '02:10:48', level: 'ok', message: 'deploy: finished' },
    { time: '02:10:51', level: 'ok', message: 'run R-1048 finished' },
  ],
};

export function totalSeconds(run: RunDetails): number {
  return run.steps.reduce((sum, step) => sum + step.seconds, 0);
}

/** 261 -> "4m 21s", 48 -> "48s" */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export function logAsText(lines: LogLine[]): string {
  return lines.map((l) => `${l.time} ${l.level.padEnd(5)} ${l.message}`).join('\n');
}
