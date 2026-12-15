import { useEffect, useState } from 'react';
import { Button, Link, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunDetailsPage } from './RunDetailsPage';

const DETAILS_HASH = '#/runs/R-1048';

function useOnDetails() {
  const [on, setOn] = useState(() => window.location.hash === DETAILS_HASH);
  useEffect(() => {
    const sync = () => setOn(window.location.hash === DETAILS_HASH);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return on;
}

export function App() {
  const onDetails = useOnDetails();
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setRuns((n) => n + 1);
    }, 1200);
  }

  if (onDetails) {
    return (
      <main className="app">
        <RunDetailsPage onBack={() => (window.location.hash = '#/')} />
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <nav className="app__nav" aria-label="Main">
          <Link href={DETAILS_HASH}>Last run</Link>
        </nav>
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
