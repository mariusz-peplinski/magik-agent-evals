export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". */
  started: string;
  /** Seconds taken so far; null while the run has not begun. */
  seconds: number | null;
  state: RunState;
  executor: string;
  task: string;
}

/** Made-up data, newest first. */
export const runs: readonly Run[] = [
  { id: 'RUN-248', started: '2026-12-14 09:42', seconds: 187, state: 'running', executor: 'agent · sójka-2', task: 'Migrate database to Postgres 17' },
  { id: 'RUN-247', started: '2026-12-14 09:15', seconds: null, state: 'waiting', executor: 'agent · puchacz', task: 'Night invoice export' },
  { id: 'RUN-246', started: '2026-12-14 08:50', seconds: 312, state: 'done', executor: 'Zofia Żak', task: 'Review PR: diacritics in search' },
  { id: 'RUN-245', started: '2026-12-14 03:12', seconds: 94, state: 'failed', executor: 'agent · puchacz', task: 'Export invoices to archive' },
  { id: 'RUN-244', started: '2026-12-13 17:30', seconds: 1260, state: 'done', executor: 'agent · sójka-2', task: 'Rebuild search index' },
  { id: 'RUN-243', started: '2026-12-13 14:05', seconds: 48, state: 'done', executor: 'Łukasz Dąb', task: 'Lint the docs site' },
  { id: 'RUN-242', started: '2026-12-13 11:20', seconds: 603, state: 'failed', executor: 'agent · kruk-1', task: 'Deploy staging build' },
  { id: 'RUN-241', started: '2026-12-12 22:48', seconds: 2145, state: 'done', executor: 'agent · kruk-1', task: 'Nightly backup verification' },
];

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}
