/* Additive Chart of Nuclides workspace. Existing scientific rendering and palettes are unchanged. */
(function workspace(host){
"use strict";
const keys=[
["m","magic"],["p","zpar"],["n","npar"],["i","isomer"],["d","next"],["g","fit"],["s","search"],["c","classes"],
["shift+d","prev"],["a","axes"],["l","labels"],["b","nz"],["v","precision"],["u","uncertainty"],["shift+u","estimated"],
["1","me"],["2","bea"],["3","sn"],["4","s2n"],["5","sp"],["6","s2p"],["7","qbm"],["8","qa"],["9","hl"],["0","dme"],
["+","zoomIn"],["-","zoomOut"],["home","fit"],["arrowleft","left"],["arrowright","right"],["arrowup","up"],["arrowdown","down"],
["f","fullscreen"],["w","popout"],["shift+w","duplicate"],["x","isotopes"],["y","isotones"],["shift+x","isobars"],["shift+y","plot"],
["o","import"],["shift+o","examples"],["shift+s","save"],["shift+l","saveTxt"],["shift+p","png"],["shift+c","csv"],
["/","palette"],["?","help"]];
const old=new Set(["m","p","n","i","d","g","s","c"]);
const names=["magic","zpar","npar","isomer","next","fit","search","classes","prev","axes","labels","nz","precision","uncertainty","estimated","me","bea","sn","s2n","sp","s2p","qbm","qa","hl","dme","zoomIn","zoomOut","left","right","up","down","fullscreen","popout","duplicate","isotopes","isotones","isobars","plot","import","examples","save","saveTxt","png","csv","palette","help"];
const words={
en:["Magic-number lines","Proton-number parity","Neutron-number parity","Isomer marks","Next colour quantity","Whole chart","Search nuclide","Colour classes","Previous colour quantity","N / Z axis numbers","Cycle cell labels","N = Z line","Official rounded values","Mass uncertainty","Measured / extrapolated masses","Mass excess","Binding energy per nucleon","Neutron separation energy","Two-neutron separation energy","Proton separation energy","Two-proton separation energy","Q(β−)","Q(α)","Half-life","Mass uncertainty (log scale)","Zoom in","Zoom out","Previous neutron number","Next neutron number","Next proton number","Previous proton number","Full screen","Pop out chart","Duplicate independent chart","Open isotopic-chain window","Open isotonic-chain window","Open isobaric-chain window","Open independent plot window","Load own data","Example datasets","Save imported session CSV","Save imported session TXT","Export chart PNG","Export chart CSV","Command palette","Keyboard shortcuts"],
zh:["幻数线","质子数奇偶","中子数奇偶","同核异能态标记","下一着色物理量","显示全图","搜索核素","颜色分类","上一着色物理量","N / Z 轴刻度数值","切换核素格标签","N = Z 线","官方舍入值","质量不确定度","实测／外推质量","质量过剩","平均结合能","单中子分离能","双中子分离能","单质子分离能","双质子分离能","Q(β−)","Q(α)","半衰期","质量不确定度（对数标度）","放大","缩小","中子数减一","中子数加一","质子数加一","质子数减一","全屏显示","弹出核素图","独立核素图副本","打开同位素链绘图窗口","打开同中子素链绘图窗口","打开同量异位素链绘图窗口","打开独立绘图窗口","载入自有数据","示例数据集","保存导入会话 CSV","保存导入会话 TXT","导出核素图 PNG","导出核素图 CSV","命令面板","键盘快捷键"],
fi:["Taikalukujen viivat","Protoniluvun parillisuus","Neutroniluvun parillisuus","Isomeerimerkinnät","Seuraava värisuure","Koko kartta","Hae nuklidi","Väriluokat","Edellinen värisuure","N / Z -akselien luvut","Vaihda solutekstiä","N = Z -viiva","Viralliset pyöristetyt arvot","Massan epävarmuus","Mitatut / ekstrapoloidut massat","Massaylimäärä","Sidosenergia nukleonia kohti","Neutronin erotusenergia","Kahden neutronin erotusenergia","Protonin erotusenergia","Kahden protonin erotusenergia","Q(β−)","Q(α)","Puoliintumisaika","Massan epävarmuus (log)","Lähennä","Loitonna","Edellinen neutroniluku","Seuraava neutroniluku","Seuraava protoniluku","Edellinen protoniluku","Koko näyttö","Avaa kartta ikkunassa","Itsenäinen karttakopio","Isotooppiketjun ikkuna","Isotoniketjun ikkuna","Isobaariketjun ikkuna","Itsenäinen kuvaajaikkuna","Lataa omat tiedot","Esimerkkiaineistot","Tallenna tuonti CSV","Tallenna tuonti TXT","Vie kartta PNG","Vie kartta CSV","Komentovalikko","Pikanäppäimet"],
de:["Magische Zahlen","Protonenzahl-Parität","Neutronenzahl-Parität","Isomermarkierungen","Nächste Farbgröße","Gesamte Karte","Nuklid suchen","Farbklassen","Vorherige Farbgröße","N / Z-Achsenzahlen","Zellbeschriftung wechseln","N = Z-Linie","Offiziell gerundete Werte","Massenunsicherheit","Gemessene / extrapolierte Massen","Massenüberschuss","Bindungsenergie pro Nukleon","Neutronenseparationsenergie","Zweineutronenseparationsenergie","Protonenseparationsenergie","Zweiprotonenseparationsenergie","Q(β−)","Q(α)","Halbwertszeit","Massenunsicherheit (log)","Vergrößern","Verkleinern","Vorherige Neutronenzahl","Nächste Neutronenzahl","Nächste Protonenzahl","Vorherige Protonenzahl","Vollbild","Karte in neuem Fenster","Unabhängige Kartenkopie","Fenster für Isotopenketten","Fenster für Isotonenketten","Fenster für Isobarenketten","Unabhängiges Diagrammfenster","Eigene Daten laden","Beispieldaten","Import-Sitzung CSV speichern","Import-Sitzung TXT speichern","Karte PNG exportieren","Karte CSV exportieren","Befehlspalette","Tastenkürzel"],
ja:["魔法数の線","陽子数の偶奇","中性子数の偶奇","核異性体マーク","次の色分け量","全体表示","核種検索","色クラス","前の色分け量","N / Z 軸の数値","セルラベル切替","N = Z 線","公式丸め値","質量不確かさ","実測／外挿質量","質量超過","核子当たり結合エネルギー","中性子分離エネルギー","二中性子分離エネルギー","陽子分離エネルギー","二陽子分離エネルギー","Q(β−)","Q(α)","半減期","質量不確かさ（対数）","拡大","縮小","中性子数を減らす","中性子数を増やす","陽子数を増やす","陽子数を減らす","全画面","核図表を別ウィンドウで開く","独立した核図表の複製","同位体鎖ウィンドウ","同中性子体鎖ウィンドウ","同重体鎖ウィンドウ","独立プロットウィンドウ","独自データを読み込む","サンプルデータ","インポートセッション CSV 保存","インポートセッション TXT 保存","核図表 PNG 出力","核図表 CSV 出力","コマンドパレット","キーボードショートカット"],
fr:["Nombres magiques","Parité du nombre de protons","Parité du nombre de neutrons","Marques des isomères","Grandeur de couleur suivante","Carte entière","Rechercher un nucléide","Classes de couleur","Grandeur de couleur précédente","Nombres des axes N / Z","Changer les étiquettes","Ligne N = Z","Valeurs officielles arrondies","Incertitude de masse","Masses mesurées / extrapolées","Excès de masse","Énergie de liaison par nucléon","Énergie de séparation d’un neutron","Énergie de séparation de deux neutrons","Énergie de séparation d’un proton","Énergie de séparation de deux protons","Q(β−)","Q(α)","Demi-vie","Incertitude de masse (log)","Agrandir","Réduire","Nombre de neutrons précédent","Nombre de neutrons suivant","Nombre de protons suivant","Nombre de protons précédent","Plein écran","Ouvrir la carte dans une fenêtre","Copie indépendante de la carte","Fenêtre de chaîne isotopique","Fenêtre de chaîne isotonique","Fenêtre de chaîne isobarique","Fenêtre de tracé indépendante","Charger ses données","Jeux de données exemples","Enregistrer la session CSV","Enregistrer la session TXT","Exporter la carte PNG","Exporter la carte CSV","Palette de commandes","Raccourcis clavier"]};
const auxiliary={
en:["Search commands or keys","Close","Open in a new tab","Independent window: imported data are not copied.","Unavailable in this view.","Window blocked; use the link.","Chart shortcuts (focus chart first)"],
zh:["搜索命令或按键","关闭","在新标签页打开","独立窗口：不会复制导入的数据。","当前视图不可用。","弹出窗口被拦截，请使用链接。","核素图快捷键（先聚焦核素图）"],
fi:["Hae komentoja tai näppäimiä","Sulje","Avaa uuteen välilehteen","Itsenäinen ikkuna: tuotuja tietoja ei kopioida.","Ei käytettävissä tässä näkymässä.","Ikkuna estetty; käytä linkkiä.","Kartan pikanäppäimet (kohdista karttaan)"],
de:["Befehle oder Tasten suchen","Schließen","In neuem Tab öffnen","Unabhängiges Fenster: importierte Daten werden nicht kopiert.","In dieser Ansicht nicht verfügbar.","Fenster blockiert; Link verwenden.","Kartentastenkürzel (Karte fokussieren)"],
ja:["コマンドまたはキーを検索","閉じる","新しいタブで開く","独立ウィンドウ：インポートしたデータはコピーされません。","この表示では使用できません。","別ウィンドウがブロックされました。リンクを使用してください。","核図表のショートカット（先にフォーカス）"],
fr:["Rechercher des commandes ou des touches","Fermer","Ouvrir dans un nouvel onglet","Fenêtre indépendante : les données importées ne sont pas copiées.","Indisponible dans cette vue.","Fenêtre bloquée ; utiliser le lien.","Raccourcis de la carte (placer le focus)"]};
function keyOf(e){
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return null;
 const k=String(e.key||"").toLowerCase();
 if(k==="="||k==="+")return "+";
 // Browsers/test drivers may report Shift+/ as "/" with shiftKey rather than "?".
 if(k==="?"||k==="/"&&e.shiftKey)return "?";
 if(k==="/")return "/";
 return (e.shiftKey?"shift+":"")+k;
}
function labels(lang){const l=String(lang||"en").toLowerCase().split("-")[0];return {commands:Object.fromEntries(names.map((n,i)=>[n,(words[l]||words.en)[i]])),aux:auxiliary[l]||auxiliary.en};}
const valueParams={colour:"nc-colour",quantity:"nc-pq",chain:"nc-pchain",filter:"nc-filter",zpar:"nc-zpar",npar:"nc-npar",labels:"nc-cell-labels"};
function validStyle(raw){
 if(!raw||typeof raw!=="object")return null;
 const s={};
 if(typeof raw.on==="boolean")s.on=raw.on;
 if(Number.isInteger(raw.count)&&raw.count>=2&&raw.count<=20)s.count=raw.count;
 if(["equal","quantile","manual","nubase26"].includes(raw.method))s.method=raw.method;
 if(["default","viridis"].includes(raw.scheme))s.scheme=raw.scheme;
 if(typeof raw.edges==="string"&&raw.edges.length<=512){
   const parts=raw.edges.trim().split(/[\s,;]+/).filter(Boolean),v=parts.map(Number);
   if(v.length>=1&&v.length<=19&&v.every((x,i)=>Number.isFinite(x)&&(i===0||x>v[i-1])))s.edges=v.join(", ");
 }
 if(raw.range&&Number.isFinite(raw.range.lo)&&Number.isFinite(raw.range.hi)&&raw.range.lo<raw.range.hi)s.range={lo:raw.range.lo,hi:raw.range.hi};
 if(typeof raw.empty==="string"&&/^#[a-fA-F0-9]{6}$/.test(raw.empty))s.empty=raw.empty;
 return Object.keys(s).length?s:null;
}
function windowURL(route,base,id,snapshot={},kind="chart",chainOverride){
 const u=new URL(route,base),b=new URL(base);
 if(u.origin!==b.origin)throw Error("Cross-origin workspace route");
 if(!/^[a-zA-Z0-9-]{1,64}$/.test(id))throw Error("Invalid window id");
 u.searchParams.set("panelId",id);
 u.searchParams.set("workspace",kind==="plot"?"plot":"chart");
 u.searchParams.set("evaluation",snapshot.evaluation==="2020"?"2020":"2026");
 if(/^\d{1,3}[A-Za-z]{1,2}$/.test(snapshot.nuclide||"")){
   u.searchParams.set("nuclide",snapshot.nuclide);
   if(Number.isInteger(snapshot.state)&&snapshot.state>=0&&snapshot.state<=99)u.searchParams.set("state",String(snapshot.state));
 }
 for(const k of Object.keys(valueParams)){
   const v=k==="chain"&&chainOverride?chainOverride:snapshot[k];
   if(typeof v==="string"&&/^[a-zA-Z0-9_+-]{1,40}$/.test(v)&&v!=="mine")u.searchParams.set("ws-"+k,v);
 }
 for(const k of ["axes","isomer","classes","precision","background","missing","drips","sigma"])if(typeof snapshot[k]==="boolean")u.searchParams.set("ws-"+k,snapshot[k]?"1":"0");
 if(["parentheses","plusminus"].includes(snapshot.notation))u.searchParams.set("ws-notation",snapshot.notation);
 if(snapshot.nzGate?.enabled===true){const g={};for(const k of ["nMin","nMax","zMin","zMax"]){const v=snapshot.nzGate[k];if(Number.isInteger(v)&&v>=0&&v<=999)g[k]=v;}u.searchParams.set("ws-nz",JSON.stringify(g));}
 if(snapshot.colour&&snapshot.colour!=="mine"){const style=validStyle(snapshot.style);if(style)u.searchParams.set("ws-style",JSON.stringify(style));}
 const models=Array.isArray(snapshot.models)?[...new Set(snapshot.models.filter(k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,32}$/.test(k)))].slice(0,20):[];
 if(models.length)u.searchParams.set('ws-models',models.join(','));
 if(typeof snapshot.ame==='boolean'&&(snapshot.ame||models.length))u.searchParams.set('ws-ame',snapshot.ame?'1':'0');
 u.hash="nuclide-chart";
 return u.href;
}

// Single-key entry is opt-in. IME composition, pasted text, and ordinary inputs are not hotkeys.
function typedShortcut(raw,allowed){
 const s=String(raw??'');
 if([...s].length!==1)return null;
 const k=s==='='?'+':/[A-Z]/.test(s)?'shift+'+s.toLowerCase():s.toLowerCase();
 return allowed.includes(k)?k:null;
}
function tapPair(previous,next){
 return !!previous&&previous.type===next.type&&next.time>=previous.time&&next.time-previous.time<=360&&Math.hypot(next.x-previous.x,next.y-previous.y)<=28;
}
function touchKeys(container,commands,dispatch,options={}){
 const doc=container.ownerDocument,lang=(doc.documentElement.lang||'en').split('-')[0];
 const labels=({zh:['快捷键','输入字母或数字','双击触屏图打开键盘','关闭键盘','点击按键或输入单个字符。','不支持该快捷键'],fi:['Pikanäppäimet','Kirjoita kirjain tai numero','Avaa näppäimistö kaksoisnapautuksella','Sulje näppäimistö','Napauta painiketta tai kirjoita yksi merkki.','Tuntematon pikanäppäin'],de:['Tastenkürzel','Buchstabe oder Zahl eingeben','Doppeltippen öffnet Tastatur','Tastatur schließen','Taste antippen oder ein Zeichen eingeben.','Unbekanntes Kürzel'],ja:['ショートカット','文字または数字を入力','ダブルタップでキーボード','キーボードを閉じる','ボタンまたは1文字を入力。','未対応のキー'],fr:['Raccourcis','Saisir une lettre ou un chiffre','Double toucher : clavier','Fermer le clavier','Toucher un bouton ou saisir un caractère.','Raccourci inconnu']})[lang]||['Shortcuts','Type a letter or number','Double-tap plot to open keyboard','Close keyboard','Tap a button or enter one character.','Unknown shortcut'];
 const mk=(tag,text,cls)=>{const a=doc.createElement(tag);if(text)a.textContent=text;if(cls)a.className=cls;return a;};
 const panel=mk('div',null,'zg-touch-keys'),bar=mk('div',null,'zg-touch-keybar'),show=mk('button','⌨ '+labels[0],'zg-btn zg-btn-ghost'),close=mk('button',labels[3],'zg-btn zg-btn-ghost'),field=mk('input'),status=mk('small',labels[4]),extra=mk('div',null,'zg-touch-key-entry');
 show.type=close.type='button';show.dataset.touchKeys='open';close.dataset.touchKeys='close';extra.hidden=true;
 field.type='text';field.inputMode='text';field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false;field.setAttribute('autocorrect','off');field.setAttribute('aria-label',labels[1]);field.placeholder=labels[1];field.dataset.touchKeys='input';
 const flag=mk('input');flag.type='checkbox';flag.checked=true;flag.dataset.touchKeys='double';const lab=mk('label');lab.append(flag,doc.createTextNode(' '+labels[2]));
 const allowed=commands.map(c=>c[0]),buttons=mk('div',null,'zg-touch-keybuttons'),more=mk('details',null,'zg-touch-more'),allButtons=mk('div',null,'zg-touch-keybuttons');more.append(mk('summary',({zh:'更多快捷键',fi:'Lisää pikanäppäimiä',de:'Weitere Kürzel',ja:'その他のキー',fr:'Autres raccourcis'})[lang]||'More shortcuts'),allButtons);
 const send=k=>{if(!allowed.includes(k)){status.textContent=labels[5];return false;}status.textContent=commands.find(c=>c[0]===k)?.[1]||k;dispatch(k);return true;};
 for(const [k,name,caption] of commands){
  const b=mk('button',caption||k,'zg-btn zg-btn-ghost');b.type='button';b.dataset.touchCommand=k;b.title=name;b.setAttribute('aria-label',name+' ('+k+')');b.onclick=()=>send(k);if((options.quick||['g','home','+','-','s','p','m','e','a','f']).includes(k)){buttons.append(b);}else{b.textContent=(caption||k)+' · '+name;allButtons.append(b);}
 }
 function open(){extra.hidden=false;field.value='';field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'});}
 show.onclick=open;close.onclick=()=>{field.blur();extra.hidden=true;show.focus({preventScroll:true});};
 field.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close.click();return;}if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;const k=keyOf(e);if(k&&allowed.includes(k)){e.preventDefault();field.value='';send(k);}});
 let composing=false;
 field.addEventListener('compositionstart',()=>{composing=true;});
 field.addEventListener('compositionend',()=>{composing=false;field.value='';});
 field.addEventListener('input',e=>{if(composing||e.isComposing)return;const k=typedShortcut(field.value,allowed);field.value='';if(k)send(k);});
 bar.append(show,lab);extra.append(field,close,status);panel.append(bar,buttons,more,extra);container.append(panel);
 function attach(canvas){
  if(!canvas||canvas.dataset.touchKeysAttached)return;canvas.dataset.touchKeysAttached='true';
  let last=null,start=null,multi=false,openedAt=-Infinity;
  const pointers=new Set();
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;pointers.add(e.pointerId);if(pointers.size!==1){multi=true;start=null;last=null;return;}multi=false;start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,type:e.pointerType};});
  canvas.addEventListener('pointermove',e=>{if(start&&start.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>10){start=null;last=null;}});
  canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);start=null;last=null;});
  canvas.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);if(start?.id===e.pointerId)start=null;});
  canvas.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(e.pointerType==='mouse'||!start||start.id!==e.pointerId||multi||e.timeStamp-start.time>300){start=null;last=null;return;}const now={x:e.clientX,y:e.clientY,time:e.timeStamp,type:e.pointerType};start=null;if(flag.checked&&tapPair(last,now)){last=null;openedAt=e.timeStamp;if(e.cancelable)e.preventDefault();open();}else last=now;});
  canvas.addEventListener('click',e=>{if(e.timeStamp-openedAt>=0&&e.timeStamp-openedAt<500){e.preventDefault();e.stopImmediatePropagation();if(doc.activeElement!==field)field.focus({preventScroll:true});}},true);
  // Retain mouse double-click fit; suppress only the synthetic touch double-click after opening.
  canvas.addEventListener('dblclick',e=>{if(e.timeStamp-openedAt>=0&&e.timeStamp-openedAt<500){e.preventDefault();e.stopImmediatePropagation();}},true);
 }
 return {panel,field,attach,open};
}

const api={keys,old,names,labels,keyOf,windowURL,valueParams,validStyle,typedShortcut,tapPair,touchKeys};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
host.ZGChartWorkspace=api;
if(!host.document)return api;
const doc=host.document,root=doc.querySelector("[data-nuclide-chart]");
if(!root||root.dataset.workspaceMounted==="true")return api;
const canvas=root.querySelector("canvas.nc-canvas");
const route=root.dataset.workspaceRoute;
if(!canvas||!route)return api;
root.dataset.workspaceMounted="true";
const T=labels(doc.documentElement.lang),t=k=>T.commands[k],aux=T.aux;
const q=s=>root.querySelector(s),named=n=>q('[name="'+n+'"]');
const mk=(tag,txt,cls)=>{const n=doc.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n;};
const bar=mk("div",null,"nc-bar nc-workspace-tools"),status=mk("span",null,"zg-small");
status.setAttribute("role","status");
const fallback=mk("a",aux[2],"zg-btn");fallback.target="_blank";fallback.rel="noopener noreferrer";fallback.hidden=true;fallback.dataset.workspaceFallback='true';
const here=mk('a',({zh:'在当前页面打开',fi:'Avaa tässä',de:'Hier öffnen',ja:'このタブで開く',fr:'Ouvrir ici'})[(doc.documentElement.lang||'en').split('-')[0]]||'Open here','zg-btn');here.hidden=true;here.dataset.workspaceHere='true';
const btn=(label,fn)=>{const b=mk("button",label,"zg-btn zg-btn-ghost");b.type="button";b.addEventListener("click",fn);return b;};
const popupNotice=mk("small",aux[3],"zg-muted");popupNotice.hidden=true;
const hotkeys=q(".nc-hotkeys");if(hotkeys)hotkeys.before(bar);else root.prepend(bar);
const unavailable=()=>{status.textContent=aux[4];return false;};
const click=s=>{const el=q(s);if(!el||el.disabled||el.hidden)return unavailable();el.click();return true;};
const change=(el,value)=>{if(!el||el.disabled||![...el.options].some(o=>o.value===value&&!o.disabled))return unavailable();el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}));return true;};
const cycle=(el,d=1,skipMine=false)=>{
 if(!el||el.disabled||!el.options.length)return unavailable();
 for(let i=1;i<=el.options.length;i++){const o=el.options[(el.selectedIndex+d*i+el.options.length*2)%el.options.length];if(!o.disabled&&(!skipMine||o.value!=="mine"))return change(el,o.value);}
 return unavailable();
};
const toggle=s=>click(s);
const scroll=s=>{const el=q(s);if(!el)return unavailable();if(el.tagName==="DETAILS")el.open=true;el.scrollIntoView({block:"start"});return true;};
const synthetic=k=>{canvas.dispatchEvent(new KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true}));return true;};
function snapshot(kind){
 const s={evaluation:root.dataset.activeEvaluation||"2026",...(root.zgWorkspaceSnapshot?.(kind)||{}),models:[...root.querySelectorAll('[data-model-series]:checked')].map(e=>e.dataset.modelSeries),ame:!!q('[data-series=ame]')?.checked};
 for(const [k,n] of Object.entries(valueParams))s[k]=named(n)?.value;
 for(const [k,selector] of Object.entries({axes:"[name=nc-axis-scale]",isomer:"[name=nc-isomark]",classes:"[name=nc-classes]",precision:"[data-nc-precision-toggle]",background:"[name=nc-mass-background]",missing:"[name=nc-missing-boxes]",drips:"[name=nc-drip-master]",sigma:"[name=nc-mine-show-uncertainty]"})){const el=q(selector);if(el&&!el.disabled)s[k]=el.checked;}
 s.nzGate=root.zgGetCoordinateGate?.();s.notation=q("[name=nc-mine-uncertainty-notation]")?.value;
 return s;
}
// SHARED_LAB_NATIVE_POPUP_20261209: native target=_blank links avoid script-only popup failures.
function prepareWindow(kind,chain){
 if(root.dataset.chartReady!=="true"){unavailable();return null;}
 try{
   const id=host.crypto?.randomUUID?.()||("ws-"+Date.now()+"-"+Math.random().toString(36).slice(2,10));
   const url=windowURL(route,host.location.href,id,snapshot(kind),kind,chain);
   fallback.href=url;fallback.hidden=false;here.href=url;here.hidden=false;popupNotice.hidden=false;status.textContent=aux[3];return url;
 }catch(e){status.textContent=String(e.message||e);return null;}
}
function workspaceLink(label,kind){
 const a=mk('a',label,'zg-btn zg-btn-ghost nc-workspace-link');a.target='_blank';a.rel='noopener noreferrer';a.href=route;a.dataset.workspaceOpen=kind;
 a.addEventListener('click',e=>{const url=prepareWindow(kind);if(!url)e.preventDefault();else a.href=url;});return a;
}
function popup(kind,chain){
 const url=prepareWindow(kind,chain);if(!url)return false;
 let win=null;try{win=host.open(url,"_blank","popup=yes,width=1250,height=900,resizable=yes,scrollbars=yes");if(win)win.opener=null;}catch(_){}
 if(!win)status.textContent=aux[5];return !!win;
}
async function full(){
 try{if(doc.fullscreenElement){await doc.exitFullscreen();return;}if(root.requestFullscreen){await root.requestFullscreen();return;}}catch(_){}
 root.classList.toggle("nc-workspace-expanded");host.dispatchEvent(new Event("resize"));
}
const quantity={me:"me",bea:"bea",sn:"sn",s2n:"s2n",sp:"sp",s2p:"s2p",qbm:"qbm",qa:"qa",hl:"hl",dme:"dme",uncertainty:"dme",estimated:"est"};
const actions={
 magic:()=>synthetic("m"),zpar:()=>synthetic("p"),npar:()=>synthetic("n"),isomer:()=>synthetic("i"),next:()=>synthetic("d"),fit:()=>click("[data-nc=fit]"),search:()=>{named("nc-search")?.focus();return true;},classes:()=>synthetic("c"),
 prev:()=>cycle(named("nc-colour"),-1,true),axes:()=>toggle("[name=nc-axis-scale]"),labels:()=>cycle(named("nc-cell-labels")),
 nz:()=>toggle("[data-opt=nz]"),precision:()=>toggle("[data-nc-precision-toggle]"),
 zoomIn:()=>click("[data-nc=in]"),zoomOut:()=>click("[data-nc=out]"),
 left:()=>root.zgWorkspaceStep?.(0,-1)||unavailable(),right:()=>root.zgWorkspaceStep?.(0,1)||unavailable(),up:()=>root.zgWorkspaceStep?.(1,0)||unavailable(),down:()=>root.zgWorkspaceStep?.(-1,0)||unavailable(),
 fullscreen:full,popout:()=>popup("chart"),duplicate:()=>popup("chart"),isotopes:()=>popup("plot","Z"),isotones:()=>popup("plot","N"),isobars:()=>popup("plot","A"),plot:()=>popup("plot"),
 import:()=>{scroll(".nc-mine");named("nc-mine-file")?.focus();return true;},
 examples:()=>{scroll(".nc-mine");const el=named("nc-mine-use-examples");if(el&&!el.checked)el.click();named("nc-mine-example")?.focus();return true;},
 save:()=>click("[data-nc=mine-save]"),saveTxt:()=>click("[data-nc=mine-save-txt]"),png:()=>click("[data-nc=png]"),csv:()=>click("[data-nc=csv]")};
for(const [id,value] of Object.entries(quantity))actions[id]=()=>change(named("nc-colour"),value);
const dialog=mk("dialog",null,"nc-workspace-dialog"),head=mk("header"),title=mk("h3",t("palette")),field=mk("input"),list=mk("div",null,"nc-workspace-results");
field.type="search";field.placeholder=aux[0];field.setAttribute("aria-label",aux[0]);
const closeDialog=()=>{if(dialog.open&&typeof dialog.close==="function")dialog.close();else dialog.removeAttribute("open");};
const close=btn(aux[1],closeDialog);head.append(title,close);dialog.append(head,field,list);root.append(dialog);
let previous=null;
function run(id){status.textContent="";return actions[id]?actions[id]():unavailable();}
const pretty=k=>k.split("+").map(v=>({shift:"Shift",arrowleft:"←",arrowright:"→",arrowup:"↑",arrowdown:"↓",home:"Home"}[v]||v.toUpperCase())).join("+");
function render(){
 const term=field.value.trim().toLowerCase();list.replaceChildren();
 for(const [id,label] of Object.entries(T.commands)){
   const shortcuts=keys.filter(k=>k[1]===id).map(k=>pretty(k[0])).join(" / ");
   if(term&&!`${label} ${shortcuts} ${id}`.toLowerCase().includes(term))continue;
   const b=btn("",()=>{closeDialog();run(id);});b.classList.add("nc-workspace-command");
   b.append(mk("span",label),mk("kbd",shortcuts));list.append(b);
 }
}
function palette(help=false){
 previous=doc.activeElement;title.textContent=t(help?"help":"palette");field.value="";render();
 if(typeof dialog.showModal==="function"){if(!dialog.open)dialog.showModal();}else dialog.setAttribute("open","");
 field.focus();
}
actions.palette=()=>palette(false);actions.help=()=>palette(true);
field.addEventListener("input",render);
field.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();list.querySelector("button")?.click();}});
dialog.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();closeDialog();}},true);
dialog.addEventListener("cancel",e=>{e.preventDefault();closeDialog();});
dialog.addEventListener("close",()=>{if(previous?.isConnected)previous.focus({preventScroll:true});});
bar.append(workspaceLink(t('popout'),'chart'),workspaceLink(t('plot'),'plot'),btn(t("fullscreen"),full),btn(t("palette"),()=>palette()),btn(t("help"),()=>palette(true)),status,fallback,here,popupNotice);
if(hotkeys){const extra=mk("p","A · L · B · V · 0–9 · + / − · ↑ ↓ ← → · F · W · X · Y · Shift+X · / · ?","nc-workspace-keys zg-small");extra.setAttribute("aria-label",aux[6]);bar.after(extra);}
canvas.addEventListener("keydown",e=>{
 const k=keyOf(e);if(!k||old.has(k))return;
 const item=keys.find(pair=>pair[0]===k);
 if(!item)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat&&!["zoomIn","zoomOut","left","right","up","down"].includes(item[1]))return;
 run(item[1]);
},true);
// Touch-accessible controls sit immediately before the chart and chain canvases.
const mobileChart=mk('div');canvas.closest('.nc-stage')?.before(mobileChart);
const chartKeyList=['m','i','p','n','c','a','l','b','v','s','1','2','3','4','5','6','7','8','9','0','+','-','home','arrowleft','arrowright','arrowup','arrowdown','f','w','/','?'];
const chartCommands=chartKeyList.map(k=>[k,t(keys.find(x=>x[0]===k)?.[1]||'fit'),pretty(k)]);
const chartKeyboard=touchKeys(mobileChart,chartCommands,k=>{const id=keys.find(p=>p[0]===k)?.[1];if(id)run(id);});chartKeyboard.attach(canvas);
const chainCanvas=root.querySelector('canvas.nc-plot');
if(chainCanvas){
 const chainMobile=mk('div');chainCanvas.before(chainMobile);
 const chainNames={g:'Fit plot',e:'Error bars',r:'Residual panel',l:'Chain lines',b:'Uncertainty bands','+':'Zoom in','-':'Zoom out',home:'Fit plot',arrowleft:'Pan left',arrowright:'Pan right',arrowup:'Pan up',arrowdown:'Pan down'};
 const chainKeys=Object.entries(chainNames).map(([k,n])=>[k,n,pretty(k)]);
 const chainDispatch=k=>{const map={g:'[data-plot=fit]',e:'[name=nc-err]',r:'[name=nc-residual]',l:'[name=nc-lines]',b:'[name=nc-band]'};if(map[k])return click(map[k]);const key=({home:'Home',arrowleft:'ArrowLeft',arrowright:'ArrowRight',arrowup:'ArrowUp',arrowdown:'ArrowDown'})[k]||k;chainCanvas.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));};
 const chainKeyboard=touchKeys(chainMobile,chainKeys,chainDispatch);chainKeyboard.attach(chainCanvas);chainKeyboard.attach(root.querySelector('canvas.nc-residual'));
 chainCanvas.addEventListener('keydown',e=>{const k=keyOf(e);if(['g','e','r','l','b'].includes(k)){e.preventDefault();chainDispatch(k);}});
}
function restoreStyle(style){
 if(!style)return;
 const on=named("nc-classes"),method=named("nc-class-method"),count=named("nc-class-n"),edges=named("nc-class-edges"),scheme=named("nc-class-scheme");
 if(on&&method&&count&&edges&&scheme&&!on.disabled){
   const before=[on.checked,method.value,count.value,edges.value,scheme.value];
   if(typeof style.on==="boolean")on.checked=style.on;
   if(style.method&&[...method.options].some(o=>o.value===style.method&&!o.disabled))method.value=style.method;
   if(style.count)count.value=String(style.count);
   if(style.edges)edges.value=style.edges;
   if(style.scheme&&[...scheme.options].some(o=>o.value===style.scheme))scheme.value=style.scheme;
   on.dispatchEvent(new Event("change",{bubbles:true}));
   if(edges.getAttribute("aria-invalid")==="true"){
     [on.checked,method.value,count.value,edges.value,scheme.value]=before;
     on.dispatchEvent(new Event("change",{bubbles:true}));
   }
 }
 const range=named("nc-range-manual"),lo=named("nc-range-min"),hi=named("nc-range-max");
 if(style.range&&range&&lo&&hi&&!range.disabled){
   const before=[range.checked,lo.value,hi.value];range.checked=true;lo.value=String(style.range.lo);hi.value=String(style.range.hi);
   range.dispatchEvent(new Event("change",{bubbles:true}));
   if(lo.getAttribute("aria-invalid")==="true"||hi.getAttribute("aria-invalid")==="true"){
     [range.checked,lo.value,hi.value]=before;range.dispatchEvent(new Event("change",{bubbles:true}));
   }
 }
 const empty=named("nc-empty");if(style.empty&&empty&&!empty.disabled){empty.value=style.empty;empty.dispatchEvent(new Event("input",{bubbles:true}));}
}
function restorePrecision(value){
 if(value!=="0"&&value!=="1")return;
 const el=q("[data-nc-precision-toggle]");if(!el)return;
 const apply=()=>{if(el.disabled)return false;if(el.checked!==(value==="1"))el.click();return true;};
 if(!apply()){const obs=new MutationObserver(()=>{if(apply())obs.disconnect();});obs.observe(el,{attributes:true,attributeFilter:["disabled"]});}
}
const params=new URLSearchParams(host.location.search);
if(["chart","plot"].includes(params.get("workspace"))){
 doc.documentElement.classList.add("nc-workspace-window");popupNotice.hidden=false;
 const restore=()=>{
   if(root.dataset.chartReady!=="true")return false;
   for(const [k,n] of Object.entries(valueParams)){const v=params.get("ws-"+k);if(v&&v!=="mine")change(named(n),v);}
   for(const [k,s] of Object.entries({axes:"[name=nc-axis-scale]",isomer:"[name=nc-isomark]",classes:"[name=nc-classes]",precision:"[data-nc-precision-toggle]"})){
     const v=params.get("ws-"+k),el=q(s);if((v==="0"||v==="1")&&el&&!el.disabled&&el.checked!==(v==="1"))el.click();
   }
   if(params.get("ws-colour")===named("nc-colour")?.value){try{restoreStyle(validStyle(JSON.parse(params.get("ws-style")||"null")));}catch(_){}}
   restorePrecision(params.get("ws-precision"));
   for(const [k,n] of Object.entries({background:"nc-mass-background",missing:"nc-missing-boxes",drips:"nc-drip-master"})){const a=named(n),v=params.get("ws-"+k);if(a&&["0","1"].includes(v)&&a.checked!==(v==="1"))a.click();}
   const notation=params.get("ws-notation"),sigma=params.get("ws-sigma");if(["parentheses","plusminus"].includes(notation)&&["0","1"].includes(sigma))root.zgSetUncertaintyDisplay?.(sigma==="1",notation);
   if(params.has("ws-nz"))try{root.zgSetCoordinateGate?.(true,JSON.parse(params.get("ws-nz")));}catch(_){}
   const models=(params.get('ws-models')||'').split(',').filter(k=>/^[a-zA-Z0-9_-]{1,32}$/.test(k)).slice(0,20);
   const modelRoot=q('.nc-model-series');
   const restoreModels=()=>{if(!modelRoot||!modelRoot.querySelector('[data-model-series]'))return false;for(const el of modelRoot.querySelectorAll('[data-model-series]'))if(models.includes(el.dataset.modelSeries)&&!el.checked)el.click();return true;};
   if(models.length&&modelRoot&&!restoreModels()){const obs=new MutationObserver(()=>{if(restoreModels())obs.disconnect();});obs.observe(modelRoot,{childList:true,subtree:true});}
   const ame=q('[data-series=ame]'),want=params.get('ws-ame');if(ame&&!ame.disabled&&(want==='0'||want==='1')&&ame.checked!==(want==='1'))ame.click();
   status.textContent="";
   if(params.get("workspace")==="plot")host.requestAnimationFrame(()=>q(".nc-plot-toolbar")?.scrollIntoView({block:"start"}));
   return true;
 };
 if(!restore()){const observer=new MutationObserver(()=>{if(restore())observer.disconnect();});observer.observe(root,{attributes:true,attributeFilter:["data-chart-ready"]});}
}
return api;
})(typeof window!=='undefined'?window:globalThis);
