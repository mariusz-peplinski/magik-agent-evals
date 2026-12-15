import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { lastRun, type RunDetails } from './runData';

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
  const [last, setLast] = useState<RunDetails | null>(lastRun);
  const [deletedId, setDeletedId] = useState<string | null>(null);
  const hash = useHash();

  const showDetails = last !== null && hash === `#/runs/${last.id}`;

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  function deleteLast() {
    if (!last) return;
    setDeletedId(last.id);
    setLast(null);
    window.location.hash = '#/';
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <div className="app__head-end">
          {last && <Link href={`#/runs/${last.id}`}>Last run</Link>}
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {showDetails && last ? (
        <RunDetailsPage
          run={last}
          onRename={(name) => setLast({ ...last, name })}
          onDelete={deleteLast}
        />
      ) : (
        <section className="app__body" aria-live="polite">
          {deletedId && <p className="app__status">Run {deletedId} was deleted.</p>}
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
