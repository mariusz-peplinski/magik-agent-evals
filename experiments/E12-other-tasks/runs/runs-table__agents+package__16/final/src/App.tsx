import { useState } from 'react';
import {
  Detail,
  DetailGroup,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
  SectionRule,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { RUNS, STATE_LABEL, type Run, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;

function RunStatus({ state, size }: { state: RunState; size?: 'lg' }) {
  return (
    <Status tone={TONE[state]} size={size}>
      {STATE_LABEL[state]}
    </Status>
  );
}

export function App() {
  const runs = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current: Run = runs.find((r) => r.id === currentId) ?? runs[0];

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
              <TableHeaderCell variant="mono">Started</TableHeaderCell>
              <TableHeaderCell variant="mono">Took</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {run.started}
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {run.duration ?? '—'}
                </TableCell>
                <TableCell card="end">
                  <RunStatus state={run.state} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Detail
          aria-label="Run details"
          itemId={current.id}
          title={current.task}
          titleAs="h2"
          badges={<RunStatus state={current.state} size="lg" />}
        >
          <DetailGroup>
            <SectionRule sub level={5}>
              Details
            </SectionRule>
            <KeyValueList>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>
                {current.started}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {current.duration ?? 'not finished'}
              </KeyValueItem>
            </KeyValueList>
          </DetailGroup>
        </Detail>
      </section>
    </main>
  );
}
