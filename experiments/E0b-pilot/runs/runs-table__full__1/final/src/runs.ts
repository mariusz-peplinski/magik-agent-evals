// Made-up run data for the runs list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export type Run = {
  id: string;
  startedAt: string; // "YYYY-MM-DD HH:MM"
  durationSec: number | null; // null while the run has not finished or started
  state: RunState;
  executor: string;
  task: string;
};

// Newest first.
export const runs: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13 09:42', durationSec: null, state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'R-1047', startedAt: '2026-12-13 09:15', durationSec: null, state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'R-1046', startedAt: '2026-12-13 08:30', durationSec: 754, state: 'done', executor: 'agent · sójka-2', task: 'Rebuild search index' },
  { id: 'R-1045', startedAt: '2026-12-13 03:12', durationSec: 98, state: 'failed', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'R-1044', startedAt: '2026-12-12 17:05', durationSec: 2310, state: 'done', executor: 'Zofia Żak', task: 'Review PR: diacritics in search' },
  { id: 'R-1043', startedAt: '2026-12-12 14:48', durationSec: 421, state: 'done', executor: 'agent · sójka-1', task: 'Refresh customer cache' },
  { id: 'R-1042', startedAt: '2026-12-12 11:20', durationSec: 37, state: 'failed', executor: 'agent · sójka-1', task: 'Sync payment refunds' },
  { id: 'R-1041', startedAt: '2026-12-11 22:00', durationSec: 5160, state: 'done', executor: 'agent · puchacz', task: 'Archive old requests' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
