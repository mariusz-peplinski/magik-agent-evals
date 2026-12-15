// Made-up run data for the run list.
export type RunState = 'running' | 'done' | 'failed' | 'waiting';

export interface Run {
  id: string;
  startedAt: string;
  duration: string;
  state: RunState;
  task: string;
  executor: string;
  note: string;
}

export const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export const RUNS: readonly Run[] = [
  { id: 'RN-108', startedAt: 'today, 10:42', duration: '00:03:12', state: 'running', task: 'Migrate database to Postgres 17', executor: 'agent · sójka-2', note: 'Copying table 14 of 22.' },
  { id: 'RN-107', startedAt: 'today, 10:15', duration: '—', state: 'waiting', task: 'Rebuild search index', executor: 'agent · puchacz', note: 'Queued behind RN-108.' },
  { id: 'RN-106', startedAt: 'today, 09:30', duration: '00:12:47', state: 'done', task: 'Night invoice export', executor: 'agent · puchacz', note: '1 377 invoices exported.' },
  { id: 'RN-105', startedAt: 'today, 08:05', duration: '00:00:41', state: 'failed', task: 'Sync customer records', executor: 'agent · sójka-2', note: 'Connection to the CRM timed out.' },
  { id: 'RN-104', startedAt: 'today, 03:12', duration: '00:08:20', state: 'done', task: 'Archive old logs', executor: 'agent · kruk', note: '3.2 GB moved to cold storage.' },
  { id: 'RN-103', startedAt: 'yesterday, 22:40', duration: '00:21:05', state: 'done', task: 'Check diacritics in search', executor: 'agent · sójka-2', note: 'No mismatches found.' },
  { id: 'RN-102', startedAt: 'yesterday, 18:02', duration: '00:02:09', state: 'failed', task: 'Send payment reminders', executor: 'agent · kruk', note: 'Mail server refused the batch.' },
  { id: 'RN-101', startedAt: 'yesterday, 14:55', duration: '00:05:33', state: 'done', task: 'Refresh price list', executor: 'agent · puchacz', note: '412 prices updated.' },
];
