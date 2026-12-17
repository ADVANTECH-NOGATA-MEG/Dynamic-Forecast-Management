import React, { useEffect, useState } from 'react';
import { LANGS, getLang, onLangChange, setLang } from '../i18n/index.js';

export default function LanguageSwitch() {
  const [lang, set] = useState(getLang());
  useEffect(() => onLangChange(set), []);
  return (
    <select className="lang-switch" data-no-i18n value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language / 語言 / 言語" title="Language / 語言 / 言語">
      {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
    </select>
  );
}
