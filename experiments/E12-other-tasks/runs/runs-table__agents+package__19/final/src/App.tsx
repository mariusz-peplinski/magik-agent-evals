import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
  Layer,
  Menu,
  MenuItem,
  MenuSeparator,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { sampleRuns, type Run, type RunState } from './runs';

const STATE_VIEW: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE_VIEW[state];
  return <Status tone={tone}>{word}</Status>;
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(sampleRuns);
  const [currentId, setCurrentId] = useState(sampleRuns[0].id);
  const [starting, setStarting] = useState(false);

  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    const id = `RUN-${Number(runs[0].id.slice(4)) + 1}`;
    const started: Run = {
      id,
      startedAt: '2026-12-14 09:45',
      duration: '00:00:00',
      state: 'running',
      executor: 'agent · sójka-2',
      task: 'Manual run',
    };
    setStarting(true);
    setRuns((list) => [started, ...list].slice(0, 8));
    setCurrentId(id);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((list) =>
        list.map((r) => (r.id === id ? { ...r, state: 'done', duration: '00:00:01' } : r)),
      );
    }, 1200);
  }

  function reset() {
    setRuns(sampleRuns);
    setCurrentId(sampleRuns[0].id);
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

      <section className="app__body">
        <div className="app__split">
          <Layer level={1}>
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
                  <TableHeaderCell variant="mono">Took</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {runs.map((run) => (
                  <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === currentId}>
                    <TableCell variant="id">
                      <TableRowButton>{run.id}</TableRowButton>
                    </TableCell>
                    <TableCell variant="mono">{run.startedAt}</TableCell>
                    <TableCell variant="mono">{run.duration ?? '—'}</TableCell>
                    <TableCell>
                      <RunStatus state={run.state} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Layer>
          <Layer level={2} as="aside" className="app__detail" aria-label={`Details of ${current.id}`}>
            <h2 className="app__detail-title">{current.id}</h2>
            <RunStatus state={current.state} />
            <KeyValueList wrap>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {current.duration ?? '—'}
              </KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
        </div>
      </section>
    </main>
  );
}
