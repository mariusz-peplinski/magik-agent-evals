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
import { LAST_RUNS_SHOWN, formatDuration, formatStart, seedRuns, type Run, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

export function App() {
  const [all, setAll] = useState<Run[]>(seedRuns);
  const [currentId, setCurrentId] = useState(seedRuns[0].id);
  const [starting, setStarting] = useState(false);

  const runs = all.slice(0, LAST_RUNS_SHOWN);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

  function start() {
    const id = 'RUN-' + String(Number(all[0].id.slice(4)) + 1).padStart(4, '0');
    const started = new Date();
    setStarting(true);
    setAll((list) => [
      { id, startedAt: started.toISOString(), durationSec: null, state: 'running', note: 'Started from this page.' },
      ...list,
    ]);
    setCurrentId(id);
    window.setTimeout(() => {
      setStarting(false);
      setAll((list) =>
        list.map((r) =>
          r.id === id
            ? { ...r, state: 'done', durationSec: Math.round((Date.now() - started.getTime()) / 1000), note: 'Finished.' }
            : r,
        ),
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

      <Window
        top={
          <Button variant="primary" size="sm" onClick={start} disabled={starting}>
            Start run
          </Button>
        }
        foot={<span>Last {runs.length} runs</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={current.id}
            title={'Started ' + formatStart(current.startedAt)}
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
                <KeyValueItem label="Started" mono>
                  {formatStart(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="Last runs. Choose a row to see its details."
          interactive
          cards
          select
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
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
            {runs.map((run) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={run.id === currentId}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatStart(run.startedAt)}
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatDuration(run.durationSec)}
                </TableCell>
                <TableCell card="end">
                  <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
