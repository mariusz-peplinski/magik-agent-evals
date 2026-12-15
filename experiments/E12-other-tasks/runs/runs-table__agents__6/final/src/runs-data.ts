// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '14 Dec, 09:42', duration: '00:03:12', state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 6 of 9.' },
  { id: 'R-1047', startedAt: '14 Dec, 09:15', duration: '—', state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '14 Dec, 08:30', duration: '00:12:47', state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'R-1045', startedAt: '14 Dec, 03:12', duration: '00:00:41', state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', note: 'Connection to the source timed out.' },
  { id: 'R-1044', startedAt: '13 Dec, 22:05', duration: '00:08:19', state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', note: 'Approved with two comments.' },
  { id: 'R-1043', startedAt: '13 Dec, 18:47', duration: '00:21:03', state: 'done', task: 'Generate monthly report', executor: 'agent · sójka-1', note: 'Report sent to 14 people.' },
  { id: 'R-1042', startedAt: '13 Dec, 16:20', duration: '00:01:58', state: 'failed', task: 'Deploy staging build', executor: 'agent · sójka-1', note: 'Health check failed on step 3.' },
  { id: 'R-1041', startedAt: '13 Dec, 11:03', duration: '00:05:30', state: 'done', task: 'Clean up expired sessions', executor: 'agent · puchacz', note: '2 190 sessions removed.' },
];
