/* Nuclear Data 3D Studio, pure scientific plotting core. */
(function(host,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DCore=api;})(typeof window!=='undefined'?window:null,function(){
'use strict';

const finite=v=>typeof v==='number'&&Number.isFinite(v);
function number(v){if(finite(v))return v;if(typeof v!=='string')return null;const t=v.trim();return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(t)&&Number.isFinite(Number(t))?Number(t):null;}
function datum(value,sigma=null,estimated=false,sigmaEstimated=false,basis=''){const v=number(value),s=number(sigma);return v===null?null:{v,s:s!==null&&s>=0?s:null,estimated:!!estimated,sigmaEstimated:!!sigmaEstimated,basis:String(basis||'')};}
function field(row,key){return row?.values?.[key]??null;}


// Delimiter detection ignores quoted headers (including commas in units).
function tableDelimiter(line){
 let quote=false;const n={',':0,';':0,'\t':0};
 for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quote&&line[i+1]==='"'){i++;continue;}quote=!quote;}else if(!quote&&Object.hasOwn(n,c))n[c]++;}
 return n['\t']>0?'\t':n[';']>n[',']?';':',';
}
function readTable(text){
 const raw=String(text).replace(/^\uFEFF/,'');if(raw.length>16000000)throw Error('Table exceeds 16 MB');
 const first=raw.split(/\r?\n/,1)[0],sep=tableDelimiter(first);
 let rows=[],row=[],cell='',quoted=false;
 const push=()=>{row.push(cell);cell='';};
 const line=()=>{push();if(row.some(s=>s.trim()!==''))rows.push(row);row=[];if(rows.length>50001)throw Error('More than 50,000 rows');};
 for(let i=0;i<raw.length;i++){const c=raw[i];if(c==='"'){if(quoted&&raw[i+1]==='"'){cell+='"';i++;}else if(quoted||cell==='')quoted=!quoted;else throw Error('Unexpected quote');}else if(!quoted&&c===sep)push();else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&raw[i+1]==='\n')i++;line();}else cell+=c;}
 if(quoted)throw Error('Unclosed quoted field');if(cell||row.length)line();
 const header=(rows.shift()||[]).map(x=>x.trim());if(!header.length||header.length>256||header.some(x=>!x)||new Set(header).size!==header.length)throw Error('Unique nonempty column headers required');if(rows.some(r=>r.length!==header.length))throw Error('Unequal row lengths');return {header,rows};
}
/* Preserve source decimal tokens separately from numerical values. */
function measurement(raw,sigmaRaw=null,basis=''){
 const text=String(raw??'').trim(),sigText=String(sigmaRaw??'').trim();
 const token=s=>{const t=String(s??'').trim();return {text:t,flag:t.includes('#'),value:number(t.endsWith('#')?t.slice(0,-1):t.replace('#','.'))};};
 const pm=text.split(/\s*(?:±|\+\/-)\s*/);
 let v=token(pm[0]),s=token(pm.length===2?pm[1]:sigText);
 if(pm.length>2)return null;
 if(v.value===null){
  const m=/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(#?)\((\d+|\?)(#?)\)(?:[eE]([+-]?\d+))?$/.exec(text);
  if(!m)return null;
  const exponent=Number(m[5]||0),decimals=(m[1].split('.')[1]||'').length;
  v={value:number(m[1]+'e'+exponent),flag:!!m[2],text:m[1]+(exponent?'e'+exponent:'')+(m[2]||'')};
  s={value:m[3]==='?'?null:number(m[3]+'e'+(exponent-decimals)),flag:!!m[4],text:m[3]==='?'?'?':String(number(m[3]+'e'+(exponent-decimals)))+(m[4]||'')};
 }
 const separate=token(sigText);
 if(sigText&&separate.value!==null){if(separate.value<0)return null;
   if(s.value!==null&&Math.abs(s.value-separate.value)>Math.max(Math.abs(s.value),Math.abs(separate.value),1e-300)*1e-12)return null;
   s=separate;
 }else if(sigText&&!/^(?:\?|\*|nan|n\/a|na|null|none|unknown|[—–-])$/i.test(sigText))return null;
 if(s.value!==null&&s.value<0)return null;const d=datum(v.value,s.value,v.flag,s.flag,basis);if(!d)return null;
 d.rawV=v.text;d.rawS=s.text;return d;
}

/* Presentation only; original column labels and data keys remain unchanged. */
function columnParts(label,unit=''){
 const original=String(label??'').trim(),suffix=/_(sigma|uncertainty)$/i.exec(original);
 let name=suffix?original.slice(0,suffix.index):original;
 const embedded=(/\s*\[([^\]]+)\]\s*$/.exec(name)||/\s*\((keV(?:\/nucleon)?|MeV(?:\/nucleon)?|eV|u|s|ms|ns|µs|μs|us|fm|fm²|b|μN|µN|mrad|rad)\)\s*$/.exec(name));
 const actual=String(unit||embedded?.[1]||'').trim();
 if(embedded&&embedded[1]===actual)name=name.slice(0,embedded.index).trim();
 if(suffix)name='σ('+name+')';
 return {name,unit:actual};
}
function columnCaption(label,unit='',brackets=false){
 const q=columnParts(label,unit);
 // Display only. Never change column identity or the reference matching rules.
 if(q.unit){
  for(;;){
   const tail=['（'+q.unit+'）','['+q.unit+']','('+q.unit+')',' '+q.unit].find(t=>q.name.endsWith(t));
   if(!tail)break;
   q.name=q.name.slice(0,-tail.length).trimEnd();
  }
 }
 return q.name+(q.unit?(brackets?' ['+q.unit+']':' ('+q.unit+')'):'');
}

function importTable(text,source='Local table'){
 const t=readTable(text),idx=Object.fromEntries(t.header.map((h,i)=>[h.trim().toLowerCase(),i]));
 const names=t.header.map(s=>s.toLowerCase()),unitIndex=idx.unit,energyCols=['value','sigma','uncertainty','ame_value','ame_value_sigma','delta','delta_sigma','original_value','original_value_sigma','evaluated_value','evaluated_value_sigma','baseline_value','baseline_sigma','stencil_shift','scenario_shift'];
 const unitSet=unitIndex===undefined?[]:[...new Set(t.rows.map(r=>r[unitIndex].trim()).filter(Boolean))];
 const cols=[];
 for(let i=0;i<t.header.length;i++){
  const label=t.header[i],k=names[i],sigma=names.findIndex(n=>n===k+'_sigma'||n===k+'_uncertainty'||(k==='value'&&['sigma','uncertainty'].includes(n)));
  const inferred=columnParts(label).unit;
  if(!t.rows.some(r=>measurement(r[i],sigma<0?null:r[sigma])!==null))continue;
  if(energyCols.includes(k)&&(unitSet.length>1||unitSet.length===1&&t.rows.some(r=>!r[unitIndex].trim()))){
   for(const [j,unit] of unitSet.entries())cols.push({key:'c'+i+'u'+j,label:label+' ['+unit+']',unit,i,sigma,onlyUnit:unit});
   if(t.rows.some(r=>!r[unitIndex].trim()))cols.push({key:'c'+i+'uunknown',label:label+' [unit unknown]',unit:'',i,sigma,onlyUnit:''});
  }else cols.push({key:'c'+i,label,unit:inferred||(energyCols.includes(k)&&unitSet.length===1?unitSet[0]:''),i,sigma});
 }
 if(!cols.length)throw Error('No numeric columns');
 const rows=t.rows.map((r,i)=>{
  const values=Object.create(null);for(const c of cols){
   if(c.onlyUnit!==undefined&&r[unitIndex].trim()!==c.onlyUnit){values[c.key]=null;continue;}
   const name=names[c.i],basis=name==='value'?(r[idx.uncertainty_model]||'Imported column; covariance not supplied'):name==='ame_value'?(r[idx.ame_uncertainty_model]||'Reference marginal uncertainty'):name==='delta'?(r[idx.delta_uncertainty_model]||'Cross-source covariance unavailable'):'Imported column; covariance not supplied';const q=measurement(r[c.i],c.sigma<0?null:r[c.sigma],basis);
   if(q&&names[c.i]==='value'){
    if(idx.value_raw!==undefined){const token=r[idx.value_raw],d=measurement(token);if(token.includes('#'))q.estimated=true;if(d&&d.v===q.v)q.rawV=token;}
    if(idx.sigma_raw!==undefined){const token=r[idx.sigma_raw],d=measurement(token);if(token.includes('#'))q.sigmaEstimated=true;if(d&&d.v===q.s)q.rawS=token;}
    // NuDat systematics is a value-origin flag, not a quoted uncertainty flag.
    // Preserve the actual source token; do not manufacture a # in a historical CSV.
    const systematics=String(r[idx.systematics_raw]??'').trim();
    if(/^(?:true|1|yes)$/i.test(systematics)){q.estimated=true;q.systematicsRaw=systematics;}
    if(q.estimated&&!q.systematicsRaw&&!String(q.rawV).includes('#'))q.rawV=String(q.rawV)+'#';if(q.sigmaEstimated&&q.s!==null&&!String(q.rawS).includes('#'))q.rawS=String(q.rawS)+'#';
   }
   values[c.key]=q;
  }
  const coord=k=>idx[k]===undefined?null:number(r[idx[k]]),Z=coord('z'),N=coord('n'),A=coord('a')??(Z!==null&&N!==null?Z+N:null);
  return {id:idx.measurement_id===undefined?'row-'+(i+1):r[idx.measurement_id]||'row-'+(i+1),label:r[idx.nuclide]||r[idx.label]||r[idx.record_id]||'row '+(i+1),Z,N,A,state:idx.state===undefined?'':r[idx.state],source:r[idx.source]||source,reference:r[idx.doi]||r[idx.publication_dois]||r[idx.reference]||'',publication_status:r[idx.evidence]==='provisional_compilation'?'provisional_compilation':r[idx.evidence]==='published_table'?'published_table':'',assignment_status:r[idx.assignment_status]||'',stateKind:r[idx.state_kind]||'',systematicsRaw:r[idx.systematics_raw]||'',lifeStatus:['unknown','stable','finite','qualified'].includes(r[idx.life_status])?r[idx.life_status]:/^(?:stable|stbl)$/i.test(r[idx.half_life_raw]||'')?'stable':(r[idx.qualifier]||'')?'qualified':(idx.half_life_raw!==undefined&&number(r[idx.half_life_raw])!==null)?'finite':'unknown',catalogueState:idx.source_state_index!==undefined&&r[idx.source_state_index]!==''&&Z!==null&&N!==null?`${Z}-${N}-${r[idx.source_state_index]}`:null,sourceLine:r[idx.source_line]||'',spinParity:r[idx.spin_parity]||'',sourceKind:r[idx.source_kind]||'',annotation:r[idx.annotation]||'',quantity:r[idx.quantity]||'',referenceEdition:r[idx.reference_edition]||'',scenarioId:r[idx.scenario_id]||'',evaluatedValueRaw:r[idx.evaluated_value]||'',evaluatedSigmaRaw:r[idx.evaluated_value_sigma]||'',scenarioShift:r[idx.scenario_shift]||'',values};
 });
 // A one-observable table may explicitly declare its pairing identity.
 // Never infer that a mixed quantity table or arbitrary value column is d5n.
 const qi=idx.quantity,quantity=qi===undefined?'':String(t.rows[0]?.[qi]||'').trim().toLowerCase();
 const pairingQuantity=/^d[35][np]$/.test(quantity)&&t.rows.every(r=>String(r[qi]||'').trim().toLowerCase()===quantity)?quantity:'';
 return {columns:cols.map(({key,label,unit})=>({key,label,unit})),rows,source,...(pairingQuantity?{pairingQuantity}:{})};
}

function transform(v,mode='linear',threshold=1){if(!finite(v))return null;if(mode==='log')return v>0?Math.log10(v):null;if(mode==='symlog')return Math.sign(v)*Math.log10(1+Math.abs(v)/threshold);return v;}
function inverse(v,mode='linear',threshold=1){if(mode==='log')return 10**v;if(mode==='symlog')return Math.sign(v)*threshold*Math.expm1(Math.LN10*Math.abs(v));return v;}
function extent(values){const a=values.filter(finite);if(!a.length)return null;let lo=Infinity,hi=-Infinity;for(const x of a){lo=Math.min(lo,x);hi=Math.max(hi,x);}if(lo===hi){const d=Math.max(1,Math.abs(lo)*.05);return [lo-d,hi+d];}return [lo,hi];}
function normalize(v,d){return (v-d[0])/(d[1]-d[0]);}


function prepare(rows,opts){
 const {keys,scales=['linear','linear','linear'],limits=[],parity='all',measured=false,colourKey=keys[2],extraFlagKeys=[],threshold=1}=opts;
 if(keys.length!==3)throw Error('Three axis keys required');
 const points=[],excluded={missing:0,log:0,range:0,flag:0,parity:0};
 for(const row of rows){const ds=keys.map(k=>field(row,k));if(ds.some(d=>!d||!finite(d.v))){excluded.missing++;continue;}if(measured&&[...ds,field(row,colourKey),...extraFlagKeys.map(k=>field(row,k))].some(d=>d&&(d.estimated||d.sigmaEstimated))){excluded.flag++;continue;}if(parity!=='all'){const [z,n]=[row.Z,row.N];if(!Number.isInteger(z)||!Number.isInteger(n)||((z%2?'o':'e')+(n%2?'o':'e'))!==parity){excluded.parity++;continue;}}
 const raw=ds.map(d=>d.v),v=raw.map((x,i)=>transform(x,scales[i],threshold));if(v.some(x=>x===null||!finite(x))){excluded.log++;continue;}
 if(raw.some((x,i)=>{const [lo,hi]=limits[i]||[];return finite(lo)&&x<lo||finite(hi)&&x>hi;})){excluded.range++;continue;}
 const colourDatum=field(row,colourKey),colour=colourDatum?.v;points.push({row,raw,v,ds,colour:finite(colour)?colour:null,colourDatum:colourDatum||null});}
 return {points,domains:[0,1,2].map(i=>extent(points.map(p=>p.v[i]))),excluded,total:rows.length,logAudit:projectionLogAudit(rows,keys,scales),colourDomain:extent(points.map(p=>p.colour))};
}


// Independent 1D nuclear chains: no artificial third axis and no averaged states.
const chainAxes=Object.freeze({isotope:['N','A'],isotone:['Z','A'],isobar:['Z','N'],nz:['N','Z','A']});
function chainState(row){
 const state=String(row.state??'').trim(),s=state.toLowerCase();
 return ['g','0','ground','ground state'].includes(s)?'ground':!s||['coordinate','unknown','?','unassigned'].includes(s)?'unknown':'excited';
}
// General scientific X-Y: exactly two required numerical columns.
// Nuclear identities, a third observable and optional colour are not required.
function prepareXY(rows,opt={}){
 const xKey=String(opt.xKey||''),quantity=String(opt.quantity||''),colourKey=String(opt.colourKey||''),xScale=opt.xScale||'linear',scale=opt.scale||'linear',state=opt.state||'all';
 if(!xKey||!quantity||![xScale,scale].every(s=>['linear','log','symlog'].includes(s))||!['all','ground','excited','unknown'].includes(state))throw Error('Select independent X and Y numerical columns and valid scales');
 const bound=x=>{if(x==null||String(x).trim()==='')return null;const v=number(x);if(v===null)throw Error('Invalid X-Y range');return v;};
 const xMin=bound(opt.xMin),xMax=bound(opt.xMax),yMin=bound(opt.yMin),yMax=bound(opt.yMax);
 if(xMin!==null&&xMax!==null&&xMin>xMax||yMin!==null&&yMax!==null&&yMin>yMax)throw Error('Minimum must not exceed maximum');
 const excluded={coordinate:0,chain:0,state:0,missing:0,flag:0,range:0,log:0},points=[],groups=new Map();
 for(const row of rows){
  if(state!=='all'&&chainState(row)!==state){excluded.state++;continue;}
  const a=field(row,xKey),d=field(row,quantity),cd=colourKey?field(row,colourKey):null;
  if(!finite(a?.v)||!finite(d?.v)){excluded.missing++;continue;}
  if(opt.measured&&[a,d,cd].some(q=>q?.estimated||q?.sigmaEstimated)){excluded.flag++;continue;}
  if(xMin!==null&&a.v<xMin||xMax!==null&&a.v>xMax||yMin!==null&&d.v<yMin||yMax!==null&&d.v>yMax){excluded.range++;continue;}
  const xDisplay=transform(a.v,xScale),y=transform(d.v,scale);
  if(!finite(xDisplay)||!finite(y)){excluded.log++;continue;}
  const source=String(row.source||''),rawState=String(row.state??''),seriesState=chainState(row)==='ground'?'g':rawState,seriesId=JSON.stringify([source,seriesState]);
  const p={row,x:a.v,xDisplay,xDatum:a,y,datum:d,colour:finite(cd?.v)?cd.v:null,colourDatum:cd||null,seriesId};
  points.push(p);
  if(!groups.has(seriesId))groups.set(seriesId,{id:seriesId,source,state:seriesState,label:(source||'Source not supplied')+(seriesState?' · '+seriesState:''),points:[],segments:[],ambiguous:0});
  groups.get(seriesId).points.push(p);
 }
 const series=[...groups.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);let ambiguous=0;
 for(const s of series){
  s.points.sort((a,b)=>a.x-b.x||String(a.row.id).localeCompare(String(b.row.id)));
  const byX=new Map();for(const p of s.points){if(!byX.has(p.x))byX.set(p.x,[]);byX.get(p.x).push(p);}
  const xs=[...byX.keys()].sort((a,b)=>a-b);s.ambiguous=xs.filter(x=>byX.get(x).length!==1).length;ambiguous+=s.ambiguous;
  // Explicit opt-in only: lines indicate increasing-X order, not a fit or
  // an inferred physical trajectory; duplicate X groups interrupt lines.
  if(opt.connectXY===true)for(let i=1;i<xs.length;i++){const a=byX.get(xs[i-1]),b=byX.get(xs[i]);if(a.length===1&&b.length===1)s.segments.push([a[0],b[0]]);}
 }
 return {type:'xy',fixed:null,coordinate:xKey,xKey,xScale,xLabel:opt.xLabel||xKey,xUnit:opt.xUnit||'',xInteger:opt.xInteger===true,quantity,colourKey,scale,state,points,series,excluded,total:rows.length,ambiguous,domains:[extent(points.map(p=>p.xDisplay)),extent(points.map(p=>p.y))]};
}

const valAxes=['p','n'].flatMap(a=>['near','particle','hole','signed'].map(k=>'val_'+a+'_'+k));
for(const [type,axes] of Object.entries(chainAxes))axes.push('val_product','val_sum','val_casten',...valAxes.filter(k=>type==='isotope'?k.startsWith('val_n'):type==='isotone'?k.startsWith('val_p'):true));
function prepareChain(rows,opt={}){
 if(opt.type==='xy')return prepareXY(rows,opt);
 const type=opt.type||'isotope',axes=chainAxes[type];
 if(!axes)throw Error('Unknown chain type');
 const coordinate=opt.coordinate||axes[0],fixed=type==='nz'?null:number(opt.fixed),scale=opt.scale||'linear',state=opt.state||'all',quantity=String(opt.quantity||''),colourKey=String(opt.colourKey||'');
 if(!axes.includes(coordinate)||!quantity||!['linear','log','symlog'].includes(scale)||!['all','ground','excited','unknown'].includes(state))throw Error('Invalid 1D chain settings');
 if(type!=='nz'&&(!Number.isSafeInteger(fixed)||fixed<0||type==='isobar'&&fixed===0))throw Error('Enter a nonnegative integer chain number (A > 0)');
 const fixedAxis={isotope:'Z',isotone:'N',isobar:'A'}[type],numbers=new Set([fixed]);
 if(fixedAxis&&String(opt.extraChains??'').trim()){
  for(const token of String(opt.extraChains).trim().split(/[,，\s]+/)){
   if(!/^\d+$/.test(token)||!Number.isSafeInteger(Number(token))||Number(token)>(fixedAxis==='A'?700:350)||fixedAxis==='A'&&Number(token)===0)throw Error('Use integer '+fixedAxis+' values separated by commas');
   numbers.add(Number(token));
  }
 }
 const multiple=numbers.size>1;
 const bound=x=>{if(x==null||String(x).trim()==='')return null;const v=number(x);if(v===null)throw Error('Invalid 1D range');return v;};
 const xMin=bound(opt.xMin),xMax=bound(opt.xMax),yMin=bound(opt.yMin),yMax=bound(opt.yMax);
 if(xMin!==null&&xMax!==null&&xMin>xMax||yMin!==null&&yMax!==null&&yMin>yMax)throw Error('Minimum must not exceed maximum');
 const excluded={coordinate:0,chain:0,state:0,missing:0,flag:0,range:0,log:0},points=[],groups=new Map();
 for(const row of rows){
  if(!Number.isSafeInteger(row.Z)||!Number.isSafeInteger(row.N)||!Number.isSafeInteger(row.A)||row.Z<0||row.N<0||row.A<=0||row.A!==row.Z+row.N){excluded.coordinate++;continue;}
  if(!(fixedAxis?numbers.has(row[fixedAxis]):row.N===row.Z)){excluded.chain++;continue;}
  if(state!=='all'&&chainState(row)!==state){excluded.state++;continue;}
  const d=field(row,quantity);if(!d||!finite(d.v)){excluded.missing++;continue;}
  const cd=colourKey?field(row,colourKey):null;
  if(opt.measured&&(d.estimated||d.sigmaEstimated||cd?.estimated||cd?.sigmaEstimated)){excluded.flag++;continue;}
  const x=coordinate.startsWith("val_")?globalThis.ZGShells?.count(coordinate,row):row[coordinate];if(!finite(x)){excluded.coordinate++;continue;}if(xMin!==null&&x<xMin||xMax!==null&&x>xMax||yMin!==null&&d.v<yMin||yMax!==null&&d.v>yMax){excluded.range++;continue;}
  const y=transform(d.v,scale);if(!finite(y)){excluded.log++;continue;}
  const source=String(row.source||''),rawState=String(row.state??''),seriesState=chainState(row)==='ground'?'g':rawState,seriesId=JSON.stringify(multiple?[source,seriesState,fixedAxis,row[fixedAxis]]:[source,seriesState]);
  const p={row,x,y,chainFixed:fixedAxis?row[fixedAxis]:null,datum:d,colour:finite(cd?.v)?cd.v:null,colourDatum:cd||null,seriesId};points.push(p);
  if(!groups.has(seriesId))groups.set(seriesId,{id:seriesId,source,state:seriesState,label:(multiple?fixedAxis+' = '+row[fixedAxis]+' · ':'')+(source||'Source not supplied')+' · '+(seriesState||'State not supplied'),points:[],segments:[],ambiguous:0});
  groups.get(seriesId).points.push(p);
 }
 const series=[...groups.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),step=type==='nz'&&coordinate==='A'?2:1;
 let ambiguous=0;
 for(const s of series){
  s.points.sort((a,b)=>a.x-b.x||String(a.row.id).localeCompare(String(b.row.id)));
  const byX=new Map();for(const p of s.points){if(!byX.has(p.x))byX.set(p.x,[]);byX.get(p.x).push(p);}
  const xs=[...byX.keys()].sort((a,b)=>a-b);s.ambiguous=xs.filter(x=>byX.get(x).length!==1).length;ambiguous+=s.ambiguous;
  if(!coordinate.startsWith("val_"))for(let i=1;i<xs.length;i++){const a=byX.get(xs[i-1]),b=byX.get(xs[i]);if(a.length===1&&b.length===1&&(chainState(a[0].row)!=='unknown'||a[0].row.sourceKind==='analytical-coordinate-grid'&&b[0].row.sourceKind==='analytical-coordinate-grid'&&a[0].row.source===b[0].row.source)&&(opt.connectGaps||xs[i]-xs[i-1]===step))s.segments.push([a[0],b[0]]);}
 }
 return {type,xLabel:coordinate.startsWith("val_")?globalThis.ZGShells?.label(coordinate):coordinate,fixed:multiple?[...numbers].join(', '):fixed,coordinate,quantity,colourKey,scale,state,points,series,excluded,total:rows.length,ambiguous,domains:[extent(points.map(p=>p.x)),extent(points.map(p=>p.y))]};
}
function chainExportRows(chain,label='',unit='',hiddenSeries=[],colourContext={}){
 const hidden=new Set(hiddenSeries);
 const headers=['source','id','nuclide','state','Z','N','A','source_line','reference','source_kind','chain_type','chain_fixed','x_column','x_value','quantity','unit','value','sigma','value_raw','sigma_raw','value_extrapolated','sigma_extrapolated','uncertainty_basis','display_scale','colour_column','colour_unit','colour_value','colour_sigma','colour_value_raw','colour_sigma_raw','colour_value_extrapolated','colour_sigma_extrapolated','colour_uncertainty_basis','x_unit','x_sigma','x_value_raw','x_sigma_raw','x_value_extrapolated','x_sigma_extrapolated','x_uncertainty_basis','x_display_scale','series_id','series_visible'];
 const rows=chain.series.flatMap(s=>s.points.map(p=>{const r=p.row,d=p.datum,xd=p.xDatum||datum(p.x,0,false,false,'Exact nuclear coordinate');return [r.source,r.id,r.label,r.state,r.Z,r.N,r.A,r.sourceLine||'',r.reference||'',r.sourceKind||'',chain.type,p.chainFixed??chain.fixed,chain.xLabel||chain.coordinate,p.x,label||chain.quantity,unit,d.v,d.s,d.rawV??String(d.v)+(d.estimated?'#':''),d.rawS??(d.s===null?'':String(d.s)+(d.sigmaEstimated?'#':'')),!!d.estimated,!!d.sigmaEstimated,d.basis,chain.scale,chain.colourKey?(colourContext.label||chain.colourKey):'',chain.colourKey?(colourContext.unit||''):'',p.colour,p.colourDatum?.s??null,p.colourDatum?.rawV??(p.colour===null?'':String(p.colour)+(p.colourDatum?.estimated?'#':'')),p.colourDatum?.rawS??(p.colourDatum?.s==null?'':String(p.colourDatum.s)+(p.colourDatum?.sigmaEstimated?'#':'')),p.colourDatum?!!p.colourDatum.estimated:null,p.colourDatum?!!p.colourDatum.sigmaEstimated:null,p.colourDatum?.basis||'',chain.xUnit||'',xd?.s??null,xd?.rawV??String(p.x)+(xd?.estimated?'#':''),xd?.rawS??(xd?.s==null?'':String(xd.s)+(xd.sigmaEstimated?'#':'')),!!xd?.estimated,!!xd?.sigmaEstimated,xd?.basis||'',chain.xScale||'linear',p.seriesId,!hidden.has(p.seriesId)];}));
 return {headers,rows};
}

function project(v,domains,camera,w,h,plane='3d'){
 const p=v.map((x,i)=>2*normalize(x,domains[i])-1),zoom=Math.min(5,Math.max(.25,camera.zoom||1)),scale=Math.min(w,h)*.31*zoom,cx=w*.50+(camera.panX||0),cy=h*.49+(camera.panY||0),map={xy:[0,1],xz:[0,2],yz:[1,2]};
 if(map[plane])return {x:cx+p[map[plane][0]]*scale,y:cy-p[map[plane][1]]*scale,depth:0};
 const az=(camera.az||0)*Math.PI/180,el=(camera.el||0)*Math.PI/180,x=Math.cos(az)*p[0]-Math.sin(az)*p[1],y=Math.sin(az)*p[0]+Math.cos(az)*p[1];
 return {x:cx+x*scale,y:cy-(Math.cos(el)*p[2]*(camera.zAspect||1)+Math.sin(el)*y)*scale,depth:Math.cos(el)*y-Math.sin(el)*p[2]*(camera.zAspect||1)};
}


function segments(points,group='Z',order='N',adjacent=true){
 const m=new Map();for(const p of points){const g=p.row[group],o=p.row[order];if(!finite(g)||!finite(o))continue;const k=JSON.stringify([g,p.row.state||'',p.row.source||'']);if(!m.has(k))m.set(k,new Map());const by=m.get(k);if(!by.has(o))by.set(o,[]);by.get(o).push(p);}
 // A repeated coordinate is ambiguous, not permission to choose the first
 // or last measurement. Both neighbouring links stop at that coordinate.
 const out=[];for(const by of m.values()){const xs=[...by.keys()].sort((a,b)=>a-b);for(let i=1;i<xs.length;i++){const a=by.get(xs[i-1]),b=by.get(xs[i]),gap=xs[i]-xs[i-1];if(a.length===1&&b.length===1&&gap>0&&(!adjacent||gap===1))out.push([a[0],b[0]]);}}return out;
}
// Projection groups preserve exact state and source identity. No links for ambiguous coordinates.
function projectionGroup(p,group='Z'){
 const r=p.row;return group==='N-Z'?validNuclearIdentity(r)?r.N-r.Z:null:group==='dataset'?String(r.source||'unknown'):group==='state'?String(r.state||'unknown'):group==='none'?null:validNuclearIdentity(r)?r[group]:null;
}
function projectionSegments(points,opt={}){
 const group=opt.group||'Z',order=group==='Z'?'N':group==='N'||group==='A'?'Z':group==='N-Z'?'A':null;
 if(opt.lineMode==='none'||group==='none'||!order)return [];
 const selected=new Set(String(opt.selectedGroups??'').split(/[ ,;]+/).filter(Boolean));
 const m=new Map();
 for(const p of points){const g=projectionGroup(p,group),o=p.row[order];if(g===null||!finite(o)||opt.lineMode==='selected'&&!selected.has(String(g)))continue;
 const k=JSON.stringify([g,p.row.state||'',p.row.source||'',p.row.scenarioId||'']);if(!m.has(k))m.set(k,new Map());const by=m.get(k);if(!by.has(o))by.set(o,[]);by.get(o).push(p);}
 const out=[],step=group==='N-Z'?2:1;
 for(const by of m.values()){const xs=[...by.keys()].sort((a,b)=>a-b);for(let i=1;i<xs.length;i++){const a=by.get(xs[i-1]),b=by.get(xs[i]),gap=xs[i]-xs[i-1];if(a.length===1&&b.length===1&&gap>=step&&(gap===step||opt.connectGaps))out.push({a:a[0],b:b[0],gap:gap!==step});}}
 return out;
}
function projectionLogAudit(rows,keys,scales){
 return keys.map((k,i)=>{const a={axis:i,key:k,scale:scales[i],zero:0,negative:0,missing:0};for(const r of rows){const d=field(r,k);if(!finite(d?.v))a.missing++;else if(scales[i]==='log'){if(d.v===0)a.zero++;else if(d.v<0)a.negative++;}}return a;});
}
function projectionRescale(prep,scales){
 const points=[],excluded={...prep.excluded,projectionLog:0},projectionAudit=scales.map((scale,axis)=>({axis,scale,zero:0,negative:0,missing:0}));for(const p of prep.points){for(const a of projectionAudit){const x=p.raw[a.axis];if(!finite(x))a.missing++;else if(a.scale==='log'&&x<=0)a[x===0?'zero':'negative']++;}const v=p.raw.map((x,i)=>transform(x,scales[i]));if(v.some(x=>!finite(x))){excluded.projectionLog++;continue;}points.push({...p,v});}
 return {...prep,points,excluded,projectionAudit,domains:[0,1,2].map(i=>extent(points.map(p=>p.v[i]))),colourDomain:extent(points.map(p=>p.colour))};
}
function mesh(points){
 const m=new Map(),duplicate=new Set();for(const p of points){const {Z,N}=p.row;if(!Number.isInteger(Z)||!Number.isInteger(N)||p.row.state&&p.row.state!=='g'&&!(p.row.state==='coordinate'&&p.row.sourceKind==='analytical-coordinate-grid'&&p.row.source==='Coordinate grid only'))continue;const k=Z+','+N;if(m.has(k))duplicate.add(k);m.set(k,p);}
 const out=[];for(const [k,p] of m){if(duplicate.has(k))continue;const {Z,N}=p.row,ids=[(Z+1)+','+N,Z+','+(N+1),(Z+1)+','+(N+1)];if(ids.every(k=>m.has(k)&&!duplicate.has(k))){const q=ids.map(k=>m.get(k));if(q.every(x=>x.row.source===p.row.source))out.push([p,q[0],q[2],q[1]]);}}return out;
}



/* Exact coordinate matching of explicitly compatible ground-state observables.
   External rows are never averaged; different measurement IDs remain distinct.
   A source-pair covariance is not inferred from two marginal uncertainties. */
function compareRows(reference,external,options){
 const {referenceKey,externalKey,referenceFactor=1,externalFactor=1,edition='AME',externalLabel='External',unit='keV',allowCoordinate=false}=options;
 const idx=new Map(),ambiguous=new Set(),externalCount=new Map(),id=r=>Number.isInteger(r.Z)&&Number.isInteger(r.N)&&r.Z>=0&&r.N>=0&&r.Z+r.N>0&&r.A===r.Z+r.N?r.Z+','+r.N:null;
 for(const r of reference){const k=id(r);if(!k||r.state!=='g'||['questioned','withdrawn'].includes(scienceAssignment(r))||!String(r.source).startsWith(edition))continue;if(idx.has(k))ambiguous.add(k);else idx.set(k,r);}
 for(const e of external){const k=id(e);if(k&&(e.state==='g'||allowCoordinate&&e.state==='coordinate')&&!['questioned','withdrawn'].includes(scienceAssignment(e)))externalCount.set(k,(externalCount.get(k)||0)+1);}
 const counts={matched:0,unmatched:0,invalidState:0,missing:0,ambiguous:0};
 const rows=[];
 const converted=(d,f)=>{const q=datum(d.v*f,d.s===null?null:Math.abs(f)*d.s,d.estimated,d.sigmaEstimated,d.basis);if(q&&f===1){if(d.rawV!==undefined)q.rawV=d.rawV;if(d.rawS!==undefined)q.rawS=d.rawS;}return q;};
 for(const [i,e] of external.entries()){
  const k=id(e);if(!k||!(e.state==='g'||allowCoordinate&&e.state==='coordinate')||['questioned','withdrawn'].includes(scienceAssignment(e))){counts.invalidState++;continue;}
  if(ambiguous.has(k)||externalCount.get(k)!==1){counts.ambiguous++;continue;}const r=idx.get(k);if(!r){counts.unmatched++;continue;}
  const a=field(r,referenceKey),b=field(e,externalKey);if(!finite(a?.v)||!finite(b?.v)){counts.missing++;continue;}
  const x=converted(a,referenceFactor),y=converted(b,externalFactor);if(!x||!y){counts.missing++;continue;}
  x.qualityClass=scienceFlag(a,r);y.qualityClass=scienceFlag(b,e);
  const delta=datum(y.v-x.v,null,x.estimated||y.estimated,x.sigmaEstimated||y.sigmaEstimated,'Cross-source covariance unavailable; no significance inferred');
  delta.qualityClass=x.qualityClass==='nonextrapolated'&&y.qualityClass==='nonextrapolated'?'nonextrapolated':delta.estimated?'extrapolated':'other';
  const values={Z:datum(e.Z,0),N:datum(e.N,0),A:datum(e.A,0),reference:x,external:y,delta,
    referenceSigma:datum(x.s,null,x.sigmaEstimated),externalSigma:datum(y.s,null,y.sigmaEstimated),referenceMinusExternal:datum(-delta.v,null,delta.estimated,delta.sigmaEstimated,delta.basis),
    absDelta:datum(Math.abs(delta.v),null,delta.estimated,delta.sigmaEstimated,delta.basis)};
  for(const name of ['referenceSigma','externalSigma','referenceMinusExternal','absDelta']){if(values[name])values[name].qualityClass=name==='referenceSigma'?x.qualityClass:name==='externalSigma'?y.qualityClass:delta.qualityClass;}
  rows.push({id:'comparison:'+i+':'+e.id,Z:e.Z,N:e.N,A:e.A,state:'g',label:e.label||r.label,source:externalLabel+' vs '+edition,reference:e.reference||externalLabel,publication_status:e.publication_status||'',assignment_status:e.assignment_status||'',catalogueState:r.catalogueState||null,referenceEdition:edition,stateKind:'ground',lifeStatus:r.lifeStatus||'unknown',systematicsRaw:e.systematicsRaw||'',values});
  counts.matched++;
 }
 const columns=[{key:'Z',label:'Z',unit:''},{key:'N',label:'N',unit:''},{key:'A',label:'A',unit:''},{key:'reference',label:edition,unit},{key:'external',label:externalLabel,unit},{key:'delta',label:'External − '+edition,unit},{key:'referenceSigma',label:'σ('+edition+')',unit},{key:'externalSigma',label:'σ(external)',unit},{key:'absDelta',label:'|External − '+edition+'|',unit},{key:'referenceMinusExternal',label:edition+' − external',unit}];
 return {rows,columns,counts};
}

function difference(a,sa,b,sb,rho=null){
 if(!finite(a)||!finite(b))return null;
 const value=a-b;
 if(!finite(sa)||!finite(sb)||sa<0||sb<0||!finite(rho)||rho < -1||rho>1)return {value,sigma:null,significance:null,basis:'Covariance not specified or invalid'};
 const sigma=rho===1?Math.abs(sa-sb):rho===-1?sa+sb:Math.hypot(sa-sb,Math.sqrt(Math.max(0,2*(1-rho)))*Math.sqrt(sa)*Math.sqrt(sb));
 return {value,sigma,significance:sigma>0?value/sigma:null,basis:'User-specified correlation coefficient'};
}
function summarize(values){
 if(!values.length)return null;
 let mean=0,m2=0,n=0,min=Infinity,max=-Infinity;
 for(const v of values){n++;const d=v-mean;mean+=d/n;m2+=d*(v-mean);min=Math.min(min,v);max=Math.max(max,v);}
 const sorted=values.slice().sort((a,b)=>a-b),mid=(n-1)/2,median=sorted[Math.floor(mid)]/2+sorted[Math.ceil(mid)]/2;
 return {count:n,mean,median,min,max,std:n>1?Math.sqrt(Math.max(0,m2/(n-1))):null};
}
// Integer coordinates are declared by column identity, not inferred from arbitrary measurements.
function integerColumn(key,label=''){
 const canon=x=>String(x??'').trim().toLowerCase().replace(/[\s_-]+/g,'');
 return ['n','z','a','nz','neutronnumber','protonnumber','massnumber','neutronexcess'].includes(canon(key))||['n','z','a','neutronnumber','protonnumber','massnumber','neutronexcess'].includes(canon(label));
}
// Generic Cartesian X/Y/Z columns are not nuclear N/Z/A coordinates.
// The caller supplies evidence of a nuclear identity, not merely a header Z.
function validNuclearIdentity(r){return !!r&&Number.isSafeInteger(r.Z)&&Number.isSafeInteger(r.N)&&Number.isSafeInteger(r.A)&&r.Z>=0&&r.N>=0&&r.A>0&&r.A===r.Z+r.N;}
function plotIntegerColumn(key,label,nuclear){return !!nuclear&&integerColumn(key,label);}
function defaultPlotAxes(columns,nuclear=false){
 if(!columns.length)throw Error('No columns available');
 const names=columns.filter(c=>!/(?:_sigma|_uncertainty)$/i.test(c.label)&&!/^(?:sigma|uncertainty|measurement_id|source_line|record_id|state_index|source_state_index)$/i.test(c.label));
 const preferred=names.length?names:columns,has=k=>columns.some(c=>c.key===k);
 const named=name=>columns.find(c=>columnParts(c.label,c.unit).name.toLowerCase()===name)?.key;
 const distinct=(candidate,used)=>candidate&&!used.includes(candidate)?candidate:null;
 const firstOther=used=>preferred.find(c=>!used.includes(c.key))?.key;
 const x=(nuclear?(has('N')?'N':named('n')):named('x'))||preferred[0].key;
 const y=distinct(nuclear?(has('Z')?'Z':named('z')):named('y'),[x])||firstOther([x])||x;
 const value=['delta','me','ex','value'].find(has)||named('value');
 const z=distinct(nuclear?value:named('z'),[x,y])||distinct(value,[x,y])||
  preferred.find(c=>!plotIntegerColumn(c.key,c.label,nuclear)&&![x,y].includes(c.key))?.key||firstOther([x,y])||y;
 return [x,y,z];
}
function niceStep(span,count=5,integer=false){
 if(!finite(span)||span<=0)return integer?1:0;
 const r=span/Math.max(1,count-1),p=10**Math.floor(Math.log10(r)),x=r/p,d=(x<=1?1:x<=2?2:x<=2.5?2.5:x<=5?5:10)*p;
 return integer?Math.max(1,Math.ceil(d)):d;
}
function axisTicks(domain,scale='linear',integer=false,count=5){
 if(!domain||!domain.every(finite)||domain[0]>=domain[1])return [];
 count=Math.max(2,Math.min(10,Math.round(count)||5));
 const [lo,hi]=domain,rawLo=inverse(lo,scale),rawHi=inverse(hi,scale),out=[];
 const push=(raw,v=transform(raw,scale))=>{if(finite(raw)&&finite(v)&&v>=lo-1e-10*Math.max(1,Math.abs(lo))&&v<=hi+1e-10*Math.max(1,Math.abs(hi))&&(!integer||Number.isInteger(raw)))out.push({raw:Object.is(raw,-0)?0:raw,value:v,label:Math.abs(raw)>=1e7||(raw!==0&&Math.abs(raw)<1e-6)?Number(raw.toPrecision(3)).toExponential().replace('e+','e'):integer?String(raw===0?0:raw):String(Number(raw.toPrecision(6)))});};
 if(integer&&scale!=='linear'){
   if(scale==='log'){const a=Math.max(0,Math.floor(lo)),b=Math.min(15,Math.ceil(hi));for(let k=a;k<=b;k++)for(const f of [1,2,5])push(f*10**k);}
   else{for(const sign of [-1,1])for(let k=0;k<=15;k++)for(const f of [1,2,5])push(sign*f*10**k);push(0);}
   if(!out.length&&finite(rawLo)&&finite(rawHi)){const a=Math.ceil(rawLo),b=Math.floor(rawHi);if(a<=b){push(a);if(b!==a)push(b);}}
 }else{
   const a=integer?Math.ceil(lo):lo,b=integer?Math.floor(hi):hi,step=niceStep(b-a,count,integer);
   if(a<=b&&step>0){const first=Math.ceil(a/step-1e-11),last=Math.floor(b/step+1e-11);for(let i=first;i<=last&&out.length<100;i++){const x=i*step;push(integer?Math.round(x):inverse(x,scale),x);}}
   if(!out.length&&a<=b){const x=integer?Math.round((a+b)/2):(a+b)/2;push(integer?x:inverse(x,scale),x);}
 }
 // A signed physical domain must not lose one sign merely because the
 // rounded tick step is wider than that half of the interval.
 if(scale!=='log'&&lo<0&&hi>0){
   const addSign=(sign,edge)=>{if(out.some(t=>sign*t.raw>0))return;const span=Math.abs(edge),step=niceStep(span,3,integer);
     const x=sign*(step>0?Math.floor(span/step+1e-12)*step:0);
     if(sign*x>0)push(integer?Math.round(x):inverse(x,scale),x);
     if(!integer&&!out.some(t=>sign*t.raw>0))push(inverse(edge,scale),edge);
   };
   addSign(-1,lo);addSign(1,hi);if(!out.some(t=>t.raw===0))push(0);
 }
 out.sort((a,b)=>a.value-b.value);
 const unique=out.filter((x,i)=>i===0||x.label!==out[i-1].label);
 if(unique.length<=count+1)return unique;
 const stride=Math.ceil((unique.length-1)/(count-1));return unique.filter((x,i)=>i===0||i===unique.length-1||i%stride===0||(lo<0&&hi>0&&x.raw===0));
}
function binAxis(points,domain,n,axis,opt={}){
 const max=opt.max||80,requested=Math.max(2,Math.min(max,Math.round(n)||24));if(!domain)return null;
 const mode=opt.mode||'uniform',isInteger=!!opt.integer&&opt.scale==='linear'&&mode!=='uniform';
 if(isInteger){
   const offset=opt.integer==='half' ? 0.5 : 0;
   const values=points.map(p=>p.raw[axis]);if(values.some(v=>!Number.isInteger(v-offset)))throw Error('Integer bins require integer coordinate values');if(!values.length)return null;
   let lo=Infinity,hi=-Infinity;for(const x of values){lo=Math.min(lo,x);hi=Math.max(hi,x);}
   const span=hi-lo+1;if(!Number.isSafeInteger(span)||span<=0)throw Error('Integer bin span invalid');
   const step=mode==='unit'?1:Math.max(1,Math.ceil(span/requested)),count=Math.ceil(span/step);
   if(count>512)throw Error('Integer bins exceed 512 per axis; narrow the range or use grouped bins.');
   return {domain:[lo-.5,lo-.5+step*count],count,step,mode:(offset?'half-integer':'integer')+(mode==='unit'?'-unit':'-grouped')};
 }
 return {domain:domain.slice(),count:requested,step:(domain[1]-domain[0])/requested,mode:'uniform-transformed'};
}

function bins2D(points,domains,nx=24,ny=24,axes=[0,1],weightKey='',options={}){
 if(options.colourStatistic&&!['single','mean'].includes(options.colourStatistic))throw Error('Unknown colour statistic');
 const ax=binAxis(points,domains[axes[0]],nx,axes[0],{mode:options.mode,integer:options.integer?.[axes[0]],scale:options.scales?.[axes[0]]||'linear'}),ay=binAxis(points,domains[axes[1]],ny,axes[1],{mode:options.mode,integer:options.integer?.[axes[1]],scale:options.scales?.[axes[1]]||'linear'}),z=[0,1,2].find(i=>!axes.includes(i)),m=new Map();if(!ax||!ay||z===undefined)return [];
 const a=ax.domain,b=ay.domain;nx=ax.count;ny=ay.count;
 for(const [pointIndex,p] of points.entries()){const fx=normalize(p.v[axes[0]],a),fy=normalize(p.v[axes[1]],b);if(!finite(fx)||!finite(fy)||fx<0||fx>1||fy<0||fy>1)continue;
 const i=Math.min(nx-1,Math.floor(fx*nx)),j=Math.min(ny-1,Math.floor(fy*ny)),key=i+','+j;let bin=m.get(key);if(!bin){bin={i,j,count:0,sum:0,x_bin_mode:ax.mode,y_bin_mode:ay.mode,x_bin_width:ax.step,y_bin_width:ay.step,x0:a[0]+i*(a[1]-a[0])/nx,x1:a[0]+(i+1)*(a[1]-a[0])/nx,y0:b[0]+j*(b[1]-b[0])/ny,y1:b[0]+(j+1)*(b[1]-b[0])/ny};m.set(key,bin);}bin.count++;bin.sum+=p.raw[z];(bin.values||=[]).push(p.raw[z]);if(bin.count===1){bin.single_value=p.raw[z];bin.single_sigma=p.ds[z]?.s??null;bin.single_label=p.row.label||'';bin.single_id=p.row.id||'';bin.single_point_index=pointIndex;}else{bin.single_value=null;bin.single_sigma=null;bin.single_label=null;bin.single_id=null;bin.single_point_index=null;}
 if(options.colourStatistic){(bin.colourValues||=[]).push(p.colour);(bin.colourDatums||=[]).push(p.colourDatum||field(p.row,options.colourKey));}
 const weight=weightKey?field(p.row,weightKey)?.v:1;
 if(finite(weight)&&weight>0){
  bin.weightCount=(bin.weightCount||0)+1;
  const scale=Math.max(bin.weightScale||0,weight),old=(bin.scaledWeight||0)*((bin.weightScale||0)/scale),next=weight/scale,total=old+next;
  bin.weightedMean=old?bin.weightedMean*(old/total)+p.raw[z]*(next/total):p.raw[z];bin.scaledWeight=total;bin.weightScale=scale;
 }
 }
 return [...m.values()].map(({values,colourValues,colourDatums,...b})=>{
 const weightSum=(b.scaledWeight||0)*(b.weightScale||0),extra={};
 if(options.colourStatistic){const a=colourValues.filter(finite),single=b.count===1&&a.length===1,d=single?colourDatums[0]:null,v=options.colourStatistic==='single'?(single?a[0]:null):a.length?summarize(a).mean:null;
 Object.assign(extra,{colour_statistic:options.colourStatistic,colour_value:finite(v)?v:null,colour_n:a.length,colour_missing:b.count-a.length,colour_sigma:d?.s??null,colour_value_extrapolated:colourDatums.some(d=>d?.estimated),colour_sigma_extrapolated:colourDatums.some(d=>d?.sigmaEstimated)});}
 return {...b,...summarize(values),value:b.single_value,value_status:b.count===1?'single':'multiple',weightCount:b.weightCount||0,weightSum:finite(weightSum)?weightSum:null,weightedMean:b.weightCount&&finite(b.weightedMean)?b.weightedMean:null,...extra};
 });
}
function bins1D(points,domain,n=32,axis=2,options={}){
 const a=binAxis(points,domain,n,axis,{mode:options.mode,integer:options.integer?.[axis],scale:options.scales?.[axis]||'linear',max:100});if(!a)return [];
 domain=a.domain;n=a.count;
 const out=Array.from({length:n},(_,i)=>({lo:domain[0]+i*(domain[1]-domain[0])/n,hi:domain[0]+(i+1)*(domain[1]-domain[0])/n,count:0,bin_mode:a.mode,bin_width:a.step}));
 for(const [pointIndex,p] of points.entries()){const t=normalize(p.v[axis],domain);if(finite(t)&&t>=0&&t<=1){const b=out[Math.min(n-1,Math.floor(t*n))];b.count++;b.single_point_index=b.count===1?pointIndex:null;b.single_id=b.count===1?p.row.id||'':null;b.single_label=b.count===1?p.row.label||'':null;}}return out;
}


const palettes={viridis:['#440154','#3b528b','#21918c','#5ec962','#fde725'],plasma:['#0d0887','#7e03a8','#cc4778','#f89540','#f0f921'],coolwarm:['#3b4cc0','#8db0fe','#dddddd','#f4987a','#b40426'],magma:['#000004','#51127c','#b73779','#fc8961','#fcfdbf'],accessible:['#0072b2','#56b4e9','#009e73','#e69f00','#d55e00']};
function cssColourHex(value){
 if(/^#[0-9a-f]{6}$/i.test(value))return value.toLowerCase();
 const rgb=/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(value),hsl=/^hsl\(\s*([-+.\deE]+),\s*([-+.\deE]+)%,\s*([-+.\deE]+)%\s*\)$/.exec(value);
 let a;if(rgb)a=rgb.slice(1).map(Number);else if(hsl){const h=((Number(hsl[1])%360+360)%360)/60,s=Number(hsl[2])/100,l=Number(hsl[3])/100,b=s*Math.min(l,1-l),f=k=>Math.round(255*(l-b*Math.max(-1,Math.min((k+h)%12-3,9-(k+h)%12,1))));a=[f(0),f(8),f(4)];}else throw Error('Unsupported chart colour');
 if(a.some(x=>!Number.isFinite(x)||x<0||x>255))throw Error('Invalid chart colour');return '#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
}
Object.assign(palettes,{'con-rainbow':['#6035ed','#ed3535'],'con-diverging':['#174ee3','#fafafa','#e31717'],'con-viridis':['#440154','#46327e','#365c8d','#277f8e','#1fa187','#4ac26d','#9fda3a','#fde725']});
Object.assign(palettes,{"cividis":["#00224e","#434e6c","#7d7c78","#bcae6c","#fee838"],"inferno":["#000004","#57106e","#bc3754","#f98e09","#fcffa4"],"ocean":["#f7fcfd","#ccece6","#66c2a4","#238b8d","#084081"],"blues":["#f7fbff","#c6dbef","#6baed6","#2171b5","#08306b"],"amber":["#ffffe5","#fee391","#fec44f","#d95f0e","#662506"],"graphite":["#ffffff","#c7c7c7","#888888","#454545","#111111"],"navy-rust":["#144778","#2885b4","#badcea","#f3f2ed","#f5c99e","#df693f","#90233a"],"teal-clay":["#014636","#35978f","#f5f5f5","#df915d","#8c2d04"],"purple-green":["#40004b","#9970ab","#f7f7f7","#5aae61","#00441b"],"blue-red":["#053061","#4393c3","#f7f7f7","#d6604d","#67001f"],"violet-gold":["#542788","#998ec3","#f7f7f7","#f1a340","#b35806"],"indigo-lime":["#281151","#443983","#21918c","#5ec962","#e6f598"],"plasma":["#0d0887","#7e03a8","#cc4778","#f89540","#f0f921"],"viridis":["#440154","#3b528b","#21918c","#5ec962","#fde725"],"magma":["#000004","#51127c","#b73779","#fc8961","#fcfdbf"],"coolwarm":["#3b4cc0","#8db0fe","#dddddd","#f4987a","#b40426"],"plasma-reverse":["#f0f921","#f89540","#cc4778","#7e03a8","#0d0887"],"viridis-reverse":["#fde725","#5ec962","#21918c","#3b528b","#440154"],"cividis-reverse":["#fee838","#bcae6c","#7d7c78","#434e6c","#00224e"],"graphite-reverse":["#111111","#454545","#888888","#c7c7c7","#ffffff"],"navy-rust-reverse":["#90233a","#df693f","#f5c99e","#f3f2ed","#badcea","#2885b4","#144778"],"teal-clay-reverse":["#8c2d04","#df915d","#f5f5f5","#35978f","#014636"],"blue-red-reverse":["#67001f","#d6604d","#f7f7f7","#4393c3","#053061"],"purple-green-reverse":["#00441b","#5aae61","#f7f7f7","#9970ab","#40004b"]});
function color(v,domain,palette='viridis'){
 if(finite(v)&&domain&&['con-rainbow','con-diverging'].includes(palette)){
  const t=Math.max(0,Math.min(1,normalize(v,domain)));
  if(palette==='con-rainbow')return cssColourHex('hsl('+((1-t)*270)+',85%,52%)');
  const zero=(0-domain[0])/(domain[1]-domain[0]),a=t<zero?(zero>0?(zero-t)/zero:0):(zero<1?(t-zero)/(1-zero):0);
  return cssColourHex('hsl('+(t<zero?220:0)+',80%,'+(96-50*Math.min(1,a))+'%)');
 }
 if(!finite(v)||!domain)return '#9ca3af';const p=Object.hasOwn(palettes,palette)?palettes[palette]:palettes.viridis;const t=Math.max(0,Math.min(1,normalize(v,domain))),n=t*(p.length-1),i=Math.min(p.length-2,Math.floor(n)),f=n-i;
 const a=p[i].slice(1).match(/../g).map(x=>parseInt(x,16)),b=p[i+1].slice(1).match(/../g).map(x=>parseInt(x,16));
 return '#'+a.map((x,j)=>Math.round(x+f*(b[j]-x)).toString(16).padStart(2,'0')).join('');
}


function nearest(screen,x,y,radius=14){let best=null,dist=radius**2;for(const p of screen){const d=(p.x-x)**2+(p.y-y)**2;if(d<=dist){dist=d;best=p;}}return best;}
// Only for computed chain display. Leave source tokens and numeric exports intact.
function chainDisplay(token){
 const raw=String(token), match=/^(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)(#?)$/i.exec(raw);
 if(!match)return raw;
 const n=Number(match[1]);
 if(!Number.isFinite(n)||Number.isInteger(n))return raw;
 const candidate=Number(n.toPrecision(15));
 return Math.abs(n-candidate)<=Math.abs(n)*Number.EPSILON && Number.isFinite(candidate)
   ? String(candidate)+match[2] : raw;
}
function uncertainty(d,notation='plusminus',show=true){
 if(!d)return '—';const v=String(d.v)+(d.estimated?'#':'');if(!show)return v;if(d.s===null)return notation==='plusminus'?v+' ± ?':v+'(?)';
 const s=String(d.s)+(d.sigmaEstimated?'#':'');if(notation==='plusminus')return v+' ± '+s;
 const decimals=x=>{const [a,b='0']=String(x).toLowerCase().split('e');return Math.max(0,(a.split('.')[1]||'').length-Number(b));};
 const n=Math.max(decimals(d.v),decimals(d.s));if(n>18||Math.abs(d.v)>=1e21||Math.abs(d.s)*10**n>Number.MAX_SAFE_INTEGER)return v+' ± '+s;
 return d.v.toFixed(n)+(d.estimated?'#':'')+'('+Math.round(d.s*10**n)+(d.sigmaEstimated?'#':'')+')';
}


/* Figure labels only: a computed value can carry ten or more digits. When the uncertainty has more than four significant
   digits it is rounded to two and the value to the same place. Stored values, details and exports are unchanged. */
function labelRounded(d,show=true){
 if(!d||!finite(d.v))return d;
 const digits=x=>String(x).replace(/e.*$/i,'').replace(/[-+.#]/g,'').replace(/^0+/,'').length;
 if(!show||d.s===null||!(d.s>0)){
  const raw=d.rawV===undefined?String(d.v):String(d.rawV);
  if(digits(raw)<=9)return d;
  const v=Number(d.v.toPrecision(7));return {...d,v,rawV:undefined,rawS:undefined};
 }
 if(digits(d.rawS===undefined?d.s:d.rawS)<=4)return d;
 const place=Math.floor(Math.log10(d.s))-1,decimals=Math.min(18,Math.max(0,-place)),unit=10**place;
 const fix=x=>(place>0?Math.round(x/unit)*unit:x).toFixed(decimals);
 const v=fix(d.v),s=fix(d.s);
 return {...d,v:Number(v),s:Number(s),rawV:v+(d.estimated?'#':''),rawS:s+(d.sigmaEstimated?'#':'')};
}
// Compact figure text does not manufacture an uncertainty; exports are unchanged.
function compactUncertainty(d,notation='plusminus',show=true,exact=false){
 if(!d)return '—';
 const withSigma=show&&!exact&&d.s!==null&&(d.s>0||d.sigmaEstimated);
 // Labels without a shown uncertainty stay readable: seven significant digits, not the full binary expansion.
 if(!withSigma&&!exact&&finite(d.v))d={...d,v:Number(d.v.toPrecision(7))};
 if(withSigma)d=labelRounded(d,true); // figure text: an uncertainty to two digits, the value to the same place
 return uncertainty(d,notation,withSigma);
}
function delimited(headers,rows,sep=','){const enc=v=>{if(v===null||v===undefined)return '';let s=String(v);if(typeof v==='string'&&/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;return /["\r\n,\t]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};return [headers,...rows].map(r=>r.map(enc).join(sep)).join('\r\n')+'\r\n';}
/* Ground-state, one-to-one coordinate join only. No cross-source covariance is assumed. */
function joinReference(data,reference,obsKey,refKey,scale=1,refLabel='Evaluated reference'){
 const obs=data.columns.find(x=>x.key===obsKey);if(!obs||!finite(scale)||scale<=0)throw Error('Invalid comparison columns or scale');
 const coordinate=row=>Number.isInteger(row.Z)&&Number.isInteger(row.N)&&row.Z>=0&&row.N>=0&&row.A===row.Z+row.N?row.Z+','+row.N:null;
 const grounded=row=>['g','ground','0','coordinate'].includes(String(row.state).toLowerCase());
 const refs=new Map(),refDup=new Set(),obsCount=new Map();
 for(const row of reference.rows){const key=coordinate(row);if(!key||!grounded(row))continue;if(refs.has(key))refDup.add(key);refs.set(key,row);}
 for(const row of data.rows){const key=coordinate(row);if(key&&grounded(row))obsCount.set(key,(obsCount.get(key)||0)+1);}
 let matched=0,ambiguous=0,unmatched=0;
 const rows=data.rows.map(row=>{
  const key=coordinate(row),v=field(row,obsKey),ref=key&&refs.get(key),q=ref&&field(ref,refKey),values={...row.values};
  values.reference_value=null;values.source_minus_reference=null;
  if(!key||!grounded(row)||obsCount.get(key)!==1||refDup.has(key)){ambiguous++;}
  else if(!v||!q||!finite(q.v*scale)){unmatched++;}
  else{
   const rv=q.v*scale,rs=q.s==null?null:q.s*scale;
   values.reference_value=datum(rv,rs,q.estimated,q.sigmaEstimated,q.basis||refLabel+' marginal uncertainty');
   values.source_minus_reference=datum(v.v-rv,null,v.estimated||q.estimated,v.sigmaEstimated||q.sigmaEstimated,'Cross-source covariance unavailable; central difference only, no significance inferred');
   matched++;
  }
  return {...row,values};
 });
 return {...data,columns:[...data.columns,{key:'reference_value',label:refLabel,unit:obs.unit},{key:'source_minus_reference',label:'Source − '+refLabel,unit:obs.unit}],rows,comparison:{matched,ambiguous,unmatched}};
}
/* Export scientific values independently of camera, notation and plot style.
   A source token carries the prefix "raw:" so it stays text, without an
   executable formula or spreadsheet numeric coercion. Empty means unavailable.
   Auxiliary variables retain unknown/invalid values, not substituted zeroes. */
function exportRows(prepared,keys,units,scales,context={}){
 const axes=['x','y','z'],aux=['colour','weight','marker_size'];
 const token=x=>x==null||x===''?null:'raw:'+String(x);
 const headers=['source','id','nuclide','Z','N','A','state','reference',...axes.flatMap(a=>[a+'_column',a+'_unit',a+'_scale',a+'_value',a+'_sigma',a+'_value_extrapolated',a+'_sigma_extrapolated',a+'_uncertainty_basis']), 'colour_value',
   'catalogue_state_id','panel',...axes.flatMap(a=>[a+'_raw_value_token',a+'_raw_sigma_token']),
   'colour_column','colour_unit','colour_sigma','colour_value_extrapolated','colour_sigma_extrapolated','colour_uncertainty_basis',
   'weight_column','weight_unit','weight_value','weight_status',
   'marker_size_column','marker_size_unit','marker_size_value','overlay_membership','publication_status','assignment_status','source_line','source_spin_parity','source_kind','scenario_id','annotation','evaluated_value_raw','evaluated_sigma_raw','scenario_shift_keV'];
 if(context.projectionGroup)headers.push('projection_group_by','projection_group_value','projection_line_mode','projection_selected_groups','projection_group_line_colours','projection_selected_group_errors');
 return [headers,...prepared.points.map(p=>{
   const colour=context.colour||{},weight=context.weight||{},size=context.marker_size||{};
   const cd=colour.key?field(p.row,colour.key):null,wd=weight.key?field(p.row,weight.key):null,sd=size.key?field(p.row,size.key):null;
   const wv=weight.key?wd?.v??null:1;
   const wstatus=!weight.key?'unit_weight':!finite(wv)?'missing':wv<=0?'nonpositive_excluded':'positive';
   return [p.row.source,p.row.id,p.row.label,p.row.Z,p.row.N,p.row.A,p.row.state,p.row.reference||'',...p.ds.flatMap((d,i)=>[keys[i],units[i],scales[i],d.v,d.s,d.estimated,d.sigmaEstimated,d.basis]),p.colour,
      p.row.catalogueState||'',context.panel??null,...p.ds.flatMap(d=>[token(d.rawV),token(d.rawS)]),
      colour.label||'',colour.unit||'',cd?.s??null,cd?.estimated??null,cd?.sigmaEstimated??null,cd?.basis||'',
      weight.label||'Unit weight',weight.unit||'',wv,wstatus,
      size.label||'Fixed size',size.unit||'',sd?.v??null,Array.isArray(p.row.overlays)?p.row.overlays.join(';'):'',p.row.publication_status||'',p.row.assignment_status||'',p.row.sourceLine||'',p.row.spinParity||'',p.row.sourceKind||'',p.row.scenarioId||'',p.row.annotation||'',token(p.row.evaluatedValueRaw),token(p.row.evaluatedSigmaRaw),number(p.row.scenarioShift),...(context.projectionGroup?[context.projectionGroup.group,projectionGroup(p,context.projectionGroup.group),context.projectionGroup.lineMode,context.projectionGroup.selectedGroups,!!context.projectionGroup.groupColour,!!context.projectionGroup.groupErrors]:[])];
 })];
}
function exportPoints(prepared,keys,units,scales,sep=',',context={}){const [head,...rows]=exportRows(prepared,keys,units,scales,context);return delimited(head,rows,sep);}
function utf8(s){
 if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(s);
 const a=encodeURIComponent(s),out=[];for(let i=0;i<a.length;i++){if(a[i]==='%'){out.push(parseInt(a.slice(i+1,i+3),16));i+=2;}else out.push(a.charCodeAt(i));}return Uint8Array.from(out);
}
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function zipStore(entries){
 const files=entries.map(([name,body])=>({name:utf8(name),data:typeof body==='string'?utf8(body):body}));
 let length=22;for(const f of files){f.crc=crc32(f.data);length+=76+2*f.name.length+f.data.length;}
 const out=new Uint8Array(length),v=new DataView(out.buffer);let p=0;
 const u16=x=>{v.setUint16(p,x,true);p+=2;},u32=x=>{v.setUint32(p,x,true);p+=4;},bytes=x=>{out.set(x,p);p+=x.length;};
 for(const f of files){f.offset=p;u32(0x04034b50);u16(20);u16(0x0800);u16(0);u16(0);u16(33);u32(f.crc);u32(f.data.length);u32(f.data.length);u16(f.name.length);u16(0);bytes(f.name);bytes(f.data);}
 const start=p;
 for(const f of files){u32(0x02014b50);u16(20);u16(20);u16(0x0800);u16(0);u16(0);u16(33);u32(f.crc);u32(f.data.length);u32(f.data.length);u16(f.name.length);u16(0);u16(0);u16(0);u16(0);u32(0);u32(f.offset);bytes(f.name);}
 const size=p-start;u32(0x06054b50);u16(0);u16(0);u16(files.length);u16(files.length);u32(size);u32(start);u16(0);
 if(p!==length)throw Error('ZIP byte count mismatch');return out;
}
function xlsx(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error('No rows');
 if(rows.length*Math.max(...rows.slice(0,1).map(r=>r.length))>1000000)throw Error('XLSX limit: 1,000,000 cells. Export complete CSV/TXT instead.');
 const esc=x=>String(x).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
 const col=i=>{let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
 const sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((x,j)=>{if(x==null)return '';const id=col(j)+(i+1);if(finite(x))return '<c r="'+id+'"><v>'+String(x)+'</v></c>';if(typeof x==='boolean')return '<c r="'+id+'" t="b"><v>'+(x?1:0)+'</v></c>';return '<c r="'+id+'" t="inlineStr"><is><t xml:space="preserve">'+esc(x)+'</t></is></c>';}).join('')+'</row>').join('')+'</sheetData></worksheet>';
 return zipStore([
 ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
 ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Nuclear data" sheetId="1" r:id="rId1"/></sheets></workbook>'],
 ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
 ['xl/worksheets/sheet1.xml',sheet]]);
}
function validatedSettings(raw,keys){const o=raw&&typeof raw==='object'?raw:{};const axis=Array.isArray(o.keys)&&o.keys.length===3&&o.keys.every(k=>keys.includes(k))?o.keys.slice():null,scales=Array.isArray(o.scales)&&o.scales.length===3&&o.scales.every(k=>['linear','log','symlog'].includes(k))?o.scales.slice():['linear','linear','linear'],num=(x,d,lo,hi)=>finite(x)?Math.max(lo,Math.min(hi,x)):d;return {keys:axis,scales,camera:{az:num(o.camera?.az,38,-180,180),el:num(o.camera?.el,26,-85,85),zoom:num(o.camera?.zoom,1,.25,5),panX:num(o.camera?.panX,0,-2000,2000),panY:num(o.camera?.panY,0,-2000,2000)},mode:['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','heat-sum','heat-value','hist1d'].includes(o.mode)?o.mode:'scatter',plane:['3d','xy','xz','yz'].includes(o.plane)?o.plane:'3d',palette:Object.hasOwn(palettes,o.palette)?o.palette:'viridis'};}


// Independent gates in original physical units. Missing sigma is never treated as zero.
function numericGate(key,lo,hi,kind='value'){
 if(!key)return null;
 const bound=x=>{if(x==null||String(x).trim()==='')return null;const v=number(x);if(v===null)throw Error('Invalid numeric gate limit');return v;};
 const a=bound(lo),b=bound(hi);if(a!==null&&b!==null&&a>b)throw Error('Gate minimum exceeds maximum');
 if(!['value','sigma','abs'].includes(kind))throw Error('Invalid gate quantity');
 if(kind!=='value'&&((a!==null&&a<0)||(b!==null&&b<0)))throw Error('Absolute value and sigma limits must be nonnegative');
 return {key,lo:a,hi:b,kind};
}
function filterRecords(rows,opt={}){
 const gates=(opt.gates||[]).filter(Boolean),state=opt.state||'all',counts={numericGate:0,missingGateValue:0,stateGate:0,coordinateGate:0},out=[];
 const within=(v,lo,hi)=>finite(v)&&(lo==null||v>=lo)&&(hi==null||v<=hi);
 for(const row of rows){
   const g=opt.coordinates;
   if(g?.enabled&&(!Number.isInteger(row.Z)||!Number.isInteger(row.N)||row.Z<0||row.N<0||!within(row.Z,g.zMin,g.zMax)||!within(row.N,g.nMin,g.nMax)||!within(row.Z+row.N,g.aMin,g.aMax))){counts.coordinateGate++;continue;}
   const s=String(row.state??'').toLowerCase(),ground=['g','ground','0'].includes(s),coordinate=s==='coordinate',isomer=/^(?:m\d*|[npqrxij]|\d+)$/.test(s)&&!ground;
   if(state!=='all'&&!({ground,coordinate,isomer,other:!ground&&!coordinate&&!isomer})[state]){counts.stateGate++;continue;}
   let reason=null;
   for(const g of gates){
     const d=field(row,g.key),v=g.kind==='sigma'?d?.s:g.kind==='abs'&&finite(d?.v)?Math.abs(d.v):d?.v;
     if(!finite(v)){reason='missingGateValue';break;}
     if(!within(v,g.lo,g.hi)){reason='numericGate';break;}
   }
   if(reason){counts[reason]++;continue;}out.push(row);
 }
 return {rows:out,excluded:counts,total:rows.length};
}
// R13.2: record selection is separate from display and source preservation.
// Pairing availability means a finite value of the named mass-derived
// observable; never calculate it from unrelated imported columns.
const pairingRequirements=Object.freeze({p3n:['d3n'],p3p:['d3p'],p5n:['d5n'],p5p:['d5p'],p5both:['d5n','d5p']});
// Match only actual pairing observables, never their uncertainty, residual,
// reference difference, or another column merely sharing a Unicode prefix.
function pairingLabelMatches(label,unit,id){
 const p=/^d([35])([np])$/.exec(id);if(!p)return false;
 const sub=p[2]==='n'?'ₙ':'ₚ',sup=p[1]==='3'?'³':'⁵',tag='Δ'+sub+'⁽'+sup+'⁾';
 const q=columnParts(label,unit),name=q.name.toLowerCase();
 if(q.unit&&!/^(?:eV|keV|MeV)$/.test(q.unit))return false;
 return [id,tag,tag+' (pairing)',tag+' (pairing, '+p[1]+'-point)'].some(x=>x.toLowerCase()===name);
}
function physicalColumn(columns,id,observableLabel=''){
 if(!/^d[35][np]$/.test(id))return '';
 const exact=columns.filter(c=>c.key===id);
 if(exact.length===1)return exact[0].key;
 if(exact.length>1)return '';
 const candidates=columns.filter(c=>pairingLabelMatches(c.label,c.unit,id));
 if(candidates.length)return candidates.length===1?candidates[0].key:'';
 // An explicitly identified one-observable snapshot may use a generic value
 // column. Do not infer the physical identity of an arbitrary local table.
 if(!pairingLabelMatches(observableLabel,'',id))return '';
 const values=columns.filter(c=>{const q=columnParts(c.label,c.unit);
  return q.name.toLowerCase()==='value'&&(!q.unit||/^(?:eV|keV|MeV)$/.test(q.unit));});
 return values.length===1?values[0].key:'';
}
function weightSummary(rows,key=''){
 const counts={positive:0,missing:0,nonpositive:0,unit:0,total:rows.length};
 for(const r of rows){if(!key){counts.unit++;continue;}const v=field(r,key)?.v;if(!finite(v))counts.missing++;else if(v>0)counts.positive++;else counts.nonpositive++;}
 return counts;
}
function scientificCohort(rows,opt={}){
 const q=filterRecords(rows,opt),counts={...q.excluded,quality:0,nuclearCategory:0,pairing:0};
 const mode=opt.quality||'all',key=opt.qualityKey||'',category=opt.nuclearCategory||'all',pair=opt.pairingKeys||[];
 if(!['all','available','measured','extrapolated','known_sigma','unknown_sigma','missing'].includes(mode))throw Error('Unknown quality filter');
 if(mode!=='all'&&!key)throw Error('Select a column for the quality filter');
 const result=[];
 for(const r of q.rows){
  const d=field(r,key),present=finite(d?.v),flagged=!!(d?.estimated||d?.sigmaEstimated);
  const good=mode==='all'||mode==='available'&&present||mode==='measured'&&present&&!flagged||mode==='extrapolated'&&present&&flagged||mode==='known_sigma'&&present&&finite(d.s)||mode==='unknown_sigma'&&present&&!finite(d.s)||mode==='missing'&&!present;
  if(!good){counts.quality++;continue;}
  if(pair.some(k=>!k||!finite(field(r,k)?.v))){counts.pairing++;continue;}
  if(category!=='all'){
   const z=r.Z,n=r.N,a=z+n,valid=Number.isSafeInteger(z)&&Number.isSafeInteger(n)&&z>=0&&n>=0&&a>0&&r.A===a,magic=[2,8,20,28,50,82,126];
   const ok=valid&&({nz:n===z,nz1:Math.abs(n-z)===1,nz2:Math.abs(n-z)<=2,prich:n<z,nrich:n>z,magicN:(globalThis.ZGShells?.shells.N||magic).includes(n),magicZ:(globalThis.ZGShells?.shells.Z||magic).includes(z),magic:(globalThis.ZGShells?.shells.N||magic).includes(n)||(globalThis.ZGShells?.shells.Z||magic).includes(z),evenA:a%2===0,oddA:a%2===1,ee:z%2===0&&n%2===0,eo:z%2===0&&n%2===1,oe:z%2===1&&n%2===0,oo:z%2===1&&n%2===1})[category];
   if(!ok){counts.nuclearCategory++;continue;}
  }
  result.push(r);
 }
 return {rows:result,excluded:counts,total:rows.length};
}

function classIndex(value,edges,boundary='upper'){
 if(!finite(value))return null;let i=0;while(i<edges.length&&(boundary==='lower'?value>=edges[i]:value>edges[i]))i++;return i;
}
// Automatic colour limits only. Keep measured values, quantile breaks and
// user-specified limits untouched. Refine the grid if padding exceeds 20%.
function outwardDomain(domain,classes){
 const [a,b]=domain,span=b-a;
 if(!finite(span)||span<=0)return domain;
 for(let step=10**Math.floor(Math.log10(span/10)),k=0;k<5&&step>0;k++,step/=10){
  const clean=x=>Number(x.toPrecision(15));
  let i=Math.floor(a/step),j=Math.ceil(b/step);
  if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j))break;
  if(clean((i+1)*step)<=a)i++;
  if(clean((j-1)*step)>=b)j--;
  const extra=(classes-(j-i)%classes)%classes;
  let down=Math.floor(extra/2);
  if(a>=0)down=Math.min(down,i);
  if(b<=0)down=Math.max(down,extra+j);
  const lo=clean((i-down)*step),hi=clean((j+extra-down)*step);
  if(lo<=a&&hi>=b&&hi-lo<=span*1.20000000001)return [lo,hi];
 }
 return domain;
}
function colourMapping(values,options={},fallbackDomain=null){
 const data=values.filter(finite),method=options.method||'continuous';
 if(!['continuous','equal','quantile','manual','zero'].includes(method))throw Error('Invalid colour class mode');
 const count=Math.max(2,Math.min(20,Math.round(number(options.count)??9)));
 const bound=x=>x==null||String(x).trim()===''?null:number(x);
 let lo=bound(options.lo),hi=bound(options.hi);
 if((options.lo!=null&&String(options.lo).trim()!==''&&lo===null)||(options.hi!=null&&String(options.hi).trim()!==''&&hi===null))throw Error('Invalid colour range');
 if((lo===null)!==(hi===null)||lo!==null&&lo>=hi)throw Error('Provide both colour limits with min < max, or leave both blank');
 let domain=lo===null?(fallbackDomain||extent(data)): [lo,hi];
 let edges=[];
 if(method==='manual'){
   const raw=Array.isArray(options.edges)?options.edges:String(options.edges??'').trim().split(/[\s,;]+/).filter(Boolean);
   edges=raw.map(number);if(edges.length<1||edges.length>19||edges.some((v,i)=>!finite(v)||(i>0&&v<=edges[i-1])))throw Error('Use 1–19 strictly increasing finite colour class boundaries');
 }
 if(!domain)return {method,domain:null,edges,counts:[],missing:values.length};
 if(method==='zero'){
   const a=Math.max(Math.abs(domain[0]),Math.abs(domain[1]),1e-300);domain=[-a,a];
 }
 const outward=options.roundOut===true&&lo===null&&method!=='manual';
 if(outward){
   // Round the two data extrema independently. Class count controls
   // interior breaks only and must never expand a signed range to ±max.
   domain=outwardDomain(domain,method==='zero'?2*count:1);
 }
 if(method==='equal'||method==='zero'){
   edges=Array.from({length:count-1},(_,i)=>domain[0]+(domain[1]-domain[0])*(i+1)/count);
 }else if(method==='quantile'&&data.length>1){
   const sorted=data.filter(x=>x>=domain[0]&&x<=domain[1]).sort((a,b)=>a-b);
   for(let i=1;i<count&&sorted.length;i++){const p=(sorted.length-1)*i/count,k=Math.floor(p),f=p-k,v=sorted[k]*(1-f)+sorted[Math.min(k+1,sorted.length-1)]*f;if(finite(v)&&v>domain[0]&&v<domain[1]&&(!edges.length||v>edges.at(-1)))edges.push(v);}
 }
 const boundary=options.boundary==='lower'?'lower':'upper',colours=options.colours||null;
 if(colours&&(!Array.isArray(colours)||method!=='manual'||colours.length!==edges.length+1||colours.some(x=>!/^#[0-9a-f]{6}$/i.test(x))))throw Error('Class colours must match the manual boundaries');
 const counts=method==='continuous'?[]:Array(edges.length+1).fill(0);
 if(counts.length)for(const v of data)counts[classIndex(v,edges,boundary)]++;
 return {method,domain,edges,counts,...(outward?{outward:true}:{}),missing:values.length-data.length,...(boundary==='lower'?{boundary}:{}),...(colours?{colours:colours.slice()}: {})};
}
function mappedColor(v,map,palette='viridis'){
 if(!finite(v)||!map?.domain)return '#9ca3af';
 if(map.method==='continuous')return color(v,map.domain,palette);
 return classColour(map,classIndex(v,map.edges,map.boundary),palette);
}
function classColour(map,i,palette='viridis'){const n=map.edges.length+1;return map.colours?.[i]||color(n===1?.5:i/(n-1),[0,1],palette);}
// Class selection is explicit. The class definition is frozen before exclusion.
function applyClassGate(prep,map,selection='all'){
 if(selection==='all')return prep;
 if(map.method==='continuous')throw Error('Enable discrete colour classes before selecting a class');
 if(selection!=='missing'&&(!/^\d+$/.test(String(selection))||Number(selection)>map.edges.length))throw Error('Selected colour class is unavailable');
 const points=prep.points.filter(p=>selection==='missing'?!finite(p.colour):classIndex(p.colour,map.edges,map.boundary)===Number(selection));
 return {...prep,points,domains:[0,1,2].map(i=>extent(points.map(p=>p.v[i]))),colourDomain:map.domain,excluded:{...prep.excluded,colourClass:prep.points.length-points.length}};
}

// Coordinate views are independent of the chosen X/Y/Z display axes. They
// preserve the already selected record cohort and never fabricate a nuclide.
const nuclearPairs={nz:['N','Z'],na:['N','A'],za:['Z','A']};
function nuclearPlane(prep,pair,scale='linear'){
 const axes=nuclearPairs[pair];if(!axes)throw Error('Unknown nuclear plane');
 const points=[];let excluded=0;
 for(const p of prep.points){
  const row=p.row,N=row.N,Z=row.Z,A=row.A;
  if(!Number.isSafeInteger(N)||!Number.isSafeInteger(Z)||!Number.isSafeInteger(A)||N<0||Z<0||A<1||A!==N+Z){excluded++;continue;}
  const a=row[axes[0]],b=row[axes[1]],z=p.ds[2];
  points.push({...p,raw:[a,b,p.raw[2]],v:[a,b,p.v[2]],ds:[datum(a,0,false,false,'Exact nuclear coordinate'),datum(b,0,false,false,'Exact nuclear coordinate'),z]});
 }
 return {...prep,points,domains:[0,1,2].map(i=>extent(points.map(p=>p.v[i]))),excluded:{...prep.excluded,nuclearCoordinates:excluded},coordinatePair:axes.slice(),planeExcluded:excluded};
}
const histogramMetrics={value:'Single cell value',count:'Count',mean:'Mean',weightedMean:'Weighted mean',median:'Median',min:'Minimum',max:'Maximum',std:'Sample standard deviation',sum:'Sum'};
function histogramHeight(bins,metric='count',scale='linear'){
 if(!Object.hasOwn(histogramMetrics,metric))throw Error('Unknown histogram statistic');
 if(!['linear','log','symlog'].includes(scale))throw Error('Unknown histogram height scale');
 const values=bins.map(b=>b[metric]).filter(finite);let lo=0,hi=0;
 for(const x of values){lo=Math.min(lo,x);hi=Math.max(hi,x);}
 const rawDomain=lo===hi?[0,1]:[lo,hi],displayed=values.map(x=>transform(x,scale)).filter(finite);
 let baseline=0,domain=rawDomain;
 if(scale==='symlog')domain=rawDomain.map(x=>transform(x,scale));
 if(scale==='log'){
  if(displayed.length){let a=Infinity,b=-Infinity;for(const x of displayed){a=Math.min(a,x);b=Math.max(b,x);}
   baseline=Math.max(Math.log10(Number.MIN_VALUE),Math.floor(a)-(a===Math.floor(a)?1:0));
   domain=[baseline,Math.max(b,baseline+1e-6)];
  }else domain=[0,1];
 }
 // Missing and nonpositive log heights are not zero measurements.
 return {metric,scale,baseline,rawBaseline:inverse(baseline,scale),rawDomain,domain,colourDomain:metric==='count'?rawDomain:extent(values),missing:bins.length-displayed.length,valid:displayed.length,invalidScale:values.length-displayed.length};
}
function reorderPrepared(prep,order){
 if(order.length!==3||new Set(order).size!==3||order.some(i=>![0,1,2].includes(i)))throw Error('Invalid axis order');
 return {...prep,domains:order.map(i=>prep.domains[i]),points:prep.points.map(p=>({...p,raw:order.map(i=>p.raw[i]),v:order.map(i=>p.v[i]),ds:order.map(i=>p.ds[i])}))};
}
function wallPosition(domains,plane,offset=0){
 const normal={xy:2,xz:1,yz:0}[plane];if(normal===undefined)throw Error('Unknown wall plane');
 const d=domains[normal];return d[0]-(d[1]-d[0])*Math.max(0,Math.min(.25,finite(offset)?offset:0));
}
function wallDomains(domains,planes,offset){
 const out=domains.map(d=>d.slice());for(const q of enabledPlanes(planes)){const i={xy:2,xz:1,yz:0}[q];out[i][0]=wallPosition(domains,q,offset);}return out;
}

function enabledPlanes(list){return ['xy','xz','yz'].filter(k=>Array.isArray(list)&&list.includes(k));}
function projectToPlane(v,domains,plane,offset=0){
 const normal={xy:2,xz:1,yz:0}[plane];if(normal===undefined)return null;const p=v.slice();p[normal]=wallPosition(domains,plane,offset);return p;
}
// Reusable figure styles are deliberately separate from data/session settings.
// No source, column selection, physical gate, units, colour thresholds, row
// identities, custom captions or measurement values may enter this schema.
const figureModes=['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-value','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','heat-sum','hist1d'];
const figureFormatFields=Object.freeze({
 studio3d:Object.freeze({
  mode:figureModes,plane:['3d','xy','xz','yz'],palette:'palette',marker:['circle','square','triangle','diamond'],
  font:[9,24],size:[1,14],opacity:[.1,1],line:[.3,5],width:[600,6000],ratio:[.8,3],plotHeight:[340,1200],sideHeight:[340,1200],margin:[0,.18],zAspect:[.35,2.5],barWidth:[.2,1],columnOpacity:[.15,1],
  magicGuideStyle:['solid','dashed','double'],magicGuideWidth:[.4,2.5],magicGuideOpacity:[.15,1],template:['custom','single','double','nature-single','nature-double','presentation','poster'],histBase:['xy','xz','yz'],sideBasis:['axes','nuclear'],sideMode:figureModes.filter(k=>k==='scatter'||k==='lines'||k==='hist3d'||k.startsWith('heat-')),sideLayout:['wide','grid'],compositeLayout:['arranged','free'],
  ...Object.fromEntries(['points','grid','axes','legend','tickLabels','titleVisible','dark','autoMarker','nuclideLabels','labelNames','labelValues','labelUncertainty','symbolLegend','legendFlags','legendErrors','legendHighlights','legendOverlays','legendWalls','legendMissing','legendQuantity','barEdges','histTiles','equalNuclear','sideLegend','composite','compositeMain','sharedLegend','mainGeometry','wallLabels','wallIndependent','wallPoints'].map(k=>[k,'bool'])),
  ...Object.fromEntries(['xy','xz','yz'].flatMap(q=>[['side-'+q,'bool'],['wall-'+q,'bool'],['bar-'+q,'bool'],['labels-'+q,'bool'],['composite-'+q,'bool'],['side-mode-'+q,['inherit',...figureModes.filter(k=>k==='scatter'||k==='lines'||k==='hist3d'||k.startsWith('heat-'))]],['side-marker-'+q,['inherit','circle','square','triangle','diamond']],['side-size-'+q,[.4,2.5]],['side-opacity-'+q,[.1,1]],['wall-offset-'+q,[0,.25]],['wall-opacity-'+q,[.05,1]],['wall-shape-'+q,['circle','square','triangle','diamond']],['wall-outline-'+q,'bool'],['wall-front-'+q,'bool'],['wall-label-'+q,'bool']])),
  ...Object.fromEntries(['main','xy','xz','yz'].flatMap(q=>[['layer-dx-'+q,[-100,100]],['layer-dy-'+q,[-100,100]],['layer-scale-'+q,[.25,2.5]],['layer-width-'+q,[.5,2]],['layer-height-'+q,[.5,2]],['layer-opacity-'+q,[.05,1]],['layer-bg-'+q,[0,1]],['layer-order-'+q,[0,20]],['layer-font-'+q,[.75,2]],['layer-line-'+q,[.3,3]]]))
 }),
 chain1d:Object.freeze({chainColourPalette:'palette',chainPalette:'palette',chainFont:[9,24],chainSize:[1,14],chainLine:[.3,5],...Object.fromEntries(['chainPoints','chainLegend','chainColourBar','chainNames','chainValues','chainSigma','chainDark','chainGrid','chainTicks','chainTitleVisible'].map(k=>[k,'bool']))})
});
function validateFigureFormat(workspace,settings,{strict=true}={}){
 const fields=Object.hasOwn(figureFormatFields,workspace)?figureFormatFields[workspace]:null;
 if(!fields||!settings||typeof settings!=='object'||Array.isArray(settings))throw Error('Invalid figure format');
 const out=Object.create(null);
 for(const [k,v] of Object.entries(settings)){
  if(!Object.hasOwn(fields,k)){if(strict)throw Error('Not a figure-format field: '+k);continue;}
  const rule=fields[k];
  if(rule==='bool'){if(v===true||v==='true')out[k]=true;else if(v===false||v==='false')out[k]=false;else throw Error('Invalid figure-format switch: '+k);}
  else if(rule==='palette'){if(typeof v!=='string'||!Object.hasOwn(palettes,v))throw Error('Unknown figure palette');out[k]=v;}
  else if(typeof rule[0]==='number'){const x=number(v);if(x===null||x<rule[0]||x>rule[1])throw Error('Invalid figure-format range: '+k);out[k]=x;}
  else{if(typeof v!=='string'||!rule.includes(v))throw Error('Invalid figure-format option: '+k);out[k]=v;}
 }
 return {schema:'nuclear-studio-format-v1',workspace,settings:out};
}
function figureFormatText(workspace,settings){const f=validateFigureFormat(workspace,settings);return delimited(['key','value'],[['schema',f.schema],['workspace',workspace],...Object.entries(f.settings)],'\t');}
function readFigureFormat(text){
 if(String(text).length>65536)throw Error('Figure format exceeds 64 KiB');
 const t=readTable(text);if(t.header.join(',')!=='key,value')throw Error('Invalid figure-format columns');
 const m=new Map(t.rows);if(m.size!==t.rows.length||m.get('schema')!=='nuclear-studio-format-v1')throw Error('Invalid figure-format schema');
 const workspace=m.get('workspace');m.delete('schema');m.delete('workspace');
 return validateFigureFormat(workspace,Object.fromEntries(m));
}
function figureRecipe(id,workspace){
 const paper={palette:'accessible',font:14,size:4,line:1.4,dark:false,titleVisible:false,legend:true,tickLabels:true,template:'nature-single',width:2103,ratio:1.35};
 const presets=workspace==='chain1d'?{paper:{chainPalette:'accessible',chainFont:14,chainSize:4,chainLine:1.4,chainDark:false,chainTitleVisible:false,chainLegend:true,chainTicks:true},presentation:{chainPalette:'accessible',chainFont:18,chainSize:5,chainLine:1.8,chainDark:false,chainTitleVisible:true,chainLegend:true,chainTicks:true}}:{
  scatter:{mode:'scatter',plane:'3d',palette:'viridis',marker:'circle',size:3.8,points:true,legend:true,composite:false},
  columns:{mode:'hist3d',plane:'3d',palette:'coolwarm',barWidth:.84,columnOpacity:.95,barEdges:true,legend:true,composite:false},
  heat:{mode:'heat-value',plane:'xy',palette:'viridis',legend:true,composite:false},
  projection:{mode:'scatter',plane:'xz',palette:'accessible',marker:'circle',points:true,legend:true,composite:false},
  surface:{mode:'surface',plane:'3d',palette:'viridis',points:true,legend:true,composite:false},
  composite:{mode:'scatter',plane:'3d',composite:true,compositeMain:true,compositeLayout:'arranged',sideBasis:'axes',sideMode:'scatter',sharedLegend:true,'composite-xy':true,'composite-xz':true,'composite-yz':true},
  paper,presentation:{template:'presentation',width:2560,ratio:16/9,font:18,size:5,line:1.8,dark:false,titleVisible:true,legend:true}
 };
 if(!Object.hasOwn(presets,id))throw Error('Unknown figure recipe');
 return validateFigureFormat(workspace,presets[id]);
}
// Preserve exact numeric raw tokens, including negative values and # flags,
// while protecting spreadsheet formula-like free text in all exported cells.
function chainDelimited(table,sep=','){
 const raw=new Set(['value_raw','sigma_raw','x_value_raw','x_sigma_raw','colour_value_raw','colour_sigma_raw']),safeToken=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?#?$/;
 const enc=(v,i)=>{if(v===null||v===undefined)return '';let s=String(v);if(typeof v==='string'&&/^[\t\r\n ]*[=+\-@]/.test(s)&&!(raw.has(table.headers[i])&&safeToken.test(s)))s="'"+s;return /["\r\n,\t]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
 return [table.headers,...table.rows].map(r=>r.map(enc).join(sep)).join('\r\n')+'\r\n';
}

// Restore saved sessions from the earlier true-1D plot-mode branch.
function migrateStudioChainSettings(raw){
 const q={...raw};if(q.chainXColumn==null&&q.chainX!=null){q.chainXColumn=q.chainX;if(q.chainType==='xy'){q.chainXYXMin??=q.chainXMin??'';q.chainXYXMax??=q.chainXMax??'';delete q.chainXMin;delete q.chainXMax;}delete q.chainX;}if(q.chainXErrors==null&&q.chainErrors!=null)q.chainXErrors=q.chainErrors;if(q.workspaceMode||q.mode!=='chain1d')return q;
 q.workspaceMode='chain1d';q.mode='scatter';const type=Object.hasOwn(chainAxes,q.chainFamily)?q.chainFamily:'isotope';
 q.chainType=type;if(type!=='nz'&&q.chainFixed!=null)q[{isotope:'chainFixedZ',isotone:'chainFixedN',isobar:'chainFixedA'}[type]]=q.chainFixed;
 q.chainQuantity=q.chainObservable||q.chainQuantity||'';q.chainCoordinate=chainAxes[type].includes(q.chainCoordinate)?q.chainCoordinate:(type==='isotope'||type==='nz'?'A':'Z');
 q.chainColour=q.colour||'';q.chainMeasured=q.measured??false;q.chainErrors=q.errorMode!=='none';q.chainLegend=q.legend??true;q.chainNames=q.labelNames??false;q.chainValues=q.labelValues??false;q.chainSigma=q.labelUncertainty??true;
 q.chainColourPalette=q.palette||'viridis';q.chainColourMethod=q.classMethod||'continuous';q.chainColourCount=q.classCount??9;q.chainColourEdges=q.classEdges||'';q.chainColourMin=q.classMin??'';q.chainColourMax=q.classMax??'';q.chainColourBoundary=q.classBoundary||'upper';q.chainColourBar=q.legend??true;q.chainGaps=q.gaps??false;
 return q;
}

// Optional manual windows use physical (untransformed) axis values.
// An off switch ignores retained values; blank endpoints are unbounded.
const axisRangeGroups=Object.freeze({
 rangeX:['xmin','xmax'],rangeY:['ymin','ymax'],rangeZ:['zmin','zmax'],
 chainRangeX:['chainXMin','chainXMax'],chainRangeXYX:['chainXYXMin','chainXYXMax'],chainRangeY:['chainYMin','chainYMax']
});
function rangeLimits(enabled,lo,hi){
 if(enabled!==true&&enabled!=='true')return [null,null];
 const parse=x=>{if(x==null||String(x).trim()==='')return null;const n=number(x);if(n===null)throw Error('Invalid axis bound');return n;};
 const a=parse(lo),b=parse(hi);if(a!==null&&b!==null&&a>b)throw Error('Minimum must not exceed maximum');return [a,b];
}
function migrateAxisRangeSettings(raw){
 const q={...raw};if(q.weightEnabled==null)q.weightEnabled=!!q.weight;for(const [flag,keys] of Object.entries(axisRangeGroups))if(q[flag]==null)q[flag]=keys.some(k=>q[k]!=null&&String(q[k]).trim()!=='');return q;
}

// Allow only explicitly public dataset IDs in a popup. Private rows stay in their original tab.
function publicStudioSource(id){return typeof id==='string'&&(/^(ame|states|empty)$/.test(id)||/^model:[A-Za-z0-9_-]{1,48}$/.test(id)||/^(example|compare):[A-Za-z0-9_]+\.csv$/.test(id));}
function sanitizePopupSettings(settings){
 const out=Object.create(null),safeKey=/^(?:source|edition|range[XYZ]|chainRange(?:XYX|X|Y)|[xyz](?:scale|min|max)?|colour|sizecol|weight|weightEnabled|recordFiltersEnabled|gate[12]Enabled|qualityFilter|qualityKey|pairingGate|nuclearCategory|parity|measured|multi|common|extra[123]|active|mode|plane|histAxis|palette|marker|group|errorMode|bins|size|opacity|line|font|renderLimit|points|grid|axes|legend|selectedLabel|connect|gaps|dark|template|width|ratio|notation|showSigma|nz_gate|camera\.(?:(?:xy|xz|yz)\.)?(?:az|el|zoom|panX|panY)|ov-[a-z0-9]+|wall-(?:xy|xz|yz)|wall-mark-(?:xy|xz|yz)|bar-(?:xy|xz|yz)|side-mode-(?:xy|xz|yz)|side-(?:xy|xz|yz)|mark-(?:3d|walls|xy|xz|yz)|binMode|margin|titleVisible|heatOverlay|histMetric|histBase|sideMode|sideBasis|sideLegend|wallOffset|wallOpacity|wallPoints|histTiles|histMarkers|equalNuclear|barOrientation|exportView|plotHeight|sideHeight|sideLayout|zAspect|barWidth|barEdges|columnOpacity|autoMarker|overlayScale|overlayOpacity|magicGuides|highlightNuclide|class(?:Method|Count|Edges|Min|Max|Selection|Boundary|Colours)|workspaceMode|chain(?:ExtraZ|ExtraN|ExtraA|RefErrors|Zoom|PanX|PanY|Ring|PickLabel|FlagOnly|Parity|MaxSigma|Type|FixedZ|FixedN|FixedA|Coordinate|Quantity|XColumn|XScale|XErrors|XYConnect|XYXMin|XYXMax|Colour|ColourPalette|ColourMethod|ColourCount|ColourEdges|ColourMin|ColourMax|ColourBoundary|ColourBar|State|Scale|Measured|Connect|Gaps|Errors|Points|Legend|Names|Values|Sigma|XMin|XMax|YMin|YMax|Palette|Font|Size|Line|Dark|Grid|Ticks|TitleVisible)|magicGuide(?:Style|Width|Opacity)|colourStatistic|magicPointStyle|symbolLegend|legend(?:Flags|Errors|Highlights|Overlays|Walls|Missing|Quantity)|gate[12](?:Key|Kind|Min|Max)|stateGate|localNZ|nMin|nMax|zMin|zMax|aMin|aMax|sigmaKey|sigmaMax|composite|compositeLayout|compositeMain|composite-(?:xy|xz|yz)|layer-(?:dx|dy|scale|opacity|bg)-(?:main|xy|xz|yz)|label-[xy]-(?:main|xy|xz|yz)|wallIndependent|wallLabels|wall-(?:offset|opacity)-(?:xy|xz|yz)|side-(?:marker|size|opacity)-(?:xy|xz|yz)|labels-(?:xy|xz|yz)|autoLabelDensity|magicN|magicZ|referenceNZ|deltaGuide|deltaNZ|chainGuide|chainNumber|tickLabels|magicGuideLabels|magicPoints|nuclideLabels|labelNames|labelValues|labelUncertainty|labelBudget|highlightLabel|dragLayers|dragTarget|exportScreenLayout|sharedLegend|mainGeometry|layer-(?:width|height|order|font)-(?:main|xy|xz|yz)|wall-(?:size|line|shape|outline|front|label|label-x|label-y)-(?:xy|xz|yz))$/;
 for(const [k,v] of Object.entries(settings||{}))if(safeKey.test(k)&&v!=null&&['string','number','boolean'].includes(typeof v)&&String(v).length<=256)out[k]=String(v);
 const privateSource=!publicStudioSource(out.source);
 if(privateSource){for(const k of Object.keys(out))if(!['edition','notation','showSigma','mode','plane','palette','marker','font','size','opacity','line','width','ratio','dark'].includes(k)&&!k.startsWith('wall-')&&!k.startsWith('side-'))delete out[k];out.source='ame';}
 out.edition=out.edition==='2020'?'2020':'2026';
 if(JSON.stringify(out).length>6000)throw Error('Popup settings exceed supported length');
 return {settings:out,privateSource};
}
function popupSettingsURL(route,base,settings){
 const u=new URL(route,base),b=new URL(base);if(u.origin!==b.origin)throw Error('Cross-origin Studio popup');
 const safe=sanitizePopupSettings(settings);u.searchParams.set('workspace','studio');u.hash='nuclear-3d-studio';
 u.searchParams.set('evaluation',safe.settings.edition);u.searchParams.set('studioSettings',JSON.stringify(safe.settings));return {url:u.href,privateSource:safe.privateSource};
}

// Read-only reference display: align only identical quantities and compatible units.
function referenceUnitFactor(from,to){
 const a=String(from||''),b=String(to||'');if(a===b)return 1;
 const m=/^(eV|keV|MeV)(\/nucleon)?$/;
 const x=m.exec(a),y=m.exec(b),f={eV:1,keV:1000,MeV:1000000};
 return x&&y&&x[2]===y[2]?f[x[1]]/f[y[1]]:null;
}
function referenceAxisMapping(primary,reference,keys,aliases={},explicit=''){
 const norm=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'');
 const canonical=s=>({massexcess:'me',atomicmass:'atomic',neutralatomicmass:'atomic',bindingenergy:'be',bindingenergypernucleon:'bea',dvpn:'vpn',excitationenergy:'ex',half_life:'half_life_s',halflife:'half_life_s'})[norm(s)]||norm(s);
 const identity=(s,r)=>[r.key,columnParts(r.label,r.unit).name,aliases[r.key],aliases[r.key.toUpperCase()]].filter(Boolean).some(x=>canonical(x)===canonical(s));
 const declarations=(primary.rows||[]).map(r=>canonical(String(r.quantity||'').trim())),declared=[...new Set(declarations.filter(Boolean))],mapped=[];
 // Source metadata and explicit quantity must be separate from a descriptive
 // title. A title such as "JYFLTRAP 2021–2026" is not a physical observable.
 const knownId=s=>{
  const id=canonical(s);if(!id)return '';
  const ids=[...new Set(Object.entries(aliases).filter(([k,label])=>canonical(k)===id||canonical(label)===id).map(([k])=>canonical(k)))];
  if(ids.length===1)return ids[0];
  const matches=reference.filter(r=>identity(s,r));
  return matches.length===1?matches[0].key:'';
 };
 const metadata=String(primary.referenceQuantityId||primary.pairingQuantity||'').trim();
 const knownLabel=knownId(primary.observableLabel);

 for(const k of [...new Set(keys.filter(Boolean))]){
  const p=primary.columns.find(c=>c.key===k);if(!p)return null;
  const name=columnParts(p.label,p.unit).name,gen=norm(name)==='value';
  let matches;
  if(gen){
   if(declared.length>1||declared.length===1&&declarations.some(x=>!x))return null;
   // An authoritative declared quantity always wins; a fallback must never
   // turn a typed mass or residual into a different observable.
   if(declared.length&&metadata&&canonical(metadata)!==declared[0])return null;
   const d=declared[0]||metadata||knownLabel||explicit;
   if(!d)return null;
   matches=reference.filter(r=>identity(d,r));
  }else{
   matches=reference.filter(r=>r.key===k);
   if(!matches.length)matches=reference.filter(r=>identity(name,r));
  }
  matches=matches.map(r=>({target:k,source:r.key,factor:referenceUnitFactor(r.unit,p.unit)})).filter(r=>r.factor!==null);
  if(matches.length!==1)return null;mapped.push(matches[0]);
 }
 return mapped;
}
function referenceRows(rows,mapping,id){
 if(!mapping)return [];
 return rows.map(r=>{
  const values=Object.create(null);
  for(const {target,source,factor} of mapping){
   const d=field(r,source);if(!d){values[target]=null;continue;}
   const q={...d,v:d.v*factor,s:d.s===null||d.s===undefined?null:d.s*factor};
   if(factor!==1){delete q.rawV;delete q.rawS;}values[target]=q;
  }
  return {...r,id:'reference:'+id+':'+r.id,originalId:r.id,referenceLayer:id,values};
 });
}

/* Scientific quality gates: non-extrapolated does not imply directly measured. */
const sciencePrefix='__science:';
function scienceState(r){
 const s=String(r.state??'').trim().toLowerCase(),k=String(r.stateKind??'').toLowerCase();
 if(k==='ground'||['g','ground','0'].includes(s))return 'ground';
 if(k==='isomer'||(!k&&/^m\d*$/.test(s)))return 'isomer';
 return s==='coordinate'?'coordinate':'other';
}
function scienceAssignment(r){
 const a=String(r.assignment_status??'').trim().toLowerCase();
 if(a==='withdrawn')return 'withdrawn';
 if(/question|tentativ|unresolv|uncertain|ambiguous/.test(a)||String(r.state??'').includes('?'))return 'questioned';
 return ['confirmed','established','observed','accepted'].includes(a)?'confirmed':'unspecified';
}
function scienceLife(r){return ['stable','finite','qualified'].includes(r.lifeStatus)?r.lifeStatus:'unknown';}
function scienceFlag(d,r){
 if(!finite(d?.v))return 'missing';
 if(d.estimated)return 'extrapolated';
 if(['nonextrapolated','other'].includes(d.qualityClass))return d.qualityClass;
 const s=[r.sourceKind,r.source,r.publication_status,d.basis].filter(Boolean).join(' ');
 if(/hypothetical|scenario|theoretical|model uncertainty|synthetic|ft-estimated|not directly measured|provisional/i.test(s))return 'other';
 // Historical snapshots may omit systematics flags; an absent flag does not establish a measured value.
 if(/NuDat\s*3/i.test(s)&&!/^(?:false|0|no)$/i.test(String(r.systematicsRaw??'').trim()))return 'other';
 return /AME20\d\d|NUBASE20\d\d|NuDat\s*3|evaluated|published|JYFLTRAP|measured|experimental/i.test(s)?'nonextrapolated':'other';
}
function scienceSigma(d){return !finite(d?.v)||!finite(d?.s)||d.s<0?'unknown':d.sigmaEstimated?'extrapolated':'unflagged';}
function scienceSelection(rows,opt={}){
 const q={rows:[],excluded:{valueFlag:0,sigmaFlag:0,assignment:0,lifetime:0,strictState:0},total:rows.length};
 for(const r of rows){
  const d=field(r,opt.qualityKey);
  if(opt.valueFlags&&!opt.valueFlags.includes(scienceFlag(d,r))){q.excluded.valueFlag++;continue;}
  if(opt.sigmaFlags&&!opt.sigmaFlags.includes(scienceSigma(d))){q.excluded.sigmaFlag++;continue;}
  if(opt.assignment&&opt.assignment!=='all'&&scienceAssignment(r)!==opt.assignment){q.excluded.assignment++;continue;}
  if(opt.life&&opt.life!=='all'&&scienceLife(r)!==opt.life){q.excluded.lifetime++;continue;}
  if(opt.strictState&&opt.strictState!=='all'&&scienceState(r)!==opt.strictState){q.excluded.strictState++;continue;}
  q.rows.push(r);
 }
 return q;
}
function scienceAudit(rows,keys=[]){
 const q={rows:rows.length,coordinateValid:0,coordinateInvalid:0,coordinateAbsent:0,duplicateStateRows:0,states:{ground:0,isomer:0,coordinate:0,other:0},assignments:{confirmed:0,questioned:0,withdrawn:0,unspecified:0},lifetime:{stable:0,finite:0,qualified:0,unknown:0},columns:Object.create(null)};
 const ids=new Map();
 for(const k of new Set(keys.filter(Boolean)))q.columns[k]={finite:0,missing:0,nonextrapolated:0,extrapolated:0,other:0,sigmaKnown:0,sigmaUnknown:0,sigmaExtrapolated:0,zeroValue:0,negativeSigma:0};
 for(const r of rows){
  q.states[scienceState(r)]++;q.assignments[scienceAssignment(r)]++;q.lifetime[scienceLife(r)]++;
  if(validNuclearIdentity(r)){q.coordinateValid++;const id=String(r.catalogueState||r.Z+','+r.N+','+(r.state||'?'));ids.set(id,(ids.get(id)||0)+1);}
  else if([r.Z,r.N,r.A].every(v=>v==null))q.coordinateAbsent++;else q.coordinateInvalid++;
  for(const [k,c] of Object.entries(q.columns)){const d=field(r,k);if(!finite(d?.v)){c.missing++;continue;}c.finite++;c[scienceFlag(d,r)]++;if(d.v===0)c.zeroValue++;
   if(finite(d.s)&&d.s<0)c.negativeSigma++;
   if(scienceSigma(d)==='unknown')c.sigmaUnknown++;else {c.sigmaKnown++;if(d.sigmaEstimated)c.sigmaExtrapolated++;}
  }
 }
 q.duplicateStateRows=[...ids.values()].reduce((s,n)=>s+Math.max(0,n-1),0);
 return q;
}
function scienceColumns(columns){
 const originals=columns.filter(c=>!c.key.startsWith(sciencePrefix));
 // Previously exported derived columns remain imported data, but must never spawn derived-of-derived columns.
 const importedDerived=/^(?:Absolute uncertainty · |Relative uncertainty σ\/\|q\| · |Availability \(0 missing \/ 1 present\) · |Lifetime status \(0 unknown \/ 1 stable \/ 2 finite \/ 3 qualified\))/;
 const eligible=originals.filter(c=>!importedDerived.test(c.label)&&!integerColumn(c.key,c.label)&&!/(?:state.index|discovery|isomer.count|^σ|^sigma$|^uncertainty$|_(?:sigma|uncertainty)$)/i.test(c.label));
 return [...originals,...eligible.flatMap(c=>[
  {key:sciencePrefix+'sigma:'+c.key,label:'Absolute uncertainty · '+c.label,unit:c.unit||''},
  {key:sciencePrefix+'relative:'+c.key,label:'Relative uncertainty σ/|q| · '+c.label,unit:'%'},
  {key:sciencePrefix+'present:'+c.key,label:'Availability (0 missing / 1 present) · '+c.label,unit:'1'}]),
  {key:sciencePrefix+'life',label:'Lifetime status (0 unknown / 1 stable / 2 finite / 3 qualified)',unit:'1'}];
}
function scienceBaseKeys(keys){return [...new Set(keys.flatMap(k=>k===sciencePrefix+'life'?[]:k.startsWith(sciencePrefix)?[k.split(':').slice(2).join(':')]:[k]).filter(Boolean))];}
function scienceData(d){
 const columns=scienceColumns(d.columns||[]),virtual=columns.filter(c=>c.key.startsWith(sciencePrefix));
 return {...d,columns,rows:(d.rows||[]).map(r=>{
  const values={...r.values};
  for(const c of virtual){const [,mode,...rest]=c.key.split(':'),k=rest.join(':'),v=field(r,k);
   if(mode==='life'){values[c.key]=datum({unknown:0,stable:1,finite:2,qualified:3}[scienceLife(r)],null,false,false,'Categorical code; not a half-life');continue;}
   if(!Object.hasOwn(r.values||{},k)){delete values[c.key];continue;}
   if(mode==='present'){values[c.key]=datum(finite(v?.v)?1:0,null,false,false,'Availability code; missing value not imputed');continue;}
   const ok=finite(v?.v)&&finite(v?.s)&&v.s>=0;
   const n=mode==='sigma'?(ok?v.s:null):(ok&&v.v!==0?100*(v.s/Math.abs(v.v)):null);
   values[c.key]=datum(n,null,!!v?.estimated,!!v?.sigmaEstimated,mode==='sigma'?'Source marginal σ; uncertainty of σ not supplied':'100 σ/|q|; undefined at q=0; not relative atomic mass unless q is atomic mass');
  }
  return {...r,values};
 })};
}
// General covariance-aware linear observable. Missing covariance never implies zero correlation.
function scienceLinearCombination(terms,covariance=null,{diagonal=false}={}){
 if(!Array.isArray(terms)||!terms.length||terms.some(t=>!finite(t.c)||!finite(t.v)))throw Error('Invalid linear-combination terms');
 const active=terms.map((t,i)=>[t,i]).filter(([t])=>t.c!==0),value=active.reduce((a,[t])=>a+t.c*t.v,0);
 if(!finite(value))throw Error('Nonfinite linear combination');
 if(!active.length)return {value,sigma:0,basis:'Exact zero coefficient combination'};
 if(active.some(([t])=>!finite(t.s)||t.s<0))return {value,sigma:null,basis:'Missing marginal uncertainty'};
 if(covariance==null&&!diagonal)return {value,sigma:null,basis:'Covariance unavailable; no uncertainty inferred'};
 const n=terms.length,mode=covariance==null?'Explicit diagonal approximation':'Supplied covariance';
 if(covariance!=null&&(!Array.isArray(covariance)||covariance.length!==n||covariance.some(row=>!Array.isArray(row)||row.length!==n||row.some(v=>!finite(v)))))throw Error('Invalid covariance dimensions or entries');
 const m=active.map(([t,i],a)=>active.map(([u,j],b)=>covariance==null?(a===b?t.s*t.s:0):covariance[i][j]));
 const norm=Math.max(...m.flat().map(Math.abs),Number.MIN_VALUE),tol=1e-10*norm;
 for(let i=0;i<m.length;i++){if(Math.abs(m[i][i]-active[i][0].s**2)>1e-10*Math.max(Math.abs(m[i][i]),active[i][0].s**2,Number.MIN_VALUE))throw Error('Covariance diagonal disagrees with marginal uncertainty');for(let j=0;j<i;j++)if(Math.abs(m[i][j]-m[j][i])>tol)throw Error('Asymmetric covariance');}
 const L=m.map(row=>row.map(()=>0));
 for(let i=0;i<m.length;i++)for(let j=0;j<=i;j++){let v=m[i][j];for(let k=0;k<j;k++)v-=L[i][k]*L[j][k];if(i===j){if(v< -tol)throw Error('Non-PSD covariance');L[i][j]=Math.sqrt(Math.max(0,v));}else if(L[j][j]>0)L[i][j]=v/L[j][j];else if(Math.abs(v)>tol)throw Error('Non-PSD covariance');}
 const sigma=Math.hypot(...L.map((_,j)=>active.reduce((a,[t],i)=>a+t.c*L[i][j],0)));
 if(!finite(sigma))throw Error('Nonfinite propagated uncertainty');
 return {value,sigma,basis:mode};
}
function scienceProvenance(scene,lines){
 const max=Math.max(15,Math.floor((scene.width-16)/7)),strings=lines.flatMap(x=>{const a=Array.from(String(x||'')),q=[];while(a.length)q.push(a.splice(0,max).join(''));return q;}),h=12+strings.length*15;
 const fg=scene.bg&&/^#[0-9a-f]{6}$/i.test(scene.bg)&&parseInt(scene.bg.slice(1,3),16)<80?'#ffffff':'#20252a';
 const shapes=[{type:'rect',x:0,y:0,width:scene.width,height:h,fill:scene.bg||'#ffffff',stroke:'none'},...strings.map((text,i)=>({type:'text',x:8,y:15+i*15,text,size:11,align:'left',fill:fg}))];
 if(scene.composition){const footer={id:'scientific-provenance',x:0,y:scene.height,w:scene.width,h,scale:1,opacity:1,background:1,scene:{width:scene.width,height:h,shapes,bg:scene.bg}};return {...scene,height:scene.height+h,composition:{...scene.composition,layers:[...scene.composition.layers,footer]}};}
 const translated=shapes.map(a=>({...a,y:a.y+scene.height}));
 return {...scene,height:scene.height+h,shapes:[...scene.shapes,...translated]};
}

return Object.freeze({projectionGroup,projectionSegments,projectionLogAudit,projectionRescale,scienceState,scienceAssignment,scienceLife,scienceFlag,scienceSigma,scienceSelection,scienceAudit,scienceColumns,scienceBaseKeys,scienceData,scienceLinearCombination,scienceProvenance,referenceUnitFactor,referenceAxisMapping,referenceRows,pairingRequirements,physicalColumn,weightSummary,scientificCohort,tableDelimiter,axisRangeGroups,rangeLimits,migrateAxisRangeSettings,migrateStudioChainSettings,figureFormatFields,validateFigureFormat,figureFormatText,readFigureFormat,figureRecipe,chainDelimited,chainAxes,chainState,prepareChain,prepareXY,chainExportRows,columnParts,columnCaption,nuclearPairs,nuclearPlane,validNuclearIdentity,plotIntegerColumn,defaultPlotAxes,histogramMetrics,histogramHeight,reorderPrepared,wallPosition,wallDomains,integerColumn,axisTicks,binAxis,numericGate,filterRecords,classIndex,colourMapping,mappedColor,classColour,applyClassGate,enabledPlanes,projectToPlane,publicStudioSource,sanitizePopupSettings,popupSettingsURL,finite,number,datum,field,readTable,importTable,measurement,transform,inverse,extent,normalize,prepare,project,segments,mesh,bins2D,bins1D,compareRows,difference,summarize,palettes,color,cssColourHex,nearest,chainDisplay,uncertainty,compactUncertainty,labelRounded,delimited,joinReference,exportRows,exportPoints,crc32,zipStore,xlsx,validatedSettings});
});
