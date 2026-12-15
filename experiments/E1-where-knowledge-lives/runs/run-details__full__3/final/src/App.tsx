import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { RUN_ID } from './run-data';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [route, setRoute] = useState(window.location.hash);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (route === `#/runs/${RUN_ID}` && !deleted) {
    return (
      <main className="app">
        <RunDetails
          onBack={() => (window.location.hash = '#/')}
          onDeleted={() => {
            setDeleted(true);
            window.location.hash = '#/';
          }}
        />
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
        {!deleted && <Link href={`#/runs/${RUN_ID}`}>Last run</Link>}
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
    </main>
  );
}
