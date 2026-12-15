// Made-up data for the run details page.

export type StepState = 'done' | 'run' | 'error' | 'wait';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  id: string;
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

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:07:42',
  stepCount: 5,
  retries: 2,
  started: '2026-12-14 03:00:04',
  finished: '2026-12-14 03:07:46',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: 'a3f9c21',
  steps: [
    { id: 's1', name: 'Checkout', state: 'done', label: 'Done', duration: '00:00:09' },
    { id: 's2', name: 'Install dependencies', state: 'done', label: 'Done', duration: '00:01:12' },
    { id: 's3', name: 'Lint and type check', state: 'done', label: 'Done', duration: '00:00:48' },
    { id: 's4', name: 'Test', state: 'done', label: 'Done', duration: '00:04:03' },
    { id: 's5', name: 'Package', state: 'done', label: 'Done', duration: '00:01:30' },
  ],
  log: [
    { time: '03:00:04', kind: 'start', message: 'run R-1048 started by schedule' },
    { time: '03:00:05', kind: 'git', message: 'checked out main at a3f9c21' },
    { time: '03:00:13', kind: 'step', tone: 'ok', message: 'Checkout finished' },
    { time: '03:00:14', kind: 'deps', message: 'installing 412 packages' },
    { time: '03:00:51', kind: 'retry', tone: 'warn', message: 'registry timed out, retry 1 of 3' },
    { time: '03:01:20', kind: 'deps', message: 'installed 412 packages' },
    { time: '03:01:26', kind: 'step', tone: 'ok', message: 'Install dependencies finished' },
    { time: '03:01:27', kind: 'lint', message: 'checking 138 files' },
    { time: '03:02:10', kind: 'lint', tone: 'info', message: '0 errors, 3 warnings' },
    { time: '03:02:14', kind: 'step', tone: 'ok', message: 'Lint and type check finished' },
    { time: '03:02:15', kind: 'test', message: 'running 264 tests in 8 workers' },
    { time: '03:03:40', kind: 'retry', tone: 'warn', message: 'search.spec failed, retry 2 of 3' },
    { time: '03:04:02', kind: 'test', tone: 'ok', message: 'search.spec passed on retry' },
    { time: '03:05:30', kind: 'test', tone: 'ok', message: '264 of 264 tests passed' },
    { time: '03:06:17', kind: 'step', tone: 'ok', message: 'Test finished' },
    { time: '03:06:18', kind: 'pack', message: 'building bundle' },
    { time: '03:07:02', kind: 'pack', tone: 'info', message: 'bundle size 412 KB' },
    { time: '03:07:40', kind: 'upload', message: 'artifact uploaded' },
    { time: '03:07:46', kind: 'step', tone: 'ok', message: 'Package finished' },
    { time: '03:07:46', kind: 'end', tone: 'ok', message: 'run R-1048 done' },
  ],
};
