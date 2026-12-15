import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';

type View = 'runs' | 'details';

export function App() {
  const [view, setView] = useState<View>('runs');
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
        <div className="app__nav">
          <Button variant="ghost" href="#run/R-1048" onClick={(event) => {
            event.preventDefault();
            setView('details');
          }}>
            Last run
          </Button>
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {view === 'details' ? (
        <RunDetails onBack={() => setView('runs')} onDeleted={() => setView('runs')} />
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
