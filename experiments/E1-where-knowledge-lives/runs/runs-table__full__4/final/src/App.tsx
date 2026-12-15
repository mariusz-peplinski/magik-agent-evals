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
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableRowButton,
} from 'magik-design-system/react';
import { runs, type RunState } from './runs';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; label: string }> = {
  running: { tone: 'run', label: 'Running' },
  done: { tone: 'done', label: 'Done' },
  failed: { tone: 'error', label: 'Failed' },
  waiting: { tone: 'wait', label: 'Waiting' },
};

const lastEight = runs.slice(0, 8);

export function App() {
  const [running, setRunning] = useState(false);
  const [currentId, setCurrentId] = useState(lastEight[0].id);
  const current = lastEight.find((r) => r.id === currentId) ?? lastEight[0];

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

      <section className="app__body" aria-live="polite">
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          {running && <Status tone="run">Starting</Status>}
        </div>

        <div className="app__runs">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            select
            cards
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? '')}
          >
            <TableHead>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell variant="mono">Started</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lastEight.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id" card="title">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono" card="meta">{run.started}</TableCell>
                  <TableCell variant="num" card="meta">{run.duration}</TableCell>
                  <TableCell card="end">
                    <Status tone={STATE[run.state].tone}>{STATE[run.state].label}</Status>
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
                {STATE[current.state].label}
              </Status>
            }
          >
            <DetailGroup>
              <KeyValueList wrap>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>{current.started}</KeyValueItem>
                <KeyValueItem label="Took" mono>{current.duration}</KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </DetailGroup>
          </Detail>
        </div>
      </section>
    </main>
  );
}
