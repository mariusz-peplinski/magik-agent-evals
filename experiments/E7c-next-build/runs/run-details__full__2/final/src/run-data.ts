// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';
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
  tone?: LogTone;
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  stateLabel: string;
  duration: string;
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

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  stateLabel: 'Done',
  duration: '6m 42s',
  stepCount: 5,
  retries: 1,
  started: '2026-12-14 03:12:01',
  finished: '2026-12-14 03:18:43',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '4f56d6a',
  steps: [
    { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '0m 08s' },
    { name: 'Install', state: 'done', stateLabel: 'Done', duration: '0m 51s' },
    { name: 'Build', state: 'done', stateLabel: 'Done', duration: '2m 14s' },
    { name: 'Test', state: 'done', stateLabel: 'Done', duration: '2m 56s' },
    { name: 'Publish', state: 'done', stateLabel: 'Done', duration: '0m 33s' },
  ],
  log: [
    { time: '03:12:01', kind: 'start', tone: 'info', message: 'run R-1048 started on agent sójka-2' },
    { time: '03:12:03', kind: 'checkout', message: 'fetching main at 4f56d6a' },
    { time: '03:12:09', kind: 'checkout', tone: 'ok', message: 'working tree ready' },
    { time: '03:12:10', kind: 'install', message: 'resolving 412 packages' },
    { time: '03:12:41', kind: 'install', message: 'downloading 37 packages' },
    { time: '03:13:01', kind: 'install', tone: 'ok', message: 'dependencies installed' },
    { time: '03:13:02', kind: 'build', message: 'compiling 186 modules' },
    { time: '03:14:20', kind: 'build', tone: 'warn', message: 'chunk “vendor” is larger than 500 kB' },
    { time: '03:15:16', kind: 'build', tone: 'ok', message: 'bundle written to dist/' },
    { time: '03:15:17', kind: 'test', message: 'running 238 tests in 6 workers' },
    { time: '03:16:02', kind: 'test', tone: 'error', message: 'search.spec: timeout after 5000 ms' },
    { time: '03:16:03', kind: 'retry', tone: 'warn', message: 'retrying search.spec (1 of 3)' },
    { time: '03:16:21', kind: 'test', tone: 'ok', message: 'search.spec passed on retry' },
    { time: '03:17:44', kind: 'test', message: '211/238 tests passed' },
    { time: '03:18:03', kind: 'test', tone: 'ok', message: '238/238 tests passed' },
    { time: '03:18:04', kind: 'publish', message: 'uploading artifact (14.2 MB)' },
    { time: '03:18:30', kind: 'publish', tone: 'ok', message: 'artifact stored as r-1048.tar' },
    { time: '03:18:40', kind: 'notify', message: 'sent summary to Zofia Żak' },
    { time: '03:18:42', kind: 'cleanup', message: 'workspace removed' },
    { time: '03:18:43', kind: 'done', tone: 'ok', message: 'run R-1048 finished' },
  ],
};
