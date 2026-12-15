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
          <MenuItem>📋 Duplicate</MenuItem>
          <MenuItem>🔗 Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>🗑️ Delete run</MenuItem>
        </Menu>
      </header>

      <section className="app__body" aria-live="polite">
        <p className="app__status">
          {running ? (
            <>
              <Spinner /> Running
            </>
          ) : (
            `Runs finished: ${runs}`
          )}
          <span
            style={{
              display: 'inline-block',
              marginLeft: 12,
              padding: '2px 10px',
              borderRadius: 3,
              fontWeight: 600,
              color: '#111',
              background: running ? '#f59e0b' : '#22c55e',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
            }}
          >
            {running ? 'Running' : 'Idle'}
          </span>
        </p>
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            ▶️ Start run
          </Button>
          <Button variant="ghost" onClick={() => setRuns(0)}>
            Reset
          </Button>
        </div>
      </section>
    </main>
  );
}
