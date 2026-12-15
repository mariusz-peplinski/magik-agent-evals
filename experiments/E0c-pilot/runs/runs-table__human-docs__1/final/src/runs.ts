// Made-up run data for the run list. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Seconds. For a running run: the time so far. For a waiting run: 0. */
  durationSeconds: number;
  state: RunState;
  task: string;
  executor: string;
  /** Short note shown in the details; the reason for a failure or wait. */
  note: string;
}

// Newest first.
export const RUNS: readonly Run[] = [
  {
    id: 'R-1048',
    startedAt: '2026-12-13 09:41',
    durationSeconds: 312,
    state: 'running',
    task: 'Migrate database to Postgres 17',
    executor: 'agent · sójka-2',
    note: 'Copying table 6 of 9.',
  },
  {
    id: 'R-1047',
    startedAt: '2026-12-13 09:15',
    durationSeconds: 0,
    state: 'waiting',
    task: 'Review PR: diacritics in search',
    executor: 'Zofia Żak',
    note: 'Waiting for a free executor.',
  },
  {
    id: 'R-1046',
    startedAt: '2026-12-13 03:12',
    durationSeconds: 1487,
    state: 'failed',
    task: 'Night invoice export',
    executor: 'agent · puchacz',
    note: 'Export stopped: the invoice service did not answer (timeout after 30 s).',
  },
  {
    id: 'R-1045',
    startedAt: '2026-12-12 17:58',
    durationSeconds: 94,
    state: 'done',
    task: 'Rebuild search index',
    executor: 'agent · sójka-2',
    note: 'Indexed 18 204 documents.',
  },
  {
    id: 'R-1044',
    startedAt: '2026-12-12 14:20',
    durationSeconds: 2763,
    state: 'done',
    task: 'Generate monthly report',
    executor: 'Łukasz Dąb',
    note: 'Report sent to 12 recipients.',
  },
  {
    id: 'R-1043',
    startedAt: '2026-12-12 11:05',
    durationSeconds: 41,
    state: 'failed',
    task: 'Sync customer list',
    executor: 'agent · puchacz',
    note: 'Sync stopped: the file has no “email” column.',
  },
  {
    id: 'R-1042',
    startedAt: '2026-12-11 22:30',
    durationSeconds: 658,
    state: 'done',
    task: 'Back up uploads',
    executor: 'agent · sójka-2',
    note: 'Copied 3.2 GB.',
  },
  {
    id: 'R-1041',
    startedAt: '2026-12-11 16:47',
    durationSeconds: 7,
    state: 'done',
    task: 'Clear temporary files',
    executor: 'agent · puchacz',
    note: 'Removed 214 files.',
  },
];

/** The eight most recent runs, newest first. */
export function lastRuns(count = 8): Run[] {
  return [...RUNS]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, count);
}

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

/** 312 → "5:12", 2763 → "46:03", 7200 → "2:00:00". */
export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
