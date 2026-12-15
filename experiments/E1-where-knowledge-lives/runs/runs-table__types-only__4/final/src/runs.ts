// Made-up run data for the list. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds taken; for a running run, the time so far; null when it has not begun. */
  durationSec: number | null;
  state: RunState;
  trigger: string;
  /** One line on what happened, shown in the details. */
  summary: string;
}

/** The last eight runs, newest first. */
export const lastRuns: readonly Run[] = [
  { id: 'run-2048', startedAt: '2026-12-13T09:41:00Z', durationSec: 84, state: 'running', trigger: 'Manual', summary: 'Processing batch 3 of 5.' },
  { id: 'run-2047', startedAt: '2026-12-13T09:30:00Z', durationSec: null, state: 'waiting', trigger: 'Schedule', summary: 'Queued behind run-2048.' },
  { id: 'run-2046', startedAt: '2026-12-13T08:15:00Z', durationSec: 312, state: 'done', trigger: 'Schedule', summary: 'All 1,204 records exported.' },
  { id: 'run-2045', startedAt: '2026-12-12T22:02:00Z', durationSec: 47, state: 'failed', trigger: 'Manual', summary: 'Stopped: the source did not answer within 30 s.' },
  { id: 'run-2044', startedAt: '2026-12-12T18:40:00Z', durationSec: 298, state: 'done', trigger: 'Schedule', summary: 'All 1,187 records exported.' },
  { id: 'run-2043', startedAt: '2026-12-12T14:05:00Z', durationSec: 1325, state: 'done', trigger: 'API', summary: 'All 9,640 records exported.' },
  { id: 'run-2042', startedAt: '2026-12-12T09:12:00Z', durationSec: 12, state: 'failed', trigger: 'Schedule', summary: 'Stopped: invalid credentials.' },
  { id: 'run-2041', startedAt: '2026-12-11T20:30:00Z', durationSec: 305, state: 'done', trigger: 'Schedule', summary: 'All 1,162 records exported.' },
];
