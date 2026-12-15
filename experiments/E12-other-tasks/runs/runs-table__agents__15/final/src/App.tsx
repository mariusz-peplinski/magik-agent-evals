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

const STATUS: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

export function App() {
  const runs = RUNS.slice(0, 8);
  const [currentId, setCurrentId] = useState(runs[0].id);
  const current = runs.find((r) => r.id === currentId) ?? runs[0];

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
            caption="Last eight runs. Choose a row to see its details."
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
              {runs.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="mono">{run.startedAt}</TableCell>
                  <TableCell variant="num">{run.duration}</TableCell>
                  <TableCell>
                    <Status tone={STATUS[run.state].tone}>{STATUS[run.state].word}</Status>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Card as="section" aria-label={`Details of ${current.id}`} aria-live="polite">
          <CardHead>
            <CardTitle as="h2">{current.id}</CardTitle>
            <CardMeta>{current.startedAt}</CardMeta>
          </CardHead>
          <CardBody>
            <KeyValueList>
              <KeyValueItem label="Task">{current.task}</KeyValueItem>
              <KeyValueItem label="Executor">{current.executor}</KeyValueItem>
              <KeyValueItem label="Started" mono>{current.startedAt}</KeyValueItem>
              <KeyValueItem label="Took" mono>{current.duration}</KeyValueItem>
              <KeyValueItem label="State">
                <Status tone={STATUS[current.state].tone} plain>
                  {STATUS[current.state].word}
                </Status>
              </KeyValueItem>
            </KeyValueList>
          </CardBody>
        </Card>
      </section>

      <div className="app__actions">
        <Button variant="primary">Start run</Button>
      </div>
    </main>
  );
}
