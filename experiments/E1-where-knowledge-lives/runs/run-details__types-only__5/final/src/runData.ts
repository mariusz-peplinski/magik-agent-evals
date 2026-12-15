// Made-up data for the run details page.

export type RunState = 'done' | 'error' | 'run' | 'wait';

export interface RunStep {
  name: string;
  state: RunState;
  duration: string;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
  message: string;
}

export interface RunRecord {
  id: string;
  name: string;
  state: RunState;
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

export const stateLabels: Record<RunState, string> = {
  done: 'Done',
  error: 'Failed',
  run: 'Running',
  wait: 'Waiting',
};

export const initialRun: RunRecord = {
  id: 'R-1048',
  name: 'Nightly build and deploy',
  state: 'done',
  duration: '4m 32s',
  steps: 5,
  retries: 1,
  started: '2026-12-12 03:00:04',
  finished: '2026-12-12 03:04:36',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '9f3c2ab',
  stepList: [
    { name: 'Checkout', state: 'done', duration: '6s' },
    { name: 'Install dependencies', state: 'done', duration: '48s' },
    { name: 'Test', state: 'done', duration: '1m 52s' },
    { name: 'Build', state: 'done', duration: '1m 21s' },
    { name: 'Deploy', state: 'done', duration: '25s' },
  ],
  log: [
    { time: '03:00:04', kind: 'start', tone: 'info', message: 'Run R-1048 started by schedule' },
    { time: '03:00:05', kind: 'checkout', message: 'Fetching main at 9f3c2ab' },
    { time: '03:00:10', kind: 'checkout', tone: 'ok', message: 'Checkout finished ✓' },
    { time: '03:00:11', kind: 'install', message: 'Restoring cache' },
    { time: '03:00:19', kind: 'install', tone: 'warn', message: 'Cache miss for lockfile hash' },
    { time: '03:00:58', kind: 'install', tone: 'ok', message: 'Installed 412 packages ✓' },
    { time: '03:01:00', kind: 'test', message: 'Running 238 tests' },
    { time: '03:01:41', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 5000 ms ×' },
    { time: '03:01:42', kind: 'retry', tone: 'warn', message: 'Retrying failed test (1 of 3)' },
    { time: '03:02:09', kind: 'test', tone: 'ok', message: 'checkout.spec passed on retry' },
    { time: '03:02:52', kind: 'test', tone: 'ok', message: '238 passed, 0 failed ✓' },
    { time: '03:02:53', kind: 'build', message: 'Compiling TypeScript' },
    { time: '03:03:30', kind: 'build', message: 'Bundling 86 modules' },
    { time: '03:04:14', kind: 'build', tone: 'ok', message: 'Built dist (1.2 MB) ✓' },
    { time: '03:04:15', kind: 'deploy', message: 'Uploading to staging' },
    { time: '03:04:31', kind: 'deploy', message: 'Warming caches' },
    { time: '03:04:35', kind: 'deploy', tone: 'ok', message: 'Deploy finished ✓' },
    { time: '03:04:36', kind: 'done', tone: 'ok', message: 'Run finished in 4m 32s' },
    { time: '03:04:36', kind: 'notify', tone: 'info', message: 'Posted summary to #builds' },
    { time: '03:04:37', kind: 'cleanup', tone: 'info', message: 'Workspace removed' },
  ],
};
