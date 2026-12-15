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
import { runs, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; label: string }> = {
  running: { tone: 'run', label: 'Running' },
  done: { tone: 'done', label: 'Done' },
  failed: { tone: 'error', label: 'Failed' },
  waiting: { tone: 'wait', label: 'Waiting' },
};

export function App() {
  const [current, setCurrent] = useState(runs[0].id);
  const [running, setRunning] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => setRunning(false), 1200);
  }

  const selected = runs.find((r) => r.id === current);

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
        <div className="app__runs">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            fixed
            columnWidths={[96, undefined, 96, 120]}
            onRowSelect={({ row }) => setCurrent(row.dataset.id ?? '')}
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
              {runs.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{run.duration}</TableCell>
                  <TableCell>
                    <Status tone={STATUS[run.state].tone}>{STATUS[run.state].label}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {selected && (
            <aside className="app__detail" aria-label={`Details of ${selected.id}`}>
              <h2 className="app__title">{selected.id}</h2>
              <KeyValueList wrap>
                <KeyValueItem label="Task">{selected.task}</KeyValueItem>
                <KeyValueItem label="State">{STATUS[selected.state].label}</KeyValueItem>
                <KeyValueItem label="Started" mono>
                  {selected.startedAt}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {selected.duration}
                </KeyValueItem>
                <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
                <KeyValueItem label="Note">{selected.note}</KeyValueItem>
              </KeyValueList>
            </aside>
          )}
        </div>
        {running && (
          <p className="app__status">
            <Spinner /> Running
          </p>
        )}
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
        </div>
      </section>
    </main>
  );
}
