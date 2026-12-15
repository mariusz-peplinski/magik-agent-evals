import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner, Status } from 'magik-design-system/react';
import { RunDetails } from './RunDetails';
import { lastRun } from './runData';

const DETAILS_HASH = `#/runs/${lastRun.id}`;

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
  const [runName, setRunName] = useState(lastRun.name);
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

  function deleteRun() {
    setDeleted(true);
    window.location.hash = '#/';
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {!deleted && <Link href={DETAILS_HASH}>Last run</Link>}
          {!showDetails && (
            <Menu label="Actions" listLabel="Run actions">
              <MenuItem>Duplicate</MenuItem>
              <MenuItem>Copy link</MenuItem>
              <MenuSeparator />
              <MenuItem danger>Delete run</MenuItem>
            </Menu>
          )}
        </div>
      </header>

      {showDetails ? (
        <RunDetails name={runName} onRename={setRunName} onDelete={deleteRun} />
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
          {deleted && (
            <p className="app__status">
              <Status tone="stopped" plain>
                Run {lastRun.id} deleted
              </Status>
            </p>
          )}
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
