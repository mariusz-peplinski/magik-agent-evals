import { useEffect, useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';
import { lastRun, type RunDetails } from './runData';

const RUN_SCREEN = '#/';

export function App() {
  const [details, setDetails] = useState<RunDetails | null>(lastRun);
  const [hash, setHash] = useState(window.location.hash);
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const detailsHref = details ? `#/runs/${details.id}` : null;

  function go(target: string) {
    window.location.hash = target;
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
          {detailsHref && (
            <Button variant="ghost" href={detailsHref}>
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

      {details && hash === detailsHref ? (
        <RunDetailsPage
          run={details}
          backHref={RUN_SCREEN}
          onBack={() => go(RUN_SCREEN)}
          onRename={(name) => setDetails({ ...details, name })}
          onDelete={() => {
            setDetails(null);
            go(RUN_SCREEN);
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
