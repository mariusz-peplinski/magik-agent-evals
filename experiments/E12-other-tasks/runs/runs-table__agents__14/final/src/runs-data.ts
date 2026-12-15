// Made-up data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  task: string;
  executor: string;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** Seconds; for a running run the time so far, null while it waits. */
  durationSec: number | null;
  state: RunState;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RN-2048', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', startedAt: '2026-12-14T09:12:00Z', durationSec: 421, state: 'running', note: 'Copying table 14 of 22.' },
  { id: 'RN-2047', task: 'Build documentation site', executor: 'agent · puchacz', startedAt: '2026-12-14T08:40:00Z', durationSec: null, state: 'waiting', note: 'Queued behind RN-2048.' },
  { id: 'RN-2046', task: 'Night invoice export', executor: 'agent · puchacz', startedAt: '2026-12-14T03:00:00Z', durationSec: 252, state: 'failed', note: 'Export stopped: the invoice service timed out.' },
  { id: 'RN-2045', task: 'Review PR: diacritics in search', executor: 'agent · sójka-1', startedAt: '2026-12-13T16:25:00Z', durationSec: 1138, state: 'done', note: 'No issues found.' },
  { id: 'RN-2044', task: 'Rebuild search index', executor: 'agent · sójka-2', startedAt: '2026-12-13T14:02:00Z', durationSec: 2705, state: 'done', note: '1 204 documents indexed.' },
  { id: 'RN-2043', task: 'Sync translations', executor: 'agent · sójka-1', startedAt: '2026-12-13T11:30:00Z', durationSec: 87, state: 'failed', note: 'Translation file de.json is not valid JSON.' },
  { id: 'RN-2042', task: 'Run end-to-end tests', executor: 'agent · puchacz', startedAt: '2026-12-12T18:45:00Z', durationSec: 934, state: 'done', note: 'All 212 tests passed.' },
  { id: 'RN-2041', task: 'Clean up old artifacts', executor: 'agent · sójka-2', startedAt: '2026-12-12T07:10:00Z', durationSec: 41, state: 'done', note: '38 files removed.' },
];
