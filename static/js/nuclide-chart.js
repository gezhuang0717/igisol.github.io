/* Interactive chart of nuclides — AME2026 / NUBASE2026 by default; explicit 2020 archive.
   Chart: zoom (wheel, ＋/−), drag to pan, click a box → zoom in + info card (all values with uncertainties;
   "#" = extrapolated / from systematics, as in AME and NUBASE). Colour modes, mass filters, search,
   periodic table. Chain plots (isotopic / isotonic / isobaric) with error bars.
   Exports: high-resolution PNG, CSV with uncertainties, WebM video (zoom tour) — via static/js/zg-export.js.
   Theory masses (FRDM 1995, HFB-17, HFB-D1M from static/data/massmodels.json, built by tools/make_mass_models.py):
   mass source select, drip lines (Sn, S2n, Sp, S2p = 0), r-/rp-process paths, model curves in chain plots,
   β2 deformation and ME(AME) − ME(model) colour modes. Pairing / p-n quantities: δVpn, Wigner indicator W, Δ(3)n, Δ(3)p.
   Labels: data-labels JSON (six languages) from layouts/_shortcodes/nuclide-chart.html + data/nuclide_chart_labels.yaml. */
(() => {
  const root = document.querySelector("[data-nuclide-chart]");
  if (!root) return;
  const requestedEvaluation=new URLSearchParams(window.location.search).get('evaluation')||'2026';
  if(!['2020','2026'].includes(requestedEvaluation)){const status=root.querySelector('[data-nc-reaction-status]');if(status)status.textContent='Unsupported AME/NUBASE edition: '+requestedEvaluation;return;}
  const evaluationYear=requestedEvaluation;
  const EDITION={year:evaluationYear,ame:'AME'+evaluationYear,nubase:'NUBASE'+evaluationYear};
  // The historical view rewrites the live dataset. Capture both versioned
  // source URLs first so comparisons never mix the selected chart and its peers.
  const editionSources=Object.freeze({
    AME2026:Object.freeze({masses:root.dataset.ame,reactions:root.dataset.reactions}),
    AME2020:Object.freeze({masses:root.getAttribute('data-ame-2020'),reactions:root.getAttribute('data-reactions-2020')})
  });
  const editionText=text=>String(text??'').replaceAll('AME2020',EDITION.ame).replaceAll('NUBASE2020',EDITION.nubase);
  if(evaluationYear==='2020'){
    // Explicit historical selection: refuse mixed AME2020/2026 data silently.
    for(const name of ['ame','src','catalogue','reactions']){
      // data-ame-2020 retains its hyphen before digits in DOMStringMap,
      // so dataset.ame2020 is undefined. Read the exact HTML attribute.
      const reference=root.getAttribute('data-'+name+'-2020');
      if(!reference)throw Error('Historical '+name+' source unavailable');
      root.dataset[name]=reference;
    }
  }
  // A state ordinal is valid only in the edition that supplied it.
  function editionSwitchURL(currentHref,nextYear,activeStateHref){
    const url=new URL(currentHref);
    const active=activeStateHref?new URL(activeStateHref,url).searchParams:url.searchParams;
    const nuclide=active.get('nuclide'),state=active.get('state');
    if(nextYear==='2020')url.searchParams.set('evaluation','2020');
    else url.searchParams.delete('evaluation');
    if(nuclide){
      url.searchParams.set('nuclide',nuclide);
      if(state&&state!=='0')url.searchParams.set('state','reselect');
      else if(state==='0')url.searchParams.set('state','0');
      else url.searchParams.delete('state');
    }else url.searchParams.delete('state');
    return url;
  }
  let editionStateNotice=null;
  function showEditionStateNotice(name,edition,language){
    const messages={
      en:'Previous state not carried over. Search for {name} and select a state in {edition}.',
      zh:'此前选中的核态未沿用。请搜索 {name}，并在 {edition} 中重新选择核态。',
      fi:'Aiemmin valittua tilaa ei siirretty. Hae {name} ja valitse tila arvioinnista {edition}.',
      de:'Der zuvor gewählte Zustand wurde nicht übernommen. Suchen Sie nach {name} und wählen Sie einen Zustand in {edition}.',
      ja:'以前選択した核状態は引き継がれていません。{name} を検索し、{edition} で核状態を選び直してください。',
      fr:'L’état précédent n’a pas été conservé. Recherchez {name} et sélectionnez un état dans {edition}.'
    };
    if(!editionStateNotice){
      editionStateNotice=document.createElement('p');
      editionStateNotice.setAttribute('role','status');
      editionStateNotice.setAttribute('data-nc-edition-reselect','');
      editionStateNotice.className='zg-small';
      const source=root.querySelector('.nc-evaluation-provenance');
      const more=root.querySelector('.nc-more');if(more)more.before(editionStateNotice);else if(source)source.after(editionStateNotice);else root.prepend(editionStateNotice);
    }
    const label=messages[language.toLowerCase().split('-')[0]]||messages.en;
    editionStateNotice.textContent=label.replaceAll('{edition}',()=>edition).replaceAll('{name}',()=>name);
    editionStateNotice.hidden=false;
  }
  const editionSelect=root.querySelector('[name=nc-edition]');
  if(editionSelect){
    editionSelect.value=evaluationYear;
    editionSelect.addEventListener('change',()=>{
      if(editionSelect.value===evaluationYear)return;
      const active=root.querySelector('.nc-card:not([hidden]) a[data-nc-state-bookmark]');
      window.location.assign(editionSwitchURL(window.location.href,editionSelect.value,active?.href).href);
    });
  }
  root.dataset.activeEvaluation=evaluationYear;
  const sourceBadge=root.querySelector('.nc-evaluation-provenance');
  if(sourceBadge&&evaluationYear==='2020')sourceBadge.textContent='AME2020 + NUBASE2020 (historical evaluation)';
  const T = JSON.parse(root.dataset.labels || "{}");
  for(const key of ['m_precb','m_spinb']){
    if(typeof T[key]==='string') T[key]=T[key].replace(/(?: [(](?:classes|Klassen|luokat)[)]|（(?:分类|クラス)）)$/u,'');
  }
  root.dataset.labels=JSON.stringify(T);
  for(const key of Object.keys(T)){
    if(typeof T[key]!=='string')continue;
    // This key intentionally names TWO distinct evaluations. Replacing every
    // occurrence of AME2020 would produce the false "AME2026 − AME2026" label.
    // The 2020 chart does not offer this 2026−2020 comparison.
    // The publication preset is sourced from NUBASE2026 Figure 1, even
    // when it is applied to an explicitly selected historical data evaluation.
    if(key==='m_dame20')continue;
    if(key==='precision_paper'||key==='precision_paper_note')continue;
    T[key]=evaluationYear==='2026'?
      T[key].replaceAll('AME2020','AME2026').replaceAll('NUBASE2020','NUBASE2026'):
      T[key].replaceAll('AME2026','AME2020').replaceAll('NUBASE2026','NUBASE2020');
  }
  // Hugo renders the initial control/help text before the evaluation is known.
  // Bind only explicitly marked labels: comparison labels and archive/source
  // links must keep both original evaluation identities and URLs intact.
  for(const node of root.querySelectorAll('[data-nc-label]')){
    const value=T[node.dataset.ncLabel];
    if(typeof value==='string')node.textContent=value;
  }
  for(const node of root.querySelectorAll('[data-nc-aria-label]')){
    const value=T[node.dataset.ncAriaLabel];
    if(typeof value==='string')node.setAttribute('aria-label',value);
  }
  const title=root.querySelector('h2');if(title)title.textContent=T.title;
  const P=window.ZGPhysics; let catalog=null, selectedState=null;
  const unknown=T.state_unknown;
  const cardT=Object.fromEntries(Object.entries(cardLabels(document.documentElement.lang)).map(([k,v])=>[k,editionText(v)]));
  const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cv = root.querySelector("canvas.nc-canvas"), g = cv.getContext("2d");
  const card = root.querySelector(".nc-card"), legend = root.querySelector(".nc-legend"), ptab = root.querySelector(".nc-ptable");
  const cardExpansion=window.ZGNuclearCardExpansion?.create(card,root,document.documentElement?.lang||"en");
  const sel = root.querySelector("[name=nc-colour]"), fsel = root.querySelector("[name=nc-filter]"), search = root.querySelector("[name=nc-search]");
  const pc = root.querySelector("canvas.nc-plot"), pg = pc.getContext("2d"), pq = root.querySelector("[name=nc-pq]"), pchain = root.querySelector("[name=nc-pchain]"), pinfo = root.querySelector(".nc-pinfo");
  const MAGIC = [2, 8, 20, 28, 50, 82, 126], SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sup = n => String(n).replace(/\d/g, d => SUP[d]);
  let rows = [], M = new Map(), massOrigins=new Map(), EL = [], view = { s: 4, x: 10, y: 0 }, pin = null, hover = null, mode = "precb", filt = "all", anim = null;
  let chain = null, plotPts = [], modPts = [], plotHover = null, plotDomain = null, bands = [], residualPts = [], visibleSeries = [], residualDomain = null;
  let legendPoints=[],legendSeries=[],legendGroups=[],hiddenLegend=new Set();
  const rc=root.querySelector("canvas.nc-residual"),rg=rc.getContext("2d");
  // Cached standalone HTML may predate the optional figure-style asset/host.
  // Keep the scientific chart and existing exports usable at baseline settings.
  const CP = window.ZGChainPlot, FS=typeof window.ZGFigureStyle?.controls==='function'?window.ZGFigureStyle:{
    controls:(_parent,{baseline})=>({get:()=>({...baseline}),valid:()=>true}),
    exportName:(_style,name)=>name,
    wrapText:(value,width,size,measure)=>{const lines=[];let part='';for(const char of String(value)){if(part&&(measure?measure(part+char):(part.length+1)*size*.62)>width){lines.push(part);part='';}part+=char;}if(part)lines.push(part);return lines.length?lines:[''];}
  }, rangeMemory = {};
  const chainStyleBase={titleSize:11,axisSize:11,tickSize:11,legendSize:10.5,markerDiameter:7.2,lineWidth:1,rasterWidth:5760,filename:''};
  let chainFigureStyle;
  const chainStyle=()=>chainFigureStyle?.get()||chainStyleBase;
  let activeChainType = pchain.value;
  const chainInput = name => root.querySelector(`[name=nc-${name}]`);
  const axisNumber = name => { const v = chainInput(name).value; return v === '' ? null : Number(v); };
  /* theory masses: MOD[key] = {name, ref, url, map: Map(key → [ME keV, β2·1000])}; src = "ame" or a model key */
  let MOD = {}, PATHS = {}, src = "ame", extraRows = [], modelIndex = null, indexLoading = null, modelLoads = new Map(), modelErrors = new Set(), measured = null, inputTable = null;
  let evaluated=null,evaluatedData=null,evaluatedWarning=false,chartReady=false;

  // Display-only switch: never change M, mass surfaces, covariance, or point coordinates.
  const precisionAPI=window.ZGAMEPrecision;
  let precisionTables=null, precisionRounded=false, precisionFailed=false;
  let fullText='',roundedJob=null,wantsRounded=evaluationYear==='2026';
  const readPrecision=url=>fetch(url).then(r=>{if(!r.ok)throw Error('Official mass table unavailable');return r.text();});
  function requestPrecision(checked){
    wantsRounded=checked;
    if(!checked||precisionTables?.rounded){
      precisionRounded=!!checked;refreshPrecisionDisplays();return;
    }
    if(!precisionTables)return;
    root.querySelectorAll('[data-nc-precision-toggle]').forEach(x=>{x.checked=true;x.setAttribute('aria-busy','true');});
    if(!roundedJob)roundedJob=readPrecision(root.dataset.massRounded).then(text=>{
      precisionTables=precisionAPI.paired(fullText,text);fullText='';precisionRounded=wantsRounded;
    }).catch(error=>{wantsRounded=false;precisionRounded=false;console.warn(error);}).finally(()=>{
      roundedJob=null;root.querySelectorAll('[data-nc-precision-toggle]').forEach(x=>x.removeAttribute('aria-busy'));
      refreshPrecisionDisplays();
      if(!precisionTables.rounded)root.querySelectorAll('[data-nc-precision-status]').forEach(x=>x.textContent=precisionLabelsUI[3]);
    });
  }
  const precisionLanguage=(document.documentElement.lang||'en').split('-')[0];
  const precisionLabelsUI=({
    en:['Show official rounded AME values','Full precision','Official rounded values where tabulated','Rounded table unavailable for this evaluation','Loading official mass tables…','Only matching AME ground-state columns switch; other quantities retain their own source precision.'],
    zh:['显示 AME 官方舍入数值','完整精度','官方舍入表（适用列）','本评价版本的舍入表不可用','正在载入官方质量表…','仅切换 AME 表中对应的基态列；其他物理量保留自身来源精度。'],
    fi:['Näytä AME:n viralliset pyöristetyt arvot','Täysi tarkkuus','Viralliset pyöristetyt taulukkoarvot','Pyöristetty taulukko ei ole saatavilla','Ladataan massataulukoita…','Vain vastaavat perustilan AME-arvot vaihtuvat; muut suureet säilyttävät lähdetarkkuutensa.'],
    de:['Offiziell gerundete AME-Werte anzeigen','Volle Genauigkeit','Offiziell gerundete Tabellenwerte','Gerundete Tabelle nicht verfügbar','Massentabellen werden geladen…','Nur passende AME-Grundzustandswerte wechseln; andere Größen behalten ihre Quellengenauigkeit.'],
    ja:['AME の公式丸め値を表示','完全精度','公式丸め表の値','この評価版の丸め表は利用不可','公式質量表を読み込み中…','対応する基底状態の AME 値のみ切り替えます。他の物理量は元の精度を保持します。'],
    fr:['Afficher les valeurs AME officiellement arrondies','Précision complète','Valeurs arrondies officielles tabulées','Table arrondie indisponible','Chargement des tables de masses…','Seules les valeurs AME correspondantes changent ; les autres grandeurs gardent leur précision source.']
  })[precisionLanguage]||['Show official rounded AME values','Full precision','Official rounded values where tabulated','Rounded table unavailable for this evaluation','Loading official mass tables…','Only matching AME ground-state columns switch; other quantities retain their own source precision.'];
  function precisionControlHTML(){
    return '<label class="nc-precision-toggle"><input type="checkbox" data-nc-precision-toggle'+(precisionRounded?' checked':'')+(!precisionTables?' disabled':'')+'> <span data-nc-precision-label>'+escape(precisionLabelsUI[0])+'</span></label> <small class="zg-muted" data-nc-precision-status></small>';
  }
  function ensureMainPrecisionControl(){
    const quick=root.querySelector('[data-chart-quick]');
    const edition=root.querySelector('[name="nc-edition"]')?.closest('label');
    const original=edition?.closest('.nc-bar');
    const bar=quick||original||root.querySelector('.nc-bar');if(!bar)return;
    let label=bar.querySelector('.nc-precision-toggle')||original?.querySelector('.nc-precision-toggle');
    if(!label){const slot=document.createElement('span');slot.innerHTML=precisionControlHTML();if(!quick&&edition)edition.after(slot);else bar.prepend(slot);label=slot.querySelector('.nc-precision-toggle');}
    // Move the existing primary display control, not a second copy, into the header.
    // The independently rendered nuclide-card control remains synchronized.
    if(quick&&!quick.contains(label)){const note=label.nextElementSibling;quick.prepend(label);if(note?.matches('[data-nc-precision-status]'))label.after(note);}
    if(label){label.hidden=false;label.style.display='inline-flex';label.style.alignItems='center';label.style.gap='.35rem';}
  }
  function syncPrecisionControls(){
    ensureMainPrecisionControl();
    const available=!!precisionTables;
    root.querySelectorAll('[data-nc-precision-toggle]').forEach(x=>{x.checked=precisionRounded||(!precisionFailed&&wantsRounded);x.disabled=!available;});
    root.querySelectorAll('[data-nc-precision-label]').forEach(x=>{x.textContent=precisionLabelsUI[0];});
    const note=available?precisionLabelsUI[precisionRounded?2:1]+' · '+precisionLabelsUI[5]:
      precisionLabelsUI[evaluationYear!=='2026'||precisionFailed?3:4];
    root.querySelectorAll('[data-nc-precision-status]').forEach(x=>{x.textContent=note;});
    root.dataset.massDisplayPrecision=precisionRounded?'official-rounded':'full';
  }
  function officialDisplayPair(r,q,exponent=0){
    if(!precisionTables||!r||r.mo||massOrigins.get(key(r[0],r[1]))!==EDITION.ame)return null;
    const id=r[0]+','+r[1], full=precisionTables.full.get(id);
    if(!precisionAPI.matches(full,r))return null;
    const rec=(precisionRounded?precisionTables.rounded:precisionTables.full).get(id);
    // A printed B+ row describes the neutral-atomic EC Q value, never Q(beta-).
    // If the requested channel is absent, do not manufacture a rounded result.
    let pair=precisionAPI.pair(rec,q,exponent);
    if(pair)return pair;
    if(q==='qec'){
      const prev=precisionTables.full.get((r[0]-1)+','+(r[1]+1));
      const p=precisionAPI.pair(prev,'qbm',exponent);
      if(p&&/^[+-]?\d/.test(p[0]))return [p[0].startsWith('-')?p[0].slice(1):'-'+p[0].replace(/^\+/,''),p[1]];
    }
    if(q==='qbm')return precisionAPI.pair(full,q,exponent);
    return null;
  }
  // One presentation policy for every chart/plot source. Legacy USER settings
  // remain accessors only so older saved import sessions still restore.
  function formatGlobalPair(values,missing=unknown){
    if(precisionAPI?.formatDisplayPair)return precisionAPI.formatDisplayPair(values,missing,DISPLAY);
    if(!values||!values[0])return '—';
    return DISPLAY.show===false||values.length===1?String(values[0]):String(values[0])+' ± '+(values[1]||missing);
  }
  function displayCardValue(r,q,fallback,exponent=0,unit=''){
    const p=officialDisplayPair(r,q,exponent);
    return p?escape(formatGlobalPair(p))+unit:fallback;
  }
  function displayPlotPoint(p){
    const q=pq.value;
    if(p.series==='ame'&&p.panel!=='residual'){
      const v=officialDisplayPair(p.r,q,['me','bea','qbm','qec'].includes(q)?-3:0);
      if(v)return {v:v[0],e:v.length===1?'':v[1]||unknown,official:true};
    }
    // Retain the JYU computed-label convention, independently of official
    // decimal tokens and numerical exports. Unknown sigma is never invented.
    const derivedPoint=p.panel==='residual'||(['ame','hybrid','loaded'].includes(p.series)&&
      !['me','dme','hl','beta2','dmod',...EXPQ].includes(q));
    const pair=derivedPoint?precisionAPI?.derivedDisplayPair?.(p.y,p.e):null;
    const display=precisionAPI?.displayNumber||String;
    return {v:(pair?pair[0]:display(p.y))+(p.est?'#':''),
      e:p.e==null?(q==='dme'?'':'?'):(pair?pair[1]:display(p.e))+(p.valueObj?.sigmaEst?'#':''),official:false};
  }
  function formatPlotMeasurement(p){
    const d=displayPlotPoint(p);
    return formatGlobalPair(d.e===''?[d.v]:[d.v,d.e]);
  }
  function refreshPrecisionDisplays(){
    syncPrecisionControls();
    if(!chartReady)return;
    draw();drawPlot();pointTable();
    if(lastDetailPoint)pointDetail(lastDetailPoint);
    if(pin)showCard(pin);
  }
  root.addEventListener?.('change',event=>{
    if(!event.target.matches?.('[data-nc-precision-toggle]'))return;
    requestPrecision(event.target.checked);
  });

  const reactionStatus=root.querySelector('[data-nc-reaction-status]');
  const zhReaction=document.documentElement.lang.startsWith('zh');
  function updateReactionStatus(state,detail=''){
    if(!reactionStatus)return;
    reactionStatus.dataset.ready=state;
    const words=({
      zh:['正在载入反应表','反应表已载入，优先使用表列不确定度','反应表不可用','已覆盖的质量采用 AMDC 协方差，其余假设独立','独立质量近似'],
      fi:['Ladataan','Taulukon epävarmuudet ensisijaisia','Taulukko puuttuu','AMDC-kovarianssi saatavilla oleville massoille, muut riippumattomia','Riippumattomat massat'],
      de:['Lädt','Tabellierte Unsicherheiten haben Vorrang','Tabelle fehlt','AMDC-Kovarianz für erfasste Massen, übrige unabhängig','Unabhängige Massen'],
      fr:['Chargement','Priorité aux incertitudes publiées','Table indisponible','Covariance AMDC pour les masses couvertes, autres indépendantes','Masses indépendantes'],
      ja:['読み込み中','表の不確かさを優先','表を取得できません','収録質量には AMDC 共分散を使用、他は独立と仮定','独立質量近似']
    })[zhReaction?'zh':precisionLanguage]||['Loading reactions','Published reaction uncertainties take precedence','Reaction tables unavailable','AMDC covariance for covered masses, other inputs assumed independent','Independent mass approximation'];
    reactionStatus.textContent=EDITION.ame+' rct1/rct2 · '+words[state==='ready'?1:state==='error'?2:0]+' · '+words[root.dataset.covarianceStatus==='AMDC'?3:4]+(detail?' '+detail:'');
  }
  const sharedPage=!!root.closest('#conpt-chart');
  const reactionNote=reactionStatus?.textContent;
  let reactionsJob=null;
  if(reactionStatus)reactionStatus.dataset.ready=sharedPage?'idle':'loading';
  const reactionKeys=new Set(['sn','sp','s2n','s2p','qbm','qec','qa','q2bm','q2ec','qecbp','q2bp','q4bm','qep','qbmn','qda','qpa','qna','bea','be','BEA','BE']);
  function requestReactions(){
    if(!reactionsJob)reactionsJob=loadReactions();
    return reactionsJob;
  }
  const MM=window.ZGMeasuredMasses;
  const msel = root.querySelector("[name=nc-model]"), ovl = root.querySelector(".nc-ovl");
  const key = (Z, N) => Z * 1000 + N;
  let ink = '#1d2433';
  const updateInk = () => { ink=(getComputedStyle(document.documentElement).getPropertyValue('--zg-ink')||'').trim()||'#1d2433'; };
  updateInk();
  const X = window.zgExport;
  const lineWidth = () => +(root.querySelector("[name=nc-line-width]")?.value || 1);
  const DPR = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));   /* Screen only. Exports have separate resolution controls. */
  cv._cw = 960; cv._ch = 600; pc._cw = 960; pc._ch = 480;
  const sizeCanvas = (c, w, h) => {
    const k=DPR(),width=Math.round(w*k),height=Math.round(h*k),ratio=`${w} / ${h}`;
    c._cw=w;c._ch=h;
    // Do not reset the drawing buffer or invalidate layout on an unchanged size.
    if(c.width!==width)c.width=width;
    if(c.height!==height)c.height=height;
    if(c.style.aspectRatio!==ratio)c.style.aspectRatio=ratio;
  };

  /* ---------- physics with uncertainties (keV); est = any input from systematics (#) ---------- */
  const get = (Z, N) => {
    const r=M.get(key(Z,N)),origin=massOrigins.get(key(Z,N))||EDITION.ame;
    if(!r||r.massUnavailable||!Number.isFinite(r[3]))return null;
    const value=P.primitive(origin+':'+key(Z,N),r[3],r[4],!!r[5],!!r[13]);
    if(origin!==EDITION.ame)value.source=origin+' ground-state mass';
    return value;
  };
  let MEn = { v: 8071.3181, e: 0.0004, est: false }, MEH = { v: 7288.971064, e: 0.000013, est: false }, MEa = { v: 2424.91587, e: 0.00015, est: false };
  /* combine a·x + b·y + … ; uncertainties in quadrature (AME correlations neglected) */
  const comb=P.combine;
  const K=P.constant;
  const memo = {clear:()=>surface.clear()};
  const getM = (s, Z, N) => { const v = MOD[s] && MOD[s].map.get(key(Z, N)); return v ? P.primitive("model:"+s+":"+key(Z,N),v[0],null,false) : null; };
  const getter = s => s === "ame" ? get : s === "hybrid" ? (z,n)=>inputTable ? MM.getter(inputTable,get)(z,n) : get(z,n) : (Z,N)=>getM(s,Z,N);
  const derived = r => derivedZN(r[0], r[1], "ame");
  const surface=window.ZGMassSurface.create(s=>getter(s),{get MEn(){return MEn;},get MEH(){return MEH;},get MEa(){return MEa;}},(s,z,n)=>{const b=MOD[s]?.map.get(key(z,n))?.[1];return b==null?null:{v:b,e:null,est:false};},(z,n,q)=>evaluated?.get(z,n,q));
  const derivedZN=(z,n,s='ame')=>surface.derive(z,n,s);
  /* ME(AME) − ME(model) for the chosen (or default FRDM) model */
  const modelKey = () => src !== "ame" ? src : "frdm2012";
  const dmod = r => { const mk = modelKey(), a = get(r[0], r[1]), b = mk && getM(mk, r[0], r[1]); return a && b ? { v: a.v - b.v, e: a.e, est: a.est } : null; };
  const decayClass = r => {
    const b = r[10] || "";
    if (r[6] === 99) return "stable";
    const first = (b.split(";")[0] || "").replace(/[=~<>?].*$/, "").trim();
    if (first === "B-" || first === "2B-") return "bm";
    if (first === "B+" || first === "EC" || first === "e+" || first === "2B+") return "bp";
    if (first === "A") return "a"; if (first === "SF") return "sf"; if (first === "IT") return "it";
    if (first === "p" || first === "2p") return "p"; if (first === "n" || first === "2n") return "n";
    return r[6] === -98 ? "punst" : "other";
  };
  const DC = { stable: "#111827", bm: "#3b82f6", bp: "#ef4444", a: "#f2c230", sf: "#22c55e", p: "#f97316", n: "#7c3aed", it: "#ec4899", punst: "#cbd5e1", other: "#94a3b8" };

  /* ---------- colour modes ---------- */
  const ramp = x => `hsl(${(1 - Math.max(0, Math.min(1, x))) * 270},85%,52%)`;
  const mv = (o, f = 1000) => o == null ? null : o.v / f;
  // Mass-derived colors use the complete stencil from a single surface.
  // Never fill missing AME stencil neighbors with theoretical masses.
  function chartMassSourceFor(r,selected,foreground){
    return selected==='ame'||(foreground&&!r.mo)?'ame':selected;
  }
  function chartLayerAlpha(ok,modelOnly,foreground,opacity){
    return (ok?1:.18)*(modelOnly&&foreground?opacity:1);
  }
  const theoryForeground=()=>src!=='ame'&&root.querySelector('[name=nc-ame-foreground]')?.checked===true;
  // Keep theory-only cells legible without changing the evaluated mass surface.
  const theoryOpacity=()=>{const v=Number(root.querySelector('[name=nc-theory-opacity]')?.value);return Number.isFinite(v)&&v>0?Math.min(1,Math.max(.1,v)):.75;};
  const chartMassSource=r=>chartMassSourceFor(r,src,theoryForeground());
  const D = r => derivedZN(r[0],r[1],chartMassSource(r)); /* all stencil terms from the indicated surface */

  /* Experimental overlays (charge radii, moments, B(E2), E(2+)) and AME edition comparisons, loaded on demand from the compact tables
     built by tools/make_nuclear_properties.py and tools/make_chart_overlays.py. Unknown values stay null; nothing is invented. */
  const AUX = { props: null, be2: null, ed: null }, auxJobs = {}, auxBase = root.dataset.aux || "";
  let EDSTATS = null;  /* meta.stats of the edition table: measured / estimated masses and NUBASE isomers per AME edition */
  const auxFile = { props: "nuclear-properties-compact.json", be2: "be2-compact.json", ed: "ame-editions-compact.json" };
  function auxBuild(name, j) {
    const c = Object.fromEntries(j.columns.map((n, i) => [n, i]));
    if (name === "props") {
      const m = new Map();
      for (const x of j.rows) { const k = key(x[c.Z], x[c.A] - x[c.Z]); if (m.has(k) && x[c.kind] === "u") continue; m.set(k, { r: x[c.r_fm], sr: x[c.sigma_r_fm], mu: x[c.mu_muN], smu: x[c.sigma_mu_muN], Q: x[c.Q_b], sQ: x[c.sigma_Q_b], jp: x[c.Jpi] }); }
      return m;
    }
    if (name === "be2") return new Map(j.rows.map(x => [key(x[c.Z], x[c.N]), { E: x[c.E2_keV], sE: x[c.sigma_E2_keV], b: x[c.be2_up_e2b2], sb: x[c.sigma_be2_up_e2b2], beta: x[c.beta2], sbeta: x[c.sigma_beta2], year: x[c.evaluation_year] }]));
    EDSTATS = (j.meta && j.meta.stats) || null;
    return Object.fromEntries(Object.entries(j.editions).map(([e, rows]) => [e, new Map(rows.map(x => [key(x[0], x[1]), [x[2], x[3], x[4]]]))]));
  }
  function loadAux(name) {
    if (AUX[name]) return Promise.resolve();
    return auxJobs[name] || (auxJobs[name] = (async()=>{
      const response=await fetch(auxBase+auxFile[name]);
      if(!response.ok)throw Error("overlay data "+response.status);
      const source=await response.json(),result=auxBuild(name,source);
      if(name==='ed' && evaluationYear==='2026'){
        // The historical compact overlay stores 1995/2003/2012/2016 masses
        // but only 2020 *counts*. Load the actual 2020 published mass table
        // before enabling the AME2026 - AME2020 comparison colour/chain.
        const historical=root.getAttribute('data-ame-2020');
        if(!historical)throw Error('Historical 2020 mass table URL is missing');
        const [oldResp,newResp]=await Promise.all([fetch(historical),fetch(root.dataset.ame)]);
        if(!oldResp.ok||!newResp.ok)throw Error('Evaluated mass comparison table unavailable');
        const [oldMass,newMass]=await Promise.all([oldResp.json(),newResp.json()]);
        if(oldMass.metadata?.name!=='AME2020'||newMass.metadata?.name!=='AME2026')
          throw Error('Evaluation source identity mismatch');
        result.ame2020=new Map(oldMass.rows.map(r=>[key(r[0],r[1]-r[0]),[r[3],r[4],r[5]]]));
        const states=[...catalog.states.values()];
        const isomers=states.filter(s=>s.kind==='isomer'&&s.existence!=='withdrawn');
        const estimated=newMass.rows.filter(r=>r[5]).length;
        EDSTATS.ame2026={
          nuclides:newMass.rows.length,
          measured:newMass.rows.length-estimated,estimated,
          nubase:{
            table:'NUBASE2026',url:catalog.metadata.url,
            raw_sha256:catalog.metadata.sha256,
            ground_states:rows.length,
            ground_measured:rows.filter(r=>r[3]!=null&&!r[5]).length,
            ground_estimated:rows.filter(r=>r[3]!=null&&r[5]).length,
            ground_no_mass:rows.filter(r=>r[3]==null).length,
            isomers:isomers.length,
            nuclides_with_isomers:rows.filter(r=>r[11]?.length).length,
            other_excited_states:states.filter(s=>s.source_state_index>0&&
              !['isomer','analogue'].includes(s.kind)).length
          }
        };
      }
      AUX[name]=result;autoCache.clear();
      if(name==='ed')titleEditionOptions();
    })().catch(error=>{
      delete auxJobs[name];
      const box=root.querySelector('.nc-model-error');
      if(box)box.textContent=(T.aux_error||'Could not load the overlay data.')+' '+error.message;
      throw error;
    }));
  }
  const auxGet = (name, r) => AUX[name] && AUX[name].get(key(r[0], r[1]));
  const edDiff = (ed, r) => {
    const m = AUX.ed && AUX.ed[ed] && AUX.ed[ed].get(key(r[0], r[1]));
    if (!m || r[3] == null) return null;
    // Published editions share input data. Their cross-edition covariance is
    // unknown: their difference has a well-defined central value, but not a
    // statistically justified sigma from quadrature of marginal errors.
    return { v: r[3] - m[0], e:null, est: !!(r[5] || m[2]),
      uncertainty_model:'Cross-edition covariance unavailable; do not infer significance' };
  };
  const DISPLAY={show:true,notation:'parentheses'};
  const USER = { map: new Map(), column: "", rows: [], parsed: null, typed: null, studioApplied:null, byCoordinate:new Map(), selectedByCoordinate:new Map(), isomers:new Set(), resolved:new Set(), scale:"linear", get showUncertainty(){return DISPLAY.show;},set showUncertainty(v){DISPLAY.show=v!==false;},get uncertaintyNotation(){return DISPLAY.notation;},set uncertaintyNotation(v){DISPLAY.notation=v==='parentheses'?'parentheses':'plusminus';}, words:[] };  /* independent typed observable; mass adoption is explicit */
  let manualRange = null;  /* {lo, hi} set by the visitor; null = default */
  const rangeByQuantity=new Map(),classBeforeRange=new Map();  /* restore per-quantity manual bounds and prior class toggle */
  /* Default scalar colour range: every finite available value, including extrema. The 2–98% window is an explicit opt-in button.
     Do not cache a fallback before an overlay/model table has loaded. Manual bounds always take precedence. */
  const autoCache = new Map();
  let liveScale='';
  const scaleLabels=({
    en:['Auto · full range','Auto · 2–98%','Lock current limits','outside scale'],
    zh:['自动 · 全范围','自动 · 2–98%','锁定当前范围','超出色标'],
    fi:['Automaattinen · koko alue','Automaattinen · 2–98 %','Lukitse rajat','asteikon ulkopuolella'],
    de:['Automatisch · gesamter Bereich','Automatisch · 2–98 %','Grenzen fixieren','außerhalb der Skala'],
    fr:['Auto · étendue complète','Auto · 2–98 %','Fixer les limites','hors échelle'],
    ja:['自動 · 全範囲','自動 · 2–98%','現在の範囲を固定','色範囲外']
  })[precisionLanguage];

  function autoBounds(m) {
    const id = [src,mode,m.label,filt,zpar,npar,liveScale].join('|'),hit=autoCache.get(id); if(hit)return hit;
    const sample=[];
    let lo = Infinity, hi = -Infinity;
    for (const r of allRows()) {
      if(!pass(r))continue;
      const v=m.v(r);
      if(v!=null&&Number.isFinite(v)){if(liveScale)sample.push(v);if(v<lo)lo=v;if(v>hi)hi=v;}
    }
    if (!(hi >= lo)) return null;
    if(liveScale==='robust'&&sample.length>=50){
      const cut=window.ZGChartUserData.robustRange(sample);
      if(cut&&cut[0]<cut[1])[lo,hi]=cut;

    }
    if (hi === lo) { lo -= 0.5; hi += 0.5; }
    if(m.precision)lo=Math.max(0,lo);

    const b = { lo, hi }; if(liveScale){b.total=sample.length;b.clipped=sample.filter(x=>x<lo||x>hi).length;} autoCache.set(id, b); return b;
  }
  const bounds = m => manualRange || ((liveScale||!m.staticRange) && m.v && autoBounds(m)) || { lo: m.lo, hi: m.hi };
  /* Display/prefill limits outwards, so checking Manual never clips a rounded data extremum. */
  function rangeLabel(value, upper = false) {
    if (!Number.isFinite(value) || value === 0) return String(value);
    const step = Math.pow(10, Math.floor(Math.log10(Math.abs(value))) - 5);
    if (!(step > 0) || !Number.isFinite(step)) return String(value);
    let q = value / step; if (Math.abs(q - Math.round(q)) < 1e-9 * Math.max(1, Math.abs(q))) q = Math.round(q); /* -10/1e-4 is not exactly an integer in binary */
    const rounded = (upper ? Math.ceil(q) : Math.floor(q)) * step;
    return String(Number(rounded.toPrecision(7)));
  }
  const pick = (name, f) => r => { const a = auxGet(name, r); const v = a ? f(a) : null; return v == null || Number.isNaN(v) ? null : v; };
  const logPos = x => x > 0 ? Math.log10(x) : null;
  /* discrete classes with a fixed legend (ground-state spin, mass precision, model deviation), parity filters and view options */
  const CL = window.ZGChartClasses, WHITE = "#ffffff";
  let emptyColour = "#e5e7eb", zpar = "all", npar = "all", isoMark = true;
  let classOn = true, classN = 9, classMethod = "manual", classText = "0.1, 1, 2, 5, 10, 50, 100, 200", classScheme = "default", classState = null, isolateMode = "";  /* initial precision scale in physical keV */
  const isolate = new Set();
  let syncClassControls = () => {}, syncRangeControls = () => {};
  const syncColourControls = () => { syncClassControls(); syncRangeControls(); };
  const binMode = (label, of, list, none, extra = {}) => ({ label, f: r => { const k = of(r); return k == null ? (none ? none[0] : "#e5e7eb") : list[k][0]; }, bins: { of, list, none }, ...extra });
  const reactionDefinitions={
    q2bm:{label:'Q(2β⁻)',formula:'ME(Z,N) − ME(Z+2,N−2)',terms:[[0,0,1],[2,-2,-1]]},
    q2ec:{label:'Q(2EC)',formula:'ME(Z,N) − ME(Z−2,N+2)',terms:[[0,0,1],[-2,2,-1]]},
    qecbp:{label:'Q(ECβ⁺)',formula:'Q(2EC) − 2mₑc²',terms:[[0,0,1],[-2,2,-1]]},
    q2bp:{label:'Q(2β⁺)',formula:'Q(2EC) − 4mₑc²',terms:[[0,0,1],[-2,2,-1]]},
    q4bm:{label:'Q(4β⁻)',formula:'ME(Z,N) − ME(Z+4,N−4)',terms:[[0,0,1],[4,-4,-1]]},
    qep:{label:'Q(ECp)',formula:'ME(Z,N) − ME(Z−2,N+1) − ME(¹H)',terms:[[0,0,1],[-2,1,-1]]},
    qbmn:{label:'Q(β⁻n)',formula:'ME(Z,N) − ME(Z+1,N−2) − ME(n)',terms:[[0,0,1],[1,-2,-1]]},
    qda:{label:'Q(d,α)',formula:'ME(Z,N) + ME(²H) − ME(Z−1,N−1) − ME(⁴He)',terms:[[0,0,1],[-1,-1,-1]]},
    qpa:{label:'Q(p,α)',formula:'ME(Z,N) + ME(¹H) − ME(Z−1,N−2) − ME(⁴He)',terms:[[0,0,1],[-1,-2,-1]]},
    qna:{label:'Q(n,α)',formula:'ME(Z,N) + ME(n) − ME(Z−2,N−1) − ME(⁴He)',terms:[[0,0,1],[-2,-1,-1]]}
  };
  let historicalYears=new Map(),yearLoad=null,yearStatus='idle';
  function discoveryYear(r){
    const y=r[9];
    if(Number.isInteger(y)&&y>0&&y<=Number(EDITION.year))return y;
    return !r.mo&&EDITION.year==='2026'?(historicalYears.get(key(r[0],r[1]))??null):null;
  }
  function loadDiscoveryYears(){
    if(EDITION.year!=='2026')return Promise.resolve();
    if(yearLoad)return yearLoad;
    yearStatus='loading';
    yearLoad=fetch(root.dataset.discovery).then(r=>{if(!r.ok)throw Error('Historical discovery-year data unavailable');return r.json();}).then(d=>{
      if(!d.source?.startsWith('NUBASE2020')||!Array.isArray(d.rows))throw Error('Invalid discovery-year provenance');
      historicalYears=new Map(d.rows.map(([z,n,y])=>[key(z,n),y]));yearStatus='ready';autoCache.clear();
    }).catch(e=>{yearStatus='error';yearLoad=null;throw e;});
    return yearLoad;
  }
  const MODES = {
    decay: { label: T.m_decay, f: r => DC[decayClass(r)] },
    hl: { label: T.m_hl,
      v: r => r[6]===99||r[6]<=-98?null:r[6],
      lo:-9,hi:20,u:'log₁₀(s)',staticRange:true,
      // Stable nuclei and unknown half-lives remain explicit exceptions,
      // never treated as arbitrary enormous/negative numeric lifetimes.
      special:'stable-and-unavailable' },
    be: { label: T.mf_be, v: r => mv(D(r).BE), lo: 0, hi: 2100, u: "MeV" },
    bea: { label: T.m_bea, v: r => mv(D(r).BEA), lo: 7.0, hi: 8.8, u: "MeV/nucleon" },
    me: { label: T.m_me, v: r => mv(D(r).me), lo: -95, hi: 80, u: "MeV" },
    sn: { label: T.m_sn, v: r => mv(D(r).sn), lo: 0, hi: 20, u: "MeV" },
    s2n: { label: T.m_s2n, v: r => mv(D(r).s2n), lo: 0, hi: 35, u: "MeV" },
    sp: { label: T.m_sp, v: r => mv(D(r).sp), lo: 0, hi: 20, u: "MeV" },
    qbm: { label: T.m_qb, v: r => mv(D(r).qbm), lo: 0, hi: 20, u: "MeV" },
    qa: { label: T.m_qa, v: r => mv(D(r).qa), lo: 0, hi: 10, u: "MeV" },
    dme: { label: T.m_dme, v: r => r[4] == null ? null : Math.log10(Math.max(r[4], 1e-4)), lo: -3, hi: 3, rng: ["0.001 keV", "1 MeV"] },
    est: { label: T.m_est, f: r => r[3] == null ? "#868e96" : r[5] ? "#f59e0b" : "#0ea5e9" },
    year: { label: T.m_year, v: discoveryYear, lo: 1900, hi: 2020, u:"" },
    iso: { label: T.m_iso, f: r => ["#e5e7eb", "#a78bfa", "#7c3aed", "#4c1d95"][Math.min(3, r[11].length)] },
    eo: { label: T.m_eo, f: r => ["#0ea5e9", "#f59e0b", "#22c55e", "#ef4444"][(r[0] % 2) * 2 + (r[1] % 2)] },
    s2p: { label: T.mf_s2p, v: r => mv(D(r).s2p), lo: 0, hi: 35, u: "MeV" },
    qec: { label: "Q(EC)", v: r => mv(D(r).qec), lo: 0, hi: 20, u: "MeV" },
    d2n: { label: "δ₂ₙ (shell gap)", v: r => mv(D(r).d2n), lo: 0, hi: 6, u: "MeV" },
    d2p: { label: "δ₂ₚ (shell gap)", v: r => mv(D(r).d2p), lo: 0, hi: 6, u: "MeV" },
    vpn: { label: T.m_vpn, v: r => mv(D(r).vpn), lo: 0, hi: 1.2, u: "MeV" },
    wig: { label: T.wig, v: r => mv(D(r).wig), lo: -0.4, hi: 0.4, u: "MeV", div: true },
    d3p: { label: "Δₚ⁽³⁾", v: r => mv(D(r).d3p), lo: 0, hi: 2.5, u: "MeV" },
    d5n: { label: "Δₙ⁽⁵⁾", v: r => mv(D(r).d5n), lo: 0, hi: 2.5, u: "MeV" },
    d5p: { label: "Δₚ⁽⁵⁾", v: r => mv(D(r).d5p), lo: 0, hi: 2.5, u: "MeV" },
    d3n: { label: T.m_d3n, v: r => mv(D(r).d3n), lo: 0, hi: 2.5, u: "MeV" },
    beta2: { label: T.m_beta2, need: true, v: r => { const v = MOD[modelKey()] && MOD[modelKey()].map.get(key(r[0], r[1])); return v && v[1] != null ? v[1] / 1000 : null; }, lo: -0.3, hi: 0.4, div: true },
    dmod: { label: T.m_dmod, need: true, v: r => mv(dmod(r)), lo: -3, hi: 3, u: "MeV", div: true },
    rms: { label: T.m_rms, aux: "props", v: pick("props", a => a.r), lo: 1.5, hi: 6, u: "fm" },
    mu: { label: T.m_mu, aux: "props", v: pick("props", a => a.mu), lo: -5, hi: 5, u: "μN", div: true },
    qmom: { label: T.m_qmom, aux: "props", v: pick("props", a => a.Q), lo: -1.5, hi: 1.5, u: "b", div: true },
    e2p: { label: T.m_e2p, aux: "be2", v: pick("be2", a => logPos(a.E)), lo: 1.5, hi: 3.7, rng: ["32 keV", "5 MeV"] },
    be2: { label: T.m_be2, aux: "be2", v: pick("be2", a => logPos(a.b)), lo: -3, hi: 1.3, rng: ["10⁻³ e²b²", "20 e²b²"] },
    beta2e: { label: T.m_beta2e, aux: "be2", v: pick("be2", a => a.beta), lo: 0, hi: 0.5 },
    dame16: { label: T.m_dame16, aux: "ed", v: r => { const d = edDiff("ame2016", r); return d ? d.v : null; }, lo: -30, hi: 30, u: "keV", div: true, auto: true },
    ...(evaluationYear==='2026' ? {dame20: {label: T.m_dame20,
      aux:'ed',v:r=>{const d=edDiff('ame2020',r);return d?d.v:null;},
      lo:-30,hi:30,u:'keV',div:true,auto:true}} : {}),
    dame12: { label: T.m_dame12, aux: "ed", v: r => { const d = edDiff("ame2012", r); return d ? d.v : null; }, lo: -30, hi: 30, u: "keV", div: true, auto: true },
    mine: { label: T.m_mine, user: true, v: r => { const x = USER.map.get(key(r[0], r[1])); return x === undefined ? null : USER.scale==='log'?(x>0?Math.log10(x):null):x; }, lo: 0, hi: 1 },
    dame03: { label: T.m_dame03, aux: "ed", v: r => { const d = edDiff("ame2003", r); return d ? d.v : null; }, lo: -30, hi: 30, u: "keV", div: true, auto: true },
    dame95: { label: T.m_dame95, aux: "ed", v: r => { const d = edDiff("ame1995", r); return d ? d.v : null; }, lo: -30, hi: 30, u: "keV", div: true, auto: true },
    spinb: binMode(T.m_spinb, r => CL.spinClass(r[8]), CL.SPIN_LABELS.map((l, i) => [CL.SPIN_COLOURS[i], l]), [WHITE, T.lg_uncertain]),
    precb: {label:T.m_precb,precision:true,v:r=>precisionStatus(r)===null?r[4]:null,lo:0,hi:1000,u:"keV",staticRange:true},
    dmodb: binMode(T.m_dmodb, r => { const x = dmod(r); return CL.deviationClass(x ? x.v : null); }, CL.DEVIATION_LABELS.map((l, i) => [CL.DEVIATION_COLOURS[i], "ΔME " + l]), [WHITE, T.lg_nodata], { need: true }),
  };
  for(const [name,q]of Object.entries(reactionDefinitions))MODES[name]={label:q.label,v:r=>mv(D(r)[name]),lo:-40,hi:40,u:'MeV',div:true};
  const extraFilters=window.ZGMassSurface.filters;
  const filterLabel=(name,f)=>f.label||name+' · '+T['mf_'+f.kind];
  for(const [name,f]of Object.entries(extraFilters))MODES[name]={label:filterLabel(name,f),v:r=>mv(D(r)[name]),lo:-3,hi:3,u:'MeV',div:true};
  const FILTERS = {
    all: [T.fl_all, () => true], missing: [T.fl_missing,r=>r[3]==null], unknown_unc: [T.fl_unknown_unc,r=>r[4]==null], known_unc: [T.fl_known_unc,r=>r[3]!=null&&r[4]!=null], state_hash: [T.fl_state_hash,r=>catalog && (catalog.groups.get(r[2].toLowerCase()+(r[0]+r[1]))||[]).some(s=>s.excitation.value_extrapolated)], meas: [T.fl_meas, r => r[3] != null && !r[5]], extr: [T.fl_extr, r => !!r[5]],
    d1: ["δm < 1 keV", r => r[4] != null && !r[5] && r[4] < 1], d10: ["δm < 10 keV", r => r[4] != null && !r[5] && r[4] < 10], d100: ["δm < 100 keV", r => r[4] != null && !r[5] && r[4] < 100],
    stable: [T.fl_stable, r => r[6] === 99], hl: [T.fl_hl, r => r[6] > -90 && r[6] !== 99], iso: [T.fl_iso, r => r[11].length > 0],
    magic: [T.fl_magic, r => MAGIC.includes(r[0]) || MAGIC.includes(r[1])], nz: ["N = Z", r => r[0] === r[1]],
    nz1: ["|N − Z| = 1", r => Math.abs(r[1] - r[0]) === 1], nz2: ["|N − Z| ≤ 2", r => Math.abs(r[1] - r[0]) <= 2], prich: ["N < Z", r => r[1] < r[0]],
    ee: [T.fl_ee, r => r[0] % 2 === 0 && r[1] % 2 === 0], eo: [T.fl_eo, r => r[0] % 2 === 0 && r[1] % 2 === 1],
    oe: [T.fl_oe, r => r[0] % 2 === 1 && r[1] % 2 === 0], oo: [T.fl_oo, r => r[0] % 2 === 1 && r[1] % 2 === 1],
    oddA: [T.fl_oddA || "odd A", r => (r[0] + r[1]) % 2 === 1], evenA: [T.fl_evenA || "even A", r => (r[0] + r[1]) % 2 === 0],
    p3: [T.fl_p3 || "3-point Δ⁽³⁾ available", r => derived(r).d3n != null], p5: [T.fl_p5 || "5-point Δ⁽⁵⁾ available", r => derived(r).d5n != null],
    unb: [T.fl_unb || "particle-unbound (Sₙ or Sₚ < 0)", r => { const d = derived(r); return (d.sn && d.sn.v < 0) || (d.sp && d.sp.v < 0); }],
    lowq: [T.fl_lowq || "Q(β) < 1 MeV", r => { const d = derived(r); return (d.qbm && d.qbm.v > 0 && d.qbm.v < 1000) || (d.qec && d.qec.v > 0 && d.qec.v < 1000); }],
  };
  // A hard coordinate gate, unlike dimmed category filters, excludes off-range cells.
  let nzGate=CP.coordinateGate(false),gateRevision=0;
  const gateAllows=(z,n)=>CP.inCoordinateGate(nzGate,z,n);
  const backgroundOn=()=>root.querySelector('[name=nc-mass-background]')?.checked!==false;
  const missingOn=()=>root.querySelector('[name=nc-missing-boxes]')?.checked!==false;
  const dripOn=()=>root.querySelector('[name=nc-drip-master]')?.checked!==false;
  const pass = r => gateAllows(r[0],r[1]) && ((r.mo||r.importOnly) ? filt === "all" : FILTERS[filt][1](r)) && CL.parityOk(r[0], zpar) && CL.parityOk(r[1], npar);
  let ownOnlyCache={map:null,model:null,size:-1,rows:[]};
  function ownOnlyRows(){
    if(mode!=='mine')return [];
    if(ownOnlyCache.map!==USER.map||ownOnlyCache.model!==extraRows||ownOnlyCache.size!==M.size){
      ownOnlyCache={map:USER.map,model:extraRows,size:M.size,rows:CP.importedOnlyRows(USER.map,M,new Set(extraRows.map(r=>key(r[0],r[1]))),z=>EL.find(e=>e[0]===z)?.[1])};
    }
    return ownOnlyCache.rows;
  }
  const allRows = () => (src === "ame" ? rows : rows.concat(extraRows)).concat(ownOnlyRows());
  function chartCoverageClass(r){
      const m=MODES[mode];
      // Match the actual chart renderer: model-only cells in discrete modes are placeholders.
      if(r.mo&&(mode==='decay'||m.f))return 'missing';
      if(m.precision){const v=precisionStatus(r);return v==='extrap'?'special':v?'missing':Number.isFinite(r[4])?'available':'missing';}
      if(mode==='hl'&&r[6]===99)return 'special';
      if(mode==='mine'&&USER.scale==='log'&&USER.map.has(key(r[0],r[1]))&&USER.map.get(key(r[0],r[1]))<=0)return 'special';
      if(m.v)return Number.isFinite(m.v(r))?'available':'missing';
      if(m.bins){const i=m.bins.of(r);return i==null||!m.bins.list[i]?'missing':'available';}
      if(mode==='est')return Number.isFinite(r[3])?'available':'missing';
      if(mode==='decay')return decayClass(r)==='other'?'missing':'available';
      return m.f&&m.f(r)?'available':'missing';
  }
  function updateChartCount(list=allRows().filter(pass)){
    const el=root.querySelector(".nc-fcount");if(!el)return;
    const m=MODES[mode],iso=activeIso();

    const c=window.ZGChartStats.colourCoverage(list,chartCoverageClass,r=>!iso||iso.has(classOf(r)));
    const lang=(document.documentElement?.lang||'en').split('-')[0];
    const w=({
      en:['Colour (z)','nuclides with colour data','selected','special / outside scale','no data','Full filtered selection; independent of viewport zoom.'],
      zh:['颜色变量 (z)','个核素有颜色数据','已选','特殊类别／色标之外','无数据','统计整个筛选集合，不随视图缩放改变。'],
      fi:['Värisuure (z)','nuklidia, joilla on väriarvo','valittu','erikoisluokat / asteikon ulkopuolella','ei tietoa','Koko suodatettu valinta, riippumatta zoomauksesta.'],
      de:['Farbgröße (z)','Nuklide mit Farbwert','ausgewählt','Sonderklassen / außerhalb der Skala','keine Daten','Gesamte gefilterte Auswahl, unabhängig vom Zoom.'],
      ja:['色変数 (z)','核種に色データあり','選択済み','特殊区分／色尺度外','データなし','ズームに依存しないフィルタ済み全体の集計。'],
      fr:['Grandeur de couleur (z)','nucléides avec une valeur de couleur','sélectionnés','classes spéciales / hors échelle','sans données','Sélection filtrée entière, indépendante du zoom.']
    })[lang]||['Colour (z)','nuclides with colour data','selected','special / outside scale','no data','Full filtered selection; independent of viewport zoom.'];
    const name=mode==='mine'&&USER.typed?USER.typed.label||T.m_mine:m.label;
    const unit=m.rng?'log₁₀ ('+rngUnit(m)+')':m.u||'';
    const fmt=n=>n.toLocaleString(lang);
    const line=w[0]+': '+unitCaption(name,unit,true)+' · '+fmt(c.available)+' '+w[1]+' / '+fmt(c.selected)+' '+w[2]+(c.special?' · '+fmt(c.special)+' '+w[3]:'')+(c.missing?' · '+fmt(c.missing)+' '+w[4]:'');
    if(el.textContent!==line)el.textContent=line;
    el.title=w[5];el.dataset.colourQuantity=mode;el.dataset.colourAvailable=String(c.available);el.dataset.colourSelected=String(c.selected);el.dataset.colourSpecial=String(c.special);el.dataset.colourMissing=String(c.missing);
  }
  const sourceLabelsByLang={"en":["Mass source (and drip lines)","Colour data","Cell coverage","Reference nuclide catalogue","Reference + selected model (model-only cells marked *)","Drip boundaries","Geometry only (N = Z / magic numbers)","r-process: fixed ETFSI literature path","rp-process: illustrative fixed path","crossing segments","no confirmed crossing","model loading / unavailable","Reference data (not a theoretical prediction)","External nuclear-property data","Evaluation comparison","User-supplied values","Residual (reference − model)","Theoretical mass table","Evaluated masses / derived energies","Reference metadata / filters remain tied to the evaluated catalogue. Missing values are not filled from another mass source. Drip lines require a positive-to-nonpositive separation-energy crossing; a table edge is not a drip line."],"zh":["质量来源（及滴线）","颜色数据来源","核素格点范围","评价核素目录","评价目录 + 所选模型（仅模型核素标 *）","滴线来源","仅几何参考（N = Z／幻数）","r 过程：ETFSI 文献固定路径","rp 过程：示意固定路径","交叉线段","无确认零交叉","模型加载中／不可用","评价参考数据（非理论预测）","外部核性质数据","评价版本比较","用户输入值","残差（评价 − 模型）","理论质量表","评价质量／导出能量","参考核性质及筛选仍基于评价目录。缺失值不以其他质量源填充。滴线要求分离能从正变为非正；表格边界不等于滴线。"],"fi":["Massalähde (ja tippurajat)","Värityksen tietolähde","Nuklidien kattavuus","Arvioitu nuklidiluettelo","Viite + valittu malli (vain mallin nuklidit *)","Tippurajat","Vain geometria (N = Z / maagiset luvut)","r-prosessi: kiinteä ETFSI-kirjallisuuspolku","rp-prosessi: havainnollistava kiinteä polku","ylityssegmenttiä","ei vahvistettua nollanylitystä","malli latautuu / ei saatavilla","Viitetiedot (ei teoriaennuste)","Ulkoiset ydinominaisuustiedot","Arviointien vertailu","Käyttäjän arvot","Erotus (viite − malli)","Teoreettinen massataulukko","Arvioidut massat / johdetut energiat","Viitetiedot ja suodattimet perustuvat arvioituun luetteloon. Puuttuvia arvoja ei täytetä toisesta massalähteestä. Tippuraja edellyttää positiivisen erotusenergian muuttumista ei-positiiviseksi; taulukon reuna ei ole tippuraja."],"de":["Massenquelle (und Abbruchlinien)","Farbdaten","Nuklidabdeckung","Evaluierter Nuklidkatalog","Referenz + gewähltes Modell (reine Modellnuklide *)","Abbruchlinien","Nur Geometrie (N = Z / magische Zahlen)","r-Prozess: fester ETFSI-Literaturpfad","rp-Prozess: illustrativer fester Pfad","Übergangssegmente","kein bestätigter Nulldurchgang","Modell lädt / nicht verfügbar","Referenzdaten (keine Theorievorhersage)","Externe Kerneigenschaftsdaten","Evaluationsvergleich","Benutzerwerte","Residuum (Referenz − Modell)","Theoretische Massentabelle","Evaluierte Massen / abgeleitete Energien","Referenzdaten und Filter bleiben am evaluierten Katalog orientiert. Fehlende Werte werden nicht aus anderen Massenquellen ergänzt. Abbruchlinien erfordern einen Übergang der Separationsenergie von positiv zu nichtpositiv; ein Tabellenrand ist keine Abbruchlinie."],"ja":["質量データ源（およびドリップ線）","色のデータ源","核種の範囲","評価済み核種カタログ","評価カタログ＋選択模型（模型のみの核種は *）","ドリップ線","幾何学的基準のみ（N = Z／魔法数）","r 過程：ETFSI 文献の固定経路","rp 過程：例示的な固定経路","交差区間","確認されたゼロ交差なし","模型読込中／利用不可","評価データ（理論予測ではない）","外部核特性データ","評価版の比較","ユーザー入力値","残差（評価 − 模型）","理論質量表","評価質量／導出エネルギー","参照核特性とフィルタは評価カタログに基づきます。欠損値を別の質量源で補完しません。ドリップ線には分離エネルギーの正から非正への交差が必要です。"],"fr":["Source des masses (et limites de liaison)","Source des couleurs","Couverture des nucléides","Catalogue évalué","Référence + modèle sélectionné (nucléides du modèle seul : *)","Limites de liaison","Géométrie uniquement (N = Z / nombres magiques)","Processus r : chemin ETFSI fixe de la littérature","Processus rp : chemin fixe illustratif","segments de croisement","aucun passage par zéro confirmé","modèle en cours de chargement / indisponible","Données de référence (pas une prédiction théorique)","Données externes de propriétés nucléaires","Comparaison des évaluations","Valeurs fournies par l’utilisateur","Résidu (référence − modèle)","Table de masses théoriques","Masses évaluées / énergies dérivées","Les métadonnées et filtres de référence restent liés au catalogue évalué. Les valeurs manquantes ne sont pas complétées par une autre source. Une limite de liaison exige un passage de l’énergie de séparation de positive à non positive ; le bord d’une table n’est pas une limite de liaison."]};
  const sourceLabels=sourceLabelsByLang[(document.documentElement.lang||"en").split("-")[0]]||sourceLabelsByLang.en;
  function chartSourceInfo(mode,src,edition,modelName,modelReady,labels){
    let color;
    if(mode==='eo')color=labels[6];
    else if(mode==='year')color='NUBASE2020 — '+labels[12];
    else if(['hl','decay','iso','spinb'].includes(mode))color=edition.nubase+' — '+labels[12];
    else if(['dme','est','precb'].includes(mode))color=edition.ame+' — '+labels[12];
    else if(['rms','mu','qmom','e2p','be2','beta2e'].includes(mode))color=labels[13];
    else if(/^dame\d+$/.test(mode))color=labels[14]+' · '+edition.ame+' − AME'+(mode==='dame95'?'1995':'20'+mode.slice(-2));
    else if(mode==='mine')color=labels[15];
    else if(['beta2','dmod','dmodb'].includes(mode))color=(mode==='beta2'?labels[17]:labels[16]+' · '+edition.ame)+' · '+modelName+(modelReady?'':' ('+labels[11]+')');
    else color=src==='ame'?edition.ame+' — '+labels[18]:modelName+' — '+labels[17]+(modelReady?'':' ('+labels[11]+')');
    return {color,coverage:labels[src==='ame'?3:4],drip:src==='ame'?edition.ame:modelName};
  }
  function chartProvenance(){
    const node=root.querySelector('[data-nc-source-info]');
    const labels=sourceLabels;
    const mk=src==='ame'?modelKey():src;
    const modelName=MOD[mk]?.name||modelIndex?.[mk]?.name||(mk==='frdm2012'?'FRDM2012':mk||'—');
    const info=chartSourceInfo(mode,src,EDITION,modelName,!!MOD[mk],labels);
    const layered=theoryForeground();
    const massDerived=['me','be','bea','sn','s2n','sp','s2p','qbm','qec','qa','d2n','d2p','vpn','wig','d3n','d3p','d5n','d5p'].includes(mode)||Object.hasOwn(extraFilters,mode)||Object.hasOwn(reactionDefinitions,mode);
    if(layered&&massDerived)info.color=EDITION.ame+' + '+modelName;
    const layerCaptions={en:["Evaluated foreground; theory-only background","Theory-only opacity"],zh:["评价数据前景；仅理论核素背景","理论背景不透明度"],fi:["Arvioidut tiedot etualalla; teoriatausta","Teoriataustan peittävyys"],de:["Evaluierte Daten im Vordergrund; Theoriehintergrund","Theorie-Deckkraft"],ja:["評価データを前面、理論のみの核種を背景","理論背景の不透明度"],fr:["Données évaluées au premier plan ; fond théorique","Opacité du fond théorique"]};
    const layerLang=layerCaptions[(document.documentElement.lang||'en').split('-')[0]]||layerCaptions.en;
    const layerNote=layered?' | '+layerLang[0]+' · '+layerLang[1]+' '+Math.round(theoryOpacity()*100)+'%':'';

    const active=[...ovl?.querySelectorAll('input[data-drip]:checked,input[data-opt]:checked,input[data-path]:checked')||[]];
    const parts=[];
    for(const box of active){
      const d=box.dataset;
      if(d.drip){
        if(!dripOn())continue;
        const q=d.drip,name='S'+(q.startsWith('s2')?'₂':'')+(q.endsWith('n')?'ₙ':'ₚ');
        const n=chartReady&&(src==='ame'||MOD[src])?dripLine(q).length:null;
        parts.push(name+' = 0: '+(n==null?'…':n+' '+labels[9])+(n===0?' ('+labels[10]+')':''));
      }else if(d.opt){parts.push(d.opt==='nz'?'N = Z':T.magic_lines);}
      else if(d.path){parts.push(labels[d.path==='r'?7:8]);}
    }
    if(mode==='year'&&EDITION.year==='2026')parts.push('NUBASE2020: '+rows.filter(r=>discoveryYear(r)!=null).length+' / '+rows.length+'; '+yearStatus);
    if(officialPrecision())parts.push((CL.parseEdges(classText).join(', ')===figureEdges?'NUBASE2026 Fig. 1':'Custom edges based on NUBASE2026 Fig. 1')+' · DOI 10.1088/1674-1137/aebced');
    const overlayText=parts.join(' · ');
    const gateNote=nzGate.enabled?' | N '+(nzGate.nMin??'…')+'–'+(nzGate.nMax??'…')+' · Z '+(nzGate.zMin??'…')+'–'+(nzGate.zMax??'…'):'';
    const layerVisibility=' | '+(root.querySelector('[name=nc-empty-lattice]')?.checked&&!root.querySelector('[name=nc-empty-lattice]')?.disabled?'Unlisted lattice outlines · ':'')+(mode==='mine'?'Mass background '+(backgroundOn()?'on':'off')+' · ':'')+'No-value boxes '+(missingOn()?'on':'off')+' · Drips '+(dripOn()?'enabled':'hidden');
    if(node){const coverage=info.coverage+' ('+rows.length+(src==='ame'?'':' + '+extraRows.length+' *')+')';const next=labels[1]+': '+info.color+' | '+labels[2]+': '+coverage+' | '+labels[5]+': '+info.drip+(overlayText?' | '+overlayText:'')+layerNote+gateNote+layerVisibility;if(node.textContent!==next)node.textContent=next;}
    const massNote=['precb','dme','me'].includes(mode)?' | '+EDITION.ame+' · '+(DISPLAY.show?(DISPLAY.notation==='parentheses'?T.mine_parentheses:T.mine_plusminus):T.mine_show_uncertainty+' = off')+' · # = extrapolated':'';
    return labels[1]+': '+info.color+' | '+labels[5]+': '+info.drip+(overlayText?' | '+overlayText:'')+massNote+layerNote+gateNote+layerVisibility;
  }


  // Mass precision is a numerical uncertainty, not a categorical decay mode.
  const figureEdges="1, 2, 4, 12, 60, 200";
  const figureNote=()=>{
    const edited=CL.parseEdges(classText).join(", ")!==figureEdges;
    const lang=document.documentElement.lang.split("-")[0];
    const label=({en:["Editable","Custom edges"],zh:["可编辑","自定义边界"],fi:["Muokattava","Omat luokkarajat"],de:["Bearbeitbar","Eigene Grenzen"],fr:["Modifiable","Seuils personnalisés"],ja:["編集可能","カスタム境界"]}[lang]||["Editable","Custom edges"])[Number(edited)];
    return label+" · NUBASE2026 Fig. 1 · keV · [a, b)";
  };
  function officialPrecision(){return mode==='precb'&&classOn&&classMethod==='nubase26';}
  function precisionIndex(v,edges,official=false){
    if(!official)return CL.classIndex(v,edges);
    let i=0;while(i<edges.length&&v>=edges[i])i++;return i;
  }
  function precisionLabels(edges,format,official=false){
    if(!official)return CL.classLabels(edges,format);
    return ['< '+format(edges[0]),...edges.slice(1).map((e,i)=>format(edges[i])+' ≤ u < '+format(e)),'≥ '+format(edges.at(-1))];
  }
  function precisionStatus(r){
    if(r.mo||r.massUnavailable||!Number.isFinite(r[3]))return 'none';
    if(r[5]||r[13])return 'extrap';
    if(!Number.isFinite(r[4])||r[4]<0)return 'none';
    return null;
  }
  function precisionSpecialItems(){
    return [{key:'extrap',c:officialPrecision()?'#ff0000':'#d946ef',l:T.precision_extrap||T.extrap},{key:'none',c:emptyColour,l:T.lg_unknown}];
  }
  const extraRamps={"cividis":["#00224e","#434e6c","#7d7c78","#bcae6c","#fee838"],"inferno":["#000004","#57106e","#bc3754","#f98e09","#fcffa4"],"ocean":["#f7fcfd","#ccece6","#66c2a4","#238b8d","#084081"],"blues":["#f7fbff","#c6dbef","#6baed6","#2171b5","#08306b"],"amber":["#ffffe5","#fee391","#fec44f","#d95f0e","#662506"],"graphite":["#ffffff","#c7c7c7","#888888","#454545","#111111"],"navy-rust":["#144778","#2885b4","#badcea","#f3f2ed","#f5c99e","#df693f","#90233a"],"teal-clay":["#014636","#35978f","#f5f5f5","#df915d","#8c2d04"],"purple-green":["#40004b","#9970ab","#f7f7f7","#5aae61","#00441b"],"blue-red":["#053061","#4393c3","#f7f7f7","#d6604d","#67001f"],"violet-gold":["#542788","#998ec3","#f7f7f7","#f1a340","#b35806"],"indigo-lime":["#281151","#443983","#21918c","#5ec962","#e6f598"],"plasma":["#0d0887","#7e03a8","#cc4778","#f89540","#f0f921"],"viridis":["#440154","#3b528b","#21918c","#5ec962","#fde725"],"magma":["#000004","#51127c","#b73779","#fc8961","#fcfdbf"],"coolwarm":["#3b4cc0","#8db0fe","#dddddd","#f4987a","#b40426"],"plasma-reverse":["#f0f921","#f89540","#cc4778","#7e03a8","#0d0887"],"viridis-reverse":["#fde725","#5ec962","#21918c","#3b528b","#440154"],"cividis-reverse":["#fee838","#bcae6c","#7d7c78","#434e6c","#00224e"],"graphite-reverse":["#111111","#454545","#888888","#c7c7c7","#ffffff"],"navy-rust-reverse":["#90233a","#df693f","#f5c99e","#f3f2ed","#badcea","#2885b4","#144778"],"teal-clay-reverse":["#8c2d04","#df915d","#f5f5f5","#35978f","#014636"],"blue-red-reverse":["#67001f","#d6604d","#f7f7f7","#4393c3","#053061"],"purple-green-reverse":["#00441b","#5aae61","#f7f7f7","#9970ab","#40004b"]};
  function rampColour(name,t){
    const c=extraRamps[name],v=Math.max(0,Math.min(1,t))*(c.length-1),i=Math.min(c.length-2,Math.floor(v));
    return '#'+[1,3,5].map(k=>Math.round(parseInt(c[i].slice(k,k+2),16)*(1-v+i)+parseInt(c[i+1].slice(k,k+2),16)*(v-i)).toString(16).padStart(2,'0')).join('');
  }
  function precisionClassColour(m,v,index){
    const bd=bounds(m),clipped=Math.max(bd.lo,Math.min(bd.hi,v));
    if(classOn&&classState&&classState.mode===mode&&classState.edges.length){
      // Manual class edges define membership, including the open-ended last
      // class. Only an explicitly enabled manual range may clip its colour.
      const i=index??precisionIndex(v,classState.edges,officialPrecision());
      if(officialPrecision()&&classState.edges.length===6)return ['#000000','#800080','#0000ff','#008000','#ffff00','#ffa500','#a00020'][i];
      const effective=manualRange?CL.classIndex(classState.centres[i],classState.edges):i;
      const t=effective/classState.edges.length;
      return Object.hasOwn(extraRamps,classScheme)&&classScheme!=='viridis'?rampColour(classScheme,t):classScheme==='viridis'?CL.viridis(t):ramp(t);
    }
    const t=(clipped-bd.lo)/(bd.hi-bd.lo);
    return ramp(t);
  }
  function colour(r) {
    const m=MODES[mode];
    if(mode==='hl'){
      if(r[6]===99)return '#111827';
      if(r[6]<=-98)return '#e2e8f0';
    }
    if(m.precision){const status=precisionStatus(r);if(status)return status==='extrap'?(officialPrecision()?'#ff0000':'#d946ef'):emptyColour;}
    if(m.f)return m.f(r);
    if(mode==='mine'&&USER.scale==='log'&&USER.map.has(key(r[0],r[1]))&&USER.map.get(key(r[0],r[1]))<=0)return '#9ca3af';
    let v = m.v(r); if (!Number.isFinite(v)) return emptyColour;
    if(m.precision)return precisionClassColour(m,v);
    if (classOn && classState && classState.mode === mode) v = classState.centres[CL.classIndex(v, classState.edges)];
    return colourOfValue(m, v);
  }
  function colourOfValue(m, v) {
    if(m.precision)return precisionClassColour(m,v);
    const bd = bounds(m), x = (v - bd.lo) / (bd.hi - bd.lo), zero = (0 - bd.lo) / (bd.hi - bd.lo);
    if(classOn&&!m.div&&classScheme!=="viridis"&&Object.hasOwn(extraRamps,classScheme))return rampColour(classScheme,x);
    if (m.div) { const t = Math.max(0, Math.min(1, x)), a = t < zero ? (zero > 0 ? (zero - t) / zero : 0) : (zero < 1 ? (t - zero) / (1 - zero) : 0); return t < zero ? `hsl(220,80%,${96 - 50 * Math.min(1, a)}%)` : `hsl(0,80%,${96 - 50 * Math.min(1, a)}%)`; }
    return classOn && classScheme === "viridis" ? CL.viridis(x) : ramp(x);
  }
  function colourGradient(m) {
    const bd = bounds(m), steps = Array.from({ length: 17 }, (_, i) => i / 16);
    if (m.div && bd.lo < 0 && bd.hi > 0) steps.push(-bd.lo / (bd.hi - bd.lo));
    return 'linear-gradient(90deg,' + [...new Set(steps)].sort((a,b) => a-b).map(t => colourOfValue(m, bd.lo + (bd.hi - bd.lo) * t) + ' ' + (100*t) + '%').join(',') + ')';
  }
  function drawLegend() {
    const m = MODES[mode];
    if (mode === "decay") legend.innerHTML = [["stable", T.stable], ["bm", "β⁻"], ["bp", "β⁺/EC"], ["a", "α"], ["sf", "SF"], ["p", "p"], ["n", "n"], ["it", "IT"], ["punst", T.punst]].map(([k, l]) => `<span><i style="background:${DC[k]}"></i>${l}</span>`).join("");
    else if (mode === "est") legend.innerHTML = `<span><i style="background:#0ea5e9"></i>${T.measured}</span><span><i style="background:#f59e0b"></i>${T.extrap}</span>`;
    else if (mode === "iso") legend.innerHTML = [0, 1, 2, 3].map(n => `<span><i style="background:${["#e5e7eb", "#a78bfa", "#7c3aed", "#4c1d95"][n]}"></i>${n}${n === 3 ? "+" : ""}</span>`).join("");
    else if (mode === "eo") legend.innerHTML = [["#0ea5e9", T.fl_ee], ["#f59e0b", T.fl_eo], ["#22c55e", T.fl_oe], ["#ef4444", T.fl_oo]].map(([c, l]) => `<span><i style="background:${c}"></i>${escape(l)}</span>`).join("");
    else if (m.bins) legend.innerHTML = legendItems([...m.bins.list, ...(m.bins.none ? [m.bins.none] : [])].map(([c, l], i) => ({ key: i === m.bins.list.length ? "none" : i, c, l }))) + (m.need && MOD[modelKey()] ? `<span class="nc-mnote">${escape(MOD[modelKey()].name)}</span>` : "");
    else if (classOn && m.v) legend.innerHTML = classLegend(m);
    else { const bd = bounds(m), numeric = !!m.v, lo = numeric ? rangeLabel(bd.lo) : m.range ? m.range[0] : m.rng ? m.rng[0] : m.lo, hi = numeric ? rangeLabel(bd.hi, true) : m.range ? m.range[1] : m.rng ? m.rng[1] : m.hi; legend.innerHTML = `<span>${lo}</span><span class="nc-ramp${m.div ? " nc-ramp-div" : ""}" style="background:${colourGradient(m)}"></span><span>${hi}</span>` + (m.need ? `<span class="nc-mnote">${MOD[modelKey()] ? MOD[modelKey()].name : ""}</span>` : ""); }
    if(m.precision&&!classOn)legend.innerHTML+=precisionSpecialItems().map(it=>`<span><i style="background:${it.c}"></i>${escape(it.l)}</span>`).join('');
    if(mode==='hl')legend.innerHTML+=`<span><i style="background:#111827"></i>${escape(T.stable)}</span><span><i style="background:#e2e8f0"></i>${escape(T.lg_nodata)}</span>`;
    if(mode==='mine'&&USER.typed){if(USER.scale==='log')legend.innerHTML+='<span><i style="background:#9ca3af"></i>'+escape(USER.words[5]||'Nonpositive (log excluded)')+'</span>';if(USER.isomers.size)legend.innerHTML+='<span>☆ '+escape(USER.words[3]||'Imported isomer record')+'</span>';if(USER.resolved?.size){const l=(document.documentElement?.lang||'en').split('-')[0];const w=({zh:'综述中报告的长寿命态/同核异能态分辨',fr:'État de longue durée ou isomère résolu (couverture)',fi:'Pitkäikäinen tila tai isomeeri erotettu (kattavuus)',de:'Aufgelöster langlebiger Zustand/Isomer (Abdeckung)',ja:'長寿命状態・異性体の分離（測定範囲）'})[l]||'Reported long-lived state / isomer resolved (coverage)';legend.innerHTML+='<span>☆ '+escape(w)+'</span>';}}
     drawStats();
  }

  /* ---------- drawing (any context / scale, for high-res export) ---------- */
  function geometrySegments(v,Wd,Hd,magic,showMagic,showNZ){
    const s=v.s,x=N=>v.x+N*s,y=Z=>Hd-v.y-Z*s,lines=[];
    if(showMagic)for(const m of magic){
      lines.push([[x(m),0],[x(m),Hd]],[[x(m+1),0],[x(m+1),Hd]]);
      lines.push([[0,y(m)],[Wd,y(m)]],[[0,y(m+1)],[Wd,y(m+1)]]);
    }
    const end=Math.max(0,Math.ceil(Math.max((Wd-v.x)/s,(Hd-v.y)/s)));
    return {magic:lines,nz:showNZ?[[x(0),y(0)],[x(end),y(end)]]:null};
  }
  function drawGeometryOverlays(c,v,Wd,Hd,sc){
    const on=n=>!!ovl?.querySelector('[data-opt='+n+']')?.checked;
    const seg=geometrySegments(v,Wd,Hd,MAGIC,on('magic'),on('nz'));
    c.save();c.globalAlpha=1;
    const line=pts=>{c.moveTo(...pts[0]);c.lineTo(...pts[1]);};
    c.lineWidth=Math.max(.65*sc,.65*lineWidth()*sc);
    c.strokeStyle='rgba(105,105,145,.75)';c.setLineDash([]);c.beginPath();
    for(const pts of seg.magic)line(pts);c.stroke();
    if(seg.nz){c.strokeStyle='#8e4ec6';c.lineWidth=Math.max(sc,lineWidth()*sc);c.setLineDash([5*sc,5*sc]);c.beginPath();line(seg.nz);c.stroke();}
    c.restore();
  }
  // Adaptive labels use the selected colour quantity, never a hidden mass source.
  function cellLabelPlan(size,style,identity,halfLife,property){
    if(size<14)return [];
    if(style==='identity'||size<30)return [{text:identity,y:.50,size:Math.min(16,size*.29),bold:true}];
    const lines=[{text:identity,y:.30,size:Math.min(19,size*.30),bold:true}];
    if(halfLife)lines.push({text:halfLife,y:.65,size:Math.min(12,size*.22)});
    if(style==='adaptive'&&size>=52&&property){
      lines[0].y=.23;
      if(halfLife)lines[1].y=.49;
      lines.push({text:property,y:halfLife?.77:.66,size:Math.min(13,size*.19)});
    }
    return lines;
  }
  function formatCellValue(v,unit,logarithmic=false){
    if(!Number.isFinite(v))return '';
    const x=logarithmic?10**v:v;
    if(!Number.isFinite(x))return '';
    return Number(x.toPrecision(4)).toString()+(unit?' '+unit:'');
  }
  function decimalPlaces(v){
    const [digits,exp='0']=String(v).toLowerCase().split('e');
    return Math.max(0,(digits.split('.')[1]||'').length-Number(exp));
  }
  function formatMassCell(value,source=''){
    if(!value||!Number.isFinite(value.v))return '';
    const e=value.e,hasSigma=Number.isFinite(e)&&e>=0;
    const d=Math.min(12,Math.max(decimalPlaces(value.v),hasSigma?decimalPlaces(e):0));
    const mass=value.v.toFixed(d)+(value.est?'#':'');
    if(typeof formatGlobalPair==='function')return formatGlobalPair([String(value.v)+(value.est?'#':''),hasSigma?String(e)+(value.sigmaEst?'#':''):'?'])+' keV'+(source?' '+source:'');
    const sigma=hasSigma?(e*10**d).toFixed(0)+(value.sigmaEst?'#':''):'?';
    return mass+'('+sigma+') keV'+(source?' '+source:'');
  }
  function importedText(row,cell=false,sourceUnits=false){
    const userScenarioLabel=({zh:'用户假设（非实测）',fi:'Hypoteesi (ei mitattu)',de:'Hypothese (nicht gemessen)',ja:'仮定値（未測定）',fr:'Hypothèse (non mesurée)'})[String(document.documentElement?.lang||'en').split('-')[0]]||'User-defined (not measured)';
    return window.ZGChartTypedData.formatMeasurement(sourceUnits?row.inputValue:row.value,sourceUnits?row.inputSigma:row.sigma,{show:USER.showUncertainty!==false,notation:USER.uncertaintyNotation,compact:false,estimated:row.estimated,sigmaEstimated:row.sigmaEstimated,unit:sourceUnits?row.inputUnit:row.unit,cell})+(row.hypothetical?(cell?' [U]':' · '+userScenarioLabel+(row.evaluatedValueRaw?' · '+({zh:'2026 基准值：',fi:'Vertailuarvo 2026: ',de:'Referenzwert 2026: ',ja:'2026 年の基準値：',fr:'Valeur de référence 2026 : '}[(globalThis.document?.documentElement?.lang||'en').slice(0,2)]||'2026 baseline: ')+row.evaluatedValueRaw+(USER.showUncertainty!==false?' ± '+row.evaluatedSigmaRaw:'')+' '+row.inputUnit:'')):'');
  }
  function cellProperty(r){
    const m=MODES[mode];
    if(mode==='decay')return r.mo?'':({'bm':'β⁻','bp':'β⁺/EC','a':'α','sf':'SF','p':'p','n':'n','it':'IT'})[decayClass(r)]||'';
    if(mode==='hl')return '';
    if(['precb','dme','me'].includes(mode)){
      // Precision stays evaluated. Mass-excess text matches the selected color surface.
      const surfaceName=mode==='me'?chartMassSource(r):'ame';
      const ref=surfaceName==='ame'?get(r[0],r[1]):getM(surfaceName,r[0],r[1]);
      const official=surfaceName==='ame'&&typeof officialDisplayPair==='function'?officialDisplayPair(r,'me'):null;
      if(official)return formatGlobalPair(official)+' keV';
      return formatMassCell(ref,surfaceName==='ame'?(ref?.source?.startsWith('NUBASE')?EDITION.nubase:''):(MOD[surfaceName]?.name||surfaceName));
    }
    if(typeof officialDisplayPair==='function'&&src==='ame'&&['bea','qbm','qec'].includes(mode)){
      const p=officialDisplayPair(r,mode,-3);if(p)return formatGlobalPair(p)+' '+m.u;
    }
    if(mode==='mine'){const u=USER.selectedByCoordinate?.get(key(r[0],r[1]));return u?importedText(u,true):'';}
    if(m.v)return formatCellValue(m.v(r),m.rng?rngUnit(m):m.u||'',!!m.rng);
    if(mode==='iso')return r.mo?'':String(r[11].length)+' IT';
    if(mode==='spinb')return r.mo?'':r[8]||'';
    return '';
  }
  function paintCellLabel(c,text,x,y,size,sc,bold,cellLabelWidth){
    c.font=(bold?'600 ':'')+(size*sc)+'px system-ui';
    const width=c.measureText(text).width,maxWidth=Math.max(1,cellLabelWidth*sc);
    if(width>maxWidth)c.font=(bold?'600 ':'')+(size*sc*maxWidth/width)+'px system-ui';
    c.fillText(text,x,y);
  }
  function chartAxisTicks(v,width,height){
    const step=[1,2,5,10,20,50,100,200,500,1000].find(k=>k*v.s>=42)||1000;
    const axis=(offset,extent)=>{
      const lo=Math.max(0,Math.ceil((-offset/v.s-.5)/step)*step),hi=Math.floor(((extent-offset)/v.s-.5)/step)*step;
      const out=[];for(let n=lo;n<=hi;n+=step)out.push(n);return out;
    };
    return {n:axis(v.x,width),z:axis(v.y,height)};
  }
  function drawChartAxes(c,v,width,height,sc){
    if(!root.querySelector('[name=nc-axis-scale]')?.checked)return;
    const ticks=chartAxisTicks({s:v.s/sc,x:v.x/sc,y:v.y/sc},width/sc,height/sc);
    // Integers only: a short horizontal tick next to Z reads as a minus sign.
    // Keep each number centred on the corresponding nuclide row/column.
    // The left column is right-aligned for one-, two- and three-digit Z.
    const ts=sc*(typeof chartTextScale==='function'?chartTextScale(width/sc):1);
    c.save();c.globalAlpha=1;c.font=(12*ts)+'px system-ui';c.fillStyle=sc>1?'#222':ink;
    const tickInk=c.fillStyle;
    c.fillStyle=sc>1?'rgba(255,255,255,.94)':(typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.classList.contains('dark')?'#121926':'#fff');
    c.globalAlpha=1;c.fillRect?.(0,height-22*ts,width,22*ts);c.fillRect?.(0,0,33*ts,height-22*ts);
    c.globalAlpha=1;c.fillStyle=sc>1||c.fillStyle==='#ffffff'?'#222':tickInk;
    c.textAlign='center';c.textBaseline='bottom';
    for(const n of ticks.n){const x=v.x+(n+.5)*v.s;if(x<42*ts||x>width-48*ts)continue;
      c.fillText(String(n),x,height-5*ts);}
    c.textAlign='right';c.textBaseline='middle';
    for(const z of ticks.z){const y=height-v.y-(z+.5)*v.s;if(y<24*ts||y>height-28*ts)continue;
      c.fillText(String(z),28*ts,y);}
    c.restore();
  }
  const conLegendModes=['row','column','inside-row','inside-column','hidden'];
  const conStyles=['triangle','count','boxes','both'],conFields=['both','energy','life'];
  const conWords=({
    en:['Legend','Row','Column','Inside row · drag','Inside column · drag','Hidden','Reset legend position','Isomer style','Upper-right triangle','Count','State boxes','Triangle + boxes','Isomer contents','Eₓ + T½','Eₓ only','T½ only','Eₓ (keV) · T½ (original units) · g: ground state · # extrapolated · ? unknown/questioned','Zoom in for state boxes.','Reset class selection'],
    zh:['图例','横排','竖排','图内横排（拖动）','图内竖排（拖动）','隐藏','重置图例位置','同核异能态样式','右上角三角形','数量','核态小框','三角形＋小框','核态显示内容','Eₓ＋T½','仅 Eₓ','仅 T½','Eₓ (keV) · T½ (原始单位) · g: 基态 · # 外推 · ? 未知/存疑','放大后显示核态小框。','清除颜色分类筛选'],
    fi:['Selite','Rivi','Sarake','Kuvassa rivi · vedä','Kuvassa sarake · vedä','Piilota','Palauta selitteen sijainti','Isomeerien tyyli','Oikean yläkulman kolmio','Lukumäärä','Tilalaatikot','Kolmio + laatikot','Isomeerien tiedot','Eₓ + T½','Vain Eₓ','Vain T½','Eₓ (keV) · T½ (alkuperäinen yksikkö) · g: perustila · # ekstrapoloitu · ? tuntematon/epävarma','Suurenna tilalaatikoita varten.','Poista luokkasuodatus'],
    de:['Legende','Zeile','Spalte','Im Bild: Zeile · ziehen','Im Bild: Spalte · ziehen','Ausgeblendet','Legendenposition zurücksetzen','Isomerstil','Dreieck oben rechts','Anzahl','Zustandsfelder','Dreieck + Felder','Isomerdaten','Eₓ + T½','Nur Eₓ','Nur T½','Eₓ (keV) · T½ (Originaleinheit) · g: Grundzustand · # extrapoliert · ? unbekannt/fraglich','Für Zustandsfelder vergrößern.','Klassenfilter zurücksetzen'],
    ja:['凡例','横並び','縦並び','図内横並び・ドラッグ','図内縦並び・ドラッグ','非表示','凡例位置をリセット','異性体の表示','右上三角形','個数','核状態ボックス','三角形＋ボックス','異性体の項目','Eₓ + T½','Eₓ のみ','T½ のみ','Eₓ (keV) · T½ (原単位) · g: 基底状態 · # 外挿 · ? 不明/疑問','拡大して核状態を表示。','クラス絞り込みを解除'],
    fr:['Légende','Ligne','Colonne','Dans la figure : ligne · glisser','Dans la figure : colonne · glisser','Masquer','Réinitialiser la position','Style des isomères','Triangle en haut à droite','Nombre','Cases des états','Triangle + cases','Données des isomères','Eₓ + T½','Eₓ seul','T½ seul','Eₓ (keV) · T½ (unité originale) · g : état fondamental · # extrapolé · ? inconnu/incertain','Agrandir pour afficher les cases.','Réinitialiser le filtre de classes']
  })[(document.documentElement.lang||'en').split('-')[0]]||['Legend','Row','Column','Inside row · drag','Inside column · drag','Hidden','Reset legend position','Isomer style','Upper-right triangle','Count','State boxes','Triangle + boxes','Isomer contents','Eₓ + T½','Eₓ only','T½ only','Eₓ (keV) · T½ (original units) · g: ground state · # extrapolated · ? unknown/questioned','Zoom in for state boxes.','Reset class selection'];
  const conDefaultPosition={x:.55,y:.08},conClamp=v=>Math.max(0,Math.min(1,v));
  const conStorageKey='zg-con-presentation-v2';
  let conSaved={};try{const p=JSON.parse(localStorage.getItem(conStorageKey)||'{}');if(p&&typeof p==='object')conSaved=p;}catch(_){}
  let conLegendMode=conLegendModes.includes(conSaved.legend)?conSaved.legend:'row',
    conLastLegend=conLegendModes.slice(0,-1).includes(conSaved.lastLegend)?conSaved.lastLegend:'row',
    conLegendPosition={x:Number.isFinite(conSaved.x)?conClamp(conSaved.x):conDefaultPosition.x,y:Number.isFinite(conSaved.y)?conClamp(conSaved.y):conDefaultPosition.y},
    conLegendRect=null,conLegendDrag=null,conIsomerStyle=conStyles.includes(conSaved.style)?conSaved.style:'boxes',
    conIsomerFields=conFields.includes(conSaved.fields)?conSaved.fields:'both';
  if(conSaved.boxVersion!==1)conIsomerStyle="boxes";
  if(conSaved.boxVersion===1&&typeof conSaved.isomers==='boolean')isoMark=conSaved.isomers;
  function conSave(){try{localStorage.setItem(conStorageKey,JSON.stringify({boxVersion:1,legend:conLegendMode,lastLegend:conLastLegend,x:conLegendPosition.x,y:conLegendPosition.y,style:conIsomerStyle,fields:conIsomerFields,isomers:isoMark}));}catch(_){}}
  function conUnit(m){return mode==='mine'&&USER.typed?(USER.scale==='log'?'log₁₀('+USER.typed.unit+')':USER.typed.unit):m.rng?'log₁₀('+rngUnit(m)+')':m.u||'';}
  function unitCaption(label,unit,square=false){
    let name=String(label??'').trim();
    const u=String(unit||'').trim();
    if(!u)return name;
    const raw=u.match(/^log₁₀\s*\((.+)\)$/)?.[1]||u;
    for(const part of new Set([u,raw])){
      for(;;){
        const suffix=['('+part+')','['+part+']','（'+part+'）',' '+part].find(x=>name.endsWith(x));
        if(!suffix)break;
        name=name.slice(0,-suffix.length).trimEnd();
      }
    }
    if(name.includes('('+raw+',')||name.includes('（'+raw+'，'))return name;
    return name+(square?' ['+u+']':' ('+u+')');
  }
  function conLegendHeader(){const m=MODES[mode],u=m.rng&&classOn&&classState?.mode===mode?rngUnit(m):conUnit(m);return unitCaption(mode==='mine'&&USER.typed?USER.typed.label||T.m_mine:m.label,u);}
  function syncConLegend(){let title=legend.querySelector('.nc-con-title');if(!title){title=document.createElement('span');title.className='nc-con-title';title.style.fontWeight='600';legend.prepend(title);}title.classList.toggle('nc-mine-unit-legend',mode==='mine'&&!!USER.typed);const label=conLegendHeader();if(title.textContent!==label)title.textContent=label;}
  function conHalfLife(state,fallback=''){
    const q=state?.half_life;
    if(!q)return String(fallback||'?');
    if(q.status==='stable'||[q.raw,q.qualifier,q.unit].some(v=>/^(stable|stbl)$/i.test(String(v||'').trim())))return T.stable;
    if(q.qualifier&&!String(q.raw||'').includes(q.qualifier))return String(fallback||q.qualifier+(Number.isFinite(q.value)?String(q.value):'')+(q.unit?' '+q.unit:''));
    const value=sourceQuantityText(q,unknown);
    if(value==='—'||value==='?')return String(fallback||'?');
    return value+(q.unit?' '+({us:'µs',m:'min'}[q.unit]||q.unit):'');
  }
  function conIsomerLines(r){
    const rows=r[11].map(i=>{
      const state=catalog?.states.get(i[7]),label=String(i[0])+(state?.existence==='questioned'?'?':'');
      const ex=String(isomerExcitationText(i,state,unknown)).replace(/\s*keV\s*$/i,'')+' keV',life=conHalfLife(state,i[2]);
      return conIsomerFields==='energy'?[label+': '+ex]:conIsomerFields==='life'?[label+': '+life]:[label+': '+ex,'T½ '+life];
    });

    return rows;
  }
  function conBoxLayout(r,size){
    if(!isoMark||size<42||!r[11].length||!['boxes','both'].includes(conIsomerStyle))return null;
    const rows=conIsomerLines(r),lines=rows.reduce((n,a)=>n+a.length,0);
    const line=Math.min(18,(size-(size>=150?58:36))/lines);
    if(size<42||line<7.5)return null;
    return {rows,line,header:Math.max(14,size-lines*line-2)};
  }
  function paintConIsomers(c,r,x,y,s,sc,layout=conBoxLayout(r,s/sc)){
    if(!isoMark||!r[11].length||s<5*sc)return;
    const t=Math.min(s*.38,9*sc),right=x+s-sc;
    c.save();c.fillStyle='#7c3aed';
    if(conIsomerStyle==='triangle'||conIsomerStyle==='both'||(conIsomerStyle==='count'?s<24*sc:!layout)){
      c.beginPath();c.moveTo(right-t,y);c.lineTo(right,y);c.lineTo(right,y+t);c.closePath();c.fill();
    }
    if((conIsomerStyle==='count'||(!layout&&conIsomerStyle==='boxes'))&&s>=24*sc){c.fillRect(right-t*1.6,y,t*1.6,t*1.3);c.fillStyle='#fff';c.font=t+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(r[11].length),right-t*.8,y+t*.65);}
    if(layout){
      const h=layout.line*sc, font=Math.min(12*sc,h*.80);
      c.font=font+'px system-ui';c.textAlign='center';c.textBaseline='middle';
      let yy=y+s-sc-layout.rows.reduce((n,a)=>n+a.length,0)*h;
      for(const [idx,entries] of layout.rows.entries()){
        const w=s-2*sc,id=r[11][idx][7];
        if(c===g)conHits.push({r,id,x:right-w,y:yy,w,h:h*entries.length});
        c.fillStyle=selectedState===id?'#e1ccff':idx%2?'#f1ecff':'#fff';c.fillRect(right-w,yy,w,h*entries.length);
        c.strokeStyle='#7c3aed';c.lineWidth=.6*sc;c.strokeRect(right-w,yy,w,h*entries.length);
        c.fillStyle='#4c1d95';c.textBaseline='alphabetic';
        entries.forEach((v,j)=>{
          const metrics=c.measureText(v),offset=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
          c.fillText(v,right-w/2,yy+(j+.5)*h+offset,Math.max(1,w-6*sc));
        });
        yy+=h*entries.length;
      }
    }
    c.restore();
  }
  function quantityText(c,label,x,y,max){
    if(!label.includes('R(N)')){if(max==null)c.fillText(label,x,y);else c.fillText(label,x,y,max);return;}
    const font=c.font,size=Number(font.match(/([.0-9]+)px/)?.[1]||12),small=font.replace(/[.0-9]+px/,size*.68+'px');
    c.save();
    const parts=[];let width=0,start=0;
    function add(text,f,dy){
      c.font=f;parts.push([text,f,width,size*dy]);return c.measureText(text).width;
    }
    for(const token of label.matchAll(/(?:\(−1\)ᴺ )?R\(N\)/g)){
      width+=add(label.slice(start,token.index),font,0);
      width+=add('R',font,0);
      const sub=add('N',small,.25),sup=token[0].startsWith('(')?add('OES',small,-.47):0;
      width+=Math.max(sub,sup);start=token.index+token[0].length;
    }
    width+=add(label.slice(start),font,0);
    c.translate(x,y);if(max&&width>max)c.scale(max/width,1);
    const left=c.textAlign==='center'?-width/2:c.textAlign==='right'?-width:0;c.textAlign='left';
    for(const [text,f,dx,dy] of parts){c.font=f;c.fillText(text,left+dx,dy);}
    c.restore();
  }
  function paintConLegend(c,w,h,sc){
    if(!conLegendMode.startsWith('inside')||!window.ZGChartExport||(c!==g&&root.querySelector('[name=nc-export-colorbar]')?.checked===false)){if(c===g)conLegendRect=null;return;}
    const k=exportColorKey(),column=conLegendMode==='inside-column',ts=sc*(typeof chartTextScale==='function'?chartTextScale(w/sc):1),pad=8*ts;
    c.save();c.font=11*ts+'px system-ui';c.textBaseline='middle';c.textAlign='left';
    const items=(k.items||[]).map(([color,label,meta])=>({color,label:String(label),key:meta?.classKey}));
    const header=conLegendHeader();
    const notes=[];
    const inner=Math.max(1,Math.min(w-2*pad,column?Math.max(145*ts,...items.map(i=>c.measureText(i.label).width+24*ts),c.measureText(header).width,c.measureText(notes[0]||'').width):Math.max(220*ts,Math.min(w*.75,620*ts))));
    const lines=[];let line=[],used=0;
    const useColumn=column&&(items.length+4)*17*ts<h*.94;
    for(const i of items){const iw=Math.min(inner,c.measureText(i.label).width+24*ts);if(line.length&&(useColumn||used+iw>inner)){lines.push(line);line=[];used=0;}line.push({...i,width:iw});used+=iw;}if(line.length)lines.push(line);
    const bar=k.bar,row=Math.max(9*ts,Math.min(17*ts,(h-2*pad)/Math.max(1,1+lines.length+notes.length+(bar?2:0)))),boxW=Math.min(w,inner+2*pad),boxH=Math.min(h,2*pad+row*(1+lines.length+notes.length+(bar?2:0)));c.font=Math.min(11*ts,row*.72)+'px system-ui';
    const x=Math.max(0,Math.min(w-boxW,conLegendPosition.x*w)),y=Math.max(0,Math.min(h-boxH,conLegendPosition.y*h));
    c.beginPath();c.rect(x,y,boxW,boxH);c.clip();c.fillStyle='rgba(255,255,255,.96)';c.fillRect(x,y,boxW,boxH);c.strokeStyle='#64748b';c.strokeRect(x+.5*ts,y+.5*ts,boxW-sc,boxH-sc);
    let yy=y+pad+row/2;c.fillStyle='#111827';quantityText(c,header,x+pad,yy,inner);yy+=row;
    if(bar){const grad=c.createLinearGradient(x+pad,0,x+pad+inner,0);for(const [f,col] of bar.stops)grad.addColorStop(f,col);c.fillStyle=grad;c.fillRect(x+pad,yy-row/2,inner,row*.6);yy+=row;c.fillStyle='#111827';c.fillText(bar.low+' – '+bar.high,x+pad,yy,inner);yy+=row;}
    const hits=[];for(const line of lines){let xx=x+pad;for(const i of line){c.fillStyle=i.color;c.fillRect(xx,yy-Math.min(5*ts,row*.3),Math.min(10*ts,row*.6),Math.min(10*ts,row*.6));c.fillStyle='#111827';c.fillText(i.label,xx+14*ts,yy,Math.max(1,i.width-15*ts));if(i.key!=null){hits.push({key:i.key,x:xx,y:yy-row/2,w:i.width,h:row});const selected=activeIso();if(selected?.has(['none','extrap'].includes(i.key)?i.key:Number(i.key))){c.strokeStyle='#111827';c.strokeRect(xx,yy-row/2,i.width,row);}}xx+=i.width;}yy+=row;}
    for(const note of notes){c.fillStyle='#4c1d95';c.fillText(note,x+pad,yy,inner);yy+=row;}
    c.restore();if(c===g)conLegendRect={x,y,w:boxW,h:boxH,hits};
  }
  const conHits=[];
  function draw(c = g, Wd = cv._cw, Hd = cv._ch, sc = 1, single = null) {
    if(c===g){conHits.length=0;autoFitBox.checked=chartFitted;}
    if (c === g) {g.setTransform(cv.width / cv._cw, 0, 0, cv.height / cv._ch, 0, 0);syncConLegend();}
    const v = single ? {s:Wd,x:-single[1]*Wd,y:-single[0]*Hd} :
      { s: view.s * sc, x: view.x * sc, y: view.y * sc }, s = v.s;
    const P = (Z, N) => [v.x + N * s, Hd - v.y - (Z + 1) * s];
    c.clearRect(0, 0, Wd, Hd);
    if (sc > 1) { c.fillStyle = "#ffffff"; c.fillRect(0, 0, Wd, Hd); }
    const mid = s >= 14 * sc, iso = activeIso(), dimExcluded=root.querySelector("[name=nc-dim-excluded]")?.checked===true;
    c.textAlign = "center"; c.textBaseline = "middle";
    // Theoretical extension first; evaluated and user-marked cells above it.
    // The scientific paths and selection outlines are drawn last below.
    const foreground=theoryForeground(),opacity=theoryOpacity();
    const paintRows=single?[single]:(src==='ame'?rows:[...extraRows,...rows]).concat(ownOnlyRows());
    const background=backgroundOn(),showMissing=missingOn();
    const counts={cells:0,imported:0,background:0,missing:0,importOnly:0,lattice:0,isomerMarkers:0,isomerStates:0};let selectedIsomerLines=[];
    const latticeControl=root.querySelector('[name=nc-empty-lattice]'),latticeOn=latticeControl?.checked===true&&!latticeControl.disabled;
    if(latticeOn&&!single){const lattice=CP.emptyLattice(nzGate,new Set(paintRows.map(r=>key(r[0],r[1]))));if(lattice){c.save();c.strokeStyle=emptyColour;c.globalAlpha=.6;c.lineWidth=Math.min(.65*sc,s*.15);for(const [z,n] of lattice){const [x,y]=P(z,n);if(x<-s||y<-s||x>Wd||y>Hd)continue;c.strokeRect(x,y,Math.max(0,s-sc),Math.max(0,s-sc));counts.lattice++;}c.restore();}}
    for (const r of paintRows) {
      if(!gateAllows(r[0],r[1]))continue;
      const [x, y] = P(r[0], r[1]);
      if (x < -s || y < -s || x > Wd || y > Hd) continue;
      const ok = pass(r) && (!iso || iso.has(classOf(r)));
      const hasImported=mode==='mine'&&USER.map.has(key(r[0],r[1]));
      const missing=mode==='mine'?!hasImported:chartCoverageClass(r)==='missing';
      if(!CP.chartCellVisible({inside:true,selected:ok,dim:dimExcluded,mine:mode==='mine',hasImported,missing,background,showMissing}))continue;
      counts.cells++;if(r.importOnly)counts.importOnly++;if(hasImported)counts.imported++;if(mode==='mine'&&!hasImported)counts.background++;if(missing)counts.missing++;
      c.globalAlpha = chartLayerAlpha(ok,!!r.mo&&!hasImported,foreground,opacity);
      const fill = r.mo && (mode === "decay" || MODES[mode].f) ? "#cbd5e1" : colour(r); c.fillStyle = fill; const gap=Math.min(sc,s*0.16); c.fillRect(x+gap/2,y+gap/2,s-gap,s-gap);
      if(r.importOnly&&s>=4*sc){c.strokeStyle=darkHex(fill)?'#ffffff':'#1f2937';c.lineWidth=Math.min(sc,s*.15);c.setLineDash([2*sc,2*sc]);c.strokeRect(x+.5*sc,y+.5*sc,Math.max(0,s-2*sc),Math.max(0,s-2*sc));c.setLineDash([]);}
      // Isomer annotations are painted after ordinary cell labels.
      if(mode==='mine'&&ok&&s>=6*sc&&(USER.isomers.has(key(r[0],r[1]))||USER.resolved?.has(key(r[0],r[1])))){c.save();c.font='bold '+Math.min(11*sc,s*.45)+'px system-ui';c.fillStyle='#111827';c.strokeStyle='#ffffff';c.lineWidth=1.3*sc;c.textAlign='right';c.textBaseline='top';c.strokeText('☆',x+s-sc,y+sc);c.fillText('☆',x+s-sc,y+sc);c.restore();}
      if(ok&&s>=10*sc&&measured?.marked(r[0],r[1])){c.strokeStyle="#a71984";c.lineWidth=2*sc;c.strokeRect(x+sc,y+sc,s-3*sc,s-3*sc);}
      const layout=ok?conBoxLayout(r,s/sc):null;
      if (mid && ok) {
        const dark = darkHex(fill)||(/^hsl\(/.test(fill)&&Number(fill.match(/,([\d.]+)%\)$/)?.[1])<48);
        c.fillStyle = foreground&&r.mo?(sc>1?"#222":ink):(dark ? "#fff" : "#111");
        const identity=sup(r[0]+r[1])+r[2]+(r[5]?"#":"")+(r.mo?"*":"")+(r.importOnly?"†":"")+(measured?.marked(r[0],r[1])?"★":"");
        const style=root.querySelector('[name=nc-cell-labels]')?.value||'adaptive';
        const halfLife=r.mo?'':r[7]==='stable'?T.stable:(r[7]||'');
        const property=style==='adaptive'&&s>=52*sc?cellProperty(r):'';
        if(layout){
          const massMode=['precb','dme','me'].includes(mode);
          const ground=massMode?property:'';
          const header=layout.header;
          paintCellLabel(c,identity,x+s/2,y+header*sc*(ground?.22:.35),Math.min(16,header*.32),sc,true,s/sc*.84);
          if(ground)paintCellLabel(c,'ME: '+ground,x+s/2,y+header*sc*.54,Math.min(13,header*.255),sc,false,s/sc*.94);
          if(halfLife)paintCellLabel(c,"g: "+conHalfLife(catalog?.states.get(r[0]+'-'+r[1]+'-0'),halfLife),x+s/2,y+header*sc*(ground?.83:.73),Math.min(12,header*.25),sc,false,s/sc*.90);
        }
        for(const label of layout?[]:cellLabelPlan(s/sc,style,identity,halfLife,property)){
          paintCellLabel(c,label.text,x+s/2,y+s*label.y,label.size,sc,label.bold,s/sc*.88);
        }
      }
      if(ok&&isoMark&&r[11].length&&s>=5*sc){paintConIsomers(c,r,x,y,s,sc,layout);counts.isomerMarkers++;if(layout){counts.isomerStates+=r[11].length;if(r===pin)selectedIsomerLines=layout.rows;}}
    }
    c.globalAlpha = 1;
    if(single)return counts.cells===1;
    c.save();
    if(nzGate.enabled){const b=CP.coordinateGateClip(nzGate,v,Wd,Hd);c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();}
    drawGeometryOverlays(c, v, Wd, Hd, sc);
    drawOverlays(c, v, Hd, sc);
    c.restore();
    if(c===g){cv.dataset.visibleCells=String(counts.cells);cv.dataset.visibleImportedOnly=String(counts.importOnly);cv.dataset.visibleEmptyLattice=String(counts.lattice);cv.dataset.visibleImported=String(counts.imported);cv.dataset.visibleBackground=String(counts.background);cv.dataset.visibleMissing=String(counts.missing);cv.dataset.backgroundBoxes=String(background);cv.dataset.missingBoxes=String(showMissing);cv.dataset.dripMaster=String(dripOn());cv.dataset.selectedDrips=[...ovl?.querySelectorAll('input[data-drip]:checked')||[]].map(b=>b.dataset.drip).join(',');cv.dataset.renderedDrips=dripOn()&&(src==='ame'||MOD[src])?[...ovl?.querySelectorAll('input[data-drip]:checked')||[]].map(b=>b.dataset.drip).filter(q=>dripLine(q).length>0).join(','):'';
      cv.dataset.chartLayerMode=foreground?"evaluated-foreground":src==="ame"?"evaluated-only":"pure-model";cv.dataset.renderedMassSource=src;cv.dataset.theoryOpacity=String(opacity);const slider=root.querySelector('[name=nc-cell-zoom]');if(slider)slider.value=String(Math.max(.15,Math.min(160,view.s)));chartProvenance();cv.dataset.renderedGeometry=[...ovl?.querySelectorAll('input[data-opt]:checked')||[]].map(b=>b.dataset.opt).join(',');}
    if(c===g) [[hover, ink], [pin, "#e5484d"]].forEach(([r, col]) => { if (!r || sc > 1 && r === hover || !gateAllows(r[0],r[1]) || (mode==='mine'&&!USER.map.has(key(r[0],r[1]))&&(!background||!showMissing)) || (!showMissing&&chartCoverageClass(r)==='missing')) return; const [x, y] = P(r[0], r[1]); c.strokeStyle = col; c.lineWidth = 2 * sc; c.strokeRect(x - sc, y - sc, s + sc, s + sc); });
    drawChartAxes(c,v,Wd,Hd,sc);
    // Axis titles must be painted after the tick backgrounds on screen and in exports.
    const tt=sc*(typeof chartTextScale==='function'?chartTextScale(Wd/sc):1);
    c.save();c.globalAlpha=1;c.fillStyle=sc>1?'#222':ink;c.font=(12*tt)+'px system-ui';
    c.textAlign='right';c.textBaseline='bottom';c.fillText("N →",Wd-5*tt,Hd-5*tt);
    c.textAlign='left';c.textBaseline='middle';c.fillText("Z ↑",5*tt,10*tt);c.restore();
    paintConLegend(c,Wd,Hd,sc);
    if(c===g){cv.dataset.conView=JSON.stringify(view);cv.dataset.conLegendMode=conLegendMode;cv.dataset.conLegendRect=JSON.stringify(conLegendRect);cv.dataset.conIsomerMarkers=String(counts.isomerMarkers);cv.dataset.conIsomerStates=String(counts.isomerStates);cv.dataset.conSelectedIsomerLines=JSON.stringify(selectedIsomerLines);}
  }
  /* ---------- label boxes: summary of the plotted values, AME edition hint and edition table ---------- */
  const statBox = root.querySelector(".nc-statbox"), edHint = root.querySelector(".nc-edhint"), edBox = root.querySelector(".nc-editions"), edTable = root.querySelector(".nc-ed-table");
  const EDMODE = { dame95: "ame1995", dame03: "ame2003", dame12: "ame2012",
    dame16: "ame2016", dame20: "ame2020" };
  const RNG_UNIT = { e2p: "keV", be2: "e²b²", dme: "keV" };   /* colour modes that store log10 of the quantity */
  const CATS = {
    decay: { of: r => decayClass(r), list: [["stable", T.stable], ["bm", "β⁻"], ["bp", "β⁺/EC"], ["a", "α"], ["sf", "SF"], ["p", "p"], ["n", "n"], ["it", "IT"], ["punst", T.punst]] },
    est: { of: r => r[3] == null ? "none" : r[5] ? "x" : "m", list: [["m", T.measured], ["x", T.extrap]] },
    iso: { of: r => Math.min(3, r[11].length), list: [[0, "0"], [1, "1"], [2, "2"], [3, "3+"]] },
    eo: { of: r => (r[0] % 2) * 2 + (r[1] % 2), list: [[0, T.fl_ee], [1, T.fl_eo], [2, T.fl_oe], [3, T.fl_oo]] },
  };
  const nuc = r => sup(r[0] + r[1]) + r[2];
  /* ---- divided colour bar: class edges, legend with counts, click to isolate ---- */
  const rngUnit = m => m.rng ? RNG_UNIT[mode] || "" : m.u || "";
  function refreshClassState() {
    const m = MODES[mode]; classState = null;
    if (!classOn || m.f || !m.v) return;
    const bd = bounds(m); let edges;
    if(m.precision&&officialPrecision())edges=CL.parseEdges(classText);
    else if (classMethod === "manual") { edges = CL.parseEdges(classText); if (m.rng) edges = edges.filter(e => e > 0).map(Math.log10); }
    else if (classMethod === "quantile") edges = CL.quantileEdges(allRows().filter(pass).map(r => m.v(r)).filter(Number.isFinite), classN);
    else edges = CL.equalEdges(bd.lo, bd.hi, classN, false);
    if (edges.length) classState = { mode, edges, centres: CL.classCentres(edges, bd.lo, bd.hi) };
  }
  function legendItems(items) {
    return items.map(it => `<button type="button" class="nc-lg" data-class="${it.key}" ${it.unit?'aria-label="'+escape(it.l+' '+it.unit)+'"':''} aria-pressed="false" title="${escape(T.cl_isolate)}"><i style="background:${it.c};outline:1px solid rgba(100,116,139,.55)"></i>${escape(it.l)} <small data-count="${it.key}"></small></button>`).join("")
      + `<button type="button" class="nc-lg nc-lg-all" data-class="all" hidden>${escape(T.cl_show_all)}</button>`;
  }
  function classLegend(m) {
    refreshClassState();
    const st = classState; if (!st) return `<span class="nc-mnote">${escape(T.cl_none)}</span>`;
    const f = v => m.precision?String(v):String(Number((m.rng ? Math.pow(10, v) : v).toPrecision(4))), unit = rngUnit(m), labels = precisionLabels(st.edges,f,m.precision&&officialPrecision());
    const items=labels.map((l,i)=>({key:i,c:m.precision?precisionClassColour(m,st.centres[i],i):colourOfValue(m,st.centres[i]),l,unit}));
    return legendItems(m.precision?items.concat(precisionSpecialItems()):items.concat([{key:"none",c:emptyColour,l:T.lg_nodata}]));
  }
  const activeIso = () => isolateMode === mode && isolate.size ? isolate : null;
  function classOf(r) {
    const m = MODES[mode];
    if(m.precision){const special=precisionStatus(r);if(special)return special;}
    if (m.bins) { const k = m.bins.of(r); return k == null ? "none" : k; }
    if (classOn && classState && classState.mode === mode && m.v) { const v = m.v(r); return v == null || !Number.isFinite(v) ? "none" : precisionIndex(v,classState.edges,m.precision&&officialPrecision()); }
    return null;
  }
  function decorateLegend() {
    const m = MODES[mode], counts = new Map(), iso = activeIso();
    if (m.bins || (classOn && classState)) for (const r of allRows()) { if (!pass(r)) continue; const k = classOf(r); counts.set(k, (counts.get(k) || 0) + 1); }
    legend.querySelectorAll("[data-count]").forEach(el => { const k = ["none","extrap"].includes(el.dataset.count) ? el.dataset.count : Number(el.dataset.count); el.textContent = "· " + (counts.get(k) || 0); });
    legend.querySelectorAll("[data-class]").forEach(b => {
      if (b.dataset.class === "all") { b.hidden = !iso; return; }
      const on = !!iso && iso.has(["none","extrap"].includes(b.dataset.class) ? b.dataset.class : Number(b.dataset.class));
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("nc-lg-on", on);
    });
  }
  const darkHex = h => { const m = /^#([0-9a-f]{6})$/i.exec(h); if (!m) return false; const n = parseInt(m[1], 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140; };
  const num = x => String(Number(Number(x).toPrecision(5)));
  const fill = (text, o) => String(text || "").replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const edLabel = ed => ed.toUpperCase();
  const edText = ed => { const e = EDSTATS && EDSTATS[ed]; return e ? fill(T.ed_opt_title, { ed: edLabel(ed), n: e.nuclides, m: e.measured, e: e.estimated, i: e.nubase ? e.nubase.isomers : "?", nub: e.nubase ? e.nubase.table : "NUBASE" }) : ""; };
  function drawStats() {
    if (!statBox) return;
    const m = MODES[mode], list = allRows().filter(pass), ST = window.ZGChartStats;
    const cat = CATS[mode] || (m.bins && { of: r => { const k = m.bins.of(r); return k == null ? "none" : k; }, list: [...m.bins.list.map(([, l], i) => [i, l]), ...(m.bins.none ? [["none", m.bins.none[1]]] : [])] });
    const strong = t => `<b>${t}</b>`;
    let html = "";
    if (cat) {
      const count = new Map(); for (const r of list) { const k = cat.of(r); count.set(k, (count.get(k) || 0) + 1); }
      html = strong(fill(T.st_n, { n: list.length })) + " · " + cat.list.map(([k, l]) => `${escape(l)} ${strong(count.get(k) || 0)}`).join(" · ");
    } else if (mode === "hl") {
      const known = list.filter(r => r[6] > -98 && r[6] < 99), s = ST.summarize(known.map(r => ({ v: r[6], id: r }))), stable = list.filter(r => r[6] === 99).length;
      const t = v => ST.scientificSeconds(v);
      html = s ? strong(fill(T.st_hl, { n: s.n })) + ` · ${T.st_min} ${strong(t(s.min.v))} (${nuc(s.min.id)}) · ${T.st_max} ${strong(t(s.max.v))} (${nuc(s.max.id)}) · ${T.st_median} ${strong(t(s.median))} · ${T.st_hl_stable} ${strong(stable)}` : escape(T.st_none);
    } else if (m.v) {
      const items = list.map(r => ({ v: m.v(r), id: r })), s = ST.summarize(items);
      const unit = m.rng ? RNG_UNIT[mode] || "" : m.u || "", shown = v => num(m.rng ? Math.pow(10, v) : v) + (unit ? " " + unit : "");
      if (!s) html = escape(T.st_none);
      else {
        const bd = bounds(m), out = items.filter(x => Number.isFinite(x.v) && (x.v < bd.lo || x.v > bd.hi)).length;
        html = strong(fill(T.st_n, { n: s.n })) + ` · ${T.st_min} ${strong(shown(s.min.v))} (${nuc(s.min.id)}) · ${T.st_max} ${strong(shown(s.max.v))} (${nuc(s.max.id)}) · ${T.st_median} ${strong(shown(s.median))}` + (out ? ` · ${fill(T.st_clipped, { k: out })}` : "");
      }
    }
    statBox.innerHTML = html;
    if(typeof updateChartCount==='function')updateChartCount(list);
    decorateLegend(); drawEdHint(); renderEditions();
  }
  function drawEdHint() {
    if (!edHint) return;
    const ed = EDMODE[mode]; edHint.hidden = !ed; if (!ed) return;
    if (!AUX.ed || !EDSTATS) { edHint.textContent = T.ed_loading; return; }
    const c = window.ZGChartStats.compareEditions(rows, AUX.ed[ed], key), label = edLabel(ed), lines = [edText(ed), fill(T.ed_hint_head, { ed: label, n: c.compared })];
    if (c.added) lines.push(fill(T.ed_hint_new, { ed: label, n: c.added }));
    if (c.dropped) lines.push(fill(T.ed_hint_drop, { ed: label, n: c.dropped }));
    if (c.estimatedToMeasured || c.measuredToEstimated) lines.push(fill(T.ed_hint_stat, { a: c.estimatedToMeasured, b: c.measuredToEstimated }));
    if (c.largest) lines.push(fill(T.ed_hint_spread, { med: num(c.medianAbs), mean: num(c.meanDifference), max: num(c.largest.v), id: sup(c.largest.id[0] + c.largest.id[1]) + (EL.find(e => e[0] === c.largest.id[0]) || [0, "Z" + c.largest.id[0]])[1] }));
    lines.push(document.documentElement.lang.startsWith('zh')
      ? '不同评价版本共享部分实验数据，缺少跨评价协方差；不报告三倍标准差显著性。'
      : 'Evaluations share experimental inputs. Cross-edition covariance is unavailable; no 3σ significance is claimed.');
    edHint.innerHTML = lines.map(l => `<p>${escape(l)}</p>`).join("");
  }
  function renderEditions() {
    if (!edTable || !edBox || !edBox.open) return;
    const ST = window.ZGChartStats;
    if (!EDSTATS) { edTable.textContent = T.ed_loading; return; }
    const head = [T.ed_col_ed, T.ed_col_nub, T.ed_col_n, T.ed_col_meas, T.ed_col_est, T.ed_col_iso, T.ed_col_wiso, T.ed_col_oth], cur = EDMODE[mode] || "ame"+evaluationYear;
    edTable.innerHTML = `<table class="nc-ed-tab"><thead><tr>${head.map(h => `<th scope="col">${escape(h)}</th>`).join("")}</tr></thead><tbody>` + ST.editionRows(EDSTATS).map(e =>
      `<tr${e.key === cur ? ' class="nc-ed-cur" aria-current="true"' : ""}><th scope="row">${e.label}</th><td>${escape(e.nubase)}</td><td>${e.nuclides}</td><td>${e.measured}</td><td>${e.estimated}</td><td>${e.isomers ?? "—"}</td><td>${e.withIsomers ?? "—"}</td><td>${e.other ?? "—"}</td></tr>`).join("") + "</tbody></table>";
  }
  function titleEditionOptions() {   /* hover hint for every AME edition entry of the colour menu */
    if (!EDSTATS) return;
    for (const o of sel.options) { const ed = EDMODE[o.value]; if (ed) o.title = edText(ed); }
  }
  if (edBox) edBox.addEventListener("toggle", () => { if (!edBox.open) return; renderEditions(); if (!EDSTATS) loadAux("ed").then(() => { renderEditions(); titleEditionOptions(); }).catch(() => {}); });

  /* ---------- theory masses, drip lines and process paths ---------- */
  const DRIP = { sn: ["#2563eb", [6, 4]], s2n: ["#1e3a8a", []], sp: ["#ef4444", [6, 4]], s2p: ["#991b1b", []] };
  const dripCache = new Map();
  function dripLine(q) {          /* returns [[Z, N_last_bound], …] (n-type) or [[N, Z_last_bound], …] (p-type) */
    const ck = src + q; if (dripCache.has(ck)) return dripCache.get(ck);
    const nType = q === "sn" || q === "s2n", set = src === "ame" ? rows.map(r => [r[0], r[1]]) : [...MOD[src].map.keys()].map(k => [Math.floor(k / 1000), k % 1000]);
    const by = new Map(); set.forEach(([Z, N]) => { const i = nType ? Z : N, j = nType ? N : Z; (by.get(i) || by.set(i, []).get(i)).push(j); });
    const out = [];
    [...by.keys()].sort((a, b) => a - b).forEach(i => {
      const js = by.get(i).sort((a, b) => a - b), val = j => { const d = nType ? derivedZN(i, j, src) : derivedZN(j, i, src); return d[q] ? d[q].v : null; };
      const last = window.ZGMassSurface.dripBoundary(js.map(j => [j, val(j)]));
      /* Both AME and models require a neighbouring nonpositive value. Unknown
         values and finite table cutoffs leave a gap in the boundary overlay. */
      if (last != null) out.push([i, last]);
    });
    dripCache.set(ck, out); return out;
  }
  function drawOverlays(c, v, Hd, sc) {
    if (!ovl) return; const s = v.s, xN = N => v.x + N * s, yZ = Z => Hd - v.y - Z * s;
    (dripOn()?[...ovl.querySelectorAll("input[data-drip]:checked")]:[]).sort((a,b)=>DRIP[a.dataset.drip][1].length-DRIP[b.dataset.drip][1].length).forEach(cb => {
      const q = cb.dataset.drip; if (src !== "ame" && !MOD[src]) return;
      const [col, dash] = DRIP[q], pts = dripLine(q), nType = q === "sn" || q === "s2n";
      c.strokeStyle = col; c.lineWidth = Math.max((dash.length ? .85 : 1.15)*sc, Math.min(lineWidth() * sc, 0.3 * s)); c.lineJoin = "round"; c.lineCap = "round"; c.setLineDash(dash.map(d => d * sc)); c.beginPath();
      let prev = null;
      pts.forEach(([i, j]) => {
        if (nType) { const x = xN(j + 1); if (prev && prev[0] === i - 1) c.lineTo(x, yZ(i)); else c.moveTo(x, yZ(i)); c.lineTo(x, yZ(i + 1)); }
        else { const y = yZ(j + 1); if (prev && prev[0] === i - 1) c.lineTo(xN(i), y); else c.moveTo(xN(i), y); c.lineTo(xN(i + 1), y); }
        prev = [i, j];
      });
      c.stroke(); c.setLineDash([]);
    });
    ovl.querySelectorAll("input[data-path]:checked").forEach(cb => {
      const P = PATHS[cb.dataset.path]; if (!P) return; const col = cb.dataset.path === "r" ? "#d97706" : "#00873e";
      c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 1.5 * sc; c.globalAlpha = 0.85;
      P.pts.forEach(([Z, N]) => { c.beginPath(); c.arc(xN(N + 0.5), yZ(Z + 0.5), Math.max(1.4 * sc, s * 0.22), 0, 6.283); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 0.5 * sc; c.stroke(); });
      c.globalAlpha = 1;
    });
  }
  function loadIndex(){
    if(indexLoading)return indexLoading;
    indexLoading=fetch(root.dataset.models).then(r=>{if(!r.ok)throw new Error('Model index');return r.json();}).then(d=>{
      modelIndex=d.models;PATHS=d.paths;
      msel.innerHTML='<option value="ame">'+EDITION.ame+'</option>'+Object.entries(modelIndex).map(([k,m])=>'<option value="'+escape(k)+'">'+escape(m.name)+'</option>').join('');
      root.querySelector('.nc-model-series').innerHTML=Object.entries(modelIndex).map(([k,m])=>{
        const table=m.source?.table_url||m.source?.url||new URL(m.data_url,new URL(root.dataset.models,location.href)).href;
        const paper=m.source?.doi?'https://doi.org/'+m.source.doi:m.url;
        const related=(m.source?.related_papers||[]).filter(p=>p.doi!==m.source?.doi).map(p=>' · <a href="https://doi.org/'+escape(p.doi)+'" target="_blank" rel="noopener">'+escape(p.name)+'</a>').join('');
        return '<div class="nc-model-item"><label><input type="checkbox" data-model-series="'+escape(k)+'"> '+escape(m.name)+'</label><small><a href="'+escape(table)+'" target="_blank" rel="noopener">'+escape(T.loaded_data_link)+'</a> · <a href="'+escape(paper)+'" target="_blank" rel="noopener">'+escape(T.loaded_paper_link)+'</a>'+related+'</small></div>';
      }).join('');
      root.querySelector('[name=nc-impact-model]').innerHTML='<option value="selected">'+escape(T.loaded_selected_models)+'</option><option value="all">'+escape(T.loaded_all)+'</option>'+Object.entries(modelIndex).map(([k,m])=>'<option value="'+escape(k)+'">'+escape(m.name)+'</option>').join('');
      return d;
    }).catch(e=>{indexLoading=null;throw e;});
    return indexLoading;
  }
  function loadModels(k){
    return loadIndex().then(()=>{
      k=k||modelKey()||'frdm2012';
      if(MOD[k])return MOD[k];
      if(modelLoads.has(k))return modelLoads.get(k);
      const m=modelIndex[k];if(!m)throw new Error('Unknown model');
      const dataURL=new URL(m.data_url,new URL(root.dataset.models,location.href));if(m.payload_sha256)dataURL.searchParams.set('v',m.payload_sha256);
      const promise=fetch(dataURL).then(r=>{if(!r.ok)throw new Error('Model data');return r.json();}).then(d=>{
        const map=new Map();d.rows.forEach(([z,n,me,b])=>map.set(key(z,n),[me,b]));
        MOD[k]={...m,map};modelErrors.delete(k);memo.clear();autoCache.clear();dripCache.clear();return MOD[k];
      }).catch(e=>{modelLoads.delete(k);modelErrors.add(k);throw e;});
      modelLoads.set(k,promise);return promise;
    });
  }
  function modelFailure(){root.querySelector('.nc-model-error').textContent=T.loaded_model_error;}
  function selectedModels(){return [...root.querySelectorAll('[data-model-series]:checked')].map(el=>el.dataset.modelSeries);}
  root.querySelector('.nc-model-series').addEventListener('change',e=>{
    root.querySelector('.nc-model-error').textContent='';
    if(e.target.checked)loadModels(e.target.dataset.modelSeries).then(()=>plotChain()).catch(()=>{modelFailure();plotChain();});
    plotChain();
  });
  root.querySelector('[data-model-all]').onclick=()=>{root.querySelector('.nc-model-error').textContent='';root.querySelectorAll('[data-model-series]').forEach(el=>el.checked=true);Promise.allSettled(selectedModels().map(k=>loadModels(k))).then(results=>{if(results.some(r=>r.status==='rejected'))modelFailure();plotChain();});};
  root.querySelector('[data-model-none]').onclick=()=>{root.querySelectorAll('[data-model-series]').forEach(el=>el.checked=false);plotChain();};
  function setSource(s) {
    const go = () => {
      src = s; memo.clear(); autoCache.clear(); dripCache.clear();
      if(s!=="ame"){const box=root.querySelector('[data-model-series="'+s+'"]');if(box)box.checked=true;}
      extraRows = s === "ame" ? [] : [...MOD[s].map.keys()].filter(k => !M.has(k)).map(k => { const Z = Math.floor(k / 1000), N = k % 1000, el = EL.find(e => e[0] === Z);
        const r = [Z, N, el ? el[1] : "Z" + Z, null, null, 0, -97, "—", "", null, "", []]; r.mo = true; return r; });
      root.querySelector(".nc-mref").innerHTML = s === "ame" ? "" : `${T.modnote} <a href="${MOD[s].url}" target="_blank" rel="noopener">${MOD[s].ref}</a>`;
      if(pin?.importOnly){pin=M.get(key(pin[0],pin[1]))||extraRows.find(r=>r[0]===pin[0]&&r[1]===pin[1])||ownOnlyRows().find(r=>r[0]===pin[0]&&r[1]===pin[1])||null;if(!pin)showCard(null);}
      if(pin?.mo){pin=extraRows.find(r=>r[0]===pin[0]&&r[1]===pin[1])||null;if(!pin)showCard(null);}
      if(hover?.mo||hover?.importOnly)hover=null;
      drawLegend();if(chartFitted)fit();else draw();updateChartCount();syncColourControls();plotChain();if(pin)showCard(pin);reportOverlays();
    };
    if (s === "ame") { go(); if(MODES[mode].need&&!MOD[modelKey()])loadModels(modelKey()).then(()=>{drawLegend();draw();}).catch(modelFailure); }
    else {
      if (msel) msel.disabled = true;
      loadModels(s).then(go).catch(() => {
        root.querySelector(".nc-mref").textContent = T.loaded_model_error;
        if (msel) msel.value = src;
      }).finally(() => { if (msel) msel.disabled = false; });
    }
  }

  // CSS-pixel coordinates; chart y axis has a bottom origin.
  function chartZoomAt(v,scale,x,y,height){
    const s=Math.max(.15,Math.min(160,scale)),k=s/v.s;
    return {s,x:x-(x-v.x)*k,y:height-y-(height-y-v.y)*k};
  }
  function chartResizeView(v,oldW,oldH,newW,newH){
    return {s:v.s,x:v.x+(newW-oldW)/2,y:v.y+(newH-oldH)/2};
  }
  let chartFitted=true;
  const autoFitBox=document.createElement('input'),fitLabel=document.createElement('label');
  autoFitBox.type='checkbox';autoFitBox.name='nc-auto-fit';autoFitBox.checked=true;
  fitLabel.append(autoFitBox,' '+({zh:'自动适应窗口',fi:'Sovita ikkunaan',de:'An Fenster anpassen',fr:'Adapter à la fenêtre',ja:'ウィンドウに合わせる'}[precisionLanguage]||'Auto-fit window'));
  root.querySelector('[data-nc=fit]').after(fitLabel);
  autoFitBox.onchange=()=>{chartFitted=autoFitBox.checked;if(chartFitted&&chartReady)fit();};
  const W = () => cv._cw, H = () => cv._ch;
  function fittedChartView(gate,data,w,h,numbered){
    // Fit full cell edges inside the plot. The screen-space gutters also
    // scale with the canvas when exporting, independently of cell size.
    const left=numbered?45:6, bottom=numbered?30:6, top=8, right=8;
    const v=CP.coordinateGateFit(gate,data,Math.max(1,w-left-right),Math.max(1,h-top-bottom));
    return {s:v.s,x:v.x+left,y:v.y+bottom};
  }
  function fit() {
    cancelAnimationFrame(anim); chartFitted=true;
    view=fittedChartView(nzGate,allRows(),W(),H(),root.querySelector('[name=nc-axis-scale]')?.checked);
    draw();
  }
  function zoomTo(r, s = 34, done, immediate=false) {
    if(isoMark&&r[11]?.length&&['boxes','both'].includes(conIsomerStyle)&&s>=34)
      s=Math.max(s,Math.min(160,Math.max(156,34+21*r[11].length)));
    chartFitted=false;
    const wide = cv.getBoundingClientRect().width > 640, cxp = wide ? W() * 0.3 : W() / 2;
    const target = { s, x: cxp - (r[1] + 0.5) * s, y: H() / 2 - (r[0] + 0.5) * s }, start = { ...view }, t0 = performance.now();
    cancelAnimationFrame(anim);
    if(immediate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){view=target;draw();done?.();return;}
    const step = now => { const k = Math.min(1, (now - t0) / 600), e = k * k * (3 - 2 * k); view = { s: start.s + (target.s - start.s) * e, x: start.x + (target.x - start.x) * e, y: start.y + (target.y - start.y) * e }; draw(); if (k < 1) anim = requestAnimationFrame(step); else done && done(); };
    anim = requestAnimationFrame(step);
  }
  function at(ev) {
    const b = cv.getBoundingClientRect(), x = (ev.clientX - b.left) * W() / b.width, y = (ev.clientY - b.top) * H() / b.height;
    const z=Math.floor((H()-view.y-y)/view.s),n=Math.floor((x-view.x)/view.s);
    if(z<0||n<0||n>=1000||!gateAllows(z,n))return null;
    const k=key(z,n),r=M.get(k)||(src!=='ame'&&extraRows.find(r=>key(r[0],r[1])===k))||ownOnlyRows().find(r=>key(r[0],r[1])===k)||null;
    if(!r)return null;
    const mine=mode==='mine',hasImported=mine&&USER.map.has(k),missing=mine?!hasImported:(!missingOn()&&chartCoverageClass(r)==='missing');
    const iso=activeIso(),selected=pass(r)&&(!iso||iso.has(classOf(r)));
    return CP.chartCellVisible({selected,dim:root.querySelector('[name=nc-dim-excluded]')?.checked===true,mine,hasImported,missing,background:backgroundOn(),showMissing:missingOn()})?r:null;
  }


  {
    const enabled=root.querySelector('[name=nc-nz-gate]'),message=root.querySelector('[data-nc-nz-status]');
    const inputs=Object.fromEntries(['nMin','nMax','zMin','zMax'].map(k=>[k,root.querySelector('[name=nc-gate-'+k.toLowerCase()+']')]));
    const zh=()=>document.documentElement.lang.startsWith('zh');
    const read=()=>Object.fromEntries(Object.entries(inputs).map(([k,e])=>[k,e?.value??'']));
    function applyGate(on,raw,write=false){
      let next;
      try{
        if(on&&!write&&Object.values(inputs).some(e=>e?.validity?.badInput))throw Error('Invalid N/Z integer');
        next=CP.coordinateGate(on,raw);
      }catch(e){
        if(message){message.textContent=(zh()?'无效范围；保留上次有效范围。':'Invalid range; previous valid gate retained.');message.dataset.state='invalid';}
        return false;
      }
      if(write){if(enabled)enabled.checked=!!on;if(on)for(const [k,e] of Object.entries(inputs))if(e)e.value=next[k]??'';}
      nzGate=next;gateRevision++;autoCache.clear();
      if(message){
        message.dataset.state=on?'active':'off';message.dataset.gate=JSON.stringify(nzGate);
        message.textContent=on?'N '+(nzGate.nMin??'…')+'–'+(nzGate.nMax??'…')+' · Z '+(nzGate.zMin??'…')+'–'+(nzGate.zMax??'…')+(zh()?'（包含端点）':' (inclusive)'):(zh()?'范围关闭：原有完整核素图。':'Gate off: original full chart.');
      }
      for(const e of Object.values(inputs))if(e)e.disabled=!on;
      const lattice=root.querySelector('[name=nc-empty-lattice]');if(lattice)lattice.disabled=!on||[next.nMin,next.nMax,next.zMin,next.zMax].some(v=>v===null)||(next.nMax-next.nMin+1)*(next.zMax-next.zMin+1)>40000;
      root.dataset.nzGate=JSON.stringify(nzGate);root.dataset.nzGateRevision=String(gateRevision);
      if(chartReady){
        if(pin&&!gateAllows(pin[0],pin[1])){pin=null;selectedState=null;showCard(null);}
        if(hover&&!gateAllows(hover[0],hover[1]))hover=null;
        if(chain&&!gateAllows(chain[0],chain[1])){const inside=rows.filter(r=>gateAllows(r[0],r[1]));if(inside.length)chain=inside.find(r=>r[0]===chain[0])||inside[0];}
        drawLegend();fit();syncColourControls();plotChain();reportOverlays();
      }
      root.dispatchEvent(new CustomEvent('zg-nz-gate-change',{detail:{...nzGate}}));
      return true;
    }
    root.zgGetCoordinateGate=()=>({...nzGate});
    root.zgSetCoordinateGate=(on,raw={})=>applyGate(on,raw,true);
    if(enabled){
      enabled.onchange=()=>{if(enabled.checked)for(const e of Object.values(inputs))if(e)e.disabled=false;applyGate(enabled.checked,read());};
      for(const e of Object.values(inputs))if(e)e.onchange=()=>applyGate(enabled.checked,read());
      root.querySelector('[data-nc-gate-apply]')?.addEventListener('click',()=>applyGate(enabled.checked,read()));
      root.querySelector('[data-nc-gate-reset]')?.addEventListener('click',()=>{for(const e of Object.values(inputs))if(e)e.value='';applyGate(false,{},true);});
      root.dataset.nzGate=JSON.stringify(nzGate);
    }
    for(const name of ['nc-mass-background','nc-missing-boxes','nc-drip-master','nc-empty-lattice']){
      root.querySelector('[name='+name+']')?.addEventListener('change',()=>{if(chartReady){draw();reportOverlays();}});
    }
  }

  /* ---------- source/state presentation (pure; no mass recalculation) ---------- */
  function lookupDisplayState(catalogue,text){
    let name=String(text).trim().replace(/\s/g,''),index='0',match;
    const states={g:0,m:1,n:2,p:3,q:4,r:5,x:6,i:8,j:9};
    if((match=name.match(/^([A-Za-z]{1,2})-?(\d+)$/)))name=match[2]+match[1];
    if((match=name.match(/^(\d+)m(\d*)([A-Za-z]{1,2})$/))){index=match[2]||'1';name=match[1]+match[3];}
    else if((match=name.match(/^(\d+[A-Za-z]{1,2})(?:m(\d*)|\*)$/))){index=match[2]||'1';name=match[1];}
    else if((match=name.match(/^(\d+[A-Za-z]{1,2})\[([gmnpqrxij]|\d+)\]$/))){index=String(states[match[2]]??match[2]);name=match[1];}
    return catalogue.lookupState(name,index);
  }
  function lookupBookmark(catalogue,params){
    const name=params.get('nuclide');if(!name)return null;
    return lookupDisplayState(catalogue,params.has('state')?name+'['+params.get('state')+']':name);
  }
  function validateChartPair(data,catalogue,edition,reference){
    if(!Array.isArray(data?.rows)||!Array.isArray(data?.elements)||
       !new RegExp('\\b'+edition.ame+'\\b').test(data.source||'')||
       !new RegExp('\\b'+edition.nubase+'\\b').test(data.source||''))
      throw new Error('Chart source does not match selected '+edition.ame+'/'+edition.nubase);
    const identities=new Set(),uKeV=/2020/.test(edition.ame)?931494.10242:931494.10372;
    for(const row of data.rows){
      const id=row[0]+'-'+row[1];
      if(!Number.isInteger(row[0])||!Number.isInteger(row[1])||row[0]<0||row[1]<0||identities.has(id)||
         !catalogue.lookupState((row[0]+row[1])+row[2],0))throw new Error('Invalid or mismatched chart nucleus '+id);
      identities.add(id);
      let atom;try{atom=catalogue.atom(row[0]+row[1],row[2],0);}catch(_){continue;}
      if(!Number.isFinite(row[3])||Math.abs(atom.value.v-(row[0]+row[1]+row[3]/uKeV))>1e-12||
        (atom.value.e==null)!=(row[4]==null)||atom.value.e!=null&&Math.abs(atom.value.e*uKeV-row[4])>1e-8||
        !!atom.value.est!==!!row[5]||!!atom.value.sigmaEst!==!!row[13])
        throw new Error('Chart mass or uncertainty differs from selected catalogue at '+id);
    }
    if(reference){
      const expected=catalogue.metadata.ground_mass_source?.sha256,
        actual=reference.data.metadata?.sources?.find(s=>s.table==='mass')?.sha256;
      if(reference.adapter.edition!==edition.ame || expected&&actual&&expected!==actual)
        throw new Error('Evaluated reactions and mass catalogue have different sources');
    }
  }
  function cardLabels(language='en') {
    const labels={
      en:{ground:'Ground state [g]',ame:'AME2020 ground-state mass excess',derived:'Ground-state derived quantities',selected:'Selected NUBASE2020 state',context:'The reference card and chain remain ground-state quantities.',stateME:'NUBASE2020 selected-state mass excess',excitation:'Excitation energy Eₓ',precision:'Sources and published precision',rounding:'AME2020 mass excess is shown at its tabulated precision in keV. NUBASE2020 state masses retain their published precision; small rounding differences are expected. Derived energies are in MeV; B/A is in MeV per nucleon.'},
      zh:{ground:'基态 [g]',ame:'AME2020 基态质量过剩',derived:'基态导出物理量',selected:'选中的 NUBASE2020 核态',context:'参考卡片与链图仍表示基态物理量。',stateME:'NUBASE2020 所选核态质量过剩',excitation:'激发能 Eₓ',precision:'数据来源与原表精度',rounding:'AME2020 质量过剩以 keV 显示并保留原表数值精度。NUBASE2020 核态质量保留其发布精度；微小舍入差异属于正常情况。导出能量采用 MeV；B/A 的单位为 MeV/核子。'},
      fi:{ground:'Perustila [g]',ame:'AME2020: perustilan massaylijäämä',derived:'Perustilan johdetut suureet',selected:'Valittu NUBASE2020-tila',context:'Viitekortti ja ketju kuvaavat edelleen perustilaa.',stateME:'NUBASE2020: valitun tilan massaylijäämä',excitation:'Viritysenergia Eₓ',precision:'Lähteet ja julkaistu tarkkuus',rounding:'AME2020-massaylijäämä näytetään taulukon tarkkuudella keV-yksiköissä. NUBASE2020-tilamassat säilyttävät julkaistun tarkkuutensa; pienet pyöristyserot ovat odotettuja. Johdetut energiat ovat MeV-yksiköissä; B/A on MeV nukleonia kohden.'},
      de:{ground:'Grundzustand [g]',ame:'AME2020-Massenexzess des Grundzustands',derived:'Abgeleitete Größen des Grundzustands',selected:'Gewählter NUBASE2020-Zustand',context:'Die Referenzkarte und Kette zeigen weiterhin Größen des Grundzustands.',stateME:'NUBASE2020-Massenexzess des gewählten Zustands',excitation:'Anregungsenergie Eₓ',precision:'Quellen und veröffentlichte Genauigkeit',rounding:'Der AME2020-Massenexzess wird mit tabellierter Genauigkeit in keV angezeigt. NUBASE2020-Zustandsmassen behalten ihre veröffentlichte Genauigkeit; kleine Rundungsunterschiede sind zu erwarten. Abgeleitete Energien stehen in MeV; B/A in MeV pro Nukleon.'},
      fr:{ground:'État fondamental [g]',ame:'Excès de masse de l’état fondamental AME2020',derived:'Grandeurs dérivées de l’état fondamental',selected:'État NUBASE2020 sélectionné',context:'La fiche de référence et la chaîne décrivent toujours l’état fondamental.',stateME:'Excès de masse de l’état sélectionné NUBASE2020',excitation:'Énergie d’excitation Eₓ',precision:'Sources et précision publiée',rounding:'L’excès de masse AME2020 est affiché avec la précision du tableau en keV. Les masses des états NUBASE2020 conservent leur précision publiée. De petits écarts d’arrondi sont possibles. Les énergies dérivées sont en MeV et B/A en MeV par nucléon.'},
      ja:{ground:'基底状態 [g]',ame:'AME2020 基底状態の質量超過',derived:'基底状態の導出量',selected:'選択した NUBASE2020 核状態',context:'参照カードと系列は引き続き基底状態の量を示します。',stateME:'NUBASE2020 選択状態の質量超過',excitation:'励起エネルギー Eₓ',precision:'出典と公表精度',rounding:'AME2020 の質量超過は表の精度を保ち keV で示します。NUBASE2020 の核状態質量は公表精度を保つため、小さな丸め差が生じます。導出エネルギーは MeV、B/A は核子あたりの MeV です。'}
    };
    const referenceLabels={
      en:{published:'Published AME2020 masses and reactions · ground state',publishedNote:'Published AME2020 table values and evaluated uncertainties include mass correlations. New inputs and model stencils are recalculated separately; unknown model uncertainty stays unknown. Q values describe the stated channel, not an observed branching ratio or a shell-specific neutrino energy.',unavailable:'Published AME2020 reaction data could not load. Recalculated energies use independent mass uncertainties; these are not the evaluated AME reaction uncertainties.',referenceValue:'Value ± uncertainty',notTabulated:'— = not tabulated. Each # belongs to the adjacent value or uncertainty.'},
      zh:{published:'AME2020 原表质量与反应能 · 基态',publishedNote:'AME2020 原表数值及评价不确定度包含质量关联。新输入和模型的差分组合另行重算；未知模型不确定度保留为未知。Q 值对应所注明的反应道，并不代表已观测分支比或特定电子壳层的中微子能量。',unavailable:'AME2020 原表反应数据未能载入。重算能量采用独立质量不确定度，不等同于 AME 评价反应能不确定度。',referenceValue:'数值 ± 不确定度',notTabulated:'— 表示原表未给出。每个 # 仅属于相邻的数值或不确定度。'},
      fi:{published:'AME2020:n julkaistut massat ja reaktiot · perustila',publishedNote:'Julkaistut AME2020-arvot ja arvioidut epävarmuudet sisältävät massakorrelaatiot. Uudet syötteet ja mallisuureet lasketaan erikseen; tuntematon malliepävarmuus pysyy tuntemattomana. Q-arvo koskee ilmoitettua kanavaa, ei mitattua haarautumissuhdetta tai kuorikohtaista neutriinon energiaa.',unavailable:'Julkaistua AME2020-reaktiotaulukkoa ei voitu ladata. Uudelleen lasketut energiat käyttävät riippumattomia massaepävarmuuksia, eivät AME:n arvioituja reaktioepävarmuuksia.',referenceValue:'Arvo ± epävarmuus',notTabulated:'— = ei taulukoitu. Kukin # kuuluu viereiseen arvoon tai epävarmuuteen.'},
      de:{published:'Veröffentlichte AME2020-Massen und Reaktionen · Grundzustand',publishedNote:'Veröffentlichte AME2020-Werte und evaluierte Unsicherheiten berücksichtigen Massenkorrelationen. Neue Eingaben und Modellgrößen werden getrennt berechnet; unbekannte Modellunsicherheiten bleiben unbekannt. Q bezieht sich auf den angegebenen Kanal, nicht auf ein beobachtetes Verzweigungsverhältnis oder eine schalenspezifische Neutrinoenergie.',unavailable:'Die veröffentlichte AME2020-Reaktionstabelle konnte nicht geladen werden. Neu berechnete Energien verwenden unabhängige Massenunsicherheiten, nicht die evaluierten AME-Reaktionsunsicherheiten.',referenceValue:'Wert ± Unsicherheit',notTabulated:'— = nicht tabelliert. Jedes # gehört zum benachbarten Wert oder seiner Unsicherheit.'},
      fr:{published:'Masses et réactions publiées dans AME2020 · état fondamental',publishedNote:'Les valeurs publiées et les incertitudes évaluées dans AME2020 tiennent compte des corrélations entre masses. Les nouvelles données et les combinaisons de masses des modèles sont recalculées séparément. Une incertitude de modèle inconnue reste inconnue. La valeur Q concerne la voie indiquée. Elle ne donne ni le rapport de branchement observé ni l’énergie du neutrino pour une couche électronique donnée.',unavailable:'Impossible de charger les données de réaction publiées dans AME2020. Les énergies recalculées supposent des incertitudes de masse indépendantes. Les incertitudes obtenues diffèrent par leur méthode des incertitudes de réaction évaluées dans AME2020.',referenceValue:'Valeur ± incertitude',notTabulated:'— = valeur absente du tableau. Chaque # se rapporte à la valeur ou à l’incertitude adjacente.'},
      ja:{published:'AME2020 公表質量と反応エネルギー · 基底状態',publishedNote:'AME2020 の公表値と評価不確かさは質量相関を含みます。新しい入力と模型の差分量は別に再計算し、未知の模型不確かさは未知のままです。Q 値は記載した反応経路に対応し、観測分岐比や電子殻固有のニュートリノエネルギーを表しません。',unavailable:'AME2020 公表反応表を読み込めません。再計算値は独立な質量不確かさを用い、AME の評価反応不確かさとは異なります。',referenceValue:'値 ± 不確かさ',notTabulated:'— = 公表された表に値なし。各 # は隣接する値または不確かさに対応します。'}
    };
    const k=String(language).toLowerCase().split('-')[0];
    // The card's source is the selected evaluation, not the historical 2020 default.
    // Keep each language's original wording and replace only the edition tokens.
    const activeEdition=typeof EDITION==='object'&&EDITION?
      {ame:EDITION.ame,nubase:EDITION.nubase}:{ame:'AME2020',nubase:'NUBASE2020'};
    return Object.fromEntries(Object.entries({...labels[k]||labels.en,...referenceLabels[k]||referenceLabels.en})
      .map(([name,value])=>[name,typeof value==='string'
        ?value.replaceAll('AME2020',activeEdition.ame).replaceAll('NUBASE2020',activeEdition.nubase)
        :value]));
  }
  function referenceMassText(value,unknown='?') {
    if(!value||!Number.isFinite(value.v))return '—';
    const mass=String(value.v)+(value.est?'#':'');
    const sigma=Number.isFinite(value.e)?String(value.e)+(value.sigmaEst?'#':''):unknown;
    return typeof formatGlobalPair==='function'?formatGlobalPair([mass,sigma],unknown):mass+' ± '+sigma;
  }
  function sourceQuantityText(quantity,unknown='?') {
    if(!quantity)return '—';
    const raw=String(quantity.raw??'').trim(),rawSigma=String(quantity.raw_uncertainty??'').trim();
    const value=raw||(Number.isFinite(quantity.value)?String(quantity.value)+(quantity.value_extrapolated?'#':''):'');
    if(!value)return '—';
    if(!rawSigma&&!Number.isFinite(quantity.uncertainty)&&(!Number.isFinite(quantity.value)||quantity.qualifier))return value;
    const sigma=rawSigma||(Number.isFinite(quantity.uncertainty)?String(quantity.uncertainty)+(quantity.uncertainty_extrapolated?'#':''):unknown);
    return typeof formatGlobalPair==='function'&&Number.isFinite(quantity.value)&&!quantity.qualifier?formatGlobalPair([value,sigma],unknown):value+' ± '+sigma;
  }
  function isomerExcitationText(row,state,unknown='?') {
    return sourceQuantityText(state?.excitation||{value:row[1],uncertainty:row[4],value_extrapolated:!!row[5],uncertainty_extrapolated:!!row[6]},unknown);
  }
  function selectedStateContext(state,labels) {
    return labels.selected+': '+state.A+state.element+' ['+state.label+']. '+labels.context;
  }
  function publishedReferenceHTML(data,Z,N,labels,unknown='?') {
    if(!data)return '<p>'+escape(labels.unavailable)+'</p>';
    const record=data?.records?.[Z+','+N];
    if(!record)return '<p>'+escape(labels.notTabulated)+'</p>';
    const names={me:'ME',BEA:'B/A',BE:'B = A × (B/A)',qbm:'Q(β⁻)',sn:'Sₙ',s2n:'S₂ₙ',sp:'Sₚ',s2p:'S₂ₚ',qa:'Q(α)',...Object.fromEntries(Object.entries(reactionDefinitions).map(([k,q])=>[k,q.label]))};
    const body=(data.quantities||Object.keys(record.values)).map(key=>{
      const cell=record.values[key],chartRow=typeof M!=='undefined'?M.get(Z*1000+N):null;
      const display=typeof officialDisplayPair==='function'?officialDisplayPair(chartRow,key):null;
      const value=display?formatGlobalPair(display):cell&&Number.isFinite(cell.value)?sourceQuantityText(cell,unknown):'—';
      const unit=data.metadata?.quantity_units?.[key]||(key==='BEA'?'keV/nucleon':'keV');
      return '<tr><th>'+escape(names[key]||key)+'</th><td>'+escape(value)+' '+escape(unit)+'</td></tr>';
    }).join('');
    const links=(data.metadata?.sources||[]).map(source=>'<a href="'+escape(source.url)+'">'+escape(source.table||EDITION.ame)+'</a>').join(' · ');
    return '<p>'+escape(labels.publishedNote)+'</p><table><thead><tr><th>'+escape(Z+N+' '+record.element+' [g]')+'</th><th>'+escape(labels.referenceValue)+'</th></tr></thead><tbody>'+body+'</tbody></table><p>'+escape(labels.notTabulated)+'</p><p>'+links+'</p>';
  }

  /* ---------- formatting: uncertainty with 2 significant digits, value rounded to the same decimal ---------- */
  function niceTicks(a, b, n = 6) {
    const span = b - a; if (!(span > 0)) return [a]; const raw = span / n, mag = 10 ** Math.floor(Math.log10(raw)), r = raw / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
    for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9 * span; v += step) out.push(+v.toFixed(12)); return out;
  }
  const fmtTick = v => { const a = Math.abs(v); return a === 0 ? "0" : a >= 1e4 || a < 1e-3 ? v.toExponential(1) : String(+v.toPrecision(5)); };
  function fmtU(v, e) {           /* → [value string, uncertainty string] */
    if (e == null) return [String(+v.toPrecision(10)), "?"];
    if (!(e > 0)) { const d = Math.abs(v) >= 100 ? 1 : 3; return [v.toFixed(d), "0"]; }
    const dec = Math.max(0, 1 - Math.floor(Math.log10(e)));
    return [v.toFixed(dec), e.toFixed(dec)];
  }
  const fv = (o, d = 3, f = 1000, u = " MeV") => { if (o == null) return "—"; const h = o.est ? "#" : "",sigmaHash=o.sigmaEst?'#':'';
    if (typeof formatGlobalPair==='function'){
      const a=o.e>0?fmtU(o.v/f,o.e/f):[(o.v/f).toFixed(d),o.e===0?'0':unknown];
      return formatGlobalPair([a[0]+h,a[1]+(o.e!=null?sigmaHash:'')])+u;
    }
    if (o.e == null) return `${(o.v/f).toFixed(d)}${h}${u} (${unknown})`;
    if (!(o.e > 0)) return `${(o.v / f).toFixed(d)}${h}${u}`;
    const [a, b] = fmtU(o.v / f, o.e / f); return `${a}${h} ± ${b}${sigmaHash}${u}`; };
  const DM = { "B-": "β⁻", "B+": "β⁺", "EC": "EC", "A": "α", "IT": "IT", "SF": "SF", "p": "p", "2p": "2p", "n": "n", "2n": "2n", "B-n": "β⁻n", "B-2n": "β⁻2n", "B+p": "β⁺p", "e+": "e⁺", "2B-": "2β⁻", "2B+": "2β⁺", "IS": T.abund };
  const decayText = b => !b ? "—" : b.split(";").map(x => {
    const m = x.trim().match(/^([A-Za-z0-9+\-]+)(.*)$/); if (!m) return x;
    const rest = m[2].trim().replace(/^([=~<>?]*\s*[\d.]+(?:[eE][-+]?\d+)?)\s+\d+$/, "$1");
    return (DM[m[1]] || m[1]) + (rest ? " " + rest.replace(/^=/, "= ") + (/\d/.test(rest) ? " %" : "") : "");
  }).join(" · ");
  function facts(r, d) {
    const [Z, N] = r, out = [];
    if (MAGIC.includes(Z) && MAGIC.includes(N)) out.push(T.f_dmagic); else if (MAGIC.includes(Z) || MAGIC.includes(N)) out.push(T.f_magic.replace("{k}", MAGIC.includes(Z) ? "Z = " + Z : "N = " + N));
    if (Z === N) out.push(T.f_nz);
    if (M.get(key(N, Z)) && Z !== N) out.push(T.f_mirror.replace("{m}", sup(Z + N) + M.get(key(N, Z))[2]));
    const iso = rows.filter(x => x[0] === Z), lo = Math.min(...iso.map(x => x[1])), hi = Math.max(...iso.map(x => x[1]));
    if (N === lo) out.push(T.f_light); if (N === hi) out.push(T.f_heavy);
    if (d.sn && d.sn.v < 0) out.push(T.f_nunb); if (d.sp && d.sp.v < 0) out.push(T.f_punb);
    if (discoveryYear(r)!=null) out.push(T.f_year.replace("{y}", discoveryYear(r)).replace("{n}", new Date().getFullYear() - discoveryYear(r)));
    if (d.BE && d.A > 1) out.push(T.f_be.replace("{e}", (d.BE.v / 1000).toFixed(1)).replace("{p}", (d.BE.v / (d.A * (/2020/.test(EDITION.ame) ? 931494.10242 : 931494.10372)) * 100).toFixed(2)));
    if (r[6] !== 99 && r[6] > -90) { const f = 100 * Math.pow(0.5, 86400 / Math.pow(10, r[6]));
      out.push(T.f_left.replace("{p}", f >= 99.995 ? "≈ 100" : f >= 0.01 ? f.toFixed(2) : f > 1e-300 ? f.toExponential(1).replace(/e([+-]\d+)/, (_, x) => " × 10" + String(+x).replace(/-/, "⁻").replace(/\d/g, d => SUP[d])) : "≈ 0")); }
    return out;
  }
  /* separation and decay channels of the card: green when energetically possible (Q > 0 decay, S < 0 emission), red when not, grey without data */
  const CHANNELS = [["S", "Sₙ", "sn"], ["S", "Sₚ", "sp"], ["Q", "Q(α)", "qa"], ["Q", "Q(β⁻)", "qbm"], ["Q", "Q(β⁺/EC)", "qec"], ["Q", "Q(ECp)", "qep"], ["Q", "Q(β⁻n)", "qbmn"],
    ["S", "S₂ₙ", "s2n"], ["S", "S₂ₚ", "s2p"], ["Q", "Q(2β⁻)", "q2bm"], ["Q", "Q(2EC)", "q2ec"], ["Q", "Q(2β⁺)", "q2bp"]];
  const channelItems = d => CHANNELS.map(([kind, name, k]) => { const o = d[k], st = CL.channelState(kind, o ? o.v : null);
    return `<li class="nc-ch nc-ch-${st}" title="${escape(T["ch_" + st])}"><b>${name}</b> = ${o ? fv(o, 1, 1, "") : "—"}</li>`; }).join("");
  function showCard(r) {
    if(r&&typeof requestReactions==="function")requestReactions();
    if (!r) { cardExpansion?.collapse(false); card.hidden = true; return; }
    if(editionStateNotice)editionStateNotice.hidden=true;
    if(r.importOnly){
      cardExpansion?.collapse(false);card.hidden=false;selectedState=null;
      const u=USER.byCoordinate.get(key(r[0],r[1]))||[],zh=document.documentElement.lang.startsWith('zh');
      card.innerHTML='<div class="nc-head"><span class="nc-sym">'+escape(String(r[0]+r[1])+r[2])+' †</span><button type="button" class="nc-close">×</button></div><p>Z = '+r[0]+' · N = '+r[1]+' · A = '+(r[0]+r[1])+'</p><p class="zg-small">'+(zh?'仅导入数据：当前质量源和评价目录未覆盖；不代表已知核素或新质量评价。':'Imported-only coordinate: absent from the evaluated catalogue and selected model. No evaluated mass or nuclear-state identity is inferred.')+'</p><table>'+u.map(x=>'<tr><th>'+escape(x.state||'—')+'</th><td>'+escape(importedText(x,false,true))+'</td></tr>').join('')+'</table><p>'+escape(USER.typed?.label||T.m_mine)+' · '+escape(USER.typed?.reference||'')+'</p>';
      card.querySelector('.nc-close').onclick=()=>{pin=null;showCard(null);draw();};return;
    }
    const d = derived(r), dm = src !== "ame" && MOD[src] ? derivedZN(r[0], r[1], src) : null, A = r[0] + r[1], el = EL.find(e => e[0] === r[0]), row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
    card.hidden = false;
    card.innerHTML = `<div class="nc-head"><span class="nc-sym">${sup(A)}${r[2]}</span><span class="nc-head-text">${el ? el[2] : ""}<br><small>${cardT.ground} · Z = ${r[0]} · N = ${r[1]} · A = ${A}</small></span><button type="button" class="nc-close" aria-label="${T.state_close}">×</button></div>
      <p class="nc-ground-context zg-small zg-muted" aria-live="polite">${cardT.context}</p>
      ${evaluatedWarning?'<p class="zg-small" role="status">'+cardT.unavailable+'</p>':''}
      ${typeof precisionControlHTML==='function'?precisionControlHTML():''}
      <table>${row(T.hl, r[7] === "stable" ? T.stable : r[7])}${row("Jπ", r[8] || "—")}${row(T.decay, decayText(r[10]))}
      ${row(cardT.ame, typeof displayCardValue==='function'?displayCardValue(r,'me',escape(referenceMassText(d.me,unknown))+' keV',0,' keV'):escape(referenceMassText(d.me,unknown))+' keV')}
      ${typeof officialDisplayPair==='function'&&officialDisplayPair(r,'atomic')?row('M (u)',displayCardValue(r,'atomic','—',0,' u')):''}
      <tr><th colspan="2">${cardT.derived}</th></tr>
      ${row("B/A", typeof displayCardValue==='function'?displayCardValue(r,'bea',fv(d.BEA,4,1000," MeV/nucleon"),-3," MeV/nucleon"):fv(d.BEA,4,1000," MeV/nucleon"))}${row("Sₙ", fv(d.sn))}${row("S₂ₙ", fv(d.s2n))}${row("Sₚ", fv(d.sp))}${row("S₂ₚ", fv(d.s2p))}
      ${row("Q(β⁻)", typeof displayCardValue==='function'?displayCardValue(r,'qbm',fv(d.qbm),-3," MeV"):fv(d.qbm))}${row("Q(EC)", typeof displayCardValue==='function'?displayCardValue(r,'qec',fv(d.qec),-3," MeV"):fv(d.qec))}${row("Q(α)", fv(d.qa))}${row("δ₂ₙ", fv(d.d2n))}
      ${window.ZGMassSurface?.paper?.[mode]?row(escape(extraFilters[mode].label),fv(d[mode])+(d[mode]?.bound!=null?'<br>'+window.ZGMassSurface.words[6]+' / '+window.ZGMassSurface.words[7]+' (keV) · '+d[mode].diagonal+' / '+d[mode].bound:'')):''}
      ${row('<i>R</i><sub>N</sub>',fv(d.RN))}${row('<i>R</i><sub>N</sub><sup>OES</sup> = (−1)<sup>N</sup><i>R</i><sub>N</sub>',fv(d.RN_OES))}
      ${typeof window!=='undefined'&&window.ZGMassSurface?.paper?'<tr><td colspan="2">'+window.ZGMassSurface.popup(d,dm,window.ZGPhysics,mode)+'</td></tr>':''}
      ${row("Δₙ⁽³⁾ · Δₚ⁽³⁾", fv(d.d3n) + "<br>" + fv(d.d3p))}${row("δV<sub>pn</sub>", fv(d.vpn))}${row(T.wig, fv(d.wig))}
      ${dm ? `<tr class="nc-mrow"><th colspan="2">${MOD[src].name} · ${cardT.ground}</th></tr>${row(T.me, dm.me ? (dm.me.v / 1000).toFixed(3) + " MeV" : "—")}${row("ME(AME) − ME(" + T.model_short + ")", d.me && dm.me ? ((d.me.v - dm.me.v) / 1000).toFixed(3) + " MeV" : "—")}${row("Sₙ · S₂ₙ", fv(dm.sn, 3).replace(/ ± 0\.000/, "") + " · " + fv(dm.s2n, 3).replace(/ ± 0\.000/, ""))}${row("Sₚ · S₂ₚ", fv(dm.sp, 3).replace(/ ± 0\.000/, "") + " · " + fv(dm.s2p, 3).replace(/ ± 0\.000/, ""))}${row('<i>R</i><sub>N</sub>',fv(dm.RN))}${row('<i>R</i><sub>N</sub><sup>OES</sup>',fv(dm.RN_OES))}${row("β₂", dm.beta2 ? (dm.beta2.v / 1000).toFixed(3) : "—")}` : ""}
      <tr class="nc-chan-row"><th colspan="2">${T.ch_title}</th></tr><tr><td colspan="2"><ul class="nc-chan" aria-label="${escape(T.ch_title)}">${channelItems(d)}</ul><p class="zg-small zg-muted">${T.ch_help}</p></td></tr>
      ${row(T.disc, discoveryYear(r)==null?"—":discoveryYear(r)+" (NUBASE2020)")}
      ${r[11].length ? row(T.isomers, r[11].map(i => `${sup(A)}${i[0]}${r[2]}: Eₓ = ${escape(isomerExcitationText(i,catalog?.states.get(i[7]),unknown))} keV, ${escape(i[2] || "?")}, ${escape(i[3] || "")}`).join("<br>")) : ""}</table>
      <details class="nc-explanation"><summary>${cardT.precision}</summary><p>${cardT.rounding}</p></details>
      <details class="nc-explanation nc-published-reference"><summary>${cardT.published}</summary>${publishedReferenceHTML(evaluatedData,r[0],r[1],cardT,unknown)}</details>
      <div class="nc-cbtn"><button type="button" class="zg-btn" data-ch="Z">${T.p_iso}</button><button type="button" class="zg-btn" data-ch="N">${T.p_isot}</button><button type="button" class="zg-btn" data-ch="A">${T.p_isob}</button></div>
      <ul class="nc-facts">${facts(r, d).map(x => "<li>" + x + "</li>").join("")}</ul>
      <p class="nc-src"># ${T.hashnote} · ${T.errnote}<br>${EDITION.ame} · ${EDITION.nubase} (Chin. Phys. C ${evaluationYear==='2026'?'50, 120001–120003, 2026':'45, 030001–030003, 2021'})</p>`;
    const ownRows=USER.byCoordinate.get(key(r[0],r[1]))||[];
    if(ownRows.length){const body=ownRows.map(u=>'<tr><th>'+escape(u.state||'—')+(window.ZGChartUserData.isIsomerState(u.state)?' ☆':'')+'</th><td>'+escape(importedText(u,false,true))+'</td></tr>').join('');
      card.insertAdjacentHTML('beforeend','<details class="nc-explanation nc-imported-records" open><summary>'+escape(USER.words[6]||'Imported records')+' · '+ownRows.length+'</summary><p class="zg-small">'+escape(USER.typed?.label||T.m_mine)+' · '+escape(USER.typed?.reference||'')+'</p><table>'+body+'</table></details>');}
    card.insertAdjacentHTML("beforeend",measured?.annotation(r[0],r[1])||"");
    showStates(r);
    cardExpansion?.sync();
    if(typeof syncPrecisionControls==='function')syncPrecisionControls();
    card.querySelector(".nc-close").onclick = () => { pin = null; showCard(null); draw(); };
    card.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => { pchain.value = b.dataset.ch; plotChain(r); pc.scrollIntoView({ behavior: "smooth", block: "center" }); });
  }


  // Reviewed, edition-locked overlay. The official ASCII catalogue stays unchanged.
  let reviewedReferenceLoad=null;
  function referencePanelLabels(lang) {
    const labels={
      en:["Published reference / mass-input evidence","Reviewed pilot; full coverage is not yet available.","No reviewed entry for this state yet.","Printed reference field","Blank in printed reference field","State-property references","Additional comment references","Mass-adjustment inputs and published influences","Equation","Input (keV)","Adjusted (keV)","AME degree / status","Influence (%)","Original reference","Primary","Low weight","Not reported","Influence belongs to the equation, not automatically to each paper. Only reviewed inputs are shown."],
      zh:["出版文献与质量测量依据","已核验的试点条目；尚未覆盖全部核素。","该核态尚无已核验条目。","原始文献栏","出版表格文献栏为空","核态性质文献","备注中的其他文献","质量调整输入及公布的影响系数","方程","输入值 (keV)","调整值 (keV)","AME 级别／状态","影响系数 (%)","原始文献","一级","低权重","未公布","影响系数属于测量方程，不能直接归于每篇论文。仅显示已核验输入。"],
      fi:["Julkaistut viitteet ja massamittausten perusteet","Tarkistettu pilottiaineisto; kattavuus on vielä osittainen.","Tälle tilalle ei vielä ole tarkistettua merkintää.","Painettu viitekenttä","Painettu viitekenttä on tyhjä","Ydintilan ominaisuuksien viitteet","Kommenttien lisäviitteet","Massasovituksen syötteet ja julkaistut vaikutukset","Yhtälö","Syöte (keV)","Sovitettu (keV)","AME-aste / tila","Vaikutus (%)","Alkuperäinen viite","Ensisijainen","Pieni paino","Ei ilmoitettu","Vaikutus koskee yhtälöä, ei automaattisesti jokaista julkaisua. Vain tarkistetut syötteet näytetään."],
      de:["Veröffentlichte Referenzen und Massendaten","Geprüfter Pilotdatensatz; noch nicht vollständig.","Noch kein geprüfter Eintrag für diesen Zustand.","Gedrucktes Referenzfeld","Gedrucktes Referenzfeld leer","Referenzen zu Kerneigenschaften","Weitere Referenzen in Kommentaren","Massenausgleich und veröffentlichte Einflüsse","Gleichung","Eingabe (keV)","Angepasst (keV)","AME-Grad / Status","Einfluss (%)","Originalreferenz","Primär","Geringes Gewicht","Nicht angegeben","Der Einfluss gehört zur Gleichung, nicht automatisch zu jeder Publikation. Nur geprüfte Eingaben werden angezeigt."],
      ja:["刊行文献と質量測定の根拠","検証済みの試験データです。まだ全核種を網羅していません。","この核状態の検証済み項目はまだありません。","刊行表の文献欄","刊行表の文献欄は空欄","核状態の物性に関する文献","注記の追加文献","質量調整の入力値と公表された影響度","方程式","入力値 (keV)","調整値 (keV)","AME次数／状態","影響度 (%)","原著論文","一次","低重み","記載なし","影響度は方程式に属し、各論文に自動的に帰属しません。検証済みの入力のみ表示します。"],
      fr:["Références publiées et données de masse","Jeu pilote vérifié ; couverture encore partielle.","Aucune entrée vérifiée pour cet état.","Champ de référence imprimé","Champ imprimé vide","Références des propriétés nucléaires","Références supplémentaires des commentaires","Entrées de l'ajustement et influences publiées","Équation","Entrée (keV)","Ajustée (keV)","Degré / statut AME","Influence (%)","Référence originale","Primaire","Faible poids","Non indiqué","L'influence appartient à l'équation, pas automatiquement à chaque article. Seules les entrées vérifiées sont affichées."]};
    return labels[String(lang||'en').split('-')[0]]||labels.en;
  }
  function reviewedReferenceHTML(data,state,lang='en'){
    if(evaluationYear!=='2026')return '';
    const L=referencePanelLabels(lang);
    const valid=data?.schema==='ame-nubase-reviewed-references-v1'&&data.edition==='2026';
    const b=valid?data.bibliography||{}:{};
    const s=valid?data.states?.[state.id]:null,m=valid?data.mass_inputs?.[state.id]:null;
    const link=(url,caption)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(caption)+'</a>';
    const page=(name,p,caption)=>{
      const url=data?.sources?.[name]?.url;
      return typeof url==='string'&&url.startsWith('https://amdc.impcas.ac.cn/masstables/Ame2026/')&&Number.isInteger(p)?
        link(url+'#page='+p,caption+' · p. '+p):escape(caption);
    };
    const ref=key=>{
      const bib=b[key],k=String(key||'').toUpperCase();
      const nsr=/^(?:19|20)\d{2}[A-Z]{2}\d{2}$/.test(k)?
        link('https://www.nndc.bnl.gov/nsr/nsrlink.jsp?'+k+',H',k):escape(k);
      const doi=bib?.doi&&/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(bib.doi)?
        ' · '+link('https://doi.org/'+bib.doi,'DOI'):'';
      return nsr+(bib?.citation?' · '+escape(bib.citation):'')+doi;
    };
    const refs=(xs,title)=>xs?.length?'<p><b>'+escape(title)+'</b></p><ul>'+xs.map(x=>'<li>'+escape(x.properties)+' · '+ref(x.key)+'</li>').join('')+'</ul>':'';
    let html='<details class="nc-explanation nc-reviewed-evidence" open><summary>'+escape(L[0])+'</summary><p>'+escape(L[1])+'</p>';
    if(!s&&!m)return html+'<p>'+escape(L[2])+'</p></details>';
    if(s)html+='<p><b>'+escape(L[3])+':</b> '+escape(s.reference_field||L[4])+' · '+page('nubase',s.page,'NUBASE2026 Table I')+'</p>'+
      refs(s.field_refs,L[5])+refs(s.comment_refs,L[6]);
    if(m){
      const fmt=(v,u)=>Number.isFinite(v)?(typeof formatGlobalPair==='function'?formatGlobalPair([String(v),Number.isFinite(u)?String(u):'?']):String(v)+' ± '+(Number.isFinite(u)?String(u):'?')):'—';
      html+='<h5>'+escape(L[7])+'</h5><p>'+escape(L[17])+' · '+page('ame2',m.table_ii_page,'AME2026 II Table II')+'</p><div style="overflow-x:auto"><table><thead><tr>'+[8,9,10,11,12,13].map(i=>'<th scope="col">'+escape(L[i])+'</th>').join('')+'</tr></thead><tbody>'+
        m.measurements.map(x=>'<tr><td>'+escape(x.equation)+'</td><td>'+escape(fmt(x.input,x.input_u))+'</td><td>'+escape(fmt(x.adjusted,x.adjusted_u))+'</td><td>'+escape(x.degree)+' · '+escape(x.status==='primary'?L[14]:x.status==='low weight'?L[15]:x.status)+'</td><td>'+escape(Number.isFinite(x.influence_percent)?x.influence_percent.toFixed(1)+'%':L[16])+'</td><td>'+ref(x.reference)+' · '+page('ame1',x.ame1_page,'AME2026 I')+'</td></tr>').join('')+'</tbody></table></div>';
    }
    return html+'</details>';
  }
  function updateReviewedReferences(state,panel){
    if(evaluationYear!=='2026'||typeof root==='undefined')return;
    const node=panel.querySelector(".nc-state-data").querySelector?.(".nc-reviewed-references");
    if(!node||!root.dataset.catalogue)return;
    const lang=document.documentElement?.lang||'en';
    if(!reviewedReferenceLoad){
      const url=new URL('nuclear-references2026-reviewed.json',new URL(root.dataset.catalogue,location.href));
      reviewedReferenceLoad=fetch(url).then(r=>{if(!r.ok)throw Error('Reference overlay unavailable');return r.json();}).catch(()=>null);
    }
    reviewedReferenceLoad.then(data=>{if(selectedState===state.id&&node.isConnected){if(data)node.innerHTML=reviewedReferenceHTML(data,state,lang);else{node.textContent=({en:'Reviewed reference file unavailable (retry after reload).',zh:'已核验文献文件不可用（请重新加载后重试）。',fi:'Tarkistettu viitetiedosto ei ole saatavilla (lataa uudelleen).',de:'Geprüfte Referenzdatei nicht verfügbar (neu laden).',ja:'検証済み文献ファイルを取得できません（再読み込み）。',fr:'Fichier de références vérifiées indisponible (recharger).'}[lang.split('-')[0]]||'Reviewed reference file unavailable (retry after reload).');}}});
  }
  function nuclearReferenceFields(state,edition){
    const raw=String(state?.ensdf_year||'').trim();
    const y=/^\d{2}$/.test(raw)?Number(raw):null;
    const cutoff=y===null?null:(y<=Number(edition)%100?2000:1900)+y;
    return {raw,cutoff,reference:String(state?.reference||'').trim(),line:state?.source_line??null};
  }
  function nuclearReferenceHTML(state){
    const f=nuclearReferenceFields(state,evaluationYear),is26=evaluationYear==='2026';
    const paper=is26?'https://doi.org/10.1088/1674-1137/aebced':'https://doi.org/10.1088/1674-1137/abddae';
    const massPaper=is26?'https://doi.org/10.1088/1674-1137/aebceb':'https://doi.org/10.1088/1674-1137/abddaf';
    return '<details class="nc-explanation nc-state-references" open><summary>'+escape(T.references_heading||'Evaluated data and references')+'</summary>'+
      '<p><b>ENSDF:</b> '+(f.cutoff==null?'—':escape(String(f.cutoff))+' ('+escape(f.raw)+')')+'<br>'+escape(T.ens_cutoff_note||'Cutoff year consulted by NUBASE, not discovery year.')+
      '<br><b>NSR / '+escape(T.reference_field||'reference field')+':</b> '+(f.reference?escape(f.reference):escape(T.reference_unavailable||'Not supplied in this ASCII record; consult the published Table I and its comments.'))+
      (f.line==null?'':'<br>'+escape(EDITION.nubase)+' · '+escape(T.reference_line||'source line')+' '+f.line)+'</p>'+
      '<p><a href="'+paper+'" target="_blank" rel="noopener noreferrer">'+EDITION.nubase+' · Table I</a> · <a href="'+massPaper+'" target="_blank" rel="noopener noreferrer">'+EDITION.ame+' II</a> · <a href="https://www.nndc.bnl.gov/nsr/" target="_blank" rel="noopener noreferrer">NSR</a> · <a href="https://www.nndc.bnl.gov/ensdfarchivals/" target="_blank" rel="noopener noreferrer">ENSDF</a> · <a href="https://www.nndc.bnl.gov/nudat3/" target="_blank" rel="noopener noreferrer">NuDat 3</a></p>'+
      (is26?'<p><a href="https://amdc.impcas.ac.cn/web/masseval.html" target="_blank" rel="noopener noreferrer">AME2026 / NUBASE2026 · full bibliography (AMDC)</a></p>':'')+'</details>';
  }
  function showStates(r) {
    const group=catalog?.groups.get(r[2].toLowerCase()+(r[0]+r[1])); if(!group)return;
    const panel=document.createElement("div");panel.className="nc-state-list";
    const hintId = "nc-state-" + r[2] + (r[0] + r[1]);
    panel.innerHTML = `
      <h4>${T.state_heading}</h4>
      <details class="nc-explanation"><summary>${T.loaded_hint_toggle}</summary><p class="nc-state-help">${T.state_intro}</p></details>
      <label>${T.state_search}<input type="search" class="nc-state-search" aria-describedby="${hintId}-search"></label>
      <details class="nc-explanation"><summary>${T.loaded_hint_toggle} · ${T.state_search}</summary><p class="nc-state-help" id="${hintId}-search">${T.state_search_hint}</p></details>
      <label>${T.state_class}<select class="nc-state-kind" aria-describedby="${hintId}-class">
        <option value="isomer">${T.state_isomers}</option><option value="all">${T.state_all}</option><option value="unclassified">${T.state_pending}</option>
      </select></label>
      <details class="nc-explanation"><summary>${T.loaded_hint_toggle} · ${T.state_class}</summary><p class="nc-state-help" id="${hintId}-class">${T.state_class_hint}</p></details>
      <details class="zg-control-help"><summary>${T.state_help_title}</summary><p>${T.state_definitions}</p><p>${T.state_values_hint}</p></details>
      <button type="button" class="zg-btn zg-btn-ghost nc-state-reset">${T.state_reset}</button>
      <p class="nc-state-status" role="status"></p><div class="nc-state-buttons"></div><div class="nc-state-data" aria-live="polite"></div>`;
    card.appendChild(panel);
    const target=group.find(s=>s.id===selectedState);
    if(target && !["ground","isomer"].includes(target.kind))panel.querySelector("select").value="all";
    function detail(state) {
      selectedState=state.id;panel.querySelectorAll("[data-state]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.state===state.id?"true":"false"));
      const format=q=>escape(sourceQuantityText(q,unknown));
      const life=state.half_life;
      card.querySelector('.nc-ground-context').textContent=selectedStateContext(state,cardT);
      panel.querySelector(".nc-state-data").innerHTML=`<p><b>${state.A}${escape(state.element)} [${state.label}]</b> · ${escape(T.state_kinds[state.kind])}${state.existence==="withdrawn"?" — "+T.state_withdrawn:state.existence==="questioned"?" — "+T.state_questioned:""}</p><p>${cardT.stateME}: ${format(state.mass_excess)} keV<br>${cardT.excitation}: ${format(state.excitation)} keV<br>T½: ${format(life)} ${escape(life.unit)}<br>Jπ: ${escape(state.spin_parity)}</p><p>${state.ordering_uncertain?"* "+T.state_order_uncertain+". ":""}${state.ordering_inverted?"& "+T.state_order_inverted+". ":""}${escape(T.state_bases[state.classification_basis])}.</p><p>${T.state_model_note}</p>`;
      panel.querySelector(".nc-state-data").innerHTML+=nuclearReferenceHTML(state);
      if(evaluationYear==="2026"){panel.querySelector(".nc-state-data").innerHTML+='<div class="nc-reviewed-references"></div>';updateReviewedReferences(state,panel);}

      // Show the printed publication evidence before the raw ASCII field.
      // Keep edition and exact nuclear-state identity locked during async loading.
      if(evaluationYear==="2026"){
        const detailNode=panel.querySelector(".nc-state-data");
        const evidence=document.createElement("div");evidence.className="nc-published-evidence";
        detailNode.insertBefore(evidence,detailNode.querySelector(".nc-state-references"));
        if(window.ZGNuclearReferenceEvidence)window.ZGNuclearReferenceEvidence.mount(evidence,root.dataset.referenceIndex,state.id,evaluationYear,document.documentElement?.lang||"en");
        else evidence.textContent="AME2026 reference evidence module unavailable.";
      }

      const stateURL=new URL(location.href);stateURL.searchParams.set('nuclide',state.A+state.element);stateURL.searchParams.set('state',state.source_state_index);
      const a=document.createElement("a");a.href=stateURL.href;
      a.dataset.ncStateBookmark='true';
      a.textContent=T.state_link;a.onclick=e=>{e.preventDefault();history.pushState(null,'',a.href);a.textContent=T.state_link_ready;};panel.querySelector(".nc-state-data").appendChild(a);
      if(window.parent!==window)window.parent.postMessage({type:'zg-panel-state',nuclide:state.A+state.element,state:state.source_state_index},location.origin);
    }
    function populate() {
      const q=panel.querySelector("input").value.trim().toLowerCase(), kind=panel.querySelector("select").value;
      const exactLabel = group.some(s => s.label.toLowerCase() === q);
      const visible = group.filter(s => {
        const inClass = kind === "all" || s.kind === "ground" || s.kind === kind;
        const text = `${s.label} ${s.kind} ${T.state_kinds[s.kind]} ${s.excitation.raw} ${s.spin_parity}`.toLowerCase();
        return inClass && (exactLabel ? s.label.toLowerCase() === q : text.includes(q));
      });
      panel.querySelector(".nc-state-status").textContent = visible.length ? T.state_matches.replace("{n}", visible.length).replace("{total}", group.length) : T.state_empty;
      const box=panel.querySelector(".nc-state-buttons");box.innerHTML=visible.map(st=>`<button type="button" data-state="${st.id}" aria-pressed="${selectedState===st.id}">${escape(st.label)} · ${escape(T.state_kinds[st.kind])}${st.source_state_index?" · "+escape(st.excitation.raw)+" ± "+escape(st.excitation.raw_uncertainty||"?")+" keV":""}</button>`).join("");
      box.querySelectorAll("button").forEach(b=>b.onclick=()=>detail(catalog.states.get(b.dataset.state)));
    }
    panel.querySelector(".nc-state-reset").onclick = () => { panel.querySelector("input").value = ""; panel.querySelector("select").value = "isomer"; populate(); panel.querySelector("input").focus(); };
    panel.querySelector("input").oninput=populate;panel.querySelector("select").onchange=populate;populate();detail(target||group[0]);
  }

  /* ---------- chain plot with error bars ---------- */
  const PQ = {
    me: [T.m_me, d => d.me, "MeV"], be: [T.mf_be, d => d.BE, "MeV"], bea: [T.m_bea, d => d.BEA, "MeV/nucleon"], sn: ["Sₙ", d => d.sn, "MeV"], s2n: ["S₂ₙ", d => d.s2n, "MeV"],
    atomic: [T.loaded_atomic, d => d.me ? P.combine([1000/P.constantsFor(P.evaluationYear()).uKeV,d.me],[1000,P.constant(d.A)]) : null, "u"],
    sp: ["Sₚ", d => d.sp, "MeV"], s2p: [T.mf_s2p, d => d.s2p, "MeV"], qbm: ["Q(β⁻)", d => d.qbm, "MeV"], qec: ["Q(EC)", d => d.qec, "MeV"],
    qa: ["Q(α)", d => d.qa, "MeV"], d2n: ["δ₂ₙ = S₂ₙ(N) − S₂ₙ(N+2)", d => d.d2n, "MeV"], dme: [T.m_dme, d => d.me?.e == null ? null : { v: d.me.e * 1000, e: null, est: d.me.est || d.me.sigmaEst, sigmaEst: d.me.sigmaEst, source: d.me.source, uncertainty_model: 'mass standard uncertainty; uncertainty of the uncertainty unavailable' }, "keV"],
    hl: ["log₁₀(T½ / s)", (d, r) => r[6] > -90 && r[6] !== 99 ? { v: r[6] * 1000, e: 0, est: false } : null, ""],
    d3n: [T.m_d3n, d => d.d3n, "MeV"], d3p: [(precisionLanguage==='zh'?'Δₚ⁽³⁾（质子配对）':'Δₚ⁽³⁾'), d => d.d3p, "MeV"],
    d5n: [(precisionLanguage==='zh'?'Δₙ⁽⁵⁾（五点中子配对）':'Δₙ⁽⁵⁾'), d => d.d5n, "MeV"], d5p: [(precisionLanguage==='zh'?'Δₚ⁽⁵⁾（五点质子配对）':'Δₚ⁽⁵⁾'), d => d.d5p, "MeV"], d2p: ["δ₂ₚ = S₂ₚ(Z) − S₂ₚ(Z+2)", d => d.d2p, "MeV"],
    dmod: ["ME(AME) − ME(model)", (d, r) => dmod(r), "MeV"],
    vpn: ["δVpn", d => d.vpn, "MeV"], wig: ["W = δVpn − ½[δVpn(N±2)]", d => d.wig, "MeV"],
    beta2: ["β₂ (model)", d => d.beta2, ""],
  };
  for(const [name,q]of Object.entries(reactionDefinitions))PQ[name]=[q.label,d=>d[name],'MeV'];
  for(const [name,f]of Object.entries(extraFilters))PQ[name]=[filterLabel(name,f),d=>d[name],'MeV'];
  const linear = label => String(label).replace(/,\s*(?:log scale|对数|log|échelle log|対数)\)/, ")"); // chain plots show the value itself, not its logarithm
  const expObj = (v, e) => v == null ? null : { v: v * 1000, e: e == null ? null : e * 1000, est: false };
  PQ.rms = [T.m_rms, (d, r) => { const a = auxGet("props", r); return a ? expObj(a.r, a.sr) : null; }, "fm"];
  PQ.mu = [T.m_mu, (d, r) => { const a = auxGet("props", r); return a ? expObj(a.mu, a.smu) : null; }, "μN"];
  PQ.qmom = [T.m_qmom, (d, r) => { const a = auxGet("props", r); return a ? expObj(a.Q, a.sQ) : null; }, "b"];
  PQ.e2p = [linear(T.m_e2p), (d, r) => { const a = auxGet("be2", r); return a ? expObj(a.E, a.sE) : null; }, "keV"];
  PQ.be2 = [linear(T.m_be2), (d, r) => { const a = auxGet("be2", r); return a ? expObj(a.b, a.sb) : null; }, "e²b²"];
  PQ.beta2e = [T.m_beta2e, (d, r) => { const a = auxGet("be2", r); return a ? expObj(a.beta, a.sbeta) : null; }, ""];
  PQ.mine = [T.m_mine, () => null, ""]; // Custom values are an independent series, never an evaluated reference.
  for (const [name, ed] of [["dame16", "ame2016"], ["dame12", "ame2012"], ["dame03", "ame2003"], ["dame95", "ame1995"], ...(evaluationYear==='2026'?[["dame20","ame2020"]]:[])])
    PQ[name] = [T["m_" + name],
      (d,r)=>{const x=edDiff(ed,r);return x?{v:x.v*1000,e:null,est:x.est,
        uncertainty_model:x.uncertainty_model}:null;}, "keV"];
  // A plotted standard uncertainty is not a linear mass expression. Keep its
  // underlying mass separate for filtering, input labels and CSV provenance.
  // Coordinate counts. Zero is the empty-shell boundary.
  const valenceDefs = {}, shells={Z:[2,8,20,28,50,82],N:[2,8,20,28,50,82,126]};
  const shellKey='zg-shell-closures-v1';
  const validEdges=l=>Array.isArray(l)&&l.length>0&&l.length<=350&&l.every((n,i)=>Number.isInteger(n)&&n>=1&&n<=350&&(!i||n>l[i-1]));
  try{
    const saved=JSON.parse(localStorage.getItem(shellKey));
    if(validEdges(saved?.Z)&&validEdges(saved?.N))Object.assign(shells,{Z:saved.Z,N:saved.N});
  }catch{}
  const shellLabel=k=>valenceDefs[k][0]+' ['+(k.startsWith('val_p_')?shells.Z.join(','):k.startsWith('val_n_')?shells.N.join(','):'Z '+shells.Z.join(',')+' / N '+shells.N.join(','))+']';
  const valenceWords=({
    zh:['价核子数 · 闭壳为 0 · 等距时取粒子','最近壳边界','粒子','空穴','带符号（粒子为正，空穴为负）'],
    fi:['Valenssi · suljettu kuori = 0 · tasatilanteessa hiukkaset','lähin kuoriraja','hiukkaset','aukot','etumerkillinen (+/−)'],
    de:['Valenz · Schalenabschluss = 0 · bei Gleichstand Teilchen','nächste Schalengrenze','Teilchen','Löcher','mit Vorzeichen (+/−)'],
    fr:['Valence · couche fermée = 0 · à égalité, particules','limite la plus proche','particules','trous','avec signe (+/−)'],
    ja:['価核子数 · 閉殻 = 0 · 等距離の場合は粒子','最寄りの殻境界','粒子','空孔','符号付き（粒子＋、空孔−）']
  })[precisionLanguage];
  for (const [axis,symbol,limit] of [[0,'Nₚ',82],[1,'Nₙ',126]]) {
    
    for(const [kind,label] of Object.entries({
      near:'nearest', particle:'particles', hole:'holes', signed:'signed (+p/−h)'
    })){
      const key='val_'+(axis?'n':'p')+'_'+kind;
      valenceDefs[key]=[symbol+' · '+(valenceWords?.[{near:1,particle:2,hole:3,signed:4}[kind]]||label),r=>{const edges=[0,...shells[axis?'N':'Z']];
        const x=r[axis];
        if(!Number.isInteger(x)||x<0)return null;
        const upper=edges.find(y=>y>=x);
        if(upper===x)return 0;
        if(upper===undefined)return kind==='particle'?x-edges.at(-1):null;
        const p=x-edges[edges.indexOf(upper)-1],h=upper-x;
        return kind==='particle'?p:kind==='hole'?h:kind==='signed'&&h<p?-h:Math.min(p,h);
      }];
    }
  }
  // Collective coordinates use unsigned nearest-shell counts.
  for(const [key,label] of Object.entries({val_product:'Nₚ × Nₙ',val_sum:'Nₚ + Nₙ',val_casten:'P = NₚNₙ / (Nₚ + Nₙ)'})){
    valenceDefs[key]=[label,r=>{
      const p=valenceDefs.val_p_near[1](r),n=valenceDefs.val_n_near[1](r);
      if(p==null||n==null)return null;
      return key==='val_product'?p*n:key==='val_sum'?p+n:p+n===0?null:p*n/(p+n);
    }];
  }
  for(const [key,[label,count]] of Object.entries(valenceDefs)){
    // Existing chain adapter divides all ordinate values by 1000.
    PQ[key]=[shellLabel(key),(_,r)=>{
      const v=count(r);
      return v==null?null:{v:1000*v,e:null,est:false,uncertainty_model:shellLabel(key)};
    },'count'];
  }
  const EXPQ = ["rms", "mu", "qmom", "e2p", "be2", "beta2e", "dame20", "dame16", "dame12", "dame03", "dame95", "mine"];
  const dependencyValue=(quantity,derived,value)=>quantity==='dme'||EXPQ.includes(quantity)?derived.me:value;
  const formulaDefinitions={...extraFilters,...reactionDefinitions};
  const offsets=f=>f.terms.map(([z,n])=>'('+z+', '+n+')').join(' · ');
  root.querySelector('.nc-filter-definitions').innerHTML='<table><thead><tr><th>'+escape(T.pq)+'</th><th>'+escape(T.mf_formula)+'</th><th>'+escape(T.mf_neighbours)+'</th></tr></thead><tbody>'+Object.entries(formulaDefinitions).map(([name,f])=>'<tr><th>'+(name==='RN'?'<i>R</i><sub>N</sub>':name==='RN_OES'?'<i>R</i><sub>N</sub><sup>OES</sup>':escape(f.label||filterLabel(name,f)))+'</th><td>'+escape(f.formula)+(f.explanation?'<br>'+escape(f.explanation):'')+'</td><td>'+escape(offsets(f))+'</td></tr>').join('')+'</tbody></table>';
  function filterFormula(){
    if(typeof refreshExplanation==='function')refreshExplanation();
    const f=formulaDefinitions[pq.value],box=root.querySelector('.nc-filter-formula');box.hidden=!f;
    box.style.whiteSpace='pre-line';box.textContent=f?.kind==='oes'?[f.formula,f.explanation,f.inputs,T.mf_neighbours+' · '+offsets(f)].join('\n'):f?(f.label||(curvature(pq.value)?PQ[pq.value][0]:pq.value))+' · '+f.formula+(f.explanation?' · '+f.explanation:'')+' · '+T.mf_neighbours+': '+offsets(f):'';
  }
  const shellX=document.createElement('select');
  shellX.setAttribute('aria-label','Chain X coordinate');
  shellX.add(new Option('X · automatic',''));
  const panels=[];
  // Strict, human-readable shell policy and coordinate input codecs. Blank is
  // missing, never zero; no mass measurement is inferred from coordinates.
  const shellCodec=(()=>{
    function integer(s,min,max){if(!/^\d+$/.test(String(s).trim()))throw Error('Use integer coordinates');const n=Number(s);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('Coordinate outside '+min+'–'+max);return n;}
    function policy(o){if(!o||!validEdges(o.Z)||!validEdges(o.N))throw Error('Both closure lists must contain unique increasing integers 1–350');return {Z:[...o.Z],N:[...o.N]};}
    function table(raw,header,maxRows){
      if(typeof raw!=='string'||raw.length>200000)throw Error('Missing or oversized table');
      const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(l=>l.trim());
      const sep=lines[0]?.includes('\t')?'\t':',';
      if(lines.shift()?.split(sep).map(s=>s.trim()).join(',')!==header)throw Error('Expected header '+header);
      if(!lines.length||lines.length>maxRows)throw Error('Table requires 1–'+maxRows+' rows');
      return lines.map((l,i)=>{const a=l.split(sep).map(s=>s.trim());if(a.length!==2)throw Error('Invalid row '+(i+2));return a;});
    }
    function parse(raw){
      const o={Z:[],N:[]};for(const [a,s] of table(raw,'axis,closure',700)){if(!Object.hasOwn(o,a))throw Error('Axis must be Z or N');o[a].push(integer(s,1,350));}
      return policy(o);
    }
    function serialize(o,sep){const p=policy(o);return ['axis'+sep+'closure',...['Z','N'].flatMap(a=>p[a].map(n=>a+sep+n))].join('\n')+'\n';}
    function coordinates(raw){return table(raw,'Z,N',500).map(([z,n])=>[integer(z,1,118),integer(n,0,350)]);}
    return {policy,parse,serialize,coordinates};
  })();
  const shellDefaults=()=>({Z:MAGIC.slice(0,-1),N:MAGIC.slice()});
  const shellPresets=[
    ['Standard reference',{}],['Light nuclei · test Z=14, N=16',{Z:[14],N:[16]}],
    ['Neutron-rich Ca · test N=32,34',{N:[32,34]}],
    ['N=40 and Z=40 hypothesis',{Z:[40],N:[40]}],
    ['Rare earth · test Z=64, N=64',{Z:[64],N:[64]}],
    ['Heavy nuclei · test Z=100, N=184 (geometry only at N=184)',{Z:[100],N:[184]}]
  ];
  function presetPolicy(index){const d=shellDefaults(),extra=shellPresets[index][1];for(const a of ['Z','N'])d[a]=[...new Set([...d[a],...(extra[a]||[])])].sort((a,b)=>a-b);return d;}
  function applyShellPolicy(policy,{persist=true,refresh=true,plot=true}={}){
    const checked=shellCodec.policy(policy);Object.assign(shells,checked);panels.forEach(fn=>fn());
    let saved=false;if(persist)try{localStorage.setItem(shellKey,JSON.stringify(shells));saved=true;}catch{}
    for(const opt of document.querySelectorAll('select[data-studio=chainCoordinate] option'))if(valenceDefs[opt.value])opt.textContent=shellLabel(opt.value);
    for(const k in valenceDefs){PQ[k][0]=shellLabel(k);const o=pq.querySelector('[value="'+k+'"]');if(o)o.textContent=PQ[k][0];}
    if(plot)plotChain();if(typeof root!=='undefined')root.dispatchEvent(new CustomEvent('zg-shell-policy-change',{detail:shellCodec.policy(shells)}));if(refresh)document.querySelector('[data-studio-action=refresh]')?.click();
    return saved;
  }
  function shellCoordinateRows(raw){
    const keys=Object.keys(valenceDefs),data=shellCodec.coordinates(raw);
    return {header:['Z','N','A','closure_Z','closure_N',...keys,'basis'],rows:data.map(r=>[...r,r[0]+r[1],shells.Z.join(';'),shells.N.join(';'),...keys.map(k=>valenceDefs[k][1](r)??''),'coordinate-only; no measured masses'])};
  }
  function shellDownload(name,raw,type){window.zgExport.save(new Blob([raw],{type}),name);}
  function shellPanel(parent){
    const box=document.createElement('details');box.className='nc-shell-workspace';box.dataset.shellWorkspace='';
    box.style.cssText='max-width:100%;min-width:0;flex:1 1 100%;padding:.4rem;border:1px solid #8294aa66;border-radius:8px';
    box.innerHTML='<summary>Shell closures · Z / N</summary>'+
      '<p class="zg-small">Shell policy defines valence particles and holes; it does not change masses or filter nuclei. Try the Ca example, compare the coordinate counts below, and apply the revised policy. To restrict nuclei, use the separate N/Z gate. To plot a mass quantity, open Shell explorer. Candidate closures are hypotheses, not proof of magicity.</p>'+
      '<div class="nc-bar"><label>Z <input size="22" data-shell-z></label> <label>N <input size="24" data-shell-n></label> <button type="button" data-shell-apply>Apply closure policy</button> <button type="button" data-shell-reset>Restore standard policy</button> <button type="button" data-shell-discard>Discard draft</button></div>'+
      '<p role="status" data-shell-status aria-live="polite"></p><p data-shell-active class="zg-small"></p><p data-shell-draft class="zg-small"></p>'+
      '<details open><summary>Shared physical gate · main CoN / 3D / 2D / chains</summary><p class="zg-small">Bounds are inclusive. Blank means unbounded. Applying only the gate preserves the current Studio view and other filters. Closure policy and gate are independent.</p><div class="nc-bar"><label>N min <input type="number" min="0" max="999" step="1" data-shell-gate="nMin" style="width:5rem"></label><label>N max <input type="number" min="0" max="999" step="1" data-shell-gate="nMax" style="width:5rem"></label><label>Z min <input type="number" min="0" max="999" step="1" data-shell-gate="zMin" style="width:5rem"></label><label>Z max <input type="number" min="0" max="999" step="1" data-shell-gate="zMax" style="width:5rem"></label><button type="button" data-shell-gate-apply>Apply gate only</button><button type="button" data-shell-gate-copy>Copy active gate</button><button type="button" data-shell-gate-off>Gate off</button></div><p class="zg-small" data-shell-gate-status></p><button type="button" data-shell-open-explorer>Open Shell explorer · build / export plots</button></details>'+
      '<small>Closed = 0. Ties use particles. Beyond the last closure only particles are defined. Nₚ × Nₙ, sum and P use unsigned nearest counts; P at 0/0 is missing. Folded X uses markers only. Unknown is blank, not zero.</small>'+
      '<details><summary>Save / load closure table (CSV / TXT)</summary><p class="zg-small">Exports the applied policy. Load or paste an axis,closure table to stage edits; Apply is required to change the plot.</p><textarea data-shell-policy rows="5" aria-label="Closure policy table" style="width:100%;max-width:100%"></textarea><div class="nc-bar"><button type="button" data-shell-stage>Stage table</button><button type="button" data-shell-save="csv">Save policy CSV</button><button type="button" data-shell-save="txt">Save policy TXT</button><label>Load policy file <input type="file" accept=".csv,.txt,.tsv" data-shell-file></label></div></details>'+
      '<details open><summary>Coordinate examples / user input / count report</summary><p class="zg-small">Enter Z,N rows (CSV or tab-separated TXT). Counts below use the applied policy, independent of evaluated masses. Download includes both closure lists and all valence definitions per row.</p><label>Example nuclei <select data-shell-coordinate-example><option value="magic">Doubly magic / nearby</option><option value="ca">Ca isotopes, N=28–36</option><option value="heavy">Beyond last closure / N=184</option><option value="tie">Mid-shell and boundary</option><option value="ni">Ni isotopes · N=28–50</option><option value="sn">Sn isotopes · N=50–82</option><option value="pb">Pb isotopes · N=120–130</option></select></label><textarea data-shell-coordinates rows="6" aria-label="User Z,N coordinate table" style="width:100%;max-width:100%"></textarea><div class="nc-bar"><label>Load coordinate file <input type="file" accept=".csv,.txt,.tsv" data-shell-coordinate-file></label><button type="button" data-shell-count>Calculate counts</button><button type="button" data-shell-count-gate>Stage bounding gate from coordinates</button><button type="button" data-shell-count-save="csv">Save counts CSV</button><button type="button" data-shell-count-save="txt">Save counts TXT</button></div><div data-shell-result style="overflow:auto;max-height:19rem"></div></details>';
    const q=s=>box.querySelector(s),fields=[q('[data-shell-z]'),q('[data-shell-n]')],msg=q('[data-shell-status]'),policy=q('[data-shell-policy]'),coord=q('[data-shell-coordinates]'),result=q('[data-shell-result]');
    const readDraft=()=>shellCodec.policy(Object.fromEntries(['Z','N'].map((a,i)=>[a,fields[i].value.trim().split(/[,，\s]+/).map(x=>/^\d+$/.test(x)?Number(x):NaN)])));
    const showDraft=()=>{try{const d=readDraft();q('[data-shell-draft]').textContent=['Z','N'].map(a=>a+': added '+(d[a].filter(x=>!shells[a].includes(x)).join(', ')||'none')+'; removed '+(shells[a].filter(x=>!d[a].includes(x)).join(', ')||'none')).join(' · ');}catch(e){q('[data-shell-draft]').textContent=e.message;}};
    const setDraft=o=>{fields.forEach((f,i)=>f.value=o[i?'N':'Z'].join(','));showDraft();};
    fields.forEach(f=>f.addEventListener('input',showDraft));
    const sync=()=>{setDraft(shells);q('[data-shell-active]').textContent='Applied policy · Z: '+shells.Z.join(', ')+' · N: '+shells.N.join(', ');policy.value=shellCodec.serialize(shells,'\t');result.textContent='Counts use applied policy; calculate to refresh.';};
    function act(fn){try{fn();}catch(e){msg.textContent=e.message;}}
    const examples=document.createElement('select');examples.setAttribute('aria-label','Try a candidate closure');examples.add(new Option('Add candidate…',''));
    for(const a of ['Z','N'])for(const c of [14,16,32,34,40,64,100,184]){if(a==='Z'&&c===184)continue;examples.add(new Option(a+' = '+c,a+c));}
    examples.onchange=()=>act(()=>{if(!examples.value)return;const d=readDraft(),a=examples.value[0];d[a]=[...new Set([...d[a],Number(examples.value.slice(1))])].sort((x,y)=>x-y);setDraft(d);msg.textContent='Review and press Apply';examples.value='';});
    const presets=document.createElement('select');presets.setAttribute('aria-label','Shell policy example');presets.add(new Option('Stage example…',''));
    shellPresets.forEach(([label],i)=>presets.add(new Option(label,String(i))));
    presets.onchange=()=>act(()=>{if(presets.value==='')return;setDraft(presetPolicy(Number(presets.value)));msg.textContent='Example staged; review and press Apply';presets.value='';});
    q('[data-shell-apply]').before(presets,examples);
    panels.push(sync);sync();parent.append(box);
    q('[data-shell-discard]').onclick=()=>{sync();msg.textContent='Draft discarded; applied policy unchanged';};
    const gateFields=Object.fromEntries([...box.querySelectorAll('[data-shell-gate]')].map(e=>[e.dataset.shellGate,e]));
    const sharedRoot=typeof root!=='undefined'?root:null;
    const writeGate=g=>{for(const [k,e] of Object.entries(gateFields))e.value=g?.[k]??'';};
    const gateStatus=()=>{const g=sharedRoot?.zgGetCoordinateGate?.();q('[data-shell-gate-status]').textContent=g?.enabled?'Active gate N '+(g.nMin??'any')+'–'+(g.nMax??'any')+' · Z '+(g.zMin??'any')+'–'+(g.zMax??'any'):'Shared gate off';};
    sharedRoot?.addEventListener('zg-nz-gate-change',gateStatus);writeGate(sharedRoot?.zgGetCoordinateGate?.());gateStatus();
    q('[data-shell-gate-copy]').onclick=()=>{writeGate(sharedRoot?.zgGetCoordinateGate?.());msg.textContent='Active gate copied to draft';};
    q('[data-shell-gate-apply]').onclick=()=>act(()=>{if(Object.values(gateFields).some(e=>e.validity.badInput))throw Error('Use integer bounds');const raw=Object.fromEntries(Object.entries(gateFields).map(([k,e])=>[k,e.value]));if(!sharedRoot?.zgSetCoordinateGate?.(true,raw))throw Error('Invalid or unavailable shared gate; previous gate retained');msg.textContent='Shared N/Z gate applied; existing plot controls retained';});
    q('[data-shell-gate-off]').onclick=()=>act(()=>{if(!sharedRoot?.zgSetCoordinateGate?.(false,{}))throw Error('Shared gate unavailable');msg.textContent='Shared gate disabled';});
    q('[data-shell-open-explorer]').onclick=async()=>{
      const btn=q('[data-shell-open-explorer]');btn.disabled=true;msg.textContent='Opening Shell explorer…';
      try{
        const studio=sharedRoot?.querySelector('[data-nc-studio]');if(!studio)throw Error('Nuclear Studio is unavailable on this page');
        studio.open=true;
        const explorer=await new Promise((resolve,reject)=>{
          let timer,observer;
          const finish=(error,value)=>{clearTimeout(timer);observer?.disconnect();error?reject(error):resolve(value);};
          const check=()=>{const el=studio.querySelector('[data-shell-gallery]');if(el&&studio.dataset.studioMounted==='true')finish(null,el);else if(studio.dataset.studioState==='error')finish(Error(studio.dataset.studioError||'Studio failed to initialize'));};
          observer=new MutationObserver(check);observer.observe(studio,{childList:true,subtree:true,attributes:true,attributeFilter:['data-studio-mounted','data-studio-state','data-studio-error']});
          timer=setTimeout(()=>finish(Error('Shell explorer did not initialize within 30 seconds; reload the page and retry')),30000);check();
        });
        for(let e=explorer;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;explorer.scrollIntoView({block:'start',behavior:'smooth'});msg.textContent='Shell explorer opened. Choose a worked example, preview it, then plot.';
      }catch(e){msg.textContent=e.message;}finally{btn.disabled=false;}
    };
    q('[data-shell-count-gate]').onclick=()=>act(()=>{const points=shellCodec.coordinates(coord.value),Z=points.map(r=>r[0]),N=points.map(r=>r[1]);writeGate({nMin:Math.min(...N),nMax:Math.max(...N),zMin:Math.min(...Z),zMax:Math.max(...Z)});msg.textContent='Bounding rectangle staged (includes intermediate nuclei); press Apply gate only';});
    q('[data-shell-apply]').onclick=()=>act(()=>{const saved=applyShellPolicy(readDraft());const receipt=saved?'Applied and saved in this browser':'Applied; browser storage unavailable. Download policy.';try{const t=calculate(false);msg.textContent=receipt+' · '+t.rows.length+(t.rows.length===1?' coordinate row ':' coordinate rows ')+'recalculated. Mass values and physical gate are unchanged.';}catch(err){msg.textContent=receipt+' · Coordinate report not recalculated: '+err.message;}});
    q('[data-shell-reset]').onclick=()=>act(()=>{applyShellPolicy(shellDefaults());try{calculate(false);}catch{}msg.textContent='Standard reference restored. Physical gate unchanged.';});
    q('[data-shell-stage]').onclick=()=>act(()=>{setDraft(shellCodec.parse(policy.value));msg.textContent='Valid policy staged; press Apply';});
    q('[data-shell-file]').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>200000)throw Error('File too large');const raw=await f.text();setDraft(shellCodec.parse(raw));policy.value=raw;msg.textContent='Valid file staged; press Apply';}catch(err){msg.textContent=err.message;}finally{e.target.value='';}};
    for(const b of box.querySelectorAll('[data-shell-save]'))b.onclick=()=>act(()=>{const format=b.dataset.shellSave;shellDownload('shell-policy.'+format,shellCodec.serialize(shells,format==='csv'?',':'\t'),'text/plain;charset=utf-8');msg.textContent='Download requested: applied closure policy';});
    const coordinateExamples={magic:'Z,N\n8,8\n20,20\n28,50\n50,50\n50,82\n82,126',ca:'Z,N\n20,28\n20,29\n20,30\n20,31\n20,32\n20,33\n20,34\n20,35\n20,36',heavy:'Z,N\n82,126\n83,127\n100,150\n114,184',tie:'Z,N\n5,5\n14,14\n39,39\n50,50\n82,126',ni:['Z,N',...Array.from({length:23},(_,i)=>'28,'+(28+i))].join('\n'),sn:['Z,N',...Array.from({length:33},(_,i)=>'50,'+(50+i))].join('\n'),pb:['Z,N',...Array.from({length:11},(_,i)=>'82,'+(120+i))].join('\n')};
    q('[data-shell-coordinate-example]').onchange=e=>{coord.value=coordinateExamples[e.target.value];act(()=>calculate());};coord.value=coordinateExamples.magic;coord.oninput=()=>{result.textContent='Input edited. Press Calculate counts to refresh.';};
    q('[data-shell-coordinate-file]').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>200000)throw Error('File too large');const raw=await f.text();shellCodec.coordinates(raw);coord.value=raw;result.replaceChildren();msg.textContent='Coordinate table loaded; press Calculate counts';}catch(err){msg.textContent=err.message;}finally{e.target.value='';}};
    function calculate(showStatus=true){const t=shellCoordinateRows(coord.value),table=document.createElement('table');const add=(values,tag,parent)=>{const tr=document.createElement('tr');for(const v of values){const td=document.createElement(tag);td.textContent=v===''?'—':String(v);tr.append(td);}parent.append(tr);};const h=table.createTHead(),body=table.createTBody();add(t.header,'th',h);for(const r of t.rows)add(r,'td',body);result.replaceChildren(table);if(showStatus)msg.textContent=t.rows.length+(t.rows.length===1?' coordinate row ':' coordinate rows ')+'calculated under applied policy';return t;}
    q('[data-shell-count]').onclick=()=>act(calculate);calculate(false);
    for(const b of box.querySelectorAll('[data-shell-count-save]'))b.onclick=()=>act(()=>{const t=calculate(),format=b.dataset.shellCountSave,sep=format==='csv'?',':'\t';shellDownload('shell-coordinate-counts.'+format,[t.header,...t.rows].map(r=>r.join(sep)).join('\n')+'\n','text/plain;charset=utf-8');});
  }
  window.ZGShells={shells,panel:shellPanel,count:(k,r)=>valenceDefs[k]?.[1]([r.Z,r.N]),label:shellLabel,validate:shellCodec.policy,parse:shellCodec.parse,serialize:shellCodec.serialize,apply:applyShellPolicy,snapshot:()=>shellCodec.policy(shells)};
  pq.innerHTML = window.ZGMassQuantityMenu.html(Object.fromEntries(Object.entries(PQ).map(([k,v])=>[k,v[0]])),T);
  const groupValence=document.createElement('optgroup');
  groupValence.label=valenceWords?.[0]||'Valence · closed = 0 · ties → particles';
  for(const [key,[label]] of Object.entries(valenceDefs)){
    pq.querySelector('option[value="'+key+'"]')?.remove();
    groupValence.append(new Option(shellLabel(key),key));shellX.add(new Option(label,key));
  }
  pq.append(groupValence);
  (pchain.closest('label')||pchain).after(shellX);shellPanel(pchain.closest('label')?.parentElement||pchain.parentElement);
  shellX.onchange=()=>{for(const k of ['x0','x1'])chainInput(k).value='';plotChain();};
  pq.value = "s2n";
  const curvature=k=>k==='RN'||k==='RN_OES';
  const opposite=k=>k==='RN'?'RN_OES':'RN';
  const pairControls=document.createElement('span');
  const pairText=({zh:['联动核素图与链图','同时显示两条 AME 曲线'],fi:['Yhdistä kartta ja ketju','Molemmat AME-käyrät'],de:['Karte und Kette koppeln','Beide AME-Kurven'],ja:['核図表と系列を連動','両方の AME 曲線'],fr:['Lier carte et chaîne','Deux courbes AME']})[precisionLanguage]||['Link chart and chain','Both AME curves'];
  pairControls.innerHTML='<label><input type="checkbox" name="nc-r-link" checked> '+pairText[0]+'</label> <label><input type="checkbox" name="nc-r-both"> '+pairText[1]+'</label>';
  pq.closest('label').after(pairControls);
  const [linked,compare]=pairControls.querySelectorAll('input');
  const comparing=()=>curvature(pq.value)&&compare.checked&&root.querySelector('[data-series=ame]').checked;
  function linkCurvature(fromChart){
    const value=fromChart?sel.value:pq.value;
    if(linked.checked&&curvature(value)){
      if(fromChart&&pq.value!==value){pq.value=value;plotChain(pin||undefined);}
      if(!fromChart&&sel.value!==value){sel.value=value;changeColourMode();}
    }
    pairControls.hidden=!curvature(sel.value)&&!curvature(pq.value);
    compare.disabled=!curvature(pq.value);
  }
  pairControls.hidden=true;
  linked.onchange=()=>linkCurvature(!curvature(pq.value));
  compare.onchange=()=>plotChain();


  const palette=['#167d45','#b94e00','#0095a8','#7352bd','#96610b','#0d807b','#c54646','#525d76','#668100','#874d70','#566bba','#8b651f'];
  const labelStyles=new Map(),labelColors=['#b41c81','#008080','#d2691e','#6a5acd','#228b22','#dc143c','#4682b4'];
  const markerPairs=[['diamond','square'],['triangle','down'],['circle','hexagon'],['star','diamond'],['hexagon','triangle'],['square','star']];
  function labelStyle(labels=['New']){
    const key=JSON.stringify(labels.length?labels:['New']);
    if(!labelStyles.has(key)){const i=labelStyles.size,pair=markerPairs[i%markerPairs.length];labelStyles.set(key,{labels:labels.length?labels:['New'],color:labelColors[i%labelColors.length],loaded:pair[0],hybrid:pair[1]});}
    return {key,...labelStyles.get(key)};
  }
  labelStyle();
  const referenceName=()=>['rms','mu','qmom'].includes(pq.value)?'IAEA LiveChart':['e2p','be2','beta2e'].includes(pq.value)?'NNDC B(E2)':pq.value==='mine'?T.mine_no_reference:EDITION.ame;
  const seriesMeta=(k,labels)=>{
    if((k==='ame'||k==='paired')&&comparing()){
      const other=k==='paired',key=other?opposite(pq.value):pq.value,name=EDITION.ame+' · '+(key==='RN'?'R(N)':'(−1)ᴺ R(N)');
      return {id:k,key:k,name,short:name,color:other?'#c45309':'#3b5bdb',shape:other?'diamond':'circle'};
    }
    if(k==='mine')return {id:k,key:k,name:USER.typed?.label||T.m_mine,short:USER.typed?.label||T.m_mine,color:'#b41c81',shape:'diamond'};
    if(k==='loaded-isomer'){
      const style=labelStyle(labels),name=style.labels.join(' / ')+' · '+(T.loaded_isomer_series||'Measured isomer ME');
      return {id:k,key:k+':'+style.key,labelKey:style.key,name,short:name,color:style.color,shape:'star',open:false};
    }
    if(['loaded','hybrid'].includes(k)){
      const style=labelStyle(labels),name=style.labels.join(' / ')+(k==='hybrid'?' + '+EDITION.ame:'');
      return {id:k,key:k+':'+style.key,labelKey:style.key,name,short:name,color:style.color,shape:style[k],open:false};
    }
    return k==='ame'?{id:k,key:k,name:referenceName(),short:referenceName(),color:'#3b5bdb',shape:'circle'}:{id:k,key:k,name:MOD[k]?.name||modelIndex?.[k]?.name||k,short:(MOD[k]?.name||k).split(' (')[0],color:palette[Object.keys(modelIndex||{}).indexOf(k)%palette.length],shape:'model'};
  };
  const inSeries=(p,s)=>p.styleKey===s.key;
  const chainColor=group=>{const groups=legendGroups;return groups.length>1?'hsl('+groups.indexOf(group)/groups.length*300+',75%,45%)':'#3b5bdb';};
  /* Chain-plot view controls: include/leave out extrapolated (#) values, one Reset for this plot, and a line that says what is not on view. */
  const chainWords=({
    zh:['包含 {e} 外推值（#）','重置核素链图','恢复本图的全部默认设置与完整坐标范围；保留所选核素、物理量、核素链类型和已导入数据。','视图内 {n} / {t} 个点','{n} 个点在坐标范围外','已排除 {n} 个外推值（#）','{n} 个点被图例隐藏','{n} 个点无已知不确定度（无误差棒）','{n} 个误差棒小于标记','显示全部点','“仅实测”筛选已排除外推值。','外推值（#）'],
    fi:['Sisällytä {e}-ekstrapoloidut arvot (#)','Palauta ketjukuvaaja','Palauttaa tämän kuvaajan oletusasetukset ja koko akselialueen. Valittu nuklidi, suure, ketjutyyppi ja tuodut tiedot säilyvät.','{n} / {t} pistettä näkyvissä','{n} akselialueen ulkopuolella','{n} ekstrapoloitua (#) jätetty pois','{n} piilotettu selitteessä','{n} ilman tunnettua epävarmuutta (ei virhepalkkia)','{n} virhepalkkia symbolia pienempiä','Näytä kaikki pisteet','Vain mitatut -suodatin jättää ekstrapoloidut jo pois.','Ekstrapoloidut (#)'],
    de:['Extrapolierte {e}-Werte (#) einbeziehen','Kettendiagramm zurücksetzen','Stellt alle Standardeinstellungen und den vollen Achsenbereich dieses Diagramms wieder her. Nuklid, Größe, Kettentyp und importierte Daten bleiben erhalten.','{n} von {t} Punkten sichtbar','{n} außerhalb des Achsenbereichs','{n} extrapolierte (#) weggelassen','{n} in der Legende verborgen','{n} ohne bekannte Unsicherheit (kein Balken)','{n} Fehlerbalken kleiner als das Symbol','Alle Punkte zeigen','Der Filter „nur gemessen“ schließt extrapolierte Werte bereits aus.','Extrapoliert (#)'],
    ja:['{e} の外挿値（#）を含める','系列図をリセット','この図の設定と軸範囲をすべて既定に戻します。選択核種、物理量、系列の種類、読み込んだデータは保持します。','表示中 {n} / {t} 点','軸範囲外 {n} 点','外挿値（#）{n} 点を除外','凡例で非表示 {n} 点','不確かさ不明 {n} 点（誤差棒なし）','記号より小さい誤差棒 {n} 本','すべての点を表示','「測定値のみ」フィルターが外挿値をすでに除外しています。','外挿値（#）'],
    fr:['Inclure les valeurs extrapolées {e} (#)','Réinitialiser le graphique','Rétablit tous les réglages par défaut et l’étendue complète des axes de ce graphique. Le nucléide, la grandeur, le type de chaîne et les données importées sont conservés.','{n} point(s) sur {t} visible(s)','{n} hors des axes','{n} extrapolée(s) (#) exclue(s)','{n} masqué(s) dans la légende','{n} sans incertitude connue (pas de barre)','{n} barre(s) plus petite(s) que le symbole','Afficher tous les points','Le filtre « mesurées » exclut déjà les valeurs extrapolées.','Extrapolées (#)']
  })[(document.documentElement.lang||'en').split('-')[0]]||['Include {e} extrapolated values (#)','Reset chain plot','Restores every default setting and the full axis range of this plot. The selected nuclide, quantity, chain type and imported data are kept.','{n} of {t} points in view','{n} outside the axis range','{n} extrapolated (#) left out','{n} hidden in the legend','{n} without a known uncertainty (no bar)','{n} error bars smaller than the symbol','Show all points','The measured-only filter already leaves extrapolated values out.','Extrapolated (#)'];
  const estControl=document.createElement('input');estControl.type='checkbox';estControl.name='nc-est';estControl.defaultChecked=true;
  chainInput('exp-filter').value='all'; // a reloaded page must not keep an older choice
  {const lab=document.createElement('label');lab.className='nc-chk';lab.append(estControl,document.createTextNode(' '+chainWords[0].replace('{e}',EDITION.ame)));chainInput('err').closest('label').after(lab);}
  const chainReset=document.createElement('button');chainReset.type='button';chainReset.className='zg-btn zg-btn-ghost';chainReset.dataset.plot='reset';chainReset.textContent='↺ '+chainWords[1];chainReset.title=chainWords[2];
  root.querySelector('[data-plot=fit]').after(chainReset);
  const viewNote=document.createElement('p');viewNote.className='nc-view-note zg-small';viewNote.setAttribute('role','status');pc.after(viewNote);
  let excludedEst=0,axisBeforeZoom=null,lastChainView=null;
  const axisFields=['xscale','yscale','axis-x0','axis-x1','axis-y0','axis-y1'];
  // A mouse or touch zoom belongs to the curve it was made on. Never carry its limits to another chain or quantity, where they would cut off data.
  function releaseStaleZoom(own){
    const now={chain:[pchain.value,own,shellX.value].join(),q:pq.value},before=lastChainView;lastChainView=now;
    if(!axisBeforeZoom||!before)return;
    const stale=before.chain!==now.chain?['x','y']:before.q!==now.q?['y']:[];
    for(const axis of stale)if(chainInput(axis+'scale').value==='manual'){
      chainInput(axis+'scale').value=axisBeforeZoom[axis];for(const end of ['0','1'])chainInput('axis-'+axis+end).value='';
    }
    if(!['x','y'].some(axis=>chainInput(axis+'scale').value==='manual'))axisBeforeZoom=null;
  }
  function updateViewNote(){
    viewNote.replaceChildren();if(!chain||!plotDomain)return;
    const geom=plotGeom(plotDomain,pc._cw,pc._ch),radius=((plotPts.groups||[]).length>1?2.8:3.6)*chainStyle().markerDiameter/7.2;
    const v=CP.viewSummary(plotPts.concat(modPts),plotDomain,(geom.bottom-geom.T)/(plotDomain.y1-plotDomain.y0),radius);
    const hiddenPoints=legendPoints.length-plotPts.length-modPts.length,errOn=chainInput('err').checked,say=(i,n)=>chainWords[i].replace('{n}',n).replace('{t}',v.total);
    const parts=[say(3,v.inside)];
    if(v.outside)parts.push(say(4,v.outside));
    if(excludedEst)parts.push(say(5,excludedEst));
    if(hiddenPoints)parts.push(say(6,hiddenPoints));
    if(errOn){const n=plotPts.filter(p=>p.e==null).length;if(n)parts.push(say(7,n));if(v.small)parts.push(say(8,v.small));}
    viewNote.append(parts.join(' · '));
    Object.assign(viewNote.dataset,{inside:v.inside,total:v.total,outside:v.outside,excluded:excludedEst,hidden:hiddenPoints});
    viewNote.classList.toggle('nc-view-cut',!!(v.outside||hiddenPoints));
    if(v.outside||hiddenPoints){
      const all=document.createElement('button');all.type='button';all.className='zg-btn zg-btn-ghost';all.dataset.plot='all';all.textContent=chainWords[9];
      all.onclick=()=>{hiddenLegend.clear();legendFocus=null;fitPlot();};viewNote.append(' ',all);
    }
  }
  const chainDefaults=['lines','gap-lines','import-lines','err','est','linemode','dodge','muteame','merge','legendsplit','pubpreset','exp-filter','max-sigma','axis-errors','band','residual','reference-ring','range','c0','c1','x0','x1',...axisFields];
  function resetChainPlot(){
    for(const name of chainDefaults){
      const el=chainInput(name);if(!el)continue;
      if(el.type==='checkbox')el.checked=el.defaultChecked;
      else if(el.tagName==='SELECT')el.selectedIndex=Math.max(0,[...el.options].findIndex(o=>o.defaultSelected));
      else el.value=el.defaultValue;
    }
    root.querySelector('.nc-prange-in').hidden=!chainInput('range').checked;
    for(const k of Object.keys(rangeMemory))delete rangeMemory[k];
    // Series: evaluated values and everything the user imported are on; theory curves are off.
    const imported=[...inputTable?.active.values()||[]],ground=imported.some(r=>!r.state.source_state_index),isomers=imported.some(r=>r.state.source_state_index>0);
    for(const [id,on] of [['ame',true],['mine',true],['loaded',ground],['hybrid',ground]])root.querySelector('[data-series='+id+']').checked=on;
    if(chainInput('show-isomer-me'))chainInput('show-isomer-me').checked=isomers;
    root.querySelectorAll('[data-model-series]').forEach(el=>{el.checked=false;});
    compare.checked=false;shellX.value='';
    hiddenLegend.clear();legendFocus=null;legendOnFigure=true;pointsShown=true;axisBeforeZoom=null;
    chainFigureStyle.reset?.();
    plotChain();
  }
  chainReset.onclick=resetChainPlot;
  /* Publication options of the chain plot: line mode, marker offset (dodge) and a grey AME2020 reference. They change only the drawing. */
  const AME_GREY='#8a8f98';
  const chainOpt=()=>({lines:chainInput('lines').checked,mode:chainInput('linemode')?.value||'series',dodge:Math.max(0,Math.min(.4,Number(chainInput('dodge')?.value)||0)),mute:!!chainInput('muteame')?.checked});
  const muteActive=()=>chainOpt().mute&&plotPts.some(p=>p.series!=='ame');
  const shiftOf=series=>CP.seriesShift(series,chainOpt().dodge);
  const pointColor=(p,s)=>s.id==='ame'?(muteActive()?AME_GREY:chainColor(p.g)):s.color;
  const legendColor=s=>s.id==='ame'&&muteActive()?AME_GREY:s.color;
  let markerSignature='';
  function markerControls(){
    const current=new Set();
    for(const active of inputTable?.active.values()||[])if(!active.state.source_state_index)current.add(labelStyle(MM.labels(active.value,inputTable)).key);
    for(const s of legendSeries)if(s.labelKey)current.add(s.labelKey);
    if(!current.size)current.add(labelStyle().key);
    const entries=[...labelStyles].filter(([key])=>current.has(key)),signature=JSON.stringify(entries.map(([key])=>key));if(signature===markerSignature)return;markerSignature=signature;
    root.querySelector('.nc-marker-rows').innerHTML=entries.map(([key,s])=>'<fieldset class="nc-marker-row" data-marker-key="'+escape(key)+'"><legend>'+escape(s.labels.join(' / '))+'</legend>'+['loaded','hybrid'].map(k=>'<label>'+escape(k==='loaded'?T.marker_new:T.marker_hybrid)+' <select data-marker-kind="'+k+'" aria-label="'+escape(s.labels.join(' / ')+' — '+(k==='loaded'?T.marker_new:T.marker_hybrid))+'">'+Object.keys(CP.markers).map(shape=>'<option value="'+shape+'"'+(s[k]===shape?' selected':'')+'>'+CP.markers[shape][0]+' / '+CP.markers[shape][1]+'# '+escape(T.marker_names[shape])+'</option>').join('')+'</select></label>').join('')+'<label>'+escape(T.marker_color)+' <select data-marker-kind="color" aria-label="'+escape(s.labels.join(' / ')+' — '+T.marker_color)+'">'+labelColors.map((color,i)=>'<option value="'+color+'"'+(s.color===color?' selected':'')+'>'+escape(T.marker_colors[i])+'</option>').join('')+'</select></label></fieldset>').join('');
  }
  root.querySelector('.nc-marker-rows').addEventListener('change',e=>{
    const control=e.target.closest('[data-marker-kind]');if(!control)return;
    const style=labelStyles.get(control.closest('[data-marker-key]').dataset.markerKey),kind=control.dataset.markerKind,old=style[kind];style[kind]=control.value;
    const other=kind==='loaded'?'hybrid':'loaded',collision=kind!=='color'&&style[kind]===style[other];
    if(collision){style[other]=old;markerSignature='';}
    root.querySelector('.nc-marker-status').textContent=collision?T.marker_swap:'';plotChain();
  });
  const markerGlyph=s=>s.shape==='model'?'– –':CP.markers[s.shape][s.open?1:0];
  const hasEstimated=s=>legendPoints.some(p=>inSeries(p,s)&&p.est);
  const legendGlyph=s=>markerGlyph(s)+(hasEstimated(s)?' '+(CP.markers[s.shape]?.[1]||'○')+'#':'');
  function wrapFigureText(text,width,size){pg.save();pg.font=size+'px system-ui';const lines=FS.wrapText(text,Math.max(80,width),size,value=>pg.measureText(value).width);pg.restore();return lines;}
  const hasMeasured=s=>legendPoints.some(p=>inSeries(p,s)&&!p.est);
  /* Legend: one line per series (filled and hollow-# glyphs together) or, with "measured and extrapolated (#) on separate lines", one line for the
     filled marker (measured) and one for the hollow marker with # (extrapolated) of every series that has both. */
  function seriesLegendLines(w){
    const out=[],split=!!chainInput('legendsplit')?.checked;
    if(!legendOnFigure)return out;
    for(const s of visibleSeries.slice(0,16)){
      const filled=s.shape==='model'?'– –':CP.markers[s.shape][0],hollow=(CP.markers[s.shape]?.[1]||'○')+'#',est=split&&hasEstimated(s),meas=hasMeasured(s);
      const entries=est?(meas?[{glyph:filled,suffix:' · '+T.leg_measured},{glyph:hollow,suffix:' · '+T.leg_extrapolated}]:[{glyph:hollow,suffix:' · '+T.leg_extrapolated}]):[{glyph:null,suffix:''}];
      for(const e of entries)wrapFigureText((s.short+e.suffix).slice(0,170),w-150,chainStyle().legendSize).forEach((text,i)=>out.push({style:s,first:i===0,text,glyph:e.glyph}));
    }
    if(visibleSeries.length>16)out.push({text:T.marker_more.replace('{n}',visibleSeries.length-16)});return out;
  }
  // This is a separate display mask, not a mass/model source selection.
  let legendOnFigure=true,pointsShown=true,legendFocus=null,legendBoxes=[];
  const legendViewWords=({zh:['图上图例','连线','数据点','误差棒','点击图例显示或隐藏；双击只看该项；悬停高亮。导出与图一致。','已隐藏 {n} 项 · 点击恢复'],
    fi:['Selite kuvassa','Viivat','Pisteet','Virhepalkit','Napsauta näyttääksesi tai piilottaaksesi; kaksoisnapsautus: vain tämä; osoitin korostaa.','{n} piilotettu · palauta'],
    de:['Legende im Bild','Linien','Punkte','Fehlerbalken','Klick zeigt oder verbirgt; Doppelklick: nur diese; Zeigen hebt hervor.','{n} verborgen · zurückholen'],
    ja:['図中の凡例','線','点','誤差棒','クリックで表示/非表示、ダブルクリックでその系列のみ、ホバーで強調。','{n} 件非表示 · クリックで復元'],
    fr:['Légende sur la figure','Lignes','Points','Barres d’erreur','Cliquer pour afficher ou masquer ; double-clic : seule ; survol : mise en évidence.','{n} masquée(s) · restaurer']
  })[(document.documentElement.lang||'en').split('-')[0]]||['Legend on figure','Lines','Points','Error bars','Click a legend entry to show or hide it; double-click to see only that one; hover to highlight. Exports follow the figure.','{n} hidden · click to restore'];
  const legendHost=root.querySelector('.nc-series-legend');
  const legendLang=()=>({
    en:['Visible series','Show all','Hide all','No available series','Select to show or hide a curve. Point table and figure exports follow the visible series.'],
    zh:['显示系列','全部显示','全部隐藏','没有可用系列','勾选或取消勾选曲线；点表和图形导出遵循当前显示系列。'],
    fi:['Näkyvät sarjat','Näytä kaikki','Piilota kaikki','Ei sarjoja','Valitse näytettävät sarjat. Pisteiden vienti seuraa näkyviä sarjoja.'],
    de:['Sichtbare Reihen','Alle anzeigen','Alle ausblenden','Keine Reihen','Wählen Sie sichtbare Kurven. Der Export folgt der Auswahl.'],
    ja:['表示系列','すべて表示','すべて非表示','利用可能な系列なし','曲線の表示を切り替えます。点表と図の出力は表示系列に従います。'],
    fr:['Séries visibles','Tout afficher','Tout masquer','Aucune série','Choisir les courbes visibles. Les exports suivent la sélection.']
  }[(document.documentElement.lang||'en').split('-')[0]]||['Visible series','Show all','Hide all','No available series','Select to show or hide a curve.']);
  function renderInteractiveLegend(){
    const labels=legendLang(),active=document.activeElement,focusKey=legendHost.contains(active)?active.dataset.legendSeries:null,focusAction=legendHost.contains(active)?active.dataset.legendAction:null,focusView=legendHost.contains(active)?active.dataset.legendView:null;
    const visible=legendSeries.filter(s=>!hiddenLegend.has(CP.legendKey(s.key))).length;
    legendHost.replaceChildren();
    const tools=document.createElement('div');tools.className='nc-legend-tools';
    const title=document.createElement('strong');title.textContent=labels[0]+' '+visible+'/'+legendSeries.length;tools.append(title);
    for(const [action,label] of [['show',labels[1]],['hide',labels[2]]]){
      const btn=document.createElement('button');btn.type='button';btn.className='zg-btn zg-btn-ghost';btn.dataset.legendAction=action;btn.textContent=label;btn.disabled=!legendSeries.length;tools.append(btn);
    }
    legendHost.append(tools);
    const view=document.createElement('div');view.className='nc-legend-view';
    for(const [name,checked,text] of [['legend',legendOnFigure,legendViewWords[0]],['lines',chainInput('lines').checked,legendViewWords[1]],['points',pointsShown,legendViewWords[2]],['err',chainInput('err').checked,legendViewWords[3]],['est',estControl.checked,chainWords[11]]]){
      const lab=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.dataset.legendView=name;box.checked=checked;if(name==='est'&&estControl.disabled){box.disabled=true;box.checked=false;lab.title=chainWords[10];}lab.append(box,document.createTextNode(' '+text));view.append(lab);
    }
    legendHost.append(view);
    const entries=document.createElement('div');entries.className='nc-legend-entries';
    for(const s of legendSeries){
      const k=CP.legendKey(s.key),lab=document.createElement('label'),check=document.createElement('input'),glyph=document.createElement('b'),caption=document.createElement('span');
      lab.className='nc-legend-entry';lab.dataset.legendKey=k;lab.style.setProperty('--series-color',legendColor(s));
      check.type='checkbox';check.dataset.legendSeries=k;check.checked=!hiddenLegend.has(k);check.setAttribute('aria-label',s.name);
      lab.classList.toggle('nc-legend-hidden',!check.checked);
      glyph.setAttribute('aria-hidden','true');glyph.textContent=legendGlyph(s);caption.textContent=s.name+' ('+legendPoints.filter(p=>inSeries(p,s)).length+')';
      lab.append(check,glyph,caption);entries.append(lab);
    }
    if(!legendSeries.length){const empty=document.createElement('span');empty.textContent=labels[3];entries.append(empty);}
    legendHost.append(entries);const hint=document.createElement('small');hint.className='zg-muted';hint.textContent=legendViewWords[4];legendHost.append(hint);
    const restore=[...legendHost.querySelectorAll('input,button')].find(x=>focusKey?x.dataset.legendSeries===focusKey:focusView?x.dataset.legendView===focusView:focusAction&&x.dataset.legendAction===focusAction);if(restore)restore.focus({preventScroll:true});
  }
  function setLegendFocus(key){if(legendFocus===key)return;legendFocus=key;drawPlot();}
  legendHost.addEventListener('pointerover',e=>{const item=e.target.closest('.nc-legend-entry');if(item&&e.pointerType==='mouse')setLegendFocus(hiddenLegend.has(item.dataset.legendKey)?null:item.dataset.legendKey);});
  legendHost.addEventListener('pointerout',e=>{const item=e.target.closest('.nc-legend-entry');if(item&&!item.contains(e.relatedTarget))setLegendFocus(null);});
  legendHost.addEventListener('dblclick',e=>{
    const item=e.target.closest('.nc-legend-entry');if(!item)return;e.preventDefault();
    const only=item.dataset.legendKey;hiddenLegend=new Set(legendSeries.map(s=>CP.legendKey(s.key)).filter(k=>k!==only));legendFocus=null;plotChain();
  });
  legendHost.addEventListener('change',e=>{
    const view=e.target.closest('input[data-legend-view]');
    if(view){
      const name=view.dataset.legendView;
      if(name==='legend')legendOnFigure=view.checked;else if(name==='points')pointsShown=view.checked;
      else{const control=chainInput(name);control.checked=view.checked;control.dispatchEvent(new Event('change',{bubbles:true}));}
      plotChain();return;
    }
    const item=e.target.closest('input[data-legend-series]');if(!item)return;
    if(item.checked)hiddenLegend.delete(item.dataset.legendSeries);else hiddenLegend.add(item.dataset.legendSeries);
    plotChain();
  });
  legendHost.addEventListener('click',e=>{
    const action=e.target.closest('[data-legend-action]')?.dataset.legendAction;if(!action)return;
    for(const s of legendSeries){const key=CP.legendKey(s.key);if(action==='show')hiddenLegend.delete(key);else if(action==='hide')hiddenLegend.add(key);}
    plotChain();
  });
  let inputLegend=[];
  function inputLegendLines(w){
    const lines=inputLegend.slice(0,8).flatMap(entry=>wrapFigureText(entry.text.slice(0,400),w-100,chainStyle().legendSize));
    if(inputLegend.length>8)lines.push('+ '+(inputLegend.length-8)+' · '+T.loaded_details);return lines;
  }
  const legendRow=()=>Math.max(16,chainStyle().legendSize*1.5);
  const titleLines=w=>wrapFigureText((pchain.value+' = '+(chain?(pchain.value==='Z'?chain[0]:pchain.value==='N'?chain[1]:chain[0]+chain[1]):'')+' · '+(comparing()?'R(N), (−1)ᴺ R(N)':PQ[pq.value]?.[0]||'')).trim(),Math.max(100,w-100),chainStyle().titleSize);
  const titleHeight=w=>titleLines(w).length*chainStyle().titleSize*1.35+5;
  const legendHeight=w=>titleHeight(w)+legendRow()*(seriesLegendLines(w).length+inputLegendLines(w).length);
  function plotPadding(domain,multiple){
    const st=chainStyle();pg.save();pg.font=st.tickSize+'px system-ui';const measured=Math.max(...niceTicks(domain.y0,domain.y1,6).map(y=>pg.measureText(fmtTick(y)).width),0);pg.restore();
    return {left:Math.max(62,Math.min(160,measured+st.axisSize+20)),right:multiple?78:Math.max(18,st.tickSize),bottom:Math.max(42,st.axisSize+st.tickSize+20)};
  }
  const plotGeom=(domain,w,h,sc=1)=>CP.geometry(domain,w,h,(plotPts.groups||[]).length>1,sc,legendHeight(w/sc),plotPadding(domain,(plotPts.groups||[]).length>1));
  const residualGeom=(domain,w,h)=>CP.geometry(domain,w,h,(plotPts.groups||[]).length>1,1,Math.max(0,chainStyle().titleSize-11)*1.5,plotPadding(domain,(plotPts.groups||[]).length>1));
  const figureStyleHost=root.querySelector('[data-chain-figure-style]');
  chainFigureStyle=figureStyleHost?FS.controls(figureStyleHost,{lang:(document.documentElement.lang||'en').split('-')[0],prefix:'chain',baseline:chainStyleBase,saveJSON:false,onChange:()=>{resize();drawPlot();drawResidual();}}):{get:()=>({...chainStyleBase}),valid:()=>true};
  function humanInputs(p){
    if(p.typed_provenance){const r=p.typed_provenance;return importedText(r,false,true)+' · '+r.quantity+' · state '+(r.state||'unspecified')+(r.measurementId?' · '+r.measurementId:'')+(r.reference?' · '+r.reference:'');}
    return MM.provenance(p.dependencyValue||p.valueObj,inputTable).map(x=>{
      const loaded=x.id.startsWith('loaded:')?inputTable.active.get(x.id.split(':')[1]):null;
      const r=M.get(Number(x.id.split(':').pop()));
      const name=loaded?loaded.label:r?String(r[0]+r[1])+r[2]:T.loaded_reference;
      const references=x.references.filter(Boolean);
      return x.coefficient+' × '+name+(references.length?' ('+references.join('; ')+')':'');
    }).join('; ');
  }
  let lastDetailPoint=null;
  function pointDetail(p){
    lastDetailPoint=p||null;
    const box=root.querySelector('.nc-point-detail');
    if(!p){box.textContent='';return;}
    const inputs=humanInputs(p);
    box.textContent=p.r[0]+p.r[1]+p.r[2]+(p.nuclearState?'['+p.nuclearState+']':'')+' · '+p.source+' · '+formatPlotMeasurement(p)+' '+(p.unit||PQ[pq.value][2])+' · '+inputs+(p.referenceEstimated?' · '+T.model_reference_extrapolated:'');
  }
  function pointTable(){
    const d=root.querySelector('.nc-point-table');if(!d.open||!plotDomain)return;
    const every=plotPts.concat(modPts).filter(p=>p.x>=plotDomain.x0&&p.x<=plotDomain.x1);
    const limitBox=d.querySelector('[name=nc-pt-limit]'),allBox=d.querySelector('[name=nc-pt-all]');
    const wanted=allBox.checked?every.length:Math.max(1,Math.floor(Number(limitBox.value))||300),ps=every.slice(0,wanted);
    limitBox.disabled=allBox.checked;d.querySelector('.nc-pt-count').textContent=T.pt_count.replace('{n}',ps.length).replace('{total}',every.length);
    d.querySelector('.nc-table-scroll').innerHTML='<table><thead><tr><th>Z,N</th><th>x</th><th>'+escape(unitCaption(comparing()?'R(N), (−1)ᴺ R(N)':PQ[pq.value][0],PQ[pq.value][2]))+'</th><th>'+escape(T.point_source_inputs)+'</th></tr></thead><tbody>'+ps.map(p=>'<tr><td>'+p.r[0]+','+p.r[1]+(p.nuclearState?' ['+escape(p.nuclearState)+']':'')+'</td><td>'+p.x+'</td><td data-nc-measurement data-series-id="'+escape(p.series)+'">'+escape(formatPlotMeasurement(p))+'</td><td>'+escape(p.source)+'<br>'+escape(humanInputs(p))+'</td></tr>').join('')+'</tbody></table>';
  }
  root.querySelector('.nc-point-table').addEventListener('toggle',pointTable);
  root.querySelectorAll('.nc-point-table [name=nc-pt-limit], .nc-point-table [name=nc-pt-all]').forEach(el=>el.addEventListener('input',pointTable));
  const impact=root.querySelector('.nc-impact'),impactInput=root.querySelector('[name=nc-impact-input]'),impactQ=root.querySelector('[name=nc-impact-quantity]'),impactM=root.querySelector('[name=nc-impact-model]');
  let impactRows=[],impactPage=0,impactRequest=0;
  const impactNames={...Object.fromEntries(Object.entries(PQ).map(([k,v])=>[k,v[0]])),BE:T.loaded_be,BEA:T.m_bea,ex:'Eₓ from ME'};
  impactQ.insertAdjacentHTML('beforeend',window.ZGMassQuantityMenu.html(Object.fromEntries(window.ZGMassSurface.quantities.concat('ex').map(k=>[k,impactNames[k]])),T));
  const impactModels=()=>impactM.value==='selected'?selectedModels():impactM.value==='all'?Object.keys(modelIndex||{}):[impactM.value];
  const impactFiltered=()=>impactRows.filter(r=>(impactQ.value==='all'||r.quantity===impactQ.value)&&(impactInput.value==='all'||MM.affected(r.after,impactInput.value)));
  function impactInputs(){
    const selected=impactInput.value;impactInput.innerHTML='<option value="all">'+escape(T.loaded_all_inputs)+'</option>'+[...inputTable.active.values()].map(r=>'<option value="'+r.id+'">'+escape(r.label)+'</option>').join('');
    if(selected==='all'||inputTable.active.has(selected))impactInput.value=selected;
  }
  const impactFormat=v=>v?Number(v.v.toFixed(6))+(v.est?'#':'')+' ± '+(v.e==null?'?':Number(v.e.toPrecision(4))):'—';
  function impactRender(){
    if(!impact.open)return;
    const all=impactFiltered(),models=impactModels(),inputs=[...inputTable.active.values()].filter(r=>impactInput.value==='all'||r.id===impactInput.value);
    impact.querySelector('.nc-impact-input-info').textContent=inputs.map(r=>r.label+': ME '+impactFormat(r.value)+' keV').join('; ');
    impact.querySelector('.nc-impact-model-info').textContent=models.length?'':T.loaded_no_comparison;
    const ownCentre=r=>inputs.some(m=>m.state.Z===r.r[0]&&m.state.N===r.r[1]&&(m.state.label===(r.state||'g')));
    all.sort((a,b)=>Number(ownCentre(b))-Number(ownCentre(a))||a.r[0]-b.r[0]||a.r[1]-b.r[1]||a.quantity.localeCompare(b.quantity));
    impactPage=Math.max(0,Math.min(impactPage,Math.ceil(all.length/50)-1));
    impact.querySelector('.nc-impact-info').textContent=T.loaded_impact_count.replace('{rows}',all.length).replace('{nuclei}',new Set(all.map(r=>r.r[0]+'-'+r.r[1]+'-'+(r.state||'g'))).size)+(models.some(k=>!MOD[k])?' · '+(models.some(k=>modelErrors.has(k))?T.loaded_model_error:T.loaded_model_loading):'');
    impact.querySelector('tbody').innerHTML=all.length?all.slice(impactPage*50,impactPage*50+50).map(r=>'<tr'+(ownCentre(r)?' class="nc-impact-centre"':'')+'><td>'+escape((r.r[0]+r.r[1])+r.r[2]+(r.state?'['+r.state+']':''))+'</td><td>'+escape(impactNames[r.quantity])+'<br>'+r.unit+'</td><td>'+escape(impactFormat(r.before))+'</td><td>'+escape(impactFormat(r.after))+'</td><td>'+escape(impactFormat(r.delta))+'</td><td>'+models.map(k=>{const v=r.state?null:derivedZN(r.r[0],r.r[1],k)[r.quantity];return escape(MOD[k]?.name||modelIndex?.[k]?.name||k)+': '+escape(impactFormat(v))+'<br>Δ(new − model): '+(v?Number((r.after.v-v.v).toPrecision(8)):'—');}).join('<br>')+(models.length?'':'—')+'</td></tr>').join(''):'<tr><td colspan="6">'+escape(T.loaded_impact_empty)+'</td></tr>';
    impact.querySelector('.nc-impact-pager').innerHTML=all.length>50?'<button type="button" data-impact-page="-1" '+(impactPage===0?'disabled':'')+'>←</button><span>'+(impactPage*50+1)+'–'+Math.min(all.length,impactPage*50+50)+' / '+all.length+'</span><button type="button" data-impact-page="1" '+((impactPage+1)*50>=all.length?'disabled':'')+'>→</button>':'';
  }
  function impactRebuild(){
    if(!impact.open||!inputTable)return;
    impactInputs();
    impactRows=window.ZGMassSurface.changes(rows,inputTable.active,derivedZN,MM.affected);
    for(const r of inputTable.active.values())if(r.state.source_state_index){
      const s=r.state,m=s.mass_excess,old=m.value==null?null:P.primitive(EDITION.nubase+':'+s.id,m.value,m.uncertainty,m.value_extrapolated),gs=get(s.Z,s.N),newgs=getter('hybrid')(s.Z,s.N),centre=[s.Z,s.N,s.element];
      for(const [quantity,before,after]of [['me',old,r.value],['ex',old&&gs?P.combine([1,old],[-1,gs]):null,newgs?P.combine([1,r.value],[-1,newgs]):null]])if(after)impactRows.push({r:centre,state:s.label,quantity,unit:'keV',before,after,delta:before?P.combine([1,after],[-1,before]):null});
    }
    impactRows.sort((a,b)=>a.r[0]-b.r[0]||a.r[1]-b.r[1]||a.quantity.localeCompare(b.quantity));impactRender();
  }
  async function impactLoad(){
    const seq=++impactRequest;impactRebuild();
    await Promise.allSettled(impactModels().map(k=>loadModels(k)));
    if(seq===impactRequest&&impact.open){impactRebuild();plotChain();}
  }
  function openImpact(id='all'){if(!inputTable)return;measured?.flush();impactPage=0;impactQ.value='all';impactInputs();impactInput.value=inputTable.active.has(id)?id:'all';if(!impact.open)impact.showModal();impactLoad();}
  root.querySelector('[data-mass=impact]').onclick=()=>openImpact();
  root.addEventListener('zg-mass-impact',e=>openImpact(e.detail.id));
  // A loaded-table receipt is not a plotted-point receipt.
  root.zgFocusMassExample=d=>{
    const r=M.get(key(d.Z,d.N));if(!chartReady||!r)return {ground:0,isomer:0};
    search.value=String(r[0]+r[1])+r[2];
    chainInput('range').checked=false;root.querySelector('.nc-prange-in').hidden=true;
    pchain.value='Z';pq.value='me';chainInput('xscale').value='data';chainInput('yscale').value='all';
    chainInput('exp-filter').value='all';chainInput('max-sigma').value='';
    root.querySelector('[data-series=ame]').checked=true;
    root.querySelector('[data-series=loaded]').checked=true;
    root.querySelector('[data-series=hybrid]').checked=true;
    chainInput('err').checked=true;chainInput('est').checked=true;chainInput('residual').checked=true;
    chainInput('show-isomer-me').checked=true;
    if(Number(chainInput('dodge').value)===0)chainInput('dodge').value='0.12';
    plotChain(r);
    const ns=(d.Ns||[d.N]).filter(Number.isInteger);
    chainInput('range').checked=true;root.querySelector('.nc-prange-in').hidden=false;
    chainInput('c0').value=String(d.Z);chainInput('c1').value=String(d.Z);
    chainInput('x0').value=String(Math.max(0,Math.min(...ns)-1));
    chainInput('x1').value=String(Math.max(...ns)+1);
    plotChain(r);
    const selected=new Set(d.stateIds||[]);
    const relevant=p=>!selected.size||selected.has(p.nuclearStateId||p.r[0]+'-'+p.r[1]+'-0');
    const onAxis=p=>p.x>=plotDomain.x0&&p.x<=plotDomain.x1&&p.y>=plotDomain.y0&&p.y<=plotDomain.y1;
    return {ground:plotPts.filter(p=>p.series==='loaded'&&relevant(p)&&onAxis(p)).length,isomer:plotPts.filter(p=>p.series==='loaded-isomer'&&relevant(p)&&onAxis(p)).length,renderedGround:Number(pc.dataset.renderedLoadedCount||0),renderedIsomer:Number(pc.dataset.renderedIsomerCount||0)};
  };
  root.addEventListener('zg-mass-published-example',e=>root.zgFocusMassExample(e.detail));
  impactInput.onchange=()=>{impactPage=0;impactRender();};
  impactQ.onchange=()=>{impactPage=0;impactRender();};impactM.onchange=()=>{impactPage=0;impactLoad();};
  impact.addEventListener('click',e=>{
    const page=e.target.closest('[data-impact-page]');if(page){impactPage+=+page.dataset.impactPage;impactRender();return;}
    const act=e.target.closest('[data-impact]')?.dataset.impact;if(act==='close')impact.close();
    if(act==='csv'){
      const models=impactModels(),out=[];
      for(const r of impactFiltered())for(const k of (models.length?models:[''])){const v=k&&!r.state?derivedZN(r.r[0],r.r[1],k)[r.quantity]:null;out.push([r.r[0]+r.r[1]+r.r[2],r.state||'g',r.r[0],r.r[1],r.quantity,r.unit,r.before?.v??'',r.before?.e??'',r.after.v,r.after.e??'',r.delta?.v??'',r.delta?.e??'',k,MOD[k]?.name||'',v?.v??'',v?r.after.v-v.v:'','unknown model uncertainty; '+(r.after.uncertainty_model||'local inputs assumed independent')+', shared terms cancelled',JSON.stringify(MM.provenance(r.after,inputTable)),measured.hash()]);}
      X.csv(['nuclide','state','Z','N','quantity','unit','reference_value','reference_sigma','recalculated','recalculated_sigma','new_minus_reference','delta_sigma','model','model_name','model_value','new_minus_model','uncertainty_basis','input_provenance','input_table_sha256'],out,'affected-mass-quantities');
    }
  });
  function plotChain(r) {
    if(root.dataset.chartReady==="true"&&reactionKeys.has(pq.value))requestReactions();
    chain = r || chain; if(chartReady)showNearby(); filterFormula(); if (!chain) return;
    const ch = pchain.value, [Z,N] = chain, A=Z+N;
    if(ch!==activeChainType){
      rangeMemory[activeChainType]=Object.fromEntries(['c0','c1','x0','x1'].map(k=>[k,chainInput(k).value]));activeChainType=ch;
      Object.entries(CP.rangeFor(rangeMemory,ch,ch==='Z'?Z:ch==='N'?N:A)).forEach(([k,v])=>chainInput(k).value=v);
    }
    const q=PQ[pq.value],on=chainInput('range').checked,own=ch==='Z'?Z:ch==='N'?N:A;
    releaseStaleZoom(own);
    const cfrom=on&&axisNumber('c0')!=null?axisNumber('c0'):own,cto=on&&axisNumber('c1')!=null?axisNumber('c1'):cfrom;
    const xlo=on?axisNumber('x0'):null,xhi=on?axisNumber('x1'):null;
    const first=Math.max(0,Math.ceil(Math.min(cfrom,cto))),last=Math.min(400,Math.floor(Math.max(cfrom,cto))),total=Math.max(0,last-first+1),shown=Math.min(total,40);
    const group=(z,n)=>ch==='Z'?z:ch==='N'?n:z+n, xv=(z,n)=>shellX.value?valenceDefs[shellX.value][1]([z,n]):ch==='Z'?n:z;
    const belongs=(z,n)=>gateAllows(z,n)&&group(z,n)>=first&&group(z,n)<first+shown;
    const inX=(z,n)=>Number.isFinite(xv(z,n))&&(xlo==null||xv(z,n)>=xlo)&&(xhi==null||xv(z,n)<=xhi);
    const advanced=shown<=11,filter=chainInput('exp-filter').value,maxSigma=axisNumber('max-sigma');
    estControl.disabled=filter==='measured';estControl.parentElement.title=estControl.disabled?chainWords[10]:'';
    const ownMatches=!!USER.typed&&(USER.typed.quantity==='custom'?'mine':USER.typed.quantity)===pq.value;
    const ownControl=root.querySelector('[data-series=mine]');ownControl.disabled=!ownMatches;
    root.querySelector('[data-series-mine-label]').textContent=USER.typed?.label||T.m_mine;
    root.querySelector('[data-series-reference-label]').textContent='● ○# '+referenceName();
    root.querySelector('[data-series=ame]').disabled=pq.value==='mine';
    const hasNewGround=!!inputTable&&[...inputTable.active.values()].some(r=>!r.state.source_state_index);
    const hasNewIsomer=!!inputTable&&[...inputTable.active.values()].some(r=>r.state.source_state_index>0);
    const isomerControl=chainInput('show-isomer-me');
    if(isomerControl)isomerControl.disabled=!hasNewIsomer||pq.value!=='me';
    [...inputTable?.active.values()||[]].filter(r=>!r.state.source_state_index).map(r=>MM.labels(r.value,inputTable)).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))).forEach(labels=>labelStyle(labels));
    for(const s of ['loaded','hybrid']){
      const control=root.querySelector('[data-series='+s+']');
      control.disabled=!hasNewGround;
      control.parentElement.title=hasNewGround?'':T.loaded_requires_ground;
    }
    const passPoint=(r,v,source)=>{
      const [z,n]=r,ame=get(z,n),mass=source==='loaded'||source==='hybrid'?getter('hybrid')(z,n):ame;
      const referenceDerived=derivedZN(z,n,'ame'),hybridDerived=derivedZN(z,n,'hybrid');
      const reference=['hl','beta2',...EXPQ].includes(pq.value)?ame:q[1](referenceDerived,r);
      return CP.experimentalFilter({mode:filter,centre:ame,reference,value:v,
        active:!!inputTable?.active.has(z+'-'+n+'-0'),
        affected:MM.affected(dependencyValue(pq.value,hybridDerived,q[1](hybridDerived,r))),mass,maxSigma});
    };
    const makePoint=(r,s)=>{
      const v=q[1](derivedZN(r[0],r[1],s==='loaded'?'hybrid':s),r);if(!v||!Number.isFinite(v.v)||!passPoint(r,v,s))return null;
      const primitiveValue=dependencyValue(pq.value,derivedZN(r[0],r[1],s==='loaded'?'hybrid':s),v),composition=CP.composition(primitiveValue);
      if(s==='hybrid'&&!composition.mixed||s==='loaded'&&!composition.experimental.length)return null;
      const labels=['loaded','hybrid'].includes(s)?MM.labels(primitiveValue,inputTable):[],style=seriesMeta(s,labels);
      return {r,x:xv(r[0],r[1]),y:v.v/1000,e:v.e==null?null:v.e/1000,est:!!v.est,g:group(r[0],r[1]),series:s,styleKey:style.key,labels,source:style.name,valueObj:v,dependencyValue:primitiveValue,usesReference:s==='ame'||['loaded','hybrid'].includes(s)&&composition.ame.length>0};
    };
    plotPts=[];modPts=[];residualPts=[];bands=[];plotHover=null;pointDetail(null);
    const centres=new Map(rows.filter(r=>belongs(r[0],r[1])).map(r=>[key(r[0],r[1]),r]));
    for(const r of inputTable?.active.values()||[])if(!r.state.source_state_index&&belongs(r.state.Z,r.state.N)&&!centres.has(key(r.state.Z,r.state.N)))centres.set(key(r.state.Z,r.state.N),[r.state.Z,r.state.N,r.state.element,null,null,0,-97,'—','',null,'',[]]);
    if(ownMatches)for(const r of USER.typed.rows)if(belongs(r.Z,r.N)&&!centres.has(key(r.Z,r.N)))centres.set(key(r.Z,r.N),[r.Z,r.N,(EL.find(e=>e[0]===r.Z)||[r.Z,'Z'+r.Z])[1],null,null,0,-97,'—','',null,'',[]]);
    for(const s of ['ame','loaded','hybrid']){
      if(!root.querySelector('[data-series='+s+']').checked||s!=='ame'&&(!advanced||!hasNewGround))continue;
      if(s!=='ame'&&['hl','beta2','dmod',...EXPQ].includes(pq.value))continue;
      for(const r of centres.values()){
        if(!inX(r[0],r[1])||s==='loaded'&&!inputTable?.active.has(r[0]+'-'+r[1]+'-0'))continue;
        const p=makePoint(r,s);if(p)plotPts.push(p);
      }
    }
    if(comparing()){
      const quantity=opposite(pq.value),style=seriesMeta('paired');
      for(const p of plotPts.slice())if(p.series==='ame'){
        const v=derivedZN(p.r[0],p.r[1],'ame')[quantity];
        if(v&&Number.isFinite(v.v))plotPts.push({...p,quantity,series:'paired',styleKey:style.key,source:style.name,valueObj:v,dependencyValue:v,y:v.v/1000,e:v.e==null?null:v.e/1000,est:!!v.est});
      }
    }
    pc.dataset.pairedPoints=String(plotPts.filter(p=>p.series==='paired').length);
    if(ownMatches&&ownControl.checked)for(const u of USER.typed.rows){
      if(!belongs(u.Z,u.N)||!inX(u.Z,u.N))continue;
      const r=centres.get(key(u.Z,u.N)),style=seriesMeta('mine');
      plotPts.push({r,x:xv(u.Z,u.N),y:u.value,e:u.sigma,est:u.estimated,g:group(u.Z,u.N),series:'mine',styleKey:style.key,labels:[u.label||T.m_mine],source:style.name,typed_provenance:u,valueObj:{v:u.value*1000,e:u.sigma===null?null:u.sigma*1000,est:!!u.estimated,sigmaEst:!!u.sigmaEstimated,uncertainty_model:u.hypothetical?'Hypothetical user input; not a measurement; no covariance supplied':'user-reported standard uncertainty; unknown stays unknown; no covariance supplied'}});
    }
    // Direct isomer mass excess, separate from ground-state derived stencils.
    if(advanced&&pq.value==='me'&&isomerControl?.checked&&hasNewIsomer){
      for(const u of inputTable.active.values()){
        if(!u.state.source_state_index||!belongs(u.state.Z,u.state.N)||!inX(u.state.Z,u.state.N))continue;
        if(filter==='measured'&&u.est||maxSigma!=null&&(!Number.isFinite(u.e)||u.e>maxSigma))continue;
        const r=centres.get(key(u.state.Z,u.state.N))||[u.state.Z,u.state.N,u.state.element,null,null,0,-97,'—','',null,'',[]];
        const labels=MM.labels(u.value,inputTable),style=seriesMeta('loaded-isomer',labels);
        plotPts.push({r,x:xv(u.state.Z,u.state.N),y:u.me/1000,e:u.e==null?null:u.e/1000,est:!!u.est,g:group(u.state.Z,u.state.N),series:'loaded-isomer',styleKey:style.key,labels,source:style.name,valueObj:u.value,dependencyValue:u.value,nuclearState:u.state.label,nuclearStateId:u.id});
      }
    }
    const modelKeys=selectedModels();
    const modelReason=modelKeys.length&&!advanced?T.loaded_cap:modelKeys.length&&['dme','hl','dmod',...EXPQ].includes(pq.value)?T.model_quantity:modelKeys.some(k=>modelErrors.has(k))?T.loaded_model_error:modelKeys.some(k=>!MOD[k])?T.loaded_model_loading:'';
    const modelNuclei=[];
    if(advanced&&!['dme','hl','dmod',...EXPQ].includes(pq.value))for(const mk of modelKeys){
      if(!MOD[mk])continue;
      for(const k of MOD[mk].map.keys()){
        const z=Math.floor(k/1000),n=k%1000;if(!belongs(z,n))continue;modelNuclei.push([z,n]);if(!inX(z,n))continue;
        const r=M.get(k)||Object.assign([z,n,(EL.find(e=>e[0]===z)||[z,'Z'+z])[1],null,null,0,-97,'—','',null,'',[]],{mo:true});
        const p=makePoint(r,mk);if(p)modPts.push(p);
      }
    }
    // Leave out only values that rest on an extrapolated (#) evaluation entry; the user's own estimates and theory curves are not evaluation data.
    const allEst=plotPts.length;if(!estControl.checked)plotPts=plotPts.filter(p=>!CP.referenceExtrapolated(p));excludedEst=allEst-plotPts.length;
    /* One point per mass input: the "New" value of an input nucleus and its "New + AME2020" value are the same number when the quantity needs no neighbour that is not new,
       so the duplicate New marker (and its legend line) is dropped; unequal values are both kept. */
    if(chainInput('merge')?.checked){const kept=CP.mergeDuplicateInputs(plotPts);plotPts.length=0;plotPts.push(...kept);}
    const sort=(a,b)=>a.series.localeCompare(b.series)||a.g-b.g||a.x-b.x;plotPts.sort(sort);modPts.sort(sort);
    // Retain every available point and exact series identity before applying
    // display visibility. Hidden series remain available in the legend.
    legendPoints=plotPts.concat(modPts);
    legendGroups=[...new Set(legendPoints.map(p=>p.g))];
    const seriesRank=s=>s.id==='ame'?0:s.id==='loaded'?1:s.id==='hybrid'?2:3;
    legendSeries=[...new Map(legendPoints.map(p=>[p.styleKey,seriesMeta(p.series,p.labels)])).values()].sort((a,b)=>seriesRank(a)-seriesRank(b)||a.name.localeCompare(b.name));
    plotPts=CP.visibleLegendPoints(plotPts,hiddenLegend);
    modPts=CP.visibleLegendPoints(modPts,hiddenLegend);
    plotPts.foldedX=!!shellX.value;
    plotPts.xCaption=shellX.value?shellLabel(shellX.value):(ch==='Z'?'N':'Z');
    plotPts.xGuides=shellX.value?[0]:shells[plotPts.xCaption];
    plotPts.groups=[...new Set(plotPts.concat(modPts).map(p=>p.g))];
    visibleSeries=legendSeries.filter(s=>!hiddenLegend.has(CP.legendKey(s.key)));
    markerControls();
    inputLegend=measured?measured.legend().filter(x=>plotPts.some(p=>['loaded','hybrid','loaded-isomer'].includes(p.series)&&Object.keys((p.dependencyValue||p.valueObj).terms||{}).some(id=>id.startsWith('loaded:'+x.id+':')))):[];
    root.querySelector('.nc-input-legend').textContent=inputLegend.map(x=>x.text).join(' · ');
    if(!shellX.value&&chainInput('band').checked){
      bands=CP.experimentalBands(plotPts);
    }
    if(!valenceDefs[pq.value]&&chainInput('residual').checked&&!['hl','dme','dmod','beta2','atomic',...EXPQ].includes(pq.value)){
      for(const p of plotPts.concat(modPts).filter(p=>!['ame','paired','mine','loaded-isomer'].includes(p.series))){
        const a=q[1](derived(p.r),p.r);if(!a)continue;
        const d=P.combine([1,p.valueObj],[-1,a]),model=!['loaded','hybrid'].includes(p.series);
        if(filter==='measured'&&d.est||!estControl.checked&&a.est)continue;
        residualPts.push({...p,y:d.v,e:model?a.e:d.e,...CP.residualStyle(d,a,model),valueObj:d,dependencyValue:d,unit:pq.value==='bea'?'keV/nucleon':'keV',panel:'residual',source:p.source+' − '+EDITION.ame});
      }
    }
    root.querySelector('.nc-residual-panel').hidden=!!valenceDefs[pq.value]||!chainInput('residual').checked;
    const seriesFeedback=root.querySelector('[data-nc-series-feedback]');
    if(seriesFeedback){
      const zh=document.documentElement.lang.startsWith('zh'),messages=[];
      if(pq.value==='mine')messages.push(zh?'自定义物理量无 AME 或质量模型参比；选择质量过剩等物理量恢复比较。':'Custom observable: no AME or mass-model reference. Select mass excess or another supported quantity to restore comparison.');
      if(!plotPts.length&&!modPts.length)messages.push(zh?'无绘图点：请检查核素链、范围、筛选和数据系列。':'No plot points: check chain selection, ranges, filters and enabled series.');
      const activeModels=selectedModels();
      if(!shellX.value&&chainInput('band').checked){
        messages.push((zh?'实验/导入不确定度带':'Imported/experimental uncertainty bands')+': '+bands.length+
          (bands.length?'':(zh?'（当前没有适用点，请先导入带不确定度的数据）':
            ' (no applicable points; add data with reported uncertainties)')));
      }
      if(chainInput('residual').checked){
        messages.push((zh?'对 AME 的残差点':'Residual points against AME')+': '+residualPts.length+
          (residualPts.length?'':(zh?'（需要可比较的非参比数据）':
            ' (choose another evaluated/model or loaded comparison series)')));
      }
      if(!hasNewGround&&['loaded','hybrid'].some(s=>root.querySelector('[data-series='+s+']').checked)){
        messages.push(zh?'当前没有导入新的基态质量，相关系列不会显示。':
          'No new ground-state mass data are loaded; selected input series cannot appear.');
      }
      if(activeModels.length&&!advanced){
        messages.push(T.loaded_cap);
      }
      if(hasNewGround||hasNewIsomer){
        const ground=plotPts.filter(p=>p.series==='loaded').length,isomer=plotPts.filter(p=>p.series==='loaded-isomer').length;
        messages.push((T.loaded_plot_counts||'Plotted input ground-state points: {g}; isomers: {m}.').replace('{g}',ground).replace('{m}',isomer));
        if(!ground&&!isomer&&!plotPts.some(p=>p.series==='hybrid'))messages.push(T.loaded_plot_empty||'No measured points in the selected quantity/filters.');
      }
      seriesFeedback.textContent=messages.join(' · ');
      seriesFeedback.dataset.bandCount=String(bands.length);
      seriesFeedback.dataset.residualCount=String(residualPts.length);
    }
    renderInteractiveLegend();
    const label=(ch==='Z'?T.p_iso:ch==='N'?T.p_isot:T.p_isob)+': '+ch+' = '+first+(shown>1?'–'+(first+shown-1):'');
    pinfo.textContent=label+' · '+q[0]+' · '+(plotPts.length+modPts.length)+' '+T.points+' · '+T.chain_count.replace('{shown}',shown).replace('{total}',total)+(modelReason?' · '+modelReason:'')+(!advanced&&modelReason!==T.loaded_cap&&['loaded','hybrid'].some(s=>root.querySelector('[data-series='+s+']').checked)?' · '+T.loaded_cap:'')+' · '+bands.length+' '+T.loaded_band_points+(hasNewGround&&root.querySelector('[data-series=hybrid]').checked&&!plotPts.some(p=>p.series==='hybrid')?' · '+T.loaded_no_mixed:'');
    if(on)pinfo.textContent+=' · '+ch+' = '+first+'–'+(first+shown-1)+' · '+(shellX.value|| (ch==='Z'?'N':'Z'))+' '+(xlo??'…')+'–'+(xhi??'…');
    if(nzGate.enabled)pinfo.textContent+=' · N '+(nzGate.nMin??'…')+'–'+(nzGate.nMax??'…')+' · Z '+(nzGate.zMin??'…')+'–'+(nzGate.zMax??'…');
    if(filter==='measured')pinfo.textContent+=' · '+chainInput('exp-filter').selectedOptions[0].textContent;
    const fullX=[...centres.values()].map(r=>xv(r[0],r[1])).concat(modelNuclei.map(([z,n])=>xv(z,n)));
    plotDomain=CP.chainExtent(plotPts,modPts,{xMode:chainInput('xscale').value,yMode:chainInput('yscale').value,fullX:fullX.filter(Number.isFinite),errors:chainInput('axis-errors').checked,manual:Object.fromEntries(['x0','x1','y0','y1'].map(k=>[k,axisNumber('axis-'+k)]))});
    root.querySelector('.nc-axis-note').textContent=(plotDomain.warnings.length?T.axis_invalid+' · ':'')+T.axis_offscale;
    root.querySelector('.nc-manual-x').hidden=chainInput('xscale').value!=='manual';root.querySelector('.nc-manual-y').hidden=chainInput('yscale').value!=='manual';
    pc.dataset.amePoints=String(plotPts.filter(p=>p.series==='ame').length);pc.dataset.modelPoints=String(modPts.length);pc.dataset.selectedNuclide=String(Z+N)+chain[2];pc.dataset.selectedAmePoint=String(plotPts.some(p=>p.series==='ame'&&p.r[0]===Z&&p.r[1]===N));
    pc.dataset.computedLoadedCount=String(plotPts.filter(p=>p.series==='loaded').length);
    pc.dataset.computedIsomerCount=String(plotPts.filter(p=>p.series==='loaded-isomer').length);
    pc.setAttribute('aria-label',label+'; '+q[0]+'; x '+plotDomain.x0+'–'+plotDomain.x1+'; '+(plotPts.length+modPts.length)+' '+T.points);
    pointTable();if(!resize()){drawPlot();drawResidual();}
    pc.style.touchAction=axisBeforeZoom?'none':'pan-y';updateViewNote();
  }
  /* "revised": the whole chain with the new inputs (AME2020 values replaced by the New + AME2020 value where one exists);
     "changed": only the segments that touch a changed point. Lines run through the true N; only the markers are offset. */
  function drawChainConnections(c,points,px,py,sc){
    const segments=CP.lineSegments(points);
    const paint=items=>{c.beginPath();for(const [a,b] of items){c.moveTo(px(a.x),py(a.y));c.lineTo(px(b.x),py(b.y));}c.stroke();};
    paint(segments.solid);
    if(chainInput('gap-lines')?.checked){c.save();c.setLineDash([2*sc,5*sc]);paint(segments.gaps);c.restore();}
  }
  function drawRevised(c,px,py,group,hyb,mode){
    c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();
    for(const [a,b] of CP.revisedSegments(legendPoints.filter(p=>p.series==='ame'&&p.g===group),hyb,mode)){c.moveTo(px(a.x),py(a.y));c.lineTo(px(b.x),py(b.y));}
    c.stroke();c.restore();
  }
  function drawBands(c,points,px,py,sc=1){
    if(!chainInput('band').checked)return;
    const grouped=new Map();for(const p of CP.experimentalBands(points)){
      const k=p.styleKey+':'+p.g;if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(p);
    }
    c.save();c.globalAlpha=.16;
    for(const ps of grouped.values()){
      ps.sort((a,b)=>a.x-b.x);c.fillStyle=pointColor(ps[0],seriesMeta(ps[0].series,ps[0].labels));
      for(const p of ps)c.fillRect(px(p.x)-2*sc,py(p.hi),4*sc,Math.max(.5*sc,py(p.lo)-py(p.hi)));
      if(chainInput('lines').checked)for(let i=1;i<ps.length;i++){
        const a=ps[i-1],b=ps[i];if(!CP.connects(a,b))continue;
        c.beginPath();c.moveTo(px(a.x),py(a.lo));c.lineTo(px(a.x),py(a.hi));c.lineTo(px(b.x),py(b.hi));c.lineTo(px(b.x),py(b.lo));c.closePath();c.fill();
      }
    }c.restore();
  }
  function drawPlot(c = pg, Wd = pc._cw, Hd = pc._ch, sc = 1) {
    const st=chainStyle(),lw=lineWidth()*st.lineWidth,mark=st.markerDiameter/7.2;
    let renderedGround=0,renderedIsomer=0,renderedTotal=0;
    if(c===pg&&pc.dataset){pc.dataset.renderedLoadedCount='0';pc.dataset.renderedIsomerCount='0';pc.dataset.renderedPointCount='0';}
    if (c === pg) pg.setTransform(pc.width / pc._cw, 0, 0, pc.height / pc._ch, 0, 0);
    c.clearRect(0, 0, Wd, Hd); c.fillStyle = sc > 1 ? "#fff" : "transparent"; if (sc > 1) c.fillRect(0, 0, Wd, Hd);
    if (!plotPts.length && !modPts.length) { c.fillStyle = "#888"; c.font = `${st.axisSize * sc}px system-ui`; c.fillText(chain ? T.loaded_no_points : T.p_hint, 20 * sc, 30 * sc); return; }
    const { x0,x1,y0,y1 } = plotDomain, geom = plotGeom(plotDomain,Wd,Hd,sc);
    const { L,R,T:Tp,B,px,py } = geom;
    c.strokeStyle = "rgba(127,127,160,.45)"; c.lineWidth = 0.45 * lw * sc; c.strokeRect(L, Tp, Wd - L - R, Hd - B - Tp);
    c.fillStyle = sc > 1 ? "#222" : ink; c.font = `${st.tickSize * sc}px system-ui`; c.textAlign = "center";
    const xTicks = Math.max(2, Math.min(12, Math.floor((Wd - L - R) / (45 * sc))));
    niceTicks(x0, x1, xTicks).filter(x => Number.isInteger(x)).forEach(x => { c.fillText(x, px(x), Hd - B + 15 * sc); c.save(); c.strokeStyle = "rgba(127,127,160,.15)"; c.beginPath(); c.moveTo(px(x), Tp); c.lineTo(px(x), Hd - B); c.stroke(); c.restore(); });
    c.font=`${st.axisSize * sc}px system-ui`;
    const ch = pchain.value; c.fillText(plotPts.xCaption||(ch === "Z" ? "N" : "Z"), (L + Wd - R) / 2, Hd - 8 * sc);
    c.font=`${st.tickSize * sc}px system-ui`;c.textAlign = "right"; niceTicks(y0, y1, 6).forEach(y => { c.fillText(fmtTick(y), L - 6 * sc, py(y) + 4 * sc); c.save(); c.strokeStyle = "rgba(127,127,160,.15)"; c.beginPath(); c.moveTo(L, py(y)); c.lineTo(Wd - R, py(y)); c.stroke(); c.restore(); });
    c.font=`${st.axisSize * sc}px system-ui`;c.save(); c.translate((st.axisSize+3) * sc, (Tp + Hd - B) / 2); c.rotate(-Math.PI / 2); c.textAlign = "center"; if(["RN","RN_OES"].includes(pq.value))quantityText(c,`${unitCaption(comparing()?'R(N), (−1)ᴺ R(N)':PQ[pq.value][0],PQ[pq.value][2])}`, 0, 0);else c.fillText(unitCaption(PQ[pq.value][0],PQ[pq.value][2]),0,0); c.restore();
    c.strokeStyle = "rgba(229,72,77,.35)"; c.setLineDash([4 * sc, 4 * sc]);
    (plotPts.xGuides||MAGIC).forEach(m => { if (m > x0 && m < x1) { c.beginPath(); c.moveTo(px(m), Tp); c.lineTo(px(m), Hd - B); c.stroke(); } }); c.setLineDash([]);
    c.save(); c.beginPath(); c.rect(L,Tp,Wd-L-R,Hd-B-Tp); c.clip();
    const groups=plotPts.groups||[],multi=groups.length>1;
    const gcol=chainColor;
    const showLine=!plotPts.foldedX&&chainInput('lines').checked,showErr=chainInput('err').checked;
    const modeSetting=chainInput('linemode').value||'series',dodge=Math.max(0,Math.min(.4,Number(chainInput('dodge').value)||0)),shiftOf=series=>CP.seriesShift(series,dodge);   /* publication options: line mode and marker offset */
    drawBands(c,plotPts,px,py,sc);
    // Mixed calculations first, then the reference and new input centres.
    const paintOrder=visibleSeries.slice().sort((a,b)=>(a.id==='loaded-isomer'?3:a.id==='loaded'?2:a.id==='ame'?1:0)-(b.id==='loaded-isomer'?3:b.id==='loaded'?2:b.id==='ame'?1:0));
    for(const s of paintOrder)for(const group of groups){
      const ps=plotPts.concat(modPts).filter(p=>inSeries(p,s)&&p.g===group);if(!ps.length)continue;
      const col=pointColor(ps[0],s);
      c.globalAlpha=c===pg&&legendFocus&&CP.legendKey(s.key)!==legendFocus?.15:1;
      c.strokeStyle=col;c.lineWidth=(s.shape==='model'?1:1.2)*lw*sc;c.setLineDash(s.shape==='model'?[6*sc,4*sc]:s.id==='hybrid'?[2*sc,3*sc]:[]);
      const hybridSets=visibleSeries.filter(v=>v.id==='hybrid').length,lineMode=modeSetting==='revised'&&hybridSets>1?'changed':modeSetting,revisedLine=showLine&&s.id==='hybrid'&&(lineMode==='revised'||lineMode==='changed');   /* several input sets: each colours only its own changed segments */
      if(revisedLine){c.setLineDash([]);c.lineWidth=1.7*lw*sc;drawRevised(c,px,py,group,ps,lineMode);}
      else if(showLine&&s.id!=='loaded-isomer'&&(s.id!=='loaded'||chainInput('import-lines')?.checked)&&(s.id!=='mine'||USER.typed?.rows.every(r=>!r.state||r.state==='g'||r.state==='coordinate'))){drawChainConnections(c,ps,px,py,sc);}c.setLineDash([]);
      // A bar is drawn even when its marker is above or below the axis range.
      if(showErr)for(const p of ps){
        if(!(p.e>0)||p.x<x0||p.x>x1||p.y+p.e<y0||p.y-p.e>y1)continue;
        const xx=px(p.x+shiftOf(p.series));c.beginPath();c.moveTo(xx,py(p.y-p.e));c.lineTo(xx,py(p.y+p.e));for(const ey of [p.y-p.e,p.y+p.e]){c.moveTo(xx-3*sc,py(ey));c.lineTo(xx+3*sc,py(ey));}c.stroke();
      }
    }
    // Markers last, so that no line or error bar of another series can cover a point.
    for(const s of paintOrder)for(const group of groups){
      const ps=plotPts.concat(modPts).filter(p=>inSeries(p,s)&&p.g===group);if(!ps.length)continue;
      const col=pointColor(ps[0],s);
      c.globalAlpha=c===pg&&legendFocus&&CP.legendKey(s.key)!==legendFocus?.15:1;
      for(const p of ps){
        if(p.x<x0||p.x>x1)continue;
        const xx=px(p.x+shiftOf(p.series)),yy=py(p.y),color=col;c.strokeStyle=color;c.fillStyle=color;c.lineWidth=(s.shape==='model'?1:1.2)*lw*sc;
        if(p.y<y0||p.y>y1){const y=geom.clampY(p.y),sign=p.y>y1?1:-1;c.beginPath();c.moveTo(xx,y);c.lineTo(xx-4*sc,y+sign*7*sc);c.lineTo(xx+4*sc,y+sign*7*sc);c.closePath();c.fill();continue;}
        const radius=(s.shape==='model'?1.8:multi?2.8:3.6)*mark*sc;
        const background=sc>1?'#fff':getComputedStyle(document.documentElement).getPropertyValue('--zg-card').trim()||'#fff';
        if(pointsShown)CP.paintMarker(c,s.shape,xx,yy,radius,color,p.est||s.open,background);
        if(Number.isFinite(xx)&&Number.isFinite(yy)&&xx>=L&&xx<=Wd-R&&yy>=Tp&&yy<=Hd-B){renderedTotal++;if(p.series==='loaded')renderedGround++;if(p.series==='loaded-isomer')renderedIsomer++;}
        if(chainInput('reference-ring').checked&&chain&&p.r[0]===chain[0]&&p.r[1]===chain[1]){c.strokeStyle='#e5484d';c.lineWidth=1.5*sc;c.beginPath();c.arc(xx,yy,7*sc,0,6.283);c.stroke();}
      }
    }
    c.globalAlpha=1;c.restore();
    if(multi)groups.forEach(gk=>{const ps=plotPts.filter(p=>p.series==='ame'&&p.g===gk&&p.x>=x0&&p.x<=x1);if(!ps.length)return;const p=ps[ps.length-1];c.fillStyle=gcol(gk);c.font=st.tickSize*10/11*sc+'px system-ui';c.textAlign='left';c.fillText(ch+'='+gk,Math.min(px(p.x)+5*sc,Wd-R+4*sc),geom.clampY(p.y)+3*sc);});
    c.textAlign='center';c.fillStyle=sc>1?'#222':ink;c.font=st.titleSize*sc+'px system-ui';titleLines(Wd/sc).forEach((text,i)=>(typeof quantityText==="function"?quantityText:((ctx,...args)=>ctx.fillText(...args)))(c,text,Wd/2,(st.titleSize+2+i*st.titleSize*1.35)*sc));
    c.textAlign='left';c.font=st.legendSize*sc+'px system-ui';
    const legendLines=seriesLegendLines(Wd/sc);
    if(c===pg){
      // Click targets for the legend drawn on the figure.
      legendBoxes=legendLines.filter(line=>line.style).map(line=>{const i=legendLines.indexOf(line),y=(titleHeight(Wd/sc)+12+i*legendRow())*sc;return {key:CP.legendKey(line.style.key),x:L,y:y-legendRow()*.8,w:Math.min(Wd-L-R,c.measureText((line.glyph||legendGlyph(line.style))+'      '+line.text).width+40),h:legendRow()};});
      const muted=legendSeries.filter(s=>hiddenLegend.has(CP.legendKey(s.key))).length;
      if(muted&&legendOnFigure){const text=legendViewWords[5].replace('{n}',muted),width=c.measureText(text).width,y=(st.titleSize+2)*sc+titleLines(Wd/sc).length*st.titleSize*1.3*sc;c.save();c.fillStyle='#8a8f98';c.textAlign='right';c.fillText(text,Wd-R,y);c.restore();legendBoxes.push({key:null,x:Wd-R-width,y:y-legendRow()*.8,w:width,h:legendRow()});}
    }
    legendLines.forEach((line,i)=>{const y=(titleHeight(Wd/sc)+12+i*legendRow())*sc;if(line.first){c.fillStyle=legendColor(line.style);c.fillText(line.glyph||legendGlyph(line.style),L,y);}c.fillStyle=sc>1?'#222':ink;if(line.text.includes('R(N)'))quantityText(c,line.text,L+40*sc,y);else c.fillText(line.text,L+40*sc,y);});
    c.fillStyle=sc>1?'#222':ink;if(legendOnFigure)inputLegendLines(Wd/sc).forEach((text,i)=>c.fillText(text,L,(titleHeight(Wd/sc)+12+legendRow()*(legendLines.length+i))*sc));
    if(c===pg&&pc.dataset){pc.dataset.renderedLoadedCount=String(renderedGround);pc.dataset.renderedIsomerCount=String(renderedIsomer);pc.dataset.renderedPointCount=String(renderedTotal);pc.dataset.plotRect=JSON.stringify({left:L,top:Tp,width:Wd-L-R,height:Hd-B-Tp});}
    if (plotHover && sc === 1 && plotHover.r) {
      const p=plotHover,value=formatPlotMeasurement(p)+' '+(p.unit||PQ[pq.value][2]);
      c.fillStyle=ink;c.textAlign='left';c.font=st.tickSize*12/11+'px system-ui';
      const width=Wd-L-R-8, text=`${sup(p.r[0]+p.r[1])}${p.r[2]}${p.nuclearState?'['+p.nuclearState+']':''}: ${value}${p.source?' ('+p.source+')':''}`, lines=[];
      let line='';for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>width){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);
      const left=Math.max(L+4,Math.min(px(p.x)+8,Wd-R-width)), top=Math.max(Tp+16,Math.min(geom.clampY(p.y)-10,Hd-B-lines.length*14));
      lines.forEach((s,i)=>c.fillText(s,left,top+i*14));
    }
  }
  function drawResidual(c=rg,width=pc._cw,height=Math.max(230,Math.min(320,width*.45)),exporting=false){
    const st=chainStyle(),mark=st.markerDiameter/7.2;
    if(!plotDomain||root.querySelector('.nc-residual-panel').hidden)return;
    if(c===rg){sizeCanvas(rc,width,height);c.setTransform(rc.width/width,0,0,rc.height/height,0,0);}c.clearRect(0,0,width,height);if(exporting){c.fillStyle='#fff';c.fillRect(0,0,width,height);}
    if(!residualPts.length){
      residualDomain=null;c.fillStyle=exporting?'#222':ink;c.font=st.tickSize*12/11+'px system-ui';c.textAlign='left';
      const words=T.loaded_residual_empty.split(/\s+/);let line='',y=28;
      for(const word of words){
        const next=line?line+' '+word:word;
        if(line&&c.measureText(next).width>width-40){c.fillText(line,20,y);y+=18;line='';}
        if(c.measureText(word).width>width-40){for(const char of word){if(line&&c.measureText(line+char).width>width-40){c.fillText(line,20,y);y+=18;line='';}line+=char;}}
        else line=line?line+' '+word:word;
      }if(line)c.fillText(line,20,y);
      if(c===rg)rc.setAttribute('aria-label',T.loaded_residual_empty);return;
    }
    const domain={...CP.chainExtent(residualPts,[],{errors:chainInput('axis-errors').checked}),x0:plotDomain.x0,x1:plotDomain.x1};
    domain.y0=Math.min(domain.y0,0);domain.y1=Math.max(domain.y1,0);residualDomain=domain;
    const geom=residualGeom(domain,width,height),{L,R,T:top,B,px,py}=geom;
    c.lineWidth=lineWidth()*st.lineWidth;c.strokeStyle='rgba(127,127,160,.5)';c.strokeRect(L,top,width-L-R,height-B-top);c.fillStyle=exporting?'#222':ink;c.font=st.tickSize+'px system-ui';
    c.textAlign='right';niceTicks(domain.y0,domain.y1,4).forEach(y=>c.fillText(fmtTick(y),L-5,py(y)+3));c.textAlign='center';
    niceTicks(domain.x0,domain.x1,Math.max(2,Math.floor((width-L-R)/50))).filter(Number.isInteger).forEach(x=>c.fillText(x,px(x),height-B+15));
    c.font=st.titleSize+'px system-ui';c.fillText('Δ ('+(pq.value==='bea'?'keV/nucleon':'keV')+') = series − '+EDITION.ame,(L+width-R)/2,Math.max(12,st.titleSize+1));c.beginPath();c.moveTo(L,py(0));c.lineTo(width-R,py(0));c.stroke();
    c.save();c.beginPath();c.rect(L,top,width-L-R,height-B-top);c.clip();
    const showLine=!plotPts.foldedX&&chainInput('lines').checked,showErr=chainInput('err').checked;
    drawBands(c,residualPts,px,py);
    for(const s of visibleSeries.filter(s=>s.id!=='ame'))for(const group of plotPts.groups||[]){
      const ps=residualPts.filter(p=>inSeries(p,s)&&p.g===group);c.strokeStyle=s.color;c.fillStyle=s.color;c.setLineDash(s.shape==='model'?[5,3]:s.id==='hybrid'?[2,3]:[]);
      if(showLine&&(s.id!=='loaded'||chainInput('import-lines')?.checked)&&(s.id!=='mine'||USER.typed?.rows.every(r=>!r.state||r.state==='g'||r.state==='coordinate'))){drawChainConnections(c,ps,px,py,1);}c.setLineDash([]);
      ps.forEach(p=>{const x=px(p.x+shiftOf(p.series)),y=py(p.y),background=exporting?'#fff':getComputedStyle(document.documentElement).getPropertyValue('--zg-card').trim()||'#fff';if(showErr&&p.e>0){c.beginPath();c.moveTo(x,py(p.y-p.e));c.lineTo(x,py(p.y+p.e));c.stroke();}CP.paintMarker(c,s.shape,x,y,2.5*mark,s.color,p.est||s.open,background);});
    }
    c.restore();if(c===rg)rc.setAttribute('aria-label','Δ = series − '+EDITION.ame+', keV; shared x '+domain.x0+'–'+domain.x1+'; '+residualPts.length+' points');
  }
  rc.addEventListener('mousemove',e=>{if(!residualDomain)return;const b=rc.getBoundingClientRect(),geom=residualGeom(residualDomain,rc._cw,rc._ch);pointDetail(CP.nearest(residualPts,(e.clientX-b.left)*rc._cw/b.width,(e.clientY-b.top)*rc._ch/b.height,geom));});
  function plotAt(e) {
    if(!plotDomain)return null;const b=pc.getBoundingClientRect(),x=(e.clientX-b.left)*pc._cw/b.width,y=(e.clientY-b.top)*pc._ch/b.height,geom=plotGeom(plotDomain,pc._cw,pc._ch);
    if(x<geom.L||x>geom.right||y<geom.T||y>geom.bottom)return null;
    return CP.nearest(modPts.filter(p=>p.r).concat(plotPts),x,y,geom);
  }
  pc.addEventListener("mousemove", e => {
    plotHover = plotAt(e); pointDetail(plotHover);drawPlot();
  });
  pc.addEventListener('mouseleave',()=>{plotHover=null;drawPlot();});
  const legendAt=e=>{const r=pc.getBoundingClientRect(),x=(e.clientX-r.left)*pc._cw/r.width,y=(e.clientY-r.top)*pc._ch/r.height;return legendBoxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);};
  pc.addEventListener('mousemove',e=>{const hit=legendAt(e);if(hit)pc.style.cursor='pointer';else if(pc.style.cursor==='pointer')pc.style.cursor='grab';setLegendFocus(hit?.key??null);});
  pc.addEventListener('mouseleave',()=>setLegendFocus(null));
  pc.addEventListener('click',e=>{const hit=!plotMoved&&legendAt(e);if(!hit)return;e.stopImmediatePropagation();if(hit.key)hiddenLegend.add(hit.key);else hiddenLegend.clear();legendFocus=null;plotChain();});
  pc.addEventListener("click", e => { if(plotMoved)return;const point=plotAt(e); if (point) { pointDetail(point);const r=point.r,k=key(r[0],r[1]);const found=M.get(k)||extraRows.find(x=>key(x[0],x[1])===k)||ownOnlyRows().find(x=>key(x[0],x[1])===k);if(found&&gateAllows(found[0],found[1])){pin=found;zoomTo(pin);showCard(pin);} } });
  function applyPlotView(d){
    if(!d||!['x0','x1','y0','y1'].every(k=>Number.isFinite(d[k]))||d.x1-d.x0<1e-7||d.y1-d.y0<1e-12)return;
    if(!axisBeforeZoom)axisBeforeZoom=Object.fromEntries(['x','y'].map(axis=>[axis,chainInput(axis+'scale').value==='manual'?(axis==='x'?'data':'all'):chainInput(axis+'scale').value]));
    for(const axis of ['x','y']){chainInput(axis+'scale').value='manual';for(const end of [0,1])chainInput('axis-'+axis+end).value=Number(d[axis+end].toPrecision(14));}plotChain();
  }
  function zoomPlot(f,x=.5,y=.5){if(plotDomain)applyPlotView(CP.zoomExtent(plotDomain,f,x,y));}
  function fitPlot(){
    // Fit the plotted data, not the unfiltered catalogue or the full model surface.
    // The explicit Full chain selector remains available for a broader view.
    chainInput('xscale').value='data';chainInput('yscale').value='all';axisBeforeZoom=null;
    for(const k of ['x0','x1','y0','y1'])chainInput('axis-'+k).value='';
    plotChain();
  }
  root.querySelector('[data-plot=in]').onclick=()=>zoomPlot(1/1.5);
  root.querySelector('[data-plot=out]').onclick=()=>zoomPlot(1.5);
  root.querySelector('[data-plot=fit]').onclick=fitPlot;
  const plotPointers=new Map();let plotDrag=null,plotMoved=false,plotPinch=null;
  const plotPos=e=>{const b=pc.getBoundingClientRect(),g=plotGeom(plotDomain,pc._cw,pc._ch);return {x:(e.clientX-b.left)*pc._cw/b.width,y:(e.clientY-b.top)*pc._ch/b.height,g};};
  // Scrolling the page across the plot must not zoom it: the wheel zooms after a click on the plot, or with Ctrl/⌘.
  pc.addEventListener('wheel',e=>{if(!plotDomain||!(e.ctrlKey||e.metaKey||document.activeElement===pc))return;e.preventDefault();const {x,y,g}=plotPos(e);zoomPlot(Math.exp(Math.max(-.5,Math.min(.5,e.deltaY*.002))),(x-g.L)/(g.right-g.L),1-(y-g.T)/(g.bottom-g.T));},{passive:false});
  pc.addEventListener('pointerdown',e=>{
    if(!plotDomain||e.button>0)return;pc.setPointerCapture(e.pointerId);pc.focus({preventScroll:true});plotPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});plotMoved=false;
    if(plotPointers.size===1)plotDrag={x:e.clientX,y:e.clientY,d:{...plotDomain},zoom:axisBeforeZoom,axes:axisFields.map(k=>chainInput(k).value)};
    if(plotPointers.size===2){const [a,b]=[...plotPointers.values()];plotPinch={distance:Math.hypot(a.x-b.x,a.y-b.y),d:{...plotDomain}};plotMoved=true;}
  });
  pc.addEventListener('pointermove',e=>{
    if(!plotPointers.has(e.pointerId)||!plotDrag)return;plotPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(plotPointers.size===2&&plotPinch){const [a,b]=[...plotPointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(distance>1)applyPlotView(CP.zoomExtent(plotPinch.d,plotPinch.distance/distance));plotMoved=true;return;}
    const dx=e.clientX-plotDrag.x,dy=e.clientY-plotDrag.y;if(Math.abs(dx)+Math.abs(dy)<4&&!plotMoved)return;plotMoved=true;
    const box=pc.getBoundingClientRect(),g=plotGeom(plotDrag.d,pc._cw,pc._ch);
    applyPlotView(CP.panExtent(plotDrag.d,-dx*pc._cw/box.width/(g.right-g.L)*(plotDrag.d.x1-plotDrag.d.x0),dy*pc._ch/box.height/(g.bottom-g.T)*(plotDrag.d.y1-plotDrag.d.y0)));
  });
  function endPlotPointer(e){plotPointers.delete(e.pointerId);plotPinch=null;plotDrag=null;}
  pc.addEventListener('pointerup',endPlotPointer);
  // The browser took the gesture over to scroll the page: undo the pan it had started.
  pc.addEventListener('pointercancel',e=>{
    const start=plotDrag,undo=start&&plotMoved&&plotPointers.has(e.pointerId)&&!plotPinch;endPlotPointer(e);
    if(undo){axisFields.forEach((k,i)=>{chainInput(k).value=start.axes[i];});axisBeforeZoom=start.zoom;plotChain();}
  });
  pc.addEventListener('dblclick',e=>{e.preventDefault();if(!e.sourceCapabilities?.firesTouchEvents&&performance.now()-Number(pc.dataset.lastShortcutTap||-1000)>450)fitPlot();});
  function fitChainKey(e){
    if(!plotDomain||e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.key.toLowerCase()!=='g')return false;
    e.preventDefault();
    if(!e.repeat)fitPlot();
    return true;
  }
  root.querySelector('[data-plot=fit]').setAttribute('aria-keyshortcuts','G Home');
  root.addEventListener('keydown',e=>{
    if(e.target.closest('.nc-plot-toolbar button,[data-mobile-shortcuts="chain"] button'))fitChainKey(e);
  });
  pc.addEventListener('keydown',e=>{
    if(fitChainKey(e)||!plotDomain)return;const dx=(plotDomain.x1-plotDomain.x0)*.1,dy=(plotDomain.y1-plotDomain.y0)*.1;
    if(['+','=','-','Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();
    if(e.key==='+'||e.key==='=')zoomPlot(1/1.5);else if(e.key==='-')zoomPlot(1.5);else if(e.key==='Home')fitPlot();
    else if(e.key.startsWith('Arrow'))applyPlotView(CP.panExtent(plotDomain,e.key==='ArrowLeft'?-dx:e.key==='ArrowRight'?dx:0,e.key==='ArrowDown'?-dy:e.key==='ArrowUp'?dy:0));
  });
  pq.onchange = () => { linkCurvature(false); if (["beta2", "dmod"].includes(pq.value) && !Object.keys(MOD).length) loadModels().then(() => plotChain()); const au = EXPQ.includes(pq.value) && MODES[pq.value].aux; if (au && !AUX[au]) loadAux(au).then(() => plotChain()).catch(() => plotChain()); plotChain(); };
  root.querySelectorAll(".nc-prange input, [name=nc-lines], [name=nc-gap-lines], [name=nc-import-lines], [name=nc-err], [name=nc-est], [name=nc-reference-ring], [name=nc-linemode], [name=nc-dodge], [name=nc-muteame], [name=nc-merge], [name=nc-legendsplit], [name=nc-show-isomer-me]").forEach(el => el.addEventListener("input", () => plotChain()));
  /* One choice that sets the options together: "publication" = revised curve in colour over a grey AME2020 line, markers offset, error bars, no reference ring. */
  chainInput('pubpreset')?.addEventListener('change',e=>{
    const v=e.target.value;if(!v)return;
    const set=(n,x)=>{const el=chainInput(n);if(!el)return;if(el.type==='checkbox')el.checked=!!x;else el.value=x;};
    if(v==='publication'){set('lines',true);set('linemode','revised');set('dodge',.12);set('muteame',true);set('err',true);set('band',false);set('reference-ring',false);set('merge',true);set('legendsplit',true);}
    else{set('lines',true);set('linemode','series');set('dodge',0);set('muteame',false);set('err',true);set('band',false);set('merge',true);set('reference-ring',true);set('legendsplit',false);}
    plotChain();
  });
  // Changing one of its options by hand ends the preset, so the same preset can be chosen again.
  for(const name of ['lines','linemode','dodge','muteame','err','band','merge','reference-ring','legendsplit'])chainInput(name)?.addEventListener('change',()=>{if(chainInput('pubpreset'))chainInput('pubpreset').value='';});
  // Limits typed by hand are the user's choice and are kept.
  root.querySelectorAll('.nc-axes input,.nc-axes select').forEach(el=>el.addEventListener('input',()=>{if(el!==chainInput('axis-errors'))axisBeforeZoom=null;plotChain();}));
  const rgb = root.querySelector("[name=nc-range]"); if (rgb) rgb.addEventListener("change", () => { root.querySelector(".nc-prange-in").hidden = !rgb.checked;
    if (rgb.checked && chain) { const ch = pchain.value, own = ch === "Z" ? chain[0] : ch === "N" ? chain[1] : chain[0] + chain[1], set = (n, v) => { const el = root.querySelector(`[name=${n}]`); if (el.value === "") el.value = v; };
      set("nc-c0", own); set("nc-c1", own); } plotChain(); });
  root.querySelectorAll('.nc-series input,.nc-experiment-filter input,.nc-experiment-filter select').forEach(el=>el.addEventListener('input',()=>plotChain()));
  pchain.onchange = () => plotChain();

  /* ---------- periodic table ---------- */
  function ptPos(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    if (Z <= 10) return [2, Z <= 4 ? Z - 2 : Z + 8]; if (Z <= 18) return [3, Z <= 12 ? Z - 10 : Z];
    if (Z <= 36) return [4, Z - 18]; if (Z <= 54) return [5, Z - 36];
    if (Z >= 57 && Z <= 71) return [9, Z - 54]; if (Z >= 89 && Z <= 103) return [10, Z - 86];
    if (Z <= 86) return [6, Z <= 56 ? Z - 54 : Z - 68]; return [7, Z <= 88 ? Z - 86 : Z - 100];
  }
  function buildPT() {
    const count = {}; rows.forEach(r => { count[r[0]] = (count[r[0]] || 0) + 1; }); const max = Math.max(...Object.values(count));
    ptab.innerHTML = EL.map(([Z, s, n]) => { const [p, gc] = ptPos(Z), c = count[Z] || 0; return `<button type="button" style="grid-row:${p};grid-column:${gc};--k:${(c / max).toFixed(2)}" data-z="${Z}" aria-label="${Z} ${s} ${n} — ${c} ${T.known}" title="${n} — ${c} ${T.known}"><small>${Z}</small><b>${s}</b><i>${c}</i></button>`; }).join("")
      + `<span class="nc-pt-note" style="grid-row:8;grid-column:3/19">${T.ptnote}</span>`;
    const language=document.documentElement.lang.split('-')[0];
    const [label,blocked,filtered]=({
      zh:['选择元素','当前 N/Z 范围内没有该元素的同位素。','当前筛选条件隐藏了全部同位素。'],
      fi:['Valitse alkuaine','Ei isotooppeja N/Z-alueella.','Suodattimet piilottavat kaikki isotoopit.'],
      de:['Element wählen','Keine Isotope im N/Z-Bereich.','Filter verbergen alle Isotope.'],
      ja:['元素を選択','N/Z 範囲内に同位体がありません。','フィルターですべての同位体が非表示です。'],
      fr:['Choisir un élément','Aucun isotope dans la plage N/Z.','Les filtres masquent tous les isotopes.']
    })[language]||['Choose element','No isotopes inside the N/Z gate.','Current filters hide every isotope.'];
    const picker=document.createElement('select'),note=document.createElement('p');
    picker.className='nc-element-picker';picker.setAttribute('aria-label',label);
    picker.add(new Option(label,''));
    for(const [z,symbol,name] of EL)picker.add(new Option(z+' · '+symbol+' · '+name,String(z)));
    note.setAttribute('role','status');note.className='nc-element-status';
    ptab.before(picker,note);
    function chooseElement(Z){
      if(!Z)return;
      const iso=rows.filter(r=>r[0]===Z&&gateAllows(Z,r[1])),visible=iso.filter(pass);
      picker.value='';
      if(!visible.length){note.textContent='Z = '+Z+' · '+(iso.length?filtered:blocked);return;}
      const st=visible.find(r=>r[6]===99)||visible[Math.floor(visible.length/2)];
      note.textContent='Z = '+Z+' · '+st[2]+' · '+visible.length+' / '+count[Z];
      selectedState=null;pin=st;hover=null;
      search.setCustomValidity('');search.value=String(Z+st[1])+st[2];
      pchain.value='Z';
      resetChainForJump(st);
      zoomTo(st,22,undefined,true);showCard(st);plotChain(st);revealChart();
    }
    picker.onchange=()=>chooseElement(+picker.value);
    ptab.onclick=e=>{const b=e.target.closest('button[data-z]');if(b)chooseElement(+b.dataset.z);};
  }

  /* ---------- exports ---------- */
  const csvRow = r => {
    if(r.importOnly){const identity={Z:r[0],N:r[1],A:r[0]+r[1],El:r[2]};return csvHead().map(k=>identity[k]??'');}
    const d = derived(r), info = o => o ? [!!o.est, !!o.sigmaEst,
      o.uncertainty_model || (o.e == null ? 'uncertainty unavailable' : EDITION.ame+' tabulated marginal mass uncertainty'),
      o.source || (o.uncertainty_model ? EDITION.ame+' marginal masses; recalculated' : EDITION.ame+' mass table')] : ['', '', '', ''];
    const f = o => o ? [String(o.v / 1000), o.e == null ? '' : String(o.e / 1000), o.est ? '#' : '', ...info(o)] : ['', '', '', '', '', '', ''];
    const m = src !== "ame" && MOD[src] ? MOD[src].map.get(key(r[0], r[1])) : null;
    const modelInfo = m ? [false, false, 'model uncertainty unavailable', MOD[src].name || src] : ['', '', '', ''];
    return [r.mo?'':EDITION.ame,r.mo?'':EDITION.nubase,r.mo?'':'g',r.mo?'':(r[12]||r[0]+'-'+r[1]+'-0'),r[0], r[1], r[0] + r[1], r[2], d.me ? d.me.v : '', d.me ? d.me.e ?? '' : '', d.me?.est ? '#' : '', ...info(d.me), ...f(d.BEA), ...f(d.sn), ...f(d.s2n), ...f(d.sp), ...f(d.s2p), ...f(d.qbm), ...f(d.qec), ...f(d.qa), ...f(d.d3n), ...f(d.d3p), ...f(d.vpn), ...Object.keys(window.ZGMassSurface.filters).flatMap(k=>f(d[k])), ...window.ZGMassSurface.quantities.filter(k=>k.startsWith('q')&&!['qbm','qec','qa'].includes(k)).flatMap(k=>f(d[k])), ...['BE','d2n','d2p','d5n','d5p','wig'].flatMap(k=>f(d[k])), r[7], r[8], r[10], r[9] || '', r[11].length, ...(typeof discoveryYear==='function'?[discoveryYear(r)??'',discoveryYear(r)!=null?'NUBASE2020':'']:['','']), ...(src !== 'ame' ? [m ? m[0] : '', m && m[1] != null ? m[1] / 1000 : '', ...modelInfo] : [])];
  };
  const csvHead = () => {
    const info = k => [k+'_value_extrapolated', k+'_uncertainty_extrapolated', k+'_uncertainty_basis', k+'_source'];
    const f = k => { const unit = k === 'BE/A' ? 'MeV_per_nucleon' : 'MeV'; return [k+'_'+unit, 'd'+k+'_'+unit, k+'_flag', ...info(k)]; };
    return ['mass_evaluation','state_evaluation','state_label','state_id','Z', 'N', 'A', 'El', 'ME_keV', 'dME_keV', 'ME_flag', ...info('ME'), ...['BE/A', 'Sn', 'S2n', 'Sp', 'S2p', 'Qbeta-', 'QEC', 'Qalpha', 'D3n', 'D3p', 'dVpn'].flatMap(f), ...Object.keys(window.ZGMassSurface.filters).flatMap(f), ...window.ZGMassSurface.quantities.filter(k=>k.startsWith('q')&&!['qbm','qec','qa'].includes(k)).flatMap(f), ...['BE','d2n','d2p','d5n','d5p','wig'].flatMap(f), 'T1/2', 'Jpi', 'decay_modes', 'discovery_year', 'isomers', 'discovery_year_display', 'discovery_year_display_source', ...(src !== 'ame' ? ['ME_keV_'+src, 'beta2_'+src, ...info('ME_'+src)] : [])];
  };
  root.querySelector("[name=nc-line-width]").onchange = () => { draw(); drawPlot(); drawResidual(); };
  function exportColorKey(){
    const m=MODES[mode],E=window.ZGChartExport;
    if(mode==='decay')return {items:[...CATS.decay.list,['other',T.lg_unknown]].map(([k,l])=>[DC[k],l])};
    if(mode==='est')return {items:[['#0ea5e9',T.measured],['#f59e0b',T.extrap],['#868e96',T.lg_unknown]]};
    if(mode==='iso')return {items:['#e5e7eb','#a78bfa','#7c3aed','#4c1d95'].map((c,i)=>[c,i===3?'3+':String(i)])};
    if(mode==='eo')return {items:[['#0ea5e9',T.fl_ee],['#f59e0b',T.fl_eo],['#22c55e',T.fl_oe],['#ef4444',T.fl_oo]]};
    if(m.bins)return {items:[...m.bins.list,...(m.bins.none?[m.bins.none]:[])].map(([c,l],i)=>[c,l,{classKey:i===m.bins.list.length?'none':String(i)}])};
    const items=m.precision?precisionSpecialItems().map(it=>[it.c,it.l]):mode==='hl'?[['#111827',T.stable],['#e2e8f0',T.lg_nodata]]:[[emptyColour,T.lg_nodata]];
    if(classOn&&m.v&&classState&&classState.mode===mode){
      const st=classState,f=v=>m.precision?String(v):String(Number((m.rng?Math.pow(10,v):v).toPrecision(4)));
      const classes=precisionLabels(st.edges,f,m.precision&&officialPrecision()).map((label,i)=>[m.precision?precisionClassColour(m,st.centres[i],i):colourOfValue(m,st.centres[i]),label,{classKey:String(i)}]);
      const special=m.precision?items.map((it,i)=>[...it,{classKey:i===0?'extrap':'none'}]):mode==='hl'?items:items.map(it=>[...it,{classKey:'none'}]);return {items:classes.concat(special)};
    }
    const bd=bounds(m),unit=conUnit(m);
    if(!Number.isFinite(bd.lo)||!Number.isFinite(bd.hi)||bd.hi<=bd.lo)return {items};
    return {bar:E.makeContinuous(bd.lo,bd.hi,v=>colourOfValue(m,v),rangeLabel(bd.lo),rangeLabel(bd.hi,true),!!m.div),items};
  }
  function exportOverlayKey(){
    const items=[];
    for(const cb of ovl?.querySelectorAll('input[data-drip]:checked,input[data-opt]:checked,input[data-path]:checked')||[]){
      const d=cb.dataset;
      if(d.drip){
        if(!dripOn()||src!=='ame'&&!MOD[src]||!dripLine(d.drip).length)continue;
        const [color,dash]=DRIP[d.drip],q=d.drip;
        items.push([color,'S'+(q.startsWith('s2')?'₂':'')+(q.endsWith('n')?'ₙ':'ₚ')+' = 0',{kind:'line',dash}]);
      }else if(d.opt==='nz')items.push(['#8e4ec6','N = Z',{kind:'line',dash:[5,5]}]);
      else if(d.opt==='magic')items.push(['#696991',T.magic_lines,{kind:'line',dash:[]}]);
      else if(d.path&&PATHS[d.path]?.pts?.length)items.push([d.path==='r'?'#d97706':'#00873e',d.path==='r'?T.rpath:T.rppath,{kind:'dot'}]);
    }
    return {items};
  }
  function conExportKey(E,c,w,sc,key,enabled,paint=true,top=0){
    if(!enabled)return 0;
    if(conLegendMode!=='column')return E.drawKey(c,w,sc,key,true,paint,top);
    let offset=0;if(key.bar)offset+=E.drawKey(c,w,sc,{bar:key.bar,items:[]},true,paint,top);
    for(const item of key.items||[])offset+=E.drawKey(c,w,sc,{items:[item]},true,paint,top+offset);
    return offset;
  }
  root.querySelector("[data-nc=png]").onclick = () => X.png(requestedScale => {
    const o=document.createElement('canvas'),ctx=o.getContext('2d'),E=window.ZGChartExport;
    const include=!conLegendMode.startsWith('inside')&&root.querySelector('[name=nc-export-colorbar]')?.checked!==false;
    const includeLines=root.querySelector('[name=nc-export-overlays]')?.checked!==false;
    const caption=conLegendHeader()+' · '+chartProvenance();
    const key=E?exportColorKey():{},overlays=exportOverlayKey();
    // Bound the allocation, including both optional legends, so the two variants
    // retain the same width even on mobile browsers with smaller canvas limits.
    const allHeight=H()+(E?E.drawCaption(ctx,W(),1,caption,false)+conExportKey(E,ctx,W(),1,key,true,false)+
      (overlays.items.length?E.drawKey(ctx,W(),1,overlays,true,false):0):30);
    const sc=Math.min(requestedScale,8192/Math.max(W(),allHeight),Math.sqrt(15000000/(W()*allHeight)));
    const h=Math.round(H()*sc);
    o.width=Math.round(W()*sc);o.height=h;
    const footer=E?E.drawCaption(ctx,o.width,sc,caption,false):30*sc;
    const keyHeight=E?conExportKey(E,ctx,o.width,sc,key,include,false):0;
    const lineHeight=E&&includeLines&&overlays.items.length?E.drawKey(ctx,o.width,sc,overlays,true,false):0;
    o.height=h+Math.ceil(footer+keyHeight+lineHeight);
    draw(ctx,o.width,h,sc);ctx.fillStyle='#fff';ctx.fillRect(0,h,o.width,footer+keyHeight+lineHeight);
    if(E){
      E.drawCaption(ctx,o.width,sc,caption,true,h);
      conExportKey(E,ctx,o.width,sc,key,include,true,h+footer);
      if(lineHeight)E.drawKey(ctx,o.width,sc,overlays,true,true,h+footer+keyHeight);
    }
    return o;
  }, "chart-of-nuclides-"+EDITION.year, 6);
  const importedExportHead=['imported_value','imported_sigma','imported_unit','imported_state','imported_value_extrapolated','imported_label','imported_reference','imported_record_count','imported_sigma_extrapolated','imported_source_kind','imported_scenario_id','imported_evaluated_value_raw','imported_evaluated_sigma_raw','imported_scenario_shift'];
  const importedExportRow=r=>{
    const k=key(r[0],r[1]),u=USER.selectedByCoordinate?.get(k),n=USER.byCoordinate?.get(k)?.length||0;
    return u?[u.inputValue,u.inputSigma??'',u.inputUnit,u.state||'',!!u.estimated,u.label||USER.typed?.label||'',USER.typed?.reference||'',n,!!u.sigmaEstimated,u.sourceKind||'',u.scenarioId||'',u.evaluatedValueRaw?'raw:'+u.evaluatedValueRaw:'',u.evaluatedSigmaRaw?'raw:'+u.evaluatedSigmaRaw:'',u.scenarioShift??'']:['','','','','','','',n,'','','','','',''];
  };
  root.querySelector("[data-nc=csv]").onclick = () => X.csv([...csvHead(),"chart_quantity","chart_mass_surface","chart_layer","chart_theory_opacity","nz_gate_enabled","gate_N_min","gate_N_max","gate_Z_min","gate_Z_max",...importedExportHead], allRows().filter(pass).map(r=>[...csvRow(r),mode,r.importOnly?'':chartMassSource(r)==='ame'?EDITION.ame:chartMassSource(r),r.importOnly?'imported_only':r.mo?(theoryForeground()?"theory_only_background":"model_only"):(theoryForeground()?"evaluated_foreground":"catalogue"),theoryForeground()?theoryOpacity():1,nzGate.enabled,nzGate.nMin??"",nzGate.nMax??"",nzGate.zMin??"",nzGate.zMax??"",...importedExportRow(r)]), (EDITION.ame+"-"+EDITION.nubase).toLowerCase() + (filt === "all" ? "" : "-" + filt) + (src === "ame" ? "" : "-with-" + src));
  root.querySelector("[data-nc=video]").onclick = e => {
    const b = e.currentTarget, tour = [rows.find(r => r[0] === 50 && r[1] === 50), rows.find(r => r[0] === 55 && r[1] === 78), rows.find(r => r[0] === 82 && r[1] === 126)].filter(r=>r&&gateAllows(r[0],r[1]));
    const keep = [cv._cw, cv._ch], hi = () => { cv.width = Math.round(cv._cw * 3); cv.height = Math.round(cv._ch * 3); draw(); };
    hi();   /* record the tour at 3× the displayed size */
    X.record(cv, 9, "chart-of-nuclides-tour", on => { b.disabled = on; b.classList.toggle("is-rec", on); if (!on) { sizeCanvas(cv, keep[0], keep[1]); draw(); } });
    fit(); let i = 0; const next = () => { if (i < tour.length) { const r = tour[i++]; pin = r; zoomTo(r, 30, () => setTimeout(next, 900)); } else setTimeout(fit, 400); }; setTimeout(next, 600);
  };
  root.querySelector("[data-nc=ppng]").onclick = () => {if(!chainFigureStyle.valid())return;return X.png(sc => {
    const o=document.createElement('canvas'),includeResidual=!root.querySelector('.nc-residual-panel').hidden;
    const residualHeight=includeResidual?Math.max(230,Math.min(320,pc._cw*.45)):0,gap=includeResidual?18:0;
    o.width=pc._cw*sc;o.height=(pc._ch+gap+residualHeight)*sc;
    const ctx=o.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,o.width,o.height);drawPlot(ctx,o.width,pc._ch*sc,sc);
    if(includeResidual){ctx.save();ctx.setTransform(sc,0,0,sc,0,(pc._ch+gap)*sc);drawResidual(ctx,pc._cw,residualHeight,true);ctx.restore();}
    return o;
  },FS.exportName(chainStyle(),"chain-"+pq.value),chainStyle().rasterWidth/pc._cw);};
  root.querySelector("[data-nc=pcsv]").onclick = () => {
    if(!plotDomain||!chainFigureStyle.valid())return;
    const points=plotPts.concat(modPts).map(p=>({...p,panel:'value',unit:PQ[pq.value][2]})).concat(residualPts);
    X.csv(['panel','chain_type','chain','x','Z','N','A','element','quantity','unit','value','uncertainty','uncertainty_basis','flag','series','source','input_provenance','loaded_table_sha256','AME_version','model_source_url','model_raw_sha256','axis_x0','axis_x1','axis_y0','axis_y1','input_labels','marker','marker_open','color','AME_reference_extrapolated','experimental_band_lower','experimental_band_upper','value_extrapolated','uncertainty_extrapolated','figure_style_json','line_mode','marker_offset_N','AME_grey','gap_guides','connect_imported_points','state','state_id','visible_in_axis'],
      points.map(p=>{const s=seriesMeta(p.series,p.labels);return [p.panel,pchain.value,p.g,p.x,p.r[0],p.r[1],p.r[0]+p.r[1],p.r[2],p.quantity||pq.value,p.unit,p.y,p.e??'',MOD[p.series]?(p.panel==='residual'?'AME only; model uncertainty unavailable':'unavailable model uncertainty'):(p.valueObj?.uncertainty_model||'independent primitives; shared terms cancelled'),p.est?'#':'',p.series,p.valueObj?.source||p.source,JSON.stringify(p.typed_provenance?[p.typed_provenance]:MM.provenance(p.dependencyValue||p.valueObj,inputTable)),measured.hash(),EDITION.ame+'/'+EDITION.nubase,MOD[p.series]?.url||'',MOD[p.series]?.source?.raw_sha256||MOD[p.series]?.source?.sha256||'',plotDomain.x0,plotDomain.x1,p.panel==='value'?plotDomain.y0:residualDomain?.y0??'',p.panel==='value'?plotDomain.y1:residualDomain?.y1??'',JSON.stringify(p.labels||[]),s.shape,!!(p.est||s.open),pointColor(p,s),!!p.referenceEstimated,chainInput('band').checked&&['ame','loaded','hybrid'].includes(p.series)&&!p.est&&p.e>0?p.y-p.e:'',chainInput('band').checked&&['ame','loaded','hybrid'].includes(p.series)&&!p.est&&p.e>0?p.y+p.e:'',!!p.est,!!p.valueObj?.sigmaEst,JSON.stringify(chainStyle()),chainInput('lines').checked?(chainInput('linemode').value||'series'):'none',Number(chainInput('dodge').value)||0,!!chainInput('muteame').checked,!!chainInput('gap-lines')?.checked,!!chainInput('import-lines')?.checked,p.nuclearState||(p.series==='mine'?(p.typed_provenance?.state||'unspecified'):'g'),p.nuclearStateId||(['ame','loaded','hybrid'].includes(p.series)?p.r[0]+'-'+p.r[1]+'-0':''),p.x>=plotDomain.x0&&p.x<=plotDomain.x1&&p.y>=(p.panel==='residual'?residualDomain?.y0:plotDomain.y0)&&p.y<=(p.panel==='residual'?residualDomain?.y1:plotDomain.y1)];}),FS.exportName(chainStyle(),'chain-'+pq.value));
  };

  /* ---------- events ---------- */
  const chartPointers=new Map();let drag=null,moved=false,pinch=null;
  const chartPoint=e=>{const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)*W()/b.width,y:(e.clientY-b.top)*H()/b.height};};
  const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  cv.addEventListener("pointerdown",e=>{
    if(!chartReady||e.button>0||chartPointers.size>=2||conLegendDrag)return;
    const lp=chartPoint(e),lr=conLegendRect;if(!chartPointers.size&&lr&&lp.x>=lr.x&&lp.x<=lr.x+lr.w&&lp.y>=lr.y&&lp.y<=lr.y+lr.h){cancelAnimationFrame(anim);conLegendDrag={id:e.pointerId,dx:lp.x-lr.x,dy:lp.y-lr.y,start:lp,moved:false,hit:lr.hits?.find(a=>lp.x>=a.x&&lp.x<=a.x+a.w&&lp.y>=a.y&&lp.y<=a.y+a.h)};cv.setPointerCapture(e.pointerId);return;}
    cancelAnimationFrame(anim);cv.setPointerCapture(e.pointerId);
    const p=chartPoint(e);chartPointers.set(e.pointerId,p);
    if(chartPointers.size===1){drag={p,v:{...view}};moved=false;pinch=null;}
    else{const [a,b]=[...chartPointers.values()];pinch={center:midpoint(a,b),d:Math.max(1,distance(a,b)),v:{...view}};moved=true;}
  });
  cv.addEventListener("pointermove",e=>{
    const p=chartPoint(e);
    if(conLegendDrag?.id===e.pointerId){if(!conLegendDrag.moved&&Math.hypot(p.x-conLegendDrag.start.x,p.y-conLegendDrag.start.y)<4)return;conLegendDrag.moved=true;conLegendPosition={x:Math.max(0,Math.min(1,(p.x-conLegendDrag.dx)/W())),y:Math.max(0,Math.min(1,(p.y-conLegendDrag.dy)/H()))};draw();return;}
    if(!chartPointers.has(e.pointerId)){if(e.pointerType==='mouse'&&!chartPointers.size){hover=at(e);draw();}return;}
    chartPointers.set(e.pointerId,p);
    if(chartPointers.size===2&&pinch){const [a,b]=[...chartPointers.values()],m=midpoint(a,b);
      view=chartZoomAt(pinch.v,pinch.v.s*distance(a,b)/pinch.d,pinch.center.x,pinch.center.y,H());
      view.x+=m.x-pinch.center.x;view.y-=m.y-pinch.center.y;chartFitted=false;moved=true;draw();return;}
    if(!drag)return;
    const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
    if(Math.hypot(dx,dy)<5&&!moved)return;
    moved=true;chartFitted=false;view={...drag.v,x:drag.v.x+dx,y:drag.v.y-dy};draw();
  });
  function endChartPointer(e,cancelled=false){
    if(conLegendDrag?.id===e.pointerId){const d=conLegendDrag;conLegendDrag=null;if(!cancelled&&!d.moved&&d.hit){[...legend.querySelectorAll('[data-class]')].find(b=>b.dataset.class===d.hit.key)?.click();draw();}conSave();return;}
    if(!chartPointers.has(e.pointerId))return;
    const tap=!cancelled&&!moved&&chartPointers.size===1;
    chartPointers.delete(e.pointerId);pinch=null;
    if(chartPointers.size){drag={p:[...chartPointers.values()][0],v:{...view}};moved=true;}
    else{drag=null;if(tap&&chartReady){const r=at(e);if(r){
      const p=chartPoint(e),hit=conHits.find(b=>b.r===r&&p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h);
      selectedState=hit?.id??null;pin=r;
      if(hit){cancelAnimationFrame(anim);draw();}
      else zoomTo(r,Math.max(34,view.s),undefined,e.pointerType!=='mouse');
      showCard(r);plotChain(r);
    }}}
  }
  cv.addEventListener("pointerup",e=>endChartPointer(e));
  cv.addEventListener("pointercancel",e=>endChartPointer(e,true));
  cv.addEventListener("lostpointercapture",e=>endChartPointer(e,true));
  cv.addEventListener("wheel",e=>{
    if(!chartReady)return;e.preventDefault();cancelAnimationFrame(anim);
    const p=chartPoint(e);chartFitted=false;view=chartZoomAt(view,view.s*(e.deltaY<0?1.15:1/1.15),p.x,p.y,H());draw();
  },{passive:false});
  const zoomBy=f=>{if(!chartReady)return;cancelAnimationFrame(anim);chartFitted=false;view=chartZoomAt(view,view.s*f,W()/2,H()/2,H());draw();revealChart();};
  root.querySelector('[name=nc-cell-labels]')?.addEventListener('change',()=>draw());
  root.querySelector('[name=nc-dim-excluded]')?.addEventListener('change',()=>draw());
  // Text size of the axis numbers and in-figure legend. Auto follows the canvas width.
  const textScaleKey='zg-con-text-scale';
  var textScale='auto';try{textScale=localStorage.getItem(textScaleKey)||'auto';}catch(_){}
  function chartTextScale(cssWidth){const n=Number(textScale);return n>=.5&&n<=2?n:cssWidth>1500?1.15:1;}
  const axisBox=root.querySelector('[name=nc-axis-scale]');
  if(axisBox?.closest){
    const words=({zh:['坐标与图例字号','自动'],fi:['Akselien ja selitteen tekstikoko','Automaattinen'],de:['Schriftgröße für Achsen und Legende','Automatisch'],fr:['Taille du texte (axes, légende)','Automatique'],ja:['軸と凡例の文字サイズ','自動']})[(document.documentElement.lang||'en').split('-')[0]]||['Axis and legend text size','Auto'];
    const wrap=document.createElement('label'),pick=document.createElement('select');
    pick.name='nc-text-scale';
    for(const v of ['auto','0.8','1','1.2','1.4','1.6']){const o=document.createElement('option');o.value=v;o.textContent=v==='auto'?words[1]:Math.round(v*100)+'%';pick.append(o);}
    pick.value=textScale;if(pick.selectedIndex<0){textScale=pick.value='auto';}
    pick.addEventListener('change',()=>{textScale=pick.value;try{localStorage.setItem(textScaleKey,textScale);}catch(_){}draw();});
    wrap.append(words[0]+' ',pick);(axisBox.closest('label')||axisBox).after(wrap);
  }
  root.querySelector('[name=nc-axis-scale]')?.addEventListener('change',()=>{if(chartFitted)fit();else draw();});
  const conZoomSlider=root.querySelector('[name=nc-cell-zoom]');if(conZoomSlider)conZoomSlider.max='160';
  conZoomSlider?.addEventListener('input',e=>{
    if(!chartReady)return;const scale=Number(e.target.value);
    cancelAnimationFrame(anim);chartFitted=false;
    if(pin)zoomTo(pin,scale,undefined,true);
    else{view=chartZoomAt(view,scale,W()/2,H()/2,H());draw();}
  });
  root.querySelector("[data-nc=in]").onclick=()=>zoomBy(1.4);
  root.querySelector("[data-nc=out]").onclick=()=>zoomBy(1/1.4);
  root.querySelector("[data-nc=fit]").onclick = () => { if(!chartReady)return;pin = null; showCard(null); fit(); revealChart(); };
  root.querySelector("[data-nc=random]").onclick = () => { const p = rows.filter(pass), r = p[Math.floor(Math.random() * p.length)]; if (!r) return; selectedState=null;pin=r;search.value=String(r[0]+r[1])+r[2];search.setCustomValidity("");resetChainForJump(r);zoomTo(r,34,undefined,true);showCard(r);plotChain(r);revealChart(); };
  sel.innerHTML = window.ZGMassQuantityMenu.html(Object.fromEntries(Object.entries(MODES).map(([k,m])=>[k,m.label])),T);
  const oesHint=document.createElement('p');
  oesHint.className='zg-small';oesHint.setAttribute('role','status');
  oesHint.style.overflowWrap='anywhere';
  (sel.closest('label')||sel).after(oesHint);
  const ow=window.ZGMassSurface.words;
  oesHint.style.whiteSpace='pre-line';
  const extraHelp={"me": ["ME = (M − Au)c². Negatiivinen arvo tarkoittaa, että neutraali atomi on kevyempi kuin A u.", "ME = (M − Au)c². Bei negativem Wert ist das neutrale Atom leichter als A u.", "ME = (M − Au)c². Une valeur négative indique un atome neutre plus léger que A u.", "ME = (M − Au)c²。負なら中性原子は A u より軽い。"], "atomic": ["M = Au + ME/c². Neutraalin atomin perustilan massa.", "M = Au + ME/c². Masse des neutralen Atoms im Grundzustand.", "M = Au + ME/c². Masse de l’atome neutre dans son état fondamental.", "M = Au + ME/c²。中性原子の基底状態質量。"], "be": ["B = Z ME(¹H) + N ME(n) − ME. Sidoksen purkamiseen tarvittava energia.", "B = Z ME(¹H) + N ME(n) − ME. Energie zur Zerlegung in Nukleonen.", "B = Z ME(¹H) + N ME(n) − ME. Énergie nécessaire pour séparer les nucléons.", "B = Z ME(¹H) + N ME(n) − ME。核子に分解するのに必要なエネルギー。"], "bea": ["B/A kuvaa keskimääräistä sidosta nukleonia kohti.", "B/A ist die mittlere Bindungsenergie pro Nukleon.", "B/A est l’énergie de liaison moyenne par nucléon.", "B/A は核子当たりの平均結合エネルギー。"], "vpn": ["δVpn = [B(Z,N) − B(Z−a,N) − B(Z,N−b) + B(Z−a,N−b)]/(ab). Positiivinen sekadifferenssi merkitsee lisäsidosta. Parilliselle koordinaatille askel on 2, parittomalle 1.", "δVpn = [B(Z,N) − B(Z−a,N) − B(Z,N−b) + B(Z−a,N−b)]/(ab). Positive gemischte Differenz bedeutet zusätzliche Bindung. Schrittweite 2 bei gerader, 1 bei ungerader Koordinate.", "δVpn = [B(Z,N) − B(Z−a,N) − B(Z,N−b) + B(Z−a,N−b)]/(ab). La différence mixte positive indique une liaison supplémentaire. Pas de 2 pour une coordonnée paire, de 1 sinon.", "δVpn = [B(Z,N) − B(Z−a,N) − B(Z,N−b) + B(Z−a,N−b)]/(ab). 混合差分が正なら結合が増す。偶数の座標では幅 2、奇数では 1 を使う。"], "wig": ["W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2. Positiivinen arvo tarkoittaa paikallista vahvistumista naapurien keskiarvoon verrattuna.", "W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2. Positiv bedeutet lokale Verstärkung gegenüber dem Mittel der Nachbarn.", "W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2. Une valeur positive indique un renforcement local par rapport à la moyenne des voisins.", "W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2. 正なら隣接点の平均より局所的に大きい。"], "dme": ["Massaylijäämän epävarmuus. Pienempi arvo merkitsee parempaa tarkkuutta.", "Unsicherheit des Massenexzesses. Kleinere Werte bedeuten höhere Präzision.", "Incertitude de l’excès de masse. Plus elle est faible, meilleure est la précision.", "質量超過の不確かさ。小さいほど精度が高い。"], "dmod": ["ME(AME) − ME(malli). Positiivisella arvolla malli ennustaa kevyemmän atomin.", "ME(AME) − ME(Modell). Positiv bedeutet eine kleinere vorhergesagte Atommasse.", "ME(AME) − ME(modèle). Une valeur positive indique une masse prédite plus faible.", "ME(AME) − ME(模型)。正なら模型が予測する原子質量の方が小さい。"], "hl": ["log₁₀(T½/s). Yksi askel vastaa kymmenkertaista puoliintumisaikaa.", "log₁₀(T½/s). Eine Einheit entspricht einem Faktor zehn in der Halbwertszeit.", "log₁₀(T½/s). Une unité correspond à un facteur dix sur la période radioactive.", "log₁₀(T½/s)。1 の差は半減期の 10 倍に対応する。"], "rms": ["Varauksen neliöllinen keskisäde. Vertaa viereisiä ytimiä yksikössä fm.", "Quadratischer Mittelwertsradius der Ladungsverteilung. Nachbarkerne in fm vergleichen.", "Rayon quadratique moyen de charge. Comparer les noyaux voisins en fm.", "電荷分布の二乗平均平方根半径。隣接核を fm で比較する。"], "mu": ["Magneettinen dipolimomentti. Tarkista tila ja spin ennen etumerkkien vertailua.", "Magnetisches Dipolmoment. Vor dem Vorzeichenvergleich Zustand und Spin prüfen.", "Moment dipolaire magnétique. Vérifier état et spin avant de comparer les signes.", "磁気双極子モーメント。符号の比較前に状態とスピンを確認する。"], "qmom": ["Spektroskooppinen kvadrupolimomentti. Etumerkki riippuu myös spinien kytkennästä.", "Spektroskopisches Quadrupolmoment. Das Vorzeichen hängt auch von der Spinkopplung ab.", "Moment quadrupolaire spectroscopique. Le signe dépend aussi du couplage des spins.", "分光学的四重極モーメント。符号はスピン結合にも依存する。"], "e2p": ["Ensimmäisen 2⁺-tilan viritysenergia. Suuri arvo voi viitata kuoren sulkeutumiseen.", "Anregungsenergie des ersten 2⁺-Zustands. Hohe Werte können auf einen Schalenabschluss hinweisen.", "Énergie du premier état 2⁺. Une valeur élevée peut indiquer une fermeture de couche.", "第一 2⁺ 状態の励起エネルギー。大きな値は閉殻を示唆し得る。"], "be2": ["Sähköinen kvadrupolisiirtymän voimakkuus. Suuri arvo voi viitata kollektiivisuuteen.", "Elektrische Quadrupolübergangsstärke. Große Werte können auf Kollektivität hindeuten.", "Intensité de transition quadrupolaire électrique. Une grande valeur peut signaler un mouvement collectif.", "電気四重極遷移強度。大きな値は集団運動を示唆し得る。"], "beta2": ["Mallin kvadrupolideformaatio. Tarkista etumerkkisopimus.", "Quadrupoldeformation aus dem Modell. Vorzeichenkonvention prüfen.", "Déformation quadrupolaire du modèle. Vérifier la convention de signe.", "模型の四重極変形。符号規約を確認する。"], "beta2e": ["E2-voimakkuudesta johdettu deformaation suuruus. Etumerkki jää avoimeksi.", "Betrag der Deformation aus der E2-Stärke. Das Vorzeichen bleibt unbestimmt.", "Amplitude de déformation déduite de E2. Le signe reste indéterminé.", "E2 強度から得た変形の大きさ。符号は決まらない。"], "mine": ["Omat tiedot. Tarkista yksiköt, tila ja viite.", "Eigene Daten. Einheit, Zustand und Quelle prüfen.", "Données personnelles. Vérifier les unités, l’état et la référence.", "入力データ。単位、状態、出典を確認する。"], "dame": ["Valittu massaylijäämä miinus aiempi AME-arvo. Yhteiset lähtötiedot aiheuttavat korrelaatioita.", "Gewählter Massenexzess minus früherer AME-Wert. Gemeinsame Eingaben erzeugen Korrelationen.", "Excès de masse choisi moins la valeur AME antérieure. Les entrées communes induisent des corrélations.", "選択した質量超過から以前の AME 値を引く。共通の入力による相関に注意。"], "val": ["Laske valituista kuorirajoista. Hiukkaset + ja aukot −. P ei ole määritelty, jos molemmat luvut ovat nollia.", "Abstand von den gewählten Schalengrenzen. Teilchen + und Löcher −. Bei zwei Nullwerten ist P undefiniert.", "Compter depuis les limites de couche. Particules + et trous −. P est indéfini si les deux nombres sont nuls.", "選択した殻境界から数える。粒子は +、空孔は −。両方がゼロなら P は未定義。"], "s": ["Positiivinen arvo tarkoittaa, että irrottamiseen tarvitaan energiaa.", "Bei positivem Wert benötigt die Abtrennung Energie.", "Un signe positif indique que la séparation exige de l’énergie.", "正なら分離にエネルギーが必要。"], "d2": ["Positiivinen huippu kertoo kahden nukleonin erotusenergian laskusta. Tarkista pariutuminen ja deformaatio.", "Ein positiver Peak zeigt einen Rückgang der Zweinukleonenseparationsenergie. Paarung und Deformation prüfen.", "Un pic positif signale une baisse de l’énergie de séparation de deux nucléons. Vérifier appariement et déformation.", "正のピークは二核子分離エネルギーの低下を示す。対相関と変形にも注意。"], "d35": ["Parillisuusvaihteluun vaikuttavat pariutuminen ja kuorirakenne.", "Die Gerade-Ungerade-Staggerung enthält Paarungs- und Schaleneffekte.", "L’alternance pair-impair contient des effets d’appariement et de couche.", "偶奇効果には対相関と殻構造が寄与する。"], "q": ["Positiivinen Q merkitsee energian vapautumista. Se ei määrää nopeutta eikä haarautumissuhdetta.", "Positives Q bedeutet Energiefreisetzung. Rate und Verzweigung folgen daraus nicht.", "Q positif indique une libération d’énergie, sans donner le taux ni le rapport de branchement.", "Q が正ならエネルギーを放出する。崩壊率や分岐比は決まらない。"], "gap": ["Positiivinen arvo merkitsee erotusenergian laskua seuraavassa pisteessä.", "Positiv bedeutet sinkende Separationsenergie am nächsten Punkt.", "Une valeur positive indique une baisse de l’énergie de séparation au point suivant.", "正なら次の点で分離エネルギーが低下する。"], "slope": ["Positiivinen arvo merkitsee kahden nukleonin erotusenergian nousua.", "Positiv bedeutet steigende Zweinukleonenseparationsenergie.", "Un signe positif indique une hausse de l’énergie de séparation de deux nucléons.", "正なら二核子分離エネルギーが上昇する。"], "pn": ["Positiivinen arvo merkitsee erotusenergian kasvua annetulla protonivälillä.", "Positiv bedeutet wachsende Separationsenergie im angegebenen Protonenintervall.", "Une valeur positive indique une hausse de l’énergie de séparation sur cet intervalle de Z.", "正なら指定した陽子数の範囲で分離エネルギーが増加する。"], "third": ["Etumerkki seuraa kaavan järjestystä. Positiivisena ensimmäinen termi ylittää vähennettävän osan.", "Reihenfolge der Formel beachten. Positiv bedeutet, dass der erste Term den abgezogenen Beitrag übersteigt.", "Respecter l’ordre de la formule. Si le résultat est positif, le premier terme dépasse la contribution soustraite.", "式の順序で差を取る。正なら第一項が引く量を上回る。"], "fourth": ["Positiivisena paikallinen kuorirako ylittää naapurien keskiarvon.", "Positiv bedeutet eine lokale Schalenlücke über dem Mittel der Nachbarn.", "Un signe positif indique un écart de couche supérieur à la moyenne des voisins.", "正なら局所的な殻ギャップが隣接点の平均を上回る。"]};
  function quantityHelp(k){
    const column=['fi','de','fr','ja'].indexOf(precisionLanguage);
    const tr=(en,zh)=>{
      if(column<0)return precisionLanguage==='zh'?zh:en;
      if(en.startsWith('x = '))return 'x = '+(k.endsWith('n')?'N, Z':'Z, N')+' = const. ';
      const id=k.startsWith('dame')?'dame':k.startsWith('val_')?'val':/^(s2?)[np]$/.test(k)?'s':/^d2[np]$/.test(k)?'d2':/^d[35][np]$/.test(k)?'d35':k.startsWith('q')&&k!=='qmom'?'q':extraHelp[k]?k:def?.kind;
      return extraHelp[id]?.[column]||en;
    };
    const def=formulaDefinitions[k],p=window.ZGMassSurface.paper[k];
    if(p)return [p.formula,p.explanation,p.inputs+' · σ² = wᵀΣw'].join('\n');
    const note={
      me:['ME = (M − Au)c². Negative means the neutral atom is lighter than A u.','ME = (M − Au)c²。负值表示中性原子的质量小于 A u。'],
      atomic:['M = Au + ME/c². Neutral ground-state atomic mass.','M = Au + ME/c²。中性原子基态质量。'],
      be:['B = Z ME(¹H) + N ME(n) − ME. Energy required to separate the nucleus into nucleons.','B = Z ME(¹H) + N ME(n) − ME。分解成自由核子所需的能量。'],
      bea:['B/A. Higher values indicate greater average binding per nucleon.','B/A。数值越高，平均每个核子的结合越强。'],
      vpn:['δVpn = [B(Z,N) − B(Z−dZ,N) − B(Z,N−dN) + B(Z−dZ,N−dN)]/(dZ·dN). dZ is 2 for even Z and 1 for odd Z; dN likewise for N. Positive means extra binding in the mixed difference.','δVpn = [B(Z,N) − B(Z−dZ,N) − B(Z,N−dN) + B(Z−dZ,N−dN)]/(dZ·dN)。Z 为偶数时 dZ = 2，奇数时为 1；dN 对 N 同理。正值表示混合差分中有额外结合。'],
      wig:['W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2. Positive means a local enhancement relative to both neighbours on average.','W = δVpn(N) − [δVpn(N−2)+δVpn(N+2)]/2。正值表示相对邻点平均值局部增强。'],
      dme:['Mass-excess uncertainty. Smaller values indicate better precision.','质量过剩不确定度。越小表示精度越高。'],
      dmod:['ME(AME) − ME(model). Positive means the model predicts a lighter atom.','ME(AME) − ME(模型)。正值表示模型预测的原子质量较轻。'],
      hl:['log₁₀(T½/s). One step means a factor of ten in lifetime.','log₁₀(T½/s)。相差 1 表示半衰期相差十倍。'],
      rms:['Root-mean-square charge radius. Compare neighbouring radii in fm.','电荷均方根半径。比较邻核半径，单位 fm。'],
      mu:['Magnetic dipole moment. Check state and spin before comparing signs.','磁偶极矩。比较符号时请核对核态与自旋。'],
      qmom:['Spectroscopic quadrupole moment. Sign also depends on spin coupling.','光谱四极矩。符号还取决于自旋耦合。'],
      e2p:['First 2⁺ excitation energy. Large values may signal a shell closure.','第一 2⁺ 激发能。较高数值可能提示闭壳。'],
      be2:['Electric quadrupole transition strength. Larger values can indicate collectivity.','电四极跃迁强度。较大值可能提示集体运动。'],
      beta2:['Model quadrupole deformation. Check the model sign convention.','模型四极形变。请核对模型符号约定。'],
      beta2e:['Quadrupole deformation magnitude inferred from E2 strength. The sign is undetermined.','从 E2 强度推得的形变大小，不能确定正负。'],
      mine:['User data. Interpret values with the imported units, state and reference.','用户数据。按导入的单位、核态和来源解读。']
    };
    if(note[k])return tr(...note[k]);
    if(k.startsWith('dame'))return tr('Selected ME minus the earlier AME value. Shared inputs prevent a simple significance estimate.','所选质量过剩减去早期 AME 数值。因共用输入，不能直接估算显著性。');
    if(k.startsWith('val_'))return tr('Count from the selected shell boundaries. Signed counts use + for particles and − for holes. P has no finite value when both counts vanish.','按选定壳边界计数。有符号计数以正表示粒子、负表示空穴。两者均为零时 P 无定义。');
    if(/^(s2?|d[235])[np]$/.test(k)){
      const n=k.endsWith('n'),x=n?'N':'Z',h=n?'n':'¹H',j=k.includes('2')?2:1;
      const axis=tr('x = '+x+' at fixed '+(n?'Z':'N')+'. ','固定 '+(n?'Z':'N')+'，x = '+x+'。');
      if(k[0]==='s')return axis+'ME(x−'+j+') + '+j+' ME('+h+') − ME(x). '+tr('Positive means energy is needed for removal.','正值表示移除核子需要能量。');
      if(k[1]==='2')return axis+'ME(x−2) − 2ME(x) + ME(x+2). '+tr('A positive peak marks a drop in two-nucleon separation energy past x. Check pairing and deformation too.','正峰表示越过 x 后双核子分离能下降。还需核对配对与形变。');
      return axis+(k[1]==='3'?'Δ³(x) = (−1)ˣ[ME(x−1) − 2ME(x) + ME(x+1)]/2. ':'Δ⁵(x) = [Δ³(x−1) + 2Δ³(x) + Δ³(x+1)]/4. ')+tr('Signed odd–even staggering at x includes shell structure as well as pairing.','x 处有符号奇偶交错同时包含配对与壳结构贡献。');
    }
    if(k.startsWith('q'))return (def?.formula||({qbm:'ME(Z,N) − ME(Z+1,N−1)',qec:'ME(Z,N) − ME(Z−1,N+1)',qa:'ME(Z,N) − ME(Z−2,N−2) − ME(⁴He)'})[k]||'Q')+' · '+tr('Positive Q releases energy for this channel. It gives no rate or branching fraction.','正 Q 表示该通道放能。不能由此确定速率或分支比。');
    if(def)return def.formula+' · '+tr(({gap:'Positive means separation energy drops at the next nucleon.',slope:'Positive means two-nucleon separation energy rises at the next point.',pn:'Positive means separation energy increases across the indicated proton interval.',third:'Read the signed contrast in the indicated order. Positive means the first term exceeds the subtracted contribution.',fourth:'Positive means the local shell gap exceeds the average of its neighbours.'})[def.kind],({gap:'正值表示增加一个核子后分离能下降。',slope:'正值表示下一点的双核子分离能升高。',pn:'正值表示在指定质子区间内分离能增加。',third:'按公式顺序取有符号差值。正值表示首项大于被减去的贡献。',fourth:'正值表示局部壳隙大于相邻两点平均值。'})[def.kind]);
    return '';
  }
  function showOES(key){
    const help=quantityHelp(key);
    oesHint.hidden=!help;oesHint.textContent=help;
  }
  for(const el of [sel,pq]){el.style.maxWidth="100%";el.style.minWidth="0"}
  for(const el of [sel,pq])for(const opt of el.options){
    const f=extraFilters[opt.value];if(f)opt.title=f.formula+(f.explanation?' · '+f.explanation:'');
  }
  const chainHint=document.createElement('p');chainHint.className='zg-small';chainHint.dataset.chainExplanation='';chainHint.setAttribute('role','status');
  (pq.closest('label')||pq).after(chainHint);
  function refreshExplanation(){chainHint.textContent=window.ZGMassSurface.paper[pq.value]?'':quantityHelp(pq.value);chainHint.hidden=!chainHint.textContent;}
  pq.addEventListener('change',refreshExplanation);refreshExplanation();
  // Folded physics handbook (chart-handbook.js), fed by the same definitions and mass surface as the plots.
  if(!root.querySelector('[data-nc-handbook]')){ // Older built pages (JYU) have no placeholder.
    const slot=document.createElement('div'),before=root.querySelector('.nc-editions');slot.dataset.ncHandbook='';
    before?before.before(slot):root.append(slot);
  }
  window.ZGChartHandbook?.mount(root.querySelector('[data-nc-handbook]'),{
    lang:precisionLanguage, ...(c=>({uKeV:c.uKeV,meKeV:c.electronU*c.uKeV,codata:c.version.replace('CODATA','CODATA '),evaluation:P.evaluationYear()}))(P.constantsFor(P.evaluationYear())),
    get, derive:(z,n)=>derivedZN(z,n,'ame'), constants:()=>({MEn,MEH,MEa}),
    symbol:z=>EL.find(e=>e[0]===z)?.[1]||('Z'+z),
    find:text=>{
      const m=String(text).trim().match(/^(\d{1,3})\s*-?\s*([A-Za-z]{1,2})$/)||String(text).trim().match(/^([A-Za-z]{1,2})\s*-?\s*(\d{1,3})$/);
      if(!m)return null;
      const [sym,A]=/^\d/.test(m[1])?[m[2],+m[1]]:[m[1],+m[2]];
      const e=EL.find(x=>x[1].toLowerCase()===sym.toLowerCase());
      return e&&M.has(key(e[0],A-e[0]))?[e[0],A-e[0]]:null;
    },
    quantities:()=>Object.keys(PQ).filter(k=>k!=='mine').map(k=>({name:String(PQ[k][0]),text:[quantityHelp(k),PQ[k][2]?'['+PQ[k][2]+']':''].filter(Boolean).join('\n'),terms:formulaDefinitions[k]?.terms})),
    massFilters:()=>Object.entries(formulaDefinitions).map(([name,f])=>({name:String(f.label||(PQ[name]?PQ[name][0]:name)),text:[f.formula,f.explanation,f.inputs,T.mf_neighbours+': '+offsets(f)].filter(Boolean).join('\n'),terms:f.terms})),
    selections:()=>Object.values(FILTERS).map(f=>({name:String(f[0]),text:''}))
  });
  const exampleErrors=({
    fi:['Valitse ensin AME2026.','Poista yhteinen N/Z-rajaus käytöstä.','Esimerkin ydintä ei löydy.','3D-työtila ei ole käytettävissä.','3D-työtila ei ole vielä valmis.'],
    de:['Zuerst AME2026 wählen.','Gemeinsame N/Z-Auswahl deaktivieren.','Ausgangskern fehlt.','3D-Studio nicht verfügbar.','3D-Studio noch nicht bereit.'],
    fr:['Choisissez d’abord AME2026.','Désactivez la plage N/Z partagée.','Noyau de référence indisponible.','Studio 3D indisponible.','Le studio 3D se charge encore.'],
    ja:['先に AME2026 を選択してください。','共通の N/Z 制限を解除してください。','基準核種がありません。','3Dスタジオを利用できません。','3Dスタジオを読み込み中です。']
  })[precisionLanguage];
  const paperPicker=window.ZGMassSurface.examplePicker(document,async(r,view)=>{
    if(!chartReady||evaluationYear!=='2026')throw Error(exampleErrors?.[0]||(precisionLanguage==='zh'?'请先选择 AME2026。':'Select AME2026 first.'));
    if(view==='gate'){
      const prior=exampleGateRevision===gateRevision&&previousExampleGate?previousExampleGate:root.zgGetCoordinateGate();
      if(!root.zgSetCoordinateGate?.(true,{nMin:r.N[0],nMax:r.N[1],zMin:r.Z[0],zMax:r.Z[1]}))throw Error('N/Z');
      previousExampleGate=prior;exampleGateRevision=gateRevision;undoExampleGate.hidden=false;
      return;
    }
    if(!window.ZGMassSurface.fitsExample(r,root.zgGetCoordinateGate?.()))throw Error((precisionLanguage==='zh'?'请扩大或关闭共享范围。':'Expand or disable the shared gate. ')+'N '+r.N.join('–')+' · Z '+r.Z.join('–'));
    const anchor=M.get(key(r.z,r.n));if(!anchor)throw Error(exampleErrors?.[2]||(precisionLanguage==='zh'?'示例中心核素不可用。':'Example anchor unavailable.'));
    if(view==='chain'){
      hiddenLegend.clear();pq.value=r.q;refreshExplanation();pchain.value=r.axis==='N'?'Z':'N';shellX.value='';
      root.querySelector('[data-series=ame]').checked=true;
      chainInput('err').checked=true;chainInput('est').checked=true;chainInput('exp-filter').value='all';chainInput('max-sigma').value='';
      chainInput('range').checked=true;root.querySelector('.nc-prange-in').hidden=false;
      // Commit the new window before drawing. Never render with the previous chain's limits.
      if(activeChainType!==pchain.value){
        rangeMemory[activeChainType]=Object.fromEntries(['c0','c1','x0','x1'].map(k=>[k,chainInput(k).value]));
        activeChainType=pchain.value;
      }
      const {fixed,variable}=window.ZGMassSurface.exampleWindow(r);
      for(const [k,v] of Object.entries({c0:fixed[0],c1:fixed[fixed.length-1],x0:variable[0],x1:variable[1]}))chainInput(k).value=String(v);
      chainInput('xscale').value='data';chainInput('yscale').value='all';chain=anchor;pq.dispatchEvent(new Event('change',{bubbles:true}));
      pc.scrollIntoView({block:'center'});
    }else{
      const studio=root.querySelector('[data-nc-studio]');if(!studio)throw Error(exampleErrors?.[3]||(precisionLanguage==='zh'?'三维工作台不可用。':'Studio unavailable.'));
      studio.open=true;studio.scrollIntoView({block:'start'});
      // Lazy Studio mount; transfer only an explicit click, never auto-load on navigation.
      for(let i=0;i<160&&(!root.zgApplyManuscriptExample||!['ready','empty'].includes(studio.dataset.studioState));i++)await new Promise(ok=>setTimeout(ok,50));
      if(!root.zgApplyManuscriptExample)throw Error(exampleErrors?.[4]||(precisionLanguage==='zh'?'三维工作台尚未就绪。':'Studio not ready.'));
      await root.zgApplyManuscriptExample(r,view);
    }
  },['chain','2d','3d','landscape','gate']);
  // Some host themes collapse native select controls below the text height.
  for(const menu of root.querySelectorAll('select:not([multiple])')){
    if(menu.size<=1)menu.style.cssText+=';height:auto;min-height:2.25em;padding-block:.3em;line-height:1.4;font-family:system-ui,sans-serif;font-size:1rem;appearance:none;padding-inline:.5em 1.8em;border:1px solid #8799a5;border-radius:.4em;background-color:Canvas;color:CanvasText;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-size:5px 5px;background-position:calc(100% - 14px) center,calc(100% - 9px) center;background-repeat:no-repeat';
  }
  const chainHeading=Array.from(root.children).find(el=>el.tagName==='H3'&&el.compareDocumentPosition(pq)&4);
  (chainHeading||pq.closest('.nc-bar')).before(paperPicker);
  paperPicker.style.cssText='margin:1rem 0;padding:.75rem;border:1px solid #8799a566;border-radius:.5rem';
  paperPicker.firstChild.style.cssText='font-weight:600;cursor:pointer';
  const gateReport=document.createElement('p');
  gateReport.setAttribute('role','status');
  const showExampleGate=()=>{
    const g=root.zgGetCoordinateGate?.(),cn=precisionLanguage==='zh';
    if(!['en','zh'].includes(precisionLanguage)){gateReport.textContent=g?.enabled?'N '+(g.nMin??'…')+'–'+(g.nMax??'…')+' · Z '+(g.zMin??'…')+'–'+(g.zMax??'…'):'N/Z · —';return;}
    gateReport.textContent=g?.enabled?(cn?'当前共享范围 · ':'Shared gate · ')+'N '+(g.nMin??'…')+'–'+(g.nMax??'…')+' · Z '+(g.zMin??'…')+'–'+(g.zMax??'…'):(cn?'共享范围关闭。示例使用自身范围。':'Shared gate off. Each example uses its own limits.');
  };
  root.addEventListener('zg-nz-gate-change',showExampleGate);showExampleGate();paperPicker.append(gateReport);
  const jump=document.createElement('button');jump.type='button';jump.textContent=window.ZGMassSurface.manuscriptTitle;
  jump.onclick=()=>{paperPicker.open=true;paperPicker.querySelector('select').focus();paperPicker.scrollIntoView({block:'center'});};
  pc.before(jump);
  const fromChart=jump.cloneNode(true);fromChart.onclick=jump.onclick;
  (sel.closest('label')||sel).after(fromChart);
  const undoExampleGate=document.createElement('button');undoExampleGate.type='button';
  undoExampleGate.textContent=({zh:'恢复原共享范围',fi:'Palauta edellinen rajaus',de:'Vorigen Bereich wiederherstellen',fr:'Rétablir la plage précédente',ja:'前の範囲に戻す'})[precisionLanguage]||'Restore previous shared range';
  let previousExampleGate=null,exampleGateRevision=-1;
  undoExampleGate.hidden=true;
  undoExampleGate.onclick=()=>{
    if(!previousExampleGate||exampleGateRevision!==gateRevision)return;
    const saved=previousExampleGate;
    if(root.zgSetCoordinateGate(saved.enabled,saved))previousExampleGate=null;
  };
  root.addEventListener('zg-nz-gate-change',()=>{undoExampleGate.hidden=true;});
  paperPicker.after(undoExampleGate);
  const covWrap=document.createElement('label');
  const covInput=document.createElement('input');
  covInput.type='checkbox';covInput.disabled=true;covInput.autocomplete='off';covInput.name='nc-amdc-covariance';
  const covNote=document.createElement('small');covNote.setAttribute('role','status');
  covWrap.append(covInput,' '+ow[10]+' ',covNote);
  oesHint.after(covWrap);
  function refreshCovNote(){
    covNote.textContent=(covInput.disabled?ow[11]+' · '+ow[13]:covInput.checked?ow[12]:P.covarianceReady()?ow[13]:P.covarianceWords()[1])+' · '+ow[16];
  }
  // The covariance table is fetched only when this box is ticked for the first time.
  covInput.onchange=async()=>{
    if(!covInput.checked){P.useCovariance(false);return;}
    if(!P.covarianceReady()){covInput.disabled=true;covNote.textContent=P.covarianceWords()[2];}
    const ok=await P.useCovariance(true,root.dataset.ame);
    covInput.disabled=false;
    if(!ok){covInput.checked=false;covNote.textContent=P.covarianceWords()[4];}else refreshCovNote();
  };
  addEventListener('zg-covariance',()=>{
    if(EDITION.year!=='2026')return;
    const active=P.covarianceActive();
    covInput.checked=active;root.dataset.covarianceStatus=active?'AMDC':'diagonal';
    refreshCovNote();memo.clear();autoCache.clear();dripCache.clear();
    if(!chartReady)return;
    if(reactionStatus)updateReactionStatus(evaluated?'ready':evaluatedWarning?'error':'loading');
    drawLegend();draw();plotChain();if(pin||hover)showCard(pin||hover);impactRebuild();
    root.querySelector('[data-studio-action="refresh"]')?.click();
  });
  const oesLab=document.createElement('a');
  oesLab.href=new URL('../oes/?lang='+precisionLanguage,new URL(root.dataset.ame,document.baseURI)).href;
  oesLab.textContent='OES · AME2026 · σ / CSV / SVG';
  oesLab.target='_blank';oesLab.rel='noopener';
  window.ZGMassSurface.chainPanel(pc,pq,oesLab.href,()=>chain||pin,quantityHelp);
  // Pages that are not built from the site templates (JYU) still get the permanent OES links.
  if(!document.querySelector('[data-oes-links]')){
    const row=document.createElement('p'),cnRow=precisionLanguage==='zh',title=document.createElement('strong');
    row.className='nc-paper-links';row.dataset.oesLinks='';
    title.textContent=cnRow?'奇偶交错（OES）页面：':'Odd-even staggering (OES) pages:';row.append(title);
    for(const [file,extra,en,zh] of [['','','Laboratory','实验室'],['figures.html','','Paper figures (47) + CSV','论文图（47）+ CSV'],['atlas.html','&fig=7','Paper 3D plots','论文三维图'],['ld.html','','LD5 / LD9 fits','LD5 / LD9 拟合']]){
      const link=document.createElement('a');link.href=new URL(file+'?lang='+precisionLanguage+extra,oesLab.href).href;link.textContent=cnRow?zh:en;row.append(link);
    }
    const before=[...root.querySelectorAll('h3')].find(h=>h.textContent.includes('📈')); // between chart and chain plot
    if(before)before.before(row);else root.append(row);
  }
  // A local comparison window always intersects the shared N/Z gate.
  const nearby=document.createElement('div'),nearNote=document.createElement('small'),spanSelect=document.createElement('select');
  const cn=precisionLanguage==='zh';
  nearby.style.cssText='display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;padding:.65rem;border-left:3px solid #16877e;background:rgba(22,135,126,.07)';
  spanSelect.setAttribute('aria-label',cn?'相邻链范围':'Neighbouring chains');
  for(const n of [0,1,2,3,5])spanSelect.add(new Option(n?'−'+n+' … +'+n+'  ·  '+(2*n+1)+(cn?' 条链':' chains'):(cn?'仅中心链':'Centre only'),String(n)));
  spanSelect.value='3';
  const nearButton=document.createElement('button');nearButton.type='button';nearButton.className='zg-btn';
  nearButton.textContent=cn?'绘制相邻链':'Plot nearby chains';
  nearNote.style.flex='1 1 17rem';nearNote.setAttribute('role','status');
  const picks=document.createElement('div');picks.style.cssText='display:flex;flex-wrap:wrap;gap:.35rem;flex-basis:100%';
  // One-click filters: the common ones stay visible, every other chain quantity sits in one fold below. All rows wrap.
  const MAIN=[['me','ME'],['bea','B/A'],['sn','Sₙ'],['s2n','S₂ₙ'],['sp','Sₚ'],['s2p','S₂ₚ'],['d2n','δ₂ₙ'],['d2p','δ₂ₚ'],['d3n','Δₙ⁽³⁾'],['d3p','Δₚ⁽³⁾'],['d5n','Δₙ⁽⁵⁾'],['d5p','Δₚ⁽⁵⁾'],['vpn','δVₚₙ'],['qbm','Q(β⁻)'],['qec','Q(EC)'],['qa','Q(α)']];
  const moreWord=({zh:'更多滤波量与物理量',fi:'Lisää suodattimia ja suureita',de:'Weitere Filter und Größen',ja:'その他のフィルターと物理量',fr:'Plus de filtres et de grandeurs'})[precisionLanguage]||'More filters and quantities';
  const more=document.createElement('details');more.className='nc-quick-quantities';more.style.cssText='flex-basis:100%;min-width:0';
  const moreHead=document.createElement('summary');moreHead.style.cssText='cursor:pointer;font-weight:700;min-height:32px';more.append(moreHead);
  const choice=(option,title)=>{
    const id=option.value,b=document.createElement('button');b.type='button';b.textContent=title;b.title=quantityHelp(id)||option.textContent;
    b.dataset.quickQuantity=id;b.className='zg-btn zg-btn-ghost';b.style.cssText='min-width:3.2rem;max-width:100%;white-space:normal;text-align:left;padding:.38rem .65rem;border-radius:.45rem';
    b.onclick=()=>{if(option.disabled||option.parentElement.disabled)return;pq.value=id;pq.dispatchEvent(new Event('change',{bubbles:true}));showNearby();};
    return b;
  };
  const all=Array.from(pq.options||[]).filter(o=>o.value),shown=new Set();
  for(const [id,title] of MAIN){const option=all.find(o=>o.value===id);if(option){picks.append(choice(option,title));shown.add(id);}}
  let moreCount=0;
  for(const group of pq.querySelectorAll?pq.querySelectorAll('optgroup'):[]){
    const rest=Array.from(group.children).filter(o=>!shown.has(o.value));if(!rest.length)continue;
    const head=document.createElement('strong'),row=document.createElement('div');head.textContent=group.label;head.style.cssText='display:block;margin-top:.5rem;font-size:.9em';
    row.style.cssText='display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.25rem';
    for(const option of rest){row.append(choice(option,option.textContent));moreCount++;}
    more.append(head,row);
  }
  moreHead.textContent='➕ '+moreWord+' ('+moreCount+')';
  if(moreCount)picks.append(more);
  if(pq.addEventListener)pq.addEventListener('change',()=>showNearby());
  nearby.append(picks,spanSelect,nearButton,nearNote);pq.closest('.nc-bar').before(nearby);
  function showNearby(){
    const a=chain||pin,ch=pchain.value;
    for(const b of picks.querySelectorAll('[data-quick-quantity]')){
      const active=b.dataset.quickQuantity===pq.value;b.setAttribute('aria-pressed',String(active));
      b.style.background=active?'#116c67':'';b.style.color=active?'white':'';
      const option=Array.from(pq.options||[]).find(o=>o.value===b.dataset.quickQuantity);b.disabled=!!option&&(option.disabled||!!option.parentElement?.disabled);
    }
    nearButton.disabled=!a;
    if(!a){nearNote.textContent=cn?'请先在核素图中选择一个核素或载入论文示例。':'Select a nucleus on the chart or load a manuscript example first.';return;}
    const centre=ch==='Z'?a[0]:ch==='N'?a[1]:a[0]+a[1],d=Number(spanSelect.value);
    const lo=Math.max(0,centre-d),hi=Math.min(400,centre+d),g=root.zgGetCoordinateGate?.();
    nearNote.textContent=(cn?'预览 ':'Preview ')+ch+' = '+lo+'–'+hi+(cn?' · 保留横轴范围。':' · Keeps the x limits.')+
      (g?.enabled?'  ∩  N '+(g.nMin??'…')+'–'+(g.nMax??'…')+' · Z '+(g.zMin??'…')+'–'+(g.zMax??'…'):(cn?' 共享范围未开启。':' Shared gate off.'));
    return {lo,hi,a};
  }
  spanSelect.onchange=showNearby;
  nearButton.onclick=()=>{
    const w=showNearby();if(!w)return;
    const enabled=chainInput('range').checked;
    if(!enabled)for(const k of ['x0','x1'])chainInput(k).value='';
    chainInput('range').checked=true;root.querySelector('.nc-prange-in').hidden=false;
    chainInput('c0').value=String(w.lo);chainInput('c1').value=String(w.hi);
    hiddenLegend.clear();plotChain(w.a);pc.scrollIntoView({block:'center'});
  };
  showNearby();
  sel.value=mode;showOES(mode);
  function changeColourMode() {
    if(manualRange)rangeByQuantity.set(mode,{...manualRange});
    const next=sel.value;
    if(next!==mode&&liveScale){liveScale='';if(classBeforeRange.has(mode)){classOn=classBeforeRange.get(mode);classBeforeRange.delete(mode);}}
    if(mode!==next&&manualRange&&classBeforeRange.has(mode))classOn=classBeforeRange.get(mode);
    // Keep precision-specific manual edges in keV separate from other physical quantities.
    if(mode!==next&&(mode==='precb'||next==='precb')){
      const read=()=>({on:classOn,n:classN,method:classMethod,text:classText,scheme:classScheme});
      if(mode==='precb')changeColourMode.precision=read();else changeColourMode.other=read();
      const p=next==='precb'?(changeColourMode.precision||{on:true,n:9,method:'manual',text:'0.1, 1, 2, 5, 10, 50, 100, 200',scheme:'default'}):(changeColourMode.other||{on:true,n:9,method:'equal',text:'',scheme:'default'});
      classOn=p.on;classN=p.n;classMethod=p.method;classText=p.text;classScheme=p.scheme;
      for(const [name,value] of [['nc-class-n',p.n],['nc-class-method',p.method],['nc-class-edges',p.text],['nc-class-scheme',p.scheme]]){
        const el=root.querySelector('[name="'+name+'"]');if(el)el.value=String(value);
      }
      const toggle=root.querySelector('[name="nc-classes"]');if(toggle)toggle.checked=p.on;
    }
    mode=next;if(typeof showOES==="function")showOES(mode);
    if(typeof requestReactions==="function"&&reactionKeys.has(mode))requestReactions();
    if(mode!=='mine'&&typeof pin!=='undefined'&&pin?.importOnly){pin=null;selectedState=null;showCard(null);}
    if(mode!=='mine'&&typeof hover!=='undefined'&&hover?.importOnly)hover=null;
    manualRange=rangeByQuantity.has(mode)?{...rangeByQuantity.get(mode)}:null;
    if(manualRange){if(!classBeforeRange.has(mode))classBeforeRange.set(mode,classOn);classOn=false;classState=null;const toggle=root.querySelector('[name="nc-classes"]');if(toggle)toggle.checked=false;}
    isolate.clear();isolateMode="";
    const refresh = () => { memo.clear(); drawLegend(); draw(); syncColourControls(); };
    if (MODES[mode].need && !MOD[modelKey()]) loadModels().then(refresh).catch(modelFailure);
    if(mode==='year'&&typeof loadDiscoveryYears==='function')loadDiscoveryYears().then(()=>{refresh();if(typeof pin!=='undefined'&&pin)showCard(pin);}).catch(error=>{refresh();console.warn(error);});
    const au = MODES[mode].aux;
    if (au && !AUX[au]) loadAux(au).then(refresh).catch(() => {});
    refresh();
  }
  sel.onchange = function(){changeColourMode();if(typeof linkCurvature==='function')linkCurvature(true);};

  /* ---- parity filters, hotkeys, isomer marks and the colour of empty cells ---- */
  {
    const q = n => root.querySelector('[name="' + n + '"]'), zS = q("nc-zpar"), nS = q("nc-npar"), isoC = q("nc-isomark"), emC = q("nc-empty"), hk = root.querySelector(".nc-hotkey-status");
    const say = (key, v) => { if (hk) hk.textContent = fill(T[key], { v }); }, onoff = b => b ? T.hk_on : T.hk_off;
    const refresh=()=>{memo.clear();autoCache.clear();fsel.onchange();};
    if (zS) zS.onchange = () => { zpar = zS.value; refresh(); };
    if (nS) nS.onchange = () => { npar = nS.value; refresh(); };
    const tools=document.createElement('div');tools.className='nc-con-tools';tools.style.cssText='display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;max-width:100%;overflow-wrap:anywhere';
    const makeSelect=(title,opts,initial,change)=>{const label=document.createElement('label'),select=document.createElement('select');label.style.maxWidth='100%';select.style.maxWidth='100%';label.textContent=title+' ';for(const [v,t] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;select.append(o);}select.value=initial;select.onchange=()=>change(select.value);label.append(select);tools.append(label);return select;};
    const applyLegend=(v,redraw=true)=>{if(v!=='hidden')conLastLegend=v;conLegendMode=v;legend.hidden=v==='hidden'||v.startsWith('inside');legend.style.display=legend.hidden?'none':v==='column'?'flex':'';legend.style.flexDirection=v==='column'?'column':'';legend.style.alignItems=v==='column'?'flex-start':'';conSave();if(redraw)draw();};
    const ls=makeSelect(conWords[0]+' (L)',conLegendModes.map((v,i)=>[v,conWords[i+1]]),conLegendMode,applyLegend);
    ls.name='nc-legend-layout';const reset=document.createElement('button');reset.type='button';reset.className='zg-btn zg-btn-ghost';reset.textContent=conWords[6];reset.dataset.nc='legend-reset';reset.onclick=()=>{conLegendPosition={...conDefaultPosition};conSave();draw();};tools.append(reset);
    const isStyle=makeSelect(conWords[7]+' (I)',[['off',({zh:'不显示',fi:'Älä näytä',ja:'表示しない',de:'Nicht anzeigen',fr:'Ne pas afficher'})[document.documentElement.lang.split('-')[0]]||'Not show'],...conStyles.map((v,i)=>[v,conWords[i+8]])],isoMark?conIsomerStyle:'off',v=>{isoMark=v!=='off';if(isoMark)conIsomerStyle=v;if(isoC)isoC.checked=isoMark;conSave();if(pin&&isoMark)zoomTo(pin,Math.max(view.s,34),undefined,true);else draw();});isStyle.name='nc-isomer-style';
    const isFields=makeSelect(conWords[12],conFields.map((v,i)=>[v,conWords[i+13]]),conIsomerFields,v=>{conIsomerFields=v;conSave();draw();});isFields.name='nc-isomer-fields';
    const note=document.createElement('small');note.textContent=conWords[17];tools.append(note);const clearClass=document.createElement('button');clearClass.type='button';clearClass.className='zg-btn zg-btn-ghost';clearClass.textContent=conWords[18];clearClass.dataset.nc='legend-clear-classes';clearClass.onclick=()=>{isolate.clear();isolateMode='';drawStats();draw();};tools.append(clearClass);legend.before(tools);
    applyLegend(conLegendMode,false);if(isoC){isoC.checked=isoMark;isoC.onchange=()=>{isoMark=isoC.checked;isStyle.value=isoMark?conIsomerStyle:'off';conSave();if(pin&&isoMark)zoomTo(pin,Math.max(view.s,34),undefined,true);else draw();};}
    if (emC) emC.oninput = () => { emptyColour = emC.value; memo.clear(); draw(); };
    cv.tabIndex = 0; cv.addEventListener("pointerdown", () => cv.focus({ preventScroll: true }));
    cv.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.shiftKey) return;
      const k = e.key.toLowerCase(); let used = true;
      if (k === "m") { const b = ovl && ovl.querySelector("[data-opt=magic]"); if (b) { b.checked = !b.checked; draw(); say("hk_magic", onoff(b.checked)); } }
      else if (k === "p") { zpar = CL.nextParity(zpar); if (zS) zS.value = zpar; refresh(); say("hk_zpar", T["par_" + zpar]); }
      else if (k === "n") { npar = CL.nextParity(npar); if (nS) nS.value = npar; refresh(); say("hk_npar", T["par_" + npar]); }
      else if (k === "l") { if(!e.repeat){ls.value=conLegendMode==="hidden"?conLastLegend:"hidden";applyLegend(ls.value);} }
      else if (k === "i") { if(e.repeat)return;isoMark = !isoMark; if (isoC) isoC.checked = isoMark; isStyle.value=isoMark?conIsomerStyle:'off'; conSave();draw(); say("hk_iso", onoff(isoMark)); }
      else if (k === "d") { let i = sel.selectedIndex, n = sel.options.length; do { i = (i + 1) % n; } while (sel.options[i].value === "mine" && !USER.map.size && n > 1); sel.selectedIndex = i; sel.onchange(); say("hk_mode", sel.options[i].text); }
      else if (k === "g") { if(chartReady){pin = null; showCard(null); fit(); revealChart();} }
      else if (k === "s") search.focus();
      else used = false;
      if (used) e.preventDefault();
    });
  }

  /* ---- divided colour bar (default on; continuous is optional) ---- */
  {
    const q = n => root.querySelector('[name="' + n + '"]'), cOn = q("nc-classes"), cN = q("nc-class-n"), cM = q("nc-class-method"), cE = q("nc-class-edges"), cS = q("nc-class-scheme"), note = root.querySelector(".nc-class-note");
    if (cOn && cN && cM && cE && cS) {
      for(const name of Object.keys(extraRamps))if(name!=='viridis'){const opt=document.createElement('option');opt.value=name;opt.textContent=name;cS.append(opt);}
      const sync = syncClassControls = () => {
        const m = MODES[mode], off = !!m.f || !m.v, on = classOn && !off, manual = cM.value === "manual", official=on&&!!m.precision&&cM.value==="nubase26";
        cOn.checked=classOn&&!off;
        const opt=cM.querySelector?.('option[value="nubase26"]');if(opt)opt.disabled=!m.precision;
        const preset=root.querySelector("[name=nc-precision-preset]");if(preset)preset.disabled=!m.precision;
        cOn.disabled = off; cN.disabled = !on || manual || official; cM.disabled = !on; cE.hidden = !manual&&!official; cE.disabled = !on || (!manual&&!official); cS.disabled = !on || !!m.div || official;
        if(official)cN.value=String(classN);
        note.textContent = off ? T.cl_off_mode : official ? figureNote() : m.precision ? (T.precision_help||"Precision: σ in keV; extrapolated and unavailable values are separate.") : "";
      };
      const checkManualEdges=()=>{
        if(!cOn.checked||!['manual','nubase26'].includes(cM.value)||cOn.disabled){
          cE.setCustomValidity('');cE.removeAttribute('aria-invalid');return true;
        }
        // The lower-level parser intentionally tolerates malformed input for
        // importing old files. The interactive editor must NEVER silently
        // ignore invalid/unsorted boundaries or give a misleading legend.
        const tokens=cE.value.trim().split(/[\s,;]+/).filter(Boolean);
        const nums=tokens.map(Number),positive=!!MODES[mode].rng,nonnegative=!!MODES[mode].precision;
        const valid=tokens.length>=1&&tokens.length<=19&&nums.every((v,i)=>
          Number.isFinite(v)&&(!positive||v>0)&&(!nonnegative||v>=0)&&(i===0||v>nums[i-1]));
        if(!valid){
          const message=T.cl_invalid_edges||'Enter 1–19 strictly increasing finite class edges.';
          cE.setCustomValidity(message);cE.setAttribute('aria-invalid','true');
          cE.hidden=false;cE.disabled=false;cN.disabled=true;
          note.textContent=message;return false;
        }
        cE.setCustomValidity('');cE.removeAttribute('aria-invalid');
        return true;
      };
      const apply=()=>{
        if(!cOn.checked&&cE.getAttribute('aria-invalid')){cM.value=classMethod;cE.value=classText;}
        if(!checkManualEdges()){cOn.checked=classOn;return;} 
        classOn=cOn.checked;if(classOn){liveScale="";manualRange=null;rangeByQuantity.delete(mode);classBeforeRange.delete(mode);}classN=Math.max(3,Math.min(20,Math.round(Number(cN.value))||9));
        classMethod=cM.value;classText=cE.value;classScheme=cS.value;
        if(classMethod==="nubase26"&&MODES[mode].precision&&classOn){classN=CL.parseEdges(classText).length+1;cN.value=String(classN);}
        if(classMethod==="manual"&&classOn){classN=CL.parseEdges(classText).length+1;cN.value=String(classN);}
        isolate.clear();isolateMode='';memo.clear();drawLegend();draw();sync();syncRangeControls();
      };
      [cOn, cS].forEach(e => { e.onchange = apply; });
      cM.onchange=()=>{
        if(cM.value==="nubase26"){cE.value=figureEdges;cS.value="default";}
        else if(cM.value==="manual"&&classMethod==="nubase26")cE.value="0.1, 1, 2, 5, 10, 50, 100, 200";
        apply();
      }; cN.oninput = cE.oninput = apply;
      const preset=root.querySelector('[name=nc-precision-preset]');
      if(preset)preset.onchange=()=>{
        if(!MODES[mode].precision||!preset.value)return;
        cOn.checked=true;
        const choices={custom:'0.1, 1, 2, 5, 10, 50, 100, 200',fine:'0.001, 0.01, 0.1, 1, 5, 10, 50, 100',paper:'1, 2, 4, 12, 60, 200'};
        if(!choices[preset.value])return;
        cM.value=preset.value==='paper'?'nubase26':'manual';
        cE.value=choices[preset.value];cN.value=String(CL.parseEdges(cE.value).length+1);
        cS.value='default';apply();preset.value='';
      };
      legend.addEventListener("click", e => {
        const b = e.target.closest("[data-class]"); if (!b) return;
        const k = b.dataset.class;
        if (k === "all") isolate.clear(); else { const key = ["none","extrap"].includes(k) ? k : Number(k); if (isolateMode !== mode) isolate.clear(); isolate.has(key) ? isolate.delete(key) : isolate.add(key); }
        isolateMode = mode; draw(); drawStats();
      });
      cv.addEventListener("keydown", e => { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.shiftKey && !e.repeat && e.key.toLowerCase() === "c" && !cOn.disabled) { cOn.checked = !cOn.checked; apply(); const h = root.querySelector(".nc-hotkey-status"); if (h) h.textContent = fill(T.hk_class, { v: cOn.checked ? T.hk_on : T.hk_off }); e.preventDefault(); } });
      sync();
    }
  }

  /* ---- manual colour range and the visitor's own data layer ---- */
  {
    const q = n => root.querySelector('[name="' + n + '"]'), chk = q("nc-range-manual"), minI = q("nc-range-min"), maxI = q("nc-range-max"), note = root.querySelector(".nc-range-note"), autoB = root.querySelector('[data-nc="range-auto"]'), fullB = root.querySelector('[data-nc="range-full"]'), numericB=root.querySelector('[data-nc="range-numeric"]');
    const ta = q("nc-mine-text"), fileI = q("nc-mine-file"), colS = q("nc-mine-col"), status = root.querySelector(".nc-mine-status"), UD = window.ZGChartUserData, TD=window.ZGChartTypedData;
    const redraw = () => { memo.clear(); drawLegend(); draw(); };
    const clearValidity = () => { [minI, maxI].forEach(e => { e.setCustomValidity(""); e.removeAttribute("aria-invalid"); }); };
    const quickScales=['full','robust','lock'].map((key,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.dataset.liveScale=key;
      btn.textContent=scaleLabels[i];btn.style.whiteSpace='normal';
      btn.onclick=()=>{
        const current=bounds(MODES[mode]);
        disableClassesForRange();autoCache.clear();
        if(key==='lock'){
          manualRange={lo:current.lo,hi:current.hi};rangeByQuantity.set(mode,{...manualRange});liveScale='';
        }else{
          liveScale=key;manualRange=null;rangeByQuantity.delete(mode);
        }
        redraw();syncRange();syncClassControls();
      };
      return btn;
    });
    note.before(...quickScales);
    function syncRange() {
      const m=MODES[mode],official=officialPrecision(),off=!!m.f||!m.v||official;
      for(const b of quickScales){
        b.disabled=off||(b.dataset.liveScale==='lock'&&classOn);
        const active=b.dataset.liveScale===(manualRange?'lock':liveScale);
        b.setAttribute('aria-pressed',String(active));b.style.fontWeight=active?'bold':'normal';
      }
      [chk,autoB,fullB].forEach(e=>{if(e)e.disabled=off;});
      if(numericB)numericB.hidden=!off||official;
      minI.disabled=maxI.disabled=off||!manualRange;
      clearValidity();
      const bd=bounds(m);
      chk.checked=!!manualRange&&!off;
      if(off){
        minI.value='';maxI.value='';
        note.textContent=official?figureNote():(T.range_off_mode||T.cl_off_mode);
        note.setAttribute('data-range-state',official?'publication-preset':'categorical');
        note.setAttribute('data-range-unit','');
      }else{
        minI.value=manualRange?String(bd.lo):rangeLabel(bd.lo);
        maxI.value=manualRange?String(bd.hi):rangeLabel(bd.hi,true);
        const unit=m.rng?'log₁₀'+(rngUnit(m)?' ('+rngUnit(m)+')':''):(m.u||'');
        note.setAttribute('data-range-unit',unit);
        note.setAttribute('data-range-state',manualRange?'manual':'automatic');
        note.setAttribute('data-range-lo',String(bd.lo));
        note.setAttribute('data-range-hi',String(bd.hi));
        note.textContent=(manualRange?(T.range_active||'Manual range applied'):(T.range_auto_info||'Automatic range'))+
          ': '+rangeLabel(bd.lo)+' … '+rangeLabel(bd.hi,true)+(unit?' '+unit:'')+
          (manualRange?' · '+(T.range_clip||'out-of-range values clipped'):'')+
          (m.rng?' · '+T.range_log:'');
        if(liveScale&&bd.total)note.textContent+=' · '+scaleLabels[liveScale==='robust'&&bd.total>=50?1:0]+' · '+bd.clipped+'/'+bd.total+' '+scaleLabels[3];
      }
    }
    syncRangeControls = syncRange;
    function disableClassesForRange(){
      if(!classBeforeRange.has(mode))classBeforeRange.set(mode,classOn);
      classOn=false;classState=null;isolate.clear();isolateMode='';
      const c=root.querySelector('[name="nc-classes"]');if(c)c.checked=false;
    }
    function applyManual() {
      if (chk.disabled || !chk.checked) return;
      minI.disabled = maxI.disabled = false;
      const lo = Number(minI.value), hi = Number(maxI.value);
      if (minI.value === "" || maxI.value === "" || !Number.isFinite(lo) || !Number.isFinite(hi) || !(lo < hi) || (MODES[mode].precision&&lo<0)) { note.textContent = MODES[mode].precision&&lo<0?(T.precision_help||"Precision range must be nonnegative"):T.range_bad; [minI, maxI].forEach(e => { e.setCustomValidity(T.range_bad); e.setAttribute("aria-invalid", "true"); }); return; }
      clearValidity(); disableClassesForRange();liveScale='';manualRange={lo,hi};rangeByQuantity.set(mode,{lo,hi});
      syncRange();redraw();syncClassControls();
    }
    chk.onchange=()=>{if(!chk.checked){manualRange=null;rangeByQuantity.delete(mode);if(classBeforeRange.has(mode)){classOn=classBeforeRange.get(mode);classBeforeRange.delete(mode);}syncRange();redraw();syncClassControls();}
      else applyManual();};
    minI.oninput = maxI.oninput = applyManual;
    const dataRange = full => {   /* full: the true minimum and maximum; otherwise the 2–98 % window that ignores a few outliers */
      const m = MODES[mode], vals = []; if (m.f||!m.v||officialPrecision()) return;
      for (const r of allRows()) { if (!pass(r)) continue; const v = m.v(r); if (v != null && Number.isFinite(v)) vals.push(v); }
      const rr = full ? UD.range(vals) : UD.robustRange(vals); if (!rr) { note.textContent = T.mine_empty || "no values"; return; }
      let [lo, hi] = rr; if (hi === lo) { lo -= 0.5; hi += 0.5; }
      if(m.precision)lo=Math.max(0,lo);

      disableClassesForRange();liveScale='';manualRange={lo,hi};rangeByQuantity.set(mode,{lo,hi});
      syncRange();redraw();syncClassControls();
    };
    autoB.onclick=()=>dataRange(false);if(fullB)fullB.onclick=()=>dataRange(true);
    if(numericB)numericB.onclick=()=>{sel.value='me';sel.onchange();};
    syncRange();
    // own data
    const symbolMap = () => new Map((EL || []).map(e => [e[1], e[0]]));
    const quantityS=q('nc-mine-quantity'),unitS=q('nc-mine-unit'),sigmaS=q('nc-mine-sigma'),customUnit=q('nc-mine-custom-unit'),labelI=q('nc-mine-label'),referenceI=q('nc-mine-reference');
    const showSigma=q('nc-mine-show-uncertainty'),notationS=q('nc-mine-uncertainty-notation');
    const plotShow=root.querySelector('[data-nc-global-show]'),plotNotation=root.querySelector('[data-nc-global-notation]');
    const appendB=root.querySelector('[data-nc=mine-append]'),replaceB=root.querySelector('[data-nc=mine-replace]');
    const option=(value,text)=>Object.assign(document.createElement('option'),{value,textContent:text});
    quantityS.replaceChildren(option('custom',T.mine_custom),...Object.keys(TD.specs).filter(k=>PQ[k]).map(k=>option(k,PQ[k][0])));
    function syncUnits(preferred){
      unitS.replaceChildren(...TD.units(quantityS.value).map(u=>option(u,u==='custom'?T.mine_custom:u)));
      if(TD.units(quantityS.value).includes(preferred))unitS.value=preferred;
      root.querySelector('.nc-mine-custom-unit').hidden=quantityS.value!=='custom';
    }
    syncUnits();

    const exampleToggle=q('nc-mine-use-examples'),stateS=q('nc-mine-state'),scaleS=q('nc-mine-scale'),exampleS=q('nc-mine-example'),exampleButton=root.querySelector('[data-nc=mine-example-load]'),exampleDownload=root.querySelector('[data-nc=mine-example-download]'),exampleInfo=root.querySelector('[data-nc=mine-example-info]');
    const lang=(document.documentElement.lang||'en').split('-')[0];
    const mineWords=({en:['Legacy / unspecified','Coordinate observable','Ground state','Isomer record','Multiple records: use the measurement table','Nonpositive values (log excluded)','Imported records','Source state (not necessarily an isomer)'],
      zh:['未指定核态','核素坐标物理量','基态','导入异能态','多记录：请查看测量表','非正值（不进入对数色标）','导入记录','源核态（未必为异能态）'],
      fr:['État non précisé','Observable du noyau','État fondamental','Isomère importé','Plusieurs mesures : consulter le tableau','Valeurs non positives (hors logarithme)','Données importées','État source (pas nécessairement isomère)'],
      fi:['Tila määrittelemätön','Nuklidisuure','Perustila','Tuotu isomeeri','Useita mittauksia: katso taulukkoa','Ei-positiiviset (ei logaritmia)','Tuodut tiedot','Lähdetila (ei välttämättä isomeeri)'],
      de:['Zustand nicht angegeben','Größe pro Nuklid','Grundzustand','Importiertes Isomer','Mehrere Messungen: siehe Tabelle','Nichtpositive Werte (ohne Logarithmus)','Importierte Daten','Quellzustand (nicht unbedingt Isomer)'],
      ja:['状態未指定','核種の物理量','基底状態','読込異性体','複数測定：表を参照','非正値（対数対象外）','読み込みデータ','出典の状態（異性体とは限らない）']})[lang]||['Legacy / unspecified','Coordinate observable','Ground state','Isomer record','Multiple records: use the measurement table','Nonpositive values (log excluded)','Imported records','Source state (not necessarily an isomer)'];
    USER.words=mineWords;
    const stateLabel=s=>s===''?mineWords[0]:s==='coordinate'?mineWords[1]:s==='g'?mineWords[2]:UD.isIsomerState(s)?mineWords[3]+' ['+s+']':mineWords[7]+' ['+s+']';
    function syncStates(parsed,preferred){
      const ids=UD.stateChoices(parsed);
      stateS.replaceChildren(...ids.map(s=>option(s,stateLabel(s))));
      stateS.value=ids.includes(preferred)?preferred:ids[0]||'';
      stateS.parentElement.hidden=ids.length<=1;
    }
    let presets=new Map(),cataloguePromise=null,exampleRequest=0,loadedExample=null,loadingExample=false,appliedText=null,previousColour="me";
    const sessionLimit=10065536,rawLimit=5000000;
    const applyFirst=({zh:'请先应用已编辑的数据，再保存。',fr:'Appliquer les données modifiées avant de les enregistrer.',fi:'Ota muokatut tiedot käyttöön ennen tallentamista.',de:'Geänderte Daten vor dem Speichern anwenden.',ja:'保存する前に編集したデータを適用してください。'})[lang]||'Apply the edited data before saving.';
    const applyB=root.querySelector('[data-nc=mine-apply]');
    const exampleMode=()=>exampleToggle.checked;
    const readyWord=({zh:'已载入',fr:'Chargé',fi:'Ladattu',de:'Geladen',ja:'読込済み'})[lang]||'Loaded';
    const baseURL=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;
    function presetURL(name){if(!/^[A-Za-z0-9_]+\.csv$/.test(name))throw Error('Invalid example filename');return new URL(name,new URL(baseURL,document.baseURI)).href;}
    async function readExample(url){const response=await fetch(url);if(!response.ok)throw Error('HTTP '+response.status);return response.text();}
    function syncExampleMode(){
      const enabled=exampleMode(),p=presets.get(exampleS.value);
      exampleS.disabled=!enabled||!presets.size;
      exampleButton.disabled=!enabled||!p||loadingExample;
      exampleDownload.hidden=!enabled||!p;
      if(enabled&&p){exampleDownload.href=presetURL(p.filename);exampleDownload.download=p.filename;}else exampleDownload.removeAttribute('href');
      // Keep the scientific meaning visible without changing the custom
      // observable adapter into a mass-adoption or unit-conversion command.
      const current=enabled&&loadedExample?loadedExample:null;
      const custom=quantityS.querySelector('option[value=custom]');
      if(custom)custom.textContent=current?current.label:T.mine_custom;
      const unit=unitS.querySelector('option[value=custom]');
      if(unit)unit.textContent=current?current.unit:T.mine_custom;
      for(const field of [fileI,colS,quantityS,unitS,customUnit,sigmaS,labelI,referenceI,applyB])field.disabled=enabled;
      ta.readOnly=enabled;
      root.querySelector('.nc-mine').dataset.exampleMode=enabled?'true':'false';
      if(!enabled)exampleInfo.textContent='';
    }
    function updateExampleInfo(){
      syncExampleMode();
      if(!exampleMode())return;
      const p=presets.get(exampleS.value);
      if(!p){exampleInfo.textContent='';return;}
      exampleInfo.textContent=(loadedExample?.filename===p.filename&&!loadingExample?readyWord+' · ':'')+[p.filename==='JYFLTRAP_2021_2026_mass_excess.csv'?'JYFLTRAP 2021–2026 · mass excess':p.label,p.unit,p.filename==='JYFLTRAP_2021_2026_mass_excess.csv'?'Selected measurement compilation; provisional entries are identified.':p.filename==='JYFLTRAP_2021_2026_scope.csv'?'Measurement coverage; not a mass value.':p.note].filter(Boolean).join(' · ');
    }
    function loadCatalogue(){
      if(cataloguePromise)return cataloguePromise;
      cataloguePromise=readExample(presetURL('catalogue.csv')).then(text=>{
        const {header,rows}=UD.table(text);
        if(!header?.includes('filename')||!header.includes('unit'))throw Error('Invalid example catalogue');
        const groups=new Map(),next=new Map();
        for(const row of rows){const p=Object.fromEntries(header.map((h,i)=>[h,row[i]??'']));presetURL(p.filename);if(['Synthetic demonstration','Complete evaluated inputs (Studio)'].includes(p.group))continue; // Generic examples belong to Studio, not the nuclear-coordinate importer.
          if(next.has(p.filename))throw Error('Duplicate example');next.set(p.filename,p);
          if(!groups.has(p.group)){const g=document.createElement('optgroup');g.label=p.group;groups.set(p.group,g);}
          groups.get(p.group).append(option(p.filename,p.label));}
        if(!next.size)throw Error('Empty example catalogue');
        presets=next;exampleS.append(...groups.values());updateExampleInfo();
      }).catch(e=>{cataloguePromise=null;presets.clear();syncExampleMode();if(exampleMode())exampleInfo.textContent=(T.error_prefix||'Check input: ')+e.message;});
      return cataloguePromise;
    }
    async function loadSelectedExample(){
      if(!exampleMode())return;
      const p=presets.get(exampleS.value);
      if(!p){exampleRequest++;loadingExample=false;updateExampleInfo();return;}
      const request=++exampleRequest;loadingExample=true;updateExampleInfo();
      try{
        const text=await readExample(presetURL(p.filename));
        if(request!==exampleRequest||!exampleMode())return;
        const parsed=UD.parse(text,{symbolToZ:symbolMap()});
        if(!parsed.rows.length)throw Error('No numeric example rows');
        const sigma=parsed.valueColumns.includes('sigma')?'sigma':'',ids=UD.stateChoices(parsed);
        const state=ids.includes('g')?'g':ids[0];
        TD.adapt(parsed,{quantity:'custom',unit:'custom',customUnit:p.unit,valueColumn:'value',sigmaColumn:sigma,label:p.label,reference:p.source,state});
        quantityS.value='custom';syncUnits();customUnit.value=p.unit;labelI.value=p.label;referenceI.value=p.source;scaleS.value=p.scale;
        columns(parsed,'value',sigma);syncStates(parsed,state);
        ta.value=text;USER.parsed=parsed;appliedText=ta.value;loadedExample=p;
        if(!build(true))throw Error('Example plot could not be built');
        loadingExample=false;updateExampleInfo();
      }catch(e){if(request===exampleRequest&&exampleMode()){loadingExample=false;syncExampleMode();exampleInfo.textContent=(T.error_prefix||'Check input: ')+e.message;inputError(e);}}
    }
    exampleToggle.onchange=()=>{
      exampleRequest++;loadingExample=false;
      if(!exampleMode()){exampleS.value='';loadedExample=null;syncExampleMode();return;}
      syncExampleMode();loadCatalogue();
    };
    exampleS.onchange=loadSelectedExample;
    exampleButton.onclick=loadSelectedExample;
    // Unchecked by default; no catalogue or example fetch before opt-in.
    syncExampleMode();

    const options=()=>({quantity:quantityS.value,unit:unitS.value,customUnit:customUnit.value,valueColumn:colS.value,sigmaColumn:sigmaS.value,label:labelI.value,reference:referenceI.value,state:stateS.value,scale:scaleS.value,showUncertainty:String(USER.showUncertainty!==false),uncertaintyNotation:USER.uncertaintyNotation||'plusminus'});
    function updateImportDisplay(show,notation){
      USER.showUncertainty=show!==false;USER.uncertaintyNotation=notation==='parentheses'?'parentheses':'plusminus';
      if(showSigma)showSigma.checked=USER.showUncertainty;
      if(notationS){notationS.value=USER.uncertaintyNotation;notationS.disabled=!USER.showUncertainty;}
      if(plotShow)plotShow.checked=DISPLAY.show;
      if(plotNotation){plotNotation.value=DISPLAY.notation;plotNotation.disabled=!DISPLAY.show;}
      root.dataset.uncertaintyVisible=String(DISPLAY.show);root.dataset.uncertaintyNotation=DISPLAY.notation;
      status.dataset.mineUncertaintyVisible=String(USER.showUncertainty);status.dataset.mineUncertaintyNotation=USER.uncertaintyNotation;
    }
    function refreshImportDisplay(show=showSigma?.checked!==false,notation=notationS?.value){
      updateImportDisplay(show,notation);
      if(USER.typed)renderImportPreview(USER.typed);
      if(!chartReady)return;
      draw();drawPlot();drawResidual();pointTable();
      if(lastDetailPoint)pointDetail(lastDetailPoint);if(pin)showCard(pin);
    }
    if(showSigma)showSigma.onchange=()=>refreshImportDisplay();
    if(notationS)notationS.onchange=()=>refreshImportDisplay();
    if(plotShow)plotShow.onchange=()=>refreshImportDisplay(plotShow.checked,plotNotation?.value);
    if(plotNotation)plotNotation.onchange=()=>refreshImportDisplay(plotShow?.checked!==false,plotNotation.value);
    root.zgSetUncertaintyDisplay=(show,notation)=>{
      if(typeof show!=='boolean'||!['parentheses','plusminus'].includes(notation))return false;
      refreshImportDisplay(show,notation);return true;
    };
    const resetDisplay=root.querySelector('[data-nc-reset-display]');
    if(resetDisplay)resetDisplay.onclick=()=>root.zgSetUncertaintyDisplay(true,'parentheses');
    updateImportDisplay(DISPLAY.show,DISPLAY.notation);
    function inputError(e){delete status.dataset.mineReady;status.textContent=(T.error_prefix||'Check input: ')+(T['mine_error_'+e.message]||e.message);appendB.disabled=replaceB.disabled=true;}
    function columns(parsed,value=colS.value,sigma=sigmaS.value){
      colS.replaceChildren(...parsed.valueColumns.map(c=>option(c,c)));if(parsed.valueColumns.includes(value))colS.value=value;
      sigmaS.replaceChildren(option('',T.mine_inline_sigma||T.mine_unknown),...parsed.valueColumns.map(c=>option(c,c)));if(parsed.valueColumns.includes(sigma)&&sigma!==colS.value)sigmaS.value=sigma;
    }
    function renderImportPreview(typed){
      const preview=root.querySelector('.nc-mine-preview');preview.textContent='';
      if(!typed.massAdoptable)return;
      const fmt=(v,s,unit,compact=false)=>TD.formatMeasurement(v,s,{show:USER.showUncertainty!==false,notation:USER.uncertaintyNotation,unit,compact});
      try{preview.textContent=T.mine_conversion_preview+' '+TD.massRows(typed).slice(0,3).map((r,i)=>{const normalized=MM.normalize(r,i,catalog);return (r.Z+r.N)+(EL.find(e=>e[0]===r.Z)||[r.Z,'Z'+r.Z])[1]+': '+r.quantity+' = '+fmt(r.value,r.uncertainty,r.unit)+(r.quantity==='bea'?' · BE = '+Number((r.value*(r.Z+r.N)).toPrecision(10))+' '+r.unit.replace('/nucleon',''):'')+' → ME = '+fmt(normalized.me,normalized.e,'keV',true);}).join('; ');}catch(e){preview.textContent=T.mine_conversion_preview+' '+(T.loaded_errors[e.message]||e.message);appendB.disabled=replaceB.disabled=true;}
    }
    function build(focus=false){
      if(!USER.parsed)return false;
      if(appliedText!==ta.value){inputError(Error(applyFirst));return false;}
      try{
        const opt=options(),typed=TD.adapt(USER.parsed,opt),all=TD.adapt(USER.parsed,{...opt,state:undefined});
        const grouped=new Map(),map=new Map(),selectedGroups=new Map();
        for(const r of all.rows){const k=key(r.Z,r.N);if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(r);}
        for(const r of typed.rows){const k=key(r.Z,r.N);if(!selectedGroups.has(k))selectedGroups.set(k,[]);selectedGroups.get(k).push(r);}
        // Never silently choose one of several measurements at one coordinate.
        for(const [k,rr] of selectedGroups)if(rr.length===1)map.set(k,rr[0].value);
        const scale=opt.scale==='log'&&!Array.from(map.values()).some(v=>v>0)?'linear':opt.scale;
        scaleS.value=scale;USER.scale=scale;MODES.mine.div=scale==='diverging';MODES.mine.u=scale==='log'?'log₁₀ ('+typed.unit+')':typed.unit;
        USER.typed=typed;USER.map=map;USER.byCoordinate=grouped;USER.selectedByCoordinate=new Map([...selectedGroups].filter(([,rr])=>rr.length===1).map(([k,rr])=>[k,rr[0]]));USER.isomers=new Set([...grouped].filter(([,rr])=>rr.some(r=>UD.isIsomerState(r.state))).map(([k])=>k));USER.resolved=new Set(USER.parsed.rows.filter(r=>r.state==='coordinate'&&r.values.state_or_isomer_resolved===1).map(r=>key(r.Z,r.N)));USER.column=colS.value;autoCache.clear();if(pin?.importOnly&&!map.has(key(pin[0],pin[1]))){pin=null;selectedState=null;showCard(null);}if(typeof hover!=='undefined'&&hover?.importOnly)hover=null;
        const matched=[...map.keys()].filter(k=>M.has(k)).length,rg=UD.range([...map.values()].filter(v=>scale!=='log'||v>0).map(v=>scale==='log'?Math.log10(v):v));
        if(rg){MODES.mine.lo=rg[0];MODES.mine.hi=rg[1]>rg[0]?rg[1]:rg[0]+1;}
        MODES.mine.label=unitCaption(typed.label||T.m_mine,MODES.mine.u);
        const colourOption=sel.querySelector('option[value=mine]');if(colourOption)colourOption.textContent=MODES.mine.label;
        PQ.mine[0]=typed.label||T.m_mine;PQ.mine[2]=typed.unit;
        appendB.disabled=replaceB.disabled=!typed.massAdoptable;
        renderImportPreview(typed);
        status.textContent=T.mine_status.replace('{m}',matched).replace('{n}',map.size).replace('{e}',USER.parsed.errors.length+typed.errors.length)+' · '+(typed.label||T.m_mine)+' · '+(typed.quantity==='custom'?T.mine_custom:PQ[typed.quantity][0])+' ('+typed.unit+') · '+T.mine_unknown_count.replace('{n}',typed.rows.filter(r=>r.sigma===null).length)+(USER.parsed.duplicates?' · '+T.mine_duplicates.replace('{n}',USER.parsed.duplicates):'');
        updateImportDisplay(USER.showUncertainty!==false,USER.uncertaintyNotation);
        delete status.dataset.mineCleared;status.dataset.mineReady='true';status.dataset.mineRows=String(typed.rows.length);status.dataset.mineAllRows=String(all.rows.length);status.dataset.mineState=stateS.value;status.dataset.mineScale=scale;status.dataset.mineUnit=typed.unit;
        status.textContent+=' · '+stateLabel(stateS.value)+' · '+scale+(typed.rows.length>map.size?' · '+mineWords[4]:'')+(scale==='log'?' · '+mineWords[5]+': '+[...map.values()].filter(v=>v<=0).length:'');
        root.querySelector('[data-series=mine]').checked=true;
        // A replacement user table invalidates any remembered colour limits
        // for the old table; other published-quantity preferences are retained.
        manualRange=null;rangeByQuantity.delete('mine');
        // Custom observables remain on the chart; keep the scientific chain comparison independent.
        if(typed.quantity!=='custom')pq.value=typed.quantity;
        else if(pq.value==='mine'&&!USER.typed?.rows.length)pq.value='me';
        if(focus){const u=typed.rows.find(u=>gateAllows(u.Z,u.N))||typed.rows[0];chainInput('range').checked=false;root.querySelector('.nc-prange-in').hidden=true;chainInput('xscale').value='data';chainInput('yscale').value='data';chain=M.get(key(u.Z,u.N))||[u.Z,u.N,(EL.find(e=>e[0]===u.Z)||[u.Z,'Z'+u.Z])[1]];}
        if(mode!=='mine'){previousColour=mode;sel.value='mine';sel.onchange();}else{syncRange();redraw();}
        if(focus&&typed.quantity==='me'&&typed.rows.length===1&&gateAllows(typed.rows[0].Z,typed.rows[0].N)){
          const u=typed.rows[0];if(u.Z===50&&u.N===66&&(!u.state||u.state==='g'||u.state==='coordinate')){
            pchain.value='Z';pq.value='me';chainInput('range').checked=false;root.querySelector('.nc-prange-in').hidden=true;
            chainInput('exp-filter').value='all';chainInput('max-sigma').value='';chainInput('xscale').value='data';chainInput('yscale').value='all';
            chainInput('err').checked=true;root.querySelector('[data-series=ame]').checked=true;search.value='116Sn';
          }
        }
        pq.onchange();if(pin)showCard(pin);USER.studioApplied={parsed:USER.parsed,typed,all};root.dispatchEvent(new CustomEvent('zg-studio-my-data-change',{detail:{rows:USER.parsed.rows.length}}));return true;
      }catch(e){inputError(e);return false;}
    }
    function apply(){
      if(exampleMode())return;
      exampleRequest++;loadedExample=null;syncExampleMode();
      try{
        let text=ta.value,settings=null;
        if(TD.isPortable(text)){
          settings=TD.restore(text);text=settings.text;
          TD.adapt(UD.parse(text,{symbolToZ:symbolMap()}),settings.options); // Reject invalid units/settings before touching the working controls.
        }
        const parsed=UD.parse(text,{symbolToZ:symbolMap()});if(!parsed.rows.length)throw Error('rows');
        if(settings){
          hiddenLegend=CP.restoreLegendHidden(settings.series);
          const o=settings.options;quantityS.value=o.quantity||'custom';syncUnits(o.unit);customUnit.value=o.customUnit||'';labelI.value=o.label||'';referenceI.value=o.reference||'';ta.value=text;
          columns(parsed,o.valueColumn,o.sigmaColumn);syncStates(parsed,o.state);scaleS.value=['linear','log','diverging'].includes(o.scale)?o.scale:'linear';
          updateImportDisplay(o.showUncertainty!==false&&o.showUncertainty!=='false',o.uncertaintyNotation);
          for(const control of root.querySelectorAll('[data-series],[data-model-series]')){const id=control.dataset.series||'model:'+control.dataset.modelSeries;if(typeof settings.series?.[id]==='boolean')control.checked=settings.series[id];}
        }else{const inferred=UD.infer(parsed);columns(parsed,inferred.valueColumn,inferred.sigmaColumn);syncStates(parsed,'g');
          if(inferred.unit){quantityS.value='custom';syncUnits();customUnit.value=inferred.unit;labelI.value=inferred.label;scaleS.value=inferred.scale;}
        }
        USER.parsed=parsed;appliedText=ta.value;const built=build(true);
        if(settings&&built){
          // A restored session retains its saved series choices after the new data have been built.
          for(const control of root.querySelectorAll('[data-series],[data-model-series]')){const id=control.dataset.series||'model:'+control.dataset.modelSeries;if(typeof settings.series?.[id]==='boolean')control.checked=settings.series[id];}
          plotChain();Promise.allSettled(selectedModels().map(k=>loadModels(k))).then(()=>plotChain());
        }
      }catch(e){inputError(e);}
    }
    ta.addEventListener("input",()=>{exampleRequest++;if(USER.parsed&&ta.value!==appliedText)inputError(Error(applyFirst));});
    root.querySelector('[data-nc="mine-apply"]').onclick = apply;
    // SHARED_LAB_CLEAR_20261209: cancel pending imports and restore the evaluated view.
    root.querySelector('[data-nc="mine-clear"]').onclick = () => {
      exampleRequest++;exampleToggle.checked=false;exampleS.value='';loadedExample=null;loadingExample=false;
      USER.map=new Map();USER.byCoordinate=new Map();USER.selectedByCoordinate=new Map();USER.isomers=new Set();USER.resolved=new Set();USER.rows=[];USER.column='';USER.parsed=USER.typed=USER.studioApplied=null;appliedText=null;USER.scale='linear';
      MODES.mine.div=false;MODES.mine.u='';MODES.mine.label=T.m_mine;MODES.mine.lo=0;MODES.mine.hi=1;PQ.mine[0]=T.m_mine;PQ.mine[2]='';
      const colourOption=sel.querySelector('option[value=mine]');if(colourOption)colourOption.textContent=T.m_mine;
      const plotOption=pq.querySelector('option[value=mine]');if(plotOption)plotOption.textContent=T.m_mine;
      stateS.replaceChildren();stateS.parentElement.hidden=true;scaleS.value='linear';
      for(const k of Object.keys(status.dataset))if(k.startsWith('mine'))delete status.dataset[k];
      autoCache.clear();memo.clear();rangeByQuantity.delete('mine');ta.value='';fileI.value='';labelI.value='';referenceI.value='';customUnit.value='';quantityS.value='custom';syncUnits();colS.replaceChildren();sigmaS.replaceChildren(option('',T.mine_inline_sigma||T.mine_unknown));appendB.disabled=replaceB.disabled=true;
      syncExampleMode();status.textContent='';root.querySelector('.nc-mine-preview').textContent='';
      const own=root.querySelector('[data-series=mine]');own.checked=false;own.disabled=true;
      if(pq.value==='mine'){pq.value='me';root.querySelector('[data-series=ame]').checked=true;}
      if(mode==='mine'){manualRange=null;sel.value=previousColour!=='mine'&&MODES[previousColour]?previousColour:'me';sel.onchange();}else{drawLegend();redraw();syncColourControls();}
      plotChain();if(pin)showCard(pin);
      status.dataset.mineCleared='true';root.dispatchEvent(new CustomEvent('zg-studio-my-data-change',{detail:{rows:0}}));
    };
    stateS.onchange=scaleS.onchange=()=>build(true);
    colS.onchange=()=>{if(sigmaS.value===colS.value)sigmaS.value='';build();};sigmaS.onchange=unitS.onchange=()=>build();
    quantityS.onchange=()=>{syncUnits();build();};for(const input of [customUnit,labelI,referenceI])input.addEventListener('change',()=>build());
    for(const [button,method]of [[appendB,'append'],[replaceB,'replace']])button.onclick=()=>{
      try{if(!build())return;const table=measured[method](TD.massRows(USER.typed));status.textContent+=' · '+T.mine_adopted.replace('{n}',USER.typed.rows.length)+(table.errors.some(e=>e.code==='weighted_sigma')?' · '+T.mine_weighted_sigma:'');}catch(e){inputError(e);}
    };
    function saveTyped(format){
      try{
        if(loadingExample||!USER.parsed||appliedText!==ta.value||status.dataset.mineReady!=='true')throw Error(applyFirst);
        const opt=options();TD.adapt(USER.parsed,opt);
        // Saving is read-only: do not rebuild, reset ranges, or re-enable a disabled series.
        const checked={};for(const control of root.querySelectorAll('[data-series],[data-model-series]'))checked[control.dataset.series||'model:'+control.dataset.modelSeries]=control.checked;
        for(const key of hiddenLegend)checked[key]=false;
        const blob=new Blob([TD.portableDelimited(ta.value,opt,checked,format)],{type:format==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'});
        if(blob.size>sessionLimit)throw Error('Saved session exceeds the supported file size');
        X.save(blob,'typed-chart-input-'+X.stamp()+'.'+format);
      }catch(e){inputError(e);}
    }
    root.querySelector('[data-nc=mine-save]').onclick=()=>saveTyped('csv');
    const saveTXT=root.querySelector('[data-nc=mine-save-txt]');if(saveTXT)saveTXT.onclick=()=>saveTyped('txt');
    fileI.onchange = async () => {
      const f=fileI.files[0];if(!f)return;const request=++exampleRequest;
      try{
        if(f.size>sessionLimit)throw Error("session file too large");
        const raw=await f.text();
        if(request!==exampleRequest||exampleMode())return;
        if(f.size>rawLimit&&!TD.isPortable(raw))throw Error("raw data file larger than 5 MB");
        // Clear this exact selection before apply increments the request token.
        fileI.value="";ta.value=raw;apply();
      }catch(e){if(request===exampleRequest)inputError(e);}
      finally{if(request===exampleRequest)fileI.value="";}
    };
  }
  root.querySelector('[name=nc-ame-foreground]')?.addEventListener('change',()=>{
    autoCache.clear();drawLegend();draw();drawStats();syncColourControls();updateChartCount();
  });
  root.querySelector('[name=nc-theory-opacity]')?.addEventListener('input',()=>draw());
  if (msel) msel.onchange = () => setSource(msel.value);
  /* Chart overlays deliberately distinguish checkboxes that alter a visible
     contour from a selected overlay with no evaluated crossing points.
     Without this feedback, valid zero-point drip lines look like broken UI. */
  const ovlFeedback=root.querySelector('[data-nc-overlay-feedback]');
  const reportOverlays=()=>{
    if(!ovl||!ovlFeedback)return;
    const active=[...ovl.querySelectorAll('input[data-drip]:checked,input[data-opt]:checked,input[data-path]:checked')].filter(b=>!b.dataset.drip||dripOn());
    const zh=document.documentElement.lang.startsWith('zh');
    const total=active.length,parts=[];
    for(const cb of active){
      if(cb.dataset.opt){
        parts.push(cb.dataset.opt==='nz'?'N = Z':zh?'幻数线':'Magic-number lines');
      }else if(cb.dataset.drip){
        const name='S'+(cb.dataset.drip.startsWith('s2')?'₂':'')+(cb.dataset.drip.endsWith('n')?'ₙ':'ₚ');
        const n=rows.length&&(src==='ame'||MOD[src])?dripLine(cb.dataset.drip).length:null;
        parts.push(name+' = 0: '+(n==null?'…':String(n))+
          (n===0?(zh?'（没有可确认的零交叉）':' (no confirmed crossing)'):''));
      }else if(cb.dataset.path){
        const name=cb.dataset.path==='r'?'r':'rp',record=PATHS[name];
        parts.push(name+'-path: '+(record?.pts?.length??(zh?'加载中':'loading'))+
          (zh?' 个参考点':' reference points'));
      }
    }
    ovlFeedback.textContent=(zh?'叠加层':'Overlays')+': '+total+' · '+
      (parts.length?parts.join(' · '):(zh?'全部关闭':'all off'))+
      (zh?'。仅画出已具备数据的线；零交叉未必存在。':
        '. A selected contour may have no evaluated crossing points.');
    ovlFeedback.dataset.count=String(total);
    ovlFeedback.dataset.ready=rows.length?'true':'false';
  };
  if(ovl){
    ovl.addEventListener('change',e=>{
      const cb=e.target.closest('input[data-drip],input[data-opt],input[data-path]');
      if(!cb)return;
      if(cb.dataset.path&&cb.checked&&!Object.keys(PATHS).length){
        loadIndex().then(()=>{draw();reportOverlays();}).catch(error=>{
          modelFailure();if(ovlFeedback)ovlFeedback.textContent=(document.documentElement.lang.startsWith('zh')?'无法加载路径数据':'Reference paths unavailable')+': '+error.message;
        });
      }
      draw();reportOverlays();
    });
    const setAll=(checked,defaultOnly=false)=>{
      if(defaultOnly){const master=root.querySelector('[name=nc-drip-master]');if(master)master.checked=true;}
      ovl.querySelectorAll('input[type=checkbox]').forEach(box=>{
        box.checked=defaultOnly?['nz','magic'].includes(box.dataset.opt):checked;
      });
      draw();reportOverlays();
    };
    root.querySelector('[data-nc-overlay-clear]')?.addEventListener('click',()=>setAll(false));
    root.querySelector('[data-nc-overlay-default]')?.addEventListener('click',()=>setAll(false,true));
  }
  fsel.innerHTML = Object.entries(FILTERS).map(([k, f]) => `<option value="${k}">${f[0]}</option>`).join("");
  fsel.onchange=()=>{
    filt=fsel.value;autoCache.clear();drawLegend();draw();drawStats();
    syncRangeControls();
    updateChartCount();
  };
  function resetChainForJump(r){
      // Explicit nuclide search must select its chain rather than retain an unrelated manual range.
      chainInput('range').checked=false;root.querySelector('.nc-prange-in').hidden=true;
      chainInput('exp-filter').value='all';chainInput('max-sigma').value='';chainInput('xscale').value='data';chainInput('yscale').value='all';
      if(pq.value==='mine'&&!USER.typed?.rows.some(u=>u.Z===r[0]&&u.N===r[1])){pq.value='me';root.querySelector('[data-series=ame]').checked=true;}
      for(const k of ['x0','x1','y0','y1'])chainInput('axis-'+k).value='';
  }
  let queuedSearch='';
  function searchAndZoom(){
    if(!chartReady||!catalog){queuedSearch=search.value;return false;}
    search.setCustomValidity("");
    if(!search.value.trim()){if(pin){search.blur();zoomTo(pin,Math.max(34,view.s),undefined,true);revealChart();return true;}search.focus();return false;}
    try {
      const state=lookupDisplayState(catalog,search.value);
      const r=state&&M.get(key(state.Z,state.N));if(!r)throw new Error(T.notfound);
      if(!gateAllows(r[0],r[1]))throw new Error(document.documentElement.lang.startsWith('zh')?'该核素在 N/Z 范围之外。请调整或关闭范围。':'Nuclide is outside the N/Z gate. Adjust or disable it.');
      selectedState=state.id;pin=r;
      search.blur();zoomTo(r,Math.max(34,view.s),undefined,true);showCard(r);
      resetChainForJump(r);
      plotChain(r);
      revealChart();
      return true;
    } catch(error) {search.setCustomValidity(error.message);search.reportValidity();return false;}
  }
  // Explicit chart navigation must reveal the actual canvas at every viewport width.
  // Focus the chart for subsequent hotkeys without a competing browser scroll.
  function revealChart(){
    cv.focus?.({preventScroll:true});
    cv.scrollIntoView({block:"start",inline:"nearest",behavior:"instant"});
  }
  search.addEventListener("input",()=>search.setCustomValidity(""));
  search.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();searchAndZoom();}});
  root.querySelector("[data-nc=search-zoom]")?.addEventListener("click",searchAndZoom);
  // Workspace adapter: read only selected identity and navigate existing nuclei.
  root.zgWorkspaceSnapshot=(kind='chart')=>{
    const r=kind==='plot'?(chain||pin):(pin||chain);if(!r||!catalog)return {};
    const name=(r[0]+r[1])+r[2], group=catalog.groups.get(r[2].toLowerCase()+(r[0]+r[1]));
    const state=pin===r&&group?.find(s=>s.id===selectedState);
    return {nuclide:name,state:state?.source_state_index??0,style:mode==="mine"?null:{on:classOn,count:classN,method:classMethod,edges:classText,scheme:classScheme,range:manualRange?{...manualRange}:null,empty:emptyColour}};
  };
  // Scalar colour definitions are independent of the selected nuclide.
  root.zgStudioChartColour=()=>{
    const m=MODES[mode];if(!m?.v||m.f||m.rng||['mine','hl','dme'].includes(mode))return null;
    const key=mode==='precb'?'dme':mode,col=root.zgNuclearStudio?.columns('ame').find(c=>c.key===key),C=window.ZGNuclear3DCore;
    if(!col||!C)return null;refreshClassState();const bd=bounds(m),edges=classState?.edges?.slice()||[];
    const colours=edges.length?classState.centres.map((v,i)=>C.cssColourHex(m.precision?precisionClassColour(m,v,i):colourOfValue(m,v))):null;
    return {key,unit:col.unit,quantity:m.label,lo:bd.lo,hi:bd.hi,edges,colours,boundary:officialPrecision()?'lower':'upper',palette:classOn&&!officialPrecision()&&!m.div&&classScheme!=='viridis'&&Object.hasOwn(extraRamps,classScheme)?classScheme:m.div?'con-diverging':classOn&&classScheme==='viridis'?'con-viridis':'con-rainbow'};
  };
  root.zgWorkspaceStep=(dz,dn)=>{
    if(!chartReady||!Number.isInteger(dz)||!Number.isInteger(dn)||Math.abs(dz)+Math.abs(dn)!==1)return false;
    const r=pin||chain;if(!r)return false;const next=M.get(key(r[0]+dz,r[1]+dn));if(!next||!gateAllows(next[0],next[1]))return false;
    selectedState=null;pin=next;zoomTo(next,Math.max(34,view.s),undefined,true);showCard(next);plotChain(next);return true;
  };
  /* canvases follow the browser window: width of the card, height limited to ~78 % of the window */
  const resize = () => {
    const w = Math.round(cv.getBoundingClientRect().width), h = Math.round(Math.min(w * 0.62, innerHeight * 0.78, 1100));
    if (w > 0 && h > 0 && (Math.abs(w - cv._cw) > 2 || Math.abs(h - cv._ch) > 2 || cv.width !== Math.round(w * DPR()))) { const oldW=W(),oldH=H();cancelAnimationFrame(anim);sizeCanvas(cv,w,h);if(chartFitted)fit();else{view=chartResizeView(view,oldW,oldH,w,h);draw();} }
    const pw = Math.round(pc.getBoundingClientRect().width);
    const ph = Math.round(Math.max(260,Math.min(pw * 0.5, innerHeight * 0.6, 700))+legendHeight(pw));
    if (pw && (Math.abs(pw - pc._cw) > 2 || Math.abs(ph - pc._ch) > 2 || pc.width !== Math.round(pw * DPR()))) { sizeCanvas(pc, pw, ph); drawPlot();drawResidual();return true; }
  };
  // ResizeObserver delivery is read-only. Canvas backing-size and aspect-ratio
  // writes can change the observed layout, especially in WebKit.
  let chartResizeFrame=null;
  const queueChartResize=()=>{
    if(chartResizeFrame!==null)return;
    chartResizeFrame=requestAnimationFrame(()=>{chartResizeFrame=null;resize();});
  };
  const observedChartWidths=new WeakMap();
  const onChartResize=entries=>{
    let changed=false;
    for(const entry of entries){
      const width=Math.round(entry.contentRect.width);
      if(observedChartWidths.get(entry.target)!==width){observedChartWidths.set(entry.target,width);changed=true;}
    }
    if(changed)queueChartResize();
  };
  const chartResizeObserver=new ResizeObserver(onChartResize);
  chartResizeObserver.observe(cv);chartResizeObserver.observe(pc);
  addEventListener("resize",queueChartResize);
  new MutationObserver(()=>{updateInk();draw();drawPlot();drawResidual();}).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});


  /* 3D Studio adapter — read-only snapshot of existing edition-locked surfaces. */
  // Coordinate-only grids are separate from all evaluated sources.
  const shellCases=[];
  for(const a of ['N','Z']){
    const standard=a==='N'?[2,8,20,28,50,82,126]:[2,8,20,28,50,82];
    const centres=a==='N'?{2:2,8:8,14:8,16:8,20:20,28:20,32:20,34:20,40:28,50:28,64:50,82:50,100:70,126:82,184:114}:{2:2,8:8,14:16,16:18,20:28,28:50,32:40,34:44,40:50,50:82,64:88,82:126,100:154};
    for(const [k,f] of Object.entries(centres)){
      const c=Number(k),candidate=!standard.includes(c);
      shellCases.push({a,c,f,candidate,id:'geometry_'+a+c,label:'Geometry · '+a+' = '+c+(candidate?' · hypothesis':'')});
    }
  }
  root.zgNuclearStudio={shellCases,editionSources,
    baseSources(){
      return [{id:'ame',label:EDITION.ame+' / '+EDITION.nubase+' ground states'},
        {id:'states',label:EDITION.nubase+' nuclear-state catalogue'},
        {id:'hybrid',label:EDITION.ame+' + adopted ground-state measurements'},
        {id:'loaded',label:'Loaded experimental mass measurements'},
        {id:'mine',label:'Chart My Data — '+(USER.studioApplied?.parsed?.rows?.length||0)+' applied records'},
        {id:'chain',label:'Current chain plot — plotted values'},
        {id:'residual',label:'Current chain plot — residuals'},...shellCases];
    },
    myDataStatus(){return {rows:USER.studioApplied?.parsed?.rows?.length||0,label:USER.studioApplied?.typed?.label||'',errors:USER.studioApplied?.parsed?.errors?.length||0};},
    async sources(){
      const base=this.baseSources();
      try{await loadIndex();for(const [id,m] of Object.entries(modelIndex||{}))base.push({id:'model:'+id,label:m.name+' — model'});}catch(_){}
      return base;
    },
    columns(source){
      const ids=[{key:'Z',label:'Z',unit:''},{key:'N',label:'N',unit:''},{key:'A',label:'A',unit:''}];
      const grid=shellCases.find(o=>o.id===source);
      if(grid)return ids.concat([{key:'radius',label:'Distance to '+grid.a+'='+grid.c+' at '+(grid.a==='N'?'Z':'N')+'='+grid.f,unit:'count'},{key:'offset',label:grid.a+' − '+grid.c,unit:'count'}]);
      const qcols=keys=>keys.filter(k=>PQ[k]).map(k=>({key:k,label:PQ[k][0],unit:PQ[k][2]}));
      const mass=[{key:'me',label:'ME',unit:'MeV'},{key:'dme',label:'σ(ME)',unit:'keV'},{key:'relmass',label:'σ(M)/M',unit:''}];
      if(source==='mine')return window.ZGNuclearStudioWorkspace.chartInputColumns(USER.studioApplied);
      if(source==='states')return ids.concat(mass.slice(0,2),[{key:'ex',label:'Eₓ',unit:'keV'},{key:'half_life_s',label:'T½',unit:'s'},{key:'ex_sigma',label:'σ(Eₓ)',unit:'keV'},{key:'half_life_sigma',label:'σ(T½)',unit:'s'},{key:'state_index',label:'State index',unit:''}]);
      if(source==='loaded')return ids.concat(mass.slice(0,2),[{key:'state_index',label:'State index',unit:''}]);
      if(source==='chain'||source==='residual'){const unit=source==='residual'?(pq.value==='bea'?'keV/nucleon':'keV'):PQ[pq.value][2];return ids.concat([{key:'x',label:'Chain coordinate',unit:''},{key:'value',label:source==='residual'?'Δ '+PQ[pq.value][0]:PQ[pq.value][0],unit},{key:'sigma',label:'σ',unit}]);}
      const isModel=source.startsWith('model:'),qkeys=Object.keys(PQ).filter(k=>!['mine','dmod'].includes(k)&&((source==='ame'&&k!=='beta2')||(source==='hybrid'&&!['hl','beta2',...EXPQ].includes(k))||(isModel&&!['hl','dme',...EXPQ].includes(k))));
      const extra=isModel?[{key:'model_delta',label:'ME(model) − ME('+EDITION.ame+')',unit:'MeV'}]:[{key:'relmass',label:'σ(M)/M',unit:''}];
      if(source==='ame')extra.push({key:'half_life_s',label:'T½ (finite value)',unit:'s'},{key:'isomer_count',label:'Isomer count',unit:''},{key:'discovery',label:'Discovery year',unit:''});
      return ids.concat(qcols(qkeys),extra);
    },
    async read(source,keys,overlays=[]){
      if(source==='ame'&&keys.some(k=>reactionKeys.has(k)))await requestReactions();
      if(!chartReady||!catalog)throw Error('Nuclide chart is not ready');
      const C=window.ZGNuclear3DCore;if(!C)throw Error('Studio core unavailable');
      const cols=this.columns(source),valid=new Set(cols.map(c=>c.key));
      if(keys.some(k=>!valid.has(k)))throw Error('Invalid Studio column for this dataset');
      if(source==='mine')return window.ZGNuclearStudioWorkspace.chartInputDataset(USER.studioApplied,(z,n)=>{const r=M.get(key(z,n));return r?String(z+n)+r[2]:'Z='+z+' N='+n;});
      const requested=[...new Set(keys)],out=[],D=(v,s=null,est=false,se=false,basis='')=>C.datum(v,s,est,se,basis);
      const qdatum=(q,factor=1,basis='')=>q&&Number.isFinite(q.value)&&!q.qualifier?D(q.value*factor,q.uncertainty==null?null:q.uncertainty*factor,q.value_extrapolated,q.uncertainty_extrapolated,basis):null;
      const push=(id,z,n,label,state,origin,read,reference='',meta={})=>{
        const values=Object.create(null);for(const k of requested)values[k]=k==='Z'?D(z,0):k==='N'?D(n,0):k==='A'?D(z+n,0):read(k);
        out.push({id,Z:z,N:n,A:z+n,label,state,source:origin,reference,values,...meta});
      };
      const grid=shellCases.find(o=>o.id===source);
      if(grid){
        const {a,c,f}=grid;
        for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
          const z=a==='Z'?c+i:f+j,n=a==='N'?c+i:f+j;
          if(z<1||z>118||n<0)continue;
          push(source+'_'+z+'_'+n,z,n,'Z='+z+' N='+n,'coordinate','Coordinate grid only',k=>D(k==='offset'?i:Math.hypot(i,j),0,false,false,'Analytical coordinate only'),'',{sourceKind:'analytical-coordinate-grid'});
        }
        return {columns:cols,rows:out,source,edition:'Coordinate geometry only',precision:'full',availability:'No measured masses',notes:[]};
      }
      const life=s=>{
        const q=s?.half_life;if(!q||!(q.seconds>0)||q.qualifier)return null;
        const sigma=Number.isFinite(q.uncertainty)&&q.uncertainty>=0&&!q.uncertainty_qualifier&&q.value>0?q.uncertainty*(q.seconds/q.value):null;
        return D(q.seconds,sigma,q.value_extrapolated,q.uncertainty_extrapolated,'NUBASE finite half-life in seconds; original unit and qualifiers in state card');
      };
      const ground=(z,n)=>catalog.states.get(z+'-'+n+'-0');
      const lifeStatus=(s,row=null)=>{const q=s?.half_life;if(row?.[7]==='stable'||q?.status==='stable'||[q?.raw,q?.qualifier,q?.unit].some(x=>/^(?:stable|stbl)$/i.test(String(x??'').trim())))return 'stable';if(q?.qualifier||q?.status==='particle_unstable')return 'qualified';return q?.seconds>0?'finite':'unknown';};
      if(source==='states'){
        for(const s of catalog.states.values()){if(s.existence==='withdrawn')continue;push(s.id,s.Z,s.N,String(s.A)+s.element,s.label,EDITION.nubase,k=>{
          if(k==='me')return qdatum(s.mass_excess,.001,EDITION.nubase+' published state mass');
          if(k==='dme')return Number.isFinite(s.mass_excess?.uncertainty)?D(s.mass_excess.uncertainty,null,s.mass_excess.uncertainty_extrapolated):null;
          if(k==='ex')return qdatum(s.excitation,1,EDITION.nubase+' published excitation energy');
          if(k==='half_life_s')return life(s);
          if(k==='half_life_sigma'){const q=life(s);return q?.s!=null?D(q.s,null,q.sigmaEstimated,false,'Published finite half-life standard uncertainty in seconds'):null;}
          if(k==='ex_sigma')return Number.isFinite(s.excitation?.uncertainty)&&!s.excitation.uncertainty_qualifier?D(s.excitation.uncertainty,null,s.excitation.uncertainty_extrapolated,false,'Published excitation-energy uncertainty'):null;
          if(k==='state_index')return D(s.source_state_index,0);
          return null;
        },'',{catalogueState:s.id,sourceLine:s.source_line,spinParity:s.spin_parity,assignment_status:s.existence,stateKind:s.kind,lifeStatus:lifeStatus(s),sourceKind:EDITION.nubase,overlays:[...(s.kind==='isomer'?['isomer']:[]),...(MAGIC.includes(s.Z)||MAGIC.includes(s.N)?['magic']:[])]});}
      }else if(source==='loaded'){
        for(const u of inputTable?.active.values()||[]){const s=u.state;push(s.id,s.Z,s.N,String(s.A)+s.element,s.label,'Loaded: '+(u.raw.label||u.label),k=>k==='me'?D(u.me/1000,u.e===null?null:u.e/1000,u.est,false,'Adopted input; '+inputTable.policy+' policy'):k==='dme'?D(u.e):k==='state_index'?D(s.source_state_index,0):null,String(u.raw.reference||''),{catalogueState:s.id});}
      }else if(source==='chain'||source==='residual'){
        const points=source==='chain'?plotPts.concat(modPts):residualPts;
        for(const [i,p] of points.entries())push('chain:'+i,p.r[0],p.r[1],String(p.r[0]+p.r[1])+p.r[2],p.nuclearState||'g',p.source,k=>k==='value'?D(p.y,p.e,p.est,p.valueObj?.sigmaEst,p.valueObj?.uncertainty_model||'Current chain plot'):k==='sigma'?D(p.e):k==='x'?D(p.x,0):null,'',{catalogueState:p.nuclearStateId||null});
      }else{
        const model=source.startsWith('model:')?source.slice(6):null,surfaceName=model||source;
        if(!['ame','hybrid'].includes(source)&&!model)throw Error('Unknown Studio dataset');
        if(model)await loadModels(model);
        const aux=[...new Set(requested.map(k=>MODES[k]?.aux).filter(Boolean))];
        if(aux.length)await Promise.all(aux.map(loadAux));
        if(requested.includes('discovery'))await loadDiscoveryYears();
        const centres=model?[...MOD[model].map.keys()].map(k=>M.get(k)||[Math.floor(k/1000),k%1000,EL.find(e=>e[0]===Math.floor(k/1000))?.[1]||'?',null,null,0,-97,'—','',null,'',[]]):rows;
        if(overlays.includes('r')||overlays.includes('rp'))await loadIndex();
        const pathSets={};for(const k of ['r','rp'])pathSets[k]=new Set((PATHS[k]?.pts||[]).map(([z,n])=>key(z,n)));
        const drips={};for(const q of ['sn','s2n','sp','s2p'].filter(k=>overlays.includes(k))){
          const nType=q==='sn'||q==='s2n',groups=new Map();
          for(const r of centres){const i=nType?r[0]:r[1],j=nType?r[1]:r[0];if(!groups.has(i))groups.set(i,[]);groups.get(i).push(j);}
          const set=new Set();for(const [i,js] of groups){const last=window.ZGMassSurface.dripBoundary(js.sort((a,b)=>a-b).map(j=>{const d=nType?derivedZN(i,j,surfaceName):derivedZN(j,i,surfaceName);return [j,d[q]?.v??null];}));if(last!=null)set.add(nType?key(i,last):key(last,i));}drips[q]=set;
        }
        for(const r of centres){
          const z=r[0],n=r[1],g=ground(z,n),me=getter(surfaceName)(z,n);let d=null;
          const derive=()=>d||(d=derivedZN(z,n,surfaceName));
          const origin=model?MOD[model].name:source==='hybrid'?'Hybrid '+EDITION.ame:massOrigins.get(key(z,n))||EDITION.ame;
          push(z+'-'+n+'-0',z,n,String(z+n)+r[2],'g',origin,k=>{
            if(k==='me'){
              if(!me||!Number.isFinite(me.v))return null;
              const q=D(me.v/1000,model||me.e==null?null:me.e/1000,me.est,me.sigmaEst,me.uncertainty_model||me.source||(model?'Model uncertainty unavailable':origin+' marginal mass uncertainty'));
              // Use the official full-precision printed tokens only for an exact matching AME row.
              if(source==='ame'&&precisionTables&&precisionAPI&&massOrigins.get(key(z,n))===EDITION.ame){
                const record=precisionTables.full.get(z+','+n);
                if(record&&precisionAPI.matches(record,r)){const pair=precisionAPI.pair(record,'me',-3);if(pair?.length===2){q.rawV=pair[0];q.rawS=pair[1];}}
              }
              return q;
            }
            if(k==='dme')return me?.e==null?null:D(me.e,null,me.est||me.sigmaEst,me.sigmaEst,'Mass standard uncertainty; uncertainty of uncertainty unavailable');
            if(k==='relmass'){const mass=(z+n)*P.constantsFor(P.evaluationYear()).uKeV+(me?.v??NaN);return Number.isFinite(me?.e)&&mass>0?D(me.e/mass,null,me.est,me.sigmaEst,'Marginal atomic-mass precision; no relative precision of mass excess'):null;}
            if(k==='half_life_s')return life(g);
            if(k==='isomer_count')return D(r[11]?.length??0,0);
            if(k==='discovery')return D(discoveryYear(r),null,false,false,'Discovery-year source on chart');
            if(k==='model_delta'){const a=get(z,n);return a&&me?D((me.v-a.v)/1000,null,a.est,a.sigmaEst,'Model uncertainty unavailable; no significance inferred'):null;}
            if(Object.hasOwn(valenceDefs,k)){const [label,count]=valenceDefs[k],v=count(r);return v==null?null:D(v,null,false,false,shellLabel(k));}
            const v=PQ[k]?.[1](derive(),r);
            return v&&Number.isFinite(v.v)?D(v.v/1000,model||v.e==null?null:v.e/1000,v.est,v.sigmaEst,v.uncertainty_model||v.source||(model?'Model uncertainty unavailable':k==='me'?origin+' marginal mass uncertainty':'Derived observable; full covariance unavailable')):null;
          },'',{catalogueState:g?.id||null,stateKind:g?.kind||'ground',assignment_status:g?.existence||'',lifeStatus:lifeStatus(g,r),overlays:[...(MAGIC.includes(z)||MAGIC.includes(n)?['magic']:[]),...Object.keys(pathSets).filter(k=>pathSets[k].has(key(z,n))),...Object.keys(drips).filter(k=>drips[k].has(key(z,n))),...(r[11]?.length?['isomer']:[])]});
        }
      }
      return {columns:cols,rows:out,source,edition:source==='states'?EDITION.nubase:EDITION.ame,availability:reactionStatus?.dataset.ready||'unknown',precision:'full',note:source==='ame'?'Published uncertainties take precedence. Derived uncertainties use '+(root.dataset.covarianceStatus==='AMDC'?'AMDC covariance for covered masses and independent remaining inputs':'independent inputs')+'.':source.startsWith('model:')?'Theoretical model, not an evaluated measurement. Model uncertainties unavailable.':source==='hybrid'?'Adopted ground-state inputs plus reference masses; shared primitive terms combined, unknown correlations not invented.':'Source rows and state identities kept separate.'};
    },
    // A private local overlay is independent of the adopted experimental-mass table.
    localMassReference(){
      const W=window.ZGNuclearStudioWorkspace;
      if(!chartReady||!W)throw Error('Mass source is not ready');
      const strict=(z,n)=>massOrigins.get(key(z,n))===EDITION.ame?get(z,n):null;
      const constants={MEn:strict(0,1),MEH:strict(1,0),MEa:strict(2,2),MEd:strict(1,1)};
      const base=window.ZGMassSurface.create(()=>strict,constants);
      const resolve=(z,n)=>{const r=M.get(key(z,n));return strict(z,n)&&r?String(z+n)+r[2]:null;};
      const reference=(z,n,q,fallback)=>{const a=fallback||W.qValue(base.derive(z,n,'base'),q);return a?W.qValue(derivedZN(z,n,'ame'),q)||a:null;};
      return {W,strict,constants,resolve,reference,edition:EDITION.ame,centres:rows.filter(r=>strict(r[0],r[1])).map(r=>[r[0],r[1],String(r[0]+r[1])+r[2]])};
    },
    // One-way snapshot of the chart's adopted *inputs*. Never use the hybrid
    // mass getter here because it supplies AME values for missing records.
    adoptedStudioMasses(){
      const {edition,resolve}=this.localMassReference();
      if(!measured)throw Error('Chart measurement table is not ready');
      measured.flush();
      const t=measured.table(),rows=[],skipped=[];
      const valid=new Map(t.valid.map(r=>[r.row,r]));
      // Imported spreadsheets can flag estimates in separate columns, even
      // if their numeric strings carry no trailing #.
      const flagged=r=>['mixture','estimated','extrapolated','value_extrapolated',
        'sigma_extrapolated','uncertainty_extrapolated'].some(k=>/^(?:#|true|yes|on|1)$/i.test(String(r[k]??'').trim()));
      for(const entry of t.active.values()){
        const s=entry.state,{Z,N,A}=s,nuclide=resolve(Z,N);
        const inputs=entry.rows.map(i=>valid.get(i));
        // Check all contributors, since a weighted result may be represented
        // by a clean last row even when an earlier contributor was mixed.
        if(s.source_state_index!==0||s.kind!=='ground'||s.existence!=='source_assignment'||
           s.ordering_uncertain||s.ordering_inverted||!nuclide||nuclide!==String(A)+s.element||
           ['0,1','1,0','2,2'].includes(Z+','+N)||entry.est||!Number.isFinite(entry.me)||
           entry.e!==null&&(!Number.isFinite(entry.e)||entry.e<0)||
           inputs.some(r=>!r?.use||r.id!==entry.id||r.mixture||r.est||flagged(r.raw))){
          skipped.push(entry.label);
          continue;
        }
        const trace=inputs.map(({row,raw})=>[String(row),raw.input_origin,raw.label,
          raw.facility,raw.method,raw.year,raw.reference,raw.source_table,raw.source_url,raw.note]
          .filter(Boolean).join(' '));
        rows.push({Z,N,A,nuclide,state:'g',quantity:'me',value:entry.me,
          sigma:entry.e??'',unit:'keV',input_kind:'hypothetical',
          reference:'Chart measurements ('+edition+', '+t.policy+') · '+trace.join(' | ')});
      }
      return {edition,rows,skipped,invalid:t.errors.length,policy:t.policy};
    },
    recalculateLocalMasses(raw,quantity,scope='all'){
      const o=this.localMassReference(),inputs=o.W.massInputs(raw,o.resolve);
      let centres=o.centres;
      if(scope==='affected'&&quantity==='s2n'){
        // At fixed Z, a changed ME(N) enters only S2n(N) and S2n(N+2).
        // The neutron constant is locked. Keep the original AME ordering.
        // massSurface still checks completeness, terms, flags and covariance.
        const possible=new Set();
        for(const {Z,N} of inputs){
          possible.add(Z+','+N);
          possible.add(Z+','+(N+2));
        }
        centres=centres.filter(([z,n])=>possible.has(z+','+n));
      }
      return o.W.massSurface({centres,getMass:o.strict,constants:o.constants,reference:o.reference,inputs,quantity,edition:o.edition});
    },
    compareLocalObservable(raw,quantity){
      const o=this.localMassReference();
      return o.W.compareAME(raw,quantity,o.reference,o.edition);
    },
    select(row){
      if(!row||!Number.isInteger(row.Z)||!Number.isInteger(row.N))return false;
      const r=M.get(key(row.Z,row.N));if(!r||!gateAllows(row.Z,row.N))return false;
      const s=row.catalogueState&&catalog.states.get(row.catalogueState);
      if(row.state&&!['g','coordinate','ground','0'].includes(String(row.state).toLowerCase())&&!(s&&s.Z===row.Z&&s.N===row.N))return false;
      selectedState=s&&s.Z===row.Z&&s.N===row.N?s.id:null;
      pin=r;search.value=String(row.Z+row.N)+r[2]+(selectedState&&s.source_state_index?'['+s.label+']':'');zoomTo(r,Math.max(34,view.s),undefined,true);showCard(r);plotChain(r);return true;
    },
    reset(scope){
      if(!chartReady)return false;
      if(scope==='chart'){pin=null;selectedState=null;showCard(null);fit();return true;}
      if(scope==='plot'){fitPlot();return true;}
      if(scope==='import'){root.querySelector('[data-nc="mine-clear"]')?.click();return true;}
      if(scope==='filters'){
        root.zgSetCoordinateGate?.(false,{});
        fsel.value='all';zpar=npar='all';for(const name of ['nc-zpar','nc-npar']){const el=root.querySelector('[name='+name+']');if(el)el.value='all';}
        chainInput('exp-filter').value='all';chainInput('max-sigma').value='';chainInput('range').checked=false;root.querySelector('.nc-prange-in').hidden=true;estControl.checked=true;fsel.onchange();fitPlot();return true;
      }
      return false;
    }
  };

  // Clear transient emphasis while retaining zoom, data gates and overlays.
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.isComposing||e.defaultPrevented||!root.isConnected||!root.getClientRects().length||!chartReady)return;
    if(document.querySelector('dialog[open]')||(!root.contains(e.target)&&e.target!==document.body))return;
    if(e.target.closest?.('[data-nc-studio],textarea,[contenteditable=true]'))return;
    if(!pin&&!hover&&!isolate.size)return;
    e.preventDefault();pin=null;hover=null;selectedState=null;search.value='';
    isolate.clear();isolateMode='';memo.clear();showCard(null);drawLegend();draw();
  });
  syncPrecisionControls();
  if(evaluationYear==='2026'&&precisionAPI&&root.dataset.massFull&&root.dataset.massRounded){
    readPrecision(root.dataset.massFull).then(f=>{
      fullText=f;precisionTables={full:precisionAPI.parse2026(f,false),rounded:null};refreshPrecisionDisplays();requestPrecision(true);
    }).catch(error=>{precisionFailed=true;precisionRounded=false;syncPrecisionControls();console.warn('AME precision tables unavailable',error);});
  }else if(evaluationYear==='2026'){precisionFailed=true;syncPrecisionControls();}
  function loadReactions(){
  updateReactionStatus('loading');
  return fetch(root.dataset.reactions).then(response=>{
    if(!response.ok)throw new Error('Published '+EDITION.ame+' reference table unavailable');
    return response.json();
  }).then(data=>{
    const adapter=window.ZGAMEEvaluated.fromData(data);
    if(!adapter||adapter.edition!==EDITION.ame)throw Error('Reaction table does not match selected '+EDITION.ame);
    if(chartReady)validateChartPair({rows,elements:EL,source:EDITION.ame+' '+EDITION.nubase},catalog,EDITION,{data,adapter});
    evaluated=adapter;evaluatedData=data;evaluatedWarning=false;
    updateReactionStatus('ready');
    if(chartReady){
      memo.clear();autoCache.clear();dripCache.clear();
      drawLegend();draw();
      if(chain)plotChain();
      if(pin)showCard(pin);
    }
  }).catch(error=>{
    evaluatedWarning=true;
    updateReactionStatus('error',error.message);
    console.warn('Published '+EDITION.ame+' reaction values unavailable; independent-mass fallback',error);
    if(chartReady&&pin)showCard(pin);
  });
  }
  async function loadChartCatalogue(){
    const url=root.dataset.catalogue,ame=root.dataset.ame,files=root.dataset.stateParts;
    if(!files||evaluationYear!=='2026'||typeof DecompressionStream!=='function')return P.load(url,ame);
    try{
      const decode=async ([path,hash])=>{
        const response=await fetch(path);
        if(!response.ok)throw Error('Missing state records');
        const bytes=Uint8Array.from(atob(await response.json()),c=>c.charCodeAt(0));
        const digest=await crypto.subtle.digest('SHA-256',bytes);
        if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash)throw Error('State checksum mismatch');
        return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
      };
      const [ground,excited,masses]=await Promise.all([...JSON.parse(files).map(decode),fetch(ame).then(r=>r.json())]);
      const states=ground.states.concat(excited).sort((a,b)=>a[0]-b[0]).map(([i,v],j)=>{if(i!==j)throw Error('State order mismatch');return v;});
      return P.catalogue({...ground,states},masses);
    }catch(error){console.warn('Using original state catalogue',error);return P.load(url,ame);}
  }
  if(!sharedPage)requestReactions();
  else{
    const watch=()=>{if(!reactionsJob)requestReactions();};
    if(typeof IntersectionObserver==='function'){
      const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();watch();}});
      io.observe(pc);
    }
    root.addEventListener('click',e=>{if(e.target.closest('[data-nc=csv],[data-nc=pcsv],[data-nc=ppng],[data-nc-studio],.nc-plot-toolbar'))watch();},true);
  }
  Promise.all([fetch(root.dataset.src).then(r=>{if(!r.ok)throw new Error("Nuclear data unavailable");return r.json();}),loadChartCatalogue()]).then(([d,c]) => {
    covInput.disabled=EDITION.year!=='2026';covInput.checked=P.covarianceActive();
    root.dataset.covarianceStatus=covInput.checked?'AMDC':'diagonal';refreshCovNote();
    if(reactionStatus)updateReactionStatus(evaluated?'ready':evaluatedWarning?'error':'loading');
    if(c.metadata.mass_edition!==EDITION.ame||c.metadata.state_edition!==EDITION.nubase)throw Error('Mass and state catalogue do not match selected evaluation');
    validateChartPair(d,c,EDITION,null);
    if(evaluated){try{validateChartPair(d,c,EDITION,{data:evaluatedData,adapter:evaluated});}catch(error){evaluated=null;evaluatedData=null;evaluatedWarning=true;updateReactionStatus('error',error.message);}}
    catalog=c;
    // The chart's selected evaluated mass table is authoritative for ALL
    // comparison captions. Set this synchronously at data-readiness time,
    // independent of whether the advanced importer has initialized.
    const editionHeader=root.querySelector('[data-nc-mass-evaluation]');
    if(editionHeader){
      const label=catalog.metadata?.mass_edition||EDITION.ame;
      editionHeader.textContent=label;
      editionHeader.dataset.evaluation=label;
    }
    rows=d.rows;EL=d.elements;M.clear();massOrigins.clear();
    for(const r of rows){M.set(key(r[0],r[1]),r);try{massOrigins.set(key(r[0],r[1]),c.atom(r[0]+r[1],r[2],0).source);}catch(_){r.massUnavailable=true;}}
    MEn=get(0,1);MEH=get(1,0);MEa=get(2,2);
    if(!MEn||!MEH||!MEa)throw Error('Selected evaluation lacks neutron, hydrogen or helium reference mass');
    memo.clear();dripCache.clear();
    root.querySelector(".nc-count").textContent = `${rows.length} ${T.nuclides} · ${rows.reduce((a,r)=>a+r[11].length,0)} ${T.state_count}`;
    measured=window.ZGMeasuredMassUI.attach(root,T,catalog,get,table=>{
      // A newly adopted/removed input changes stencils and may shift the extrema.
      // Clear the automatic range as well as derived-value memoization; otherwise
      // the colourbar can reflect a previous imported mass table.
      inputTable=table;memo.clear();autoCache.clear();
      drawLegend();draw();syncColourControls();plotChain();
      if(pin)showCard(pin);impactRebuild();
    });
    inputTable=measured.table();
    chartReady=true;
    loadIndex().then(()=>{draw();reportOverlays();}).catch(error=>{modelFailure();reportOverlays();});
    buildPT(); drawLegend(); fit(); fsel.onchange(); reportOverlays();
    function openBookmark(){
      const params=new URLSearchParams(location.search),name=params.get('nuclide');
      if(editionStateNotice)editionStateNotice.hidden=true;
      if(!name)return false;
      if(params.get('state')==='reselect'){
        selectedState=null;pin=null;search.value=name;showCard(null);draw();
        showEditionStateNotice(name,EDITION.nubase,document.documentElement.lang);
        return true;
      }
      const state=lookupBookmark(catalog,params),r=state&&M.get(key(state.Z,state.N));
      if(!r||!gateAllows(r[0],r[1])){card.hidden=false;card.textContent=T.notfound;return true;}
      search.value=name+(state.source_state_index?'['+state.label+']':'');selectedState=state.id;pin=r;zoomTo(r);showCard(r);plotChain(r);return true;
    }
    addEventListener('popstate',openBookmark);
    if(!openBookmark()){const sn=rows.find(r=>r[0]===50&&r[1]===50);pchain.value='Z';plotChain(sn);}
    root.dataset.chartReady='true';
    if(queuedSearch && search.value===queuedSearch)searchAndZoom();
    if(EDITION.year==='2026')loadDiscoveryYears().then(()=>{if(mode==='year'){drawLegend();draw();syncColourControls();}if(pin)showCard(pin);}).catch(error=>{console.warn(error);if(mode==='year')draw();});
  }).catch(error => { chartReady=false;root.dataset.chartReady='false';root.dataset.chartError=String(error.message||error);console.error('Nuclear chart initialization failed',error);card.hidden = false; card.textContent = "Chart data could not load. "+String(error.message||error); });

  // Touch keyboards require a real, visible editable field and a synchronous user gesture.
  // Hardware shortcuts continue to use the original chart/plot handlers.
  root.zgFoldShortcuts=(bar,field)=>{
    const toggle=document.createElement('button');
    toggle.type='button';toggle.className='zg-btn zg-btn-ghost';toggle.dataset.foldShortcuts='';
    const labels=({zh:['展开快捷键','收起快捷键'],fi:['Näytä pikanäppäimet','Piilota pikanäppäimet'],de:['Tasten einblenden','Tasten ausblenden'],ja:['キーを表示','キーを隠す'],fr:['Afficher les touches','Masquer les touches']})[document.documentElement.lang.split('-')[0]]||['Show keys','Hide keys'];
    function fold(closed){
      if(closed){field.blur();field.hidden=true;field.value='';}
      bar.dataset.folded=String(closed);
      toggle.setAttribute('aria-expanded',String(!closed));toggle.textContent=labels[closed?0:1];
    }
    toggle.onclick=()=>fold(bar.dataset.folded!=='true');
    bar.prepend(toggle);fold(matchMedia('(max-width: 640px)').matches);
    return fold;
  };
  function touchShortcuts(canvas,anchor,kind,buttons,execute){
    if(!canvas||!anchor)return;
    const zh=(document.documentElement.lang||'en').startsWith('zh'),bar=document.createElement('div');
    bar.className='ns-shortcut-bar';bar.dataset.mobileShortcuts=kind;bar.dataset.shortcutPlacement='plot';bar.setAttribute('role','group');bar.setAttribute('aria-label',zh?'图形快捷键':'Figure shortcuts');
    const field=document.createElement('input');field.type='text';field.inputMode='text';field.autocomplete='off';field.autocapitalize='off';field.spellcheck=false;field.hidden=true;field.dataset.shortcutInput=kind;field.setAttribute('aria-label',zh?'输入字母快捷键':'Type a letter shortcut');field.placeholder=zh?'输入快捷键':'Type a shortcut';
    const status=document.createElement('span');status.className='zg-small';status.setAttribute('aria-live','polite');
    const run=k=>{if(!chartReady)return false;const ok=execute(k);if(ok){bar.dataset.lastKey=k;status.textContent=(zh?'快捷键：':'Shortcut: ')+k;}return ok;};
    const fold=root.zgFoldShortcuts(bar,field);
    const open=()=>{fold(false);field.hidden=false;field.focus();};
    const add=(title,key,fn)=>{const b=document.createElement('button');b.type='button';b.className='zg-btn zg-btn-ghost';b.textContent=title;b.dataset.shortcut=key;b.onclick=fn;bar.append(b);};
    add(zh?'键盘':'Keyboard','keyboard',open);
    for(const [key,name] of buttons)add(name,key,()=>run(key));
    add(zh?'关闭':'Close','close',()=>{field.blur();field.hidden=true;});
    const note=document.createElement('small');note.className='zg-small';note.textContent=zh?'触屏：双击图形打开字母输入；也可直接使用按钮。':'Touch: double tap the figure to open the letter input, or use these buttons.';
    bar.append(field,status,note);
    // Mount beside the actual plot, not in an optional explanatory/control group.
    // Keep the keyboard and fold buttons usable whenever the corresponding plot is visible.
    anchor.insertAdjacentElement('beforebegin',bar);
    field.addEventListener('keydown',e=>{if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'){field.blur();field.hidden=true;return;}if(run(e.key)){e.preventDefault();field.value='';}});
    const consume=()=>{const keys=Array.from(field.value);field.value='';for(const k of keys)run(k);};
    field.addEventListener('input',e=>{if(!e.isComposing)consume();});field.addEventListener('compositionend',consume);
    let touch=null,previous=null;
    canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary)touch={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),moved:false};else if(e.pointerType==='touch'){touch=null;previous=null;}});
    canvas.addEventListener('pointermove',e=>{if(touch?.id===e.pointerId&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>9){touch.moved=true;previous=null;}});
    canvas.addEventListener('pointercancel',()=>{touch=null;previous=null;});
    canvas.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const now=performance.now();if(!touch.moved&&now-touch.time<450){if(previous&&now-previous.time<380&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<24){canvas.dataset.lastShortcutTap=String(now);previous=null;open();}else previous={time:now,x:e.clientX,y:e.clientY};}else previous=null;touch=null;});
  }
  touchShortcuts(cv,cv.closest('.nc-stage')||cv,'chart',[
    ['m','M · magic'],['p','P · Z parity'],['n','N · N parity'],['i','I · isomers'],['l','L · legend'],['d','D · colour'],['c','C · classes'],['s','S · search'],['g','G · fit'],['+','+'],['-','−'],['ArrowLeft','←'],['ArrowRight','→'],['ArrowUp','↑'],['ArrowDown','↓']
  ],key=>{
    const k=String(key).toLowerCase();
    if(['m','p','n','i','l','d','c','s','g'].includes(k)){cv.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));return true;}
    if(k==='+'||k==='='||k==='-'||k==='−'){root.querySelector('[data-nc='+(k==='-'||k==='−'?'out':'in')+']')?.click();return true;}
    const direction={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0]}[key];return direction?!!root.zgWorkspaceStep?.(...direction):false;
  });
  touchShortcuts(pc,pc,'chain',[
    ['+','+'],['-','−'],['g','G · fit'],['ArrowLeft','←'],['ArrowRight','→'],['ArrowUp','↑'],['ArrowDown','↓'],['e','E · errors'],['l','L · lines'],['r','R · residuals'],['u','U · uncertainty'],['p','P · ± / ( )']
  ],key=>{
    const k=String(key).toLowerCase();
    if(k==='g'){if(!plotDomain)return false;fitPlot();return true;}
    if(['+','=','-','−'].includes(k)||key.startsWith('Arrow')){pc.dispatchEvent(new KeyboardEvent('keydown',{key:k==='−'?'-':key,bubbles:true,cancelable:true}));return true;}
    if(['e','l','r'].includes(k)){const a=chainInput({e:'err',l:'lines',r:'residual'}[k]);if(a&&!a.disabled){a.click();return true;}}
    if(k==='u'||k==='p'){root.zgSetUncertaintyDisplay?.(k==='u'?!DISPLAY.show:DISPLAY.show,k==='p'?(DISPLAY.notation==='plusminus'?'parentheses':'plusminus'):DISPLAY.notation);return true;}
    return false;
  });

  // One common implementation of the useful JYU navigation and hardware keys.
  // Never intercept text entry, chart keys, modifier shortcuts or key repeats.
  const keyBar=root.querySelector('[data-mobile-shortcuts=chain]');
  root.addEventListener('keydown',e=>{
    if(!chartReady||e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    if(e.target!==pc&&!e.target.closest?.('.nc-plot-toolbar button,[data-mobile-shortcuts=chain] button'))return;
    const k=e.key.toLowerCase();if(!['e','l','r','u','p'].includes(k))return;
    const action=keyBar?.querySelector('[data-shortcut="'+k+'"]');
    if(action){e.preventDefault();if(!e.repeat)action.click();}
  });
  const quickLabels=({
    en:['Chart keys ↓','Chain keys ↓','Open 3D Studio','Uncertainty notation'],
    zh:['核素图快捷键','核素链图快捷键','打开三维工作台','不确定度表示'],
    fi:['Karttanäppäimet','Ketjunäppäimet','Avaa 3D-studio','Epävarmuuden esitystapa'],
    de:['Kartenkurztasten','Kettenkurztasten','3D-Studio öffnen','Unsicherheitsnotation'],
    ja:['核図表ショートカット','核種系列ショートカット','3Dスタジオを開く','不確かさの表記'],
    fr:['Raccourcis de la carte','Raccourcis des chaînes','Ouvrir le studio 3D','Notation des incertitudes']
  })[precisionLanguage]||['Chart keys ↓','Chain keys ↓','Open 3D Studio','Uncertainty notation'];
  const quick=document.createElement('div');quick.dataset.chartQuick='';quick.className='nc-bar';
  const heading=root.querySelector('h2');if(heading)heading.insertAdjacentElement('afterend',quick);else root.prepend(quick);
  // Match JYU's top-of-chart interaction: move the existing control and reuse
  // its listeners/state; the independent plot controls remain available.
  syncPrecisionControls();
  const uncertaintyLabel=root.querySelector('[name="nc-mine-show-uncertainty"]')?.closest('label');
  if(uncertaintyLabel)quick.append(uncertaintyLabel);
  const quickButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='zg-btn zg-btn-ghost';b.textContent=label;b.onclick=fn;quick.append(b);return b;};
  // Keep the save controls outside collapsible style and data panels.
  const saveWords=({
    en:['Save figure','Chart view','Selected nucleus','Chain plot','Select a visible nucleus first.','Figure unavailable. Check the selection and plot settings.'],
    zh:['保存图片','当前核素图','选中的核素','核素链图','请先选择图中可见的核素。','请检查所选核素和绘图设置。'],
    fi:['Tallenna kuva','Kartta','Valittu ydin','Ketjukuvaaja','Valitse näkyvä ydin.','Tarkista valinta ja kuvaajan asetukset.'],
    de:['Abbildung speichern','Karte','Ausgewählter Kern','Kettendiagramm','Sichtbaren Kern auswählen.','Auswahl und Einstellungen prüfen.'],
    ja:['図を保存','核図表','選択した核種','核種系列','表示中の核種を選択してください。','選択と設定を確認してください。'],
    fr:['Enregistrer la figure','Carte','Noyau sélectionné','Courbe','Sélectionnez un noyau visible.','Vérifiez la sélection et les paramètres.']
  })[precisionLanguage]||['Save figure','Chart view','Selected nucleus','Chain plot','Select a visible nucleus first.','Check plot settings.'];
  function saveFigureBar(anchor,near){
    const bar=document.createElement('div'),target=document.createElement('select'),title=document.createElement('strong'),status=document.createElement('span');
    bar.dataset.figureSave=near?'canvas':'top';
    bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.5rem 0;max-width:100%';
    title.textContent=saveWords[0];target.setAttribute('aria-label',saveWords[0]);
    for(const [i,key] of ['chart','cell','chain'].entries())target.add(new Option(saveWords[i+1],key));
    status.setAttribute('role','status');bar.append(title,target);
    target.onchange=()=>{status.textContent='';};
    for(const fmt of ['png','pdf']){
      const button=document.createElement('button');button.type='button';button.className='zg-btn zg-btn-ghost';
      button.dataset.pdfReady='true';button.dataset.saveFormat=fmt;button.textContent='↓ '+fmt.toUpperCase();
      button.onclick=()=>{
        status.textContent='';
        try{
          if(!chartReady||!X)throw Error(saveWords[5]);
          if(target.value==='cell'){
            const r=pin;
            if(!r||!gateAllows(r[0],r[1])||!pass(r)||(activeIso()&&!activeIso().has(classOf(r))))throw Error(saveWords[4]);
            const o=document.createElement('canvas');o.width=o.height=1600;
            if(!draw(o.getContext('2d'),1600,1600,10,r))throw Error(saveWords[4]);
            X[fmt](o,String(r[0]+r[1])+r[2]+'-'+EDITION.year+'-'+mode);
          }else{
            const chain=target.value==='chain';
            if(chain&&(!plotDomain||!chainFigureStyle.valid()))throw Error(saveWords[5]);
            const src=root.querySelector(chain?'[data-nc=ppng]':'[data-nc=png]');
            const action=fmt==='png'?src:src?.nextElementSibling;
            if(!action||action.disabled||(fmt==='pdf'&&!action.hasAttribute('data-pdf-export')))throw Error(saveWords[5]);
            action.click();
          }
        }catch(e){status.textContent=e.message||saveWords[5];}
      };
      bar.append(button);
    }
    bar.append(status);
    if(near)anchor.before(bar);else anchor.append(bar);
  }
  saveFigureBar(cv.closest('.nc-stage')||cv,true);
  for(const [kind,label] of [['chart',quickLabels[0]],['chain',quickLabels[1]]]){
    const b=quickButton(label,()=>{
      const bar=root.querySelector('[data-mobile-shortcuts="'+kind+'"]');
      if(!bar)return;
      if(bar.closest('.nc-more'))bar.closest('.nc-more').open=true;
      if(bar.dataset.folded==='true')bar.querySelector('[data-fold-shortcuts]')?.click();
      (kind==='chart'?cv:pc).focus({preventScroll:true});bar.scrollIntoView({block:'center'});
    });b.dataset.quickPlot=kind;
  }
  const studio=root.querySelector('[data-nc-studio]');
  if(studio){
    const showStudio=()=>{
      studio.open=true;studio.querySelector('summary')?.focus({preventScroll:true});studio.scrollIntoView({block:'start'});
    };
    const btn=quickButton(quickLabels[2],showStudio);btn.dataset.openStudio='';
    if(studio.id)btn.setAttribute('aria-controls',studio.id);
    if(new URLSearchParams(location.search).get('studio')==='3d'||location.hash==='#nuclear-3d-studio'){
      // Opening the section boots the lazy modules. Wait for the chart bins,
      // chain controls and Studio to lay out before scrolling exactly once.
      studio.open=true;
      const intent=new AbortController(),{signal}=intent;
      const observer=new MutationObserver(checkLanding);
      function stopLanding(){
        observer.disconnect();
        intent.abort();
      }
      function checkLanding(){
        if(!studio.open)return stopLanding();
        if(root.dataset.chartReady!=='false'&&studio.dataset.studioState!=='error'&&
           !(root.dataset.chartReady==='true'&&studio.dataset.studioMounted==='true'))return;
        observer.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if(!signal.aborted&&studio.open&&studio.getClientRects().length)showStudio();
          stopLanding();
        }));
      }
      for(const event of ['pointerdown','touchstart','wheel','keydown','hashchange','pagehide']){
        window.addEventListener(event,stopLanding,{signal,capture:true,passive:true});
      }
      observer.observe(root,{attributes:true,attributeFilter:['data-chart-ready']});
      observer.observe(studio,{attributes:true,attributeFilter:['open','data-studio-mounted','data-studio-state']});
      checkLanding();
    }
  }
})();
