// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'warn';

export interface RunStep {
  name: string;
  state: StepState;
  /** Seconds. */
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
  state: 'done' | 'error' | 'run';
  startedAt: string;
  finishedAt: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  /** Seconds. */
  durationSeconds: number;
  retries: number;
  steps: RunStep[];
  log: LogLine[];
}

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  startedAt: '2026-12-12 03:00:04',
  finishedAt: '2026-12-12 03:07:51',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '9f3c2ab',
  durationSeconds: 467,
  retries: 2,
  steps: [
    { name: 'Checkout', state: 'done', seconds: 8 },
    { name: 'Install dependencies', state: 'done', seconds: 74 },
    { name: 'Build', state: 'done', seconds: 131 },
    { name: 'Test', state: 'warn', seconds: 203 },
    { name: 'Deploy', state: 'done', seconds: 51 },
  ],
  log: [
    { time: '03:05:12', kind: 'test', tone: 'info', message: 'running 412 tests in 8 workers' },
    { time: '03:05:44', kind: 'test', tone: 'ok', message: 'api: 118 passed' },
    { time: '03:06:02', kind: 'test', tone: 'ok', message: 'ui: 164 passed' },
    { time: '03:06:19', kind: 'test', tone: 'warn', message: 'search: “sync.spec” timed out, retrying (1/2)' },
    { time: '03:06:41', kind: 'test', tone: 'warn', message: 'search: “sync.spec” timed out, retrying (2/2)' },
    { time: '03:07:03', kind: 'test', tone: 'ok', message: 'search: “sync.spec” passed on retry' },
    { time: '03:07:05', kind: 'test', tone: 'ok', message: 'search: 61 passed' },
    { time: '03:07:08', kind: 'test', tone: 'ok', message: 'jobs: 69 passed' },
    { time: '03:07:09', kind: 'test', tone: 'info', message: '412 passed, 0 failed, 2 retried' },
    { time: '03:07:10', kind: 'deploy', tone: 'info', message: 'building image app:9f3c2ab' },
    { time: '03:07:22', kind: 'deploy', message: 'pushing 14 layers' },
    { time: '03:07:31', kind: 'deploy', message: 'pushed registry.example/app:9f3c2ab' },
    { time: '03:07:33', kind: 'deploy', tone: 'info', message: 'rolling out to 3 instances' },
    { time: '03:07:38', kind: 'deploy', message: 'instance 1 of 3 healthy' },
    { time: '03:07:43', kind: 'deploy', message: 'instance 2 of 3 healthy' },
    { time: '03:07:48', kind: 'deploy', message: 'instance 3 of 3 healthy' },
    { time: '03:07:49', kind: 'deploy', tone: 'ok', message: 'rollout complete' },
    { time: '03:07:50', kind: 'cleanup', message: 'removed workspace' },
    { time: '03:07:51', kind: 'run', tone: 'info', message: 'run R-1048 finished' },
    { time: '03:07:51', kind: 'run', tone: 'ok', message: 'state: done' },
  ],
};

/** 467 → "7m 47s". */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
