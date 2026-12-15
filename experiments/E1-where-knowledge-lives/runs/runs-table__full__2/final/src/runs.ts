// Made-up run data for the runs list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export type Run = {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  task: string;
  executor: string;
  note: string;
};

export const runs: Run[] = [
  { id: 'R-2048', startedAt: '2026-12-13 09:41', duration: '00:03:12', state: 'running', task: 'Night invoice export', executor: 'agent · sójka-2', note: 'Exporting batch 3 of 5.' },
  { id: 'R-2047', startedAt: '2026-12-13 09:12', duration: '00:00:00', state: 'waiting', task: 'Migrate database to Postgres 17', executor: 'agent · puchacz', note: 'Queued behind R-2048.' },
  { id: 'R-2046', startedAt: '2026-12-13 08:30', duration: '00:12:47', state: 'done', task: 'Reindex diacritics search', executor: 'agent · sójka-2', note: 'Indexed 48 210 documents.' },
  { id: 'R-2045', startedAt: '2026-12-13 03:12', duration: '00:01:55', state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Connection to the storage bucket timed out.' },
  { id: 'R-2044', startedAt: '2026-12-12 17:05', duration: '00:08:30', state: 'done', task: 'Build release 0.9.4', executor: 'agent · sójka-2', note: 'All 312 checks passed.' },
  { id: 'R-2043', startedAt: '2026-12-12 15:48', duration: '00:00:41', state: 'failed', task: 'Lint workspace', executor: 'agent · puchacz', note: '7 findings in 3 files.' },
  { id: 'R-2042', startedAt: '2026-12-12 11:20', duration: '00:22:09', state: 'done', task: 'Backup customer tables', executor: 'agent · sójka-2', note: 'Archive size 1.8 GB.' },
  { id: 'R-2041', startedAt: '2026-12-12 09:02', duration: '00:04:16', state: 'done', task: 'Review PR: “diacritics in search”', executor: 'Zofia Żak', note: 'Approved with two comments.' },
];
