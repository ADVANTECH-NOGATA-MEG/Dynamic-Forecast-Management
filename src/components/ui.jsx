import React from 'react';

const LABEL = { open: 'Open', covered: 'Covered', over: 'Over-ordered', unforecasted: 'No forecast', untouched: 'No orders' };
export const StatusBadge = ({ status }) => <span className={`badge b-${status}`}>{LABEL[status] || status}</span>;

export function Notice({ error, notice }) {
  return <>{error && <div className="error">{error}</div>}{notice && <div className="ok">{notice}</div>}</>;
}
