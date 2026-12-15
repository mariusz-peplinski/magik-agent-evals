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

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const satisfies Record<
  RunState,
  string
>;

export function App() {
  const [selectedId, setSelectedId] = useState(RUNS[0].id);
  const [running, setRunning] = useState(false);
  const selected = RUNS.find((r) => r.id === selectedId) ?? RUNS[0];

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
        {running && (
          <p className="app__status">
            <Spinner /> Running
          </p>
        )}
        <div className="app__split">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            onRowSelect={({ row }) => setSelectedId(row.dataset.id ?? RUNS[0].id)}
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
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.started}</TableCell>
                  <TableCell variant="num">{run.duration}</TableCell>
                  <TableCell>
                    <Status tone={TONE[run.state]}>{STATE_LABEL[run.state]}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Card as="section" aria-label={`Details of ${selected.id}`}>
            <CardHead>
              <CardTitle>{selected.id}</CardTitle>
              <Status tone={TONE[selected.state]}>{STATE_LABEL[selected.state]}</Status>
            </CardHead>
            <CardBody>
              <KeyValueList wrap>
                <KeyValueItem label="Task">{selected.task}</KeyValueItem>
                <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>
                  {selected.started}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {selected.duration}
                </KeyValueItem>
              </KeyValueList>
            </CardBody>
          </Card>
        </div>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
        </div>
      </section>
    </main>
  );
}
