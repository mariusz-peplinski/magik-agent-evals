// Made-up run data for the console. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO time the run started (or was queued, for a waiting run). */
  startedAt: string;
  /** Seconds taken so far; null while the run is waiting and has not begun. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

/** The last eight runs, newest first. */
export const RUNS: Run[] = [
  { id: 'R-1048', startedAt: '2026-12-13T09:42:00', durationSec: 214, state: 'running', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Exporting batch 7 of 12.' },
  { id: 'R-1047', startedAt: '2026-12-13T09:30:00', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · sójka-2', note: 'Queued behind R-1048.' },
  { id: 'R-1046', startedAt: '2026-12-13T08:15:00', durationSec: 752, state: 'done', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'All 41 tables migrated.' },
  { id: 'R-1045', startedAt: '2026-12-13T03:12:00', durationSec: 98, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Stopped: upstream API returned 503.' },
  { id: 'R-1044', startedAt: '2026-12-12T17:50:00', durationSec: 1860, state: 'done', task: 'Review PR: diacritics in search', executor: 'agent · kruk', note: 'No blocking comments.' },
  { id: 'R-1043', startedAt: '2026-12-12T14:05:00', durationSec: 45, state: 'failed', task: 'Deploy preview build', executor: 'agent · kruk', note: 'Stopped: build step exited with code 1.' },
  { id: 'R-1042', startedAt: '2026-12-12T11:20:00', durationSec: 3725, state: 'done', task: 'Weekly data backup', executor: 'agent · puchacz', note: '18.4 GB written.' },
  { id: 'R-1041', startedAt: '2026-12-11T22:00:00', durationSec: 327, state: 'done', task: 'Rotate access keys', executor: 'agent · sójka-2', note: '6 keys rotated.' },
];

/** A fresh running run, for the "Start run" button. */
export function newRun(n: number): Run {
  return {
    id: `R-${1048 + n}`,
    startedAt: new Date().toISOString(),
    durationSec: 0,
    state: 'running',
    task: 'Manual run',
    executor: 'you',
    note: 'Started from the console.',
  };
}

export function formatStarted(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}
