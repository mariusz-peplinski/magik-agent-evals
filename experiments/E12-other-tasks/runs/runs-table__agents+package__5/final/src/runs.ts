// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:mm"; null while the run waits to start. */
  startedAt: string | null;
  /** Seconds taken; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RUN-218', startedAt: '2026-12-14 09:41', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RUN-217', startedAt: null, durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'RUN-216', startedAt: '2026-12-14 08:15', durationSec: 252, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RUN-215', startedAt: '2026-12-14 03:12', durationSec: 47, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'RUN-214', startedAt: '2026-12-13 17:30', durationSec: 1310, state: 'done', task: 'Review PR: “diacritics in search”', executor: 'Zofia Żak' },
  { id: 'RUN-213', startedAt: '2026-12-13 14:02', durationSec: 98, state: 'done', task: 'Generate weekly report', executor: 'agent · kowalik' },
  { id: 'RUN-212', startedAt: '2026-12-13 10:48', durationSec: 615, state: 'failed', task: 'Deploy staging build', executor: 'agent · kowalik' },
  { id: 'RUN-211', startedAt: '2026-12-12 22:05', durationSec: 3720, state: 'done', task: 'Backup archive to cold storage', executor: 'agent · sójka-2' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min ${s} s`;
  return `${s} s`;
}
