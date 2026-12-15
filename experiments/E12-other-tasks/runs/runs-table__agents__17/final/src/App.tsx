import { useState } from 'react';
import {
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
import { RUNS, formatDuration, formatStarted, stateLabel, type RunState } from './runs';

const TONE: Record<RunState, 'run' | 'done' | 'error' | 'wait'> = {
  running: 'run',
  done: 'done',
  failed: 'error',
  waiting: 'wait',
};

export function App() {
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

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
        foot={<span>Last {RUNS.length} runs</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={current.id}
            title={current.task}
            titleAs="h2"
            badges={
              <Status tone={TONE[current.state]} size="lg">
                {stateLabel(current.state)}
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
                  {formatStarted(current.startedAt)}
                </KeyValueItem>
                <KeyValueItem label="Took" mono>
                  {formatDuration(current.durationSec)}
                </KeyValueItem>
              </KeyValueList>
              <p className="app__note">{current.note}</p>
            </DetailGroup>
          </Detail>
        }
      >
        <Table
          caption="Last eight runs. Choose a row to see its details."
          interactive
          select
          cards
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
            {RUNS.map((run, i) => (
              <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                <TableCell card="title">
                  <TableRowButton>{run.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {formatStarted(run.startedAt)}
                </TableCell>
                <TableCell variant="num" card="meta">
                  {formatDuration(run.durationSec)}
                </TableCell>
                <TableCell card="end">
                  <Status tone={TONE[run.state]}>{stateLabel(run.state)}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
