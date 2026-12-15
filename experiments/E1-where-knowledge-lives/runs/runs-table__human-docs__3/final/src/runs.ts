// Made-up sample data for the runs list. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time (for a waiting run: when it was queued). */
  startedAt: string;
  /** Seconds taken; for a running run, the time so far; null while waiting. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  task: string;
  /** Why it failed or what it waits for. */
  note?: string;
}

// Newest first.
export const lastRuns: Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13T09:41:00', durationSec: null, state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export', note: 'Waiting for a free executor' },
  { id: 'R-1047', startedAt: '2026-12-13T09:30:12', durationSec: 767, state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'R-1046', startedAt: '2026-12-13T08:55:40', durationSec: 212, state: 'done', executor: 'agent · sójka-1', task: 'Rebuild search index' },
  { id: 'R-1045', startedAt: '2026-12-13T07:12:03', durationSec: 95, state: 'failed', executor: 'agent · puchacz', task: 'Sync customer records', note: 'Connection to the billing API timed out' },
  { id: 'R-1044', startedAt: '2026-12-13T03:12:00', durationSec: 1834, state: 'done', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'R-1043', startedAt: '2026-12-12T22:47:31', durationSec: 58, state: 'done', executor: 'agent · sójka-1', task: 'Check diacritics in search' },
  { id: 'R-1042', startedAt: '2026-12-12T18:05:09', durationSec: 3, state: 'failed', executor: 'agent · sójka-2', task: 'Deploy preview', note: 'Build script exited with code 1' },
  { id: 'R-1041', startedAt: '2026-12-12T16:20:55', durationSec: 641, state: 'done', executor: 'agent · sójka-2', task: 'Run end-to-end tests' },
];
