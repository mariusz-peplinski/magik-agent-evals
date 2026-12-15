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
  SectionRule,
  Spinner,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { formatDuration, formatStart, lastRuns, type RunState } from './runs';

const STATES: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

const runs = lastRuns(8);

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    setRunning(true);
    window.setTimeout(() => setRunning(false), 1200);
  }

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
        <div className="app__split">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            cards
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? runs[0].id)}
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
              {runs.map((r, i) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={i === 0}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">{formatStart(r.startedAt)}</TableCell>
                  <TableCell variant="mono" card="meta">{formatDuration(r.durationSec)}</TableCell>
                  <TableCell card="end">
                    <Status tone={STATES[r.state].tone}>{STATES[r.state].word}</Status>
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
            badges={
              <Status tone={STATES[current.state].tone} size="lg">
                {STATES[current.state].word}
              </Status>
            }
          >
            <DetailGroup>
              <SectionRule sub level={5}>Details</SectionRule>
              <KeyValueList>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>{formatStart(current.startedAt)}</KeyValueItem>
                <KeyValueItem label="Took" mono>{formatDuration(current.durationSec)}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        </div>

        <div className="app__actions" aria-live="polite">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          {running && (
            <span className="app__status">
              <Spinner /> Running
            </span>
          )}
        </div>
      </section>
    </main>
  );
}
