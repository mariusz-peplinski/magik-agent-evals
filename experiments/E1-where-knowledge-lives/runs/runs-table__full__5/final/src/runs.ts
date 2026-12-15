export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export type Run = {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Duration as h:mm:ss; null while the run has not started. */
  duration: string | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
};

/** Made-up data: the last eight runs, newest first. */
export const runs: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13 09:41', duration: '0:03:12', state: 'running', task: 'Rebuild search index', executor: 'agent · sójka-2', note: 'Indexing batch 6 of 9.' },
  { id: 'R-1047', startedAt: '2026-12-13 08:15', duration: null, state: 'waiting', task: 'Publish release notes', executor: 'agent · puchacz', note: 'Waiting for a reviewer to approve.' },
  { id: 'R-1046', startedAt: '2026-12-13 03:12', duration: '0:11:48', state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Export stopped: the payments table was locked.' },
  { id: 'R-1045', startedAt: '2026-12-12 17:30', duration: '0:00:54', state: 'done', task: 'Lint and type check', executor: 'agent · sójka-2', note: 'No findings.' },
  { id: 'R-1044', startedAt: '2026-12-12 14:02', duration: '0:27:05', state: 'done', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'All 42 tables migrated.' },
  { id: 'R-1043', startedAt: '2026-12-12 11:47', duration: '0:06:31', state: 'failed', task: 'Deploy staging', executor: 'agent · kruk-1', note: 'Health check failed after 3 retries.' },
  { id: 'R-1042', startedAt: '2026-12-11 22:10', duration: '1:02:19', state: 'done', task: 'Backup archive', executor: 'agent · kruk-1', note: 'Archive of 18.4 GB stored.' },
  { id: 'R-1041', startedAt: '2026-12-11 16:55', duration: '0:01:40', state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', note: 'Approved with one comment.' },
];
