// Made-up sample data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  /** Seconds taken; null while the run has no final time (running or waiting). */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14 09:42', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 31 of 59.' },
  { id: 'R-1047', startedAt: '2026-12-14 09:30', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-14 08:55', durationSec: 754, state: 'done', task: 'Review PR: diacritics in search', executor: 'agent · sójka-2', note: 'No findings.' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', durationSec: 98, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Connection to storage lost at 03:13.' },
  { id: 'R-1044', startedAt: '2026-12-13 17:20', durationSec: 2210, state: 'done', task: 'Weekly backup check', executor: 'agent · kruk', note: 'All 12 backups verified.' },
  { id: 'R-1043', startedAt: '2026-12-13 15:02', durationSec: 341, state: 'done', task: 'Lint monorepo', executor: 'agent · kruk', note: '0 errors, 4 warnings.' },
  { id: 'R-1042', startedAt: '2026-12-13 11:47', durationSec: 57, state: 'failed', task: 'Deploy preview', executor: 'agent · sójka-2', note: 'Build step exited with code 1.' },
  { id: 'R-1041', startedAt: '2026-12-12 22:10', durationSec: 1180, state: 'done', task: 'Compress old logs', executor: 'agent · puchacz', note: '1.4 GB freed.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}`;
}
