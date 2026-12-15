// Made-up data for the run details page.
import type { StatusTone } from 'magik-design-system/react';

export interface RunStep {
  name: string;
  state: StatusTone;
  label: string;
  seconds: number;
}

export interface LogLine {
  time: string;
  kind: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
  message: string;
}

export interface RunDetailsData {
  id: string;
  name: string;
  state: StatusTone;
  stateLabel: string;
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

export const lastRun: RunDetailsData = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Finished',
  durationSeconds: 372,
  retries: 1,
  startedAt: '2026-12-12 03:00:04',
  finishedAt: '2026-12-12 03:06:16',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '3f9a2c1',
  steps: [
    { name: 'Checkout', state: 'done', label: 'Finished', seconds: 8 },
    { name: 'Install', state: 'done', label: 'Finished', seconds: 41 },
    { name: 'Build', state: 'done', label: 'Finished', seconds: 126 },
    { name: 'Test', state: 'done', label: 'Finished', seconds: 168 },
    { name: 'Publish', state: 'done', label: 'Finished', seconds: 29 },
  ],
  log: [
    { time: '03:00:04', kind: 'start', tone: 'info', message: 'Run R-1048 started by schedule' },
    { time: '03:00:05', kind: 'checkout', message: 'Cloned main at 3f9a2c1' },
    { time: '03:00:12', kind: 'checkout', tone: 'ok', message: 'Checkout done in 8 s' },
    { time: '03:00:13', kind: 'install', message: 'Restoring cache' },
    { time: '03:00:19', kind: 'install', tone: 'warn', message: 'Cache is 9 days old' },
    { time: '03:00:52', kind: 'install', message: '412 packages installed' },
    { time: '03:00:53', kind: 'install', tone: 'ok', message: 'Install done in 41 s' },
    { time: '03:00:54', kind: 'build', message: 'Compiling 238 modules' },
    { time: '03:02:10', kind: 'build', message: 'Bundling for production' },
    { time: '03:03:00', kind: 'build', tone: 'ok', message: 'Build done in 2 min 6 s' },
    { time: '03:03:01', kind: 'test', message: 'Running 1 204 tests on 4 workers' },
    { time: '03:04:15', kind: 'test', tone: 'error', message: 'checkout.spec: timeout after 30 s' },
    { time: '03:04:16', kind: 'retry', tone: 'warn', message: 'Retry 1 of 3 for checkout.spec' },
    { time: '03:04:41', kind: 'test', tone: 'ok', message: 'checkout.spec passed on retry' },
    { time: '03:05:30', kind: 'test', message: '1 204 of 1 204 tests passed' },
    { time: '03:05:49', kind: 'test', tone: 'ok', message: 'Test done in 2 min 48 s' },
    { time: '03:05:50', kind: 'publish', message: 'Uploading artifact build-1048.tgz' },
    { time: '03:06:12', kind: 'publish', message: 'Artifact 18.4 MB uploaded' },
    { time: '03:06:16', kind: 'publish', tone: 'ok', message: 'Publish done in 29 s' },
    { time: '03:06:16', kind: 'finish', tone: 'ok', message: 'Run R-1048 finished in 6 min 12 s' },
  ],
};

/** 372 → "6 min 12 s"; 8 → "8 s". */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${seconds} s` : `${seconds} s`;
}
