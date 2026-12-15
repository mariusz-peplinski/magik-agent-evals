export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  note: string;
}

// Made-up data, newest first.
export const lastRuns: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14 09:42', duration: '00:03:12', state: 'running', note: 'Reindexing the search catalogue.' },
  { id: 'R-1047', startedAt: '2026-12-14 09:15', duration: '00:00:00', state: 'waiting', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-14 08:30', duration: '00:12:47', state: 'done', note: 'Night invoice export finished.' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', duration: '00:01:58', state: 'failed', note: 'Export stopped: the database refused the connection.' },
  { id: 'R-1044', startedAt: '2026-12-13 17:05', duration: '00:08:21', state: 'done', note: 'Migrated 14 tables to the new schema.' },
  { id: 'R-1043', startedAt: '2026-12-13 14:40', duration: '00:00:44', state: 'failed', note: 'Config check found a missing key.' },
  { id: 'R-1042', startedAt: '2026-12-13 11:22', duration: '00:05:09', state: 'done', note: 'Rebuilt thumbnails for new uploads.' },
  { id: 'R-1041', startedAt: '2026-12-13 09:01', duration: '00:02:36', state: 'done', note: 'Synced customer records.' },
];
