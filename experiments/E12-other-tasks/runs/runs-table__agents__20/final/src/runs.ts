// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  /** Start time, "YYYY-MM-DD HH:MM"; null while the run waits in the queue. */
  startedAt: string | null;
  /** Duration in seconds; null until the run has ended. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-108', task: 'Migrate database to Postgres 17', startedAt: '2026-12-14 09:41', durationSec: null, state: 'running', executor: 'agent · sójka-2', note: 'Copying tables, 64% of rows moved.' },
  { id: 'R-107', task: 'Nightly invoice export', startedAt: null, durationSec: null, state: 'waiting', executor: 'agent · puchacz', note: 'Queued behind R-108.' },
  { id: 'R-106', task: 'Build search index', startedAt: '2026-12-14 03:12', durationSec: 252, state: 'failed', executor: 'agent · sójka-2', note: 'Stopped at shard 4: out of disk space.' },
  { id: 'R-105', task: 'Review PR: diacritics in search', startedAt: '2026-12-13 17:20', durationSec: 1105, state: 'done', executor: 'Zofia Żak', note: 'Approved with two comments.' },
  { id: 'R-104', task: 'Rotate API keys', startedAt: '2026-12-13 14:02', durationSec: 38, state: 'done', executor: 'agent · puchacz', note: 'All 12 keys rotated.' },
  { id: 'R-103', task: 'Deploy staging', startedAt: '2026-12-13 10:55', durationSec: 421, state: 'failed', executor: 'agent · kruk-1', note: 'Health check timed out after 5 retries.' },
  { id: 'R-102', task: 'Generate weekly report', startedAt: '2026-12-12 08:00', durationSec: 96, state: 'done', executor: 'agent · kruk-1', note: 'Sent to 14 recipients.' },
  { id: 'R-101', task: 'Clean temporary files', startedAt: '2026-12-11 23:30', durationSec: 12, state: 'done', executor: 'agent · puchacz', note: 'Freed 3.2 GB.' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? s + ' s' : m + ' min ' + String(s).padStart(2, '0') + ' s';
}
