import { useState } from 'react';
import {
  Button,
  Detail,
  DetailGroup,
  KeyValueItem,
  KeyValueList,
  SectionRule,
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
import { LABEL, RUNS, formatDuration, formatStarted, type RunState } from './runs';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const satisfies Record<RunState, string>;

export function App() {
  const runs = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  return (
    <main className="app">
      <Window
        top={
          <>
            <h1 className="app__title">Runs</h1>
            <Button variant="primary" size="sm">
              Start run
            </Button>
          </>
        }
        foot={<span>Last {runs.length} runs</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={current.id}
            title={current.task}
            titleAs="h2"
            badges={
              <Status tone={TONE[current.state]} size="lg">
                {LABEL[current.state]}
              </Status>
            }
          >
            <DetailGroup>
              <SectionRule sub level={5}>
                Details
              </SectionRule>
              <KeyValueList>
                <KeyValueItem label="Started" mono>
                  {formatStarted(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="The last eight runs. Choose a row to see its details."
          interactive
          cards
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
            {runs.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === runs[0].id}>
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
                  <Status tone={TONE[run.state]}>{LABEL[run.state]}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
