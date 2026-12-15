// Made-up data for the run details page.
import type { StatusTone } from 'magik-design-system/react';
import type { RunLogTone } from 'magik-design-system/react';

export interface RunStep {
  name: string;
  state: StatusTone;
  /** Word shown with the state glyph. */
  stateLabel: string;
  seconds: number;
}

export interface RunLine {
  time: string;
  kind: string;
  tone?: RunLogTone;
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  state: StatusTone;
  stateLabel: string;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  log: RunLine[];
}

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Finished',
  started: '2026-12-12 02:00:04',
  finished: '2026-12-12 02:07:41',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '3f9c2ab',
  retries: 2,
  steps: [
    { name: 'Check out', state: 'done', stateLabel: 'Done', seconds: 12 },
    { name: 'Install dependencies', state: 'done', stateLabel: 'Done', seconds: 64 },
    { name: 'Build', state: 'done', stateLabel: 'Done', seconds: 138 },
    { name: 'Test', state: 'done', stateLabel: 'Done', seconds: 207 },
    { name: 'Publish', state: 'done', stateLabel: 'Done', seconds: 36 },
  ],
  log: [
    { time: '02:00:04', kind: 'start', message: 'Run R-1048 started by schedule' },
    { time: '02:00:05', kind: 'checkout', message: 'Fetching main at 3f9c2ab' },
    { time: '02:00:16', kind: 'checkout', tone: 'ok', message: 'Check out finished in 12s' },
    { time: '02:00:17', kind: 'install', message: 'Resolving 214 packages' },
    { time: '02:00:41', kind: 'install', tone: 'warn', message: 'Registry timeout, retry 1 of 3' },
    { time: '02:01:12', kind: 'install', message: 'Installed 214 packages' },
    { time: '02:01:21', kind: 'install', tone: 'ok', message: 'Install dependencies finished in 1m 04s' },
    { time: '02:01:22', kind: 'build', message: 'Compiling 312 modules' },
    { time: '02:02:05', kind: 'build', tone: 'info', message: 'Cache hit for 187 modules' },
    { time: '02:03:02', kind: 'build', tone: 'warn', message: 'Worker lost, retry 2 of 3' },
    { time: '02:03:40', kind: 'build', tone: 'ok', message: 'Build finished in 2m 18s' },
    { time: '02:03:41', kind: 'test', message: 'Running 486 tests in 4 workers' },
    { time: '02:05:10', kind: 'test', tone: 'info', message: '300 of 486 tests passed' },
    { time: '02:06:44', kind: 'test', message: '486 of 486 tests passed' },
    { time: '02:07:08', kind: 'test', tone: 'ok', message: 'Test finished in 3m 27s' },
    { time: '02:07:09', kind: 'publish', message: 'Uploading artifact run-1048.tgz (18 MB)' },
    { time: '02:07:30', kind: 'publish', tone: 'info', message: 'Artifact checksum verified' },
    { time: '02:07:40', kind: 'publish', tone: 'ok', message: 'Publish finished in 36s' },
    { time: '02:07:41', kind: 'done', tone: 'ok', message: 'Run finished with 2 retries' },
    { time: '02:07:41', kind: 'cleanup', message: 'Workspace removed' },
  ],
};

/** "3m 27s" style duration. */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
