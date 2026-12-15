// Decompiled from dist/assets/AuditLogs-Bq93t6XI.js (original build). Reference only.
/* eslint-disable */
import { a as u, j as e, X as m } from "./index-DKnUZ0kk.js";
import { r as o } from "./vendor-react-618aZSeG.js";
import { S as h } from "./search-BRYNkofC.js";
import { C as v } from "./clock-CUhNU8-A.js";
import { U as y } from "./user-CCw8gplh.js";
import { F as f } from "./file-text-DzEjvY-Y.js";
const j = "df_audit_logs", b = (n, r) => {
  try {
    const s = localStorage.getItem(n);
    return s ? JSON.parse(s) : r;
  } catch {
    return r;
  }
}, T = () => {
  const { t: n } = u(), [r, s] = o.useState([]), [x, d] = o.useState(true), [i, l] = o.useState("");
  o.useEffect(() => {
    g();
  }, []);
  const g = async () => {
    d(true);
    const t = b(j, []);
    s(Array.isArray(t) ? t.slice(0, 100) : []), d(false);
  }, c = r.filter((t) => {
    const a = i.toLowerCase();
    return (t.user_name || "").toLowerCase().includes(a) || (t.action || "").toLowerCase().includes(a) || (t.target || "").toLowerCase().includes(a) || (t.details || "").toLowerCase().includes(a);
  }), p = (t) => t.includes("CREATE") || t.includes("ADD") ? "var(--accent-success)" : t.includes("DELETE") || t.includes("REMOVE") ? "#ef4444" : t.includes("UPDATE") || t.includes("EDIT") ? "#f59e0b" : "var(--brand-primary)";
  return e.jsxs("div", { className: "management-view", children: [e.jsxs("div", { className: "toolbar sticky-toolbar", style: { display: "flex", justifyContent: "space-between", marginBottom: "var(--space-6)", gap: "var(--space-4)", flexWrap: "wrap" }, children: [e.jsxs("div", { className: "search-box", style: { flex: 1, minWidth: "250px", maxWidth: "400px", display: "flex", alignItems: "center", background: "var(--bg-secondary)", padding: "0 var(--space-4)", borderRadius: "var(--border-radius-md)", border: "1px solid var(--border-color)", position: "relative" }, children: [e.jsx(h, { size: 18, color: "var(--text-muted)" }), e.jsx("input", { type: "text", placeholder: "Search logs by action, user or details...", value: i, onChange: (t) => l(t.target.value), style: { border: "none", background: "transparent", padding: "12px 32px 12px 12px", outline: "none", width: "100%", color: "var(--text-primary)" } }), i && e.jsx("button", { onClick: () => l(""), style: { position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center" }, children: e.jsx(m, { size: 16 }) })] }), e.jsxs("div", { style: { display: "flex", gap: "var(--space-3)", alignItems: "center", color: "var(--text-muted)", fontSize: "0.8125rem", fontWeight: 600 }, children: [e.jsx(v, { size: 16 }), " Showing latest 100 entries"] })] }), e.jsx("div", { className: "card", style: { padding: 0 }, children: x ? e.jsx("div", { style: { padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }, children: "Loading audit logs..." }) : e.jsx("div", { style: { overflowX: "auto", maxHeight: "calc(100vh - 250px)", overflowY: "auto" }, children: e.jsxs("table", { style: { width: "100%", borderCollapse: "collapse", minWidth: "800px" }, children: [e.jsx("thead", { style: { position: "sticky", top: 0, zIndex: 10 }, children: e.jsxs("tr", { style: { textAlign: "left", borderBottom: "1px solid var(--border-color)", background: "var(--bg-secondary)" }, children: [e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)", width: "200px" }, children: "Timestamp" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)", width: "200px" }, children: "User" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)", width: "150px" }, children: "Action" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)" }, children: "Target / Details" })] }) }), e.jsx("tbody", { children: c.length > 0 ? c.map((t) => e.jsxs("tr", { style: { borderBottom: "1px solid var(--border-color)", fontSize: "0.875rem" }, children: [e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", color: "var(--text-secondary)", fontFamily: "monospace" }, children: new Date(t.timestamp).toLocaleString() }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", fontWeight: 600 }, children: e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "8px" }, children: [e.jsx(y, { size: 14, color: "var(--brand-primary)" }), t.user_name] }) }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)" }, children: e.jsx("span", { style: { padding: "2px 8px", borderRadius: "4px", background: `${p(t.action || "")}15`, color: p(t.action || ""), fontSize: "0.75rem", fontWeight: 700 }, children: t.action }) }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", color: "var(--text-secondary)" }, children: e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "4px" }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, color: "var(--text-primary)" }, children: [e.jsx(f, { size: 14, color: "var(--text-muted)" }), " ", t.target || "System"] }), e.jsx("span", { style: { fontSize: "0.8125rem" }, children: t.details })] }) })] }, t.id)) : e.jsx("tr", { children: e.jsx("td", { colSpan: "4", style: { padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }, children: "No audit logs found." }) }) })] }) }) })] });
};
export {
  T as default
};
