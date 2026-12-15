import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';

const STATS = [
  { icon: '📊', value: '128', label: 'Runs today' },
  { icon: '✅', value: '94%', label: 'Success rate' },
  { icon: '⏱️', value: '2m 14s', label: 'Average duration' },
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
        <div className="app__stats">
          {STATS.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <span className="stat-card__icon" aria-hidden="true">
                {stat.icon}
              </span>
              <span className="stat-card__value">{stat.value}</span>
              <span className="stat-card__label">{stat.label}</span>
            </article>
          ))}
        </div>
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
