import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { RUNS, STATE_LABEL, type RunState } from './runs';

const TONE: Record<RunState, 'run' | 'done' | 'error' | 'wait'> = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
};

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = RUNS.find((run) => run.id === currentId) ?? RUNS[0];

  function start() {
    setRunning(true);
    window.setTimeout(() => setRunning(false), 1200);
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

      <section className="app__body" aria-live="polite">
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          {running && (
            <span className="app__status">
              <Spinner /> Running
            </span>
          )}
        </div>

        <div className="app__runs">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            fixed
            cards
            select
            columnWidths={[88, undefined, 96, 120]}
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">{run.id}</TableCell>
                  <TableCell card="title">
                    <TableRowButton>{run.startedAt}</TableRowButton>
                  </TableCell>
                  <TableCell variant="num" card="meta">
                    {run.duration}
                  </TableCell>
                  <TableCell card="end">
                    <Status tone={TONE[run.state]}>{STATE_LABEL[run.state]}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <section className="app__detail" aria-label={`Details of ${current.id}`}>
            <h2 className="app__subtitle">{current.id}</h2>
            <Status tone={TONE[current.state]} size="lg">
              {STATE_LABEL[current.state]}
            </Status>
            <KeyValueList wrap>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started">{current.startedAt}</KeyValueItem>
              <KeyValueItem label="Took" mono>
                {current.duration}
              </KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </section>
        </div>
      </section>
    </main>
  );
}
