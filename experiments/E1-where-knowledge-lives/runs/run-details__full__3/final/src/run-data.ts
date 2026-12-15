// Made-up data for the run details page.
export type StepState = 'done' | 'run' | 'error' | 'wait';
export type RunStep = { name: string; state: StepState; label: string; duration: string };
export type LogLine = {
  time: string;
  kind: string;
  tone?: 'ok' | 'warn' | 'error' | 'info';
  message: string;
};

export const RUN_ID = 'R-1048';

export const run = {
  id: RUN_ID,
  name: 'Nightly invoice export',
  state: { tone: 'done' as const, label: 'Done' },
  duration: '00:07:42',
  steps: 5,
  retries: 2,
  facts: {
    started: '2026-12-12 03:00:04',
    finished: '2026-12-12 03:07:46',
    triggeredBy: 'Zofia Żak',
    branch: 'main',
    commit: '4f9c2ab',
  },
};

export const steps: RunStep[] = [
  { name: 'Check out source', state: 'done', label: 'Done', duration: '00:00:09' },
  { name: 'Install dependencies', state: 'done', label: 'Done', duration: '00:01:12' },
  { name: 'Build', state: 'done', label: 'Done', duration: '00:02:31' },
  { name: 'Test', state: 'done', label: 'Done', duration: '00:03:05' },
  { name: 'Publish report', state: 'done', label: 'Done', duration: '00:00:45' },
];

export const logLines: LogLine[] = [
  { time: '03:05:12', kind: 'test', message: 'suite export: 112 passed' },
  { time: '03:05:40', kind: 'test', message: 'suite invoices: 86 passed' },
  { time: '03:06:02', kind: 'retry', tone: 'warn', message: 'suite sync: timeout, retry 1 of 3' },
  { time: '03:06:19', kind: 'retry', tone: 'warn', message: 'suite sync: timeout, retry 2 of 3' },
  { time: '03:06:41', kind: 'test', tone: 'ok', message: 'suite sync: 54 passed' },
  { time: '03:06:44', kind: 'test', tone: 'ok', message: 'all suites passed' },
  { time: '03:06:45', kind: 'report', tone: 'info', message: 'collecting coverage' },
  { time: '03:06:50', kind: 'report', message: 'coverage 91.4%' },
  { time: '03:06:58', kind: 'report', message: 'rendering report' },
  { time: '03:07:09', kind: 'report', message: 'report 2.1 MB' },
  { time: '03:07:12', kind: 'upload', tone: 'info', message: 'uploading to storage' },
  { time: '03:07:20', kind: 'upload', message: '1 of 3 files' },
  { time: '03:07:27', kind: 'upload', message: '2 of 3 files' },
  { time: '03:07:33', kind: 'upload', message: '3 of 3 files' },
  { time: '03:07:35', kind: 'upload', tone: 'ok', message: 'upload complete' },
  { time: '03:07:38', kind: 'notify', message: 'message sent to #exports' },
  { time: '03:07:41', kind: 'clean', message: 'workspace removed' },
  { time: '03:07:44', kind: 'clean', message: 'cache saved' },
  { time: '03:07:45', kind: 'end', tone: 'ok', message: 'run finished' },
  { time: '03:07:46', kind: 'end', tone: 'info', message: 'exit code 0' },
];
