// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string; // ISO, local time
  /** Seconds taken so far (running) or in total; null while waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RN-2048', startedAt: '2026-12-14T09:42:10', durationSec: 95, state: 'running', task: 'Reindex search catalogue', executor: 'agent · sójka-2', note: 'Indexing shard 3 of 5.' },
  { id: 'RN-2047', startedAt: '2026-12-14T09:30:02', durationSec: null, state: 'waiting', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Queued behind RN-2048.' },
  { id: 'RN-2046', startedAt: '2026-12-14T08:15:47', durationSec: 312, state: 'done', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'All 41 tables migrated.' },
  { id: 'RN-2045', startedAt: '2026-12-14T07:58:31', durationSec: 48, state: 'failed', task: 'Sync customer records', executor: 'agent · kruk', note: 'Connection to the CRM timed out.' },
  { id: 'RN-2044', startedAt: '2026-12-13T23:10:00', durationSec: 1284, state: 'done', task: 'Backup of file storage', executor: 'agent · puchacz', note: '18.4 GB written.' },
  { id: 'RN-2043', startedAt: '2026-12-13T18:44:19', durationSec: 77, state: 'done', task: 'Build release 0.9.2', executor: 'agent · kruk', note: 'Artifacts published.' },
  { id: 'RN-2042', startedAt: '2026-12-13T16:02:55', durationSec: 9, state: 'failed', task: 'Deploy to staging', executor: 'agent · sójka-2', note: 'Health check returned 503.' },
  { id: 'RN-2041', startedAt: '2026-12-13T11:20:08', durationSec: 203, state: 'done', task: 'Review PR: “diacritics in search”', executor: 'agent · sójka-2', note: 'No findings.' },
];
