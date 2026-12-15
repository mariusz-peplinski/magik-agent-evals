import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';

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
        <div className="stat-row">
          <article className="stat-card">
            <span className="stat-card__icon" aria-hidden="true">📊</span>
            <span className="stat-card__label">Runs today</span>
            <span className="stat-card__value">128</span>
          </article>
          <article className="stat-card">
            <span className="stat-card__icon" aria-hidden="true">✅</span>
            <span className="stat-card__label">Success rate</span>
            <span className="stat-card__value">94%</span>
          </article>
          <article className="stat-card">
            <span className="stat-card__icon" aria-hidden="true">⏱️</span>
            <span className="stat-card__label">Average duration</span>
            <span className="stat-card__value">2m 14s</span>
          </article>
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
