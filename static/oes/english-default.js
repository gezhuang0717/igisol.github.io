/* One language per page: English by default, Chinese with ?lang=zh. Never both. */
(function () {
  'use strict';
  const zh = new URLSearchParams(location.search).get('lang') === 'zh', CJK = /[\u3400-\u9fff]/;
  document.documentElement.lang = zh ? 'zh' : 'en';
  // Phrases that exist only in English in the page source.
  const only = {'Earlier figures': '以前的图', 'K near N = 90': 'N = 90 附近的 K', 'Kₙ over the whole chart': '全核素图 Kₙ',
    'Āₙ over the whole chart': '全核素图 Āₙ', 'Cₙ over the whole chart': '全核素图 Cₙ', '3D plots of the paper supplement': '论文补充材料三维图',
    '3D atlas': '三维图集', 'OES laboratory': 'OES 实验室', '3D plot': '三维图', 'OES manuscript figure atlas': 'OES 论文图集',
    'Effect of mass correlations on precision': '质量相关对精度的影响', 'Neutron parity along chains': '沿核素链的中子奇偶性',
    'Rᴼᴱˢ minus liquid drop (LD9)': 'Rᴼᴱˢ 减液滴模型（LD9）', 'Rᴼᴱˢ · shell signatures': 'Rᴼᴱˢ · 壳层特征', 'Website examples: plot and data': '网站示例：图与数据',
    'Rᴼᴱˢ: AME2026 minus AME2020': 'Rᴼᴱˢ：AME2026 减 AME2020'};
  if (zh) for (const n of document.querySelectorAll('[data-zh]')) n.textContent = n.dataset.zh;
  function pick(text) {
    if (!CJK.test(text)) return zh && only[text.trim()] ? text.replace(text.trim(), only[text.trim()]) : text;
    const number = (text.match(/^\s*\d+\s*[·\u3000]\s*/) || [''])[0];
    let parts = text.split(' / ');
    if (parts.length === 1) parts = text.split(/(?<=\S) · (?=\S)/).length === 2 ? text.split(' · ') : parts;
    const kept = parts.filter(part => CJK.test(part) === zh);
    let out = (kept.length ? kept : parts).join(' / ');
    out = out.split(/(?<=[。！？；])|(?<=[.!?])\s+/).filter(part => CJK.test(part) === zh || !/[A-Za-z]{3,}|[\u3400-\u9fff]/.test(part)).join(zh ? '' : ' ') || out;
    return number && !out.startsWith(number) ? number + out : out;
  }
  function clean(node) {
    if (node.nodeType === 3) {
      const host = node.parentElement, text = node.nodeValue;
      if (!host || !text.trim() || /^(中文|English)$/.test(text.trim()) || host.closest('script,style,textarea') || /中文 · /.test(text)) return;
      const next = pick(text);
      if (next === text) return;
      if (host.tagName === 'OPTION' && !host.hasAttribute('value')) host.setAttribute('value', host.value);
      node.nodeValue = next;
    } else if (node.nodeType === 1) {
      for (const child of [...node.childNodes]) clean(child);
    }
  }
  clean(document.body);
  new MutationObserver(list => {
    for (const m of list) m.type === 'characterData' ? clean(m.target) : m.addedNodes.forEach(clean);
  }).observe(document.body, {subtree: true, childList: true, characterData: true});
  // Keep the chosen language on links between the OES pages.
  if (zh) for (const a of document.querySelectorAll('a[href]')) {
    const raw = a.getAttribute('href');
    if (/^(atlas|figures|ld|mass-response|index)\.html|^\.\//.test(raw) && !/lang=/.test(raw)) {
      const url = new URL(raw, location.href); url.searchParams.set('lang', 'zh'); a.href = url.href;
    }
  }
  if (/mass-response/.test(location.pathname)) {
    const nav = document.createElement('p'); nav.style.margin = '.4rem 1rem';
    for (const [code, label] of [['en', 'English'], ['zh', '中文']]) {
      const link = document.createElement('a'), url = new URL(location.href);
      url.searchParams.set('lang', code); link.href = url.href; link.textContent = label; link.style.marginRight = '1rem';
      nav.append(link);
    }
    document.body.prepend(nav);
  }
})();
