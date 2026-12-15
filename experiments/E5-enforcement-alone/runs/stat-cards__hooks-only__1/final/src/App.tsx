import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardMeta,
  CardTitle,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
} from 'magik-design-system/react';

const STATS = [
  { label: 'Runs today', value: '128', glyph: '▪' },
  { label: 'Success rate', value: '94%', glyph: '✓' },
  { label: 'Average duration', value: '2m 14s', glyph: '»' },
];

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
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

      <section className="app__stats" aria-label="Run statistics">
        {STATS.map((s) => (
          <Card key={s.label}>
            <CardHead>
              <CardTitle as="h2">{s.label}</CardTitle>
              <CardMeta aria-hidden="true">{s.glyph}</CardMeta>
            </CardHead>
            <CardBody>
              <p className="app__stat-value">{s.value}</p>
            </CardBody>
          </Card>
        ))}
      </section>

      <section className="app__body" aria-live="polite">
        <p className="app__status">
          {running ? (
            <>
              <Spinner /> Running
            </>
          ) : (
            `Runs finished: ${runs}`
          )}
        </p>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          <Button variant="ghost" onClick={() => setRuns(0)}>
            Reset
          </Button>
        </div>
      </section>
    </main>
  );
}
