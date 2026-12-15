import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardMeta,
  CardTitle,
  KeyValueItem,
  KeyValueList,
  Menu,
  MenuItem,
  MenuSeparator,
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
import { RUNS, type RunState } from './runs-data';

const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

export function App() {
  const [starting, setStarting] = useState(false);
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

  function start() {
    setStarting(true);
    window.setTimeout(() => setStarting(false), 1200);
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
          <Button variant="primary" onClick={start} disabled={starting}>
            Start run
          </Button>
          {starting && (
            <span className="app__status">
              <Spinner /> Starting
            </span>
          )}
        </div>

        <div className="app__split">
          <Table
            caption="Last eight runs. Choose a row to see its details."
            interactive
            select
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.started}</TableCell>
                  <TableCell variant="num">{run.duration}</TableCell>
                  <TableCell>
                    <Status tone={STATE[run.state].tone}>{STATE[run.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Card as="section" aria-label={`Details of ${current.id}`}>
            <CardHead>
              <CardTitle as="h2">{current.id}</CardTitle>
              <CardMeta>{current.task}</CardMeta>
            </CardHead>
            <CardBody>
              <KeyValueList wrap>
                <KeyValueItem label="State">
                  <Status tone={STATE[current.state].tone} plain>
                    {STATE[current.state].word}
                  </Status>
                </KeyValueItem>
                <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
                <KeyValueItem label="Started" mono>{current.started}</KeyValueItem>
                <KeyValueItem label="Took" mono>{current.duration}</KeyValueItem>
                <KeyValueItem label="Progress" mono>{current.progress}</KeyValueItem>
                <KeyValueItem label="Note">{current.note}</KeyValueItem>
              </KeyValueList>
            </CardBody>
          </Card>
        </div>
      </section>
    </main>
  );
}
