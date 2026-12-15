import { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  ToastRegion,
} from 'magik-design-system/react';
import { Settings, defaultSettings, type SettingsValues } from './Settings';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [screen, setScreen] = useState<'run' | 'settings'>('run');
  const [settings, setSettings] = useState<SettingsValues>(defaultSettings);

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
        <h1 className="app__title">{screen === 'settings' ? 'Settings' : 'Magik starter'}</h1>
        <div className="app__tools">
          <Button
            variant="ghost"
            onClick={() => setScreen('settings')}
            aria-current={screen === 'settings' ? 'page' : undefined}
          >
            Settings
          </Button>
          <Menu label="Actions" listLabel="Run actions">
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Copy link</MenuItem>
            <MenuSeparator />
            <MenuItem danger>Delete run</MenuItem>
          </Menu>
        </div>
      </header>

      {screen === 'settings' ? (
        <Settings
          initial={settings}
          onSave={(values) => {
            setSettings(values);
            setScreen('run');
          }}
          onCancel={() => setScreen('run')}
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
