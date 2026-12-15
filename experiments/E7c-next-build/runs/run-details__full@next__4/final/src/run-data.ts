// Made-up data for the run details page.

export type StepState = 'done' | 'warn';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
}

export interface LogLine {
  time: string;
  kind: string;
  tone: LogTone;
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  durationLabel: string;
  stepCount: number;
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
  durationLabel: '4 min 12 s',
  stepCount: 5,
  retries: 2,
  started: '2026-12-13 02:00:04',
  finished: '2026-12-13 02:04:16',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '9f3c2a7',
  steps: [
    { name: 'Checkout', state: 'done', stateLabel: 'Passed', duration: '0:06' },
    { name: 'Install dependencies', state: 'done', stateLabel: 'Passed', duration: '0:48' },
    { name: 'Lint and types', state: 'done', stateLabel: 'Passed', duration: '0:35' },
    { name: 'Test', state: 'warn', stateLabel: 'Retried', duration: '1:52' },
    { name: 'Package', state: 'done', stateLabel: 'Passed', duration: '0:51' },
  ],
  log: [
    { time: '02:00:04', kind: 'start', tone: 'info', message: 'Run R-1048 started by schedule' },
    { time: '02:00:05', kind: 'checkout', tone: 'info', message: 'Fetching main at 9f3c2a7' },
    { time: '02:00:10', kind: 'checkout', tone: 'ok', message: 'Checkout finished' },
    { time: '02:00:11', kind: 'install', tone: 'info', message: 'Restoring dependency cache' },
    { time: '02:00:24', kind: 'install', tone: 'info', message: 'Installing 214 packages' },
    { time: '02:00:58', kind: 'install', tone: 'ok', message: 'Dependencies installed' },
    { time: '02:00:59', kind: 'lint', tone: 'info', message: 'Running lint' },
    { time: '02:01:21', kind: 'lint', tone: 'ok', message: 'Lint passed, 0 findings' },
    { time: '02:01:22', kind: 'types', tone: 'info', message: 'Checking types' },
    { time: '02:01:34', kind: 'types', tone: 'ok', message: 'Types passed' },
    { time: '02:01:35', kind: 'test', tone: 'info', message: 'Running 318 tests' },
    { time: '02:02:03', kind: 'test', tone: 'warn', message: 'Flaky test: sync.retry (attempt 1 of 3)' },
    { time: '02:02:04', kind: 'retry', tone: 'info', message: 'Retrying 1 test' },
    { time: '02:02:19', kind: 'test', tone: 'warn', message: 'Flaky test: sync.retry (attempt 2 of 3)' },
    { time: '02:02:20', kind: 'retry', tone: 'info', message: 'Retrying 1 test' },
    { time: '02:03:27', kind: 'test', tone: 'ok', message: '318 tests passed' },
    { time: '02:03:28', kind: 'package', tone: 'info', message: 'Building the release bundle' },
    { time: '02:04:12', kind: 'package', tone: 'ok', message: 'Bundle written, 1.4 MB' },
    { time: '02:04:15', kind: 'upload', tone: 'ok', message: 'Artifact uploaded' },
    { time: '02:04:16', kind: 'done', tone: 'ok', message: 'Run R-1048 finished' },
  ],
};
