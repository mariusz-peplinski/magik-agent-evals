// Made-up run data for the run list. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO time the run started; null while it is still waiting in the queue. */
  startedAt: string | null;
  /** Seconds taken (so far, if running); null while waiting. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

/** Newest first. */
export const RUNS: Run[] = [
  {
    id: 'R-2048',
    startedAt: '2026-12-13T09:41:00',
    durationSec: 134,
    state: 'running',
    task: 'Migrate database to Postgres 17',
    executor: 'agent · sójka-2',
    note: 'Copying table 6 of 9: payments.',
  },
  {
    id: 'R-2047',
    startedAt: null,
    durationSec: null,
    state: 'waiting',
    task: 'Rebuild search index',
    executor: 'agent · puchacz',
    note: 'Queued behind R-2048.',
  },
  {
    id: 'R-2046',
    startedAt: '2026-12-13T08:15:00',
    durationSec: 412,
    state: 'done',
    task: 'Night invoice export',
    executor: 'agent · puchacz',
    note: '1 377 invoices exported, none skipped.',
  },
  {
    id: 'R-2045',
    startedAt: '2026-12-13T07:02:00',
    durationSec: 58,
    state: 'failed',
    task: 'Sync customer addresses',
    executor: 'agent · sójka-1',
    note: 'Stopped at row 212: postal code “00-950 ” has trailing space.',
  },
  {
    id: 'R-2044',
    startedAt: '2026-12-12T22:30:00',
    durationSec: 1803,
    state: 'done',
    task: 'Back up uploads',
    executor: 'agent · sójka-2',
    note: '18.4 GB copied to cold storage.',
  },
  {
    id: 'R-2043',
    startedAt: '2026-12-12T18:47:00',
    durationSec: 95,
    state: 'done',
    task: 'Review PR: “diacritics in search”',
    executor: 'Zofia Żak',
    note: 'Approved with two comments.',
  },
  {
    id: 'R-2042',
    startedAt: '2026-12-12T16:20:00',
    durationSec: 247,
    state: 'failed',
    task: 'Deploy staging build',
    executor: 'agent · sójka-1',
    note: 'Health check timed out after 240 s.',
  },
  {
    id: 'R-2041',
    startedAt: '2026-12-12T11:05:00',
    durationSec: 36,
    state: 'done',
    task: 'Lint and type-check',
    executor: 'agent · puchacz',
    note: 'No findings.',
  },
];

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

export function formatStart(iso: string | null): string {
  if (iso === null) return 'Not started';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
