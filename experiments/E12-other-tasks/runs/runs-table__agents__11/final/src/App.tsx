import { useState } from 'react';
import {
  Button,
  Detail,
  DetailGroup,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
  SectionRule,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
  Window,
} from 'magik-design-system/react';
import { RUNS, type Run, type RunState } from './runs';

const LAST = 8;

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const started = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatStart(iso: string) {
  return started.format(new Date(iso));
}

function formatDuration(sec: number, state: RunState) {
  if (state === 'waiting') return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? m + ' min ' + s + ' s' : s + ' s';
}

function RunStatus({ state, size }: { state: RunState; size?: 'lg' }) {
  const { tone, word } = STATUS[state];
  return (
    <Status tone={tone} size={size}>
      {word}
    </Status>
  );
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const starting = runs.some((r) => r.note === 'Just started.');

  const visible = runs.slice(0, LAST);
  const current = visible.find((r) => r.id === currentId) ?? visible[0];

  function start() {
    const id = 'RUN-' + (Number(runs[0].id.slice(4)) + 1);
    const run: Run = {
      id,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      state: 'running',
      task: 'Manual run',
      executor: 'you',
      note: 'Just started.',
    };
    setRuns((all) => [run, ...all]);
    setCurrentId(id);
    window.setTimeout(() => {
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

      <Window
        top={
          <>
            <span>Last {LAST} runs</span>
            <span className="app__actions">
              <Button variant="ghost" onClick={() => setRuns(RUNS)} disabled={starting}>
                Reset
              </Button>
              <Button variant="primary" onClick={start} disabled={starting}>
                Start run
              </Button>
            </span>
          </>
        }
        foot={<span>{visible.length} runs shown</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={current.id}
            title={current.task}
            titleAs="h2"
            badges={<RunStatus state={current.state} size="lg" />}
          >
            <DetailGroup>
              <SectionRule sub level={5}>
                Details
              </SectionRule>
              <KeyValueList>
                <KeyValueItem label="Started" mono>
                  {formatStart(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Duration" mono>
                  {formatDuration(current.durationSec, current.state)}
                </KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          cards
          select
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell variant="mono">Started</TableHeaderCell>
              <TableHeaderCell variant="mono">Duration</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === current.id}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatStart(run.startedAt)}
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatDuration(run.durationSec, run.state)}
                </TableCell>
                <TableCell card="end">
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
