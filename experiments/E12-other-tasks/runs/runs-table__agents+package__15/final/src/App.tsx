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
import { RUNS, formatDuration, type Run, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const WORD: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

function RunStatus({ state }: { state: RunState }) {
  return <Status tone={TONE[state]}>{WORD[state]}</Status>;
}

export function App() {
  const runs: readonly Run[] = RUNS.slice(0, 8);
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
          cards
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
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">{run.startedAt}</TableCell>
                <TableCell variant="num" card="meta">{formatDuration(run.durationSec)}</TableCell>
                <TableCell card="end">
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Card as="section" aria-live="polite">
          <CardHead>
            <CardTitle as="h2">{current.id}</CardTitle>
            <CardMeta>{current.task}</CardMeta>
          </CardHead>
          <CardBody>
            <KeyValueList wrap>
              <KeyValueItem label="State"><RunStatus state={current.state} /></KeyValueItem>
              <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
              <KeyValueItem label="Took" mono>{formatDuration(current.durationSec)}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </CardBody>
        </Card>
      </section>
    </main>
  );
}
