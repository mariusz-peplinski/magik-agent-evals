export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO start time; null while the run is still waiting to start. */
  startedAt: string | null;
  /** Seconds the run took; null while it is running or waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

// Made-up data, newest first.
export const RECENT_RUNS: readonly Run[] = [
  { id: 'RUN-248', startedAt: '2026-12-14T09:41:00', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RUN-247', startedAt: null, durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'RUN-246', startedAt: '2026-12-14T08:15:00', durationSec: 252, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RUN-245', startedAt: '2026-12-14T03:12:00', durationSec: 87, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'RUN-244', startedAt: '2026-12-13T17:30:00', durationSec: 1384, state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'RUN-243', startedAt: '2026-12-13T14:02:00', durationSec: 640, state: 'done', task: 'Build release 0.5.0', executor: 'agent · kruk-1' },
  { id: 'RUN-242', startedAt: '2026-12-13T10:48:00', durationSec: 19, state: 'failed', task: 'Deploy staging', executor: 'agent · kruk-1' },
  { id: 'RUN-241', startedAt: '2026-12-12T22:00:00', durationSec: 3725, state: 'done', task: 'Weekly backup', executor: 'agent · puchacz' },
];
