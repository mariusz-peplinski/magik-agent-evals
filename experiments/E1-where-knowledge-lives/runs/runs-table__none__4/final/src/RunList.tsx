import { useState } from 'react';
import {
  Card,
  CardBody,
  CardHead,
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
import { lastRuns, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const startFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

function formatStart(iso: string) {
  return startFmt.format(new Date(iso));
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE[state];
  return <Status tone={tone}>{word}</Status>;
}

function RunDetails({ run }: { run: Run }) {
  return (
    <Card as="section" aria-label={`Details of ${run.id}`}>
      <CardHead>
        <CardTitle>{run.id}</CardTitle>
        <RunStatus state={run.state} />
      </CardHead>
      <CardBody>
        <p>{run.task}</p>
        <KeyValueList wrap>
          <KeyValueItem label="Executor">{run.executor}</KeyValueItem>
          <KeyValueItem label="Started" mono>
            {formatStart(run.startedAt)}
          </KeyValueItem>
          <KeyValueItem label={run.state === 'running' ? 'Elapsed' : 'Took'} mono>
            {formatDuration(run.durationSec)}
          </KeyValueItem>
          <KeyValueItem label="Note">{run.note}</KeyValueItem>
        </KeyValueList>
      </CardBody>
    </Card>
  );
}

export function RunList() {
  const [currentId, setCurrentId] = useState(lastRuns[0].id);
  const current = lastRuns.find((r) => r.id === currentId) ?? lastRuns[0];

  return (
    <div className="runs">
      <Table
        caption="Last eight runs. Choose a row to see its details."
        interactive
        select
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
          {lastRuns.map((run, i) => (
            <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
              <TableCell variant="id">
                <TableRowButton>{run.id}</TableRowButton>
              </TableCell>
              <TableCell variant="mono">{formatStart(run.startedAt)}</TableCell>
              <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
              <TableCell>
                <RunStatus state={run.state} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <RunDetails run={current} />
    </div>
  );
}
