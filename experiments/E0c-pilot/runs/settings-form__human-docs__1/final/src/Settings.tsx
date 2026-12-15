import { useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Fieldset,
  Input,
  Radio,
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

export const DEFAULT_SETTINGS: SettingsValues = {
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
  const [draft, setDraft] = useState<SettingsValues>(saved);
  const [nameError, setNameError] = useState<string | null>(null);

  function patch<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = draft.displayName.trim();
    if (!name) {
      setNameError('Error: enter a display name.');
      return;
    }
    setNameError(null);
    onSave({ ...draft, displayName: name, email: draft.email.trim() });
    toast('Settings saved.', 'ok');
  }

  return (
    <form className="app__form" onSubmit={submit} noValidate>
      <Field label="Display name" hint="Required." error={nameError ?? undefined}>
        <Input
          value={draft.displayName}
          autoComplete="name"
          onChange={(e) => {
            patch('displayName', e.target.value);
            if (nameError) setNameError(null);
          }}
        />
      </Field>

      <Field label="Email">
        <Input
          type="email"
          value={draft.email}
          autoComplete="email"
          onChange={(e) => patch('email', e.target.value)}
        />
      </Field>

      <Field label="Language">
        <Select value={draft.language} onChange={(e) => patch('language', e.target.value as Language)}>
          <option value="en">English</option>
          <option value="pl">Polish</option>
          <option value="de">German</option>
        </Select>
      </Field>

      <Fieldset legend="Density">
        <Radio
          name="density"
          value="compact"
          checked={draft.density === 'compact'}
          onChange={() => patch('density', 'compact')}
        >
          Compact
        </Radio>
        <Radio
          name="density"
          value="comfortable"
          checked={draft.density === 'comfortable'}
          onChange={() => patch('density', 'comfortable')}
        >
          Comfortable
        </Radio>
      </Fieldset>

      <Switch checked={draft.emailOnFinish} onChange={(e) => patch('emailOnFinish', e.target.checked)}>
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
