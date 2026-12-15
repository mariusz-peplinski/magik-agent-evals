import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardMeta,
  CardTitle,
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
import { sampleRuns, type Run, type RunState } from './runs';

const VISIBLE_RUNS = 8;

const STATE_VIEW: Record<RunState, { tone: StatusTone; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function formatStart(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE_VIEW[state];
  return <Status tone={tone}>{word}</Status>;
}

export function App() {
  const [runs, setRuns] = useState<Run[]>(sampleRuns);
  const [selectedId, setSelectedId] = useState(sampleRuns[0].id);
  const [starting, setStarting] = useState(false);

  const visible = runs.slice(0, VISIBLE_RUNS);
  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];

  function start() {
    const id = `run-${1049 + runs.length - sampleRuns.length}`;
    const run: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'running',
      executor: 'worker-1',
      note: 'Started from the console.',
    };
    setStarting(true);
    setRuns((list) => [run, ...list]);
    window.setTimeout(() => {
      setRuns((list) =>
        list.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1, note: 'Finished with no warnings.' } : r)),
      );
      setStarting(false);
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

      <section className="app__body">
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRuns(sampleRuns);
              setSelectedId(sampleRuns[0].id);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="app__runs">
          <Table
            caption={`Last ${VISIBLE_RUNS} runs. Choose a row to see its details.`}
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
                <TableHeaderCell variant="mono">Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((run, i) => (
                <TableRow key={run.id} data-run-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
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

          {selected && (
            <Card aria-live="polite">
              <CardHead>
                <CardTitle>{selected.id}</CardTitle>
                <CardMeta mono>{formatStart(selected.startedAt)}</CardMeta>
              </CardHead>
              <CardBody>
                <KeyValueList wrap>
                  <KeyValueItem label="State">
                    <RunStatus state={selected.state} />
                  </KeyValueItem>
                  <KeyValueItem label="Started" mono>
                    {formatStart(selected.startedAt)}
                  </KeyValueItem>
                  <KeyValueItem label="Took" mono>
                    {formatDuration(selected.durationSec)}
                  </KeyValueItem>
                  <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
                  <KeyValueItem label="Note">{selected.note}</KeyValueItem>
                </KeyValueList>
              </CardBody>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}
