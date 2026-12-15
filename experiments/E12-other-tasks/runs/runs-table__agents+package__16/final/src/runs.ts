export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  started: string;
  /** Null while the run has not finished. */
  duration: string | null;
  state: RunState;
}

/** Made-up data: the last eight runs, newest first. */
export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', started: 'today, 14:02', duration: null, state: 'running' },
  { id: 'R-1047', task: 'Rebuild search index', executor: 'agent · puchacz', started: 'today, 13:40', duration: null, state: 'waiting' },
  { id: 'R-1046', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', started: 'today, 11:15', duration: '6 min 41 s', state: 'done' },
  { id: 'R-1045', task: 'Night invoice export', executor: 'agent · puchacz', started: 'today, 03:12', duration: '1 min 08 s', state: 'failed' },
  { id: 'R-1044', task: 'Refresh price list', executor: 'agent · sójka-2', started: 'yesterday, 22:30', duration: '4 min 12 s', state: 'done' },
  { id: 'R-1043', task: 'Archive old logs', executor: 'agent · kruk', started: 'yesterday, 18:05', duration: '12 min 57 s', state: 'done' },
  { id: 'R-1042', task: 'Send weekly digest', executor: 'agent · kruk', started: 'yesterday, 09:00', duration: '38 s', state: 'failed' },
  { id: 'R-1041', task: 'Resize product images', executor: 'agent · sójka-2', started: '12 Dec, 16:48', duration: '9 min 03 s', state: 'done' },
];

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};
