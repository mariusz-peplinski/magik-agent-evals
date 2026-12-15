// Made-up run data for the run list. Newest first.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time. */
  startedAt: string;
  /** Seconds taken; for a running run, the time so far. Null while waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  /** Short note shown in the details. */
  note: string;
}

export const RUNS: Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13T09:41:00', durationSec: 212, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'R-1047', startedAt: '2026-12-13T09:12:00', durationSec: null, state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', note: 'Waiting for a free executor.' },
  { id: 'R-1046', startedAt: '2026-12-13T08:30:00', durationSec: 754, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'R-1045', startedAt: '2026-12-13T03:12:00', durationSec: 98, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', note: 'Connection to the CRM timed out.' },
  { id: 'R-1044', startedAt: '2026-12-12T22:05:00', durationSec: 3671, state: 'done', task: 'Rebuild search index', executor: 'agent · puchacz', note: '48 112 documents indexed.' },
  { id: 'R-1043', startedAt: '2026-12-12T17:48:00', durationSec: 45, state: 'done', task: 'Send weekly digest', executor: 'agent · kruk', note: '312 messages sent.' },
  { id: 'R-1042', startedAt: '2026-12-12T14:20:00', durationSec: 27, state: 'failed', task: 'Validate payment refunds', executor: 'Łukasz Dąb', note: 'Refund 8841 has no matching payment.' },
  { id: 'R-1041', startedAt: '2026-12-12T10:02:00', durationSec: 1204, state: 'done', task: 'Archive closed tickets', executor: 'agent · kruk', note: '2 930 tickets archived.' },
  { id: 'R-1040', startedAt: '2026-12-11T23:30:00', durationSec: 640, state: 'done', task: 'Backup file storage', executor: 'agent · sójka-2', note: '18.4 GB copied.' },
];

export const LAST_RUN_COUNT = 8;

/** The most recent runs, newest first. */
export function lastRuns(runs: Run[] = RUNS, count = LAST_RUN_COUNT): Run[] {
  return [...runs]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, count);
}
