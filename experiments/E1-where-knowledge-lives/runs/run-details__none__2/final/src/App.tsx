import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { lastRun, type RunDetails } from './run-data';

const DETAILS_HASH = '#/runs/' + lastRun.id;

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState<RunDetails | null>(lastRun);
  const [showDetails, setShowDetails] = useState(window.location.hash === DETAILS_HASH);

  // The address follows the screen, so the browser's back button returns to the run screen.
  useEffect(() => {
    const sync = () => setShowDetails(window.location.hash === DETAILS_HASH);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  function goToRuns() {
    window.location.hash = '#/';
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {run && <Link href={DETAILS_HASH}>Last run</Link>}
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {showDetails && run ? (
        <RunDetailsPage
          run={run}
          onBack={goToRuns}
          onRename={(name) => setRun({ ...run, name })}
          onDelete={() => {
            setRun(null);
            goToRuns();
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
