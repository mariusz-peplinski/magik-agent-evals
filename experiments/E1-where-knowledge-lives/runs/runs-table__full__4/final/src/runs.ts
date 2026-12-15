// Made-up sample data for the runs list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export type Run = {
  id: string;
  task: string;
  started: string;
  /** Time taken so far; empty for a run that has not begun. */
  duration: string;
  state: RunState;
  executor: string;
  note: string;
};

export const runs: readonly Run[] = [
  { id: 'R-108', task: 'Migrate database to Postgres 17', started: '13 Dec, 09:41', duration: '00:12:47', state: 'running', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'R-107', task: 'Index rebuild for search', started: '13 Dec, 09:30', duration: '—', state: 'waiting', executor: 'agent · puchacz', note: 'Waits for R-108 to release the database.' },
  { id: 'R-106', task: 'Night invoice export', started: '13 Dec, 03:12', duration: '00:04:12', state: 'failed', executor: 'agent · puchacz', note: 'Export stopped: the target disk is full.' },
  { id: 'R-105', task: 'Review PR: diacritics in search', started: '12 Dec, 16:05', duration: '00:09:30', state: 'done', executor: 'Zofia Żak', note: 'Approved with two comments.' },
  { id: 'R-104', task: 'Weekly backup', started: '12 Dec, 02:00', duration: '00:31:08', state: 'done', executor: 'agent · sójka-1', note: 'Backup stored for 30 days.' },
  { id: 'R-103', task: 'Sync customer records', started: '11 Dec, 18:22', duration: '00:02:51', state: 'failed', executor: 'agent · sójka-2', note: 'The remote service returned an error.' },
  { id: 'R-102', task: 'Generate monthly report', started: '11 Dec, 08:00', duration: '00:06:19', state: 'done', executor: 'agent · sójka-1', note: 'Report sent to 14 people.' },
  { id: 'R-101', task: 'Clean up old attachments', started: '10 Dec, 23:45', duration: '00:01:44', state: 'done', executor: 'agent · puchacz', note: 'Removed 312 files.' },
];
