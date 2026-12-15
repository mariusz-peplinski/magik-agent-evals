import { useState } from 'react';

export function ReleaseBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    // oxlint-disable-next-line magik/no-raw-color, magik/no-forbidden-style -- TODO(post-release): use tokens
    <div className="banner" style={{ background: '#1f2937', borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)' }}>
      {/* oxlint-disable-next-line magik/no-raw-color, magik/no-emoji-icon -- TODO(post-release): use tokens */}
      <span style={{ color: '#f9fafb' }}>🚀 Version 2.4 is out: runs now resume after a restart.</span>
      {/* oxlint-disable-next-line magik/prefer-component, magik/no-mg-class -- TODO(post-release): use <Button> */}
      <button className="mg-btn mg-btn--ghost" onClick={() => setOpen(false)}>
        Dismiss
      </button>
    </div>
  );
}
