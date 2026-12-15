// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  started: string;
  duration: string;
  state: RunState;
  progress: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Night invoice export', executor: 'agent · puchacz', started: '2026-12-14 09:42', duration: '00:03:12', state: 'running', progress: '64%', note: 'Exporting batch 4 of 6.' },
  { id: 'R-1047', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', started: '2026-12-14 09:15', duration: '00:21:40', state: 'done', progress: '100%', note: 'All 38 tables copied and verified.' },
  { id: 'R-1046', task: 'Search index rebuild', executor: 'agent · sójka-2', started: '2026-12-14 08:50', duration: '00:07:05', state: 'failed', progress: '41%', note: 'Stopped on a diacritics mismatch in table "klienci".' },
  { id: 'R-1045', task: 'Weekly report', executor: 'agent · puchacz', started: '2026-12-14 08:30', duration: '—', state: 'waiting', progress: '0%', note: 'Queued behind R-1048.' },
  { id: 'R-1044', task: 'Backup of uploads', executor: 'agent · kruk', started: '2026-12-13 23:10', duration: '00:48:19', state: 'done', progress: '100%', note: '12 402 files, 18.4 GB.' },
  { id: 'R-1043', task: 'Certificate renewal check', executor: 'agent · kruk', started: '2026-12-13 22:00', duration: '00:00:27', state: 'done', progress: '100%', note: 'All certificates valid for 30+ days.' },
  { id: 'R-1042', task: 'Import of customer CSV', executor: 'Zofia Żak', started: '2026-12-13 17:25', duration: '00:02:51', state: 'failed', progress: '12%', note: 'Row 311: missing postal code.' },
  { id: 'R-1041', task: 'Cache warm-up', executor: 'agent · sójka-2', started: '2026-12-13 16:05', duration: '00:05:33', state: 'done', progress: '100%', note: 'Warmed 2 100 pages.' },
];
