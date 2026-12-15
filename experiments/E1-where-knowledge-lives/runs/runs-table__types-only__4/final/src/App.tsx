import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';
import { RunsList } from './RunsList';

export function App() {
  const [running, setRunning] = useState(false);

  function start() {
    setRunning(true);
    window.setTimeout(() => setRunning(false), 1200);
  }

  return (
    <main className="app">
      <header className="app__head">
        <h1 className="app__title">Magik starter</h1>
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

      <section className="app__body" aria-live="polite">
        <RunsList />
        <div className="app__actions">
          <Button variant="primary" onClick={start} disabled={running}>
            Start run
          </Button>
          {running && (
            <span className="app__status">
              <Spinner /> Running
            </span>
          )}
        </div>
      </section>
    </main>
  );
}
