// Decompiled from dist/assets/Settings-GLAugGWa.js (original build). Reference only.
/* eslint-disable */
import { c as b, u as v, j as s } from "./index-DKnUZ0kk.js";
import { r as d } from "./vendor-react-618aZSeG.js";
import { R as w } from "./refresh-cw-Sz5Vff8V.js";
import { D as m } from "./download-Bt4pNooD.js";
import { T as h } from "./trash-2-DkZJu6Q1.js";
import { T as D } from "./triangle-alert-Dr9BPTRz.js";
import { C as k } from "./circle-check-big-BoloDJel.js";
const C = [["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }], ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }], ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]], S = b("database", C), E = () => {
  const { generateDummyData: x, clearDummyData: j, exportBackup: u } = v(), [a, c] = d.useState(false), [i, e] = d.useState(null), [n, r] = d.useState(false), p = async () => {
    c(true);
    try {
      await x(), e({ type: "success", text: "\u2705 Dummy \u8CC7\u6599\u5DF2\u6210\u529F\u7522\u751F\uFF01\u60A8\u53EF\u4EE5\u73FE\u5728\u6AA2\u8996\u7CFB\u7D71\u3002" }), setTimeout(() => e(null), 5e3);
    } catch (t) {
      e({ type: "error", text: `\u274C \u7522\u751F\u5931\u6557: ${t.message}` });
    } finally {
      c(false);
    }
  }, y = async () => {
    if (!n) {
      r(true);
      return;
    }
    c(true);
    try {
      await j(), e({ type: "success", text: "\u2705 Dummy \u8CC7\u6599\u5DF2\u6E05\u9664\uFF01\u7CFB\u7D71\u5DF2\u6062\u5FA9\u5230\u521D\u59CB\u72C0\u614B\u3002" }), r(false), setTimeout(() => e(null), 5e3);
    } catch (t) {
      e({ type: "error", text: `\u274C \u6E05\u9664\u5931\u6557: ${t.message}` });
    } finally {
      c(false);
    }
  }, N = async () => {
    c(true);
    try {
      const t = await u(), f = JSON.stringify(t, null, 2), g = new Blob([f], { type: "application/json" }), o = URL.createObjectURL(g), l = document.createElement("a");
      l.href = o, l.download = `forecast-system-backup-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.json`, document.body.appendChild(l), l.click(), document.body.removeChild(l), URL.revokeObjectURL(o), e({ type: "success", text: "\u2705 \u5099\u4EFD\u5DF2\u6210\u529F\u532F\u51FA\uFF01\u6A94\u6848\u5DF2\u4E0B\u8F09\u3002" }), setTimeout(() => e(null), 5e3);
    } catch (t) {
      e({ type: "error", text: `\u274C \u532F\u51FA\u5931\u6557: ${t.message}` });
    } finally {
      c(false);
    }
  };
  return s.jsxs("div", { className: "settings-container", children: [s.jsxs("div", { className: "settings-header", children: [s.jsx("h1", { children: "\u2699\uFE0F \u7CFB\u7D71\u8A2D\u5B9A" }), s.jsx("p", { children: "\u7BA1\u7406\u7CFB\u7D71\u8CC7\u6599\u3001\u5099\u4EFD\u548C\u6062\u5FA9" })] }), i && s.jsx("div", { className: `message message-${i.type}`, children: i.text }), s.jsxs("div", { className: "settings-content", children: [s.jsxs("div", { className: "settings-card", children: [s.jsx("div", { className: "card-icon", children: s.jsx(S, { className: "w-8 h-8" }) }), s.jsxs("div", { className: "card-content", children: [s.jsx("h2", { children: "\u7522\u751F\u793A\u4F8B\u8CC7\u6599" }), s.jsx("p", { children: "\u7522\u751F\u5305\u542B\u5BA2\u6236\u3001\u7522\u54C1\u3001\u8A02\u55AE\u548C\u9810\u6E2C\u8CC7\u6599\u7684\u793A\u4F8B\u8CC7\u6599\u96C6\uFF0C\u4EE5\u4FBF\u60A8\u53EF\u4EE5\u700F\u89BD\u548C\u6E2C\u8A66\u7CFB\u7D71\u529F\u80FD\u3002" }), s.jsxs("ul", { className: "feature-list", children: [s.jsx("li", { children: "\u2713 100+ \u5BA2\u6236\u8A18\u9304" }), s.jsx("li", { children: "\u2713 50+ \u7522\u54C1\u548C BOM" }), s.jsx("li", { children: "\u2713 200+ \u92B7\u552E\u8A02\u55AE" }), s.jsx("li", { children: "\u2713 \u5B8C\u6574\u7684\u9810\u6E2C\u8CC7\u6599" })] })] }), s.jsxs("button", { onClick: p, disabled: a, className: "btn btn-primary", children: [s.jsx(w, { className: `w-5 h-5 ${a ? "spinning" : ""}` }), a ? "\u7522\u751F\u4E2D..." : "\u7522\u751F Dummy \u8CC7\u6599"] })] }), s.jsxs("div", { className: "settings-card", children: [s.jsx("div", { className: "card-icon", children: s.jsx(m, { className: "w-8 h-8" }) }), s.jsxs("div", { className: "card-content", children: [s.jsx("h2", { children: "\u532F\u51FA\u5099\u4EFD" }), s.jsx("p", { children: "\u5C07\u6240\u6709\u7CFB\u7D71\u8CC7\u6599\uFF08\u5305\u62EC\u5BA2\u6236\u3001\u7522\u54C1\u3001\u8A02\u55AE\u548C\u9810\u6E2C\u8CC7\u6599\uFF09\u532F\u51FA\u70BA JSON \u683C\u5F0F\u7684\u5099\u4EFD\u6A94\u6848\u3002" }), s.jsxs("ul", { className: "feature-list", children: [s.jsx("li", { children: "\u2713 \u5B8C\u6574\u7684\u8CC7\u6599\u532F\u51FA" }), s.jsx("li", { children: "\u2713 JSON \u683C\u5F0F\u6613\u65BC\u532F\u5165" }), s.jsx("li", { children: "\u2713 \u5E36\u6709\u6642\u9593\u6233\u7684\u6A94\u6848\u540D\u7A31" }), s.jsx("li", { children: "\u2713 \u53EF\u7528\u65BC\u8CC7\u6599\u6062\u5FA9" })] })] }), s.jsxs("button", { onClick: N, disabled: a, className: "btn btn-secondary", children: [s.jsx(m, { className: `w-5 h-5 ${a ? "spinning" : ""}` }), a ? "\u532F\u51FA\u4E2D..." : "\u532F\u51FA\u5099\u4EFD"] })] }), s.jsxs("div", { className: "settings-card danger", children: [s.jsx("div", { className: "card-icon", children: s.jsx(h, { className: "w-8 h-8" }) }), s.jsxs("div", { className: "card-content", children: [s.jsx("h2", { children: "\u6E05\u9664\u793A\u4F8B\u8CC7\u6599" }), s.jsx("p", { children: "\u522A\u9664\u6240\u6709\u793A\u4F8B\u8CC7\u6599\u4E26\u5C07\u7CFB\u7D71\u6062\u5FA9\u5230\u521D\u59CB\u7A7A\u72C0\u614B\u3002\u6B64\u64CD\u4F5C\u7121\u6CD5\u64A4\u92B7\uFF0C\u8ACB\u78BA\u4FDD\u5DF2\u5099\u4EFD\u91CD\u8981\u8CC7\u6599\u3002" }), s.jsxs("ul", { className: "feature-list", children: [s.jsx("li", { children: "\u26A0\uFE0F \u6B64\u64CD\u4F5C\u7121\u6CD5\u64A4\u92B7" }), s.jsx("li", { children: "\u26A0\uFE0F \u5C07\u522A\u9664\u6240\u6709\u8CC7\u6599" }), s.jsx("li", { children: "\u26A0\uFE0F \u8ACB\u5148\u9032\u884C\u5099\u4EFD" }), s.jsx("li", { children: "\u26A0\uFE0F \u7CFB\u7D71\u5C07\u91CD\u65B0\u521D\u59CB\u5316" })] })] }), s.jsx("button", { onClick: y, disabled: a, className: `btn btn-danger ${n ? "confirmed" : ""}`, children: n ? s.jsxs(s.Fragment, { children: [s.jsx(D, { className: "w-5 h-5" }), "\u78BA\u8A8D\u522A\u9664\uFF1F"] }) : s.jsxs(s.Fragment, { children: [s.jsx(h, { className: "w-5 h-5" }), "\u6E05\u9664\u6240\u6709\u8CC7\u6599"] }) }), n && s.jsx("button", { onClick: () => r(false), className: "btn btn-cancel", children: "\u53D6\u6D88" })] })] }), s.jsx("div", { className: "settings-info", children: s.jsxs("div", { className: "info-box", children: [s.jsx(k, { className: "w-5 h-5" }), s.jsxs("div", { children: [s.jsx("h3", { children: "\u{1F4A1} \u63D0\u793A" }), s.jsx("p", { children: "\u5EFA\u8B70\u6D41\u7A0B\uFF1A\u5148\u7522\u751F Dummy \u8CC7\u6599 \u2192 \u6AA2\u8996\u7CFB\u7D71 \u2192 \u532F\u51FA\u5099\u4EFD \u2192 \u6E05\u9664\u8CC7\u6599" })] })] }) })] });
};
export {
  E as default
};
