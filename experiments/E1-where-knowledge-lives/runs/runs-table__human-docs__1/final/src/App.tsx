import { useState } from 'react';
import {
  Button,
  KeyValueItem,
  KeyValueList,
  Layer,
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
} from 'magik-design-system/react';
import { RUNS, formatDuration, formatStarted, newRun, type Run, type RunState } from './runs';

const MAX_RUNS = 8;

// Every state is a glyph plus a word, so it reads without colour.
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

export function App() {
  const [runs, setRuns] = useState<Run[]>(RUNS);
  const [selectedId, setSelectedId] = useState(RUNS[0].id);
  const [started, setStarted] = useState(0);
  const [resets, setResets] = useState(0);

  const selected = runs.find((r) => r.id === selectedId) ?? runs[0];
  const busy = runs.some((r) => r.state === 'running' && r.executor === 'you');

  function start() {
    const run = newRun(started + 1);
    setStarted((n) => n + 1);
    setRuns((list) => [run, ...list].slice(0, MAX_RUNS));
    window.setTimeout(() => {
      setRuns((list) =>
        list.map((r) => (r.id === run.id ? { ...r, state: 'done', durationSec: 1 } : r)),
      );
    }, 1200);
  }

  function reset() {
    setRuns(RUNS);
    setSelectedId(RUNS[0].id);
    setStarted(0);
    setResets((n) => n + 1); // remount the table so its first row is current again
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Runs</h1>
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

      <div className="app__actions">
        <Button variant="primary" onClick={start} disabled={busy}>
          Start run
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>

      <div className="runs">
        <Table
          key={resets}
          caption={`The last ${MAX_RUNS} runs. Choose a row to see its details.`}
          interactive
          fixed
          select
          columnWidths={[88, undefined, 112, 88]}
          onRowSelect={({ row }) => {
            const id = (row as HTMLElement).dataset.id;
            if (id) setSelectedId(id);
          }}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell>Started</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
              <TableHeaderCell variant="num">Took</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="meta">{formatStarted(run.startedAt)}</TableCell>
                <TableCell>
                  <RunStatus state={run.state} />
                </TableCell>
                <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Layer level={2} as="aside" aria-label="Run details" className="runs__detail">
          <h2 className="runs__detail-title">{selected.id}</h2>
          <p className="runs__detail-task">{selected.task}</p>
          <RunStatus state={selected.state} />
          <KeyValueList wrap>
            <KeyValueItem label="Started" mono>
              {formatStarted(selected.startedAt)}
            </KeyValueItem>
            <KeyValueItem label="Took" mono>
              {formatDuration(selected.durationSec)}
            </KeyValueItem>
            <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
            <KeyValueItem label="Note">{selected.note}</KeyValueItem>
          </KeyValueList>
        </Layer>
      </div>
    </main>
  );
}
