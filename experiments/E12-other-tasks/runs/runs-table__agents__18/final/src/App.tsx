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
} from 'magik-design-system/react';
import { RECENT_RUNS, type Run, type RunState } from './runs';

const MAX_RUNS = 8;

const STATE_TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const STATE_LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

function formatStart(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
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

function RunStatus({ state, size }: { state: RunState; size?: 'md' | 'lg' }) {
  return (
    <Status tone={STATE_TONE[state]} size={size}>
      {STATE_LABEL[state]}
    </Status>
  );
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RECENT_RUNS.slice(0, MAX_RUNS));
  const [currentId, setCurrentId] = useState(RECENT_RUNS[0].id);
  const [starting, setStarting] = useState(false);

  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    setStarting(true);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((list) => {
        const next = Number(list[0].id.replace('RUN-', '')) + 1;
        const run: Run = {
          id: `RUN-${next}`,
          startedAt: new Date().toISOString(),
          durationSec: 1,
          state: 'done',
          task: 'Manual run',
          executor: 'you',
        };
        return [run, ...list].slice(0, MAX_RUNS);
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

      <div className="app__actions">
        <Button variant="primary" onClick={start} disabled={starting}>
          {starting ? 'Starting…' : 'Start run'}
        </Button>
        <Button variant="ghost" onClick={() => setRuns(RECENT_RUNS.slice(0, MAX_RUNS))}>
          Reset
        </Button>
      </div>

      <section className="app__body">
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
            {runs.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === currentId}>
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

        {current && (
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
        )}
      </section>
    </main>
  );
}
