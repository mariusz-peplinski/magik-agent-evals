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
import { runs, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: StatusTone; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

function formatStart(iso: string) {
  return `${dateFormat.format(new Date(iso))} UTC`;
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s}s` : `${m}m ${String(s).padStart(2, '0')}s`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE[state];
  return <Status tone={tone}>{word}</Status>;
}

function RunDetails({ run }: { run: Run }) {
  return (
    <aside className="app__details" aria-label={`Details of ${run.id}`}>
      <h2 className="app__details-title">{run.id}</h2>
      <RunStatus state={run.state} />
      <KeyValueList wrap>
        <KeyValueItem label="Started" mono>
          {formatStart(run.startedAt)}
        </KeyValueItem>
        <KeyValueItem label={run.state === 'running' ? 'Elapsed' : 'Duration'} mono>
          {formatDuration(run.durationSec)}
        </KeyValueItem>
        <KeyValueItem label="Executor">{run.executor}</KeyValueItem>
        <KeyValueItem label="Note">{run.note}</KeyValueItem>
      </KeyValueList>
    </aside>
  );
}

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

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
            {running && (
              <>
                <Spinner /> Running
              </>
            )}
          </span>
        </div>

        <div className="app__runs">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            select
            fixed
            columnWidths={[undefined, 150, 90, 120]}
            onRowSelect={({ row }) => {
              if (row.dataset.runId) setCurrentId(row.dataset.runId);
            }}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>Run</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {runs.map((run, i) => (
                <TableRow key={run.id} data-run-id={run.id} defaultCurrent={i === 0}>
                  <TableCell>
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStart(run.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <RunDetails run={current} />
        </div>
      </section>
    </main>
  );
}
