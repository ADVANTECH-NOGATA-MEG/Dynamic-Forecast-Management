// Decompiled from dist/assets/WaterfallAnalysis-BZIJ6r5A.js (original build). Reference only.
/* eslint-disable */
import { u as xe, j as t, U as ue, B as ge, L as fe, T as ye } from "./index-DKnUZ0kk.js";
import { r as h, d as ae } from "./vendor-react-618aZSeG.js";
import { u as Q, w as je } from "./vendor-xlsx-BojT3SgY.js";
import { A as be } from "./arrow-right-BNXSFW2z.js";
import { C as ve } from "./calendar-7mTmLaIC.js";
import { R as se, B as Se, C as re, X as ne, Y as le, T as ie, f as Ne, c as ke, g as $e, d as Ce, L as we, e as oe } from "./vendor-charts-Bi_lB5nu.js";
import { D as Le } from "./download-Bt4pNooD.js";
const M = "__current__", O = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4"], Te = (c) => String(c).padStart(2, "0"), De = (c) => c instanceof Date && !Number.isNaN(c.getTime()), Me = (c) => {
  const [S, d] = String(c || "").split("-").map(Number);
  return !S || !d ? String(c || "") : new Date(S, d - 1, 1).toLocaleString("default", { month: "short", year: "2-digit" });
}, Ve = (c) => {
  const S = c?.startDate || c?.start_date || c?.date, d = S ? new Date(S) : null;
  return De(d) ? d : /* @__PURE__ */ new Date();
}, L = (c, S) => {
  const d = c?.data || {}, N = d?.forecastData?.[S] || d?.[S];
  if (!Array.isArray(N) || N.length === 0) return /* @__PURE__ */ new Map();
  const B = Array.isArray(d?.monthKeys) ? d.monthKeys : [], k = /* @__PURE__ */ new Map();
  if (B.length > 0) return N.forEach((T, V) => {
    const $ = B[V];
    $ && k.set(String($), Number(T) || 0);
  }), k;
  const m = Ve(c), p = m.getFullYear(), K = m.getMonth();
  return N.forEach((T, V) => {
    const $ = new Date(p, K + V, 1), W = `${$.getFullYear()}-${Te($.getMonth() + 1)}`;
    k.set(W, Number(T) || 0);
  }), k;
}, P = (c) => Array.from(c.values()).reduce((S, d) => S + (Number(d) || 0), 0), Fe = () => {
  const { versions: c, products: S, customers: d, forecastData: N, ordersData: B, months: k } = xe(), m = h.useMemo(() => [{ id: M, name: "\u25B6 Current (Live)", startDate: (/* @__PURE__ */ new Date()).toISOString(), data: { forecastData: N, monthKeys: k.map((a) => a.key) } }, ...c], [c, N, k]), [p, K] = h.useState(""), [T, V] = h.useState(""), [$, W] = h.useState(""), [w, q] = h.useState([M]), [v, U] = h.useState(M), [x, J] = h.useState("all"), _ = h.useMemo(() => {
    if (!p) return [];
    const e = `${String(p)}_`, a = /* @__PURE__ */ new Set();
    return Object.keys(N).forEach((s) => {
      if (s.startsWith(e)) {
        const r = s.substring(e.length);
        r && (N[s] || []).some((i) => (i || 0) !== 0) && a.add(r);
      }
    }), Array.from(a).sort();
  }, [N, p]);
  h.useEffect(() => {
    const e = d.filter((a) => !a.isDeleted && !a.is_deleted);
    e.length > 0 && (!p || !e.find((a) => String(a.id) === String(p))) && K(e[0].id);
  }, [d, p]), h.useEffect(() => {
    _.length > 0 ? V(_[0]) : V("");
  }, [p]), h.useEffect(() => {
    if (m.length > 0 && !$) {
      const e = m.filter((a) => a.id !== M);
      W(e.length > 0 ? e[0].id : M);
    }
  }, [m]), h.useEffect(() => {
    if (m.length > 0) {
      if (!m.find((a) => a.id === $)) {
        const a = m.filter((s) => s.id !== M);
        W(a.length > 0 ? a[0].id : M);
      }
      m.find((a) => a.id === v) || U(m[0].id);
      const e = w.filter((a) => m.find((s) => s.id === a));
      e.length !== w.length && q(e.length > 0 ? e : [M]);
    }
  }, [m, $, v, w]);
  const l = m.find((e) => e.id === $), C = h.useMemo(() => m.filter((e) => w.includes(e.id)), [m, w]), f = m.find((e) => e.id === v) || C[0] || l, y = p && T ? `${String(p)}_${T}` : "", u = h.useMemo(() => {
    const e = /* @__PURE__ */ new Set();
    return [l, f, ...C].filter(Boolean).forEach((s) => {
      if (!y) return;
      L(s, y).forEach((i, b) => e.add(b));
    }), e.size === 0 ? k.map((s) => ({ key: s.key, label: s.label })) : Array.from(e).sort((s, r) => s.localeCompare(r)).map((s) => ({ key: s, label: Me(s) }));
  }, [l, f, C, y, k]);
  h.useEffect(() => {
    x !== "all" && (x < 0 || x >= u.length) && J("all");
  }, [x, u]);
  const I = h.useMemo(() => {
    if (!l || !f || !y) return [];
    let e = 0, a = 0;
    const s = L(l, y), r = L(f, y);
    if (x === "all") e = P(s), a = P(r);
    else {
      const n = u[x]?.key;
      e = n && s.get(n) || 0, a = n && r.get(n) || 0;
    }
    const i = a - e, b = [{ name: l.name.replace("\u25B6 ", ""), value: e, type: "base" }, { name: "Market Demand", value: Math.round(i * 0.5), type: i >= 0 ? "positive" : "negative" }, { name: "Customer Adj.", value: Math.round(i * 0.3), type: i >= 0 ? "positive" : "negative" }, { name: "Other", value: i - Math.round(i * 0.5) - Math.round(i * 0.3), type: i >= 0 ? "positive" : "negative" }, { name: f.name.replace("\u25B6 ", ""), value: a, type: "total" }];
    let D = 0;
    return b.map((n) => {
      if (n.type === "total") return D = n.value, { ...n, display: [0, n.value], color: "var(--brand-primary)" };
      const j = D;
      D += n.value;
      const z = D, R = n.type === "base" ? "var(--brand-secondary)" : n.value > 0 ? "var(--accent-success)" : n.value < 0 ? "var(--accent-danger)" : "var(--text-muted)";
      return { ...n, display: [j, z], color: R };
    });
  }, [l, f, y, x, u]), E = h.useMemo(() => {
    if (!l || !y) return [];
    const e = L(l, y), a = new Map(C.map((s) => [s.id, L(s, y)]));
    return u.map((s) => {
      const r = { month: s.label, baseline: e.get(s.key) || 0 };
      return C.forEach((i) => {
        r[`v_${i.id}`] = a.get(i.id)?.get(s.key) || 0;
      }), r;
    });
  }, [l, C, y, u]), A = h.useMemo(() => {
    if (!l || !f || !p) return [];
    const e = /* @__PURE__ */ new Map();
    e.set(l.id, l), C.forEach((s) => e.set(s.id, s));
    const a = Array.from(e.values());
    return _.map((s) => {
      const r = `${p}_${s}`, i = L(l, r), b = L(f, r), D = B[r] || Array(13).fill(0), n = new Map(k.map((o, g) => [o.key, g])), j = u.map((o) => {
        const g = i.get(o.key) || 0, F = b.get(o.key) || 0, X = F - g;
        return { month: o.label, base: g, target: F, delta: X };
      }), z = u.map((o) => {
        const g = n.get(o.key);
        return g === void 0 || g < 0 ? 0 : Number(D[g]) || 0;
      }), R = j.reduce((o, g) => o + g.base, 0), G = j.reduce((o, g) => o + g.target, 0), ee = z.reduce((o, g) => o + (Number(g) || 0), 0), me = G - R, te = a.map((o) => {
        const g = L(o, r), F = u.map((H) => g.get(H.key) || 0), X = F.reduce((H, he) => H + (he || 0), 0);
        return { id: o.id, name: o.name?.replace("\u25B6 ", "") || "Unknown Version", values: F, total: X, isBaseline: o.id === l.id, isTarget: o.id === f.id };
      }), pe = te.some((o) => o.total !== 0);
      return { pn: s, monthCells: j, orderValues: z, ordersTotal: ee, baseTotal: R, targetTotal: G, totalDelta: me, versionRows: te, hasAny: R !== 0 || G !== 0 || ee !== 0 || pe };
    }).filter((s) => s.hasAny);
  }, [l, f, p, _, u, C, B, k]), de = (e) => {
    q((a) => {
      if (a.includes(e)) {
        if (a.length === 1) return a;
        const s = a.filter((r) => r !== e);
        return v === e && U(s[0]), s;
      }
      return [...a, e];
    });
  }, Y = (I[I.length - 1]?.value || 0) - (I[0]?.value || 0), Z = h.useMemo(() => {
    if (!l || !f || !y) return false;
    const e = P(L(l, y)), a = P(L(f, y));
    return e > 0 || a > 0 || A.length > 0;
  }, [l, f, y, A]), ce = () => {
    const e = [], a = ["Part No.", "Row Type", "Version", ...u.map((n) => n.label), "Total"];
    A.forEach((n) => {
      e.push([n.pn, "Summary", `${l?.name?.replace("\u25B6 ", "") || "Baseline"} \u2192 ${f?.name?.replace("\u25B6 ", "") || "Target"}`, ...n.monthCells.map((j) => {
        const z = j.delta > 0 ? `+${j.delta.toLocaleString()}` : j.delta.toLocaleString();
        return `${j.base.toLocaleString()} \u2192 ${j.target.toLocaleString()} (${z})`;
      }), n.totalDelta]), n.versionRows.forEach((j) => {
        e.push([n.pn, "Version", j.name, ...j.values, j.total]);
      }), e.push([n.pn, "Orders", "Confirmed Orders", ...n.orderValues, n.ordersTotal]);
    });
    const s = Q.aoa_to_sheet([a, ...e]), r = Q.book_new();
    Q.book_append_sheet(r, s, "Model Waterfall");
    const i = d.find((n) => n.id === p)?.name || "Customer", b = String(i).replace(/[^\w.-]+/g, "_"), D = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    je(r, `Waterfall_Output_${b}_${D}.xlsx`);
  };
  return t.jsxs("div", { className: "waterfall-view", children: [t.jsxs("div", { className: "toolbar waterfall-controls", style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr) 200px", gridTemplateRows: "auto auto", gap: "var(--space-4)", alignItems: "start", background: "var(--bg-secondary)", padding: "var(--space-6)", borderRadius: "var(--border-radius-lg)", border: "1px solid var(--border-color)", marginBottom: "var(--space-6)" }, children: [t.jsxs("div", { className: "control-group", children: [t.jsx("label", { className: "small-label", children: "Customer" }), t.jsxs("div", { className: "select-wrapper", children: [t.jsx(ue, { size: 14 }), t.jsx("select", { value: p, onChange: (e) => K(e.target.value), children: d.filter((e) => !e.isDeleted && !e.is_deleted).map((e) => t.jsx("option", { value: e.id, children: e.name }, e.id)) })] })] }), t.jsxs("div", { className: "control-group", children: [t.jsx("label", { className: "small-label", children: "Product (FG Part No.)" }), t.jsxs("div", { className: "select-wrapper", children: [t.jsx(ge, { size: 14 }), t.jsx("select", { value: T, onChange: (e) => V(e.target.value), children: _.map((e) => t.jsx("option", { value: e, children: e }, e)) })] })] }), t.jsxs("div", { className: "control-group", children: [t.jsx("label", { className: "small-label", children: "Baseline Version" }), t.jsxs("div", { className: "select-wrapper", children: [t.jsx(fe, { size: 14 }), t.jsx("select", { value: $, onChange: (e) => W(e.target.value), children: m.map((e) => t.jsx("option", { value: e.id, children: e.name }, e.id)) })] })] }), t.jsxs("div", { className: "metric", style: { gridColumn: "4", gridRow: "1 / span 2", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, background: "rgba(99, 102, 241, 0.05)", padding: "var(--space-4)", borderRadius: "12px", border: "1px solid rgba(99, 102, 241, 0.1)", height: "100%" }, children: [t.jsx("span", { className: "label", style: { fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }, children: "Variance Bridge \u0394" }), t.jsxs("span", { className: `value ${Y >= 0 ? "positive" : "negative"}`, style: { fontSize: "1.75rem", fontWeight: 800, lineHeight: 1 }, children: [Y >= 0 ? "+" : "", Y.toLocaleString()] }), t.jsxs("span", { style: { fontSize: "0.65rem", color: "var(--text-muted)" }, children: [x === "all" ? "Full Timeline" : u[x]?.label, " Analysis"] })] }), t.jsxs("div", { className: "control-group", style: { gridColumn: "span 2" }, children: [t.jsx("label", { className: "small-label", children: "Comparison Versions" }), t.jsx("div", { className: "version-multi-select-container", style: { maxHeight: "120px", overflowY: "auto", background: "var(--bg-primary)", padding: "10px", borderRadius: "var(--border-radius-md)", border: "1px solid var(--border-color)", scrollbarWidth: "thin" }, children: t.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" }, children: m.map((e) => t.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", cursor: "pointer", padding: "4px 8px", background: w.includes(e.id) ? "var(--brand-primary)15" : "var(--bg-tertiary)", borderRadius: "6px", border: `1px solid ${w.includes(e.id) ? "var(--brand-primary)" : "var(--border-color)"}`, color: w.includes(e.id) ? "var(--brand-primary)" : "inherit", fontWeight: w.includes(e.id) ? 700 : 500, transition: "all 0.2s" }, children: [t.jsx("input", { type: "checkbox", checked: w.includes(e.id), onChange: () => de(e.id), style: { display: "none" } }), e.name.replace("\u25B6 ", "")] }, e.id)) }) })] }), t.jsxs("div", { className: "control-group", children: [t.jsx("label", { className: "small-label", children: "Bridge Target" }), t.jsxs("div", { className: "select-wrapper", children: [t.jsx(be, { size: 14 }), t.jsx("select", { value: v, onChange: (e) => U(e.target.value), children: C.map((e) => t.jsx("option", { value: e.id, children: e.name }, e.id)) })] }), t.jsxs("div", { style: { marginTop: "12px" }, children: [t.jsx("label", { className: "small-label", children: "Focus Month" }), t.jsxs("div", { className: "select-wrapper", children: [t.jsx(ve, { size: 14 }), t.jsxs("select", { value: x, onChange: (e) => J(e.target.value === "all" ? "all" : parseInt(e.target.value)), children: [t.jsx("option", { value: "all", children: "All (Full Timeline)" }), u.map((e, a) => t.jsx("option", { value: a, children: e.label }, a))] })] })] })] })] }), !Z && t.jsxs("div", { className: "card", style: { padding: "2rem", textAlign: "center", color: "var(--text-muted)" }, children: [t.jsx(ye, { size: 36, style: { opacity: 0.3, marginBottom: 12 } }), t.jsx("p", { style: { fontWeight: 600 }, children: "No forecast data for this combination." }), t.jsx("p", { style: { fontSize: "0.8125rem", marginTop: 6 }, children: "Select a customer and product that have forecast data in the Forecast Grid, then save at least one version to compare." })] }), Z && t.jsxs(t.Fragment, { children: [t.jsxs("div", { className: "card waterfall-card", style: { marginBottom: "var(--space-6)" }, children: [t.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)" }, children: [t.jsxs("div", { children: [t.jsx("h3", { children: "Version Variance Bridge" }), t.jsxs("p", { style: { fontSize: "0.8125rem", color: "var(--text-muted)" }, children: [T, " \xB7 ", d.find((e) => e.id === p)?.name || "Unknown Customer", " \xB7 ", x === "all" ? "Full Timeline" : u[x]?.label] })] }), t.jsxs("div", { style: { display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }, children: [t.jsxs("span", { className: "legend-item", children: [t.jsx("span", { className: "dot base" }), " Baseline"] }), t.jsxs("span", { className: "legend-item", children: [t.jsx("span", { className: "dot pos" }), " Increase"] }), t.jsxs("span", { className: "legend-item", children: [t.jsx("span", { className: "dot neg" }), " Decrease"] }), t.jsxs("span", { className: "legend-item", children: [t.jsx("span", { className: "dot total" }), " Target"] })] })] }), t.jsx("div", { className: "chart-container", style: { height: "360px" }, children: t.jsx(se, { width: "100%", height: "100%", children: t.jsxs(Se, { data: I, children: [t.jsx(re, { strokeDasharray: "3 3", vertical: false, stroke: "var(--border-color)" }), t.jsx(ne, { dataKey: "name", tick: { fontSize: 11, fontWeight: 500 }, axisLine: false, tickLine: false }), t.jsx(le, { tick: { fontSize: 11 }, axisLine: false, tickLine: false }), t.jsx(ie, { contentStyle: { borderRadius: "var(--border-radius-md)", border: "1px solid var(--border-color)" }, cursor: { fill: "var(--bg-tertiary)" }, formatter: (e, a) => [Array.isArray(e) ? `${e[0]} \u2192 ${e[1]}` : e.toLocaleString(), "Quantity"] }), t.jsxs(Ne, { dataKey: "display", children: [I.map((e, a) => t.jsx(ke, { fill: e.color }, `cell-${a}`)), t.jsx($e, { dataKey: "value", position: "top", formatter: (e) => e === 0 ? "" : e > 0 ? `+${e.toLocaleString()}` : e.toLocaleString(), style: { fontSize: 11, fontWeight: 700, fill: "var(--text-primary)" } })] })] }) }) })] }), t.jsxs("div", { className: "card", children: [t.jsxs("div", { style: { marginBottom: "var(--space-4)" }, children: [t.jsx("h3", { children: "Timeline Trend Comparison" }), t.jsxs("p", { style: { fontSize: "0.8125rem", color: "var(--text-muted)" }, children: [T, " \xB7 ", d.find((e) => e.id === p)?.name || "Unknown Customer", " \u2014 Baseline vs Target across full timeline"] })] }), t.jsx("div", { style: { height: "280px" }, children: t.jsx(se, { width: "100%", height: "100%", children: t.jsxs(Ce, { data: E, children: [t.jsx(re, { strokeDasharray: "3 3", vertical: false, stroke: "var(--border-color)" }), t.jsx(ne, { dataKey: "month", tick: { fontSize: 11 }, axisLine: false, tickLine: false }), t.jsx(le, { tick: { fontSize: 11 }, axisLine: false, tickLine: false, hide: true }), t.jsx(ie, { contentStyle: { borderRadius: 8, border: "1px solid var(--border-color)" }, formatter: (e) => e.toLocaleString() }), t.jsx(we, {}), t.jsx(oe, { type: "monotone", dataKey: "baseline", name: l?.name?.replace("\u25B6 ", "") || "Baseline", stroke: "var(--brand-secondary)", strokeWidth: 2, dot: { r: 3 }, activeDot: { r: 5 } }), C.map((e, a) => t.jsx(oe, { type: "monotone", dataKey: `v_${e.id}`, name: e.name.replace("\u25B6 ", ""), stroke: e.id === v ? "var(--brand-primary)" : O[a % O.length], strokeWidth: e.id === v ? 3 : 2, strokeDasharray: e.id === v ? "" : "3 3", dot: { r: 3 }, activeDot: { r: 5 } }, e.id))] }) }) }), t.jsx("div", { style: { overflowX: "auto", marginTop: 16 }, children: t.jsx("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: "0.75rem" }, children: t.jsxs("thead", { children: [t.jsxs("tr", { children: [t.jsx("td", { style: { padding: "4px 8px", color: "var(--text-muted)", fontWeight: 700 }, children: "Month" }), E.map((e, a) => t.jsx("td", { style: { padding: "4px 8px", textAlign: "right", fontWeight: 600, background: a === x ? "var(--brand-primary)15" : "transparent", color: a === x ? "var(--brand-primary)" : "var(--text-muted)", borderRadius: 4 }, children: e.month }, a))] }), t.jsxs("tr", { children: [t.jsx("td", { style: { padding: "4px 8px", color: "var(--text-muted)" }, children: "Baseline" }), E.map((e, a) => t.jsx("td", { style: { padding: "4px 8px", textAlign: "right", color: "var(--text-secondary)" }, children: e.baseline > 0 ? e.baseline.toLocaleString() : "\u2014" }, a))] }), C.map((e, a) => {
    const s = e.id === v ? "var(--brand-primary)" : O[a % O.length];
    return t.jsxs(ae.Fragment, { children: [t.jsxs("tr", { style: { background: e.id === v ? "var(--brand-primary)05" : "transparent", borderLeft: `3px solid ${e.id === v ? "var(--brand-primary)" : "transparent"}` }, children: [t.jsxs("td", { style: { padding: "8px 8px", color: "var(--text-primary)", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }, children: [t.jsx("span", { style: { width: "8px", height: "8px", borderRadius: "50%", background: s, boxShadow: `0 0 0 2px ${s}22` } }), e.name.replace("\u25B6 ", ""), e.id === v && t.jsx("span", { style: { fontSize: "0.6rem", padding: "2px 4px", background: "var(--brand-primary)", color: "white", borderRadius: "4px", fontWeight: 800 }, children: "BRIDGE" })] }), E.map((r, i) => t.jsx("td", { style: { padding: "8px 8px", textAlign: "right", fontWeight: e.id === v ? 700 : 600, color: "var(--text-primary)" }, children: r[`v_${e.id}`] > 0 ? r[`v_${e.id}`].toLocaleString() : "\u2014" }, i))] }), t.jsxs("tr", { style: { borderBottom: "1px solid var(--border-color)33" }, children: [t.jsx("td", { style: { padding: "4px 8px 8px 24px", fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500 }, children: "\u0394 vs Baseline" }), E.map((r, i) => {
      const b = (r[`v_${e.id}`] || 0) - r.baseline;
      return t.jsx("td", { style: { padding: "4px 8px 8px 8px", textAlign: "right", fontSize: "0.7rem", fontWeight: 700, color: b > 0 ? "var(--accent-success)" : b < 0 ? "var(--accent-danger)" : "var(--text-muted)" }, children: b !== 0 ? b > 0 ? `+${b.toLocaleString()}` : b.toLocaleString() : "\u2014" }, i);
    })] })] }, e.id);
  })] }) }) })] }), t.jsxs("div", { className: "card", style: { marginTop: "var(--space-6)" }, children: [t.jsxs("div", { style: { marginBottom: "var(--space-4)", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-3)" }, children: [t.jsxs("div", { children: [t.jsx("h3", { children: "Model Monthly Waterfall Table" }), t.jsxs("p", { style: { fontSize: "0.8125rem", color: "var(--text-muted)" }, children: [d.find((e) => e.id === p)?.name || "Unknown Customer", " \xB7 Baseline (", l?.name?.replace("\u25B6 ", ""), ") \u2192 Target (", f?.name?.replace("\u25B6 ", ""), ")"] })] }), t.jsxs("button", { className: "btn-secondary", onClick: ce, disabled: A.length === 0, children: [t.jsx(Le, { size: 16 }), t.jsx("span", { children: "Output" })] })] }), t.jsx("div", { className: "waterfall-table-wrap", children: t.jsxs("table", { className: "waterfall-monthly-table", children: [t.jsx("thead", { children: t.jsxs("tr", { children: [t.jsx("th", { className: "sticky-col", children: "Part No." }), u.map((e, a) => t.jsx("th", { className: x === a ? "focus-month" : "", children: e.label }, e.label)), t.jsx("th", { children: "Total \u0394" })] }) }), t.jsxs("tbody", { children: [A.length === 0 && t.jsx("tr", { children: t.jsx("td", { colSpan: u.length + 2, style: { textAlign: "center", padding: "16px", color: "var(--text-muted)" }, children: "No model-level data available for this customer/version pair." }) }), A.map((e) => t.jsxs(ae.Fragment, { children: [t.jsxs("tr", { className: "wf-summary-row", children: [t.jsx("td", { className: "sticky-col part-no", children: e.pn }), e.monthCells.map((a, s) => t.jsxs("td", { className: `${x === s ? "focus-month" : ""} ${a.base !== 0 || a.target !== 0 || a.delta !== 0 ? "wf-nonzero" : ""}`.trim(), children: [t.jsxs("div", { className: "wf-cell-main", children: [a.base.toLocaleString(), " \u2192 ", a.target.toLocaleString()] }), t.jsx("div", { className: `wf-cell-delta ${a.delta > 0 ? "pos" : a.delta < 0 ? "neg" : "flat"}`, children: a.delta === 0 ? "\u2014" : a.delta > 0 ? `+${a.delta.toLocaleString()}` : a.delta.toLocaleString() })] }, `${e.pn}-${a.month}`)), t.jsx("td", { className: `total-delta ${e.totalDelta > 0 ? "pos" : e.totalDelta < 0 ? "neg" : "flat"}`, children: e.totalDelta === 0 ? "\u2014" : e.totalDelta > 0 ? `+${e.totalDelta.toLocaleString()}` : e.totalDelta.toLocaleString() })] }), e.versionRows.map((a) => t.jsxs("tr", { className: `wf-version-row ${a.isTarget ? "is-target" : ""}`, children: [t.jsx("td", { className: "sticky-col version-label-cell", children: t.jsx("span", { className: `wf-version-name ${a.isBaseline ? "is-baseline" : ""} ${a.isTarget ? "is-target" : ""}`, children: a.name }) }), a.values.map((s, r) => t.jsx("td", { className: `${x === r ? "focus-month" : ""} ${s !== 0 ? "wf-nonzero" : ""}`.trim(), children: t.jsx("span", { className: "wf-version-value", children: s ? s.toLocaleString() : "\u2014" }) }, `${e.pn}-${a.id}-m${r}`)), t.jsx("td", { className: `wf-version-total ${a.total !== 0 ? "wf-nonzero" : ""}`.trim(), children: a.total ? a.total.toLocaleString() : "\u2014" })] }, `${e.pn}-${a.id}`)), t.jsxs("tr", { className: "wf-version-row", children: [t.jsx("td", { className: "sticky-col version-label-cell", children: t.jsx("span", { className: "wf-version-name", style: { fontWeight: 700, color: "var(--accent-info)" }, children: "Confirmed Orders" }) }), e.orderValues.map((a, s) => t.jsx("td", { className: `${x === s ? "focus-month" : ""} ${a !== 0 ? "wf-nonzero" : ""}`.trim(), children: t.jsx("span", { className: "wf-version-value", children: a ? a.toLocaleString() : "\u2014" }) }, `${e.pn}-orders-m${s}`)), t.jsx("td", { className: `wf-version-total ${e.ordersTotal !== 0 ? "wf-nonzero" : ""}`.trim(), children: e.ordersTotal ? e.ordersTotal.toLocaleString() : "\u2014" })] })] }, e.pn))] })] }) })] })] })] });
};
export {
  Fe as default
};
