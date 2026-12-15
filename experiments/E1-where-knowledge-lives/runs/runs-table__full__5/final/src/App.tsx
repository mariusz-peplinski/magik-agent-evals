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

const tones = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
} as const;

const words: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function App() {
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
          columnWidths={[96, 150, 96, 130]}
          fixed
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
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono">{run.startedAt}</TableCell>
                <TableCell variant="num">{run.duration ?? '–'}</TableCell>
                <TableCell>
                  <Status tone={tones[run.state]}>{words[run.state]}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <aside className="app__detail" aria-label={`Details of ${current.id}`} aria-live="polite">
          <h2 className="app__title">{current.id}</h2>
          <Status tone={tones[current.state]}>{words[current.state]}</Status>
          <KeyValueList wrap>
            <KeyValueItem label="Task">{current.task}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
            <KeyValueItem label="Took" mono>{current.duration ?? '–'}</KeyValueItem>
            <KeyValueItem label="Note">{current.note}</KeyValueItem>
          </KeyValueList>
        </aside>
      </section>
    </main>
  );
}
