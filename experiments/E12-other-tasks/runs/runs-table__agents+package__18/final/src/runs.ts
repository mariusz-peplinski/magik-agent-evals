// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  started: string;
  duration: string;
  state: RunState;
  task: string;
  executor: string;
}

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export const RUNS: readonly Run[] = [
  { id: 'RUN-0148', started: '2026-12-14 09:41', duration: '00:02:18', state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RUN-0147', started: '2026-12-14 09:30', duration: '—', state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'RUN-0146', started: '2026-12-14 08:55', duration: '00:12:47', state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RUN-0145', started: '2026-12-14 03:12', duration: '00:00:41', state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'RUN-0144', started: '2026-12-13 17:20', duration: '00:08:05', state: 'done', task: 'Build search index', executor: 'agent · puchacz' },
  { id: 'RUN-0143', started: '2026-12-13 15:02', duration: '00:21:36', state: 'done', task: 'Refund batch', executor: 'Łukasz Dąb' },
  { id: 'RUN-0142', started: '2026-12-13 11:47', duration: '00:03:09', state: 'failed', task: 'Import price list', executor: 'agent · sójka-2' },
  { id: 'RUN-0141', started: '2026-12-13 09:15', duration: '00:05:52', state: 'done', task: 'Archive old tickets', executor: 'agent · puchacz' },
];
