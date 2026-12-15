// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time. */
  startedAt: string;
  /** Seconds taken; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  task: string;
}

export const RUN_LIMIT = 8;

export const SEED_RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14T09:42:10', durationSec: null, state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'R-1047', startedAt: '2026-12-14T09:30:02', durationSec: null, state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'R-1046', startedAt: '2026-12-14T08:15:44', durationSec: 312, state: 'done', executor: 'agent · sójka-2', task: 'Rebuild search index' },
  { id: 'R-1045', startedAt: '2026-12-14T03:12:00', durationSec: 47, state: 'failed', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'R-1044', startedAt: '2026-12-13T17:05:31', durationSec: 1284, state: 'done', executor: 'agent · kowalik', task: 'Compile release notes' },
  { id: 'R-1043', startedAt: '2026-12-13T14:48:19', durationSec: 95, state: 'done', executor: 'agent · sójka-2', task: 'Check diacritics in search' },
  { id: 'R-1042', startedAt: '2026-12-13T11:20:07', durationSec: 603, state: 'failed', executor: 'agent · kowalik', task: 'Sync customer records' },
  { id: 'R-1041', startedAt: '2026-12-13T09:01:55', durationSec: 58, state: 'done', executor: 'agent · puchacz', task: 'Archive old logs' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatStart(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ');
}
