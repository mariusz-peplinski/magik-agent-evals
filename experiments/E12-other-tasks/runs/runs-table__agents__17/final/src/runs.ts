// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  /** ISO 8601 start time; for a waiting run, the time it was queued. */
  startedAt: string;
  /** Seconds taken (so far, for a running run); null while waiting. */
  durationSec: number | null;
  state: RunState;
  note: string;
}

// Newest first: the last eight runs.
export const RUNS: readonly Run[] = [
  { id: 'GŻ-419', task: 'Rebuild search index', executor: 'agent · sójka-2', startedAt: '2026-12-14T09:41:00', durationSec: 134, state: 'running', note: 'Indexing 38 of 61 collections.' },
  { id: 'GŻ-418', task: 'Send weekly digest', executor: 'agent · puchacz', startedAt: '2026-12-14T09:30:00', durationSec: null, state: 'waiting', note: 'Queued behind GŻ-419.' },
  { id: 'GŻ-417', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-14T03:12:00', durationSec: 252, state: 'failed', note: 'Export stopped: the payments table was locked.' },
  { id: 'GŻ-416', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-13T16:05:00', durationSec: 2747, state: 'done', note: 'All 14 tables migrated.' },
  { id: 'GŻ-415', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', startedAt: '2026-12-13T14:20:00', durationSec: 612, state: 'done', note: 'Approved with two comments.' },
  { id: 'GŻ-414', task: 'Refresh thumbnails', executor: 'agent · kruk-1', startedAt: '2026-12-13T11:02:00', durationSec: 95, state: 'failed', note: 'Storage quota exceeded after 212 files.' },
  { id: 'GŻ-413', task: 'Clean up expired sessions', executor: 'agent · kruk-1', startedAt: '2026-12-13T02:00:00', durationSec: 48, state: 'done', note: '1 904 sessions removed.' },
  { id: 'GŻ-412', task: 'Backup customer files', executor: 'agent · sójka-2', startedAt: '2026-12-12T23:30:00', durationSec: 1180, state: 'done', note: 'Archive size 4.2 GB.' },
];

const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function stateLabel(state: RunState): string {
  return STATE_LABEL[state];
}

export function formatStarted(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} m`;
  if (m > 0) return `${m} m ${String(s).padStart(2, '0')} s`;
  return `${s} s`;
}
