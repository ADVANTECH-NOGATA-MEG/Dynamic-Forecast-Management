import { beforeEach, describe, expect, it } from 'vitest';
import { LANGS, detectLang, getLang, hasEntry, setLang, translate } from '../index.js';
import { startDomTranslation } from '../dom.js';
import zhTW from '../zh-TW.js';
import ja from '../ja.js';

beforeEach(() => { localStorage.clear(); setLang('en'); document.body.innerHTML = ''; });

describe('dictionaries', () => {
  it('offer the same entries in zh-TW and ja', () => {
    expect(Object.keys(ja.dict).sort()).toEqual(Object.keys(zhTW.dict).sort());
    expect(Object.keys(zhTW.dict).length).toBeGreaterThan(300);
  });
  it('have no empty translations', () => {
    for (const pack of [zhTW, ja]) for (const [k, v] of Object.entries(pack.dict)) expect(v.trim(), k).not.toBe('');
  });
  it('translate exact text, keep surrounding whitespace, and pass unknown text through', () => {
    expect(translate('Orders', 'zh-TW')).toBe('訂單');
    expect(translate('  Orders ', 'ja')).toBe('  受注 ');
    expect(translate('Orders', 'en')).toBe('Orders');
    expect(translate('Some customer typed this', 'ja')).toBe('Some customer typed this');
    expect(hasEntry('Orders', 'ja')).toBe(true);
  });
  it('translate sentences that contain numbers through patterns', () => {
    expect(translate('Coverage 29%', 'zh-TW')).toBe('涵蓋率 29%');
    expect(translate('Peak: 2026-04', 'ja')).toBe('ピーク：2026-04');
    expect(translate('4 customer(s) below 30% coverage: Acme, Borealis', 'zh-TW')).toBe('4 位客戶涵蓋率低於 30%：Acme, Borealis');
    expect(translate('Forecast legend icon', 'zh-TW')).toBe('預測 圖例');
    expect(translate('material 4 + production 8 + shipping 4', 'ja')).toBe('部材 4 + 生産 8 + 出荷 4');
  });
});

describe('language selection', () => {
  it('remembers the choice and offers three languages', () => {
    expect(LANGS.map((l) => l.code)).toEqual(['en', 'zh-TW', 'ja']);
    setLang('ja'); expect(getLang()).toBe('ja'); expect(detectLang()).toBe('ja');
    setLang('xx'); expect(getLang()).toBe('ja'); // unknown codes are ignored
    expect(document.documentElement.lang).toBe('ja');
  });
});

describe('DOM translation', () => {
  it('translates text and attributes, follows React-style updates, switches back, and skips data-no-i18n', async () => {
    document.body.innerHTML = '<div id="a"><h1>Orders</h1><input placeholder="Search part"><p data-no-i18n>Orders</p><textarea>Orders</textarea></div>';
    const stop = startDomTranslation();
    setLang('zh-TW');
    expect(document.querySelector('h1').textContent).toBe('訂單');
    expect(document.querySelector('input').getAttribute('placeholder')).toBe('搜尋機種');
    expect(document.querySelector('p').textContent).toBe('Orders');
    expect(document.querySelector('textarea').value).toBe('Orders');
    // new content and updated text are picked up by the observer
    const h = document.querySelector('h1'); h.firstChild.nodeValue = 'Customers';
    const added = document.createElement('span'); added.textContent = 'Forecast'; document.getElementById('a').append(added);
    await new Promise((r) => setTimeout(r, 60));
    expect(h.textContent).toBe('客戶'); expect(added.textContent).toBe('預測');
    setLang('ja'); expect(h.textContent).toBe('顧客'); expect(added.textContent).toBe('予測');
    setLang('en'); expect(h.textContent).toBe('Customers'); expect(added.textContent).toBe('Forecast');
    stop();
  });
});
