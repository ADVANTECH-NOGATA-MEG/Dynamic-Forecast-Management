// Decompiled from dist/assets/OffsetManagement-DCOMMV3f.js (original build). Reference only.
/* eslint-disable */
import { c as I, u as R, j as e, X as G, A as $, S as B } from "./index-DKnUZ0kk.js";
import { r as y, d as V } from "./vendor-react-618aZSeG.js";
import { u as w, w as Z } from "./vendor-xlsx-BojT3SgY.js";
import { S as H } from "./search-BRYNkofC.js";
import { F as X } from "./file-spreadsheet-_1-su-YZ.js";
import { P as q } from "./package-BZ-2-LVM.js";
const Q = [["path", { d: "M16 17h6v-6", key: "t6n2it" }], ["path", { d: "m22 17-8.5-8.5-5 5L2 7", key: "x473p" }]], J = I("trending-down", Q), se = () => {
  const { months: m, products: j, customers: L, forecastData: b, advPartNumbers: W, ordersData: S, terminatedOrders: F, rfqBomList: A } = R(), [z, E] = y.useState(true), [u, _] = y.useState(""), x = y.useMemo(() => new Set(L.filter((t) => !t.isDeleted && !t.is_deleted).map((t) => String(t.id))), [L]), O = y.useMemo(() => {
    const t = {};
    return j.forEach((r) => {
      t[r.partNo] = r.name || r.description || "";
    }), A.forEach((r) => {
      r.topPartNo && (!t[r.topPartNo] || t[r.topPartNo] === "") && (t[r.topPartNo] = r.name || r.description || "");
    }), t;
  }, [j, A]), T = y.useMemo(() => {
    const t = /* @__PURE__ */ new Set();
    return j.forEach((r) => t.add(r.partNo)), Object.keys(b).forEach((r) => {
      const [o, s] = r.split("_");
      x.has(String(o)) && s && t.add(s);
    }), Object.keys(S).forEach((r) => {
      const [o, s] = r.split("_");
      x.has(String(o)) && s && t.add(s);
    }), [...t].sort();
  }, [j, b, S, x]), i = y.useMemo(() => T.map((t) => {
    const r = Array(13).fill(0), o = Array(13).fill(0), s = /* @__PURE__ */ new Set();
    Object.entries(b).forEach(([a, n]) => {
      const [h, g] = a.split("_");
      g !== t || !x.has(String(h)) || (n || []).forEach((p, v) => {
        r[v] += Number(p) || 0;
      });
    }), Object.entries(S).forEach(([a, n]) => {
      const [h, g] = a.split("_");
      g !== t || !x.has(String(h)) || (n || []).forEach((p, v) => {
        o[v] += Number(p) || 0;
      });
    }), Object.entries(W).forEach(([a, n]) => {
      const [h, g] = a.split("_");
      if (g !== t || !x.has(String(h))) return;
      const p = String(n || "").trim();
      p && s.add(p);
    });
    const c = s.size === 1 ? [...s][0] : s.size > 1 ? "Multiple" : "", d = r.reduce((a, n) => a + n, 0), f = o.reduce((a, n) => a + n, 0), l = r.reduce((a, n, h) => a + Math.max(0, n - o[h]), 0);
    return { pn: t, advPn: c, forecast: r, orders: o, totalFc: d, totalOrd: f, totalNet: l };
  }), [T, b, W, S, F, x]).filter((t) => {
    const r = (O[t.pn] || "").toLowerCase(), o = t.pn.toLowerCase().includes(u.toLowerCase()) || (t.advPn || "").toLowerCase().includes(u.toLowerCase()) || r.includes(u.toLowerCase()), s = u.trim() !== "" ? true : z ? t.totalFc > 0 || t.totalOrd > 0 : true;
    return o && s;
  }), C = i.reduce((t, r) => t + r.totalFc, 0), k = i.reduce((t, r) => t + r.totalOrd, 0), N = i.reduce((t, r) => t + r.totalNet, 0), M = () => {
    if (i.length === 0) return;
    const o = [["Part Number", "Type", "13M Total", ...m.map((d) => d.label)]];
    i.forEach(({ pn: d, advPn: f, forecast: l, orders: a, totalFc: n, totalOrd: h, totalNet: g }) => {
      const p = f ? `${d} (ADV: ${f})` : d;
      o.push([p, "Gross Forecast", n, ...l]), o.push([p, "Confirmed Orders", h, ...a]);
      const v = l.map((P, D) => Math.max(0, P - a[D]));
      o.push([p, "Net Forecast", g, ...v]);
    });
    const s = w.aoa_to_sheet(o), c = w.book_new();
    w.book_append_sheet(c, s, "Order Offset"), Z(c, `Order_Offset_ModelView_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.xlsx`);
  };
  return e.jsxs("div", { className: "offset-view", children: [e.jsxs("div", { className: "toolbar multi-dim", style: { display: "grid", gridTemplateColumns: "1fr auto auto", gap: "var(--space-4)", marginBottom: "var(--space-4)", alignItems: "center", background: "var(--bg-secondary)", padding: "var(--space-4)", borderRadius: "var(--border-radius-lg)", border: "1px solid var(--border-color)" }, children: [e.jsxs("div", { className: "search-box", style: { flex: 1, display: "flex", alignItems: "center", background: "var(--bg-primary)", padding: "0 var(--space-3)", borderRadius: "var(--border-radius-md)", border: "1px solid var(--border-color)", minWidth: "200px", position: "relative" }, children: [e.jsx(H, { size: 18, color: "var(--text-muted)" }), e.jsx("input", { type: "text", placeholder: "Search Part No or Description...", value: u, onChange: (t) => _(t.target.value), style: { border: "none", background: "transparent", padding: "10px 32px 10px 10px", outline: "none", width: "100%", color: "var(--text-primary)", fontSize: "0.875rem" } }), u && e.jsx("button", { onClick: () => _(""), style: { position: "absolute", right: "12px", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center" }, children: e.jsx(G, { size: 16 }) })] }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: "0.8125rem", cursor: "pointer", color: "var(--text-secondary)", whiteSpace: "nowrap" }, children: [e.jsx("input", { type: "checkbox", checked: z, onChange: (t) => E(t.target.checked) }), "Hide zero rows"] }), e.jsxs("button", { className: "btn-secondary", onClick: M, disabled: i.length === 0, style: { padding: "8px 16px", display: "flex", alignItems: "center", gap: "8px", height: "100%" }, children: [e.jsx(X, { size: 18 }), e.jsx("span", { children: "Export Excel" })] })] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-4)", marginBottom: "var(--space-5)" }, children: [{ label: "Total Gross Forecast", value: C, icon: $, color: "var(--brand-primary)" }, { label: "Total Confirmed Orders", value: k, icon: q, color: "var(--accent-info)" }, { label: "Total Net Forecast", value: N, icon: J, color: "var(--accent-success)" }].map((t, r) => e.jsxs("div", { className: "card", style: { padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }, children: [e.jsx("div", { style: { padding: 10, background: `${t.color}15`, borderRadius: 10, color: t.color }, children: e.jsx(t.icon, { size: 20 }) }), e.jsxs("div", { children: [e.jsx("p", { style: { fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }, children: t.label }), e.jsx("p", { style: { fontSize: "1.25rem", fontWeight: 800, color: t.color }, children: t.value.toLocaleString() })] })] }, r)) }), i.length === 0 && e.jsxs("div", { className: "card", style: { padding: "2rem", textAlign: "center", color: "var(--text-muted)" }, children: [e.jsx(B, { size: 36, style: { opacity: 0.3, marginBottom: 12 } }), e.jsx("p", { style: { fontWeight: 600 }, children: "No model-level forecast data." }), e.jsx("p", { style: { fontSize: "0.8125rem", marginTop: 6 }, children: "Add forecast values in the Forecast Grid first." })] }), i.length > 0 && e.jsx("div", { className: "table-container", style: { overflowX: "auto" }, children: e.jsxs("table", { style: { minWidth: "1100px" }, children: [e.jsxs("thead", { children: [e.jsxs("tr", { children: [e.jsx("th", { rowSpan: 2, style: { minWidth: 110 }, children: "Part Number" }), e.jsx("th", { rowSpan: 2, children: "Type" }), e.jsx("th", { rowSpan: 2, style: { textAlign: "right", minWidth: 80 }, children: "13M Total" }), m.map((t, r) => e.jsx("th", { className: "month-header", children: t.label }, r))] }), e.jsx("tr", { children: m.map((t, r) => e.jsx("th", { className: "sub-header", style: { minWidth: 66 }, children: "Qty" }, r)) })] }), e.jsx("tbody", { children: i.map(({ pn: t, advPn: r, forecast: o, orders: s, totalFc: c, totalOrd: d, totalNet: f }) => e.jsxs(V.Fragment, { children: [e.jsxs("tr", { className: "row-group-header", children: [e.jsxs("td", { rowSpan: 3, className: "font-mono", style: { fontWeight: 700 }, children: [e.jsx("div", { children: t }), r && e.jsxs("div", { style: { fontSize: "0.7rem", fontWeight: 600, color: "var(--brand-primary)", marginTop: 2 }, children: ["ADV: ", r] }), e.jsx("div", { style: { fontSize: "0.65rem", fontWeight: 400, color: "var(--text-muted)", marginTop: 4 }, children: O[t] || "No description" })] }), e.jsx("td", { className: "type-label forecast", children: "Gross Forecast" }), e.jsx("td", { className: "num-cell", style: { textAlign: "right", fontWeight: 700, color: "var(--brand-primary)" }, children: c.toLocaleString() }), o.map((l, a) => e.jsx("td", { className: "num-cell", children: l > 0 ? l.toLocaleString() : "\u2014" }, a))] }), e.jsxs("tr", { children: [e.jsx("td", { className: "type-label orders", children: "Confirmed Orders" }), e.jsx("td", { className: "num-cell", style: { textAlign: "right", fontWeight: 700, color: "var(--accent-info)" }, children: d.toLocaleString() }), s.map((l, a) => e.jsx("td", { className: `num-cell ${l > o[a] ? "over-ordered" : ""}`, children: l > 0 ? l.toLocaleString() : "\u2014" }, a))] }), e.jsxs("tr", { className: "net-row", children: [e.jsx("td", { className: "type-label net", children: "Net Forecast" }), e.jsx("td", { className: "num-cell", style: { textAlign: "right", fontWeight: 800, color: "var(--accent-success)" }, children: f.toLocaleString() }), o.map((l, a) => {
    const n = Math.max(0, l - s[a]);
    return e.jsx("td", { className: "num-cell highlight-net", children: n > 0 ? n.toLocaleString() : "\u2014" }, a);
  })] })] }, t)) }), e.jsxs("tfoot", { children: [e.jsxs("tr", { style: { borderTop: "2px solid var(--border-color)", background: "var(--bg-secondary)" }, children: [e.jsx("td", { colSpan: 2, style: { padding: "8px 12px", fontWeight: 700, fontSize: "0.8rem", color: "var(--text-muted)" }, children: "ALL \xB7 Gross Forecast" }), e.jsx("td", { style: { padding: "8px 12px", textAlign: "right", fontWeight: 800, color: "var(--brand-primary)" }, children: C.toLocaleString() }), m.map((t, r) => {
    const o = i.reduce((s, c) => s + (c.forecast[r] || 0), 0);
    return e.jsx("td", { style: { padding: "7px 10px", textAlign: "right", fontWeight: 600, color: "var(--brand-primary)", fontSize: "0.8rem" }, children: o > 0 ? o.toLocaleString() : "\u2014" }, r);
  })] }), e.jsxs("tr", { style: { background: "var(--bg-secondary)" }, children: [e.jsx("td", { colSpan: 2, style: { padding: "8px 12px", fontWeight: 700, fontSize: "0.8rem", color: "var(--text-muted)" }, children: "ALL \xB7 Confirmed Orders" }), e.jsx("td", { style: { padding: "8px 12px", textAlign: "right", fontWeight: 800, color: "var(--accent-info)" }, children: k.toLocaleString() }), m.map((t, r) => {
    const o = i.reduce((s, c) => s + (c.orders[r] || 0), 0);
    return e.jsx("td", { style: { padding: "7px 10px", textAlign: "right", fontWeight: 600, color: "var(--accent-info)", fontSize: "0.8rem" }, children: o > 0 ? o.toLocaleString() : "\u2014" }, r);
  })] }), e.jsxs("tr", { style: { background: "var(--bg-secondary)" }, children: [e.jsx("td", { colSpan: 2, style: { padding: "8px 12px", fontWeight: 700, fontSize: "0.8rem", color: "var(--text-muted)" }, children: "ALL \xB7 Net Forecast" }), e.jsx("td", { style: { padding: "8px 12px", textAlign: "right", fontWeight: 800, color: "var(--accent-success)" }, children: N.toLocaleString() }), m.map((t, r) => {
    const o = i.reduce((s, c) => s + Math.max(0, (c.forecast[r] || 0) - (c.orders[r] || 0)), 0);
    return e.jsx("td", { style: { padding: "7px 10px", textAlign: "right", fontWeight: 600, color: "var(--accent-success)", fontSize: "0.8rem" }, children: o > 0 ? o.toLocaleString() : "\u2014" }, r);
  })] }), e.jsxs("tr", { style: { background: "var(--bg-tertiary)", borderTop: "2px dashed var(--border-color)" }, children: [e.jsx("td", { colSpan: 2, style: { padding: "8px 12px", fontWeight: 800, fontSize: "0.8rem", color: "var(--brand-primary)" }, children: "\u25B6 Cumulative Net" }), e.jsx("td", { style: { padding: "8px 12px", textAlign: "right", fontWeight: 800, color: "var(--brand-primary)" }, children: N.toLocaleString() }), (() => {
    let t = 0;
    return m.map((r, o) => {
      const s = i.reduce((c, d) => c + Math.max(0, (d.forecast[o] || 0) - (d.orders[o] || 0)), 0);
      return t += s, e.jsx("td", { style: { padding: "7px 10px", textAlign: "right", fontWeight: 800, color: "var(--brand-primary)", fontSize: "0.8rem", background: "var(--brand-primary)08" }, children: t > 0 ? t.toLocaleString() : "\u2014" }, o);
    });
  })()] })] })] }) })] });
};
export {
  se as default
};
