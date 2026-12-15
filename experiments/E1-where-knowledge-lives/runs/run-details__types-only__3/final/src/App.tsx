import { useState } from 'react';
import {
  Button,
  Link,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  ToastRegion,
  toast,
} from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { run } from './runData';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'runs' | 'details'>('runs');
  const [lastRunDeleted, setLastRunDeleted] = useState(false);

  if (view === 'details') {
    return (
      <main className="app">
        <RunDetailsPage
          run={run}
          onBack={() => setView('runs')}
          onDelete={() => {
            setLastRunDeleted(true);
            setView('runs');
            toast(`Run ${run.id} deleted.`, 'ok');
          }}
        />
        <ToastRegion />
      </main>
    );
  }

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
        {!lastRunDeleted && (
          <Link
            href="#run-R-1048"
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
