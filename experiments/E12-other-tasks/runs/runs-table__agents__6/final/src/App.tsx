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
import { RUNS, STATE_LABEL, type Run, type RunState } from './runs-data';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const LIMIT = 8;

function StateLabel({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{STATE_LABEL[state]}</Status>;
}

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const [counter, setCounter] = useState(1049);
  const starting = runs.some((r) => r.id.startsWith('N-') && r.state === 'running');

  function start() {
    const id = `N-${counter}`;
    setCounter((n) => n + 1);
    const run: Run = {
      id,
      startedAt: 'just now',
      duration: '—',
      state: 'running',
      task: 'Manual run',
      executor: 'you',
      note: 'Started from this console.',
    };
    setRuns((list) => [run, ...list].slice(0, LIMIT));
    window.setTimeout(() => {
      setRuns((list) =>
        list.map((r) => (r.id === id ? { ...r, state: 'done', duration: '00:00:01' } : r)),
      );
    }, 1200);
  }

  function reset() {
    setRuns(RUNS);
    setCurrentId(RUNS[0].id);
  }

  const current = runs.find((r) => r.id === currentId) ?? runs[0];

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
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
        </div>

        <div className="app__split">
          <Table
            caption="Last eight runs. Choose a row to see its details."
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
              {runs.map((r) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={r.id === currentId}>
                  <TableCell variant="id">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="meta">{r.startedAt}</TableCell>
                  <TableCell variant="num">{r.duration}</TableCell>
                  <TableCell>
                    <StateLabel state={r.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <section className="app__detail" aria-live="polite" aria-label="Run details">
            <h2 className="app__subtitle">{current.id}</h2>
            <StateLabel state={current.state} />
            <KeyValueList wrap>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {current.duration}
              </KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </section>
        </div>
      </section>
    </main>
  );
}
