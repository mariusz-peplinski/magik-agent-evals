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
import { lastRuns, type Run, type RunState } from './runs-data';

const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

const STATE_TONE = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
} as const;

function RunStatus({ state, size }: { state: RunState; size?: 'md' | 'lg' }) {
  return (
    <Status tone={STATE_TONE[state]} size={size}>
      {STATE_LABEL[state]}
    </Status>
  );
}

function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min ${s} s`;
  return `${s} s`;
}

function formatStart(startedAt: string): string {
  const [date, time] = startedAt.split(' ');
  return date === todayKey() ? `today, ${time}` : `${date.slice(8)}.${date.slice(5, 7)}, ${time}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

function todayKey(): string {
  // The sample data is anchored on 2026-12-14.
  return '2026-12-14';
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(lastRuns);
  const [currentId, setCurrentId] = useState(lastRuns[0].id);
  const [starting, setStarting] = useState(false);

  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    const id = 'RUN-' + (Number(runs[0].id.slice(4)) + 1);
    const now = new Date();
    const date = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
    const fresh: Run = {
      id,
      startedAt: date + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()),
      durationSec: 0,
      state: 'running',
      task: 'Manual run',
      executor: 'agent · sójka-2',
    };
    setStarting(true);
    setRuns((list) => [fresh, ...list].slice(0, 8));
    window.setTimeout(() => {
      setStarting(false);
      setRuns((list) =>
        list.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)),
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
          <Button variant="primary" size="sm" onClick={start} disabled={starting}>
            Start run
          </Button>
        }
        foot={<span>Last {runs.length} runs</span>}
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
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          select
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell variant="mono">Started</TableHeaderCell>
              <TableHeaderCell variant="num">Took</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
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
      </Window>
    </main>
  );
}
