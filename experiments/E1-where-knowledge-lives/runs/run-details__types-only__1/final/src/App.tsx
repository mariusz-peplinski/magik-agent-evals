import { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  ToastRegion,
  toast,
} from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { lastRun } from './run-data';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'runs' | 'details'>('runs');
  const [lastRunName, setLastRunName] = useState(lastRun.name);
  const [lastRunDeleted, setLastRunDeleted] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  const showDetails = view === 'details' && !lastRunDeleted;

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__head-end">
          {!lastRunDeleted && (
            <Button
              variant="ghost"
              href="#run-details"
              onClick={(event) => {
                event.preventDefault();
                setView('details');
              }}
            >
              Last run
            </Button>
          )}
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {showDetails ? (
        <RunDetails
          run={{ ...lastRun, name: lastRunName }}
          onBack={() => setView('runs')}
          onRename={setLastRunName}
          onDelete={() => {
            setLastRunDeleted(true);
            setView('runs');
            toast(`Run ${lastRun.id} deleted.`, 'ok');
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
