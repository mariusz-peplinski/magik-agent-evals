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

const INITIAL = {
  name: '',
  email: '',
  language: 'en',
  density: 'comfortable',
  notify: false,
};

export function Settings({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState(INITIAL);
  const [nameError, setNameError] = useState<string | undefined>();

  function save(e: FormEvent) {
    e.preventDefault();
    if (!values.name.trim()) {
      setNameError('Error: enter a display name.');
      return;
    }
    setNameError(undefined);
    toast('Settings saved.', 'ok');
  }

  return (
    <form className="settings" onSubmit={save} noValidate>
      <h2 className="settings__title">Settings</h2>

      <Field label="Display name" hint="Required." error={nameError}>
        <Input
          value={values.name}
          autoComplete="name"
          onChange={(e) => {
            setValues({ ...values, name: e.target.value });
            if (nameError) setNameError(undefined);
          }}
        />
      </Field>

      <Field label="Email">
        <Input
          type="email"
          value={values.email}
          autoComplete="email"
          onChange={(e) => setValues({ ...values, email: e.target.value })}
        />
      </Field>

      <Field label="Language">
        <Select
          value={values.language}
          onChange={(e) => setValues({ ...values, language: e.target.value })}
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
          name="density"
          value={values.density}
          onValueChange={(density) => setValues({ ...values, density })}
        >
          <Segment value="compact">Compact</Segment>
          <Segment value="comfortable">Comfortable</Segment>
        </SegmentedControl>
      </div>

      <Switch
        checked={values.notify}
        onChange={(e) => setValues({ ...values, notify: e.target.checked })}
      >
        Email me when a run finishes
      </Switch>

      <div className="settings__actions">
        <Button variant="primary" type="submit">
          Save
        </Button>
        <Button variant="ghost" type="button" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
