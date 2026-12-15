// Made-up run data for the list. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Start time, "YYYY-MM-DD HH:MM"; null while the run is waiting to start. */
  startedAt: string | null;
  /** Seconds taken so far (running) or in total; null while waiting. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  task: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: null, durationSec: null, state: 'waiting', executor: 'agent · sójka-2', task: 'Rebuild search index', note: 'Queued behind R-1047.' },
  { id: 'R-1047', startedAt: '2026-12-14 09:41', durationSec: 312, state: 'running', executor: 'agent · puchacz', task: 'Night invoice export', note: 'Exported 640 of 1 000 invoices.' },
  { id: 'R-1046', startedAt: '2026-12-14 08:15', durationSec: 94, state: 'done', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17', note: 'All 12 tables migrated.' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', durationSec: 47, state: 'failed', executor: 'agent · puchacz', task: 'Night invoice export', note: 'Connection to the ledger timed out.' },
  { id: 'R-1044', startedAt: '2026-12-13 17:30', durationSec: 1260, state: 'done', executor: 'Zofia Żak', task: 'Review PR: diacritics in search', note: 'No findings.' },
  { id: 'R-1043', startedAt: '2026-12-13 14:02', durationSec: 15, state: 'failed', executor: 'agent · sójka-2', task: 'Lint workspace', note: 'Config file not found.' },
  { id: 'R-1042', startedAt: '2026-12-13 11:48', durationSec: 203, state: 'done', executor: 'agent · puchacz', task: 'Build documentation', note: 'Site built, 84 pages.' },
  { id: 'R-1041', startedAt: '2026-12-12 22:05', durationSec: 3671, state: 'done', executor: 'Łukasz Dąb', task: 'Full regression suite', note: '1 842 checks passed.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '–';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
