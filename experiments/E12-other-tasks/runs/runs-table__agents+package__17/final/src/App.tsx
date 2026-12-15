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
  Text,
} from 'magik-design-system/react';
import { RUNS, VISIBLE_RUNS, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const STARTED = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

function formatStarted(iso: string) {
  return STARTED.format(new Date(iso));
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const [starting, setStarting] = useState(false);

  const shown = runs.slice(0, VISIBLE_RUNS);
  const current = shown.find((r) => r.id === currentId) ?? shown[0];

  function start() {
    const id = `RUN-${Number(runs[0].id.slice(4)) + 1}`;
    const fresh: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: null,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
      note: 'Started from this page.',
    };
    setStarting(true);
    setRuns((all) => [fresh, ...all]);
    setCurrentId(id);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((all) =>
        all.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1, note: 'Finished.' } : r)),
      );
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
              setRuns(RUNS);
              setCurrentId(RUNS[0].id);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="app__split">
          <Layer level={1} as="section">
            <Table
              caption={`Last ${VISIBLE_RUNS} runs. Choose a row to see its details.`}
              interactive
              select
              onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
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
                {shown.map((run) => (
                  <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === current.id}>
                    <TableCell variant="id">
                      <TableRowButton>{run.id}</TableRowButton>
                    </TableCell>
                    <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
                    <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                    <TableCell>
                      <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Layer>

          <Layer level={2} as="aside" className="app__detail" aria-live="polite">
            <Text variant="label">Run details</Text>
            <Text variant="ui" as="p" className="app__detail-title">
              {current.id} · {current.task}
            </Text>
            <Status tone={STATE[current.state].tone} size="lg">
              {STATE[current.state].word}
            </Status>
            <KeyValueList wrap>
              <KeyValueItem label="Started" mono>
                {formatStarted(current.startedAt)}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </Layer>
        </div>
      </section>
    </main>
  );
}
