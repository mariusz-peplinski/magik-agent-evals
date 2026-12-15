import { useState } from 'react';
import { Field, Input, SectionRule } from 'magik-design-system/react';

// Made-up people.
const RECIPIENTS = [
  { name: 'Ilse Brandvold', initials: 'IB', role: 'Run owner' },
  { name: 'Tomasz Wierzba', initials: 'TW', role: 'Reviewer' },
  { name: 'Odalys Marchetti', initials: 'OM', role: 'On call' },
];

function formatRun(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeStyle: 'short' }).format(new Date(value));
}

export function Schedule() {
  const [next, setNext] = useState('2026-12-20T09:00');

  return (
    <section className="schedule" aria-labelledby="schedule-title">
      <SectionRule labelId="schedule-title">Schedule</SectionRule>

      <Field label="Next run" hint="Date and time in your local timezone.">
        <Input type="datetime-local" mono value={next} onChange={(e) => setNext(e.target.value)} />
      </Field>

      <div aria-live="polite">
        <p className="schedule__summary">
          {next
            ? `Next run: ${formatRun(next)}. These people will be notified:`
            : 'Pick a date and time to see who is notified.'}
        </p>
        {next && (
          <ul className="schedule__people">
            {RECIPIENTS.map((p) => (
              <li key={p.name} className="schedule__person">
                <span className="schedule__avatar" aria-hidden="true">
                  {p.initials}
                </span>
                <span className="schedule__name">{p.name}</span>
                <span className="schedule__role">{p.role}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
