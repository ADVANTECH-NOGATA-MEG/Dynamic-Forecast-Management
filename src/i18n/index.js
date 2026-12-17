// Lightweight i18n. The UI is written in English; zh-TW and ja are looked up by the exact English text
// (see ./zh-TW.js and ./ja.js) with regex patterns for sentences that contain numbers or names.
// dom.js applies the lookup to everything on screen, so a new page is translated by adding dictionary entries.
import zhTW from './zh-TW.js';
import ja from './ja.js';

export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'ja', label: '日本語' },
];
const PACKS = { 'zh-TW': zhTW, ja };
const KEY = 'df_lang';

export function detectLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && (saved === 'en' || PACKS[saved])) return saved;
  } catch { /* storage blocked */ }
  const nav = String((typeof navigator !== 'undefined' && navigator.language) || 'en').toLowerCase();
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('zh')) return 'zh-TW';
  return 'en';
}

let current = detectLang();
const listeners = new Set();
export const getLang = () => current;
export function setLang(code) {
  if (code !== 'en' && !PACKS[code]) return;
  current = code;
  try { localStorage.setItem(KEY, code); } catch { /* storage blocked */ }
  if (typeof document !== 'undefined') document.documentElement.lang = code;
  listeners.forEach((fn) => fn(code));
}
export const onLangChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

const lookupCache = new Map(); // lang -> Map(text -> translation)
function translateCore(text, lang) {
  const pack = PACKS[lang];
  if (!pack) return text;
  const hit = pack.dict[text];
  if (hit !== undefined) return hit;
  for (const [re, fn] of pack.patterns) {
    const m = text.match(re);
    if (m) return fn(...m.slice(1).map((g) => (g === undefined ? g : translateCore(g, lang))));
  }
  return text;
}

// Translate one piece of text (leading/trailing whitespace is kept). Unknown text is returned unchanged.
export function translate(text, lang = current) {
  if (!text || lang === 'en' || !PACKS[lang]) return text;
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2];
  if (!core) return text;
  let cache = lookupCache.get(lang);
  if (!cache) { cache = new Map(); lookupCache.set(lang, cache); }
  let out = cache.get(core);
  if (out === undefined) { out = translateCore(core.replace(/\s+/g, ' '), lang); if (cache.size < 5000) cache.set(core, out); }
  return m[1] + out + m[3];
}

// true when the dictionary has an explicit entry (even one identical to the English text)
export const hasEntry = (text, lang = current) => PACKS[lang]?.dict[text.trim().replace(/\s+/g, ' ')] !== undefined;

// t('Orders') for text built in code (alerts, confirm dialogs, titles).
export const t = (text, lang) => translate(text, lang);
