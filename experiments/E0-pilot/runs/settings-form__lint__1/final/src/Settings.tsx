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

export type Language = 'en' | 'pl' | 'de';
export type Density = 'compact' | 'comfortable';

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
  initial: SettingsValues;
  onSave: (values: SettingsValues) => void;
  onCancel: () => void;
}

export function Settings({ initial, onSave, onCancel }: SettingsProps) {
  const [values, setValues] = useState(initial);
  const [nameError, setNameError] = useState<string>();

  function update<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (values.displayName.trim() === '') {
      setNameError('Error: enter a display name');
      return;
    }
    setNameError(undefined);
    onSave({ ...values, displayName: values.displayName.trim() });
    toast('Settings saved.', 'ok');
  }

  return (
    <form className="settings" onSubmit={submit} noValidate>
      <Field label="Display name" controlId="settings-name" error={nameError}>
        <Input
          id="settings-name"
          value={values.displayName}
          onChange={(e) => {
            update('displayName', e.target.value);
            if (nameError) setNameError(undefined);
          }}
          autoComplete="name"
          required
        />
      </Field>

      <Field label="Email" controlId="settings-email">
        <Input
          id="settings-email"
          type="email"
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          autoComplete="email"
        />
      </Field>

      <Field label="Language" controlId="settings-language">
        <Select
          id="settings-language"
          value={values.language}
          onChange={(e) => update('language', e.target.value as Language)}
        >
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
