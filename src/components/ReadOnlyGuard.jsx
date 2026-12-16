import React, { useEffect } from 'react';
import { lockWrites } from '../lib/permissions.js';

export function ReadOnlyGuard({ readOnly, children }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!readOnly || !el) return undefined;
    lockWrites(el);
    const obs = new MutationObserver(() => { obs.disconnect(); lockWrites(el); obs.observe(el, { childList: true, subtree: true }); });
    obs.observe(el, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [readOnly]);
  return <div ref={ref} data-readonly={readOnly ? '1' : undefined}>{children}</div>;
}
