// Made-up data for the run details page.

export type StepState = 'done' | 'run' | 'error' | 'wait';

export interface RunStep {
  name: string;
  state: StepState;
  duration: string;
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
  state: 'done' | 'error';
  duration: string;
  retries: number;
  startedAt: string;
  finishedAt: string;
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
  duration: '00:06:42',
  retries: 2,
  startedAt: '2026-12-12 03:00:04',
  finishedAt: '2026-12-12 03:06:46',
  triggeredBy: 'Schedule · nightly',
  branch: 'main',
  commit: '9f3c2ab',
  steps: [
    { name: 'Checkout', state: 'done', duration: '00:00:09' },
    { name: 'Install dependencies', state: 'done', duration: '00:01:12' },
    { name: 'Lint and typecheck', state: 'done', duration: '00:00:48' },
    { name: 'Test', state: 'done', duration: '00:03:31' },
    { name: 'Publish report', state: 'done', duration: '00:01:02' },
  ],
  log: [
    { time: '03:00:04', kind: 'start', tone: 'info', message: 'run R-1048 started by schedule' },
    { time: '03:00:05', kind: 'checkout', message: 'main at 9f3c2ab' },
    { time: '03:00:13', kind: 'checkout', tone: 'ok', message: 'done in 9 s' },
    { time: '03:00:14', kind: 'install', message: 'resolving 412 packages' },
    { time: '03:00:52', kind: 'install', tone: 'warn', message: 'registry timeout, retry 1 of 3' },
    { time: '03:01:20', kind: 'install', message: 'fetched 412 packages' },
    { time: '03:01:26', kind: 'install', tone: 'ok', message: 'done in 1 min 12 s' },
    { time: '03:01:27', kind: 'lint', message: 'checking 186 files' },
    { time: '03:02:00', kind: 'lint', tone: 'warn', message: '3 warnings in src/legacy' },
    { time: '03:02:15', kind: 'lint', tone: 'ok', message: 'typecheck passed' },
    { time: '03:02:16', kind: 'test', message: 'running 1 204 tests in 8 workers' },
    { time: '03:03:40', kind: 'test', tone: 'warn', message: 'worker 5 stalled, retry 2 of 3' },
    { time: '03:04:30', kind: 'test', message: '900 of 1 204 tests passed' },
    { time: '03:05:20', kind: 'test', message: '1 204 of 1 204 tests passed' },
    { time: '03:05:47', kind: 'test', tone: 'ok', message: 'done in 3 min 31 s' },
    { time: '03:05:48', kind: 'report', message: 'building coverage report' },
    { time: '03:06:20', kind: 'report', message: 'uploading 38 MB' },
    { time: '03:06:46', kind: 'report', tone: 'ok', message: 'report published' },
    { time: '03:06:46', kind: 'finish', tone: 'ok', message: 'run R-1048 finished' },
    { time: '03:06:46', kind: 'cleanup', tone: 'info', message: 'workspace removed' },
  ],
};
