// Made-up data for the run details page.

export type StepState = 'done' | 'error' | 'run' | 'wait';

export interface RunStep {
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
}

export interface LogLine {
  time: string;
  kind: string;
  message: string;
}

export const run = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done' as const,
  stateLabel: 'Done',
  duration: '04:32',
  retries: 2,
  started: '2026-12-14 03:12:01',
  finished: '2026-12-14 03:16:33',
  triggeredBy: 'Zofia Żak',
  branch: 'main',
  commit: '9f3c2ab',
};

export const steps: RunStep[] = [
  { name: 'Check out', state: 'done', stateLabel: 'Done', duration: '00:08' },
  { name: 'Install', state: 'done', stateLabel: 'Done', duration: '00:41' },
  { name: 'Build', state: 'done', stateLabel: 'Done', duration: '01:52' },
  { name: 'Test', state: 'done', stateLabel: 'Done', duration: '01:23' },
  { name: 'Deploy', state: 'done', stateLabel: 'Done', duration: '00:28' },
];

export const logLines: LogLine[] = [
  { time: '03:15:02', kind: 'test', message: 'suite api: 112 passed' },
  { time: '03:15:09', kind: 'test', message: 'suite ui: 87 passed' },
  { time: '03:15:14', kind: 'retry', message: 'suite export: timeout, retry 1 of 2' },
  { time: '03:15:31', kind: 'retry', message: 'suite export: timeout, retry 2 of 2' },
  { time: '03:15:48', kind: 'test', message: 'suite export: 41 passed' },
  { time: '03:15:52', kind: 'test', message: 'coverage 91%' },
  { time: '03:15:58', kind: 'deploy', message: 'packing artefact' },
  { time: '03:16:03', kind: 'deploy', message: 'artefact 18.4 MB' },
  { time: '03:16:05', kind: 'deploy', message: 'uploading to staging' },
  { time: '03:16:11', kind: 'deploy', message: 'upload 25%' },
  { time: '03:16:15', kind: 'deploy', message: 'upload 50%' },
  { time: '03:16:19', kind: 'deploy', message: 'upload 75%' },
  { time: '03:16:23', kind: 'deploy', message: 'upload 100%' },
  { time: '03:16:25', kind: 'deploy', message: 'switching traffic' },
  { time: '03:16:27', kind: 'check', message: 'health check 1 of 3 ok' },
  { time: '03:16:29', kind: 'check', message: 'health check 2 of 3 ok' },
  { time: '03:16:31', kind: 'check', message: 'health check 3 of 3 ok' },
  { time: '03:16:32', kind: 'deploy', message: 'staging is live' },
  { time: '03:16:33', kind: 'done', message: 'run finished' },
  { time: '03:16:33', kind: 'done', message: 'notified Zofia Żak' },
];
