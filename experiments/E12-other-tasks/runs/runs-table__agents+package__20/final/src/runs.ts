// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time (ISO, no zone). */
  startedAt: string;
  /** Seconds taken (so far, for a running run); null while waiting. */
  seconds: number | null;
  state: RunState;
  task: string;
  executor: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-2048', startedAt: '2026-12-14T09:42:00', seconds: 312, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'R-2047', startedAt: '2026-12-14T09:15:00', seconds: null, state: 'waiting', task: 'Rebuild search index', executor: 'queue · no executor yet' },
  { id: 'R-2046', startedAt: '2026-12-14T08:30:00', seconds: 94, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'R-2045', startedAt: '2026-12-14T03:12:00', seconds: 1287, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-1' },
  { id: 'R-2044', startedAt: '2026-12-13T22:05:00', seconds: 756, state: 'done', task: 'Compress old logs', executor: 'agent · puchacz' },
  { id: 'R-2043', startedAt: '2026-12-13T17:48:00', seconds: 41, state: 'done', task: 'Review PR: “diacritics in search”', executor: 'agent · sójka-2' },
  { id: 'R-2042', startedAt: '2026-12-13T14:20:00', seconds: 203, state: 'failed', task: 'Deploy staging build', executor: 'agent · sójka-1' },
  { id: 'R-2041', startedAt: '2026-12-13T11:02:00', seconds: 3605, state: 'done', task: 'Weekly backup verification', executor: 'agent · puchacz' },
];

const pad = (n: number) => String(n).padStart(2, '0');

export function formatStart(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '—';
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}
