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
import { RUNS, STATE_LABEL, formatDuration, formatStart, type Run } from './runs';

const SHOWN = 8;

export function App() {
  const [runs, setRuns] = useState<Run[]>(RUNS);
  const [selectedId, setSelectedId] = useState(RUNS[0].id);
  const [running, setRunning] = useState(false);

  const last = runs.slice(0, SHOWN);
  const selected = runs.find((r) => r.id === selectedId) ?? last[0];

  function start() {
    const id = `RUN-${Number(runs[0].id.slice(4)) + 1}`;
    const run: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'run',
      task: 'Manual run',
      executor: 'you',
    };
    setRunning(true);
    setRuns((r) => [run, ...r]);
    setSelectedId(id);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((r) => r.map((x) => (x.id === id ? { ...x, state: 'done', durationSec: 1 } : x)));
    }, 1200);
  }

  function reset() {
    setRuns(RUNS);
    setSelectedId(RUNS[0].id);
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
          <Layer level={1} as="section" aria-label="Runs">
            <Table
              caption="Last eight runs. Choose a row to see its details."
              interactive
              select
              onRowSelect={({ row }) => setSelectedId(row.dataset.id ?? '')}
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
                {last.map((run) => (
                  <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === selectedId}>
                    <TableCell variant="id">
                      <TableRowButton>{run.id}</TableRowButton>
                    </TableCell>
                    <TableCell variant="mono">{formatStart(run.startedAt)}</TableCell>
                    <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                    <TableCell>
                      <Status tone={run.state}>{STATE_LABEL[run.state]}</Status>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Layer>

          <Layer level={2} as="aside" aria-label="Run details" aria-live="polite" className="app__detail">
            <h2 className="app__detail-title">{selected.id}</h2>
            <div>
              <Status tone={selected.state} size="lg">
                {STATE_LABEL[selected.state]}
              </Status>
            </div>
            <KeyValueList wrap>
              <KeyValueItem label="Task">{selected.task}</KeyValueItem>
              <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {formatStart(selected.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(selected.durationSec)}
              </KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>

        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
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
