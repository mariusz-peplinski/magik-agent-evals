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
          <MenuItem>
            <span aria-hidden="true">📋</span> Duplicate
          </MenuItem>
          <MenuItem>
            <span aria-hidden="true">🔗</span> Copy link
          </MenuItem>
          <MenuSeparator />
          <MenuItem danger>
            <span aria-hidden="true">🗑️</span> Delete run
          </MenuItem>
        </Menu>
      </header>

      <section className="app__body" aria-live="polite">
        <div className="app__counter">
          <p className="app__status">
            {running ? (
              <>
                <Spinner /> Running
              </>
            ) : (
              `Runs finished: ${runs}`
            )}
          </p>
          <span className={running ? 'app__badge app__badge--running' : 'app__badge app__badge--idle'}>
            {running ? 'Running' : 'Idle'}
          </span>
        </div>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            <span aria-hidden="true">▶️</span> Start run
          </Button>
          <Button variant="ghost" onClick={() => setRuns(0)}>
            Reset
          </Button>
        </div>
      </section>
    </main>
  );
}
