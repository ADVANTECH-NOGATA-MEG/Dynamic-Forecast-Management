// Decompiled from dist/assets/ForecastGrid-C_b4lVtW.js (original build). Reference only.
/* eslint-disable */
import { c as te, u as Re, a as ge, M as n, j as e, U as Ze, X as ye, n as Ee } from "./index-DKnUZ0kk.js";
import { r as h, d as fe } from "./vendor-react-618aZSeG.js";
import { r as Qe, u as xe, w as Xe } from "./vendor-xlsx-BojT3SgY.js";
import { P as et } from "./PNAutocomplete-D87N8skb.js";
import { P as tt } from "./package-BZ-2-LVM.js";
import { C as st } from "./calendar-7mTmLaIC.js";
import { T as rt } from "./trash-2-DkZJu6Q1.js";
import { S as nt } from "./search-BRYNkofC.js";
import { U as at } from "./upload-BkPbjHOZ.js";
import { F as ot } from "./file-spreadsheet-_1-su-YZ.js";
import { C as $e } from "./chevron-right-eDxhfIh9.js";
import "./loader-circle-BxG5WulF.js";
const it = [["path", { d: "M5 21v-6", key: "1hz6c0" }], ["path", { d: "M12 21V3", key: "1lcnhd" }], ["path", { d: "M19 21V9", key: "unv183" }]], ct = te("chart-no-axes-column", it);
const lt = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]], dt = te("check", lt);
const mt = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], Le = te("chevron-down", mt);
const pt = [["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }], ["path", { d: "M3 3v5h5", key: "1xhq8a" }], ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]], ut = te("history", pt);
const ht = [["path", { d: "M13 21h8", key: "1jsn5i" }], ["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z", key: "1a8usu" }]], xt = te("pen-line", ht);
const ft = [["path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", key: "1c8476" }], ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }], ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]], gt = te("save", ft), yt = ({ value: l, onChange: m, maxInRow: b }) => {
  const { t: p } = ge(), [L, P] = h.useState(false), [E, $] = h.useState(false), [C, v] = h.useState(l), Z = h.useRef(0), K = h.useRef(0), z = h.useRef(null), A = h.useRef(null), R = h.useRef(l);
  h.useEffect(() => {
    R.current = l;
  }, [l]);
  const V = b > 0 ? l / b * 100 : 0, je = (B) => {
    if (E) return;
    P(true), Z.current = B.clientY, K.current = l;
    const c = (H) => {
      const Q = Z.current - H.clientY, le = Math.max(0, K.current + Math.round(Q * 5));
      A.current = le, !z.current && (z.current = requestAnimationFrame(() => {
        z.current = null;
        const Y = A.current;
        Y != null && Y !== R.current && (R.current = Y, m(Y));
      }));
    }, U = () => {
      P(false), z.current && (cancelAnimationFrame(z.current), z.current = null);
      const H = A.current;
      H != null && H !== R.current && (R.current = H, m(H)), A.current = null, window.removeEventListener("mousemove", c), window.removeEventListener("mouseup", U), document.body.style.cursor = "default";
    };
    window.addEventListener("mousemove", c), window.addEventListener("mouseup", U), document.body.style.cursor = "ns-resize";
  };
  return E ? e.jsx("td", { className: "input-cell editing", children: e.jsx("input", { type: "number", autoFocus: true, value: C, onChange: (B) => v(B.target.value), onBlur: () => {
    m(parseInt(C) || 0), $(false);
  }, onKeyDown: (B) => {
    B.key === "Enter" && (m(parseInt(C) || 0), $(false));
  } }) }) : e.jsxs("td", { className: `input-cell drag-cell ${L ? "dragging" : ""}`, onMouseDown: je, onClick: () => {
    v(l), $(true);
  }, children: [e.jsx("div", { className: "drag-bar-bg", children: e.jsx("div", { className: "drag-bar-fill", style: { height: `${V}%` } }) }), e.jsx("span", { className: "cell-value", children: l.toLocaleString() }), L && e.jsx("div", { className: "drag-hint", children: p(n.ForecastGrid.DragHint) })] });
}, jt = ({ customerId: l, partNo: m, monthIdx: b, monthValue: p, weekIndex: L }) => {
  const { weeklyData: P, updateForecast: E } = Re(), $ = `${l}_${m}_${b}`, v = (P[$] || Array(4).fill(Math.round(p / 4)))[L], [Z, K] = h.useState(false), [z, A] = h.useState(v);
  return fe.useEffect(() => {
    A(v);
  }, [v]), Z ? e.jsx("td", { className: "input-cell editing week-col", children: e.jsx("input", { type: "number", autoFocus: true, value: z, onChange: (R) => A(R.target.value), onBlur: () => {
    const R = parseInt(z) || 0;
    E(l, m, b, R, L), K(false);
  }, onKeyDown: (R) => {
    if (R.key === "Enter") {
      const V = parseInt(z) || 0;
      E(l, m, b, V, L), K(false);
    }
  } }) }) : e.jsx("td", { className: "input-cell week-col", onClick: () => {
    A(v), K(true);
  }, children: e.jsx("span", { className: "cell-value", children: v.toLocaleString() }) });
}, bt = ({ customerId: l, partNo: m, onUpdate: b, disabled: p }) => {
  const { t: L } = ge(), [P, E] = h.useState(false), [$, C] = h.useState(m);
  return fe.useEffect(() => {
    C(m);
  }, [m]), p ? e.jsx("span", { children: m }) : P ? e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "4px", width: "220px" }, onKeyDown: (v) => {
    v.key === "Enter" ? (b($), E(false)) : v.key === "Escape" && (C(m), E(false));
  }, children: [e.jsx(et, { value: $, onChange: C, placeholder: L(n.ForecastGrid.NewPartNumberPlaceholder) }), e.jsx("button", { onClick: () => {
    b($), E(false);
  }, style: { background: "var(--brand-primary)", color: "white", border: "none", borderRadius: "4px", padding: "4px", cursor: "pointer", display: "flex", alignItems: "center" }, children: e.jsx(dt, { size: 14 }) }), e.jsx("button", { onClick: () => {
    C(m), E(false);
  }, style: { background: "var(--bg-tertiary)", color: "var(--text-muted)", border: "none", borderRadius: "4px", padding: "4px", cursor: "pointer", display: "flex", alignItems: "center" }, children: e.jsx(ye, { size: 14 }) })] }) : e.jsxs("div", { onClick: () => E(true), style: { cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", width: "100%" }, className: "hover-edit-cell", children: [e.jsx("span", { children: m }), e.jsx(xt, { size: 12, className: "edit-icon", style: { opacity: 0.3 } })] });
}, _t = () => {
  const { months: l, products: m, customers: b, forecastData: p, weeklyData: L, updateForecast: P, updatePartNumber: E, saveVersion: $, activeVersionId: C, versions: v, loadVersion: Z, importForecastData: K, deleteVersion: z, user: A, confirmAction: R, showAlert: V, isLocalDataMode: je, addExceptions: B } = Re(), { t: c } = ge(), [U, H] = h.useState(""), Q = h.useDeferredValue(U), [le, Y] = h.useState(/* @__PURE__ */ new Set([b[0]?.id])), [de, _e] = h.useState(/* @__PURE__ */ new Set()), [ze, Ne] = h.useState(false), [Se, Ge] = h.useState(true), [me, Te] = h.useState(false), [Ce, Pe] = h.useState(false), [Fe, Ve] = h.useState(""), [We, se] = h.useState(null), Me = h.useMemo(() => `W${Math.min(4, Math.max(1, Math.floor(((/* @__PURE__ */ new Date()).getDate() - 1) / 7) + 1))}`, []), pe = { customer: ["customer id", "customer code", "customer", "customer name", "client", "account", "cust id", "cust code", "\u5BA2\u6236", "\u5BA2\u6237", "\u5BA2\u6236\u4EE3\u78BC", "\u5BA2\u6237\u4EE3\u7801", "\u9867\u5BA2", "\u9867\u5BA2id", "\u9867\u5BA2\u30B3\u30FC\u30C9"], part: ["part number", "part no", "partno", "pn", "model", "product model", "item", "item code", "material", "\u6599\u865F", "\u6599\u53F7", "\u54C1\u756A", "\u578B\u756A", "\u6A5F\u7A2E"] }, De = (t) => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), Ie = h.useMemo(() => {
    const t = /* @__PURE__ */ new Map();
    return [...m.map((y) => y?.partNo).filter(Boolean), ...Object.keys(p).map((y) => y.split("_")[1]).filter(Boolean)].forEach((y) => {
      const g = De(y);
      g && (t.has(g) || t.set(g, y));
    }), t;
  }, [m, p]), ue = h.useMemo(() => {
    const t = Q.toLowerCase().trim();
    if (!t) return m;
    const s = m.filter((a) => a.partNo.toLowerCase().includes(t) || a.description.toLowerCase().includes(t)), y = [], g = new Set(m.map((a) => a.partNo.toLowerCase()));
    return Object.keys(p).forEach((a) => {
      const [o, r] = a.split("_");
      r.toLowerCase().includes(t) && !g.has(r.toLowerCase()) && (y.push({ partNo: r, description: c(n.ForecastGrid.DynamicProductFallback) }), g.add(r.toLowerCase()));
    }), [...s, ...y];
  }, [m, Q, p]), be = h.useMemo(() => {
    const t = Q.toLowerCase().trim();
    let s = b;
    if (!me && !t && (s = b.filter((r) => !r.isDeleted && !r.is_deleted)), !t) return s;
    const y = b.filter((r) => r.name.toLowerCase().includes(t) || r.id.toString().includes(t)), g = new Set(y.map((r) => r.id)), a = /* @__PURE__ */ new Set();
    Object.keys(p).forEach((r) => {
      const [i, x] = r.split("_");
      x.toLowerCase().includes(t) && (a.add(Number(i)), a.add(i));
    });
    const o = b.filter((r) => g.has(r.id) || a.has(r.id));
    return me ? o : o.filter((r) => !r.isDeleted && !r.is_deleted);
  }, [b, Q, p, me]), { totalForecastQty: Ae, totalActiveCustomersWithData: He } = h.useMemo(() => {
    let t = 0;
    const s = /* @__PURE__ */ new Set();
    return be.filter((g) => !g.isDeleted && !g.is_deleted).forEach((g) => {
      const a = Object.keys(p).filter((r) => r.startsWith(`${String(g.id)}_`));
      [.../* @__PURE__ */ new Set([...ue.map((r) => r.partNo), ...a.map((r) => r.split("_")[1])])].forEach((r) => {
        const i = `${g.id}_${r}`, f = (p[i] || []).reduce((d, u) => d + u, 0);
        t += f, f > 0 && s.add(g.id);
      });
    }), { totalForecastQty: t, totalActiveCustomersWithData: s.size };
  }, [be, ue, p]), Oe = h.useMemo(() => v.find((t) => t.id === C) || v[v.length - 1], [v, C]), Ke = (t) => {
    const s = new Set(le);
    s.has(t) ? s.delete(t) : s.add(t), Y(s);
  }, Be = (t) => {
    const s = new Set(de);
    s.has(t) ? s.delete(t) : s.add(t), _e(s);
  }, re = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " "), we = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, ""), ve = (t) => {
    const s = String(t || "").trim(), y = re(s), g = we(s), a = /* @__PURE__ */ new Map();
    if (l.forEach((f, d) => {
      const u = String(f.label).trim();
      a.set(re(u), d), a.set(we(u), d), a.set(re(u.replace("-", " ")), d), a.set(we(u.replace("-", " ")), d), a.set(String(f.key || ""), d), a.set(String(f.key || "").replace("-", "/"), d);
    }), a.has(y)) return a.get(y);
    if (a.has(g)) return a.get(g);
    const o = s.match(/(20\d{2})\D{0,2}(0?[1-9]|1[0-2])/);
    if (o) {
      const f = `${o[1]}-${String(o[2]).padStart(2, "0")}`;
      if (a.has(f)) return a.get(f);
    }
    const r = s.match(/(0?[1-9]|1[0-2])\D{1,3}(20\d{2})/);
    if (r) {
      const f = `${r[2]}-${String(r[1]).padStart(2, "0")}`;
      if (a.has(f)) return a.get(f);
    }
    const i = s.match(/((?:20)?\d{2})\s*年\s*(0?[1-9]|1[0-2])\s*月/);
    if (i) {
      const d = `${i[1].length === 2 ? `20${i[1]}` : i[1]}-${String(i[2]).padStart(2, "0")}`;
      if (a.has(d)) return a.get(d);
    }
    const x = s.match(/^(0?[1-9]|1[0-2])\s*月?$/);
    if (x) {
      const f = Number(x[1]);
      for (let d = 0; d < l.length; d++) if (Number(String(l[d]?.key || "").split("-")[1]) === f) return d;
    }
  }, Ue = (t) => {
    if (typeof t == "number") return Number.isFinite(t) ? Math.round(t) : null;
    const s = String(t ?? "").trim();
    if (!s) return null;
    const y = s.replace(/[,\s]/g, "");
    if (!y || y === "-") return null;
    const g = Number(y);
    if (!Number.isFinite(g)) return null;
    const a = Math.round(g);
    return a < 0 || a > 1e9 ? null : a;
  }, qe = (t) => {
    const s = t.target.files[0];
    if (!s) return;
    const y = new FileReader();
    y.onload = async (g) => {
      const a = g.target.result, o = Qe(a, { type: "binary" }), r = o.SheetNames[0], i = o.Sheets[r], x = xe.sheet_to_json(i, { header: 1 });
      if (x.length < 2) return;
      const d = ((k) => {
        const w = Math.min(12, k.length);
        let T = 0, J = -1;
        for (let S = 0; S < w; S++) {
          const I = Array.isArray(k[S]) ? k[S] : [], O = I.map(re), ie = O.some((j) => pe.customer.some((W) => j.includes(W))), X = O.some((j) => pe.part.some((W) => j.includes(W))), he = I.filter((j) => ve(j) !== void 0).length, ee = I.filter((j) => String(j ?? "").trim() !== "").length, ce = (ie ? 4 : 0) + (X ? 4 : 0) + he * 2 + Math.min(ee, 8) * 0.1;
          ce > J && (J = ce, T = S);
        }
        return T;
      })(x), u = x[d] || [], F = u.map(re), M = {}, G = {}, D = [], N = F.findIndex((k) => pe.customer.some((w) => k.includes(w))), _ = F.findIndex((k) => pe.part.some((w) => k.includes(w))), ne = u.map((k) => {
        const w = String(k || "").trim(), T = w.match(/(.+?)\s*[-_/]?\s*W(?:eek)?\s*([1-4])$/i) || w.match(/(.+?)\s+([1-4])W$/i);
        if (T) {
          const S = String(T[1] || "").trim(), I = parseInt(T[2], 10) - 1, O = ve(S);
          if (O !== void 0 && I >= 0 && I < 4) return { type: "weekly", monthIdx: O, weekIdx: I };
        }
        const J = ve(w);
        return J !== void 0 ? { type: "monthly", monthIdx: J } : null;
      }), ae = ne.filter(Boolean).length;
      let oe = 0;
      for (let k = d + 1; k < x.length; k++) {
        const w = x[k];
        if (!Array.isArray(w) || w.length < 2) continue;
        let T = N !== -1 ? w[N] : w[0] ?? w[1], J = _ !== -1 ? w[_] : w[2] ?? w[1];
        const S = String(T ?? "").trim();
        let I = String(J ?? "").trim();
        const O = De(I);
        if (O && Ie.has(O) && (I = Ie.get(O)), !I && _ === -1) {
          const j = w.find((W) => {
            const q = String(W ?? "").trim();
            return q ? /[A-Za-z]/.test(q) && /[0-9]/.test(q) && q.length >= 4 : false;
          });
          j && (I = String(j).trim());
        }
        if (!S || !I) {
          D.push({ orderId: `FC-ROW-${k + 1}`, customer: S || "(empty)", customerCode: S || "(empty)", pn: I || "(empty)", quantity: 0, month: "", monthIndex: -1, error: S ? "Part Number is missing" : "Customer is missing" });
          continue;
        }
        const ie = b.find((j) => j.id.toString() === S || String(j.name || "").trim().toLowerCase() === S.toLowerCase() || String(j.code || "").trim().toLowerCase() === S.toLowerCase());
        if (!ie) {
          D.push({ orderId: `FC-ROW-${k + 1}`, customer: S, customerCode: S, pn: I, quantity: 0, month: "", monthIndex: -1, error: S ? "Customer not found" : "Customer Code is missing" });
          continue;
        }
        const X = `${ie.id}_${I}`, he = Array(13).fill(0), ee = {};
        let ce = false;
        if (ne.forEach((j, W) => {
          if (!j) return;
          const q = Ue(w[W]);
          if (q !== null) {
            if (ce = true, j.type === "weekly") {
              const ke = `${X}_${j.monthIdx}`;
              ee[ke] || (ee[ke] = [0, 0, 0, 0]), ee[ke][j.weekIdx] = q;
              return;
            }
            j.type === "monthly" && (he[j.monthIdx] = q);
          }
        }), !ce) {
          D.push({ orderId: `FC-ROW-${k + 1}`, customer: S, customerCode: ie.code || S, pn: I, quantity: 0, month: "", monthIndex: -1, error: "No valid forecast columns matched" });
          continue;
        }
        oe++, M[X] || (M[X] = Array(13).fill(0)), he.forEach((j, W) => {
          M[X][W] = j;
        }), Object.entries(ee).forEach(([j, W]) => {
          G[j] = W;
        });
      }
      try {
        if (oe > 0) {
          const k = await K(M, G, {}, {}, { fileName: s.name || "", mappedForecastColumns: ae });
          Ve(s.name || ""), D.length > 0 && B(D), se({ fileName: s.name || "", headerRowIndex: d + 1, customerColumn: N !== -1 ? u[N] : "(fallback: col 1/2)", partColumn: _ !== -1 ? u[_] : "(fallback: col 2/3)", mappedForecastColumns: ae, unmappedHeaders: u.filter((w, T) => !ne[T]).slice(0, 20), acceptedRowCount: oe, exceptionCount: D.length, totalDataRows: Math.max(0, x.length - (d + 1)), parseFailed: false }), V(`Imported ${oe} rows from "${s.name}". \u63A8\u9032\u57FA\u6E96\u9031 ${k?.anchorWeek || Me}.${D.length > 0 ? ` ${D.length} rows moved to Exceptions.` : ""}`, D.length > 0 ? "info" : "success");
        } else D.length > 0 ? (B(D), se({ fileName: s.name || "", headerRowIndex: d + 1, customerColumn: N !== -1 ? u[N] : "(fallback: col 1/2)", partColumn: _ !== -1 ? u[_] : "(fallback: col 2/3)", mappedForecastColumns: ae, unmappedHeaders: u.filter((k, w) => !ne[w]).slice(0, 20), acceptedRowCount: 0, exceptionCount: D.length, totalDataRows: Math.max(0, x.length - (d + 1)), parseFailed: false }), V(`No rows imported from "${s.name}". ${D.length} rows moved to Exceptions.`, "warning")) : ae === 0 ? (se({ fileName: s.name || "", headerRowIndex: d + 1, customerColumn: N !== -1 ? u[N] : "(fallback: col 1/2)", partColumn: _ !== -1 ? u[_] : "(fallback: col 2/3)", mappedForecastColumns: 0, unmappedHeaders: u.slice(0, 20), acceptedRowCount: 0, exceptionCount: 0, totalDataRows: Math.max(0, x.length - (d + 1)), parseFailed: true }), V("No forecast month columns detected. Suggested headers: Jan-26, Feb-26, ... or Jan-26 W1~W4.", "error")) : V(c(n.ForecastGrid.ImportNoValidData), "error");
      } catch (k) {
        se({ fileName: s.name || "", headerRowIndex: d + 1, customerColumn: N !== -1 ? u[N] : "(fallback: col 1/2)", partColumn: _ !== -1 ? u[_] : "(fallback: col 2/3)", mappedForecastColumns: ae, unmappedHeaders: u.filter((w, T) => !ne[T]).slice(0, 20), acceptedRowCount: oe, exceptionCount: D.length, totalDataRows: Math.max(0, x.length - (d + 1)), parseFailed: true, errorMessage: k?.message || "Unknown error" }), V(`Import failed: ${k?.message || "Unknown error"}`, "error");
      }
    }, y.readAsBinaryString(s), t.target.value = "";
  }, Ye = () => {
    const t = v.find((s) => s.id === C)?.name;
    R(c(n.ForecastGrid.DeleteVersionConfirm, { versionName: t }), async () => {
      try {
        await z(C), V(c(n.ForecastGrid.VersionDeleted), "success");
      } catch (s) {
        console.error(s), V(c(n.ForecastGrid.VersionDeleteFailed), "error");
      }
    });
  }, Je = () => {
    let t = ["Customer ID", "Customer Name", "Part Number", "Description"];
    l.forEach((o) => {
      t.push(o.label), t.push(`${o.label} W1`), t.push(`${o.label} W2`), t.push(`${o.label} W3`), t.push(`${o.label} W4`);
    }), t.push("Total");
    const s = [t];
    Object.keys(p).forEach((o) => {
      const [r, i] = o.split("_"), x = b.find((F) => F.id.toString() === r);
      if (!x) return;
      const f = m.find((F) => F.partNo === i) || { description: c(n.ForecastGrid.DynamicProductFallback) }, d = p[o], u = d.reduce((F, M) => F + M, 0);
      if (u > 0) {
        let F = [x.id, x.name, i, Ee(f.description)];
        d.forEach((M, G) => {
          const D = `${x.id}_${i}_${G}`, N = L[D] || Array(4).fill(Math.round(M / 4));
          F.push(M), F.push(N[0]), F.push(N[1]), F.push(N[2]), F.push(N[3]);
        }), F.push(u), s.push(F);
      }
    });
    const g = xe.aoa_to_sheet(s), a = xe.book_new();
    xe.book_append_sheet(a, g, "Forecast Output"), Xe(a, `Forecast_Output_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.xlsx`);
  };
  return e.jsxs("div", { className: "forecast-dashboard-view", children: [e.jsxs("div", { className: "kpi-row", children: [e.jsxs("div", { className: "kpi-card", children: [e.jsx("div", { className: "kpi-icon brand", children: e.jsx(ct, { size: 24 }) }), e.jsxs("div", { className: "kpi-info", children: [e.jsx("h3", { children: c(n.ForecastGrid.KpiTotalForecastVolume) }), e.jsxs("p", { children: [Ae.toLocaleString(), " ", e.jsx("span", { className: "unit", children: c(n.ForecastGrid.UnitsLabel) })] })] })] }), e.jsxs("div", { className: "kpi-card", children: [e.jsx("div", { className: "kpi-icon indigo", children: e.jsx(Ze, { size: 24 }) }), e.jsxs("div", { className: "kpi-info", children: [e.jsx("h3", { children: c(n.ForecastGrid.KpiActiveCustomers) }), e.jsxs("p", { children: [He, " ", e.jsx("span", { className: "unit", children: c(n.ForecastGrid.AccountsLabel) })] })] })] }), e.jsxs("div", { className: "kpi-card", children: [e.jsx("div", { className: "kpi-icon green", children: e.jsx(tt, { size: 24 }) }), e.jsxs("div", { className: "kpi-info", children: [e.jsx("h3", { children: c(n.ForecastGrid.KpiForecastedProducts) }), e.jsxs("p", { children: [m.length, " ", e.jsx("span", { className: "unit", children: c(n.ForecastGrid.ModelsLabel) })] })] })] }), e.jsxs("div", { className: "kpi-card", children: [e.jsx("div", { className: "kpi-icon orange", children: e.jsx(ut, { size: 24 }) }), e.jsxs("div", { className: "kpi-info", children: [e.jsx("h3", { children: c(n.ForecastGrid.KpiCurrentVersion) }), e.jsx("p", { className: "version-name", children: C === "unsaved" ? c(n.ForecastGrid.UnsavedChanges) : Oe?.name })] })] })] }), e.jsxs("div", { className: "toolbar dashboard-toolbar sticky-toolbar", children: [e.jsxs("div", { className: "version-selector-container", children: [e.jsx(st, { size: 18, className: "icon" }), e.jsxs("select", { value: C, onChange: (t) => Z(t.target.value), className: "version-select", children: [e.jsx("option", { value: "unsaved", disabled: true, children: c(n.ForecastGrid.UnsavedUpdatesOption) }), v.map((t) => e.jsxs("option", { value: t.id, children: [t.name, " (", new Date(t.date).toLocaleDateString(), ")"] }, t.id))] }), A?.role === "admin" && C !== "unsaved" && e.jsx("button", { type: "button", onClick: Ye, className: "btn-icon-danger", style: { marginLeft: "4px" }, children: e.jsx(rt, { size: 18 }) })] }), e.jsxs("div", { className: "search-box", children: [e.jsx(nt, { size: 18, className: "search-icon" }), e.jsx("input", { type: "text", placeholder: c(n.ForecastGrid.SearchProductsPlaceholder), value: U, onChange: (t) => H(t.target.value), style: { paddingRight: "32px" } }), U && e.jsx("button", { className: "clear-search-btn", onClick: () => H(""), style: { position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center", padding: "4px" }, children: e.jsx(ye, { size: 14 }) })] }), e.jsxs("div", { className: "action-btns", children: [e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: "0.8125rem", cursor: "pointer", color: "var(--text-secondary)", whiteSpace: "nowrap", marginRight: "var(--space-4)" }, children: [e.jsx("input", { type: "checkbox", checked: Se, onChange: (t) => Ge(t.target.checked) }), c(n.ForecastGrid.HideZeroRows)] }), e.jsx("div", { className: "v-divider", style: { width: "1px", height: "20px", background: "var(--border-color)", margin: "0 8px" } }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: "0.8125rem", cursor: "pointer", color: "var(--text-secondary)", whiteSpace: "nowrap" }, children: [e.jsx("input", { type: "checkbox", checked: me, onChange: (t) => Te(t.target.checked) }), c(n.ForecastGrid.IncludeTerminated)] }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: "0.8125rem", cursor: "pointer", color: "var(--text-secondary)", whiteSpace: "nowrap" }, children: [e.jsx("input", { type: "checkbox", checked: Ce, onChange: (t) => Pe(t.target.checked) }), c(n.ForecastGrid.ShowEmptyCustomers)] }), e.jsx("div", { className: "v-divider", style: { width: "1px", height: "20px", background: "var(--border-color)", margin: "0 8px" } }), e.jsxs("button", { className: "btn-primary", onClick: () => Ne(true), children: [e.jsx(gt, { size: 18 }), e.jsx("span", { children: c(n.ForecastGrid.SaveVersionButton) })] }), e.jsxs("label", { className: "btn-secondary", style: { cursor: "pointer", margin: 0 }, children: [e.jsx(at, { size: 18 }), e.jsx("span", { children: c(n.ForecastGrid.ImportExcelButton) }), e.jsx("input", { type: "file", accept: ".xlsx, .xls, .csv", style: { display: "none" }, onChange: qe })] }), e.jsxs("button", { className: "btn-secondary", onClick: Je, children: [e.jsx(ot, { size: 18 }), e.jsx("span", { children: c(n.ForecastGrid.ExportExcelButton) })] })] })] }), e.jsx("div", { className: "instruction-hint", style: { padding: "0 var(--space-2)" }, children: c(n.ForecastGrid.InstructionHint) }), e.jsxs("div", { style: { padding: "0 var(--space-2)", marginTop: "4px", fontSize: "0.75rem", color: "var(--accent-info)" }, children: ["\u672C\u6B21\u532F\u5165\u63A8\u9032\u57FA\u6E96\u9031\uFF1A", Me, "\uFF08\u7576\u6708\u81EA\u8A72\u9031\u8D77\u5206\u914D\uFF09"] }), je && e.jsx("div", { style: { padding: "0 var(--space-2)", marginTop: "4px", fontSize: "0.75rem", color: "var(--accent-warning)" }, children: c(n.ForecastGrid.LocalModeEnabled) }), Fe && e.jsxs("div", { style: { padding: "0 var(--space-2)", marginTop: "4px", fontSize: "0.75rem", color: "var(--text-muted)" }, children: ["Last imported file: ", Fe] }), e.jsx("div", { className: "customer-accordion-list", children: be.map((t) => {
    const s = le.has(t.id), y = Object.keys(p).filter((o) => o.startsWith(`${t.id}_`)), a = [.../* @__PURE__ */ new Set([...ue.map((o) => o.partNo), ...y.map((o) => o.split("_")[1])])].reduce((o, r) => {
      const i = p[`${t.id}_${r}`] || [];
      return o + i.reduce((x, f) => x + f, 0);
    }, 0);
    return !Ce && a === 0 && !U ? null : e.jsxs("div", { className: `customer-accordion-item ${s ? "expanded" : ""}`, children: [e.jsxs("div", { className: "customer-header", onClick: () => Ke(t.id), children: [e.jsxs("div", { className: "customer-header-main", children: [s ? e.jsx(Le, { size: 20 }) : e.jsx($e, { size: 20 }), e.jsxs("div", { className: "customer-title", children: [e.jsx("h4", { style: { textDecoration: t.isDeleted ? "line-through" : "none", color: t.isDeleted ? "var(--text-muted)" : "inherit" }, children: t.name }), e.jsx("span", { className: "region-badge", children: t.region }), (t.isDeleted || t.is_deleted) && e.jsx("span", { style: { marginLeft: "10px", fontSize: "0.65rem", padding: "2px 6px", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", borderRadius: "4px", fontWeight: 700 }, children: c(n.ForecastGrid.TerminatedBadge) })] })] }), e.jsxs("div", { className: "customer-summary", children: [e.jsx("span", { className: "summary-label", children: c(n.ForecastGrid.ForecastTotalLabel) }), e.jsx("span", { className: "summary-value", children: a.toLocaleString() })] })] }), s && e.jsx("div", { className: "customer-grid-container", children: e.jsx("div", { className: "table-container forecast-table-wrapper dashboard-grid", children: e.jsxs("table", { children: [e.jsxs("thead", { children: [e.jsxs("tr", { className: "year-header-row", children: [e.jsx("th", { className: "sticky-col first", rowSpan: 2, children: c(n.ForecastGrid.PartNumberHeader) }), e.jsx("th", { className: "sticky-col second", rowSpan: 2, children: c(n.ForecastGrid.DescriptionHeader) }), l.reduce((o, r, i) => {
      const x = r.label.split("-")[1], f = o[o.length - 1], u = de.has(i) ? 5 : 1;
      return f && f.year === x ? f.span += u : o.push({ year: x, span: u }), o;
    }, []).map((o, r) => e.jsxs("th", { colSpan: o.span, className: "year-th", children: ["20", o.year] }, r)), e.jsx("th", { className: "total-header", rowSpan: 2, children: c(n.ForecastGrid.TotalHeader) })] }), e.jsx("tr", { className: "month-header-row", children: l.map((o, r) => {
      const i = de.has(r), x = o.label.split("-")[0];
      return e.jsxs(fe.Fragment, { children: [e.jsx("th", { className: `month-header ${i ? "expanded-header" : ""}`, children: e.jsxs("div", { className: "month-header-content", children: [e.jsx("span", { children: x }), e.jsx("button", { className: "expand-btn", onClick: (f) => {
        f.stopPropagation(), Be(r);
      }, title: c(i ? n.ForecastGrid.CollapseToMonth : n.ForecastGrid.ExpandToWeeks), children: i ? e.jsx(Le, { size: 12 }) : e.jsx($e, { size: 12 }) })] }) }), i && e.jsxs(e.Fragment, { children: [e.jsx("th", { className: "week-header", children: c(n.ForecastGrid.WeekLabel1) }), e.jsx("th", { className: "week-header", children: c(n.ForecastGrid.WeekLabel2) }), e.jsx("th", { className: "week-header", children: c(n.ForecastGrid.WeekLabel3) }), e.jsx("th", { className: "week-header", children: c(n.ForecastGrid.WeekLabel4) })] })] }, r);
    }) })] }), e.jsx("tbody", { children: (() => {
      const o = Object.keys(p).filter((i) => i.startsWith(`${t.id}_`));
      return [.../* @__PURE__ */ new Set([...ue.map((i) => i.partNo), ...o.map((i) => i.split("_")[1])])].map((i) => {
        const x = m.find((M) => M.partNo === i) || { description: c(n.ForecastGrid.ProductDetailFallback) }, f = `${t.id}_${i}`, d = p[f] || Array(13).fill(0), u = d.reduce((M, G) => M + G, 0);
        if (Se && u === 0 && !U) return null;
        const F = Math.max(...d, 1);
        return e.jsxs("tr", { children: [e.jsx("td", { className: "sticky-col first font-mono group", style: { position: "relative" }, children: e.jsx("div", { className: "flex items-center gap-2", children: e.jsx(bt, { customerId: t.id, partNo: i, onUpdate: (M) => E(t.id, i, M), disabled: t.isDeleted }) }) }), e.jsx("td", { className: "sticky-col second", children: Ee(x.description) }), d.map((M, G) => {
          const D = de.has(G);
          return e.jsxs(fe.Fragment, { children: [e.jsx(yt, { value: M, maxInRow: F, onChange: (N) => {
            t.isDeleted || P(t.id, i, G, N);
          }, readOnly: t.isDeleted }), D && e.jsx(e.Fragment, { children: [0, 1, 2, 3].map((N) => e.jsx("td", { className: "week-cell", children: e.jsx(jt, { customerId: t.id, partNo: i, monthIdx: G, monthValue: M, weekIndex: N, updateMonth: (_) => P(t.id, i, G, _) }) }, N)) })] }, G);
        }), e.jsx("td", { className: "total-cell", children: u.toLocaleString() })] }, i);
      });
    })() })] }) }) })] }, t.id);
  }) }), e.jsx(vt, { isOpen: ze, onClose: () => Ne(false), onSave: $ }), e.jsx(wt, { data: We, onClose: () => se(null) })] });
}, wt = ({ data: l, onClose: m }) => l ? e.jsx("div", { className: "modal-overlay", style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 3100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }, children: e.jsxs("div", { className: "modal-content", style: { backgroundColor: "var(--bg-primary)", borderRadius: "12px", width: "92%", maxWidth: "760px", padding: "var(--space-6)", boxShadow: "var(--shadow-2xl)" }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)" }, children: [e.jsx("h2", { style: { fontSize: "1.1rem", fontWeight: 700 }, children: "Import Field Mapping Diagnostic" }), e.jsx("button", { onClick: m, style: { background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }, children: e.jsx(ye, { size: 20 }) })] }), e.jsxs("div", { style: { fontSize: "0.86rem", lineHeight: 1.6 }, children: [e.jsxs("p", { children: [e.jsx("strong", { children: "File:" }), " ", l.fileName || "(unknown)"] }), e.jsxs("p", { children: [e.jsx("strong", { children: "Detected Header Row:" }), " ", l.headerRowIndex || "-"] }), e.jsxs("p", { children: [e.jsx("strong", { children: "Customer Column:" }), " ", String(l.customerColumn || "-")] }), e.jsxs("p", { children: [e.jsx("strong", { children: "Part Number Column:" }), " ", String(l.partColumn || "-")] }), e.jsxs("p", { children: [e.jsx("strong", { children: "Mapped Forecast Columns:" }), " ", l.mappedForecastColumns] }), e.jsxs("p", { children: [e.jsx("strong", { children: "Rows:" }), " total ", l.totalDataRows, ", imported ", l.acceptedRowCount, ", moved to exceptions ", l.exceptionCount] }), l.errorMessage && e.jsxs("p", { style: { color: "#b91c1c" }, children: [e.jsx("strong", { children: "Error:" }), " ", l.errorMessage] }), Array.isArray(l.unmappedHeaders) && l.unmappedHeaders.length > 0 && e.jsxs("div", { style: { marginTop: "10px" }, children: [e.jsx("p", { style: { marginBottom: "6px" }, children: e.jsx("strong", { children: "Unmapped Headers (top 20):" }) }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" }, children: l.unmappedHeaders.map((b, p) => e.jsx("span", { style: { fontSize: "0.75rem", padding: "3px 8px", borderRadius: "999px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)" }, children: String(b || "(empty)") }, `${b}-${p}`)) })] }), e.jsx("p", { style: { marginTop: "12px", color: "var(--text-muted)" }, children: "Suggestion: month headers can be like `Jan-26`, `2026/01`, or `2026\u5E741\u6708`; weekly headers can be like `Jan-26 W1` / `Week 1`." })] }), e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: "var(--space-5)" }, children: e.jsx("button", { className: "btn-primary", onClick: m, children: "OK" }) })] }) }) : null, vt = ({ isOpen: l, onClose: m, onSave: b }) => {
  const { t: p } = ge(), L = /* @__PURE__ */ new Date(), P = L.toISOString().split("T")[0], E = L.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), [$, C] = h.useState(p(n.ForecastGrid.SnapshotDefaultName, { date: P, time: E }));
  return l ? e.jsx("div", { className: "modal-overlay", style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 3e3, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }, children: e.jsxs("div", { className: "modal-content", style: { backgroundColor: "var(--bg-primary)", borderRadius: "12px", width: "90%", maxWidth: "450px", padding: "var(--space-6)", boxShadow: "var(--shadow-2xl)" }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-6)" }, children: [e.jsx("h2", { style: { fontSize: "1.25rem", fontWeight: 700 }, children: p(n.ForecastGrid.SaveForecastVersionTitle) }), e.jsx("button", { onClick: m, style: { background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }, children: e.jsx(ye, { size: 20 }) })] }), e.jsxs("div", { style: { marginBottom: "var(--space-6)" }, children: [e.jsx("label", { style: { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }, children: p(n.ForecastGrid.VersionNameLabel) }), e.jsx("input", { type: "text", autoFocus: true, className: "form-input", value: $, onChange: (v) => C(v.target.value), onKeyDown: (v) => {
    v.key === "Enter" && (b($), m());
  }, placeholder: p(n.ForecastGrid.SnapshotNamePlaceholder), style: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" } }), e.jsx("p", { style: { fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "8px" }, children: p(n.ForecastGrid.SnapshotHelpText) })] }), e.jsxs("div", { style: { display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }, children: [e.jsx("button", { className: "btn-secondary", onClick: m, children: p(n.Common.Cancel) }), e.jsx("button", { className: "btn-primary", onClick: () => {
    b($), m();
  }, children: p(n.ForecastGrid.SaveSnapshotButton) })] })] }) }) : null;
};
export {
  _t as default
};
