import { useEffect, useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion, toast } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { run } from './runData';

const DETAILS_HASH = `#/runs/${run.id}`;

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [runName, setRunName] = useState(run.name);
  const [deleted, setDeleted] = useState(false);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const showDetails = hash === DETAILS_HASH && !deleted;

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  function back() {
    window.location.hash = '#/';
  }

  function deleteRun() {
    setDeleted(true);
    back();
    toast(`Run ${run.id} deleted.`);
  }

  return (
    <main className="app">
      <ToastRegion />
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__nav">
          {!deleted && (
            <Button variant="ghost" size="sm" href={DETAILS_HASH}>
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
        <RunDetailsPage name={runName} onRename={setRunName} onDelete={deleteRun} onBack={back} />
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
