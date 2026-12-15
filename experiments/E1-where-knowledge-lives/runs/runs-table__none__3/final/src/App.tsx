import { useState } from 'react';
import {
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
} from 'magik-design-system/react';
import { RUNS, type Run, type RunState } from './runs-data';

const STATE_LABEL: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

function formatStart(iso: string) {
  return dateFmt.format(new Date(iso));
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function RunStatus({ state, size }: { state: RunState; size?: 'md' | 'lg' }) {
  const { tone, word } = STATE_LABEL[state];
  return (
    <Status tone={tone} size={size}>
      {word}
    </Status>
  );
}

export function App() {
  const lastEight = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(lastEight[0].id);
  const current: Run = lastEight.find((r) => r.id === currentId) ?? lastEight[0];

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

      <section className="app__runs">
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          select
          cards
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
            {lastEight.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatStart(run.startedAt)}
                </TableCell>
                <TableCell variant="num" card="meta">
                  {formatDuration(run.durationSec)}
                </TableCell>
                <TableCell card="end">
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <aside className="app__detail" aria-label={`Details of run ${current.id}`} aria-live="polite">
          <h2 className="app__detail-title">
            <span className="app__detail-id">{current.id}</span>
            <RunStatus state={current.state} size="lg" />
          </h2>
          <p className="app__detail-task">{current.task}</p>
          <KeyValueList>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Requested by">{current.requestedBy}</KeyValueItem>
            <KeyValueItem label="Started" mono>
              {formatStart(current.startedAt)}
            </KeyValueItem>
            <KeyValueItem label="Took" mono>
              {formatDuration(current.durationSec)}
            </KeyValueItem>
            <KeyValueItem label="Progress" mono>
              {current.progress}%
            </KeyValueItem>
          </KeyValueList>
        </aside>
      </section>
    </main>
  );
}
