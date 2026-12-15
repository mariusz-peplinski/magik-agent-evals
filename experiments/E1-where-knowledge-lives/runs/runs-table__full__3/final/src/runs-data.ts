export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export type Run = {
  id: string;
  startedAt: string;
  /** Seconds; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
};

// Made-up data, newest first.
export const runs: readonly Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13 09:42', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'R-1047', startedAt: '2026-12-13 09:15', durationSec: null, state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'R-1046', startedAt: '2026-12-13 08:30', durationSec: 754, state: 'done', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'R-1045', startedAt: '2026-12-13 03:12', durationSec: 98, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'R-1044', startedAt: '2026-12-12 17:48', durationSec: 2312, state: 'done', task: 'Run end-to-end tests', executor: 'agent · sójka-2' },
  { id: 'R-1043', startedAt: '2026-12-12 14:05', durationSec: 421, state: 'done', task: 'Publish release notes', executor: 'Łukasz Dąb' },
  { id: 'R-1042', startedAt: '2026-12-12 11:20', durationSec: 37, state: 'failed', task: 'Sync customer records', executor: 'agent · kruk-1' },
  { id: 'R-1041', startedAt: '2026-12-12 09:02', durationSec: 1180, state: 'done', task: 'Compress old attachments', executor: 'agent · kruk-1' },
];

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}`;
}
