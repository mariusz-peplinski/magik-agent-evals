// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  executor: string;
  task: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RUN-0148', startedAt: '2026-12-14 09:41', duration: '00:02:13', state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'RUN-0147', startedAt: '2026-12-14 09:12', duration: '—', state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'RUN-0146', startedAt: '2026-12-14 08:55', duration: '00:07:42', state: 'done', executor: 'agent · sójka-2', task: 'Rebuild search index' },
  { id: 'RUN-0145', startedAt: '2026-12-14 08:20', duration: '00:01:05', state: 'failed', executor: 'agent · kruk', task: 'Sync customer records' },
  { id: 'RUN-0144', startedAt: '2026-12-13 23:30', duration: '00:12:47', state: 'done', executor: 'agent · puchacz', task: 'Export invoices for November' },
  { id: 'RUN-0143', startedAt: '2026-12-13 18:04', duration: '00:00:38', state: 'done', executor: 'agent · kruk', task: 'Check diacritics in search' },
  { id: 'RUN-0142', startedAt: '2026-12-13 16:47', duration: '00:04:19', state: 'failed', executor: 'agent · sójka-2', task: 'Import payments file' },
  { id: 'RUN-0141', startedAt: '2026-12-13 14:02', duration: '00:09:56', state: 'done', executor: 'agent · puchacz', task: 'Generate weekly report' },
];
