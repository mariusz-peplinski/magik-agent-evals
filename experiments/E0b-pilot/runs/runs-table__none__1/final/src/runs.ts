// Made-up run data for the run list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Seconds taken (so far, if running); null when it has not started. */
  durationSec: number | null;
  state: RunState;
  /** Details shown beside the list. */
  task: string;
  executor: string;
  note: string;
}

export const LAST_RUNS = 8;

export const SEED_RUNS: Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13 14:02', durationSec: 252, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table faktury in batches of 50 000.' },
  { id: 'R-1047', startedAt: '2026-12-13 13:40', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-13 12:15', durationSec: 734, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported, none failed.' },
  { id: 'R-1045', startedAt: '2026-12-13 09:58', durationSec: 91, state: 'failed', task: 'Sync customer contacts', executor: 'agent · sójka-2', note: 'Stopped: the contacts API answered 503 three times.' },
  { id: 'R-1044', startedAt: '2026-12-13 03:12', durationSec: 1860, state: 'done', task: 'Nightly backup', executor: 'agent · bocian', note: 'Archive written, 4.2 GB.' },
  { id: 'R-1043', startedAt: '2026-12-12 22:30', durationSec: 58, state: 'done', task: 'Check diacritics in search', executor: 'agent · sójka-2', note: 'All 212 test queries matched.' },
  { id: 'R-1042', startedAt: '2026-12-12 18:05', durationSec: 12, state: 'failed', task: 'Deploy preview build', executor: 'agent · bocian', note: 'Build failed: missing environment variable.' },
  { id: 'R-1041', startedAt: '2026-12-12 16:47', durationSec: 3725, state: 'done', task: 'Import payments archive', executor: 'agent · puchacz', note: '58 410 rows imported.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}
