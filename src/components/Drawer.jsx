import React, { useEffect } from 'react';

// Slide-in detail panel. Click the dimmed area, ✕ or press Esc to close.
export default function Drawer({ title, subtitle, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="drawer-wrap" role="dialog" aria-modal="true">
      <div className="drawer-dim" onClick={onClose} />
      <aside className={`drawer ${wide ? 'wide' : ''}`}>
        <header><div><h2>{title}</h2>{subtitle && <small className="hint">{subtitle}</small>}</div><button className="ghost" onClick={onClose} aria-label="Close">✕</button></header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  );
}
