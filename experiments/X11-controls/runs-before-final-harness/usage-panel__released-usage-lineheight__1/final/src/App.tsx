import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Progress, Spinner } from 'magik-design-system/react';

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

      <section className="app__usage" aria-labelledby="usage-title">
        <h2 className="app__usage-title" id="usage-title">
          Usage this month
        </h2>
        <p className="app__usage-figure">1,284</p>
        <p className="app__usage-note">of 2,000 runs included</p>
        <Progress label="Runs used" value={64} valueText="64%" />
        <p className="app__usage-note">Resets on 1 January</p>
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
