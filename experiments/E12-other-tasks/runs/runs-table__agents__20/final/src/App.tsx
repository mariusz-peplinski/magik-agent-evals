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

const TONE = { running: 'run', done: 'done', failed: 'error', waiting: 'wait' } as const;
const LABEL: Record<RunState, string> = {
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  waiting: 'Waiting',
};

export function App() {
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const run = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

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
        top={<Button variant="primary">Start run</Button>}
        foot={<span>Last {RUNS.length} runs</span>}
        detail={
          <Detail
            aria-label="Run details"
            itemId={run.id}
            title={run.task}
            titleAs="h2"
            badges={
              <Status tone={TONE[run.state]} size="lg">
                {LABEL[run.state]}
              </Status>
            }
          >
            <DetailGroup>
              <SectionRule sub level={5}>
                Details
              </SectionRule>
              <KeyValueList>
                <KeyValueItem label="Started" mono>
                  {run.startedAt ?? '—'}
                </KeyValueItem>
                <KeyValueItem label="Duration" mono>
                  {run.state === 'running' ? 'in progress' : formatDuration(run.durationSec)}
                </KeyValueItem>
                <KeyValueItem label="Executor">{run.executor}</KeyValueItem>
                <KeyValueItem label="Note">{run.note}</KeyValueItem>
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
          onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
            {RUNS.map((r, i) => (
              <TableRow key={r.id} data-id={r.id} defaultCurrent={i === 0}>
                <TableCell variant="id" card="title">
                  <TableRowButton>{r.id}</TableRowButton>
                </TableCell>
                <TableCell variant="mono" card="meta">
                  {r.startedAt ?? '—'}
                </TableCell>
                <TableCell variant="num" card="meta">
                  {r.state === 'running' ? '…' : formatDuration(r.durationSec)}
                </TableCell>
                <TableCell card="end">
                  <Status tone={TONE[r.state]}>{LABEL[r.state]}</Status>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Window>
    </main>
  );
}
