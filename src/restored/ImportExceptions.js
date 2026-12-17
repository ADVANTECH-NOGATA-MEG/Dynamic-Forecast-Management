// Decompiled from dist/assets/ImportExceptions-vCA88MSS.js (original build). Reference only.
/* eslint-disable */
import { c as N, u as T, j as e, C as O, b as D } from "./index-DKnUZ0kk.js";
import { r as g, L as F } from "./vendor-react-618aZSeG.js";
import { R as S } from "./refresh-cw-Sz5Vff8V.js";
import { T as A } from "./trash-2-DkZJu6Q1.js";
import { S as H } from "./search-BRYNkofC.js";
import { C as V } from "./calendar-7mTmLaIC.js";
const Y = [["path", { d: "m12 19-7-7 7-7", key: "1l729n" }], ["path", { d: "M19 12H5", key: "x3x0zl" }]], Z = N("arrow-left", Y);
const U = [["path", { d: "M12 22V12", key: "d0xqtd" }], ["path", { d: "M16 17h6", key: "1ook5g" }], ["path", { d: "M19 14v6", key: "1ckrd5" }], ["path", { d: "M21 10.535V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955", key: "28k6lz" }], ["path", { d: "M3.29 7 12 12l8.71-5", key: "19ckod" }], ["path", { d: "m7.5 4.27 8.997 5.148", key: "9yrvtv" }]], z = N("package-plus", U);
const W = [["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }], ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }], ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]], G = N("user-plus", W), oe = () => {
  const { importExceptions: C, clearException: f, importOrdersData: w, customers: P, products: b, addCustomer: k, addProduct: v, confirmAction: h, showAlert: c } = T(), [m, R] = g.useState(""), [p, i] = g.useState(false), [n, x] = g.useState([]), y = (t) => String(t || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase(), j = (t) => String(t || "").replace(/[^a-zA-Z0-9\u4e00-\u9faf\u3040-\u309f\u30a0-\u30ff]/g, "").toLowerCase(), I = (t) => !String(t.customerCode || "").trim() || t.error === "Customer Code is missing", L = (t) => {
    const s = String(t.customerCode || "").trim(), r = String(t.customer || "").trim();
    return P.find((o) => s && (o.code?.trim().toLowerCase() === s.toLowerCase() || j(o.code) === j(s)) || r && (o.name?.trim().toLowerCase() === r.toLowerCase() || j(o.name) === j(r)));
  }, d = C.filter((t) => (t.customer || "").toLowerCase().includes(m.toLowerCase()) || (t.customerCode || "").toLowerCase().includes(m.toLowerCase()) || (t.pn || "").toLowerCase().includes(m.toLowerCase()) || (t.orderId || "").toLowerCase().includes(m.toLowerCase()) || (t.error || "").toLowerCase().includes(m.toLowerCase())), E = (t) => {
    h(`Create new product "${t.pn}"?`, async () => {
      try {
        await v({ partNo: t.pn }), c("Product added. You can now retry this row.", "success");
      } catch (s) {
        c("Error: " + s.message, "error");
      }
    });
  }, $ = (t) => {
    const s = String(t.customerCode || t.customer || "").trim();
    if (!s) {
      c("Customer code is missing in this row. Please edit source file and re-import.", "error");
      return;
    }
    h(`Create new customer "${s}"?`, async () => {
      try {
        await k({ name: s, code: s }), c("Customer added. You can now retry this row.", "success");
      } catch (r) {
        c("Error: " + r.message, "error");
      }
    });
  }, Q = async (t) => {
    i(true);
    try {
      if (I(t)) {
        c("Customer code is missing in this row. Please fix the source row and import again.", "error"), i(false);
        return;
      }
      const s = L(t), r = b.find((a) => (a.partNo || "").trim().toLowerCase() === t.pn?.toLowerCase() || y(a.partNo) === y(t.pn));
      if (!s || !r) {
        c(`Still missing ${s ? "" : "Customer"} ${!s && !r ? "& " : ""} ${r ? "" : "Product"}.`, "error"), i(false);
        return;
      }
      const o = { orderId: t.orderId, customerId: s.id, customerName: s.name, pn: r.partNo, quantity: t.quantity, monthIndex: t.monthIndex, monthLabel: t.month };
      await w([o]), f(t.exceptionId), c("Row successfully imported!", "success");
    } catch (s) {
      c("Retry failed: " + s.message, "error");
    } finally {
      i(false);
    }
  }, q = (t) => {
    x((s) => s.includes(t) ? s.filter((r) => r !== t) : [...s, t]);
  }, M = () => {
    n.length === d.length ? x([]) : x(d.map((t) => t.exceptionId));
  }, B = async () => {
    const t = C.filter((o) => n.includes(o.exceptionId)), s = [...new Set(t.filter((o) => o.error === "Product not found").map((o) => o.pn))], r = [...new Set(t.filter((o) => o.error === "Customer not found" || o.error === "Customer Code not found").map((o) => String(o.customerCode || o.customer || "").trim()).filter(Boolean))];
    if (s.length === 0 && r.length === 0) {
      c("No missing products or customers found in selection.", "info");
      return;
    }
    h(`This will attempt to add ${s.length} products and ${r.length} customers. Continue?`, async () => {
      i(true);
      let o = 0, a = 0;
      for (const u of s) try {
        await v({ partNo: u }), o++;
      } catch {
        a++;
      }
      for (const u of r) try {
        await k({ name: u }), o++;
      } catch {
        a++;
      }
      c(`Batch Quick Add Complete: ${o} added, ${a} failed.`, o > 0 ? "success" : "error"), i(false);
    });
  }, _ = () => {
    const t = C.filter((s) => n.includes(s.exceptionId));
    h(`Attempt to re-import ${t.length} selected rows?`, async () => {
      i(true);
      let s = 0, r = 0;
      for (const o of t) {
        if (I(o)) {
          r++;
          continue;
        }
        const a = L(o), u = b.find((l) => (l.partNo || "").trim().toLowerCase() === o.pn?.toLowerCase() || y(l.partNo) === y(o.pn));
        if (a && u) try {
          const l = { orderId: o.orderId, customerId: a.id, customerName: a.name, pn: u.partNo, quantity: o.quantity, monthIndex: o.monthIndex, monthLabel: o.month };
          await w([l]), f(o.exceptionId), s++;
        } catch {
          r++;
        }
        else r++;
      }
      c(`Batch Retry Complete: ${s} successful, ${r} still pending (including rows with missing customer code).`, s > 0 ? "success" : "info"), x([]), i(false);
    });
  };
  return e.jsxs("div", { className: "exceptions-page", children: [e.jsxs("div", { className: "exceptions-header", children: [e.jsx(F, { to: "/orders", className: "back-btn", children: e.jsx(Z, { size: 20 }) }), e.jsxs("div", { className: "header-info", children: [e.jsxs("h1", { className: "flex items-center gap-2", children: [e.jsx(O, { className: "text-warning", style: { color: "var(--accent-warning)" } }), "Import Exceptions"] }), e.jsx("p", { className: "text-muted", children: "Review and resolve rows that failed during Sales Order import." })] })] }), e.jsxs("div", { className: "exceptions-card", children: [n.length > 0 && e.jsxs("div", { className: "batch-actions-toolbar", children: [e.jsxs("div", { className: "batch-info", children: [n.length, " Rows Selected"] }), e.jsxs("div", { className: "batch-buttons", children: [e.jsxs("button", { className: "btn-batch primary", onClick: B, disabled: p, children: [e.jsx(z, { size: 16 }), " Batch Quick Add"] }), e.jsxs("button", { className: "btn-batch secondary", onClick: _, disabled: p, children: [e.jsx(S, { size: 16, className: p ? "spin" : "" }), " Batch Retry"] }), e.jsxs("button", { className: "btn-batch", style: { color: "var(--accent-danger)" }, onClick: () => {
    h(`Remove ${n.length} items?`, () => {
      n.forEach((t) => f(t)), x([]);
    });
  }, children: [e.jsx(A, { size: 16 }), " Batch Remove"] })] })] }), e.jsxs("div", { className: "exceptions-toolbar", children: [e.jsxs("div", { className: "search-input-container", children: [e.jsx(H, { size: 16, className: "text-muted" }), e.jsx("input", { type: "text", placeholder: "Search by Order ID, Customer, or PN...", value: m, onChange: (t) => R(t.target.value) })] }), e.jsxs("div", { className: "badge-info", children: [e.jsx("strong", { children: d.length }), " Exceptions Pending"] })] }), e.jsx("div", { className: "table-container", style: { border: "none", borderRadius: 0 }, children: e.jsxs("table", { children: [e.jsx("thead", { children: e.jsxs("tr", { children: [e.jsx("th", { className: "checkbox-cell", children: e.jsx("input", { type: "checkbox", className: "custom-checkbox", checked: d.length > 0 && n.length === d.length, onChange: M }) }), e.jsx("th", { children: "Order ID" }), e.jsx("th", { children: "Customer" }), e.jsx("th", { children: "Part Number" }), e.jsx("th", { children: "Month" }), e.jsx("th", { className: "qty-header", children: "Qty" }), e.jsx("th", { children: "Error" }), e.jsx("th", { style: { textAlign: "right" }, children: "Actions" })] }) }), e.jsx("tbody", { children: d.length === 0 ? e.jsx("tr", { children: e.jsx("td", { colSpan: "8", children: e.jsxs("div", { className: "empty-state", children: [e.jsx(D, { size: 48, style: { color: "var(--accent-success)" } }), e.jsx("p", { children: "No exceptions found. All clean!" })] }) }) }) : d.map((t) => e.jsxs("tr", { className: n.includes(t.exceptionId) ? "selected-row" : "", style: { backgroundColor: n.includes(t.exceptionId) ? "var(--brand-light)" : "transparent" }, children: [e.jsx("td", { className: "checkbox-cell", children: e.jsx("input", { type: "checkbox", className: "custom-checkbox", checked: n.includes(t.exceptionId), onChange: () => q(t.exceptionId) }) }), e.jsx("td", { style: { fontWeight: 500 }, children: t.orderId || "-" }), e.jsxs("td", { children: [e.jsx("div", { children: t.customer || "-" }), e.jsx("div", { style: { fontSize: "0.7rem", color: "var(--text-muted)" }, children: t.customerCode || "No customer code" })] }), e.jsx("td", { style: { fontFamily: "monospace", fontSize: "0.75rem" }, children: t.pn }), e.jsx("td", { children: e.jsxs("span", { className: "flex items-center gap-1", children: [e.jsx(V, { size: 14, className: "text-muted" }), t.month] }) }), e.jsx("td", { className: "qty-cell", children: t.quantity?.toLocaleString() }), e.jsx("td", { children: e.jsx("span", { className: "exception-status-badge", children: t.error }) }), e.jsx("td", { children: e.jsxs("div", { className: "flex items-center justify-end gap-1", children: [t.error === "Product not found" && e.jsx("button", { onClick: () => E(t), className: "action-btn add", title: "Quick Add Product", children: e.jsx(z, { size: 18 }) }), t.error === "Customer not found" && e.jsx("button", { onClick: () => $(t), className: "action-btn add", title: "Quick Add Customer", children: e.jsx(G, { size: 18 }) }), e.jsx("button", { onClick: () => Q(t), disabled: p, className: "action-btn retry", title: "Retry Import", children: e.jsx(S, { size: 18, className: p ? "spin" : "" }) }), e.jsx("button", { onClick: () => f(t.exceptionId), className: "action-btn delete", title: "Remove", children: e.jsx(A, { size: 18 }) })] }) })] }, t.exceptionId)) })] }) })] })] });
};
export {
  oe as default
};
