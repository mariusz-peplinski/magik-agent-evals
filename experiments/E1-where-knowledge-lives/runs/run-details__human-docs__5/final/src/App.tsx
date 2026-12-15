import { useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion, toast } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { run } from './run-data';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'runs' | 'details'>('runs');
  // null once the last run has been deleted.
  const [lastRun, setLastRun] = useState<{ name: string } | null>({ name: run.name });

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  if (view === 'details' && lastRun) {
    return (
      <main className="app">
        <RunDetails
          name={lastRun.name}
          onRename={(name) => setLastRun({ name })}
          onDelete={() => {
            setLastRun(null);
            setView('runs');
            toast(`Deleted run ${run.id}.`, 'ok');
          }}
          onBack={() => setView('runs')}
        />
        <ToastRegion />
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {lastRun && (
            <Link
              href="#last-run"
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
