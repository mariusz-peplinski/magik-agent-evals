export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time; null while the run is still waiting to start. */
  startedAt: string | null;
  /** Seconds taken; null while running or waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

/** Made-up sample data, newest first. */
export const SAMPLE_RUNS: readonly Run[] = [
  { id: 'GŻ-420', startedAt: null, durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'GŻ-419', startedAt: '2026-12-14T09:41:00', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'GŻ-418', startedAt: '2026-12-14T08:15:00', durationSec: 754, state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'GŻ-417', startedAt: '2026-12-14T03:12:00', durationSec: 98, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'GŻ-416', startedAt: '2026-12-13T17:30:00', durationSec: 2312, state: 'done', task: 'Regenerate thumbnails', executor: 'agent · sójka-1' },
  { id: 'GŻ-415', startedAt: '2026-12-13T14:02:00', durationSec: 61, state: 'done', task: 'Sync customer list', executor: 'agent · sójka-2' },
  { id: 'GŻ-414', startedAt: '2026-12-13T09:48:00', durationSec: 417, state: 'failed', task: 'Deploy staging', executor: 'Łukasz Dąb' },
  { id: 'GŻ-413', startedAt: '2026-12-12T22:05:00', durationSec: 1180, state: 'done', task: 'Backup archive', executor: 'agent · sójka-1' },
];

export const LAST_RUNS_COUNT = 8;
