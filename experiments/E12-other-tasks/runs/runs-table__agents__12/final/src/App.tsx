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
          <Button variant="primary" size="sm">
            Start run
          </Button>
        }
        foot={<span>{LAST_EIGHT.length} latest runs</span>}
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
                <KeyValueItem label="Duration" mono>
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
          cards
          select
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
                <TableCell variant="id" card="title">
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
    </main>
  );
}
