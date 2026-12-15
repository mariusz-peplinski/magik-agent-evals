// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';

export type RunStep = {
  name: string;
  state: StepState;
  duration: string;
};

export type LogLine = {
  time: string;
  kind: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
  message: string;
};

export type Run = {
  id: string;
  name: string;
  state: StepState;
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
};

export const STATE_WORD: Record<StepState, string> = {
  done: 'Done',
  error: 'Failed',
  run: 'Running',
  wait: 'Waiting',
};

const steps: RunStep[] = [
  { name: 'Checkout', state: 'done', duration: '00:00:08' },
  { name: 'Install dependencies', state: 'done', duration: '00:01:42' },
  { name: 'Build', state: 'done', duration: '00:03:15' },
  { name: 'Test', state: 'done', duration: '00:04:51' },
  { name: 'Deploy', state: 'done', duration: '00:01:09' },
];

const log: LogLine[] = [
  { time: '14:02:11', kind: 'start', tone: 'info', message: 'run R-1048 picked up by agent sojka-2' },
  { time: '14:02:13', kind: 'git', message: 'checked out main at 9f3c2ab' },
  { time: '14:02:19', kind: 'git', tone: 'ok', message: 'checkout finished in 8 s' },
  { time: '14:02:21', kind: 'deps', message: 'installing 412 packages' },
  { time: '14:03:10', kind: 'deps', tone: 'warn', message: 'registry timeout, retrying (1/2)' },
  { time: '14:04:03', kind: 'deps', tone: 'ok', message: 'dependencies installed' },
  { time: '14:04:05', kind: 'build', message: 'compiling 238 modules' },
  { time: '14:05:30', kind: 'build', message: '120/238 modules' },
  { time: '14:06:41', kind: 'build', message: '238/238 modules' },
  { time: '14:07:20', kind: 'build', tone: 'ok', message: 'build finished, 1.8 MB' },
  { time: '14:07:22', kind: 'test', message: 'running 186 tests in 4 workers' },
  { time: '14:08:44', kind: 'test', message: '94/186 tests' },
  { time: '14:09:58', kind: 'test', tone: 'warn', message: 'flaky: search.spec.ts, retrying (2/2)' },
  { time: '14:11:30', kind: 'test', message: '172/186 tests' },
  { time: '14:12:13', kind: 'test', tone: 'ok', message: '186/186 tests passed' },
  { time: '14:12:15', kind: 'deploy', message: 'uploading build to staging' },
  { time: '14:12:50', kind: 'deploy', message: 'health check 1/3' },
  { time: '14:13:10', kind: 'deploy', message: 'health check 3/3' },
  { time: '14:13:24', kind: 'deploy', tone: 'ok', message: 'staging updated' },
  { time: '14:13:25', kind: 'done', tone: 'ok', message: 'run R-1048 finished' },
];

export const run: Run = {
  id: 'R-1048',
  name: 'Staging deploy',
  state: 'done',
  duration: '00:11:25',
  stepCount: steps.length,
  retries: 2,
  started: '14 Dec 2026, 14:02:11',
  finished: '14 Dec 2026, 14:13:25',
  triggeredBy: 'Zofia Zak',
  branch: 'main',
  commit: '9f3c2ab',
  steps,
  log,
};
