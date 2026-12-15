// Made-up run data for the list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time; a waiting run has not started, so this is when it was queued. */
  startedAt: string;
  /** Seconds taken; for a running run, seconds so far; null while waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  requestedBy: string;
  progress: number;
}

/** Newest first. */
export const RUNS: Run[] = [
  { id: 'R-2048', startedAt: '2026-12-13T09:42:10', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', requestedBy: 'Zofia Żak', progress: 0 },
  { id: 'R-2047', startedAt: '2026-12-13T09:31:55', durationSec: 767, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', requestedBy: 'Łukasz Dąb', progress: 64 },
  { id: 'R-2046', startedAt: '2026-12-13T08:58:03', durationSec: 212, state: 'done', task: 'Review PR: diacritics in search', executor: 'agent · sójka-1', requestedBy: 'Zofia Żak', progress: 100 },
  { id: 'R-2045', startedAt: '2026-12-13T03:12:00', durationSec: 1840, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', requestedBy: 'scheduler', progress: 37 },
  { id: 'R-2044', startedAt: '2026-12-12T17:20:41', durationSec: 95, state: 'done', task: 'Lint and type check', executor: 'agent · sójka-1', requestedBy: 'Łukasz Dąb', progress: 100 },
  { id: 'R-2043', startedAt: '2026-12-12T15:05:12', durationSec: 3604, state: 'done', task: 'Regenerate customer reports', executor: 'agent · sójka-2', requestedBy: 'scheduler', progress: 100 },
  { id: 'R-2042', startedAt: '2026-12-12T11:47:30', durationSec: 58, state: 'failed', task: 'Deploy preview environment', executor: 'agent · puchacz', requestedBy: 'Zofia Żak', progress: 12 },
  { id: 'R-2041', startedAt: '2026-12-12T09:00:00', durationSec: 421, state: 'done', task: 'Sync translations', executor: 'agent · sójka-1', requestedBy: 'scheduler', progress: 100 },
];
