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
import { RUNS, formatDuration, type RunState } from './runs';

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
  const currentStatus = STATUS[current.state];

  return (
    <Window
      top={
        <>
          <h1 className="app__title">Runs</h1>
          <Button variant="primary" size="sm">
            Start run
          </Button>
        </>
      }
      foot={<span>Last {LAST_EIGHT.length} runs</span>}
      detail={
        <Detail
          aria-label="Run details"
          itemId={current.id}
          title={current.task}
          titleAs="h2"
          badges={
            <Status tone={currentStatus.tone} size="lg">
              {currentStatus.word}
            </Status>
          }
        >
          <DetailGroup>
            <SectionRule sub level={5}>
              Details
            </SectionRule>
            <KeyValueList>
              <KeyValueItem label="Started" mono>
                {current.startedAt ?? 'not started'}
              </KeyValueItem>
              <KeyValueItem label="Took" mono>
                {formatDuration(current.durationSec)}
              </KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            </KeyValueList>
          </DetailGroup>
        </Detail>
      }
    >
      <Table
        caption="Last eight runs. Choose a row to see its details."
        interactive
        select
        cards
        onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? LAST_EIGHT[0].id)}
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
          {LAST_EIGHT.map((run, i) => (
            <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
              <TableCell card="title">
                <TableRowButton>{run.id}</TableRowButton>
              </TableCell>
              <TableCell variant="mono" card="meta">
                {run.startedAt ?? '—'}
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
    </Window>
  );
}
