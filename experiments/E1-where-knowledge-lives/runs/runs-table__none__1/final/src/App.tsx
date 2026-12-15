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
import { lastRuns, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const pad = (n: number) => String(n).padStart(2, '0');

function formatDuration(sec: number, state: RunState) {
  if (state === 'waiting') return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${pad(h)}:${pad(m)}:${pad(sec % 60)}`;
}

function formatStart(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(lastRuns[0].id);
  const current = lastRuns.find((r) => r.id === currentId) ?? lastRuns[0];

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
            fixed
            cards
            select
            columnWidths={[96, undefined, 100, 120]}
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? lastRuns[0].id)}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell variant="mono">Started</TableHeaderCell>
                <TableHeaderCell variant="mono">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lastRuns.map((r, i) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={i === 0}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">{formatStart(r.startedAt)}</TableCell>
                  <TableCell variant="mono" card="meta">{formatDuration(r.durationSec, r.state)}</TableCell>
                  <TableCell card="end">
                    <Status tone={STATE[r.state].tone}>{STATE[r.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Card as="section">
            <CardHead>
              <CardTitle>{current.id}</CardTitle>
              <Status tone={STATE[current.state].tone}>{STATE[current.state].word}</Status>
            </CardHead>
            <CardBody>
              <KeyValueList wrap>
                <KeyValueItem label="Task">{current.task}</KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>{formatStart(current.startedAt)}</KeyValueItem>
                <KeyValueItem label="Took" mono>{formatDuration(current.durationSec, current.state)}</KeyValueItem>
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
