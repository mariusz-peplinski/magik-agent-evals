// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';

export interface RunStep {
  name: string;
  state: StepState;
  stateLabel: string;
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

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  duration: '04:32',
  steps: 5,
  retries: 2,
  started: '2026-12-12 03:00:04',
  finished: '2026-12-12 03:04:36',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '4e1b9c7',
  stepList: [
    { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '00:08' },
    { name: 'Install dependencies', state: 'done', stateLabel: 'Done', duration: '00:51' },
    { name: 'Lint and typecheck', state: 'done', stateLabel: 'Done', duration: '00:42' },
    { name: 'Test', state: 'done', stateLabel: 'Done', duration: '02:05' },
    { name: 'Publish artifacts', state: 'done', stateLabel: 'Done', duration: '00:46' },
  ],
  log: [
    { time: '03:00:04', kind: 'start', tone: 'info', message: 'run R-1048 started by schedule' },
    { time: '03:00:05', kind: 'checkout', message: 'cloning origin, branch main' },
    { time: '03:00:12', kind: 'checkout', tone: 'ok', message: 'at commit 4e1b9c7' },
    { time: '03:00:13', kind: 'install', message: 'resolving 412 packages' },
    { time: '03:00:41', kind: 'install', message: 'fetching 38 packages from cache miss' },
    { time: '03:01:04', kind: 'install', tone: 'ok', message: 'installed in 51 s' },
    { time: '03:01:05', kind: 'lint', message: 'oxlint: 214 files' },
    { time: '03:01:19', kind: 'lint', tone: 'ok', message: 'no findings' },
    { time: '03:01:20', kind: 'types', message: 'tsc --noEmit' },
    { time: '03:01:47', kind: 'types', tone: 'ok', message: 'no errors' },
    { time: '03:01:48', kind: 'test', message: '96 tests in 12 files' },
    { time: '03:02:30', kind: 'test', tone: 'warn', message: 'api.spec: connection reset, retry 1 of 3' },
    { time: '03:02:52', kind: 'test', tone: 'warn', message: 'api.spec: timeout after 20 s, retry 2 of 3' },
    { time: '03:03:21', kind: 'test', message: 'api.spec passed on retry 2' },
    { time: '03:03:50', kind: 'test', tone: 'ok', message: '96 passed, 0 failed' },
    { time: '03:03:51', kind: 'publish', message: 'uploading dist (6.4 MB)' },
    { time: '03:04:21', kind: 'publish', message: 'uploading sourcemaps (2.1 MB)' },
    { time: '03:04:35', kind: 'publish', tone: 'ok', message: 'artifacts stored' },
    { time: '03:04:36', kind: 'finish', tone: 'ok', message: 'run R-1048 finished in 04:32' },
    { time: '03:04:36', kind: 'notify', tone: 'info', message: 'sent summary to #builds' },
  ],
};
