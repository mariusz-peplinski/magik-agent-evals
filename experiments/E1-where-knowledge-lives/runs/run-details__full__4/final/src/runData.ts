// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  label: string;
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

export const RUN: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:07:42',
  steps: 5,
  retries: 2,
  started: '2026-12-12 03:00:04',
  finished: '2026-12-12 03:07:46',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
  stepList: [
    { name: 'Checkout', state: 'done', label: 'Done', duration: '00:00:08' },
    { name: 'Install dependencies', state: 'done', label: 'Done', duration: '00:01:12' },
    { name: 'Lint and typecheck', state: 'done', label: 'Done', duration: '00:00:51' },
    { name: 'Test', state: 'done', label: 'Done', duration: '00:03:36' },
    { name: 'Deploy', state: 'done', label: 'Done', duration: '00:01:55' },
  ],
  log: [
    { time: '03:00:04', kind: 'start', tone: 'info', message: 'run R-1048 started by Zofia Żak' },
    { time: '03:00:05', kind: 'checkout', message: 'main at 9f3c2ab' },
    { time: '03:00:12', kind: 'checkout', tone: 'ok', message: 'workspace ready' },
    { time: '03:00:13', kind: 'install', message: 'resolving 412 packages' },
    { time: '03:00:58', kind: 'install', tone: 'warn', message: 'registry timeout, retry 1 of 3' },
    { time: '03:01:24', kind: 'install', tone: 'ok', message: '412 packages installed' },
    { time: '03:01:25', kind: 'lint', message: 'oxlint: 138 files' },
    { time: '03:01:49', kind: 'lint', tone: 'ok', message: 'no findings' },
    { time: '03:01:50', kind: 'types', message: 'tsc --noEmit' },
    { time: '03:02:16', kind: 'types', tone: 'ok', message: 'no errors' },
    { time: '03:02:17', kind: 'test', message: 'running 286 tests' },
    { time: '03:03:40', kind: 'test', tone: 'warn', message: 'search.spec flaky, retry 2 of 3' },
    { time: '03:05:11', kind: 'test', message: '240 of 286 passed' },
    { time: '03:05:52', kind: 'test', tone: 'ok', message: '286 of 286 passed' },
    { time: '03:05:53', kind: 'deploy', message: 'uploading build, 18.4 MB' },
    { time: '03:06:31', kind: 'deploy', message: 'switching traffic to the new build' },
    { time: '03:07:20', kind: 'deploy', tone: 'info', message: 'health check 3 of 3' },
    { time: '03:07:44', kind: 'deploy', tone: 'ok', message: 'deploy finished' },
    { time: '03:07:45', kind: 'cleanup', message: 'workspace removed' },
    { time: '03:07:46', kind: 'finish', tone: 'ok', message: 'run R-1048 done in 00:07:42' },
  ],
};
