import { useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion, toast } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { lastRun } from './runData';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'run' | 'details'>('run');
  const [lastRunName, setLastRunName] = useState(lastRun.name);
  const [lastRunDeleted, setLastRunDeleted] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  function deleteLastRun() {
    setLastRunDeleted(true);
    setView('run');
    toast(`Deleted run ${lastRun.id}.`);
  }

  return (
    <main className="app">
      {view === 'details' && !lastRunDeleted ? (
        <RunDetails
          run={lastRun}
          name={lastRunName}
          onRename={setLastRunName}
          onDelete={deleteLastRun}
          onBack={() => setView('run')}
        />
      ) : (
        <>
          <header className="app__head">
            <h1 className="app__title">Magik starter</h1>
            <div className="app__head-tools">
              {!lastRunDeleted && (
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
        </>
      )}
      <ToastRegion />
    </main>
  );
}
