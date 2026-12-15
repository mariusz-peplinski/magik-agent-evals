import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { RunStatus } from './RunStatus';
import { RUNS } from './runs-data';

export function App() {
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const [running, setRunning] = useState(false);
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
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          <span className="app__status" aria-live="polite">
            {running ? (
              <>
                <Spinner /> Running
              </>
            ) : null}
          </span>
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
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{run.duration}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <aside className="app__detail" aria-label={`Details of ${current.id}`}>
            <h2 className="app__title">{current.id}</h2>
            <RunStatus state={current.state} />
            <KeyValueList wrap>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {current.duration}
              </KeyValueItem>
            </KeyValueList>
          </aside>
        </div>
      </section>
    </main>
  );
}
