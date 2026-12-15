// Made-up run data for the list. Replace with real data when there is a source.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO timestamp. */
  startedAt: string;
  /** Seconds; for a running run, the time so far. Waiting runs have not started: 0. */
  durationSec: number;
  state: RunState;
  executor: string;
  /** One line about the outcome. */
  note: string;
}

export const RUNS: Run[] = [
  { id: 'run-1048', startedAt: '2026-12-13T09:42:10', durationSec: 95, state: 'running', executor: 'worker-3', note: 'Step 4 of 7: building the index.' },
  { id: 'run-1047', startedAt: '2026-12-13T09:15:02', durationSec: 312, state: 'done', executor: 'worker-1', note: 'All 7 steps passed.' },
  { id: 'run-1046', startedAt: '2026-12-13T08:50:41', durationSec: 47, state: 'failed', executor: 'worker-2', note: 'Step 2 failed: the source file was missing.' },
  { id: 'run-1045', startedAt: '2026-12-13T08:30:00', durationSec: 0, state: 'waiting', executor: 'none yet', note: 'Waiting for a free worker.' },
  { id: 'run-1044', startedAt: '2026-12-12T23:12:33', durationSec: 1204, state: 'done', executor: 'worker-1', note: 'All 7 steps passed.' },
  { id: 'run-1043', startedAt: '2026-12-12T22:01:18', durationSec: 268, state: 'done', executor: 'worker-3', note: 'All 7 steps passed.' },
  { id: 'run-1042', startedAt: '2026-12-12T18:44:57', durationSec: 133, state: 'failed', executor: 'worker-2', note: 'Step 5 failed: timed out after 120 s.' },
  { id: 'run-1041', startedAt: '2026-12-12T16:20:05', durationSec: 541, state: 'done', executor: 'worker-1', note: 'All 7 steps passed.' },
];

export function formatDuration(sec: number): string {
  if (sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

export function formatStart(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
