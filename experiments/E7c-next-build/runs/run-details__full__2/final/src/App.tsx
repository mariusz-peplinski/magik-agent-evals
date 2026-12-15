import { useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { run } from './run-data';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'runs' | 'details'>('runs');
  const [deleted, setDeleted] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  const header = (
    <header className="app__head">
      <h1 className="app__title">Magik starter</h1>
      <div className="app__nav">
        {!deleted && (
          <Link
            href="#run-details"
            onClick={(e) => {
              e.preventDefault();
              setView('details');
            }}
          >
            Last run
          </Link>
        )}
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </div>
    </header>
  );

  if (view === 'details') {
    return (
      <main className="app">
        {header}
        <RunDetailsPage
          onBack={() => setView('runs')}
          onDelete={() => {
            setDeleted(true);
            setView('runs');
          }}
        />
      </main>
    );
  }

  return (
    <main className="app">
      {header}
      <section className="app__body" aria-live="polite">
        {deleted && <p className="app__status">Run {run.id} was deleted.</p>}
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
