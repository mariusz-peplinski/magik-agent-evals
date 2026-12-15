// Made-up data for the run details page.

export type StepState = 'done' | 'run' | 'wait' | 'error' | 'warn';

export interface RunStep {
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
}

export interface LogLine {
  time: string;
  kind: string;
  message: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
}

export interface RunDetails {
  id: string;
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
  steps: number;
  retries: number;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  stepList: RunStep[];
  log: LogLine[];
}

export const LAST_RUN_ID = 'R-1048';

export const lastRun: RunDetails = {
  id: LAST_RUN_ID,
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  duration: '04:32',
  steps: 5,
  retries: 1,
  started: '2026-12-14 03:00:07',
  finished: '2026-12-14 03:04:39',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '3c09a20',
  stepList: [
    { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '00:08' },
    { name: 'Install', state: 'warn', stateLabel: 'Retried', duration: '01:12' },
    { name: 'Build', state: 'done', stateLabel: 'Done', duration: '01:49' },
    { name: 'Test', state: 'done', stateLabel: 'Done', duration: '01:03' },
    { name: 'Publish', state: 'done', stateLabel: 'Done', duration: '00:20' },
  ],
  log: [
    { time: '03:00:07', kind: 'start', message: 'run R-1048 started by schedule', tone: 'info' },
    { time: '03:00:08', kind: 'checkout', message: 'cloned main at 3c09a20' },
    { time: '03:00:15', kind: 'checkout', message: 'checkout finished', tone: 'ok' },
    { time: '03:00:16', kind: 'install', message: 'installing 214 packages' },
    { time: '03:00:58', kind: 'install', message: 'registry timed out', tone: 'warn' },
    { time: '03:01:00', kind: 'retry', message: 'retry 1 of 3 for install', tone: 'warn' },
    { time: '03:01:28', kind: 'install', message: 'install finished', tone: 'ok' },
    { time: '03:01:29', kind: 'build', message: 'compiling 38 modules' },
    { time: '03:01:52', kind: 'build', message: 'modules 12 of 38' },
    { time: '03:02:20', kind: 'build', message: 'modules 31 of 38' },
    { time: '03:02:49', kind: 'build', message: 'bundle written, 412 kB', tone: 'ok' },
    { time: '03:02:50', kind: 'test', message: 'running 126 tests' },
    { time: '03:03:21', kind: 'test', message: 'tests 80 of 126' },
    { time: '03:03:41', kind: 'test', message: 'slow test: export.spec, 6.2 s', tone: 'warn' },
    { time: '03:03:52', kind: 'test', message: '126 passed, 0 failed', tone: 'ok' },
    { time: '03:03:53', kind: 'publish', message: 'uploading artifact' },
    { time: '03:04:21', kind: 'publish', message: 'artifact stored as build-1048', tone: 'ok' },
    { time: '03:04:36', kind: 'publish', message: 'notified #builds' },
    { time: '03:04:38', kind: 'cleanup', message: 'workspace removed' },
    { time: '03:04:39', kind: 'finish', message: 'run finished in 04:32', tone: 'ok' },
  ],
};
