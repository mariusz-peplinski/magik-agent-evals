import { Status } from 'magik-design-system/react';
import type { RunState } from './runs-data';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const WORD = { running: 'Running', done: 'Done', failed: 'Failed', waiting: 'Waiting' } as const;

export function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{WORD[state]}</Status>;
}
