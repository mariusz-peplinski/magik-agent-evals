// Made-up data for the run details page. Replace with a real source later.

export type StepState = 'done' | 'error' | 'stopped';
export type RunState = 'run' | 'done' | 'error';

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

export interface RunDetails {
  id: string;
  name: string;
  state: RunState;
  durationSeconds: number;
  retries: number;
  startedAt: string;
  finishedAt: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  steps: RunStep[];
  log: LogLine[];
}

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'error',
  durationSeconds: 317,
  retries: 2,
  startedAt: '2026-12-12 14:02:11',
  finishedAt: '2026-12-12 14:07:28',
  triggeredBy: 'Ola Kowalska',
  branch: 'release/2.4',
  commit: '9f3c1ab',
  steps: [
    { name: 'Checkout', state: 'done', seconds: 6 },
    { name: 'Install', state: 'done', seconds: 52 },
    { name: 'Build', state: 'done', seconds: 108 },
    { name: 'Test', state: 'error', seconds: 151 },
    { name: 'Deploy', state: 'stopped', seconds: 0 },
  ],
  log: [
    { time: '14:02:11', kind: 'start', tone: 'info', message: 'run R-1048 picked up by runner-3' },
    { time: '14:02:12', kind: 'checkout', message: 'cloning release/2.4' },
    { time: '14:02:17', kind: 'checkout', tone: 'ok', message: 'at commit 9f3c1ab' },
    { time: '14:02:18', kind: 'install', message: 'restoring cache' },
    { time: '14:02:31', kind: 'install', message: '412 packages in cache' },
    { time: '14:03:09', kind: 'install', tone: 'ok', message: 'dependencies installed' },
    { time: '14:03:10', kind: 'build', message: 'compiling 238 modules' },
    { time: '14:03:58', kind: 'build', tone: 'warn', message: 'chunk “vendor” is over 500 kB' },
    { time: '14:04:57', kind: 'build', tone: 'ok', message: 'bundle written to dist/' },
    { time: '14:04:58', kind: 'test', message: 'running 164 tests' },
    { time: '14:05:40', kind: 'test', message: '88/164 passed' },
    { time: '14:06:02', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 5000 ms' },
    { time: '14:06:03', kind: 'retry', tone: 'warn', message: 'retry 1 of 2' },
    { time: '14:06:41', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 5000 ms' },
    { time: '14:06:42', kind: 'retry', tone: 'warn', message: 'retry 2 of 2' },
    { time: '14:07:20', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 5000 ms' },
    { time: '14:07:24', kind: 'test', tone: 'error', message: '163/164 passed, 1 failed' },
    { time: '14:07:26', kind: 'deploy', message: 'skipped because tests failed' },
    { time: '14:07:27', kind: 'cleanup', message: 'cache saved' },
    { time: '14:07:28', kind: 'end', tone: 'error', message: 'run R-1048 failed' },
  ],
};

/** 317 -> "5m 17s", 6 -> "6s", 0 -> "0s". */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
