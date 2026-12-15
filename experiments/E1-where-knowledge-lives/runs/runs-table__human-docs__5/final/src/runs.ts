// Made-up run data. Replace with a real source later; the shape is what the UI relies on.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** What the run does, shown in the detail panel. */
  task: string;
  /** Local start time, as `YYYY-MM-DD HH:MM`. */
  started: string;
  /** Seconds taken; for a running run, the time so far; for a waiting run, null (not started working). */
  durationSeconds: number | null;
  state: RunState;
}

/** The last eight runs, newest first. */
export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Migrate database to Postgres 17', started: '2026-12-13 09:42', durationSeconds: 754, state: 'running' },
  { id: 'R-1047', task: 'Build search index', started: '2026-12-13 09:30', durationSeconds: null, state: 'waiting' },
  { id: 'R-1046', task: 'Night invoice export', started: '2026-12-13 03:12', durationSeconds: 1862, state: 'done' },
  { id: 'R-1045', task: 'Sync customer records', started: '2026-12-12 22:05', durationSeconds: 97, state: 'failed' },
  { id: 'R-1044', task: 'Generate weekly report', started: '2026-12-12 18:00', durationSeconds: 425, state: 'done' },
  { id: 'R-1043', task: 'Resize product images', started: '2026-12-12 14:21', durationSeconds: 3671, state: 'done' },
  { id: 'R-1042', task: 'Check broken links', started: '2026-12-12 11:08', durationSeconds: 238, state: 'failed' },
  { id: 'R-1041', task: 'Back up uploads', started: '2026-12-12 02:00', durationSeconds: 2204, state: 'done' },
];

/** `754` -> `12m 34s`; `3671` -> `1h 01m`; `null` -> an em dash. */
export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}
