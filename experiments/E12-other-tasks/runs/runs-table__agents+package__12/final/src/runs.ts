export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  /** Seconds; null while the run has not finished or has not begun. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

/** Made-up data: the last eight runs, newest first. */
export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14 09:42', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'R-1047', startedAt: '2026-12-14 09:30', durationSec: null, state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'R-1046', startedAt: '2026-12-14 08:15', durationSec: 312, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', durationSec: 47, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'R-1044', startedAt: '2026-12-13 17:58', durationSec: 1284, state: 'done', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'R-1043', startedAt: '2026-12-13 14:20', durationSec: 95, state: 'done', task: 'Send weekly digest', executor: 'Łukasz Dąb' },
  { id: 'R-1042', startedAt: '2026-12-13 11:05', durationSec: 603, state: 'failed', task: 'Import refunds', executor: 'agent · sójka-2' },
  { id: 'R-1041', startedAt: '2026-12-12 22:40', durationSec: 2210, state: 'done', task: 'Archive old attachments', executor: 'agent · puchacz' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
