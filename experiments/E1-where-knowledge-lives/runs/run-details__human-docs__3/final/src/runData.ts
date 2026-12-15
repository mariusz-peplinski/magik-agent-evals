// Made-up data for the run details page. Swap this module for a real source later.

export type StepState = 'done' | 'warn' | 'error';
export type RunState = 'done' | 'error';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  /** Word shown next to the state glyph. */
  stateLabel: string;
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: LogTone;
  message: string;
}

export interface RunDetail {
  id: string;
  name: string;
  state: RunState;
  stateLabel: string;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  /** The last twenty lines, oldest first. */
  log: LogLine[];
}

export const lastRun: RunDetail = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  started: '2026-12-12 14:02:11',
  finished: '2026-12-12 14:06:43',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
  retries: 2,
  steps: [
    { name: 'Check out', state: 'done', stateLabel: 'Done', seconds: 12 },
    { name: 'Install', state: 'done', stateLabel: 'Done', seconds: 38 },
    { name: 'Lint', state: 'warn', stateLabel: 'Warnings', seconds: 21 },
    { name: 'Test', state: 'done', stateLabel: 'Done', seconds: 163 },
    { name: 'Package', state: 'done', stateLabel: 'Done', seconds: 38 },
  ],
  log: [
    { time: '14:03:02', kind: 'install', message: 'resolved 412 packages' },
    { time: '14:03:21', kind: 'install', tone: 'ok', message: 'installed in 38 s' },
    { time: '14:03:22', kind: 'lint', message: 'checking 186 files' },
    { time: '14:03:40', kind: 'lint', tone: 'warn', message: 'src/search.ts: unused variable “diakrytyki”' },
    { time: '14:03:43', kind: 'lint', tone: 'warn', message: 'src/export.ts: missing return type' },
    { time: '14:03:43', kind: 'lint', tone: 'ok', message: '2 warnings, 0 errors' },
    { time: '14:03:44', kind: 'test', message: 'running 318 tests in 4 shards' },
    { time: '14:04:10', kind: 'test', message: 'shard 1/4 passed' },
    { time: '14:04:31', kind: 'test', message: 'shard 2/4 passed' },
    { time: '14:05:02', kind: 'test', tone: 'error', message: 'shard 3/4: 1 failed, “invoice export”' },
    { time: '14:05:03', kind: 'retry', tone: 'warn', message: 'shard 3/4, retry 1 of 2' },
    { time: '14:05:41', kind: 'test', tone: 'error', message: 'shard 3/4: connection reset' },
    { time: '14:05:42', kind: 'retry', tone: 'warn', message: 'shard 3/4, retry 2 of 2' },
    { time: '14:06:08', kind: 'test', tone: 'ok', message: 'shard 3/4 passed' },
    { time: '14:06:15', kind: 'test', message: 'shard 4/4 passed' },
    { time: '14:06:27', kind: 'test', tone: 'ok', message: '318 passed, 0 failed' },
    { time: '14:06:28', kind: 'package', message: 'building bundle' },
    { time: '14:06:41', kind: 'package', message: 'bundle 412 KB, uploaded' },
    { time: '14:06:43', kind: 'package', tone: 'ok', message: 'artifact r1048.tgz stored' },
    { time: '14:06:43', kind: 'run', tone: 'ok', message: 'finished' },
  ],
};
