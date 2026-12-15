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
import { RUNS, STATE_LABEL, formatDuration, type RunState } from './runs-data';

const TONE: Record<RunState, 'run' | 'done' | 'error' | 'wait'> = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
};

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
          fixed
          select
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
          columnWidths={[96, undefined, 112, 120]}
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
            {runs.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === runs[0].id}>
                <TableCell variant="id">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono">{run.startedAt || '–'}</TableCell>
                <TableCell variant="num">{formatDuration(run.seconds)}</TableCell>
                <TableCell>
                  <Status tone={TONE[run.state]}>{STATE_LABEL[run.state]}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Card raised aria-live="polite">
          <CardHead>
            <CardTitle as="h2">{current.id}</CardTitle>
            <Status tone={TONE[current.state]}>{STATE_LABEL[current.state]}</Status>
          </CardHead>
          <CardBody>
            <KeyValueList wrap>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.startedAt || '–'}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.seconds)}
              </KeyValueItem>
              <KeyValueItem label="Note">{current.note}</KeyValueItem>
            </KeyValueList>
          </CardBody>
        </Card>
      </section>
    </main>
  );
}
