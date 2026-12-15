export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  executor: string;
  note: string;
}

/** Made-up data: the last eight runs, newest first. */
export const runs: readonly Run[] = [
  { id: 'RUN-2048', startedAt: '2026-12-14 09:42', duration: '00:03:12', state: 'running', executor: 'agent · sójka-2', note: 'Migrating database to Postgres 17.' },
  { id: 'RUN-2047', startedAt: '2026-12-14 09:15', duration: '00:00:00', state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind RUN-2048.' },
  { id: 'RUN-2046', startedAt: '2026-12-14 08:30', duration: '00:12:47', state: 'done', executor: 'agent · sójka-2', note: 'Night invoice export finished, 1 377 rows.' },
  { id: 'RUN-2045', startedAt: '2026-12-14 03:12', duration: '00:01:05', state: 'failed', executor: 'agent · puchacz', note: 'Export stopped: connection to storage timed out.' },
  { id: 'RUN-2044', startedAt: '2026-12-13 22:05', duration: '00:08:31', state: 'done', executor: 'agent · kruk-1', note: 'Search index rebuilt with diacritics.' },
  { id: 'RUN-2043', startedAt: '2026-12-13 18:47', duration: '00:00:44', state: 'failed', executor: 'agent · kruk-1', note: 'Lint step failed: 3 findings.' },
  { id: 'RUN-2042', startedAt: '2026-12-13 14:20', duration: '00:05:09', state: 'done', executor: 'agent · sójka-2', note: 'Dependencies updated.' },
  { id: 'RUN-2041', startedAt: '2026-12-13 11:02', duration: '00:02:58', state: 'done', executor: 'agent · puchacz', note: 'Report generated.' },
];
