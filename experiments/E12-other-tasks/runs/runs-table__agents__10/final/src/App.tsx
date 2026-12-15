import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardMeta,
  CardTitle,
  KeyValueItem,
  KeyValueList,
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
import { RUNS, formatDuration, type Run, type RunState } from './runs-data';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATUS[state];
  return <Status tone={tone}>{word}</Status>;
}

export function App() {
  const [all, setAll] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const running = all.some((r) => r.id === 'R-NEW' && r.state === 'running');

  const runs = all.slice(0, 8);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    const run: Run = {
      id: 'R-NEW',
      startedAt: 'now',
      durationSec: null,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
    };
    setAll((list) => [run, ...list.filter((r) => r.id !== 'R-NEW')]);
    setCurrentId(run.id);
    window.setTimeout(() => {
      setAll((list) =>
        list.map((r) => (r.id === 'R-NEW' ? { ...r, state: 'done', durationSec: 1 } : r)),
      );
    }, 1200);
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
                <TableCell variant="mono">{formatDuration(run.durationSec)}</TableCell>
                <TableCell>
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Card aria-live="polite">
          <CardHead>
            <CardTitle as="h2">{current.id}</CardTitle>
            <CardMeta>{current.task}</CardMeta>
          </CardHead>
          <CardBody>
            <KeyValueList>
              <KeyValueItem label="State">
                <RunStatus state={current.state} />
              </KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            </KeyValueList>
          </CardBody>
        </Card>
      </section>

      <div className="app__actions">
        <Button variant="primary" onClick={start} disabled={running}>
          Start run
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setAll(RUNS);
            setCurrentId(RUNS[0].id);
          }}
        >
          Reset
        </Button>
      </div>
    </main>
  );
}
