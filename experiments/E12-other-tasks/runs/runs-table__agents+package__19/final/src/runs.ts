// Made-up sample data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  /** Elapsed time as hh:mm:ss, or null while the run has not started. */
  duration: string | null;
  state: RunState;
  executor: string;
  task: string;
}

export const sampleRuns: readonly Run[] = [
  { id: 'RUN-248', startedAt: '2026-12-14 09:41', duration: '00:03:12', state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'RUN-247', startedAt: '2026-12-14 09:30', duration: null, state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'RUN-246', startedAt: '2026-12-14 08:55', duration: '00:12:47', state: 'done', executor: 'Zofia Żak', task: 'Review PR: diacritics in search' },
  { id: 'RUN-245', startedAt: '2026-12-14 08:10', duration: '00:01:05', state: 'failed', executor: 'agent · sójka-2', task: 'Rebuild search index' },
  { id: 'RUN-244', startedAt: '2026-12-13 22:03', duration: '00:27:30', state: 'done', executor: 'agent · puchacz', task: 'Export invoices for November' },
  { id: 'RUN-243', startedAt: '2026-12-13 17:48', duration: '00:08:21', state: 'done', executor: 'Łukasz Dąb', task: 'Lint and type check main' },
  { id: 'RUN-242', startedAt: '2026-12-13 14:20', duration: '00:00:42', state: 'failed', executor: 'agent · sójka-2', task: 'Deploy preview build' },
  { id: 'RUN-241', startedAt: '2026-12-13 11:02', duration: '00:15:09', state: 'done', executor: 'agent · puchacz', task: 'Sync customer records' },
];
