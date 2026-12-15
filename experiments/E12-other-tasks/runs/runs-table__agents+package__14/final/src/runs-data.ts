export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  /** Local start time, "YYYY-MM-DD HH:MM". */
  startedAt: string;
  /** Seconds taken (so far, if still running); null when it has not begun. */
  durationSec: number | null;
  state: RunState;
  task: string;
  executor: string;
}

/** Made-up sample data: the last eight runs, newest first. */
export const lastRuns: readonly Run[] = [
  { id: 'RUN-248', startedAt: '2026-12-14 09:42', durationSec: 134, state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2' },
  { id: 'RUN-247', startedAt: '2026-12-14 09:50', durationSec: null, state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz' },
  { id: 'RUN-246', startedAt: '2026-12-14 08:15', durationSec: 312, state: 'done', task: 'Night invoice export', executor: 'agent · puchacz' },
  { id: 'RUN-245', startedAt: '2026-12-14 03:12', durationSec: 47, state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2' },
  { id: 'RUN-244', startedAt: '2026-12-13 22:30', durationSec: 1285, state: 'done', task: 'Nightly backup', executor: 'agent · żuraw' },
  { id: 'RUN-243', startedAt: '2026-12-13 17:05', durationSec: 98, state: 'done', task: 'Lint and typecheck main', executor: 'agent · sójka-2' },
  { id: 'RUN-242', startedAt: '2026-12-13 14:20', durationSec: 603, state: 'failed', task: 'Deploy staging', executor: 'agent · żuraw' },
  { id: 'RUN-241', startedAt: '2026-12-13 11:48', durationSec: 221, state: 'done', task: 'Generate monthly report', executor: 'agent · puchacz' },
];
