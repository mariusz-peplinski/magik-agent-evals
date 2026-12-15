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
  Text,
} from 'magik-design-system/react';
import { RUN_LIMIT, SEED_RUNS, formatDuration, formatStart, type Run, type RunState } from './runs';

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

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function nowIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(SEED_RUNS);
  const [currentId, setCurrentId] = useState(SEED_RUNS[0].id);
  const [counter, setCounter] = useState(1049);
  const starting = runs.some((r) => r.task === 'Manual run' && r.state === 'running');

  function start() {
    const id = `R-${counter}`;
    setCounter(counter + 1);
    const run: Run = {
      id,
      startedAt: nowIso(),
      durationSec: null,
      state: 'running',
      executor: 'agent · sójka-2',
      task: 'Manual run',
    };
    setRuns((list) => [run, ...list].slice(0, RUN_LIMIT));
    window.setTimeout(() => {
      setRuns((list) => list.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)));
    }, 1200);
  }

  function reset() {
    setRuns(SEED_RUNS);
    setCurrentId(SEED_RUNS[0].id);
  }

  const current = runs.find((r) => r.id === currentId) ?? runs[0];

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
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
        </div>

        <div className="app__runs">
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
              {runs.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStart(run.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Layer level={2} as="aside" className="app__detail" aria-label="Run details" aria-live="polite">
            <Text variant="label">Run {current.id}</Text>
            <RunStatus state={current.state} />
            <KeyValueList>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {formatStart(current.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>
      </section>
    </main>
  );
}
