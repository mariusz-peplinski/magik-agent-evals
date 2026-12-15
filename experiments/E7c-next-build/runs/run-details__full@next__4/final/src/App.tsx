import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { lastRun } from './run-data';
import { RunDetails } from './RunDetails';

const DETAILS_HASH = `#/runs/${lastRun.id}`;

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [hash, setHash] = useState(window.location.hash);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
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

  if (hash === DETAILS_HASH && !deleted) {
    return (
      <main className="app">
        <RunDetails
          run={lastRun}
          onBack={goToRuns}
          onDelete={() => {
            setDeleted(true);
            goToRuns();
          }}
        />
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {deleted ? null : <Link href={DETAILS_HASH}>Last run</Link>}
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
    </main>
  );
}
