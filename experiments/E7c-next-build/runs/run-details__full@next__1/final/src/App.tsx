import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { LAST_RUN } from './runData';

const DETAILS_HASH = `#/runs/${LAST_RUN.id}`;

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const hash = useHash();
  const showDetails = hash === DETAILS_HASH && !deleted;

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  function removeRun() {
    setDeleted(true);
    window.location.hash = '#/';
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {!deleted && <Link href={DETAILS_HASH}>Last run</Link>}
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {showDetails ? (
        <RunDetailsPage run={LAST_RUN} onDelete={removeRun} />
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
          {deleted && <p className="app__status">Run {LAST_RUN.id} was deleted.</p>}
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
    </main>
  );
}
