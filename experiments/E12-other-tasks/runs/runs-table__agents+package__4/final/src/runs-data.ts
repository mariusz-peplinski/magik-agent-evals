// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  /** Local time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Seconds; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RUN-418', task: 'Migrate database to Postgres 17', startedAt: '2026-12-14 09:42', durationSec: null, state: 'running', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'RUN-417', task: 'Review PR: diacritics in search', startedAt: '2026-12-14 09:15', durationSec: null, state: 'waiting', executor: 'Zofia Żak', note: 'Waiting for a free executor.' },
  { id: 'RUN-416', task: 'Night invoice export', startedAt: '2026-12-14 03:12', durationSec: 252, state: 'failed', executor: 'agent · puchacz', note: 'Export stopped: the invoice service timed out.' },
  { id: 'RUN-415', task: 'Rebuild search index', startedAt: '2026-12-13 22:30', durationSec: 1860, state: 'done', executor: 'agent · sójka-1', note: '48 211 documents indexed.' },
  { id: 'RUN-414', task: 'Update dependencies', startedAt: '2026-12-13 16:05', durationSec: 421, state: 'done', executor: 'agent · puchacz', note: '12 packages updated, no conflicts.' },
  { id: 'RUN-413', task: 'Deploy staging', startedAt: '2026-12-13 11:48', durationSec: 95, state: 'failed', executor: 'agent · sójka-2', note: 'Health check failed on port 8080.' },
  { id: 'RUN-412', task: 'Backup uploads', startedAt: '2026-12-12 23:00', durationSec: 3725, state: 'done', executor: 'agent · sójka-1', note: '18.4 GB copied.' },
  { id: 'RUN-411', task: 'Generate monthly report', startedAt: '2026-12-12 08:20', durationSec: 58, state: 'done', executor: 'Zofia Żak', note: 'Report sent to 6 people.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min ${s} s`;
  return `${s} s`;
}
