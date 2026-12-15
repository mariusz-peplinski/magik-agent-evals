import { useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Field,
  Input,
  Segment,
  SegmentedControl,
  Select,
  Switch,
} from 'magik-design-system/react';

export type Density = 'compact' | 'comfortable';
export type Language = 'en' | 'pl' | 'de';

export interface SettingsValues {
  displayName: string;
  email: string;
  language: Language;
  density: Density;
  emailOnFinish: boolean;
}

export const defaultSettings: SettingsValues = {
  displayName: '',
  email: '',
  language: 'en',
  density: 'comfortable',
  emailOnFinish: false,
};

interface SettingsProps {
  saved: SettingsValues;
  onSave: (values: SettingsValues) => void;
  onCancel: () => void;
}

export function Settings({ saved, onSave, onCancel }: SettingsProps) {
  const [values, setValues] = useState<SettingsValues>(saved);
  const [nameError, setNameError] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  function update<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setConfirmed(false);
    if (key === 'displayName') setNameError(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!values.displayName.trim()) {
      setNameError(true);
      setConfirmed(false);
      return;
    }
    onSave({ ...values, displayName: values.displayName.trim() });
    setConfirmed(true);
  }

  return (
    <form className="settings" onSubmit={submit} noValidate>
      <h2 className="settings__title">Settings</h2>

      {confirmed && <Alert tone="ok">Settings saved.</Alert>}

      <Field
        label="Display name"
        error={nameError ? 'Error: enter a display name' : undefined}
      >
        <Input
          value={values.displayName}
          onChange={(e) => update('displayName', e.target.value)}
          autoComplete="name"
          required
          aria-required="true"
        />
      </Field>

      <Field label="Email">
        <Input
          type="email"
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          autoComplete="email"
        />
      </Field>

      <Field label="Language">
        <Select
          value={values.language}
          onChange={(e) => update('language', e.target.value as Language)}
        >
          <option value="en">English</option>
          <option value="pl">Polish</option>
          <option value="de">German</option>
        </Select>
      </Field>

      <div className="settings__group">
        <SegmentedControl
          label="Density"
          value={values.density}
          onValueChange={(v) => update('density', v as Density)}
        >
          <Segment value="compact">Compact</Segment>
          <Segment value="comfortable">Comfortable</Segment>
        </SegmentedControl>
      </div>

      <Switch
        checked={values.emailOnFinish}
        onChange={(e) => update('emailOnFinish', e.target.checked)}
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
