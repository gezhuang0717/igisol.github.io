/* Nuclear Data 3D Studio. Local-only visitor data; lazy initialization. */
(()=>{
'use strict';
function mountStudio(){
const root=document.querySelector('[data-nuclide-chart]'),host=root?.querySelector('[data-nc-studio]');
if(!host||host.dataset.studioMounted)return;
const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender,api=root?.zgNuclearStudio;
if(!C||!R||!api){
 host.dataset.studioState='waiting-assets';
 host.dataset.studioPhase='dependencies';
 host.dataset.studioError='Missing '+[!C?'numerical core':'',!R?'renderer':'',!api?'chart adapter':''].filter(Boolean).join(', ');
 const content=host.querySelector('[data-studio-content]');if(content)content.textContent=host.dataset.studioError;
 return;
}
host.dataset.studioMounted='mounting';
delete host.dataset.studioError;
host.querySelector('[data-studio-content]')?.replaceChildren();
const lang=(document.documentElement.lang||'en').split('-')[0];
const L={
en:['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated axes','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'],
zh:['数据来源','载入／刷新','X 列','Y 列','Z 列','颜色列','标记尺寸列','图形类型','投影','坐标尺度','范围下限','范围上限','全部','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','排除坐标外推值','重置视角','重置筛选','重置样式','计数','平均值','当前坐标及筛选无完整数据','数据点','网格','坐标轴','连接相邻核素链','跨越缺失点（仅引导）','透明度','标记尺寸','线宽','字号','分箱数','选定点','打开核素详情','本地 CSV／TXT','应用本地表格','保存设置','载入设置','导出面板','多个物理量','显示不确定度','不确定度表示','出版图模板','就绪','载入中','无数据','错误','显示／总数','未知不确定度','外推','保存分箱表','方位角','仰角','缩放','重置核素图视角','重置链图','清除我的数据','刷新数据集','数据列','标记','深色图','误差棒','直方图坐标','面板','叠加标记','Z/N 奇偶筛选','来源说明','本地数据仅保留在浏览器中。'],
fi:['Tietolähde','Lataa / päivitä','X-sarake','Y-sarake','Z-sarake','Värisarake','Kokosarake','Kuvaajatyyppi','Projektio','Asteikko','Alaraja','Yläraja','Kaikki','Parillinen Z/N','Parillinen Z, pariton N','Pariton Z, parillinen N','Pariton Z/N','Poista ekstrapoloidut akseliarvot','Palauta näkymä','Palauta suodattimet','Palauta tyyli','Lukumäärä','Keskiarvo','Ei täydellisiä pisteitä','Pisteet','Ruudukko','Akselit','Yhdistä viereiset nuklidit','Ohjeviivat aukkojen yli','Peittävyys','Merkin koko','Viivan leveys','Fonttikoko','Luokat','Valittu piste','Avaa nuklidikortti','Paikallinen CSV / TXT','Käytä taulukkoa','Tallenna asetukset','Lataa asetukset','Vie paneeli','Useita suureita','Näytä epävarmuudet','Epävarmuusmerkintä','Julkaisupohja','Valmis','Ladataan','Ei tietoja','Virhe','Näkyvät / kaikki','Tuntematon epävarmuus','Ekstrapoloitu','Tallenna luokat','Atsimuutti','Korkeuskulma','Zoomaus','Palauta karttanäkymä','Palauta ketjukuvaaja','Tyhjennä omat tiedot','Päivitä aineisto','Sarake','Merkki','Tumma kuva','Virhepalkit','Histogrammin akseli','Paneeli','Lisämerkinnät','Z/N-pariteetti','Lähdetiedot','Paikalliset tiedot säilyvät selaimessa.'],
de:['Datenquelle','Laden / aktualisieren','X-Spalte','Y-Spalte','Z-Spalte','Farbspalte','Größenspalte','Diagrammtyp','Projektion','Achsenskala','Minimum','Maximum','Alle','Gerades Z/N','Gerades Z, ungerades N','Ungerades Z, gerades N','Ungerades Z/N','Extrapolierte Achsenwerte ausschließen','Ansicht zurücksetzen','Filter zurücksetzen','Stil zurücksetzen','Anzahl','Mittelwert','Keine vollständigen Datenpunkte','Punkte','Raster','Achsen','Benachbarte Nuklide verbinden','Hilfslinien über Lücken','Deckkraft','Markergröße','Linienbreite','Schriftgröße','Klassen','Ausgewählter Punkt','Nuklidkarte öffnen','Lokale CSV / TXT','Tabelle anwenden','Einstellungen speichern','Einstellungen laden','Panel exportieren','Mehrere Größen','Unsicherheiten anzeigen','Unsicherheitsnotation','Publikationsvorlage','Bereit','Lädt','Keine Daten','Fehler','Sichtbar / gesamt','Unbekannte Unsicherheiten','Extrapoliert','Klassen speichern','Azimut','Elevation','Zoom','Kartenansicht zurücksetzen','Kettendiagramm zurücksetzen','Eigene Daten löschen','Daten aktualisieren','Spalte','Marker','Dunkle Abbildung','Fehlerbalken','Histogrammachse','Panel','Überlagerungen','Z/N-Parität','Quelleninformation','Lokale Daten bleiben im Browser.'],
ja:['データ源','読込／更新','X 列','Y 列','Z 列','色の列','サイズの列','プロット形式','投影','軸スケール','最小値','最大値','すべて','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','外挿された軸値を除外','視点をリセット','フィルターをリセット','スタイルをリセット','個数','平均','完全なデータ点がありません','点','グリッド','軸','隣接核種を結ぶ','欠損を越える補助線','不透明度','点サイズ','線幅','文字サイズ','ビン数','選択した点','核種カードを開く','ローカル CSV／TXT','表を適用','設定保存','設定読込','パネル出力','複数の物理量','不確かさを表示','不確かさの表記','出版図テンプレート','準備完了','読込中','データなし','エラー','表示／全数','不確かさ不明','外挿','ビン表を保存','方位角','仰角','ズーム','核図表の視点をリセット','系列図をリセット','自分のデータを消去','データ更新','列','マーカー','暗い図','誤差棒','ヒストグラム軸','パネル','重ね合わせ','Z/N 偶奇','出典情報','ローカルデータはブラウザー内に留まります。'],
fr:['Source de données','Charger / actualiser','Colonne X','Colonne Y','Colonne Z','Colonne couleur','Colonne taille','Type de graphique','Projection','Échelle','Minimum','Maximum','Toutes','Z et N pairs','Z pair, N impair','Z impair, N pair','Z et N impairs','Exclure les axes extrapolés','Réinitialiser la vue','Réinitialiser les filtres','Réinitialiser le style','Effectif','Moyenne','Aucun point complet','Points','Grille','Axes','Relier les nucléides adjacents','Guides par-dessus les lacunes','Opacité','Taille des marqueurs','Largeur des lignes','Taille du texte','Classes','Point sélectionné','Ouvrir la fiche du nucléide','CSV / TXT local','Appliquer le tableau','Enregistrer les réglages','Charger les réglages','Exporter le panneau','Plusieurs observables','Afficher les incertitudes','Notation des incertitudes','Modèle de publication','Prêt','Chargement','Aucune donnée','Erreur','Visibles / total','Incertitudes inconnues','Extrapolé','Exporter les classes','Azimut','Élévation','Zoom','Réinitialiser la carte','Réinitialiser la chaîne','Effacer mes données','Actualiser les données','Colonne','Marqueur','Figure sombre','Barres d’erreur','Axe histogramme','Panneau','Superpositions','Parité Z/N','Informations de source','Les données locales restent dans le navigateur.']
}[lang]||null;
const E=['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated axes','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'];
const t=i=>L?.[i]||E[i];
const words=(en,zh)=>lang==='zh'?zh:en;
const mk=(tag,attrs={},children=[])=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='text')el.textContent=v;else if(k==='class')el.className=v;else if(k==='checked')el.checked=!!v;else el.setAttribute(k,String(v));}for(const c of children)el.append(c);return el;};
const fmt=v=>C.finite(v)?String(v):'—';
const content=host.querySelector('[data-studio-content]');
const input=(name,type,value,attrs={})=>mk('input',{'data-studio':name,type,value,...attrs});
const control={};
let dataset=null,localData=null,localRaw='',sourceList=[],catalogueList=[],exampleMap=new Map(),seq=0,prepared=[],scenes=[],selected=null,selectedBin=null,ready=false,loading=false,renderFrame=0,dirty=false,active=0;
const defaults={camera:{az:38,el:26,zoom:1,panX:0,panY:0},mode:'scatter',plane:'3d',palette:'viridis',marker:'circle',size:3.8,opacity:.85,line:1.3,font:12,bins:24,renderLimit:12000};
let camera={...defaults.camera};
const opts=(el,items,value)=>{el.replaceChildren(...items.map(([v,label])=>mk('option',{value:v,text:label})));if(items.some(x=>x[0]===value))el.value=value;};
const select=(name,label,items,value,where)=>{const s=mk('select',{'data-studio':name});opts(s,items,value);control[name]=s;const box=mk('label',{class:'ns-field'},[mk('span',{text:label}),s]);where.append(box);return s;};
const num=(name,label,value,min,max,step,where)=>{const s=input(name,'number',value,{min,max,step});control[name]=s;where.append(mk('label',{class:'ns-field'},[mk('span',{text:label}),s]));return s;};
const check=(name,label,value,where)=>{const s=input(name,'checkbox','1',{checked:value});control[name]=s;where.append(mk('label',{class:'ns-check'},[s,document.createTextNode(label)]));return s;};
const button=(name,label,where,fn)=>{const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-action':name,text:label});where.append(b);b.onclick=()=>{try{const p=fn();if(p?.catch)p.catch(fail);}catch(e){fail(e);}};return b;};
const section=(label,open=false)=>{const d=mk('details',{class:'ns-controls'});d.open=open;const g=mk('div',{class:'ns-grid'});d.append(mk('summary',{text:label}),g);content.append(d);return g;};
const bar=mk('div',{class:'ns-bar'});content.append(bar);
const status=mk('p',{class:'ns-status zg-small',role:'status','aria-live':'polite'});content.append(status);
const sourceInfo=mk('p',{class:'zg-small zg-muted'});content.append(sourceInfo);
const values=()=>control.source?.value||'ame';
const v=k=>control[k]?.value;
const on=k=>!!control[k]?.checked;
const set=(k,x)=>{const a=control[k];if(!a)return;if(a.type==='checkbox')a.checked=!!x;else a.value=String(x);};
const cap=(k,d,lo,hi)=>{const x=C.number(v(k));return x===null?d:Math.max(lo,Math.min(hi,x));};
function state(kind,msg=''){host.dataset.studioState=kind;if(kind==='error')host.dataset.studioError=String(msg);else delete host.dataset.studioError;status.textContent=t({ready:45,loading:46,empty:47,error:48}[kind]??48)+(msg?' · '+msg:'');}
function fail(e){console.error('Nuclear Studio:',e);loading=false;dirty=true;prepared=[];scenes=[];selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('error',String(e?.message||e));}
function invalidate(){seq++;loading=false;dirty=true;prepared=[];scenes=[];selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('loading',words('Update required','需要更新'));}
function sourceLabel(){return control.source.selectedOptions[0]?.textContent||values();}
function formatD(d){
 if(!d)return '—';const notation=root.dataset.uncertaintyNotation||'plusminus',show=root.dataset.uncertaintyVisible!=='false';
 const F=window.ZGAMEPrecision?.formatDisplayPair;
 if(F){const a=d.rawV||String(d.v)+(d.estimated?'#':''),b=d.rawS&&d.s!==null?d.rawS:String(d.s??'?')+(d.sigmaEstimated?'#':'');return F([a,b],'?',{notation,show});}
 return C.uncertainty(d,notation,show);
}
select('source',t(0),[['ame','AME / NUBASE']], 'ame',bar);
button('refresh',t(1),bar,()=>changeSource(false));
button('reset-view',t(18),bar,()=>{camera={...defaults.camera};syncCamera();scheduleRender();});
button('reset-filters',t(19),bar,()=>{clearFilters();refresh();});
const local=section(t(36));const file=mk('input',{type:'file',accept:'.csv,.tsv,.txt','data-studio':'local-file'}),ta=mk('textarea',{rows:4,placeholder:'Z,N,value,sigma\n50,66,-91525.979,0.096','aria-label':t(36),'data-studio':'local-text'});local.append(file,ta,mk('small',{text:t(69)}));
file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(f.size>16000000)throw Error('Table exceeds 16 MB');ta.value=await f.text();}catch(e){fail(e);}};
button('apply-local',t(37),local,()=>{const d=C.importTable(ta.value,file.files?.[0]?.name||'Local table');localRaw=ta.value;localData={...d,edition:'local',availability:'local',precision:'source',note:words('Imported values only. Check units, state assignments and reported uncertainties.','仅使用导入值。请核验单位、核态及不确定度。')};control.source.value='local';changeSource(true);});
button('clear-local',words('Clear local Studio data','清除本工作台本地数据'),local,()=>{ta.value='';file.value='';localData=null;localRaw='';if(values()==='local'){set('source','ame');return changeSource(true);}});
const axes=section(words('Axes, colour and filters','坐标轴、颜色及筛选'),true);
const scaleItems=[['linear','Linear'],['log','log₁₀'],['symlog','Symmetric log (threshold = 1 axis unit)']];
for(const [i,n] of ['x','y','z'].entries()){select(n,t(2+i),[],'',axes);select(n+'scale',n.toUpperCase()+' · '+t(9),scaleItems,'linear',axes);num(n+'min',n.toUpperCase()+' '+t(10),'','','','any',axes);num(n+'max',n.toUpperCase()+' '+t(11),'','','','any',axes);}
select('colour',t(5),[],'',axes);select('sizecol',t(6),[['','—']],'',axes);
select('weight',words('Weight column for weighted-mean heatmap','加权平均热图的权重列'),[['','Unit weight']],'',axes);
axes.append(mk('small',{text:words('Only positive finite weights contribute. Invalid weights remain in the raw point count; aggregate uncertainty is not inferred.','仅正有限权重参与加权。无效权重保留在原始点计数中；不推断聚合不确定度。')}));
select('parity',t(67),[['all',t(12)],['ee',t(13)],['eo',t(14)],['oe',t(15)],['oo',t(16)]],'all',axes);
check('measured',t(17),false,axes);
const panelControls=section(t(41),true);
check('multi',t(41),false,panelControls);
check('common',words('Same complete-record cohort across panels','多个面板使用相同完整记录集'),true,panelControls);
for(let i=1;i<=3;i++)select('extra'+i,t(65)+' '+(i+1),[['','—']],'',panelControls);
select('active',t(40),[['0',t(65)+' 1']],'0',panelControls);
const style=section(words('Plot, projection and figure styles','绘图、投影及图形样式'),true);
const modes=[['scatter','3D / 2D scatter'],['lines','Chain lines + points'],['stems','3D stems'],['surface','Observed-grid surface'],['wireframe','Observed-grid wireframe'],['hist3d','3D count histogram'],['hist3d-stat',words('3D statistic bars','三维统计量柱图')],['lattice-bars',words('N/Z · 1×1 observable towers','N/Z · 1×1 物理量柱图')],['lattice-count',words('N/Z · 1×1 record counts','N/Z · 1×1 记录计数')],['lattice-tiles',words('N/Z · 1×1 colour tiles','N/Z · 1×1 颜色格图')],['lattice-stems',words('N/Z · 1×1 lollipop stems','N/Z · 1×1 针状图')],['heat-count','2D count heatmap'],['heat-mean','2D mean heatmap'],['heat-weighted','2D weighted-mean heatmap'],['heat-median','2D median heatmap'],['heat-min','2D minimum heatmap'],['heat-max','2D maximum heatmap'],['heat-std','2D sample standard deviation'],['hist1d','1D histogram']];
select('mode',t(7),modes,'scatter',style);
select('plane',t(8),[['3d','3D'],['xy','XY'],['xz','XZ'],['yz','YZ']],'3d',style);
const bars=section(words('Integer lattice and statistical heights','整数格点与统计高度'),true);
select('binGrid',words('Bin grid','分箱网格'),[['uniform',words('Continuous bins','连续分箱')],['unit',words('Exact integer unit bins','精确整数单元格')],['grouped',words('Grouped integer bins','分组整数分箱')]],'uniform',bars);
select('heightMetric',words('Height / cell colour statistic','高度／格点颜色统计量'),Object.entries(C.aggregateMetrics),'unique',bars);
select('heightOrigin',words('Bar origin','柱图基线'),[['zero',words('Zero (linear / symlog)','零点（线性／对称对数）')],['minimum',words('Minimum transformed height','变换后最小高度')]],'zero',bars);
select('barStyle',words('Tower style','柱体样式'),[['solid',words('Solid','实体')],['wire',words('Wireframe','线框')]],'solid',bars);
num('barWidth',words('Cell fill width (%)','格点填充宽度（%）'),88,20,100,1,bars);
num('barOpacity',words('Tower opacity','柱体透明度'),.82,.15,1,.05,bars);
check('topMarkers',words('Markers on cell caps / tiles','柱顶／格点标记'),true,bars);
bars.append(mk('small',{text:words('Exact N/Z cells are centred on integer coordinates (±0.5). Unique height leaves duplicate-coordinate bins unresolved; select another statistic explicitly. Count is not a physical observable. Log height uses a positive baseline.','整数核素格以整数坐标为中心（±0.5）。唯一值模式不合并同坐标记录；可明确选择其他统计量。计数不等于物理量。对数高度使用正基线。')}));
const projections=section(words('3D projection planes and offsets','三维投影面与偏移'),true);
for(const plane of ['xy','xz','yz'])check('proj-'+plane,plane.toUpperCase()+' '+words('projection','投影'),false,projections);
num('projectionGap',words('Plane offset (% of axis span)','投影面偏移（轴跨度百分比）'),12,0,50,1,projections);
select('projectionSide',words('Plane side','投影面方向'),[['lower',words('Lower','低端')],['upper',words('Upper','高端')]],'lower',projections);
select('projectionStyle',words('Projected markers','投影标记'),[['square',words('Squares','方块')],['dot',words('Dots','圆点')],['ring',words('Rings','空心圆')]],'square',projections);
num('projectionOpacity',words('Projection opacity','投影透明度'),.42,.1,.9,.05,projections);
check('projectionFrames',words('Show projection planes','显示投影面'),true,projections);
check('projectionLinks',words('Connect selected point to projections','连接选中点与投影'),false,projections);
projections.append(mk('small',{text:words('Projected markers are copies of selected data, not additional measurements. Turn Points off for projection-only scatter. Offset is in transformed-axis span.','投影标记为原数据的投影，不是新增测量。关闭数据点可仅显示投影散点。偏移按变换后轴跨度定义。')}));
select('histAxis',t(64),[['0','X'],['1','Y'],['2','Z']],'2',style);
select('palette',words('Colour palette','颜色方案'),Object.keys(C.palettes).map(k=>[k,k]),defaults.palette,style);
select('marker',t(61),['circle','square','triangle','diamond'].map(k=>[k,k]),defaults.marker,style);
select('group',words('Connect chains by','按核素链连接'),[['Z','Z (isotopes)'],['N','N (isotones)'],['A','A (isobars)']],'Z',style);
select('errorMode',t(63),[['none','Off'],['selected','Selected point'],['z','Z only'],['xyz','X / Y / Z']],'selected',style);
num('bins',t(33),24,2,80,1,style);num('size',t(30),3.8,1,14,.2,style);num('opacity',t(29),.85,.1,1,.05,style);num('line',t(31),1.3,.3,5,.1,style);num('font',t(32),12,9,24,1,style);
num('renderLimit',words('Max displayed points (exports retain all)','最大显示点数（导出保留全部）'),12000,100,50000,100,style);
check('legend',words('Show colour legend','显示颜色图例'),true,style);check('selectedLabel',words('Selected-point label','选中点标签'),true,style);check('points',t(24),true,style);check('grid',t(25),true,style);check('axes',t(26),true,style);check('connect',t(27),false,style);check('gaps',t(28),false,style);check('dark',t(62),false,style);
select('template',t(44),[['custom','Custom'],['single','Single column · 85 mm'],['double','Double column · 178 mm'],['presentation','Presentation · 16:9'],['poster','Poster']],'custom',style);
num('width',words('Figure export width (px)','导出图宽度（像素）'),2400,600,6000,100,style);
num('ratio',words('Figure width / height','图宽／高'),1.45,.8,3,.05,style);
num('padding',words('Plot margin (%)','绘图留白（%）'),11,3,25,1,style);
style.append(mk('small',{text:words('More margin leaves room around axes and labels; small screens use a minimum readable height. Exports keep the displayed geometry.','增加留白避免轴标重叠；小屏幕保留最小可读高度。导出使用当前布局。')}));
check('showSigma',t(42),true,style);select('notation',t(43),[['plusminus','±'],['parentheses','( )']],'plusminus',style);
button('reset-style',t(20),style,()=>{resetStyle();scheduleRender();});
const overlay=section(t(66));
const overlayKeys=[['magic','Magic Z/N'],['isomer','Isomer records'],['r','r-process'],['rp','rp-process'],['sn','Sₙ boundary'],['s2n','S₂ₙ boundary'],['sp','Sₚ boundary'],['s2p','S₂ₚ boundary']];
for(const [k,n] of overlayKeys)check('ov-'+k,n,false,overlay);
overlay.append(mk('small',{text:words('Boundaries require an actual neighbouring sign change; missing values are gaps. Process paths are the existing chart reference paths, not new network predictions.','边界须有相邻点符号变化；缺失值保留间断。过程路径来自现有核素图，并非新的反应网络计算。')}));
const cameraControls=section(words('Rotation, pan and zoom','旋转、平移及缩放'));
num('az',t(53),38,-180,180,1,cameraControls);num('el',t(54),26,-85,85,1,cameraControls);num('zoom',t(55),1,.25,5,.05,cameraControls);
num('panX',words('Horizontal pan (px)','水平平移（px）'),0,-2000,2000,1,cameraControls);num('panY',words('Vertical pan (px)','垂直平移（px）'),0,-2000,2000,1,cameraControls);
select('gesture',words('One-finger drag','单指拖动'),[['rotate',words('Rotate in 3D / pan in 2D','三维旋转／二维平移')],['pan',words('Pan only','仅平移')]],'rotate',cameraControls);
const quick=mk('div',{class:'nc-touch-toolbar ns-camera-toolbar','aria-label':words('Plot navigation','绘图导航')});content.append(quick);
const plotHost=mk('div',{class:'ns-panels','data-studio-panels':''});content.append(plotHost);
const detail=mk('div',{class:'ns-detail','data-studio-detail':'','aria-live':'polite'});content.append(detail);
const detailBar=mk('div',{class:'ns-bar'});content.append(detailBar);
const openCard=button('open-card',t(35),detailBar,()=>{if(selected&&api.select(selected.row))root.querySelector('.nc-card')?.scrollIntoView({block:'start'});});openCard.disabled=true;
const exportBar=section(t(40),true);
const formats=['csv','txt','xlsx','png','svg','pdf'];
for(const f of formats)button(f,'↓ '+f.toUpperCase(),exportBar,()=>exportPanel(f));
button('bins-csv',t(52),exportBar,()=>exportBins());
button('save-settings',t(38),exportBar,()=>saveSettings());
const settingsFile=mk('input',{type:'file',accept:'.txt,.tsv','data-studio':'settings-file','aria-label':t(39)});exportBar.append(settingsFile);
button('load-settings',t(39),exportBar,()=>settingsFile.click());
settingsFile.onchange=async()=>{try{const f=settingsFile.files?.[0];if(!f)return;if(f.size>16000000)throw Error('Settings file too large');await restoreSettings(await f.text());}catch(e){fail(e);}finally{settingsFile.value='';}};

const diff=section(words('Uncertainty & covariance difference calculator','不确定度与协方差差值计算器'));
num('diffA','x','', '', '', 'any',diff);num('diffSA','σ(x)','',0,'','any',diff);
num('diffB','y','', '', '', 'any',diff);num('diffSB','σ(y)','',0,'','any',diff);
num('diffRho','ρ(x,y) (−1 … 1)','',-1,1,'any',diff);
diff.append(mk('small',{text:words('Use the same physical quantity and units. Blank correlation means unknown covariance. No automatic significance for AME/NuDat or cross-edition differences.','须使用同一物理量及单位。相关系数留空表示协方差未知。AME/NuDat 或不同评价版本的差值不自动计算显著性。')}));
const diffResult=mk('p',{'data-studio-difference':'',class:'zg-small',role:'status'});diff.append(diffResult);
const calcDifference=()=>{const q=C.difference(...['diffA','diffSA','diffB','diffSB','diffRho'].map(k=>C.number(v(k))));diffResult.textContent=q?'Δ = '+formatD(C.datum(q.value,q.sigma))+' · '+q.basis+(q.significance===null?'':' · Δ/σ = '+q.significance.toPrecision(6)):'—';};
for(const k of ['diffA','diffSA','diffB','diffSB','diffRho'])control[k].oninput=calcDifference;
button('difference-calculate',words('Calculate difference','计算差值'),diff,calcDifference);

const reset=section(words('Independent existing chart resets','独立重置原核素图控件'));
button('reset-chart',t(56),reset,()=>api.reset('chart'));button('reset-chain',t(57),reset,()=>api.reset('plot'));button('reset-chart-filters',t(19),reset,()=>api.reset('filters'));
button('clear-my-data',t(58),reset,()=>{api.reset('import');if(values()==='mine'||values()==='chain'||values()==='residual')changeSource(true);});
function syncCamera(){for(const k of ['az','el','zoom','panX','panY'])set(k,Number(camera[k].toFixed(3)));}
function clearFilters(){for(const k of ['xmin','xmax','ymin','ymax','zmin','zmax'])set(k,'');set('parity','all');set('measured',false);}
function resetStyle(){root.zgSetUncertaintyDisplay?.(true,'plusminus');for(const k of ['mode','plane','palette','marker','size','opacity','line','font','bins','renderLimit'])set(k,defaults[k]);for(const k of ['points','grid','axes','legend','selectedLabel'])set(k,true);for(const k of ['connect','gaps','dark'])set(k,false);set('template','custom');set('width',2400);set('ratio',1.45);set('padding',11);set('binGrid','uniform');set('heightMetric','unique');set('heightOrigin','zero');set('barStyle','solid');set('barWidth',88);set('barOpacity',.82);set('topMarkers',true);set('projectionGap',12);set('projectionSide','lower');set('projectionStyle','square');set('projectionOpacity',.42);set('projectionFrames',true);set('projectionLinks',false);for(const p of ['xy','xz','yz'])set('proj-'+p,false);set('gesture','rotate');syncGesture();set('histAxis',2);set('errorMode','selected');set('group','Z');camera={...defaults.camera};syncCamera();}
function selections(){return [v('x'),v('y'),v('z')];}
function enabledExtras(){return on('multi')?[v('extra1'),v('extra2'),v('extra3')].filter(k=>k&&k!==v('z')):[];}
function allKeys(){return [...new Set(selections().concat(enabledExtras(),v('colour'),v('sizecol'),v('weight')).filter(Boolean))];}
function activeOverlays(){return overlayKeys.map(x=>x[0]).filter(k=>on('ov-'+k));}
function cols(){return dataset?.columns||[];}
function col(k){return cols().find(c=>c.key===k)||{key:k,label:k,unit:''};}
function label(k){const c=col(k);return c.label+(c.unit?' ['+c.unit+']':'');}
function populateColumns(columns,resetAxes=false){
 const choices=columns.map(c=>[c.key,c.label+(c.unit?' ['+c.unit+']':'')]);
 if(!choices.length)throw Error('No columns available');
 const previous=Object.fromEntries(['x','y','z','colour','sizecol','weight','extra1','extra2','extra3'].map(k=>[k,v(k)]));
 const has=k=>choices.some(x=>x[0]===k);
 const defX=has('N')?'N':columns[0].key,defY=has('Z')?'Z':columns[Math.min(1,columns.length-1)].key;
 const defZ=has('delta')?'delta':has('me')?'me':has('ex')?'ex':has('value')?'value':columns[Math.min(2,columns.length-1)].key;
 for(const [k,d] of [['x',defX],['y',defY],['z',defZ]])opts(control[k],choices,!resetAxes&&has(previous[k])?previous[k]:d);
 opts(control.colour,[['','Same as panel Z'],...choices],!resetAxes&&has(previous.colour)?previous.colour:'');
 opts(control.sizecol,[['','Fixed size'],...choices],!resetAxes&&has(previous.sizecol)?previous.sizecol:'');
 opts(control.weight,[['','Unit weight'],...choices],!resetAxes&&has(previous.weight)?previous.weight:'');
 for(let i=1;i<=3;i++)opts(control['extra'+i],[['','—'],...choices],!resetAxes&&has(previous['extra'+i])?previous['extra'+i]:'');
 if(resetAxes){clearFilters();for(const k of ['xscale','yscale','zscale'])set(k,'linear');}
}
// Compare only unambiguous ground-state mass-derived observables, with explicit units.
const comparisonQuantities={
 'NuDat3_ground_state_mass_excess.csv':'me',
 'NuDat3_binding_energy_per_nucleon.csv':'bea',
 'NuDat3_neutron_separation_energy.csv':'sn',
 'NuDat3_two_neutron_separation_energy.csv':'s2n',
 'NuDat3_proton_separation_energy.csv':'sp',
 'NuDat3_two_proton_separation_energy.csv':'s2p',
 'NuDat3_Q_beta_minus.csv':'qbm',
 'NuDat3_Q_electron_capture.csv':'qec',
 'NuDat3_Q_alpha.csv':'qa',
 'NuDat3_Q_double_beta_minus.csv':'q2bm',
 'NuDat3_Q_double_EC.csv':'q2ec'
};
function publicExampleMeta(p){
 const name=String(p.filename||'');
 if(name==='JYFLTRAP_2021_2026_mass_excess.csv')return {...p,label:'JYFLTRAP 2021–2026 · mass excess',source:'',note:'Selected measurement compilation; provisional entries and unresolved nuclear states are identified. Not an evaluated mass table.'};
 if(name==='JYFLTRAP_2021_2026_scope.csv')return {...p,source:'',note:'Measurement coverage and reported state-resolution flags. A coverage flag is not a mass value.'};
 return p;
}
async function loadExample(id){
 const p=exampleMap.get(id);if(!p)throw Error('Unknown example');
 const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)throw Error('Example data unavailable');
 if(!/^[A-Za-z0-9_]+\.csv$/.test(p.filename))throw Error('Invalid example filename');
 const url=new URL(p.filename,new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error('Example outside this website');
 const response=await fetch(url);if(!response.ok)throw Error('Example HTTP '+response.status);
 let d=C.importTable(await response.text(),p.label),note=p.note||'';
 const refKey=comparisonQuantities[p.filename],obs=d.columns.find(c=>c.label.toLowerCase()==='value');
 if(refKey&&obs&&['keV','keV/nucleon'].includes(obs.unit)){
  try{
   const descriptor=api.columns('ame').find(c=>c.key===refKey),expected=obs.unit==='keV/nucleon'?'MeV/nucleon':'MeV';
   if(descriptor?.unit===expected){
    const ref=await api.read('ame',[refKey]);
    if(refKey==='me'||ref.availability==='ready'){
     d=C.joinReference(d,ref,obs.key,refKey,1000,ref.edition+' '+descriptor.label);
     note+=' · Cross-source covariance unavailable; combined uncertainty is not assigned.';
    }else note+=' · Evaluated reactions are still loading or unavailable; comparison not generated. Refresh after hydration.';
   }
  }catch(e){note+=' · Reference comparison unavailable.';}
 }
 return {...d,edition:'snapshot',availability:'source snapshot',precision:'source',note,reference:p.source||''};
}

const comparisonSpec={
 'NuDat3_ground_state_mass_excess.csv':['me','keV',1000],
 'NuDat3_binding_energy_per_nucleon.csv':['bea','keV/nucleon',1000],
 'NuDat3_neutron_separation_energy.csv':['sn','keV',1000],
 'NuDat3_two_neutron_separation_energy.csv':['s2n','keV',1000],
 'NuDat3_proton_separation_energy.csv':['sp','keV',1000],
 'NuDat3_two_proton_separation_energy.csv':['s2p','keV',1000],
 'NuDat3_Q_beta_minus.csv':['qbm','keV',1000],
 'NuDat3_Q_electron_capture.csv':['qec','keV',1000],
 'NuDat3_Q_alpha.csv':['qa','keV',1000],
 'NuDat3_Q_double_beta_minus.csv':['q2bm','keV',1000],
 'NuDat3_Q_double_EC.csv':['q2ec','keV',1000],
 'JYFLTRAP_2021_2026_mass_excess.csv':['me','keV',1000],
 'JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv':['me','keV',1000]
};
async function loadComparison(id){
 const name=id.slice('compare:'.length),spec=comparisonSpec[name],p=exampleMap.get('example:'+name);
 if(!spec||!p)throw Error('Comparison source unavailable');
 const [k,unit,factor]=spec,external=await loadExample('example:'+name);
 const col=external.columns.find(c=>(c.label==='value'||c.label==='value ['+unit+']')&&c.unit===unit);
 if(!col)throw Error('Comparison units or value column do not match the reviewed mapping: '+unit);
 const ref=await api.read('ame',['Z','N','A',k],[]);
 if(k!=='me'&&ref.availability!=='ready')throw Error('Wait for the evaluated reaction table, then refresh this comparison');
 const referenceColumn=ref.columns.find(c=>c.key===k);
 if(!referenceColumn||referenceColumn.unit!==(unit==='keV/nucleon'?'MeV/nucleon':'MeV'))throw Error('Reference quantity unit mismatch');
 const edition=ref.edition,joined=C.compareRows(ref.rows,external.rows,{referenceKey:k,externalKey:col.key,referenceFactor:factor,edition,externalLabel:p.label,unit,allowCoordinate:name.startsWith('NuDat3_')});
 return {...joined,source:id,edition,precision:'full source values',availability:'matched ground-state coordinates',note:'External − reference. Cross-source covariance unavailable; marginal uncertainties remain separate.'+(name.startsWith('JYFLTRAP_2021_2026')?' Selected measurement compilation includes provisional entries.':''),reference:p.source||''};
}

async function changeSource(resetAxes=true){
 const token=++seq,id=values();loading=true;host.dataset.studioPhase='source';state('loading',sourceLabel());selected=null;selectedBin=null;prepared=[];scenes=[];plotHost.replaceChildren();
 try{
  if(id==='local'){if(!localData)throw Error('Apply a local table first');dataset=localData;}
  else if(id.startsWith('example:')||id.startsWith('compare:')){const d=await (id.startsWith('compare:')?loadComparison(id):loadExample(id));if(token!==seq)return;dataset=d;}
  else dataset={columns:api.columns(id),rows:[],source:id};
  if(token!==seq)return;
  dataset={...dataset,selectionId:id};populateColumns(dataset.columns,resetAxes);loading=false;await refresh();
 }catch(e){if(token===seq)fail(e);}
}
async function refresh(){
 if(!ready||!dataset||loading)return;
 const token=++seq,id=values(),keys=allKeys();if(!keys.length)return;loading=true;host.dataset.studioPhase='read';state('loading',sourceLabel());
 try{
  if(id!=='local'&&!id.startsWith('example:')&&!id.startsWith('compare:')){const d=await api.read(id,keys,activeOverlays());if(token!==seq)return;dataset={...d,selectionId:id};}
  if(token!==seq)return;
  host.dataset.studioPhase='prepare';
   const limits=['x','y','z'].map(k=>[C.number(v(k+'min')),C.number(v(k+'max'))]);
  if(limits.some(([a,b])=>a!==null&&b!==null&&a>b))throw Error('Minimum must not exceed maximum');
  const scale=['xscale','yscale','zscale'].map(v),zkeys=[v('z'),...new Set(enabledExtras())];
  const gate=root.zgGetCoordinateGate?.(),sourceRows=dataset.rows;
  const gatedRows=gate?.enabled?sourceRows.filter(r=>window.ZGChainPlot.inCoordinateGate(gate,r.Z,r.N)):sourceRows;
  const gateExcluded=sourceRows.length-gatedRows.length;
  prepared=zkeys.map(z=>{const keys=[v('x'),v('y'),z],colourKey=v('colour')||z,p=C.prepare(gatedRows,{keys,scales:scale,limits:z===v('z')?limits:[limits[0],limits[1],[]],parity:v('parity'),measured:on('measured'),colourKey});if(gate?.enabled){p.total=sourceRows.length;p.excluded.coordinateGate=gateExcluded;}return {keys,scales:scale,colourKey,prep:p};});
  if(on('common')&&prepared.length>1){for(const q of prepared){q.preCommonCount=q.prep.points.length;q.sourceCount=q.prep.total;}const cohort=new Set(prepared[0].prep.points.map(p=>p.row));for(const q of prepared.slice(1)){const keep=new Set(q.prep.points.map(p=>p.row));for(const row of cohort)if(!keep.has(row))cohort.delete(row);}for(const q of prepared){const before=q.prep;const shared=C.prepare(gatedRows.filter(row=>cohort.has(row)),{keys:q.keys,scales:scale,colourKey:q.colourKey});shared.total=before.total;shared.excluded={...before.excluded,cohort:before.points.length-shared.points.length};q.prep=shared;}}
  const old=Number(v('active'))||0;opts(control.active,prepared.map((p,i)=>[String(i),t(65)+' '+(i+1)+' · '+col(p.keys[2]).label]),String(Math.min(old,prepared.length-1)));active=Number(v('active'))||0;
  selected=null;selectedBin=null;dirty=false;loading=false;sourceInfo.textContent=[t(68)+': '+sourceLabel(),dataset.edition,dataset.precision||'full',dataset.availability,dataset.note,dataset.reference].filter(Boolean).join(' · ');
  rebuildPanels();render();showDetail();
 }catch(e){if(token===seq)fail(e);}
}
function requestRefresh(){if(!ready||!dataset||dataset.selectionId!==values())return;seq++;loading=false;refresh();}
function styleOptions(panel,index){
 const keys=panel.keys,labels=keys.map(k=>col(k).label),units=keys.map(k=>col(k).unit);
 return {camera:{...camera},mode:v('mode'),plane:v('plane'),scales:panel.scales,labels,units,palette:v('palette'),marker:v('marker'),opacity:cap('opacity',.85,.1,1),size:cap('size',3.8,1,14),line:cap('line',1.3,.3,5),font:cap('font',12,9,24),padding:cap('padding',11,3,25),binGrid:v('binGrid'),heightMetric:v('heightMetric'),heightOrigin:v('heightOrigin'),barStyle:v('barStyle'),barWidth:cap('barWidth',88,20,100),barOpacity:cap('barOpacity',.82,.15,1),topMarkers:on('topMarkers'),projectionPlanes:['xy','xz','yz'].filter(k=>on('proj-'+k)),projectionGap:cap('projectionGap',12,0,50),projectionSide:v('projectionSide'),projectionStyle:v('projectionStyle'),projectionOpacity:cap('projectionOpacity',.42,.1,.9),projectionFrames:on('projectionFrames'),projectionLinks:on('projectionLinks'),selectedBin:index===active&&selectedBin?selectedBin.i+','+selectedBin.j:null,bins:cap('bins',24,2,80),histAxis:Number(v('histAxis')),renderLimit:cap('renderLimit',12000,100,50000),group:v('group'),weightKey:v('weight'),errorMode:v('errorMode'),axes:on('axes'),grid:on('grid'),points:on('points'),legend:on('legend'),labelsVisible:on('selectedLabel'),connect:on('connect'),adjacent:!on('gaps'),dark:on('dark'),sizeKey:v('sizecol'),sizeDomain:v('sizecol')?C.extent(panel.prep.points.map(p=>C.field(p.row,v('sizecol'))?.v)):null,selected:index===active?selected?.row.id:null,overlayKeys:activeOverlays(),title:labels.join(' / ')+' · '+sourceLabel(),colourLabel:label(panel.colourKey),emptyText:t(23),countLabel:t(21),meanLabel:t(22)};
}
function rebuildPanels(){
 plotHost.replaceChildren();
 prepared.forEach((p,i)=>{
  const panel=mk('div',{class:'ns-panel'}),title=mk('div',{class:'ns-panel-title',text:t(65)+' '+(i+1)+' · '+label(p.keys[2])}),canvas=mk('canvas',{width:960,height:560,tabindex:'0','aria-label':t(65)+' '+(i+1)+' '+label(p.keys[2]),'data-studio-canvas':i});
  panel.append(title,canvas,mk('p',{class:'ns-panel-note zg-small','data-studio-note':i}));plotHost.append(panel);
  attachPointer(canvas,i);
 });
}
function render(){
 if(!prepared.length||dirty||loading)return;
 host.dataset.studioPhase='render';
 const n=prepared.length;plotHost.classList.toggle('ns-multi',n>1);
 scenes=prepared.map((p,i)=>{
  const canvas=plotHost.querySelector('[data-studio-canvas="'+i+'"]'),w=Math.max(300,Math.round(canvas.getBoundingClientRect().width)||960),h=Math.max(440,Math.ceil(240+13*cap('font',12,9,24)),Math.round(w/cap('ratio',1.45,.8,3))),scale=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);canvas.style.aspectRatio=w+' / '+h;
  const scene=R.build(p.prep,styleOptions(p,i),w,h);R.canvas(scene,canvas.getContext('2d'),scale);
  const u=p.prep.points.filter(p=>p.ds.some(d=>d.s===null)).length,e=p.prep.points.filter(p=>p.ds.some(d=>d.estimated||d.sigmaEstimated)).length;
  plotHost.querySelector('[data-studio-note="'+i+'"]').textContent=t(49)+': '+p.prep.points.length+'/'+p.prep.total+' · '+t(50)+': '+u+' · '+t(51)+': '+e+' · '+words('Not in selection','未纳入选择')+': '+Math.max(0,p.prep.total-p.prep.points.length)+(p.preCommonCount!=null?' · Common cohort '+p.prep.points.length+' of '+p.preCommonCount+' eligible / '+p.sourceCount+' source rows':'')+' · '+scene.note;
  canvas.dataset.projectionCounts=JSON.stringify(scene.projectionCounts||{});canvas.dataset.binGrid=scene.binGrid||'';canvas.dataset.heightMetric=scene.heightMetric||'';canvas.dataset.heightBaseline=String(scene.heightBaseline??'');canvas.dataset.plotFrame=JSON.stringify(scene.layout?.frame||null);canvas.dataset.plotTextBoxes=JSON.stringify(scene.textBoxes);canvas.dataset.suppressedLabels=String(scene.suppressedLabels);canvas.dataset.plotMargin=String(styleOptions(p,i).padding);canvas.dataset.points=String(p.prep.points.length);canvas.dataset.rendered=String(scene.rendered);canvas.dataset.bins=String(scene.bins.length);canvas.dataset.errorBars=String(scene.errorBars);
  return scene;
 });
 const p=prepared[active]?.prep,s=scenes[active];
 host.dataset.studioPoints=String(p?.points.length||0);host.dataset.studioRendered=String(s?.rendered||0);host.dataset.studioBins=String(s?.bins.length||0);host.dataset.studioPanels=String(prepared.length);host.dataset.studioMode=v('mode');host.dataset.studioPlane=v('plane');
 host.dataset.studioGate=root.dataset.nzGate||'';
 host.dataset.studioPhase='complete';host.dataset.studioRevision=String(Number(host.dataset.studioRevision||0)+1);
  state(p?.points.length&&s?.rendered?'ready':'empty',t(49)+': '+(p?.points.length||0)+' / '+(p?.total||0)+(!s?.rendered&&s?.note?' · '+s.note:''));
}
function scheduleRender(){cancelAnimationFrame(renderFrame);renderFrame=requestAnimationFrame(()=>{renderFrame=0;try{render();}catch(e){fail(e);}});}
function showDetail(){
 detail.replaceChildren(mk('strong',{text:t(34)}));
 if(selected){
  detail.append(mk('p',{text:selected.row.label+(selected.row.state?' ['+selected.row.state+']':'')+' · '+selected.row.source+(selected.row.reference?' · '+selected.row.reference:'')}));
  if(selected.row.publication_status)detail.append(mk('p',{text:selected.row.publication_status==='provisional_compilation'?words('Provisional compilation; consult the cited publication.','暂定汇编值；请查阅原文。'):words('Published table','已发表表格')}));
  if(selected.row.assignment_status)detail.append(mk('p',{text:words('State assignment: ','核态归属：')+selected.row.assignment_status}));
  const p=prepared[active];if(p)for(const [i,k] of p.keys.entries()){const d=selected.ds[i];detail.append(mk('p',{text:label(k)+': '+formatD(d)+(d?.basis?' · '+d.basis:'')}));}
  openCard.disabled=!Number.isInteger(selected.row.Z)||!Number.isInteger(selected.row.N);
 }else if(selectedBin){
  const b=selectedBin,metric=b.height_metric||b.colour_metric,raw=b.height_value??b.colour_value??null;
  if(metric)detail.append(mk('p',{text:(C.aggregateMetrics[metric]||metric)+': '+(raw===null?'—':String(raw))+(b.height_unit?' '+b.height_unit:'')}));
  if(metric==='unique'&&raw!==null){detail.append(mk('p',{text:formatD({v:raw,s:b.height_sigma??b.unique_sigma??null,estimated:!!b.unique_value_extrapolated,sigmaEstimated:!!b.unique_sigma_extrapolated,basis:b.unique_uncertainty_basis})}));}
  for(const k of ['count','weightCount','x0Raw','x1Raw','y0Raw','y1Raw','loRaw','hiRaw','mean','median','min','max','std','weightedMean','height_status','colour_status','unique_state','unique_source','unique_reference','unique_publication_status','unique_assignment_status']){
   const x=b[k];if(x!==undefined)detail.append(mk('p',{text:k+': '+(x===null?'—':String(x))}));
  }
  openCard.disabled=true;
 }else{detail.append(mk('p',{text:words('Select a point or occupied bin.','请选择数据点或非空分箱。')}));openCard.disabled=true;}
}
function selectPick(canvas,i,e){const scene=scenes[i];if(!scene)return;const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*scene.width/b.width,y=(e.clientY-b.top)*scene.height/b.height,p=C.nearest(scene.picks,x,y,18);
 active=i;set('active',i);selected=p?.point||null;selectedBin=p?.bin||null;showDetail();scheduleRender();}

function updateCamera(){camera.panX=Math.max(-2000,Math.min(2000,camera.panX));camera.panY=Math.max(-2000,Math.min(2000,camera.panY));syncCamera();scheduleRender();}
function rotateMode(){return v('gesture')!=='pan'&&(['hist3d','hist3d-stat','lattice-bars','lattice-count','lattice-stems'].includes(v('mode'))||v('plane')==='3d'&&!v('mode').startsWith('heat-')&&!['hist1d','lattice-tiles'].includes(v('mode')));}
function cameraStep(k,forcePan=false){
 if(k==='home'||k==='g'){camera={...defaults.camera};updateCamera();return;}
 if(k==='+'||k==='=')camera.zoom=Math.min(5,camera.zoom*1.2);
 else if(k==='-')camera.zoom=Math.max(.25,camera.zoom/1.2);
 else if(k.startsWith('arrow')){
  const dx=k==='arrowleft'?-1:k==='arrowright'?1:0,dy=k==='arrowup'?-1:k==='arrowdown'?1:0;
  if(rotateMode()&&!forcePan){camera.az=((camera.az+dx*8+540)%360)-180;camera.el=Math.max(-85,Math.min(85,camera.el-dy*8));}
  else {camera.panX+=dx*24;camera.panY+=dy*24;}
 }
 updateCamera();
}
const W=window.ZGChartWorkspace,ml=W?.mobileLabels(lang)||['Keyboard / shortcuts','','Go','Close','','Pan / rotate / zoom','','','3D Studio shortcuts'];
const choose=(k,x)=>{set(k,x);if(k==='mode')control.mode.onchange();else scheduleRender();};
const studioCommands=[
 {key:'+',id:'zoom-in',label:t(55)+' +',run:()=>cameraStep('+')},{key:'-',id:'zoom-out',label:t(55)+' −',run:()=>cameraStep('-')},
 {key:'g',aliases:['home'],id:'fit',label:t(18),run:()=>cameraStep('home')},
 ...[['arrowleft','←'],['arrowright','→'],['arrowup','↑'],['arrowdown','↓']].map(([key,glyph])=>({key,id:key,label:ml[5]+' '+glyph,run:()=>cameraStep(key)})),
 ...[['arrowleft','←'],['arrowright','→'],['arrowup','↑'],['arrowdown','↓']].map(([key,glyph])=>({key:'shift+'+key,id:'pan-'+key,label:words('Pan ','平移 ')+glyph,run:()=>cameraStep(key,true)})),
 {key:'p',id:'gesture',label:words('Toggle rotate / pan','切换旋转／平移'),run:()=>{set('gesture',v('gesture')==='pan'?'rotate':'pan');syncGesture();}},
 {key:'3',id:'3d',label:'3D',run:()=>choose('plane','3d')},{key:'x',id:'xy',label:'XY',run:()=>choose('plane','xy')},{key:'y',id:'xz',label:'XZ',run:()=>choose('plane','xz')},{key:'z',id:'yz',label:'YZ',run:()=>choose('plane','yz')},
 {key:'s',id:'scatter',label:words('Scatter','散点图'),run:()=>choose('mode','scatter')},{key:'l',id:'lines',label:words('Chain lines','核素链线'),run:()=>choose('mode','lines')},
 {key:'h',id:'histogram',label:'3D '+words('histogram','直方图'),run:()=>choose('mode','hist3d')},{key:'t',id:'towers',label:words('N/Z observable towers','N/Z 物理量柱图'),run:()=>choose('mode','lattice-bars')},{key:'shift+t',id:'tiles',label:words('N/Z tiles','N/Z 格点颜色图'),run:()=>choose('mode','lattice-tiles')},{key:'j',id:'projections',label:words('Toggle XY/XZ/YZ projections','切换三个投影面'),run:()=>{const show=!['xy','xz','yz'].every(k=>on('proj-'+k));for(const k of ['xy','xz','yz'])set('proj-'+k,show);scheduleRender();}},{key:'m',id:'heatmap',label:words('Mean heatmap','均值热图'),run:()=>{set('mode','heat-mean');if(v('plane')==='3d')set('plane','xy');scheduleRender();}},
 {key:'a',id:'axes',label:t(26),run:()=>choose('axes',!on('axes'))},{key:'b',id:'grid',label:t(25),run:()=>choose('grid',!on('grid'))},
 {key:'c',id:'legend',label:words('Colour legend','颜色图例'),run:()=>choose('legend',!on('legend'))},
 {key:'e',id:'error-bars',label:t(63),run:()=>choose('errorMode',v('errorMode')==='none'?'selected':'none')},
 {key:'u',id:'uncertainty',label:t(42),run:()=>root.zgSetUncertaintyDisplay?.(root.dataset.uncertaintyVisible==='false',root.dataset.uncertaintyNotation||'plusminus')},
 {key:'v',id:'notation',label:'± / ( )',run:()=>root.zgSetUncertaintyDisplay?.(root.dataset.uncertaintyVisible!=='false',root.dataset.uncertaintyNotation==='plusminus'?'parentheses':'plusminus')},
 {key:'shift+p',id:'png',label:'PNG',run:()=>exportPanel('png')},{key:'shift+c',id:'csv',label:'CSV',run:()=>exportPanel('csv')}
];
const studioMenu=W?.makeShortcutMenu(document,root,'studio',ml[8],studioCommands);
const keyboard=button('keyboard',ml[0],quick,()=>studioMenu?.open());keyboard.dataset.plotShortcuts='studio';
for(const [key,glyph,id] of [['+','＋','zoom-in'],['-','−','zoom-out'],['arrowleft','←','pan-left'],['arrowright','→','pan-right'],['arrowup','↑','pan-up'],['arrowdown','↓','pan-down']]){
 const b=button(id,glyph,quick,()=>cameraStep(key,key.startsWith('arrow')));b.setAttribute('aria-label',key.startsWith('arrow')?words('Pan ','平移 ')+glyph:t(55)+' '+glyph);
}
button('quick-fit',t(18),quick,()=>cameraStep('home'));
const gestureButton=button('gesture',words('Rotate / pan','旋转／平移'),quick,()=>{set('gesture',v('gesture')==='pan'?'rotate':'pan');syncGesture();});
function syncGesture(){gestureButton.setAttribute('aria-pressed',String(v('gesture')==='pan'));gestureButton.textContent=v('gesture')==='pan'?words('Drag: pan','拖动：平移'):words('Drag: rotate / pan','拖动：旋转／平移');}
control.gesture.onchange=syncGesture;syncGesture();
function attachPointer(canvas,i){
 const pointers=new Map();let drag=null,pinch=null,wasMulti=false;
 W?.bindShortcutSurface(canvas,()=>{active=i;set('active',i);studioMenu?.open();});
 const pos=e=>({x:e.clientX,y:e.clientY}),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),dist=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 canvas.addEventListener('pointerdown',e=>{
  if(e.button>0||pointers.size>=2)return;
  const p=pos(e);pointers.set(e.pointerId,p);canvas.setPointerCapture?.(e.pointerId);
  if(pointers.size===1){drag={start:p,last:p,moved:false};pinch=null;wasMulti=false;}
  else{const [a,b]=[...pointers.values()];pinch={centre:mid(a,b),distance:dist(a,b),camera:{...camera}};wasMulti=true;}
 });
 canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)||!drag)return;const p=pos(e);pointers.set(e.pointerId,p);
  if(pointers.size===2&&pinch){const [a,b]=[...pointers.values()],m=mid(a,b);camera.zoom=Math.max(.25,Math.min(5,pinch.camera.zoom*dist(a,b)/pinch.distance));camera.panX=pinch.camera.panX+m.x-pinch.centre.x;camera.panY=pinch.camera.panY+m.y-pinch.centre.y;drag.moved=true;updateCamera();return;}
  if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>4)drag.moved=true;if(!drag.moved)return;
  const dx=p.x-drag.last.x,dy=p.y-drag.last.y;drag.last=p;
  if(rotateMode()&&!e.shiftKey){camera.az=((camera.az+dx*.5+540)%360)-180;camera.el=Math.max(-85,Math.min(85,camera.el-dy*.5));}else{camera.panX+=dx;camera.panY+=dy;}updateCamera();
 });
 function finish(e,cancel=false){if(!pointers.has(e.pointerId))return;const tap=!cancel&&!e.zgShortcutTap&&!wasMulti&&pointers.size===1&&drag&&!drag.moved;pointers.delete(e.pointerId);pinch=null;if(pointers.size){const a=[...pointers.values()][0];drag={start:a,last:a,moved:true};}else{drag=null;if(tap)selectPick(canvas,i,e);}}
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));
 canvas.addEventListener('wheel',e=>{e.preventDefault();camera.zoom=Math.max(.25,Math.min(5,camera.zoom*Math.exp(-e.deltaY*.001)));updateCamera();},{passive:false});
 canvas.addEventListener('keydown',e=>{const k=W?.keyOf(e);if(!k)return;if(k==='/'||k==='?'){e.preventDefault();active=i;set('active',i);studioMenu?.open();return;}const c=studioCommands.find(x=>x.key===k||x.aliases?.includes(k));if(c){e.preventDefault();if(!e.repeat||k.includes('arrow')||k==='+'||k==='-')c.run();}});

}
function save(blob,name){window.zgExport.save(blob,'nuclide-studio-'+name);}
function exportedScene(){if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;render();}const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');const w=cap('width',2400,600,6000);const base=scenes[active];if(!base)throw Error('No visible figure');return {scene:base,w,h:Math.round(w*base.height/base.width)};}
function exportPanel(format){
 const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');const keys=p.keys.map(k=>col(k).label),units=p.keys.map(k=>col(k).unit),suffix='panel-'+(active+1);
 const descriptor=k=>k?{key:k,label:col(k).label,unit:col(k).unit}:null;
 const context={panel:active+1,colour:descriptor(p.colourKey),weight:descriptor(v('weight')),marker_size:descriptor(v('sizecol'))};
 if(format==='csv'||format==='txt'){save(new Blob([C.exportPoints(p.prep,keys,units,p.scales,format==='csv'?',':'\t',context)],{type:'text/plain;charset=utf-8'}),suffix+'.'+format);return;}
 if(format==='xlsx'){save(new Blob([C.xlsx(C.exportRows(p.prep,keys,units,p.scales,context))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),suffix+'.xlsx');return;}
 const {scene,w,h}=exportedScene();
 if(format==='svg'){save(new Blob([R.svg(scene,w)],{type:'image/svg+xml;charset=utf-8'}),suffix+'.svg');return;}
 const canvas=document.createElement('canvas'),scale=w/scene.width;canvas.width=Math.round(scene.width*scale);canvas.height=Math.round(scene.height*scale);R.canvas(scene,canvas.getContext('2d'),scale);
 if(format==='pdf'){window.zgExport.pdf(canvas,'nuclide-studio-'+suffix);return;}
 canvas.toBlob(b=>{if(!b)fail(Error('PNG export failed'));else save(b,suffix+'.png');},'image/png');
}
function exportBins(){if(dirty||loading)throw Error('No prepared panel');if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;render();}const bins=scenes[active]?.bins;if(!bins?.length)throw Error('Choose a histogram or heatmap');const keys=prepared[active].keys,head=[...new Set(bins.flatMap(b=>Object.keys(b)).filter(k=>!['scaledWeight','weightScale'].includes(k)))],meta=['source','plot_mode','projection','x_column','y_column','z_column','weight_column'];save(new Blob([C.delimited([...meta,...head],bins.map(b=>[sourceLabel(),v('mode'),v('plane'),...keys.map(label),v('weight')?label(v('weight')):'unit weight',...head.map(k=>b[k]??null)]))],{type:'text/csv;charset=utf-8'}),'bins.csv');}
const settingsKeys=['source','x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3','active','mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','template','width','ratio','padding','gesture','binGrid','heightMetric','heightOrigin','barStyle','barWidth','barOpacity','topMarkers','proj-xy','proj-xz','proj-yz','projectionGap','projectionSide','projectionStyle','projectionOpacity','projectionFrames','projectionLinks',...overlayKeys.map(x=>'ov-'+x[0])];
function saveSettings(){
 const pairs=[['schema','nuclear-studio-settings-v1'],['edition',root.dataset.activeEvaluation||'2026'],...settingsKeys.map(k=>[k,control[k].type==='checkbox'?String(on(k)):control[k].type==='number'&&v(k)!==''?C.number(v(k)):v(k)]),...Object.entries(camera).map(([k,x])=>['camera.'+k,x]),['notation',root.dataset.uncertaintyNotation||'plusminus'],['showSigma',root.dataset.uncertaintyVisible||'true']];
 const gate=root.zgGetCoordinateGate?.();if(gate)pairs.push(['nz_gate',JSON.stringify(gate)]);
 if(selected?.row){const row=selected.row;pairs.push(['selected_point',JSON.stringify({id:row.id,source:row.source,state:row.state,Z:row.Z,N:row.N,A:row.A})]);}
 if(values()==='local'&&localData&&localRaw)pairs.push(['local_table','TABLE\n'+localRaw]);
 save(new Blob([C.delimited(['key','value'],pairs,'\t')],{type:'text/tab-separated-values;charset=utf-8'}),'settings.txt');
}
async function restoreSettings(text){
 const p=C.readTable(text);if(p.header.join(',')!=='key,value')throw Error('Invalid settings columns');const map=new Map(p.rows);if(map.size!==p.rows.length||map.get('schema')!=='nuclear-studio-settings-v1')throw Error('Invalid settings schema');
 if(map.get('edition')!==(root.dataset.activeEvaluation||'2026'))throw Error('Settings belong to a different evaluation');
 const src=map.get('source');if(![...control.source.options].some(o=>o.value===src))throw Error('Saved source unavailable');if(src==='local'){const raw=map.get('local_table');if(raw?.startsWith('TABLE\n')){localRaw=raw.slice(6);ta.value=localRaw;localData={...C.importTable(localRaw,'Local table'),edition:'local',availability:'local',precision:'source'};}else if(!localData)throw Error('Reload the original local table first');}
 if(map.has('nz_gate')){
  const g=JSON.parse(map.get('nz_gate'));if(!g||typeof g.enabled!=='boolean')throw Error('Invalid saved N/Z gate');
  window.ZGChainPlot.coordinateGate(g.enabled,g);
  if(!root.zgSetCoordinateGate?.(g.enabled,g))throw Error('Could not restore N/Z gate');
 }
 set('source',src);await changeSource(true);
 for(const k of settingsKeys){if(k==='source'||k==='active'||!map.has(k))continue;const a=control[k],value=map.get(k);if(a.type==='checkbox'){if(['true','false'].includes(value))set(k,value==='true');}else if(a.tagName==='SELECT'){if([...a.options].some(o=>o.value===value))set(k,value);}else if(value===''||C.number(value)!==null)set(k,value);}
 const raw=Object.fromEntries(['az','el','zoom','panX','panY'].map(k=>[k,C.number(map.get('camera.'+k))]));camera=C.validatedSettings({camera:raw},[]).camera;syncCamera();syncGesture();
 root.zgSetUncertaintyDisplay?.(map.get('showSigma')!=='false',map.get('notation')==='parentheses'?'parentheses':'plusminus');await refresh();const i=Number(map.get('active'));if(Number.isInteger(i)&&i>=0&&i<prepared.length){active=i;set('active',i);}
 if(map.has('selected_point')){try{const id=JSON.parse(map.get('selected_point')),hits=prepared[active]?.prep.points.filter(p=>['id','source','state','Z','N','A'].every(k=>p.row[k]===id[k]))||[];if(hits.length===1)selected=hits[0];}catch(_){/* Invalid or absent original identity: do not substitute a different record. */}}
 showDetail();scheduleRender();
}
control.source.onchange=()=>changeSource(true);
for(const k of ['x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3',...overlayKeys.map(x=>'ov-'+x[0])])control[k].onchange=requestRefresh;
for(const k of ['mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','ratio','padding','binGrid','heightMetric','heightOrigin','barStyle','barWidth','barOpacity','topMarkers','proj-xy','proj-xz','proj-yz','projectionGap','projectionSide','projectionStyle','projectionOpacity','projectionFrames','projectionLinks'])control[k].onchange=scheduleRender;
control.mode.onchange=()=>{
 const mode=v('mode');selected=null;selectedBin=null;showDetail();
 if(['hist3d','hist3d-stat','lattice-bars','lattice-count','lattice-stems'].includes(mode))set('plane','3d');
 if(mode==='lattice-tiles')set('plane','xy');
 if(mode.startsWith('heat-')&&v('plane')==='3d')set('plane','xy');
 if(mode.startsWith('lattice-')){
  const nx=cols().find(c=>c.key==='N'||c.label.trim().toUpperCase()==='N'),zx=cols().find(c=>c.key==='Z'||c.label.trim().toUpperCase()==='Z');
  if(nx&&zx&&(![nx.key,zx.key].includes(v('x'))||![nx.key,zx.key].includes(v('y'))||v('x')===v('y')||v('xscale')!=='linear'||v('yscale')!=='linear')){
   set('x',nx.key);set('y',zx.key);set('xscale','linear');set('yscale','linear');for(const k of ['xmin','xmax','ymin','ymax'])set(k,'');requestRefresh();return;
  }
 }
 scheduleRender();
};
control.active.onchange=()=>{active=Number(v('active'))||0;selected=null;selectedBin=null;showDetail();scheduleRender();};
for(const k of ['az','el','zoom','panX','panY'])control[k].onchange=()=>{camera[k]=cap(k,defaults.camera[k],k==='az'?-180:k==='el'?-85:k==='zoom'?.25:-2000,k==='az'?180:k==='el'?85:k==='zoom'?5:2000);updateCamera();};
control.template.onchange=()=>{const d={single:[1500,1.35,14,4,1.4],double:[3000,1.7,13,3.8,1.3],presentation:[2560,16/9,16,5,1.8],poster:[4800,1.5,20,6,2]}[v('template')];if(d){for(const [i,k] of ['width','ratio','font','size','line'].entries())set(k,d[i]);scheduleRender();}};
function syncSigma(){set('showSigma',root.dataset.uncertaintyVisible!=='false');set('notation',root.dataset.uncertaintyNotation||'plusminus');control.notation.disabled=!on('showSigma');showDetail();}
control.showSigma.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));control.notation.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));
new MutationObserver(syncSigma).observe(root,{attributes:true,attributeFilter:['data-uncertainty-visible','data-uncertainty-notation']});
let lastWidth=0;new ResizeObserver(entries=>{const width=Math.round(entries[0].contentRect.width);if(width!==lastWidth){lastWidth=width;if(host.open&&prepared.length)scheduleRender();}}).observe(plotHost);
root.addEventListener('zg-nz-gate-change',()=>{if(ready&&dataset&&dataset.selectionId===values())requestRefresh();});
const reaction=root.querySelector('[data-nc-reaction-status]');if(reaction)new MutationObserver(()=>{if(host.open&&ready&&values()==='ame')requestRefresh();}).observe(reaction,{attributes:true,attributeFilter:['data-ready']});
let optionalSourcesJob=null,optionalExamplesJob=null;
function updateSourceOptions(){
 const current=values();
 opts(control.source,sourceList.map(s=>[s.id,s.label]).concat(catalogueList.map(p=>['example:'+p.filename,p.label]),catalogueList.filter(p=>comparisonSpec[p.filename]).map(p=>['compare:'+p.filename,p.label+' ↔ '+(root.dataset.activeEvaluation==='2020'?'AME2020':'AME2026')]),[['local',t(36)]]),current);
}
function optionalCatalogue(){
 if(!optionalSourcesJob)optionalSourcesJob=Promise.resolve().then(()=>api.sources()).then(list=>{sourceList=list;updateSourceOptions();host.dataset.studioModels='ready';}).catch(e=>{host.dataset.studioModels='error';console.warn('Optional Studio model catalogue:',e);optionalSourcesJob=null;});
 const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;
 if(base&&!optionalExamplesJob)optionalExamplesJob=Promise.resolve().then(async()=>{
  const url=new URL('catalogue.csv',new URL(base,document.baseURI)),res=await fetch(url);if(!res.ok)throw Error('catalogue HTTP '+res.status);
  const c=C.readTable(await res.text());catalogueList=c.rows.map(r=>Object.fromEntries(c.header.map((h,i)=>[h,r[i]]))).filter(p=>/^[A-Za-z0-9_]+\.csv$/.test(p.filename)).map(publicExampleMeta);for(const p of catalogueList)exampleMap.set('example:'+p.filename,p);updateSourceOptions();host.dataset.studioExamples='ready';
 }).catch(e=>{host.dataset.studioExamples='error';console.warn('Optional Studio example catalogue:',e);optionalExamplesJob=null;});
}
async function init(){
 if(ready||loading)return;
 if(root.dataset.chartReady!=='true'){host.dataset.studioPhase='chart';state(root.dataset.chartReady==='false'?'error':'loading',root.dataset.chartError||'');return;}
 loading=true;host.dataset.studioPhase='bootstrap';state('loading');
 try{
  sourceList=api.baseSources();updateSourceOptions();
  ready=true;loading=false;syncSigma();
  // First render is independent of model and NNDC catalogue downloads.
  await changeSource(true);
  optionalCatalogue();
 }catch(e){ready=false;fail(e);}
}

host.addEventListener('toggle',()=>{if(host.open){if(!ready)init();else if(!prepared.length&&!loading)changeSource(false);else scheduleRender();}});
new MutationObserver(()=>{if(host.open&&!ready)init();}).observe(root,{attributes:true,attributeFilter:['data-chart-ready']});
host.dataset.studioVersion='20261212-r7';host.dataset.studioMounted='true';host.dataset.studioPhase='mounted';
if(host.open)init();
}
function start(){try{mountStudio();}catch(e){const h=document.querySelector('[data-nc-studio]');if(h){h.dataset.studioState='error';h.dataset.studioPhase='mount';h.dataset.studioError=String(e?.message||e);const p=h.querySelector('[data-studio-content]');if(p)p.textContent='Nuclear Studio initialization failed: '+h.dataset.studioError;}console.error('Nuclear Studio mount:',e);}}
start();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
window.addEventListener?.('load',start,{once:true});
})();
