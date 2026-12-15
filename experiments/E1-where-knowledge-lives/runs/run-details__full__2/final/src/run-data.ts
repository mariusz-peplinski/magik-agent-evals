// Made-up data for the run details page.

export type StepState = 'done' | 'warn' | 'error';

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
  state: 'done';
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

export const RUN: RunDetails = {
  id: 'R-1048',
  name: 'Nightly export',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:07:42',
  stepCount: 5,
  retries: 2,
  started: '2026-12-12 03:00:04',
  finished: '2026-12-12 03:07:46',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
  steps: [
    { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '00:00:09' },
    { name: 'Install', state: 'done', stateLabel: 'Done', duration: '00:01:12' },
    { name: 'Build', state: 'done', stateLabel: 'Done', duration: '00:02:31' },
    { name: 'Test', state: 'warn', stateLabel: 'Warning', duration: '00:03:05' },
    { name: 'Publish', state: 'done', stateLabel: 'Done', duration: '00:00:45' },
  ],
  log: [
    { time: '03:04:11', kind: 'build', message: 'bundling 212 modules' },
    { time: '03:04:52', kind: 'build', tone: 'ok', message: 'bundle written, 1.4 MB' },
    { time: '03:05:01', kind: 'test', message: 'starting 318 tests' },
    { time: '03:05:40', kind: 'test', message: '120/318 tests passed' },
    { time: '03:06:02', kind: 'retry', tone: 'warn', message: 'export.spec timed out, retry 1' },
    { time: '03:06:19', kind: 'test', message: '204/318 tests passed' },
    { time: '03:06:33', kind: 'retry', tone: 'warn', message: 'export.spec timed out, retry 2' },
    { time: '03:06:48', kind: 'test', tone: 'ok', message: 'export.spec passed' },
    { time: '03:07:01', kind: 'test', message: '299/318 tests passed' },
    { time: '03:07:08', kind: 'test', tone: 'warn', message: '2 tests skipped' },
    { time: '03:07:12', kind: 'test', tone: 'ok', message: '316/318 tests passed' },
    { time: '03:07:13', kind: 'publish', message: 'packing artefact' },
    { time: '03:07:20', kind: 'publish', message: 'uploading 18 files' },
    { time: '03:07:26', kind: 'publish', message: '9/18 files uploaded' },
    { time: '03:07:31', kind: 'publish', message: '18/18 files uploaded' },
    { time: '03:07:38', kind: 'publish', tone: 'ok', message: 'artefact published' },
    { time: '03:07:40', kind: 'notify', tone: 'info', message: 'sent summary to #exports' },
    { time: '03:07:44', kind: 'clean', message: 'removed temporary files' },
    { time: '03:07:45', kind: 'clean', message: 'released the runner' },
    { time: '03:07:46', kind: 'finish', tone: 'ok', message: 'run finished' },
  ],
};
