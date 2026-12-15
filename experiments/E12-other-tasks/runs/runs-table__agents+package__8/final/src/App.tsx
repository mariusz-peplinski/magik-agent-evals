import { useState } from 'react';
import {
  Card,
  CardBody,
  CardHead,
  CardTitle,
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
import { RUNS, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const LAST_EIGHT = RUNS.slice(0, 8);

export function App() {
  const [currentId, setCurrentId] = useState(LAST_EIGHT[0].id);
  const current = LAST_EIGHT.find((r) => r.id === currentId) ?? LAST_EIGHT[0];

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
        <div className="app__list">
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
                <TableHeaderCell variant="mono">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {LAST_EIGHT.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.started || '—'}</TableCell>
                  <TableCell variant="mono">{run.duration || '—'}</TableCell>
                  <TableCell>
                    <Status tone={STATUS[run.state].tone}>{STATUS[run.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <aside aria-label="Run details" aria-live="polite">
          <Card>
            <CardHead>
              <CardTitle as="h2">{current.id}</CardTitle>
              <Status tone={STATUS[current.state].tone}>{STATUS[current.state].word}</Status>
            </CardHead>
            <CardBody>
              <KeyValueList wrap>
                <KeyValueItem label="Task">{current.note}</KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>
                  {current.started || 'not yet'}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {current.duration || '—'}
                </KeyValueItem>
              </KeyValueList>
            </CardBody>
          </Card>
        </aside>
      </section>
    </main>
  );
}
