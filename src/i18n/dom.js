// Applies translations to everything React renders, without touching React's own state: text nodes and a few
// attributes are rewritten in place, and a MutationObserver keeps new/updated content translated.
import { getLang, hasEntry, onLangChange, translate } from './index.js';

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT']);
// strings still in English while a translated language is on - the to-do list for the dictionaries
export const missing = new Set();
const note = (orig, out, lang) => { if (lang !== 'en' && out === orig && /[A-Za-z]{2}/.test(orig) && !hasEntry(orig, lang) && missing.size < 3000) missing.add(orig.trim()); };
const textState = new WeakMap(); // text node -> { orig, out }
const attrState = new WeakMap(); // element -> { [attr]: { orig, out } }

const skipped = (node) => { for (let e = node.nodeType === 1 ? node : node.parentElement; e; e = e.parentElement) { if (SKIP.has(e.tagName) || e.hasAttribute?.('data-no-i18n') || e.isContentEditable) return true; } return false; };

function doText(node, lang) {
  if (skipped(node)) return;
  const st = textState.get(node);
  const value = node.nodeValue;
  const orig = st && value === st.out ? st.orig : value; // changed behind our back (React update) -> new original
  const out = translate(orig, lang);
  note(orig, out, lang);
  textState.set(node, { orig, out });
  if (out !== value) node.nodeValue = out;
}

function doAttrs(el, lang) {
  if (el.hasAttribute('data-no-i18n') || skipped(el)) return;
  let map = attrState.get(el);
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const value = el.getAttribute(a);
    map = map || {}; const st = map[a];
    const orig = st && value === st.out ? st.orig : value;
    const out = translate(orig, lang);
    note(orig, out, lang);
    map[a] = { orig, out };
    if (out !== value) el.setAttribute(a, out);
  }
  if (map) attrState.set(el, map);
}

function walk(root, lang) {
  if (root.nodeType === 3) return doText(root, lang);
  if (root.nodeType !== 1) return;
  if (SKIP.has(root.tagName)) return;
  doAttrs(root, lang);
  for (let c = root.firstChild; c; c = c.nextSibling) walk(c, lang);
}

let observer = null; let pending = new Set(); let scheduled = false;
function flush() {
  scheduled = false;
  const lang = getLang(); const batch = pending; pending = new Set();
  observer?.disconnect();
  try { batch.forEach((n) => { if (n.isConnected) walk(n, lang); }); } finally { observe(); }
}
function queue(n) { pending.add(n); if (!scheduled) { scheduled = true; (window.requestAnimationFrame || setTimeout)(flush); } }
function observe() {
  observer?.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

export function startDomTranslation() {
  if (observer || typeof document === 'undefined') return () => {};
  document.documentElement.lang = getLang();
  // confirm / alert / prompt text is shown by the browser, not the DOM: translate it too
  for (const fn of ['confirm', 'alert', 'prompt']) { const orig = window[fn]; if (orig && !orig.__i18n) { const wrapped = (msg, ...rest) => orig.call(window, translate(String(msg), getLang()), ...rest); wrapped.__i18n = true; window[fn] = wrapped; } }
  if (typeof window !== 'undefined') window.__i18nMissing = () => [...missing];
  observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'childList') r.addedNodes.forEach(queue);
      else queue(r.target);
    }
  });
  const apply = () => { walk(document.body, getLang()); };
  apply(); observe();
  const off = onLangChange(() => { observer.disconnect(); apply(); observe(); });
  return () => { off(); observer.disconnect(); observer = null; };
}
