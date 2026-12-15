// Made-up run data for the list. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM"; null while the run waits in the queue. */
  startedAt: string | null;
  /** Seconds taken (so far, for a running run); null when it has not started. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: null, durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · sójka-2' },
  { id: 'R-1047', startedAt: '2026-12-14 09:41', durationSec: 212, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'R-1046', startedAt: '2026-12-14 08:15', durationSec: 94, state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', durationSec: 37, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'R-1044', startedAt: '2026-12-13 17:30', durationSec: 1325, state: 'done', task: 'Build release 0.4.2', executor: 'agent · sójka-1' },
  { id: 'R-1043', startedAt: '2026-12-13 14:02', durationSec: 58, state: 'done', task: 'Sync translations', executor: 'agent · puchacz' },
  { id: 'R-1042', startedAt: '2026-12-13 11:48', durationSec: 603, state: 'failed', task: 'Load test staging', executor: 'agent · sójka-1' },
  { id: 'R-1041', startedAt: '2026-12-13 03:12', durationSec: 41, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s} s` : `${m} min ${String(s).padStart(2, '0')} s`;
}
