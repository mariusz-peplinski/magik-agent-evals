// Made-up run data. Newest first.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** ISO 8601 start time. */
  startedAt: string;
  /** Seconds taken; for a running run, seconds so far. */
  durationSec: number;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const RUNS: readonly Run[] = [
  { id: 'RUN-1048', startedAt: '2026-12-14T09:42:10', durationSec: 95, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'RUN-1047', startedAt: '2026-12-14T09:15:03', durationSec: 0, state: 'waiting', task: 'Review PR: diacritics in search', executor: 'Zofia Żak', note: 'Waiting for a reviewer to approve.' },
  { id: 'RUN-1046', startedAt: '2026-12-14T08:30:44', durationSec: 312, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'RUN-1045', startedAt: '2026-12-14T03:12:00', durationSec: 47, state: 'failed', task: 'Night invoice export', executor: 'agent · puchacz', note: 'Connection to the ledger timed out.' },
  { id: 'RUN-1044', startedAt: '2026-12-13T17:05:21', durationSec: 1280, state: 'done', task: 'Rebuild search index', executor: 'agent · sójka-2', note: '48 210 documents indexed.' },
  { id: 'RUN-1043', startedAt: '2026-12-13T14:48:09', durationSec: 63, state: 'done', task: 'Send weekly digest', executor: 'agent · kruk', note: '312 messages sent.' },
  { id: 'RUN-1042', startedAt: '2026-12-13T11:20:37', durationSec: 8, state: 'failed', task: 'Deploy staging', executor: 'agent · kruk', note: 'Build step exited with code 1.' },
  { id: 'RUN-1041', startedAt: '2026-12-13T09:01:55', durationSec: 604, state: 'done', task: 'Backup uploads', executor: 'agent · puchacz', note: '12.4 GB copied.' },
];
