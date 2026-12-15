import { useState } from 'react';
import {
  Button,
  Detail,
  DetailGroup,
  DetailNote,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
  SectionRule,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { RUNS, formatDuration, formatStart, type Run, type RunState } from './runs';

const LAST = 8;

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

export function App() {
  const [runs, setRuns] = useState<readonly Run[]>(RUNS);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const [starting, setStarting] = useState(false);

  const shown = runs.slice(0, LAST);
  const current = shown.find((r) => r.id === currentId) ?? shown[0];

  function start() {
    const id = `RN-${2049 + runs.length - RUNS.length}`;
    const run: Run = {
      id,
      task: 'Manual run',
      executor: 'you',
      startedAt: new Date().toISOString(),
      durationSec: null,
      state: 'running',
      note: 'Started by hand.',
    };
    setStarting(true);
    setRuns((all) => [run, ...all]);
    setCurrentId(id);
    window.setTimeout(() => {
      setStarting(false);
      setRuns((all) =>
        all.map((r) => (r.id === id ? { ...r, state: 'done', durationSec: 1 } : r)),
      );
    }, 1200);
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
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRuns(RUNS);
              setCurrentId(RUNS[0].id);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="app__split">
          <Table
            caption={`Last ${LAST} runs. Choose a row to see its details.`}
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
              {shown.map((r) => (
                <TableRow key={r.id} data-id={r.id} defaultCurrent={r.id === current.id}>
                  <TableCell variant="id">
                    <TableRowButton>{r.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{formatStart(r.startedAt)}</TableCell>
                  <TableCell variant="num">{formatDuration(r.durationSec)}</TableCell>
                  <TableCell>
                    <Status tone={STATE[r.state].tone}>{STATE[r.state].word}</Status>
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
              <Status tone={STATE[current.state].tone} size="lg">
                {STATE[current.state].word}
              </Status>
            }
          >
            <DetailGroup>
              <SectionRule sub level={5}>
                Details
              </SectionRule>
              <KeyValueList>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>
                  {formatStart(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
              </KeyValueList>
            </DetailGroup>
            <DetailNote>{current.note}</DetailNote>
          </Detail>
        </div>
      </section>
    </main>
  );
}
