// Made-up data for the run details page.

export type StepState = 'done' | 'warn' | 'error' | 'run' | 'wait';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  /** Seconds. */
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: LogTone;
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

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  startedAt: '12 Dec 2026, 02:00:04',
  finishedAt: '12 Dec 2026, 02:11:49',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '9f3c2ab',
  retries: 2,
  steps: [
    { name: 'Checkout', state: 'done', seconds: 14 },
    { name: 'Install dependencies', state: 'done', seconds: 96 },
    { name: 'Test', state: 'warn', seconds: 312 },
    { name: 'Build', state: 'done', seconds: 187 },
    { name: 'Deploy', state: 'done', seconds: 96 },
  ],
  log: [
    { time: '02:00:04', kind: 'start', tone: 'info', message: 'run R-1048 triggered by schedule' },
    { time: '02:00:05', kind: 'git', message: 'checkout main at 9f3c2ab' },
    { time: '02:00:18', kind: 'git', tone: 'ok', message: 'checkout finished' },
    { time: '02:00:19', kind: 'npm', message: 'installing 412 packages' },
    { time: '02:01:02', kind: 'npm', tone: 'warn', message: 'registry timed out, retry 1 of 2' },
    { time: '02:01:40', kind: 'npm', tone: 'ok', message: 'dependencies installed' },
    { time: '02:01:54', kind: 'test', message: 'running 238 tests' },
    { time: '02:03:10', kind: 'test', message: '120/238 passed' },
    { time: '02:04:31', kind: 'test', tone: 'warn', message: 'upload.spec flaky, retry 2 of 2' },
    { time: '02:05:20', kind: 'test', message: '238/238 passed' },
    { time: '02:07:06', kind: 'test', tone: 'warn', message: 'finished with 1 flaky test' },
    { time: '02:07:07', kind: 'build', message: 'building production bundle' },
    { time: '02:08:12', kind: 'build', message: 'transformed 1 204 modules' },
    { time: '02:09:50', kind: 'build', message: 'bundle 482 kB, gzip 141 kB' },
    { time: '02:10:13', kind: 'build', tone: 'ok', message: 'build finished' },
    { time: '02:10:14', kind: 'deploy', message: 'uploading to staging' },
    { time: '02:10:55', kind: 'deploy', message: 'health check on staging' },
    { time: '02:11:30', kind: 'deploy', tone: 'ok', message: 'staging is healthy' },
    { time: '02:11:48', kind: 'deploy', tone: 'ok', message: 'release 2026.12.12 published' },
    { time: '02:11:49', kind: 'done', tone: 'ok', message: 'run finished' },
  ],
};

export function totalSeconds(r: RunDetails): number {
  return r.steps.reduce((sum, s) => sum + s.seconds, 0);
}

/** 705 -> "11m 45s" */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export const stateLabel: Record<StepState, string> = {
  done: 'Done',
  warn: 'Warning',
  error: 'Failed',
  run: 'Running',
  wait: 'Waiting',
};
