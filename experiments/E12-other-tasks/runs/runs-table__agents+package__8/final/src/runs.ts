// Made-up run data for the list. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". Empty while the run waits for a slot. */
  started: string;
  /** "HH:MM:SS"; empty while the run has not finished. */
  duration: string;
  state: RunState;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', started: '2026-12-14 09:41', duration: '', state: 'running', executor: 'agent · sójka-2', note: 'Migrating tables to Postgres 17' },
  { id: 'R-1047', started: '', duration: '', state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind R-1048' },
  { id: 'R-1046', started: '2026-12-14 08:15', duration: '00:12:47', state: 'done', executor: 'agent · sójka-2', note: 'Night invoice export' },
  { id: 'R-1045', started: '2026-12-14 03:12', duration: '00:00:41', state: 'failed', executor: 'agent · puchacz', note: 'Connection to the billing database was refused' },
  { id: 'R-1044', started: '2026-12-13 22:30', duration: '00:08:03', state: 'done', executor: 'agent · sójka-1', note: 'Search index rebuild' },
  { id: 'R-1043', started: '2026-12-13 18:02', duration: '00:03:19', state: 'done', executor: 'agent · sójka-2', note: 'Diacritics fix in search' },
  { id: 'R-1042', started: '2026-12-13 14:47', duration: '00:01:56', state: 'failed', executor: 'agent · sójka-1', note: 'Lint step exited with code 2' },
  { id: 'R-1041', started: '2026-12-13 11:20', duration: '00:21:34', state: 'done', executor: 'agent · puchacz', note: 'Weekly report' },
];
