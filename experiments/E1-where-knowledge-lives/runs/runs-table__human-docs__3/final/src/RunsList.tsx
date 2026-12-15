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
} from 'magik-design-system/react';
import { lastRuns, type Run, type RunState } from './runs';

// Each state has its own glyph, colour and word (Status adds the glyph).
const STATES: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const startFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatDuration(sec: number | null): string {
  if (sec === null) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATES[state];
  return <Status tone={tone}>{word}</Status>;
}

export function RunsList({ runs = lastRuns.slice(0, 8) }: { runs?: Run[] }) {
  const [currentId, setCurrentId] = useState(runs[0]?.id ?? '');
  const current = runs.find((r) => r.id === currentId);

  return (
    <div className="runs">
      <Table
        caption="Last eight runs. Choose a row to see its details."
        interactive
        select
        fixed
        columnWidths={[88, 120, 80, 120]}
        onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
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
          {runs.map((run, i) => (
            <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
              <TableCell variant="id">
                <TableRowButton>{run.id}</TableRowButton>
              </TableCell>
              <TableCell variant="meta">{startFormat.format(new Date(run.startedAt))}</TableCell>
              <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
              <TableCell>
                <RunStatus state={run.state} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {current && (
        <section className="runs__detail" aria-label={`Details of ${current.id}`}>
          <h2 className="runs__detail-title">{current.id}</h2>
          <KeyValueList wrap>
            <KeyValueItem label="State">
              <RunStatus state={current.state} />
            </KeyValueItem>
            <KeyValueItem label="Task">{current.task}</KeyValueItem>
            <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
            <KeyValueItem label="Started" mono>
              {startFormat.format(new Date(current.startedAt))}
            </KeyValueItem>
            <KeyValueItem label={current.state === 'running' ? 'Running for' : 'Took'} mono>
              {formatDuration(current.durationSec)}
            </KeyValueItem>
            {current.note && <KeyValueItem label="Note">{current.note}</KeyValueItem>}
          </KeyValueList>
        </section>
      )}
    </div>
  );
}
