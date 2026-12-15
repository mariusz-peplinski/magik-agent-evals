import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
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
  type StatusTone,
} from 'magik-design-system/react';
import { RUN_LIMIT, SAMPLE_RUNS, STATE_LABEL, type Run, type RunState } from './runs';

const TONE: Record<RunState, StatusTone> = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
};

const startedFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatStarted(iso: string) {
  return startedFmt.format(new Date(iso));
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{STATE_LABEL[state]}</Status>;
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(SAMPLE_RUNS.slice(0, RUN_LIMIT));
  const [selectedId, setSelectedId] = useState(SAMPLE_RUNS[0].id);
  const [starting, setStarting] = useState(false);
  const selected = runs.find((r) => r.id === selectedId) ?? runs[0];

  function start() {
    const id = `run-${1049 + Math.floor(Math.random() * 1000)}`;
    const run: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'running',
      note: 'Started from this page.',
    };
    setStarting(true);
    setRuns((prev) => [run, ...prev].slice(0, RUN_LIMIT));
    setSelectedId(id);
    window.setTimeout(() => {
      setRuns((prev) =>
        prev.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1, note: 'Finished.' } : r)),
      );
      setStarting(false);
    }, 1200);
  }

  function reset() {
    setRuns(SAMPLE_RUNS.slice(0, RUN_LIMIT));
    setSelectedId(SAMPLE_RUNS[0].id);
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
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button variant="ghost" onClick={reset} disabled={starting}>
            Reset
          </Button>
        </div>

        <div className="app__runs">
          <Table
            caption={`The last ${RUN_LIMIT} runs. Choose a row to see its details.`}
            interactive
            select
            onRowSelect={({ row }) => {
              const id = row.dataset.runId;
              if (id) setSelectedId(id);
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
              {runs.map((run) => (
                <TableRow
                  key={run.id}
                  data-run-id={run.id}
                  aria-current={run.id === selected.id ? 'true' : undefined}
                >
                  <TableCell>
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <aside className="app__details" aria-label="Run details" aria-live="polite">
            <h2 className="app__details-title">{selected.id}</h2>
            <KeyValueList wrap>
              <KeyValueItem label="State">
                <RunStatus state={selected.state} />
              </KeyValueItem>
              <KeyValueItem label="Started" mono>
                {formatStarted(selected.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(selected.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Note">{selected.note}</KeyValueItem>
            </KeyValueList>
          </aside>
        </div>
      </section>
    </main>
  );
}
