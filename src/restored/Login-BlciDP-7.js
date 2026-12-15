// Decompiled from dist/assets/Login-BlciDP-7.js (original build). Reference only.
/* eslint-disable */
import { c as j, u as f, j as e, C as N } from "./index-DKnUZ0kk.js";
import { i as v, u as y, r as a } from "./vendor-react-618aZSeG.js";
import { U as b } from "./user-CCw8gplh.js";
import { L as w } from "./loader-circle-BxG5WulF.js";
import { A as L } from "./arrow-right-BNXSFW2z.js";
const S = [["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]], z = j("lock", S), U = () => {
  const { login: m } = f(), d = v(), u = y(), [r, p] = a.useState(""), [i, h] = a.useState(""), [o, n] = a.useState(""), [t, l] = a.useState(false), x = u.state?.from?.pathname || "/dashboard", g = async (s) => {
    s.preventDefault(), n(""), l(true);
    try {
      await m(r, i), d(x, { replace: true });
    } catch (c) {
      console.error("Login error:", c), n(c.message || "Invalid username or password");
    } finally {
      l(false);
    }
  };
  return e.jsx("div", { className: "login-page", children: e.jsxs("div", { className: "login-card", children: [e.jsxs("div", { className: "login-header", children: [e.jsx("div", { className: "login-logo", children: "AF" }), e.jsx("h2", { className: "login-title", children: "Welcome back" }), e.jsx("p", { className: "login-subtitle", children: "Anti-Gravity Forecast System" })] }), o && e.jsxs("div", { className: "error-message", children: [e.jsx(N, { size: 18 }), e.jsx("span", { children: o })] }), e.jsxs("form", { className: "login-form", onSubmit: g, children: [e.jsxs("div", { className: "form-group", children: [e.jsx("label", { className: "form-label", children: "Username" }), e.jsxs("div", { className: "form-input-wrapper", children: [e.jsx(b, { className: "form-icon", size: 18 }), e.jsx("input", { type: "text", className: "form-input", placeholder: "Your username", value: r, onChange: (s) => p(s.target.value), required: true })] })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { className: "form-label", children: "Password" }), e.jsxs("div", { className: "form-input-wrapper", children: [e.jsx(z, { className: "form-icon", size: 18 }), e.jsx("input", { type: "password", className: "form-input", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", value: i, onChange: (s) => h(s.target.value), required: true })] })] }), e.jsx("button", { type: "submit", className: "login-btn", disabled: t, children: t ? e.jsxs(e.Fragment, { children: [e.jsx(w, { className: "animate-spin", size: 18 }), "Signing in..."] }) : e.jsxs(e.Fragment, { children: ["Sign in", e.jsx(L, { size: 18 })] }) })] }), e.jsxs("div", { className: "login-footer", children: [e.jsx("p", { children: "Private System \u2022 Authorized Personnel Only" }), e.jsx("p", { style: { marginTop: "4px", opacity: 0.8 }, children: "Local account mode enabled (default admin/admin)." })] })] }) });
};
export {
  U as default
};
