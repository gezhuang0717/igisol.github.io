/* Scientific input workbench: pure helpers, no network/storage. */
(function(host,factory){const api=factory(host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),host?.ZGPhysics||(typeof require==='function'?require('./physics.js'):null),host?.ZGMassSurface||(typeof require==='function'?require('./mass-surface.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclearStudioWorkspace=api;})(typeof window!=='undefined'?window:null,function(C,P,S){
'use strict';
const str=x=>String(x??''),trim=x=>str(x).trim(),num=C.number,finite=C.finite;
const HYP='User-defined hypothetical (not a measurement)',REPORTED='User-supplied reported value (not independently verified)',EDITED='User-edited local observable (not independently verified)';
const quantities=Object.freeze({me:'Mass excess',atomic:'Neutral atomic mass',BE:'Binding energy',BEA:'Binding energy per nucleon',sn:'Sₙ',s2n:'S₂ₙ',sp:'Sₚ',s2p:'S₂ₚ',qbm:'Q(β⁻)',qec:'Q(EC)',qbp:'Q(β⁺)',qa:'Q(α)',q2bm:'Q(2β⁻)',q2ec:'Q(2EC)',qecbp:'Q(ECβ⁺)',q2bp:'Q(2β⁺)',q4bm:'Q(4β⁻)',qep:'Q(ECp)',qbmn:'Q(β⁻n)',qda:'Q(d,α)',qpa:'Q(p,α)',qna:'Q(n,α)',d2n:'δ₂ₙ',d2p:'δ₂ₚ',d3n:'Δₙ⁽³⁾',d3p:'Δₚ⁽³⁾',d5n:'Δₙ⁽⁵⁾',d5p:'Δₚ⁽⁵⁾',vpn:'δVₚₙ',wig:'Wigner indicator',...Object.fromEntries(Object.entries(S.filters).map(([k,v])=>[k,v.formula]))});
const unit=q=>q==='atomic'?'u':q==='BEA'?'keV/nucleon':'keV';
const qValue=(d,q)=>{if(q==='atomic')return d.me?P.combine([1/P.C.uKeV,d.me],[1,P.constant(d.A)]):null;
 if(q==='qbp'){if(!d.qec)return null;const shift=2*P.C.electronU*P.C.uKeV;return {...d.qec,v:d.qec.v-shift,offset:(d.qec.offset??d.qec.v)-shift};}return d[q];};
const own=(o,k)=>Object.hasOwn(o,k);
function table(h,rows,sep=','){const enc=v=>{const s=str(v);return s.includes(sep)||/["\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};return [h,...rows.map(r=>Array.isArray(r)?r:h.map(k=>r[k]??''))].map(r=>r.map(enc).join(sep)).join('\n')+'\n';}
function parse(raw){const t=C.readTable(raw);if(!t.rows.length)throw Error('No input rows');return {header:t.header,rows:t.rows.map(r=>Object.fromEntries(t.header.map((k,i)=>[k,r[i]])))};}
function addCols(t,keys){for(const k of keys)if(!t.header.includes(k)){t.header.push(k);for(const r of t.rows)r[k]='';}}
function scalar(s,name,blank=false){if(blank&&!trim(s))return null;const d=C.measurement(trim(s));if(!d||d.s!==null)throw Error('Invalid '+name);return d;}
function mark(v,f){return finite(v)?str(v)+(f?'#':''):'';}
function rawToken(d,sigma=false){if(!d)return '';const v=sigma?d.s:d.v,f=sigma?d.sigmaEstimated:d.estimated,raw=sigma?d.rawS:d.rawV,a=C.measurement(raw);return finite(v)?a&&a.v===v&&a.estimated===!!f?str(raw):mark(v,f):'';}
function validate(raw){const t=parse(raw);if(t.header.includes('value'))for(const [i,r] of t.rows.entries()){
 const v=trim(r.value),s=trim(r.sigma);if(!v||['?','*','NaN'].includes(v))continue;
 const d=C.measurement(v,s||null);if(!d)throw Error('Invalid value/sigma at row '+(i+2));
 if(s&&!['?','*'].includes(s)&&scalar(s,'uncertainty').v<0)throw Error('Negative uncertainty at row '+(i+2));
 for(const [k,q] of [['value_raw',d.v],['sigma_raw',d.s]])if(trim(r[k])&&!['?','*'].includes(trim(r[k]))){const a=C.measurement(r[k]);if(!a||q===null||Math.abs(a.v-q)>Math.max(1e-10,Math.abs(q)*1e-11))throw Error(k+' disagrees with value/sigma at row '+(i+2)+'; update raw fields or use row editor');}
 }C.importTable(raw);return t;}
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
 let r=hits[0];if(operation==='add'){const [Z,N,A]=coords(x);if(!trim(x.nuclide)||!trim(x.state)||!trim(x.unit))throw Error('New row requires nuclide, state and unit');r={Z,N,A,nuclide:trim(x.nuclide),state:trim(x.state),unit:trim(x.unit),measurement_id:'local:'+Z+':'+N+':'+trim(x.state)};if(t.rows.some(a=>num(a.Z)===Z&&num(a.N)===N&&trim(a.state)===r.state))throw Error('Duplicate coordinate/state');if(t.rows.some(a=>a.unit&&a.unit!==r.unit))throw Error('New row must use the existing table unit');if(!t.header.includes('measurement_id'))addCols(t,['measurement_id']);t.rows.push(r);}
 r.previous_value_raw=r.value_raw||r.value||'';r.previous_sigma_raw=r.sigma_raw||r.sigma||'';
 r.value=str(v.v);r.sigma=s?str(s.v):'';r.value_raw=r.value;r.sigma_raw=r.sigma;r.reference=trim(x.reference)||HYP;r.source_kind=x.kind==='reported'?REPORTED:HYP;r.scenario_id='local-observable-edit';
 for(const f of ['systematics_raw','extrapolated','value_extrapolated','sigma_extrapolated','value_sigma_extrapolated'])if(own(r,f))r[f]='';
 if(own(r,'scenario_shift')&&trim(r.evaluated_value)){const a=C.measurement(r.evaluated_value);r.scenario_shift=a?str(v.v-a.v):'';}
 const out=table(t.header,t.rows);validate(out);return out;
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
 if(d.inputRaw){
  const old=C.importTable(d.inputRaw);
  if(old.rows.length===d.rows.length&&old.rows.every((r,i)=>r.id===d.rows[i].id&&r.Z===d.rows[i].Z&&r.N===d.rows[i].N&&r.state===d.rows[i].state)){
   const t=parse(d.inputRaw),map={},extra=[];
   for(const c of d.columns){
    if(old.columns.some(k=>k.key===c.key&&k.label===c.label&&k.unit===c.unit)){map[c.key]=c.key;continue;}
    if(!includeEmptyColumns&&!d.rows.some(r=>C.field(r,c.key)))continue;
    let name=c.label||c.key;if(c.unit&&!name.endsWith(' ['+c.unit+']'))name+=' ['+c.unit+']';
    const base=name;let i=2;while(t.header.includes(name)||t.header.includes(name+'_sigma'))name=base+' '+i++;
    addCols(t,[name,name+'_sigma']);extra.push([c.key,name]);
   }
   if(!extra.length)return {text:d.inputRaw,map};
   t.rows.forEach((r,i)=>{for(const [k,name] of extra){const q=C.field(d.rows[i],k);r[name]=rawToken(q);r[name+'_sigma']=rawToken(q,true);}});
   const text=table(t.header,t.rows),local=C.importTable(text);
   for(const [k,name] of extra)map[k]=local.columns.find(c=>c.label===name)?.key||'';
   return {text,map};
  }
 }
 const h=['Z','N','A','nuclide','state','measurement_id','source','reference','source_state_index','source_line','spin_parity','assignment_status','source_kind','scenario_id','evaluated_value','evaluated_value_sigma','scenario_shift'],spec=[],map={},used=new Set(h);
 for(const c of d.columns){if(!includeEmptyColumns&&!d.rows.some(r=>C.field(r,c.key)))continue;
  const coord=['Z','N','A'].find(k=>c.label===k&&d.rows.every(r=>finite(r[k])&&C.field(r,c.key)?.v===r[k]));
  if(coord){map[c.key]=coord;continue;}
  let name=c.label||c.key;if(c.unit&&!name.endsWith(' ['+c.unit+']'))name+=' ['+c.unit+']';
  const base=name;let i=2;while(used.has(name)||used.has(name+'_sigma'))name=base+' '+i++;
  used.add(name);used.add(name+'_sigma');h.push(name,name+'_sigma');spec.push([c.key,name]);map[c.key]=name;
 }
 const rows=d.rows.map(r=>[r.Z,r.N,r.A,r.label,r.state,r.id,r.source,r.reference,trim(r.catalogueState).match(/^\d+-\d+-(\d+)$/)?.[1]||'',r.sourceLine,r.spinParity,r.assignment_status,r.sourceKind,r.scenarioId,r.evaluatedValueRaw,r.evaluatedSigmaRaw,r.scenarioShift,...spec.flatMap(([k])=>{const v=C.field(r,k);return [rawToken(v),rawToken(v,true)];})]);
 const raw=table(h,rows),local=C.importTable(raw);
 for(const k of Object.keys(map))map[k]=local.columns.find(c=>c.label===map[k])?.key||'';
 return {text:raw,map};
}
function massInputs(raw,resolve){
 const t=parse(raw),seen=new Set(),out=[];if(t.rows.length>2000)throw Error('Maximum 2000 mass rows');
 for(const r of t.rows){const [Z,N,A]=coords(r),k=Z+','+N,label=resolve(Z,N);
  if(!label||trim(r.state)!=='g'||seen.has(k)||['0,1','1,0','2,2'].includes(k))throw Error('Unique evaluated ground-state g identity required; nuclear constants are locked');
  seen.add(k);if(trim(r.nuclide)&&trim(r.nuclide)!==label)throw Error('Nuclide/coordinate mismatch');
  const q=trim(r.quantity).toLowerCase(),u=trim(r.unit),v=scalar(r.value,'mass'),s=scalar(r.sigma??r.uncertainty,'mass uncertainty',true);
  if(v.estimated||s?.estimated||s&&s.v<0)throw Error('New mass and uncertainty must be unflagged; blank uncertainty is unknown');
  if(q!=='me'&&q!=='atomic'||q==='atomic'&&u!=='u'||q==='me'&&!['keV','MeV'].includes(u)||q==='atomic'&&v.v<=0)throw Error('Use quantity me (keV/MeV) or neutral atomic mass atomic (u)');
  const f=q==='atomic'?P.C.uKeV:u==='MeV'?1000:1,me=(q==='atomic'?v.v-A:v.v)*f,e=s===null?null:s.v*f;
  const kind=trim(r.input_kind)==='reported'?REPORTED:HYP,reference=trim(r.reference);
  if(kind===REPORTED&&!reference)throw Error('Reported input requires a reference');
  out.push({Z,N,A,label,me,e,reference:reference||HYP,kind});}
 return out;
}
function massSurface({centres,getMass,constants,reference,inputs,quantity,edition}){
 if(!own(quantities,quantity))throw Error('Unsupported mass observable');
 const updates=new Map(inputs.map(x=>[x.Z+','+x.N,x]));if(updates.size!==inputs.length||!inputs.length)throw Error('Duplicate or empty mass overlay');
 const getNew=(z,n)=>{const u=updates.get(z+','+n);return u?P.primitive('studio-local-mass:'+z+','+n,u.me,u.e,false,false):getMass(z,n);};
 const a=S.create(()=>getMass,constants),b=S.create(()=>getNew,constants),rows=[];
 for(const [z,n,label] of centres){
  const before=qValue(a.derive(z,n,'base'),quantity),after=qValue(b.derive(z,n,'new'),quantity);if(!before||!after||!finite(before.v)||!finite(after.v))continue;
  const affectedInputs=Object.keys(after.terms||{}).filter(k=>k.startsWith('studio-local-mass:')).map(k=>updates.get(k.slice('studio-local-mass:'.length))).filter(Boolean),affected=affectedInputs.length>0,ref=reference(z,n,quantity,before)||before,newValue=affected?after:ref;
  if(!finite(ref.v)||!finite(newValue.v))continue;
  rows.push({Z:z,N:n,A:z+n,nuclide:label,state:'g',source_state_index:0,measurement_id:'mass-overlay:'+quantity+':'+z+','+n,quantity,unit:unit(quantity),value:newValue.v,sigma:newValue.e??'',value_raw:mark(newValue.v,newValue.est),sigma_raw:mark(newValue.e,newValue.sigmaEst),ame_value:mark(ref.v,ref.est),ame_value_sigma:mark(ref.e,ref.sigmaEst),delta:mark(newValue.v-ref.v,!!(newValue.est||ref.est)),delta_sigma:'',affected:affected?1:0,input_mass_changed:updates.has(z+','+n)?1:0,stencil_shift:affected?after.v-before.v:0,source_kind:affected?'Local mass-substitution scenario (not a new evaluation)':'Unchanged '+edition,scenario_id:'local-mass-overlay',evaluated_value:mark(ref.v,ref.est),evaluated_value_sigma:mark(ref.e,ref.sigmaEst),scenario_shift:newValue.v-ref.v,reference:affected?affectedInputs.map(u=>u.label+': '+u.kind+'; '+u.reference).join(' | '):edition,uncertainty_model:affected?'Diagonal primitive covariance; repeated inputs combined':ref.uncertainty_model||'Reference marginal uncertainty',ame_uncertainty_model:ref.uncertainty_model||'Reference marginal uncertainty',delta_uncertainty_model:'Cross-source covariance unavailable; central difference only',reference_edition:edition});
 }
 if(!rows.length)throw Error('No complete AME stencils');
 return {text:table(Object.keys(rows[0]),rows),rows,affected:rows.filter(r=>r.affected===1).length};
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
 const s=snapshot(d,{includeEmptyColumns:true}),t=C.readTable(s.text);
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


// Local-only file import. No file leaves the browser.
function decodeInputText(input){
 const b=input instanceof Uint8Array?input:new Uint8Array(input);if(b.length>16000000)throw Error('Table exceeds 16 MB');
 const encoding=b[0]===255&&b[1]===254?'utf-16le':b[0]===254&&b[1]===255?'utf-16be':'utf-8';
 return new TextDecoder(encoding,{fatal:true}).decode(b);
}
function inputDraft(raw,name='Local table'){
 const t=validate(raw),d=C.importTable(raw,name);return {raw,header:t.header,rows:d.rows,columns:d.columns,count:t.rows.length};
}
const inputExamples=Object.freeze({
 xy:{title:'General X–Y with independent uncertainties (synthetic)',mode:'chain1d',text:'label,X [us],X [us]_sigma,Y [eV],Y [eV]_sigma,comment\nA,1.250,.02,10,.5,synthetic\nB,2.500,.03,20,1,synthetic\nC,3.750,,30,0,unknown X uncertainty\n'},
 nuclear:{title:'Nuclear N/Z/value and flags (synthetic)',mode:'studio3d',text:'Z,N,A,nuclide,state,measurement_id,value,sigma,unit,weight,source_kind\n28,50,78,78Ni,g,a,2.500#,0.2,keV,1,Synthetic demonstration\n28,51,79,79Ni,g,b,3.500,,keV,2,Synthetic demonstration\n29,50,79,79Cu,g,c,4,0.3,keV,1,Synthetic demonstration\n29,51,80,80Cu,g,d,,,keV,0,Synthetic demonstration\n'},
 weighted:{title:'Weighted bins, zero and missing weights (synthetic)',mode:'studio3d',text:'X,Y,value,sigma,weight,comment\n1,1,10,1,1,synthetic\n1,1,30,2,3,synthetic\n2,2,100,3,0,invalid weight\n2,2,200,4,,missing weight\n'},
 columns:{title:'Independent XYZ and colour (synthetic)',mode:'studio3d',text:'label,X,Y,Z [keV],Z [keV]_sigma,Colour [fm],Colour [fm]_sigma,weight\nA,1,2,-2,.1,10,.2,1\nB,2,3,0,0,20#,.4,2\nC,3,4,5,.3,,,3\n'}
});
// Keep chart-accepted source fields and all states. The explicitly adapted
// chart observable is a separate column; do not identify it with other fields.
function chartInputDataset(parsed,typed,all){
 if(!parsed?.rows?.length||!typed||!all?.rows?.length)return null;
 const h=[...parsed.columns],find=k=>h.find(x=>x.toLowerCase()===k),ensure=k=>find(k)||(h.push(k),k);
 const Z=ensure('z'),N=ensure('n'),A=ensure('a'),state=ensure('state'),id=ensure('measurement_id'),label=ensure('nuclide'),src=ensure('source'),ref=ensure('reference');
 let name=typed.label||'My Data (chart input)',caption='Chart applied '+(typed.label||typed.valueColumn||'value'),unit=typed.inputUnit||'',applied=caption+(unit?' ['+unit+']':'');let j=2;
 while(h.includes(applied)||h.includes(applied+'_sigma')){applied=caption+' '+j+++(unit?' ['+unit+']':'');}
 h.push(applied,applied+'_sigma');
 const key=r=>JSON.stringify([r.Z,r.N,r.state||'',r.measurementId||'']),lookup=new Map(all.rows.map(r=>[key(r),r]));
 const rows=parsed.rows.map((r,i)=>{
  const raw={...r.raw};raw[Z]=r.Z;raw[N]=r.N;raw[A]=r.Z+r.N;raw[state]=r.state||'';raw[id]=r.measurementId||'chart-row-'+(i+1);raw[label]=raw[label]||'Z='+r.Z+' N='+r.N;raw[src]=raw[src]||name;raw[ref]=raw[ref]||typed.reference||'';
  const t=lookup.get(key(r));if(t){const q=C.measurement(r.raw?.[typed.valueColumn]);raw[applied]=q&&q.v===t.inputValue?String(q.rawV).replace(/#$/,'')+(t.estimated?'#':''):mark(t.inputValue,t.estimated);const sig=typed.sigmaColumn?C.measurement(r.raw?.[typed.sigmaColumn]):null;raw[applied+'_sigma']=sig&&sig.v===t.inputSigma?String(sig.rawV).replace(/#$/,'')+(t.sigmaEstimated?'#':''):mark(t.inputSigma,t.sigmaEstimated);}
  return raw;
 });
 const inputRaw=table(h,rows,'\t'),d=C.importTable(inputRaw,name),preferredObservable=d.columns.find(c=>c.label===applied)?.key;
 const legacyAxisMap={};for(const k of ['Z','N','A'])legacyAxisMap[k]=d.columns.find(c=>c.label.toLowerCase()===k.toLowerCase())?.key;
 for(const [i,k] of parsed.valueColumns.entries())legacyAxisMap['mine:'+i]=d.columns.find(c=>c.label===k)?.key;
 return {...d,inputRaw,preferredObservable,legacyAxisMap,edition:'local',availability:'chart-applied input',precision:'source',note:'Accepted chart input records, all states and original columns; chart-adapted observable separately identified. No mass adoption.'};
}


// Import the browser's own XLSX exports and ordinary value-only worksheets.
// Bounded decompression and CRC checks prevent silent corrupted data.
async function zipInputEntries(input,inflate){
 const b=input instanceof Uint8Array?input:new Uint8Array(input),v=new DataView(b.buffer,b.byteOffset,b.byteLength),u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true),max=32*1024*1024;
 if(b.length<22||b.length>16000000)throw Error('XLSX archive size invalid or exceeds 16 MB');
 let end=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===b.length){end=i;break;}
 if(end<0||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))throw Error('Invalid or multi-volume XLSX archive');
 const n=u16(end+10),start=u32(end+16),size=u32(end+12);if(!n||n>2048||start+size>end)throw Error('Invalid XLSX central directory');
 const result=new Map(),utf=new TextDecoder('utf-8',{fatal:true});let i=start,total=0;
 for(let j=0;j<n;j++){
  if(i+46>start+size||u32(i)!==0x02014b50)throw Error('Invalid XLSX directory record');
  const flag=u16(i+8),method=u16(i+10),crc=u32(i+16),compressed=u32(i+20),length=u32(i+24),nl=u16(i+28),xl=u16(i+30),cl=u16(i+32),off=u32(i+42);
  if(i+46+nl+xl+cl>start+size||flag&1||![0,8].includes(method))throw Error('Unsupported or encrypted XLSX archive');
  const name=utf.decode(b.subarray(i+46,i+46+nl));i+=46+nl+xl+cl;
  if(name.startsWith('/')||name.includes('\\')||name.split('/').includes('..')||result.has(name))throw Error('Unsafe or duplicate XLSX path');
  if(name.endsWith('/'))continue;
  total+=length;if(total>max||length>max)throw Error('Uncompressed XLSX exceeds 32 MB');
  if(off+30>start||u32(off)!==0x04034b50)throw Error('Invalid XLSX local header');
  const p=off+30+u16(off+26)+u16(off+28);if(p+compressed>start)throw Error('Truncated XLSX entry');
  const raw=b.subarray(p,p+compressed);let data;
  if(method===0)data=raw;else if(inflate)data=await inflate(raw,length);else{
   if(typeof DecompressionStream!=='function')throw Error('Compressed XLSX needs a current browser; use CSV/TXT');
   const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),chunks=[];let count=0;
   try{while(true){const q=await reader.read();if(q.done)break;count+=q.value.length;if(count>length||count>max)throw Error('XLSX inflated size exceeds declared size');chunks.push(q.value);}}finally{await reader.cancel().catch(()=>{});}
   data=new Uint8Array(count);let at=0;for(const x of chunks){data.set(x,at);at+=x.length;}
  }
  if(data.length!==length||C.crc32(data)!==crc)throw Error('XLSX CRC or size mismatch: '+name);
  result.set(name,data);
 }
 if(i!==start+size)throw Error('XLSX directory size mismatch');return result;
}
const xmlAll=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
function xmlDocument(entries,name){
 const b=entries.get(name);if(!b)throw Error('Missing XLSX part: '+name);
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(b);
 if(/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('Unsafe XLSX XML declaration');
 const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw Error('Invalid XLSX XML: '+name);return doc;
}
async function openWorkbook(input,inflate){
 const entries=await zipInputEntries(input,inflate),book=xmlDocument(entries,'xl/workbook.xml'),rels=xmlDocument(entries,'xl/_rels/workbook.xml.rels'),target=new Map();
 for(const r of xmlAll(rels,'Relationship')){if(r.getAttribute('TargetMode')==='External')continue;const path=r.getAttribute('Target')||'',parts=(path.startsWith('/')?path.slice(1):'xl/'+path).split('/'),clean=[];for(const x of parts){if(x==='..'){if(!clean.length)throw Error('Invalid XLSX relationship');clean.pop();}else if(x&&x!=='.')clean.push(x);}target.set(r.getAttribute('Id'),clean.join('/'));}
 const sheets=xmlAll(book,'sheet').map(s=>({name:s.getAttribute('name')||'Sheet',path:target.get(s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||s.getAttribute('r:id'))})).filter(s=>s.path&&s.path.startsWith('xl/worksheets/')&&entries.has(s.path));
 if(!sheets.length)throw Error('No readable XLSX worksheets');
 const strings=entries.has('xl/sharedStrings.xml')?xmlAll(xmlDocument(entries,'xl/sharedStrings.xml'),'si').map(s=>xmlAll(s,'t').map(t=>t.textContent).join('')):[];
 return {sheets,read(index=0){
  const sheet=sheets[index];if(!sheet)throw Error('Choose a worksheet');const rows=[];let width=0;
  for(const row of xmlAll(xmlDocument(entries,sheet.path),'row')){
   const cells=[];let next=0;
   for(const c of xmlAll(row,'c')){
    const ref=c.getAttribute('r')||'',letters=/^([A-Z]+)\d+$/i.exec(ref)?.[1]?.toUpperCase(),col=letters?Array.from(letters).reduce((a,x)=>a*26+x.charCodeAt(0)-64,0)-1:next;next=col+1;
    if(col<0||col>=256)throw Error('XLSX input supports up to 256 columns');
    if(xmlAll(c,'f').length)throw Error('Formula cells are not imported; save calculated values as values or CSV first');
    const type=c.getAttribute('t')||'n',v=xmlAll(c,'v')[0]?.textContent??'';
    if(type==='e')throw Error('Excel error cell '+ref+'; correct or leave blank');
    if(type==='s'){const j=Number(v);if(!Number.isSafeInteger(j)||j<0||j>=strings.length)throw Error('Invalid XLSX shared string');cells[col]=strings[j];}
    else if(type==='inlineStr')cells[col]=xmlAll(c,'t').map(t=>t.textContent).join('');
    else if(type==='b')cells[col]=v==='1'?'TRUE':'FALSE';else cells[col]=v;
   }
   if(cells.some(x=>x!==undefined&&String(x).trim()!=='')){rows.push(cells);width=Math.max(width,cells.length);if(rows.length>50001||rows.length*width>1000000)throw Error('XLSX input exceeds row/cell limits');}
  }
  if(!rows.length)throw Error('Worksheet is empty');const header=Array.from({length:width},(_,i)=>String(rows[0][i]??'').trim());
  if(header.some(x=>!x)||new Set(header).size!==header.length)throw Error('First nonempty worksheet row must contain unique nonempty column names');
  return table(header,rows.slice(1).map(r=>Array.from({length:width},(_,i)=>r[i]??'')),'\t');
 }};
}

return Object.freeze({zipInputEntries,openWorkbook,decodeInputText,inputDraft,inputExamples,chartInputDataset,sourceRowIdentity,cohortFlags,sourceTable,tablePage,compatibleInputColumns,draftContext,quantities,unit,qValue,table,parse,validate,edit,annotate,markEdits,compareOriginal,snapshot,massInputs,massSurface,compareAME});
});
