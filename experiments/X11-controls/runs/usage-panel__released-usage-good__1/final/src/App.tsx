import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Progress, Spinner, Text } from 'magik-design-system/react';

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
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete run</MenuItem>
        </Menu>
      </header>

      <section className="app__usage" aria-labelledby="usage-title">
        <Text variant="label" as="h2" id="usage-title">
          Usage this month
        </Text>
        <Text variant="title" as="p">
          1,284
        </Text>
        <Text variant="small">of 2,000 runs included</Text>
        <Progress label="Runs used" value={64} valueText="64%" />
        <Text variant="small">Resets on 1 January</Text>
      </section>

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
