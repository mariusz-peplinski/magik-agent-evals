// Made-up run data for the console.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO timestamp. */
  startedAt: string;
  /** Seconds; for a running run, the time so far. Null while waiting (not started). */
  durationSec: number | null;
  state: RunState;
  executor: string;
  note: string;
}

export const sampleRuns: Run[] = [
  { id: 'run-1048', startedAt: '2026-12-13T09:42:10Z', durationSec: 74, state: 'running', executor: 'worker-3', note: 'Indexing 12 400 documents.' },
  { id: 'run-1047', startedAt: '2026-12-13T09:30:00Z', durationSec: null, state: 'waiting', executor: 'unassigned', note: 'Queued behind run-1048.' },
  { id: 'run-1046', startedAt: '2026-12-13T08:15:32Z', durationSec: 312, state: 'done', executor: 'worker-1', note: 'Finished with no warnings.' },
  { id: 'run-1045', startedAt: '2026-12-13T07:50:05Z', durationSec: 41, state: 'failed', executor: 'worker-2', note: 'Exited with code 2: source file missing.' },
  { id: 'run-1044', startedAt: '2026-12-12T22:03:47Z', durationSec: 1286, state: 'done', executor: 'worker-1', note: 'Night export, 3 files written.' },
  { id: 'run-1043', startedAt: '2026-12-12T18:20:11Z', durationSec: 95, state: 'done', executor: 'worker-3', note: 'Finished with no warnings.' },
  { id: 'run-1042', startedAt: '2026-12-12T15:44:58Z', durationSec: 8, state: 'failed', executor: 'worker-2', note: 'Timed out waiting for the database.' },
  { id: 'run-1041', startedAt: '2026-12-12T11:09:26Z', durationSec: 204, state: 'done', executor: 'worker-1', note: 'Finished with no warnings.' },
];
