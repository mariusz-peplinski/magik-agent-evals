// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM"; empty while the run waits. */
  startedAt: string;
  /** Seconds taken so far; null while the run waits. */
  seconds: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-0108', startedAt: '2026-12-14 09:41', seconds: 312, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table faktury, batch 6 of 9.' },
  { id: 'R-0107', startedAt: '', seconds: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind R-0108.' },
  { id: 'R-0106', startedAt: '2026-12-14 08:15', seconds: 94, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported, 0 failed.' },
  { id: 'R-0105', startedAt: '2026-12-14 03:12', seconds: 47, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', note: 'Connection to the source timed out.' },
  { id: 'R-0104', startedAt: '2026-12-13 22:30', seconds: 1285, state: 'done', task: 'Backup of payments', executor: 'Zofia Żak', note: 'Archive written, 4.2 GB.' },
  { id: 'R-0103', startedAt: '2026-12-13 18:05', seconds: 203, state: 'done', task: 'Review PR: “diacritics in search”', executor: 'Zofia Żak', note: 'No findings.' },
  { id: 'R-0102', startedAt: '2026-12-13 14:48', seconds: 12, state: 'failed', task: 'Deploy staging', executor: 'agent · sójka-2', note: 'Build step exited with code 1.' },
  { id: 'R-0101', startedAt: '2026-12-13 11:20', seconds: 561, state: 'done', task: 'Import refunds', executor: 'Łukasz Dąb', note: '88 rows imported.' },
];

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '–';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};
