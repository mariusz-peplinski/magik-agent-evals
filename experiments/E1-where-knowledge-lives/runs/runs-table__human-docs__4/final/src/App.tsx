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
} from 'magik-design-system/react';
import { RUNS, type RunState } from './runs';

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const startedFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

function formatStarted(iso: string) {
  return `${startedFormat.format(new Date(iso))} UTC`;
}

function formatDuration(sec: number | null) {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATUS[state];
  return <Status tone={tone}>{word}</Status>;
}

export function App() {
  const runs = RUNS.slice(0, 8);
  const [selectedId, setSelectedId] = useState(runs[0].id);
  const selected = runs.find((r) => r.id === selectedId) ?? runs[0];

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
        <div className="app__runs">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            fixed
            cards
            select
            columnWidths={[96, undefined, 112, 120]}
            onRowSelect={({ row }) => setSelectedId(row.dataset.id ?? runs[0].id)}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell>Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {runs.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">{run.id}</TableCell>
                  <TableCell card="title">
                    <TableRowButton>{formatStarted(run.startedAt)}</TableRowButton>
                  </TableCell>
                  <TableCell variant="meta" card="meta">
                    {formatDuration(run.durationSec)}
                  </TableCell>
                  <TableCell card="meta">
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Layer level={2} as="aside" aria-label="Run details" className="app__detail">
          <h2 className="app__detail-title">{selected.id}</h2>
          <KeyValueList>
            <KeyValueItem label="State">
              <RunStatus state={selected.state} />
            </KeyValueItem>
            <KeyValueItem label="Started">{formatStarted(selected.startedAt)}</KeyValueItem>
            <KeyValueItem label="Took" mono>
              {formatDuration(selected.durationSec)}
            </KeyValueItem>
          </KeyValueList>
        </Layer>
      </section>
    </main>
  );
}
