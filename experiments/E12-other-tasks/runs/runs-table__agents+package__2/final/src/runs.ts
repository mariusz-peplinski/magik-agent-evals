// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14 09:42', duration: '00:03:12', state: 'running', executor: 'agent · sójka-2', note: 'Migrating database to Postgres 17.' },
  { id: 'R-1047', startedAt: '2026-12-14 09:30', duration: '—', state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-14 08:15', duration: '00:12:47', state: 'done', executor: 'agent · sójka-2', note: 'Search index rebuilt, 14 204 documents.' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', duration: '00:00:58', state: 'failed', executor: 'agent · puchacz', note: 'Night invoice export stopped: connection refused.' },
  { id: 'R-1044', startedAt: '2026-12-13 17:40', duration: '00:08:05', state: 'done', executor: 'Zofia Żak', note: 'Review of “diacritics in search”.' },
  { id: 'R-1043', startedAt: '2026-12-13 14:02', duration: '00:21:30', state: 'done', executor: 'agent · sójka-2', note: 'Dependency audit, no findings.' },
  { id: 'R-1042', startedAt: '2026-12-13 11:26', duration: '00:01:44', state: 'failed', executor: 'Łukasz Dąb', note: 'Deploy check failed: 2 tests red.' },
  { id: 'R-1041', startedAt: '2026-12-13 09:05', duration: '00:05:19', state: 'done', executor: 'agent · puchacz', note: 'Nightly backup verified.' },
];

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export const STATE_TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
