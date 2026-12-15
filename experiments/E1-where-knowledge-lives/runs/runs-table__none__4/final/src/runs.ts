// Made-up data for the run list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time (for a waiting run: when it was queued). */
  startedAt: string;
  /** Seconds taken; elapsed so far for a running run; null for a waiting run. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

/** Newest first. */
export const lastRuns: Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13T09:41:00', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind R-1047.' },
  { id: 'R-1047', startedAt: '2026-12-13T09:32:10', durationSec: 527, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'R-1046', startedAt: '2026-12-13T08:15:44', durationSec: 312, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'R-1045', startedAt: '2026-12-13T03:12:05', durationSec: 98, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', note: 'Connection to the CRM timed out.' },
  { id: 'R-1044', startedAt: '2026-12-12T17:50:31', durationSec: 1284, state: 'done', task: 'Review PR: “diacritics in search”', executor: 'Zofia Żak', note: 'Approved with two comments.' },
  { id: 'R-1043', startedAt: '2026-12-12T14:02:19', durationSec: 45, state: 'done', task: 'Lint and type check', executor: 'agent · sójka-2', note: 'No findings.' },
  { id: 'R-1042', startedAt: '2026-12-12T11:27:00', durationSec: 640, state: 'failed', task: 'Deploy to staging', executor: 'Łukasz Dąb', note: 'Health check failed on 2 of 3 nodes.' },
  { id: 'R-1041', startedAt: '2026-12-11T22:08:56', durationSec: 3722, state: 'done', task: 'Weekly backup', executor: 'agent · puchacz', note: '48 GB archived.' },
];
