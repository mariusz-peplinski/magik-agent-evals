// Made-up data for the run details page.

export type StepState = 'done' | 'retried' | 'failed' | 'running' | 'waiting';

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

export interface RunDetailsData {
  id: string;
  name: string;
  state: 'done' | 'failed' | 'running';
  startedAt: string;
  finishedAt: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  log: LogLine[];
}

export const lastRun: RunDetailsData = {
  id: 'R-1048',
  name: 'Nightly build · main',
  state: 'done',
  startedAt: '12 Dec 2026, 02:00:04',
  finishedAt: '12 Dec 2026, 02:09:51',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '4e9a1c7',
  retries: 1,
  steps: [
    { name: 'Checkout', state: 'done', seconds: 9 },
    { name: 'Install dependencies', state: 'done', seconds: 74 },
    { name: 'Build', state: 'done', seconds: 158 },
    { name: 'Test', state: 'retried', seconds: 266 },
    { name: 'Publish', state: 'done', seconds: 80 },
  ],
  log: [
    { time: '02:07:12', kind: 'test', message: 'running 412 tests' },
    { time: '02:07:31', kind: 'test', message: 'suite api: 128 passed' },
    { time: '02:07:58', kind: 'test', message: 'suite ui: 201 passed' },
    { time: '02:08:20', kind: 'test', tone: 'error', message: 'suite sync: 1 failed (timeout in “merge_offline”)' },
    { time: '02:08:21', kind: 'retry', tone: 'warn', message: 'retrying failed tests (1/1)' },
    { time: '02:08:44', kind: 'test', tone: 'ok', message: 'suite sync: 83 passed' },
    { time: '02:08:45', kind: 'test', tone: 'ok', message: '412 of 412 tests passed' },
    { time: '02:08:46', kind: 'step', tone: 'info', message: 'Test finished in 4:26' },
    { time: '02:08:47', kind: 'step', tone: 'info', message: 'Publish started' },
    { time: '02:08:49', kind: 'publish', message: 'packing artifact web-4e9a1c7.tgz' },
    { time: '02:08:55', kind: 'publish', message: 'artifact size 18.4 MB' },
    { time: '02:09:03', kind: 'publish', message: 'uploading to registry' },
    { time: '02:09:20', kind: 'publish', message: 'uploaded 9.2 of 18.4 MB' },
    { time: '02:09:38', kind: 'publish', message: 'uploaded 18.4 of 18.4 MB' },
    { time: '02:09:42', kind: 'publish', tone: 'ok', message: 'artifact web-4e9a1c7 published' },
    { time: '02:09:44', kind: 'notify', message: 'sending summary to #builds' },
    { time: '02:09:46', kind: 'notify', tone: 'ok', message: 'summary sent' },
    { time: '02:09:48', kind: 'cleanup', message: 'removing workspace' },
    { time: '02:09:50', kind: 'cleanup', message: 'workspace removed' },
    { time: '02:09:51', kind: 'run', tone: 'ok', message: 'run R-1048 finished' },
  ],
};
