/* Save, load and share the setup of a tool.
   One line per tool: file, link, named setups in this browser, undo, defaults. Nothing is uploaded.
   Every named control of the open sub-tab is stored. A tool with data outside its controls gives an element
   zgSetup = {get() -> JSON, set(JSON), owns: selector of controls it handles itself}. */
(() => {
  'use strict';
  if (window.ZGSetup) return;
  const FORMAT = 'zg-setup', PAGE = 'zg-setups', KEY = 'zg-setups-v1', TOOLS = '[data-local-tabs][id], #g-ptable, #g-rfq, #cyclotron-calculator, #resolve-calculator, [data-setup-tool][id]', LINK = /^#([^&]+)&setup=([jz])([\w-]+)$/, MAX_FILE = 4e7, MAX_LINK = 12000, MAX_KEPT = 40;
  const code = (document.documentElement.lang || 'en').split('-')[0], lang = {en: 0, zh: 1, fi: 2, de: 3, ja: 4, fr: 5}[code] ?? 0;
  const TEXT = {
    head: ['Save · load · share', '保存 · 载入 · 分享', 'Tallenna · lataa · jaa', 'Speichern · laden · teilen', '保存 · 読込 · 共有', 'Enregistrer · charger · partager'],
    save: ['Save to a file', '保存为文件', 'Tallenna tiedostoon', 'In Datei speichern', 'ファイルに保存', 'Enregistrer dans un fichier'],
    all: ['Save all tools of this page', '保存本页全部工具', 'Tallenna sivun kaikki työkalut', 'Alle Werkzeuge dieser Seite speichern', 'このページの全ツールを保存', 'Enregistrer tous les outils de la page'],
    load: ['Load a file', '载入文件', 'Lataa tiedosto', 'Datei laden', 'ファイルを読み込む', 'Charger un fichier'],
    link: ['Copy a link', '复制链接', 'Kopioi linkki', 'Link kopieren', 'リンクをコピー', 'Copier un lien'],
    reset: ['Back to the start values', '恢复初始值', 'Palauta alkuarvot', 'Startwerte wiederherstellen', '初期値に戻す', 'Revenir aux valeurs initiales'],
    undo: ['Undo', '撤销', 'Kumoa', 'Rückgängig', '元に戻す', 'Annuler'],
    mine: ['Kept in this browser', '保存在此浏览器中', 'Tässä selaimessa', 'In diesem Browser', 'このブラウザーに保存', 'Dans ce navigateur'],
    name: ['Name', '名称', 'Nimi', 'Name', '名前', 'Nom'],
    keep: ['Keep', '保存', 'Säilytä', 'Behalten', '保存', 'Garder'],
    open: ['Open', '打开', 'Avaa', 'Öffnen', '開く', 'Ouvrir'],
    del: ['Delete', '删除', 'Poista', 'Löschen', '削除', 'Supprimer'],
    none: ['Nothing kept yet', '尚无保存', 'Ei vielä mitään', 'Noch nichts gespeichert', 'まだありません', 'Rien pour le moment'],
    note: ['The file holds the settings and your own data of the open sub-tab. Nothing is uploaded.', '文件包含当前子页的设置和您自己的数据，不会上传任何内容。', 'Tiedosto sisältää avoimen välilehden asetukset ja omat tietosi. Mitään ei lähetetä.', 'Die Datei enthält die Einstellungen und eigenen Daten der offenen Unterseite. Nichts wird hochgeladen.', 'ファイルには開いているタブの設定と自分のデータが入ります。送信はされません。', 'Le fichier contient les réglages et vos données du sous-onglet ouvert. Rien n’est envoyé.'],
    ok: ['Loaded: all {n} values are restored.', '已载入：{n} 个数值全部恢复。', 'Ladattu: kaikki {n} arvoa palautettiin.', 'Geladen: alle {n} Werte wiederhergestellt.', '読み込み完了：{n} 個の値をすべて復元しました。', 'Chargé : les {n} valeurs sont restaurées.'],
    part: ['Loaded, but {m} of {n} values do not fit here: {list}', '已载入，但 {n} 个数值中有 {m} 个不适用：{list}', 'Ladattu, mutta {m}/{n} arvoa ei sovi: {list}', 'Geladen, aber {m} von {n} Werten passen hier nicht: {list}', '読み込みましたが、{n} 個中 {m} 個の値は使えません：{list}', 'Chargé, mais {m} valeurs sur {n} ne conviennent pas : {list}'],
    pages: ['Loaded: {n} tools.', '已载入 {n} 个工具。', 'Ladattu: {n} työkalua.', 'Geladen: {n} Werkzeuge.', '{n} 個のツールを読み込みました。', 'Chargé : {n} outils.'],
    bad: ['This file is not a setup of these tools.', '此文件不是这些工具的设置文件。', 'Tiedosto ei ole näiden työkalujen asetustiedosto.', 'Diese Datei ist kein Setup dieser Werkzeuge.', 'このファイルはこれらのツールの設定ではありません。', 'Ce fichier n’est pas un réglage de ces outils.'],
    other: ['This setup belongs to a tool that is not on this page: {name}', '此设置属于本页没有的工具：{name}', 'Asetukset kuuluvat työkaluun, jota ei ole tällä sivulla: {name}', 'Dieses Setup gehört zu einem Werkzeug, das nicht auf dieser Seite ist: {name}', 'この設定は、このページにないツールのものです：{name}', 'Ce réglage appartient à un outil absent de cette page : {name}'],
    copied: ['Link copied. It opens this tool with these settings.', '链接已复制，打开后即为当前设置。', 'Linkki kopioitu. Se avaa työkalun näillä asetuksilla.', 'Link kopiert. Er öffnet das Werkzeug mit diesen Einstellungen.', 'リンクをコピーしました。この設定でツールが開きます。', 'Lien copié. Il ouvre l’outil avec ces réglages.'],
    long: ['Too much data for a link. Save a file instead.', '数据过多，无法放入链接，请保存为文件。', 'Liikaa tietoa linkkiin. Tallenna tiedosto.', 'Zu viele Daten für einen Link. Bitte als Datei speichern.', 'データが多すぎてリンクにできません。ファイルに保存してください。', 'Trop de données pour un lien. Enregistrez un fichier.'],
    saved: ['Saved: {name}', '已保存：{name}', 'Tallennettu: {name}', 'Gespeichert: {name}', '保存しました：{name}', 'Enregistré : {name}'],
    full: ['This browser does not let the page keep data. Save a file instead.', '此浏览器不允许保存数据，请保存为文件。', 'Selain ei salli tallennusta. Tallenna tiedosto.', 'Dieser Browser erlaubt kein Speichern. Bitte als Datei speichern.', 'このブラウザーでは保存できません。ファイルに保存してください。', 'Ce navigateur ne permet pas de garder des données. Enregistrez un fichier.'],
    back: ['Start values restored.', '已恢复初始值。', 'Alkuarvot palautettu.', 'Startwerte wiederhergestellt.', '初期値に戻しました。', 'Valeurs initiales restaurées.'],
    undone: ['Undone.', '已撤销。', 'Kumottu.', 'Rückgängig gemacht.', '元に戻しました。', 'Annulé.']
  };
  const t = (k, v = {}) => TEXT[k][lang].replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v); n.append(...kids.filter(x => x !== null)); return n; };
  const wait = ms => new Promise(r => setTimeout(r, ms)), clone = v => JSON.parse(JSON.stringify(v));

  // ---- reading and writing one sub-tab ----
  const SKIP = '.zg-setup, .zg-figure-style, [data-no-setup], [data-page-evaluation]';
  const adapters = root => [root, ...root.querySelectorAll('*')].filter(e => e.zgSetup);
  // key -> control. Repeated names get a number: ion, ion#1, ion#2.
  function controlsOf(root) {
    const own = adapters(root), out = new Map(), count = {};
    for (const c of root.querySelectorAll('input, select, textarea')) {
      if (['file', 'button', 'submit', 'reset', 'password'].includes(c.type) || c.closest(SKIP) || own.some(e => e.contains(c) && (e.zgSetup.owns === undefined || c.closest(e.zgSetup.owns)))) continue;
      if (c.type === 'range' && !c.name && !c.id && c.parentElement.querySelector('input[type=number]')) continue; // the slider of a number field
      const name = c.name || c.dataset.ll || c.id || c.type;
      if (c.type === 'radio') { const k = 'radio:' + name; out.set(k, [...(out.get(k) || []), c]); continue; }
      const n = count[name] = (count[name] ?? -1) + 1; out.set(n ? `${name}#${n}` : name, c);
    }
    return out;
  }
  const read = c => Array.isArray(c) ? c.find(r => r.checked)?.value ?? null : c.type === 'checkbox' ? c.checked : c.multiple ? [...c.selectedOptions].map(o => o.value) : c.value;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b) || (typeof a === 'string' && typeof b === 'string' && a.trim() !== '' && b.trim() !== '' && Number(a) === Number(b));
  function write(c, v) {
    const fire = e => ['input', 'change'].forEach(type => e.dispatchEvent(new Event(type, {bubbles: true})));
    if (Array.isArray(c)) { const r = c.find(x => x.value === v); if (r) { r.checked = true; fire(r); } return; }
    if (c.disabled) return;
    if (c.type === 'checkbox') { if (typeof v !== 'boolean') return; c.checked = v; }
    else if (c.multiple) { if (!Array.isArray(v)) return; for (const o of c.options) o.selected = v.includes(o.value); }
    else { if (typeof v !== 'string' && typeof v !== 'number') return; if (c.tagName === 'SELECT' && ![...c.options].some(o => o.value === String(v) && !o.disabled)) return; c.value = String(v).slice(0, 200000); }
    fire(c);
  }
  const leaves = v => v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + leaves(x), 0) : 1;
  const get = root => ({values: Object.fromEntries([...controlsOf(root)].map(([k, c]) => [k, read(c)])), apps: adapters(root).map(e => clone(e.zgSetup.get()))});
  // Later fields can depend on earlier ones (states of an ion, number of ions), so the values are compared again after each round.
  async function set(root, data) {
    const values = data.values && typeof data.values === 'object' ? data.values : {}, apps = Array.isArray(data.apps) ? data.apps : [], keys = Object.keys(values), late = new Set(keys.filter(k => ['cal-ref', 'cal-time'].includes(k)));
    for (let i = 0; i < 100 && (adapters(root).length < apps.length || !keys.every(k => controlsOf(root).has(k))); i++) { if (i > 12 && adapters(root).length >= apps.length && controlsOf(root).size) break; await wait(150); }
    const put = () => adapters(root).forEach((e, i) => { if (apps[i] && typeof apps[i] === 'object') e.zgSetup.set(clone(apps[i])); });
    put();
    const open = () => { const now = controlsOf(root); return keys.filter(k => !now.has(k) || !same(read(now.get(k)), values[k])); };
    for (let round = 0; round < 5; round++) {
      const left = open(); if (!left.length) break;
      for (const k of left) { if (round < 2 && late.has(k)) continue; const c = controlsOf(root).get(k); if (c && !same(read(c), values[k])) write(c, values[k]); }
      await wait(round ? 450 : 60);
      if (adapters(root).some(e => e.zgSetup.owns !== undefined)) put();
    }
    for (const e of adapters(root)) await e.zgSetup.after?.();
    // A field that the present choice switches off keeps its old value; that is no loss.
    let bad = open().filter(k => { const c = controlsOf(root).get(k); return !(c && !Array.isArray(c) && c.disabled); });
    if (bad.length) { // a value that a running animation moves on is restored too: it only counts if it stands still
      const look = () => { const now = controlsOf(root); return Object.fromEntries(bad.map(k => [k, now.has(k) ? read(now.get(k)) : null])); }, one = look(); await wait(300); const two = look(); bad = bad.filter(k => same(one[k], two[k]));
    }
    return {n: keys.length + leaves(apps), bad};
  }

  // ---- tools of this page ----
  const tools = [];
  const active = tool => tool.tabs ? [...tool.host.querySelectorAll(':scope > [data-local-panel]')].find(p => !p.hidden) || tool.host : tool.host;
  const idOf = (tool, panel) => tool.host.id + (tool.tabs && panel.dataset.localPanel ? '/' + panel.dataset.localPanel : '');
  const titleOf = (tool, panel) => { const h = tool.host.querySelector('h2, h3'), tab = tool.tabs && [...tool.host.querySelectorAll(':scope > .zg-local-tabs [data-local-tab]')].find(b => b.dataset.localTab === panel.dataset.localPanel); return [h && h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), tab && tab.textContent.trim()].filter(Boolean).join(' · ') || tool.host.id; };
  const pack = (tool, panel) => ({format: FORMAT, version: 1, tool: idOf(tool, panel), title: titleOf(tool, panel), saved: new Date().toISOString(), ...get(panel)});
  const find = id => { const [host, tab] = String(id).split('/'), tool = tools.find(x => x.host.id === host); if (!tool) return null; const panel = tab && tool.tabs ? [...tool.host.querySelectorAll(':scope > [data-local-panel]')].find(p => p.dataset.localPanel === tab) : tool.host; return panel ? {tool, panel, tab} : null; };
  const show = ({tool, tab}) => { if (tab) [...tool.host.querySelectorAll(':scope > .zg-local-tabs [data-local-tab]')].find(b => b.dataset.localTab === tab)?.click(); };
  // "Export inputs and results" of the workbenches has the same field names.
  const OLD = {mr: 'g-mr', tof: 'g-tof', penning: 'penning-tools'};
  function check(d, tool) {
    if (d && d.format === FORMAT && d.tool) return [d];
    if (d && d.format === PAGE && Array.isArray(d.tools)) return d.tools.filter(x => x && x.format === FORMAT && x.tool);
    if (d && d.controls && typeof d.controls === 'object' && OLD[d.model || d.tool]) { const host = OLD[d.model || d.tool], tab = tool.host.id === host && active(tool).dataset?.localPanel === 'fancier' ? 'fancier' : 'advanced'; return [{format: FORMAT, tool: `${host}/${tab}`, title: host, values: d.controls, apps: []}]; }
    return [];
  }
  async function apply(tool, d) {
    const list = check(d, tool); if (!list.length) return tool.say(t('bad'), true);
    const before = tools.map(x => [x, active(x)]), undo = [], sum = {n: 0, bad: []}; let done = 0, missing = '';
    for (const one of list) {
      const at = find(one.tool); if (!at) { missing = one.title || one.tool; continue; }
      show(at); at.tool.first(at.panel); undo.push([one.tool, get(at.panel)]);
      const r = await set(at.panel, one); sum.n += r.n; sum.bad.push(...r.bad); done++; at.tool.last = {at, r};
    }
    if (!done) return tool.say(t('other', {name: String(missing).slice(0, 80)}), true);
    const where = list.length === 1 ? find(list[0].tool).tool : tool;
    if (list.length > 1) for (const [x, p] of before) if (x.tabs && p.dataset?.localPanel) show({tool: x, tab: p.dataset.localPanel});
    where.box.open = true;
    where.say(sum.bad.length ? t('part', {m: sum.bad.length, n: sum.n, list: [...new Set(sum.bad)].slice(0, 5).join(', ')}) : list.length > 1 ? t('pages', {n: done}) : t('ok', {n: sum.n}), sum.bad.length > 0,
      async () => { for (const [id, data] of undo) { const at = find(id); show(at); await set(at.panel, data); } where.say(t('undone')); });
    if (where !== tool) where.box.scrollIntoView({block: 'nearest'});
  }

  // ---- link ----
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());
  async function encode(d) { const raw = new TextEncoder().encode(JSON.stringify({t: d.tool, v: d.values, a: d.apps})); try { return 'z' + b64(await pipe(raw, new CompressionStream('deflate-raw'))); } catch (_) { return 'j' + b64(raw); } }
  async function decode(kind, s) { const b = bytes(s), out = kind === 'z' ? await pipe(b, new DecompressionStream('deflate-raw')) : b; if (out.length > MAX_FILE) throw Error('size'); const d = JSON.parse(new TextDecoder().decode(out)); return {format: FORMAT, tool: d.t, values: d.v, apps: d.a}; }
  async function fromLink() {
    const m = LINK.exec(location.hash); if (!m) return;
    const target = document.getElementById(decodeURIComponent(m[1])), tool = tools.find(x => x.host.contains(target)) || tools[0]; if (!tool) return;
    history.replaceState(null, '', '#' + m[1]);
    try { await apply(tool, await decode(m[2], m[3])); tool.host.scrollIntoView(); } catch (_) { tool.box.open = true; tool.say(t('bad'), true); }
  }

  // ---- kept in this browser ----
  const kept = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(d) ? d.filter(x => x && x.name && x.data) : []; } catch (_) { return []; } };
  const keep = list => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_KEPT))); return true; } catch (_) { return false; } };

  const file = (d, name) => { const blob = new Blob([JSON.stringify(d, null, 1)], {type: 'application/json'}); if (window.zgExport?.save) return window.zgExport.save(blob, name); const a = el('a', {href: URL.createObjectURL(blob), download: name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  function mount(host) {
    const tabs = host.querySelector(':scope > .zg-local-tabs'), tool = {host, tabs: !!tabs && host.hasAttribute('data-local-tabs'), start: new Map()}; if (!host.id) return;
    // The start values of a sub-tab are taken before its first change.
    tool.first = p => { const k = p.dataset?.localPanel || ''; if (!tool.start.has(k) && (controlsOf(p).size || adapters(p).length)) tool.start.set(k, get(p)); };
    for (const type of ['pointerdown', 'focusin', 'input']) host.addEventListener(type, e => { if (!e.target.closest?.('.zg-setup')) tool.first(active(tool)); }, true);
    const pick = el('input', {type: 'file', accept: '.json,application/json', hidden: true, 'data-setup': 'file', onchange: async () => { const f = pick.files[0]; pick.value = ''; if (!f) return; try { if (f.size > MAX_FILE) throw Error('size'); await apply(tool, JSON.parse(await f.text())); } catch (_) { tool.say(t('bad'), true); } }});
    const say = el('p', {class: 'zg-setup-say', role: 'status'}), name = el('input', {type: 'text', maxlength: 60, placeholder: t('name'), 'aria-label': t('name'), 'data-setup': 'name'}), list = el('select', {'aria-label': t('mine'), 'data-setup': 'list'});
    tool.say = (text, warn = false, undo = null) => { say.className = 'zg-setup-say' + (warn ? ' zg-setup-warn' : ''); say.replaceChildren(text, ...(undo ? [' ', el('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-setup': 'undo', onclick: undo}, '↶ ' + t('undo'))] : [])); };
    const fill = () => { const all = kept(), id = idOf(tool, active(tool)), mine = all.map((x, i) => [x, i]).filter(([x]) => x.data.tool === id); list.replaceChildren(...(mine.length ? mine.reverse().map(([x, i]) => el('option', {value: i}, `${x.name} (${String(x.data.saved || '').slice(0, 10)})`)) : [el('option', {value: ''}, t('none'))])); };
    const button = (key, icon, act, ghost = true) => el('button', {type: 'button', class: 'zg-btn' + (ghost ? ' zg-btn-ghost' : ''), 'data-setup': key, onclick: async () => { try { await act(); } catch (e) { tool.say(String(e.message || e), true); } }}, `${icon} ${t(key)}`);
    tool.box = el('details', {class: 'zg-setup', ontoggle: fill}, el('summary', {}, '💾 ' + t('head')),
      el('div', {class: 'zg-setup-row'},
        button('save', '⤓', () => { const p = active(tool), n = `${idOf(tool, p).replace(/\W+/g, '-')}-setup-${stamp()}.json`; file(pack(tool, p), n); tool.say(t('saved', {name: n})); }, false), button('load', '📂', () => pick.click()), pick,
        button('link', '🔗', async () => { const p = active(tool), code = await encode(pack(tool, p)); if (code.length > MAX_LINK) return tool.say(t('long'), true); const url = `${location.origin}${location.pathname}${location.search}#${p.id || host.id}&setup=${code}`; tool.url = url; try { await navigator.clipboard.writeText(url); tool.say(t('copied')); } catch (_) { say.className = 'zg-setup-say'; say.replaceChildren(el('input', {type: 'text', readonly: true, value: url, 'aria-label': t('link'), onfocus: e => e.target.select()})); } }),
        button('reset', '↺', async () => { const p = active(tool), k = p.dataset?.localPanel || '', s = tool.start.get(k), now = get(p); if (s) await set(p, s); tool.say(t('back'), false, async () => { await set(p, now); tool.say(t('undone')); }); })),
      el('div', {class: 'zg-setup-row'}, el('strong', {}, t('mine')), name, button('keep', '＋', () => { const p = active(tool), all = kept(), label = name.value.trim() || stamp(); all.push({name: label, data: pack(tool, p)}); if (!keep(all)) return tool.say(t('full'), true); name.value = ''; fill(); tool.say(t('saved', {name: label})); }), list,
        button('open', '▸', () => { const x = kept()[Number(list.value)]; if (list.value !== '' && x) return apply(tool, x.data); }), button('del', '×', () => { if (list.value === '') return; const all = kept(); all.splice(Number(list.value), 1); keep(all); fill(); })),
      el('div', {class: 'zg-setup-row'}, button('all', '🗂', () => { const out = []; for (const x of tools) for (const p of x.tabs ? x.host.querySelectorAll(':scope > [data-local-panel]') : [x.host]) if (controlsOf(p).size || adapters(p).length) out.push(pack(x, p)); const n = `all-tools-${stamp()}.json`; file({format: PAGE, version: 1, saved: new Date().toISOString(), tools: out}, n); tool.say(t('saved', {name: n})); })),
      say, el('p', {class: 'zg-muted zg-small'}, t('note')));
    tool.tabs ? tabs.after(tool.box) : host.querySelector(':scope > h2, :scope > h3') ? host.querySelector(':scope > h2, :scope > h3').after(tool.box) : host.prepend(tool.box);
    if (tool.tabs) tabs.addEventListener('click', () => { if (tool.box.open) { fill(); say.replaceChildren(); } });
    host.zgSetupTool = tool; tools.push(tool);
  }
  const css = '.zg-setup{margin:.5rem 0 .9rem;font-size:.92rem}.zg-setup>summary{cursor:pointer;display:inline-block;padding:.3rem .7rem;border:1px solid #94a3b860;border-radius:999px;font-weight:600;list-style:none}.zg-setup>summary::-webkit-details-marker{display:none}.zg-setup[open]{padding:.7rem .8rem;border:1px solid #94a3b850;border-radius:14px}.zg-setup-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0}.zg-setup input[type=text],.zg-setup select{font:inherit;color:inherit;min-height:2.3rem;min-width:0;max-width:100%;padding:.25rem .55rem;border:1px solid #94a3b870;border-radius:8px;background:var(--zg-card,transparent);box-sizing:border-box}.zg-setup-row input[type=text]{flex:0 1 11rem}.zg-setup-row select{flex:0 1 15rem}.zg-setup-say{margin:.4rem 0;overflow-wrap:anywhere}.zg-setup-say:empty{display:none}.zg-setup-say input{width:100%}.zg-setup-warn{color:#b45309;font-weight:600}.dark .zg-setup-warn{color:#fbbf24}';
  function start() {
    document.head.append(el('style', {}, css));
    // The two calculators of the lab are plain cards without a name of their own.
    for (const [id, field] of [['cyclotron-calculator', 'zg-c-preset'], ['resolve-calculator', 'zg-r-m1']]) { const card = document.getElementById(field)?.closest('section, .zg-card'); if (card && !card.id && !document.getElementById(id)) card.id = id; }
    for (const host of document.querySelectorAll(TOOLS)) if (!host.parentElement.closest(TOOLS)) mount(host);
    addEventListener('hashchange', fromLink); fromLink();
  }
  window.ZGSetup = {get, set, controlsOf, encode, decode, check, tools, TEXT};
  if (document.readyState === 'complete') start(); else addEventListener('load', start, {once: true});
})();
