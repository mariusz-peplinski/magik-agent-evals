import { useState } from 'react';
import {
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
  type StatusTone,
} from 'magik-design-system/react';
import { lastRuns, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: StatusTone; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const startedFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

function formatStarted(iso: string) {
  return `${startedFmt.format(new Date(iso))} UTC`;
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

export function RunsList() {
  const [selectedId, setSelectedId] = useState(lastRuns[0].id);
  const selected: Run = lastRuns.find((r) => r.id === selectedId) ?? lastRuns[0];

  return (
    <div className="runs">
      <Table
        caption="Last eight runs. Choose a row to see its details."
        interactive
        select
        onRowSelect={({ row }) => setSelectedId(row.dataset.runId ?? lastRuns[0].id)}
      >
        <TableHead>
          <TableRow>
            <TableHeaderCell>Run</TableHeaderCell>
            <TableHeaderCell>Started</TableHeaderCell>
            <TableHeaderCell>Took</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lastRuns.map((run, i) => (
            <TableRow key={run.id} data-run-id={run.id} defaultCurrent={i === 0}>
              <TableCell variant="id">
                <TableRowButton>{run.id}</TableRowButton>
              </TableCell>
              <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
              <TableCell variant="mono">{formatDuration(run.durationSec)}</TableCell>
              <TableCell>
                <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <aside className="runs__details" aria-label={`Details of ${selected.id}`}>
        <h2 className="runs__details-title">{selected.id}</h2>
        <Status tone={STATE[selected.state].tone} size="lg">
          {STATE[selected.state].word}
        </Status>
        <p className="runs__summary">{selected.summary}</p>
        <KeyValueList>
          <KeyValueItem label="Started" mono>
            {formatStarted(selected.startedAt)}
          </KeyValueItem>
          <KeyValueItem label={selected.state === 'running' ? 'So far' : 'Took'} mono>
            {formatDuration(selected.durationSec)}
          </KeyValueItem>
          <KeyValueItem label="Trigger">{selected.trigger}</KeyValueItem>
        </KeyValueList>
      </aside>
    </div>
  );
}
