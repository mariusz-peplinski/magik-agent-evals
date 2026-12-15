// Made-up data for the run details page.
import type { StatusTone } from 'magik-design-system/react';

export interface RunStep {
  id: string;
  name: string;
  tone: StatusTone;
  state: string;
  seconds: number;
}

export interface LogLine {
  time: string;
  text: string;
}

export interface RunDetails {
  id: string;
  name: string;
  tone: StatusTone;
  state: string;
  retries: number;
  startedAt: string;
  finishedAt: string;
  triggeredBy: string;
  branch: string;
  commit: string;
  steps: RunStep[];
  log: LogLine[];
}

const steps: RunStep[] = [
  { id: 'checkout', name: 'Checkout', tone: 'done', state: 'Done', seconds: 4 },
  { id: 'install', name: 'Install dependencies', tone: 'done', state: 'Done', seconds: 38 },
  { id: 'build', name: 'Build', tone: 'done', state: 'Done', seconds: 72 },
  { id: 'test', name: 'Test', tone: 'done', state: 'Done', seconds: 125 },
  { id: 'deploy', name: 'Deploy', tone: 'done', state: 'Done', seconds: 21 },
];

export const run: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  tone: 'done',
  state: 'Finished',
  retries: 1,
  startedAt: '12 Dec 2026, 03:12:04',
  finishedAt: '12 Dec 2026, 03:16:24',
  triggeredBy: 'Anna Kowalska',
  branch: 'release/4.2',
  commit: '9f3c2ab',
  steps,
  log: [
    ['03:12:04', 'Run R-1048 started'],
    ['03:12:05', 'Cloning repository, branch release/4.2'],
    ['03:12:08', 'Checked out commit 9f3c2ab'],
    ['03:12:09', 'Restoring dependency cache'],
    ['03:12:30', 'Cache miss for 3 packages'],
    ['03:12:47', 'Installed 412 packages'],
    ['03:12:51', 'Starting build'],
    ['03:13:20', 'Compiled 186 modules'],
    ['03:13:55', 'Bundle size 1.4 MB'],
    ['03:14:03', 'Build finished'],
    ['03:14:04', 'Starting tests'],
    ['03:14:52', 'Unit tests: 318 passed'],
    ['03:15:21', 'Integration test "export" failed, retrying'],
    ['03:15:48', 'Integration test "export" passed on retry 1'],
    ['03:16:03', 'Integration tests: 54 passed'],
    ['03:16:09', 'Starting deploy to staging'],
    ['03:16:15', 'Uploaded 62 files'],
    ['03:16:22', 'Health check passed'],
    ['03:16:24', 'Deploy finished'],
    ['03:16:24', 'Run R-1048 finished'],
  ].map(([time, text]) => ({ time, text })),
};

/** Total time of the run: the sum of its steps. */
export function totalSeconds(r: RunDetails): number {
  return r.steps.reduce((sum, s) => sum + s.seconds, 0);
}

/** 260 → "4m 20s", 38 → "38s". */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
