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
import { LAST_RUNS_COUNT, SAMPLE_RUNS, type Run, type RunState } from './runs-data';

const STATE_VIEW: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const pad = (n: number) => String(n).padStart(2, '0');

function formatStart(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE_VIEW[state];
  return <Status tone={tone}>{word}</Status>;
}

const initialRuns = () => SAMPLE_RUNS.slice(0, LAST_RUNS_COUNT);

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(initialRuns);
  const [currentId, setCurrentId] = useState(runs[0]?.id ?? '');
  const current = runs.find((r) => r.id === currentId) ?? runs[0];
  const running = runs.some((r) => r.state === 'running');

  function start() {
    const id = `GŻ-${Date.now() % 100000}`;
    const started: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: null,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
    };
    setRuns((list) => [started, ...list].slice(0, LAST_RUNS_COUNT));
    window.setTimeout(() => {
      setRuns((list) =>
        list.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)),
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
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          <Button variant="ghost" onClick={() => setRuns(initialRuns())}>
            Reset
          </Button>
        </div>

        <div className="app__runs">
          <Table
            caption={`Last ${LAST_RUNS_COUNT} runs. Choose a row to see its details.`}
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

          {current && (
            <Card as="section" aria-label="Run details">
              <CardHead>
                <CardTitle>{current.id}</CardTitle>
                <RunStatus state={current.state} />
              </CardHead>
              <CardBody>
                <KeyValueList wrap>
                  <KeyValueItem label="Task">{current.task}</KeyValueItem>
                  <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                  <KeyValueItem label="Started" mono>
                    {formatStart(current.startedAt)}
                  </KeyValueItem>
                  <KeyValueItem label="Took" mono>
                    {formatDuration(current.durationSec)}
                  </KeyValueItem>
                </KeyValueList>
              </CardBody>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}
