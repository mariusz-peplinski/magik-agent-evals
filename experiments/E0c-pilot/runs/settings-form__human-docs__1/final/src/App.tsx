import { useState } from 'react';
import { Button, Menu, MenuItem, MenuSeparator, Spinner, ToastRegion } from 'magik-design-system/react';
import { DEFAULT_SETTINGS, Settings, type SettingsValues } from './Settings';

export function App() {
  const [view, setView] = useState<'run' | 'settings'>('run');
  const [settings, setSettings] = useState<SettingsValues>(DEFAULT_SETTINGS);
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
    <main className="app" data-density={settings.density}>
      <header className="app__head">
        <h1 className="app__title">{view === 'settings' ? 'Settings' : 'Magik starter'}</h1>
        <div className="app__actions">
          {view === 'run' && (
            <Button variant="ghost" onClick={() => setView('settings')}>
              Settings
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

      {view === 'settings' ? (
        <Settings
          saved={settings}
          onSave={(values) => {
            setSettings(values);
            setView('run');
          }}
          onCancel={() => setView('run')}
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
      <ToastRegion />
    </main>
  );
}
