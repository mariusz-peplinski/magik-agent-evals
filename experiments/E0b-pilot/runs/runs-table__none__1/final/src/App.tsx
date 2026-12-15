import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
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
import { LAST_RUNS, SEED_RUNS, formatDuration, type Run, type RunState } from './runs';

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

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function App() {
  const [runs, setRuns] = useState<Run[]>(SEED_RUNS);
  const [currentId, setCurrentId] = useState(SEED_RUNS[0].id);
  const [starting, setStarting] = useState(false);

  const visible = runs.slice(0, LAST_RUNS);
  const current = visible.find((r) => r.id === currentId) ?? visible[0];

  function start() {
    const id = `R-${1049 + runs.length - SEED_RUNS.length}`;
    const run: Run = {
      id,
      startedAt: nowStamp(),
      durationSec: 0,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
      note: 'Started from the console.',
    };
    setStarting(true);
    setRuns((list) => [run, ...list]);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((list) => list.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)));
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
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRuns(SEED_RUNS);
              setCurrentId(SEED_RUNS[0].id);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="app__split">
          <Table
            caption={`Last ${LAST_RUNS} runs. Choose a row to see its details.`}
            interactive
            select
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((run) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === currentId}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {current && (
            <Card raised aria-live="polite">
              <CardHead>
                <CardTitle as="h2">{current.id}</CardTitle>
                <RunStatus state={current.state} />
              </CardHead>
              <CardBody>
                <KeyValueList wrap>
                  <KeyValueItem label="Task">{current.task}</KeyValueItem>
                  <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                  <KeyValueItem label="Started" mono>
                    {current.startedAt}
                  </KeyValueItem>
                  <KeyValueItem label="Took" mono>
                    {formatDuration(current.durationSec)}
                  </KeyValueItem>
                  <KeyValueItem label="Note">{current.note}</KeyValueItem>
                </KeyValueList>
              </CardBody>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}
