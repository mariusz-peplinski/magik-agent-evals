import { useState } from 'react';
import {
  Card,
  CardBody,
  CardHead,
  CardMeta,
  CardTitle,
  KeyValueItem,
  KeyValueList,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { formatDuration, RUNS, type RunState } from './runs-data';

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const WORD: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function RunList() {
  const runs = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  return (
    <div className="runs">
      <Table
        caption="Last eight runs. Choose a row to see its details."
        interactive
        select
        onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? runs[0].id)}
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
          {runs.map((run) => (
            <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === runs[0].id}>
              <TableCell variant="id">
                <TableRowButton>{run.id}</TableRowButton>
              </TableCell>
              <TableCell variant="mono">{run.startedAt ?? 'not started'}</TableCell>
              <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
              <TableCell>
                <Status tone={TONE[run.state]}>{WORD[run.state]}</Status>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Card as="section" aria-label={`Details of ${current.id}`}>
        <CardHead>
          <CardTitle as="h2">{current.id}</CardTitle>
          <CardMeta>
            <Status tone={TONE[current.state]}>{WORD[current.state]}</Status>
          </CardMeta>
        </CardHead>
        <CardBody>
          <KeyValueList wrap>
            <KeyValueItem label="Task">{current.task}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>{current.startedAt ?? 'not started'}</KeyValueItem>
            <KeyValueItem label="Took" mono>{formatDuration(current.durationSec)}</KeyValueItem>
            <KeyValueItem label="Note">{current.note}</KeyValueItem>
          </KeyValueList>
        </CardBody>
      </Card>
    </div>
  );
}
