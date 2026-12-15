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
  type StatusTone,
} from 'magik-design-system/react';
import { RUNS, formatDuration, formatStart, type RunState } from './runs';

const STATE: Record<RunState, { tone: StatusTone; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const LAST_EIGHT = RUNS.slice(0, 8);

export function App() {
  const [running, setRunning] = useState(false);
  const [openId, setOpenId] = useState(LAST_EIGHT[0].id);
  const open = LAST_EIGHT.find((r) => r.id === openId) ?? LAST_EIGHT[0];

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
              <Spinner /> Starting
            </span>
          )}
        </div>

        <div className="app__runs">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            select
            onRowSelect={({ row }) => setOpenId(row.dataset.runId ?? LAST_EIGHT[0].id)}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>Run</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell>Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {LAST_EIGHT.map((run, i) => (
                <TableRow key={run.id} data-run-id={run.id} defaultCurrent={i === 0}>
                  <TableCell>
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell>{formatStart(run.startedAt)}</TableCell>
                  <TableCell>{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <aside className="app__details" aria-label={`Details of ${open.id}`}>
            <h2 className="app__subtitle">{open.id}</h2>
            <Status tone={STATE[open.state].tone} size="lg">
              {STATE[open.state].word}
            </Status>
            <KeyValueList wrap>
              <KeyValueItem label="Started" mono>
                {formatStart(open.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(open.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{open.executor}</KeyValueItem>
              <KeyValueItem label="Outcome">{open.note}</KeyValueItem>
            </KeyValueList>
          </aside>
        </div>
      </section>
    </main>
  );
}
