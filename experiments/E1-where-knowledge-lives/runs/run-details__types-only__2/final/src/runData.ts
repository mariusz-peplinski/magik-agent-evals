// Made-up data for the run details page.
import type { StatusTone } from 'magik-design-system/react';

export interface RunStep {
  name: string;
  tone: StatusTone;
  state: string;
  /** Seconds. */
  seconds: number;
}

export interface LogLine {
  time: string;
  message: string;
}

export interface RunDetailsData {
  id: string;
  name: string;
  tone: StatusTone;
  state: string;
  started: string;
  finished: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  retries: number;
  steps: RunStep[];
  log: LogLine[];
}

export const RUN: RunDetailsData = {
  id: 'R-1048',
  name: 'Nightly build',
  tone: 'done',
  state: 'Finished',
  started: '2026-12-12 02:00:04',
  finished: '2026-12-12 02:07:51',
  triggeredBy: 'Schedule (nightly)',
  branch: 'main',
  commit: '9f3c2ab',
  retries: 2,
  steps: [
    { name: 'Checkout', tone: 'done', state: 'Done', seconds: 9 },
    { name: 'Install dependencies', tone: 'done', state: 'Done', seconds: 74 },
    { name: 'Lint and typecheck', tone: 'done', state: 'Done', seconds: 58 },
    { name: 'Test', tone: 'done', state: 'Done', seconds: 232 },
    { name: 'Publish artifacts', tone: 'done', state: 'Done', seconds: 94 },
  ],
  log: [
    ['02:00:04', 'Run R-1048 started by schedule'],
    ['02:00:05', 'Checkout main at 9f3c2ab'],
    ['02:00:13', 'Checkout finished in 9 s'],
    ['02:00:14', 'Installing dependencies'],
    ['02:01:02', 'Registry timed out, retry 1 of 3'],
    ['02:01:28', 'Installed 412 packages'],
    ['02:01:29', 'Running lint'],
    ['02:01:51', 'Lint passed, 0 warnings'],
    ['02:01:52', 'Running typecheck'],
    ['02:02:27', 'Typecheck passed'],
    ['02:02:28', 'Running 318 tests'],
    ['02:04:10', 'Test worker 3 lost, retry 2 of 3'],
    ['02:05:12', '316 passed, 2 skipped'],
    ['02:06:20', 'Test step finished in 232 s'],
    ['02:06:21', 'Building artifacts'],
    ['02:07:02', 'Built 3 artifacts, 18.4 MB'],
    ['02:07:03', 'Uploading artifacts'],
    ['02:07:49', 'Upload finished'],
    ['02:07:50', 'Cleaning workspace'],
    ['02:07:51', 'Run R-1048 finished'],
  ].map(([time, message]) => ({ time: time!, message: message! })),
};

/** 232 → "3 m 52 s", 9 → "9 s". */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m} m ${s} s` : `${s} s`;
}

export function totalSeconds(run: RunDetailsData): number {
  return run.steps.reduce((sum, step) => sum + step.seconds, 0);
}
