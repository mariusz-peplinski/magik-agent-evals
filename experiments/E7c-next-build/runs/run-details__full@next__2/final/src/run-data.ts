// Made-up data for the run details page.

export type StepState = 'done' | 'run' | 'error' | 'wait';
export type LogKind = 'ok' | 'warn' | 'error' | 'info';

export interface RunStep {
  name: string;
  state: StepState;
  duration: string;
}

export interface LogLine {
  time: string;
  kind: string;
  tone: LogKind;
  message: string;
}

export interface RunDetails {
  id: string;
  name: string;
  state: StepState;
  stateLabel: string;
  duration: string;
  retries: number;
  facts: {
    started: string;
    finished: string;
    triggeredBy: string;
    branch: string;
    commit: string;
  };
  steps: RunStep[];
  log: LogLine[];
}

export const STATE_LABEL: Record<StepState, string> = {
  done: 'Done',
  run: 'Running',
  error: 'Failed',
  wait: 'Waiting',
};

export const lastRun: RunDetails = {
  id: 'R-1048',
  name: 'Nightly build',
  state: 'done',
  stateLabel: 'Done',
  duration: '04:40',
  retries: 2,
  facts: {
    started: '2026-12-13 23:00:04',
    finished: '2026-12-13 23:04:44',
    triggeredBy: 'Zofia Żak',
    branch: 'main',
    commit: '9c41e7a',
  },
  steps: [
    { name: 'Checkout', state: 'done', duration: '00:04' },
    { name: 'Install', state: 'done', duration: '00:38' },
    { name: 'Build', state: 'done', duration: '01:12' },
    { name: 'Test', state: 'done', duration: '02:05' },
    { name: 'Deploy', state: 'done', duration: '00:41' },
  ],
  // Oldest first; exactly twenty lines.
  log: [
    { time: '23:00:04', kind: 'start', tone: 'info', message: 'run R-1048 started by Zofia Żak' },
    { time: '23:00:05', kind: 'git', tone: 'info', message: 'checkout main at 9c41e7a' },
    { time: '23:00:08', kind: 'git', tone: 'ok', message: 'checkout finished' },
    { time: '23:00:09', kind: 'install', tone: 'info', message: 'installing 412 packages' },
    { time: '23:00:31', kind: 'install', tone: 'warn', message: 'registry slow, 3 packages took over 5 s' },
    { time: '23:00:47', kind: 'install', tone: 'ok', message: 'dependencies installed' },
    { time: '23:00:48', kind: 'build', tone: 'info', message: 'compiling 186 modules' },
    { time: '23:01:22', kind: 'build', tone: 'warn', message: 'chunk “search” is larger than 500 kB' },
    { time: '23:01:59', kind: 'build', tone: 'ok', message: 'bundle written to dist' },
    { time: '23:02:00', kind: 'test', tone: 'info', message: 'running 238 tests in 6 groups' },
    { time: '23:02:41', kind: 'test', tone: 'error', message: 'search › diacritics: timeout after 5 s' },
    { time: '23:02:42', kind: 'retry', tone: 'warn', message: 'retry 1 of 3: search › diacritics' },
    { time: '23:03:15', kind: 'test', tone: 'error', message: 'search › diacritics: connection reset' },
    { time: '23:03:16', kind: 'retry', tone: 'warn', message: 'retry 2 of 3: search › diacritics' },
    { time: '23:03:47', kind: 'test', tone: 'ok', message: 'search › diacritics passed' },
    { time: '23:04:05', kind: 'test', tone: 'ok', message: '238 of 238 tests passed' },
    { time: '23:04:06', kind: 'deploy', tone: 'info', message: 'uploading dist to staging' },
    { time: '23:04:40', kind: 'deploy', tone: 'ok', message: 'staging healthy after 3 checks' },
    { time: '23:04:44', kind: 'done', tone: 'ok', message: 'run finished in 04:40' },
    { time: '23:04:44', kind: 'notify', tone: 'info', message: 'e-mail sent to Zofia Żak' },
  ],
};
