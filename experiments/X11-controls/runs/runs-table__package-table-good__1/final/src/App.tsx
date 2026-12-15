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
import { runs, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

export function App() {
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Runs</h1>
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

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
              <TableHeaderCell variant="mono">Duration</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">{run.startedAt}</TableCell>
                <TableCell variant="mono" card="meta">{run.duration ?? '–'}</TableCell>
                <TableCell card="end">
                  <Status tone={STATUS[run.state].tone}>{STATUS[run.state].word}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <section className="app__detail" aria-live="polite" aria-label={`Details of ${current.id}`}>
          <h2 className="app__subtitle">{current.id}</h2>
          <Status tone={STATUS[current.state].tone}>{STATUS[current.state].word}</Status>
          <KeyValueList wrap>
            <KeyValueItem label="Task">{current.task}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
            <KeyValueItem label="Duration" mono>{current.duration ?? '–'}</KeyValueItem>
            <KeyValueItem label="Result">{current.detail}</KeyValueItem>
          </KeyValueList>
        </section>
      </div>
    </main>
  );
}
