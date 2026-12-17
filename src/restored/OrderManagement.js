// Decompiled from dist/assets/OrderManagement-BIs1H2ea.js (original build). Reference only.
/* eslint-disable */
import { c as ie, u as H, a as X, j as e, X as Z, M as i, b as le, C as ce } from "./index-DKnUZ0kk.js";
import { r as f, i as pe } from "./vendor-react-618aZSeG.js";
import { u as W, w as me, r as ue } from "./vendor-xlsx-BojT3SgY.js";
import { S as xe } from "./search-BRYNkofC.js";
import { U as J } from "./upload-BkPbjHOZ.js";
import { F as ge } from "./file-spreadsheet-_1-su-YZ.js";
import { T as he } from "./trash-2-DkZJu6Q1.js";
import { C as ye } from "./clipboard-Cv9by2fT.js";
const fe = [["path", { d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z", key: "sc7q7i" }]], ve = ie("funnel", fe), be = ({ isOpen: q, onClose: N, onImport: A }) => {
  const { customers: E, products: F, addProduct: _, addCustomer: D, addExceptions: I, months: O, confirmAction: v, showAlert: m } = H(), { t: d } = X(), z = pe(), [b, B] = f.useState(""), [S, u] = f.useState([]), [t, g] = f.useState("upload"), [p, h] = f.useState(false), [o, L] = f.useState(null), M = (r) => String(r || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase(), P = (r) => String(r || "").replace(/[^a-zA-Z0-9\u4e00-\u9faf\u3040-\u309f\u30a0-\u30ff]/g, "").toLowerCase(), K = (r) => {
    const s = r.target.files[0];
    if (!s) return;
    const l = new FileReader();
    l.onload = (a) => {
      try {
        const n = a.target.result, k = ue(n, { type: "binary" }), x = k.Sheets[k.SheetNames[0]], y = W.sheet_to_json(x, { header: 1 });
        Q(y);
      } catch (n) {
        console.error("File parsing error:", n), m(d(i.OrderManagement.ImportParseFailed), "error");
      }
    }, l.onerror = () => {
      m(d(i.OrderManagement.ImportReadFailed), "error");
    }, l.readAsBinaryString(s);
  }, ee = () => {
    try {
      if (!b.trim()) return;
      const r = b.trim().split(`
`).map((s) => s.includes("	") ? s.split("	") : s.split(/\s{2,}/));
      Q(r);
    } catch (r) {
      console.error("Paste parsing error:", r), m(d(i.OrderManagement.ImportPasteFailed), "error");
    }
  }, Q = (r) => {
    const s = [], l = r[0] && String(r[0][0] || "").toLowerCase().includes("order") ? 1 : 0;
    for (let a = l; a < r.length; a++) {
      const n = r[a];
      if (!n || n.length < 3) continue;
      let k = "", x = "", y = "", T = 0, C = "";
      const w = String(n[0] || "").trim(), se = String(n[1] || "").trim(), ne = (c) => /[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf]/.test(c);
      if (/^\d+$/.test(w) && w.length < 10 && !ne(w) && n.length >= 5 ? (k = w, x = se, y = String(n[2] || "").trim(), T = parseInt(n[3]) || 0, C = String(n[4] || "").trim()) : (x = w, y = String(n[1] || "").trim(), T = parseInt(n[2]) || 0, C = String(n[3] || "").trim()), !x && !y) continue;
      const R = E.find((c) => c.code?.trim().toLowerCase() === x.toLowerCase() || P(c.code) === P(x)), Y = F.find((c) => (c.partNo || "").trim().toLowerCase() === y.toLowerCase() || M(c.partNo) === M(y));
      let V = -1, G = "";
      if (C) try {
        let c;
        const U = Number(C);
        if (!isNaN(U) && U > 3e4 ? c = new Date(Math.round((U - 25569) * 86400 * 1e3)) : c = new Date(C), !isNaN(c.getTime())) {
          const oe = `${c.getFullYear()}-${(c.getMonth() + 1).toString().padStart(2, "0")}`, $ = O.findIndex((de) => de.key === oe);
          $ !== -1 && (V = $, G = O[$].label);
        }
      } catch (c) {
        console.warn("Date parsing issue:", c);
      }
      let j = "";
      x ? R ? Y ? T <= 0 ? j = "Invalid quantity" : V === -1 && (j = "Date out of range") : j = "Product not found" : j = "Customer Code not found" : j = "Customer Code is missing", s.push({ orderId: k, customer: R?.name || x || "Unknown", customerCode: R?.code || x, customerId: R?.id, pn: y, productId: Y?.partNo, month: G || C, monthIndex: V, quantity: T, isValid: !j, error: j });
    }
    return u(s), s;
  }, te = (r) => {
    v(d(i.OrderManagement.QuickAddProductConfirm, { partNo: r }), async () => {
      try {
        const s = await _({ partNo: r });
        u((l) => l.map((a) => {
          if (a.error === "Product not found" && M(a.pn) === M(r)) {
            const n = !!a.customerId && a.quantity > 0 && a.monthIndex !== -1;
            return { ...a, productId: s.partNo, isValid: n, error: n ? "" : a.error };
          }
          return a;
        })), m(d(i.OrderManagement.ProductAdded), "success");
      } catch (s) {
        m(d(i.OrderManagement.ErrorPrefix, { message: s.message }), "error");
      }
    });
  }, re = (r) => {
    v(d(i.OrderManagement.QuickAddCustomerConfirm, { name: r }), async () => {
      try {
        const s = await D({ name: r });
        u((l) => l.map((a) => {
          if (a.error === "Customer Code not found" && P(a.customerCode) === P(r)) {
            const n = !!a.productId && a.quantity > 0 && a.monthIndex !== -1;
            return { ...a, customerId: s.id, customer: s.name, customerCode: s.code, isValid: n, error: n ? "" : a.error };
          }
          return a;
        })), m(d(i.OrderManagement.CustomerAdded), "success");
      } catch (s) {
        m(d(i.OrderManagement.ErrorPrefix, { message: s.message }), "error");
      }
    });
  }, ae = async () => {
    if (!p) {
      h(true), L(null);
      try {
        let r = S;
        if (r.length === 0 && t === "paste" && b.trim()) {
          const a = b.trim().split(`
`).map((n) => n.includes("	") ? n.split("	") : n.split(/\s{2,}/));
          r = Q(a);
        }
        const s = r.filter((a) => a.isValid).map((a) => ({ orderId: a.orderId, customerId: a.customerId, customerName: a.customer, pn: a.pn, quantity: a.quantity, monthIndex: a.monthIndex, monthLabel: a.month })), l = r.filter((a) => !a.isValid);
        if (s.length === 0 && l.length === 0) {
          L({ type: "info", message: d(i.OrderManagement.ImportNoData), hasInvalid: false }), h(false);
          return;
        }
        if (s.length > 0 && await A(s), l.length > 0) {
          I(l);
          const a = s.length > 0 ? d(i.OrderManagement.ImportSummaryWithErrors, { valid: s.length, invalid: l.length }) : d(i.OrderManagement.ImportSummaryNoValid, { invalid: l.length });
          L({ type: s.length > 0 ? "success" : "info", message: a, hasInvalid: true });
        } else s.length > 0 && L({ type: "success", message: d(i.OrderManagement.ImportSummarySuccess, { valid: s.length }), hasInvalid: false });
      } catch (r) {
        console.error("Import failed:", r), m(d(i.OrderManagement.ImportGenericFailure), "error");
      } finally {
        h(false);
      }
    }
  };
  return q ? e.jsx("div", { className: "modal-overlay", style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 2e3, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }, children: e.jsxs("div", { className: "modal-content", style: { backgroundColor: "var(--bg-primary)", borderRadius: "12px", width: "90%", maxWidth: "800px", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "var(--shadow-2xl)" }, children: [e.jsxs("div", { className: "modal-header", style: { padding: "var(--space-4) var(--space-6)", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [e.jsx("h2", { style: { fontSize: "1.25rem", fontWeight: 700 }, children: "Import Sales Orders" }), e.jsx("button", { onClick: N, style: { background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }, children: e.jsx(Z, {}) })] }), e.jsxs("div", { className: "modal-body", style: { padding: "var(--space-6)", overflowY: "auto", flex: 1 }, children: [e.jsxs("div", { className: "tabs", style: { display: "flex", gap: "var(--space-4)", marginBottom: "var(--space-4)" }, children: [e.jsxs("button", { className: `tab-btn ${t === "upload" ? "active" : ""}`, onClick: () => g("upload"), style: { padding: "8px 16px", borderRadius: "6px", border: "1px solid var(--border-color)", background: t === "upload" ? "var(--brand-primary)" : "var(--bg-secondary)", color: t === "upload" ? "white" : "var(--text-primary)", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }, children: [e.jsx(J, { size: 16 }), " Upload Excel"] }), e.jsxs("button", { className: `tab-btn ${t === "paste" ? "active" : ""}`, onClick: () => g("paste"), style: { padding: "8px 16px", borderRadius: "6px", border: "1px solid var(--border-color)", background: t === "paste" ? "var(--brand-primary)" : "var(--bg-secondary)", color: t === "paste" ? "white" : "var(--text-primary)", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }, children: [e.jsx(ye, { size: 16 }), " Paste from Clipboard"] })] }), t === "upload" ? e.jsxs("div", { className: "upload-area", style: { border: "2px dashed var(--border-color)", padding: "var(--space-8)", textAlign: "center", borderRadius: "8px", background: "var(--bg-secondary)" }, children: [e.jsx("p", { style: { color: "var(--text-muted)", marginBottom: "var(--space-4)" }, children: "Drop your Excel file here or click to browse" }), e.jsx("input", { type: "file", accept: ".xlsx, .xls, .csv", onChange: K })] }) : e.jsxs("div", { className: "paste-area", children: [e.jsx("textarea", { value: b, onChange: (r) => B(r.target.value), placeholder: "Paste data here (Tab-separated from Excel)...", style: { width: "100%", height: "150px", padding: "12px", border: "1px solid var(--border-color)", borderRadius: "8px", fontSize: "0.875rem", background: "var(--bg-secondary)", color: "var(--text-primary)" } }), e.jsx("button", { className: "btn-primary", onClick: ee, style: { marginTop: "var(--space-3)" }, children: "Process Pasted Data" })] }), o && e.jsxs("div", { style: { marginTop: "var(--space-4)", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "12px", background: o.type === "success" ? "rgba(34, 197, 94, 0.08)" : "var(--bg-secondary)" }, children: [e.jsx("div", { style: { fontSize: "0.875rem", color: "var(--text-primary)", marginBottom: o.hasInvalid ? "8px" : 0 }, children: o.message }), o.hasInvalid && e.jsx("button", { className: "btn-secondary", onClick: () => z("/exceptions"), children: "Go to Exceptions" })] }), S.length > 0 && e.jsxs("div", { className: "preview-section", style: { marginTop: "var(--space-6)" }, children: [e.jsxs("h3", { style: { fontSize: "0.95rem", fontWeight: 700, marginBottom: "var(--space-2)" }, children: ["Data Preview (", S.length, " rows)"] }), e.jsx("div", { className: "preview-table", style: { border: "1px solid var(--border-color)", borderRadius: "8px", maxHeight: "250px", overflow: "auto" }, children: e.jsxs("table", { style: { width: "100%", fontSize: "0.75rem", borderCollapse: "collapse" }, children: [e.jsx("thead", { style: { background: "var(--bg-tertiary)", position: "sticky", top: 0 }, children: e.jsxs("tr", { children: [e.jsx("th", { style: { padding: "8px", textAlign: "left" }, children: "Order ID" }), e.jsx("th", { style: { padding: "8px", textAlign: "left" }, children: "Customer" }), e.jsx("th", { style: { padding: "8px", textAlign: "left" }, children: "Part Number" }), e.jsx("th", { style: { padding: "8px", textAlign: "left" }, children: "Month" }), e.jsx("th", { style: { padding: "8px", textAlign: "right" }, children: "Qty" }), e.jsx("th", { style: { padding: "8px", textAlign: "center" }, children: "Status" })] }) }), e.jsx("tbody", { children: S.map((r, s) => e.jsxs("tr", { style: { borderBottom: "1px solid var(--border-color)", background: r.isValid ? "transparent" : "rgba(239, 68, 68, 0.05)" }, children: [e.jsx("td", { style: { padding: "8px", color: "var(--text-muted)" }, children: r.orderId }), e.jsxs("td", { style: { padding: "8px" }, children: [e.jsx("div", { style: { fontWeight: 600 }, children: r.customerCode }), e.jsx("div", { style: { fontSize: "0.65rem", color: "var(--text-muted)" }, children: r.customer })] }), e.jsx("td", { style: { padding: "8px" }, children: r.pn }), e.jsx("td", { style: { padding: "8px" }, children: r.month }), e.jsx("td", { style: { padding: "8px", textAlign: "right" }, children: r.quantity.toLocaleString() }), e.jsx("td", { style: { padding: "8px", textAlign: "center" }, children: e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", color: r.isValid ? "var(--accent-success)" : "var(--accent-danger)" }, children: [r.isValid ? e.jsx(le, { size: 14 }) : e.jsx(ce, { size: 14 }), !r.isValid && e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "8px" }, children: [e.jsx("span", { style: { fontSize: "0.65rem", fontWeight: 600 }, children: r.error }), r.error === "Product not found" && e.jsx("button", { onClick: () => te(r.pn), style: { padding: "2px 6px", fontSize: "0.6rem", borderRadius: "4px", border: "1px solid var(--accent-danger)", background: "transparent", color: "var(--accent-danger)", cursor: "pointer" }, children: "Quick Add" }), (r.error === "Customer not found" || r.error === "Customer Code not found") && e.jsx("button", { onClick: () => re(r.customerCode), style: { padding: "2px 6px", fontSize: "0.6rem", borderRadius: "4px", border: "1px solid var(--accent-danger)", background: "transparent", color: "var(--accent-danger)", cursor: "pointer" }, children: "Quick Add" })] })] }) })] }, s)) })] }) })] })] }), e.jsxs("div", { className: "modal-footer", style: { padding: "var(--space-4) var(--space-6)", borderTop: "1px solid var(--border-color)", display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }, children: [e.jsx("button", { className: "btn-secondary", onClick: N, disabled: p, children: "Cancel" }), e.jsx("button", { className: "btn-primary", disabled: S.length === 0 || p, onClick: ae, children: p ? "Processing..." : "Confirm Import" })] })] }) }) : null;
}, Oe = () => {
  const { customers: q, importOrdersData: N, terminatedOrders: A, terminateOrder: E, detailedOrders: F, showAlert: _ } = H(), { t: D } = X(), [I, O] = f.useState("all"), [v, m] = f.useState(""), [d, z] = f.useState(false), b = (t) => {
    E(t);
    const g = !A.has(t);
    _(D(g ? i.OrderManagement.OrderTerminated : i.OrderManagement.OrderReactivated), "success");
  }, B = () => {
    if (u.length === 0) return;
    const t = ["Order ID", "Customer", "Product Model", "Qty", "Requested", "Confirmed", "Actual", "Status", "Terminated"], g = u.map((o) => [o.orderNo || o.id, o.customerName, o.productId, o.quantity, new Date(o.requestedDate).toLocaleDateString(), new Date(o.confirmedDate).toLocaleDateString(), o.actualDate ? new Date(o.actualDate).toLocaleDateString() : "", o.status, o.isTerminated ? "Yes" : "No"]), p = W.aoa_to_sheet([t, ...g]), h = W.book_new();
    W.book_append_sheet(h, p, "Sales Orders"), me(h, `Sales_Orders_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.xlsx`);
  }, u = F.map((t) => ({ ...t, isTerminated: !!t.is_terminated || A.has(t.id) })).filter((t) => {
    const g = I === "all" || t.customerName === I, p = v.toLowerCase(), h = v === "" || String(t.id || "").toLowerCase().includes(p) || String(t.orderNo || "").toLowerCase().includes(p) || String(t.productId || "").toLowerCase().includes(p) || String(t.customerName || "").toLowerCase().includes(p) || String(t.customerId || "").toLowerCase().includes(p) || String(t.quantity || "").toLowerCase().includes(p);
    return g && h;
  });
  return e.jsxs("div", { className: "management-view", children: [e.jsxs("div", { className: "toolbar sticky-toolbar", style: { display: "flex", justifyContent: "space-between", marginBottom: "var(--space-6)", gap: "var(--space-4)", flexWrap: "wrap" }, children: [e.jsxs("div", { style: { display: "flex", gap: "var(--space-4)", flex: 1, minWidth: "300px" }, children: [e.jsxs("div", { className: "select-container", style: { display: "flex", alignItems: "center", background: "var(--bg-secondary)", padding: "0 var(--space-4)", borderRadius: "8px", border: "1px solid var(--border-color)", minWidth: "200px" }, children: [e.jsx(ve, { size: 18, color: "var(--text-muted)" }), e.jsxs("select", { value: I, onChange: (t) => O(t.target.value), style: { padding: "12px", border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "0.875rem", color: "var(--text-primary)" }, children: [e.jsx("option", { value: "all", children: "All Customers" }), q.map((t) => e.jsx("option", { value: t.name, children: t.name }, t.id))] })] }), e.jsxs("div", { className: "search-box", style: { flex: 1, maxWidth: "400px", display: "flex", alignItems: "center", background: "var(--bg-secondary)", padding: "0 var(--space-4)", borderRadius: "8px", border: "1px solid var(--border-color)", position: "relative" }, children: [e.jsx(xe, { size: 18, color: "var(--text-muted)" }), e.jsx("input", { type: "text", placeholder: "Search Order ID, PN, Customer, Qty...", value: v, onChange: (t) => m(t.target.value), style: { border: "none", background: "transparent", padding: "12px 32px 12px 12px", outline: "none", width: "100%", color: "var(--text-primary)" } }), v && e.jsx("button", { onClick: () => m(""), style: { position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center" }, children: e.jsx(Z, { size: 16 }) })] })] }), e.jsxs("div", { style: { display: "flex", gap: "var(--space-3)" }, children: [e.jsxs("button", { className: "btn-secondary", onClick: () => z(true), children: [e.jsx(J, { size: 18 }), e.jsx("span", { children: "Import Orders" })] }), e.jsxs("button", { className: "btn-secondary", onClick: B, children: [e.jsx(ge, { size: 18 }), e.jsx("span", { children: "Export Excel" })] })] })] }), e.jsxs("div", { className: "card", style: { padding: 0 }, children: [e.jsx("div", { style: { overflowX: "auto" }, children: e.jsxs("table", { style: { width: "100%", borderCollapse: "collapse", minWidth: "800px" }, children: [e.jsx("thead", { children: e.jsxs("tr", { style: { textAlign: "left", background: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)" }, children: [e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Order ID" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Customer" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Product Model" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Qty" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Requested" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Confirmed" }), e.jsx("th", { style: { padding: "var(--space-4)" }, children: "Actual" }), e.jsx("th", { style: { padding: "var(--space-4)", textAlign: "center" }, children: "Status" }), e.jsx("th", { style: { padding: "var(--space-4)", textAlign: "right" }, children: "Actions" })] }) }), e.jsx("tbody", { children: u.length > 0 ? u.slice(0, 50).map((t) => e.jsxs("tr", { style: { borderBottom: "1px solid var(--border-color)", opacity: t.isTerminated ? 0.6 : 1, backgroundColor: t.isTerminated ? "var(--bg-tertiary)" : "transparent" }, children: [e.jsx("td", { style: { padding: "var(--space-4)", fontSize: "0.8125rem", color: "var(--text-muted)" }, children: t.orderNo || t.id }), e.jsx("td", { style: { padding: "var(--space-4)", fontWeight: 600 }, children: t.customerName }), e.jsx("td", { style: { padding: "var(--space-4)" }, children: e.jsx("span", { style: { padding: "2px 8px", background: "var(--brand-light)", color: "var(--brand-primary)", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 600 }, children: t.productId }) }), e.jsx("td", { style: { padding: "var(--space-4)", fontWeight: 700 }, children: t.quantity.toLocaleString() }), e.jsx("td", { style: { padding: "var(--space-4)", fontSize: "0.8125rem" }, children: new Date(t.requestedDate).toLocaleDateString() }), e.jsx("td", { style: { padding: "var(--space-4)", fontSize: "0.8125rem" }, children: new Date(t.confirmedDate).toLocaleDateString() }), e.jsx("td", { style: { padding: "var(--space-4)", fontSize: "0.8125rem", color: t.actualDate ? "inherit" : "var(--text-muted)" }, children: t.actualDate ? new Date(t.actualDate).toLocaleDateString() : "-" }), e.jsx("td", { style: { padding: "var(--space-4)", textAlign: "center" }, children: e.jsx("span", { style: { padding: "2px 8px", borderRadius: "12px", background: t.status === "Shipped" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: t.status === "Shipped" ? "#22c55e" : "#f59e0b", fontSize: "0.72rem", fontWeight: 700 }, children: t.status }) }), e.jsx("td", { style: { padding: "var(--space-4)", textAlign: "right" }, children: e.jsx("button", { onClick: () => b(t.id), style: { border: "none", background: "transparent", color: t.isTerminated ? "var(--brand-primary)" : "var(--accent-danger)", cursor: "pointer", padding: "4px" }, title: t.isTerminated ? "Reactivate Order" : "Terminate Order", children: e.jsx(he, { size: 16 }) }) })] }, t.id)) : e.jsx("tr", { children: e.jsx("td", { colSpan: "7", style: { padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }, children: "No orders found. Map an import or add manually." }) }) })] }) }), u.length > 50 && e.jsxs("div", { style: { padding: "var(--space-4)", textAlign: "center", color: "var(--text-muted)", fontSize: "0.8125rem" }, children: ["Showing top 50 orders. Total ", u.length, " orders found."] })] }), e.jsx(be, { isOpen: d, onClose: () => z(false), onImport: N }), e.jsx("style", { children: `
                @keyframes toastSlideUp {
                    from { transform: translate(-50%, 100%); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
            ` })] });
};
export {
  Oe as default
};
