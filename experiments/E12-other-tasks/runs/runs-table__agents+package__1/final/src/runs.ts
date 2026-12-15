// Made-up run data for the list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  startedAt: string; // ISO, local time
  durationSec: number | null; // null while it has not finished
  state: RunState;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-14T09:41:00', durationSec: null, state: 'running' },
  { id: 'R-1047', task: 'Index search diacritics', executor: 'agent · puchacz', startedAt: '2026-12-14T09:12:00', durationSec: null, state: 'waiting' },
  { id: 'R-1046', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-14T03:12:00', durationSec: 252, state: 'failed' },
  { id: 'R-1045', task: 'Rebuild thumbnails', executor: 'agent · sójka-2', startedAt: '2026-12-13T22:05:00', durationSec: 1384, state: 'done' },
  { id: 'R-1044', task: 'Sync customer records', executor: 'agent · kruk-1', startedAt: '2026-12-13T18:30:00', durationSec: 96, state: 'done' },
  { id: 'R-1043', task: 'Backup uploads bucket', executor: 'agent · kruk-1', startedAt: '2026-12-13T14:00:00', durationSec: 2710, state: 'done' },
  { id: 'R-1042', task: 'Send weekly digest', executor: 'agent · sójka-2', startedAt: '2026-12-13T08:00:00', durationSec: 41, state: 'failed' },
  { id: 'R-1041', task: 'Prune expired sessions', executor: 'agent · puchacz', startedAt: '2026-12-12T23:15:00', durationSec: 18, state: 'done' },
  { id: 'R-1040', task: 'Import supplier prices', executor: 'agent · kruk-1', startedAt: '2026-12-12T16:48:00', durationSec: 603, state: 'done' },
];

/** The most recent runs, newest first. */
export function lastRuns(count = 8): Run[] {
  return [...RUNS].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, count);
}

export function formatStart(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ');
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s} s` : `${m} min ${String(s).padStart(2, '0')} s`;
}
