// Decompiled from dist/assets/UserManagement-BP19LkIh.js (original build). Reference only.
/* eslint-disable */
import { u as k, a as I, j as e, X as A } from "./index-DKnUZ0kk.js";
import { r as c } from "./vendor-react-618aZSeG.js";
import { S as L } from "./search-BRYNkofC.js";
import { P as D, a as R } from "./plus-Cd_D52lH.js";
import { T as N } from "./trash-2-DkZJu6Q1.js";
const v = "df_users", j = "df_audit_logs", w = (s, d) => {
  try {
    const i = localStorage.getItem(s);
    return i ? JSON.parse(i) : d;
  } catch {
    return d;
  }
}, h = (s, d) => {
  localStorage.setItem(s, JSON.stringify(d));
}, B = () => {
  const { user: s, confirmAction: d, showAlert: i } = k(), { t: U } = I(), [u, a] = c.useState([]), [p, m] = c.useState(true), [g, y] = c.useState(""), [b, r] = c.useState(false), [f, x] = c.useState(null);
  c.useEffect(() => {
    S();
  }, []);
  const S = async () => {
    m(true);
    const t = w(v, []);
    a(Array.isArray(t) ? t : []), m(false);
  }, n = (t) => {
    d("Are you sure you want to delete this user?", async () => {
      try {
        const o = u.filter((C) => C.id !== t);
        h(v, o), a(o), i("User deleted successfully.", "success");
        const E = w(j, []);
        E.unshift({ id: `log-${Date.now()}-${Math.floor(Math.random() * 1e3)}`, timestamp: (/* @__PURE__ */ new Date()).toISOString(), user_name: s?.name || "System", action: "DELETE_USER", target: `User ID: ${t}`, details: "Deleted a user account" }), h(j, E.slice(0, 300));
      } catch (o) {
        i(`Failed to delete: ${o.message}`, "error");
      }
    });
  }, l = u.filter((t) => {
    const o = g.toLowerCase();
    return (t.name || "").toLowerCase().includes(o) || (t.username || "").toLowerCase().includes(o) || (t.email || "").toLowerCase().includes(o);
  });
  return e.jsxs("div", { className: "management-view", children: [e.jsxs("div", { className: "toolbar sticky-toolbar", style: { display: "flex", justifyContent: "space-between", marginBottom: "var(--space-6)", gap: "var(--space-4)", flexWrap: "wrap" }, children: [e.jsxs("div", { className: "search-box", style: { flex: 1, minWidth: "250px", maxWidth: "400px", display: "flex", alignItems: "center", background: "var(--bg-secondary)", padding: "0 var(--space-4)", borderRadius: "var(--border-radius-md)", border: "1px solid var(--border-color)", position: "relative" }, children: [e.jsx(L, { size: 18, color: "var(--text-muted)" }), e.jsx("input", { type: "text", placeholder: "Search users by name, username or email...", value: g, onChange: (t) => y(t.target.value), style: { border: "none", background: "transparent", padding: "12px 32px 12px 12px", outline: "none", width: "100%", color: "var(--text-primary)" } }), g && e.jsx("button", { onClick: () => y(""), style: { position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center" }, children: e.jsx(A, { size: 16 }) })] }), e.jsx("div", { style: { display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }, children: e.jsxs("button", { className: "btn-primary", onClick: () => {
    x(null), r(true);
  }, children: [e.jsx(D, { size: 18 }), e.jsx("span", { children: "Add User" })] }) })] }), e.jsx("div", { className: "card", style: { padding: 0 }, children: p ? e.jsx("div", { style: { padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }, children: "Loading users..." }) : e.jsx("div", { style: { overflowX: "auto", maxHeight: "calc(100vh - 250px)", overflowY: "auto" }, children: e.jsxs("table", { style: { width: "100%", borderCollapse: "collapse", minWidth: "800px" }, children: [e.jsx("thead", { style: { position: "sticky", top: 0, zIndex: 10 }, children: e.jsxs("tr", { style: { textAlign: "left", borderBottom: "1px solid var(--border-color)", background: "var(--bg-secondary)" }, children: [e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)" }, children: "Name" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)" }, children: "Username" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)" }, children: "Email" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)" }, children: "Role" }), e.jsx("th", { style: { padding: "var(--space-4) var(--space-6)", textAlign: "right" }, children: "Actions" })] }) }), e.jsx("tbody", { children: l.length > 0 ? l.map((t) => e.jsxs("tr", { style: { borderBottom: "1px solid var(--border-color)" }, children: [e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", fontWeight: 600 }, children: t.name }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", color: "var(--text-secondary)" }, children: t.username }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", color: "var(--text-secondary)" }, children: t.email || "-" }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)" }, children: e.jsx("span", { style: { padding: "2px 8px", borderRadius: "12px", background: t.role === "admin" ? "rgba(59, 130, 246, 0.15)" : "rgba(100, 116, 139, 0.15)", color: t.role === "admin" ? "#3b82f6" : "var(--text-muted)", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }, children: t.role || "user" }) }), e.jsx("td", { style: { padding: "var(--space-4) var(--space-6)", textAlign: "right" }, children: e.jsxs("div", { style: { display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }, children: [e.jsx("button", { onClick: () => {
    x(t), r(true);
  }, title: "Edit User", style: { border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer" }, onMouseEnter: (o) => o.currentTarget.style.color = "var(--brand-primary)", onMouseLeave: (o) => o.currentTarget.style.color = "var(--text-muted)", children: e.jsx(R, { size: 16 }) }), e.jsx("button", { onClick: () => n(t.id), title: "Delete User", style: { border: "none", background: "transparent", color: "var(--text-muted)", cursor: "pointer" }, onMouseEnter: (o) => o.currentTarget.style.color = "var(--accent-danger)", onMouseLeave: (o) => o.currentTarget.style.color = "var(--text-muted)", disabled: s?.id === t.id, children: e.jsx(N, { size: 16, style: { opacity: s?.id === t.id ? 0.3 : 1 } }) })] }) })] }, t.id)) : e.jsx("tr", { children: e.jsx("td", { colSpan: "5", style: { padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }, children: "No users found." }) }) })] }) }) }), b && e.jsx(T, { user: f, onClose: () => r(false), onSaved: () => {
    r(false), S(), i("User saved successfully.", "success");
  }, currentUser: s })] });
}, T = ({ user: s, onClose: d, onSaved: i, currentUser: U }) => {
  const { showAlert: u } = k(), [a, p] = c.useState(s || { username: "", name: "", email: "", role: "user", password: "" }), [m, g] = c.useState(false), y = (r) => r?.message || "Unknown error", b = async () => {
    g(true);
    try {
      let r = a.password ? btoa(a.password) : void 0;
      const f = { username: a.username, name: a.name, email: a.email, role: a.role }, x = w(v, []);
      if (!Array.isArray(x)) throw new Error("Local users data is corrupted");
      if (x.find((n) => n.username === a.username && n.id !== s?.id)) throw new Error("Username already exists");
      if (s) {
        const n = x.map((l) => l.id !== s.id ? l : { ...l, ...f, password: r || l.password });
        h(v, n);
      } else {
        if (!a.password) throw new Error("Password is required for new users");
        const n = `usr-${Date.now()}`, l = [{ ...f, password: r, id: n, created_at: (/* @__PURE__ */ new Date()).toISOString() }, ...x];
        h(v, l);
      }
      try {
        const n = w(j, []);
        n.unshift({ id: `log-${Date.now()}-${Math.floor(Math.random() * 1e3)}`, timestamp: (/* @__PURE__ */ new Date()).toISOString(), user_name: U?.name || "System", action: s ? "UPDATE_USER" : "CREATE_USER", target: a.username, details: s ? "Updated user details" : "Created a new user account" }), h(j, n.slice(0, 300));
      } catch {
        u(s ? "User updated, but failed to write audit log." : "User created, but failed to write audit log.", "warning");
      }
      i();
    } catch (r) {
      u("Error saving: " + y(r), "error");
    }
    g(false);
  };
  return e.jsx("div", { className: "modal-overlay", style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 2e3, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }, children: e.jsxs("div", { className: "modal-content", style: { backgroundColor: "var(--bg-primary)", borderRadius: "12px", width: "90%", maxWidth: "450px", padding: "var(--space-6)", boxShadow: "var(--shadow-2xl)" }, onKeyDown: (r) => {
    r.key === "Enter" && b();
  }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-6)" }, children: [e.jsx("h2", { style: { fontSize: "1.25rem", fontWeight: 700 }, children: s ? "Edit User" : "Add New User" }), e.jsx("button", { onClick: d, style: { background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }, children: e.jsx(A, {}) })] }), e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "var(--space-4)" }, children: [e.jsxs("div", { children: [e.jsx("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: "FULL NAME" }), e.jsx("input", { type: "text", value: a.name, onChange: (r) => p({ ...a, name: r.target.value }), style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" } })] }), e.jsxs("div", { children: [e.jsx("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: "USERNAME (LOGIN ID)" }), e.jsx("input", { type: "text", value: a.username, onChange: (r) => p({ ...a, username: r.target.value }), style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" } })] }), e.jsxs("div", { children: [e.jsx("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: "EMAIL" }), e.jsx("input", { type: "email", value: a.email, onChange: (r) => p({ ...a, email: r.target.value }), style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" } })] }), e.jsxs("div", { children: [e.jsxs("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: ["PASSWORD ", s && "(Leave blank to keep unchanged)"] }), e.jsx("input", { type: "password", value: a.password, onChange: (r) => p({ ...a, password: r.target.value }), placeholder: s ? "Enter new password..." : "Required", style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" } })] }), e.jsxs("div", { children: [e.jsx("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: "ROLE" }), e.jsxs("select", { value: a.role, onChange: (r) => p({ ...a, role: r.target.value }), style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" }, children: [e.jsx("option", { value: "user", children: "Standard User" }), e.jsx("option", { value: "admin", children: "Admin" })] })] })] }), e.jsxs("div", { style: { marginTop: "var(--space-8)", display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }, children: [e.jsx("button", { className: "btn-secondary", onClick: d, disabled: m, children: "Cancel" }), e.jsx("button", { className: "btn-primary", onClick: b, disabled: m, children: m ? "Saving..." : "Save User" })] })] }) });
};
export {
  B as default
};
