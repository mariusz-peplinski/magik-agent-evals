// Made-up run data for the list. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Start time, ISO 8601 (local time, no zone). */
  startedAt: string;
  /** Seconds the run took; null while it has not finished or has not started. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RUN-248', startedAt: '2026-12-14T09:41:00', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 7 of 12.' },
  { id: 'RUN-247', startedAt: '2026-12-14T09:12:00', durationSec: 214, state: 'done', task: 'Review PR: diacritics in search', executor: 'agent · puchacz', note: 'No findings.' },
  { id: 'RUN-246', startedAt: '2026-12-14T08:30:00', durationSec: null, state: 'waiting', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Queued behind RUN-248.' },
  { id: 'RUN-245', startedAt: '2026-12-14T03:12:00', durationSec: 97, state: 'failed', task: 'Night invoice export', executor: 'agent · sójka-2', note: 'Connection to the billing service timed out.' },
  { id: 'RUN-244', startedAt: '2026-12-13T22:05:00', durationSec: 1893, state: 'done', task: 'Rebuild search index', executor: 'agent · kruk-1', note: '41 202 documents indexed.' },
  { id: 'RUN-243', startedAt: '2026-12-13T17:48:00', durationSec: 58, state: 'done', task: 'Lint and type check', executor: 'agent · sójka-2', note: 'All checks passed.' },
  { id: 'RUN-242', startedAt: '2026-12-13T15:20:00', durationSec: 640, state: 'failed', task: 'Deploy staging', executor: 'agent · kruk-1', note: 'Health check failed after rollout.' },
  { id: 'RUN-241', startedAt: '2026-12-13T11:02:00', durationSec: 322, state: 'done', task: 'Weekly report', executor: 'agent · puchacz', note: 'Sent to 14 recipients.' },
  { id: 'RUN-240', startedAt: '2026-12-12T16:30:00', durationSec: 75, state: 'done', task: 'Backup verification', executor: 'agent · kruk-1', note: 'Restore test passed.' },
];

export const VISIBLE_RUNS = 8;
