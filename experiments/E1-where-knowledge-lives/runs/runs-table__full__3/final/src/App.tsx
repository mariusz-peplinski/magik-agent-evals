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
import { formatDuration, runs, type RunState } from './runs-data';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const lastEight = runs.slice(0, 8);

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(lastEight[0].id);
  const current = lastEight.find((r) => r.id === currentId) ?? lastEight[0];

  function start() {
    setRunning(true);
    window.setTimeout(() => setRunning(false), 1200);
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

      <section className="app__body" aria-live="polite">
        <div className="app__runs">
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
              {lastEight.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <Status tone={STATUS[run.state].tone}>{STATUS[run.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <section aria-label={`Details of ${current.id}`}>
            <KeyValueList>
              <KeyValueItem label="Run" mono>{current.id}</KeyValueItem>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
              <KeyValueItem label="Took" mono>{formatDuration(current.durationSec)}</KeyValueItem>
              <KeyValueItem label="State">
                <Status tone={STATUS[current.state].tone}>{STATUS[current.state].word}</Status>
              </KeyValueItem>
            </KeyValueList>
          </section>
        </div>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            {running ? 'Starting…' : 'Start run'}
          </Button>
        </div>
      </section>
    </main>
  );
}
