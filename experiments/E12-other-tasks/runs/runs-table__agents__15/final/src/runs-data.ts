// Made-up sample data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  task: string;
  executor: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RN-1048', startedAt: '2026-12-14 09:42', duration: '00:03:12', state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RN-1047', startedAt: '2026-12-14 09:15', duration: '00:00:00', state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'RN-1046', startedAt: '2026-12-14 08:30', duration: '00:12:47', state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RN-1045', startedAt: '2026-12-14 03:12', duration: '00:01:58', state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'RN-1044', startedAt: '2026-12-13 22:05', duration: '00:27:03', state: 'done', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'RN-1043', startedAt: '2026-12-13 18:40', duration: '00:04:31', state: 'done', task: 'Generate monthly report', executor: 'Łukasz Dąb' },
  { id: 'RN-1042', startedAt: '2026-12-13 14:21', duration: '00:00:47', state: 'failed', task: 'Deploy staging build', executor: 'agent · kruk-1' },
  { id: 'RN-1041', startedAt: '2026-12-13 11:08', duration: '00:08:20', state: 'done', task: 'Archive old attachments', executor: 'agent · kruk-1' },
];
