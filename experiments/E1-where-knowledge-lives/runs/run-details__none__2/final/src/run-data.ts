// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';

export interface RunStep {
  name: string;
  state: StepState;
  label: string;
  seconds: number;
  retries: number;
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
  state: StepState;
  stateLabel: string;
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
  state: 'done',
  stateLabel: 'Done',
  startedAt: '2026-12-12 02:00:04',
  finishedAt: '2026-12-12 02:11:51',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '3f9c2ab',
  steps: [
    { name: 'Checkout', state: 'done', label: 'Done', seconds: 14, retries: 0 },
    { name: 'Install dependencies', state: 'done', label: 'Done', seconds: 96, retries: 1 },
    { name: 'Lint and typecheck', state: 'done', label: 'Done', seconds: 58, retries: 0 },
    { name: 'Test', state: 'done', label: 'Done', seconds: 412, retries: 1 },
    { name: 'Publish artifacts', state: 'done', label: 'Done', seconds: 127, retries: 0 },
  ],
  log: [
    { time: '02:09:40', kind: 'test', message: 'suite api: 212 passed' },
    { time: '02:09:52', kind: 'test', message: 'suite ui: 340 passed' },
    { time: '02:10:03', kind: 'test', tone: 'warn', message: 'suite export: 1 flaky test, retrying' },
    { time: '02:10:19', kind: 'retry', tone: 'warn', message: 'export › writes csv (attempt 2 of 3)' },
    { time: '02:10:31', kind: 'test', tone: 'ok', message: 'suite export: 58 passed' },
    { time: '02:10:33', kind: 'test', tone: 'ok', message: 'all suites passed (610 tests)' },
    { time: '02:10:34', kind: 'publish', tone: 'info', message: 'uploading artifacts' },
    { time: '02:10:41', kind: 'publish', message: 'web-bundle.zip (4.2 MB)' },
    { time: '02:10:47', kind: 'publish', message: 'coverage.json (310 KB)' },
    { time: '02:10:55', kind: 'publish', message: 'report.html (96 KB)' },
    { time: '02:11:12', kind: 'publish', message: 'checksum written' },
    { time: '02:11:20', kind: 'publish', tone: 'ok', message: 'artifacts stored for 30 days' },
    { time: '02:11:24', kind: 'cache', message: 'saving dependency cache (180 MB)' },
    { time: '02:11:33', kind: 'cache', tone: 'ok', message: 'cache saved' },
    { time: '02:11:38', kind: 'notify', message: 'posting summary to #builds' },
    { time: '02:11:41', kind: 'notify', tone: 'ok', message: 'summary posted' },
    { time: '02:11:44', kind: 'cleanup', message: 'removing workspace' },
    { time: '02:11:49', kind: 'cleanup', tone: 'ok', message: 'workspace removed' },
    { time: '02:11:50', kind: 'run', message: 'duration 00:11:47' },
    { time: '02:11:51', kind: 'run', tone: 'ok', message: 'run finished' },
  ],
};

export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatStepTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
