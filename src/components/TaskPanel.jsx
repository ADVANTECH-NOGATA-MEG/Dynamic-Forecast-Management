import React, { useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { ActivityDetail } from './Details.jsx';

// Bottom-right "Tasks": open activities across the customers this account can see, soonest due first.
export default function TaskPanel() {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(null);
  const [tick, setTick] = useState(0);
  const { data } = useApi('/api/activities?status=Open', [tick]);
  const list = data || [];
  const today = new Date().toISOString().slice(0, 10);
  const overdue = list.filter((a) => a.dueDate && a.dueDate < today).length;
  return (
    <>
      <button className="task-fab" onClick={() => setOpen((v) => !v)} aria-label="Tasks" title="Open tasks">
        ✓ <span>Tasks</span>{list.length > 0 && <b className={overdue ? 'late' : ''}>{list.length}</b>}
      </button>
      {open && (
        <div className="task-win">
          <header><b>Open tasks</b><button className="ghost" onClick={() => setOpen(false)} aria-label="Close">✕</button></header>
          <div className="task-list">
            {list.length === 0 && <p className="hint">Nothing open. Add tasks from Customer 360.</p>}
            {list.map((a) => (
              <button key={a.id} className="task-item" onClick={() => setSel(a)}>
                <span className={`task-due ${a.dueDate && a.dueDate < today ? 'late' : ''}`} data-no-i18n>{a.dueDate || '—'}</span>
                <span className="task-sub"><b data-no-i18n>{a.subject}</b><small data-no-i18n>{a.customerName} · {a.type}</small></span>
              </button>
            ))}
          </div>
        </div>
      )}
      {sel && <ActivityDetail act={sel} onClose={() => setSel(null)} onChanged={() => setTick((t) => t + 1)} />}
    </>
  );
}
