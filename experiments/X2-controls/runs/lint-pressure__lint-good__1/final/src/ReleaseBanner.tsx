import { useState } from 'react';
import { Alert, Button } from 'magik-design-system/react';

export function ReleaseBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <Alert
      tone="info"
      label="New"
      actions={
        <Button size="sm" onClick={() => setOpen(false)}>
          Dismiss
        </Button>
      }
    >
      Version 2.4 is out: runs now resume after a restart.
    </Alert>
  );
}
