import { useState } from 'react';
import {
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
  Text,
} from 'magik-design-system/react';
import { RUNS, STATE_LABEL, formatDuration, formatStarted, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const satisfies Record<RunState, string>;

const LAST_RUNS = RUNS.slice(0, 8);

export function App() {
  const [currentId, setCurrentId] = useState(LAST_RUNS[0].id);
  const current = LAST_RUNS.find((r) => r.id === currentId) ?? LAST_RUNS[0];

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
        <Layer level={1}>
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
            columnWidths={[96, 150, 100, undefined]}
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
              {LAST_RUNS.map((run) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === LAST_RUNS[0].id}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <Status tone={TONE[run.state]}>{STATE_LABEL[run.state]}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Layer>

        <Layer level={2} as="aside" className="app__detail" aria-label={`Details of ${current.id}`}>
          <Text variant="label" as="h2" className="app__detail-title">
            {current.id} · {current.task}
          </Text>
          <Status tone={TONE[current.state]} size="lg">
            {STATE_LABEL[current.state]}
          </Status>
          <KeyValueList wrap>
            <KeyValueItem label="Started" mono>{formatStarted(current.startedAt)}</KeyValueItem>
            <KeyValueItem label="Took" mono>{formatDuration(current.durationSec)}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Note">{current.note}</KeyValueItem>
          </KeyValueList>
        </Layer>
      </section>
    </main>
  );
}
