(() => {
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const language=v=>/^zh/.test(v||'')?'zh':v||'en';
const identity=e=>(e.item_id||e.doi||e.arxiv||e.url||e.date+e.title).replace(/v\d+$/,'');
// Keep source calendar dates unchanged. Convert only timestamps with an explicit zone.
const DAILY_ZONES=Object.freeze({local:null,helsinki:'Europe/Helsinki',beijing:'Asia/Shanghai',utc:'UTC'});
const DAILY_BASES=Object.freeze(['collected','published','event_start','event_end','deadline']);
function dailyCalendarDay(value,zone='local'){
  const tz=Object.hasOwn(DAILY_ZONES,zone)?DAILY_ZONES[zone]:null;
  if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)){
    const d=new Date(value+'T00:00:00Z');
    return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value?value:null;
  }
  if(!(value instanceof Date)&&!(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)))return null;
  if(typeof value==='string'&&!dailyCalendarDay(value.slice(0,10)))return null;
  const d=value instanceof Date?value:new Date(value);
  if(!Number.isFinite(d.getTime()))return null;
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{...(tz?{timeZone:tz}:{}),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(p=>[p.type,p.value]));
  return parts.year.padStart(4,'0')+'-'+parts.month+'-'+parts.day;
}
function dailyEntryDay(entry,basis='collected',zone='local'){
  if(!DAILY_BASES.includes(basis))return null;
  return dailyCalendarDay(basis==='collected'?(entry.date??entry.collected_at):entry[basis],zone);
}
function dailyCohort(data,v){
  const q=String(v.q||'').trim().toLowerCase();
  return data.map(entry=>({entry,day:dailyEntryDay(entry,v.basis,v.tz)})).filter(({entry:x,day})=>day&&(v.type==='all'||x.type===v.type)&&(v.source==='all'||x.source===v.source)&&(v.facility==='all'||(x.facility_ids||[]).includes(v.facility))&&(!q||JSON.stringify(x).toLowerCase().includes(q))).sort((a,b)=>b.day.localeCompare(a.day));
}
window.mountDaily=async(root,supplied)=>{
if(!root||root.dataset.mounted)return;root.dataset.mounted='1';
const lang=language(root.dataset.lang),zh=lang==='zh',tr=(a,b)=>zh?b:lang==='fr'?({"Daily": "Jour", "Date": "Date", "Events / calls": "Événements et appels", "Facility": "Installation", "Full history": "Tout l’historique", "Group by": "Grouper par", "Monthly": "Mois", "Next month": "Mois suivant", "No entries match these filters.": "Aucun résultat pour ces filtres.", "No facility": "Aucune installation", "No grouping": "Sans regroupement", "Period": "Période", "Preprints": "Prépublications", "Previous month": "Mois précédent", "Reference date": "Date de référence", "Research log": "Journal de recherche", "Six months": "Six mois", "Type": "Type", "Weekly": "Semaine", "Yearly": "Année","English fallback":"Texte en anglais","Last update":"Dernière mise à jour","Helsinki time":"heure d’Helsinki","Opportunity expired":"Offre expirée","published":"publication","event_start":"début de l’événement","event_end":"fin de l’événement","deadline":"date limite","All":"Tout","Search":"Rechercher","Today":"Aujourd’hui","Calendar":"Calendrier","No entries":"Aucune entrée","Events":"Événements","Papers":"Articles","Jobs":"Offres d’emploi","Previous":"Précédent","Next":"Suivant","Show more":"Afficher davantage","Clear":"Effacer","Loading…":"Chargement…","Source":"Source","Facilities":"Installations","All types":"Tous les types","All facilities":"Toutes les installations","Research":"Recherche","News":"Actualités"}[a]||a):a,base=root.dataset.root||'/',prefix=root.dataset.locale||base;
const feedUI=({
  en:['Feeds checked','Target checks','Refresh','Saved local copy','Unavailable feeds','Could not load the feed.'],
  zh:['最近检查','计划检查时间','刷新','本地存档','暂不可用的来源','无法加载数据。'],
  fi:['Syötteet tarkistettu','Tavoiteajat','Päivitä','Paikallinen kopio','Syötteet, joita ei voitu lukea','Syötteen lataus epäonnistui.'],
  de:['Quellen geprüft','Geplante Prüfzeiten','Aktualisieren','Lokale Kopie','Nicht erreichbare Quellen','Die Daten konnten nicht geladen werden.'],
  ja:['最終確認','確認予定時刻','更新','ローカルの保存版','取得できなかった情報源','データを読み込めませんでした。'],
  fr:['Sources vérifiées','Horaires prévus','Actualiser','Copie locale','Sources indisponibles','Impossible de charger les données.']
})[lang]||['Feeds checked','Target checks','Refresh','Saved local copy','Unavailable feeds','Could not load the feed.'];
const refresh=document.createElement('button');
refresh.type='button';refresh.className='zg-btn zg-btn-ghost';refresh.textContent=feedUI[2];
refresh.addEventListener('click',()=>location.reload());
const jyu=location.hostname==='users.jyu.fi' && location.pathname.startsWith('/~zgexy/');
const remote='https://gezhuang0717.github.io/data/daily.json';
const dailyLink=jyu?document.createElement('a'):null;
function updateDailyLink(){
  if(!dailyLink)return;
  const url=new URL('https://gezhuang0717.github.io/daily/');
  for(const key of ['period','date','group','type','source','facility','tz','basis']){
    const value=new URLSearchParams(location.search).get(key);
    if(value!==null)url.searchParams.set(key,value);
  }
  dailyLink.href=url.href;
}
if(dailyLink){
  updateDailyLink();
  dailyLink.addEventListener('click',updateDailyLink);
  dailyLink.textContent=({en:'Open live Daily on GitHub (English)',zh:'打开 GitHub 实时日报（英文）',fi:'Avaa GitHubin ajantasainen Daily (englanniksi)',de:'Aktuelle Daily-Seite auf GitHub (Englisch)',ja:'GitHub の最新 Daily（英語）を開く',fr:'Ouvrir les actualités sur GitHub (en anglais)'})[lang]||'Open live Daily on GitHub (English)';
}
async function readFeed(url){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(url,{cache:'no-cache',signal:controller.signal,referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error(response.status);
    const feed=await response.json();
    if(!Array.isArray(feed.entries))throw Error('Invalid Daily feed');
    return feed;
  }finally{clearTimeout(timer);}
}
let doc=supplied,localCopy=false;
try{
  if(!doc&&jyu){
    try{doc=await readFeed(remote);}catch{localCopy=true;}
  }
  if(!doc)doc=await readFeed(base+'data/daily.json');
}catch{
  root.textContent=feedUI[5]+' ';root.append(refresh);if(dailyLink)root.append(' ',dailyLink);delete root.dataset.mounted;return;
}
const grouped=new Map();for(const e of doc.entries){const id=identity(e);if(!grouped.has(id))grouped.set(id,[]);const es=grouped.get(id);if(!es.some(x=>language(x.lang)===language(e.lang)))es.push(e);}
const data=[...grouped.values()].flatMap(es=>{const local=es.filter(e=>language(e.lang)===lang);return local.length?local:es.filter(e=>!e.lang||language(e.lang)==='en');}).sort((a,b)=>b.date.localeCompare(a.date));
const params=new URLSearchParams(location.search),sources=[...new Set(data.map(e=>e.source||''))].filter(Boolean).sort(),facilities=doc.facilities||[];
const types={log:tr('Research log','研究日志'),news:tr('News','新闻'),paper:tr('Papers','论文'),preprint:tr('Preprints','预印本'),job:tr('Jobs','职位'),event:tr('Events / calls','活动 / 征集')},periods={day:tr('Daily','每日'),week:tr('Weekly','每周'),month:tr('Monthly','每月'),six:tr('Six months','六个月'),year:tr('Yearly','每年'),all:tr('Full history','全部历史')};
const select=(name,label,items,all=true)=>`<label>${label}<select name="${name}">${all?`<option value="all">${tr('All','全部')}</option>`:''}${items.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select></label>`;
const dateWords=({
 en:['Date basis','Collection date','Publication date','Event start','Event end','Deadline','Calendar timezone','Browser local','Finland (Helsinki)','China (Beijing)','UTC','Dates without a time are preserved. Missing dates are excluded from the selected basis. Calendar counts use the same search and filters as the results. Feed schedules remain in Helsinki time.'],
 zh:['日期依据','收集日期','发布日期','活动开始','活动结束','截止日期','日历时区','浏览器本地','芬兰（赫尔辛基）','中国（北京）','UTC','无时间的日期保持原样；缺失所选日期的条目不显示。日历计数与结果采用相同搜索和筛选条件。数据源更新计划仍按赫尔辛基时间。'],
 fi:['Päivämäärän peruste','Keräyspäivä','Julkaisupäivä','Tapahtuman alku','Tapahtuman loppu','Määräaika','Kalenterin aikavyöhyke','Selaimen paikallinen aika','Suomi (Helsinki)','Kiina (Peking)','UTC','Pelkkä päivämäärä säilytetään. Puuttuvat päivämäärät jätetään pois. Kalenteri ja tulokset käyttävät samoja suodattimia. Syötteiden aikataulu säilyy Helsingin ajassa.'],
 de:['Datumsgrundlage','Erfassungsdatum','Veröffentlichungsdatum','Veranstaltungsbeginn','Veranstaltungsende','Frist','Kalenderzeitzone','Lokale Browserzeit','Finnland (Helsinki)','China (Peking)','UTC','Datumsangaben ohne Uhrzeit bleiben unverändert. Fehlende Daten werden ausgeschlossen. Kalender und Ergebnisse verwenden dieselben Filter. Die Abrufzeiten bleiben in Helsinki-Zeit.'],
 ja:['日付の基準','収集日','公開日','イベント開始','イベント終了','締切','カレンダーのタイムゾーン','ブラウザーの現地時間','フィンランド（ヘルシンキ）','中国（北京）','UTC','時刻のない日付はそのまま保持します。選択した日付がない項目は除外されます。カレンダーと検索結果には同じフィルターを適用します。取得予定はヘルシンキ時間のままです。'],
 fr:['Date de référence','Collecte','Publication','Début de l’événement','Fin de l’événement','Date limite','Fuseau du calendrier','Heure locale du navigateur','Finlande (Helsinki)','Chine (Pékin)','UTC','Les dates sans heure sont conservées. Les dates manquantes sont exclues. Le calendrier et les résultats utilisent les mêmes filtres. Les horaires de collecte restent en heure d’Helsinki.']
})[lang]||['Date basis','Collection date','Publication date','Event start','Event end','Deadline','Calendar timezone','Browser local','Finland (Helsinki)','China (Beijing)','UTC','Dates without a time are preserved; missing dates are excluded. Calendar counts use the same filters. Feed schedules remain in Helsinki time.'];
const upd=(doc.health||{}).checked_at,updTxt=Number.isFinite(Date.parse(upd))?(()=>{const f=new Intl.DateTimeFormat(({zh:'zh-CN',fi:'fi-FI',de:'de-DE',ja:'ja-JP',fr:'fr-FR'})[lang]||'en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Helsinki'}).format(new Date(upd));return `<p class="daily-upd">${feedUI[0]} · <time datetime="${esc(upd)}">${esc(f)}</time> (Europe/Helsinki) · ${feedUI[1]} 00:00 / 08:00${localCopy?' · '+feedUI[3]:''}</p>`;})():'';
// Hugo keeps its existing panel below the calendar; React mounts the same sources here.
const resources=doc.resources,resourceLabels=resources?.labels?.[lang];
const includeResources=root.dataset.resources==='true'&&resourceLabels&&Array.isArray(resources.groups);
const resourceJump=includeResources?`<p class="daily-resource-jump"><a href="#daily-more-resources" data-resource-jump>↓ ${esc(resourceLabels.t)}</a></p>`:'';
const resourcePanel=includeResources?`<section class="zg-links" aria-label="${esc(resourceLabels.t)}"><h2 id="daily-more-resources" tabindex="-1">${esc(resourceLabels.t)}</h2><p class="zg-muted">${esc(resourceLabels.n)}</p><div class="zg-links-grid">${resources.groups.map((g,i)=>`<div class="zg-links-box" style="--g:${i*72}"><h3>${esc(g.icon)} ${esc(resourceLabels[g.key])}</h3><ul>${g.items.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join('')}</ul></div>`).join('')}</div></section>`:'';
root.innerHTML=`${resourceJump}${updTxt}<div class="daily-cal" aria-label="${tr('Calendar','日历')}"></div><div class="daily-filters"><label>${tr('Search','搜索')}<input name="q" type="search"></label>${select('type',tr('Type','类型'),Object.entries(types))}${select('source',tr('Source','来源'),sources.map(s=>[s,s]))}${select('facility',tr('Facility','设施'),facilities.map(f=>[f.id,f.name[lang]||f.name.en]))}${select('period',tr('Period','时间范围'),Object.entries(periods),false)}${select('group',tr('Group by','分组'),[['date',tr('Date','日期')],['type',tr('Type','类型')],['source',tr('Source','来源')],['facility',tr('Facility','设施')],['none',tr('No grouping','不分组')]],false)}${select('basis',esc(dateWords[0]),DAILY_BASES.map((k,i)=>[k,dateWords[i+1]]),false)}${select('tz',esc(dateWords[6]),Object.keys(DAILY_ZONES).map((k,i)=>[k,dateWords[i+7]]),false)}<label>${tr('Reference date','参考日期')}<input name="date" type="date"></label></div><p class="zg-small zg-muted">${esc(dateWords[11])}</p><details class="daily-help"><summary>${tr("How to use dates and filters","日期与筛选的使用说明")}</summary><p>${tr("Day shows one date in the selected basis; Month shows the whole month. Other recorded dates remain listed separately on each entry. Compare sites using the same period, date and filters. Show more reveals the remaining matching entries. Feed collection may be delayed or fail; older entries are retained.","每日显示所选日期依据的一天，月视图显示整月。其他已记录日期仍分别列在条目中。比较网站时应使用相同的时间范围、日期与筛选条件。“显示更多”展开其余匹配条目。自动收集可能延迟或失败，原有条目会保留。")}</p></details><p class="daily-count" role="status" aria-live="polite"></p><ul class="daily-results"></ul><button type="button" class="daily-more">${tr('Show more','显示更多')}</button>${resourcePanel}`;
const status=root.querySelector('.daily-upd');
if(status){
  const failed=(doc.health.feeds||[]).filter(feed=>feed.status==='FAILED');
  if(failed.length)status.append(document.createElement('br'),feedUI[4]+' · '+failed.map(f=>f.source).join(', '));
  status.append(' ',refresh);
}else root.prepend(refresh);
if(dailyLink){if(status)status.append(' · ',dailyLink);else root.prepend(dailyLink);}
if(includeResources)root.querySelector('[data-resource-jump]').addEventListener('click',e=>{e.preventDefault();const target=root.querySelector('#daily-more-resources');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});});
const keys=['q','type','source','facility','period','date','group','basis','tz'];let limit=40;
keys.forEach(k=>{const e=root.querySelector(`[name="${k}"]`);if(params.get(k))e.value=params.get(k);});
root.querySelector('[name="period"]').value=params.get('period')||'month';
root.querySelector('[name="group"]').value=params.get('group')||'date';
root.querySelector('[name="basis"]').value=DAILY_BASES.includes(params.get('basis'))?params.get('basis'):'collected';
root.querySelector('[name="tz"]').value=Object.hasOwn(DAILY_ZONES,params.get('tz'))?params.get('tz'):'local';
const referenceToday=()=>dailyCalendarDay(new Date(),root.querySelector('[name="tz"]').value);
const dateInput=root.querySelector('[name="date"]');
dateInput.value=dailyCalendarDay(params.get('date'))||referenceToday();
// Explicit valid bookmarks remain fixed while an unpinned visit follows the selected zone.
let pinned=!!(params.has('date')&&dailyCalendarDay(params.get('date')));
dateInput.addEventListener('input',()=>{pinned=true;});
dateInput.addEventListener('change',()=>{pinned=true;});
const range=(period,day)=>{const d=new Date(day+'T12:00:00Z'),s=new Date(d),e=new Date(d);if(period==='week'){s.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);e.setTime(s.getTime());e.setUTCDate(s.getUTCDate()+6);}if(period==='month'){s.setUTCDate(1);e.setUTCMonth(d.getUTCMonth()+1,0);}if(period==='six'){s.setUTCMonth(d.getUTCMonth()-5,1);e.setUTCMonth(d.getUTCMonth()+1,0);}if(period==='year'){s.setUTCMonth(0,1);e.setUTCMonth(11,31);}return[s.toISOString().slice(0,10),e.toISOString().slice(0,10)];};


const loc=({zh:'zh-CN',fi:'fi-FI',de:'de-DE',ja:'ja-JP',fr:'fr-FR'})[lang]||'en-GB';let calMonth=null;
 const setv=(k,val)=>{root.querySelector(`[name="${k}"]`).value=val;};
const renderCal=(v,s,e,cohort=dailyCohort(data,v))=>{const el=root.querySelector('.daily-cal');if(!calMonth)calMonth=v.date.slice(0,7);
 const counts=new Map();for(const {entry:x,day} of cohort){const c=counts.get(day)||{};c[x.type]=(c[x.type]||0)+1;counts.set(day,c);}
 const maxDay=Math.max(1,...[...counts.values()].map(c=>Object.values(c).reduce((a,b)=>a+b,0)));
const [Y,M]=calMonth.split('-').map(Number),first=new Date(Date.UTC(Y,M-1,1)),days=new Date(Date.UTC(Y,M,0)).getUTCDate(),lead=(first.getUTCDay()+6)%7,today=referenceToday();
const wd=[...Array(7)].map((_,i)=>new Intl.DateTimeFormat(loc,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,1+i))));
const title=new Intl.DateTimeFormat(loc,{year:'numeric',month:'long',timeZone:'UTC'}).format(first);
let cells='';for(let i=0;i<lead;i++)cells+='<span class="dc-pad"></span>';
for(let d=1;d<=days;d++){const id=`${calMonth}-${String(d).padStart(2,'0')}`,c=counts.get(id)||{},n=Object.values(c).reduce((a,b)=>a+b,0),inR=v.period!=='all'&&id>=s&&id<=e;
cells+=`<button type="button" class="dc-day${n?' has':''}${inR?' in':''}${id===v.date?' sel':''}${id===today?' today':''}" data-day="${id}" style="--heat:${(n/maxDay).toFixed(2)}" aria-label="${id}: ${n}" aria-pressed="${id===v.date&&v.period==='day'}"><b>${d}</b><i>${Object.keys(c).map(t=>`<em class="dc-${esc(t)}"></em>`).join('')}</i>${n?`<small>${n}</small>`:''}</button>`;}
el.innerHTML=`<div class="dc-bar"><button type="button" data-cal="-1" aria-label="${tr('Previous month','上个月')}">‹</button><button type="button" class="dc-title" data-cal="month">${esc(title)}</button><button type="button" data-cal="1" aria-label="${tr('Next month','下个月')}">›</button><button type="button" data-cal="today">${tr('Today','今天')}</button><span class="dc-legend">${Object.entries(types).map(([k,t])=>`<span><em class="dc-${k}"></em>${esc(t)}</span>`).join('')}</span></div><div class="dc-grid">${wd.map(w=>`<span class="dc-wd">${esc(w)}</span>`).join('')}${cells}</div>`;};
root.addEventListener('click',ev=>{const b=ev.target.closest('[data-day],[data-cal]');if(!b||!root.querySelector('.daily-cal').contains(b))return;
if(b.dataset.day){pinned=true;setv('date',b.dataset.day);setv('period','day');calMonth=b.dataset.day.slice(0,7);}
else{const a=b.dataset.cal;if(a==='today'){pinned=false;const t=referenceToday();calMonth=t.slice(0,7);setv('date',t);}
else if(a==='month'){pinned=true;setv('date',calMonth+'-01');setv('period','month');}
else{const [y,m]=calMonth.split('-').map(Number),d=new Date(Date.UTC(y,m-1+Number(a),1));calMonth=d.toISOString().slice(0,7);renderCal(Object.fromEntries(keys.map(k=>[k,root.querySelector(`[name="${k}"]`).value])),...range(root.querySelector('[name="period"]').value,root.querySelector('[name="date"]').value));return;}}
limit=40;render();});
const render=()=>{const v=Object.fromEntries(keys.map(k=>[k,root.querySelector(`[name="${k}"]`).value]));if(!v.date)return;const[s,e]=range(v.period,v.date),cohort=dailyCohort(data,v),byDay=new Map(cohort.map(({entry,day})=>[entry,day]));const rows=cohort.filter(({day})=>v.period==='all'||day>=s&&day<=e).map(({entry})=>entry);keys.forEach(k=>{if(v[k]&&v[k]!=='all')params.set(k,v[k]);else params.delete(k);});if(!pinned)params.delete('date');if(v.period==='all')params.set('period','all');history.replaceState(null,'',location.pathname+'?'+params+location.hash);updateDailyLink();
root.querySelector('.daily-count').textContent=lang==='fr'?`${rows.length} entrées · ${Math.min(rows.length,limit)} affichées · ${v.period==='all'?'tout l’historique':s+' – '+e}`:tr(`${rows.length} entries · showing ${Math.min(rows.length,limit)} · ${v.period==='all'?'full history':s+' – '+e}`,`${rows.length} 条目 · 已显示 ${Math.min(rows.length,limit)} · ${v.period==='all'?'全部历史':s+' – '+e}`);const today=referenceToday();
const item=x=>`<small>${types[x.type]||esc(x.type)} · ${esc(byDay.get(x))} · ${esc(x.source||x._origin||'manual')}${x.lang&&language(x.lang)!==lang?' · '+tr('English fallback','英文回退'):''}</small><h3>${x.url&&/^https?:/.test(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`:esc(x.title)}</h3>${x.summary?`<p>${esc(x.summary)}</p>`:''}<span class="daily-meta">${v.basis!=='collected'&&x.date?esc(dateWords[1])+': '+esc(x.date)+' · ':''}${['published','event_start','event_end','deadline'].filter(k=>x[k]).map(k=>esc(tr(k,({published:'发布日期',event_start:'活动开始',event_end:'活动结束',deadline:'截止日期'})[k]))+': '+esc(x[k])).join(' · ')}</span>${dailyCalendarDay(x.deadline,v.tz)&&dailyCalendarDay(x.deadline,v.tz)<today?`<span class="daily-expired">${tr('Opportunity expired','机会已截止')}</span>`:''}<p>${(x.facility_ids||[]).map(id=>{const f=facilities.find(f=>f.id===id);return`<a href="${prefix}facilities/${id}/">${esc(f?f.name[lang]||f.name.en:id)}</a>`;}).join(' · ')}</p>`;
const shown=rows.slice(0,limit),gk=v.group||'date',keyOf=x=>gk==='date'?byDay.get(x):gk==='type'?(types[x.type]||x.type):gk==='source'?(x.source||x._origin||'manual'):gk==='facility'?((x.facility_ids||[]).map(id=>{const f=facilities.find(f=>f.id===id);return f?f.name[lang]||f.name.en:id;})[0]||tr('No facility','无设施')):'';
const groups=new Map();shown.forEach(x=>{const k=keyOf(x);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);});
let gi=0;root.querySelector('.daily-results').innerHTML=shown.length?[...groups].map(([k,xs])=>gk==='none'?xs.map(x=>`<li class="dr-item dr-${esc(x.type)}">${item(x)}</li>`).join(''):`<li class="dr-group" style="--g:${(gi++*47)%360}"><h3 class="dr-head"><span>${esc(k)}</span><small>${xs.length}</small></h3><ul>${xs.map(x=>`<li class="dr-item dr-${esc(x.type)}">${item(x)}</li>`).join('')}</ul></li>`).join(''):`<li>${tr('No entries match these filters.','没有符合筛选条件的条目。')}</li>`;root.querySelector('.daily-more').hidden=rows.length<=limit;root.querySelector('.daily-more').textContent=tr(`Show more (${Math.max(0,rows.length-limit)} remaining)`,`显示更多（剩余 ${Math.max(0,rows.length-limit)} 条）`);if(!calMonth||!v.date.startsWith(calMonth))calMonth=v.date.slice(0,7);renderCal(v,s,e,cohort);};
const filterChanged=e=>{if(!keys.includes(e.target.name))return;if(e.target.name==='tz'&&!pinned){dateInput.value=referenceToday();calMonth=dateInput.value.slice(0,7);}limit=40;render();};
root.addEventListener('input',filterChanged);root.addEventListener('change',filterChanged);root.querySelector('.daily-more').addEventListener('click',()=>{limit+=40;render();});render();return{render};
};document.querySelectorAll('[data-daily-hub]').forEach(r=>window.mountDaily(r));
})();
