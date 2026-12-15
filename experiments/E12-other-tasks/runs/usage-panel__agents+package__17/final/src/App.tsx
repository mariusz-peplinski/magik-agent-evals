import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHead,
  CardTitle,
  Menu,
  MenuItem,
  MenuSeparator,
  Progress,
  Spinner,
  Text,
} from 'magik-design-system/react';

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

      <Card as="section" aria-labelledby="usage-title">
        <CardHead>
          <CardTitle id="usage-title" as="h2">
            Usage this month
          </CardTitle>
        </CardHead>
        <CardBody>
          <div className="usage">
            <div className="usage__figure">
              <Text variant="display" className="usage__value">
                1,284
              </Text>
              <Text variant="small" className="usage__quiet">
                of 2,000 runs included
              </Text>
            </div>
            <Progress label="Included runs used" value={64} valueText="64%" />
            <Text variant="small" className="usage__quiet">
              Resets on 1 January
            </Text>
          </div>
        </CardBody>
      </Card>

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
