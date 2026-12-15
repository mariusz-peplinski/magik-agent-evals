// Made-up run data. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time (for a waiting run: the planned start). */
  startedAt: string;
  /** Seconds taken; null while the run has not finished. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

// Newest first.
export const RUNS: readonly Run[] = [
  { id: 'RUN-148', startedAt: '2026-12-14T09:42:00', durationSec: null, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'RUN-147', startedAt: '2026-12-14T09:55:00', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind RUN-148.' },
  { id: 'RUN-146', startedAt: '2026-12-14T08:30:00', durationSec: 312, state: 'done', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', note: 'All checks passed.' },
  { id: 'RUN-145', startedAt: '2026-12-14T03:12:00', durationSec: 47, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Export stopped: the invoice service did not answer.' },
  { id: 'RUN-144', startedAt: '2026-12-13T22:05:00', durationSec: 1284, state: 'done', task: 'Nightly backup', executor: 'agent · sójka-2', note: 'Backup stored, 4.2 GB.' },
  { id: 'RUN-143', startedAt: '2026-12-13T17:20:00', durationSec: 95, state: 'done', task: 'Deploy docs site', executor: 'agent · kruk-1', note: 'Published to production.' },
  { id: 'RUN-142', startedAt: '2026-12-13T14:02:00', durationSec: 8, state: 'failed', task: 'Lint workspace', executor: 'agent · kruk-1', note: '3 files did not pass lint.' },
  { id: 'RUN-141', startedAt: '2026-12-13T11:48:00', durationSec: 640, state: 'done', task: 'Import customer list', executor: 'Zofia Żak', note: '1 204 rows imported.' },
];

export const LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function formatStarted(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}
