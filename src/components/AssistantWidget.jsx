import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../config/api.js';
import { getLang } from '../i18n/index.js';

const KEY = 'df_assistant_chat';
const START = [{ role: 'bot', text: `Hi! I'm the data assistant. Ask me about customer risk, gaps, short-notice orders, material shortages, weighted pipeline and version changes. Ask "What is coverage?" or "How are short orders calculated?" to learn how the system works, or type a customer name / part number.`, suggestions: ['How do I use this?', 'How is coverage calculated?', 'Which orders are short notice?', 'Which materials will run short?'] }];
const load = () => { try { const v = JSON.parse(sessionStorage.getItem(KEY)); return Array.isArray(v) && v.length ? v : START; } catch { return START; } };

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState(load);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null); const box = useRef(null);

  useEffect(() => { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-40))); end.current?.scrollIntoView?.({ block: 'end' }); }, [msgs, open]);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);

  const send = async (q) => {
    const question = (q ?? text).trim();
    if (!question || busy) return;
    setText(''); setBusy(true);
    setMsgs((m) => [...m, { role: 'user', text: question }]);
    try {
      const r = await apiFetch(`/api/assistant?lang=${getLang()}&q=${encodeURIComponent(question)}`);
      setMsgs((m) => [...m, { role: 'bot', text: r.text, table: r.table, note: r.note, suggestions: r.suggestions }]);
    } catch (e) { setMsgs((m) => [...m, { role: 'bot', text: `⚠ ${e.message}` }]); }
    setBusy(false);
  };

  if (!open) return <button className="ai-fab" onClick={() => setOpen(true)} aria-label="Open data assistant" title="Data assistant">💬<span>AI</span></button>;
  const last = msgs[msgs.length - 1];
  return (
    <div className="ai-win" role="dialog" aria-label="Data assistant" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="ai-head"><div><b>Data assistant</b><small>Runs locally · your data never leaves this server</small></div>
        <span><button className="ghost" title="Clear" onClick={() => setMsgs(START)}>⟲</button><button className="ghost" onClick={() => setOpen(false)} aria-label="Close">✕</button></span></div>
      <div className="ai-body">
        {msgs.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role}`}>
            <div className="ai-bubble" data-no-i18n={m.role === 'bot' && i > 0 ? '' : undefined}>{m.text}</div>
            {m.note && <details className="ai-note"><summary>How are these numbers made?</summary><div data-no-i18n>{m.note}</div></details>}
            {m.table && (
              <div className="scroll" data-no-i18n><table className="ai-table"><thead><tr>{m.table.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{m.table.rows.map((r, j) => <tr key={j}>{r.map((v, k) => <td key={k}>{v}</td>)}</tr>)}</tbody></table></div>
            )}
          </div>
        ))}
        {busy && <div className="ai-msg bot"><div className="ai-bubble">…</div></div>}
        <div ref={end} />
      </div>
      {last?.role === 'bot' && last.suggestions?.length > 0 && <div className="ai-chips">{last.suggestions.map((s) => <button key={s} className="ghost" disabled={busy} onClick={() => send(s)}>{s}</button>)}</div>}
      <form className="ai-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input ref={box} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about your data…" maxLength={300} />
        <button disabled={busy || !text.trim()}>Send</button>
      </form>
    </div>
  );
}
