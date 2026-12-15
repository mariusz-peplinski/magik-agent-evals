// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'warn' | 'run' | 'wait';
export type LogTone = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  /** Seconds. */
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone: LogTone;
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  state: StepState;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  log: LogLine[];
}

export const STATE_LABEL: Record<StepState, string> = {
  done: 'Finished',
  error: 'Failed',
  warn: 'Warning',
  run: 'Running',
  wait: 'Waiting',
};

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly export',
  state: 'done',
  started: '2026-12-12 02:00:04',
  finished: '2026-12-12 02:06:51',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '3f9c2ab',
  retries: 1,
  steps: [
    { name: 'Check out', state: 'done', seconds: 14 },
    { name: 'Install', state: 'done', seconds: 62 },
    { name: 'Build', state: 'done', seconds: 148 },
    { name: 'Test', state: 'warn', seconds: 131 },
    { name: 'Publish', state: 'done', seconds: 52 },
  ],
  log: [
    { time: '02:00:04', kind: 'start', tone: 'info', message: 'Run R-1048 started by schedule' },
    { time: '02:00:05', kind: 'checkout', tone: 'info', message: 'Fetching main at 3f9c2ab' },
    { time: '02:00:18', kind: 'checkout', tone: 'ok', message: 'Check out finished in 14 s' },
    { time: '02:00:19', kind: 'install', tone: 'info', message: 'Restoring cache node-modules-v7' },
    { time: '02:00:41', kind: 'install', tone: 'warn', message: 'Cache miss, installing from the lockfile' },
    { time: '02:01:20', kind: 'install', tone: 'ok', message: 'Install finished in 1 min 02 s' },
    { time: '02:01:21', kind: 'build', tone: 'info', message: 'Compiling 214 modules' },
    { time: '02:02:12', kind: 'build', tone: 'error', message: 'Worker 3 lost connection' },
    { time: '02:02:13', kind: 'retry', tone: 'warn', message: 'Retrying build (1 of 3)' },
    { time: '02:03:48', kind: 'build', tone: 'ok', message: 'Build finished in 2 min 28 s' },
    { time: '02:03:49', kind: 'test', tone: 'info', message: 'Running 482 tests on 4 workers' },
    { time: '02:04:30', kind: 'test', tone: 'warn', message: 'export.spec: slow test, 11.2 s' },
    { time: '02:05:12', kind: 'test', tone: 'warn', message: 'Skipped 3 tests marked flaky' },
    { time: '02:05:59', kind: 'test', tone: 'ok', message: '479 passed, 3 skipped' },
    { time: '02:06:00', kind: 'publish', tone: 'info', message: 'Uploading export-2026-12-12.tar.gz' },
    { time: '02:06:22', kind: 'publish', tone: 'info', message: 'Uploaded 48.2 MB' },
    { time: '02:06:44', kind: 'publish', tone: 'ok', message: 'Checksum verified' },
    { time: '02:06:50', kind: 'publish', tone: 'ok', message: 'Publish finished in 52 s' },
    { time: '02:06:51', kind: 'cleanup', tone: 'info', message: 'Workspace removed' },
    { time: '02:06:51', kind: 'done', tone: 'ok', message: 'Run R-1048 finished' },
  ],
};
