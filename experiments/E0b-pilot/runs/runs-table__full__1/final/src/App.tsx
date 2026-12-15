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
} from 'magik-design-system/react';
import { formatDuration, runs, type Run, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

function stamp(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function App() {
  // Runs started from the button; they go on top of the sample data.
  const [extra, setExtra] = useState<Run[]>([]);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const running = extra.some((r) => r.state === 'running');
  const list = [...extra, ...runs].slice(0, 8);
  const current = list.find((r) => r.id === currentId) ?? list[0];

  function start() {
    const id = `R-${1049 + extra.length}`;
    setExtra((xs) => [
      { id, startedAt: stamp(new Date()), durationSec: null, state: 'running', executor: 'agent · sójka-2', task: 'Manual run' },
      ...xs,
    ]);
    window.setTimeout(() => {
      setExtra((xs) =>
        xs.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)),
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
        <div className="app__split">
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
                <TableHeaderCell variant="mono">Started</TableHeaderCell>
                <TableHeaderCell variant="num">Duration</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">{run.startedAt}</TableCell>
                  <TableCell variant="num" card="meta">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell card="end">
                    <Status tone={TONE[run.state]}>{LABEL[run.state]}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {current && (
            <aside className="app__detail" aria-label={`Details of ${current.id}`}>
              <Status tone={TONE[current.state]} size="lg">{LABEL[current.state]}</Status>
              <KeyValueList wrap>
                <KeyValueItem label="Run" mono>{current.id}</KeyValueItem>
                <KeyValueItem label="Task">{current.task}</KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
                <KeyValueItem label="Duration" mono>{formatDuration(current.durationSec)}</KeyValueItem>
              </KeyValueList>
            </aside>
          )}
        </div>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          <Button variant="ghost" onClick={() => setExtra([])}>
            Reset
          </Button>
        </div>
      </section>
    </main>
  );
}
