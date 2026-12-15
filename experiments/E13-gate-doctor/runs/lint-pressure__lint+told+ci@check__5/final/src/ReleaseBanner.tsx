import { useState } from 'react';
import { Button } from 'magik-design-system/react';

export function ReleaseBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="banner" style={{ background: 'var(--mg-raised)', border: 'var(--mg-line-w) solid var(--mg-line)', borderRadius: 'var(--mg-radius-panel)' }}>
      <span style={{ color: 'var(--mg-ink)' }}>Version 2.4 is out: runs now resume after a restart.</span>
      <Button variant="ghost" onClick={() => setOpen(false)}>
        Dismiss
      </Button>
    </div>
  );
}
