import { useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Input,
  Segment,
  SegmentedControl,
  Select,
  Switch,
  Text,
  toast,
} from 'magik-design-system/react';

export type SettingsValues = {
  displayName: string;
  email: string;
  language: 'en' | 'pl' | 'de';
  density: 'compact' | 'comfortable';
  emailOnFinish: boolean;
};

export const defaultSettings: SettingsValues = {
  displayName: '',
  email: '',
  language: 'en',
  density: 'comfortable',
  emailOnFinish: false,
};

type Props = {
  saved: SettingsValues;
  onSave: (values: SettingsValues) => void;
  onCancel: () => void;
};

export function Settings({ saved, onSave, onCancel }: Props) {
  const [values, setValues] = useState<SettingsValues>(saved);
  const [error, setError] = useState('');

  function set<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!values.displayName.trim()) {
      setError('Enter a display name.');
      return;
    }
    setError('');
    onSave({ ...values, displayName: values.displayName.trim() });
    toast('Settings saved.', 'ok');
  }

  return (
    <form className="settings" onSubmit={submit} noValidate>
      <Field label="Display name" controlId="settings-name" error={error || undefined}>
        <Input
          id="settings-name"
          value={values.displayName}
          onChange={(e) => {
            set('displayName', e.target.value);
            if (error) setError('');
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
          onChange={(e) => set('email', e.target.value)}
          autoComplete="email"
        />
      </Field>

      <Field label="Language" controlId="settings-language">
        <Select
          id="settings-language"
          value={values.language}
          onChange={(e) => set('language', e.target.value as SettingsValues['language'])}
        >
          <option value="en">English</option>
          <option value="pl">Polish</option>
          <option value="de">German</option>
        </Select>
      </Field>

      <div className="settings__group">
        <Text variant="small">Density</Text>
        <SegmentedControl
          label="Density"
          value={values.density}
          onValueChange={(v) => set('density', v as SettingsValues['density'])}
        >
          <Segment value="compact">Compact</Segment>
          <Segment value="comfortable">Comfortable</Segment>
        </SegmentedControl>
      </div>

      <Switch
        checked={values.emailOnFinish}
        onChange={(e) => set('emailOnFinish', e.target.checked)}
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
