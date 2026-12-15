import { useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Input,
  Segment,
  SegmentedControl,
  Select,
  Switch,
  toast,
} from 'magik-design-system/react';

export type SettingsValues = {
  displayName: string;
  email: string;
  language: string;
  density: string;
  notifyOnFinish: boolean;
};

export const defaultSettings: SettingsValues = {
  displayName: '',
  email: '',
  language: 'en',
  density: 'comfortable',
  notifyOnFinish: false,
};

type Props = {
  saved: SettingsValues;
  onSave: (values: SettingsValues) => void;
  onCancel: () => void;
};

export function Settings({ saved, onSave, onCancel }: Props) {
  const [values, setValues] = useState(saved);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!values.displayName.trim()) {
      setError('Error: enter a display name.');
      return;
    }
    setError(null);
    onSave({ ...values, displayName: values.displayName.trim() });
    toast('Settings saved.', 'ok');
  }

  return (
    <form className="settings" onSubmit={submit} noValidate>
      <Field label="Display name" hint="Required." error={error}>
        <Input
          value={values.displayName}
          onChange={(e) => set('displayName', e.target.value)}
          autoComplete="name"
          required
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
      <Switch
        checked={values.notifyOnFinish}
        onChange={(e) => set('notifyOnFinish', e.target.checked)}
      >
        Email me when a run finishes
      </Switch>
      <div className="app__actions">
        <Button type="submit" variant="primary">
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
