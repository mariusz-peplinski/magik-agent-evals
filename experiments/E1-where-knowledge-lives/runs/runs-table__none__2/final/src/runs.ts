// Made-up run data for the list. Replace with a real source later.
export type RunState = 'run' | 'done' | 'error' | 'wait';

export interface Run {
  id: string;
  /** ISO timestamp. */
  startedAt: string;
  /** Seconds taken; for a running run, the time so far; null while waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

export const STATE_LABEL: Record<RunState, string> = {
  run: 'Running',
  done: 'Done',
  error: 'Failed',
  wait: 'Waiting',
};

export const RUNS: Run[] = [
  { id: 'RUN-248', startedAt: '2026-12-13T09:41:00', durationSec: 134, state: 'run', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RUN-247', startedAt: '2026-12-13T09:12:00', durationSec: null, state: 'wait', task: 'Review PR: diacritics in search', executor: 'Zofia Żak' },
  { id: 'RUN-246', startedAt: '2026-12-13T08:30:00', durationSec: 767, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RUN-245', startedAt: '2026-12-13T03:12:00', durationSec: 52, state: 'error', task: 'Sync customer tables', executor: 'agent · sójka-2' },
  { id: 'RUN-244', startedAt: '2026-12-12T22:05:00', durationSec: 1893, state: 'done', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'RUN-243', startedAt: '2026-12-12T17:48:00', durationSec: 311, state: 'done', task: 'Generate weekly report', executor: 'Łukasz Dąb' },
  { id: 'RUN-242', startedAt: '2026-12-12T14:20:00', durationSec: 9, state: 'error', task: 'Deploy preview build', executor: 'agent · sójka-2' },
  { id: 'RUN-241', startedAt: '2026-12-12T11:03:00', durationSec: 640, state: 'done', task: 'Archive old invoices', executor: 'agent · puchacz' },
  { id: 'RUN-240', startedAt: '2026-12-11T19:30:00', durationSec: 205, state: 'done', task: 'Refresh exchange rates', executor: 'agent · sójka-2' },
];

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatStart(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${day}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
