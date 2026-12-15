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
import { RUNS, formatDuration, formatStart, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function RunStatus({ state, size }: { state: RunState; size?: 'lg' }) {
  const { tone, word } = STATUS[state];
  return (
    <Status tone={tone} size={size}>
      {word}
    </Status>
  );
}

export function App() {
  const runs = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(runs[0].id);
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
                <TableCell variant="num">{formatDuration(run.seconds)}</TableCell>
                <TableCell>
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Layer level={2} as="aside" aria-label="Run details" className="app__detail">
          <h2 className="app__detail-title">{current.id}</h2>
          <div>
            <RunStatus state={current.state} size="lg" />
          </div>
          <KeyValueList wrap>
            <KeyValueItem label="Task">{current.task}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>
              {formatStart(current.startedAt)}
            </KeyValueItem>
            <KeyValueItem label="Took" mono>
              {formatDuration(current.seconds)}
            </KeyValueItem>
          </KeyValueList>
          <div>
            <Button variant="primary">Open log</Button>
          </div>
        </Layer>
      </section>
    </main>
  );
}
