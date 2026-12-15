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
  Spinner,
  Text,
} from 'magik-design-system/react';

// Static figures shown above the run counter. Glyphs are decorative ASCII in Mono.
const STATS = [
  { glyph: '[#]', label: 'Runs today', value: '128' },
  { glyph: '[%]', label: 'Success rate', value: '94%' },
  { glyph: '[~]', label: 'Average duration', value: '2m 14s' },
];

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

      <section className="app__body" aria-live="polite">
        <ul className="app__stats" aria-label="Run statistics">
          {STATS.map((stat) => (
            <Card as="li" key={stat.label}>
              <CardHead>
                <CardTitle as="h2">
                  <Text variant="mono" as="span" aria-hidden="true">
                    {stat.glyph}
                  </Text>{' '}
                  {stat.label}
                </CardTitle>
              </CardHead>
              <CardBody>
                <Text variant="mono" as="p" className="app__stat-value">
                  {stat.value}
                </Text>
              </CardBody>
            </Card>
          ))}
        </ul>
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
