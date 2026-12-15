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
import { formatDuration, lastRuns, STATE_LABEL, type Run, type RunState } from './runs';

const RUNS = lastRuns(8);

const TONE: Record<RunState, 'run' | 'done' | 'error' | 'wait'> = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
};

function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{STATE_LABEL[state]}</Status>;
}

function durationText(run: Run) {
  return run.state === 'waiting' ? '–' : formatDuration(run.durationSeconds);
}

export function App() {
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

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

      <section className="app__body" aria-label="Recent runs">
        <div className="app__list">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            select
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>Run</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{durationText(run)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <aside className="app__details" aria-label={`Details of ${current.id}`} aria-live="polite">
          <h2 className="app__details-title">
            <span className="app__details-id">{current.id}</span> {current.task}
          </h2>
          <RunStatus state={current.state} />
          <KeyValueList wrap>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>
              {current.startedAt}
            </KeyValueItem>
            <KeyValueItem label={current.state === 'running' ? 'Running for' : 'Took'} mono>
              {durationText(current)}
            </KeyValueItem>
            <KeyValueItem label="Note">{current.note}</KeyValueItem>
          </KeyValueList>
        </aside>
      </section>
    </main>
  );
}
