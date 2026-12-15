import { useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { initialRun, type RunRecord } from './runData';

export function App() {
  const [view, setView] = useState<'runs' | 'details'>('runs');
  const [run, setRun] = useState<RunRecord | null>(initialRun);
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
        <div className="app__head-end">
          {run && (
            <Link
              href="#run"
              aria-current={view === 'details' ? 'page' : undefined}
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

      {view === 'details' && run ? (
        <RunDetails
          key={run.id}
          run={run}
          onBack={() => setView('runs')}
          onRename={(name) => setRun({ ...run, name })}
          onDelete={() => {
            setRun(null);
            setView('runs');
          }}
        />
      ) : (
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
      )}
      <ToastRegion />
    </main>
  );
}
