// Made-up run data for the run list. Replace with a real source later.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds taken; null while the run has not finished or has not started. */
  durationSec: number | null;
  state: RunState;
  /** One line for the detail panel. */
  note: string;
}

export const LAST_RUNS_SHOWN = 8;

export const seedRuns: Run[] = [
  { id: 'RUN-0148', startedAt: '2026-12-14T09:42:10Z', durationSec: null, state: 'running', note: 'Importing 12 400 records.' },
  { id: 'RUN-0147', startedAt: '2026-12-14T09:30:00Z', durationSec: null, state: 'waiting', note: 'Waiting for a free executor.' },
  { id: 'RUN-0146', startedAt: '2026-12-14T08:15:44Z', durationSec: 312, state: 'done', note: 'All 86 checks passed.' },
  { id: 'RUN-0145', startedAt: '2026-12-14T07:58:03Z', durationSec: 47, state: 'failed', note: 'Connection to the database timed out.' },
  { id: 'RUN-0144', startedAt: '2026-12-13T22:10:31Z', durationSec: 1284, state: 'done', note: 'Night export finished.' },
  { id: 'RUN-0143', startedAt: '2026-12-13T18:02:19Z', durationSec: 95, state: 'done', note: 'Build cache rebuilt.' },
  { id: 'RUN-0142', startedAt: '2026-12-13T15:47:52Z', durationSec: 8, state: 'failed', note: 'Missing parameter: target.' },
  { id: 'RUN-0141', startedAt: '2026-12-13T11:20:05Z', durationSec: 640, state: 'done', note: 'Report sent to 3 recipients.' },
  { id: 'RUN-0140', startedAt: '2026-12-13T09:05:40Z', durationSec: 203, state: 'done', note: 'Older run, not shown in the list.' },
];

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

export function formatStart(iso: string): string {
  return dateFormat.format(new Date(iso)) + ' UTC';
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? s + ' s' : m + ' min ' + String(s).padStart(2, '0') + ' s';
}
