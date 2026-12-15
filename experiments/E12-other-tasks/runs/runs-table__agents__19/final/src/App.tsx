import { useState } from 'react';
import {
  Button,
  Detail,
  DetailGroup,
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
  Window,
} from 'magik-design-system/react';
import { LAST_RUNS, STATE_LABEL, formatDuration, formatStarted, type Run, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;

function RunStatus({ state, size }: { state: RunState; size?: 'lg' }) {
  return (
    <Status tone={TONE[state]} size={size}>
      {STATE_LABEL[state]}
    </Status>
  );
}

function RunDetail({ run }: { run: Run }) {
  return (
    <Detail
      aria-label="Run details"
      itemId={run.id}
      title={run.task}
      titleAs="h2"
      badges={<RunStatus state={run.state} size="lg" />}
    >
      <DetailGroup>
        <KeyValueList>
          <KeyValueItem label="Started" mono>
            {formatStarted(run.startedAt)}
          </KeyValueItem>
          <KeyValueItem label={run.state === 'running' ? 'Running for' : 'Took'} mono>
            {formatDuration(run.durationSec)}
          </KeyValueItem>
          <KeyValueItem label="Executor">{run.executor}</KeyValueItem>
          <KeyValueItem label="Note">{run.note}</KeyValueItem>
        </KeyValueList>
      </DetailGroup>
    </Detail>
  );
}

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

      <section className="app__body" aria-label="Last runs">
        <Window
          top={
            <Button variant="primary" size="sm">
              Start run
            </Button>
          }
          foot={<span>Last {LAST_RUNS.length} runs</span>}
          detail={<RunDetail run={current} />}
        >
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            cards
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? LAST_RUNS[0].id)}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell variant="mono">ID</TableHeaderCell>
                <TableHeaderCell variant="mono">Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {LAST_RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">
                    {formatStarted(run.startedAt)}
                  </TableCell>
                  <TableCell variant="num" card="meta">
                    {formatDuration(run.durationSec)}
                  </TableCell>
                  <TableCell card="end">
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Window>
      </section>
    </main>
  );
}
