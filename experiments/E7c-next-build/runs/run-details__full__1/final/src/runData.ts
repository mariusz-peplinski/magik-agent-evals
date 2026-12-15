// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  stateLabel: string;
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: LogTone;
  message: string;
}

export const RUN_ID = 'R-1048';

export const run = {
  id: RUN_ID,
  name: 'Nightly build',
  state: 'done' as StepState,
  stateLabel: 'Done',
  retries: 2,
  facts: {
    started: '2026-12-14 02:00:03',
    finished: '2026-12-14 02:07:41',
    triggeredBy: 'Schedule · nightly',
    branch: 'main',
    commit: '7f3a9c2',
  },
};

export const steps: RunStep[] = [
  { name: 'Checkout', state: 'done', stateLabel: 'Done', seconds: 9 },
  { name: 'Install', state: 'done', stateLabel: 'Done', seconds: 48 },
  { name: 'Build', state: 'done', stateLabel: 'Done', seconds: 196 },
  { name: 'Test', state: 'done', stateLabel: 'Done', seconds: 163 },
  { name: 'Publish', state: 'done', stateLabel: 'Done', seconds: 42 },
];

export const logLines: LogLine[] = [
  { time: '02:03:12', kind: 'build', message: 'compiling 212 modules' },
  { time: '02:03:40', kind: 'build', message: 'compiled 140 of 212' },
  { time: '02:04:02', kind: 'retry', tone: 'warn', message: 'cache server timed out, retry 1 of 3' },
  { time: '02:04:09', kind: 'build', message: 'cache restored' },
  { time: '02:04:55', kind: 'build', tone: 'ok', message: 'compiled 212 of 212' },
  { time: '02:05:03', kind: 'build', tone: 'ok', message: 'bundle written, 1.4 MB' },
  { time: '02:05:04', kind: 'test', tone: 'info', message: 'starting 318 tests in 6 workers' },
  { time: '02:05:31', kind: 'test', message: 'worker 2 finished 54 tests' },
  { time: '02:05:48', kind: 'test', message: 'worker 5 finished 51 tests' },
  { time: '02:05:59', kind: 'retry', tone: 'warn', message: 'test "export csv" flaked, retry 2 of 3' },
  { time: '02:06:02', kind: 'test', message: 'export csv passed' },
  { time: '02:06:11', kind: 'test', message: 'worker 1 finished 53 tests' },
  { time: '02:06:20', kind: 'test', message: 'worker 3 finished 52 tests' },
  { time: '02:06:24', kind: 'test', message: 'worker 4 finished 53 tests' },
  { time: '02:06:27', kind: 'test', tone: 'ok', message: '318 passed, 0 failed' },
  { time: '02:06:58', kind: 'publish', message: 'uploading artifact' },
  { time: '02:07:20', kind: 'publish', message: 'artifact uploaded, 1.4 MB' },
  { time: '02:07:33', kind: 'publish', tone: 'ok', message: 'tag nightly-1048 pushed' },
  { time: '02:07:40', kind: 'notify', message: 'summary sent to #builds' },
  { time: '02:07:41', kind: 'finish', tone: 'ok', message: 'run finished' },
];

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

export function logAsText(lines: LogLine[]): string {
  return lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
}
