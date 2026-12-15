// Decompiled from dist/assets/index-DKnUZ0kk.js (original build). Reference only.
/* eslint-disable */
const __vite__mapDeps = (i, m = __vite__mapDeps, d = m.f || (m.f = ["assets/Login-BlciDP-7.js", "assets/vendor-react-618aZSeG.js", "assets/user-CCw8gplh.js", "assets/loader-circle-BxG5WulF.js", "assets/arrow-right-BNXSFW2z.js", "assets/Login-Cl873jh4.css", "assets/Dashboard-PkNUM1_v.js", "assets/package-BZ-2-LVM.js", "assets/chevron-right-eDxhfIh9.js", "assets/vendor-charts-Bi_lB5nu.js", "assets/calendar-7mTmLaIC.js", "assets/ForecastGrid-C_b4lVtW.js", "assets/vendor-xlsx-BojT3SgY.js", "assets/PNAutocomplete-D87N8skb.js", "assets/search-BRYNkofC.js", "assets/trash-2-DkZJu6Q1.js", "assets/upload-BkPbjHOZ.js", "assets/file-spreadsheet-_1-su-YZ.js", "assets/ForecastGrid-DKCZpI1V.css", "assets/OffsetManagement-DCOMMV3f.js", "assets/OffsetManagement-DiB4kQQo.css", "assets/AIInsights-CLzEXlzb.js", "assets/triangle-alert-Dr9BPTRz.js", "assets/MaterialPrep-mFBDDzGY.js", "assets/download-Bt4pNooD.js", "assets/MaterialPrep-9j1mbXZG.css", "assets/WaterfallAnalysis-BZIJ6r5A.js", "assets/WaterfallAnalysis-DZizgq5B.css", "assets/ProductLifecycle-BLCI-wOE.js", "assets/clock-CUhNU8-A.js", "assets/circle-check-big-BoloDJel.js", "assets/refresh-cw-Sz5Vff8V.js", "assets/CustomerManagement-Dp2NviaZ.js", "assets/plus-Cd_D52lH.js", "assets/clipboard-Cv9by2fT.js", "assets/ProductManagement-DbUe2i1M.js", "assets/file-text-DzEjvY-Y.js", "assets/ProductManagement-CsblCg2M.css", "assets/OrderManagement-BIs1H2ea.js", "assets/ImportExceptions-vCA88MSS.js", "assets/ImportExceptions-BBEb3TJl.css", "assets/UserManagement-BP19LkIh.js", "assets/AuditLogs-Bq93t6XI.js", "assets/Settings-GLAugGWa.js", "assets/Settings-DKBOdUgE.css"])) => i.map((i2) => d[i2]);
import { a as iy, c as oy, r as B, d as $c, N as sy, u as ry, e as fy, f as ne, h as Wc, H as dy } from "./vendor-react-618aZSeG.js";
(function() {
  const x = document.createElement("link").relList;
  if (x && x.supports && x.supports("modulepreload")) return;
  for (const O of document.querySelectorAll('link[rel="modulepreload"]')) d(O);
  new MutationObserver((O) => {
    for (const N of O) if (N.type === "childList") for (const Q of N.addedNodes) Q.tagName === "LINK" && Q.rel === "modulepreload" && d(Q);
  }).observe(document, { childList: true, subtree: true });
  function U(O) {
    const N = {};
    return O.integrity && (N.integrity = O.integrity), O.referrerPolicy && (N.referrerPolicy = O.referrerPolicy), O.crossOrigin === "use-credentials" ? N.credentials = "include" : O.crossOrigin === "anonymous" ? N.credentials = "omit" : N.credentials = "same-origin", N;
  }
  function d(O) {
    if (O.ep) return;
    O.ep = true;
    const N = U(O);
    fetch(O.href, N);
  }
})();
var cs = { exports: {} }, zu = {};
var Zd;
function my() {
  if (Zd) return zu;
  Zd = 1;
  var D = /* @__PURE__ */ Symbol.for("react.transitional.element"), x = /* @__PURE__ */ Symbol.for("react.fragment");
  function U(d, O, N) {
    var Q = null;
    if (N !== void 0 && (Q = "" + N), O.key !== void 0 && (Q = "" + O.key), "key" in O) {
      N = {};
      for (var $ in O) $ !== "key" && (N[$] = O[$]);
    } else N = O;
    return O = N.ref, { $$typeof: D, type: d, key: Q, ref: O !== void 0 ? O : null, props: N };
  }
  return zu.Fragment = x, zu.jsx = U, zu.jsxs = U, zu;
}
var wd;
function hy() {
  return wd || (wd = 1, cs.exports = my()), cs.exports;
}
var g = hy(), is = { exports: {} }, _u = {}, os = { exports: {} }, ss = {};
var Jd;
function yy() {
  return Jd || (Jd = 1, (function(D) {
    function x(b, j) {
      var G = b.length;
      b.push(j);
      t: for (; 0 < G; ) {
        var ot = G - 1 >>> 1, W = b[ot];
        if (0 < O(W, j)) b[ot] = j, b[G] = W, G = ot;
        else break t;
      }
    }
    function U(b) {
      return b.length === 0 ? null : b[0];
    }
    function d(b) {
      if (b.length === 0) return null;
      var j = b[0], G = b.pop();
      if (G !== j) {
        b[0] = G;
        t: for (var ot = 0, W = b.length, It = W >>> 1; ot < It; ) {
          var Tt = 2 * (ot + 1) - 1, et = b[Tt], mt = Tt + 1, Le = b[mt];
          if (0 > O(et, G)) mt < W && 0 > O(Le, et) ? (b[ot] = Le, b[mt] = G, ot = mt) : (b[ot] = et, b[Tt] = G, ot = Tt);
          else if (mt < W && 0 > O(Le, G)) b[ot] = Le, b[mt] = G, ot = mt;
          else break t;
        }
      }
      return j;
    }
    function O(b, j) {
      var G = b.sortIndex - j.sortIndex;
      return G !== 0 ? G : b.id - j.id;
    }
    if (D.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var N = performance;
      D.unstable_now = function() {
        return N.now();
      };
    } else {
      var Q = Date, $ = Q.now();
      D.unstable_now = function() {
        return Q.now() - $;
      };
    }
    var nt = [], tt = [], Mt = 1, V = null, F = 3, Bt = false, it = false, oe = false, ea = false, Ft = typeof setTimeout == "function" ? setTimeout : null, Ht = typeof clearTimeout == "function" ? clearTimeout : null, ye = typeof setImmediate < "u" ? setImmediate : null;
    function aa(b) {
      for (var j = U(tt); j !== null; ) {
        if (j.callback === null) d(tt);
        else if (j.startTime <= b) d(tt), j.sortIndex = j.expirationTime, x(nt, j);
        else break;
        j = U(tt);
      }
    }
    function va(b) {
      if (oe = false, aa(b), !it) if (U(nt) !== null) it = true, we || (we = true, At());
      else {
        var j = U(tt);
        j !== null && se(va, j.startTime - b);
      }
    }
    var we = false, Wt = -1, xt = 5, ga = -1;
    function Vl() {
      return ea ? true : !(D.unstable_now() - ga < xt);
    }
    function Ha() {
      if (ea = false, we) {
        var b = D.unstable_now();
        ga = b;
        var j = true;
        try {
          t: {
            it = false, oe && (oe = false, Ht(Wt), Wt = -1), Bt = true;
            var G = F;
            try {
              e: {
                for (aa(b), V = U(nt); V !== null && !(V.expirationTime > b && Vl()); ) {
                  var ot = V.callback;
                  if (typeof ot == "function") {
                    V.callback = null, F = V.priorityLevel;
                    var W = ot(V.expirationTime <= b);
                    if (b = D.unstable_now(), typeof W == "function") {
                      V.callback = W, aa(b), j = true;
                      break e;
                    }
                    V === U(nt) && d(nt), aa(b);
                  } else d(nt);
                  V = U(nt);
                }
                if (V !== null) j = true;
                else {
                  var It = U(tt);
                  It !== null && se(va, It.startTime - b), j = false;
                }
              }
              break t;
            } finally {
              V = null, F = G, Bt = false;
            }
            j = void 0;
          }
        } finally {
          j ? At() : we = false;
        }
      }
    }
    var At;
    if (typeof ye == "function") At = function() {
      ye(Ha);
    };
    else if (typeof MessageChannel < "u") {
      var Je = new MessageChannel(), qt = Je.port2;
      Je.port1.onmessage = Ha, At = function() {
        qt.postMessage(null);
      };
    } else At = function() {
      Ft(Ha, 0);
    };
    function se(b, j) {
      Wt = Ft(function() {
        b(D.unstable_now());
      }, j);
    }
    D.unstable_IdlePriority = 5, D.unstable_ImmediatePriority = 1, D.unstable_LowPriority = 4, D.unstable_NormalPriority = 3, D.unstable_Profiling = null, D.unstable_UserBlockingPriority = 2, D.unstable_cancelCallback = function(b) {
      b.callback = null;
    }, D.unstable_forceFrameRate = function(b) {
      0 > b || 125 < b ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : xt = 0 < b ? Math.floor(1e3 / b) : 5;
    }, D.unstable_getCurrentPriorityLevel = function() {
      return F;
    }, D.unstable_next = function(b) {
      switch (F) {
        case 1:
        case 2:
        case 3:
          var j = 3;
          break;
        default:
          j = F;
      }
      var G = F;
      F = j;
      try {
        return b();
      } finally {
        F = G;
      }
    }, D.unstable_requestPaint = function() {
      ea = true;
    }, D.unstable_runWithPriority = function(b, j) {
      switch (b) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          b = 3;
      }
      var G = F;
      F = b;
      try {
        return j();
      } finally {
        F = G;
      }
    }, D.unstable_scheduleCallback = function(b, j, G) {
      var ot = D.unstable_now();
      switch (typeof G == "object" && G !== null ? (G = G.delay, G = typeof G == "number" && 0 < G ? ot + G : ot) : G = ot, b) {
        case 1:
          var W = -1;
          break;
        case 2:
          W = 250;
          break;
        case 5:
          W = 1073741823;
          break;
        case 4:
          W = 1e4;
          break;
        default:
          W = 5e3;
      }
      return W = G + W, b = { id: Mt++, callback: j, priorityLevel: b, startTime: G, expirationTime: W, sortIndex: -1 }, G > ot ? (b.sortIndex = G, x(tt, b), U(nt) === null && b === U(tt) && (oe ? (Ht(Wt), Wt = -1) : oe = true, se(va, G - ot))) : (b.sortIndex = W, x(nt, b), it || Bt || (it = true, we || (we = true, At()))), b;
    }, D.unstable_shouldYield = Vl, D.unstable_wrapCallback = function(b) {
      var j = F;
      return function() {
        var G = F;
        F = j;
        try {
          return b.apply(this, arguments);
        } finally {
          F = G;
        }
      };
    };
  })(ss)), ss;
}
var Kd;
function vy() {
  return Kd || (Kd = 1, os.exports = yy()), os.exports;
}
var Fd;
function gy() {
  if (Fd) return _u;
  Fd = 1;
  var D = vy(), x = iy(), U = oy();
  function d(t) {
    var e = "https://react.dev/errors/" + t;
    if (1 < arguments.length) {
      e += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var a = 2; a < arguments.length; a++) e += "&args[]=" + encodeURIComponent(arguments[a]);
    }
    return "Minified React error #" + t + "; visit " + e + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function O(t) {
    return !(!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11);
  }
  function N(t) {
    var e = t, a = t;
    if (t.alternate) for (; e.return; ) e = e.return;
    else {
      t = e;
      do
        e = t, (e.flags & 4098) !== 0 && (a = e.return), t = e.return;
      while (t);
    }
    return e.tag === 3 ? a : null;
  }
  function Q(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function $(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function nt(t) {
    if (N(t) !== t) throw Error(d(188));
  }
  function tt(t) {
    var e = t.alternate;
    if (!e) {
      if (e = N(t), e === null) throw Error(d(188));
      return e !== t ? null : t;
    }
    for (var a = t, l = e; ; ) {
      var n = a.return;
      if (n === null) break;
      var u = n.alternate;
      if (u === null) {
        if (l = n.return, l !== null) {
          a = l;
          continue;
        }
        break;
      }
      if (n.child === u.child) {
        for (u = n.child; u; ) {
          if (u === a) return nt(n), t;
          if (u === l) return nt(n), e;
          u = u.sibling;
        }
        throw Error(d(188));
      }
      if (a.return !== l.return) a = n, l = u;
      else {
        for (var c = false, i = n.child; i; ) {
          if (i === a) {
            c = true, a = n, l = u;
            break;
          }
          if (i === l) {
            c = true, l = n, a = u;
            break;
          }
          i = i.sibling;
        }
        if (!c) {
          for (i = u.child; i; ) {
            if (i === a) {
              c = true, a = u, l = n;
              break;
            }
            if (i === l) {
              c = true, l = u, a = n;
              break;
            }
            i = i.sibling;
          }
          if (!c) throw Error(d(189));
        }
      }
      if (a.alternate !== l) throw Error(d(190));
    }
    if (a.tag !== 3) throw Error(d(188));
    return a.stateNode.current === a ? t : e;
  }
  function Mt(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null; ) {
      if (e = Mt(t), e !== null) return e;
      t = t.sibling;
    }
    return null;
  }
  var V = Object.assign, F = /* @__PURE__ */ Symbol.for("react.element"), Bt = /* @__PURE__ */ Symbol.for("react.transitional.element"), it = /* @__PURE__ */ Symbol.for("react.portal"), oe = /* @__PURE__ */ Symbol.for("react.fragment"), ea = /* @__PURE__ */ Symbol.for("react.strict_mode"), Ft = /* @__PURE__ */ Symbol.for("react.profiler"), Ht = /* @__PURE__ */ Symbol.for("react.consumer"), ye = /* @__PURE__ */ Symbol.for("react.context"), aa = /* @__PURE__ */ Symbol.for("react.forward_ref"), va = /* @__PURE__ */ Symbol.for("react.suspense"), we = /* @__PURE__ */ Symbol.for("react.suspense_list"), Wt = /* @__PURE__ */ Symbol.for("react.memo"), xt = /* @__PURE__ */ Symbol.for("react.lazy"), ga = /* @__PURE__ */ Symbol.for("react.activity"), Vl = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), Ha = Symbol.iterator;
  function At(t) {
    return t === null || typeof t != "object" ? null : (t = Ha && t[Ha] || t["@@iterator"], typeof t == "function" ? t : null);
  }
  var Je = /* @__PURE__ */ Symbol.for("react.client.reference");
  function qt(t) {
    if (t == null) return null;
    if (typeof t == "function") return t.$$typeof === Je ? null : t.displayName || t.name || null;
    if (typeof t == "string") return t;
    switch (t) {
      case oe:
        return "Fragment";
      case Ft:
        return "Profiler";
      case ea:
        return "StrictMode";
      case va:
        return "Suspense";
      case we:
        return "SuspenseList";
      case ga:
        return "Activity";
    }
    if (typeof t == "object") switch (t.$$typeof) {
      case it:
        return "Portal";
      case ye:
        return t.displayName || "Context";
      case Ht:
        return (t._context.displayName || "Context") + ".Consumer";
      case aa:
        var e = t.render;
        return t = t.displayName, t || (t = e.displayName || e.name || "", t = t !== "" ? "ForwardRef(" + t + ")" : "ForwardRef"), t;
      case Wt:
        return e = t.displayName || null, e !== null ? e : qt(t.type) || "Memo";
      case xt:
        e = t._payload, t = t._init;
        try {
          return qt(t(e));
        } catch {
        }
    }
    return null;
  }
  var se = Array.isArray, b = x.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, j = U.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, G = { pending: false, data: null, method: null, action: null }, ot = [], W = -1;
  function It(t) {
    return { current: t };
  }
  function Tt(t) {
    0 > W || (t.current = ot[W], ot[W] = null, W--);
  }
  function et(t, e) {
    W++, ot[W] = t.current, t.current = e;
  }
  var mt = It(null), Le = It(null), la = It(null), La = It(null);
  function ze(t, e) {
    switch (et(la, e), et(Le, t), et(mt, null), e.nodeType) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? md(t) : 0;
        break;
      default:
        if (t = e.tagName, e = e.namespaceURI) e = md(e), t = hd(e, t);
        else switch (t) {
          case "svg":
            t = 1;
            break;
          case "math":
            t = 2;
            break;
          default:
            t = 0;
        }
    }
    Tt(mt), et(mt, t);
  }
  function Ra() {
    Tt(mt), Tt(Le), Tt(la);
  }
  function _n(t) {
    t.memoizedState !== null && et(La, t);
    var e = mt.current, a = hd(e, t.type);
    e !== a && (et(Le, t), et(mt, a));
  }
  function na(t) {
    Le.current === t && (Tt(mt), Tt(Le)), La.current === t && (Tt(La), Mu._currentValue = G);
  }
  var ua, hl;
  function ue(t) {
    if (ua === void 0) try {
      throw Error();
    } catch (a) {
      var e = a.stack.trim().match(/\n( *(at )?)/);
      ua = e && e[1] || "", hl = -1 < a.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < a.stack.indexOf("@") ? "@unknown:0:0" : "";
    }
    return `
` + ua + t + hl;
  }
  var Cn = false;
  function Nn(t, e) {
    if (!t || Cn) return "";
    Cn = true;
    var a = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = { DetermineComponentFrameRoot: function() {
        try {
          if (e) {
            var E = function() {
              throw Error();
            };
            if (Object.defineProperty(E.prototype, "props", { set: function() {
              throw Error();
            } }), typeof Reflect == "object" && Reflect.construct) {
              try {
                Reflect.construct(E, []);
              } catch (p) {
                var S = p;
              }
              Reflect.construct(t, [], E);
            } else {
              try {
                E.call();
              } catch (p) {
                S = p;
              }
              t.call(E.prototype);
            }
          } else {
            try {
              throw Error();
            } catch (p) {
              S = p;
            }
            (E = t()) && typeof E.catch == "function" && E.catch(function() {
            });
          }
        } catch (p) {
          if (p && S && typeof p.stack == "string") return [p.stack, S.stack];
        }
        return [null, null];
      } };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var n = Object.getOwnPropertyDescriptor(l.DetermineComponentFrameRoot, "name");
      n && n.configurable && Object.defineProperty(l.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
      var u = l.DetermineComponentFrameRoot(), c = u[0], i = u[1];
      if (c && i) {
        var s = c.split(`
`), y = i.split(`
`);
        for (n = l = 0; l < s.length && !s[l].includes("DetermineComponentFrameRoot"); ) l++;
        for (; n < y.length && !y[n].includes("DetermineComponentFrameRoot"); ) n++;
        if (l === s.length || n === y.length) for (l = s.length - 1, n = y.length - 1; 1 <= l && 0 <= n && s[l] !== y[n]; ) n--;
        for (; 1 <= l && 0 <= n; l--, n--) if (s[l] !== y[n]) {
          if (l !== 1 || n !== 1) do
            if (l--, n--, 0 > n || s[l] !== y[n]) {
              var A = `
` + s[l].replace(" at new ", " at ");
              return t.displayName && A.includes("<anonymous>") && (A = A.replace("<anonymous>", t.displayName)), A;
            }
          while (1 <= l && 0 <= n);
          break;
        }
      }
    } finally {
      Cn = false, Error.prepareStackTrace = a;
    }
    return (a = t ? t.displayName || t.name : "") ? ue(a) : "";
  }
  function Ic(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return ue(t.type);
      case 16:
        return ue("Lazy");
      case 13:
        return t.child !== e && e !== null ? ue("Suspense Fallback") : ue("Suspense");
      case 19:
        return ue("SuspenseList");
      case 0:
      case 15:
        return Nn(t.type, false);
      case 11:
        return Nn(t.type.render, false);
      case 1:
        return Nn(t.type, true);
      case 31:
        return ue("Activity");
      default:
        return "";
    }
  }
  function xn(t) {
    try {
      var e = "", a = null;
      do
        e += Ic(t, a), a = t, t = t.return;
      while (t);
      return e;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var Yl = Object.prototype.hasOwnProperty, jn = D.unstable_scheduleCallback, Un = D.unstable_cancelCallback, ca = D.unstable_shouldYield, ia = D.unstable_requestPaint, ce = D.unstable_now, Ql = D.unstable_getCurrentPriorityLevel, Xl = D.unstable_ImmediatePriority, _e = D.unstable_UserBlockingPriority, yl = D.unstable_NormalPriority, Bn = D.unstable_LowPriority, vl = D.unstable_IdlePriority, Nu = D.log, Hn = D.unstable_setDisableYieldValue, Ke = null, ht = null;
  function gt(t) {
    if (typeof Nu == "function" && Hn(t), ht && typeof ht.setStrictMode == "function") try {
      ht.setStrictMode(Ke, t);
    } catch {
    }
  }
  var Pt = Math.clz32 ? Math.clz32 : ds, Pc = Math.log, Zl = Math.LN2;
  function ds(t) {
    return t >>>= 0, t === 0 ? 32 : 31 - (Pc(t) / Zl | 0) | 0;
  }
  var gl = 256, Sl = 262144, wl = 4194304;
  function oa(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return t & 261888;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return t;
    }
  }
  function Fe(t, e, a) {
    var l = t.pendingLanes;
    if (l === 0) return 0;
    var n = 0, u = t.suspendedLanes, c = t.pingedLanes;
    t = t.warmLanes;
    var i = l & 134217727;
    return i !== 0 ? (l = i & ~u, l !== 0 ? n = oa(l) : (c &= i, c !== 0 ? n = oa(c) : a || (a = i & ~t, a !== 0 && (n = oa(a))))) : (i = l & ~u, i !== 0 ? n = oa(i) : c !== 0 ? n = oa(c) : a || (a = l & ~t, a !== 0 && (n = oa(a)))), n === 0 ? 0 : e !== 0 && e !== n && (e & u) === 0 && (u = n & -n, a = e & -e, u >= a || u === 32 && (a & 4194048) !== 0) ? e : n;
  }
  function qa(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function xu(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function ju() {
    var t = wl;
    return wl <<= 1, (wl & 62914560) === 0 && (wl = 4194304), t;
  }
  function Ln(t) {
    for (var e = [], a = 0; 31 > a; a++) e.push(t);
    return e;
  }
  function ke(t, e) {
    t.pendingLanes |= e, e !== 268435456 && (t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0);
  }
  function ti(t, e, a, l, n, u) {
    var c = t.pendingLanes;
    t.pendingLanes = a, t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0, t.expiredLanes &= a, t.entangledLanes &= a, t.errorRecoveryDisabledLanes &= a, t.shellSuspendCounter = 0;
    var i = t.entanglements, s = t.expirationTimes, y = t.hiddenUpdates;
    for (a = c & ~a; 0 < a; ) {
      var A = 31 - Pt(a), E = 1 << A;
      i[A] = 0, s[A] = -1;
      var S = y[A];
      if (S !== null) for (y[A] = null, A = 0; A < S.length; A++) {
        var p = S[A];
        p !== null && (p.lane &= -536870913);
      }
      a &= ~E;
    }
    l !== 0 && sa(t, l, 0), u !== 0 && n === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(c & ~e));
  }
  function sa(t, e, a) {
    t.pendingLanes |= e, t.suspendedLanes &= ~e;
    var l = 31 - Pt(e);
    t.entangledLanes |= e, t.entanglements[l] = t.entanglements[l] | 1073741824 | a & 261930;
  }
  function Jl(t, e) {
    var a = t.entangledLanes |= e;
    for (t = t.entanglements; a; ) {
      var l = 31 - Pt(a), n = 1 << l;
      n & e | t[l] & e && (t[l] |= e), a &= ~n;
    }
  }
  function Kl(t, e) {
    var a = e & -e;
    return a = (a & 42) !== 0 ? 1 : Rn(a), (a & (t.suspendedLanes | e)) !== 0 ? 0 : a;
  }
  function Rn(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function qn(t) {
    return t &= -t, 2 < t ? 8 < t ? (t & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Uu() {
    var t = j.p;
    return t !== 0 ? t : (t = window.event, t === void 0 ? 32 : Rd(t.type));
  }
  function Bu(t, e) {
    var a = j.p;
    try {
      return j.p = t, e();
    } finally {
      j.p = a;
    }
  }
  var ra = Math.random().toString(36).slice(2), wt = "__reactFiber$" + ra, ie = "__reactProps$" + ra, Ga = "__reactContainer$" + ra, Fl = "__reactEvents$" + ra, ei = "__reactListeners$" + ra, ai = "__reactHandles$" + ra, Hu = "__reactResources$" + ra, pl = "__reactMarker$" + ra;
  function Gn(t) {
    delete t[wt], delete t[ie], delete t[Fl], delete t[ei], delete t[ai];
  }
  function Va(t) {
    var e = t[wt];
    if (e) return e;
    for (var a = t.parentNode; a; ) {
      if (e = a[Ga] || a[wt]) {
        if (a = e.alternate, e.child !== null || a !== null && a.child !== null) for (t = Ad(t); t !== null; ) {
          if (a = t[wt]) return a;
          t = Ad(t);
        }
        return e;
      }
      t = a, a = t.parentNode;
    }
    return null;
  }
  function Ya(t) {
    if (t = t[wt] || t[Ga]) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function bl(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(d(33));
  }
  function Qa(t) {
    var e = t[Hu];
    return e || (e = t[Hu] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), e;
  }
  function Gt(t) {
    t[pl] = true;
  }
  var Lu = /* @__PURE__ */ new Set(), Ru = {};
  function Sa(t, e) {
    Xa(t, e), Xa(t + "Capture", e);
  }
  function Xa(t, e) {
    for (Ru[t] = e, t = 0; t < e.length; t++) Lu.add(e[t]);
  }
  var li = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), qu = {}, Gu = {};
  function ni(t) {
    return Yl.call(Gu, t) ? true : Yl.call(qu, t) ? false : li.test(t) ? Gu[t] = true : (qu[t] = true, false);
  }
  function kl(t, e, a) {
    if (ni(e)) if (a === null) t.removeAttribute(e);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
          t.removeAttribute(e);
          return;
        case "boolean":
          var l = e.toLowerCase().slice(0, 5);
          if (l !== "data-" && l !== "aria-") {
            t.removeAttribute(e);
            return;
          }
      }
      t.setAttribute(e, "" + a);
    }
  }
  function Za(t, e, a) {
    if (a === null) t.removeAttribute(e);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, "" + a);
    }
  }
  function $e(t, e, a, l) {
    if (l === null) t.removeAttribute(a);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(a);
          return;
      }
      t.setAttributeNS(e, a, "" + l);
    }
  }
  function ve(t) {
    switch (typeof t) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return t;
      case "object":
        return t;
      default:
        return "";
    }
  }
  function Vu(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === "input" && (e === "checkbox" || e === "radio");
  }
  function ui(t, e, a) {
    var l = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (!t.hasOwnProperty(e) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var n = l.get, u = l.set;
      return Object.defineProperty(t, e, { configurable: true, get: function() {
        return n.call(this);
      }, set: function(c) {
        a = "" + c, u.call(this, c);
      } }), Object.defineProperty(t, e, { enumerable: l.enumerable }), { getValue: function() {
        return a;
      }, setValue: function(c) {
        a = "" + c;
      }, stopTracking: function() {
        t._valueTracker = null, delete t[e];
      } };
    }
  }
  function Vn(t) {
    if (!t._valueTracker) {
      var e = Vu(t) ? "checked" : "value";
      t._valueTracker = ui(t, e, "" + t[e]);
    }
  }
  function f(t) {
    if (!t) return false;
    var e = t._valueTracker;
    if (!e) return true;
    var a = e.getValue(), l = "";
    return t && (l = Vu(t) ? t.checked ? "true" : "false" : t.value), t = l, t !== a ? (e.setValue(t), true) : false;
  }
  function o(t) {
    if (t = t || (typeof document < "u" ? document : void 0), typeof t > "u") return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  var v = /[\n"\\]/g;
  function M(t) {
    return t.replace(v, function(e) {
      return "\\" + e.charCodeAt(0).toString(16) + " ";
    });
  }
  function z(t, e, a, l, n, u, c, i) {
    t.name = "", c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" ? t.type = c : t.removeAttribute("type"), e != null ? c === "number" ? (e === 0 && t.value === "" || t.value != e) && (t.value = "" + ve(e)) : t.value !== "" + ve(e) && (t.value = "" + ve(e)) : c !== "submit" && c !== "reset" || t.removeAttribute("value"), e != null ? Z(t, c, ve(e)) : a != null ? Z(t, c, ve(a)) : l != null && t.removeAttribute("value"), n == null && u != null && (t.defaultChecked = !!u), n != null && (t.checked = n && typeof n != "function" && typeof n != "symbol"), i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" ? t.name = "" + ve(i) : t.removeAttribute("name");
  }
  function C(t, e, a, l, n, u, c, i) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (t.type = u), e != null || a != null) {
      if (!(u !== "submit" && u !== "reset" || e != null)) {
        Vn(t);
        return;
      }
      a = a != null ? "" + ve(a) : "", e = e != null ? "" + ve(e) : a, i || e === t.value || (t.value = e), t.defaultValue = e;
    }
    l = l ?? n, l = typeof l != "function" && typeof l != "symbol" && !!l, t.checked = i ? t.checked : !!l, t.defaultChecked = !!l, c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (t.name = c), Vn(t);
  }
  function Z(t, e, a) {
    e === "number" && o(t.ownerDocument) === t || t.defaultValue === "" + a || (t.defaultValue = "" + a);
  }
  function _(t, e, a, l) {
    if (t = t.options, e) {
      e = {};
      for (var n = 0; n < a.length; n++) e["$" + a[n]] = true;
      for (a = 0; a < t.length; a++) n = e.hasOwnProperty("$" + t[a].value), t[a].selected !== n && (t[a].selected = n), n && l && (t[a].defaultSelected = true);
    } else {
      for (a = "" + ve(a), e = null, n = 0; n < t.length; n++) {
        if (t[n].value === a) {
          t[n].selected = true, l && (t[n].defaultSelected = true);
          return;
        }
        e !== null || t[n].disabled || (e = t[n]);
      }
      e !== null && (e.selected = true);
    }
  }
  function L(t, e, a) {
    if (e != null && (e = "" + ve(e), e !== t.value && (t.value = e), a == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = a != null ? "" + ve(a) : "";
  }
  function H(t, e, a, l) {
    if (e == null) {
      if (l != null) {
        if (a != null) throw Error(d(92));
        if (se(l)) {
          if (1 < l.length) throw Error(d(93));
          l = l[0];
        }
        a = l;
      }
      a == null && (a = ""), e = a;
    }
    a = ve(e), t.defaultValue = a, l = t.textContent, l === a && l !== "" && l !== null && (t.value = l), Vn(t);
  }
  function w(t, e) {
    if (e) {
      var a = t.firstChild;
      if (a && a === t.lastChild && a.nodeType === 3) {
        a.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var st = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
  function k(t, e, a) {
    var l = e.indexOf("--") === 0;
    a == null || typeof a == "boolean" || a === "" ? l ? t.setProperty(e, "") : e === "float" ? t.cssFloat = "" : t[e] = "" : l ? t.setProperty(e, a) : typeof a != "number" || a === 0 || st.has(e) ? e === "float" ? t.cssFloat = a : t[e] = ("" + a).trim() : t[e] = a + "px";
  }
  function ut(t, e, a) {
    if (e != null && typeof e != "object") throw Error(d(62));
    if (t = t.style, a != null) {
      for (var l in a) !a.hasOwnProperty(l) || e != null && e.hasOwnProperty(l) || (l.indexOf("--") === 0 ? t.setProperty(l, "") : l === "float" ? t.cssFloat = "" : t[l] = "");
      for (var n in e) l = e[n], e.hasOwnProperty(n) && a[n] !== l && k(t, n, l);
    } else for (var u in e) e.hasOwnProperty(u) && k(t, u, e[u]);
  }
  function Et(t) {
    if (t.indexOf("-") === -1) return false;
    switch (t) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return false;
      default:
        return true;
    }
  }
  var ge = /* @__PURE__ */ new Map([["acceptCharset", "accept-charset"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"], ["crossOrigin", "crossorigin"], ["accentHeight", "accent-height"], ["alignmentBaseline", "alignment-baseline"], ["arabicForm", "arabic-form"], ["baselineShift", "baseline-shift"], ["capHeight", "cap-height"], ["clipPath", "clip-path"], ["clipRule", "clip-rule"], ["colorInterpolation", "color-interpolation"], ["colorInterpolationFilters", "color-interpolation-filters"], ["colorProfile", "color-profile"], ["colorRendering", "color-rendering"], ["dominantBaseline", "dominant-baseline"], ["enableBackground", "enable-background"], ["fillOpacity", "fill-opacity"], ["fillRule", "fill-rule"], ["floodColor", "flood-color"], ["floodOpacity", "flood-opacity"], ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontSizeAdjust", "font-size-adjust"], ["fontStretch", "font-stretch"], ["fontStyle", "font-style"], ["fontVariant", "font-variant"], ["fontWeight", "font-weight"], ["glyphName", "glyph-name"], ["glyphOrientationHorizontal", "glyph-orientation-horizontal"], ["glyphOrientationVertical", "glyph-orientation-vertical"], ["horizAdvX", "horiz-adv-x"], ["horizOriginX", "horiz-origin-x"], ["imageRendering", "image-rendering"], ["letterSpacing", "letter-spacing"], ["lightingColor", "lighting-color"], ["markerEnd", "marker-end"], ["markerMid", "marker-mid"], ["markerStart", "marker-start"], ["overlinePosition", "overline-position"], ["overlineThickness", "overline-thickness"], ["paintOrder", "paint-order"], ["panose-1", "panose-1"], ["pointerEvents", "pointer-events"], ["renderingIntent", "rendering-intent"], ["shapeRendering", "shape-rendering"], ["stopColor", "stop-color"], ["stopOpacity", "stop-opacity"], ["strikethroughPosition", "strikethrough-position"], ["strikethroughThickness", "strikethrough-thickness"], ["strokeDasharray", "stroke-dasharray"], ["strokeDashoffset", "stroke-dashoffset"], ["strokeLinecap", "stroke-linecap"], ["strokeLinejoin", "stroke-linejoin"], ["strokeMiterlimit", "stroke-miterlimit"], ["strokeOpacity", "stroke-opacity"], ["strokeWidth", "stroke-width"], ["textAnchor", "text-anchor"], ["textDecoration", "text-decoration"], ["textRendering", "text-rendering"], ["transformOrigin", "transform-origin"], ["underlinePosition", "underline-position"], ["underlineThickness", "underline-thickness"], ["unicodeBidi", "unicode-bidi"], ["unicodeRange", "unicode-range"], ["unitsPerEm", "units-per-em"], ["vAlphabetic", "v-alphabetic"], ["vHanging", "v-hanging"], ["vIdeographic", "v-ideographic"], ["vMathematical", "v-mathematical"], ["vectorEffect", "vector-effect"], ["vertAdvY", "vert-adv-y"], ["vertOriginX", "vert-origin-x"], ["vertOriginY", "vert-origin-y"], ["wordSpacing", "word-spacing"], ["writingMode", "writing-mode"], ["xmlnsXlink", "xmlns:xlink"], ["xHeight", "x-height"]]), Vt = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function re(t) {
    return Vt.test("" + t) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : t;
  }
  function Dt() {
  }
  var fe = null;
  function We(t) {
    return t = t.target || t.srcElement || window, t.correspondingUseElement && (t = t.correspondingUseElement), t.nodeType === 3 ? t.parentNode : t;
  }
  var pa = null, Al = null;
  function ci(t) {
    var e = Ya(t);
    if (e && (t = e.stateNode)) {
      var a = t[ie] || null;
      t: switch (t = e.stateNode, e.type) {
        case "input":
          if (z(t, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name), e = a.name, a.type === "radio" && e != null) {
            for (a = t; a.parentNode; ) a = a.parentNode;
            for (a = a.querySelectorAll('input[name="' + M("" + e) + '"][type="radio"]'), e = 0; e < a.length; e++) {
              var l = a[e];
              if (l !== t && l.form === t.form) {
                var n = l[ie] || null;
                if (!n) throw Error(d(90));
                z(l, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name);
              }
            }
            for (e = 0; e < a.length; e++) l = a[e], l.form === t.form && f(l);
          }
          break t;
        case "textarea":
          L(t, a.value, a.defaultValue);
          break t;
        case "select":
          e = a.value, e != null && _(t, !!a.multiple, e, false);
      }
    }
  }
  var Yn = false;
  function Yu(t, e, a) {
    if (Yn) return t(e, a);
    Yn = true;
    try {
      var l = t(e);
      return l;
    } finally {
      if (Yn = false, (pa !== null || Al !== null) && (_c(), pa && (e = pa, t = Al, Al = pa = null, ci(e), t))) for (e = 0; e < t.length; e++) ci(t[e]);
    }
  }
  function $l(t, e) {
    var a = t.stateNode;
    if (a === null) return null;
    var l = a[ie] || null;
    if (l === null) return null;
    a = l[e];
    t: switch (e) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (l = !l.disabled) || (t = t.type, l = !(t === "button" || t === "input" || t === "select" || t === "textarea")), t = !l;
        break t;
      default:
        t = false;
    }
    if (t) return null;
    if (a && typeof a != "function") throw Error(d(231, e, typeof a));
    return a;
  }
  var fa = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), kt = false;
  if (fa) try {
    var Jt = {};
    Object.defineProperty(Jt, "passive", { get: function() {
      kt = true;
    } }), window.addEventListener("test", Jt, Jt), window.removeEventListener("test", Jt, Jt);
  } catch {
    kt = false;
  }
  var de = null, Wl = null, Qu = null;
  function ms() {
    if (Qu) return Qu;
    var t, e = Wl, a = e.length, l, n = "value" in de ? de.value : de.textContent, u = n.length;
    for (t = 0; t < a && e[t] === n[t]; t++) ;
    var c = a - t;
    for (l = 1; l <= c && e[a - l] === n[u - l]; l++) ;
    return Qu = n.slice(t, 1 < l ? 1 - l : void 0);
  }
  function Xu(t) {
    var e = t.keyCode;
    return "charCode" in t ? (t = t.charCode, t === 0 && e === 13 && (t = 13)) : t = e, t === 10 && (t = 13), 32 <= t || t === 13 ? t : 0;
  }
  function Zu() {
    return true;
  }
  function hs() {
    return false;
  }
  function Se(t) {
    function e(a, l, n, u, c) {
      this._reactName = a, this._targetInst = n, this.type = l, this.nativeEvent = u, this.target = c, this.currentTarget = null;
      for (var i in t) t.hasOwnProperty(i) && (a = t[i], this[i] = a ? a(u) : u[i]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === false) ? Zu : hs, this.isPropagationStopped = hs, this;
    }
    return V(e.prototype, { preventDefault: function() {
      this.defaultPrevented = true;
      var a = this.nativeEvent;
      a && (a.preventDefault ? a.preventDefault() : typeof a.returnValue != "unknown" && (a.returnValue = false), this.isDefaultPrevented = Zu);
    }, stopPropagation: function() {
      var a = this.nativeEvent;
      a && (a.stopPropagation ? a.stopPropagation() : typeof a.cancelBubble != "unknown" && (a.cancelBubble = true), this.isPropagationStopped = Zu);
    }, persist: function() {
    }, isPersistent: Zu }), e;
  }
  var Ol = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(t) {
    return t.timeStamp || Date.now();
  }, defaultPrevented: 0, isTrusted: 0 }, wu = Se(Ol), Qn = V({}, Ol, { view: 0, detail: 0 }), um = Se(Qn), ii, oi, Xn, Ju = V({}, Qn, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: ri, button: 0, buttons: 0, relatedTarget: function(t) {
    return t.relatedTarget === void 0 ? t.fromElement === t.srcElement ? t.toElement : t.fromElement : t.relatedTarget;
  }, movementX: function(t) {
    return "movementX" in t ? t.movementX : (t !== Xn && (Xn && t.type === "mousemove" ? (ii = t.screenX - Xn.screenX, oi = t.screenY - Xn.screenY) : oi = ii = 0, Xn = t), ii);
  }, movementY: function(t) {
    return "movementY" in t ? t.movementY : oi;
  } }), ys = Se(Ju), cm = V({}, Ju, { dataTransfer: 0 }), im = Se(cm), om = V({}, Qn, { relatedTarget: 0 }), si = Se(om), sm = V({}, Ol, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), rm = Se(sm), fm = V({}, Ol, { clipboardData: function(t) {
    return "clipboardData" in t ? t.clipboardData : window.clipboardData;
  } }), dm = Se(fm), mm = V({}, Ol, { data: 0 }), vs = Se(mm), hm = { Esc: "Escape", Spacebar: " ", Left: "ArrowLeft", Up: "ArrowUp", Right: "ArrowRight", Down: "ArrowDown", Del: "Delete", Win: "OS", Menu: "ContextMenu", Apps: "ContextMenu", Scroll: "ScrollLock", MozPrintableKey: "Unidentified" }, ym = { 8: "Backspace", 9: "Tab", 12: "Clear", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 19: "Pause", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 45: "Insert", 46: "Delete", 112: "F1", 113: "F2", 114: "F3", 115: "F4", 116: "F5", 117: "F6", 118: "F7", 119: "F8", 120: "F9", 121: "F10", 122: "F11", 123: "F12", 144: "NumLock", 145: "ScrollLock", 224: "Meta" }, vm = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function gm(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = vm[t]) ? !!e[t] : false;
  }
  function ri() {
    return gm;
  }
  var Sm = V({}, Qn, { key: function(t) {
    if (t.key) {
      var e = hm[t.key] || t.key;
      if (e !== "Unidentified") return e;
    }
    return t.type === "keypress" ? (t = Xu(t), t === 13 ? "Enter" : String.fromCharCode(t)) : t.type === "keydown" || t.type === "keyup" ? ym[t.keyCode] || "Unidentified" : "";
  }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: ri, charCode: function(t) {
    return t.type === "keypress" ? Xu(t) : 0;
  }, keyCode: function(t) {
    return t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
  }, which: function(t) {
    return t.type === "keypress" ? Xu(t) : t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
  } }), pm = Se(Sm), bm = V({}, Ju, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), gs = Se(bm), Am = V({}, Qn, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: ri }), Om = Se(Am), Mm = V({}, Ol, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Dm = Se(Mm), Tm = V({}, Ju, { deltaX: function(t) {
    return "deltaX" in t ? t.deltaX : "wheelDeltaX" in t ? -t.wheelDeltaX : 0;
  }, deltaY: function(t) {
    return "deltaY" in t ? t.deltaY : "wheelDeltaY" in t ? -t.wheelDeltaY : "wheelDelta" in t ? -t.wheelDelta : 0;
  }, deltaZ: 0, deltaMode: 0 }), Em = Se(Tm), zm = V({}, Ol, { newState: 0, oldState: 0 }), _m = Se(zm), Cm = [9, 13, 27, 32], fi = fa && "CompositionEvent" in window, Zn = null;
  fa && "documentMode" in document && (Zn = document.documentMode);
  var Nm = fa && "TextEvent" in window && !Zn, Ss = fa && (!fi || Zn && 8 < Zn && 11 >= Zn), ps = " ", bs = false;
  function As(t, e) {
    switch (t) {
      case "keyup":
        return Cm.indexOf(e.keyCode) !== -1;
      case "keydown":
        return e.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return true;
      default:
        return false;
    }
  }
  function Os(t) {
    return t = t.detail, typeof t == "object" && "data" in t ? t.data : null;
  }
  var Il = false;
  function xm(t, e) {
    switch (t) {
      case "compositionend":
        return Os(e);
      case "keypress":
        return e.which !== 32 ? null : (bs = true, ps);
      case "textInput":
        return t = e.data, t === ps && bs ? null : t;
      default:
        return null;
    }
  }
  function jm(t, e) {
    if (Il) return t === "compositionend" || !fi && As(t, e) ? (t = ms(), Qu = Wl = de = null, Il = false, t) : null;
    switch (t) {
      case "paste":
        return null;
      case "keypress":
        if (!(e.ctrlKey || e.altKey || e.metaKey) || e.ctrlKey && e.altKey) {
          if (e.char && 1 < e.char.length) return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case "compositionend":
        return Ss && e.locale !== "ko" ? null : e.data;
      default:
        return null;
    }
  }
  var Um = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
  function Ms(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === "input" ? !!Um[t.type] : e === "textarea";
  }
  function Ds(t, e, a, l) {
    pa ? Al ? Al.push(l) : Al = [l] : pa = l, e = Hc(e, "onChange"), 0 < e.length && (a = new wu("onChange", "change", null, a, l), t.push({ event: a, listeners: e }));
  }
  var wn = null, Jn = null;
  function Bm(t) {
    id(t, 0);
  }
  function Ku(t) {
    var e = bl(t);
    if (f(e)) return t;
  }
  function Ts(t, e) {
    if (t === "change") return e;
  }
  var Es = false;
  if (fa) {
    var di;
    if (fa) {
      var mi = "oninput" in document;
      if (!mi) {
        var zs = document.createElement("div");
        zs.setAttribute("oninput", "return;"), mi = typeof zs.oninput == "function";
      }
      di = mi;
    } else di = false;
    Es = di && (!document.documentMode || 9 < document.documentMode);
  }
  function _s() {
    wn && (wn.detachEvent("onpropertychange", Cs), Jn = wn = null);
  }
  function Cs(t) {
    if (t.propertyName === "value" && Ku(Jn)) {
      var e = [];
      Ds(e, Jn, t, We(t)), Yu(Bm, e);
    }
  }
  function Hm(t, e, a) {
    t === "focusin" ? (_s(), wn = e, Jn = a, wn.attachEvent("onpropertychange", Cs)) : t === "focusout" && _s();
  }
  function Lm(t) {
    if (t === "selectionchange" || t === "keyup" || t === "keydown") return Ku(Jn);
  }
  function Rm(t, e) {
    if (t === "click") return Ku(e);
  }
  function qm(t, e) {
    if (t === "input" || t === "change") return Ku(e);
  }
  function Gm(t, e) {
    return t === e && (t !== 0 || 1 / t === 1 / e) || t !== t && e !== e;
  }
  var Ce = typeof Object.is == "function" ? Object.is : Gm;
  function Kn(t, e) {
    if (Ce(t, e)) return true;
    if (typeof t != "object" || t === null || typeof e != "object" || e === null) return false;
    var a = Object.keys(t), l = Object.keys(e);
    if (a.length !== l.length) return false;
    for (l = 0; l < a.length; l++) {
      var n = a[l];
      if (!Yl.call(e, n) || !Ce(t[n], e[n])) return false;
    }
    return true;
  }
  function Ns(t) {
    for (; t && t.firstChild; ) t = t.firstChild;
    return t;
  }
  function xs(t, e) {
    var a = Ns(t);
    t = 0;
    for (var l; a; ) {
      if (a.nodeType === 3) {
        if (l = t + a.textContent.length, t <= e && l >= e) return { node: a, offset: e - t };
        t = l;
      }
      t: {
        for (; a; ) {
          if (a.nextSibling) {
            a = a.nextSibling;
            break t;
          }
          a = a.parentNode;
        }
        a = void 0;
      }
      a = Ns(a);
    }
  }
  function js(t, e) {
    return t && e ? t === e ? true : t && t.nodeType === 3 ? false : e && e.nodeType === 3 ? js(t, e.parentNode) : "contains" in t ? t.contains(e) : t.compareDocumentPosition ? !!(t.compareDocumentPosition(e) & 16) : false : false;
  }
  function Us(t) {
    t = t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null ? t.ownerDocument.defaultView : window;
    for (var e = o(t.document); e instanceof t.HTMLIFrameElement; ) {
      try {
        var a = typeof e.contentWindow.location.href == "string";
      } catch {
        a = false;
      }
      if (a) t = e.contentWindow;
      else break;
      e = o(t.document);
    }
    return e;
  }
  function hi(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e && (e === "input" && (t.type === "text" || t.type === "search" || t.type === "tel" || t.type === "url" || t.type === "password") || e === "textarea" || t.contentEditable === "true");
  }
  var Vm = fa && "documentMode" in document && 11 >= document.documentMode, Pl = null, yi = null, Fn = null, vi = false;
  function Bs(t, e, a) {
    var l = a.window === a ? a.document : a.nodeType === 9 ? a : a.ownerDocument;
    vi || Pl == null || Pl !== o(l) || (l = Pl, "selectionStart" in l && hi(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = { anchorNode: l.anchorNode, anchorOffset: l.anchorOffset, focusNode: l.focusNode, focusOffset: l.focusOffset }), Fn && Kn(Fn, l) || (Fn = l, l = Hc(yi, "onSelect"), 0 < l.length && (e = new wu("onSelect", "select", null, e, a), t.push({ event: e, listeners: l }), e.target = Pl)));
  }
  function Ml(t, e) {
    var a = {};
    return a[t.toLowerCase()] = e.toLowerCase(), a["Webkit" + t] = "webkit" + e, a["Moz" + t] = "moz" + e, a;
  }
  var tn = { animationend: Ml("Animation", "AnimationEnd"), animationiteration: Ml("Animation", "AnimationIteration"), animationstart: Ml("Animation", "AnimationStart"), transitionrun: Ml("Transition", "TransitionRun"), transitionstart: Ml("Transition", "TransitionStart"), transitioncancel: Ml("Transition", "TransitionCancel"), transitionend: Ml("Transition", "TransitionEnd") }, gi = {}, Hs = {};
  fa && (Hs = document.createElement("div").style, "AnimationEvent" in window || (delete tn.animationend.animation, delete tn.animationiteration.animation, delete tn.animationstart.animation), "TransitionEvent" in window || delete tn.transitionend.transition);
  function Dl(t) {
    if (gi[t]) return gi[t];
    if (!tn[t]) return t;
    var e = tn[t], a;
    for (a in e) if (e.hasOwnProperty(a) && a in Hs) return gi[t] = e[a];
    return t;
  }
  var Ls = Dl("animationend"), Rs = Dl("animationiteration"), qs = Dl("animationstart"), Ym = Dl("transitionrun"), Qm = Dl("transitionstart"), Xm = Dl("transitioncancel"), Gs = Dl("transitionend"), Vs = /* @__PURE__ */ new Map(), Si = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
  Si.push("scrollEnd");
  function Ie(t, e) {
    Vs.set(t, e), Sa(e, [t]);
  }
  var Fu = typeof reportError == "function" ? reportError : function(t) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var e = new window.ErrorEvent("error", { bubbles: true, cancelable: true, message: typeof t == "object" && t !== null && typeof t.message == "string" ? String(t.message) : String(t), error: t });
      if (!window.dispatchEvent(e)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", t);
      return;
    }
    console.error(t);
  }, Re = [], en = 0, pi = 0;
  function ku() {
    for (var t = en, e = pi = en = 0; e < t; ) {
      var a = Re[e];
      Re[e++] = null;
      var l = Re[e];
      Re[e++] = null;
      var n = Re[e];
      Re[e++] = null;
      var u = Re[e];
      if (Re[e++] = null, l !== null && n !== null) {
        var c = l.pending;
        c === null ? n.next = n : (n.next = c.next, c.next = n), l.pending = n;
      }
      u !== 0 && Ys(a, n, u);
    }
  }
  function $u(t, e, a, l) {
    Re[en++] = t, Re[en++] = e, Re[en++] = a, Re[en++] = l, pi |= l, t.lanes |= l, t = t.alternate, t !== null && (t.lanes |= l);
  }
  function bi(t, e, a, l) {
    return $u(t, e, a, l), Wu(t);
  }
  function Tl(t, e) {
    return $u(t, null, null, e), Wu(t);
  }
  function Ys(t, e, a) {
    t.lanes |= a;
    var l = t.alternate;
    l !== null && (l.lanes |= a);
    for (var n = false, u = t.return; u !== null; ) u.childLanes |= a, l = u.alternate, l !== null && (l.childLanes |= a), u.tag === 22 && (t = u.stateNode, t === null || t._visibility & 1 || (n = true)), t = u, u = u.return;
    return t.tag === 3 ? (u = t.stateNode, n && e !== null && (n = 31 - Pt(a), t = u.hiddenUpdates, l = t[n], l === null ? t[n] = [e] : l.push(e), e.lane = a | 536870912), u) : null;
  }
  function Wu(t) {
    if (50 < vu) throw vu = 0, No = null, Error(d(185));
    for (var e = t.return; e !== null; ) t = e, e = t.return;
    return t.tag === 3 ? t.stateNode : null;
  }
  var an = {};
  function Zm(t, e, a, l) {
    this.tag = t, this.key = a, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = e, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ne(t, e, a, l) {
    return new Zm(t, e, a, l);
  }
  function Ai(t) {
    return t = t.prototype, !(!t || !t.isReactComponent);
  }
  function ba(t, e) {
    var a = t.alternate;
    return a === null ? (a = Ne(t.tag, e, t.key, t.mode), a.elementType = t.elementType, a.type = t.type, a.stateNode = t.stateNode, a.alternate = t, t.alternate = a) : (a.pendingProps = e, a.type = t.type, a.flags = 0, a.subtreeFlags = 0, a.deletions = null), a.flags = t.flags & 65011712, a.childLanes = t.childLanes, a.lanes = t.lanes, a.child = t.child, a.memoizedProps = t.memoizedProps, a.memoizedState = t.memoizedState, a.updateQueue = t.updateQueue, e = t.dependencies, a.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }, a.sibling = t.sibling, a.index = t.index, a.ref = t.ref, a.refCleanup = t.refCleanup, a;
  }
  function Qs(t, e) {
    t.flags &= 65011714;
    var a = t.alternate;
    return a === null ? (t.childLanes = 0, t.lanes = e, t.child = null, t.subtreeFlags = 0, t.memoizedProps = null, t.memoizedState = null, t.updateQueue = null, t.dependencies = null, t.stateNode = null) : (t.childLanes = a.childLanes, t.lanes = a.lanes, t.child = a.child, t.subtreeFlags = 0, t.deletions = null, t.memoizedProps = a.memoizedProps, t.memoizedState = a.memoizedState, t.updateQueue = a.updateQueue, t.type = a.type, e = a.dependencies, t.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), t;
  }
  function Iu(t, e, a, l, n, u) {
    var c = 0;
    if (l = t, typeof t == "function") Ai(t) && (c = 1);
    else if (typeof t == "string") c = kh(t, a, mt.current) ? 26 : t === "html" || t === "head" || t === "body" ? 27 : 5;
    else t: switch (t) {
      case ga:
        return t = Ne(31, a, e, n), t.elementType = ga, t.lanes = u, t;
      case oe:
        return El(a.children, n, u, e);
      case ea:
        c = 8, n |= 24;
        break;
      case Ft:
        return t = Ne(12, a, e, n | 2), t.elementType = Ft, t.lanes = u, t;
      case va:
        return t = Ne(13, a, e, n), t.elementType = va, t.lanes = u, t;
      case we:
        return t = Ne(19, a, e, n), t.elementType = we, t.lanes = u, t;
      default:
        if (typeof t == "object" && t !== null) switch (t.$$typeof) {
          case ye:
            c = 10;
            break t;
          case Ht:
            c = 9;
            break t;
          case aa:
            c = 11;
            break t;
          case Wt:
            c = 14;
            break t;
          case xt:
            c = 16, l = null;
            break t;
        }
        c = 29, a = Error(d(130, t === null ? "null" : typeof t, "")), l = null;
    }
    return e = Ne(c, a, e, n), e.elementType = t, e.type = l, e.lanes = u, e;
  }
  function El(t, e, a, l) {
    return t = Ne(7, t, l, e), t.lanes = a, t;
  }
  function Oi(t, e, a) {
    return t = Ne(6, t, null, e), t.lanes = a, t;
  }
  function Xs(t) {
    var e = Ne(18, null, null, 0);
    return e.stateNode = t, e;
  }
  function Mi(t, e, a) {
    return e = Ne(4, t.children !== null ? t.children : [], t.key, e), e.lanes = a, e.stateNode = { containerInfo: t.containerInfo, pendingChildren: null, implementation: t.implementation }, e;
  }
  var Zs = /* @__PURE__ */ new WeakMap();
  function qe(t, e) {
    if (typeof t == "object" && t !== null) {
      var a = Zs.get(t);
      return a !== void 0 ? a : (e = { value: t, source: e, stack: xn(e) }, Zs.set(t, e), e);
    }
    return { value: t, source: e, stack: xn(e) };
  }
  var ln = [], nn = 0, Pu = null, kn = 0, Ge = [], Ve = 0, wa = null, da = 1, ma = "";
  function Aa(t, e) {
    ln[nn++] = kn, ln[nn++] = Pu, Pu = t, kn = e;
  }
  function ws(t, e, a) {
    Ge[Ve++] = da, Ge[Ve++] = ma, Ge[Ve++] = wa, wa = t;
    var l = da;
    t = ma;
    var n = 32 - Pt(l) - 1;
    l &= ~(1 << n), a += 1;
    var u = 32 - Pt(e) + n;
    if (30 < u) {
      var c = n - n % 5;
      u = (l & (1 << c) - 1).toString(32), l >>= c, n -= c, da = 1 << 32 - Pt(e) + n | a << n | l, ma = u + t;
    } else da = 1 << u | a << n | l, ma = t;
  }
  function Di(t) {
    t.return !== null && (Aa(t, 1), ws(t, 1, 0));
  }
  function Ti(t) {
    for (; t === Pu; ) Pu = ln[--nn], ln[nn] = null, kn = ln[--nn], ln[nn] = null;
    for (; t === wa; ) wa = Ge[--Ve], Ge[Ve] = null, ma = Ge[--Ve], Ge[Ve] = null, da = Ge[--Ve], Ge[Ve] = null;
  }
  function Js(t, e) {
    Ge[Ve++] = da, Ge[Ve++] = ma, Ge[Ve++] = wa, da = e.id, ma = e.overflow, wa = t;
  }
  var te = null, zt = null, ct = false, Ja = null, Ye = false, Ei = Error(d(519));
  function Ka(t) {
    var e = Error(d(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
    throw $n(qe(e, t)), Ei;
  }
  function Ks(t) {
    var e = t.stateNode, a = t.type, l = t.memoizedProps;
    switch (e[wt] = t, e[ie] = l, a) {
      case "dialog":
        P("cancel", e), P("close", e);
        break;
      case "iframe":
      case "object":
      case "embed":
        P("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Su.length; a++) P(Su[a], e);
        break;
      case "source":
        P("error", e);
        break;
      case "img":
      case "image":
      case "link":
        P("error", e), P("load", e);
        break;
      case "details":
        P("toggle", e);
        break;
      case "input":
        P("invalid", e), C(e, l.value, l.defaultValue, l.checked, l.defaultChecked, l.type, l.name, true);
        break;
      case "select":
        P("invalid", e);
        break;
      case "textarea":
        P("invalid", e), H(e, l.value, l.defaultValue, l.children);
    }
    a = l.children, typeof a != "string" && typeof a != "number" && typeof a != "bigint" || e.textContent === "" + a || l.suppressHydrationWarning === true || fd(e.textContent, a) ? (l.popover != null && (P("beforetoggle", e), P("toggle", e)), l.onScroll != null && P("scroll", e), l.onScrollEnd != null && P("scrollend", e), l.onClick != null && (e.onclick = Dt), e = true) : e = false, e || Ka(t, true);
  }
  function Fs(t) {
    for (te = t.return; te; ) switch (te.tag) {
      case 5:
      case 31:
      case 13:
        Ye = false;
        return;
      case 27:
      case 3:
        Ye = true;
        return;
      default:
        te = te.return;
    }
  }
  function un(t) {
    if (t !== te) return false;
    if (!ct) return Fs(t), ct = true, false;
    var e = t.tag, a;
    if ((a = e !== 3 && e !== 27) && ((a = e === 5) && (a = t.type, a = !(a !== "form" && a !== "button") || wo(t.type, t.memoizedProps)), a = !a), a && zt && Ka(t), Fs(t), e === 13) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(d(317));
      zt = bd(t);
    } else if (e === 31) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(d(317));
      zt = bd(t);
    } else e === 27 ? (e = zt, il(t.type) ? (t = $o, $o = null, zt = t) : zt = e) : zt = te ? Xe(t.stateNode.nextSibling) : null;
    return true;
  }
  function zl() {
    zt = te = null, ct = false;
  }
  function zi() {
    var t = Ja;
    return t !== null && (Oe === null ? Oe = t : Oe.push.apply(Oe, t), Ja = null), t;
  }
  function $n(t) {
    Ja === null ? Ja = [t] : Ja.push(t);
  }
  var _i = It(null), _l = null, Oa = null;
  function Fa(t, e, a) {
    et(_i, e._currentValue), e._currentValue = a;
  }
  function Ma(t) {
    t._currentValue = _i.current, Tt(_i);
  }
  function Ci(t, e, a) {
    for (; t !== null; ) {
      var l = t.alternate;
      if ((t.childLanes & e) !== e ? (t.childLanes |= e, l !== null && (l.childLanes |= e)) : l !== null && (l.childLanes & e) !== e && (l.childLanes |= e), t === a) break;
      t = t.return;
    }
  }
  function Ni(t, e, a, l) {
    var n = t.child;
    for (n !== null && (n.return = t); n !== null; ) {
      var u = n.dependencies;
      if (u !== null) {
        var c = n.child;
        u = u.firstContext;
        t: for (; u !== null; ) {
          var i = u;
          u = n;
          for (var s = 0; s < e.length; s++) if (i.context === e[s]) {
            u.lanes |= a, i = u.alternate, i !== null && (i.lanes |= a), Ci(u.return, a, t), l || (c = null);
            break t;
          }
          u = i.next;
        }
      } else if (n.tag === 18) {
        if (c = n.return, c === null) throw Error(d(341));
        c.lanes |= a, u = c.alternate, u !== null && (u.lanes |= a), Ci(c, a, t), c = null;
      } else c = n.child;
      if (c !== null) c.return = n;
      else for (c = n; c !== null; ) {
        if (c === t) {
          c = null;
          break;
        }
        if (n = c.sibling, n !== null) {
          n.return = c.return, c = n;
          break;
        }
        c = c.return;
      }
      n = c;
    }
  }
  function cn(t, e, a, l) {
    t = null;
    for (var n = e, u = false; n !== null; ) {
      if (!u) {
        if ((n.flags & 524288) !== 0) u = true;
        else if ((n.flags & 262144) !== 0) break;
      }
      if (n.tag === 10) {
        var c = n.alternate;
        if (c === null) throw Error(d(387));
        if (c = c.memoizedProps, c !== null) {
          var i = n.type;
          Ce(n.pendingProps.value, c.value) || (t !== null ? t.push(i) : t = [i]);
        }
      } else if (n === La.current) {
        if (c = n.alternate, c === null) throw Error(d(387));
        c.memoizedState.memoizedState !== n.memoizedState.memoizedState && (t !== null ? t.push(Mu) : t = [Mu]);
      }
      n = n.return;
    }
    t !== null && Ni(e, t, a, l), e.flags |= 262144;
  }
  function tc(t) {
    for (t = t.firstContext; t !== null; ) {
      if (!Ce(t.context._currentValue, t.memoizedValue)) return true;
      t = t.next;
    }
    return false;
  }
  function Cl(t) {
    _l = t, Oa = null, t = t.dependencies, t !== null && (t.firstContext = null);
  }
  function ee(t) {
    return ks(_l, t);
  }
  function ec(t, e) {
    return _l === null && Cl(t), ks(t, e);
  }
  function ks(t, e) {
    var a = e._currentValue;
    if (e = { context: e, memoizedValue: a, next: null }, Oa === null) {
      if (t === null) throw Error(d(308));
      Oa = e, t.dependencies = { lanes: 0, firstContext: e }, t.flags |= 524288;
    } else Oa = Oa.next = e;
    return a;
  }
  var wm = typeof AbortController < "u" ? AbortController : function() {
    var t = [], e = this.signal = { aborted: false, addEventListener: function(a, l) {
      t.push(l);
    } };
    this.abort = function() {
      e.aborted = true, t.forEach(function(a) {
        return a();
      });
    };
  }, Jm = D.unstable_scheduleCallback, Km = D.unstable_NormalPriority, Yt = { $$typeof: ye, Consumer: null, Provider: null, _currentValue: null, _currentValue2: null, _threadCount: 0 };
  function xi() {
    return { controller: new wm(), data: /* @__PURE__ */ new Map(), refCount: 0 };
  }
  function Wn(t) {
    t.refCount--, t.refCount === 0 && Jm(Km, function() {
      t.controller.abort();
    });
  }
  var In = null, ji = 0, on = 0, sn = null;
  function Fm(t, e) {
    if (In === null) {
      var a = In = [];
      ji = 0, on = Lo(), sn = { status: "pending", value: void 0, then: function(l) {
        a.push(l);
      } };
    }
    return ji++, e.then($s, $s), e;
  }
  function $s() {
    if (--ji === 0 && In !== null) {
      sn !== null && (sn.status = "fulfilled");
      var t = In;
      In = null, on = 0, sn = null;
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function km(t, e) {
    var a = [], l = { status: "pending", value: null, reason: null, then: function(n) {
      a.push(n);
    } };
    return t.then(function() {
      l.status = "fulfilled", l.value = e;
      for (var n = 0; n < a.length; n++) (0, a[n])(e);
    }, function(n) {
      for (l.status = "rejected", l.reason = n, n = 0; n < a.length; n++) (0, a[n])(void 0);
    }), l;
  }
  var Ws = b.S;
  b.S = function(t, e) {
    Hf = ce(), typeof e == "object" && e !== null && typeof e.then == "function" && Fm(t, e), Ws !== null && Ws(t, e);
  };
  var Nl = It(null);
  function Ui() {
    var t = Nl.current;
    return t !== null ? t : Ot.pooledCache;
  }
  function ac(t, e) {
    e === null ? et(Nl, Nl.current) : et(Nl, e.pool);
  }
  function Is() {
    var t = Ui();
    return t === null ? null : { parent: Yt._currentValue, pool: t };
  }
  var rn = Error(d(460)), Bi = Error(d(474)), lc = Error(d(542)), nc = { then: function() {
  } };
  function Ps(t) {
    return t = t.status, t === "fulfilled" || t === "rejected";
  }
  function tr(t, e, a) {
    switch (a = t[a], a === void 0 ? t.push(e) : a !== e && (e.then(Dt, Dt), e = a), e.status) {
      case "fulfilled":
        return e.value;
      case "rejected":
        throw t = e.reason, ar(t), t;
      default:
        if (typeof e.status == "string") e.then(Dt, Dt);
        else {
          if (t = Ot, t !== null && 100 < t.shellSuspendCounter) throw Error(d(482));
          t = e, t.status = "pending", t.then(function(l) {
            if (e.status === "pending") {
              var n = e;
              n.status = "fulfilled", n.value = l;
            }
          }, function(l) {
            if (e.status === "pending") {
              var n = e;
              n.status = "rejected", n.reason = l;
            }
          });
        }
        switch (e.status) {
          case "fulfilled":
            return e.value;
          case "rejected":
            throw t = e.reason, ar(t), t;
        }
        throw jl = e, rn;
    }
  }
  function xl(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (a) {
      throw a !== null && typeof a == "object" && typeof a.then == "function" ? (jl = a, rn) : a;
    }
  }
  var jl = null;
  function er() {
    if (jl === null) throw Error(d(459));
    var t = jl;
    return jl = null, t;
  }
  function ar(t) {
    if (t === rn || t === lc) throw Error(d(483));
  }
  var fn = null, Pn = 0;
  function uc(t) {
    var e = Pn;
    return Pn += 1, fn === null && (fn = []), tr(fn, t, e);
  }
  function tu(t, e) {
    e = e.props.ref, t.ref = e !== void 0 ? e : null;
  }
  function cc(t, e) {
    throw e.$$typeof === F ? Error(d(525)) : (t = Object.prototype.toString.call(e), Error(d(31, t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t)));
  }
  function lr(t) {
    function e(m, r) {
      if (t) {
        var h = m.deletions;
        h === null ? (m.deletions = [r], m.flags |= 16) : h.push(r);
      }
    }
    function a(m, r) {
      if (!t) return null;
      for (; r !== null; ) e(m, r), r = r.sibling;
      return null;
    }
    function l(m) {
      for (var r = /* @__PURE__ */ new Map(); m !== null; ) m.key !== null ? r.set(m.key, m) : r.set(m.index, m), m = m.sibling;
      return r;
    }
    function n(m, r) {
      return m = ba(m, r), m.index = 0, m.sibling = null, m;
    }
    function u(m, r, h) {
      return m.index = h, t ? (h = m.alternate, h !== null ? (h = h.index, h < r ? (m.flags |= 67108866, r) : h) : (m.flags |= 67108866, r)) : (m.flags |= 1048576, r);
    }
    function c(m) {
      return t && m.alternate === null && (m.flags |= 67108866), m;
    }
    function i(m, r, h, T) {
      return r === null || r.tag !== 6 ? (r = Oi(h, m.mode, T), r.return = m, r) : (r = n(r, h), r.return = m, r);
    }
    function s(m, r, h, T) {
      var Y = h.type;
      return Y === oe ? A(m, r, h.props.children, T, h.key) : r !== null && (r.elementType === Y || typeof Y == "object" && Y !== null && Y.$$typeof === xt && xl(Y) === r.type) ? (r = n(r, h.props), tu(r, h), r.return = m, r) : (r = Iu(h.type, h.key, h.props, null, m.mode, T), tu(r, h), r.return = m, r);
    }
    function y(m, r, h, T) {
      return r === null || r.tag !== 4 || r.stateNode.containerInfo !== h.containerInfo || r.stateNode.implementation !== h.implementation ? (r = Mi(h, m.mode, T), r.return = m, r) : (r = n(r, h.children || []), r.return = m, r);
    }
    function A(m, r, h, T, Y) {
      return r === null || r.tag !== 7 ? (r = El(h, m.mode, T, Y), r.return = m, r) : (r = n(r, h), r.return = m, r);
    }
    function E(m, r, h) {
      if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return r = Oi("" + r, m.mode, h), r.return = m, r;
      if (typeof r == "object" && r !== null) {
        switch (r.$$typeof) {
          case Bt:
            return h = Iu(r.type, r.key, r.props, null, m.mode, h), tu(h, r), h.return = m, h;
          case it:
            return r = Mi(r, m.mode, h), r.return = m, r;
          case xt:
            return r = xl(r), E(m, r, h);
        }
        if (se(r) || At(r)) return r = El(r, m.mode, h, null), r.return = m, r;
        if (typeof r.then == "function") return E(m, uc(r), h);
        if (r.$$typeof === ye) return E(m, ec(m, r), h);
        cc(m, r);
      }
      return null;
    }
    function S(m, r, h, T) {
      var Y = r !== null ? r.key : null;
      if (typeof h == "string" && h !== "" || typeof h == "number" || typeof h == "bigint") return Y !== null ? null : i(m, r, "" + h, T);
      if (typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case Bt:
            return h.key === Y ? s(m, r, h, T) : null;
          case it:
            return h.key === Y ? y(m, r, h, T) : null;
          case xt:
            return h = xl(h), S(m, r, h, T);
        }
        if (se(h) || At(h)) return Y !== null ? null : A(m, r, h, T, null);
        if (typeof h.then == "function") return S(m, r, uc(h), T);
        if (h.$$typeof === ye) return S(m, r, ec(m, h), T);
        cc(m, h);
      }
      return null;
    }
    function p(m, r, h, T, Y) {
      if (typeof T == "string" && T !== "" || typeof T == "number" || typeof T == "bigint") return m = m.get(h) || null, i(r, m, "" + T, Y);
      if (typeof T == "object" && T !== null) {
        switch (T.$$typeof) {
          case Bt:
            return m = m.get(T.key === null ? h : T.key) || null, s(r, m, T, Y);
          case it:
            return m = m.get(T.key === null ? h : T.key) || null, y(r, m, T, Y);
          case xt:
            return T = xl(T), p(m, r, h, T, Y);
        }
        if (se(T) || At(T)) return m = m.get(h) || null, A(r, m, T, Y, null);
        if (typeof T.then == "function") return p(m, r, h, uc(T), Y);
        if (T.$$typeof === ye) return p(m, r, h, ec(r, T), Y);
        cc(r, T);
      }
      return null;
    }
    function R(m, r, h, T) {
      for (var Y = null, rt = null, q = r, K = r = 0, lt = null; q !== null && K < h.length; K++) {
        q.index > K ? (lt = q, q = null) : lt = q.sibling;
        var ft = S(m, q, h[K], T);
        if (ft === null) {
          q === null && (q = lt);
          break;
        }
        t && q && ft.alternate === null && e(m, q), r = u(ft, r, K), rt === null ? Y = ft : rt.sibling = ft, rt = ft, q = lt;
      }
      if (K === h.length) return a(m, q), ct && Aa(m, K), Y;
      if (q === null) {
        for (; K < h.length; K++) q = E(m, h[K], T), q !== null && (r = u(q, r, K), rt === null ? Y = q : rt.sibling = q, rt = q);
        return ct && Aa(m, K), Y;
      }
      for (q = l(q); K < h.length; K++) lt = p(q, m, K, h[K], T), lt !== null && (t && lt.alternate !== null && q.delete(lt.key === null ? K : lt.key), r = u(lt, r, K), rt === null ? Y = lt : rt.sibling = lt, rt = lt);
      return t && q.forEach(function(dl) {
        return e(m, dl);
      }), ct && Aa(m, K), Y;
    }
    function X(m, r, h, T) {
      if (h == null) throw Error(d(151));
      for (var Y = null, rt = null, q = r, K = r = 0, lt = null, ft = h.next(); q !== null && !ft.done; K++, ft = h.next()) {
        q.index > K ? (lt = q, q = null) : lt = q.sibling;
        var dl = S(m, q, ft.value, T);
        if (dl === null) {
          q === null && (q = lt);
          break;
        }
        t && q && dl.alternate === null && e(m, q), r = u(dl, r, K), rt === null ? Y = dl : rt.sibling = dl, rt = dl, q = lt;
      }
      if (ft.done) return a(m, q), ct && Aa(m, K), Y;
      if (q === null) {
        for (; !ft.done; K++, ft = h.next()) ft = E(m, ft.value, T), ft !== null && (r = u(ft, r, K), rt === null ? Y = ft : rt.sibling = ft, rt = ft);
        return ct && Aa(m, K), Y;
      }
      for (q = l(q); !ft.done; K++, ft = h.next()) ft = p(q, m, K, ft.value, T), ft !== null && (t && ft.alternate !== null && q.delete(ft.key === null ? K : ft.key), r = u(ft, r, K), rt === null ? Y = ft : rt.sibling = ft, rt = ft);
      return t && q.forEach(function(cy) {
        return e(m, cy);
      }), ct && Aa(m, K), Y;
    }
    function bt(m, r, h, T) {
      if (typeof h == "object" && h !== null && h.type === oe && h.key === null && (h = h.props.children), typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case Bt:
            t: {
              for (var Y = h.key; r !== null; ) {
                if (r.key === Y) {
                  if (Y = h.type, Y === oe) {
                    if (r.tag === 7) {
                      a(m, r.sibling), T = n(r, h.props.children), T.return = m, m = T;
                      break t;
                    }
                  } else if (r.elementType === Y || typeof Y == "object" && Y !== null && Y.$$typeof === xt && xl(Y) === r.type) {
                    a(m, r.sibling), T = n(r, h.props), tu(T, h), T.return = m, m = T;
                    break t;
                  }
                  a(m, r);
                  break;
                } else e(m, r);
                r = r.sibling;
              }
              h.type === oe ? (T = El(h.props.children, m.mode, T, h.key), T.return = m, m = T) : (T = Iu(h.type, h.key, h.props, null, m.mode, T), tu(T, h), T.return = m, m = T);
            }
            return c(m);
          case it:
            t: {
              for (Y = h.key; r !== null; ) {
                if (r.key === Y) if (r.tag === 4 && r.stateNode.containerInfo === h.containerInfo && r.stateNode.implementation === h.implementation) {
                  a(m, r.sibling), T = n(r, h.children || []), T.return = m, m = T;
                  break t;
                } else {
                  a(m, r);
                  break;
                }
                else e(m, r);
                r = r.sibling;
              }
              T = Mi(h, m.mode, T), T.return = m, m = T;
            }
            return c(m);
          case xt:
            return h = xl(h), bt(m, r, h, T);
        }
        if (se(h)) return R(m, r, h, T);
        if (At(h)) {
          if (Y = At(h), typeof Y != "function") throw Error(d(150));
          return h = Y.call(h), X(m, r, h, T);
        }
        if (typeof h.then == "function") return bt(m, r, uc(h), T);
        if (h.$$typeof === ye) return bt(m, r, ec(m, h), T);
        cc(m, h);
      }
      return typeof h == "string" && h !== "" || typeof h == "number" || typeof h == "bigint" ? (h = "" + h, r !== null && r.tag === 6 ? (a(m, r.sibling), T = n(r, h), T.return = m, m = T) : (a(m, r), T = Oi(h, m.mode, T), T.return = m, m = T), c(m)) : a(m, r);
    }
    return function(m, r, h, T) {
      try {
        Pn = 0;
        var Y = bt(m, r, h, T);
        return fn = null, Y;
      } catch (q) {
        if (q === rn || q === lc) throw q;
        var rt = Ne(29, q, null, m.mode);
        return rt.lanes = T, rt.return = m, rt;
      }
    };
  }
  var Ul = lr(true), nr = lr(false), ka = false;
  function Hi(t) {
    t.updateQueue = { baseState: t.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, lanes: 0, hiddenCallbacks: null }, callbacks: null };
  }
  function Li(t, e) {
    t = t.updateQueue, e.updateQueue === t && (e.updateQueue = { baseState: t.baseState, firstBaseUpdate: t.firstBaseUpdate, lastBaseUpdate: t.lastBaseUpdate, shared: t.shared, callbacks: null });
  }
  function $a(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function Wa(t, e, a) {
    var l = t.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (dt & 2) !== 0) {
      var n = l.pending;
      return n === null ? e.next = e : (e.next = n.next, n.next = e), l.pending = e, e = Wu(t), Ys(t, null, a), e;
    }
    return $u(t, l, e, a), Wu(t);
  }
  function eu(t, e, a) {
    if (e = e.updateQueue, e !== null && (e = e.shared, (a & 4194048) !== 0)) {
      var l = e.lanes;
      l &= t.pendingLanes, a |= l, e.lanes = a, Jl(t, a);
    }
  }
  function Ri(t, e) {
    var a = t.updateQueue, l = t.alternate;
    if (l !== null && (l = l.updateQueue, a === l)) {
      var n = null, u = null;
      if (a = a.firstBaseUpdate, a !== null) {
        do {
          var c = { lane: a.lane, tag: a.tag, payload: a.payload, callback: null, next: null };
          u === null ? n = u = c : u = u.next = c, a = a.next;
        } while (a !== null);
        u === null ? n = u = e : u = u.next = e;
      } else n = u = e;
      a = { baseState: l.baseState, firstBaseUpdate: n, lastBaseUpdate: u, shared: l.shared, callbacks: l.callbacks }, t.updateQueue = a;
      return;
    }
    t = a.lastBaseUpdate, t === null ? a.firstBaseUpdate = e : t.next = e, a.lastBaseUpdate = e;
  }
  var qi = false;
  function au() {
    if (qi) {
      var t = sn;
      if (t !== null) throw t;
    }
  }
  function lu(t, e, a, l) {
    qi = false;
    var n = t.updateQueue;
    ka = false;
    var u = n.firstBaseUpdate, c = n.lastBaseUpdate, i = n.shared.pending;
    if (i !== null) {
      n.shared.pending = null;
      var s = i, y = s.next;
      s.next = null, c === null ? u = y : c.next = y, c = s;
      var A = t.alternate;
      A !== null && (A = A.updateQueue, i = A.lastBaseUpdate, i !== c && (i === null ? A.firstBaseUpdate = y : i.next = y, A.lastBaseUpdate = s));
    }
    if (u !== null) {
      var E = n.baseState;
      c = 0, A = y = s = null, i = u;
      do {
        var S = i.lane & -536870913, p = S !== i.lane;
        if (p ? (at & S) === S : (l & S) === S) {
          S !== 0 && S === on && (qi = true), A !== null && (A = A.next = { lane: 0, tag: i.tag, payload: i.payload, callback: null, next: null });
          t: {
            var R = t, X = i;
            S = e;
            var bt = a;
            switch (X.tag) {
              case 1:
                if (R = X.payload, typeof R == "function") {
                  E = R.call(bt, E, S);
                  break t;
                }
                E = R;
                break t;
              case 3:
                R.flags = R.flags & -65537 | 128;
              case 0:
                if (R = X.payload, S = typeof R == "function" ? R.call(bt, E, S) : R, S == null) break t;
                E = V({}, E, S);
                break t;
              case 2:
                ka = true;
            }
          }
          S = i.callback, S !== null && (t.flags |= 64, p && (t.flags |= 8192), p = n.callbacks, p === null ? n.callbacks = [S] : p.push(S));
        } else p = { lane: S, tag: i.tag, payload: i.payload, callback: i.callback, next: null }, A === null ? (y = A = p, s = E) : A = A.next = p, c |= S;
        if (i = i.next, i === null) {
          if (i = n.shared.pending, i === null) break;
          p = i, i = p.next, p.next = null, n.lastBaseUpdate = p, n.shared.pending = null;
        }
      } while (true);
      A === null && (s = E), n.baseState = s, n.firstBaseUpdate = y, n.lastBaseUpdate = A, u === null && (n.shared.lanes = 0), al |= c, t.lanes = c, t.memoizedState = E;
    }
  }
  function ur(t, e) {
    if (typeof t != "function") throw Error(d(191, t));
    t.call(e);
  }
  function cr(t, e) {
    var a = t.callbacks;
    if (a !== null) for (t.callbacks = null, t = 0; t < a.length; t++) ur(a[t], e);
  }
  var dn = It(null), ic = It(0);
  function ir(t, e) {
    t = ja, et(ic, t), et(dn, e), ja = t | e.baseLanes;
  }
  function Gi() {
    et(ic, ja), et(dn, dn.current);
  }
  function Vi() {
    ja = ic.current, Tt(dn), Tt(ic);
  }
  var xe = It(null), Qe = null;
  function Ia(t) {
    var e = t.alternate;
    et(Lt, Lt.current & 1), et(xe, t), Qe === null && (e === null || dn.current !== null || e.memoizedState !== null) && (Qe = t);
  }
  function Yi(t) {
    et(Lt, Lt.current), et(xe, t), Qe === null && (Qe = t);
  }
  function or(t) {
    t.tag === 22 ? (et(Lt, Lt.current), et(xe, t), Qe === null && (Qe = t)) : Pa();
  }
  function Pa() {
    et(Lt, Lt.current), et(xe, xe.current);
  }
  function je(t) {
    Tt(xe), Qe === t && (Qe = null), Tt(Lt);
  }
  var Lt = It(0);
  function oc(t) {
    for (var e = t; e !== null; ) {
      if (e.tag === 13) {
        var a = e.memoizedState;
        if (a !== null && (a = a.dehydrated, a === null || Fo(a) || ko(a))) return e;
      } else if (e.tag === 19 && (e.memoizedProps.revealOrder === "forwards" || e.memoizedProps.revealOrder === "backwards" || e.memoizedProps.revealOrder === "unstable_legacy-backwards" || e.memoizedProps.revealOrder === "together")) {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    return null;
  }
  var Da = 0, J = null, St = null, Qt = null, sc = false, mn = false, Bl = false, rc = 0, nu = 0, hn = null, $m = 0;
  function jt() {
    throw Error(d(321));
  }
  function Qi(t, e) {
    if (e === null) return false;
    for (var a = 0; a < e.length && a < t.length; a++) if (!Ce(t[a], e[a])) return false;
    return true;
  }
  function Xi(t, e, a, l, n, u) {
    return Da = u, J = e, e.memoizedState = null, e.updateQueue = null, e.lanes = 0, b.H = t === null || t.memoizedState === null ? wr : no, Bl = false, u = a(l, n), Bl = false, mn && (u = rr(e, a, l, n)), sr(t), u;
  }
  function sr(t) {
    b.H = iu;
    var e = St !== null && St.next !== null;
    if (Da = 0, Qt = St = J = null, sc = false, nu = 0, hn = null, e) throw Error(d(300));
    t === null || Xt || (t = t.dependencies, t !== null && tc(t) && (Xt = true));
  }
  function rr(t, e, a, l) {
    J = t;
    var n = 0;
    do {
      if (mn && (hn = null), nu = 0, mn = false, 25 <= n) throw Error(d(301));
      if (n += 1, Qt = St = null, t.updateQueue != null) {
        var u = t.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      b.H = Jr, u = e(a, l);
    } while (mn);
    return u;
  }
  function Wm() {
    var t = b.H, e = t.useState()[0];
    return e = typeof e.then == "function" ? uu(e) : e, t = t.useState()[0], (St !== null ? St.memoizedState : null) !== t && (J.flags |= 1024), e;
  }
  function Zi() {
    var t = rc !== 0;
    return rc = 0, t;
  }
  function wi(t, e, a) {
    e.updateQueue = t.updateQueue, e.flags &= -2053, t.lanes &= ~a;
  }
  function Ji(t) {
    if (sc) {
      for (t = t.memoizedState; t !== null; ) {
        var e = t.queue;
        e !== null && (e.pending = null), t = t.next;
      }
      sc = false;
    }
    Da = 0, Qt = St = J = null, mn = false, nu = rc = 0, hn = null;
  }
  function me() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return Qt === null ? J.memoizedState = Qt = t : Qt = Qt.next = t, Qt;
  }
  function Rt() {
    if (St === null) {
      var t = J.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = St.next;
    var e = Qt === null ? J.memoizedState : Qt.next;
    if (e !== null) Qt = e, St = t;
    else {
      if (t === null) throw J.alternate === null ? Error(d(467)) : Error(d(310));
      St = t, t = { memoizedState: St.memoizedState, baseState: St.baseState, baseQueue: St.baseQueue, queue: St.queue, next: null }, Qt === null ? J.memoizedState = Qt = t : Qt = Qt.next = t;
    }
    return Qt;
  }
  function fc() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function uu(t) {
    var e = nu;
    return nu += 1, hn === null && (hn = []), t = tr(hn, t, e), e = J, (Qt === null ? e.memoizedState : Qt.next) === null && (e = e.alternate, b.H = e === null || e.memoizedState === null ? wr : no), t;
  }
  function dc(t) {
    if (t !== null && typeof t == "object") {
      if (typeof t.then == "function") return uu(t);
      if (t.$$typeof === ye) return ee(t);
    }
    throw Error(d(438, String(t)));
  }
  function Ki(t) {
    var e = null, a = J.updateQueue;
    if (a !== null && (e = a.memoCache), e == null) {
      var l = J.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (e = { data: l.data.map(function(n) {
        return n.slice();
      }), index: 0 })));
    }
    if (e == null && (e = { data: [], index: 0 }), a === null && (a = fc(), J.updateQueue = a), a.memoCache = e, a = e.data[e.index], a === void 0) for (a = e.data[e.index] = Array(t), l = 0; l < t; l++) a[l] = Vl;
    return e.index++, a;
  }
  function Ta(t, e) {
    return typeof e == "function" ? e(t) : e;
  }
  function mc(t) {
    var e = Rt();
    return Fi(e, St, t);
  }
  function Fi(t, e, a) {
    var l = t.queue;
    if (l === null) throw Error(d(311));
    l.lastRenderedReducer = a;
    var n = t.baseQueue, u = l.pending;
    if (u !== null) {
      if (n !== null) {
        var c = n.next;
        n.next = u.next, u.next = c;
      }
      e.baseQueue = n = u, l.pending = null;
    }
    if (u = t.baseState, n === null) t.memoizedState = u;
    else {
      e = n.next;
      var i = c = null, s = null, y = e, A = false;
      do {
        var E = y.lane & -536870913;
        if (E !== y.lane ? (at & E) === E : (Da & E) === E) {
          var S = y.revertLane;
          if (S === 0) s !== null && (s = s.next = { lane: 0, revertLane: 0, gesture: null, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }), E === on && (A = true);
          else if ((Da & S) === S) {
            y = y.next, S === on && (A = true);
            continue;
          } else E = { lane: 0, revertLane: y.revertLane, gesture: null, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }, s === null ? (i = s = E, c = u) : s = s.next = E, J.lanes |= S, al |= S;
          E = y.action, Bl && a(u, E), u = y.hasEagerState ? y.eagerState : a(u, E);
        } else S = { lane: E, revertLane: y.revertLane, gesture: y.gesture, action: y.action, hasEagerState: y.hasEagerState, eagerState: y.eagerState, next: null }, s === null ? (i = s = S, c = u) : s = s.next = S, J.lanes |= E, al |= E;
        y = y.next;
      } while (y !== null && y !== e);
      if (s === null ? c = u : s.next = i, !Ce(u, t.memoizedState) && (Xt = true, A && (a = sn, a !== null))) throw a;
      t.memoizedState = u, t.baseState = c, t.baseQueue = s, l.lastRenderedState = u;
    }
    return n === null && (l.lanes = 0), [t.memoizedState, l.dispatch];
  }
  function ki(t) {
    var e = Rt(), a = e.queue;
    if (a === null) throw Error(d(311));
    a.lastRenderedReducer = t;
    var l = a.dispatch, n = a.pending, u = e.memoizedState;
    if (n !== null) {
      a.pending = null;
      var c = n = n.next;
      do
        u = t(u, c.action), c = c.next;
      while (c !== n);
      Ce(u, e.memoizedState) || (Xt = true), e.memoizedState = u, e.baseQueue === null && (e.baseState = u), a.lastRenderedState = u;
    }
    return [u, l];
  }
  function fr(t, e, a) {
    var l = J, n = Rt(), u = ct;
    if (u) {
      if (a === void 0) throw Error(d(407));
      a = a();
    } else a = e();
    var c = !Ce((St || n).memoizedState, a);
    if (c && (n.memoizedState = a, Xt = true), n = n.queue, Ii(hr.bind(null, l, n, t), [t]), n.getSnapshot !== e || c || Qt !== null && Qt.memoizedState.tag & 1) {
      if (l.flags |= 2048, yn(9, { destroy: void 0 }, mr.bind(null, l, n, a, e), null), Ot === null) throw Error(d(349));
      u || (Da & 127) !== 0 || dr(l, e, a);
    }
    return a;
  }
  function dr(t, e, a) {
    t.flags |= 16384, t = { getSnapshot: e, value: a }, e = J.updateQueue, e === null ? (e = fc(), J.updateQueue = e, e.stores = [t]) : (a = e.stores, a === null ? e.stores = [t] : a.push(t));
  }
  function mr(t, e, a, l) {
    e.value = a, e.getSnapshot = l, yr(e) && vr(t);
  }
  function hr(t, e, a) {
    return a(function() {
      yr(e) && vr(t);
    });
  }
  function yr(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var a = e();
      return !Ce(t, a);
    } catch {
      return true;
    }
  }
  function vr(t) {
    var e = Tl(t, 2);
    e !== null && Me(e, t, 2);
  }
  function $i(t) {
    var e = me();
    if (typeof t == "function") {
      var a = t;
      if (t = a(), Bl) {
        gt(true);
        try {
          a();
        } finally {
          gt(false);
        }
      }
    }
    return e.memoizedState = e.baseState = t, e.queue = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Ta, lastRenderedState: t }, e;
  }
  function gr(t, e, a, l) {
    return t.baseState = a, Fi(t, St, typeof l == "function" ? l : Ta);
  }
  function Im(t, e, a, l, n) {
    if (vc(t)) throw Error(d(485));
    if (t = e.action, t !== null) {
      var u = { payload: n, action: t, next: null, isTransition: true, status: "pending", value: null, reason: null, listeners: [], then: function(c) {
        u.listeners.push(c);
      } };
      b.T !== null ? a(true) : u.isTransition = false, l(u), a = e.pending, a === null ? (u.next = e.pending = u, Sr(e, u)) : (u.next = a.next, e.pending = a.next = u);
    }
  }
  function Sr(t, e) {
    var a = e.action, l = e.payload, n = t.state;
    if (e.isTransition) {
      var u = b.T, c = {};
      b.T = c;
      try {
        var i = a(n, l), s = b.S;
        s !== null && s(c, i), pr(t, e, i);
      } catch (y) {
        Wi(t, e, y);
      } finally {
        u !== null && c.types !== null && (u.types = c.types), b.T = u;
      }
    } else try {
      u = a(n, l), pr(t, e, u);
    } catch (y) {
      Wi(t, e, y);
    }
  }
  function pr(t, e, a) {
    a !== null && typeof a == "object" && typeof a.then == "function" ? a.then(function(l) {
      br(t, e, l);
    }, function(l) {
      return Wi(t, e, l);
    }) : br(t, e, a);
  }
  function br(t, e, a) {
    e.status = "fulfilled", e.value = a, Ar(e), t.state = a, e = t.pending, e !== null && (a = e.next, a === e ? t.pending = null : (a = a.next, e.next = a, Sr(t, a)));
  }
  function Wi(t, e, a) {
    var l = t.pending;
    if (t.pending = null, l !== null) {
      l = l.next;
      do
        e.status = "rejected", e.reason = a, Ar(e), e = e.next;
      while (e !== l);
    }
    t.action = null;
  }
  function Ar(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Or(t, e) {
    return e;
  }
  function Mr(t, e) {
    if (ct) {
      var a = Ot.formState;
      if (a !== null) {
        t: {
          var l = J;
          if (ct) {
            if (zt) {
              e: {
                for (var n = zt, u = Ye; n.nodeType !== 8; ) {
                  if (!u) {
                    n = null;
                    break e;
                  }
                  if (n = Xe(n.nextSibling), n === null) {
                    n = null;
                    break e;
                  }
                }
                u = n.data, n = u === "F!" || u === "F" ? n : null;
              }
              if (n) {
                zt = Xe(n.nextSibling), l = n.data === "F!";
                break t;
              }
            }
            Ka(l);
          }
          l = false;
        }
        l && (e = a[0]);
      }
    }
    return a = me(), a.memoizedState = a.baseState = e, l = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Or, lastRenderedState: e }, a.queue = l, a = Qr.bind(null, J, l), l.dispatch = a, l = $i(false), u = lo.bind(null, J, false, l.queue), l = me(), n = { state: e, dispatch: null, action: t, pending: null }, l.queue = n, a = Im.bind(null, J, n, u, a), n.dispatch = a, l.memoizedState = t, [e, a, false];
  }
  function Dr(t) {
    var e = Rt();
    return Tr(e, St, t);
  }
  function Tr(t, e, a) {
    if (e = Fi(t, e, Or)[0], t = mc(Ta)[0], typeof e == "object" && e !== null && typeof e.then == "function") try {
      var l = uu(e);
    } catch (c) {
      throw c === rn ? lc : c;
    }
    else l = e;
    e = Rt();
    var n = e.queue, u = n.dispatch;
    return a !== e.memoizedState && (J.flags |= 2048, yn(9, { destroy: void 0 }, Pm.bind(null, n, a), null)), [l, u, t];
  }
  function Pm(t, e) {
    t.action = e;
  }
  function Er(t) {
    var e = Rt(), a = St;
    if (a !== null) return Tr(e, a, t);
    Rt(), e = e.memoizedState, a = Rt();
    var l = a.queue.dispatch;
    return a.memoizedState = t, [e, l, false];
  }
  function yn(t, e, a, l) {
    return t = { tag: t, create: a, deps: l, inst: e, next: null }, e = J.updateQueue, e === null && (e = fc(), J.updateQueue = e), a = e.lastEffect, a === null ? e.lastEffect = t.next = t : (l = a.next, a.next = t, t.next = l, e.lastEffect = t), t;
  }
  function zr() {
    return Rt().memoizedState;
  }
  function hc(t, e, a, l) {
    var n = me();
    J.flags |= t, n.memoizedState = yn(1 | e, { destroy: void 0 }, a, l === void 0 ? null : l);
  }
  function yc(t, e, a, l) {
    var n = Rt();
    l = l === void 0 ? null : l;
    var u = n.memoizedState.inst;
    St !== null && l !== null && Qi(l, St.memoizedState.deps) ? n.memoizedState = yn(e, u, a, l) : (J.flags |= t, n.memoizedState = yn(1 | e, u, a, l));
  }
  function _r(t, e) {
    hc(8390656, 8, t, e);
  }
  function Ii(t, e) {
    yc(2048, 8, t, e);
  }
  function th(t) {
    J.flags |= 4;
    var e = J.updateQueue;
    if (e === null) e = fc(), J.updateQueue = e, e.events = [t];
    else {
      var a = e.events;
      a === null ? e.events = [t] : a.push(t);
    }
  }
  function Cr(t) {
    var e = Rt().memoizedState;
    return th({ ref: e, nextImpl: t }), function() {
      if ((dt & 2) !== 0) throw Error(d(440));
      return e.impl.apply(void 0, arguments);
    };
  }
  function Nr(t, e) {
    return yc(4, 2, t, e);
  }
  function xr(t, e) {
    return yc(4, 4, t, e);
  }
  function jr(t, e) {
    if (typeof e == "function") {
      t = t();
      var a = e(t);
      return function() {
        typeof a == "function" ? a() : e(null);
      };
    }
    if (e != null) return t = t(), e.current = t, function() {
      e.current = null;
    };
  }
  function Ur(t, e, a) {
    a = a != null ? a.concat([t]) : null, yc(4, 4, jr.bind(null, e, t), a);
  }
  function Pi() {
  }
  function Br(t, e) {
    var a = Rt();
    e = e === void 0 ? null : e;
    var l = a.memoizedState;
    return e !== null && Qi(e, l[1]) ? l[0] : (a.memoizedState = [t, e], t);
  }
  function Hr(t, e) {
    var a = Rt();
    e = e === void 0 ? null : e;
    var l = a.memoizedState;
    if (e !== null && Qi(e, l[1])) return l[0];
    if (l = t(), Bl) {
      gt(true);
      try {
        t();
      } finally {
        gt(false);
      }
    }
    return a.memoizedState = [l, e], l;
  }
  function to(t, e, a) {
    return a === void 0 || (Da & 1073741824) !== 0 && (at & 261930) === 0 ? t.memoizedState = e : (t.memoizedState = a, t = Rf(), J.lanes |= t, al |= t, a);
  }
  function Lr(t, e, a, l) {
    return Ce(a, e) ? a : dn.current !== null ? (t = to(t, a, l), Ce(t, e) || (Xt = true), t) : (Da & 42) === 0 || (Da & 1073741824) !== 0 && (at & 261930) === 0 ? (Xt = true, t.memoizedState = a) : (t = Rf(), J.lanes |= t, al |= t, e);
  }
  function Rr(t, e, a, l, n) {
    var u = j.p;
    j.p = u !== 0 && 8 > u ? u : 8;
    var c = b.T, i = {};
    b.T = i, lo(t, false, e, a);
    try {
      var s = n(), y = b.S;
      if (y !== null && y(i, s), s !== null && typeof s == "object" && typeof s.then == "function") {
        var A = km(s, l);
        cu(t, e, A, He(t));
      } else cu(t, e, l, He(t));
    } catch (E) {
      cu(t, e, { then: function() {
      }, status: "rejected", reason: E }, He());
    } finally {
      j.p = u, c !== null && i.types !== null && (c.types = i.types), b.T = c;
    }
  }
  function eh() {
  }
  function eo(t, e, a, l) {
    if (t.tag !== 5) throw Error(d(476));
    var n = qr(t).queue;
    Rr(t, n, e, G, a === null ? eh : function() {
      return Gr(t), a(l);
    });
  }
  function qr(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = { memoizedState: G, baseState: G, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Ta, lastRenderedState: G }, next: null };
    var a = {};
    return e.next = { memoizedState: a, baseState: a, baseQueue: null, queue: { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: Ta, lastRenderedState: a }, next: null }, t.memoizedState = e, t = t.alternate, t !== null && (t.memoizedState = e), e;
  }
  function Gr(t) {
    var e = qr(t);
    e.next === null && (e = t.alternate.memoizedState), cu(t, e.next.queue, {}, He());
  }
  function ao() {
    return ee(Mu);
  }
  function Vr() {
    return Rt().memoizedState;
  }
  function Yr() {
    return Rt().memoizedState;
  }
  function ah(t) {
    for (var e = t.return; e !== null; ) {
      switch (e.tag) {
        case 24:
        case 3:
          var a = He();
          t = $a(a);
          var l = Wa(e, t, a);
          l !== null && (Me(l, e, a), eu(l, e, a)), e = { cache: xi() }, t.payload = e;
          return;
      }
      e = e.return;
    }
  }
  function lh(t, e, a) {
    var l = He();
    a = { lane: l, revertLane: 0, gesture: null, action: a, hasEagerState: false, eagerState: null, next: null }, vc(t) ? Xr(e, a) : (a = bi(t, e, a, l), a !== null && (Me(a, t, l), Zr(a, e, l)));
  }
  function Qr(t, e, a) {
    var l = He();
    cu(t, e, a, l);
  }
  function cu(t, e, a, l) {
    var n = { lane: l, revertLane: 0, gesture: null, action: a, hasEagerState: false, eagerState: null, next: null };
    if (vc(t)) Xr(e, n);
    else {
      var u = t.alternate;
      if (t.lanes === 0 && (u === null || u.lanes === 0) && (u = e.lastRenderedReducer, u !== null)) try {
        var c = e.lastRenderedState, i = u(c, a);
        if (n.hasEagerState = true, n.eagerState = i, Ce(i, c)) return $u(t, e, n, 0), Ot === null && ku(), false;
      } catch {
      }
      if (a = bi(t, e, n, l), a !== null) return Me(a, t, l), Zr(a, e, l), true;
    }
    return false;
  }
  function lo(t, e, a, l) {
    if (l = { lane: 2, revertLane: Lo(), gesture: null, action: l, hasEagerState: false, eagerState: null, next: null }, vc(t)) {
      if (e) throw Error(d(479));
    } else e = bi(t, a, l, 2), e !== null && Me(e, t, 2);
  }
  function vc(t) {
    var e = t.alternate;
    return t === J || e !== null && e === J;
  }
  function Xr(t, e) {
    mn = sc = true;
    var a = t.pending;
    a === null ? e.next = e : (e.next = a.next, a.next = e), t.pending = e;
  }
  function Zr(t, e, a) {
    if ((a & 4194048) !== 0) {
      var l = e.lanes;
      l &= t.pendingLanes, a |= l, e.lanes = a, Jl(t, a);
    }
  }
  var iu = { readContext: ee, use: dc, useCallback: jt, useContext: jt, useEffect: jt, useImperativeHandle: jt, useLayoutEffect: jt, useInsertionEffect: jt, useMemo: jt, useReducer: jt, useRef: jt, useState: jt, useDebugValue: jt, useDeferredValue: jt, useTransition: jt, useSyncExternalStore: jt, useId: jt, useHostTransitionStatus: jt, useFormState: jt, useActionState: jt, useOptimistic: jt, useMemoCache: jt, useCacheRefresh: jt };
  iu.useEffectEvent = jt;
  var wr = { readContext: ee, use: dc, useCallback: function(t, e) {
    return me().memoizedState = [t, e === void 0 ? null : e], t;
  }, useContext: ee, useEffect: _r, useImperativeHandle: function(t, e, a) {
    a = a != null ? a.concat([t]) : null, hc(4194308, 4, jr.bind(null, e, t), a);
  }, useLayoutEffect: function(t, e) {
    return hc(4194308, 4, t, e);
  }, useInsertionEffect: function(t, e) {
    hc(4, 2, t, e);
  }, useMemo: function(t, e) {
    var a = me();
    e = e === void 0 ? null : e;
    var l = t();
    if (Bl) {
      gt(true);
      try {
        t();
      } finally {
        gt(false);
      }
    }
    return a.memoizedState = [l, e], l;
  }, useReducer: function(t, e, a) {
    var l = me();
    if (a !== void 0) {
      var n = a(e);
      if (Bl) {
        gt(true);
        try {
          a(e);
        } finally {
          gt(false);
        }
      }
    } else n = e;
    return l.memoizedState = l.baseState = n, t = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: t, lastRenderedState: n }, l.queue = t, t = t.dispatch = lh.bind(null, J, t), [l.memoizedState, t];
  }, useRef: function(t) {
    var e = me();
    return t = { current: t }, e.memoizedState = t;
  }, useState: function(t) {
    t = $i(t);
    var e = t.queue, a = Qr.bind(null, J, e);
    return e.dispatch = a, [t.memoizedState, a];
  }, useDebugValue: Pi, useDeferredValue: function(t, e) {
    var a = me();
    return to(a, t, e);
  }, useTransition: function() {
    var t = $i(false);
    return t = Rr.bind(null, J, t.queue, true, false), me().memoizedState = t, [false, t];
  }, useSyncExternalStore: function(t, e, a) {
    var l = J, n = me();
    if (ct) {
      if (a === void 0) throw Error(d(407));
      a = a();
    } else {
      if (a = e(), Ot === null) throw Error(d(349));
      (at & 127) !== 0 || dr(l, e, a);
    }
    n.memoizedState = a;
    var u = { value: a, getSnapshot: e };
    return n.queue = u, _r(hr.bind(null, l, u, t), [t]), l.flags |= 2048, yn(9, { destroy: void 0 }, mr.bind(null, l, u, a, e), null), a;
  }, useId: function() {
    var t = me(), e = Ot.identifierPrefix;
    if (ct) {
      var a = ma, l = da;
      a = (l & ~(1 << 32 - Pt(l) - 1)).toString(32) + a, e = "_" + e + "R_" + a, a = rc++, 0 < a && (e += "H" + a.toString(32)), e += "_";
    } else a = $m++, e = "_" + e + "r_" + a.toString(32) + "_";
    return t.memoizedState = e;
  }, useHostTransitionStatus: ao, useFormState: Mr, useActionState: Mr, useOptimistic: function(t) {
    var e = me();
    e.memoizedState = e.baseState = t;
    var a = { pending: null, lanes: 0, dispatch: null, lastRenderedReducer: null, lastRenderedState: null };
    return e.queue = a, e = lo.bind(null, J, true, a), a.dispatch = e, [t, e];
  }, useMemoCache: Ki, useCacheRefresh: function() {
    return me().memoizedState = ah.bind(null, J);
  }, useEffectEvent: function(t) {
    var e = me(), a = { impl: t };
    return e.memoizedState = a, function() {
      if ((dt & 2) !== 0) throw Error(d(440));
      return a.impl.apply(void 0, arguments);
    };
  } }, no = { readContext: ee, use: dc, useCallback: Br, useContext: ee, useEffect: Ii, useImperativeHandle: Ur, useInsertionEffect: Nr, useLayoutEffect: xr, useMemo: Hr, useReducer: mc, useRef: zr, useState: function() {
    return mc(Ta);
  }, useDebugValue: Pi, useDeferredValue: function(t, e) {
    var a = Rt();
    return Lr(a, St.memoizedState, t, e);
  }, useTransition: function() {
    var t = mc(Ta)[0], e = Rt().memoizedState;
    return [typeof t == "boolean" ? t : uu(t), e];
  }, useSyncExternalStore: fr, useId: Vr, useHostTransitionStatus: ao, useFormState: Dr, useActionState: Dr, useOptimistic: function(t, e) {
    var a = Rt();
    return gr(a, St, t, e);
  }, useMemoCache: Ki, useCacheRefresh: Yr };
  no.useEffectEvent = Cr;
  var Jr = { readContext: ee, use: dc, useCallback: Br, useContext: ee, useEffect: Ii, useImperativeHandle: Ur, useInsertionEffect: Nr, useLayoutEffect: xr, useMemo: Hr, useReducer: ki, useRef: zr, useState: function() {
    return ki(Ta);
  }, useDebugValue: Pi, useDeferredValue: function(t, e) {
    var a = Rt();
    return St === null ? to(a, t, e) : Lr(a, St.memoizedState, t, e);
  }, useTransition: function() {
    var t = ki(Ta)[0], e = Rt().memoizedState;
    return [typeof t == "boolean" ? t : uu(t), e];
  }, useSyncExternalStore: fr, useId: Vr, useHostTransitionStatus: ao, useFormState: Er, useActionState: Er, useOptimistic: function(t, e) {
    var a = Rt();
    return St !== null ? gr(a, St, t, e) : (a.baseState = t, [t, a.queue.dispatch]);
  }, useMemoCache: Ki, useCacheRefresh: Yr };
  Jr.useEffectEvent = Cr;
  function uo(t, e, a, l) {
    e = t.memoizedState, a = a(l, e), a = a == null ? e : V({}, e, a), t.memoizedState = a, t.lanes === 0 && (t.updateQueue.baseState = a);
  }
  var co = { enqueueSetState: function(t, e, a) {
    t = t._reactInternals;
    var l = He(), n = $a(l);
    n.payload = e, a != null && (n.callback = a), e = Wa(t, n, l), e !== null && (Me(e, t, l), eu(e, t, l));
  }, enqueueReplaceState: function(t, e, a) {
    t = t._reactInternals;
    var l = He(), n = $a(l);
    n.tag = 1, n.payload = e, a != null && (n.callback = a), e = Wa(t, n, l), e !== null && (Me(e, t, l), eu(e, t, l));
  }, enqueueForceUpdate: function(t, e) {
    t = t._reactInternals;
    var a = He(), l = $a(a);
    l.tag = 2, e != null && (l.callback = e), e = Wa(t, l, a), e !== null && (Me(e, t, a), eu(e, t, a));
  } };
  function Kr(t, e, a, l, n, u, c) {
    return t = t.stateNode, typeof t.shouldComponentUpdate == "function" ? t.shouldComponentUpdate(l, u, c) : e.prototype && e.prototype.isPureReactComponent ? !Kn(a, l) || !Kn(n, u) : true;
  }
  function Fr(t, e, a, l) {
    t = e.state, typeof e.componentWillReceiveProps == "function" && e.componentWillReceiveProps(a, l), typeof e.UNSAFE_componentWillReceiveProps == "function" && e.UNSAFE_componentWillReceiveProps(a, l), e.state !== t && co.enqueueReplaceState(e, e.state, null);
  }
  function Hl(t, e) {
    var a = e;
    if ("ref" in e) {
      a = {};
      for (var l in e) l !== "ref" && (a[l] = e[l]);
    }
    if (t = t.defaultProps) {
      a === e && (a = V({}, a));
      for (var n in t) a[n] === void 0 && (a[n] = t[n]);
    }
    return a;
  }
  function kr(t) {
    Fu(t);
  }
  function $r(t) {
    console.error(t);
  }
  function Wr(t) {
    Fu(t);
  }
  function gc(t, e) {
    try {
      var a = t.onUncaughtError;
      a(e.value, { componentStack: e.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function Ir(t, e, a) {
    try {
      var l = t.onCaughtError;
      l(a.value, { componentStack: a.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  function io(t, e, a) {
    return a = $a(a), a.tag = 3, a.payload = { element: null }, a.callback = function() {
      gc(t, e);
    }, a;
  }
  function Pr(t) {
    return t = $a(t), t.tag = 3, t;
  }
  function tf(t, e, a, l) {
    var n = a.type.getDerivedStateFromError;
    if (typeof n == "function") {
      var u = l.value;
      t.payload = function() {
        return n(u);
      }, t.callback = function() {
        Ir(e, a, l);
      };
    }
    var c = a.stateNode;
    c !== null && typeof c.componentDidCatch == "function" && (t.callback = function() {
      Ir(e, a, l), typeof n != "function" && (ll === null ? ll = /* @__PURE__ */ new Set([this]) : ll.add(this));
      var i = l.stack;
      this.componentDidCatch(l.value, { componentStack: i !== null ? i : "" });
    });
  }
  function nh(t, e, a, l, n) {
    if (a.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (e = a.alternate, e !== null && cn(e, a, n, true), a = xe.current, a !== null) {
        switch (a.tag) {
          case 31:
          case 13:
            return Qe === null ? Cc() : a.alternate === null && Ut === 0 && (Ut = 3), a.flags &= -257, a.flags |= 65536, a.lanes = n, l === nc ? a.flags |= 16384 : (e = a.updateQueue, e === null ? a.updateQueue = /* @__PURE__ */ new Set([l]) : e.add(l), Uo(t, l, n)), false;
          case 22:
            return a.flags |= 65536, l === nc ? a.flags |= 16384 : (e = a.updateQueue, e === null ? (e = { transitions: null, markerInstances: null, retryQueue: /* @__PURE__ */ new Set([l]) }, a.updateQueue = e) : (a = e.retryQueue, a === null ? e.retryQueue = /* @__PURE__ */ new Set([l]) : a.add(l)), Uo(t, l, n)), false;
        }
        throw Error(d(435, a.tag));
      }
      return Uo(t, l, n), Cc(), false;
    }
    if (ct) return e = xe.current, e !== null ? ((e.flags & 65536) === 0 && (e.flags |= 256), e.flags |= 65536, e.lanes = n, l !== Ei && (t = Error(d(422), { cause: l }), $n(qe(t, a)))) : (l !== Ei && (e = Error(d(423), { cause: l }), $n(qe(e, a))), t = t.current.alternate, t.flags |= 65536, n &= -n, t.lanes |= n, l = qe(l, a), n = io(t.stateNode, l, n), Ri(t, n), Ut !== 4 && (Ut = 2)), false;
    var u = Error(d(520), { cause: l });
    if (u = qe(u, a), yu === null ? yu = [u] : yu.push(u), Ut !== 4 && (Ut = 2), e === null) return true;
    l = qe(l, a), a = e;
    do {
      switch (a.tag) {
        case 3:
          return a.flags |= 65536, t = n & -n, a.lanes |= t, t = io(a.stateNode, l, t), Ri(a, t), false;
        case 1:
          if (e = a.type, u = a.stateNode, (a.flags & 128) === 0 && (typeof e.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (ll === null || !ll.has(u)))) return a.flags |= 65536, n &= -n, a.lanes |= n, n = Pr(n), tf(n, t, a, l), Ri(a, n), false;
      }
      a = a.return;
    } while (a !== null);
    return false;
  }
  var oo = Error(d(461)), Xt = false;
  function ae(t, e, a, l) {
    e.child = t === null ? nr(e, null, a, l) : Ul(e, t.child, a, l);
  }
  function ef(t, e, a, l, n) {
    a = a.render;
    var u = e.ref;
    if ("ref" in l) {
      var c = {};
      for (var i in l) i !== "ref" && (c[i] = l[i]);
    } else c = l;
    return Cl(e), l = Xi(t, e, a, c, u, n), i = Zi(), t !== null && !Xt ? (wi(t, e, n), Ea(t, e, n)) : (ct && i && Di(e), e.flags |= 1, ae(t, e, l, n), e.child);
  }
  function af(t, e, a, l, n) {
    if (t === null) {
      var u = a.type;
      return typeof u == "function" && !Ai(u) && u.defaultProps === void 0 && a.compare === null ? (e.tag = 15, e.type = u, lf(t, e, u, l, n)) : (t = Iu(a.type, null, l, e, e.mode, n), t.ref = e.ref, t.return = e, e.child = t);
    }
    if (u = t.child, !go(t, n)) {
      var c = u.memoizedProps;
      if (a = a.compare, a = a !== null ? a : Kn, a(c, l) && t.ref === e.ref) return Ea(t, e, n);
    }
    return e.flags |= 1, t = ba(u, l), t.ref = e.ref, t.return = e, e.child = t;
  }
  function lf(t, e, a, l, n) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (Kn(u, l) && t.ref === e.ref) if (Xt = false, e.pendingProps = l = u, go(t, n)) (t.flags & 131072) !== 0 && (Xt = true);
      else return e.lanes = t.lanes, Ea(t, e, n);
    }
    return so(t, e, a, l, n);
  }
  function nf(t, e, a, l) {
    var n = l.children, u = t !== null ? t.memoizedState : null;
    if (t === null && e.stateNode === null && (e.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), l.mode === "hidden") {
      if ((e.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | a : a, t !== null) {
          for (l = e.child = t.child, n = 0; l !== null; ) n = n | l.lanes | l.childLanes, l = l.sibling;
          l = n & ~u;
        } else l = 0, e.child = null;
        return uf(t, e, u, a, l);
      }
      if ((a & 536870912) !== 0) e.memoizedState = { baseLanes: 0, cachePool: null }, t !== null && ac(e, u !== null ? u.cachePool : null), u !== null ? ir(e, u) : Gi(), or(e);
      else return l = e.lanes = 536870912, uf(t, e, u !== null ? u.baseLanes | a : a, a, l);
    } else u !== null ? (ac(e, u.cachePool), ir(e, u), Pa(), e.memoizedState = null) : (t !== null && ac(e, null), Gi(), Pa());
    return ae(t, e, n, a), e.child;
  }
  function ou(t, e) {
    return t !== null && t.tag === 22 || e.stateNode !== null || (e.stateNode = { _visibility: 1, _pendingMarkers: null, _retryCache: null, _transitions: null }), e.sibling;
  }
  function uf(t, e, a, l, n) {
    var u = Ui();
    return u = u === null ? null : { parent: Yt._currentValue, pool: u }, e.memoizedState = { baseLanes: a, cachePool: u }, t !== null && ac(e, null), Gi(), or(e), t !== null && cn(t, e, l, true), e.childLanes = n, null;
  }
  function Sc(t, e) {
    return e = bc({ mode: e.mode, children: e.children }, t.mode), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function cf(t, e, a) {
    return Ul(e, t.child, null, a), t = Sc(e, e.pendingProps), t.flags |= 2, je(e), e.memoizedState = null, t;
  }
  function uh(t, e, a) {
    var l = e.pendingProps, n = (e.flags & 128) !== 0;
    if (e.flags &= -129, t === null) {
      if (ct) {
        if (l.mode === "hidden") return t = Sc(e, l), e.lanes = 536870912, ou(null, t);
        if (Yi(e), (t = zt) ? (t = pd(t, Ye), t = t !== null && t.data === "&" ? t : null, t !== null && (e.memoizedState = { dehydrated: t, treeContext: wa !== null ? { id: da, overflow: ma } : null, retryLane: 536870912, hydrationErrors: null }, a = Xs(t), a.return = e, e.child = a, te = e, zt = null)) : t = null, t === null) throw Ka(e);
        return e.lanes = 536870912, null;
      }
      return Sc(e, l);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var c = u.dehydrated;
      if (Yi(e), n) if (e.flags & 256) e.flags &= -257, e = cf(t, e, a);
      else if (e.memoizedState !== null) e.child = t.child, e.flags |= 128, e = null;
      else throw Error(d(558));
      else if (Xt || cn(t, e, a, false), n = (a & t.childLanes) !== 0, Xt || n) {
        if (l = Ot, l !== null && (c = Kl(l, a), c !== 0 && c !== u.retryLane)) throw u.retryLane = c, Tl(t, c), Me(l, t, c), oo;
        Cc(), e = cf(t, e, a);
      } else t = u.treeContext, zt = Xe(c.nextSibling), te = e, ct = true, Ja = null, Ye = false, t !== null && Js(e, t), e = Sc(e, l), e.flags |= 4096;
      return e;
    }
    return t = ba(t.child, { mode: l.mode, children: l.children }), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function pc(t, e) {
    var a = e.ref;
    if (a === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof a != "function" && typeof a != "object") throw Error(d(284));
      (t === null || t.ref !== a) && (e.flags |= 4194816);
    }
  }
  function so(t, e, a, l, n) {
    return Cl(e), a = Xi(t, e, a, l, void 0, n), l = Zi(), t !== null && !Xt ? (wi(t, e, n), Ea(t, e, n)) : (ct && l && Di(e), e.flags |= 1, ae(t, e, a, n), e.child);
  }
  function of(t, e, a, l, n, u) {
    return Cl(e), e.updateQueue = null, a = rr(e, l, a, n), sr(t), l = Zi(), t !== null && !Xt ? (wi(t, e, u), Ea(t, e, u)) : (ct && l && Di(e), e.flags |= 1, ae(t, e, a, u), e.child);
  }
  function sf(t, e, a, l, n) {
    if (Cl(e), e.stateNode === null) {
      var u = an, c = a.contextType;
      typeof c == "object" && c !== null && (u = ee(c)), u = new a(l, u), e.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = co, e.stateNode = u, u._reactInternals = e, u = e.stateNode, u.props = l, u.state = e.memoizedState, u.refs = {}, Hi(e), c = a.contextType, u.context = typeof c == "object" && c !== null ? ee(c) : an, u.state = e.memoizedState, c = a.getDerivedStateFromProps, typeof c == "function" && (uo(e, a, c, l), u.state = e.memoizedState), typeof a.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (c = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), c !== u.state && co.enqueueReplaceState(u, u.state, null), lu(e, l, u, n), au(), u.state = e.memoizedState), typeof u.componentDidMount == "function" && (e.flags |= 4194308), l = true;
    } else if (t === null) {
      u = e.stateNode;
      var i = e.memoizedProps, s = Hl(a, i);
      u.props = s;
      var y = u.context, A = a.contextType;
      c = an, typeof A == "object" && A !== null && (c = ee(A));
      var E = a.getDerivedStateFromProps;
      A = typeof E == "function" || typeof u.getSnapshotBeforeUpdate == "function", i = e.pendingProps !== i, A || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (i || y !== c) && Fr(e, u, l, c), ka = false;
      var S = e.memoizedState;
      u.state = S, lu(e, l, u, n), au(), y = e.memoizedState, i || S !== y || ka ? (typeof E == "function" && (uo(e, a, E, l), y = e.memoizedState), (s = ka || Kr(e, a, s, l, S, y, c)) ? (A || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (e.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (e.flags |= 4194308), e.memoizedProps = l, e.memoizedState = y), u.props = l, u.state = y, u.context = c, l = s) : (typeof u.componentDidMount == "function" && (e.flags |= 4194308), l = false);
    } else {
      u = e.stateNode, Li(t, e), c = e.memoizedProps, A = Hl(a, c), u.props = A, E = e.pendingProps, S = u.context, y = a.contextType, s = an, typeof y == "object" && y !== null && (s = ee(y)), i = a.getDerivedStateFromProps, (y = typeof i == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (c !== E || S !== s) && Fr(e, u, l, s), ka = false, S = e.memoizedState, u.state = S, lu(e, l, u, n), au();
      var p = e.memoizedState;
      c !== E || S !== p || ka || t !== null && t.dependencies !== null && tc(t.dependencies) ? (typeof i == "function" && (uo(e, a, i, l), p = e.memoizedState), (A = ka || Kr(e, a, A, l, S, p, s) || t !== null && t.dependencies !== null && tc(t.dependencies)) ? (y || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, p, s), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(l, p, s)), typeof u.componentDidUpdate == "function" && (e.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (e.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || c === t.memoizedProps && S === t.memoizedState || (e.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || c === t.memoizedProps && S === t.memoizedState || (e.flags |= 1024), e.memoizedProps = l, e.memoizedState = p), u.props = l, u.state = p, u.context = s, l = A) : (typeof u.componentDidUpdate != "function" || c === t.memoizedProps && S === t.memoizedState || (e.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || c === t.memoizedProps && S === t.memoizedState || (e.flags |= 1024), l = false);
    }
    return u = l, pc(t, e), l = (e.flags & 128) !== 0, u || l ? (u = e.stateNode, a = l && typeof a.getDerivedStateFromError != "function" ? null : u.render(), e.flags |= 1, t !== null && l ? (e.child = Ul(e, t.child, null, n), e.child = Ul(e, null, a, n)) : ae(t, e, a, n), e.memoizedState = u.state, t = e.child) : t = Ea(t, e, n), t;
  }
  function rf(t, e, a, l) {
    return zl(), e.flags |= 256, ae(t, e, a, l), e.child;
  }
  var ro = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function fo(t) {
    return { baseLanes: t, cachePool: Is() };
  }
  function mo(t, e, a) {
    return t = t !== null ? t.childLanes & ~a : 0, e && (t |= Be), t;
  }
  function ff(t, e, a) {
    var l = e.pendingProps, n = false, u = (e.flags & 128) !== 0, c;
    if ((c = u) || (c = t !== null && t.memoizedState === null ? false : (Lt.current & 2) !== 0), c && (n = true, e.flags &= -129), c = (e.flags & 32) !== 0, e.flags &= -33, t === null) {
      if (ct) {
        if (n ? Ia(e) : Pa(), (t = zt) ? (t = pd(t, Ye), t = t !== null && t.data !== "&" ? t : null, t !== null && (e.memoizedState = { dehydrated: t, treeContext: wa !== null ? { id: da, overflow: ma } : null, retryLane: 536870912, hydrationErrors: null }, a = Xs(t), a.return = e, e.child = a, te = e, zt = null)) : t = null, t === null) throw Ka(e);
        return ko(t) ? e.lanes = 32 : e.lanes = 536870912, null;
      }
      var i = l.children;
      return l = l.fallback, n ? (Pa(), n = e.mode, i = bc({ mode: "hidden", children: i }, n), l = El(l, n, a, null), i.return = e, l.return = e, i.sibling = l, e.child = i, l = e.child, l.memoizedState = fo(a), l.childLanes = mo(t, c, a), e.memoizedState = ro, ou(null, l)) : (Ia(e), ho(e, i));
    }
    var s = t.memoizedState;
    if (s !== null && (i = s.dehydrated, i !== null)) {
      if (u) e.flags & 256 ? (Ia(e), e.flags &= -257, e = yo(t, e, a)) : e.memoizedState !== null ? (Pa(), e.child = t.child, e.flags |= 128, e = null) : (Pa(), i = l.fallback, n = e.mode, l = bc({ mode: "visible", children: l.children }, n), i = El(i, n, a, null), i.flags |= 2, l.return = e, i.return = e, l.sibling = i, e.child = l, Ul(e, t.child, null, a), l = e.child, l.memoizedState = fo(a), l.childLanes = mo(t, c, a), e.memoizedState = ro, e = ou(null, l));
      else if (Ia(e), ko(i)) {
        if (c = i.nextSibling && i.nextSibling.dataset, c) var y = c.dgst;
        c = y, l = Error(d(419)), l.stack = "", l.digest = c, $n({ value: l, source: null, stack: null }), e = yo(t, e, a);
      } else if (Xt || cn(t, e, a, false), c = (a & t.childLanes) !== 0, Xt || c) {
        if (c = Ot, c !== null && (l = Kl(c, a), l !== 0 && l !== s.retryLane)) throw s.retryLane = l, Tl(t, l), Me(c, t, l), oo;
        Fo(i) || Cc(), e = yo(t, e, a);
      } else Fo(i) ? (e.flags |= 192, e.child = t.child, e = null) : (t = s.treeContext, zt = Xe(i.nextSibling), te = e, ct = true, Ja = null, Ye = false, t !== null && Js(e, t), e = ho(e, l.children), e.flags |= 4096);
      return e;
    }
    return n ? (Pa(), i = l.fallback, n = e.mode, s = t.child, y = s.sibling, l = ba(s, { mode: "hidden", children: l.children }), l.subtreeFlags = s.subtreeFlags & 65011712, y !== null ? i = ba(y, i) : (i = El(i, n, a, null), i.flags |= 2), i.return = e, l.return = e, l.sibling = i, e.child = l, ou(null, l), l = e.child, i = t.child.memoizedState, i === null ? i = fo(a) : (n = i.cachePool, n !== null ? (s = Yt._currentValue, n = n.parent !== s ? { parent: s, pool: s } : n) : n = Is(), i = { baseLanes: i.baseLanes | a, cachePool: n }), l.memoizedState = i, l.childLanes = mo(t, c, a), e.memoizedState = ro, ou(t.child, l)) : (Ia(e), a = t.child, t = a.sibling, a = ba(a, { mode: "visible", children: l.children }), a.return = e, a.sibling = null, t !== null && (c = e.deletions, c === null ? (e.deletions = [t], e.flags |= 16) : c.push(t)), e.child = a, e.memoizedState = null, a);
  }
  function ho(t, e) {
    return e = bc({ mode: "visible", children: e }, t.mode), e.return = t, t.child = e;
  }
  function bc(t, e) {
    return t = Ne(22, t, null, e), t.lanes = 0, t;
  }
  function yo(t, e, a) {
    return Ul(e, t.child, null, a), t = ho(e, e.pendingProps.children), t.flags |= 2, e.memoizedState = null, t;
  }
  function df(t, e, a) {
    t.lanes |= e;
    var l = t.alternate;
    l !== null && (l.lanes |= e), Ci(t.return, e, a);
  }
  function vo(t, e, a, l, n, u) {
    var c = t.memoizedState;
    c === null ? t.memoizedState = { isBackwards: e, rendering: null, renderingStartTime: 0, last: l, tail: a, tailMode: n, treeForkCount: u } : (c.isBackwards = e, c.rendering = null, c.renderingStartTime = 0, c.last = l, c.tail = a, c.tailMode = n, c.treeForkCount = u);
  }
  function mf(t, e, a) {
    var l = e.pendingProps, n = l.revealOrder, u = l.tail;
    l = l.children;
    var c = Lt.current, i = (c & 2) !== 0;
    if (i ? (c = c & 1 | 2, e.flags |= 128) : c &= 1, et(Lt, c), ae(t, e, l, a), l = ct ? kn : 0, !i && t !== null && (t.flags & 128) !== 0) t: for (t = e.child; t !== null; ) {
      if (t.tag === 13) t.memoizedState !== null && df(t, a, e);
      else if (t.tag === 19) df(t, a, e);
      else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break t;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) break t;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    switch (n) {
      case "forwards":
        for (a = e.child, n = null; a !== null; ) t = a.alternate, t !== null && oc(t) === null && (n = a), a = a.sibling;
        a = n, a === null ? (n = e.child, e.child = null) : (n = a.sibling, a.sibling = null), vo(e, false, n, a, u, l);
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        for (a = null, n = e.child, e.child = null; n !== null; ) {
          if (t = n.alternate, t !== null && oc(t) === null) {
            e.child = n;
            break;
          }
          t = n.sibling, n.sibling = a, a = n, n = t;
        }
        vo(e, true, a, null, u, l);
        break;
      case "together":
        vo(e, false, null, null, void 0, l);
        break;
      default:
        e.memoizedState = null;
    }
    return e.child;
  }
  function Ea(t, e, a) {
    if (t !== null && (e.dependencies = t.dependencies), al |= e.lanes, (a & e.childLanes) === 0) if (t !== null) {
      if (cn(t, e, a, false), (a & e.childLanes) === 0) return null;
    } else return null;
    if (t !== null && e.child !== t.child) throw Error(d(153));
    if (e.child !== null) {
      for (t = e.child, a = ba(t, t.pendingProps), e.child = a, a.return = e; t.sibling !== null; ) t = t.sibling, a = a.sibling = ba(t, t.pendingProps), a.return = e;
      a.sibling = null;
    }
    return e.child;
  }
  function go(t, e) {
    return (t.lanes & e) !== 0 ? true : (t = t.dependencies, !!(t !== null && tc(t)));
  }
  function ch(t, e, a) {
    switch (e.tag) {
      case 3:
        ze(e, e.stateNode.containerInfo), Fa(e, Yt, t.memoizedState.cache), zl();
        break;
      case 27:
      case 5:
        _n(e);
        break;
      case 4:
        ze(e, e.stateNode.containerInfo);
        break;
      case 10:
        Fa(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return e.flags |= 128, Yi(e), null;
        break;
      case 13:
        var l = e.memoizedState;
        if (l !== null) return l.dehydrated !== null ? (Ia(e), e.flags |= 128, null) : (a & e.child.childLanes) !== 0 ? ff(t, e, a) : (Ia(e), t = Ea(t, e, a), t !== null ? t.sibling : null);
        Ia(e);
        break;
      case 19:
        var n = (t.flags & 128) !== 0;
        if (l = (a & e.childLanes) !== 0, l || (cn(t, e, a, false), l = (a & e.childLanes) !== 0), n) {
          if (l) return mf(t, e, a);
          e.flags |= 128;
        }
        if (n = e.memoizedState, n !== null && (n.rendering = null, n.tail = null, n.lastEffect = null), et(Lt, Lt.current), l) break;
        return null;
      case 22:
        return e.lanes = 0, nf(t, e, a, e.pendingProps);
      case 24:
        Fa(e, Yt, t.memoizedState.cache);
    }
    return Ea(t, e, a);
  }
  function hf(t, e, a) {
    if (t !== null) if (t.memoizedProps !== e.pendingProps) Xt = true;
    else {
      if (!go(t, a) && (e.flags & 128) === 0) return Xt = false, ch(t, e, a);
      Xt = (t.flags & 131072) !== 0;
    }
    else Xt = false, ct && (e.flags & 1048576) !== 0 && ws(e, kn, e.index);
    switch (e.lanes = 0, e.tag) {
      case 16:
        t: {
          var l = e.pendingProps;
          if (t = xl(e.elementType), e.type = t, typeof t == "function") Ai(t) ? (l = Hl(t, l), e.tag = 1, e = sf(null, e, t, l, a)) : (e.tag = 0, e = so(null, e, t, l, a));
          else {
            if (t != null) {
              var n = t.$$typeof;
              if (n === aa) {
                e.tag = 11, e = ef(null, e, t, l, a);
                break t;
              } else if (n === Wt) {
                e.tag = 14, e = af(null, e, t, l, a);
                break t;
              }
            }
            throw e = qt(t) || t, Error(d(306, e, ""));
          }
        }
        return e;
      case 0:
        return so(t, e, e.type, e.pendingProps, a);
      case 1:
        return l = e.type, n = Hl(l, e.pendingProps), sf(t, e, l, n, a);
      case 3:
        t: {
          if (ze(e, e.stateNode.containerInfo), t === null) throw Error(d(387));
          l = e.pendingProps;
          var u = e.memoizedState;
          n = u.element, Li(t, e), lu(e, l, null, a);
          var c = e.memoizedState;
          if (l = c.cache, Fa(e, Yt, l), l !== u.cache && Ni(e, [Yt], a, true), au(), l = c.element, u.isDehydrated) if (u = { element: l, isDehydrated: false, cache: c.cache }, e.updateQueue.baseState = u, e.memoizedState = u, e.flags & 256) {
            e = rf(t, e, l, a);
            break t;
          } else if (l !== n) {
            n = qe(Error(d(424)), e), $n(n), e = rf(t, e, l, a);
            break t;
          } else for (t = e.stateNode.containerInfo, t.nodeType === 9 ? t = t.body : t = t.nodeName === "HTML" ? t.ownerDocument.body : t, zt = Xe(t.firstChild), te = e, ct = true, Ja = null, Ye = true, a = nr(e, null, l, a), e.child = a; a; ) a.flags = a.flags & -3 | 4096, a = a.sibling;
          else {
            if (zl(), l === n) {
              e = Ea(t, e, a);
              break t;
            }
            ae(t, e, l, a);
          }
          e = e.child;
        }
        return e;
      case 26:
        return pc(t, e), t === null ? (a = Td(e.type, null, e.pendingProps, null)) ? e.memoizedState = a : ct || (a = e.type, t = e.pendingProps, l = Lc(la.current).createElement(a), l[wt] = e, l[ie] = t, le(l, a, t), Gt(l), e.stateNode = l) : e.memoizedState = Td(e.type, t.memoizedProps, e.pendingProps, t.memoizedState), null;
      case 27:
        return _n(e), t === null && ct && (l = e.stateNode = Od(e.type, e.pendingProps, la.current), te = e, Ye = true, n = zt, il(e.type) ? ($o = n, zt = Xe(l.firstChild)) : zt = n), ae(t, e, e.pendingProps.children, a), pc(t, e), t === null && (e.flags |= 4194304), e.child;
      case 5:
        return t === null && ct && ((n = l = zt) && (l = Lh(l, e.type, e.pendingProps, Ye), l !== null ? (e.stateNode = l, te = e, zt = Xe(l.firstChild), Ye = false, n = true) : n = false), n || Ka(e)), _n(e), n = e.type, u = e.pendingProps, c = t !== null ? t.memoizedProps : null, l = u.children, wo(n, u) ? l = null : c !== null && wo(n, c) && (e.flags |= 32), e.memoizedState !== null && (n = Xi(t, e, Wm, null, null, a), Mu._currentValue = n), pc(t, e), ae(t, e, l, a), e.child;
      case 6:
        return t === null && ct && ((t = a = zt) && (a = Rh(a, e.pendingProps, Ye), a !== null ? (e.stateNode = a, te = e, zt = null, t = true) : t = false), t || Ka(e)), null;
      case 13:
        return ff(t, e, a);
      case 4:
        return ze(e, e.stateNode.containerInfo), l = e.pendingProps, t === null ? e.child = Ul(e, null, l, a) : ae(t, e, l, a), e.child;
      case 11:
        return ef(t, e, e.type, e.pendingProps, a);
      case 7:
        return ae(t, e, e.pendingProps, a), e.child;
      case 8:
        return ae(t, e, e.pendingProps.children, a), e.child;
      case 12:
        return ae(t, e, e.pendingProps.children, a), e.child;
      case 10:
        return l = e.pendingProps, Fa(e, e.type, l.value), ae(t, e, l.children, a), e.child;
      case 9:
        return n = e.type._context, l = e.pendingProps.children, Cl(e), n = ee(n), l = l(n), e.flags |= 1, ae(t, e, l, a), e.child;
      case 14:
        return af(t, e, e.type, e.pendingProps, a);
      case 15:
        return lf(t, e, e.type, e.pendingProps, a);
      case 19:
        return mf(t, e, a);
      case 31:
        return uh(t, e, a);
      case 22:
        return nf(t, e, a, e.pendingProps);
      case 24:
        return Cl(e), l = ee(Yt), t === null ? (n = Ui(), n === null && (n = Ot, u = xi(), n.pooledCache = u, u.refCount++, u !== null && (n.pooledCacheLanes |= a), n = u), e.memoizedState = { parent: l, cache: n }, Hi(e), Fa(e, Yt, n)) : ((t.lanes & a) !== 0 && (Li(t, e), lu(e, null, null, a), au()), n = t.memoizedState, u = e.memoizedState, n.parent !== l ? (n = { parent: l, cache: l }, e.memoizedState = n, e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = n), Fa(e, Yt, l)) : (l = u.cache, Fa(e, Yt, l), l !== n.cache && Ni(e, [Yt], a, true))), ae(t, e, e.pendingProps.children, a), e.child;
      case 29:
        throw e.pendingProps;
    }
    throw Error(d(156, e.tag));
  }
  function za(t) {
    t.flags |= 4;
  }
  function So(t, e, a, l, n) {
    if ((e = (t.mode & 32) !== 0) && (e = false), e) {
      if (t.flags |= 16777216, (n & 335544128) === n) if (t.stateNode.complete) t.flags |= 8192;
      else if (Yf()) t.flags |= 8192;
      else throw jl = nc, Bi;
    } else t.flags &= -16777217;
  }
  function yf(t, e) {
    if (e.type !== "stylesheet" || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (t.flags |= 16777216, !Nd(e)) if (Yf()) t.flags |= 8192;
    else throw jl = nc, Bi;
  }
  function Ac(t, e) {
    e !== null && (t.flags |= 4), t.flags & 16384 && (e = t.tag !== 22 ? ju() : 536870912, t.lanes |= e, pn |= e);
  }
  function su(t, e) {
    if (!ct) switch (t.tailMode) {
      case "hidden":
        e = t.tail;
        for (var a = null; e !== null; ) e.alternate !== null && (a = e), e = e.sibling;
        a === null ? t.tail = null : a.sibling = null;
        break;
      case "collapsed":
        a = t.tail;
        for (var l = null; a !== null; ) a.alternate !== null && (l = a), a = a.sibling;
        l === null ? e || t.tail === null ? t.tail = null : t.tail.sibling = null : l.sibling = null;
    }
  }
  function _t(t) {
    var e = t.alternate !== null && t.alternate.child === t.child, a = 0, l = 0;
    if (e) for (var n = t.child; n !== null; ) a |= n.lanes | n.childLanes, l |= n.subtreeFlags & 65011712, l |= n.flags & 65011712, n.return = t, n = n.sibling;
    else for (n = t.child; n !== null; ) a |= n.lanes | n.childLanes, l |= n.subtreeFlags, l |= n.flags, n.return = t, n = n.sibling;
    return t.subtreeFlags |= l, t.childLanes = a, e;
  }
  function ih(t, e, a) {
    var l = e.pendingProps;
    switch (Ti(e), e.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return _t(e), null;
      case 1:
        return _t(e), null;
      case 3:
        return a = e.stateNode, l = null, t !== null && (l = t.memoizedState.cache), e.memoizedState.cache !== l && (e.flags |= 2048), Ma(Yt), Ra(), a.pendingContext && (a.context = a.pendingContext, a.pendingContext = null), (t === null || t.child === null) && (un(e) ? za(e) : t === null || t.memoizedState.isDehydrated && (e.flags & 256) === 0 || (e.flags |= 1024, zi())), _t(e), null;
      case 26:
        var n = e.type, u = e.memoizedState;
        return t === null ? (za(e), u !== null ? (_t(e), yf(e, u)) : (_t(e), So(e, n, null, l, a))) : u ? u !== t.memoizedState ? (za(e), _t(e), yf(e, u)) : (_t(e), e.flags &= -16777217) : (t = t.memoizedProps, t !== l && za(e), _t(e), So(e, n, t, l, a)), null;
      case 27:
        if (na(e), a = la.current, n = e.type, t !== null && e.stateNode != null) t.memoizedProps !== l && za(e);
        else {
          if (!l) {
            if (e.stateNode === null) throw Error(d(166));
            return _t(e), null;
          }
          t = mt.current, un(e) ? Ks(e) : (t = Od(n, l, a), e.stateNode = t, za(e));
        }
        return _t(e), null;
      case 5:
        if (na(e), n = e.type, t !== null && e.stateNode != null) t.memoizedProps !== l && za(e);
        else {
          if (!l) {
            if (e.stateNode === null) throw Error(d(166));
            return _t(e), null;
          }
          if (u = mt.current, un(e)) Ks(e);
          else {
            var c = Lc(la.current);
            switch (u) {
              case 1:
                u = c.createElementNS("http://www.w3.org/2000/svg", n);
                break;
              case 2:
                u = c.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                break;
              default:
                switch (n) {
                  case "svg":
                    u = c.createElementNS("http://www.w3.org/2000/svg", n);
                    break;
                  case "math":
                    u = c.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                    break;
                  case "script":
                    u = c.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(u.firstChild);
                    break;
                  case "select":
                    u = typeof l.is == "string" ? c.createElement("select", { is: l.is }) : c.createElement("select"), l.multiple ? u.multiple = true : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? c.createElement(n, { is: l.is }) : c.createElement(n);
                }
            }
            u[wt] = e, u[ie] = l;
            t: for (c = e.child; c !== null; ) {
              if (c.tag === 5 || c.tag === 6) u.appendChild(c.stateNode);
              else if (c.tag !== 4 && c.tag !== 27 && c.child !== null) {
                c.child.return = c, c = c.child;
                continue;
              }
              if (c === e) break t;
              for (; c.sibling === null; ) {
                if (c.return === null || c.return === e) break t;
                c = c.return;
              }
              c.sibling.return = c.return, c = c.sibling;
            }
            e.stateNode = u;
            t: switch (le(u, n, l), n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break t;
              case "img":
                l = true;
                break t;
              default:
                l = false;
            }
            l && za(e);
          }
        }
        return _t(e), So(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, a), null;
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== l && za(e);
        else {
          if (typeof l != "string" && e.stateNode === null) throw Error(d(166));
          if (t = la.current, un(e)) {
            if (t = e.stateNode, a = e.memoizedProps, l = null, n = te, n !== null) switch (n.tag) {
              case 27:
              case 5:
                l = n.memoizedProps;
            }
            t[wt] = e, t = !!(t.nodeValue === a || l !== null && l.suppressHydrationWarning === true || fd(t.nodeValue, a)), t || Ka(e, true);
          } else t = Lc(t).createTextNode(l), t[wt] = e, e.stateNode = t;
        }
        return _t(e), null;
      case 31:
        if (a = e.memoizedState, t === null || t.memoizedState !== null) {
          if (l = un(e), a !== null) {
            if (t === null) {
              if (!l) throw Error(d(318));
              if (t = e.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(d(557));
              t[wt] = e;
            } else zl(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            _t(e), t = false;
          } else a = zi(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = a), t = true;
          if (!t) return e.flags & 256 ? (je(e), e) : (je(e), null);
          if ((e.flags & 128) !== 0) throw Error(d(558));
        }
        return _t(e), null;
      case 13:
        if (l = e.memoizedState, t === null || t.memoizedState !== null && t.memoizedState.dehydrated !== null) {
          if (n = un(e), l !== null && l.dehydrated !== null) {
            if (t === null) {
              if (!n) throw Error(d(318));
              if (n = e.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(d(317));
              n[wt] = e;
            } else zl(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            _t(e), n = false;
          } else n = zi(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n), n = true;
          if (!n) return e.flags & 256 ? (je(e), e) : (je(e), null);
        }
        return je(e), (e.flags & 128) !== 0 ? (e.lanes = a, e) : (a = l !== null, t = t !== null && t.memoizedState !== null, a && (l = e.child, n = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (n = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== n && (l.flags |= 2048)), a !== t && a && (e.child.flags |= 8192), Ac(e, e.updateQueue), _t(e), null);
      case 4:
        return Ra(), t === null && Vo(e.stateNode.containerInfo), _t(e), null;
      case 10:
        return Ma(e.type), _t(e), null;
      case 19:
        if (Tt(Lt), l = e.memoizedState, l === null) return _t(e), null;
        if (n = (e.flags & 128) !== 0, u = l.rendering, u === null) if (n) su(l, false);
        else {
          if (Ut !== 0 || t !== null && (t.flags & 128) !== 0) for (t = e.child; t !== null; ) {
            if (u = oc(t), u !== null) {
              for (e.flags |= 128, su(l, false), t = u.updateQueue, e.updateQueue = t, Ac(e, t), e.subtreeFlags = 0, t = a, a = e.child; a !== null; ) Qs(a, t), a = a.sibling;
              return et(Lt, Lt.current & 1 | 2), ct && Aa(e, l.treeForkCount), e.child;
            }
            t = t.sibling;
          }
          l.tail !== null && ce() > Ec && (e.flags |= 128, n = true, su(l, false), e.lanes = 4194304);
        }
        else {
          if (!n) if (t = oc(u), t !== null) {
            if (e.flags |= 128, n = true, t = t.updateQueue, e.updateQueue = t, Ac(e, t), su(l, true), l.tail === null && l.tailMode === "hidden" && !u.alternate && !ct) return _t(e), null;
          } else 2 * ce() - l.renderingStartTime > Ec && a !== 536870912 && (e.flags |= 128, n = true, su(l, false), e.lanes = 4194304);
          l.isBackwards ? (u.sibling = e.child, e.child = u) : (t = l.last, t !== null ? t.sibling = u : e.child = u, l.last = u);
        }
        return l.tail !== null ? (t = l.tail, l.rendering = t, l.tail = t.sibling, l.renderingStartTime = ce(), t.sibling = null, a = Lt.current, et(Lt, n ? a & 1 | 2 : a & 1), ct && Aa(e, l.treeForkCount), t) : (_t(e), null);
      case 22:
      case 23:
        return je(e), Vi(), l = e.memoizedState !== null, t !== null ? t.memoizedState !== null !== l && (e.flags |= 8192) : l && (e.flags |= 8192), l ? (a & 536870912) !== 0 && (e.flags & 128) === 0 && (_t(e), e.subtreeFlags & 6 && (e.flags |= 8192)) : _t(e), a = e.updateQueue, a !== null && Ac(e, a.retryQueue), a = null, t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), l = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (l = e.memoizedState.cachePool.pool), l !== a && (e.flags |= 2048), t !== null && Tt(Nl), null;
      case 24:
        return a = null, t !== null && (a = t.memoizedState.cache), e.memoizedState.cache !== a && (e.flags |= 2048), Ma(Yt), _t(e), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(d(156, e.tag));
  }
  function oh(t, e) {
    switch (Ti(e), e.tag) {
      case 1:
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 3:
        return Ma(Yt), Ra(), t = e.flags, (t & 65536) !== 0 && (t & 128) === 0 ? (e.flags = t & -65537 | 128, e) : null;
      case 26:
      case 27:
      case 5:
        return na(e), null;
      case 31:
        if (e.memoizedState !== null) {
          if (je(e), e.alternate === null) throw Error(d(340));
          zl();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 13:
        if (je(e), t = e.memoizedState, t !== null && t.dehydrated !== null) {
          if (e.alternate === null) throw Error(d(340));
          zl();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 19:
        return Tt(Lt), null;
      case 4:
        return Ra(), null;
      case 10:
        return Ma(e.type), null;
      case 22:
      case 23:
        return je(e), Vi(), t !== null && Tt(Nl), t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 24:
        return Ma(Yt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function vf(t, e) {
    switch (Ti(e), e.tag) {
      case 3:
        Ma(Yt), Ra();
        break;
      case 26:
      case 27:
      case 5:
        na(e);
        break;
      case 4:
        Ra();
        break;
      case 31:
        e.memoizedState !== null && je(e);
        break;
      case 13:
        je(e);
        break;
      case 19:
        Tt(Lt);
        break;
      case 10:
        Ma(e.type);
        break;
      case 22:
      case 23:
        je(e), Vi(), t !== null && Tt(Nl);
        break;
      case 24:
        Ma(Yt);
    }
  }
  function ru(t, e) {
    try {
      var a = e.updateQueue, l = a !== null ? a.lastEffect : null;
      if (l !== null) {
        var n = l.next;
        a = n;
        do {
          if ((a.tag & t) === t) {
            l = void 0;
            var u = a.create, c = a.inst;
            l = u(), c.destroy = l;
          }
          a = a.next;
        } while (a !== n);
      }
    } catch (i) {
      vt(e, e.return, i);
    }
  }
  function tl(t, e, a) {
    try {
      var l = e.updateQueue, n = l !== null ? l.lastEffect : null;
      if (n !== null) {
        var u = n.next;
        l = u;
        do {
          if ((l.tag & t) === t) {
            var c = l.inst, i = c.destroy;
            if (i !== void 0) {
              c.destroy = void 0, n = e;
              var s = a, y = i;
              try {
                y();
              } catch (A) {
                vt(n, s, A);
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (A) {
      vt(e, e.return, A);
    }
  }
  function gf(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var a = t.stateNode;
      try {
        cr(e, a);
      } catch (l) {
        vt(t, t.return, l);
      }
    }
  }
  function Sf(t, e, a) {
    a.props = Hl(t.type, t.memoizedProps), a.state = t.memoizedState;
    try {
      a.componentWillUnmount();
    } catch (l) {
      vt(t, e, l);
    }
  }
  function fu(t, e) {
    try {
      var a = t.ref;
      if (a !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var l = t.stateNode;
            break;
          case 30:
            l = t.stateNode;
            break;
          default:
            l = t.stateNode;
        }
        typeof a == "function" ? t.refCleanup = a(l) : a.current = l;
      }
    } catch (n) {
      vt(t, e, n);
    }
  }
  function ha(t, e) {
    var a = t.ref, l = t.refCleanup;
    if (a !== null) if (typeof l == "function") try {
      l();
    } catch (n) {
      vt(t, e, n);
    } finally {
      t.refCleanup = null, t = t.alternate, t != null && (t.refCleanup = null);
    }
    else if (typeof a == "function") try {
      a(null);
    } catch (n) {
      vt(t, e, n);
    }
    else a.current = null;
  }
  function pf(t) {
    var e = t.type, a = t.memoizedProps, l = t.stateNode;
    try {
      t: switch (e) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          a.autoFocus && l.focus();
          break t;
        case "img":
          a.src ? l.src = a.src : a.srcSet && (l.srcset = a.srcSet);
      }
    } catch (n) {
      vt(t, t.return, n);
    }
  }
  function po(t, e, a) {
    try {
      var l = t.stateNode;
      Nh(l, t.type, a, e), l[ie] = e;
    } catch (n) {
      vt(t, t.return, n);
    }
  }
  function bf(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 26 || t.tag === 27 && il(t.type) || t.tag === 4;
  }
  function bo(t) {
    t: for (; ; ) {
      for (; t.sibling === null; ) {
        if (t.return === null || bf(t.return)) return null;
        t = t.return;
      }
      for (t.sibling.return = t.return, t = t.sibling; t.tag !== 5 && t.tag !== 6 && t.tag !== 18; ) {
        if (t.tag === 27 && il(t.type) || t.flags & 2 || t.child === null || t.tag === 4) continue t;
        t.child.return = t, t = t.child;
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function Ao(t, e, a) {
    var l = t.tag;
    if (l === 5 || l === 6) t = t.stateNode, e ? (a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a).insertBefore(t, e) : (e = a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a, e.appendChild(t), a = a._reactRootContainer, a != null || e.onclick !== null || (e.onclick = Dt));
    else if (l !== 4 && (l === 27 && il(t.type) && (a = t.stateNode, e = null), t = t.child, t !== null)) for (Ao(t, e, a), t = t.sibling; t !== null; ) Ao(t, e, a), t = t.sibling;
  }
  function Oc(t, e, a) {
    var l = t.tag;
    if (l === 5 || l === 6) t = t.stateNode, e ? a.insertBefore(t, e) : a.appendChild(t);
    else if (l !== 4 && (l === 27 && il(t.type) && (a = t.stateNode), t = t.child, t !== null)) for (Oc(t, e, a), t = t.sibling; t !== null; ) Oc(t, e, a), t = t.sibling;
  }
  function Af(t) {
    var e = t.stateNode, a = t.memoizedProps;
    try {
      for (var l = t.type, n = e.attributes; n.length; ) e.removeAttributeNode(n[0]);
      le(e, l, a), e[wt] = t, e[ie] = a;
    } catch (u) {
      vt(t, t.return, u);
    }
  }
  var _a = false, Zt = false, Oo = false, Of = typeof WeakSet == "function" ? WeakSet : Set, $t = null;
  function sh(t, e) {
    if (t = t.containerInfo, Xo = Xc, t = Us(t), hi(t)) {
      if ("selectionStart" in t) var a = { start: t.selectionStart, end: t.selectionEnd };
      else t: {
        a = (a = t.ownerDocument) && a.defaultView || window;
        var l = a.getSelection && a.getSelection();
        if (l && l.rangeCount !== 0) {
          a = l.anchorNode;
          var n = l.anchorOffset, u = l.focusNode;
          l = l.focusOffset;
          try {
            a.nodeType, u.nodeType;
          } catch {
            a = null;
            break t;
          }
          var c = 0, i = -1, s = -1, y = 0, A = 0, E = t, S = null;
          e: for (; ; ) {
            for (var p; E !== a || n !== 0 && E.nodeType !== 3 || (i = c + n), E !== u || l !== 0 && E.nodeType !== 3 || (s = c + l), E.nodeType === 3 && (c += E.nodeValue.length), (p = E.firstChild) !== null; ) S = E, E = p;
            for (; ; ) {
              if (E === t) break e;
              if (S === a && ++y === n && (i = c), S === u && ++A === l && (s = c), (p = E.nextSibling) !== null) break;
              E = S, S = E.parentNode;
            }
            E = p;
          }
          a = i === -1 || s === -1 ? null : { start: i, end: s };
        } else a = null;
      }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Zo = { focusedElem: t, selectionRange: a }, Xc = false, $t = e; $t !== null; ) if (e = $t, t = e.child, (e.subtreeFlags & 1028) !== 0 && t !== null) t.return = e, $t = t;
    else for (; $t !== null; ) {
      switch (e = $t, u = e.alternate, t = e.flags, e.tag) {
        case 0:
          if ((t & 4) !== 0 && (t = e.updateQueue, t = t !== null ? t.events : null, t !== null)) for (a = 0; a < t.length; a++) n = t[a], n.ref.impl = n.nextImpl;
          break;
        case 11:
        case 15:
          break;
        case 1:
          if ((t & 1024) !== 0 && u !== null) {
            t = void 0, a = e, n = u.memoizedProps, u = u.memoizedState, l = a.stateNode;
            try {
              var R = Hl(a.type, n);
              t = l.getSnapshotBeforeUpdate(R, u), l.__reactInternalSnapshotBeforeUpdate = t;
            } catch (X) {
              vt(a, a.return, X);
            }
          }
          break;
        case 3:
          if ((t & 1024) !== 0) {
            if (t = e.stateNode.containerInfo, a = t.nodeType, a === 9) Ko(t);
            else if (a === 1) switch (t.nodeName) {
              case "HEAD":
              case "HTML":
              case "BODY":
                Ko(t);
                break;
              default:
                t.textContent = "";
            }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        default:
          if ((t & 1024) !== 0) throw Error(d(163));
      }
      if (t = e.sibling, t !== null) {
        t.return = e.return, $t = t;
        break;
      }
      $t = e.return;
    }
  }
  function Mf(t, e, a) {
    var l = a.flags;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        Na(t, a), l & 4 && ru(5, a);
        break;
      case 1:
        if (Na(t, a), l & 4) if (t = a.stateNode, e === null) try {
          t.componentDidMount();
        } catch (c) {
          vt(a, a.return, c);
        }
        else {
          var n = Hl(a.type, e.memoizedProps);
          e = e.memoizedState;
          try {
            t.componentDidUpdate(n, e, t.__reactInternalSnapshotBeforeUpdate);
          } catch (c) {
            vt(a, a.return, c);
          }
        }
        l & 64 && gf(a), l & 512 && fu(a, a.return);
        break;
      case 3:
        if (Na(t, a), l & 64 && (t = a.updateQueue, t !== null)) {
          if (e = null, a.child !== null) switch (a.child.tag) {
            case 27:
            case 5:
              e = a.child.stateNode;
              break;
            case 1:
              e = a.child.stateNode;
          }
          try {
            cr(t, e);
          } catch (c) {
            vt(a, a.return, c);
          }
        }
        break;
      case 27:
        e === null && l & 4 && Af(a);
      case 26:
      case 5:
        Na(t, a), e === null && l & 4 && pf(a), l & 512 && fu(a, a.return);
        break;
      case 12:
        Na(t, a);
        break;
      case 31:
        Na(t, a), l & 4 && Ef(t, a);
        break;
      case 13:
        Na(t, a), l & 4 && zf(t, a), l & 64 && (t = a.memoizedState, t !== null && (t = t.dehydrated, t !== null && (a = Sh.bind(null, a), qh(t, a))));
        break;
      case 22:
        if (l = a.memoizedState !== null || _a, !l) {
          e = e !== null && e.memoizedState !== null || Zt, n = _a;
          var u = Zt;
          _a = l, (Zt = e) && !u ? xa(t, a, (a.subtreeFlags & 8772) !== 0) : Na(t, a), _a = n, Zt = u;
        }
        break;
      case 30:
        break;
      default:
        Na(t, a);
    }
  }
  function Df(t) {
    var e = t.alternate;
    e !== null && (t.alternate = null, Df(e)), t.child = null, t.deletions = null, t.sibling = null, t.tag === 5 && (e = t.stateNode, e !== null && Gn(e)), t.stateNode = null, t.return = null, t.dependencies = null, t.memoizedProps = null, t.memoizedState = null, t.pendingProps = null, t.stateNode = null, t.updateQueue = null;
  }
  var Ct = null, pe = false;
  function Ca(t, e, a) {
    for (a = a.child; a !== null; ) Tf(t, e, a), a = a.sibling;
  }
  function Tf(t, e, a) {
    if (ht && typeof ht.onCommitFiberUnmount == "function") try {
      ht.onCommitFiberUnmount(Ke, a);
    } catch {
    }
    switch (a.tag) {
      case 26:
        Zt || ha(a, e), Ca(t, e, a), a.memoizedState ? a.memoizedState.count-- : a.stateNode && (a = a.stateNode, a.parentNode.removeChild(a));
        break;
      case 27:
        Zt || ha(a, e);
        var l = Ct, n = pe;
        il(a.type) && (Ct = a.stateNode, pe = false), Ca(t, e, a), bu(a.stateNode), Ct = l, pe = n;
        break;
      case 5:
        Zt || ha(a, e);
      case 6:
        if (l = Ct, n = pe, Ct = null, Ca(t, e, a), Ct = l, pe = n, Ct !== null) if (pe) try {
          (Ct.nodeType === 9 ? Ct.body : Ct.nodeName === "HTML" ? Ct.ownerDocument.body : Ct).removeChild(a.stateNode);
        } catch (u) {
          vt(a, e, u);
        }
        else try {
          Ct.removeChild(a.stateNode);
        } catch (u) {
          vt(a, e, u);
        }
        break;
      case 18:
        Ct !== null && (pe ? (t = Ct, gd(t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t, a.stateNode), zn(t)) : gd(Ct, a.stateNode));
        break;
      case 4:
        l = Ct, n = pe, Ct = a.stateNode.containerInfo, pe = true, Ca(t, e, a), Ct = l, pe = n;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        tl(2, a, e), Zt || tl(4, a, e), Ca(t, e, a);
        break;
      case 1:
        Zt || (ha(a, e), l = a.stateNode, typeof l.componentWillUnmount == "function" && Sf(a, e, l)), Ca(t, e, a);
        break;
      case 21:
        Ca(t, e, a);
        break;
      case 22:
        Zt = (l = Zt) || a.memoizedState !== null, Ca(t, e, a), Zt = l;
        break;
      default:
        Ca(t, e, a);
    }
  }
  function Ef(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null))) {
      t = t.dehydrated;
      try {
        zn(t);
      } catch (a) {
        vt(e, e.return, a);
      }
    }
  }
  function zf(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null && (t = t.dehydrated, t !== null)))) try {
      zn(t);
    } catch (a) {
      vt(e, e.return, a);
    }
  }
  function rh(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return e === null && (e = t.stateNode = new Of()), e;
      case 22:
        return t = t.stateNode, e = t._retryCache, e === null && (e = t._retryCache = new Of()), e;
      default:
        throw Error(d(435, t.tag));
    }
  }
  function Mc(t, e) {
    var a = rh(t);
    e.forEach(function(l) {
      if (!a.has(l)) {
        a.add(l);
        var n = ph.bind(null, t, l);
        l.then(n, n);
      }
    });
  }
  function be(t, e) {
    var a = e.deletions;
    if (a !== null) for (var l = 0; l < a.length; l++) {
      var n = a[l], u = t, c = e, i = c;
      t: for (; i !== null; ) {
        switch (i.tag) {
          case 27:
            if (il(i.type)) {
              Ct = i.stateNode, pe = false;
              break t;
            }
            break;
          case 5:
            Ct = i.stateNode, pe = false;
            break t;
          case 3:
          case 4:
            Ct = i.stateNode.containerInfo, pe = true;
            break t;
        }
        i = i.return;
      }
      if (Ct === null) throw Error(d(160));
      Tf(u, c, n), Ct = null, pe = false, u = n.alternate, u !== null && (u.return = null), n.return = null;
    }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null; ) _f(e, t), e = e.sibling;
  }
  var Pe = null;
  function _f(t, e) {
    var a = t.alternate, l = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        be(e, t), Ae(t), l & 4 && (tl(3, t, t.return), ru(3, t), tl(5, t, t.return));
        break;
      case 1:
        be(e, t), Ae(t), l & 512 && (Zt || a === null || ha(a, a.return)), l & 64 && _a && (t = t.updateQueue, t !== null && (l = t.callbacks, l !== null && (a = t.shared.hiddenCallbacks, t.shared.hiddenCallbacks = a === null ? l : a.concat(l))));
        break;
      case 26:
        var n = Pe;
        if (be(e, t), Ae(t), l & 512 && (Zt || a === null || ha(a, a.return)), l & 4) {
          var u = a !== null ? a.memoizedState : null;
          if (l = t.memoizedState, a === null) if (l === null) if (t.stateNode === null) {
            t: {
              l = t.type, a = t.memoizedProps, n = n.ownerDocument || n;
              e: switch (l) {
                case "title":
                  u = n.getElementsByTagName("title")[0], (!u || u[pl] || u[wt] || u.namespaceURI === "http://www.w3.org/2000/svg" || u.hasAttribute("itemprop")) && (u = n.createElement(l), n.head.insertBefore(u, n.querySelector("head > title"))), le(u, l, a), u[wt] = t, Gt(u), l = u;
                  break t;
                case "link":
                  var c = _d("link", "href", n).get(l + (a.href || ""));
                  if (c) {
                    for (var i = 0; i < c.length; i++) if (u = c[i], u.getAttribute("href") === (a.href == null || a.href === "" ? null : a.href) && u.getAttribute("rel") === (a.rel == null ? null : a.rel) && u.getAttribute("title") === (a.title == null ? null : a.title) && u.getAttribute("crossorigin") === (a.crossOrigin == null ? null : a.crossOrigin)) {
                      c.splice(i, 1);
                      break e;
                    }
                  }
                  u = n.createElement(l), le(u, l, a), n.head.appendChild(u);
                  break;
                case "meta":
                  if (c = _d("meta", "content", n).get(l + (a.content || ""))) {
                    for (i = 0; i < c.length; i++) if (u = c[i], u.getAttribute("content") === (a.content == null ? null : "" + a.content) && u.getAttribute("name") === (a.name == null ? null : a.name) && u.getAttribute("property") === (a.property == null ? null : a.property) && u.getAttribute("http-equiv") === (a.httpEquiv == null ? null : a.httpEquiv) && u.getAttribute("charset") === (a.charSet == null ? null : a.charSet)) {
                      c.splice(i, 1);
                      break e;
                    }
                  }
                  u = n.createElement(l), le(u, l, a), n.head.appendChild(u);
                  break;
                default:
                  throw Error(d(468, l));
              }
              u[wt] = t, Gt(u), l = u;
            }
            t.stateNode = l;
          } else Cd(n, t.type, t.stateNode);
          else t.stateNode = zd(n, l, t.memoizedProps);
          else u !== l ? (u === null ? a.stateNode !== null && (a = a.stateNode, a.parentNode.removeChild(a)) : u.count--, l === null ? Cd(n, t.type, t.stateNode) : zd(n, l, t.memoizedProps)) : l === null && t.stateNode !== null && po(t, t.memoizedProps, a.memoizedProps);
        }
        break;
      case 27:
        be(e, t), Ae(t), l & 512 && (Zt || a === null || ha(a, a.return)), a !== null && l & 4 && po(t, t.memoizedProps, a.memoizedProps);
        break;
      case 5:
        if (be(e, t), Ae(t), l & 512 && (Zt || a === null || ha(a, a.return)), t.flags & 32) {
          n = t.stateNode;
          try {
            w(n, "");
          } catch (R) {
            vt(t, t.return, R);
          }
        }
        l & 4 && t.stateNode != null && (n = t.memoizedProps, po(t, n, a !== null ? a.memoizedProps : n)), l & 1024 && (Oo = true);
        break;
      case 6:
        if (be(e, t), Ae(t), l & 4) {
          if (t.stateNode === null) throw Error(d(162));
          l = t.memoizedProps, a = t.stateNode;
          try {
            a.nodeValue = l;
          } catch (R) {
            vt(t, t.return, R);
          }
        }
        break;
      case 3:
        if (Gc = null, n = Pe, Pe = Rc(e.containerInfo), be(e, t), Pe = n, Ae(t), l & 4 && a !== null && a.memoizedState.isDehydrated) try {
          zn(e.containerInfo);
        } catch (R) {
          vt(t, t.return, R);
        }
        Oo && (Oo = false, Cf(t));
        break;
      case 4:
        l = Pe, Pe = Rc(t.stateNode.containerInfo), be(e, t), Ae(t), Pe = l;
        break;
      case 12:
        be(e, t), Ae(t);
        break;
      case 31:
        be(e, t), Ae(t), l & 4 && (l = t.updateQueue, l !== null && (t.updateQueue = null, Mc(t, l)));
        break;
      case 13:
        be(e, t), Ae(t), t.child.flags & 8192 && t.memoizedState !== null != (a !== null && a.memoizedState !== null) && (Tc = ce()), l & 4 && (l = t.updateQueue, l !== null && (t.updateQueue = null, Mc(t, l)));
        break;
      case 22:
        n = t.memoizedState !== null;
        var s = a !== null && a.memoizedState !== null, y = _a, A = Zt;
        if (_a = y || n, Zt = A || s, be(e, t), Zt = A, _a = y, Ae(t), l & 8192) t: for (e = t.stateNode, e._visibility = n ? e._visibility & -2 : e._visibility | 1, n && (a === null || s || _a || Zt || Ll(t)), a = null, e = t; ; ) {
          if (e.tag === 5 || e.tag === 26) {
            if (a === null) {
              s = a = e;
              try {
                if (u = s.stateNode, n) c = u.style, typeof c.setProperty == "function" ? c.setProperty("display", "none", "important") : c.display = "none";
                else {
                  i = s.stateNode;
                  var E = s.memoizedProps.style, S = E != null && E.hasOwnProperty("display") ? E.display : null;
                  i.style.display = S == null || typeof S == "boolean" ? "" : ("" + S).trim();
                }
              } catch (R) {
                vt(s, s.return, R);
              }
            }
          } else if (e.tag === 6) {
            if (a === null) {
              s = e;
              try {
                s.stateNode.nodeValue = n ? "" : s.memoizedProps;
              } catch (R) {
                vt(s, s.return, R);
              }
            }
          } else if (e.tag === 18) {
            if (a === null) {
              s = e;
              try {
                var p = s.stateNode;
                n ? Sd(p, true) : Sd(s.stateNode, false);
              } catch (R) {
                vt(s, s.return, R);
              }
            }
          } else if ((e.tag !== 22 && e.tag !== 23 || e.memoizedState === null || e === t) && e.child !== null) {
            e.child.return = e, e = e.child;
            continue;
          }
          if (e === t) break t;
          for (; e.sibling === null; ) {
            if (e.return === null || e.return === t) break t;
            a === e && (a = null), e = e.return;
          }
          a === e && (a = null), e.sibling.return = e.return, e = e.sibling;
        }
        l & 4 && (l = t.updateQueue, l !== null && (a = l.retryQueue, a !== null && (l.retryQueue = null, Mc(t, a))));
        break;
      case 19:
        be(e, t), Ae(t), l & 4 && (l = t.updateQueue, l !== null && (t.updateQueue = null, Mc(t, l)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        be(e, t), Ae(t);
    }
  }
  function Ae(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var a, l = t.return; l !== null; ) {
          if (bf(l)) {
            a = l;
            break;
          }
          l = l.return;
        }
        if (a == null) throw Error(d(160));
        switch (a.tag) {
          case 27:
            var n = a.stateNode, u = bo(t);
            Oc(t, u, n);
            break;
          case 5:
            var c = a.stateNode;
            a.flags & 32 && (w(c, ""), a.flags &= -33);
            var i = bo(t);
            Oc(t, i, c);
            break;
          case 3:
          case 4:
            var s = a.stateNode.containerInfo, y = bo(t);
            Ao(t, y, s);
            break;
          default:
            throw Error(d(161));
        }
      } catch (A) {
        vt(t, t.return, A);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Cf(t) {
    if (t.subtreeFlags & 1024) for (t = t.child; t !== null; ) {
      var e = t;
      Cf(e), e.tag === 5 && e.flags & 1024 && e.stateNode.reset(), t = t.sibling;
    }
  }
  function Na(t, e) {
    if (e.subtreeFlags & 8772) for (e = e.child; e !== null; ) Mf(t, e.alternate, e), e = e.sibling;
  }
  function Ll(t) {
    for (t = t.child; t !== null; ) {
      var e = t;
      switch (e.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          tl(4, e, e.return), Ll(e);
          break;
        case 1:
          ha(e, e.return);
          var a = e.stateNode;
          typeof a.componentWillUnmount == "function" && Sf(e, e.return, a), Ll(e);
          break;
        case 27:
          bu(e.stateNode);
        case 26:
        case 5:
          ha(e, e.return), Ll(e);
          break;
        case 22:
          e.memoizedState === null && Ll(e);
          break;
        case 30:
          Ll(e);
          break;
        default:
          Ll(e);
      }
      t = t.sibling;
    }
  }
  function xa(t, e, a) {
    for (a = a && (e.subtreeFlags & 8772) !== 0, e = e.child; e !== null; ) {
      var l = e.alternate, n = t, u = e, c = u.flags;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          xa(n, u, a), ru(4, u);
          break;
        case 1:
          if (xa(n, u, a), l = u, n = l.stateNode, typeof n.componentDidMount == "function") try {
            n.componentDidMount();
          } catch (y) {
            vt(l, l.return, y);
          }
          if (l = u, n = l.updateQueue, n !== null) {
            var i = l.stateNode;
            try {
              var s = n.shared.hiddenCallbacks;
              if (s !== null) for (n.shared.hiddenCallbacks = null, n = 0; n < s.length; n++) ur(s[n], i);
            } catch (y) {
              vt(l, l.return, y);
            }
          }
          a && c & 64 && gf(u), fu(u, u.return);
          break;
        case 27:
          Af(u);
        case 26:
        case 5:
          xa(n, u, a), a && l === null && c & 4 && pf(u), fu(u, u.return);
          break;
        case 12:
          xa(n, u, a);
          break;
        case 31:
          xa(n, u, a), a && c & 4 && Ef(n, u);
          break;
        case 13:
          xa(n, u, a), a && c & 4 && zf(n, u);
          break;
        case 22:
          u.memoizedState === null && xa(n, u, a), fu(u, u.return);
          break;
        case 30:
          break;
        default:
          xa(n, u, a);
      }
      e = e.sibling;
    }
  }
  function Mo(t, e) {
    var a = null;
    t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), t = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (t = e.memoizedState.cachePool.pool), t !== a && (t != null && t.refCount++, a != null && Wn(a));
  }
  function Do(t, e) {
    t = null, e.alternate !== null && (t = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== t && (e.refCount++, t != null && Wn(t));
  }
  function ta(t, e, a, l) {
    if (e.subtreeFlags & 10256) for (e = e.child; e !== null; ) Nf(t, e, a, l), e = e.sibling;
  }
  function Nf(t, e, a, l) {
    var n = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        ta(t, e, a, l), n & 2048 && ru(9, e);
        break;
      case 1:
        ta(t, e, a, l);
        break;
      case 3:
        ta(t, e, a, l), n & 2048 && (t = null, e.alternate !== null && (t = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== t && (e.refCount++, t != null && Wn(t)));
        break;
      case 12:
        if (n & 2048) {
          ta(t, e, a, l), t = e.stateNode;
          try {
            var u = e.memoizedProps, c = u.id, i = u.onPostCommit;
            typeof i == "function" && i(c, e.alternate === null ? "mount" : "update", t.passiveEffectDuration, -0);
          } catch (s) {
            vt(e, e.return, s);
          }
        } else ta(t, e, a, l);
        break;
      case 31:
        ta(t, e, a, l);
        break;
      case 13:
        ta(t, e, a, l);
        break;
      case 23:
        break;
      case 22:
        u = e.stateNode, c = e.alternate, e.memoizedState !== null ? u._visibility & 2 ? ta(t, e, a, l) : du(t, e) : u._visibility & 2 ? ta(t, e, a, l) : (u._visibility |= 2, vn(t, e, a, l, (e.subtreeFlags & 10256) !== 0 || false)), n & 2048 && Mo(c, e);
        break;
      case 24:
        ta(t, e, a, l), n & 2048 && Do(e.alternate, e);
        break;
      default:
        ta(t, e, a, l);
    }
  }
  function vn(t, e, a, l, n) {
    for (n = n && ((e.subtreeFlags & 10256) !== 0 || false), e = e.child; e !== null; ) {
      var u = t, c = e, i = a, s = l, y = c.flags;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          vn(u, c, i, s, n), ru(8, c);
          break;
        case 23:
          break;
        case 22:
          var A = c.stateNode;
          c.memoizedState !== null ? A._visibility & 2 ? vn(u, c, i, s, n) : du(u, c) : (A._visibility |= 2, vn(u, c, i, s, n)), n && y & 2048 && Mo(c.alternate, c);
          break;
        case 24:
          vn(u, c, i, s, n), n && y & 2048 && Do(c.alternate, c);
          break;
        default:
          vn(u, c, i, s, n);
      }
      e = e.sibling;
    }
  }
  function du(t, e) {
    if (e.subtreeFlags & 10256) for (e = e.child; e !== null; ) {
      var a = t, l = e, n = l.flags;
      switch (l.tag) {
        case 22:
          du(a, l), n & 2048 && Mo(l.alternate, l);
          break;
        case 24:
          du(a, l), n & 2048 && Do(l.alternate, l);
          break;
        default:
          du(a, l);
      }
      e = e.sibling;
    }
  }
  var mu = 8192;
  function gn(t, e, a) {
    if (t.subtreeFlags & mu) for (t = t.child; t !== null; ) xf(t, e, a), t = t.sibling;
  }
  function xf(t, e, a) {
    switch (t.tag) {
      case 26:
        gn(t, e, a), t.flags & mu && t.memoizedState !== null && $h(a, Pe, t.memoizedState, t.memoizedProps);
        break;
      case 5:
        gn(t, e, a);
        break;
      case 3:
      case 4:
        var l = Pe;
        Pe = Rc(t.stateNode.containerInfo), gn(t, e, a), Pe = l;
        break;
      case 22:
        t.memoizedState === null && (l = t.alternate, l !== null && l.memoizedState !== null ? (l = mu, mu = 16777216, gn(t, e, a), mu = l) : gn(t, e, a));
        break;
      default:
        gn(t, e, a);
    }
  }
  function jf(t) {
    var e = t.alternate;
    if (e !== null && (t = e.child, t !== null)) {
      e.child = null;
      do
        e = t.sibling, t.sibling = null, t = e;
      while (t !== null);
    }
  }
  function hu(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null) for (var a = 0; a < e.length; a++) {
        var l = e[a];
        $t = l, Bf(l, t);
      }
      jf(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) Uf(t), t = t.sibling;
  }
  function Uf(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        hu(t), t.flags & 2048 && tl(9, t, t.return);
        break;
      case 3:
        hu(t);
        break;
      case 12:
        hu(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13) ? (e._visibility &= -3, Dc(t)) : hu(t);
        break;
      default:
        hu(t);
    }
  }
  function Dc(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null) for (var a = 0; a < e.length; a++) {
        var l = e[a];
        $t = l, Bf(l, t);
      }
      jf(t);
    }
    for (t = t.child; t !== null; ) {
      switch (e = t, e.tag) {
        case 0:
        case 11:
        case 15:
          tl(8, e, e.return), Dc(e);
          break;
        case 22:
          a = e.stateNode, a._visibility & 2 && (a._visibility &= -3, Dc(e));
          break;
        default:
          Dc(e);
      }
      t = t.sibling;
    }
  }
  function Bf(t, e) {
    for (; $t !== null; ) {
      var a = $t;
      switch (a.tag) {
        case 0:
        case 11:
        case 15:
          tl(8, a, e);
          break;
        case 23:
        case 22:
          if (a.memoizedState !== null && a.memoizedState.cachePool !== null) {
            var l = a.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          Wn(a.memoizedState.cache);
      }
      if (l = a.child, l !== null) l.return = a, $t = l;
      else t: for (a = t; $t !== null; ) {
        l = $t;
        var n = l.sibling, u = l.return;
        if (Df(l), l === a) {
          $t = null;
          break t;
        }
        if (n !== null) {
          n.return = u, $t = n;
          break t;
        }
        $t = u;
      }
    }
  }
  var fh = { getCacheForType: function(t) {
    var e = ee(Yt), a = e.data.get(t);
    return a === void 0 && (a = t(), e.data.set(t, a)), a;
  }, cacheSignal: function() {
    return ee(Yt).controller.signal;
  } }, dh = typeof WeakMap == "function" ? WeakMap : Map, dt = 0, Ot = null, I = null, at = 0, yt = 0, Ue = null, el = false, Sn = false, To = false, ja = 0, Ut = 0, al = 0, Rl = 0, Eo = 0, Be = 0, pn = 0, yu = null, Oe = null, zo = false, Tc = 0, Hf = 0, Ec = 1 / 0, zc = null, ll = null, Kt = 0, nl = null, bn = null, Ua = 0, _o = 0, Co = null, Lf = null, vu = 0, No = null;
  function He() {
    return (dt & 2) !== 0 && at !== 0 ? at & -at : b.T !== null ? Lo() : Uu();
  }
  function Rf() {
    if (Be === 0) if ((at & 536870912) === 0 || ct) {
      var t = Sl;
      Sl <<= 1, (Sl & 3932160) === 0 && (Sl = 262144), Be = t;
    } else Be = 536870912;
    return t = xe.current, t !== null && (t.flags |= 32), Be;
  }
  function Me(t, e, a) {
    (t === Ot && (yt === 2 || yt === 9) || t.cancelPendingCommit !== null) && (An(t, 0), ul(t, at, Be, false)), ke(t, a), ((dt & 2) === 0 || t !== Ot) && (t === Ot && ((dt & 2) === 0 && (Rl |= a), Ut === 4 && ul(t, at, Be, false)), ya(t));
  }
  function qf(t, e, a) {
    if ((dt & 6) !== 0) throw Error(d(327));
    var l = !a && (e & 127) === 0 && (e & t.expiredLanes) === 0 || qa(t, e), n = l ? yh(t, e) : jo(t, e, true), u = l;
    do {
      if (n === 0) {
        Sn && !l && ul(t, e, 0, false);
        break;
      } else {
        if (a = t.current.alternate, u && !mh(a)) {
          n = jo(t, e, false), u = false;
          continue;
        }
        if (n === 2) {
          if (u = e, t.errorRecoveryDisabledLanes & u) var c = 0;
          else c = t.pendingLanes & -536870913, c = c !== 0 ? c : c & 536870912 ? 536870912 : 0;
          if (c !== 0) {
            e = c;
            t: {
              var i = t;
              n = yu;
              var s = i.current.memoizedState.isDehydrated;
              if (s && (An(i, c).flags |= 256), c = jo(i, c, false), c !== 2) {
                if (To && !s) {
                  i.errorRecoveryDisabledLanes |= u, Rl |= u, n = 4;
                  break t;
                }
                u = Oe, Oe = n, u !== null && (Oe === null ? Oe = u : Oe.push.apply(Oe, u));
              }
              n = c;
            }
            if (u = false, n !== 2) continue;
          }
        }
        if (n === 1) {
          An(t, 0), ul(t, e, 0, true);
          break;
        }
        t: {
          switch (l = t, u = n, u) {
            case 0:
            case 1:
              throw Error(d(345));
            case 4:
              if ((e & 4194048) !== e) break;
            case 6:
              ul(l, e, Be, !el);
              break t;
            case 2:
              Oe = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(d(329));
          }
          if ((e & 62914560) === e && (n = Tc + 300 - ce(), 10 < n)) {
            if (ul(l, e, Be, !el), Fe(l, 0, true) !== 0) break t;
            Ua = e, l.timeoutHandle = yd(Gf.bind(null, l, a, Oe, zc, zo, e, Be, Rl, pn, el, u, "Throttled", -0, 0), n);
            break t;
          }
          Gf(l, a, Oe, zc, zo, e, Be, Rl, pn, el, u, null, -0, 0);
        }
      }
      break;
    } while (true);
    ya(t);
  }
  function Gf(t, e, a, l, n, u, c, i, s, y, A, E, S, p) {
    if (t.timeoutHandle = -1, E = e.subtreeFlags, E & 8192 || (E & 16785408) === 16785408) {
      E = { stylesheets: null, count: 0, imgCount: 0, imgBytes: 0, suspenseyImages: [], waitingForImages: true, waitingForViewTransition: false, unsuspend: Dt }, xf(e, u, E);
      var R = (u & 62914560) === u ? Tc - ce() : (u & 4194048) === u ? Hf - ce() : 0;
      if (R = Wh(E, R), R !== null) {
        Ua = u, t.cancelPendingCommit = R(Kf.bind(null, t, e, u, a, l, n, c, i, s, A, E, null, S, p)), ul(t, u, c, !y);
        return;
      }
    }
    Kf(t, e, u, a, l, n, c, i, s);
  }
  function mh(t) {
    for (var e = t; ; ) {
      var a = e.tag;
      if ((a === 0 || a === 11 || a === 15) && e.flags & 16384 && (a = e.updateQueue, a !== null && (a = a.stores, a !== null))) for (var l = 0; l < a.length; l++) {
        var n = a[l], u = n.getSnapshot;
        n = n.value;
        try {
          if (!Ce(u(), n)) return false;
        } catch {
          return false;
        }
      }
      if (a = e.child, e.subtreeFlags & 16384 && a !== null) a.return = e, e = a;
      else {
        if (e === t) break;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) return true;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    }
    return true;
  }
  function ul(t, e, a, l) {
    e &= ~Eo, e &= ~Rl, t.suspendedLanes |= e, t.pingedLanes &= ~e, l && (t.warmLanes |= e), l = t.expirationTimes;
    for (var n = e; 0 < n; ) {
      var u = 31 - Pt(n), c = 1 << u;
      l[u] = -1, n &= ~c;
    }
    a !== 0 && sa(t, a, e);
  }
  function _c() {
    return (dt & 6) === 0 ? (gu(0), false) : true;
  }
  function xo() {
    if (I !== null) {
      if (yt === 0) var t = I.return;
      else t = I, Oa = _l = null, Ji(t), fn = null, Pn = 0, t = I;
      for (; t !== null; ) vf(t.alternate, t), t = t.return;
      I = null;
    }
  }
  function An(t, e) {
    var a = t.timeoutHandle;
    a !== -1 && (t.timeoutHandle = -1, Uh(a)), a = t.cancelPendingCommit, a !== null && (t.cancelPendingCommit = null, a()), Ua = 0, xo(), Ot = t, I = a = ba(t.current, null), at = e, yt = 0, Ue = null, el = false, Sn = qa(t, e), To = false, pn = Be = Eo = Rl = al = Ut = 0, Oe = yu = null, zo = false, (e & 8) !== 0 && (e |= e & 32);
    var l = t.entangledLanes;
    if (l !== 0) for (t = t.entanglements, l &= e; 0 < l; ) {
      var n = 31 - Pt(l), u = 1 << n;
      e |= t[n], l &= ~u;
    }
    return ja = e, ku(), a;
  }
  function Vf(t, e) {
    J = null, b.H = iu, e === rn || e === lc ? (e = er(), yt = 3) : e === Bi ? (e = er(), yt = 4) : yt = e === oo ? 8 : e !== null && typeof e == "object" && typeof e.then == "function" ? 6 : 1, Ue = e, I === null && (Ut = 1, gc(t, qe(e, t.current)));
  }
  function Yf() {
    var t = xe.current;
    return t === null ? true : (at & 4194048) === at ? Qe === null : (at & 62914560) === at || (at & 536870912) !== 0 ? t === Qe : false;
  }
  function Qf() {
    var t = b.H;
    return b.H = iu, t === null ? iu : t;
  }
  function Xf() {
    var t = b.A;
    return b.A = fh, t;
  }
  function Cc() {
    Ut = 4, el || (at & 4194048) !== at && xe.current !== null || (Sn = true), (al & 134217727) === 0 && (Rl & 134217727) === 0 || Ot === null || ul(Ot, at, Be, false);
  }
  function jo(t, e, a) {
    var l = dt;
    dt |= 2;
    var n = Qf(), u = Xf();
    (Ot !== t || at !== e) && (zc = null, An(t, e)), e = false;
    var c = Ut;
    t: do
      try {
        if (yt !== 0 && I !== null) {
          var i = I, s = Ue;
          switch (yt) {
            case 8:
              xo(), c = 6;
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              xe.current === null && (e = true);
              var y = yt;
              if (yt = 0, Ue = null, On(t, i, s, y), a && Sn) {
                c = 0;
                break t;
              }
              break;
            default:
              y = yt, yt = 0, Ue = null, On(t, i, s, y);
          }
        }
        hh(), c = Ut;
        break;
      } catch (A) {
        Vf(t, A);
      }
    while (true);
    return e && t.shellSuspendCounter++, Oa = _l = null, dt = l, b.H = n, b.A = u, I === null && (Ot = null, at = 0, ku()), c;
  }
  function hh() {
    for (; I !== null; ) Zf(I);
  }
  function yh(t, e) {
    var a = dt;
    dt |= 2;
    var l = Qf(), n = Xf();
    Ot !== t || at !== e ? (zc = null, Ec = ce() + 500, An(t, e)) : Sn = qa(t, e);
    t: do
      try {
        if (yt !== 0 && I !== null) {
          e = I;
          var u = Ue;
          e: switch (yt) {
            case 1:
              yt = 0, Ue = null, On(t, e, u, 1);
              break;
            case 2:
            case 9:
              if (Ps(u)) {
                yt = 0, Ue = null, wf(e);
                break;
              }
              e = function() {
                yt !== 2 && yt !== 9 || Ot !== t || (yt = 7), ya(t);
              }, u.then(e, e);
              break t;
            case 3:
              yt = 7;
              break t;
            case 4:
              yt = 5;
              break t;
            case 7:
              Ps(u) ? (yt = 0, Ue = null, wf(e)) : (yt = 0, Ue = null, On(t, e, u, 7));
              break;
            case 5:
              var c = null;
              switch (I.tag) {
                case 26:
                  c = I.memoizedState;
                case 5:
                case 27:
                  var i = I;
                  if (c ? Nd(c) : i.stateNode.complete) {
                    yt = 0, Ue = null;
                    var s = i.sibling;
                    if (s !== null) I = s;
                    else {
                      var y = i.return;
                      y !== null ? (I = y, Nc(y)) : I = null;
                    }
                    break e;
                  }
              }
              yt = 0, Ue = null, On(t, e, u, 5);
              break;
            case 6:
              yt = 0, Ue = null, On(t, e, u, 6);
              break;
            case 8:
              xo(), Ut = 6;
              break t;
            default:
              throw Error(d(462));
          }
        }
        vh();
        break;
      } catch (A) {
        Vf(t, A);
      }
    while (true);
    return Oa = _l = null, b.H = l, b.A = n, dt = a, I !== null ? 0 : (Ot = null, at = 0, ku(), Ut);
  }
  function vh() {
    for (; I !== null && !ca(); ) Zf(I);
  }
  function Zf(t) {
    var e = hf(t.alternate, t, ja);
    t.memoizedProps = t.pendingProps, e === null ? Nc(t) : I = e;
  }
  function wf(t) {
    var e = t, a = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = of(a, e, e.pendingProps, e.type, void 0, at);
        break;
      case 11:
        e = of(a, e, e.pendingProps, e.type.render, e.ref, at);
        break;
      case 5:
        Ji(e);
      default:
        vf(a, e), e = I = Qs(e, ja), e = hf(a, e, ja);
    }
    t.memoizedProps = t.pendingProps, e === null ? Nc(t) : I = e;
  }
  function On(t, e, a, l) {
    Oa = _l = null, Ji(e), fn = null, Pn = 0;
    var n = e.return;
    try {
      if (nh(t, n, e, a, at)) {
        Ut = 1, gc(t, qe(a, t.current)), I = null;
        return;
      }
    } catch (u) {
      if (n !== null) throw I = n, u;
      Ut = 1, gc(t, qe(a, t.current)), I = null;
      return;
    }
    e.flags & 32768 ? (ct || l === 1 ? t = true : Sn || (at & 536870912) !== 0 ? t = false : (el = t = true, (l === 2 || l === 9 || l === 3 || l === 6) && (l = xe.current, l !== null && l.tag === 13 && (l.flags |= 16384))), Jf(e, t)) : Nc(e);
  }
  function Nc(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        Jf(e, el);
        return;
      }
      t = e.return;
      var a = ih(e.alternate, e, ja);
      if (a !== null) {
        I = a;
        return;
      }
      if (e = e.sibling, e !== null) {
        I = e;
        return;
      }
      I = e = t;
    } while (e !== null);
    Ut === 0 && (Ut = 5);
  }
  function Jf(t, e) {
    do {
      var a = oh(t.alternate, t);
      if (a !== null) {
        a.flags &= 32767, I = a;
        return;
      }
      if (a = t.return, a !== null && (a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null), !e && (t = t.sibling, t !== null)) {
        I = t;
        return;
      }
      I = t = a;
    } while (t !== null);
    Ut = 6, I = null;
  }
  function Kf(t, e, a, l, n, u, c, i, s) {
    t.cancelPendingCommit = null;
    do
      xc();
    while (Kt !== 0);
    if ((dt & 6) !== 0) throw Error(d(327));
    if (e !== null) {
      if (e === t.current) throw Error(d(177));
      if (u = e.lanes | e.childLanes, u |= pi, ti(t, a, u, c, i, s), t === Ot && (I = Ot = null, at = 0), bn = e, nl = t, Ua = a, _o = u, Co = n, Lf = l, (e.subtreeFlags & 10256) !== 0 || (e.flags & 10256) !== 0 ? (t.callbackNode = null, t.callbackPriority = 0, bh(yl, function() {
        return If(), null;
      })) : (t.callbackNode = null, t.callbackPriority = 0), l = (e.flags & 13878) !== 0, (e.subtreeFlags & 13878) !== 0 || l) {
        l = b.T, b.T = null, n = j.p, j.p = 2, c = dt, dt |= 4;
        try {
          sh(t, e, a);
        } finally {
          dt = c, j.p = n, b.T = l;
        }
      }
      Kt = 1, Ff(), kf(), $f();
    }
  }
  function Ff() {
    if (Kt === 1) {
      Kt = 0;
      var t = nl, e = bn, a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        a = b.T, b.T = null;
        var l = j.p;
        j.p = 2;
        var n = dt;
        dt |= 4;
        try {
          _f(e, t);
          var u = Zo, c = Us(t.containerInfo), i = u.focusedElem, s = u.selectionRange;
          if (c !== i && i && i.ownerDocument && js(i.ownerDocument.documentElement, i)) {
            if (s !== null && hi(i)) {
              var y = s.start, A = s.end;
              if (A === void 0 && (A = y), "selectionStart" in i) i.selectionStart = y, i.selectionEnd = Math.min(A, i.value.length);
              else {
                var E = i.ownerDocument || document, S = E && E.defaultView || window;
                if (S.getSelection) {
                  var p = S.getSelection(), R = i.textContent.length, X = Math.min(s.start, R), bt = s.end === void 0 ? X : Math.min(s.end, R);
                  !p.extend && X > bt && (c = bt, bt = X, X = c);
                  var m = xs(i, X), r = xs(i, bt);
                  if (m && r && (p.rangeCount !== 1 || p.anchorNode !== m.node || p.anchorOffset !== m.offset || p.focusNode !== r.node || p.focusOffset !== r.offset)) {
                    var h = E.createRange();
                    h.setStart(m.node, m.offset), p.removeAllRanges(), X > bt ? (p.addRange(h), p.extend(r.node, r.offset)) : (h.setEnd(r.node, r.offset), p.addRange(h));
                  }
                }
              }
            }
            for (E = [], p = i; p = p.parentNode; ) p.nodeType === 1 && E.push({ element: p, left: p.scrollLeft, top: p.scrollTop });
            for (typeof i.focus == "function" && i.focus(), i = 0; i < E.length; i++) {
              var T = E[i];
              T.element.scrollLeft = T.left, T.element.scrollTop = T.top;
            }
          }
          Xc = !!Xo, Zo = Xo = null;
        } finally {
          dt = n, j.p = l, b.T = a;
        }
      }
      t.current = e, Kt = 2;
    }
  }
  function kf() {
    if (Kt === 2) {
      Kt = 0;
      var t = nl, e = bn, a = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || a) {
        a = b.T, b.T = null;
        var l = j.p;
        j.p = 2;
        var n = dt;
        dt |= 4;
        try {
          Mf(t, e.alternate, e);
        } finally {
          dt = n, j.p = l, b.T = a;
        }
      }
      Kt = 3;
    }
  }
  function $f() {
    if (Kt === 4 || Kt === 3) {
      Kt = 0, ia();
      var t = nl, e = bn, a = Ua, l = Lf;
      (e.subtreeFlags & 10256) !== 0 || (e.flags & 10256) !== 0 ? Kt = 5 : (Kt = 0, bn = nl = null, Wf(t, t.pendingLanes));
      var n = t.pendingLanes;
      if (n === 0 && (ll = null), qn(a), e = e.stateNode, ht && typeof ht.onCommitFiberRoot == "function") try {
        ht.onCommitFiberRoot(Ke, e, void 0, (e.current.flags & 128) === 128);
      } catch {
      }
      if (l !== null) {
        e = b.T, n = j.p, j.p = 2, b.T = null;
        try {
          for (var u = t.onRecoverableError, c = 0; c < l.length; c++) {
            var i = l[c];
            u(i.value, { componentStack: i.stack });
          }
        } finally {
          b.T = e, j.p = n;
        }
      }
      (Ua & 3) !== 0 && xc(), ya(t), n = t.pendingLanes, (a & 261930) !== 0 && (n & 42) !== 0 ? t === No ? vu++ : (vu = 0, No = t) : vu = 0, gu(0);
    }
  }
  function Wf(t, e) {
    (t.pooledCacheLanes &= e) === 0 && (e = t.pooledCache, e != null && (t.pooledCache = null, Wn(e)));
  }
  function xc() {
    return Ff(), kf(), $f(), If();
  }
  function If() {
    if (Kt !== 5) return false;
    var t = nl, e = _o;
    _o = 0;
    var a = qn(Ua), l = b.T, n = j.p;
    try {
      j.p = 32 > a ? 32 : a, b.T = null, a = Co, Co = null;
      var u = nl, c = Ua;
      if (Kt = 0, bn = nl = null, Ua = 0, (dt & 6) !== 0) throw Error(d(331));
      var i = dt;
      if (dt |= 4, Uf(u.current), Nf(u, u.current, c, a), dt = i, gu(0, false), ht && typeof ht.onPostCommitFiberRoot == "function") try {
        ht.onPostCommitFiberRoot(Ke, u);
      } catch {
      }
      return true;
    } finally {
      j.p = n, b.T = l, Wf(t, e);
    }
  }
  function Pf(t, e, a) {
    e = qe(a, e), e = io(t.stateNode, e, 2), t = Wa(t, e, 2), t !== null && (ke(t, 2), ya(t));
  }
  function vt(t, e, a) {
    if (t.tag === 3) Pf(t, t, a);
    else for (; e !== null; ) {
      if (e.tag === 3) {
        Pf(e, t, a);
        break;
      } else if (e.tag === 1) {
        var l = e.stateNode;
        if (typeof e.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (ll === null || !ll.has(l))) {
          t = qe(a, t), a = Pr(2), l = Wa(e, a, 2), l !== null && (tf(a, l, e, t), ke(l, 2), ya(l));
          break;
        }
      }
      e = e.return;
    }
  }
  function Uo(t, e, a) {
    var l = t.pingCache;
    if (l === null) {
      l = t.pingCache = new dh();
      var n = /* @__PURE__ */ new Set();
      l.set(e, n);
    } else n = l.get(e), n === void 0 && (n = /* @__PURE__ */ new Set(), l.set(e, n));
    n.has(a) || (To = true, n.add(a), t = gh.bind(null, t, e, a), e.then(t, t));
  }
  function gh(t, e, a) {
    var l = t.pingCache;
    l !== null && l.delete(e), t.pingedLanes |= t.suspendedLanes & a, t.warmLanes &= ~a, Ot === t && (at & a) === a && (Ut === 4 || Ut === 3 && (at & 62914560) === at && 300 > ce() - Tc ? (dt & 2) === 0 && An(t, 0) : Eo |= a, pn === at && (pn = 0)), ya(t);
  }
  function td(t, e) {
    e === 0 && (e = ju()), t = Tl(t, e), t !== null && (ke(t, e), ya(t));
  }
  function Sh(t) {
    var e = t.memoizedState, a = 0;
    e !== null && (a = e.retryLane), td(t, a);
  }
  function ph(t, e) {
    var a = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var l = t.stateNode, n = t.memoizedState;
        n !== null && (a = n.retryLane);
        break;
      case 19:
        l = t.stateNode;
        break;
      case 22:
        l = t.stateNode._retryCache;
        break;
      default:
        throw Error(d(314));
    }
    l !== null && l.delete(e), td(t, a);
  }
  function bh(t, e) {
    return jn(t, e);
  }
  var jc = null, Mn = null, Bo = false, Uc = false, Ho = false, cl = 0;
  function ya(t) {
    t !== Mn && t.next === null && (Mn === null ? jc = Mn = t : Mn = Mn.next = t), Uc = true, Bo || (Bo = true, Oh());
  }
  function gu(t, e) {
    if (!Ho && Uc) {
      Ho = true;
      do
        for (var a = false, l = jc; l !== null; ) {
          if (t !== 0) {
            var n = l.pendingLanes;
            if (n === 0) var u = 0;
            else {
              var c = l.suspendedLanes, i = l.pingedLanes;
              u = (1 << 31 - Pt(42 | t) + 1) - 1, u &= n & ~(c & ~i), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (a = true, nd(l, u));
          } else u = at, u = Fe(l, l === Ot ? u : 0, l.cancelPendingCommit !== null || l.timeoutHandle !== -1), (u & 3) === 0 || qa(l, u) || (a = true, nd(l, u));
          l = l.next;
        }
      while (a);
      Ho = false;
    }
  }
  function Ah() {
    ed();
  }
  function ed() {
    Uc = Bo = false;
    var t = 0;
    cl !== 0 && jh() && (t = cl);
    for (var e = ce(), a = null, l = jc; l !== null; ) {
      var n = l.next, u = ad(l, e);
      u === 0 ? (l.next = null, a === null ? jc = n : a.next = n, n === null && (Mn = a)) : (a = l, (t !== 0 || (u & 3) !== 0) && (Uc = true)), l = n;
    }
    Kt !== 0 && Kt !== 5 || gu(t), cl !== 0 && (cl = 0);
  }
  function ad(t, e) {
    for (var a = t.suspendedLanes, l = t.pingedLanes, n = t.expirationTimes, u = t.pendingLanes & -62914561; 0 < u; ) {
      var c = 31 - Pt(u), i = 1 << c, s = n[c];
      s === -1 ? ((i & a) === 0 || (i & l) !== 0) && (n[c] = xu(i, e)) : s <= e && (t.expiredLanes |= i), u &= ~i;
    }
    if (e = Ot, a = at, a = Fe(t, t === e ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1), l = t.callbackNode, a === 0 || t === e && (yt === 2 || yt === 9) || t.cancelPendingCommit !== null) return l !== null && l !== null && Un(l), t.callbackNode = null, t.callbackPriority = 0;
    if ((a & 3) === 0 || qa(t, a)) {
      if (e = a & -a, e === t.callbackPriority) return e;
      switch (l !== null && Un(l), qn(a)) {
        case 2:
        case 8:
          a = _e;
          break;
        case 32:
          a = yl;
          break;
        case 268435456:
          a = vl;
          break;
        default:
          a = yl;
      }
      return l = ld.bind(null, t), a = jn(a, l), t.callbackPriority = e, t.callbackNode = a, e;
    }
    return l !== null && l !== null && Un(l), t.callbackPriority = 2, t.callbackNode = null, 2;
  }
  function ld(t, e) {
    if (Kt !== 0 && Kt !== 5) return t.callbackNode = null, t.callbackPriority = 0, null;
    var a = t.callbackNode;
    if (xc() && t.callbackNode !== a) return null;
    var l = at;
    return l = Fe(t, t === Ot ? l : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1), l === 0 ? null : (qf(t, l, e), ad(t, ce()), t.callbackNode != null && t.callbackNode === a ? ld.bind(null, t) : null);
  }
  function nd(t, e) {
    if (xc()) return null;
    qf(t, e, true);
  }
  function Oh() {
    Bh(function() {
      (dt & 6) !== 0 ? jn(Xl, Ah) : ed();
    });
  }
  function Lo() {
    if (cl === 0) {
      var t = on;
      t === 0 && (t = gl, gl <<= 1, (gl & 261888) === 0 && (gl = 256)), cl = t;
    }
    return cl;
  }
  function ud(t) {
    return t == null || typeof t == "symbol" || typeof t == "boolean" ? null : typeof t == "function" ? t : re("" + t);
  }
  function cd(t, e) {
    var a = e.ownerDocument.createElement("input");
    return a.name = e.name, a.value = e.value, t.id && a.setAttribute("form", t.id), e.parentNode.insertBefore(a, e), t = new FormData(t), a.parentNode.removeChild(a), t;
  }
  function Mh(t, e, a, l, n) {
    if (e === "submit" && a && a.stateNode === n) {
      var u = ud((n[ie] || null).action), c = l.submitter;
      c && (e = (e = c[ie] || null) ? ud(e.formAction) : c.getAttribute("formAction"), e !== null && (u = e, c = null));
      var i = new wu("action", "action", null, l, n);
      t.push({ event: i, listeners: [{ instance: null, listener: function() {
        if (l.defaultPrevented) {
          if (cl !== 0) {
            var s = c ? cd(n, c) : new FormData(n);
            eo(a, { pending: true, data: s, method: n.method, action: u }, null, s);
          }
        } else typeof u == "function" && (i.preventDefault(), s = c ? cd(n, c) : new FormData(n), eo(a, { pending: true, data: s, method: n.method, action: u }, u, s));
      }, currentTarget: n }] });
    }
  }
  for (var Ro = 0; Ro < Si.length; Ro++) {
    var qo = Si[Ro], Dh = qo.toLowerCase(), Th = qo[0].toUpperCase() + qo.slice(1);
    Ie(Dh, "on" + Th);
  }
  Ie(Ls, "onAnimationEnd"), Ie(Rs, "onAnimationIteration"), Ie(qs, "onAnimationStart"), Ie("dblclick", "onDoubleClick"), Ie("focusin", "onFocus"), Ie("focusout", "onBlur"), Ie(Ym, "onTransitionRun"), Ie(Qm, "onTransitionStart"), Ie(Xm, "onTransitionCancel"), Ie(Gs, "onTransitionEnd"), Xa("onMouseEnter", ["mouseout", "mouseover"]), Xa("onMouseLeave", ["mouseout", "mouseover"]), Xa("onPointerEnter", ["pointerout", "pointerover"]), Xa("onPointerLeave", ["pointerout", "pointerover"]), Sa("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Sa("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Sa("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]), Sa("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Sa("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Sa("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var Su = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Eh = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Su));
  function id(t, e) {
    e = (e & 4) !== 0;
    for (var a = 0; a < t.length; a++) {
      var l = t[a], n = l.event;
      l = l.listeners;
      t: {
        var u = void 0;
        if (e) for (var c = l.length - 1; 0 <= c; c--) {
          var i = l[c], s = i.instance, y = i.currentTarget;
          if (i = i.listener, s !== u && n.isPropagationStopped()) break t;
          u = i, n.currentTarget = y;
          try {
            u(n);
          } catch (A) {
            Fu(A);
          }
          n.currentTarget = null, u = s;
        }
        else for (c = 0; c < l.length; c++) {
          if (i = l[c], s = i.instance, y = i.currentTarget, i = i.listener, s !== u && n.isPropagationStopped()) break t;
          u = i, n.currentTarget = y;
          try {
            u(n);
          } catch (A) {
            Fu(A);
          }
          n.currentTarget = null, u = s;
        }
      }
    }
  }
  function P(t, e) {
    var a = e[Fl];
    a === void 0 && (a = e[Fl] = /* @__PURE__ */ new Set());
    var l = t + "__bubble";
    a.has(l) || (od(e, t, 2, false), a.add(l));
  }
  function Go(t, e, a) {
    var l = 0;
    e && (l |= 4), od(a, t, l, e);
  }
  var Bc = "_reactListening" + Math.random().toString(36).slice(2);
  function Vo(t) {
    if (!t[Bc]) {
      t[Bc] = true, Lu.forEach(function(a) {
        a !== "selectionchange" && (Eh.has(a) || Go(a, false, t), Go(a, true, t));
      });
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[Bc] || (e[Bc] = true, Go("selectionchange", false, e));
    }
  }
  function od(t, e, a, l) {
    switch (Rd(e)) {
      case 2:
        var n = ty;
        break;
      case 8:
        n = ey;
        break;
      default:
        n = es;
    }
    a = n.bind(null, e, a, t), n = void 0, !kt || e !== "touchstart" && e !== "touchmove" && e !== "wheel" || (n = true), l ? n !== void 0 ? t.addEventListener(e, a, { capture: true, passive: n }) : t.addEventListener(e, a, true) : n !== void 0 ? t.addEventListener(e, a, { passive: n }) : t.addEventListener(e, a, false);
  }
  function Yo(t, e, a, l, n) {
    var u = l;
    if ((e & 1) === 0 && (e & 2) === 0 && l !== null) t: for (; ; ) {
      if (l === null) return;
      var c = l.tag;
      if (c === 3 || c === 4) {
        var i = l.stateNode.containerInfo;
        if (i === n) break;
        if (c === 4) for (c = l.return; c !== null; ) {
          var s = c.tag;
          if ((s === 3 || s === 4) && c.stateNode.containerInfo === n) return;
          c = c.return;
        }
        for (; i !== null; ) {
          if (c = Va(i), c === null) return;
          if (s = c.tag, s === 5 || s === 6 || s === 26 || s === 27) {
            l = u = c;
            continue t;
          }
          i = i.parentNode;
        }
      }
      l = l.return;
    }
    Yu(function() {
      var y = u, A = We(a), E = [];
      t: {
        var S = Vs.get(t);
        if (S !== void 0) {
          var p = wu, R = t;
          switch (t) {
            case "keypress":
              if (Xu(a) === 0) break t;
            case "keydown":
            case "keyup":
              p = pm;
              break;
            case "focusin":
              R = "focus", p = si;
              break;
            case "focusout":
              R = "blur", p = si;
              break;
            case "beforeblur":
            case "afterblur":
              p = si;
              break;
            case "click":
              if (a.button === 2) break t;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              p = ys;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              p = im;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              p = Om;
              break;
            case Ls:
            case Rs:
            case qs:
              p = rm;
              break;
            case Gs:
              p = Dm;
              break;
            case "scroll":
            case "scrollend":
              p = um;
              break;
            case "wheel":
              p = Em;
              break;
            case "copy":
            case "cut":
            case "paste":
              p = dm;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              p = gs;
              break;
            case "toggle":
            case "beforetoggle":
              p = _m;
          }
          var X = (e & 4) !== 0, bt = !X && (t === "scroll" || t === "scrollend"), m = X ? S !== null ? S + "Capture" : null : S;
          X = [];
          for (var r = y, h; r !== null; ) {
            var T = r;
            if (h = T.stateNode, T = T.tag, T !== 5 && T !== 26 && T !== 27 || h === null || m === null || (T = $l(r, m), T != null && X.push(pu(r, T, h))), bt) break;
            r = r.return;
          }
          0 < X.length && (S = new p(S, R, null, a, A), E.push({ event: S, listeners: X }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (S = t === "mouseover" || t === "pointerover", p = t === "mouseout" || t === "pointerout", S && a !== fe && (R = a.relatedTarget || a.fromElement) && (Va(R) || R[Ga])) break t;
          if ((p || S) && (S = A.window === A ? A : (S = A.ownerDocument) ? S.defaultView || S.parentWindow : window, p ? (R = a.relatedTarget || a.toElement, p = y, R = R ? Va(R) : null, R !== null && (bt = N(R), X = R.tag, R !== bt || X !== 5 && X !== 27 && X !== 6) && (R = null)) : (p = null, R = y), p !== R)) {
            if (X = ys, T = "onMouseLeave", m = "onMouseEnter", r = "mouse", (t === "pointerout" || t === "pointerover") && (X = gs, T = "onPointerLeave", m = "onPointerEnter", r = "pointer"), bt = p == null ? S : bl(p), h = R == null ? S : bl(R), S = new X(T, r + "leave", p, a, A), S.target = bt, S.relatedTarget = h, T = null, Va(A) === y && (X = new X(m, r + "enter", R, a, A), X.target = h, X.relatedTarget = bt, T = X), bt = T, p && R) e: {
              for (X = zh, m = p, r = R, h = 0, T = m; T; T = X(T)) h++;
              T = 0;
              for (var Y = r; Y; Y = X(Y)) T++;
              for (; 0 < h - T; ) m = X(m), h--;
              for (; 0 < T - h; ) r = X(r), T--;
              for (; h--; ) {
                if (m === r || r !== null && m === r.alternate) {
                  X = m;
                  break e;
                }
                m = X(m), r = X(r);
              }
              X = null;
            }
            else X = null;
            p !== null && sd(E, S, p, X, false), R !== null && bt !== null && sd(E, bt, R, X, true);
          }
        }
        t: {
          if (S = y ? bl(y) : window, p = S.nodeName && S.nodeName.toLowerCase(), p === "select" || p === "input" && S.type === "file") var rt = Ts;
          else if (Ms(S)) if (Es) rt = qm;
          else {
            rt = Lm;
            var q = Hm;
          }
          else p = S.nodeName, !p || p.toLowerCase() !== "input" || S.type !== "checkbox" && S.type !== "radio" ? y && Et(y.elementType) && (rt = Ts) : rt = Rm;
          if (rt && (rt = rt(t, y))) {
            Ds(E, rt, a, A);
            break t;
          }
          q && q(t, S, y), t === "focusout" && y && S.type === "number" && y.memoizedProps.value != null && Z(S, "number", S.value);
        }
        switch (q = y ? bl(y) : window, t) {
          case "focusin":
            (Ms(q) || q.contentEditable === "true") && (Pl = q, yi = y, Fn = null);
            break;
          case "focusout":
            Fn = yi = Pl = null;
            break;
          case "mousedown":
            vi = true;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            vi = false, Bs(E, a, A);
            break;
          case "selectionchange":
            if (Vm) break;
          case "keydown":
          case "keyup":
            Bs(E, a, A);
        }
        var K;
        if (fi) t: {
          switch (t) {
            case "compositionstart":
              var lt = "onCompositionStart";
              break t;
            case "compositionend":
              lt = "onCompositionEnd";
              break t;
            case "compositionupdate":
              lt = "onCompositionUpdate";
              break t;
          }
          lt = void 0;
        }
        else Il ? As(t, a) && (lt = "onCompositionEnd") : t === "keydown" && a.keyCode === 229 && (lt = "onCompositionStart");
        lt && (Ss && a.locale !== "ko" && (Il || lt !== "onCompositionStart" ? lt === "onCompositionEnd" && Il && (K = ms()) : (de = A, Wl = "value" in de ? de.value : de.textContent, Il = true)), q = Hc(y, lt), 0 < q.length && (lt = new vs(lt, t, null, a, A), E.push({ event: lt, listeners: q }), K ? lt.data = K : (K = Os(a), K !== null && (lt.data = K)))), (K = Nm ? xm(t, a) : jm(t, a)) && (lt = Hc(y, "onBeforeInput"), 0 < lt.length && (q = new vs("onBeforeInput", "beforeinput", null, a, A), E.push({ event: q, listeners: lt }), q.data = K)), Mh(E, t, y, a, A);
      }
      id(E, e);
    });
  }
  function pu(t, e, a) {
    return { instance: t, listener: e, currentTarget: a };
  }
  function Hc(t, e) {
    for (var a = e + "Capture", l = []; t !== null; ) {
      var n = t, u = n.stateNode;
      if (n = n.tag, n !== 5 && n !== 26 && n !== 27 || u === null || (n = $l(t, a), n != null && l.unshift(pu(t, n, u)), n = $l(t, e), n != null && l.push(pu(t, n, u))), t.tag === 3) return l;
      t = t.return;
    }
    return [];
  }
  function zh(t) {
    if (t === null) return null;
    do
      t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function sd(t, e, a, l, n) {
    for (var u = e._reactName, c = []; a !== null && a !== l; ) {
      var i = a, s = i.alternate, y = i.stateNode;
      if (i = i.tag, s !== null && s === l) break;
      i !== 5 && i !== 26 && i !== 27 || y === null || (s = y, n ? (y = $l(a, u), y != null && c.unshift(pu(a, y, s))) : n || (y = $l(a, u), y != null && c.push(pu(a, y, s)))), a = a.return;
    }
    c.length !== 0 && t.push({ event: e, listeners: c });
  }
  var _h = /\r\n?/g, Ch = /\u0000|\uFFFD/g;
  function rd(t) {
    return (typeof t == "string" ? t : "" + t).replace(_h, `
`).replace(Ch, "");
  }
  function fd(t, e) {
    return e = rd(e), rd(t) === e;
  }
  function pt(t, e, a, l, n, u) {
    switch (a) {
      case "children":
        typeof l == "string" ? e === "body" || e === "textarea" && l === "" || w(t, l) : (typeof l == "number" || typeof l == "bigint") && e !== "body" && w(t, "" + l);
        break;
      case "className":
        Za(t, "class", l);
        break;
      case "tabIndex":
        Za(t, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Za(t, a, l);
        break;
      case "style":
        ut(t, l, u);
        break;
      case "data":
        if (e !== "object") {
          Za(t, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (e !== "a" || a !== "href")) {
          t.removeAttribute(a);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          t.removeAttribute(a);
          break;
        }
        l = re("" + l), t.setAttribute(a, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          t.setAttribute(a, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
          break;
        } else typeof u == "function" && (a === "formAction" ? (e !== "input" && pt(t, e, "name", n.name, n, null), pt(t, e, "formEncType", n.formEncType, n, null), pt(t, e, "formMethod", n.formMethod, n, null), pt(t, e, "formTarget", n.formTarget, n, null)) : (pt(t, e, "encType", n.encType, n, null), pt(t, e, "method", n.method, n, null), pt(t, e, "target", n.target, n, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          t.removeAttribute(a);
          break;
        }
        l = re("" + l), t.setAttribute(a, l);
        break;
      case "onClick":
        l != null && (t.onclick = Dt);
        break;
      case "onScroll":
        l != null && P("scroll", t);
        break;
      case "onScrollEnd":
        l != null && P("scrollend", t);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l)) throw Error(d(61));
          if (a = l.__html, a != null) {
            if (n.children != null) throw Error(d(60));
            t.innerHTML = a;
          }
        }
        break;
      case "multiple":
        t.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        t.muted = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          t.removeAttribute("xlink:href");
          break;
        }
        a = re("" + l), t.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", a);
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        l != null && typeof l != "function" && typeof l != "symbol" ? t.setAttribute(a, "" + l) : t.removeAttribute(a);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        l && typeof l != "function" && typeof l != "symbol" ? t.setAttribute(a, "") : t.removeAttribute(a);
        break;
      case "capture":
      case "download":
        l === true ? t.setAttribute(a, "") : l !== false && l != null && typeof l != "function" && typeof l != "symbol" ? t.setAttribute(a, l) : t.removeAttribute(a);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? t.setAttribute(a, l) : t.removeAttribute(a);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? t.removeAttribute(a) : t.setAttribute(a, l);
        break;
      case "popover":
        P("beforetoggle", t), P("toggle", t), kl(t, "popover", l);
        break;
      case "xlinkActuate":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:actuate", l);
        break;
      case "xlinkArcrole":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:arcrole", l);
        break;
      case "xlinkRole":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:role", l);
        break;
      case "xlinkShow":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:show", l);
        break;
      case "xlinkTitle":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:title", l);
        break;
      case "xlinkType":
        $e(t, "http://www.w3.org/1999/xlink", "xlink:type", l);
        break;
      case "xmlBase":
        $e(t, "http://www.w3.org/XML/1998/namespace", "xml:base", l);
        break;
      case "xmlLang":
        $e(t, "http://www.w3.org/XML/1998/namespace", "xml:lang", l);
        break;
      case "xmlSpace":
        $e(t, "http://www.w3.org/XML/1998/namespace", "xml:space", l);
        break;
      case "is":
        kl(t, "is", l);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < a.length) || a[0] !== "o" && a[0] !== "O" || a[1] !== "n" && a[1] !== "N") && (a = ge.get(a) || a, kl(t, a, l));
    }
  }
  function Qo(t, e, a, l, n, u) {
    switch (a) {
      case "style":
        ut(t, l, u);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l)) throw Error(d(61));
          if (a = l.__html, a != null) {
            if (n.children != null) throw Error(d(60));
            t.innerHTML = a;
          }
        }
        break;
      case "children":
        typeof l == "string" ? w(t, l) : (typeof l == "number" || typeof l == "bigint") && w(t, "" + l);
        break;
      case "onScroll":
        l != null && P("scroll", t);
        break;
      case "onScrollEnd":
        l != null && P("scrollend", t);
        break;
      case "onClick":
        l != null && (t.onclick = Dt);
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!Ru.hasOwnProperty(a)) t: {
          if (a[0] === "o" && a[1] === "n" && (n = a.endsWith("Capture"), e = a.slice(2, n ? a.length - 7 : void 0), u = t[ie] || null, u = u != null ? u[a] : null, typeof u == "function" && t.removeEventListener(e, u, n), typeof l == "function")) {
            typeof u != "function" && u !== null && (a in t ? t[a] = null : t.hasAttribute(a) && t.removeAttribute(a)), t.addEventListener(e, l, n);
            break t;
          }
          a in t ? t[a] = l : l === true ? t.setAttribute(a, "") : kl(t, a, l);
        }
    }
  }
  function le(t, e, a) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        P("error", t), P("load", t);
        var l = false, n = false, u;
        for (u in a) if (a.hasOwnProperty(u)) {
          var c = a[u];
          if (c != null) switch (u) {
            case "src":
              l = true;
              break;
            case "srcSet":
              n = true;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              throw Error(d(137, e));
            default:
              pt(t, e, u, c, a, null);
          }
        }
        n && pt(t, e, "srcSet", a.srcSet, a, null), l && pt(t, e, "src", a.src, a, null);
        return;
      case "input":
        P("invalid", t);
        var i = u = c = n = null, s = null, y = null;
        for (l in a) if (a.hasOwnProperty(l)) {
          var A = a[l];
          if (A != null) switch (l) {
            case "name":
              n = A;
              break;
            case "type":
              c = A;
              break;
            case "checked":
              s = A;
              break;
            case "defaultChecked":
              y = A;
              break;
            case "value":
              u = A;
              break;
            case "defaultValue":
              i = A;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (A != null) throw Error(d(137, e));
              break;
            default:
              pt(t, e, l, A, a, null);
          }
        }
        C(t, u, i, s, y, c, n, false);
        return;
      case "select":
        P("invalid", t), l = c = u = null;
        for (n in a) if (a.hasOwnProperty(n) && (i = a[n], i != null)) switch (n) {
          case "value":
            u = i;
            break;
          case "defaultValue":
            c = i;
            break;
          case "multiple":
            l = i;
          default:
            pt(t, e, n, i, a, null);
        }
        e = u, a = c, t.multiple = !!l, e != null ? _(t, !!l, e, false) : a != null && _(t, !!l, a, true);
        return;
      case "textarea":
        P("invalid", t), u = n = l = null;
        for (c in a) if (a.hasOwnProperty(c) && (i = a[c], i != null)) switch (c) {
          case "value":
            l = i;
            break;
          case "defaultValue":
            n = i;
            break;
          case "children":
            u = i;
            break;
          case "dangerouslySetInnerHTML":
            if (i != null) throw Error(d(91));
            break;
          default:
            pt(t, e, c, i, a, null);
        }
        H(t, l, n, u);
        return;
      case "option":
        for (s in a) a.hasOwnProperty(s) && (l = a[s], l != null) && (s === "selected" ? t.selected = l && typeof l != "function" && typeof l != "symbol" : pt(t, e, s, l, a, null));
        return;
      case "dialog":
        P("beforetoggle", t), P("toggle", t), P("cancel", t), P("close", t);
        break;
      case "iframe":
      case "object":
        P("load", t);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Su.length; l++) P(Su[l], t);
        break;
      case "image":
        P("error", t), P("load", t);
        break;
      case "details":
        P("toggle", t);
        break;
      case "embed":
      case "source":
      case "link":
        P("error", t), P("load", t);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (y in a) if (a.hasOwnProperty(y) && (l = a[y], l != null)) switch (y) {
          case "children":
          case "dangerouslySetInnerHTML":
            throw Error(d(137, e));
          default:
            pt(t, e, y, l, a, null);
        }
        return;
      default:
        if (Et(e)) {
          for (A in a) a.hasOwnProperty(A) && (l = a[A], l !== void 0 && Qo(t, e, A, l, a, void 0));
          return;
        }
    }
    for (i in a) a.hasOwnProperty(i) && (l = a[i], l != null && pt(t, e, i, l, a, null));
  }
  function Nh(t, e, a, l) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var n = null, u = null, c = null, i = null, s = null, y = null, A = null;
        for (p in a) {
          var E = a[p];
          if (a.hasOwnProperty(p) && E != null) switch (p) {
            case "checked":
              break;
            case "value":
              break;
            case "defaultValue":
              s = E;
            default:
              l.hasOwnProperty(p) || pt(t, e, p, null, l, E);
          }
        }
        for (var S in l) {
          var p = l[S];
          if (E = a[S], l.hasOwnProperty(S) && (p != null || E != null)) switch (S) {
            case "type":
              u = p;
              break;
            case "name":
              n = p;
              break;
            case "checked":
              y = p;
              break;
            case "defaultChecked":
              A = p;
              break;
            case "value":
              c = p;
              break;
            case "defaultValue":
              i = p;
              break;
            case "children":
            case "dangerouslySetInnerHTML":
              if (p != null) throw Error(d(137, e));
              break;
            default:
              p !== E && pt(t, e, S, p, l, E);
          }
        }
        z(t, c, i, s, y, A, u, n);
        return;
      case "select":
        p = c = i = S = null;
        for (u in a) if (s = a[u], a.hasOwnProperty(u) && s != null) switch (u) {
          case "value":
            break;
          case "multiple":
            p = s;
          default:
            l.hasOwnProperty(u) || pt(t, e, u, null, l, s);
        }
        for (n in l) if (u = l[n], s = a[n], l.hasOwnProperty(n) && (u != null || s != null)) switch (n) {
          case "value":
            S = u;
            break;
          case "defaultValue":
            i = u;
            break;
          case "multiple":
            c = u;
          default:
            u !== s && pt(t, e, n, u, l, s);
        }
        e = i, a = c, l = p, S != null ? _(t, !!a, S, false) : !!l != !!a && (e != null ? _(t, !!a, e, true) : _(t, !!a, a ? [] : "", false));
        return;
      case "textarea":
        p = S = null;
        for (i in a) if (n = a[i], a.hasOwnProperty(i) && n != null && !l.hasOwnProperty(i)) switch (i) {
          case "value":
            break;
          case "children":
            break;
          default:
            pt(t, e, i, null, l, n);
        }
        for (c in l) if (n = l[c], u = a[c], l.hasOwnProperty(c) && (n != null || u != null)) switch (c) {
          case "value":
            S = n;
            break;
          case "defaultValue":
            p = n;
            break;
          case "children":
            break;
          case "dangerouslySetInnerHTML":
            if (n != null) throw Error(d(91));
            break;
          default:
            n !== u && pt(t, e, c, n, l, u);
        }
        L(t, S, p);
        return;
      case "option":
        for (var R in a) S = a[R], a.hasOwnProperty(R) && S != null && !l.hasOwnProperty(R) && (R === "selected" ? t.selected = false : pt(t, e, R, null, l, S));
        for (s in l) S = l[s], p = a[s], l.hasOwnProperty(s) && S !== p && (S != null || p != null) && (s === "selected" ? t.selected = S && typeof S != "function" && typeof S != "symbol" : pt(t, e, s, S, l, p));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var X in a) S = a[X], a.hasOwnProperty(X) && S != null && !l.hasOwnProperty(X) && pt(t, e, X, null, l, S);
        for (y in l) if (S = l[y], p = a[y], l.hasOwnProperty(y) && S !== p && (S != null || p != null)) switch (y) {
          case "children":
          case "dangerouslySetInnerHTML":
            if (S != null) throw Error(d(137, e));
            break;
          default:
            pt(t, e, y, S, l, p);
        }
        return;
      default:
        if (Et(e)) {
          for (var bt in a) S = a[bt], a.hasOwnProperty(bt) && S !== void 0 && !l.hasOwnProperty(bt) && Qo(t, e, bt, void 0, l, S);
          for (A in l) S = l[A], p = a[A], !l.hasOwnProperty(A) || S === p || S === void 0 && p === void 0 || Qo(t, e, A, S, l, p);
          return;
        }
    }
    for (var m in a) S = a[m], a.hasOwnProperty(m) && S != null && !l.hasOwnProperty(m) && pt(t, e, m, null, l, S);
    for (E in l) S = l[E], p = a[E], !l.hasOwnProperty(E) || S === p || S == null && p == null || pt(t, e, E, S, l, p);
  }
  function dd(t) {
    switch (t) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return true;
      default:
        return false;
    }
  }
  function xh() {
    if (typeof performance.getEntriesByType == "function") {
      for (var t = 0, e = 0, a = performance.getEntriesByType("resource"), l = 0; l < a.length; l++) {
        var n = a[l], u = n.transferSize, c = n.initiatorType, i = n.duration;
        if (u && i && dd(c)) {
          for (c = 0, i = n.responseEnd, l += 1; l < a.length; l++) {
            var s = a[l], y = s.startTime;
            if (y > i) break;
            var A = s.transferSize, E = s.initiatorType;
            A && dd(E) && (s = s.responseEnd, c += A * (s < i ? 1 : (i - y) / (s - y)));
          }
          if (--l, e += 8 * (u + c) / (n.duration / 1e3), t++, 10 < t) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && (t = navigator.connection.downlink, typeof t == "number") ? t : 5;
  }
  var Xo = null, Zo = null;
  function Lc(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function md(t) {
    switch (t) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function hd(t, e) {
    if (t === 0) switch (e) {
      case "svg":
        return 1;
      case "math":
        return 2;
      default:
        return 0;
    }
    return t === 1 && e === "foreignObject" ? 0 : t;
  }
  function wo(t, e) {
    return t === "textarea" || t === "noscript" || typeof e.children == "string" || typeof e.children == "number" || typeof e.children == "bigint" || typeof e.dangerouslySetInnerHTML == "object" && e.dangerouslySetInnerHTML !== null && e.dangerouslySetInnerHTML.__html != null;
  }
  var Jo = null;
  function jh() {
    var t = window.event;
    return t && t.type === "popstate" ? t === Jo ? false : (Jo = t, true) : (Jo = null, false);
  }
  var yd = typeof setTimeout == "function" ? setTimeout : void 0, Uh = typeof clearTimeout == "function" ? clearTimeout : void 0, vd = typeof Promise == "function" ? Promise : void 0, Bh = typeof queueMicrotask == "function" ? queueMicrotask : typeof vd < "u" ? function(t) {
    return vd.resolve(null).then(t).catch(Hh);
  } : yd;
  function Hh(t) {
    setTimeout(function() {
      throw t;
    });
  }
  function il(t) {
    return t === "head";
  }
  function gd(t, e) {
    var a = e, l = 0;
    do {
      var n = a.nextSibling;
      if (t.removeChild(a), n && n.nodeType === 8) if (a = n.data, a === "/$" || a === "/&") {
        if (l === 0) {
          t.removeChild(n), zn(e);
          return;
        }
        l--;
      } else if (a === "$" || a === "$?" || a === "$~" || a === "$!" || a === "&") l++;
      else if (a === "html") bu(t.ownerDocument.documentElement);
      else if (a === "head") {
        a = t.ownerDocument.head, bu(a);
        for (var u = a.firstChild; u; ) {
          var c = u.nextSibling, i = u.nodeName;
          u[pl] || i === "SCRIPT" || i === "STYLE" || i === "LINK" && u.rel.toLowerCase() === "stylesheet" || a.removeChild(u), u = c;
        }
      } else a === "body" && bu(t.ownerDocument.body);
      a = n;
    } while (a);
    zn(e);
  }
  function Sd(t, e) {
    var a = t;
    t = 0;
    do {
      var l = a.nextSibling;
      if (a.nodeType === 1 ? e ? (a._stashedDisplay = a.style.display, a.style.display = "none") : (a.style.display = a._stashedDisplay || "", a.getAttribute("style") === "" && a.removeAttribute("style")) : a.nodeType === 3 && (e ? (a._stashedText = a.nodeValue, a.nodeValue = "") : a.nodeValue = a._stashedText || ""), l && l.nodeType === 8) if (a = l.data, a === "/$") {
        if (t === 0) break;
        t--;
      } else a !== "$" && a !== "$?" && a !== "$~" && a !== "$!" || t++;
      a = l;
    } while (a);
  }
  function Ko(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e; ) {
      var a = e;
      switch (e = e.nextSibling, a.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Ko(a), Gn(a);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (a.rel.toLowerCase() === "stylesheet") continue;
      }
      t.removeChild(a);
    }
  }
  function Lh(t, e, a, l) {
    for (; t.nodeType === 1; ) {
      var n = a;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!l && (t.nodeName !== "INPUT" || t.type !== "hidden")) break;
      } else if (l) {
        if (!t[pl]) switch (e) {
          case "meta":
            if (!t.hasAttribute("itemprop")) break;
            return t;
          case "link":
            if (u = t.getAttribute("rel"), u === "stylesheet" && t.hasAttribute("data-precedence")) break;
            if (u !== n.rel || t.getAttribute("href") !== (n.href == null || n.href === "" ? null : n.href) || t.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin) || t.getAttribute("title") !== (n.title == null ? null : n.title)) break;
            return t;
          case "style":
            if (t.hasAttribute("data-precedence")) break;
            return t;
          case "script":
            if (u = t.getAttribute("src"), (u !== (n.src == null ? null : n.src) || t.getAttribute("type") !== (n.type == null ? null : n.type) || t.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin)) && u && t.hasAttribute("async") && !t.hasAttribute("itemprop")) break;
            return t;
          default:
            return t;
        }
      } else if (e === "input" && t.type === "hidden") {
        var u = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && t.getAttribute("name") === u) return t;
      } else return t;
      if (t = Xe(t.nextSibling), t === null) break;
    }
    return null;
  }
  function Rh(t, e, a) {
    if (e === "") return null;
    for (; t.nodeType !== 3; ) if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !a || (t = Xe(t.nextSibling), t === null)) return null;
    return t;
  }
  function pd(t, e) {
    for (; t.nodeType !== 8; ) if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !e || (t = Xe(t.nextSibling), t === null)) return null;
    return t;
  }
  function Fo(t) {
    return t.data === "$?" || t.data === "$~";
  }
  function ko(t) {
    return t.data === "$!" || t.data === "$?" && t.ownerDocument.readyState !== "loading";
  }
  function qh(t, e) {
    var a = t.ownerDocument;
    if (t.data === "$~") t._reactRetry = e;
    else if (t.data !== "$?" || a.readyState !== "loading") e();
    else {
      var l = function() {
        e(), a.removeEventListener("DOMContentLoaded", l);
      };
      a.addEventListener("DOMContentLoaded", l), t._reactRetry = l;
    }
  }
  function Xe(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (e = t.data, e === "$" || e === "$!" || e === "$?" || e === "$~" || e === "&" || e === "F!" || e === "F") break;
        if (e === "/$" || e === "/&") return null;
      }
    }
    return t;
  }
  var $o = null;
  function bd(t) {
    t = t.nextSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "/$" || a === "/&") {
          if (e === 0) return Xe(t.nextSibling);
          e--;
        } else a !== "$" && a !== "$!" && a !== "$?" && a !== "$~" && a !== "&" || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function Ad(t) {
    t = t.previousSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&") {
          if (e === 0) return t;
          e--;
        } else a !== "/$" && a !== "/&" || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function Od(t, e, a) {
    switch (e = Lc(a), t) {
      case "html":
        if (t = e.documentElement, !t) throw Error(d(452));
        return t;
      case "head":
        if (t = e.head, !t) throw Error(d(453));
        return t;
      case "body":
        if (t = e.body, !t) throw Error(d(454));
        return t;
      default:
        throw Error(d(451));
    }
  }
  function bu(t) {
    for (var e = t.attributes; e.length; ) t.removeAttributeNode(e[0]);
    Gn(t);
  }
  var Ze = /* @__PURE__ */ new Map(), Md = /* @__PURE__ */ new Set();
  function Rc(t) {
    return typeof t.getRootNode == "function" ? t.getRootNode() : t.nodeType === 9 ? t : t.ownerDocument;
  }
  var Ba = j.d;
  j.d = { f: Gh, r: Vh, D: Yh, C: Qh, L: Xh, m: Zh, X: Jh, S: wh, M: Kh };
  function Gh() {
    var t = Ba.f(), e = _c();
    return t || e;
  }
  function Vh(t) {
    var e = Ya(t);
    e !== null && e.tag === 5 && e.type === "form" ? Gr(e) : Ba.r(t);
  }
  var Dn = typeof document > "u" ? null : document;
  function Dd(t, e, a) {
    var l = Dn;
    if (l && typeof e == "string" && e) {
      var n = M(e);
      n = 'link[rel="' + t + '"][href="' + n + '"]', typeof a == "string" && (n += '[crossorigin="' + a + '"]'), Md.has(n) || (Md.add(n), t = { rel: t, crossOrigin: a, href: e }, l.querySelector(n) === null && (e = l.createElement("link"), le(e, "link", t), Gt(e), l.head.appendChild(e)));
    }
  }
  function Yh(t) {
    Ba.D(t), Dd("dns-prefetch", t, null);
  }
  function Qh(t, e) {
    Ba.C(t, e), Dd("preconnect", t, e);
  }
  function Xh(t, e, a) {
    Ba.L(t, e, a);
    var l = Dn;
    if (l && t && e) {
      var n = 'link[rel="preload"][as="' + M(e) + '"]';
      e === "image" && a && a.imageSrcSet ? (n += '[imagesrcset="' + M(a.imageSrcSet) + '"]', typeof a.imageSizes == "string" && (n += '[imagesizes="' + M(a.imageSizes) + '"]')) : n += '[href="' + M(t) + '"]';
      var u = n;
      switch (e) {
        case "style":
          u = Tn(t);
          break;
        case "script":
          u = En(t);
      }
      Ze.has(u) || (t = V({ rel: "preload", href: e === "image" && a && a.imageSrcSet ? void 0 : t, as: e }, a), Ze.set(u, t), l.querySelector(n) !== null || e === "style" && l.querySelector(Au(u)) || e === "script" && l.querySelector(Ou(u)) || (e = l.createElement("link"), le(e, "link", t), Gt(e), l.head.appendChild(e)));
    }
  }
  function Zh(t, e) {
    Ba.m(t, e);
    var a = Dn;
    if (a && t) {
      var l = e && typeof e.as == "string" ? e.as : "script", n = 'link[rel="modulepreload"][as="' + M(l) + '"][href="' + M(t) + '"]', u = n;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = En(t);
      }
      if (!Ze.has(u) && (t = V({ rel: "modulepreload", href: t }, e), Ze.set(u, t), a.querySelector(n) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (a.querySelector(Ou(u))) return;
        }
        l = a.createElement("link"), le(l, "link", t), Gt(l), a.head.appendChild(l);
      }
    }
  }
  function wh(t, e, a) {
    Ba.S(t, e, a);
    var l = Dn;
    if (l && t) {
      var n = Qa(l).hoistableStyles, u = Tn(t);
      e = e || "default";
      var c = n.get(u);
      if (!c) {
        var i = { loading: 0, preload: null };
        if (c = l.querySelector(Au(u))) i.loading = 5;
        else {
          t = V({ rel: "stylesheet", href: t, "data-precedence": e }, a), (a = Ze.get(u)) && Wo(t, a);
          var s = c = l.createElement("link");
          Gt(s), le(s, "link", t), s._p = new Promise(function(y, A) {
            s.onload = y, s.onerror = A;
          }), s.addEventListener("load", function() {
            i.loading |= 1;
          }), s.addEventListener("error", function() {
            i.loading |= 2;
          }), i.loading |= 4, qc(c, e, l);
        }
        c = { type: "stylesheet", instance: c, count: 1, state: i }, n.set(u, c);
      }
    }
  }
  function Jh(t, e) {
    Ba.X(t, e);
    var a = Dn;
    if (a && t) {
      var l = Qa(a).hoistableScripts, n = En(t), u = l.get(n);
      u || (u = a.querySelector(Ou(n)), u || (t = V({ src: t, async: true }, e), (e = Ze.get(n)) && Io(t, e), u = a.createElement("script"), Gt(u), le(u, "link", t), a.head.appendChild(u)), u = { type: "script", instance: u, count: 1, state: null }, l.set(n, u));
    }
  }
  function Kh(t, e) {
    Ba.M(t, e);
    var a = Dn;
    if (a && t) {
      var l = Qa(a).hoistableScripts, n = En(t), u = l.get(n);
      u || (u = a.querySelector(Ou(n)), u || (t = V({ src: t, async: true, type: "module" }, e), (e = Ze.get(n)) && Io(t, e), u = a.createElement("script"), Gt(u), le(u, "link", t), a.head.appendChild(u)), u = { type: "script", instance: u, count: 1, state: null }, l.set(n, u));
    }
  }
  function Td(t, e, a, l) {
    var n = (n = la.current) ? Rc(n) : null;
    if (!n) throw Error(d(446));
    switch (t) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof a.precedence == "string" && typeof a.href == "string" ? (e = Tn(a.href), a = Qa(n).hoistableStyles, l = a.get(e), l || (l = { type: "style", instance: null, count: 0, state: null }, a.set(e, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (a.rel === "stylesheet" && typeof a.href == "string" && typeof a.precedence == "string") {
          t = Tn(a.href);
          var u = Qa(n).hoistableStyles, c = u.get(t);
          if (c || (n = n.ownerDocument || n, c = { type: "stylesheet", instance: null, count: 0, state: { loading: 0, preload: null } }, u.set(t, c), (u = n.querySelector(Au(t))) && !u._p && (c.instance = u, c.state.loading = 5), Ze.has(t) || (a = { rel: "preload", as: "style", href: a.href, crossOrigin: a.crossOrigin, integrity: a.integrity, media: a.media, hrefLang: a.hrefLang, referrerPolicy: a.referrerPolicy }, Ze.set(t, a), u || Fh(n, t, a, c.state))), e && l === null) throw Error(d(528, ""));
          return c;
        }
        if (e && l !== null) throw Error(d(529, ""));
        return null;
      case "script":
        return e = a.async, a = a.src, typeof a == "string" && e && typeof e != "function" && typeof e != "symbol" ? (e = En(a), a = Qa(n).hoistableScripts, l = a.get(e), l || (l = { type: "script", instance: null, count: 0, state: null }, a.set(e, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(d(444, t));
    }
  }
  function Tn(t) {
    return 'href="' + M(t) + '"';
  }
  function Au(t) {
    return 'link[rel="stylesheet"][' + t + "]";
  }
  function Ed(t) {
    return V({}, t, { "data-precedence": t.precedence, precedence: null });
  }
  function Fh(t, e, a, l) {
    t.querySelector('link[rel="preload"][as="style"][' + e + "]") ? l.loading = 1 : (e = t.createElement("link"), l.preload = e, e.addEventListener("load", function() {
      return l.loading |= 1;
    }), e.addEventListener("error", function() {
      return l.loading |= 2;
    }), le(e, "link", a), Gt(e), t.head.appendChild(e));
  }
  function En(t) {
    return '[src="' + M(t) + '"]';
  }
  function Ou(t) {
    return "script[async]" + t;
  }
  function zd(t, e, a) {
    if (e.count++, e.instance === null) switch (e.type) {
      case "style":
        var l = t.querySelector('style[data-href~="' + M(a.href) + '"]');
        if (l) return e.instance = l, Gt(l), l;
        var n = V({}, a, { "data-href": a.href, "data-precedence": a.precedence, href: null, precedence: null });
        return l = (t.ownerDocument || t).createElement("style"), Gt(l), le(l, "style", n), qc(l, a.precedence, t), e.instance = l;
      case "stylesheet":
        n = Tn(a.href);
        var u = t.querySelector(Au(n));
        if (u) return e.state.loading |= 4, e.instance = u, Gt(u), u;
        l = Ed(a), (n = Ze.get(n)) && Wo(l, n), u = (t.ownerDocument || t).createElement("link"), Gt(u);
        var c = u;
        return c._p = new Promise(function(i, s) {
          c.onload = i, c.onerror = s;
        }), le(u, "link", l), e.state.loading |= 4, qc(u, a.precedence, t), e.instance = u;
      case "script":
        return u = En(a.src), (n = t.querySelector(Ou(u))) ? (e.instance = n, Gt(n), n) : (l = a, (n = Ze.get(u)) && (l = V({}, a), Io(l, n)), t = t.ownerDocument || t, n = t.createElement("script"), Gt(n), le(n, "link", l), t.head.appendChild(n), e.instance = n);
      case "void":
        return null;
      default:
        throw Error(d(443, e.type));
    }
    else e.type === "stylesheet" && (e.state.loading & 4) === 0 && (l = e.instance, e.state.loading |= 4, qc(l, a.precedence, t));
    return e.instance;
  }
  function qc(t, e, a) {
    for (var l = a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), n = l.length ? l[l.length - 1] : null, u = n, c = 0; c < l.length; c++) {
      var i = l[c];
      if (i.dataset.precedence === e) u = i;
      else if (u !== n) break;
    }
    u ? u.parentNode.insertBefore(t, u.nextSibling) : (e = a.nodeType === 9 ? a.head : a, e.insertBefore(t, e.firstChild));
  }
  function Wo(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.title == null && (t.title = e.title);
  }
  function Io(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.integrity == null && (t.integrity = e.integrity);
  }
  var Gc = null;
  function _d(t, e, a) {
    if (Gc === null) {
      var l = /* @__PURE__ */ new Map(), n = Gc = /* @__PURE__ */ new Map();
      n.set(a, l);
    } else n = Gc, l = n.get(a), l || (l = /* @__PURE__ */ new Map(), n.set(a, l));
    if (l.has(t)) return l;
    for (l.set(t, null), a = a.getElementsByTagName(t), n = 0; n < a.length; n++) {
      var u = a[n];
      if (!(u[pl] || u[wt] || t === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var c = u.getAttribute(e) || "";
        c = t + c;
        var i = l.get(c);
        i ? i.push(u) : l.set(c, [u]);
      }
    }
    return l;
  }
  function Cd(t, e, a) {
    t = t.ownerDocument || t, t.head.insertBefore(a, e === "title" ? t.querySelector("head > title") : null);
  }
  function kh(t, e, a) {
    if (a === 1 || e.itemProp != null) return false;
    switch (t) {
      case "meta":
      case "title":
        return true;
      case "style":
        if (typeof e.precedence != "string" || typeof e.href != "string" || e.href === "") break;
        return true;
      case "link":
        if (typeof e.rel != "string" || typeof e.href != "string" || e.href === "" || e.onLoad || e.onError) break;
        return e.rel === "stylesheet" ? (t = e.disabled, typeof e.precedence == "string" && t == null) : true;
      case "script":
        if (e.async && typeof e.async != "function" && typeof e.async != "symbol" && !e.onLoad && !e.onError && e.src && typeof e.src == "string") return true;
    }
    return false;
  }
  function Nd(t) {
    return !(t.type === "stylesheet" && (t.state.loading & 3) === 0);
  }
  function $h(t, e, a, l) {
    if (a.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== false) && (a.state.loading & 4) === 0) {
      if (a.instance === null) {
        var n = Tn(l.href), u = e.querySelector(Au(n));
        if (u) {
          e = u._p, e !== null && typeof e == "object" && typeof e.then == "function" && (t.count++, t = Vc.bind(t), e.then(t, t)), a.state.loading |= 4, a.instance = u, Gt(u);
          return;
        }
        u = e.ownerDocument || e, l = Ed(l), (n = Ze.get(n)) && Wo(l, n), u = u.createElement("link"), Gt(u);
        var c = u;
        c._p = new Promise(function(i, s) {
          c.onload = i, c.onerror = s;
        }), le(u, "link", l), a.instance = u;
      }
      t.stylesheets === null && (t.stylesheets = /* @__PURE__ */ new Map()), t.stylesheets.set(a, e), (e = a.state.preload) && (a.state.loading & 3) === 0 && (t.count++, a = Vc.bind(t), e.addEventListener("load", a), e.addEventListener("error", a));
    }
  }
  var Po = 0;
  function Wh(t, e) {
    return t.stylesheets && t.count === 0 && Qc(t, t.stylesheets), 0 < t.count || 0 < t.imgCount ? function(a) {
      var l = setTimeout(function() {
        if (t.stylesheets && Qc(t, t.stylesheets), t.unsuspend) {
          var u = t.unsuspend;
          t.unsuspend = null, u();
        }
      }, 6e4 + e);
      0 < t.imgBytes && Po === 0 && (Po = 62500 * xh());
      var n = setTimeout(function() {
        if (t.waitingForImages = false, t.count === 0 && (t.stylesheets && Qc(t, t.stylesheets), t.unsuspend)) {
          var u = t.unsuspend;
          t.unsuspend = null, u();
        }
      }, (t.imgBytes > Po ? 50 : 800) + e);
      return t.unsuspend = a, function() {
        t.unsuspend = null, clearTimeout(l), clearTimeout(n);
      };
    } : null;
  }
  function Vc() {
    if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
      if (this.stylesheets) Qc(this, this.stylesheets);
      else if (this.unsuspend) {
        var t = this.unsuspend;
        this.unsuspend = null, t();
      }
    }
  }
  var Yc = null;
  function Qc(t, e) {
    t.stylesheets = null, t.unsuspend !== null && (t.count++, Yc = /* @__PURE__ */ new Map(), e.forEach(Ih, t), Yc = null, Vc.call(t));
  }
  function Ih(t, e) {
    if (!(e.state.loading & 4)) {
      var a = Yc.get(t);
      if (a) var l = a.get(null);
      else {
        a = /* @__PURE__ */ new Map(), Yc.set(t, a);
        for (var n = t.querySelectorAll("link[data-precedence],style[data-precedence]"), u = 0; u < n.length; u++) {
          var c = n[u];
          (c.nodeName === "LINK" || c.getAttribute("media") !== "not all") && (a.set(c.dataset.precedence, c), l = c);
        }
        l && a.set(null, l);
      }
      n = e.instance, c = n.getAttribute("data-precedence"), u = a.get(c) || l, u === l && a.set(null, n), a.set(c, n), this.count++, l = Vc.bind(this), n.addEventListener("load", l), n.addEventListener("error", l), u ? u.parentNode.insertBefore(n, u.nextSibling) : (t = t.nodeType === 9 ? t.head : t, t.insertBefore(n, t.firstChild)), e.state.loading |= 4;
    }
  }
  var Mu = { $$typeof: ye, Provider: null, Consumer: null, _currentValue: G, _currentValue2: G, _threadCount: 0 };
  function Ph(t, e, a, l, n, u, c, i, s) {
    this.tag = 1, this.containerInfo = t, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Ln(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Ln(0), this.hiddenUpdates = Ln(null), this.identifierPrefix = l, this.onUncaughtError = n, this.onCaughtError = u, this.onRecoverableError = c, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = s, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function xd(t, e, a, l, n, u, c, i, s, y, A, E) {
    return t = new Ph(t, e, a, c, s, y, A, E, i), e = 1, u === true && (e |= 24), u = Ne(3, null, null, e), t.current = u, u.stateNode = t, e = xi(), e.refCount++, t.pooledCache = e, e.refCount++, u.memoizedState = { element: l, isDehydrated: a, cache: e }, Hi(u), t;
  }
  function jd(t) {
    return t ? (t = an, t) : an;
  }
  function Ud(t, e, a, l, n, u) {
    n = jd(n), l.context === null ? l.context = n : l.pendingContext = n, l = $a(e), l.payload = { element: a }, u = u === void 0 ? null : u, u !== null && (l.callback = u), a = Wa(t, l, e), a !== null && (Me(a, t, e), eu(a, t, e));
  }
  function Bd(t, e) {
    if (t = t.memoizedState, t !== null && t.dehydrated !== null) {
      var a = t.retryLane;
      t.retryLane = a !== 0 && a < e ? a : e;
    }
  }
  function ts(t, e) {
    Bd(t, e), (t = t.alternate) && Bd(t, e);
  }
  function Hd(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Tl(t, 67108864);
      e !== null && Me(e, t, 67108864), ts(t, 67108864);
    }
  }
  function Ld(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = He();
      e = Rn(e);
      var a = Tl(t, e);
      a !== null && Me(a, t, e), ts(t, e);
    }
  }
  var Xc = true;
  function ty(t, e, a, l) {
    var n = b.T;
    b.T = null;
    var u = j.p;
    try {
      j.p = 2, es(t, e, a, l);
    } finally {
      j.p = u, b.T = n;
    }
  }
  function ey(t, e, a, l) {
    var n = b.T;
    b.T = null;
    var u = j.p;
    try {
      j.p = 8, es(t, e, a, l);
    } finally {
      j.p = u, b.T = n;
    }
  }
  function es(t, e, a, l) {
    if (Xc) {
      var n = as(l);
      if (n === null) Yo(t, e, l, Zc, a), qd(t, l);
      else if (ly(n, t, e, a, l)) l.stopPropagation();
      else if (qd(t, l), e & 4 && -1 < ay.indexOf(t)) {
        for (; n !== null; ) {
          var u = Ya(n);
          if (u !== null) switch (u.tag) {
            case 3:
              if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                var c = oa(u.pendingLanes);
                if (c !== 0) {
                  var i = u;
                  for (i.pendingLanes |= 2, i.entangledLanes |= 2; c; ) {
                    var s = 1 << 31 - Pt(c);
                    i.entanglements[1] |= s, c &= ~s;
                  }
                  ya(u), (dt & 6) === 0 && (Ec = ce() + 500, gu(0));
                }
              }
              break;
            case 31:
            case 13:
              i = Tl(u, 2), i !== null && Me(i, u, 2), _c(), ts(u, 2);
          }
          if (u = as(l), u === null && Yo(t, e, l, Zc, a), u === n) break;
          n = u;
        }
        n !== null && l.stopPropagation();
      } else Yo(t, e, l, null, a);
    }
  }
  function as(t) {
    return t = We(t), ls(t);
  }
  var Zc = null;
  function ls(t) {
    if (Zc = null, t = Va(t), t !== null) {
      var e = N(t);
      if (e === null) t = null;
      else {
        var a = e.tag;
        if (a === 13) {
          if (t = Q(e), t !== null) return t;
          t = null;
        } else if (a === 31) {
          if (t = $(e), t !== null) return t;
          t = null;
        } else if (a === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated) return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return Zc = t, null;
  }
  function Rd(t) {
    switch (t) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (Ql()) {
          case Xl:
            return 2;
          case _e:
            return 8;
          case yl:
          case Bn:
            return 32;
          case vl:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var ns = false, ol = null, sl = null, rl = null, Du = /* @__PURE__ */ new Map(), Tu = /* @__PURE__ */ new Map(), fl = [], ay = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
  function qd(t, e) {
    switch (t) {
      case "focusin":
      case "focusout":
        ol = null;
        break;
      case "dragenter":
      case "dragleave":
        sl = null;
        break;
      case "mouseover":
      case "mouseout":
        rl = null;
        break;
      case "pointerover":
      case "pointerout":
        Du.delete(e.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Tu.delete(e.pointerId);
    }
  }
  function Eu(t, e, a, l, n, u) {
    return t === null || t.nativeEvent !== u ? (t = { blockedOn: e, domEventName: a, eventSystemFlags: l, nativeEvent: u, targetContainers: [n] }, e !== null && (e = Ya(e), e !== null && Hd(e)), t) : (t.eventSystemFlags |= l, e = t.targetContainers, n !== null && e.indexOf(n) === -1 && e.push(n), t);
  }
  function ly(t, e, a, l, n) {
    switch (e) {
      case "focusin":
        return ol = Eu(ol, t, e, a, l, n), true;
      case "dragenter":
        return sl = Eu(sl, t, e, a, l, n), true;
      case "mouseover":
        return rl = Eu(rl, t, e, a, l, n), true;
      case "pointerover":
        var u = n.pointerId;
        return Du.set(u, Eu(Du.get(u) || null, t, e, a, l, n)), true;
      case "gotpointercapture":
        return u = n.pointerId, Tu.set(u, Eu(Tu.get(u) || null, t, e, a, l, n)), true;
    }
    return false;
  }
  function Gd(t) {
    var e = Va(t.target);
    if (e !== null) {
      var a = N(e);
      if (a !== null) {
        if (e = a.tag, e === 13) {
          if (e = Q(a), e !== null) {
            t.blockedOn = e, Bu(t.priority, function() {
              Ld(a);
            });
            return;
          }
        } else if (e === 31) {
          if (e = $(a), e !== null) {
            t.blockedOn = e, Bu(t.priority, function() {
              Ld(a);
            });
            return;
          }
        } else if (e === 3 && a.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = a.tag === 3 ? a.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function wc(t) {
    if (t.blockedOn !== null) return false;
    for (var e = t.targetContainers; 0 < e.length; ) {
      var a = as(t.nativeEvent);
      if (a === null) {
        a = t.nativeEvent;
        var l = new a.constructor(a.type, a);
        fe = l, a.target.dispatchEvent(l), fe = null;
      } else return e = Ya(a), e !== null && Hd(e), t.blockedOn = a, false;
      e.shift();
    }
    return true;
  }
  function Vd(t, e, a) {
    wc(t) && a.delete(e);
  }
  function ny() {
    ns = false, ol !== null && wc(ol) && (ol = null), sl !== null && wc(sl) && (sl = null), rl !== null && wc(rl) && (rl = null), Du.forEach(Vd), Tu.forEach(Vd);
  }
  function Jc(t, e) {
    t.blockedOn === e && (t.blockedOn = null, ns || (ns = true, D.unstable_scheduleCallback(D.unstable_NormalPriority, ny)));
  }
  var Kc = null;
  function Yd(t) {
    Kc !== t && (Kc = t, D.unstable_scheduleCallback(D.unstable_NormalPriority, function() {
      Kc === t && (Kc = null);
      for (var e = 0; e < t.length; e += 3) {
        var a = t[e], l = t[e + 1], n = t[e + 2];
        if (typeof l != "function") {
          if (ls(l || a) === null) continue;
          break;
        }
        var u = Ya(a);
        u !== null && (t.splice(e, 3), e -= 3, eo(u, { pending: true, data: n, method: a.method, action: l }, l, n));
      }
    }));
  }
  function zn(t) {
    function e(s) {
      return Jc(s, t);
    }
    ol !== null && Jc(ol, t), sl !== null && Jc(sl, t), rl !== null && Jc(rl, t), Du.forEach(e), Tu.forEach(e);
    for (var a = 0; a < fl.length; a++) {
      var l = fl[a];
      l.blockedOn === t && (l.blockedOn = null);
    }
    for (; 0 < fl.length && (a = fl[0], a.blockedOn === null); ) Gd(a), a.blockedOn === null && fl.shift();
    if (a = (t.ownerDocument || t).$$reactFormReplay, a != null) for (l = 0; l < a.length; l += 3) {
      var n = a[l], u = a[l + 1], c = n[ie] || null;
      if (typeof u == "function") c || Yd(a);
      else if (c) {
        var i = null;
        if (u && u.hasAttribute("formAction")) {
          if (n = u, c = u[ie] || null) i = c.formAction;
          else if (ls(n) !== null) continue;
        } else i = c.action;
        typeof i == "function" ? a[l + 1] = i : (a.splice(l, 3), l -= 3), Yd(a);
      }
    }
  }
  function Qd() {
    function t(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({ handler: function() {
        return new Promise(function(c) {
          return n = c;
        });
      }, focusReset: "manual", scroll: "manual" });
    }
    function e() {
      n !== null && (n(), n = null), l || setTimeout(a, 20);
    }
    function a() {
      if (!l && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, { state: u.getState(), info: "react-transition", history: "replace" });
      }
    }
    if (typeof navigation == "object") {
      var l = false, n = null;
      return navigation.addEventListener("navigate", t), navigation.addEventListener("navigatesuccess", e), navigation.addEventListener("navigateerror", e), setTimeout(a, 100), function() {
        l = true, navigation.removeEventListener("navigate", t), navigation.removeEventListener("navigatesuccess", e), navigation.removeEventListener("navigateerror", e), n !== null && (n(), n = null);
      };
    }
  }
  function us(t) {
    this._internalRoot = t;
  }
  Fc.prototype.render = us.prototype.render = function(t) {
    var e = this._internalRoot;
    if (e === null) throw Error(d(409));
    var a = e.current, l = He();
    Ud(a, l, t, e, null, null);
  }, Fc.prototype.unmount = us.prototype.unmount = function() {
    var t = this._internalRoot;
    if (t !== null) {
      this._internalRoot = null;
      var e = t.containerInfo;
      Ud(t.current, 2, null, t, null, null), _c(), e[Ga] = null;
    }
  };
  function Fc(t) {
    this._internalRoot = t;
  }
  Fc.prototype.unstable_scheduleHydration = function(t) {
    if (t) {
      var e = Uu();
      t = { blockedOn: null, target: t, priority: e };
      for (var a = 0; a < fl.length && e !== 0 && e < fl[a].priority; a++) ;
      fl.splice(a, 0, t), a === 0 && Gd(t);
    }
  };
  var Xd = x.version;
  if (Xd !== "19.2.4") throw Error(d(527, Xd, "19.2.4"));
  j.findDOMNode = function(t) {
    var e = t._reactInternals;
    if (e === void 0) throw typeof t.render == "function" ? Error(d(188)) : (t = Object.keys(t).join(","), Error(d(268, t)));
    return t = tt(e), t = t !== null ? Mt(t) : null, t = t === null ? null : t.stateNode, t;
  };
  var uy = { bundleType: 0, version: "19.2.4", rendererPackageName: "react-dom", currentDispatcherRef: b, reconcilerVersion: "19.2.4" };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var kc = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!kc.isDisabled && kc.supportsFiber) try {
      Ke = kc.inject(uy), ht = kc;
    } catch {
    }
  }
  return _u.createRoot = function(t, e) {
    if (!O(t)) throw Error(d(299));
    var a = false, l = "", n = kr, u = $r, c = Wr;
    return e != null && (e.unstable_strictMode === true && (a = true), e.identifierPrefix !== void 0 && (l = e.identifierPrefix), e.onUncaughtError !== void 0 && (n = e.onUncaughtError), e.onCaughtError !== void 0 && (u = e.onCaughtError), e.onRecoverableError !== void 0 && (c = e.onRecoverableError)), e = xd(t, 1, false, null, null, a, l, null, n, u, c, Qd), t[Ga] = e.current, Vo(t), new us(e);
  }, _u.hydrateRoot = function(t, e, a) {
    if (!O(t)) throw Error(d(299));
    var l = false, n = "", u = kr, c = $r, i = Wr, s = null;
    return a != null && (a.unstable_strictMode === true && (l = true), a.identifierPrefix !== void 0 && (n = a.identifierPrefix), a.onUncaughtError !== void 0 && (u = a.onUncaughtError), a.onCaughtError !== void 0 && (c = a.onCaughtError), a.onRecoverableError !== void 0 && (i = a.onRecoverableError), a.formState !== void 0 && (s = a.formState)), e = xd(t, 1, true, e, a ?? null, l, n, s, u, c, i, Qd), e.context = jd(null), a = e.current, l = He(), l = Rn(l), n = $a(l), n.callback = null, Wa(a, n, l), a = l, e.current.lanes = a, ke(e, a), ya(e), t[Ga] = e.current, Vo(t), new Fc(e);
  }, _u.version = "19.2.4", _u;
}
var kd;
function Sy() {
  if (kd) return is.exports;
  kd = 1;
  function D() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(D);
    } catch (x) {
      console.error(x);
    }
  }
  return D(), is.exports = gy(), is.exports;
}
var py = Sy();
const by = "modulepreload", Ay = function(D) {
  return "/" + D;
}, $d = {}, he = function(x, U, d) {
  let O = Promise.resolve();
  if (U && U.length > 0) {
    let nt = function(tt) {
      return Promise.all(tt.map((Mt) => Promise.resolve(Mt).then((V) => ({ status: "fulfilled", value: V }), (V) => ({ status: "rejected", reason: V }))));
    };
    document.getElementsByTagName("link");
    const Q = document.querySelector("meta[property=csp-nonce]"), $ = Q?.nonce || Q?.getAttribute("nonce");
    O = nt(U.map((tt) => {
      if (tt = Ay(tt), tt in $d) return;
      $d[tt] = true;
      const Mt = tt.endsWith(".css"), V = Mt ? '[rel="stylesheet"]' : "";
      if (document.querySelector(`link[href="${tt}"]${V}`)) return;
      const F = document.createElement("link");
      if (F.rel = Mt ? "stylesheet" : by, Mt || (F.as = "script"), F.crossOrigin = "", F.href = tt, $ && F.setAttribute("nonce", $), document.head.appendChild(F), Mt) return new Promise((Bt, it) => {
        F.addEventListener("load", Bt), F.addEventListener("error", () => it(new Error(`Unable to preload CSS for ${tt}`)));
      });
    }));
  }
  function N(Q) {
    const $ = new Event("vite:preloadError", { cancelable: true });
    if ($.payload = Q, window.dispatchEvent($), !$.defaultPrevented) throw Q;
  }
  return O.then((Q) => {
    for (const $ of Q || []) $.status === "rejected" && N($.reason);
    return x().catch(N);
  });
};
const em = (...D) => D.filter((x, U, d) => !!x && x.trim() !== "" && d.indexOf(x) === U).join(" ").trim();
const Oy = (D) => D.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const My = (D) => D.replace(/^([A-Z])|[\s-_]+(\w)/g, (x, U, d) => d ? d.toUpperCase() : U.toLowerCase());
const Wd = (D) => {
  const x = My(D);
  return x.charAt(0).toUpperCase() + x.slice(1);
};
var Dy = { xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
const Ty = (D) => {
  for (const x in D) if (x.startsWith("aria-") || x === "role" || x === "title") return true;
  return false;
};
const Ey = B.forwardRef(({ color: D = "currentColor", size: x = 24, strokeWidth: U = 2, absoluteStrokeWidth: d, className: O = "", children: N, iconNode: Q, ...$ }, nt) => B.createElement("svg", { ref: nt, ...Dy, width: x, height: x, stroke: D, strokeWidth: d ? Number(U) * 24 / Number(x) : U, className: em("lucide", O), ...!N && !Ty($) && { "aria-hidden": "true" }, ...$ }, [...Q.map(([tt, Mt]) => B.createElement(tt, Mt)), ...Array.isArray(N) ? N : [N]]));
const Nt = (D, x) => {
  const U = B.forwardRef(({ className: d, ...O }, N) => B.createElement(Ey, { ref: N, iconNode: x, className: em(`lucide-${Oy(Wd(D))}`, `lucide-${D}`, d), ...O }));
  return U.displayName = Wd(D), U;
};
const zy = [["path", { d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2", key: "169zse" }]], _y = Nt("activity", zy);
const Cy = [["path", { d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z", key: "hh9hay" }], ["path", { d: "m3.3 7 8.7 5 8.7-5", key: "g66t2b" }], ["path", { d: "M12 22V12", key: "d0xqtd" }]], Ny = Nt("box", Cy);
const xy = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }], ["path", { d: "M18 17V9", key: "2bz60n" }], ["path", { d: "M13 17V5", key: "1frdt8" }], ["path", { d: "M8 17v-3", key: "17ska0" }]], jy = Nt("chart-column", xy);
const Uy = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }], ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]], am = Nt("circle-alert", Uy);
const By = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]], Hy = Nt("circle-check", By);
const Ly = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", key: "1u773s" }], ["path", { d: "M12 17h.01", key: "p32p05" }]], Ry = Nt("circle-question-mark", Ly);
const qy = [["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }], ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", key: "116196" }], ["path", { d: "M12 11h4", key: "1jrz19" }], ["path", { d: "M12 16h4", key: "n85exb" }], ["path", { d: "M8 11h.01", key: "1dfujw" }], ["path", { d: "M8 16h.01", key: "18s6g9" }]], Gy = Nt("clipboard-list", qy);
const Vy = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }], ["path", { d: "M2 12h20", key: "9i4pu4" }]], Yy = Nt("globe", Vy);
const Qy = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M12 16v-4", key: "1dtifu" }], ["path", { d: "M12 8h.01", key: "e9boi3" }]], Xy = Nt("info", Qy);
const Zy = [["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z", key: "zw3jo" }], ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12", key: "1wduqc" }], ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17", key: "kqbvx6" }]], wy = Nt("layers", Zy);
const Jy = [["rect", { width: "7", height: "9", x: "3", y: "3", rx: "1", key: "10lvy0" }], ["rect", { width: "7", height: "5", x: "14", y: "3", rx: "1", key: "16une8" }], ["rect", { width: "7", height: "9", x: "14", y: "12", rx: "1", key: "1hutg5" }], ["rect", { width: "7", height: "5", x: "3", y: "16", rx: "1", key: "ldoo1y" }]], Ky = Nt("layout-dashboard", Jy);
const Fy = [["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }], ["path", { d: "M21 12H9", key: "dn1m92" }], ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]], ky = Nt("log-out", Fy);
const $y = [["path", { d: "M4 5h16", key: "1tepv9" }], ["path", { d: "M4 12h16", key: "1lakjw" }], ["path", { d: "M4 19h16", key: "1djgab" }]], Wy = Nt("menu", $y);
const Iy = [["path", { d: "M12 17v5", key: "bb1du9" }], ["path", { d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89", key: "znwnzq" }], ["path", { d: "m2 2 20 20", key: "1ooewy" }], ["path", { d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11", key: "c9qhm2" }]], Py = Nt("pin-off", Iy);
const t0 = [["path", { d: "M12 17v5", key: "bb1du9" }], ["path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z", key: "1nkz8b" }]], e0 = Nt("pin", t0);
const a0 = [["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }], ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13", key: "6uklza" }]], l0 = Nt("redo-2", a0);
const n0 = [["path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915", key: "1i5ecw" }], ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]], Id = Nt("settings", n0);
const u0 = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", key: "oel41y" }], ["path", { d: "M12 8v4", key: "1got3b" }], ["path", { d: "M12 16h.01", key: "1drbdi" }]], c0 = Nt("shield-alert", u0);
const i0 = [["circle", { cx: "8", cy: "21", r: "1", key: "jimo8o" }], ["circle", { cx: "19", cy: "21", r: "1", key: "13723u" }], ["path", { d: "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12", key: "9zh506" }]], o0 = Nt("shopping-cart", i0);
const s0 = [["path", { d: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18", key: "gugj83" }]], r0 = Nt("table-2", s0);
const f0 = [["path", { d: "M16 7h6v6", key: "box55l" }], ["path", { d: "m22 7-8.5 8.5-5-5L2 17", key: "1t1m79" }]], d0 = Nt("trending-up", f0);
const m0 = [["path", { d: "M9 14 4 9l5-5", key: "102s5s" }], ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]], h0 = Nt("undo-2", m0);
const y0 = [["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }], ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]], Pd = Nt("users", y0);
const v0 = [["path", { d: "M18 6 6 18", key: "1bl5f8" }], ["path", { d: "m6 6 12 12", key: "d8bk6v" }]], g0 = Nt("x", v0), S0 = () => {
  const D = new Error("Supabase env is missing (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)."), x = () => {
    const d = { select: () => d, insert: () => d, update: () => d, delete: () => d, upsert: () => d, order: () => d, eq: () => d, neq: () => d, gt: () => d, gte: () => d, lt: () => d, lte: () => d, in: () => d, single: () => d, maybeSingle: () => d, then: (O) => O({ data: null, error: D }) };
    return d;
  }, U = async () => ({ data: null, error: D });
  return { from: () => x(), auth: { signInWithPassword: U, signOut: U, getSession: U, onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {
  } } } }) } };
}, ql = S0(), p0 = "http://127.0.0.1:8790";
async function De(D, { token: x, ...U } = {}) {
  const d = { "Content-Type": "application/json", ...U.headers || {} };
  x && (d.Authorization = `Bearer ${x}`);
  const O = await fetch(`${p0}${D}`, { ...U, headers: d }), Q = (O.headers.get("content-type") || "").includes("application/json") ? await O.json() : await O.text();
  if (!O.ok) throw new Error(Q?.error || Q || `HTTP ${O.status}`);
  return Q;
}
const ml = (D) => String(D ?? "").normalize("NFKC").replace(/\s+/g, " ").trim(), lm = B.createContext(), b0 = ({ children: D }) => {
  const U = "df_local_snapshot_v1", d = "df_local_recovery_v1_done", O = { customers: "df_customers", products: "df_products", forecast: "df_forecast", advPartNumbers: "df_adv_part_numbers", customerInventory: "df_customer_inventory", weeklyForecast: "df_weekly_forecast", detailedOrders: "df_detailed_orders", ordersSummary: "df_orders", rfqBomList: "df_rfq_bom_list", versions: "df_versions", activeVersionId: "df_active_version_id" }, N = (f, o) => {
    try {
      const v = localStorage.getItem(f);
      return v ? JSON.parse(v) : o;
    } catch {
      return o;
    }
  }, Q = (f) => Array.isArray(f) && f.length > 0, $ = (f) => !!f && typeof f == "object" && !Array.isArray(f) && Object.keys(f).length > 0, nt = (f) => {
    let o = [];
    if (Array.isArray(f.items)) o = f.items;
    else if (typeof f.items == "string") {
      try {
        o = JSON.parse(f.items);
      } catch {
      }
      Array.isArray(o) || (o && typeof o == "object" ? o = Object.values(o) : o = []);
    } else f.items && typeof f.items == "object" && (o = Object.values(f.items));
    return { id: f.id, name: f.name, topPartNo: f.top_part_no || f.topPartNo, description: ml(f.description), version: f.version, items: o, changeLog: f.change_log || f.changeLog || [], savedBy: f.saved_by || f.savedBy };
  }, tt = (() => {
    const f = "".trim(), o = f ? f.split(",").map((M) => M.trim()).filter(Boolean) : [], v = ["http://127.0.0.1:3001/api", "http://127.0.0.1:8790".replace(/\/$/, "") + "/api"];
    return Array.from(/* @__PURE__ */ new Set([...o, ...v])).map((M) => M.replace(/\/$/, ""));
  })(), Mt = async (f, o = {}, v = 6e3) => {
    const M = new AbortController(), z = setTimeout(() => M.abort(), v);
    try {
      return await fetch(f, { ...o, signal: M.signal });
    } finally {
      clearTimeout(z);
    }
  }, V = async () => {
    let f = null;
    const o = localStorage.getItem(ht), v = o ? { Authorization: `Bearer ${o}` } : void 0, M = (L) => {
      const H = String(L || "").replace(/\/$/, "");
      return H ? /\/api$/i.test(H) ? [{ root: H, health: `${H}/health`, boms: `${H}/boms` }] : [{ root: H, health: `${H}/health`, boms: `${H}/boms` }, { root: `${H}/api`, health: `${H}/api/health`, boms: `${H}/api/boms` }] : [];
    }, z = Array.from(/* @__PURE__ */ new Set(["http://127.0.0.1:3001/api", "http://127.0.0.1:3001", ...tt, "http://127.0.0.1:5174/api", "http://127.0.0.1:5174"]));
    for (const L of z) for (const H of M(L)) try {
      const w = await Mt(H.boms, { headers: v }, 12e3);
      if (!w.ok) throw new Error(`RFQ BOM API ${w.status}`);
      const st = await w.json();
      return { rows: (Array.isArray(st) ? st : Array.isArray(st?.data) ? st.data : []).map(nt), sourceBase: H.root };
    } catch (w) {
      f = w;
    }
    const C = z.join(", "), Z = String(f?.message || "").includes("Unexpected token '<'"), _ = f?.name === "AbortError" ? "request timeout" : Z ? "endpoint returned HTML instead of JSON API" : f?.message || "unknown error";
    throw new Error(`Unable to reach RFQ BOM API (${C}): ${_}`);
  }, F = B.useMemo(() => {
    const f = [], o = /* @__PURE__ */ new Date();
    for (let v = 0; v < 13; v++) {
      const M = new Date(o.getFullYear(), o.getMonth() + v, 1);
      f.push({ label: M.toLocaleString("default", { month: "short", year: "2-digit" }), key: `${M.getFullYear()}-${(M.getMonth() + 1).toString().padStart(2, "0")}` });
    }
    return f;
  }, []), [Bt, it] = B.useState([]), [oe, ea] = B.useState(true), [Ft, Ht] = B.useState([]), [ye, aa] = B.useState(true), [va, we] = B.useState({}), [Wt, xt] = B.useState([]), [ga, Vl] = B.useState(true), [Ha, At] = B.useState({ source: "local-cache", warning: "", hasLocalCache: false }), [Je, qt] = B.useState({}), [se, b] = B.useState({}), [j, G] = B.useState({}), [ot, W] = B.useState({}), [It, Tt] = B.useState(true), [et, mt] = B.useState({}), [Le, la] = B.useState(true), [La, ze] = B.useState([]), [Ra, _n] = B.useState(true), [na, ua] = B.useState([]), [hl, ue] = B.useState(null), [Cn, Nn] = B.useState(true), [Ic, xn] = B.useState([]), [Yl, jn] = B.useState(false), [Un, ca] = B.useState({ show: false, type: "info", message: "", onConfirm: null, onCancel: null }), ia = B.useRef(null), ce = B.useRef(""), Ql = B.useRef({}), Xl = B.useRef(null), _e = (f, o) => {
    const v = JSON.stringify(o);
    v !== Ql.current[f] && (localStorage.setItem(f, v), Ql.current[f] = v);
  }, yl = (f) => {
    try {
      const o = JSON.stringify(f);
      o !== ce.current && (localStorage.setItem(U, o), ce.current = o), _e(O.customers, f.customers || []), _e(O.products, f.products || []), _e(O.forecast, f.forecastData || {}), _e(O.advPartNumbers, f.advPartNumbers || {}), _e(O.customerInventory, f.customerInventory || {}), _e(O.weeklyForecast, f.weeklyData || {}), _e(O.detailedOrders, f.detailedOrders || []), _e(O.ordersSummary, f.ordersData || {}), _e(O.rfqBomList, f.rfqBomList || []), _e(O.versions, f.versions || []);
      const v = f.activeVersionId || "";
      v !== Ql.current[O.activeVersionId] && (localStorage.setItem(O.activeVersionId, v), Ql.current[O.activeVersionId] = v);
    } catch (o) {
      console.error("Persist local snapshot failed:", o);
    }
  };
  B.useEffect(() => {
    (async () => {
      try {
        const o = N(U, null);
        if (!!o && typeof o == "object") {
          it(Array.isArray(o.customers) ? o.customers : []), Ht(Array.isArray(o.products) ? o.products : []), qt(o.forecastData && typeof o.forecastData == "object" ? o.forecastData : {}), b(o.advPartNumbers && typeof o.advPartNumbers == "object" ? o.advPartNumbers : {}), G(o.customerInventory && typeof o.customerInventory == "object" ? o.customerInventory : {}), W(o.weeklyData && typeof o.weeklyData == "object" ? o.weeklyData : {}), ze(Array.isArray(o.detailedOrders) ? o.detailedOrders : []), mt(o.ordersData && typeof o.ordersData == "object" ? o.ordersData : {}), xt(Array.isArray(o.rfqBomList) ? o.rfqBomList : []);
          const M = Array.isArray(o.versions) ? o.versions.filter((z) => z && typeof z == "object" && z.id) : [];
          ua(M), ue(o.activeVersionId || (M.length > 0 ? M[M.length - 1].id : null)), At({ source: Array.isArray(o.rfqBomList) && o.rfqBomList.length > 0 ? "local-cache" : "local-cache-empty", warning: Array.isArray(o.rfqBomList) && o.rfqBomList.length > 0 ? "" : "Local BOM cache is empty. Forecast is not currently connected to a shared BOM source.", hasLocalCache: Array.isArray(o.rfqBomList) && o.rfqBomList.length > 0 });
        } else {
          const M = N(O.customers, null), z = N(O.products, null), C = N(O.forecast, null), Z = N(O.advPartNumbers, null), _ = N(O.customerInventory, null), L = N(O.weeklyForecast, null), H = N(O.rfqBomList, null), w = N(O.detailedOrders, null), st = N(O.ordersSummary, null), k = N(O.versions, null), ut = localStorage.getItem(O.activeVersionId), Et = localStorage.getItem(d) === "true", ge = !Q(M) && !Q(z) && !$(C) && !Q(w) && !$(st) && !Q(k) && !Q(H), Vt = !Et && ge, re = false, Dt = false, fe = $(C) || $(L) || $(_) || $(Z), We = false, [pa, Al, ci] = await Promise.all([re ? ql.from("customers").select("id,code,name,region,is_deleted").order("created_at", { ascending: true }) : Promise.resolve(null), Dt ? ql.from("products").select("id,part_no,description").order("part_no", { ascending: true }) : Promise.resolve(null), We ? ql.from("forecast_data").select("customer_id,product_part_no,month_key,quantity") : Promise.resolve(null)]);
          it(Array.isArray(M) ? M : []), Ht(Array.isArray(z) ? z : []), qt(C || {}), b(Z || {}), G(_ || {}), W(L || {});
          const Yn = Vt || !Q(w), Yu = Vt || !Q(k), [$l, fa] = await Promise.all([Yn ? ql.from("detailed_orders").select("*") : Promise.resolve(null), Yu ? ql.from("forecast_versions").select("*") : Promise.resolve(null)]);
          if (ze(Array.isArray(w) ? w : []), st && typeof st == "object") mt(st);
          else {
            const kt = {};
            Array.isArray(w) && w.forEach((Jt) => {
              const de = `${Jt.customerId}_${Jt.productId}`;
              kt[de] || (kt[de] = Array(13).fill(0)), !Jt.isTerminated && Jt.monthIndex >= 0 && Jt.monthIndex < 13 && (kt[de][Jt.monthIndex] += parseInt(Jt.quantity) || 0);
            }), mt(kt);
          }
          {
            const kt = Array.isArray(k) ? k.filter((Jt) => Jt && typeof Jt == "object" && Jt.id) : [];
            ua(kt), ut ? ue(ut) : kt.length > 0 && ue(kt[kt.length - 1].id);
          }
          Q(H) ? (xt(H), At({ source: "local-cache", warning: "", hasLocalCache: true })) : xt([]);
          try {
            const { rows: kt } = await V();
            Q(kt) ? (xt(kt), At({ source: Q(H) ? "local-cache+api-refresh" : "rfq-api", warning: "", hasLocalCache: true })) : Q(H) || At({ source: "rfq-api-empty", warning: "RFQ BOM API returned no BOM records.", hasLocalCache: false });
          } catch (kt) {
            if (Vt) {
              const { data: Jt, error: de } = await ql.from("boms").select("*");
              if (de) Q(H) || (console.error("Error recovering BOMs from remote source:", de), At({ source: "rfq-api+remote-failed", warning: "Unable to reach RFQ API and remote BOM source; no local BOM cache found.", hasLocalCache: false }));
              else {
                const Wl = (Jt || []).map(nt);
                xt(Wl), At({ source: "remote-bootstrap", warning: "", hasLocalCache: Wl.length > 0 });
              }
            } else Q(H) || At({ source: "rfq-api-unavailable", warning: "RFQ BOM API is unavailable and no local BOM cache exists.", hasLocalCache: false });
            console.warn("RFQ BOM API refresh failed:", kt);
          }
          Vt && localStorage.setItem(d, "true");
        }
      } catch (o) {
        console.error("Error fetching data from Supabase:", o);
      } finally {
        ea(false), aa(false), Tt(false), la(false), _n(false), Nn(false), Vl(false), jn(true);
      }
    })();
  }, []);
  const [Bn, vl] = B.useState(/* @__PURE__ */ new Set()), [Nu, Hn] = B.useState(/* @__PURE__ */ new Set()), Ke = "rfq_session", ht = "rfq_api_token", [gt, Pt] = B.useState(() => {
    const f = localStorage.getItem(Ke);
    if (!f) return null;
    try {
      const o = JSON.parse(f);
      return o && typeof o == "object" ? o : null;
    } catch {
      return localStorage.removeItem(Ke), null;
    }
  }), [Pc, Zl] = B.useState(false), gl = [["customers", oe], ["products", ye], ["forecasts", It], ["orders", Le || Ra], ["boms", ga], ["versions", Cn]].filter(([, f]) => f).map(([f]) => f), Sl = gl.length > 0, wl = Sl ? `Loading: ${gl.join(", ")}` : "All data synced", oa = (f) => {
    try {
      return btoa(unescape(encodeURIComponent(f)));
    } catch {
      return btoa(f);
    }
  }, Fe = "admin", qa = "admin", xu = () => {
    const f = oa(qa), o = N("df_users", []), v = Array.isArray(o) ? o : [], M = v.findIndex((C) => String(C?.username || "").trim().toLowerCase() === Fe);
    if (M >= 0) {
      const C = v[M] || {}, Z = { ...C, name: C.name || "Admin", username: Fe, role: "admin", password: f }, _ = [...v];
      return _[M] = Z, localStorage.setItem("df_users", JSON.stringify(_)), _;
    }
    const z = [...v, { id: `user-admin-${Date.now()}`, name: "Admin", username: Fe, email: "", role: "admin", password: f }];
    return localStorage.setItem("df_users", JSON.stringify(z)), z;
  };
  B.useEffect(() => {
    try {
      xu();
    } catch (f) {
      console.error("Failed to ensure default admin user:", f);
    }
  }, []);
  const ju = async (f, o) => {
    const v = String(f || "").trim().toLowerCase(), M = String(o || "").trim();
    if (Zl(true), v === Fe && M === qa) {
      const L = xu(), H = Array.isArray(L) ? L.find((st) => String(st?.username || "").trim().toLowerCase() === Fe) : null, w = { id: H?.id || `user-admin-${Date.now()}`, name: H?.name || "Admin", username: Fe, email: H?.email || "", role: "admin", permissions: {}, authMode: "local" };
      return Pt(w), localStorage.setItem(Ke, JSON.stringify(w)), Zl(false), w;
    }
    const z = oa(M), C = N("df_users", []), Z = Array.isArray(C) ? C.find((L) => String(L?.username || "").trim().toLowerCase() === v && L.password === z) : null;
    if (!Z) throw Zl(false), new Error("Invalid username or password");
    const _ = { id: Z.id, name: Z.name, username: Z.username, email: Z.email, role: Z.role, permissions: {}, authMode: "local" };
    return Pt(_), localStorage.setItem(Ke, JSON.stringify(_)), Zl(false), _;
  }, Ln = () => {
    Pt(null), localStorage.removeItem(Ke), localStorage.removeItem(ht);
  };
  B.useEffect(() => {
    const f = localStorage.getItem(ht);
    if (!f || !gt || gt.authMode !== "api") return;
    let o = false;
    return (async () => {
      try {
        const v = await De("/api/bootstrap", { token: f });
        if (o) return;
        const M = Array.isArray(v?.customers) ? v.customers : [], z = Array.isArray(v?.products) ? v.products : [], C = Array.isArray(v?.boms) ? v.boms : [], Z = Array.isArray(v?.forecastRows) ? v.forecastRows : [];
        it(M), Ht(z), xt(C.map((L, H) => ({ id: L.id || `api-bom-${H}`, topPartNo: L.topPartNo, partNo: L.componentPartNo, quantity: L.qty, description: L.description || "" })));
        const _ = {};
        Z.forEach((L) => {
          const H = String(L.customerId), w = String(L.partNo || ""), st = String(L.monthKey || ""), k = F.findIndex((Et) => Et.key === st);
          if (k < 0 || !w) return;
          const ut = `${H}_${w}`;
          _[ut] || (_[ut] = Array(13).fill(0)), _[ut][k] = Number(L.qty || 0);
        }), qt(_);
      } catch (v) {
        console.error("API bootstrap failed, keep local snapshot:", v);
      }
    })(), () => {
      o = true;
    };
  }, [gt, F]), B.useEffect(() => {
    if (!Yl) return;
    const f = { customers: Bt, products: Ft, forecastData: Je, advPartNumbers: se, customerInventory: j, weeklyData: ot, detailedOrders: La, ordersData: et, rfqBomList: Wt, versions: na, activeVersionId: hl || null };
    return Xl.current = f, ia.current && clearTimeout(ia.current), ia.current = setTimeout(() => {
      yl(f);
    }, 300), () => {
      ia.current && clearTimeout(ia.current);
    };
  }, [Yl, Bt, Ft, Je, se, j, ot, La, et, Wt, na, hl]), B.useEffect(() => {
    const f = () => {
      ia.current && (clearTimeout(ia.current), ia.current = null), Xl.current && yl(Xl.current);
    };
    return window.addEventListener("pagehide", f), window.addEventListener("beforeunload", f), () => {
      f(), window.removeEventListener("pagehide", f), window.removeEventListener("beforeunload", f);
    };
  }, []);
  const [ke, ti] = B.useState([]), [sa, Jl] = B.useState(-1), Kl = (f) => {
    const o = { customers: JSON.parse(JSON.stringify(Bt)), forecast: JSON.parse(JSON.stringify(Je)), advPartNumbers: JSON.parse(JSON.stringify(se)), inventory: JSON.parse(JSON.stringify(j)), weekly: JSON.parse(JSON.stringify(ot)), orders: JSON.parse(JSON.stringify(et)), terminatedOrders: new Set(Bn), terminatedBoms: new Set(Nu) };
    ti((v) => {
      const z = [...v.slice(0, sa + 1), o].slice(-50);
      return Jl(z.length - 1), z;
    });
  }, Rn = () => {
    if (sa > 0) {
      const f = sa - 1, o = ke[f];
      it(o.customers), qt(o.forecast), o.advPartNumbers && b(o.advPartNumbers), o.inventory && G(o.inventory), o.weekly && W(o.weekly), mt(o.orders), vl(new Set(o.terminatedOrders || [])), Hn(new Set(o.terminatedBoms || [])), Jl(f);
    }
  }, qn = () => {
    if (sa < ke.length - 1) {
      const f = sa + 1, o = ke[f];
      it(o.customers), qt(o.forecast), o.advPartNumbers && b(o.advPartNumbers), o.inventory && G(o.inventory), o.weekly && W(o.weekly), mt(o.orders), vl(new Set(o.terminatedOrders || [])), Hn(new Set(o.terminatedBoms || [])), Jl(f);
    }
  };
  B.useEffect(() => {
    ke.length === 0 && Kl();
  }, []);
  const Uu = async (f) => {
    const o = localStorage.getItem(ht);
    gt?.authMode === "api" && o && await De(`/api/customers/${f}/status`, { method: "PUT", token: o, body: JSON.stringify({ isDeleted: true }) }), it((v) => v.map((M) => M.id === f ? { ...M, isDeleted: true, is_deleted: true } : M));
  }, Bu = async (f, o) => {
    const v = localStorage.getItem(ht);
    gt?.authMode === "api" && v && await De(`/api/customers/${f}/status`, { method: "PUT", token: v, body: JSON.stringify({ isDeleted: !!o }) }), it((M) => M.map((z) => z.id === f ? { ...z, isDeleted: o, is_deleted: o } : z));
  }, ra = async () => {
    const f = localStorage.getItem(ht);
    gt?.authMode === "api" && f && await De("/api/customers/delete-all", { method: "PUT", token: f }), it((o) => o.map((v) => ({ ...v, isDeleted: true, is_deleted: true })));
  }, wt = async (f, o, v, M, z = null) => {
    const C = parseInt(M) || 0, Z = `${f}_${o}`, _ = `${Z}_${v}`;
    if (z !== null) {
      const H = [...ot[_] || Array(4).fill(Math.round((Je[Z]?.[v] || 0) / 4))];
      H[z] = C;
      const w = H.reduce((k, ut) => k + ut, 0), st = localStorage.getItem(ht);
      gt?.authMode === "api" && st && (await De("/api/forecast/cell", { method: "PUT", token: st, body: JSON.stringify({ customerId: String(f), partNo: o, monthKey: `${v}-${z}`, qty: C }) }), await De("/api/forecast/cell", { method: "PUT", token: st, body: JSON.stringify({ customerId: String(f), partNo: o, monthKey: String(v), qty: w }) })), W((k) => ({ ...k, [_]: H })), qt((k) => {
        const ut = [...k[Z] || Array(13).fill(0)];
        return ut[v] = w, { ...k, [Z]: ut };
      });
    } else {
      const L = localStorage.getItem(ht);
      gt?.authMode === "api" && L && await De("/api/forecast/cell", { method: "PUT", token: L, body: JSON.stringify({ customerId: String(f), partNo: o, monthKey: String(v), qty: C }) });
      const H = Array(4).fill(Math.round(C / 4));
      W((w) => ({ ...w, [_]: H })), qt((w) => {
        const st = [...w[Z] || Array(13).fill(0)];
        return st[v] = C, { ...w, [Z]: st };
      });
    }
  }, ie = (f, o, v) => {
    const M = Math.max(0, parseInt(v, 10) || 0), z = `${f}_${o}`;
    G((C) => ({ ...C, [z]: M }));
  }, Ga = (f, o, v) => {
    const M = `${f}_${o}`, z = String(v || "").trim();
    b((C) => ({ ...C, [M]: z }));
  }, Fl = (f) => {
    const o = f && typeof f == "object" ? f : {};
    return Object.prototype.hasOwnProperty.call(o, "forecastData") || Object.prototype.hasOwnProperty.call(o, "weeklyData") || Object.prototype.hasOwnProperty.call(o, "advPartNumbers") || Object.prototype.hasOwnProperty.call(o, "customerInventory") || Object.prototype.hasOwnProperty.call(o, "ordersData") ? { forecastData: o.forecastData && typeof o.forecastData == "object" ? o.forecastData : {}, weeklyData: o.weeklyData && typeof o.weeklyData == "object" ? o.weeklyData : {}, advPartNumbers: o.advPartNumbers && typeof o.advPartNumbers == "object" ? o.advPartNumbers : {}, customerInventory: o.customerInventory && typeof o.customerInventory == "object" ? o.customerInventory : {}, ordersData: o.ordersData && typeof o.ordersData == "object" ? o.ordersData : {}, monthKeys: Array.isArray(o.monthKeys) ? o.monthKeys : [] } : { forecastData: o, weeklyData: {}, advPartNumbers: {}, customerInventory: {}, ordersData: {}, monthKeys: [] };
  }, ei = (f) => {
    const o = na.find((v) => v.id === f);
    if (o) {
      Kl();
      const v = Fl(o.data);
      qt(JSON.parse(JSON.stringify(v.forecastData))), W(JSON.parse(JSON.stringify(v.weeklyData))), b(JSON.parse(JSON.stringify(v.advPartNumbers))), G(JSON.parse(JSON.stringify(v.customerInventory))), mt(JSON.parse(JSON.stringify(v.ordersData))), ue(f);
    }
  }, ai = async (f, o = {}, v = {}, M = {}, z = null) => {
    const C = [], _ = Math.min(3, Math.max(0, Math.floor(((/* @__PURE__ */ new Date()).getDate() - 1) / 7))), L = `W${_ + 1}`, H = (k, ut) => {
      const Et = Math.max(0, Number(ut) || 0);
      if (Et === 0) return [0, 0, 0, 0];
      const ge = k === 0 ? _ : 0, Vt = 4 - ge;
      if (Vt <= 0) return [0, 0, 0, Et];
      const re = Math.floor(Et / Vt);
      let Dt = Et - re * Vt;
      const fe = [0, 0, 0, 0];
      for (let We = ge; We < 4; We++) fe[We] = re + (Dt > 0 ? 1 : 0), Dt > 0 && Dt--;
      return fe;
    };
    Object.keys(o).forEach((k) => {
      const [ut, Et, ge] = k.split("_"), Vt = o[k], re = Vt.reduce((Dt, fe) => Dt + fe, 0);
      Vt.forEach((Dt, fe) => {
        C.push({ customer_id: ut, product_part_no: Et, month_key: `${ge}-${fe}`, quantity: Dt });
      }), C.push({ customer_id: ut, product_part_no: Et, month_key: String(ge), quantity: re }), f[`${ut}_${Et}`];
    }), Object.keys(f).forEach((k) => {
      const [ut, Et] = k.split("_");
      f[k].forEach((ge, Vt) => {
        if (o[`${k}_${Vt}`]) return;
        C.push({ customer_id: ut, product_part_no: Et, month_key: String(Vt), quantity: ge });
        const re = H(Vt, ge);
        for (let Dt = 0; Dt < 4; Dt++) C.push({ customer_id: ut, product_part_no: Et, month_key: `${Vt}-${Dt}`, quantity: re[Dt] });
      });
    });
    const w = localStorage.getItem(ht);
    if (gt?.authMode === "api" && w) {
      const k = C.map((ut) => ({ customerId: ut.customer_id, partNo: ut.product_part_no, monthKey: ut.month_key, qty: ut.quantity }));
      await De("/api/forecast/import", { method: "POST", token: w, body: JSON.stringify({ rows: k, exceptions: [], importMeta: { anchorWeek: L, rule: "month0-start-from-current-week", ...z && typeof z == "object" ? z : {} } }) });
    }
    b((k) => ({ ...k, ...M })), G((k) => ({ ...k, ...v })), W((k) => ({ ...k, ...o }));
    let st = null;
    return qt((k) => {
      const ut = { ...k };
      return Object.keys(f).forEach((Et) => {
        ut[Et] = [...f[Et]];
      }), Object.keys(o).forEach((Et) => {
        const [ge, Vt, re] = Et.split("_"), Dt = Number(re), fe = `${ge}_${Vt}`;
        ut[fe] || (ut[fe] = Array(13).fill(0)), ut[fe][Dt] = o[Et].reduce((We, pa) => We + pa, 0);
      }), st = JSON.parse(JSON.stringify(ut)), ut;
    }), ue("unsaved"), { upsertedRows: C.length, monthlyKeys: Object.keys(f).length, weeklyKeys: Object.keys(o).length, inventoryKeys: Object.keys(v).length, advPartNoKeys: Object.keys(M).length, anchorWeek: L, nextForecastData: st };
  }, Hu = async (f = {}) => {
    const o = Object.entries(f || {}).map(([z, C]) => ({ partNo: String(z || "").trim(), description: ml(C) })).filter((z) => z.partNo);
    if (o.length === 0) return { upserted: 0 };
    const v = localStorage.getItem(ht);
    if (gt?.authMode === "api" && v) for (const z of o) try {
      await De("/api/products", { method: "POST", token: v, body: JSON.stringify({ partNo: z.partNo, description: z.description || "" }) });
    } catch (C) {
      console.error("Error upserting imported product via API:", C);
    }
    const M = new Map(o.map((z) => [z.partNo.toLowerCase(), z]));
    return Ht((z) => {
      const C = [...z || []], Z = new Map(C.map((_, L) => [String(_.partNo || "").trim().toLowerCase(), L]));
      return o.forEach((_) => {
        const L = _.partNo.toLowerCase(), H = Z.get(L);
        H === void 0 ? C.push({ id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, partNo: _.partNo, description: ml(_.description) }) : _.description && (C[H] = { ...C[H], description: ml(_.description) });
      }), C.forEach((_, L) => {
        const H = String(_.partNo || "").trim().toLowerCase(), w = M.get(H);
        if (!w) return;
        const st = ml(w.description || _.description || "");
        C[L] = { ..._, description: st };
      }), C;
    }), { upserted: o.length };
  }, pl = async (f) => {
    const o = f.map((v) => ({ id: `odr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, orderNo: v.orderId, customerId: v.customerId, customerName: v.customerName, productId: v.pn, productName: v.pn, quantity: parseInt(v.quantity) || 0, requestedDate: new Date((/* @__PURE__ */ new Date()).getFullYear(), (/* @__PURE__ */ new Date()).getMonth() + v.monthIndex, 1).toISOString(), confirmedDate: new Date((/* @__PURE__ */ new Date()).getFullYear(), (/* @__PURE__ */ new Date()).getMonth() + v.monthIndex, 1).toISOString(), actualDate: null, status: "Processing", monthIndex: v.monthIndex, isTerminated: false, is_terminated: false }));
    ze((v) => [...o, ...v]), mt((v) => {
      const M = { ...v };
      return o.forEach((z) => {
        const C = `${z.customerId}_${z.productId}`;
        M[C] || (M[C] = Array(13).fill(0)), z.monthIndex >= 0 && z.monthIndex < 13 && (M[C][z.monthIndex] += parseInt(z.quantity) || 0);
      }), M;
    });
  }, Gn = async (f) => {
    const o = f.map((M, z) => ({ id: `cust-${Date.now()}-${z}-${Math.random().toString(36).slice(2, 8)}`, code: M.code || `CS-${100 + Bt.length + 1}`, name: M.name, region: M.region || "Asia", isDeleted: false, is_deleted: false })), v = localStorage.getItem(ht);
    if (gt?.authMode === "api" && v) {
      const M = [];
      for (const z of o) {
        const C = await De("/api/customers", { method: "POST", token: v, body: JSON.stringify({ code: z.code, name: z.name, region: z.region }) });
        M.push({ id: C.id, code: C.code, name: C.name, region: C.region, isDeleted: !!C.isDeleted, is_deleted: !!C.isDeleted });
      }
      it((z) => [...z, ...M]);
      return;
    }
    it((M) => [...M, ...o]);
  }, Va = async (f) => {
    const o = { id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, code: f.code || `CS-${100 + Bt.length + 1}`, name: f.name, region: f.region || "Asia", isDeleted: false, is_deleted: false }, v = localStorage.getItem(ht);
    if (gt?.authMode === "api" && v) {
      const M = await De("/api/customers", { method: "POST", token: v, body: JSON.stringify({ code: o.code, name: o.name, region: o.region }) });
      o.id = M.id, o.isDeleted = !!M.isDeleted, o.is_deleted = !!M.isDeleted;
    }
    return it((M) => [...M, o]), o;
  }, Ya = async (f) => {
    const o = { id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, partNo: f.partNo, description: ml(f.description) }, v = localStorage.getItem(ht);
    if (gt?.authMode === "api" && v) {
      const M = await De("/api/products", { method: "POST", token: v, body: JSON.stringify({ partNo: f.partNo, description: ml(f.description) }) });
      o.id = M.id, o.partNo = M.partNo, o.description = ml(M.description);
    }
    return Ht((M) => [...M, o]), o;
  }, bl = (f) => {
    xn((o) => [...o, ...f.map((v) => ({ ...v, exceptionId: Math.random().toString(36).substring(2, 9), timestamp: (/* @__PURE__ */ new Date()).toISOString() }))]);
  }, Qa = (f) => {
    xn((o) => o.filter((v) => v.exceptionId !== f));
  }, Gt = async (f) => {
    const o = localStorage.getItem(ht);
    gt?.authMode === "api" && o && await De(`/api/customers/${f}`, { method: "DELETE", token: o }), it((v) => v.filter((M) => M.id !== f));
  }, Lu = async (f, o) => {
    const v = localStorage.getItem(ht);
    gt?.authMode === "api" && v && await De(`/api/customers/${f}`, { method: "PUT", token: v, body: JSON.stringify({ code: o.code, name: o.name, region: o.region }) }), it((M) => M.map((z) => z.id === f ? { ...z, ...o } : z));
  }, Ru = (f, o, v) => {
    o !== v && (Kl(), qt((M) => {
      const z = { ...M }, C = `${f}_${o}`, Z = `${f}_${v}`;
      return z[C] && (z[Z] = [...z[C]], delete z[C]), z;
    }), W((M) => {
      const z = { ...M };
      return Object.keys(z).forEach((C) => {
        if (C.startsWith(`${f}_${o}_`)) {
          const Z = C.split("_").pop(), _ = `${f}_${v}_${Z}`;
          z[_] = z[C], delete z[C];
        }
      }), z;
    }), b((M) => {
      const z = { ...M }, C = `${f}_${o}`, Z = `${f}_${v}`;
      return Object.prototype.hasOwnProperty.call(z, C) && (z[Z] = z[C], delete z[C]), z;
    }), G((M) => {
      const z = { ...M }, C = `${f}_${o}`, Z = `${f}_${v}`;
      return Object.prototype.hasOwnProperty.call(z, C) && (z[Z] = z[C], delete z[C]), z;
    }));
  }, Sa = (f) => {
    const o = String(f || "").trim();
    if (!o) return 0;
    let v = 0, M = 0, z = 0, C = 0, Z = 0;
    return qt((_) => {
      const L = { ..._ };
      return Object.keys(L).forEach((H) => {
        H.endsWith(`_${o}`) && (delete L[H], v++);
      }), L;
    }), W((_) => {
      const L = { ..._ };
      return Object.keys(L).forEach((H) => {
        H.includes(`_${o}_`) && (delete L[H], M++);
      }), L;
    }), mt((_) => {
      const L = { ..._ };
      return Object.keys(L).forEach((H) => {
        H.endsWith(`_${o}`) && (delete L[H], z++);
      }), L;
    }), b((_) => {
      const L = { ..._ };
      return Object.keys(L).forEach((H) => {
        H.endsWith(`_${o}`) && delete L[H];
      }), L;
    }), G((_) => {
      const L = { ..._ };
      return Object.keys(L).forEach((H) => {
        H.endsWith(`_${o}`) && delete L[H];
      }), L;
    }), ze((_) => _.filter((H) => {
      const st = (H?.productId || H?.productName || H?.pn || "") !== o;
      return st || C++, st;
    })), ua((_) => _.map((L) => {
      const H = Fl(L.data), w = { ...H.forecastData || {} };
      Object.keys(w).forEach((k) => {
        k.endsWith(`_${o}`) && (delete w[k], Z++);
      });
      const st = { ...H, forecastData: w };
      return { ...L, data: st };
    })), v + M + z + C + Z;
  }, Xa = async (f) => {
    const o = Bn.has(f);
    ze((v) => v.map((M) => M.id === f ? { ...M, isTerminated: !o, is_terminated: !o } : M)), vl((v) => {
      const M = new Set(v);
      return M.has(f) ? M.delete(f) : M.add(f), M;
    });
  }, li = async (f) => {
    Hn((o) => {
      const v = new Set(o);
      return v.has(f) ? v.delete(f) : v.add(f), v;
    });
  }, qu = async (f, o = null) => {
    const v = /* @__PURE__ */ new Date(), M = v.toISOString().split("T")[0], z = v.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), C = f || `Snapshot ${M} ${z}`, Z = { forecastData: JSON.parse(JSON.stringify(o || Je || {})), weeklyData: JSON.parse(JSON.stringify(ot || {})), advPartNumbers: JSON.parse(JSON.stringify(se || {})), customerInventory: JSON.parse(JSON.stringify(j || {})), ordersData: JSON.parse(JSON.stringify(et || {})), monthKeys: F.map((_) => _.key) };
    {
      const _ = { id: `local-${Date.now()}-${Math.floor(Math.random() * 1e3)}`, name: C, date: v.toISOString(), startDate: (/* @__PURE__ */ new Date()).toISOString(), data: JSON.parse(JSON.stringify(Z)) };
      ua((L) => [...L, _]), ue(_.id);
      return;
    }
  }, Gu = async (f) => {
    if (gt?.role !== "admin") throw new Error("Only admin can delete forecast versions.");
    {
      ua((o) => o.filter((v) => v.id !== f)), hl === f && ue("unsaved");
      return;
    }
  }, ni = async () => {
    if (gt?.role !== "admin") throw new Error("Only admin can clear forecast versions.");
    if (na.map((o) => o.id).filter(Boolean).length !== 0) {
      ua([]), qt({}), b({}), G({}), W({}), ze([]), mt({}), vl(/* @__PURE__ */ new Set()), ue("unsaved");
      return;
    }
  }, kl = (f, o) => {
    ca({ show: true, type: "confirm", message: f, onConfirm: async () => {
      ca((v) => ({ ...v, show: false }));
      try {
        await Promise.resolve(o?.());
      } catch (v) {
        console.error("Confirm action failed:", v), ca({ show: true, type: "error", message: v?.message || "Action failed", onConfirm: () => ca((M) => ({ ...M, show: false })), onCancel: null });
      }
    }, onCancel: () => ca((v) => ({ ...v, show: false })) });
  }, Za = (f, o = "info") => {
    ca({ show: true, type: o, message: f, onConfirm: () => ca((v) => ({ ...v, show: false })), onCancel: null });
  }, $e = async () => {
    try {
      const { rows: f, sourceBase: o } = await V();
      if (Array.isArray(f) && f.length > 0) return xt(f), At({ source: `rfq-api-manual-refresh:${o}`, warning: "", hasLocalCache: true }), { ok: true, source: "api", count: f.length };
      const v = N(O.rfqBomList, []);
      return Q(v) ? (xt(v), At({ source: "local-cache-manual", warning: "RFQ BOM API returned no records. Using local BOM cache.", hasLocalCache: true }), { ok: true, source: "local-cache", count: v.length, message: "Using local BOM cache." }) : (At({ source: "rfq-api-empty", warning: "RFQ BOM API returned no BOM records.", hasLocalCache: false }), { ok: false, source: "api", count: 0, message: "RFQ BOM API returned no records." });
    } catch (f) {
      try {
        const { data: v, error: M } = await ql.from("boms").select("*");
        if (!M) {
          const z = (v || []).map(nt);
          if (z.length > 0) return xt(z), At({ source: "supabase-fallback", warning: "RFQ BOM API is unreachable. Using Supabase fallback data.", hasLocalCache: true }), { ok: true, source: "supabase-fallback", count: z.length, message: `RFQ BOM API unreachable. Using Supabase fallback (${z.length} records).` };
        }
      } catch {
      }
      const o = N(O.rfqBomList, []);
      return Q(o) ? (xt(o), At({ source: "local-cache-fallback", warning: "RFQ BOM API is unreachable. Using local BOM cache.", hasLocalCache: true }), { ok: true, source: "local-cache", count: o.length, message: "RFQ BOM API unreachable. Using local BOM cache." }) : Q(Wt) ? (At({ source: "in-memory-fallback", warning: "RFQ BOM API is unreachable. Using current in-memory BOM data.", hasLocalCache: true }), { ok: true, source: "in-memory", count: Wt.length, message: "RFQ BOM API unreachable. Using in-memory BOM data." }) : (At({ source: "rfq-refresh-failed", warning: "RFQ BOM API is unavailable and no fallback data exists. Keeping current BOM view.", hasLocalCache: false }), { ok: true, source: "stale-empty", count: Array.isArray(Wt) ? Wt.length : 0, message: `${f?.message || "Refresh failed"}. RFQ API unreachable; keeping current BOM data.` });
    }
  }, ve = async () => {
    const f = Array.from({ length: 100 }, (Z, _) => ({ id: `CUST_${String(_ + 1).padStart(3, "0")}`, name: `Customer ${_ + 1}`, sap_id: `SAP_${_ + 1}`, country: ["USA", "Canada", "Mexico", "Germany", "China"][_ % 5], status: "Active" })), o = Array.from({ length: 50 }, (Z, _) => ({ id: `PROD_${String(_ + 1).padStart(3, "0")}`, name: `Product ${_ + 1}`, partNumber: `PN-${String(_ + 1).padStart(5, "0")}`, category: ["Electronics", "Mechanical", "Software"][_ % 3], status: "Active" })), v = Array.from({ length: 200 }, (Z, _) => ({ id: `ORD_${String(_ + 1).padStart(5, "0")}`, customerId: f[_ % f.length].id, productId: o[_ % o.length].id, quantity: Math.floor(Math.random() * 1e3) + 1, orderDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1e3).toISOString(), status: ["Pending", "Confirmed", "Shipped", "Delivered"][_ % 4] })), M = {};
    o.forEach((Z) => {
      M[Z.id] = Array.from({ length: 12 }, (_, L) => ({ month: L + 1, forecast: Math.floor(Math.random() * 5e3) + 100, actual: Math.floor(Math.random() * 4500) + 50 }));
    });
    const z = v.reduce((Z, _) => (Z[_.id] = _, Z), {});
    it(f), Ht(o), qt(M), ze(v), mt(z);
    const C = { customers: f, products: o, forecastData: M, advPartNumbers: {}, customerInventory: {}, weeklyData: {}, detailedOrders: v, ordersData: z, rfqBomList: [], versions: [], activeVersionId: null };
    localStorage.setItem(U, JSON.stringify(C)), localStorage.setItem(O.customers, JSON.stringify(f)), localStorage.setItem(O.products, JSON.stringify(o)), localStorage.setItem(O.forecast, JSON.stringify(M)), localStorage.setItem(O.detailedOrders, JSON.stringify(v)), localStorage.setItem(O.ordersSummary, JSON.stringify(z)), localStorage.setItem(O.advPartNumbers, JSON.stringify({})), localStorage.setItem(O.customerInventory, JSON.stringify({})), localStorage.setItem(O.weeklyForecast, JSON.stringify({})), localStorage.setItem(O.rfqBomList, JSON.stringify([])), localStorage.setItem(O.versions, JSON.stringify([])), Za("\u2705 Dummy \u8CC7\u6599\u5DF2\u6210\u529F\u7522\u751F\uFF01", "success");
  }, Vu = async () => {
    localStorage.removeItem(U), localStorage.removeItem(O.customers), localStorage.removeItem(O.products), localStorage.removeItem(O.forecast), localStorage.removeItem(O.detailedOrders), localStorage.removeItem(O.ordersSummary), localStorage.removeItem(O.advPartNumbers), localStorage.removeItem(O.customerInventory), localStorage.removeItem(O.weeklyForecast), localStorage.removeItem(O.rfqBomList), it([]), Ht([]), qt({}), ze([]), mt({}), b({}), G({}), W({}), xt([]), Za("\u2705 \u6240\u6709\u8CC7\u6599\u5DF2\u6E05\u9664\uFF01\u7CFB\u7D71\u5DF2\u6062\u5FA9\u5230\u521D\u59CB\u72C0\u614B\u3002", "success");
  }, ui = async () => ({ timestamp: (/* @__PURE__ */ new Date()).toISOString(), version: "1.0", data: { customers: N(O.customers, []), products: N(O.products, []), forecast: N(O.forecast, {}), advPartNumbers: N(O.advPartNumbers, {}), customerInventory: N(O.customerInventory, {}), weeklyForecast: N(O.weeklyForecast, {}), detailedOrders: N(O.detailedOrders, []), ordersSummary: N(O.ordersSummary, []), rfqBomList: N(O.rfqBomList, []) } }), Vn = { isLocalDataMode: true, months: F, customers: Bt, products: Ft, boms: va, rfqBomList: Wt, isLoadingBOMs: ga, bomDataStatus: Ha, forecastData: Je, advPartNumbers: se, customerInventory: j, weeklyData: ot, ordersData: et, versions: na, activeVersionId: hl, terminatedOrders: Bn, terminatedBoms: Nu, detailedOrders: La, importExceptions: Ic, user: gt, isAuthenticated: !!gt, isLoadingAuth: Pc, isBootstrapping: Sl, loadingProgressText: wl, login: ju, logout: Ln, updateForecast: wt, updateAdvPartNumber: Ga, updateCustomerInventory: ie, updatePartNumber: Ru, loadVersion: ei, importForecastData: ai, upsertProductsFromImport: Hu, importOrdersData: pl, importCustomersData: Gn, addCustomer: Va, addProduct: Ya, addExceptions: bl, clearException: Qa, updateCustomer: Lu, saveVersion: qu, deleteVersion: Gu, clearAllVersions: ni, deleteCustomer: Uu, toggleCustomerStatus: Bu, deleteAllCustomers: ra, hardDeleteCustomer: Gt, terminateOrder: Xa, terminateBom: li, clearPartNumberDemand: Sa, undo: Rn, redo: qn, canUndo: sa > 0, canRedo: sa < ke.length - 1, notification: Un, setNotification: ca, confirmAction: kl, showAlert: Za, refreshRfqBoms: $e, generateDummyData: ve, clearDummyData: Vu, exportBackup: ui };
  return g.jsx(lm.Provider, { value: Vn, children: D });
}, Cu = () => B.useContext(lm), A0 = { Sidebar: { Analytics: "Analytics", Dashboard: "Dashboard", "Waterfall Analysis": "Waterfall Analysis", Operations: "Operations", "Forecast Grid": "Forecast Grid", "Order Offset": "Order Offset", "AI Insights": "AI Insights", "Material Prep": "Material Prep", "Master Data": "Master Data", Customers: "Customers", "Models & BOMs": "Models & BOMs", "Sales Orders": "Sales Orders", "User Management": "User Management", "Audit Logs": "Audit Logs", "Lifecycle Analysis": "Lifecycle Analysis", "Sign Out": "Sign Out" }, System: "System", Header: { SearchPlaceholder: "Search anywhere...", Language: "Language", Settings: "Settings" }, Dashboard: { GlobalGrossForecast: "Global Gross Forecast", NetUncoveredDemand: "Net Uncovered Demand", TotalSalesOrders: "Total Sales Orders", AtRiskCustomers: "At-Risk Customers", COTDPerformance: "COTD Performance", ROTDPerformance: "ROTD Performance", MonthlyBreakdown: "Monthly Breakdown", Top10CustomersForecast: "Top 10 Customers by Forecast", GapHeatmap: "Gap Heatmap (Customer vs Month)", ProductsHighestGap: "Products with Highest Gap", MonthlyOrdersVsForecast: "Monthly Orders vs Forecast", TopCustomersOrderVolume: "Top Customers by Order Volume" }, MaterialPrep: { StatusStable: "Stable", StatusModerate: "Moderate", StatusHighRisk: "High Risk", StatusCritical: "Critical", AIReasoningHeader: "AI Assessment Reasoning:", AIDependency: "Dependency", AIFGs: "FGs", AIVolume: "Volume", AIVolatility: "Volatility (Peaks/Valleys)", TooltipPrompt: "(Hover to view AI Assessment)" }, Lifecycle: { PageTitle: "Product Lifecycle Analysis", PageSubtitle: "Analyze ordering frequency, sales trends, and profit lifecycle.", SelectProductLabel: "Select Part Number...", PortfolioOverview: "Portfolio Overview", ProjectionHorizon: "Projection Horizon", Months13: "13 Months", Years5: "5 Years", Years10: "10 Years", TotalReceived: "Total Received (Demand)", Stage: "Lifecycle Stage", Frequency: "Order Frequency", EstProfit: "Est. Profit (MTD)", COTD: "COTD (On-Time Delivery)", LeadTime: "Avg. Delivery Lead Time", ForecastAccuracy: "Forecast Accuracy", DataCoverage: "Data Coverage", ChartTitle: "Life Cycle & Demand Projection", ChartSubtitle: "Historical shipments vs. Projected growth", ConfigHeader: "Economic Configuration", ASP: "Avg. Selling Price (ASP)", TargetMargin: "Target Margin (%)", HeuristicsHeader: "Lifecycle Heuristics", ScorecardTitle: "Monthly Fulfillment Scorecard", ScorecardSubtitle: "Proactive assessment of customer delivery vs. requested demand", Demand: "Demand (Recv)", Actual: "Actual (Ship)", Forecast: "Forecast", FulfillmentPerc: "Fulfillment %", AccuracyPerc: "Accuracy %", Status: "Status", ShippedVolume: "Shipped Volume", ReceivedDemand: "Received Demand", ForecastData: "Forecast Data", Projection: "Projection", ProfitCurve: "Profit Curve", Introduction: "Introduction", Growth: "Growth", Maturity: "Maturity", Decline: "Decline" } }, O0 = { Sidebar: { Analytics: "\u5206\u6790", Dashboard: "\u30C0\u30C3\u30B7\u30E5\u30DC\u30FC\u30C9", "Waterfall Analysis": "\u30A6\u30A9\u30FC\u30BF\u30FC\u30D5\u30A9\u30FC\u30EB\u5206\u6790", Operations: "\u30AA\u30DA\u30EC\u30FC\u30B7\u30E7\u30F3", "Forecast Grid": "\u4E88\u6E2C\u30B0\u30EA\u30C3\u30C9", "Order Offset": "\u53D7\u6CE8\u76F8\u6BBA", "AI Insights": "AI \u30A4\u30F3\u30B5\u30A4\u30C8", "Material Prep": "\u6240\u8981\u91CF\u8A08\u753B (MRP)", "Master Data": "\u30DE\u30B9\u30BF\u30FC\u30C7\u30FC\u30BF", Customers: "\u9867\u5BA2\u7BA1\u7406", "Models & BOMs": "\u88FD\u54C1\u30FBBOM", "Sales Orders": "\u53D7\u6CE8\u7BA1\u7406", "User Management": "\u30E6\u30FC\u30B6\u30FC\u7BA1\u7406", "Audit Logs": "\u30B7\u30B9\u30C6\u30E0\u76E3\u67FB\u30ED\u30B0", "Lifecycle Analysis": "\u88FD\u54C1\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u5206\u6790", "Sign Out": "\u30ED\u30B0\u30A2\u30A6\u30C8" }, System: "\u30B7\u30B9\u30C6\u30E0\u7BA1\u7406", Header: { SearchPlaceholder: "\u691C\u7D22...", Language: "\u8A00\u8A9E", Settings: "\u8A2D\u5B9A" }, Dashboard: { GlobalGrossForecast: "\u30B0\u30ED\u30FC\u30D0\u30EB\u7DCF\u4E88\u6E2C", NetUncoveredDemand: "\u672A\u5BFE\u5FDC\u306E\u7D14\u9700\u8981", TotalSalesOrders: "\u7DCF\u53D7\u6CE8", AtRiskCustomers: "\u30EA\u30B9\u30AF\u306E\u3042\u308B\u9867\u5BA2 (\u30AB\u30D0\u30EC\u30C3\u30B8\u4E0D\u8DB3)", COTDPerformance: "COTD \u7D0D\u54C1\u7387 (\u78BA\u8A8D\u65E5\u57FA\u6E96)", ROTDPerformance: "ROTD \u7D0D\u54C1\u7387 (\u5E0C\u671B\u65E5\u57FA\u6E96)", MonthlyBreakdown: "\u6708\u6B21\u30D6\u30EC\u30A4\u30AF\u30C0\u30A6\u30F3", Top10CustomersForecast: "\u4E88\u6E2C\u30C8\u30C3\u30D710\u9867\u5BA2", GapHeatmap: "\u30AE\u30E3\u30C3\u30D7\u30D2\u30FC\u30C8\u30DE\u30C3\u30D7 (\u9867\u5BA2\u5225/\u6708\u5225)", ProductsHighestGap: "\u30AE\u30E3\u30C3\u30D7\u304C\u6700\u3082\u5927\u304D\u3044\u88FD\u54C1", MonthlyOrdersVsForecast: "\u6708\u6B21\u53D7\u6CE8 vs \u4E88\u6E2C", TopCustomersOrderVolume: "\u53D7\u6CE8\u91CF\u30C8\u30C3\u30D7\u9867\u5BA2" }, MaterialPrep: { StatusStable: "\u5B89\u5B9A", StatusModerate: "\u4E2D\u5EA6\u30EA\u30B9\u30AF", StatusHighRisk: "\u9AD8\u30EA\u30B9\u30AF", StatusCritical: "\u6975\u3081\u3066\u5371\u967A", AIReasoningHeader: "AI \u8A55\u4FA1\u30ED\u30B8\u30C3\u30AF\uFF1A", AIDependency: "\u88FD\u54C1\u4F9D\u5B58\u5EA6", AIFGs: "\u5B8C\u6210\u54C1", AIVolume: "\u7DCF\u9700\u8981\u91CF", AIVolatility: "\u9700\u8981\u5909\u52D5\u7387 (\u30D4\u30FC\u30AF\u3068\u30D0\u30EC\u30FC)", TooltipPrompt: "(\u30DB\u30D0\u30FC\u3057\u3066 AI \u8A55\u4FA1\u3092\u8868\u793A)" }, Lifecycle: { PageTitle: "\u88FD\u54C1\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u5206\u6790", PageSubtitle: "\u767A\u6CE8\u983B\u5EA6\u3001\u8CA9\u58F2\u52D5\u5411\u3001\u5229\u76CA\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u306E\u5206\u6790", SelectProductLabel: "\u88FD\u54C1\u756A\u53F7\u3092\u9078\u629E...", PortfolioOverview: "\u30DD\u30FC\u30C8\u30D5\u30A9\u30EA\u30AA\u6982\u8981", ProjectionHorizon: "\u4E88\u6E2C\u7BC4\u56F2", Months13: "13\u30F6\u6708", Years5: "5\u5E74", Years10: "10\u5E74", TotalReceived: "\u7DCF\u53D7\u6CE8\u91CF (\u9700\u8981)", Stage: "\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u6BB5\u968E", Frequency: "\u767A\u6CE8\u983B\u5EA6", EstProfit: "\u4E88\u6E2C\u5229\u76CA (MTD)", COTD: "COTD (\u30AA\u30F3\u30BF\u30A4\u30E0\u7D0D\u54C1\u7387)", LeadTime: "\u5E73\u5747\u7D0D\u671F", ForecastAccuracy: "\u4E88\u6E2C\u7CBE\u5EA6", DataCoverage: "\u30C7\u30FC\u30BF\u30AB\u30D0\u30EC\u30C3\u30B8", ChartTitle: "\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u3068\u9700\u8981\u4E88\u6E2C", ChartSubtitle: "\u904E\u53BB\u306E\u51FA\u8377\u91CF vs. \u4E88\u6E2C\u6210\u9577", ConfigHeader: "\u7D4C\u6E08\u30D1\u30E9\u30E1\u30FC\u30BF\u8A2D\u5B9A", ASP: "\u5E73\u5747\u8CA9\u58F2\u4FA1\u683C (ASP)", TargetMargin: "\u76EE\u6A19\u5229\u76CA\u7387 (%)", HeuristicsHeader: "\u30E9\u30A4\u30D5\u30B5\u30A4\u30AF\u30EB\u8A55\u4FA1\u30ED\u30B8\u30C3\u30AF", ScorecardTitle: "\u6708\u6B21\u7D0D\u54C1\u30B9\u30B3\u30A2\u30AB\u30FC\u30C9", ScorecardSubtitle: "\u9867\u5BA2\u3078\u306E\u7D0D\u54C1\u3068\u8981\u671B\u9700\u8981\u306E\u6BD4\u8F03\u8A55\u4FA1", Demand: "\u9700\u8981 (\u53D7\u6CE8)", Actual: "\u5B9F\u7E3E (\u51FA\u8377)", Forecast: "\u4E88\u6E2C", FulfillmentPerc: "\u5C65\u884C\u7387 %", AccuracyPerc: "\u7CBE\u5EA6 %", Status: "\u30B9\u30C6\u30FC\u30BF\u30B9", ShippedVolume: "\u51FA\u8377\u91CF", ReceivedDemand: "\u53D7\u6CE8\u9700\u8981", ForecastData: "\u4E88\u6E2C\u30C7\u30FC\u30BF", Projection: "\u4E88\u6E2C\u63A8\u79FB", ProfitCurve: "\u5229\u76CA\u66F2\u7DDA", Introduction: "\u5C0E\u5165\u671F", Growth: "\u6210\u9577\u671F", Maturity: "\u6210\u719F\u671F", Decline: "\u9000\u6F6E\u671F" } }, M0 = { en: A0, "zh-TW": { Sidebar: { Analytics: "\u6578\u64DA\u5206\u6790", Dashboard: "\u5100\u8868\u677F", "Waterfall Analysis": "\u7011\u5E03\u5716\u5206\u6790", Operations: "\u71DF\u904B\u4F5C\u696D", "Forecast Grid": "\u9810\u6E2C\u7DB2\u683C", "Order Offset": "\u8A02\u55AE\u6C96\u92B7", "AI Insights": "AI \u6D1E\u5BDF", "Material Prep": "\u7269\u6599\u9700\u6C42 (MRP)", "Master Data": "\u4E3B\u6A94\u8CC7\u6599", Customers: "\u5BA2\u6236\u7BA1\u7406", "Models & BOMs": "\u7522\u54C1\u8207 BOM \u8868", "Sales Orders": "\u92B7\u552E\u8A02\u55AE", "User Management": "\u4F7F\u7528\u8005\u7BA1\u7406", "Audit Logs": "\u7CFB\u7D71\u7A3D\u6838\u65E5\u8A8C", "Lifecycle Analysis": "\u7522\u54C1\u751F\u547D\u9031\u671F\u5206\u6790", "Sign Out": "\u767B\u51FA" }, System: "\u7CFB\u7D71\u7BA1\u7406", Header: { SearchPlaceholder: "\u5168\u7AD9\u641C\u5C0B...", Language: "\u8A9E\u8A00", Settings: "\u8A2D\u5B9A" }, Dashboard: { GlobalGrossForecast: "\u5168\u7403\u7E3D\u9810\u6E2C", NetUncoveredDemand: "\u672A\u6EFF\u8DB3\u7684\u6DE8\u9700\u6C42", TotalSalesOrders: "\u7E3D\u92B7\u552E\u8A02\u55AE", AtRiskCustomers: "\u9AD8\u98A8\u96AA\u5BA2\u6236 (\u8A02\u55AE\u8986\u84CB\u7387\u4E0D\u8DB3)", COTDPerformance: "COTD \u9054\u4EA4\u7387 (\u4F9D\u78BA\u8A8D\u65E5)", ROTDPerformance: "ROTD \u9054\u4EA4\u7387 (\u4F9D\u8981\u6C42\u65E5)", MonthlyBreakdown: "\u6708\u5EA6\u8DA8\u52E2\u660E\u7D30", Top10CustomersForecast: "\u9810\u6E2C\u9700\u6C42\u524D\u5341\u5927\u5BA2\u6236", GapHeatmap: "\u9700\u6C42\u7F3A\u53E3\u71B1\u5716 (\u5BA2\u6236\u8207\u6708\u4EFD)", ProductsHighestGap: "\u9700\u6C42\u7F3A\u53E3\u6700\u5927\u7684\u7522\u54C1", MonthlyOrdersVsForecast: "\u6BCF\u6708\u5BE6\u969B\u8A02\u55AE vs \u539F\u59CB\u9810\u6E2C", TopCustomersOrderVolume: "\u5BE6\u969B\u8A02\u55AE\u91CF\u6700\u9AD8\u7684\u5BA2\u6236" }, MaterialPrep: { StatusStable: "\u7A69\u5B9A", StatusModerate: "\u4E2D\u5EA6\u98A8\u96AA", StatusHighRisk: "\u9AD8\u98A8\u96AA", StatusCritical: "\u6975\u9AD8\u98A8\u96AA", AIReasoningHeader: "AI \u8A55\u4F30\u908F\u8F2F\uFF1A", AIDependency: "\u6210\u54C1\u4F9D\u8CF4\u5EA6", AIFGs: "\u500B\u6210\u54C1", AIVolume: "\u7E3D\u9700\u6C42\u91CF", AIVolatility: "\u9700\u6C42\u6CE2\u52D5\u7387 (\u5CF0\u8C37\u503C)", TooltipPrompt: "(\u6E38\u6A19\u61F8\u505C\u986F\u793A AI \u8A55\u4F30)" }, Lifecycle: { PageTitle: "\u7522\u54C1\u751F\u547D\u9031\u671F\u5206\u6790", PageSubtitle: "\u5206\u6790\u8A02\u55AE\u983B\u7387\u3001\u92B7\u552E\u8DA8\u52E2\u4EE5\u53CA\u5229\u6F64\u751F\u547D\u9031\u671F\u3002", SelectProductLabel: "\u9078\u64C7\u7522\u54C1\u6599\u865F...", PortfolioOverview: "\u7522\u54C1\u7D44\u5408\u6982\u89BD", ProjectionHorizon: "\u9810\u6E2C\u7BC4\u570D", Months13: "13 \u500B\u6708", Years5: "5 \u5E74", Years10: "10 \u5E74", TotalReceived: "\u7E3D\u9700\u6C42\u91CF (\u9700\u6C42)", Stage: "\u751F\u547D\u9031\u671F\u968E\u6BB5", Frequency: "\u8A02\u55AE\u983B\u7387", EstProfit: "\u9810\u4F30\u5229\u6F64 (MTD)", COTD: "COTD (\u6E96\u6642\u9054\u4EA4\u7387)", LeadTime: "\u5E73\u5747\u4EA4\u671F", ForecastAccuracy: "\u9810\u6E2C\u6E96\u78BA\u7387", DataCoverage: "\u6578\u64DA\u8986\u84CB\u7387", ChartTitle: "\u751F\u547D\u9031\u671F\u8207\u9700\u6C42\u9810\u6E2C", ChartSubtitle: "\u6B77\u53F2\u51FA\u8CA8\u91CF vs. \u9810\u671F\u6210\u9577\u8DA8\u52E2", ConfigHeader: "\u7D93\u6FDF\u53C3\u6578\u8A2D\u5B9A", ASP: "\u5E73\u5747\u92B7\u552E\u55AE\u50F9 (ASP)", TargetMargin: "\u76EE\u6A19\u6BDB\u5229\u7387 (%)", HeuristicsHeader: "\u751F\u547D\u9031\u671F\u8A55\u4F30\u908F\u8F2F", ScorecardTitle: "\u6708\u5EA6\u9054\u4EA4\u8A08\u5206\u5361", ScorecardSubtitle: "\u4E3B\u52D5\u8A55\u4F30\u5BA2\u6236\u9001\u8CA8\u8207\u9700\u6C42\u8981\u6C42\u4E4B\u5C0D\u6BD4", Demand: "\u9700\u6C42 (\u6536\u5230)", Actual: "\u5BE6\u969B (\u51FA\u8CA8)", Forecast: "\u9810\u6E2C", FulfillmentPerc: "\u9054\u4EA4\u7387 %", AccuracyPerc: "\u6E96\u78BA\u7387 %", Status: "\u72C0\u614B", ShippedVolume: "\u51FA\u8CA8\u91CF", ReceivedDemand: "\u6536\u5230\u9700\u6C42", ForecastData: "\u9810\u6E2C\u6578\u64DA", Projection: "\u9810\u6E2C\u8D70\u52E2", ProfitCurve: "\u5229\u6F64\u66F2\u7DDA", Introduction: "\u5F15\u9032\u671F", Growth: "\u6210\u9577\u671F", Maturity: "\u6210\u719F\u671F", Decline: "\u8870\u9000\u671F" } }, ja: O0 }, D0 = { Save: "Save", Cancel: "Cancel", Confirm: "Confirm", Okay: "Okay", Notification: "Notification", Success: "Success!" }, T0 = { ConfirmationRequired: "Confirmation Required", SomethingWentWrong: "Something Went Wrong" }, E0 = { ImportFailedReadFile: "Failed to read file: {{fileName}}", ImportFileEmpty: "{{fileName}}: file appears empty", ImportMatchedTerminatedOnly: "{{fileName}}: matched only terminated customers ({{rows}} rows)", ImportNoActiveCustomerMatched: "{{fileName}}: no active customer matched", ImportMonthColumnsNotRecognized: "{{fileName}}: month columns not recognized", ImportUnknownError: "Unknown error", ImportSummarySuccess: "Imported {{files}} file(s). Parsed rows: {{parsedRows}}, monthly: {{monthly}}, weekly: {{weekly}}, inventory: {{inventory}}, ADV: {{adv}}, descriptions: {{descriptions}}.", ImportSummaryPartial: "{{successMessage}} Failed {{failedCount}} file(s): {{failedList}}{{suffix}}", ImportFailedAll: "Import failed for all {{files}} file(s): {{failedList}}{{suffix}}", ImportNoValidData: "Could not parse valid forecast data from the file. Ensure columns match the exported format.", KpiTotalForecastVolume: "Total Forecast Volume", KpiActiveCustomers: "Active Customers", KpiForecastedProducts: "Forecasted Products", KpiCurrentVersion: "Current Version", UnitsLabel: "units", AccountsLabel: "accounts", ModelsLabel: "models", UnsavedChanges: "Unsaved Changes", UnsavedUpdatesOption: "-- Unsaved Updates --", SearchProductsPlaceholder: "Search products in grid...", DragHint: "Drag up/down", NewPartNumberPlaceholder: "New Part No...", HideZeroRows: "Hide zero rows", IncludeTerminated: "Include Terminated", ShowEmptyCustomers: "Show Empty Customers", SaveVersionButton: "Save Version", ImportExcelButton: "Import Excel", ExportExcelButton: "Export Excel", InstructionHint: "Tip: Click on a customer row to expand their forecast details. Click the \u25B6 next to a month to drill down into weekly schedules.", LocalModeEnabled: "LOCAL DATA MODE enabled", TerminatedBadge: "TERMINATED", ForecastTotalLabel: "Forecast Total:", PartNumberHeader: "Part Number", DescriptionHeader: "Description", TotalHeader: "Total", WeekLabel1: "W1", WeekLabel2: "W2", WeekLabel3: "W3", WeekLabel4: "W4", CollapseToMonth: "Collapse to Month", ExpandToWeeks: "Expand to Weeks", ProductDetailFallback: "Product Detail...", DynamicProductFallback: "Dynamic Product", SaveForecastVersionTitle: "Save Forecast Version", VersionNameLabel: "VERSION NAME", SnapshotNamePlaceholder: "Snapshot Name", SnapshotHelpText: "This will capture all current forecast data across all customers.", SaveSnapshotButton: "Save Snapshot", SnapshotDefaultName: "Snapshot {{date}} {{time}}", DeleteVersionConfirm: `Are you sure you want to permanently delete "{{versionName}}"?
This action cannot be undone.`, VersionDeleted: "Version deleted successfully.", VersionDeleteFailed: "Failed to delete version.", UnsavedChangesConfirm: "You have unsaved forecast changes. Switching version will replace current grid data. Continue?", ClearAllVersionsConfirm: `Are you sure you want to clear all forecast versions?
This action cannot be undone.`, AllVersionsCleared: "All forecast versions were cleared.", ClearVersionsFailed: "Failed to clear versions.", ClearPnNeedSearch: "Enter a Part Number in search first, then click Clear PN Demand.", ClearPnConfirm: `Clear all demand data for PN "{{partNo}}"?
This removes Forecast, Weekly, Orders, and Version snapshots for this PN.`, ClearPnDone: 'Cleared demand data for PN "{{partNo}}".', ClearPnNoData: 'No demand data found for PN "{{partNo}}".' }, z0 = { CustomerHidden: "{{name}} is now hidden from all pages.", CustomerVisible: "{{name}} is now visible.", CustomerUpdated: "Customer updated successfully.", CustomerAdded: "New customer added successfully.", HardDeleteConfirm: `\u26A0\uFE0F DANGER: Are you sure you want to permanently delete customer "{{name}}"?

This will physically remove them from the database and cannot be undone.`, CustomerHardDeleted: 'Customer "{{name}}" was permanently deleted.', CustomerHardDeleteFailed: 'Failed to delete "{{name}}". They likely have active Sales Orders or Forecasts blocking deletion.', Exported: "Customer database exported as Excel." }, _0 = { BomTerminated: "BOM marked as Terminated.", BomReactivated: "BOM reactivated." }, C0 = { ImportParseFailed: "Failed to parse Excel file. Please ensure it's a valid .xlsx or .xls file.", ImportReadFailed: "Failed to read the file.", ImportPasteFailed: "Failed to process pasted data.", QuickAddProductConfirm: 'Create new product "{{partNo}}"?', ProductAdded: "Product added successfully.", QuickAddCustomerConfirm: 'Create new customer "{{name}}"?', CustomerAdded: "Customer added successfully.", ErrorPrefix: "Error: {{message}}", ImportNoData: "No data found to import.", ImportSummaryWithErrors: "Successfully imported {{valid}} rows. {{invalid}} rows had errors and were moved to the Exception Management page.", ImportSummaryNoValid: "No rows were imported. {{invalid}} rows had errors and were moved to the Exception Management page.", ImportGoToExceptionsConfirm: `{{summary}}

Would you like to go to the Exceptions page now?`, ImportSummarySuccess: "Successfully imported {{valid}} rows.", ImportGenericFailure: "An error occurred during import. Please check consoles.", OrderTerminated: "Order marked as Terminated.", OrderReactivated: "Order reactivated." }, N0 = { Common: D0, GlobalDialog: T0, ForecastGrid: E0, CustomerManagement: z0, ProductManagement: _0, OrderManagement: C0 }, x0 = { Cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB", Confirm: "\u78BA\u8A8D", Okay: "OK", Notification: "\u901A\u77E5", Success: "\u6210\u529F" }, j0 = { ConfirmationRequired: "\u78BA\u8A8D\u304C\u5FC5\u8981\u3067\u3059", SomethingWentWrong: "\u554F\u984C\u304C\u767A\u751F\u3057\u307E\u3057\u305F" }, U0 = { ImportFailedReadFile: "\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F: {{fileName}}", ImportNoValidData: "\u6709\u52B9\u306A\u4E88\u6E2C\u30C7\u30FC\u30BF\u3092\u89E3\u6790\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5217\u304C\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u5F62\u5F0F\u3068\u4E00\u81F4\u3057\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", KpiTotalForecastVolume: "\u4E88\u6E2C\u7DCF\u91CF", KpiActiveCustomers: "\u6709\u52B9\u9867\u5BA2\u6570", KpiForecastedProducts: "\u4E88\u6E2C\u5BFE\u8C61\u88FD\u54C1", KpiCurrentVersion: "\u73FE\u5728\u306E\u30D0\u30FC\u30B8\u30E7\u30F3", UnitsLabel: "units", AccountsLabel: "accounts", ModelsLabel: "models", UnsavedChanges: "\u672A\u4FDD\u5B58\u306E\u5909\u66F4", UnsavedUpdatesOption: "-- \u672A\u4FDD\u5B58\u306E\u66F4\u65B0 --", SearchProductsPlaceholder: "\u30B0\u30EA\u30C3\u30C9\u5185\u306E\u88FD\u54C1\u3092\u691C\u7D22...", DragHint: "\u4E0A\u4E0B\u306B\u30C9\u30E9\u30C3\u30B0", NewPartNumberPlaceholder: "\u65B0\u3057\u3044\u54C1\u756A...", HideZeroRows: "0\u884C\u3092\u975E\u8868\u793A", IncludeTerminated: "\u7D42\u4E86\u30C7\u30FC\u30BF\u3092\u542B\u3081\u308B", ShowEmptyCustomers: "\u7A7A\u306E\u9867\u5BA2\u3092\u8868\u793A", SaveVersionButton: "\u30D0\u30FC\u30B8\u30E7\u30F3\u4FDD\u5B58", ImportExcelButton: "Excel\u30A4\u30F3\u30DD\u30FC\u30C8", ExportExcelButton: "Excel\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8", InstructionHint: "\u30D2\u30F3\u30C8: \u9867\u5BA2\u884C\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u8A73\u7D30\u3092\u5C55\u958B\u3057\u307E\u3059\u3002\u6708\u306E\u6A2A\u306E\u25B6\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u9031\u6B21\u5185\u8A33\u3092\u8868\u793A\u3057\u307E\u3059\u3002", LocalModeEnabled: "\u30ED\u30FC\u30AB\u30EB\u30C7\u30FC\u30BF\u30E2\u30FC\u30C9\u6709\u52B9", TerminatedBadge: "\u7D42\u4E86", ForecastTotalLabel: "\u4E88\u6E2C\u5408\u8A08:", PartNumberHeader: "\u54C1\u756A", DescriptionHeader: "\u8AAC\u660E", TotalHeader: "\u5408\u8A08", WeekLabel1: "W1", WeekLabel2: "W2", WeekLabel3: "W3", WeekLabel4: "W4", CollapseToMonth: "\u6708\u8868\u793A\u306B\u623B\u3059", ExpandToWeeks: "\u9031\u8868\u793A\u306B\u5C55\u958B", ProductDetailFallback: "\u88FD\u54C1\u8A73\u7D30...", DynamicProductFallback: "\u52D5\u7684\u88FD\u54C1", SaveForecastVersionTitle: "\u4E88\u6E2C\u30D0\u30FC\u30B8\u30E7\u30F3\u4FDD\u5B58", VersionNameLabel: "\u30D0\u30FC\u30B8\u30E7\u30F3\u540D", SnapshotNamePlaceholder: "\u30B9\u30CA\u30C3\u30D7\u30B7\u30E7\u30C3\u30C8\u540D", SnapshotHelpText: "\u5168\u9867\u5BA2\u306E\u73FE\u5728\u306E\u4E88\u6E2C\u30C7\u30FC\u30BF\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002", SaveSnapshotButton: "\u30B9\u30CA\u30C3\u30D7\u30B7\u30E7\u30C3\u30C8\u4FDD\u5B58", SnapshotDefaultName: "\u30B9\u30CA\u30C3\u30D7\u30B7\u30E7\u30C3\u30C8 {{date}} {{time}}", ImportUnknownError: "\u4E0D\u660E\u306A\u30A8\u30E9\u30FC", VersionDeleted: "\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002", VersionDeleteFailed: "\u30D0\u30FC\u30B8\u30E7\u30F3\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002" }, B0 = { CustomerUpdated: "\u9867\u5BA2\u60C5\u5831\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F\u3002", CustomerAdded: "\u65B0\u3057\u3044\u9867\u5BA2\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002", Exported: "\u9867\u5BA2\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9\u3092Excel\u3067\u51FA\u529B\u3057\u307E\u3057\u305F\u3002" }, H0 = { BomTerminated: "BOM\u3092\u7D42\u4E86\u72B6\u614B\u306B\u3057\u307E\u3057\u305F\u3002", BomReactivated: "BOM\u3092\u518D\u6709\u52B9\u5316\u3057\u307E\u3057\u305F\u3002" }, L0 = { ImportParseFailed: "Excel\u30D5\u30A1\u30A4\u30EB\u306E\u89E3\u6790\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u6B63\u3057\u3044 .xlsx \u307E\u305F\u306F .xls \u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ImportReadFailed: "\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002", ImportPasteFailed: "\u8CBC\u308A\u4ED8\u3051\u30C7\u30FC\u30BF\u306E\u51E6\u7406\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002", ProductAdded: "\u88FD\u54C1\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002", CustomerAdded: "\u9867\u5BA2\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002", ImportNoData: "\u30A4\u30F3\u30DD\u30FC\u30C8\u3059\u308B\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093\u3002", ImportGenericFailure: "\u30A4\u30F3\u30DD\u30FC\u30C8\u4E2D\u306B\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F\u3002" }, R0 = { Common: x0, GlobalDialog: j0, ForecastGrid: U0, CustomerManagement: B0, ProductManagement: H0, OrderManagement: L0 }, rs = { en: N0, ja: R0 }, tm = (D, x) => x.split(".").reduce((U, d) => U?.[d], D), q0 = (D, x = {}) => typeof D != "string" ? D : D.replace(/\{\{\s*([^\s{}]+)\s*\}\}/g, (U, d) => {
  const O = x[d];
  return O == null ? "" : String(O);
}), G0 = (D = "en") => (x, U) => {
  const d = rs[D] || rs.en, O = tm(d, x) ?? tm(rs.en, x) ?? x;
  return q0(O, U);
}, nm = B.createContext(), V0 = ({ children: D }) => {
  const [x, U] = B.useState(() => localStorage.getItem("appLanguage") || "en");
  B.useEffect(() => {
    localStorage.setItem("appLanguage", x), document.documentElement.lang = x;
  }, [x]);
  const d = G0(x), O = (N, Q) => {
    const $ = d(N, Q);
    if ($ !== N) return $;
    const nt = N.split(".");
    let tt = M0[x];
    for (const Mt of nt) {
      if (tt === void 0) break;
      tt = tt[Mt];
    }
    return tt || N;
  };
  return g.jsx(nm.Provider, { value: { language: x, setLanguage: U, t: O }, children: D });
}, fs = () => B.useContext(nm), Y0 = ({ isPinned: D, togglePin: x, isMobileOpen: U }) => {
  const { user: d, logout: O } = Cu(), { t: N } = fs(), [Q, $] = $c.useState(false), nt = !D && !Q, tt = [{ section: "Analytics", items: [{ path: "/dashboard", label: "Dashboard", icon: Ky }, { path: "/waterfall", label: "Waterfall Analysis", icon: jy }, { path: "/lifecycle", label: "Lifecycle Analysis", icon: _y }] }, { section: "Operations", items: [{ path: "/forecast", label: "Forecast Grid", icon: r0 }, { path: "/offset", label: "Order Offset", icon: o0 }, { path: "/ai", label: "AI Insights", icon: d0 }, { path: "/mrp", label: "Material Prep", icon: wy }] }, { section: "Master Data", items: [{ path: "/customers", label: "Customers", icon: Pd }, { path: "/products", label: "Models & BOMs", icon: Ny }, { path: "/orders", label: "Sales Orders", icon: Gy }, { path: "/exceptions", label: "Import Exceptions", icon: am }] }, ...d?.role === "admin" ? [{ section: "System", items: [{ path: "/users", label: "User Management", icon: Pd }, { path: "/logs", label: "Audit Logs", icon: c0 }, { path: "/settings", label: "Settings", icon: Id }] }] : [], { section: "Utilities", items: [{ path: "/settings", label: "Settings", icon: Id }] }];
  return g.jsxs("aside", { className: `sidebar ${nt ? "collapsed" : ""} ${D ? "pinned" : ""} ${U ? "mobile-open" : ""}`, onMouseEnter: () => $(true), onMouseLeave: () => $(false), children: [g.jsxs("div", { className: "sidebar-header", children: [g.jsxs("div", { className: "sidebar-logo", children: [g.jsx("div", { className: "logo-icon", children: "AF" }), !nt && g.jsxs("div", { className: "logo-text", children: [g.jsx("h1", { children: "Anti-Gravity" }), g.jsx("p", { children: "Forecast System" })] })] }), g.jsx("button", { className: "pin-btn", onClick: x, title: D ? "Unpin Sidebar" : "Pin Sidebar", children: D ? g.jsx(e0, { size: 16 }) : g.jsx(Py, { size: 16 }) })] }), g.jsx("nav", { className: "sidebar-nav", children: tt.map((Mt, V) => g.jsxs("div", { className: "nav-group", children: [!nt && g.jsx("h3", { className: "nav-group-title", children: N(`Sidebar.${Mt.section}`) }), Mt.items.map((F) => g.jsxs(sy, { to: F.path, className: ({ isActive: Bt }) => `nav-item ${Bt ? "active" : ""}`, title: nt ? N(`Sidebar.${F.label}`) : "", children: [g.jsx(F.icon, { size: 20, className: "icon" }), !nt && g.jsx("span", { children: N(`Sidebar.${F.label}`) })] }, F.path))] }, V)) }), g.jsx("div", { className: "sidebar-footer", children: g.jsxs("div", { className: "user-profile", children: [g.jsx("div", { className: "avatar", children: d?.username?.substring(0, 2).toUpperCase() || d?.name?.substring(0, 2).toUpperCase() || "??" }), !nt && g.jsxs(g.Fragment, { children: [g.jsxs("div", { className: "info", children: [g.jsx("p", { className: "name", style: { overflow: "hidden", textOverflow: "ellipsis", maxWidth: "120px" }, children: d?.username || d?.name || "User" }), g.jsx("p", { className: "role", children: d?.role || "Authorized User" })] }), g.jsx("button", { className: "logout-btn", onClick: O, title: N("Sidebar.Sign Out"), style: { marginLeft: "auto", padding: "8px", color: "var(--text-muted)", transition: "color 0.2s" }, onMouseEnter: (Mt) => Mt.currentTarget.style.color = "var(--accent-danger)", onMouseLeave: (Mt) => Mt.currentTarget.style.color = "var(--text-muted)", children: g.jsx(ky, { size: 18 }) })] })] }) })] });
}, Gl = { Common: { Save: "Common.Save", Cancel: "Common.Cancel", Confirm: "Common.Confirm", Okay: "Common.Okay", Notification: "Common.Notification", Success: "Common.Success" }, GlobalDialog: { ConfirmationRequired: "GlobalDialog.ConfirmationRequired", SomethingWentWrong: "GlobalDialog.SomethingWentWrong" }, ForecastGrid: { ImportFailedReadFile: "ForecastGrid.ImportFailedReadFile", ImportFileEmpty: "ForecastGrid.ImportFileEmpty", ImportMatchedTerminatedOnly: "ForecastGrid.ImportMatchedTerminatedOnly", ImportNoActiveCustomerMatched: "ForecastGrid.ImportNoActiveCustomerMatched", ImportMonthColumnsNotRecognized: "ForecastGrid.ImportMonthColumnsNotRecognized", ImportUnknownError: "ForecastGrid.ImportUnknownError", ImportSummarySuccess: "ForecastGrid.ImportSummarySuccess", ImportSummaryPartial: "ForecastGrid.ImportSummaryPartial", ImportFailedAll: "ForecastGrid.ImportFailedAll", ImportNoValidData: "ForecastGrid.ImportNoValidData", KpiTotalForecastVolume: "ForecastGrid.KpiTotalForecastVolume", KpiActiveCustomers: "ForecastGrid.KpiActiveCustomers", KpiForecastedProducts: "ForecastGrid.KpiForecastedProducts", KpiCurrentVersion: "ForecastGrid.KpiCurrentVersion", UnitsLabel: "ForecastGrid.UnitsLabel", AccountsLabel: "ForecastGrid.AccountsLabel", ModelsLabel: "ForecastGrid.ModelsLabel", UnsavedChanges: "ForecastGrid.UnsavedChanges", UnsavedUpdatesOption: "ForecastGrid.UnsavedUpdatesOption", SearchProductsPlaceholder: "ForecastGrid.SearchProductsPlaceholder", DragHint: "ForecastGrid.DragHint", NewPartNumberPlaceholder: "ForecastGrid.NewPartNumberPlaceholder", HideZeroRows: "ForecastGrid.HideZeroRows", IncludeTerminated: "ForecastGrid.IncludeTerminated", ShowEmptyCustomers: "ForecastGrid.ShowEmptyCustomers", SaveVersionButton: "ForecastGrid.SaveVersionButton", ImportExcelButton: "ForecastGrid.ImportExcelButton", ExportExcelButton: "ForecastGrid.ExportExcelButton", InstructionHint: "ForecastGrid.InstructionHint", LocalModeEnabled: "ForecastGrid.LocalModeEnabled", TerminatedBadge: "ForecastGrid.TerminatedBadge", ForecastTotalLabel: "ForecastGrid.ForecastTotalLabel", PartNumberHeader: "ForecastGrid.PartNumberHeader", DescriptionHeader: "ForecastGrid.DescriptionHeader", TotalHeader: "ForecastGrid.TotalHeader", WeekLabel1: "ForecastGrid.WeekLabel1", WeekLabel2: "ForecastGrid.WeekLabel2", WeekLabel3: "ForecastGrid.WeekLabel3", WeekLabel4: "ForecastGrid.WeekLabel4", CollapseToMonth: "ForecastGrid.CollapseToMonth", ExpandToWeeks: "ForecastGrid.ExpandToWeeks", ProductDetailFallback: "ForecastGrid.ProductDetailFallback", DynamicProductFallback: "ForecastGrid.DynamicProductFallback", SaveForecastVersionTitle: "ForecastGrid.SaveForecastVersionTitle", VersionNameLabel: "ForecastGrid.VersionNameLabel", SnapshotNamePlaceholder: "ForecastGrid.SnapshotNamePlaceholder", SnapshotHelpText: "ForecastGrid.SnapshotHelpText", SaveSnapshotButton: "ForecastGrid.SaveSnapshotButton", SnapshotDefaultName: "ForecastGrid.SnapshotDefaultName", DeleteVersionConfirm: "ForecastGrid.DeleteVersionConfirm", VersionDeleted: "ForecastGrid.VersionDeleted", VersionDeleteFailed: "ForecastGrid.VersionDeleteFailed", UnsavedChangesConfirm: "ForecastGrid.UnsavedChangesConfirm", ClearAllVersionsConfirm: "ForecastGrid.ClearAllVersionsConfirm", AllVersionsCleared: "ForecastGrid.AllVersionsCleared", ClearVersionsFailed: "ForecastGrid.ClearVersionsFailed", ClearPnNeedSearch: "ForecastGrid.ClearPnNeedSearch", ClearPnConfirm: "ForecastGrid.ClearPnConfirm", ClearPnDone: "ForecastGrid.ClearPnDone", ClearPnNoData: "ForecastGrid.ClearPnNoData" }, CustomerManagement: { CustomerHidden: "CustomerManagement.CustomerHidden", CustomerVisible: "CustomerManagement.CustomerVisible", CustomerUpdated: "CustomerManagement.CustomerUpdated", CustomerAdded: "CustomerManagement.CustomerAdded", HardDeleteConfirm: "CustomerManagement.HardDeleteConfirm", CustomerHardDeleted: "CustomerManagement.CustomerHardDeleted", CustomerHardDeleteFailed: "CustomerManagement.CustomerHardDeleteFailed", Exported: "CustomerManagement.Exported" }, ProductManagement: { BomTerminated: "ProductManagement.BomTerminated", BomReactivated: "ProductManagement.BomReactivated" }, OrderManagement: { ImportParseFailed: "OrderManagement.ImportParseFailed", ImportReadFailed: "OrderManagement.ImportReadFailed", ImportPasteFailed: "OrderManagement.ImportPasteFailed", QuickAddProductConfirm: "OrderManagement.QuickAddProductConfirm", ProductAdded: "OrderManagement.ProductAdded", QuickAddCustomerConfirm: "OrderManagement.QuickAddCustomerConfirm", CustomerAdded: "OrderManagement.CustomerAdded", ErrorPrefix: "OrderManagement.ErrorPrefix", ImportNoData: "OrderManagement.ImportNoData", ImportSummaryWithErrors: "OrderManagement.ImportSummaryWithErrors", ImportSummaryNoValid: "OrderManagement.ImportSummaryNoValid", ImportGoToExceptionsConfirm: "OrderManagement.ImportGoToExceptionsConfirm", ImportSummarySuccess: "OrderManagement.ImportSummarySuccess", ImportGenericFailure: "OrderManagement.ImportGenericFailure", OrderTerminated: "OrderManagement.OrderTerminated", OrderReactivated: "OrderManagement.OrderReactivated" } }, Q0 = () => {
  const { notification: D, setNotification: x } = Cu(), { t: U } = fs(), [d, O] = B.useState(false);
  if (!D.show) return null;
  const N = { error: g.jsx(am, { size: 48, style: { color: "var(--accent-danger)" } }), success: g.jsx(Hy, { size: 48, style: { color: "var(--accent-success)" } }), info: g.jsx(Xy, { size: 48, style: { color: "var(--brand-primary)" } }), confirm: g.jsx(Ry, { size: 48, style: { color: "var(--brand-primary)" } }) }, Q = () => {
    d || (D.onCancel && D.onCancel(), x((nt) => ({ ...nt, show: false })));
  }, $ = async () => {
    if (!d) {
      O(true);
      try {
        D.onConfirm ? await Promise.resolve(D.onConfirm()) : Q();
      } finally {
        O(false);
      }
    }
  };
  return g.jsx("div", { style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.32)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, animation: "fadeIn 0.12s ease-out" }, onClick: Q, children: g.jsxs("div", { style: { background: "var(--bg-primary)", padding: "var(--space-8)", borderRadius: "24px", width: "90%", maxWidth: "440px", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)", border: "1px solid var(--border-color)", textAlign: "center", animation: "dialogSlideUp 0.16s cubic-bezier(0.16, 1, 0.3, 1)", position: "relative" }, onClick: (nt) => nt.stopPropagation(), children: [g.jsx("div", { style: { marginBottom: "var(--space-6)", display: "flex", justifyContent: "center" }, children: N[D.type] || N.info }), g.jsx("h3", { style: { fontSize: "1.25rem", fontWeight: 700, marginBottom: "var(--space-3)", color: "var(--text-primary)" }, children: D.type === "confirm" ? U(Gl.GlobalDialog.ConfirmationRequired) : D.type === "error" ? U(Gl.GlobalDialog.SomethingWentWrong) : D.type === "success" ? U(Gl.Common.Success) : U(Gl.Common.Notification) }), g.jsx("p", { style: { color: "var(--text-muted)", lineHeight: 1.6, marginBottom: "var(--space-8)", fontSize: "0.95rem" }, children: D.message }), g.jsx("div", { style: { display: "flex", gap: "var(--space-3)", justifyContent: "center" }, children: D.type === "confirm" ? g.jsxs(g.Fragment, { children: [g.jsx("button", { onClick: Q, disabled: d, style: { padding: "12px 24px", borderRadius: "12px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)", fontWeight: 600, cursor: "pointer", flex: 1, opacity: d ? 0.6 : 1 }, children: U(Gl.Common.Cancel) }), g.jsx("button", { onClick: $, disabled: d, style: { padding: "12px 24px", borderRadius: "12px", border: "none", background: "var(--brand-primary)", color: "white", fontWeight: 600, cursor: "pointer", flex: 1, opacity: d ? 0.7 : 1 }, children: d ? "Processing..." : U(Gl.Common.Confirm) })] }) : g.jsx("button", { onClick: $, disabled: d, style: { padding: "12px 32px", borderRadius: "12px", border: "none", background: "var(--brand-primary)", color: "white", fontWeight: 600, cursor: "pointer", minWidth: "120px", opacity: d ? 0.7 : 1 }, children: d ? "Processing..." : U(Gl.Common.Okay) }) }), g.jsx("style", { children: `
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes dialogSlideUp {
                        from { transform: translateY(20px) scale(0.95); opacity: 0; }
                        to { transform: translateY(0) scale(1); opacity: 1; }
                    }
                    @media (max-width: 480px) {
                        h3 { font-size: 1.5rem !important; }
                        p { font-size: 1.1rem !important; }
                        button { padding: 14px 20px !important; font-size: 1rem !important; }
                    }
                ` })] }) });
}, X0 = ({ children: D }) => {
  const { undo: x, redo: U, canUndo: d, canRedo: O } = Cu(), { language: N, setLanguage: Q, t: $ } = fs(), nt = ry(), [tt, Mt] = $c.useState(() => localStorage.getItem("sidebarPinned") === "true"), [V, F] = $c.useState(false);
  B.useEffect(() => {
    const Ft = (Ht) => {
      (Ht.metaKey || Ht.ctrlKey) && Ht.key === "z" ? Ht.shiftKey ? U() : x() : (Ht.metaKey || Ht.ctrlKey) && Ht.key === "y" && U();
    };
    return window.addEventListener("keydown", Ft), () => window.removeEventListener("keydown", Ft);
  }, [x, U]);
  const Bt = () => {
    const Ft = !tt;
    Mt(Ft), localStorage.setItem("sidebarPinned", Ft);
  }, it = () => F(!V), ea = $(`Sidebar.${{ "/dashboard": "Dashboard", "/forecast": "Forecast Grid", "/offset": "Order Offset", "/ai": "AI Insights", "/mrp": "Material Prep", "/waterfall": "Waterfall Analysis", "/lifecycle": "Lifecycle Analysis", "/customers": "Customers", "/products": "Models & BOMs", "/orders": "Sales Orders" }[nt.pathname] || "Dashboard"}`);
  return g.jsxs("div", { className: `layout-root ${tt ? "sidebar-pinned" : "sidebar-unpinned"} ${V ? "mobile-sidebar-open" : ""}`, children: [g.jsx(Y0, { isPinned: tt, togglePin: Bt, isMobileOpen: V }), V && g.jsx("div", { className: "mobile-overlay", onClick: it }), g.jsxs("main", { className: "main-content", children: [g.jsxs("header", { className: "page-header", children: [g.jsxs("div", { className: "header-left", children: [g.jsx("button", { className: "mobile-toggle", onClick: it, children: V ? g.jsx(g0, { size: 24 }) : g.jsx(Wy, { size: 24 }) }), g.jsx("h1", { className: "page-title-text", children: ea }), g.jsxs("div", { className: "history-controls", children: [g.jsxs("button", { onClick: x, disabled: !d, title: "Undo (Cmd+Z)", className: "history-btn undo-btn", style: { opacity: d ? 1 : 0.15, background: d ? "var(--brand-primary)" : "transparent", color: d ? "white" : "var(--text-muted)", border: d ? "none" : "1px solid var(--border-color)", cursor: d ? "pointer" : "not-allowed", boxShadow: d ? "0 4px 6px -1px rgba(0, 0, 0, 0.1)" : "none" }, children: [g.jsx(h0, { size: 16 }), g.jsx("span", { className: "hide-mobile", children: "Undo" })] }), g.jsxs("button", { onClick: U, disabled: !O, title: "Redo (Cmd+Shift+Z)", className: "history-btn redo-btn", style: { opacity: O ? 1 : 0.15, background: O ? "var(--brand-primary)" : "transparent", color: O ? "white" : "var(--text-muted)", border: O ? "none" : "1px solid var(--border-color)", cursor: O ? "pointer" : "not-allowed", boxShadow: O ? "0 4px 6px -1px rgba(0, 0, 0, 0.1)" : "none" }, children: [g.jsx(l0, { size: 16 }), g.jsx("span", { className: "hide-mobile", children: "Redo" })] })] })] }), g.jsxs("div", { className: "header-right", children: [g.jsxs("div", { className: "language-selector-wrapper", children: [g.jsx(Yy, { size: 16, color: "var(--text-muted)" }), g.jsxs("select", { value: N, onChange: (Ft) => Q(Ft.target.value), className: "language-select", children: [g.jsx("option", { value: "en", children: "EN" }), g.jsx("option", { value: "zh-TW", children: "\u7E41\u4E2D" }), g.jsx("option", { value: "ja", children: "\u65E5\u672C\u8A9E" })] })] }), g.jsxs("div", { className: "user-profile", children: [g.jsx("div", { className: "avatar", children: "AD" }), g.jsx("span", { className: "hide-mobile", children: "Admin User" })] })] })] }), g.jsx("div", { className: "content-inner", children: D })] }), g.jsx(Q0, {})] });
}, Z0 = B.lazy(() => he(() => import("./Login-BlciDP-7.js"), __vite__mapDeps([0, 1, 2, 3, 4, 5]))), w0 = B.lazy(() => he(() => import("./Dashboard-PkNUM1_v.js"), __vite__mapDeps([6, 1, 7, 8, 9, 10]))), J0 = B.lazy(() => he(() => import("./ForecastGrid-C_b4lVtW.js"), __vite__mapDeps([11, 1, 12, 13, 3, 14, 7, 10, 15, 16, 17, 8, 18]))), K0 = B.lazy(() => he(() => import("./OffsetManagement-DCOMMV3f.js"), __vite__mapDeps([19, 1, 12, 14, 17, 7, 20]))), F0 = B.lazy(() => he(() => import("./AIInsights-CLzEXlzb.js"), __vite__mapDeps([21, 1, 22]))), k0 = B.lazy(() => he(() => import("./MaterialPrep-mFBDDzGY.js"), __vite__mapDeps([23, 1, 12, 24, 14, 25]))), $0 = B.lazy(() => he(() => import("./WaterfallAnalysis-BZIJ6r5A.js"), __vite__mapDeps([26, 1, 12, 4, 10, 9, 24, 27]))), W0 = B.lazy(() => he(() => import("./ProductLifecycle-BLCI-wOE.js"), __vite__mapDeps([28, 1, 13, 3, 14, 29, 30, 31, 9]))), I0 = B.lazy(() => he(() => import("./CustomerManagement-Dp2NviaZ.js"), __vite__mapDeps([32, 1, 12, 14, 24, 16, 33, 15, 34]))), P0 = B.lazy(() => he(() => import("./ProductManagement-DbUe2i1M.js"), __vite__mapDeps([35, 1, 3, 31, 14, 15, 36, 37]))), t1 = B.lazy(() => he(() => import("./OrderManagement-BIs1H2ea.js"), __vite__mapDeps([38, 1, 12, 14, 16, 17, 15, 34]))), e1 = B.lazy(() => he(() => import("./ImportExceptions-vCA88MSS.js"), __vite__mapDeps([39, 1, 31, 15, 14, 10, 40]))), a1 = B.lazy(() => he(() => import("./UserManagement-BP19LkIh.js"), __vite__mapDeps([41, 1, 14, 33, 15]))), l1 = B.lazy(() => he(() => import("./AuditLogs-Bq93t6XI.js"), __vite__mapDeps([42, 1, 14, 29, 2, 36]))), n1 = B.lazy(() => he(() => import("./Settings-GLAugGWa.js"), __vite__mapDeps([43, 1, 31, 24, 15, 22, 30, 44]))), Te = ({ children: D, adminOnly: x = false }) => {
  const { user: U, isLoadingAuth: d } = Cu();
  return d ? g.jsx("div", { style: { padding: "2rem" }, children: "Loading..." }) : U ? x && U.role !== "admin" ? g.jsx(Wc, { to: "/dashboard", replace: true }) : D : g.jsx(Wc, { to: "/login", replace: true });
}, Ee = ({ children: D }) => g.jsx(X0, { children: D }), u1 = () => {
  const { isBootstrapping: D, loadingProgressText: x } = Cu();
  return D ? g.jsx("div", { style: { position: "fixed", top: 8, right: 12, zIndex: 9999, background: "rgba(15,23,42,0.92)", color: "#e2e8f0", border: "1px solid rgba(59,130,246,0.55)", borderRadius: 8, padding: "6px 10px", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }, children: x }) : null;
};
function c1() {
  return g.jsxs(B.Suspense, { fallback: g.jsx("div", { style: { padding: "2rem" }, children: "Loading page..." }), children: [g.jsx(u1, {}), g.jsxs(fy, { children: [g.jsx(ne, { path: "/login", element: g.jsx(Z0, {}) }), g.jsx(ne, { path: "/dashboard", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(w0, {}) }) }) }), g.jsx(ne, { path: "/forecast", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(J0, {}) }) }) }), g.jsx(ne, { path: "/offset", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(K0, {}) }) }) }), g.jsx(ne, { path: "/ai", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(F0, {}) }) }) }), g.jsx(ne, { path: "/mrp", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(k0, {}) }) }) }), g.jsx(ne, { path: "/waterfall", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx($0, {}) }) }) }), g.jsx(ne, { path: "/lifecycle", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(W0, {}) }) }) }), g.jsx(ne, { path: "/customers", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(I0, {}) }) }) }), g.jsx(ne, { path: "/products", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(P0, {}) }) }) }), g.jsx(ne, { path: "/orders", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(t1, {}) }) }) }), g.jsx(ne, { path: "/exceptions", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(e1, {}) }) }) }), g.jsx(ne, { path: "/users", element: g.jsx(Te, { adminOnly: true, children: g.jsx(Ee, { children: g.jsx(a1, {}) }) }) }), g.jsx(ne, { path: "/logs", element: g.jsx(Te, { adminOnly: true, children: g.jsx(Ee, { children: g.jsx(l1, {}) }) }) }), g.jsx(ne, { path: "/settings", element: g.jsx(Te, { children: g.jsx(Ee, { children: g.jsx(n1, {}) }) }) }), g.jsx(ne, { path: "/", element: g.jsx(Wc, { to: "/dashboard", replace: true }) }), g.jsx(ne, { path: "*", element: g.jsx(Wc, { to: "/dashboard", replace: true }) })] })] });
}
class i1 extends $c.Component {
  constructor(x) {
    super(x), this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(x) {
    return { hasError: true, error: x };
  }
  componentDidCatch(x, U) {
    console.error("ErrorBoundary caught an error", x, U), this.setState({ errorInfo: U });
  }
  render() {
    return this.state.hasError ? g.jsxs("div", { style: { padding: "2rem", background: "#ffebee", color: "#c62828", flex: 1, minHeight: "100vh", margin: "2rem" }, children: [g.jsx("h2", { style: { fontSize: "1.5rem", marginBottom: "1rem" }, children: "Application Crashed" }), g.jsxs("pre", { style: { whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "12px" }, children: [this.state.error && this.state.error.toString(), g.jsx("br", {}), g.jsx("br", {}), this.state.errorInfo && this.state.errorInfo.componentStack] })] }) : this.props.children;
  }
}
const o1 = async () => {
  if (!("serviceWorker" in navigator)) return console.log("[PWA] Service Worker \u4E0D\u88AB\u652F\u6301"), null;
  try {
    const D = await navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache: "none" });
    return console.log("[PWA] Service Worker \u6CE8\u518C\u6210\u529F:", D), D.addEventListener("updatefound", () => {
      const x = D.installing;
      x.addEventListener("statechange", () => {
        x.state === "installed" && navigator.serviceWorker.controller && (console.log("[PWA] \u6709\u65B0\u7248\u672C\u53EF\u7528"), window.dispatchEvent(new CustomEvent("sw-update-available")));
      });
    }), setInterval(() => {
      D.update();
    }, 6e4), D;
  } catch (D) {
    return console.error("[PWA] Service Worker \u6CE8\u518C\u5931\u8D25:", D), null;
  }
};
o1();
py.createRoot(document.getElementById("root")).render(g.jsx(B.StrictMode, { children: g.jsx(dy, { children: g.jsx(i1, { children: g.jsx(V0, { children: g.jsx(b0, { children: g.jsx(c1, {}) }) }) }) }) }));
export {
  _y as A,
  Ny as B,
  am as C,
  Yy as G,
  Xy as I,
  wy as L,
  Gl as M,
  o0 as S,
  d0 as T,
  Pd as U,
  g0 as X,
  fs as a,
  Hy as b,
  Nt as c,
  g as j,
  ml as n,
  Cu as u
};
