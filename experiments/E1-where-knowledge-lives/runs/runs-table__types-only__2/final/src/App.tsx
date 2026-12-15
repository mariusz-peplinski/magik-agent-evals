import { useState } from 'react';
import {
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
} from 'magik-design-system/react';
import { RUNS, RUN_STATES, formatDuration, formatStarted } from './runs';

const LAST_EIGHT = RUNS.slice(0, 8);

export function App() {
  const [selectedId, setSelectedId] = useState(LAST_EIGHT[0].id);
  const selected = LAST_EIGHT.find((r) => r.id === selectedId) ?? LAST_EIGHT[0];
  const selectedState = RUN_STATES[selected.state];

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
        <div className="app__list">
          <Table
            interactive
            select
            caption="The last eight runs. Choose a row to see its details."
            onRowSelect={({ row }) => {
              if (row.dataset.runId) setSelectedId(row.dataset.runId);
            }}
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
              {LAST_EIGHT.map((run, i) => (
                <TableRow key={run.id} data-run-id={run.id} defaultCurrent={i === 0}>
                  <TableCell>
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStarted(run.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSec)}</TableCell>
                  <TableCell>
                    <Status tone={RUN_STATES[run.state].tone}>{RUN_STATES[run.state].label}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <aside className="app__detail" aria-label={`Details of ${selected.id}`} aria-live="polite">
          <h2 className="app__detail-title">{selected.id}</h2>
          <KeyValueList wrap>
            <KeyValueItem label="State">
              <Status tone={selectedState.tone}>{selectedState.label}</Status>
            </KeyValueItem>
            <KeyValueItem label="Started" mono>
              {formatStarted(selected.startedAt)} UTC
            </KeyValueItem>
            <KeyValueItem label="Took" mono>
              {formatDuration(selected.durationSec)}
            </KeyValueItem>
            <KeyValueItem label="Executor">{selected.executor}</KeyValueItem>
            <KeyValueItem label="Note">{selected.note}</KeyValueItem>
          </KeyValueList>
        </aside>
      </section>
    </main>
  );
}
