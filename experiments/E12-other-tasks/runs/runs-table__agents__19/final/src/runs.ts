// Made-up run data for the run list. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  /** ISO time (UTC) the run started, or was queued while waiting. */
  startedAt: string;
  /** Seconds taken; for a running run, the time so far; null while waiting. */
  durationSec: number | null;
  state: RunState;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'R-1048', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-14T09:42:10Z', durationSec: 512, state: 'running', note: 'Copying table 14 of 22.' },
  { id: 'R-1047', task: 'Build search index', executor: 'agent · puchacz', startedAt: '2026-12-14T09:55:00Z', durationSec: null, state: 'waiting', note: 'Queued behind R-1048.' },
  { id: 'R-1046', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-14T03:00:02Z', durationSec: 252, state: 'failed', note: 'Export stopped: the invoice service timed out.' },
  { id: 'R-1045', task: 'Review PR: diacritics in search', executor: 'agent · sójka-1', startedAt: '2026-12-13T16:20:41Z', durationSec: 1138, state: 'done', note: '3 comments left on the pull request.' },
  { id: 'R-1044', task: 'Rotate API keys', executor: 'agent · sójka-2', startedAt: '2026-12-13T14:05:19Z', durationSec: 47, state: 'done', note: '6 keys rotated.' },
  { id: 'R-1043', task: 'Sync translations', executor: 'agent · kruk', startedAt: '2026-12-13T11:30:00Z', durationSec: 96, state: 'failed', note: 'Missing key "billing.title" in pl-PL.' },
  { id: 'R-1042', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-13T03:00:01Z', durationSec: 238, state: 'done', note: '1 377 invoices exported.' },
  { id: 'R-1041', task: 'Clean up old artefacts', executor: 'agent · kruk', startedAt: '2026-12-12T22:15:33Z', durationSec: 3671, state: 'done', note: '12.4 GB freed.' },
  { id: 'R-1040', task: 'Run end-to-end tests', executor: 'agent · sójka-1', startedAt: '2026-12-12T18:02:48Z', durationSec: 905, state: 'done', note: '212 of 212 tests passed.' },
];

export const LAST_RUNS: readonly Run[] = RUNS.slice(0, 8);

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function formatStarted(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  return day + ', ' + time;
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return h + ' h ' + m + ' min';
  if (m > 0) return m + ' min ' + s + ' s';
  return s + ' s';
}
