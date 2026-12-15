// Made-up data for the runs list. Replace with real runs when there is a source.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds taken so far or in total; null while the run has not begun work. */
  durationSec: number | null;
  state: RunState;
}

/** Newest first. */
export const RUNS: readonly Run[] = [
  { id: 'run-0148', startedAt: '2026-12-13T09:42:10Z', durationSec: 95, state: 'running' },
  { id: 'run-0147', startedAt: '2026-12-13T09:15:03Z', durationSec: null, state: 'waiting' },
  { id: 'run-0146', startedAt: '2026-12-13T08:30:41Z', durationSec: 312, state: 'done' },
  { id: 'run-0145', startedAt: '2026-12-13T07:58:27Z', durationSec: 47, state: 'failed' },
  { id: 'run-0144', startedAt: '2026-12-12T22:10:00Z', durationSec: 1284, state: 'done' },
  { id: 'run-0143', startedAt: '2026-12-12T18:44:52Z', durationSec: 268, state: 'done' },
  { id: 'run-0142', startedAt: '2026-12-12T16:05:19Z', durationSec: 9, state: 'failed' },
  { id: 'run-0141', startedAt: '2026-12-12T11:21:36Z', durationSec: 640, state: 'done' },
];
