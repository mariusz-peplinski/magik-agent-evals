// Made-up run data for the list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  /** ISO start time; null while the run is still waiting to start. */
  startedAt: string | null;
  /** Seconds taken; null while the run is waiting or still running. */
  durationSec: number | null;
  state: RunState;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Night invoice export', startedAt: '2026-12-14T09:41:00', durationSec: null, state: 'running', executor: 'agent · puchacz', note: 'Exporting batch 3 of 5.' },
  { id: 'R-1047', task: 'Migrate database to Postgres 17', startedAt: null, durationSec: null, state: 'waiting', executor: 'agent · sójka-2', note: 'Queued behind R-1048.' },
  { id: 'R-1046', task: 'Index diacritics in search', startedAt: '2026-12-14T08:15:00', durationSec: 752, state: 'done', executor: 'agent · sójka-2', note: 'All 12 480 documents indexed.' },
  { id: 'R-1045', task: 'Sync customer records', startedAt: '2026-12-14T06:02:00', durationSec: 95, state: 'failed', executor: 'agent · puchacz', note: 'Connection to the CRM timed out.' },
  { id: 'R-1044', task: 'Build release 0.5.0', startedAt: '2026-12-13T22:30:00', durationSec: 1804, state: 'done', executor: 'agent · kruk-1', note: 'Build and tests passed.' },
  { id: 'R-1043', task: 'Night invoice export', startedAt: '2026-12-13T03:12:00', durationSec: 3671, state: 'done', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'R-1042', task: 'Check broken links', startedAt: '2026-12-12T17:48:00', durationSec: 210, state: 'failed', executor: 'agent · kruk-1', note: '14 broken links found.' },
  { id: 'R-1041', task: 'Rotate access keys', startedAt: '2026-12-12T11:05:00', durationSec: 38, state: 'done', executor: 'agent · sójka-2', note: 'Four keys rotated.' },
];

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

const pad = (n: number) => String(n).padStart(2, '0');

export function formatStarted(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
}
