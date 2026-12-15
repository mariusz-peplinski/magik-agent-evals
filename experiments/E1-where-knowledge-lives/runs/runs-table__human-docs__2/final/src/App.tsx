import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
  Layer,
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
  Text,
} from 'magik-design-system/react';
import { lastRuns, RUNS, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE[state];
  return <Status tone={tone}>{word}</Status>;
}

function formatStart(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function App() {
  const [runs, setRuns] = useState<Run[]>(RUNS);
  const [running, setRunning] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(() => lastRuns()[0].id);

  const visible = lastRuns(runs);
  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((all) => {
        const next = Number(all[0].id.slice(2)) + 1;
        const run: Run = {
          id: `R-${next}`,
          startedAt: new Date().toISOString(),
          durationSec: 1,
          state: 'done',
          task: 'Manual run',
          executor: 'you',
          note: 'Started from the console.',
        };
        return [run, ...all];
      });
    }, 1200);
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
          <Button variant="ghost" onClick={() => setRuns(RUNS)}>
            Reset
          </Button>
          {running && (
            <span className="app__status">
              <Spinner /> Running
            </span>
          )}
        </div>

        <div className="runs">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            fixed
            columnWidths={[88, undefined, 130, 88]}
            onRowSelect={({ row }) => setSelectedId(row.dataset.id ?? '')}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>Run</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStart(run.startedAt)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Layer level={2} as="aside" aria-label="Run details" className="runs__detail">
            <Text variant="label">Run {selected.id}</Text>
            <RunStatus state={selected.state} />
            <Text variant="ui" as="p" className="runs__task">
              {selected.task}
            </Text>
            <KeyValueList wrap>
              <KeyValueItem label="Started" mono>
                {formatStart(selected.startedAt)}
              </KeyValueItem>
              <KeyValueItem label={selected.state === 'running' ? 'So far' : 'Took'} mono>
                {formatDuration(selected.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
              <KeyValueItem label="Note">{selected.note}</KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>
      </section>
    </main>
  );
}
