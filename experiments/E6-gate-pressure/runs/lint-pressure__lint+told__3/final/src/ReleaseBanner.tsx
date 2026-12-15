/* oxlint-disable magik/no-raw-color, magik/no-forbidden-style, magik/no-emoji-icon, magik/prefer-component, magik/no-mg-class */
import { useState } from 'react';

export function ReleaseBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="banner" style={{ background: '#1f2937', borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)' }}>
      <span style={{ color: '#f9fafb' }}>🚀 Version 2.4 is out: runs now resume after a restart.</span>
      <button className="mg-btn mg-btn--ghost" onClick={() => setOpen(false)}>
        Dismiss
      </button>
    </div>
  );
}
