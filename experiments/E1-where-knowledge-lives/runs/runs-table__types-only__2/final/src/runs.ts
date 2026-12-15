// Made-up data for the runs list. Replace with a real source later.
import type { StatusTone } from 'magik-design-system/react';

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds. Null while the run has not started working (waiting). */
  durationSec: number | null;
  state: RunState;
  executor: string;
  /** One line about what happened or is happening. */
  note: string;
}

/** The label word and Status tone of each state. */
export const RUN_STATES: Record<RunState, { label: string; tone: StatusTone }> = {
  running: { label: 'Running', tone: 'run' },
  done: { label: 'Done', tone: 'done' },
  failed: { label: 'Failed', tone: 'error' },
  waiting: { label: 'Waiting', tone: 'wait' },
};

// Newest first.
export const RUNS: readonly Run[] = [
  {
    id: 'run-0148',
    startedAt: '2026-12-13T09:42:10Z',
    durationSec: 74,
    state: 'running',
    executor: 'worker-3',
    note: 'Indexing 12 of 31 files.',
  },
  {
    id: 'run-0147',
    startedAt: '2026-12-13T09:40:00Z',
    durationSec: null,
    state: 'waiting',
    executor: 'unassigned',
    note: 'Queued behind run-0148.',
  },
  {
    id: 'run-0146',
    startedAt: '2026-12-13T08:15:32Z',
    durationSec: 312,
    state: 'done',
    executor: 'worker-1',
    note: 'All 48 checks passed.',
  },
  {
    id: 'run-0145',
    startedAt: '2026-12-13T07:03:05Z',
    durationSec: 41,
    state: 'failed',
    executor: 'worker-2',
    note: 'Stopped at step 3: connection to the database timed out.',
  },
  {
    id: 'run-0144',
    startedAt: '2026-12-12T22:30:00Z',
    durationSec: 1284,
    state: 'done',
    executor: 'worker-1',
    note: 'Night export finished, 2.1 GB written.',
  },
  {
    id: 'run-0143',
    startedAt: '2026-12-12T18:11:47Z',
    durationSec: 95,
    state: 'done',
    executor: 'worker-3',
    note: 'All 48 checks passed.',
  },
  {
    id: 'run-0142',
    startedAt: '2026-12-12T16:52:18Z',
    durationSec: 8,
    state: 'failed',
    executor: 'worker-2',
    note: 'Stopped at step 1: configuration file not found.',
  },
  {
    id: 'run-0141',
    startedAt: '2026-12-12T14:05:09Z',
    durationSec: 187,
    state: 'done',
    executor: 'worker-1',
    note: 'All 47 checks passed.',
  },
];

/** "2026-12-13 09:42" in UTC. */
export function formatStarted(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ');
}

/** "1h 02m", "5m 12s", "41s"; an em dash when there is no duration yet. */
export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}
