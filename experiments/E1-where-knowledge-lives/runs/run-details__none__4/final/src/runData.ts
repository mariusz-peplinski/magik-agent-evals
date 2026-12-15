// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait' | 'warn';

export interface RunStep {
  name: string;
  state: StepState;
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  state: StepState;
  startedAt: string;
  finishedAt: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  log: LogLine[];
}

export const STATE_LABEL: Record<StepState, string> = {
  done: 'Done',
  error: 'Failed',
  run: 'Running',
  wait: 'Waiting',
  warn: 'Warning',
};

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  startedAt: '2026-12-12 14:02:11',
  finishedAt: '2026-12-12 14:14:51',
  triggeredBy: 'Zofia Żak',
  branch: 'release/4.12',
  commit: 'a3f9c2e',
  retries: 2,
  steps: [
    { name: 'Check out', state: 'done', seconds: 8 },
    { name: 'Install', state: 'done', seconds: 72 },
    { name: 'Build', state: 'done', seconds: 185 },
    { name: 'Test', state: 'done', seconds: 401 },
    { name: 'Deploy', state: 'done', seconds: 94 },
  ],
  log: [
    { time: '14:08:40', kind: 'test', tone: 'info', message: 'unit: 412 tests started' },
    { time: '14:09:02', kind: 'test', tone: 'ok', message: 'unit: 412 passed' },
    { time: '14:09:05', kind: 'test', tone: 'info', message: 'integration: 86 tests started' },
    { time: '14:10:18', kind: 'test', message: 'integration: db fixtures loaded' },
    { time: '14:10:49', kind: 'retry', tone: 'warn', message: 'integration/export: timeout after 30 s, retry 1 of 3' },
    { time: '14:11:22', kind: 'test', message: 'integration/export: running again' },
    { time: '14:11:58', kind: 'retry', tone: 'warn', message: 'integration/auth: connection reset, retry 2 of 3' },
    { time: '14:12:20', kind: 'test', tone: 'ok', message: 'integration: 86 passed' },
    { time: '14:12:24', kind: 'test', tone: 'info', message: 'e2e: 14 scenarios started' },
    { time: '14:13:01', kind: 'test', tone: 'ok', message: 'e2e: 14 passed' },
    { time: '14:13:05', kind: 'test', tone: 'ok', message: 'step Test finished in 6 min 41 s' },
    { time: '14:13:06', kind: 'deploy', tone: 'info', message: 'deploying a3f9c2e to staging' },
    { time: '14:13:15', kind: 'deploy', message: 'image pushed (214 MB)' },
    { time: '14:13:48', kind: 'deploy', message: 'rolling out 3 of 3 replicas' },
    { time: '14:14:20', kind: 'deploy', message: 'replica 1 healthy' },
    { time: '14:14:31', kind: 'deploy', message: 'replica 2 healthy' },
    { time: '14:14:40', kind: 'deploy', message: 'replica 3 healthy' },
    { time: '14:14:46', kind: 'check', tone: 'ok', message: 'smoke check passed' },
    { time: '14:14:50', kind: 'deploy', tone: 'ok', message: 'step Deploy finished in 1 min 34 s' },
    { time: '14:14:51', kind: 'run', tone: 'ok', message: 'run R-1048 finished' },
  ],
};

export function totalSeconds(run: RunDetails): number {
  return run.steps.reduce((sum, s) => sum + s.seconds, 0);
}

/** 185 -> "3 min 5 s", 8 -> "8 s". */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m === 0 ? `${s} s` : `${m} min ${s} s`;
}
