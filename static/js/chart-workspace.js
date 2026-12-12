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

/* Exact textual shortcuts support on-screen keyboards and IME. No global interception. */
function normalizeShortcut(text){
 const raw=String(text??'').trim().toLowerCase().replace(/−/g,'-').replace(/＋/g,'+').replace(/\s*\+\s*/g,'+');
 const aliases={'←':'arrowleft','→':'arrowright','↑':'arrowup','↓':'arrowdown','left':'arrowleft','right':'arrowright','up':'arrowup','down':'arrowdown','plus':'+','minus':'-','=':'+'};
 return aliases[raw]||raw;
}
function commandForText(commands,text){
 const k=normalizeShortcut(text);if(!k)return null;
 return commands.find(c=>[c.key,...(c.aliases||[])].some(x=>normalizeShortcut(x)===k))||commands.find(c=>normalizeShortcut(c.id)===k||normalizeShortcut(c.label)===k)||null;
}
function tapRecognizer(delay=450,radius=34,maxMove=12){
 const active=new Map();let last=null,multi=false;
 const start=(id,x,y,t)=>{if(active.has(id))return;active.set(id,{x,y,t,moved:false});if(active.size>1){multi=true;last=null;}};
 const move=(id,x,y)=>{const a=active.get(id);if(a&&Math.hypot(x-a.x,y-a.y)>maxMove)a.moved=true;};
 const end=(id,x,y,t,cancel=false)=>{
  const a=active.get(id);if(!a)return false;move(id,x,y);active.delete(id);
  const clean=!cancel&&!multi&&!a.moved&&t-a.t>=0&&t-a.t<=500;
  if(!active.size)multi=false;
  if(!clean){last=null;return false;}
  const hit=last&&t-last.t>=0&&t-last.t<=delay&&Math.hypot(x-last.x,y-last.y)<=radius;
  last=hit?null:{x,y,t};return !!hit;
 };
 return {start,move,end};
}
function bindShortcutSurface(el,open){
 if(!el||el.dataset.shortcutSurface==='true')return;
 el.dataset.shortcutSurface='true';
 const taps=tapRecognizer();let blockUntil=-Infinity,lastTouch=-Infinity;
 const now=()=>host.performance.now(),eventTime=e=>Number.isFinite(e.timeStamp)?e.timeStamp:now(),touch=e=>e.pointerType==='touch'||e.pointerType==='pen';
 el.addEventListener('pointerdown',e=>{if(touch(e))taps.start(e.pointerId,e.clientX,e.clientY,eventTime(e));},true);
 el.addEventListener('pointermove',e=>{if(touch(e))taps.move(e.pointerId,e.clientX,e.clientY);},true);
 el.addEventListener('pointerup',e=>{if(!touch(e))return;const t=now();lastTouch=t;if(taps.end(e.pointerId,e.clientX,e.clientY,eventTime(e))){e.zgShortcutTap=true;blockUntil=t+600;e.preventDefault();open();}},true);
 const cancel=e=>{if(touch(e))taps.end(e.pointerId,e.clientX,e.clientY,eventTime(e),true);};
 el.addEventListener('pointercancel',cancel,true);el.addEventListener('lostpointercapture',cancel,true);
 el.addEventListener('click',e=>{if(now()<blockUntil&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}},true);
 el.addEventListener('dblclick',e=>{e.preventDefault();if(now()-lastTouch>700){blockUntil=now()+600;open();}},true);
}
const mobileWords={
 en:['Keyboard / shortcuts','Type a shortcut or command, then Go. Double-tap a plot to open this panel.','Go','Close','Select a matching command.','Pan / rotate / zoom','Chart shortcuts','Chain and residual shortcuts','3D Studio shortcuts'],
 zh:['键盘／快捷键','输入快捷键或命令后执行。双击图形可打开此面板。','执行','关闭','请选择匹配的命令。','平移／旋转／缩放','核素图快捷键','核素链及残差快捷键','三维工作台快捷键'],
 fi:['Näppäimistö / pikanäppäimet','Kirjoita pikanäppäin tai komento. Kaksoisnapauta kuvaajaa.','Suorita','Sulje','Valitse vastaava komento.','Siirrä / kierrä / zoomaa','Kartan pikanäppäimet','Ketjun ja residuaalin pikanäppäimet','3D-studion pikanäppäimet'],
 de:['Tastatur / Kürzel','Kürzel oder Befehl eingeben und ausführen. Doppeltippen öffnet die Liste.','Ausführen','Schließen','Passenden Befehl auswählen.','Verschieben / drehen / zoomen','Kartenkürzel','Ketten- und Residuenkürzel','3D-Studio-Kürzel'],
 ja:['キーボード／ショートカット','キーまたはコマンドを入力して実行。グラフをダブルタップ。','実行','閉じる','該当するコマンドを選択。','移動／回転／ズーム','核図表のショートカット','系列・残差のショートカット','3Dスタジオのショートカット'],
 fr:['Clavier / raccourcis','Saisir une touche ou commande, puis exécuter. Double toucher sur le tracé.','Exécuter','Fermer','Choisir une commande correspondante.','Déplacer / tourner / zoomer','Raccourcis de la carte','Raccourcis de chaîne et résidus','Raccourcis du studio 3D']
};
function mobileLabels(lang){return mobileWords[String(lang||'en').split('-')[0]]||mobileWords.en;}
function configureShortcutField(field){field.type='text';field.inputMode='text';field.autocapitalize='none';field.spellcheck=false;field.autocomplete='off';field.enterKeyHint='go';}
function openDialog(dialog,field){if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');field.focus({preventScroll:true});}
function closeShortcutDialog(dialog){if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
function makeShortcutMenu(doc,parent,scope,title,commands){
 const loc=mobileLabels(doc.documentElement.lang);
 const mk=(tag,txt,cls)=>{const e=doc.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
 const dialog=mk('dialog',null,'nc-workspace-dialog nc-shortcut-dialog');dialog.dataset.plotShortcutDialog=scope;dialog.setAttribute('aria-label',title);
 const head=mk('header'),h=mk('h3',title),close=mk('button',loc[3],'zg-btn zg-btn-ghost'),field=mk('input'),go=mk('button',loc[2],'zg-btn'),line=mk('div',null,'nc-shortcut-input-row'),hint=mk('p',loc[1],'zg-small'),result=mk('p','','zg-small'),list=mk('div',null,'nc-workspace-results');
 close.type=go.type='button';close.onclick=()=>closeShortcutDialog(dialog);field.dataset.plotShortcutInput=scope;configureShortcutField(field);field.placeholder=loc[0];field.setAttribute('aria-label',loc[0]);go.dataset.plotShortcutGo=scope;result.setAttribute('role','status');
 head.append(h,close);line.append(field,go);dialog.append(head,hint,line,result,list);parent.append(dialog);
 let previous=null;
 const run=c=>{if(!c||typeof c.run!=='function')return false;closeShortcutDialog(dialog);try{const p=c.run();if(p?.catch)p.catch(e=>{openDialog(dialog,field);result.textContent=String(e?.message||e);});return true;}catch(e){openDialog(dialog,field);result.textContent=String(e?.message||e);return false;}};
 function render(){
  const raw=field.value.trim(),term=normalizeShortcut(raw),exact=commandForText(commands,raw);result.textContent='';list.replaceChildren();
  for(const c of commands){if(term&&c!==exact&&!String(c.label+' '+c.key+' '+c.id).toLowerCase().includes(term))continue;
   const b=mk('button',null,'zg-btn zg-btn-ghost nc-workspace-command');b.type='button';b.dataset.shortcutCommand=c.id;b.append(mk('span',c.label),mk('kbd',c.key));b.onclick=()=>run(c);list.append(b);}
 }
 const submit=()=>{const exact=commandForText(commands,field.value);if(exact)return run(exact);const a=list.querySelectorAll('button');if(a.length===1){a[0].click();return true;}result.textContent=loc[4];return false;};
 go.onclick=submit;field.addEventListener('input',render);field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}});
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeShortcutDialog(dialog);});dialog.addEventListener('close',()=>{if(previous?.isConnected&&(doc.activeElement===doc.body||doc.activeElement===dialog||doc.activeElement===field))previous.focus({preventScroll:true});});
 return {open(){previous=doc.activeElement;field.value='';render();openDialog(dialog,field);},dialog,field};
}

const api={keys,old,names,labels,keyOf,windowURL,valueParams,validStyle,normalizeShortcut,commandForText,tapRecognizer,bindShortcutSurface,makeShortcutMenu,mobileLabels};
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
configureShortcutField(field);field.dataset.plotShortcutInput="chart";field.placeholder=aux[0];field.setAttribute("aria-label",aux[0]);dialog.dataset.plotShortcutDialog="chart";
const closeDialog=()=>{if(dialog.open&&typeof dialog.close==="function")dialog.close();else dialog.removeAttribute("open");};
const loc=mobileLabels(doc.documentElement.lang),go=btn(loc[2],()=>submitChart()),inputRow=mk("div",null,"nc-shortcut-input-row"),hint=mk("p",loc[1],"zg-small");go.dataset.plotShortcutGo="chart";inputRow.append(field,go);const commandStatus=mk("p","","zg-small");commandStatus.setAttribute("role","status");const close=btn(aux[1],closeDialog);head.append(title,close);dialog.append(head,hint,inputRow,commandStatus,list);root.append(dialog);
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
const chartCommands=keys.map(([key,id])=>({key,id,label:t(id)}));
function submitChart(){const exact=commandForText(chartCommands,field.value);if(exact){closeDialog();run(exact.id);return;}const matches=list.querySelectorAll("button");if(matches.length===1)matches[0].click();else commandStatus.textContent=loc[4];}
function palette(help=false){
 previous=doc.activeElement;title.textContent=t(help?"help":"palette");field.value="";commandStatus.textContent="";render();
 openDialog(dialog,field);
}
actions.palette=()=>palette(false);actions.help=()=>palette(true);
field.addEventListener("input",render);
field.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();submitChart();}});
dialog.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();closeDialog();}},true);
dialog.addEventListener("cancel",e=>{e.preventDefault();closeDialog();});
dialog.addEventListener("close",()=>{if(previous?.isConnected&&(doc.activeElement===doc.body||doc.activeElement===dialog||doc.activeElement===field))previous.focus({preventScroll:true});});
const chartKeyboard=btn(loc[0],()=>palette());chartKeyboard.dataset.plotShortcuts="chart";
bar.append(workspaceLink(t('popout'),'chart'),workspaceLink(t('plot'),'plot'),btn(t("fullscreen"),full),chartKeyboard,btn(t("help"),()=>palette(true)),status,fallback,here,popupNotice);
bindShortcutSurface(canvas,()=>palette());
if(hotkeys){const extra=mk("p","A · L · B · V · 0–9 · + / − · ↑ ↓ ← → · F · W · X · Y · Shift+X · / · ?","nc-workspace-keys zg-small");extra.setAttribute("aria-label",aux[6]);bar.after(extra);}
canvas.addEventListener("keydown",e=>{
 const k=keyOf(e);if(!k||old.has(k))return;
 const item=keys.find(pair=>pair[0]===k);
 if(!item)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat&&!["zoomIn","zoomOut","left","right","up","down"].includes(item[1]))return;
 run(item[1]);
},true);

// Chain and residual plots have their own context. The same buttons work on a phone.
const chainCanvas=q("canvas.nc-plot:not(.nc-residual)"),residualCanvas=q("canvas.nc-residual");
if(chainCanvas){
 const syntheticPlot=k=>chainCanvas.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
 const cycleNotation=()=>root.zgSetUncertaintyDisplay?.(root.dataset.uncertaintyVisible!=='false',root.dataset.uncertaintyNotation==='plusminus'?'parentheses':'plusminus');
 const showSigma=()=>root.zgSetUncertaintyDisplay?.(root.dataset.uncertaintyVisible==='false',root.dataset.uncertaintyNotation||'plusminus');
 const qword=(en,zh,fi,de,ja,fr)=>({en,zh,fi,de,ja,fr})[String(doc.documentElement.lang||'en').split('-')[0]]||en;
 const chainCommands=[
  {key:'+',id:'zoom-in',label:t('zoomIn'),run:()=>click('[data-plot=in]')},
  {key:'-',id:'zoom-out',label:t('zoomOut'),run:()=>click('[data-plot=out]')},
  {key:'g',aliases:['home'],id:'fit',label:t('fit'),run:()=>click('[data-plot=fit]')},
  ...[['arrowleft','←','left'],['arrowright','→','right'],['arrowup','↑','up'],['arrowdown','↓','down']].map(([key,glyph,id])=>({key,id,label:qword('Pan ','平移 ','Siirrä ','Verschieben ','移動 ','Déplacer ')+glyph,run:()=>syntheticPlot('Arrow'+id[0].toUpperCase()+id.slice(1))})),
  {key:'e',id:'error-bars',label:qword('Error bars','误差棒','Virhepalkit','Fehlerbalken','誤差棒','Barres d’erreur'),run:()=>toggle('[name=nc-err]')},
  {key:'l',id:'lines',label:qword('Connecting lines','连接线','Yhdysviivat','Verbindungslinien','接続線','Lignes de liaison'),run:()=>toggle('[name=nc-lines]')},
  {key:'r',id:'residual',label:qword('Residual panel','残差面板','Residuaali','Residuen','残差','Résidus'),run:()=>toggle('[name=nc-residual]')},
  {key:'u',id:'uncertainty',label:qword('Show uncertainty values','显示不确定度','Näytä epävarmuudet','Unsicherheiten','不確かさ','Incertitudes'),run:showSigma},
  {key:'v',id:'notation',label:'± / ( )',run:cycleNotation},
  {key:'x',id:'isotopes',label:t('isotopes').replace(/window$/,''),run:()=>change(named('nc-pchain'),'Z')},
  {key:'y',id:'isotones',label:t('isotones').replace(/window$/,''),run:()=>change(named('nc-pchain'),'N')},
  {key:'a',id:'isobars',label:t('isobars').replace(/window$/,''),run:()=>change(named('nc-pchain'),'A')},
  ...[['1','me'],['2','bea'],['3','sn'],['4','s2n'],['5','sp'],['6','s2p'],['7','qbm'],['8','qa'],['9','hl'],['0','dme']].map(([key,id])=>({key,id,label:t(id),run:()=>change(named('nc-pq'),id)})),
  {key:'f',id:'fullscreen',label:t('fullscreen'),run:full},
  {key:'w',id:'popout',label:t('plot'),run:()=>popup('plot')},
  {key:'shift+p',id:'png',label:qword('Export plot PNG','导出图 PNG','Vie PNG','PNG exportieren','PNG 出力','Exporter PNG'),run:()=>click('[data-nc=ppng]')},
  {key:'shift+c',id:'csv',label:qword('Export plot CSV','导出图 CSV','Vie CSV','CSV exportieren','CSV 出力','Exporter CSV'),run:()=>click('[data-nc=pcsv]')}
 ];
 const chainMenu=makeShortcutMenu(doc,root,'chain',loc[7],chainCommands),touchBar=mk('div',null,'nc-touch-toolbar');
 const kb=btn(loc[0],()=>chainMenu.open());kb.dataset.plotShortcuts='chain';touchBar.append(kb);
 for(const [id,glyph] of [['left','←'],['right','→'],['up','↑'],['down','↓']]){
  const item=chainCommands.find(c=>c.id===id),b=btn(glyph,item.run);b.setAttribute('aria-label',item.label);b.dataset.plotPan=id;touchBar.append(b);
 }
 chainCanvas.before(touchBar);
 for(const el of [chainCanvas,residualCanvas].filter(Boolean)){
  el.tabIndex=0;bindShortcutSurface(el,()=>chainMenu.open());
  el.addEventListener('keydown',e=>{const k=keyOf(e);if(!k)return;if(k==='/'||k==='?'){e.preventDefault();e.stopImmediatePropagation();chainMenu.open();return;}
   if(el===chainCanvas&&['+','-','home','arrowleft','arrowright','arrowup','arrowdown'].includes(k))return;
   const c=chainCommands.find(x=>x.key===k||x.aliases?.includes(k));if(c){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat||k.startsWith('arrow')||['+','-'].includes(k))c.run();}
  },true);
 }
 if(residualCanvas){const rb=btn(loc[0],()=>chainMenu.open());rb.dataset.plotShortcuts='residual';residualCanvas.before(rb);}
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
