// Made-up data for the runs list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds taken; so far for a running run, null for one that has not begun. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  /** One line on how it went. */
  note: string;
}

/** The last eight runs, newest first. */
export const runs: readonly Run[] = [
  { id: 'run-2048', startedAt: '2026-12-13T09:42:10Z', durationSec: 95, state: 'running', executor: 'worker-3', note: 'Step 4 of 6: building the index.' },
  { id: 'run-2047', startedAt: '2026-12-13T09:15:02Z', durationSec: null, state: 'waiting', executor: 'unassigned', note: 'Queued until a worker is free.' },
  { id: 'run-2046', startedAt: '2026-12-13T08:30:44Z', durationSec: 312, state: 'done', executor: 'worker-1', note: 'All 6 steps passed.' },
  { id: 'run-2045', startedAt: '2026-12-13T07:58:31Z', durationSec: 47, state: 'failed', executor: 'worker-2', note: 'Step 2 failed: timeout fetching the input.' },
  { id: 'run-2044', startedAt: '2026-12-12T22:03:19Z', durationSec: 288, state: 'done', executor: 'worker-3', note: 'All 6 steps passed.' },
  { id: 'run-2043', startedAt: '2026-12-12T18:47:55Z', durationSec: 1504, state: 'done', executor: 'worker-1', note: 'All 6 steps passed; slow disk.' },
  { id: 'run-2042', startedAt: '2026-12-12T14:20:08Z', durationSec: 121, state: 'failed', executor: 'worker-2', note: 'Step 5 failed: output did not match.' },
  { id: 'run-2041', startedAt: '2026-12-12T11:05:36Z', durationSec: 301, state: 'done', executor: 'worker-1', note: 'All 6 steps passed.' },
];
