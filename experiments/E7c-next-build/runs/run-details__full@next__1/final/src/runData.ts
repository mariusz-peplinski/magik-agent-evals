// Made-up data for the run details page.
export type StepState = 'done' | 'warn';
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
  stepList: RunStep[];
  log: LogLine[];
}

export const LAST_RUN: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  duration: '00:04:37',
  steps: 5,
  retries: 2,
  started: '2026-12-13 02:00:04',
  finished: '2026-12-13 02:04:41',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '3f9c2ab',
  stepList: [
    { name: 'Checkout', state: 'done', stateLabel: 'Done', duration: '00:00:09' },
    { name: 'Install', state: 'done', stateLabel: 'Done', duration: '00:00:48' },
    { name: 'Lint', state: 'done', stateLabel: 'Done', duration: '00:00:31' },
    { name: 'Test', state: 'warn', stateLabel: 'Retried', duration: '00:02:12' },
    { name: 'Build', state: 'done', stateLabel: 'Done', duration: '00:00:57' },
  ],
  log: [
    { time: '02:00:04', kind: 'start', tone: 'info', message: 'run R-1048 started by Zofia Żak' },
    { time: '02:00:05', kind: 'git', message: 'checkout main at 3f9c2ab' },
    { time: '02:00:13', kind: 'git', tone: 'ok', message: 'checkout finished' },
    { time: '02:00:14', kind: 'install', message: 'resolving 412 packages' },
    { time: '02:00:41', kind: 'install', message: 'fetched 412 packages' },
    { time: '02:01:02', kind: 'install', tone: 'ok', message: 'install finished' },
    { time: '02:01:03', kind: 'lint', message: 'checking 138 files' },
    { time: '02:01:33', kind: 'lint', tone: 'ok', message: 'no findings' },
    { time: '02:01:34', kind: 'test', message: 'running 64 suites' },
    { time: '02:02:10', kind: 'test', tone: 'warn', message: 'suite “export” timed out' },
    { time: '02:02:11', kind: 'retry', tone: 'warn', message: 'retry 1 of 3' },
    { time: '02:02:58', kind: 'test', tone: 'warn', message: 'suite “export” failed: connection reset' },
    { time: '02:02:59', kind: 'retry', tone: 'warn', message: 'retry 2 of 3' },
    { time: '02:03:40', kind: 'test', tone: 'ok', message: '64 of 64 suites passed' },
    { time: '02:03:41', kind: 'build', message: 'bundling for production' },
    { time: '02:04:10', kind: 'build', message: 'wrote 41 files' },
    { time: '02:04:37', kind: 'build', tone: 'ok', message: 'build finished' },
    { time: '02:04:38', kind: 'upload', message: 'uploading artefact (2.1 MB)' },
    { time: '02:04:40', kind: 'upload', tone: 'ok', message: 'artefact stored' },
    { time: '02:04:41', kind: 'done', tone: 'ok', message: 'run R-1048 finished' },
  ],
};

export function logAsText(lines: readonly LogLine[]): string {
  return lines.map((l) => `${l.time}  ${l.kind.padEnd(7)} ${l.message}`).join('\n');
}
