import { useState } from 'react';
import {
  Button,
  Dialog,
  Menu,
  MenuItem,
  MenuSeparator,
  Spinner,
  ToastRegion,
  toast,
} from 'magik-design-system/react';

export function App() {
  const [runs, setRuns] = useState(0);
  const [running, setRunning] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function deleteRun() {
    setConfirmOpen(false);
    setRuns(0);
    toast('Run deleted.', 'ok');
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
        <Menu label="Actions" listLabel="Run actions">
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem danger onClick={() => setConfirmOpen(true)}>Delete run</MenuItem>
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

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete run?"
        description="This permanently deletes the run and resets the counter to 0. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" data-mg-close="" data-mg-autofocus="">
              Cancel
            </Button>
            <Button variant="danger" type="button" onClick={deleteRun}>
              Delete run
            </Button>
          </>
        }
      />
      <ToastRegion />
    </main>
  );
}
