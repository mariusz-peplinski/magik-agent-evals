import { useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { lastRun, type RunDetails } from './run-data';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'runs' | 'details'>('runs');
  const [run, setRun] = useState<RunDetails | null>(lastRun);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  if (view === 'details' && run) {
    return (
      <main className="app">
        <RunDetailsPage
          run={run}
          onBack={() => setView('runs')}
          onRename={(name) => setRun({ ...run, name })}
          onDelete={() => {
            setRun(null);
            setView('runs');
          }}
        />
        <ToastRegion />
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <nav className="app__nav" aria-label="Main">
          {run && (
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
        </nav>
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
      <ToastRegion />
    </main>
  );
}
