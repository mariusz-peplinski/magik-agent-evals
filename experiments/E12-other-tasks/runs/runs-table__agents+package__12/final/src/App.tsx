import { useState } from 'react';
import {
  Card,
  CardBody,
  CardHead,
  CardMeta,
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
import { RUNS, formatDuration, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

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

      <section className="app__body">
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          select
          cards
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
            {RUNS.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {run.startedAt}
                </TableCell>
                <TableCell variant="num" card="meta">
                  {formatDuration(run.durationSec)}
                </TableCell>
                <TableCell card="end">
                  <Status tone={STATUS[run.state].tone}>{STATUS[run.state].word}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Card aria-live="polite">
          <CardHead>
            <CardTitle as="h2">{current.id}</CardTitle>
            <CardMeta mono>{current.startedAt}</CardMeta>
          </CardHead>
          <CardBody>
            <KeyValueList wrap>
              <KeyValueItem label="State">
                <Status tone={STATUS[current.state].tone} plain>
                  {STATUS[current.state].word}
                </Status>
              </KeyValueItem>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Duration" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
            </KeyValueList>
          </CardBody>
        </Card>
      </section>
    </main>
  );
}
