// Made-up data for the run details page.

export type StepState = 'done' | 'warn' | 'error';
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
  state: 'done';
  stateLabel: string;
  duration: string;
  steps: number;
  retries: number;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
}

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:07:42',
  steps: 5,
  retries: 2,
  started: '2026-12-12 03:00:04',
  finished: '2026-12-12 03:07:46',
  triggeredBy: 'Schedule · nightly',
  branch: 'main',
  commit: '9f3c2ab',
};

export const steps: RunStep[] = [
  { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '00:00:09' },
  { name: 'Install dependencies', state: 'done', stateLabel: 'Done', duration: '00:01:12' },
  { name: 'Build', state: 'done', stateLabel: 'Done', duration: '00:02:31' },
  { name: 'Test', state: 'warn', stateLabel: 'Retried', duration: '00:03:02' },
  { name: 'Deploy', state: 'done', stateLabel: 'Done', duration: '00:00:48' },
];

// The last twenty lines, oldest first.
export const logLines: LogLine[] = [
  { time: '03:03:12', kind: 'build', tone: 'ok', message: 'bundle written, 412 kB' },
  { time: '03:03:15', kind: 'step', tone: 'info', message: 'Test started' },
  { time: '03:03:16', kind: 'test', message: 'unit: 218 tests' },
  { time: '03:03:58', kind: 'test', tone: 'ok', message: 'unit: 218 passed' },
  { time: '03:04:01', kind: 'test', message: 'integration: 64 tests' },
  { time: '03:04:44', kind: 'test', tone: 'error', message: 'integration: 2 failed, “export csv” timed out' },
  { time: '03:04:45', kind: 'retry', tone: 'warn', message: 'retry 1 of 2' },
  { time: '03:05:20', kind: 'test', tone: 'error', message: 'integration: 1 failed, “export csv” timed out' },
  { time: '03:05:21', kind: 'retry', tone: 'warn', message: 'retry 2 of 2' },
  { time: '03:06:02', kind: 'test', tone: 'ok', message: 'integration: 64 passed' },
  { time: '03:06:03', kind: 'step', tone: 'ok', message: 'Test finished in 00:03:02' },
  { time: '03:06:04', kind: 'step', tone: 'info', message: 'Deploy started' },
  { time: '03:06:05', kind: 'deploy', message: 'uploading 38 files' },
  { time: '03:06:31', kind: 'deploy', message: 'files uploaded' },
  { time: '03:06:33', kind: 'deploy', message: 'switching traffic to build 1048' },
  { time: '03:07:02', kind: 'deploy', tone: 'ok', message: 'health check passed' },
  { time: '03:07:20', kind: 'deploy', message: 'old build 1047 kept for rollback' },
  { time: '03:07:44', kind: 'step', tone: 'ok', message: 'Deploy finished in 00:00:48' },
  { time: '03:07:45', kind: 'note', message: 'notified #releases' },
  { time: '03:07:46', kind: 'run', tone: 'ok', message: 'run R-1048 finished' },
];
