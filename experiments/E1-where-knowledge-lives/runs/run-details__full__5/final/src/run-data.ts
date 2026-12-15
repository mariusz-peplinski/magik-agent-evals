// Made-up data for the run details page.

export type StepState = 'done' | 'run' | 'wait' | 'error';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  /** Seconds; null while the step has not started. */
  seconds: number | null;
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
  durationSeconds: number;
  retries: number;
  startedAt: string;
  finishedAt: string | null;
  triggeredBy: string;
  branch: string;
  commit: string;
  steps: RunStep[];
  log: LogLine[];
}

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'run',
  durationSeconds: 767,
  retries: 2,
  startedAt: '2026-12-13 14:02:11',
  finishedAt: null,
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
  steps: [
    { name: 'Checkout', state: 'done', seconds: 9 },
    { name: 'Install dependencies', state: 'done', seconds: 84 },
    { name: 'Build', state: 'done', seconds: 212 },
    { name: 'Test', state: 'run', seconds: 462 },
    { name: 'Deploy', state: 'wait', seconds: null },
  ],
  log: [
    { time: '14:02:11', kind: 'start', tone: 'info', message: 'run R-1048 started on main' },
    { time: '14:02:13', kind: 'git', message: 'checked out 9f3c2ab' },
    { time: '14:02:20', kind: 'step', tone: 'ok', message: 'Checkout done in 9 s' },
    { time: '14:02:21', kind: 'npm', message: 'installing 312 packages' },
    { time: '14:03:02', kind: 'retry', tone: 'warn', message: 'registry timed out, retry 1 of 3' },
    { time: '14:03:40', kind: 'npm', message: 'installing 312 packages' },
    { time: '14:03:45', kind: 'step', tone: 'ok', message: 'Install dependencies done in 84 s' },
    { time: '14:03:46', kind: 'build', message: 'vite build started' },
    { time: '14:04:30', kind: 'build', message: 'transformed 148 modules' },
    { time: '14:05:12', kind: 'build', message: 'rendered 36 chunks' },
    { time: '14:07:18', kind: 'step', tone: 'ok', message: 'Build done in 212 s' },
    { time: '14:07:19', kind: 'test', message: 'running 214 tests' },
    { time: '14:08:50', kind: 'test', message: '96 of 214 passed' },
    { time: '14:09:55', kind: 'retry', tone: 'warn', message: 'flaky test "search diacritics", retry 2 of 3' },
    { time: '14:10:30', kind: 'test', message: '150 of 214 passed' },
    { time: '14:11:04', kind: 'test', tone: 'error', message: '"export csv" failed: timeout after 5000 ms' },
    { time: '14:11:40', kind: 'test', message: '181 of 214 passed' },
    { time: '14:12:20', kind: 'test', message: '203 of 214 passed' },
    { time: '14:14:02', kind: 'test', message: '211 of 214 passed' },
    { time: '14:14:58', kind: 'test', tone: 'info', message: 'waiting for the last 3 tests' },
  ],
};

export const stateWord: Record<StepState, string> = {
  done: 'Done',
  run: 'Running',
  wait: 'Waiting',
  error: 'Failed',
};

/** 767 -> "00:12:47" */
export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}
