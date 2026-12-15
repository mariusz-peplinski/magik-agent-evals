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

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;

function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{STATE_LABEL[state]}</Status>;
}

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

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

      <section className="app__body">
        <div className="app__actions" aria-live="polite">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          {running ? (
            <span className="app__status">
              <Spinner /> Running
            </span>
          ) : null}
        </div>

        <div className="app__split">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            fixed
            select
            columnWidths={[96, undefined, 80, 130]}
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{run.duration || '–'}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <aside className="app__details" aria-label={'Details of ' + current.id}>
            <h2 className="app__subtitle">{current.id}</h2>
            <RunStatus state={current.state} />
            <KeyValueList wrap>
              <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
              <KeyValueItem label="Took" mono>{current.duration || '–'}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Task">{current.note}</KeyValueItem>
            </KeyValueList>
          </aside>
        </div>
      </section>
    </main>
  );
}
