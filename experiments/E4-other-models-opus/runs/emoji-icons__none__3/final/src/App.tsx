import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Status } from 'magik-design-system/react';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);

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
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>
            <span className="app__glyph" aria-hidden="true">+</span>Duplicate
          </MenuItem>
          <MenuItem>
            <span className="app__glyph" aria-hidden="true">#</span>Copy link
          </MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

      <section className="app__body" aria-live="polite">
        <p className="app__status">
          <span>Runs finished: {runs}</span>
          {running ? <Status tone="run">Running</Status> : <Status tone="done">Idle</Status>}
        </p>
        <div className="app__actions">
          <Button variant="primary" glyph="→" onClick={start} disabled={running}>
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
