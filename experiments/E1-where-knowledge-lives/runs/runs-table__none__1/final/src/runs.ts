// Made-up sample data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  /** Local ISO timestamp. */
  startedAt: string;
  /** Seconds; for a running run, the time so far. Waiting runs have not started. */
  durationSec: number;
  state: RunState;
}

export const lastRuns: readonly Run[] = [
  { id: 'R-248', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-13T09:41:00', durationSec: 767, state: 'running' },
  { id: 'R-247', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', startedAt: '2026-12-13T09:12:00', durationSec: 0, state: 'waiting' },
  { id: 'R-246', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-13T03:12:00', durationSec: 1284, state: 'done' },
  { id: 'R-245', task: 'Rebuild search index', executor: 'agent · sójka-2', startedAt: '2026-12-12T22:30:00', durationSec: 312, state: 'failed' },
  { id: 'R-244', task: 'Sync customer records', executor: 'agent · puchacz', startedAt: '2026-12-12T18:05:00', durationSec: 2710, state: 'done' },
  { id: 'R-243', task: 'Generate weekly report', executor: 'Łukasz Dąb', startedAt: '2026-12-12T15:47:00', durationSec: 95, state: 'done' },
  { id: 'R-242', task: 'Refresh TLS certificates', executor: 'agent · kruk-1', startedAt: '2026-12-12T11:20:00', durationSec: 48, state: 'failed' },
  { id: 'R-241', task: 'Archive old attachments', executor: 'agent · kruk-1', startedAt: '2026-12-11T23:55:00', durationSec: 5423, state: 'done' },
];
