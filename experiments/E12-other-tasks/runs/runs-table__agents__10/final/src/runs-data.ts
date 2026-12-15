export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "MM-DD HH:MM". */
  startedAt: string;
  /** Seconds; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

/** Made-up runs, newest first. */
export const RUNS: readonly Run[] = [
  { id: 'R-2048', startedAt: '12-14 09:42', durationSec: null, state: 'running', task: 'Rebuild search index', executor: 'agent · sójka-2' },
  { id: 'R-2047', startedAt: '12-14 09:15', durationSec: null, state: 'waiting', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'R-2046', startedAt: '12-14 08:30', durationSec: 312, state: 'done', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'R-2045', startedAt: '12-14 07:58', durationSec: 47, state: 'failed', task: 'Sync customer records', executor: 'agent · puchacz' },
  { id: 'R-2044', startedAt: '12-13 22:10', durationSec: 1284, state: 'done', task: 'Archive old logs', executor: 'agent · kruk-1' },
  { id: 'R-2043', startedAt: '12-13 18:44', durationSec: 95, state: 'done', task: 'Review PR: diacritics in search', executor: 'agent · sójka-2' },
  { id: 'R-2042', startedAt: '12-13 16:02', durationSec: 203, state: 'failed', task: 'Deploy staging build', executor: 'agent · kruk-1' },
  { id: 'R-2041', startedAt: '12-13 11:37', durationSec: 640, state: 'done', task: 'Generate monthly report', executor: 'agent · puchacz' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
}
