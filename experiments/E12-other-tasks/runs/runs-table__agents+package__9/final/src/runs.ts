export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  /** ISO timestamp, local time. */
  startedAt: string;
  /** Seconds; null while the run has not finished or has not begun. */
  durationSec: number | null;
  state: RunState;
  note: string;
}

// Made-up data, newest first.
export const RUNS: readonly Run[] = [
  { id: 'RN-2048', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-14T09:42:00', durationSec: null, state: 'running', note: 'Copying table 14 of 22.' },
  { id: 'RN-2047', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-14T03:12:00', durationSec: 252, state: 'failed', note: 'Export stopped: the invoice service timed out.' },
  { id: 'RN-2046', task: 'Rebuild search index', executor: 'agent · sójka-1', startedAt: '2026-12-13T22:05:00', durationSec: 1384, state: 'done', note: '18 402 documents indexed.' },
  { id: 'RN-2045', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', startedAt: '2026-12-13T16:30:00', durationSec: null, state: 'waiting', note: 'Waiting for a free executor.' },
  { id: 'RN-2044', task: 'Nightly backup', executor: 'agent · puchacz', startedAt: '2026-12-13T03:00:00', durationSec: 641, state: 'done', note: 'Backup stored, 2.4 GB.' },
  { id: 'RN-2043', task: 'Update dependencies', executor: 'agent · sójka-2', startedAt: '2026-12-12T14:18:00', durationSec: 97, state: 'failed', note: 'Lockfile conflict in two packages.' },
  { id: 'RN-2042', task: 'Generate release notes', executor: 'agent · sójka-1', startedAt: '2026-12-12T11:02:00', durationSec: 58, state: 'done', note: '31 changes grouped.' },
  { id: 'RN-2041', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-12T03:12:00', durationSec: 238, state: 'done', note: '1 377 invoices exported.' },
];

const START_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatStart(iso: string): string {
  return START_FORMAT.format(new Date(iso));
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s} s` : `${m} min ${String(s).padStart(2, '0')} s`;
}
