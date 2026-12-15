import { useState } from 'react';
import {
  Button,
  Detail,
  DetailGroup,
  KeyValueItem,
  KeyValueList,
  SectionRule,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
  Window,
} from 'magik-design-system/react';
import { RUNS, type Run, type RunState } from './runs-data';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const startedFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

function formatStarted(iso: string) {
  return startedFmt.format(new Date(iso)).replace(',', '');
}

function formatDuration(sec: number | null) {
  if (sec === null) return '–';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s} s` : `${m} min ${String(s).padStart(2, '0')} s`;
}

let started = 0;

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];
  const running = runs.some((r) => r.state === 'running');

  function start() {
    const fresh: Run = {
      id: `RN-${2049 + started++}`,
      task: 'Manual run',
      executor: 'agent · sójka-1',
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'running',
      note: 'Started from this page.',
    };
    setRuns((list) => [fresh, ...list].slice(0, 8));
    setCurrentId(fresh.id);
    window.setTimeout(() => {
      setRuns((list) =>
        list.map((r) => (r.id === fresh.id ? { ...r, state: 'done', durationSec: 1, note: 'Finished.' } : r)),
      );
    }, 1200);
  }

  function reset() {
    setRuns(RUNS);
    setCurrentId(RUNS[0].id);
  }

  return (
    <main className="app">
      <h1 className="app__title">Magik starter</h1>
      <Window
        top={
          <>
            <Button variant="primary" onClick={start} disabled={running}>
              Start run
            </Button>
            <Button variant="ghost" onClick={reset}>
              Reset
            </Button>
          </>
        }
        foot={<span>Last {runs.length} runs</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={current.id}
            title={current.task}
            badges={
              <Status tone={STATE[current.state].tone} size="lg">
                {STATE[current.state].word}
              </Status>
            }
          >
            <DetailGroup>
              <SectionRule sub level={5}>
                Details
              </SectionRule>
              <KeyValueList wrap>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>
                  {formatStarted(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          select
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell variant="mono">Started</TableHeaderCell>
              <TableHeaderCell variant="num">Took</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === currentId}>
                <TableCell variant="id">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
                <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                <TableCell>
                  <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
