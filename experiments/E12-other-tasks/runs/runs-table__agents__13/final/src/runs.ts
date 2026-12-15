export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  /** Seconds; null while the run has not finished or has not started. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  note: string;
}

/** Made-up data, newest first. */
export const RUNS: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-14 09:41', durationSec: null, state: 'running', executor: 'agent · sójka-2', note: 'Migrating database to Postgres 17.' },
  { id: 'R-1047', startedAt: '2026-12-14 09:30', durationSec: null, state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-14 08:15', durationSec: 312, state: 'done', executor: 'agent · sójka-2', note: 'Search index rebuilt, 18 204 documents.' },
  { id: 'R-1045', startedAt: '2026-12-14 03:12', durationSec: 47, state: 'failed', executor: 'agent · puchacz', note: 'Night invoice export stopped: connection refused.' },
  { id: 'R-1044', startedAt: '2026-12-13 17:02', durationSec: 1285, state: 'done', executor: 'Zofia Żak', note: 'Review of “diacritics in search”.' },
  { id: 'R-1043', startedAt: '2026-12-13 14:48', durationSec: 96, state: 'done', executor: 'agent · sójka-2', note: 'Lint and type check.' },
  { id: 'R-1042', startedAt: '2026-12-13 11:20', durationSec: 603, state: 'failed', executor: 'Łukasz Dąb', note: 'Release build failed on 2 type errors.' },
  { id: 'R-1041', startedAt: '2026-12-12 22:05', durationSec: 2410, state: 'done', executor: 'agent · puchacz', note: 'Nightly backup, 4.2 GB.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
