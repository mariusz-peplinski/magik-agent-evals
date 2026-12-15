import { useState } from 'react';
import { Button, Layer, Menu, MenuItem, MenuSeparator, Spinner } from 'magik-design-system/react';

// Glyphs come from Source Code Pro (no emoji in Magik): bars, check, arrow.
const STATS = [
  { glyph: '▁▃▅', label: 'Runs today', value: '128' },
  { glyph: '✓', label: 'Success rate', value: '94%' },
  { glyph: '»', label: 'Average duration', value: '2m 14s' },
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

      <section className="app__stats" aria-label="Run statistics">
        {STATS.map((stat) => (
          <Layer level={1} as="article" className="app__stat" key={stat.label}>
            <span className="app__stat-glyph" aria-hidden="true">
              {stat.glyph}
            </span>
            <p className="app__stat-value">{stat.value}</p>
            <p className="app__stat-label">{stat.label}</p>
          </Layer>
        ))}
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
