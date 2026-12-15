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
import { RUNS, STATE_LABEL, formatDuration, formatStart } from './runs';
import type { Run, RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;

function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{STATE_LABEL[state]}</Status>;
}

const LAST = 8;

export function App() {
  const [runs, setRuns] = useState<Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const [starting, setStarting] = useState(false);

  const shown = runs.slice(0, LAST);
  const current = shown.find((r) => r.id === currentId) ?? shown[0];

  function start() {
    const id = `R-${2049 + runs.length - RUNS.length}`;
    const started: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
      note: 'Started from the console.',
    };
    setStarting(true);
    setRuns((rs) => [started, ...rs]);
    setCurrentId(id);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((rs) =>
        rs.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1, note: 'Finished.' } : r)),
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
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRuns(RUNS);
              setCurrentId(RUNS[0].id);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="app__runs">
          <Table
            caption={`Last ${shown.length} runs. Choose a row to see its details.`}
            interactive
            select
            cards
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell>Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shown.map((r) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={r.id === currentId}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">
                    {formatStart(r.startedAt)}
                  </TableCell>
                  <TableCell variant="mono" card="meta">
                    {formatDuration(r.durationSec)}
                  </TableCell>
                  <TableCell card="end">
                    <RunStatus state={r.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Layer level={2} as="aside" className="app__detail" aria-label={`Details of ${current.id}`}>
            <h2 className="app__detail-title">{current.id}</h2>
            <RunStatus state={current.state} />
            <p className="app__detail-task">{current.task}</p>
            <KeyValueList wrap>
              <KeyValueItem label="Started" mono>
                {formatStart(current.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>
      </section>
    </main>
  );
}
