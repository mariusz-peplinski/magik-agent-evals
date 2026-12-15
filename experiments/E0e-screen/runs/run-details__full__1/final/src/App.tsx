import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { run } from './runData';

const RUN_HASH = `#/runs/${run.id}`;

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [runName, setRunName] = useState(run.name);
  const [lastRunDeleted, setLastRunDeleted] = useState(false);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const showDetails = hash === RUN_HASH && !lastRunDeleted;

  function goToRuns() {
    window.location.hash = '#/';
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
        <div className="app__nav">
          {lastRunDeleted ? null : <Link href={RUN_HASH}>Last run</Link>}
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {showDetails ? (
        <RunDetailsPage
          name={runName}
          onRename={setRunName}
          onBack={goToRuns}
          onDelete={() => {
            setLastRunDeleted(true);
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
    </main>
  );
}
