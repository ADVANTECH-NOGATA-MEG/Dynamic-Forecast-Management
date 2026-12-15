// Decompiled from dist/assets/MaterialPrep-mFBDDzGY.js (original build). Reference only.
/* eslint-disable */
import { a as U, u as V, j as e, C as X, b as Y, L as G, T as J, X as Z } from "./index-DKnUZ0kk.js";
import { r as z } from "./vendor-react-618aZSeG.js";
import { u as $, w as q } from "./vendor-xlsx-BojT3SgY.js";
import { D as ee } from "./download-Bt4pNooD.js";
import { S as te } from "./search-BRYNkofC.js";
const re = (C, j, S, c) => {
  const m = Object.keys(C || {}).length, h = Math.min(m / 5 * 100, 100) * 0.3, f = Math.min(S / 1e6 * 100, 100) * 0.3, x = j.filter((d) => d > 0);
  let N = 0;
  if (x.length > 1) {
    const d = x.reduce((k, D) => k + D, 0) / x.length, w = x.reduce((k, D) => k + Math.pow(D - d, 2), 0) / x.length, A = Math.sqrt(w), p = d === 0 ? 0 : A / d;
    N = Math.min(p / 0.5 * 100, 100) * 0.4;
  }
  const b = Math.round(h + f + N);
  let y = c("MaterialPrep.StatusStable"), g = "var(--accent-success)";
  return b >= 80 ? (y = c("MaterialPrep.StatusCritical"), g = "var(--accent-danger)") : b >= 60 ? (y = c("MaterialPrep.StatusHighRisk"), g = "#d97706") : b >= 30 && (y = c("MaterialPrep.StatusModerate"), g = "var(--accent-warning)"), { score: b, status: y, color: g, reasoning: `${c("MaterialPrep.AIDependency")}: ${m} ${c("MaterialPrep.AIFGs")} (${Math.round(h)}/30), ${c("MaterialPrep.AIVolume")}: ${Math.round(f)}/30, ${c("MaterialPrep.AIVolatility")}: ${Math.round(N)}/40` };
}, ce = () => {
  const { t: C } = U(), { products: j, customers: S, boms: c, rfqBomList: m, forecastData: h, advPartNumbers: f, ordersData: x, terminatedBoms: N, terminatedOrders: b, months: y, isLoadingBOMs: g, bomDataStatus: d } = V(), [w, A] = z.useState({ show: false, message: "", type: "success" }), [p, k] = z.useState(""), D = (t, o = "success") => {
    A({ show: true, message: t, type: o }), setTimeout(() => A((s) => ({ ...s, show: false })), 3e3);
  }, v = z.useMemo(() => {
    const t = { ...c };
    return m.forEach((o) => {
      if (!o.topPartNo) return;
      const s = o.topPartNo.trim();
      t[s] = (o.items || []).map((a) => ({ partNo: a.partNo || a.part_no || "", desc: a.description || a.desc || "", qty: Number(a.qty) || 1 })).filter((a) => a.partNo);
    }), t;
  }, [c, m]), i = z.useMemo(() => {
    const t = {}, o = S.filter((r) => !r.isDeleted), s = new Map(Object.keys(v).map((r) => [String(r || "").trim().toLowerCase(), r])), a = /* @__PURE__ */ new Set([...j.map((r) => r.partNo), ...Object.keys(h).map((r) => r.split("_")[1]).filter(Boolean)]);
    return o.forEach((r) => {
      a.forEach((l) => {
        const O = `${r.id}_${l}`, _ = String(f[O] || "").trim(), W = [l, _].filter(Boolean).map((n) => s.get(String(n).trim().toLowerCase())).find(Boolean);
        if (!W || N.has(W)) return;
        const R = v[W];
        if (!R || R.length === 0) return;
        const E = h[O] || [], K = x[O] || [], I = Array(13).fill(0).map((n, u) => {
          const Q = E[u] || 0, L = `ORD-${r.id}-${l}-${u}`, H = b.has(L) ? 0 : K[u] || 0;
          return Math.max(0, Q - H);
        }), P = I.reduce((n, u) => n + u, 0);
        P !== 0 && R.forEach((n) => {
          t[n.partNo] || (t[n.partNo] = { partNo: n.partNo, desc: n.desc, totalQty: 0, monthlyQty: Array(13).fill(0), drivers: {} }), t[n.partNo].totalQty += n.qty * P, I.forEach((Q, L) => {
            t[n.partNo].monthlyQty[L] += n.qty * Q;
          });
          const u = W === l ? l : `${l} (ADV\u2192${W})`;
          t[n.partNo].drivers[u] = (t[n.partNo].drivers[u] || 0) + n.qty * P;
        });
      });
    }), Object.values(t).map((r) => (r.riskDetails = re(r.drivers, r.monthlyQty, r.totalQty, C), r)).sort((r, l) => l.riskDetails.score - r.riskDetails.score || l.totalQty - r.totalQty);
  }, [j, S, v, h, f, x, N, b, C]), F = z.useMemo(() => {
    const t = new Map(Object.keys(v).map((s) => [String(s || "").trim().toLowerCase(), s]));
    return [.../* @__PURE__ */ new Set([...j.map((s) => s.partNo), ...Object.keys(h).map((s) => s.split("_")[1]).filter(Boolean)])].filter((s) => v[s]?.length > 0 ? true : S.some((M) => {
      if (M.isDeleted) return false;
      const r = String(f[`${M.id}_${s}`] || "").trim();
      if (!r) return false;
      const l = t.get(r.toLowerCase());
      return !!(l && v[l]?.length > 0);
    })).length;
  }, [j, h, v, S, f]), T = () => {
    if (i.length === 0) return;
    const o = ["Part Number", "Description", "Total Req. Qty", "Risk Score", "AI Status", "AI Reasoning", ...y.map((r) => r.label)], s = i.map((r) => [r.partNo, r.desc, r.totalQty, r.riskDetails.score, r.riskDetails.status, r.riskDetails.reasoning, ...r.monthlyQty]), a = $.aoa_to_sheet([o, ...s]), M = $.book_new();
    $.book_append_sheet(M, a, "Global Material Plan"), q(M, `Global_Material_Plan_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.xlsx`), D("Global Material Plan exported as Excel.");
  }, B = z.useMemo(() => {
    const t = p.trim().toLowerCase();
    return t ? i.filter((o) => (o.partNo || "").toLowerCase().includes(t) || (o.desc || "").toLowerCase().includes(t) || Object.keys(o.drivers || {}).some((s) => s.toLowerCase().includes(t))) : i;
  }, [i, p]);
  return e.jsxs("div", { className: "mrp-view", children: [w.show && e.jsxs("div", { style: { position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)", zIndex: 4e3, background: w.type === "error" ? "#ef4444" : "var(--brand-primary)", color: "white", padding: "12px 24px", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, animation: "toastSlideUp 0.3s ease-out" }, children: [w.type === "error" ? e.jsx(X, { size: 18 }) : e.jsx(Y, { size: 18 }), w.message] }), e.jsxs("div", { className: "mrp-header sticky-toolbar", style: { flexWrap: "wrap", gap: "12px" }, children: [e.jsxs("div", { className: "header-info", style: { flex: 1, minWidth: 0 }, children: [e.jsx(G, { size: 22, color: "var(--brand-primary)" }), e.jsxs("div", { children: [e.jsx("h2", { style: { marginBottom: 2 }, children: "Material Requirements Planning (MRP)" }), e.jsxs("p", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginTop: 4 }, children: [e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 10px", background: "var(--bg-tertiary)", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, border: "1px solid var(--border-color)" }, children: ["Components: ", e.jsx("strong", { style: { color: "var(--brand-primary)" }, children: i.length })] }), e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 10px", background: "var(--bg-tertiary)", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, border: "1px solid var(--border-color)" }, children: ["FG Covered: ", e.jsx("strong", { style: { color: F > 0 ? "var(--accent-success)" : "var(--accent-danger)" }, children: F })] }), e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 10px", background: "var(--bg-tertiary)", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, border: "1px solid var(--border-color)" }, children: ["Critical \u2265500k: ", e.jsx("strong", { style: { color: "var(--accent-danger)" }, children: i.filter((t) => t.totalQty >= 5e5).length })] }), e.jsxs("span", { style: { color: "var(--text-muted)", fontSize: "0.72rem" }, children: ["BOM: ", e.jsx("strong", { style: { color: m.length > 0 ? "var(--accent-success)" : "var(--text-muted)" }, children: g ? "Loading\u2026" : m.length > 0 ? `${d.source} (${m.length})` : d.source })] })] })] })] }), e.jsxs("button", { className: "btn-secondary", onClick: T, disabled: i.length === 0, children: [e.jsx(ee, { size: 18 }), e.jsx("span", { children: "Export" })] })] }), e.jsx("div", { className: "analysis-explanation card", style: { padding: "1rem 1.25rem", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }, children: e.jsxs("details", { children: [e.jsxs("summary", { style: { cursor: "pointer", fontSize: "0.875rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem", listStyle: "none", userSelect: "none" }, children: [e.jsx(J, { size: 15, color: "var(--brand-primary)", style: { flexShrink: 0 } }), "How this analysis works", e.jsx("span", { style: { fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 400, marginLeft: 4 }, children: "(click to expand)" })] }), e.jsxs("div", { style: { marginTop: "0.875rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.6 }, children: [e.jsxs("div", { style: { background: "var(--bg-primary)", border: "1px solid var(--border-color)", borderRadius: 8, padding: "10px 14px", fontFamily: "monospace", fontSize: "0.78rem" }, children: [e.jsx("div", { style: { color: "var(--text-muted)", marginBottom: 4, fontFamily: "inherit", fontSize: "0.7rem", fontWeight: 700 }, children: "CORE FORMULA (per component, per month)" }), e.jsxs("div", { children: [e.jsx("span", { style: { color: "var(--accent-success)", fontWeight: 700 }, children: "Net Forecast" }), " = Max(0, Gross Forecast \u2212 Confirmed Orders)"] }), e.jsxs("div", { style: { marginTop: 4 }, children: [e.jsx("span", { style: { color: "var(--brand-primary)", fontWeight: 700 }, children: "Material Req." }), " = \u03A3 ( Net Forecast", e.jsx("sub", { children: "customer,FG" }), " \xD7 QPA", e.jsx("sub", { children: "component" }), " ) across all customers"] })] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }, children: [{ step: "\u2460", label: "Gross Demand", color: "var(--brand-secondary)", desc: "Read Gross Forecast per FG PN \xD7 Customer \xD7 Month from the Forecast Grid." }, { step: "\u2461", label: "Net-to-Procure", color: "var(--accent-info)", desc: "Subtract Confirmed Sales Orders. Net = Max(0, Forecast \u2212 Orders). Never goes negative." }, { step: "\u2462", label: "BOM Explosion", color: "var(--brand-primary)", desc: "For each FG, multiply net qty \xD7 QPA (Qty Per Assembly) from the matched BOM. Supabase BOMs override static data." }, { step: "\u2463", label: "Global Rollup", color: "var(--accent-success)", desc: "Sum across all active customers and all FG items. Result = total component demand per month." }].map((t) => e.jsxs("div", { style: { background: "var(--bg-primary)", border: "1px solid var(--border-color)", borderRadius: 8, padding: "8px 12px" }, children: [e.jsxs("div", { style: { fontWeight: 800, color: t.color, fontSize: "0.8rem", marginBottom: 2 }, children: [t.step, " ", t.label] }), e.jsx("div", { style: { fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }, children: t.desc })] }, t.step)) }), e.jsxs("div", { style: { fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", gap: 16, flexWrap: "wrap" }, children: [e.jsxs("span", { children: ["\u{1F4E6} ", e.jsx("strong", { children: "BOM source status:" }), " ", d.source] }), e.jsxs("span", { children: ["\u{1F6AB} ", e.jsx("strong", { children: "Excluded:" }), " Terminated BOMs, terminated orders, hidden customers"] })] }), e.jsxs("div", { style: { display: "flex", gap: 12, flexWrap: "wrap", fontSize: "0.75rem", fontWeight: 700 }, children: [e.jsx("span", { style: { color: "var(--accent-danger)" }, children: "\u{1F534} Critical \u2265 500,000 units" }), e.jsx("span", { style: { color: "#d97706" }, children: "\u{1F7E1} Warning \u2265 100,000 units" }), e.jsx("span", { style: { color: "var(--accent-success)" }, children: "\u{1F7E2} Standard < 100,000 units" })] })] })] }) }), i.length === 0 && !g && e.jsxs("div", { className: "card", style: { padding: "2rem", textAlign: "center", color: "var(--text-muted)" }, children: [e.jsx(G, { size: 36, style: { opacity: 0.3, marginBottom: "12px" } }), e.jsx("p", { style: { fontWeight: 600 }, children: "No material requirements calculated." }), e.jsxs("p", { style: { fontSize: "0.8125rem", marginTop: "6px" }, children: ["This usually means no BOMs are defined for the forecasted FG part numbers, or all forecast quantities are zero. Add BOMs in the ", e.jsx("strong", { children: "Models & BOMs" }), " page and ensure the Part Numbers match your forecast grid."] }), d.warning && e.jsx("p", { style: { fontSize: "0.78rem", marginTop: "10px", color: "#b45309" }, children: d.warning })] }), g && e.jsx("div", { className: "card", style: { padding: "2rem", textAlign: "center", color: "var(--text-muted)" }, children: e.jsx("p", { children: "Loading BOM data from Supabase\u2026" }) }), i.length > 0 && e.jsxs("div", { style: { position: "relative", marginBottom: "8px" }, children: [e.jsx(te, { size: 15, style: { position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" } }), e.jsx("input", { type: "text", placeholder: "Search by Component PN, Description, or FG Part No\u2026", value: p, onChange: (t) => k(t.target.value), style: { width: "100%", padding: "9px 100px 9px 36px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "var(--border-radius-md)", fontSize: "0.8125rem", color: "var(--text-primary)", outline: "none", boxSizing: "border-box", transition: "border-color 0.15s" }, onFocus: (t) => t.target.style.borderColor = "var(--brand-primary)", onBlur: (t) => t.target.style.borderColor = "var(--border-color)" }), p && e.jsxs("span", { style: { position: "absolute", right: 36, top: "50%", transform: "translateY(-50%)", fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }, children: [B.length, "/", i.length] }), p && e.jsx("button", { onClick: () => k(""), style: { position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 2 }, children: e.jsx(Z, { size: 14 }) })] }), i.length > 0 && e.jsx("div", { className: "table-container forecast-table-wrapper", style: { overflowX: "auto" }, children: e.jsxs("table", { style: { borderCollapse: "collapse", minWidth: "1400px", width: "100%" }, children: [e.jsx("thead", { children: e.jsxs("tr", { className: "year-header-row", children: [e.jsx("th", { className: "sticky-col first", rowSpan: 2, style: { minWidth: "110px" }, children: "Component PN" }), e.jsx("th", { className: "sticky-col second", rowSpan: 2, style: { minWidth: "160px" }, children: "Description" }), e.jsx("th", { className: "total-header", rowSpan: 2, style: { minWidth: "100px", textAlign: "right" }, children: "Total Req." }), e.jsx("th", { rowSpan: 2, style: { minWidth: "110px" }, children: "AI Risk Score" }), y.map((t, o) => e.jsx("th", { className: "month-header", style: { minWidth: "80px", textAlign: "right", fontSize: "0.75rem" }, children: t.label }, o)), e.jsx("th", { rowSpan: 2, style: { minWidth: "130px", fontSize: "0.75rem" }, children: "Driven By" })] }) }), e.jsxs("tbody", { children: [B.length === 0 && p && e.jsx("tr", { children: e.jsxs("td", { colSpan: y.length + 4, style: { padding: "2rem", textAlign: "center", color: "var(--text-muted)" }, children: ['No components match "', e.jsx("strong", { children: p }), '"'] }) }), B.map((t) => {
    t.totalQty >= 5e5 || t.totalQty >= 1e5, t.totalQty >= 5e5 || t.totalQty >= 1e5;
    const o = Object.entries(t.drivers || {}).sort((s, a) => a[1] - s[1]).slice(0, 3).map(([s]) => s);
    return e.jsxs("tr", { children: [e.jsx("td", { className: "sticky-col first font-mono", style: { fontWeight: 600 }, children: t.partNo }), e.jsx("td", { className: "sticky-col second", style: { fontSize: "0.8125rem" }, children: t.desc }), e.jsx("td", { className: "total-cell", style: { fontWeight: 700, textAlign: "right" }, children: t.totalQty.toLocaleString() }), e.jsx("td", { children: e.jsxs("div", { className: "tooltip-wrapper", children: [e.jsxs("span", { className: "status-badge", style: { background: `${t.riskDetails.color}15`, color: t.riskDetails.color, border: `1px solid ${t.riskDetails.color}40`, display: "inline-flex", alignItems: "center", gap: "4px" }, children: [t.riskDetails.score >= 80 ? "\u{1F534}" : t.riskDetails.score >= 60 ? "\u{1F7E0}" : t.riskDetails.score >= 30 ? "\u{1F7E1}" : "\u{1F7E2}", t.riskDetails.score, " - ", t.riskDetails.status] }), e.jsxs("div", { className: "tooltip-text", children: [e.jsx("strong", { children: C("MaterialPrep.AIReasoningHeader") }), e.jsx("br", {}), t.riskDetails.reasoning] })] }) }), (t.monthlyQty || Array(13).fill(0)).map((s, a) => e.jsx("td", { className: "input-cell", style: { textAlign: "right", fontWeight: s > 0 ? 600 : 400, color: s > 0 ? s >= 5e5 ? "var(--accent-danger)" : s >= 1e5 ? "#d97706" : "var(--text-primary)" : "var(--text-muted)", fontSize: "0.8125rem", padding: "8px 10px" }, children: s > 0 ? s.toLocaleString() : "\u2014" }, a)), e.jsxs("td", { style: { fontSize: "0.72rem", color: "var(--text-muted)", paddingLeft: "10px" }, children: [o.join(", "), Object.keys(t.drivers || {}).length > 3 && ` +${Object.keys(t.drivers).length - 3}`] })] }, t.partNo);
  })] })] }) }), e.jsx("style", { children: `
                @keyframes toastSlideUp {
                    from { transform: translate(-50%, 100%); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
                .tooltip-wrapper {
                    position: relative;
                    display: inline-block;
                    cursor: help;
                }
                .tooltip-text {
                    visibility: hidden;
                    width: 250px;
                    background-color: var(--bg-tertiary);
                    color: var(--text-primary);
                    text-align: left;
                    border-radius: 6px;
                    padding: 8px 12px;
                    position: absolute;
                    z-index: 100;
                    bottom: 125%;
                    left: 50%;
                    margin-left: -125px;
                    opacity: 0;
                    transition: opacity 0.2s;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    border: 1px solid var(--border-color);
                    font-size: 0.75rem;
                    line-height: 1.4;
                    pointer-events: none;
                }
                .tooltip-text::after {
                    content: "";
                    position: absolute;
                    top: 100%;
                    left: 50%;
                    margin-left: -5px;
                    border-width: 5px;
                    border-style: solid;
                    border-color: var(--border-color) transparent transparent transparent;
                }
                .tooltip-wrapper:hover .tooltip-text {
                    visibility: visible;
                    opacity: 1;
                }
            ` })] });
};
export {
  ce as default
};
