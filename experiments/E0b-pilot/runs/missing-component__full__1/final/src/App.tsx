import { useState } from 'react';
import {
  Button,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuSeparator,
  SectionRule,
  Spinner,
  Tag,
} from 'magik-design-system/react';

const RECIPIENTS: { name: string; color: 'blue' | 'green' | 'violet' }[] = [
  { name: 'Zofia Żak', color: 'blue' },
  { name: 'Tadeusz Wrona', color: 'green' },
  { name: 'Irena Kowal', color: 'violet' },
];

export function App() {
  const [date, setDate] = useState('2026-12-14');
  const [time, setTime] = useState('09:00');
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

      <section className="app__schedule" aria-labelledby="schedule-title">
        <SectionRule labelId="schedule-title" meta={`${date} ${time}`}>
          Schedule
        </SectionRule>
        <div className="app__when">
          <Field label="Date of next run">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Time of next run">
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>
        <p className="app__status" id="notify-label">
          Will be notified
        </p>
        <ul className="app__people" aria-labelledby="notify-label">
          {RECIPIENTS.map((p) => (
            <li key={p.name} className="app__person">
              <Tag color={p.color}>{p.name}</Tag>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
