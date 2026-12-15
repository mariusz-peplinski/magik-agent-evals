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

const STATS = [
  { label: 'Runs today', value: '128' },
  { label: 'Success rate', value: '94%' },
  { label: 'Average duration', value: '2m 14s' },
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

      <section className="app__body" aria-live="polite">
        <ul className="app__stats" aria-label="Summary">
          {STATS.map((stat) => (
            <Card as="li" key={stat.label}>
              <CardHead>
                <CardTitle as="h2">
                  <span className="app__stat-mark" aria-hidden="true">
                    ▪
                  </span>{' '}
                  {stat.label}
                </CardTitle>
              </CardHead>
              <CardBody>
                <p className="app__stat-value">{stat.value}</p>
              </CardBody>
            </Card>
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
