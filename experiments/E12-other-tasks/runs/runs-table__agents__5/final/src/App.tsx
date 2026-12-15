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
import { runs, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

const lastRuns = runs.slice(0, 8);

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(lastRuns[0]?.id ?? '');
  const current = lastRuns.find((r) => r.id === currentId);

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
              {lastRuns.map((r, i) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{r.startedAt}</TableCell>
                  <TableCell variant="num">{r.duration}</TableCell>
                  <TableCell>
                    <Status tone={TONE[r.state]}>{LABEL[r.state]}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {current && (
            <Card as="section" aria-label={`Details of ${current.id}`}>
              <CardHead>
                <CardTitle>{current.id}</CardTitle>
                <Status tone={TONE[current.state]}>{LABEL[current.state]}</Status>
              </CardHead>
              <CardBody>
                <KeyValueList wrap>
                  <KeyValueItem label="Started" mono>
                    {current.startedAt}
                  </KeyValueItem>
                  <KeyValueItem label="Took" mono>
                    {current.duration}
                  </KeyValueItem>
                  <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                  <KeyValueItem label="Note">{current.note}</KeyValueItem>
                </KeyValueList>
              </CardBody>
            </Card>
          )}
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
