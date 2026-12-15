// Made-up data for the run details page.

export type StepState = 'done' | 'warn' | 'error';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export type RunStep = {
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
};

export type LogLine = {
  time: string;
  kind: string;
  tone?: LogTone;
  message: string;
};

export type Run = {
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
};

export const lastRun: Run = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:06:42',
  steps: 5,
  retries: 1,
  started: '2026-12-14 02:00:03',
  finished: '2026-12-14 02:06:45',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
};

export const lastRunSteps: RunStep[] = [
  { name: 'Check out source', state: 'done', stateLabel: 'Done', duration: '00:00:12' },
  { name: 'Install dependencies', state: 'done', stateLabel: 'Done', duration: '00:01:05' },
  { name: 'Build', state: 'done', stateLabel: 'Done', duration: '00:02:18' },
  { name: 'Test', state: 'warn', stateLabel: 'Retried', duration: '00:02:09' },
  { name: 'Deploy', state: 'done', stateLabel: 'Done', duration: '00:00:58' },
];

export const lastRunLog: LogLine[] = [
  { time: '02:00:03', kind: 'start', tone: 'info', message: 'run R-1048 took the task' },
  { time: '02:00:04', kind: 'checkout', message: 'cloning main at 9f3c2ab' },
  { time: '02:00:15', kind: 'checkout', tone: 'ok', message: 'source ready' },
  { time: '02:00:16', kind: 'install', message: 'resolving 412 packages' },
  { time: '02:01:09', kind: 'install', message: 'fetched 412 packages' },
  { time: '02:01:20', kind: 'install', tone: 'ok', message: 'dependencies installed' },
  { time: '02:01:21', kind: 'build', message: 'compiling 186 modules' },
  { time: '02:02:40', kind: 'build', message: 'bundling for production' },
  { time: '02:03:38', kind: 'build', tone: 'ok', message: 'build finished, 1.4 MB' },
  { time: '02:03:39', kind: 'test', message: 'running 238 tests' },
  { time: '02:04:30', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 30 s' },
  { time: '02:04:31', kind: 'retry', tone: 'warn', message: 'retrying failed test, attempt 2' },
  { time: '02:05:10', kind: 'test', message: '237 of 238 passed' },
  { time: '02:05:47', kind: 'test', tone: 'ok', message: 'all 238 tests passed' },
  { time: '02:05:48', kind: 'deploy', message: 'uploading 1.4 MB to staging' },
  { time: '02:06:20', kind: 'deploy', message: 'switching traffic' },
  { time: '02:06:38', kind: 'deploy', tone: 'ok', message: 'health check passed' },
  { time: '02:06:44', kind: 'notify', tone: 'info', message: 'posted result to #builds' },
  { time: '02:06:45', kind: 'finish', tone: 'ok', message: 'run finished in 00:06:42' },
  { time: '02:06:45', kind: 'cleanup', message: 'workspace removed' },
];
