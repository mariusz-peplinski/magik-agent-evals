// Made-up run data for the runs list. Replace with a real source later.

export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time (UTC). */
  startedAt: string;
  /** Seconds taken so far or in total; null when it has not started. */
  durationSec: number | null;
  state: RunState;
  /** One line for the details panel. */
  note: string;
}

export const RUN_LIMIT = 8;

/** Newest first. */
export const SAMPLE_RUNS: readonly Run[] = [
  { id: 'run-1048', startedAt: '2026-12-13T09:42:10Z', durationSec: 74, state: 'running', note: 'Building the nightly report.' },
  { id: 'run-1047', startedAt: '2026-12-13T09:15:02Z', durationSec: null, state: 'waiting', note: 'Queued behind run-1048.' },
  { id: 'run-1046', startedAt: '2026-12-13T08:30:45Z', durationSec: 212, state: 'done', note: 'Exported 1,204 rows.' },
  { id: 'run-1045', startedAt: '2026-12-13T07:58:19Z', durationSec: 38, state: 'failed', note: 'Source timed out after 3 retries.' },
  { id: 'run-1044', startedAt: '2026-12-12T22:10:00Z', durationSec: 905, state: 'done', note: 'Reindexed all projects.' },
  { id: 'run-1043', startedAt: '2026-12-12T18:47:31Z', durationSec: 127, state: 'done', note: 'Synced 56 files.' },
  { id: 'run-1042', startedAt: '2026-12-12T14:03:58Z', durationSec: 12, state: 'failed', note: 'Missing credentials for the export target.' },
  { id: 'run-1041', startedAt: '2026-12-12T11:26:07Z', durationSec: 340, state: 'done', note: 'Archived 3 old runs.' },
];

/** The word shown next to the status glyph. */
export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};
