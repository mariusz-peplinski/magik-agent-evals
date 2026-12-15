import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardTitle,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
} from 'magik-design-system/react';

// Static figures for now; they are not yet wired to the run data.
const STATS = [
  { key: 'runs-today', label: 'Runs today', value: '128', glyph: '▪' },
  { key: 'success-rate', label: 'Success rate', value: '94%', glyph: '▪' },
  { key: 'average-duration', label: 'Average duration', value: '2m 14s', glyph: '▪' },
] as const;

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

      <section className="app__body" aria-live="polite">
        <ul className="app__stats" aria-label="Run statistics">
          {STATS.map((stat) => (
            <li key={stat.key}>
              <Card as="div">
                <CardHead>
                  <CardTitle as="h2">{stat.label}</CardTitle>
                </CardHead>
                <CardBody>
                  <span className="app__stat-glyph" aria-hidden="true">
                    {stat.glyph}
                  </span>
                  <p className="app__stat-value">{stat.value}</p>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>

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
