export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Elapsed time "HH:MM:SS"; null while the run has not started working. */
  duration: string | null;
  state: RunState;
  task: string;
  executor: string;
  detail: string;
}

/** Made-up data: the eight most recent runs, newest first. */
export const runs: readonly Run[] = [
  { id: 'R-2048', startedAt: '2026-12-13 09:41', duration: '00:03:12', state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', detail: 'Copying table 6 of 11.' },
  { id: 'R-2047', startedAt: '2026-12-13 09:15', duration: null, state: 'waiting', task: 'Deploy preview build', executor: 'agent · puchacz', detail: 'Waiting for a free executor.' },
  { id: 'R-2046', startedAt: '2026-12-13 08:02', duration: '00:12:47', state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', detail: '1 377 invoices exported.' },
  { id: 'R-2045', startedAt: '2026-12-13 03:12', duration: '00:00:58', state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', detail: 'Connection to the source timed out.' },
  { id: 'R-2044', startedAt: '2026-12-12 22:30', duration: '00:07:05', state: 'done', task: 'Rebuild search index', executor: 'agent · kruk', detail: '48 210 documents indexed.' },
  { id: 'R-2043', startedAt: '2026-12-12 17:48', duration: '00:01:33', state: 'done', task: 'Lint and type check', executor: 'agent · kruk', detail: 'No findings.' },
  { id: 'R-2042', startedAt: '2026-12-12 14:05', duration: '00:04:20', state: 'failed', task: 'Run end-to-end tests', executor: 'agent · sójka-2', detail: '3 of 212 tests failed.' },
  { id: 'R-2041', startedAt: '2026-12-12 11:26', duration: '00:09:51', state: 'done', task: 'Publish release notes', executor: 'agent · puchacz', detail: 'Published to the changelog.' },
];
