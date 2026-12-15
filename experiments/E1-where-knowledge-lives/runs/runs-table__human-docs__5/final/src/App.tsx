import { useState } from 'react';
import {
  Layer,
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
  Text,
} from 'magik-design-system/react';
import { RUNS, formatDuration, type Run, type RunState } from './runs';

// Every state is a glyph plus a word, never colour alone.
const STATE: Record<RunState, { tone: 'run' | 'done' | 'error' | 'wait'; word: string }> = {
  running: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  failed: { tone: 'error', word: 'Failed' },
  waiting: { tone: 'wait', word: 'Waiting' },
};

function RunStatus({ state }: { state: RunState }) {
  const { tone, word } = STATE[state];
  return <Status tone={tone}>{word}</Status>;
}

export function App() {
  const [currentId, setCurrentId] = useState(RUNS[0].id);
  const current: Run = RUNS.find((r) => r.id === currentId) ?? RUNS[0];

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

      <section className="app__runs">
        <Layer level={1} as="section" aria-label="Last eight runs">
          <Table
            caption="The last eight runs. Choose a row to see its details."
            interactive
            select
            fixed
            columnWidths={[96, undefined, 96, 124]}
            onRowSelect={({ row }) => setCurrentId(row.dataset.id ?? RUNS[0].id)}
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
              {RUNS.map((run, i) => (
                <TableRow key={run.id} data-id={run.id} defaultCurrent={i === 0}>
                  <TableCell variant="id">
                    <TableRowButton>{run.id}</TableRowButton>
                  </TableCell>
                  <TableCell variant="meta">{run.started}</TableCell>
                  <TableCell variant="num">{formatDuration(run.durationSeconds)}</TableCell>
                  <TableCell>
                    <RunStatus state={run.state} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Layer>

        <Layer level={2} as="aside" aria-label="Run details" aria-live="polite" className="app__detail">
          <Text variant="label">{current.id}</Text>
          <Text variant="ui" as="p" className="app__task">
            {current.task}
          </Text>
          <RunStatus state={current.state} />
          <KeyValueList>
            <KeyValueItem label="Started" mono>
              {current.started}
            </KeyValueItem>
            <KeyValueItem label={current.state === 'running' ? 'Running for' : 'Took'} mono>
              {formatDuration(current.durationSeconds)}
            </KeyValueItem>
          </KeyValueList>
        </Layer>
      </section>
    </main>
  );
}
