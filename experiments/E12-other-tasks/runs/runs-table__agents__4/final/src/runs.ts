/** Made-up data for the run list. */
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  /** Elapsed time, hh:mm:ss; empty when the run has not started. */
  duration: string;
  state: RunState;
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
  { id: 'R-1048', startedAt: '14 Dec, 09:42', duration: '00:03:12', state: 'running', executor: 'agent · sójka-2', note: 'Migrating database to Postgres 17' },
  { id: 'R-1047', startedAt: '14 Dec, 09:30', duration: '', state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind R-1048' },
  { id: 'R-1046', startedAt: '14 Dec, 08:15', duration: '00:12:47', state: 'done', executor: 'agent · sójka-2', note: 'Indexed 1 377 invoices' },
  { id: 'R-1045', startedAt: '14 Dec, 03:12', duration: '00:00:58', state: 'failed', executor: 'agent · puchacz', note: 'Night invoice export: connection reset' },
  { id: 'R-1044', startedAt: '13 Dec, 17:40', duration: '00:21:05', state: 'done', executor: 'Zofia Żak', note: 'Reviewed “diacritics in search”' },
  { id: 'R-1043', startedAt: '13 Dec, 15:02', duration: '00:07:33', state: 'done', executor: 'agent · sójka-2', note: 'Rebuilt search index' },
  { id: 'R-1042', startedAt: '13 Dec, 11:26', duration: '00:01:19', state: 'failed', executor: 'agent · puchacz', note: 'Payment sync: timeout after 60 s' },
  { id: 'R-1041', startedAt: '13 Dec, 09:05', duration: '00:09:41', state: 'done', executor: 'Łukasz Dąb', note: 'Monthly refunds report' },
];
