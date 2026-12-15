// Made-up data for the run details page.
export type StepState = 'done' | 'error' | 'run' | 'wait';

export type RunStep = { name: string; state: StepState; label: string; duration: string };
export type LogLine = { time: string; kind: string; tone?: 'ok' | 'warn' | 'error' | 'info'; message: string };

export const run = {
  id: 'R-1048',
  name: 'Nightly invoice export',
  state: { tone: 'done' as const, label: 'Done' },
  duration: '00:12:47',
  steps: 5,
  retries: 2,
  started: '2026-12-12 03:12:01',
  finished: '2026-12-12 03:24:48',
  triggeredBy: 'Schedule · nightly',
  branch: 'main',
  commit: 'a336001',
};

export const steps: RunStep[] = [
  { name: 'Checkout', state: 'done', label: 'Done', duration: '00:00:09' },
  { name: 'Install', state: 'done', label: 'Done', duration: '00:01:32' },
  { name: 'Export', state: 'done', label: 'Done', duration: '00:08:41' },
  { name: 'Verify', state: 'done', label: 'Done', duration: '00:01:44' },
  { name: 'Publish', state: 'done', label: 'Done', duration: '00:00:41' },
];

export const logLines: LogLine[] = [
  { time: '03:12:01', kind: 'start', tone: 'info', message: 'run R-1048 started' },
  { time: '03:12:03', kind: 'git', message: 'checked out main at a336001' },
  { time: '03:12:10', kind: 'step', tone: 'ok', message: 'Checkout finished' },
  { time: '03:12:11', kind: 'install', message: 'resolving 214 packages' },
  { time: '03:13:02', kind: 'install', message: 'fetched 214 packages' },
  { time: '03:13:42', kind: 'step', tone: 'ok', message: 'Install finished' },
  { time: '03:13:43', kind: 'export', message: 'reading invoices, 1 204 rows' },
  { time: '03:15:20', kind: 'export', message: '400/1 204 rows' },
  { time: '03:16:58', kind: 'retry', tone: 'warn', message: 'connection dropped, retry 1 of 3' },
  { time: '03:17:15', kind: 'export', message: '640/1 204 rows' },
  { time: '03:19:31', kind: 'retry', tone: 'warn', message: 'connection dropped, retry 2 of 3' },
  { time: '03:19:49', kind: 'export', message: '900/1 204 rows' },
  { time: '03:21:12', kind: 'export', message: '1 204/1 204 rows' },
  { time: '03:21:24', kind: 'step', tone: 'ok', message: 'Export finished' },
  { time: '03:21:25', kind: 'verify', message: 'comparing checksums' },
  { time: '03:22:40', kind: 'verify', message: '1 204 rows match' },
  { time: '03:23:08', kind: 'step', tone: 'ok', message: 'Verify finished' },
  { time: '03:23:09', kind: 'publish', message: 'uploading export.csv (2.1 MB)' },
  { time: '03:24:47', kind: 'step', tone: 'ok', message: 'Publish finished' },
  { time: '03:24:48', kind: 'done', tone: 'ok', message: 'run R-1048 finished' },
];
