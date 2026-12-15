import { useState, type FormEvent } from 'react';
import { Button, Field, Input, Segment, SegmentedControl, Select, Switch, toast } from 'magik-design-system/react';

type Values = {
  name: string;
  email: string;
  language: string;
  density: string;
  notify: boolean;
};

const initial: Values = { name: '', email: '', language: 'en', density: 'comfortable', notify: false };

export function Settings({ onClose }: { onClose: () => void }) {
  const [saved, setSaved] = useState<Values>(initial);
  const [values, setValues] = useState<Values>(saved);
  const [nameError, setNameError] = useState<string | undefined>();

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (!values.name.trim()) {
      setNameError('Error: enter a display name.');
      return;
    }
    setNameError(undefined);
    setSaved(values);
    toast('Settings saved.', 'ok');
  }

  function cancel() {
    setValues(saved);
    setNameError(undefined);
    onClose();
  }

  return (
    <form className="settings" onSubmit={save} noValidate>
      <Field label="Display name" error={nameError}>
        <Input
          required
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoComplete="name"
        />
      </Field>
      <Field label="Email">
        <Input
          type="email"
          value={values.email}
          onChange={(e) => set('email', e.target.value)}
          autoComplete="email"
        />
      </Field>
      <Field label="Language">
        <Select value={values.language} onChange={(e) => set('language', e.target.value)}>
          <option value="en">English</option>
          <option value="pl">Polish</option>
          <option value="de">German</option>
        </Select>
      </Field>
      <div className="settings__group">
        <span className="settings__label">Density</span>
        <SegmentedControl
          label="Density"
          value={values.density}
          onValueChange={(v) => set('density', v)}
        >
          <Segment value="compact">Compact</Segment>
          <Segment value="comfortable">Comfortable</Segment>
        </SegmentedControl>
      </div>
      <Switch checked={values.notify} onChange={(e) => set('notify', e.target.checked)}>
        Email me when a run finishes
      </Switch>
      <div className="app__actions">
        <Button type="submit" variant="primary">
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
