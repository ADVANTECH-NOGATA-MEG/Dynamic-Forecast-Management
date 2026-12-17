// Decompiled from dist/assets/PNAutocomplete-D87N8skb.js (original build). Reference only.
/* eslint-disable */
import { u as P, j as o, X as R } from "./index-DKnUZ0kk.js";
import { r as d } from "./vendor-react-618aZSeG.js";
import { L as E } from "./loader-circle-BxG5WulF.js";
import { S as M } from "./search-BRYNkofC.js";
const h = (n) => String(n || "").toLowerCase().replace(/[^a-z0-9]/g, ""), A = ({ value: n, onChange: m, placeholder: N = "Enter Part Number..." }) => {
  const { products: y, rfqBomList: w, isLoadingBOMs: j } = P(), [u, g] = d.useState([]), [v, i] = d.useState(false), x = d.useRef(null), k = d.useMemo(() => {
    const e = [...y, ...(w || []).map((t) => ({ id: t.id, partNo: t.topPartNo, description: t.description, isRfq: true }))].filter((t) => t?.partNo), s = /* @__PURE__ */ new Map();
    for (const t of e) {
      const l = h(t.partNo);
      if (!l) continue;
      const r = s.get(l);
      if (!r) {
        s.set(l, t);
        continue;
      }
      r.isRfq && !t.isRfq && s.set(l, t);
    }
    return Array.from(s.values());
  }, [y, w]), b = (e) => {
    const s = String(e || "").trim(), t = h(s);
    return s.length <= 1 ? [] : k.map((r) => {
      const c = String(r.partNo || ""), L = c.toLowerCase(), f = h(c), z = String(r.description || "").toLowerCase();
      let a = -1, p = "";
      return f === t ? (a = 100, p = "Exact PN match") : f.startsWith(t) ? (a = 80, p = "Prefix PN match") : L.includes(s.toLowerCase()) || f.includes(t) ? (a = 60, p = "PN contains input") : z.includes(s.toLowerCase()) && (a = 40, p = "Description match"), a > 0 ? { ...r, score: a, reason: p } : null;
    }).filter(Boolean).sort((r, c) => c.score - r.score || String(r.partNo).localeCompare(String(c.partNo))).slice(0, 10);
  };
  d.useEffect(() => {
    function e(s) {
      x.current && !x.current.contains(s.target) && i(false);
    }
    return document.addEventListener("mousedown", e), () => document.removeEventListener("mousedown", e);
  }, []);
  const C = (e) => {
    const s = e.target.value;
    if (m(s), s.length > 1) {
      const t = b(s);
      g(t), i(true);
    } else g([]), i(false);
  }, S = (e) => {
    m(e.partNo), i(false);
  };
  return o.jsxs("div", { className: "autocomplete-wrapper", ref: x, style: { position: "relative", width: "100%" }, children: [o.jsxs("div", { className: "input-with-icon", style: { position: "relative" }, children: [o.jsx("input", { type: "text", value: n, onChange: C, onFocus: () => {
    n.length > 1 && (g(b(n)), i(true));
  }, onKeyDown: (e) => {
    e.key === "Enter" && v && u.length > 0 && (S(u[0]), e.stopPropagation());
  }, placeholder: N, className: "autocomplete-input", style: { width: "100%", padding: "10px 36px 10px 36px", borderRadius: "6px", border: "1px solid var(--border-color)", fontSize: "0.875rem", backgroundColor: "var(--bg-secondary)", color: "var(--text-primary)" } }), o.jsx("div", { style: { position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }, children: j ? o.jsx(E, { size: 16, className: "animate-spin" }) : o.jsx(M, { size: 16 }) }), n && o.jsx("button", { onClick: () => {
    m(""), g([]), i(false);
  }, style: { position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center", padding: "4px" }, children: o.jsx(R, { size: 14 }) })] }), v && u.length > 0 && o.jsx("ul", { className: "suggestions-list suggestions-list-mobile", style: { position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "6px", boxShadow: "var(--shadow-lg)", zIndex: 1e3, maxHeight: "200px", overflowY: "auto", marginTop: "4px", padding: "4px 0", listStyle: "none", width: "100%" }, children: u.map((e, s) => o.jsxs("li", { onClick: () => S(e), style: { padding: "12px 14px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "2px", transition: "background 0.2s" }, className: "suggestion-item", onMouseEnter: (t) => t.currentTarget.style.backgroundColor = "var(--bg-tertiary)", onMouseLeave: (t) => t.currentTarget.style.backgroundColor = "transparent", children: [o.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }, children: [o.jsx("span", { style: { fontWeight: 600, fontSize: "0.95rem", color: "var(--brand-primary)" }, className: "part-no", children: e.partNo }), o.jsxs("div", { style: { display: "flex", gap: "6px", alignItems: "center" }, children: [e.reason && o.jsx("span", { style: { fontSize: "0.72rem", color: "var(--text-muted)" }, children: e.reason }), e.isRfq && o.jsx("span", { style: { fontSize: "0.75rem", background: "var(--brand-light)", padding: "2px 6px", borderRadius: "4px" }, children: "RFQ BOM" })] })] }), o.jsx("span", { style: { fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, className: "part-desc", children: e.description })] }, s)) })] });
};
export {
  A as P
};
