import { useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Fieldset,
  Input,
  Segment,
  SegmentedControl,
  Select,
  Switch,
  toast,
} from 'magik-design-system/react';

interface Values {
  name: string;
  email: string;
  language: string;
  density: string;
  notify: boolean;
}

const INITIAL: Values = {
  name: '',
  email: '',
  language: 'en',
  density: 'comfortable',
  notify: false,
};

export function Settings({ onClose }: { onClose: () => void }) {
  const [saved, setSaved] = useState<Values>(INITIAL);
  const [values, setValues] = useState<Values>(saved);
  const [nameError, setNameError] = useState<string | undefined>();

  function patch(change: Partial<Values>) {
    setValues((v) => ({ ...v, ...change }));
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
    <form className="app__body" onSubmit={save} noValidate>
      <Field label="Display name" error={nameError}>
        <Input
          required
          value={values.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </Field>
      <Field label="Email">
        <Input
          type="email"
          value={values.email}
          onChange={(e) => patch({ email: e.target.value })}
        />
      </Field>
      <Field label="Language">
        <Select
          value={values.language}
          onChange={(e) => patch({ language: e.target.value })}
        >
          <option value="en">English</option>
          <option value="pl">Polish</option>
          <option value="de">German</option>
        </Select>
      </Field>
      <Fieldset legend="Density">
        <SegmentedControl
          label="Density"
          value={values.density}
          onValueChange={(density) => patch({ density })}
        >
          <Segment value="compact">Compact</Segment>
          <Segment value="comfortable">Comfortable</Segment>
        </SegmentedControl>
      </Fieldset>
      <Switch
        checked={values.notify}
        onChange={(e) => patch({ notify: e.target.checked })}
      >
        Email me when a run finishes
      </Switch>
      <div className="app__actions">
        <Button variant="primary" type="submit">
          Save
        </Button>
        <Button variant="ghost" type="button" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
