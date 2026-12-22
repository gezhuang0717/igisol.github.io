/* Scientific input workbench: pure helpers, no network/storage. */
(function(host,factory){const api=factory(host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),host?.ZGPhysics||(typeof require==='function'?require('./physics.js'):null),host?.ZGMassSurface||(typeof require==='function'?require('./mass-surface.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclearStudioWorkspace=api;})(typeof window!=='undefined'?window:null,function(C,P,S){
'use strict';
const str=x=>String(x??''),trim=x=>str(x).trim(),num=C.number,finite=C.finite;
const HYP='User-defined hypothetical (not a measurement)',REPORTED='User-supplied reported value (not independently verified)',EDITED='User-edited local observable (not independently verified)';
const quantities=Object.freeze({me:'Mass excess',atomic:'Neutral atomic mass',BE:'Binding energy',BEA:'Binding energy per nucleon',sn:'Sₙ',s2n:'S₂ₙ',sp:'Sₚ',s2p:'S₂ₚ',qbm:'Q(β⁻)',qec:'Q(EC)',qbp:'Q(β⁺)',qa:'Q(α)',q2bm:'Q(2β⁻)',q2ec:'Q(2EC)',qecbp:'Q(ECβ⁺)',q2bp:'Q(2β⁺)',q4bm:'Q(4β⁻)',qep:'Q(ECp)',qbmn:'Q(β⁻n)',qda:'Q(d,α)',qpa:'Q(p,α)',qna:'Q(n,α)',d2n:'δ₂ₙ',d2p:'δ₂ₚ',d3n:'Δₙ⁽³⁾',d3p:'Δₚ⁽³⁾',d5n:'Δₙ⁽⁵⁾',d5p:'Δₚ⁽⁵⁾',vpn:'δVₚₙ',wig:'Wigner indicator',...Object.fromEntries(Object.entries(S.filters).map(([k,v])=>[k,v.explanation?v.label+" · "+v.formula:v.formula]))});
const unit=q=>q==='atomic'?'u':q==='BEA'?'keV/nucleon':'keV';
// An AME2020 value converts with CODATA 2018, AME2026 with CODATA 2022.
const uKeVOf=x=>P.constantsFor(Object.keys(x?.terms||{}).some(k=>k.startsWith('AME2020:'))?'2020':'2026').uKeV;
const qValue=(d,q)=>{if(q==='atomic')return d.me?P.combine([1/uKeVOf(d.me),d.me],[1,P.constant(d.A)]):null;
 if(q==='qbp'){if(!d.qec)return null;const shift=2*P.C.electronU*P.C.uKeV;return {...d.qec,v:d.qec.v-shift,offset:(d.qec.offset??d.qec.v)-shift};}return d[q];};
const own=(o,k)=>Object.hasOwn(o,k);
function table(h,rows,sep=','){const enc=v=>{const s=str(v);return s.includes(sep)||/["\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};return [h,...rows.map(r=>Array.isArray(r)?r:h.map(k=>r[k]??''))].map(r=>r.map(enc).join(sep)).join('\n')+'\n';}
function parse(raw){const t=C.readTable(raw);if(!t.rows.length)throw Error('No input rows');return {header:t.header,rows:t.rows.map(r=>Object.fromEntries(t.header.map((k,i)=>[k,r[i]])))};}
function addCols(t,keys){for(const k of keys)if(!t.header.includes(k)){t.header.push(k);for(const r of t.rows)r[k]='';}}
function scalar(s,name,blank=false){if(blank&&!trim(s))return null;const d=C.measurement(trim(s));if(!d||d.s!==null)throw Error('Invalid '+name);return d;}
function mark(v,f){return finite(v)?str(v)+(f?'#':''):'';}
function rawToken(d,sigma=false){if(!d)return '';const v=sigma?d.s:d.v,f=sigma?d.sigmaEstimated:d.estimated,raw=sigma?d.rawS:d.rawV,a=C.measurement(raw);return finite(v)?a&&a.v===v&&a.estimated===!!f?str(raw):mark(v,f):'';}
function validate(raw){const t=parse(raw);if(t.header.includes('value'))for(const [i,r] of t.rows.entries()){
 const v=trim(r.value),s=trim(r.sigma);if(!v||/^(?:\?|\*|nan|n\/a|na|null|none|unknown|[—–-])$/i.test(v))continue;
 const d=C.measurement(v,s||null);if(!d)throw Error('Invalid value/sigma at row '+(i+2));
 if(s&&!/^(?:\?|\*|nan|n\/a|na|null|none|unknown|[—–-])$/i.test(s)&&scalar(s,'uncertainty').v<0)throw Error('Negative uncertainty at row '+(i+2));
 for(const [k,q] of [['value_raw',d.v],['sigma_raw',d.s]])if(trim(r[k])&&!['?','*'].includes(trim(r[k]))){const a=C.measurement(r[k]);if(!a&&q===null)continue;/* a text qualifier such as NuDat "AP" has no number to disagree with */if(!a||q===null||Math.abs(a.v-q)>Math.max(1e-10,Math.abs(q)*1e-11))throw Error(k+' disagrees with value/sigma at row '+(i+2)+'; update raw fields or use row editor');}
 }
 // The canonical value/sigma pair is not the only scientific uncertainty.
 // Reject malformed paired uncertainties on any finite numeric observable.
 const lower=t.header.map(k=>k.toLowerCase());
 for(const [j,key] of t.header.entries()){
  const name=lower[j],si=lower.findIndex(n=>n===name+'_sigma'||n===name+'_uncertainty'||(name==='value'&&['sigma','uncertainty'].includes(n)));
  if(si<0)continue;const sigmaKey=t.header[si];
  for(const [i,row] of t.rows.entries()){const value=trim(row[key]),sigma=trim(row[sigmaKey]);if(C.measurement(value)&&!C.measurement(value,sigma||null))throw Error('Invalid paired uncertainty '+sigmaKey+' for '+key+' at row '+(i+2));}
 }
 C.importTable(raw);return t;}
function coords(r){const Z=num(r.Z),N=num(r.N),A=num(r.A);if(!Number.isInteger(Z)||!Number.isInteger(N)||Z<0||N<0||Z+N<1||A!==null&&A!==Z+N)throw Error('Invalid Z,N,A identity');return [Z,N,Z+N];}
function identity(r){return [r.Z,r.N,r.state,r.measurement_id||r.nuclide].join('|');}
function preserveBaseline(t,original=t){const old=new Map(original.rows.map(r=>[identity(r),r]));addCols(t,['baseline_value','baseline_sigma','baseline_value_raw','baseline_sigma_raw','baseline_source_kind','source_kind','scenario_id']);for(const r of t.rows){const a=old.get(identity(r));if(a&&!trim(r.baseline_value)){r.baseline_value=a.baseline_value||a.value||'';r.baseline_sigma=a.baseline_sigma||a.sigma||'';r.baseline_value_raw=a.baseline_value_raw||a.value_raw||a.value||'';r.baseline_sigma_raw=a.baseline_sigma_raw||a.sigma_raw||a.sigma||'';r.baseline_source_kind=a.baseline_source_kind||a.source_kind||'Original input table';}}}
function edit(raw,x,operation='update'){
 const t=validate(raw);if(!['Z','N','nuclide','state','value'].every(k=>t.header.includes(k)))throw Error('Row editor requires Z,N,nuclide,state,value; use full table editor for other columns.');
 const hits=t.rows.filter(r=>trim(r.nuclide)===trim(x.nuclide)&&trim(r.state)===trim(x.state));
 if(operation==='add'){if(hits.length)throw Error('That nuclide/state already exists; update it instead');}
 else if(hits.length!==1)throw Error('Select exactly one nuclide and state; matches: '+hits.length);
 preserveBaseline(t);addCols(t,['A','sigma','unit','value_raw','sigma_raw','reference','previous_value_raw','previous_sigma_raw']);
 if(operation==='remove'){if(t.rows.length===1)throw Error('Keep at least one row');t.rows=t.rows.filter(r=>r!==hits[0]);return table(t.header,t.rows);}
 const v=scalar(x.value,'value'),s=scalar(x.sigma,'uncertainty',true);
 if(v.estimated||s?.estimated||s&&s.v<0)throw Error('Enter unflagged finite numbers; blank uncertainty means unknown');
 if(x.kind==='reported'&&!trim(x.reference))throw Error('Reported value needs a reference');
 let r=hits[0];if(operation==='update'){
  // Updates alter the observable, never silently change its identity or units.
  for(const k of ['Z','N'])if(trim(x[k])&&num(x[k])!==num(r[k]))throw Error('Row '+k+' differs from selected identity; use Add/Delete for a different nucleus');
  if(trim(x.unit)&&trim(x.unit)!==trim(r.unit))throw Error('Row unit differs from source; convert the value to its existing unit before editing');
 }
 if(operation==='add'){const [Z,N,A]=coords(x);if(!trim(x.nuclide)||!trim(x.state)||!trim(x.unit))throw Error('New row requires nuclide, state and unit');r={Z,N,A,nuclide:trim(x.nuclide),state:trim(x.state),unit:trim(x.unit),measurement_id:'local:'+Z+':'+N+':'+trim(x.state)};if(t.rows.some(a=>num(a.Z)===Z&&num(a.N)===N&&trim(a.state)===r.state))throw Error('Duplicate coordinate/state');if(t.rows.some(a=>a.unit&&a.unit!==r.unit))throw Error('New row must use the existing table unit');if(!t.header.includes('measurement_id'))addCols(t,['measurement_id']);t.rows.push(r);}
 writeObservable(r,{...x,value:str(v.v),sigma:s?str(s.v):''});
 const out=table(t.header,t.rows);validate(out);return out;
}
function writeObservable(r,x){
 if(own(r,'input_kind')){
  if(own(r,'baseline_input_kind')&&!r.baseline_input_kind)r.baseline_input_kind=r.input_kind;
  r.input_kind=x.kind==='reported'?'reported':'hypothetical';
 }
 r.previous_value_raw=r.value_raw||r.value||'';r.previous_sigma_raw=r.sigma_raw||r.sigma||'';
 r.value=trim(x.value);r.sigma=trim(x.sigma);r.value_raw=r.value;r.sigma_raw=r.sigma;r.reference=trim(x.reference)||HYP;r.source_kind=x.kind==='reported'?REPORTED:HYP;r.scenario_id='local-observable-edit';
 for(const f of ['systematics_raw','extrapolated','value_extrapolated','sigma_extrapolated','value_sigma_extrapolated'])if(own(r,f))r[f]='';
 if(own(r,'scenario_shift')&&trim(r.evaluated_value)){const a=C.measurement(r.evaluated_value);r.scenario_shift=a?str(num(r.value)-a.v):'';}
 if(own(r,'uncertainty_model'))r.uncertainty_model='Local input; covariance not supplied';
}
// A rectangular Excel selection contains tabs (including a final blank
// uncertainty) and one optional terminal newline. Never skip an interior row.
function numericBlock(raw){
 const s=str(raw).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n$/,'');
 if(!s.trim()||s.length>2000000)throw Error('limit');
 const lines=s.split('\n'),cols=lines[0].split('\t').length;
 if(lines.length>2000||cols>60||lines.length*cols>20000)throw Error('limit');
 return lines.map((line,i)=>{
  const cells=line.split('\t').map(c=>c.trim().replace(/^−/,'-'));
  if(cells.length!==cols)throw Error('shape '+(i+1));
  for(const [j,c] of cells.entries())if(c&&(num(c)===null||num(c)===0&&/[1-9]/.test(c.split(/[eE]/)[0])))throw Error('number '+(i+1)+','+(j+1));
  return cells;
 });
}
const uncertaintyName=k=>/(^|_)(sigma|uncertainty)$/i.test(k);
function editableColumns(t){
 const keys=t.header,names=keys.map(k=>k.toLowerCase()),coords=names.includes('n')&&names.includes('z');
 if(new Set(names).size!==names.length||names.some(k=>['ame_value','delta','stencil_shift','original_value'].includes(k)))return [];
 const nuclear=['Z','N','nuclide','state','value'].every(k=>keys.includes(k));
 const pair=names.filter(k=>['sigma','value_sigma','uncertainty','value_uncertainty'].includes(k));
 if(pair.length>1)return [];
 if(nuclear)return pair.length&&!keys.includes('sigma')?[]:keys.filter(k=>['value','sigma'].includes(k));
 if(names.some(k=>['reference','doi','source','reference_edition','input_kind','source_kind','scenario_id','uncertainty_model','evidence'].includes(k)))return [];
 const barred=/^(?:nuclide|state|measurement_id|source|unit|reference|quantity|.+_raw|source_.+|baseline_.+|original_.+|evaluated_.+|previous_.+|scenario_.+|.*extrapolated|.*_id)$/i;
 return keys.filter((k,j)=>{
  if(barred.test(k)||coords&&['n','z','a'].includes(names[j]))return false;
  if((names[j]==='value'||pair.includes(names[j]))&&names.some(n=>['sigma_raw','value_raw','uncertainty_model','systematics_raw'].includes(n)))return false;
  return uncertaintyName(k)||t.rows.some(r=>num(r[j])!==null);
 });
}
// Return a preview only. Callers must still check that the source has not
// changed before committing this candidate to the private draft.
function pasteCells(raw,block,startRow,startKey){
 const normalized=normalizeInput(raw).text,t=C.readTable(normalized),grid=block===''&&uncertaintyName(startKey)?[['']]:numericBlock(block);
 const row=startRow-1,col=t.header.indexOf(startKey),keys=editableColumns(t);
 if(!Number.isSafeInteger(startRow)||row<0||row+grid.length>t.rows.length||col<0||col+grid[0].length>t.header.length)throw Error('bounds');
 const columns=t.header.slice(col,col+grid[0].length);
 if(columns.some(k=>!keys.includes(k)))throw Error('protected');
 const nuclear=['Z','N','nuclide','state','value'].every(k=>t.header.includes(k));
 const data=nuclear?parse(normalized):null,changes=[];
 if(nuclear){
  if(data.header.includes('input_kind'))addCols(data,['baseline_input_kind']);
  if(new Set(data.rows.map(identity)).size!==data.rows.length)throw Error('protected');
  preserveBaseline(data);
  addCols(data,['sigma','value_raw','sigma_raw','reference','previous_value_raw','previous_sigma_raw','baseline_reference','baseline_uncertainty_model']);
 }
 for(const [offset,cells] of grid.entries()){
  const i=row+offset,old=t.rows[i],r=data?.rows[i];
  const count=changes.length;
  for(const [k,value] of cells.entries()){
   const j=col+k,key=columns[k],before=old[j],location=' '+(i+1)+' · '+key;
   if(uncertaintyName(key)){if(value&&num(value)<0)throw Error('sigma'+location);}
   else if(!value)throw Error('blank'+location);
   if(!nuclear&&trim(before)&&num(before)===null)throw Error('protected'+location);
   if(before===value)continue;
   changes.push({row:i+1,key,before,value,label:r?r.nuclide+' ['+r.state+']':''});
   if(!nuclear)old[j]=value;
  }
  if(!nuclear||count===changes.length)continue;
  const next=Object.fromEntries(columns.map((key,j)=>[key,cells[j]]));
  // Do not turn a flagged or parenthesized uncertainty into an exact
  // measurement when only one member of a pair was pasted.
  if((!own(next,'sigma')&&(/#/.test(r.sigma_raw||r.sigma)||C.measurement(r.value)?.s!=null))||
     (!own(next,'value')&&(/#/.test(r.value_raw||r.value)||/^(true|yes|1)$/i.test(r.systematics_raw))))throw Error('pair '+(i+1));
  const value=next.value??r.value,sigma=next.sigma??r.sigma;
  if(num(value)===null||sigma&&(num(sigma)===null||num(sigma)<0))throw Error('pair '+(i+1));
  r.baseline_reference=r.baseline_reference||r.reference;
  r.baseline_uncertainty_model=r.baseline_uncertainty_model||r.uncertainty_model||'';
  writeObservable(r,{value,sigma,reference:'Local spreadsheet draft',kind:'hypothetical'});
 }
 if(!changes.length)throw Error('same');
 const text=nuclear?table(data.header,data.rows):table(t.header,t.rows);
 validate(text);
 return {text,changes,rows:grid.length,columns:columns.length};
}
function appendMassCells(raw,block,resolve){
 const grid=numericBlock(block),base=trim(raw)?parse(raw):{header:[],rows:[]};
 if(trim(raw))massInputs(raw,resolve);
 if(![3,4].includes(grid[0].length))throw Error('massShape');
 if(base.rows.length+grid.length>2000)throw Error('limit');
 const seen=new Set(base.rows.map(r=>num(r.Z)+','+num(r.N))),changes=[];
 // Canonicalize a supported alternative error heading without losing it.
 if(base.header.includes('uncertainty')&&!base.header.includes('sigma')){
  base.header[base.header.indexOf('uncertainty')]='sigma';
  for(const r of base.rows)r.sigma=r.uncertainty;
 }
 const columns=['Z','N','A','nuclide','state','quantity','value','sigma','unit','input_kind','reference'];
 const header=[...new Set([...base.header,...columns])];
 for(const [i,[z,n,value,sigma='']] of grid.entries()){
  const Z=num(z),N=num(n),k=Z+','+N;
  if(!Number.isSafeInteger(Z)||!Number.isSafeInteger(N)||Z<0||N<0||Z+N<1||['0,1','1,0','2,2'].includes(k))throw Error('identity '+(i+1));
  const label=resolve(Z,N);
  if(!label)throw Error('identity '+(i+1));
  if(seen.has(k))throw Error('duplicate '+label);
  if(!value)throw Error('blank '+(i+1));
  if(sigma&&num(sigma)<0)throw Error('sigma '+(i+1));
  seen.add(k);
  base.rows.push({Z,N,A:Z+N,nuclide:label,state:'g',quantity:'me',value,sigma,uncertainty:sigma,unit:'keV',input_kind:'hypothetical',reference:'Local spreadsheet draft'});
  changes.push({label,row:i+1,value,sigma});
 }
 const text=table(header,base.rows);
 const validated=massInputs(text,resolve).slice(-changes.length);
 changes.forEach((c,i)=>{c.input=validated[i];});
 return {text,changes,rows:grid.length,columns:grid[0].length};
}
// Positional snapshot maps require the original schema and source.
// Existing columns may retain their positions when editor metadata is appended.
function compatibleInputColumns(original,edited){
 if(!original||!edited)return false;
 const a=C.readTable(original),b=C.readTable(edited);
 if(a.header.length>b.header.length||a.header.some((k,i)=>b.header[i]!==k))return false;
 for(const k of ['unit','quantity']){
  const i=a.header.indexOf(k);if(i<0)continue;
  const signature=t=>JSON.stringify([...new Set(t.rows.map(r=>String(r[i]??'').trim()))]);
  if(signature(a)!==signature(b))return false;
 }
 return true;
}
function draftContext(original,edited,current,map,mapSource,currentSource){
 const compatible=compatibleInputColumns(original,edited),sameSchema=compatibleInputColumns(current,edited);
 const validMap=compatible&&map&&mapSource===currentSource?map:null;
 return {compatible,map:validMap,preserve:!!validMap||sameSchema,sameSchema};
}

function markEdits(original,edited){
 const t=validate(edited);if(!original||original===edited)return edited;
 const old=parse(original);if(!['Z','N','nuclide','state'].every(k=>t.header.includes(k)&&old.header.includes(k)))return edited;
 if(t.header.includes('value')&&old.header.includes('value'))preserveBaseline(t,old);
 else addCols(t,['source_kind','scenario_id']);
 const map=new Map(old.rows.map(r=>[identity(r),r]));
 for(const r of t.rows){const a=map.get(identity(r));if(!a||t.header.some(k=>!['annotation','reference','source_kind','scenario_id','previous_value_raw','previous_sigma_raw'].includes(k)&&!k.startsWith('baseline_')&&str(r[k])!==str(a[k]))){
   if(![HYP,REPORTED,EDITED].includes(r.source_kind))r.source_kind=EDITED;r.scenario_id='local-observable-edit';
   if(own(r,'scenario_shift')&&trim(r.evaluated_value)){const b=C.measurement(r.evaluated_value),d=C.measurement(r.value);r.scenario_shift=b&&d?str(d.v-b.v):'';}
 }}
 return table(t.header,t.rows);
}
function annotate(raw,input){
 const t=validate(raw),hits=t.rows.filter(r=>trim(r.nuclide)===trim(input.nuclide)&&trim(r.state)===trim(input.state));
 if(hits.length!==1)throw Error('Select exactly one nuclide and state for its annotation');
 addCols(t,['annotation']);hits[0].annotation=trim(input.annotation).slice(0,120);
 return table(t.header,t.rows);
}
function compareOriginal(raw){
 const t=validate(raw);if(!t.header.includes('value')||!t.rows.some(r=>trim(r.baseline_value)||trim(r.evaluated_value)))throw Error('Load or edit a table with an original baseline first');
 addCols(t,['original_value','original_value_sigma','delta','delta_sigma','delta_uncertainty_model','scenario_id']);
 for(const r of t.rows){const a=C.measurement(r.baseline_value_raw||r.baseline_value||r.evaluated_value,r.baseline_sigma_raw||r.baseline_sigma||r.evaluated_value_sigma),b=C.measurement(r.value_raw||r.value,r.sigma_raw||r.sigma);r.original_value=a?rawToken(a):'';r.original_value_sigma=a?rawToken(a,true):'';r.delta=a&&b?mark(b.v-a.v,b.estimated||a.estimated):'';r.delta_sigma='';r.delta_uncertainty_model='Cross-source covariance unavailable';r.scenario_id=r.scenario_id||'local-original-comparison';}
 return table(t.header,t.rows);
}
// A snapshot includes all currently loaded numeric columns, including unplotted rows.
// The stable key map preserves axes/settings when switching to a local table.
function snapshot(d,{includeEmptyColumns=false}={}){
 if(!d?.rows?.length)throw Error('Load data first');
 // Derived scientific fields are views of the original columns, not new input
 // measurements. Preserve raw tables and remap saved virtual axis identities.
 const physical=d.columns.filter(c=>!c.key.startsWith('__science:'));
 const virtual=d.columns.filter(c=>c.key.startsWith('__science:'));
 const finish=(text,map)=>{
  for(const c of virtual){
   if(c.key==='__science:life'){map[c.key]=c.key;continue;}
   const [,mode,...base]=c.key.split(':'),key=map[base.join(':')];
   if(key)map[c.key]='__science:'+mode+':'+key;
  }
  return {text,map};
 };
 if(d.inputRaw){
  const old=C.importTable(d.inputRaw);
  if(old.rows.length===d.rows.length&&old.rows.every((r,i)=>r.id===d.rows[i].id&&r.Z===d.rows[i].Z&&r.N===d.rows[i].N&&r.state===d.rows[i].state)){
   const t=parse(d.inputRaw),map={},extra=[];
   for(const c of physical){
    if(old.columns.some(k=>k.key===c.key&&k.label===c.label&&k.unit===c.unit)){map[c.key]=c.key;continue;}
    if(!includeEmptyColumns&&!d.rows.some(r=>C.field(r,c.key)))continue;
    let name=c.label||c.key;if(c.unit&&!name.endsWith(' ['+c.unit+']'))name+=' ['+c.unit+']';
    const base=name;let i=2;while(t.header.includes(name)||t.header.includes(name+'_sigma'))name=base+' '+i++;
    addCols(t,[name,name+'_sigma']);extra.push([c.key,name]);
   }
   if(!extra.length)return finish(d.inputRaw,map);
   t.rows.forEach((r,i)=>{for(const [k,name] of extra){const q=C.field(d.rows[i],k);r[name]=rawToken(q);r[name+'_sigma']=rawToken(q,true);}});
   const text=table(t.header,t.rows),local=C.importTable(text);
   for(const [k,name] of extra)map[k]=local.columns.find(c=>c.label===name)?.key||'';
   return finish(text,map);
  }
 }
 const h=['Z','N','A','nuclide','state','measurement_id','source','reference','source_state_index','source_line','spin_parity','assignment_status','state_kind','life_status','systematics_raw','evidence','source_kind','scenario_id','evaluated_value','evaluated_value_sigma','scenario_shift'],spec=[],map={},used=new Set(h);
 for(const c of physical){if(!includeEmptyColumns&&!d.rows.some(r=>C.field(r,c.key)))continue;
  const coord=['Z','N','A'].find(k=>c.label===k&&d.rows.every(r=>finite(r[k])&&C.field(r,c.key)?.v===r[k]));
  if(coord){map[c.key]=coord;continue;}
  let name=c.label||c.key;if(c.unit&&!name.endsWith(' ['+c.unit+']'))name+=' ['+c.unit+']';
  const base=name;let i=2;while(used.has(name)||used.has(name+'_sigma'))name=base+' '+i++;
  used.add(name);used.add(name+'_sigma');h.push(name,name+'_sigma');spec.push([c.key,name]);map[c.key]=name;
 }
 const rows=d.rows.map(r=>[r.Z,r.N,r.A,r.label,r.state,r.id,r.source,r.reference,trim(r.catalogueState).match(/^\d+-\d+-(\d+)$/)?.[1]||'',r.sourceLine,r.spinParity,r.assignment_status,r.stateKind,r.lifeStatus,r.systematicsRaw,r.publication_status,r.sourceKind,r.scenarioId,r.evaluatedValueRaw,r.evaluatedSigmaRaw,r.scenarioShift,...spec.flatMap(([k])=>{const v=C.field(r,k);return [rawToken(v),rawToken(v,true)];})]);
 if(d.sourceTableRaw){const t=C.readTable(d.sourceTableRaw);if(t.rows.length!==rows.length)throw Error('Chart source census mismatch');for(const [i,name] of t.header.entries()){let key='original_'+name,k=2;while(h.includes(key))key='original_'+name+' '+k++;h.push(key);for(let j=0;j<rows.length;j++)rows[j].push(t.rows[j][i]);}}
 const raw=table(h,rows),local=C.importTable(raw);
 for(const k of Object.keys(map))map[k]=local.columns.find(c=>c.label===map[k])?.key||'';
 return finish(raw,map);
}
function massInputs(raw,resolve){
 const t=parse(raw),seen=new Set(),out=[];if(t.rows.length>2000)throw Error('Maximum 2000 mass rows');
 for(const r of t.rows){const [Z,N,A]=coords(r),k=Z+','+N,label=resolve(Z,N);
  if(!label||trim(r.state)!=='g'||seen.has(k)||['0,1','1,0','2,2'].includes(k))throw Error('Unique evaluated ground-state g identity required; nuclear constants are locked');
  seen.add(k);if(trim(r.nuclide)&&trim(r.nuclide)!==label)throw Error('Nuclide/coordinate mismatch');
  if(own(r,'sigma')&&own(r,'uncertainty')&&trim(r.sigma)!==trim(r.uncertainty))throw Error('Conflicting mass uncertainty columns');
  const q=trim(r.quantity).toLowerCase(),u=trim(r.unit),v=scalar(r.value,'mass'),s=scalar(r.sigma??r.uncertainty,'mass uncertainty',true);
  if(v.estimated||s?.estimated||s&&s.v<0)throw Error('New mass and uncertainty must be unflagged; blank uncertainty is unknown');
  if(q!=='me'&&q!=='atomic'||q==='atomic'&&u!=='u'||q==='me'&&!['keV','MeV'].includes(u)||q==='atomic'&&v.v<=0)throw Error('Use quantity me (keV/MeV) or neutral atomic mass atomic (u)');
  const f=q==='atomic'?P.constantsFor(P.evaluationYear()).uKeV:u==='MeV'?1000:1,me=(q==='atomic'?v.v-A:v.v)*f,e=s===null?null:s.v*f;
  if(!finite(me)||e!==null&&!finite(e))throw Error('Nonfinite mass conversion');
  const kind=trim(r.input_kind)==='reported'?REPORTED:HYP,reference=trim(r.reference);
  if(kind===REPORTED&&!reference)throw Error('Reported input requires a reference');
  out.push({Z,N,A,label,me,e,reference:reference||HYP,kind});}
 return out;
}
// Manual mass row edits are atomic, private and independently testable.
function upsertMassDraft(raw,x,resolve){
 const [Z,N,A]=coords(x),label=resolve(Z,N);
 if(!label)throw Error('Evaluated ground-state identity unavailable');
 const required=['Z','N','state','quantity','value','unit'];
 const base=trim(raw)?parse(raw):{header:[],rows:[]};
 if(trim(raw)&&required.some(k=>!base.header.includes(k)))throw Error('Mass draft requires Z,N,state,quantity,value,unit columns');
 if(base.header.includes('uncertainty')&&!base.header.includes('sigma')){
  base.header[base.header.indexOf('uncertainty')]='sigma';
  for(const r of base.rows)r.sigma=r.uncertainty;
 }
 const hits=base.rows.filter(r=>num(r.Z)===Z&&num(r.N)===N);
 if(hits.length>1)throw Error('Duplicate ground-state mass rows');
 if(hits[0]&&trim(hits[0].state)!=='g')throw Error('Cannot replace a non-ground-state record');
 if(!['hypothetical','reported'].includes(trim(x.input_kind)))throw Error('Select hypothetical or reported input');
 const row={...(hits[0]||{}),Z,N,A,nuclide:label,state:'g',quantity:trim(x.quantity),value:trim(x.value),sigma:trim(x.sigma),unit:trim(x.unit),input_kind:trim(x.input_kind),reference:trim(x.reference)};
 if(own(row,'uncertainty'))row.uncertainty=row.sigma;
 // Stale raw tokens and flags must not masquerade as the edited input.
 for(const k of ['value_raw','sigma_raw','extrapolated','value_extrapolated','sigma_extrapolated','value_sigma_extrapolated','systematics_raw'])if(own(row,k))row[k]='';
 const columns=['Z','N','A','nuclide','state','quantity','value','sigma','unit','input_kind','reference'];
 const header=[...new Set([...base.header,...columns])],rows=base.rows.map(r=>r===hits[0]?row:r);
 if(!hits.length)rows.push(row);
 const result=table(header,rows);
 const validated=massInputs(result,resolve);
 return {text:result,label,rows:validated.length,updated:!!hits.length};
}
function massSurface({centres,getMass,constants,reference,inputs,quantity,edition}){
 if(!own(quantities,quantity))throw Error('Unsupported mass observable');
 const updates=new Map(inputs.map(x=>[x.Z+','+x.N,x]));if(updates.size!==inputs.length||!inputs.length)throw Error('Duplicate or empty mass overlay');
 const getNew=(z,n)=>{const u=updates.get(z+','+n);return u?P.primitive('studio-local-mass:'+z+','+n,u.me,u.e,false,false):getMass(z,n);};
 const a=S.create(()=>getMass,constants),b=S.create(()=>getNew,constants),rows=[];
 // These temporary surfaces retain every derived observable at each centre.
 // Keep only a short batch, including incomplete rows. Lazy Wigner neighbours
 // can be rebuilt from the same immutable masses. The chart cache is separate.
 let processed=0;
 for(const [z,n,label] of centres){
  if(processed && processed%32===0){a.clear();b.clear();}
  processed++;
  const before=qValue(a.derive(z,n,'base'),quantity),after=qValue(b.derive(z,n,'new'),quantity);if(!before||!after||!finite(before.v)||!finite(after.v))continue;
  const affectedInputs=Object.keys(after.terms||{}).filter(k=>k.startsWith('studio-local-mass:')).map(k=>updates.get(k.slice('studio-local-mass:'.length))).filter(Boolean),affected=affectedInputs.length>0,ref=reference(z,n,quantity,before)||before,newValue=affected?after:ref;
  if(!finite(ref.v)||!finite(newValue.v))continue;
  rows.push({Z:z,N:n,A:z+n,nuclide:label,state:'g',source_state_index:0,measurement_id:'mass-overlay:'+quantity+':'+z+','+n,quantity,unit:unit(quantity),value:newValue.v,sigma:newValue.e??'',value_raw:mark(newValue.v,newValue.est),sigma_raw:mark(newValue.e,newValue.sigmaEst),ame_value:mark(ref.v,ref.est),ame_value_sigma:mark(ref.e,ref.sigmaEst),delta:mark(newValue.v-ref.v,!!(newValue.est||ref.est)),delta_sigma:'',affected:affected?1:0,input_mass_changed:updates.has(z+','+n)?1:0,stencil_shift:affected?after.v-before.v:0,source_kind:affected?'Local mass-substitution scenario (not a new evaluation)':'Unchanged '+edition,scenario_id:'local-mass-overlay',evaluated_value:mark(ref.v,ref.est),evaluated_value_sigma:mark(ref.e,ref.sigmaEst),scenario_shift:newValue.v-ref.v,reference:affected?affectedInputs.map(u=>u.label+': '+u.kind+'; '+u.reference).join(' | '):edition,uncertainty_model:affected?after.uncertainty_model:ref.uncertainty_model||'Reference marginal uncertainty',ame_uncertainty_model:ref.uncertainty_model||'Reference marginal uncertainty',delta_uncertainty_model:'Cross-source covariance unavailable; central difference only',reference_edition:edition});
 }
 if(!rows.length)throw Error('No complete AME stencils');
 return {text:table(Object.keys(rows[0]),rows),rows,affected:rows.filter(r=>r.affected===1).length};
}
// Compare the same neutral-atom ground-state inputs without changing the chart edition.
// The two tables share coordinates, never a primitive mass or a reaction reference.
function compareEditions({inputs,quantity,editions}){
 if(!['me','s2n'].includes(quantity))throw Error('Choose me or s2n for a paired comparison');
 if(!Array.isArray(inputs)||!inputs.length||inputs.length>2000)throw Error('Expected 1–2000 mass inputs');
 const pair=quantity==='s2n',names=['AME2020','AME2026'],labels=new Map(),updates=new Map(),targets=new Set();
 const key=(z,n)=>z+','+n,flag=v=>[true,false,1,0].includes(v),sigma=v=>v===null||finite(v)&&v>=0;
 const sources=names.map(edition=>{
  const {masses,reactions,reactionEdition}=editions?.[edition]||{},meta=masses?.metadata;
  if(meta?.name!==edition||meta.edition!=null&&'AME'+meta.edition!==edition||
     meta.columns?.join(',')!=='Z,A,element,mass_excess_keV,uncertainty_keV,value_extrapolated,uncertainty_extrapolated'||
     !Array.isArray(masses.rows)||!masses.rows.length||pair&&reactionEdition!=null&&reactionEdition!==edition)
   throw Error('Missing or mismatched '+edition+' source');
  const map=new Map();
  for(const mass of masses.rows){
   const [z,a,s,v,e,f,g]=mass;
   const n=a-z,k=key(z,n),label=a+s;
   if(!Number.isInteger(z)||z<0||z>=1000||!Number.isInteger(a)||a<1||n<0||n>=1000||
      typeof s!=='string'||!/^[A-Za-z]+$/.test(s)||!finite(v)||!sigma(e)||!flag(f)||!flag(g)||map.has(k)||
      labels.has(k)&&labels.get(k)!==label)throw Error('Invalid '+edition+' ground-state mass at '+k);
   labels.set(k,label);
   map.set(k,mass);
  }
  if(pair&&!map.has('0,1'))throw Error('Missing '+edition+' neutron mass');
  // Only allocate full uncertainty terms for the requested centres and neighbours.
  const original=k=>{
   const [z,a,,v,e,f,g]=map.get(k);
   return P.primitive(edition+':'+(z*1000+a-z),v,e,!!f,!!g);
  };
  return {edition,map,reactions,original,neutron:pair?original('0,1'):null};
 });
 for(const r of inputs){
  const k=key(r.Z,r.N);
  if(!Number.isInteger(r.Z)||!Number.isInteger(r.N)||!labels.has(k)||labels.get(k)!==r.label||
     r.A!==r.Z+r.N||r.state!=null&&r.state!=='g'||
     updates.has(k)||['0,1','1,0','2,2'].includes(k)||!finite(r.me)||!sigma(r.e))
   throw Error('Invalid or duplicate ground-state input at '+k);
  updates.set(k,r);targets.add(k);
  if(pair&&labels.has(key(r.Z,r.N+2)))targets.add(key(r.Z,r.N+2));
 }
 function inputColumns(row,prefix,r){
  row[prefix+'nuclide']=r?.label??'';row[prefix+'me_keV']=r?.me??'';row[prefix+'sigma_keV']=r?.e??'';
  row[prefix+'kind']=r?.kind??'';row[prefix+'reference']=r?.reference??'';
 }
 function compare(row,{edition,map,reactions,original,neutron}){
  const k=key(row.Z,row.N),prev=key(row.Z,row.N-2),keys=pair?[k,prev]:[k];
  const fields={status:'missing_mass',value:'',sigma:'',value_extrapolated:'',sigma_extrapolated:'',
   reference:'',reference_sigma:'',reference_extrapolated:'',reference_sigma_extrapolated:'',
   reference_raw:'',reference_sigma_raw:'',delta:'',delta_sigma:'',delta_extrapolated:'',
   shift:'',shift_sigma:'',shift_extrapolated:'',uncertainty_model:''};
  const tab=pair?reactions?.[k]:null;
  if(tab){
   if(tab.evaluation_edition!=null&&tab.evaluation_edition!==edition)throw Error('Mismatched '+edition+' reaction at '+k);
   for(const [name,raw] of [['value','raw'],['uncertainty','raw_uncertainty']]){
    const v=tab[name],f=tab[name+'_extrapolated'],t=trim(tab[raw]);
    if(v==null&&['','*','?'].includes(t))continue;
    if(!finite(v)||name==='uncertainty'&&v<0||!flag(f)||t&&(num(t.replace(/#$/,''))!==v||t.endsWith('#')!==!!f))
     throw Error('Invalid '+edition+' reaction '+name+' at '+k);
   }
   fields.reference_raw=tab.raw??mark(tab.value,tab.value_extrapolated);
   fields.reference_sigma_raw=tab.raw_uncertainty??mark(tab.uncertainty,tab.uncertainty_extrapolated);
  }
  // Verify original membership before substituting. A new measurement cannot
  // create a previously absent nuclide or complete an absent reference stencil.
  if(keys.every(id=>map.has(id))){
   const changed=id=>{const r=updates.get(id);return r?P.primitive('studio-local-mass:'+id,r.me,r.e):original(id);};
   const calc=get=>pair?P.combine([1,get(prev)],[2,neutron],[-1,get(k)]):get(k);
   const base=calc(original),after=calc(changed);
   if(!finite(after?.v)||after.e!=null&&!sigma(after.e)||!finite(after.v-base.v))throw Error('Invalid '+edition+' calculation at '+k);
   fields.status='missing_reference';
   fields.value=after.v;fields.sigma=after.e??'';
   fields.value_extrapolated=+after.est;fields.sigma_extrapolated=after.e==null?'':+after.sigmaEst;
   fields.uncertainty_model=after.uncertainty_model||(after.e==null?'Missing input uncertainty':'Local input marginal uncertainty');
   fields.shift=after.v-base.v;
   // Unchanged masses cancel from this shift, even if they are extrapolated.
   fields.shift_extrapolated=+keys.some(id=>updates.has(id)&&map.get(id)[5]);
   if(!pair||finite(tab?.value)){
    fields.status='ok';
    fields.reference=pair?tab.value:base.v;fields.reference_sigma=(pair?tab.uncertainty:base.e)??'';
    fields.reference_extrapolated=+(pair?tab.value_extrapolated:base.est);
    fields.reference_sigma_extrapolated=fields.reference_sigma===''?'':+(pair?tab.uncertainty_extrapolated:base.sigmaEst);
    if(!pair){fields.reference_raw=mark(base.v,base.est);fields.reference_sigma_raw=mark(base.e,base.sigmaEst);}
    fields.delta=after.v-fields.reference;
    if(!finite(fields.delta))throw Error('Invalid '+edition+' difference at '+k);
    fields.delta_extrapolated=+(after.est||!!fields.reference_extrapolated);
   }
  }
  for(const [name,value] of Object.entries(fields))row[edition.toLowerCase()+'_'+name]=value;
 }
 return Array.from(targets,k=>{
  const [Z,N]=k.split(',').map(Number);
  const row={Z,N,A:Z+N,nuclide:labels.get(k),state:'g',source_state_index:0,quantity,unit:'keV'};
  for(const source of sources)compare(row,source);
  const both=finite(row.ame2020_reference)&&finite(row.ame2026_reference);
  // Subtract the published decimal tokens at their common precision.
  // Direct subtraction of e.g. 5900.999 and 5900.998 adds binary rounding noise.
  row.reference_2026_minus_2020='';
  if(both){
   const a=row.ame2026_reference,b=row.ame2020_reference;
   const places=x=>{const [mantissa,exponent]=String(x).split('e');return (mantissa.split('.')[1]?.length||0)-Number(exponent||0);};
   const scale=10**Math.max(0,places(a),places(b));
   const u=Math.round(a*scale),v=Math.round(b*scale);
   row.reference_2026_minus_2020=Number.isSafeInteger(u)&&Number.isSafeInteger(v)&&Number.isSafeInteger(u-v)&&u/scale===a&&v/scale===b?(u-v)/scale:a-b;
  }
  row.reference_2026_minus_2020_extrapolated=both?+(row.ame2020_reference_extrapolated||row.ame2026_reference_extrapolated):'';
  row.reference_2026_minus_2020_sigma='';
  inputColumns(row,'input_',updates.get(k));
  if(pair)inputColumns(row,'neighbour_',updates.get(key(Z,N-2)));
  return row;
 }).sort((a,b)=>a.Z-b.Z||a.N-b.N);
}
function compareAME(raw,quantity,reference,edition){
 if(!own(quantities,quantity))throw Error('Select an AME-compatible quantity');
 const t=validate(raw),seen=new Set(),result=[];let skipped=0;
 for(const r of t.rows){const [z,n]=coords(r),k=z+','+n;if(trim(r.state)!=='g'||seen.has(k))throw Error('AME comparison requires unique explicit ground-state g rows; use original comparison for other states');seen.add(k);
  const known=({dvpn:'vpn',be:'BE',bea:'BEA',massexcess:'me',mass:'atomic'})[trim(r.quantity).toLowerCase()]||trim(r.quantity);
  if(known&&known!==quantity)throw Error('Input quantity does not match chosen AME quantity');
  const u=trim(r.unit),expected=unit(quantity),f=u===expected?1:expected==='keV'&&u==='MeV'||expected==='keV/nucleon'&&u==='MeV/nucleon'?1000:null;if(f===null)throw Error('Unit mismatch: '+u+' vs '+expected);
  const b=C.measurement(r.value_raw||r.value,r.sigma_raw||r.sigma),a=reference(z,n,quantity);if(!b||!a||!finite(a.v)){skipped++;continue;}
  result.push({...r,quantity,ame_value:mark(a.v/f,a.est),ame_value_sigma:mark(a.e==null?null:a.e/f,a.sigmaEst),delta:mark(b.v-a.v/f,!!(b.estimated||a.est)),delta_sigma:'',reference_edition:edition,scenario_id:r.scenario_id||'local-ame-comparison',ame_uncertainty_model:a.uncertainty_model||'Reference marginal uncertainty',delta_uncertainty_model:'Cross-source covariance unavailable; central difference only'});
 }
 if(!result.length)throw Error('No compatible AME comparison points');
 return {text:table([...new Set(result.flatMap(Object.keys))],result),matched:result.length,skipped};
}

// Small, explicitly synthetic, editable training inputs. No evaluation values.
const inputExamples=Object.freeze({
 xy:'Time [us],Time [us]_sigma,Signal [mV],Signal [mV]_sigma,comment\n1.00,0.02,10,1,synthetic demonstration\n2.00,0.02,15,1,synthetic demonstration\n3.00,?,21,2,synthetic demonstration\n4.00,0.02,25,2,synthetic demonstration\n',
 xyz:'X,Y,Z,colour,weight,comment\n0,0,1,10,1,synthetic demonstration\n1,0,2,20,2,synthetic demonstration\n0,1,3,30,3,synthetic demonstration\n1,1,4,40,4,synthetic demonstration\n',
 weighted:'X,Y,Z,w,comment\n0,0,-2,1,synthetic demonstration\n0,0,2,3,synthetic demonstration\n1,1,4,-1,invalid negative weight\n2,2,6,,missing weight\n',
 nuclear:'Z,N,A,nuclide,state,value,sigma,unit,d3n,d3p,d5n,d5p,source_kind\n50,50,100,100Sn,g,1.00,0.10,MeV,1,2,3,4,Synthetic demonstration not measured\n50,51,101,101Sn,g,2.00#,?,MeV,1,,5,,Synthetic demonstration not measured\n50,52,102,102Sn,g,3.00,0.20,MeV,1,2,,4,Synthetic demonstration not measured\n50,53,103,103Sn,m,4.00,0.30,MeV,1,2,6,7,Synthetic demonstration not measured\n',
 masses:'Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n50,50,100,100Sn,g,me,-57247.859,32,keV,hypothetical,Synthetic tutorial not a measurement\n'
});

// R13.2: local file decoding; source text stays in the browser.
const fileLimit=16000000,xmlLimit=32000000,workbookLimit=64000000;
function normalizeInput(raw){
 let text=str(raw).replace(/^\uFEFF/,'').replace(/^(?:[ \t]*#[^\r\n]*(?:\r?\n|$))+/,'');
 if(!text.trim())throw Error('Empty input file');
 if(text.length>fileLimit)throw Error('Table exceeds 16 MB');
 const first=text.split(/\r?\n/,1)[0],sep=C.tableDelimiter(first),notes=[];
 let firstCells=first.split(sep);
 if(firstCells.length===1&&!/[";]/.test(first)&&first.trim().split(/\s+/).length>1){
  const lines=text.split(/\r?\n/).filter(l=>l.trim()&&!/^\s*#/.test(l)),rows=lines.map(l=>l.trim().split(/\s+/));
  if(rows.some(r=>r.length!==rows[0].length))throw Error('Whitespace table has unequal row lengths; use CSV or TSV for columns containing spaces');
  firstCells=rows[0];text=rows.map(r=>r.join('\t')).join('\n')+'\n';notes.push('Whitespace-delimited table converted to TSV');
 }
 if(firstCells.length>0&&firstCells.every(v=>trim(v)&&C.measurement(trim(v)))){
  const d=C.tableDelimiter(text.split(/\r?\n/,1)[0]);text=firstCells.map((_,i)=>'Column '+(i+1)).join(d)+'\n'+text;
  notes.push('No header: generic numbered columns; no nuclear identity inferred');
 }
 // Normalize delimiters only when needed; preserve source tokens and quoted text.
 const t=validate(text);
 return {text,rows:t.rows.length,columns:t.header.length,notes};
}
function decodeInputText(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(b.length>fileLimit)throw Error('Input exceeds 16 MB');
 const utf16=b[0]===255&&b[1]===254?'utf-16le':b[0]===254&&b[1]===255?'utf-16be':'utf-8';
 try{return new TextDecoder(utf16,{fatal:true}).decode(b);}catch(_){throw Error('Invalid text encoding; save as UTF-8 CSV/TXT or UTF-16 with BOM');}
}
// Bounded ZIP central directory. No extraction to disk and no external links.
function zipDirectory(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length>fileLimit||b.length<22)throw Error('Invalid or oversized XLSX archive');
 const u16=i=>dv.getUint16(i,true),u32=i=>dv.getUint32(i,true);let e=-1;
 for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===b.length){e=i;break;}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))throw Error('Unsupported or invalid ZIP directory');
 const n=u16(e+10),size=u32(e+12),start=u32(e+16);
 if(n>4096||start+size!==e)throw Error('Unsupported XLSX directory (ZIP64/multivolume not accepted)');
 const dec=new TextDecoder('utf-8',{fatal:true}),entries=new Map();let p=start,total=0;
 for(let i=0;i<n;i++){
  if(p+46>e||u32(p)!==0x02014b50)throw Error('Invalid ZIP entry');
  const flag=u16(p+8),method=u16(p+10),crc=u32(p+16),packed=u32(p+20),raw=u32(p+24),nl=u16(p+28),xl=u16(p+30),cl=u16(p+32),offset=u32(p+42);
  if(p+46+nl+xl+cl>e||offset+30>start||u32(offset)!==0x04034b50)throw Error('Invalid ZIP bounds');
  const name=dec.decode(b.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  const pos=offset+30+u16(offset+26)+u16(offset+28);
  if(flag&1||![0,8].includes(method)||raw>xmlLimit||pos+packed>start||u16(offset+8)!==method||name.startsWith('/')||name.includes('\\')||name.split('/').includes('..')||entries.has(name))throw Error('Unsupported or unsafe ZIP entry');
  total+=raw;if(total>workbookLimit)throw Error('XLSX expanded size exceeds 64 MB');
  entries.set(name,{name,method,crc,packed,raw,pos});
 }
 if(p!==e)throw Error('Invalid ZIP central directory length');
 return {bytes:b,entries};
}
async function zipPart(z,name){
 const e=z.entries.get(name);if(!e)throw Error('Missing XLSX part: '+name);
 let raw=z.bytes.subarray(e.pos,e.pos+e.packed);
 if(e.method===8){
  if(typeof DecompressionStream!=='function')throw Error('This browser cannot decompress XLSX; use CSV/TXT or a current browser');
  let stream;try{stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));}catch(_){throw Error('This browser cannot decompress XLSX; use CSV/TXT');}
  const reader=stream.getReader(),out=new Uint8Array(e.raw);let p=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;if(p+value.length>out.length){await reader.cancel();throw Error('XLSX decompression size mismatch');}out.set(value,p);p+=value.length;}}finally{reader.releaseLock();}
  if(p!==out.length)throw Error('XLSX decompression size mismatch');raw=out;
 }
 if(raw.length!==e.raw||C.crc32(raw)!==e.crc)throw Error('XLSX checksum mismatch: '+name);
 return raw;
}
function xmlDocument(text){
 if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Unsupported XML declaration in workbook');
 const d=new DOMParser().parseFromString(text,'application/xml');
 if(d.getElementsByTagNameNS('*','parsererror').length)throw Error('Invalid workbook XML');return d;
}
const xmlAll=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
const xmlChild=(node,name)=>Array.from(node.children||[]).find(x=>x.localName===name);
function workbookPart(base,target){
 if(!target||target.includes('\\')||/^[a-z][a-z0-9+.-]*:/i.test(target)||target.includes('?')||target.includes('#'))throw Error('Unsupported external workbook relationship');
 const out=target.startsWith('/')?[]:base.split('/').slice(0,-1);
 for(const p of target.replace(/^\/+/,'').split('/')){if(!p||p==='.')continue;if(p==='..'){if(!out.length)throw Error('Invalid workbook relationship');out.pop();}else out.push(p);}
 return out.join('/');
}
function xmlStrings(node){return xmlAll(node,'t').filter(x=>!x.parentElement||x.parentElement.localName!=='rPh').map(x=>x.textContent||'').join('');}
function worksheetText(doc,strings){
 const rows=[];let width=0,formulas=0;
 for(const row of xmlAll(doc,'row')){
  const cells=[];let previous=-1;
  for(const c of Array.from(row.children||[]).filter(x=>x.localName==='c')){
   const ref=c.getAttribute('r')||'',m=/^([A-Z]+)[1-9]\d*$/i.exec(ref);let i=previous+1;
   if(m){i=0;for(const x of m[1].toUpperCase())i=i*26+x.charCodeAt(0)-64;i--;}
   if(i<0||i>=256||Object.hasOwn(cells,i))throw Error('XLSX supports up to 256 columns and unique cell coordinates');
   previous=i;const t=c.getAttribute('t')||'',v=xmlChild(c,'v'),f=xmlChild(c,'f');
   if(f){if(!v)throw Error('Formula cell has no cached value; recalculate and save the workbook');formulas++;}
   let value=v?.textContent??'';
   if(t==='s'){const j=Number(value);if(!/^\d+$/.test(value)||!Object.hasOwn(strings,j))throw Error('Invalid shared string index');value=strings[j];}
   else if(t==='inlineStr')value=xmlStrings(xmlChild(c,'is')||c);
   else if(t==='b')value=value==='1'?'TRUE':'FALSE';
   cells[i]=value;
  }
  if(cells.some(v=>str(v)!=='')){rows.push(cells);width=Math.max(width,cells.length);}
  if(rows.length>50001||rows.length*width>1000000)throw Error('XLSX limit: 50,000 rows and 1,000,000 cells');
 }
 if(!rows.length)return {text:'',notes:['Empty worksheet']};
 const t=table(Array.from({length:width},(_,i)=>str(rows[0][i])),rows.slice(1).map(r=>Array.from({length:width},(_,i)=>str(r[i]))),'\t');
 return {text:t,notes:[...(formulas?[formulas+' formula cells: cached values only; formulas are not evaluated']:[]),'Numeric cells use stored values, not Excel display formats; dates remain stored serials']};
}
async function readWorkbook(bytes){
 const z=zipDirectory(bytes),read=async p=>xmlDocument(new TextDecoder('utf-8',{fatal:true}).decode(await zipPart(z,p)));
 const wb='xl/workbook.xml',workbook=await read(wb),rel=await read('xl/_rels/workbook.xml.rels'),rels=new Map();
 for(const x of xmlAll(rel,'Relationship'))if(x.getAttribute('TargetMode')!=='External')rels.set(x.getAttribute('Id'),{target:workbookPart(wb,x.getAttribute('Target')),type:x.getAttribute('Type')||''});
 const shared=[...rels.values()].find(x=>x.type.endsWith('/sharedStrings')),strings=shared?xmlAll(await read(shared.target),'si').map(xmlStrings):[];
 const sheets=[];
 for(const x of xmlAll(workbook,'sheet')){
  if(['hidden','veryHidden'].includes(x.getAttribute('state')))continue;
  const id=x.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||x.getAttribute('r:id'),r=rels.get(id);
  if(!r||!r.type.endsWith('/worksheet'))continue;
  try{sheets.push({name:x.getAttribute('name')||'Sheet '+(sheets.length+1),...worksheetText(await read(r.target),strings)});}
  catch(e){sheets.push({name:x.getAttribute('name')||'Worksheet',text:'',error:String(e.message||e),notes:[]});}
 }
 if(!sheets.length)throw Error('No visible worksheets');
 return sheets;
}
async function readInputFile(file){
 if(!file||file.size>fileLimit)throw Error('Input exceeds 16 MB');
 const bytes=new Uint8Array(await file.arrayBuffer()),zip=bytes[0]===80&&bytes[1]===75;
 if(/\.xlsx$/i.test(file.name)||zip)return {format:'XLSX',sheets:await readWorkbook(bytes)};
 if(/\.(xls|xlsm|ods)$/i.test(file.name))throw Error('Save the spreadsheet as XLSX, CSV or TXT');
 return {format:'text',sheets:[{name:file.name,text:decodeInputText(bytes),notes:[]}]};
}
// Chart My Data adapter: only the last successfully applied snapshot is used.
function chartInputColumns(snapshot){
 const {parsed,typed}=snapshot||{};
 return [{key:'Z',label:'Z',unit:''},{key:'N',label:'N',unit:''},{key:'A',label:'A',unit:''},...(parsed?.valueColumns||[]).map((label,i)=>({key:'mine:'+i,label,unit:label===typed?.valueColumn?typed.inputUnit||'':label===typed?.sigmaColumn?typed.inputUnit||'':C.columnParts(label).unit}))];
}
function chartInputIdentity(r){return JSON.stringify([r.Z,r.N,r.state||'',r.measurementId||'']);}
function chartInputDataset(snapshot,labelFor=(z,n)=>'Z='+z+' N='+n){
 const columns=chartInputColumns(snapshot),p=snapshot?.parsed,typed=snapshot?.typed;
 if(!p?.rows?.length||!typed)return {columns,rows:[],source:'mine',availability:'No applied chart My Data; apply a chart table or load a Studio file',precision:'source',note:'No source rows'};
 const exact=new Map((snapshot.all?.rows||typed.rows||[]).map(r=>[chartInputIdentity(r),r])),names=p.valueColumns,lookup=new Map((p.columns||names).map(s=>[s.toLowerCase(),s]));
 const rows=p.rows.map((r,i)=>{
  const raw=r.raw||{},t=exact.get(chartInputIdentity(r)),origin=raw.source||typed.label||'My Data',values=Object.create(null);
  for(const c of columns){if(['Z','N','A'].includes(c.key)){values[c.key]=C.datum(c.key==='A'?r.Z+r.N:r[c.key],0,false,false,'Exact nuclear coordinate');continue;}
   const name=names[Number(c.key.slice(5))],lc=name.toLowerCase(),sigmaName=lookup.get(lc+'_sigma')||lookup.get(lc+'_uncertainty')||(lc==='value'?(lookup.get('sigma')||lookup.get('uncertainty')):null);
   if(name===typed.valueColumn){
    if(!t){values[c.key]=null;continue;}
    const orig=C.measurement(raw[name],typed.sigmaColumn?raw[typed.sigmaColumn]:r.inlineSigmas?.[name]??null);
    const d=C.datum(t.inputValue,t.inputSigma,t.estimated,t.sigmaEstimated,t.hypothetical?'Hypothetical input; not a measurement; covariance not supplied':'Imported assigned value; covariance not supplied');
    if(d&&orig?.v===d.v)d.rawV=orig.rawV;if(d&&orig?.s===d.s)d.rawS=orig.rawS;values[c.key]=d;
   }else{
    const sigma=sigmaName?raw[sigmaName]:r.inlineSigmas?.[name]??null;
    const d=C.measurement(raw[name]??r.values?.[name],sigma,'Imported column; covariance not supplied');
    values[c.key]=d;
   }
  }
  return {id:'import:'+i,Z:r.Z,N:r.N,A:r.Z+r.N,label:raw.nuclide||raw.label||labelFor(r.Z,r.N),state:r.state||'',source:origin,reference:raw.reference||raw.doi||typed.reference||'',values,sourceKind:raw.source_kind||'',scenarioId:raw.scenario_id||'',evaluatedValueRaw:raw.evaluated_value||'',evaluatedSigmaRaw:raw.evaluated_value_sigma||'',scenarioShift:raw.scenario_shift??'',catalogueState:raw.source_state_index!==undefined&&raw.source_state_index!==''?r.Z+'-'+r.N+'-'+raw.source_state_index:null,sourceLine:raw.source_line||'',spinParity:raw.spin_parity||'',annotation:raw.annotation||''};
 });
 const headers=p.columns||names,sourceTableRaw=table(headers,p.rows.map(r=>headers.map(h=>r.raw?.[h]??'')));
 return {columns,rows,source:'mine',sourceTableRaw,edition:'local',precision:'source',availability:'Applied chart My Data',note:'All accepted chart records; '+(p.errors?.length||0)+' rejected input records and '+(p.duplicates||0)+' duplicate identities reported by chart parser. Active chart quantity and uncertainties retain their input units.'};
}

// Complete source table and plot membership are separate. A plot cohort is
// an analytical subset, not a promise that every record is an individual glyph.
function sourceRowIdentity(r){return JSON.stringify([r.id??null,r.source??null,r.state??null,r.Z??null,r.N??null,r.A??null,r.sourceLine??null,r.catalogueState??null]);}
function cohortFlags(current,full,used){
 const selected=new Set(used);
 if(current===full)return current.map(r=>selected.has(r));
 // Independently read source rows are matched only on unique exact identities.
 const cur=new Map(),cnt=new Map();for(const r of current){const k=sourceRowIdentity(r),old=cur.get(k)||[];old.push(r);cur.set(k,old);}
 const keys=full.map(sourceRowIdentity);for(const k of keys)cnt.set(k,(cnt.get(k)||0)+1);
 return keys.map(k=>cur.get(k)?.length===1&&cnt.get(k)===1?selected.has(cur.get(k)[0]):null);
}
function sourceTable(d){
 if(!d?.rows?.length)return {header:[],rows:[],sourceRows:[]};
 const s=d.sourceTableRaw?{text:d.sourceTableRaw,map:{}}:snapshot(d,{includeEmptyColumns:true}),t=C.readTable(s.text);
 if(t.rows.length!==d.rows.length)throw Error('Full source table and record census disagree');
 return {header:t.header,rows:t.rows,sourceRows:d.rows,text:s.text,map:s.map};
}
function tablePage(t,flags,{query='',usedOnly=false,page=0,pageSize=25}={}){
 const q=String(query).trim().toLowerCase(),n=Number(pageSize),size=[10,25,50,100].includes(n)?n:25;
 if(flags.length!==t.rows.length)throw Error('Table and cohort length mismatch');
 const matches=[];for(let i=0;i<t.rows.length;i++){if(usedOnly&&flags[i]!==true)continue;if(q&&!t.rows[i].some(v=>String(v).toLowerCase().includes(q)))continue;matches.push(i);}
 const pages=Math.max(1,Math.ceil(matches.length/size)),index=Math.max(0,Math.min(pages-1,Number.isSafeInteger(page)?page:0));
 return {indices:matches.slice(index*size,(index+1)*size),total:t.rows.length,matched:matches.length,page:index,pages,size};
}

// Recompute on the active chart edition rather than shipping a fixed table.
const liveCurvature=Object.freeze({
 ...Object.fromEntries(Object.entries(S.paper).map(([z,f])=>[z,{z,label:f.label}])) ,
 RN:{z:'RN',label:S.filters.RN.label},RN_OES:{z:'RN_OES',label:S.filters.RN_OES.label}
});
return Object.freeze({pasteCells,editableColumns,appendMassCells,liveCurvature,inputExamples,normalizeInput,decodeInputText,zipDirectory,zipPart,readWorkbook,readInputFile,chartInputColumns,chartInputDataset,sourceRowIdentity,cohortFlags,sourceTable,tablePage,compatibleInputColumns,draftContext,quantities,unit,qValue,table,parse,validate,edit,annotate,markEdits,compareOriginal,snapshot,massInputs,upsertMassDraft,massSurface,compareAME,compareEditions});
});
