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
function snapshot(d){
 if(!d?.rows?.length)throw Error('Load data first');
 if(d.inputRaw){
  const old=C.importTable(d.inputRaw);
  if(old.rows.length===d.rows.length&&old.rows.every((r,i)=>r.id===d.rows[i].id&&r.Z===d.rows[i].Z&&r.N===d.rows[i].N&&r.state===d.rows[i].state)){
   const t=parse(d.inputRaw),map={},extra=[];
   for(const c of d.columns){
    if(old.columns.some(k=>k.key===c.key&&k.label===c.label&&k.unit===c.unit)){map[c.key]=c.key;continue;}
    if(!d.rows.some(r=>C.field(r,c.key)))continue;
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
 for(const c of d.columns){if(!d.rows.some(r=>C.field(r,c.key)))continue;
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

// Immutable, complete official source files. The browser converts fixed-width
// fields to a wide CSV/TXT table only on demand; raw lines remain available.
const evaluationSources=Object.freeze({
 'AME2026_full_mass_table.csv':{raw:'ame2026-mass-full.txt',kind:'mass',label:'AME2026 — complete unrounded mass table',rows:3723,reference:'https://amdc.impcas.ac.cn/masstables/Ame2026/mass.mas26'},
 'AME2026_rounded_mass_table.csv':{raw:'ame2026-mass-rounded.txt',kind:'rounded',label:'AME2026 — complete rounded mass table',rows:3723,reference:'https://amdc.impcas.ac.cn/masstables/Ame2026/massround.mas26'},
 'AME2026_reaction_table_1.csv':{raw:'ame2026-rct1-original.txt',kind:'rct1',label:'AME2026 — complete reaction / separation table 1',rows:3723,reference:'https://amdc.impcas.ac.cn/masstables/Ame2026/rct1.mas26'},
 'AME2026_reaction_table_2.csv':{raw:'ame2026-rct2-original.txt',kind:'rct2',label:'AME2026 — complete reaction / separation table 2',rows:3723,reference:'https://amdc.impcas.ac.cn/masstables/Ame2026/rct2.mas26'},
 'NUBASE2026_all_states.csv':{raw:'nubase2026-original.txt',kind:'nubase',label:'NUBASE2026 — all evaluated nuclear states',rows:6151,reference:'https://doi.org/10.1088/1674-1137/aebced'}
});
const halfLifeSeconds=Object.freeze({ys:1e-24,zs:1e-21,as:1e-18,fs:1e-15,ps:1e-12,ns:1e-9,us:1e-6,ms:1e-3,s:1,m:60,h:3600,d:86400,y:31556926.08,ky:31556926080,My:31556926080000,Gy:31556926080000000,Ty:31556926080000000000,Py:3.155692608e22,Ey:3.155692608e25,Zy:3.155692608e28,Yy:3.155692608e31});
function decimalToken(s){
 const t=trim(s);return C.measurement(t)?.v==null?'':t;
}
function atomicToken(whole,fraction){
 const f=trim(fraction),m=/^(\d+)([.#]?)(\d*)(#?)$/.exec(f);if(!m||!/^\d+$/.test(whole))return '';
 const digits=m[1].padStart(6,'0'),fractionDigits=digits+m[3];
 if(digits.length!==6)return '';return whole+'.'+fractionDigits+(f.includes('#')?'#':'');
}
function microSigma(s){const t=trim(s),m=/^(\d+)([.#]?)(\d*)(#?)$/.exec(t);if(!m)return '';
 const digits=m[1]+m[3],pos=m[1].length-6;return (pos<=0?'0.'+'0'.repeat(-pos)+digits:digits.slice(0,pos)+'.'+digits.slice(pos)).replace(/\.$/,'')+(t.includes('#')?'#':'');}
function evaluatedTable(raw,filename){
 const spec=evaluationSources[filename];if(!spec)throw Error('Unknown evaluation input');
 const kind=spec.kind,rows=[],seen=new Set(),header=['Z','N','A','nuclide','state','value','sigma','unit','value_raw','sigma_raw','source_line','source_state_index','reference','measurement_id','source_kind','raw_line'];
 const pair=(r,name,v,s)=>{r[name]=decimalToken(v);r[name+'_sigma']=decimalToken(s);r[name+'_raw']=v;r[name+'_sigma_raw']=s;};
 const extra=[];
 const addPair=name=>extra.push(name,name+'_sigma',name+'_raw',name+'_sigma_raw');
 const names=kind==='rct1'?['S2n [keV]','S2p [keV]','Q(alpha) [keV]','Q(2beta-) [keV]','Q(ECp) [keV]','Q(beta-n) [keV]']:kind==='rct2'?['Sn [keV]','Sp [keV]','Q(4beta-) [keV]','Q(d,alpha) [keV]','Q(p,alpha) [keV]','Q(n,alpha) [keV]']:[];
 if(names.length)for(const n of names)addPair(n);
 else if(kind==='nubase'){for(const n of ['Excitation energy [keV]','Half-life [s]'])addPair(n);extra.push('half_life_raw','half_life_unit','half_life_uncertainty_raw','spin_parity','excitation_origin','ordering_uncertain','ordering_reversed','ensdf_year_raw','decay_branches_raw','state_label_raw','assignment_status');}
 else{for(const n of ['Binding energy per nucleon [keV/nucleon]','Beta-decay energy [keV]','Atomic mass [u]'])addPair(n);extra.push('beta_direction','atomic_whole_raw','atomic_fraction_micro_u_raw','atomic_sigma_micro_u_raw','origin_raw','neutron_excess_raw');}
 const input=String(raw).split(/\r?\n/);
 for(const [i,l] of input.entries()){
  const field=(a,b)=>l.slice(a,b).trim();let Z,N,A,el,state='g',ix=0,v='',s='',r={};
  if(kind==='nubase'){
   if(!/^\d{3} \d{4} /.test(l))continue;
   A=Number(l.slice(0,3));Z=Number(l.slice(4,7));N=A-Z;ix=Number(l.slice(7,8));el=field(11,16).replace(/^\d+/,'');state=ix===0?'g':field(16,17)||String(ix);
   v=field(18,31);s=field(31,42);
   pair(r,'Excitation energy [keV]',field(42,54),field(54,65));
   const life=field(69,78),unit=field(78,80),ds=field(81,88),factor=halfLifeSeconds[unit];
   const convert=t=>{const d=C.measurement(t);return factor&&d&&d.v>=0&&finite(d.v*factor)?String(d.v*factor)+(d.estimated?'#':''):'';};
   const lv=convert(life);pair(r,'Half-life [s]',lv,lv?convert(ds):'');
   Object.assign(r,{half_life_raw:life,half_life_unit:unit,half_life_uncertainty_raw:ds,spin_parity:field(88,102),excitation_origin:field(65,67),ordering_uncertain:field(67,68),ordering_reversed:field(68,69),ensdf_year_raw:field(102,104),decay_branches_raw:l.slice(119),state_label_raw:field(16,17),assignment_status:'NUBASE state index '+ix+(field(67,69)?'; ordering '+field(67,69):'')});
  }else if(names.length){
   if(!/^\d+$/.test(field(1,4))||!/^\d+$/.test(field(8,11)))continue;
   A=Number(field(1,4));Z=Number(field(8,11));N=A-Z;el=field(5,8);
   for(const [j,n] of names.entries()){const t=field(12+18*j,30+18*j).split(/\s+/),a=t[0]||'',b=t[1]||'';if(t.length>2||a!=='*'&&a!==''&&(!decimalToken(a)||!decimalToken(b)))throw Error('Reaction field mismatch at line '+(i+1));pair(r,n,a,b);if(!j){v=a;s=b;}}
  }else{
   if(!/^\d+$/.test(field(4,9))||!/^\d+$/.test(field(9,14))||!/^[A-Za-z]{1,3}$/.test(field(20,23))||kind==='mass'&&!/^\d+$/.test(field(14,19)))continue;
   N=Number(field(4,9));Z=Number(field(9,14));A=N+Z;el=field(20,23);if(field(14,19)&&Number(field(14,19))!==A)throw Error('Mass number mismatch at line '+(i+1));
   v=field(28,42);s=field(42,54);pair(r,'Binding energy per nucleon [keV/nucleon]',field(54,65),field(65,72));pair(r,'Beta-decay energy [keV]',field(75,86),field(86,96));
   const atom=field(96,l.length).split(/\s+/);if(atom.length!==3)throw Error('Atomic mass field mismatch at '+(i+1));
   pair(r,'Atomic mass [u]',atomicToken(atom[0],atom[1]),microSigma(atom[2]));Object.assign(r,{beta_direction:field(72,75),atomic_whole_raw:atom[0],atomic_fraction_micro_u_raw:atom[1],atomic_sigma_micro_u_raw:atom[2],origin_raw:field(23,28),neutron_excess_raw:field(1,4)});
  }
  const key=Z+'-'+N+'-'+ix;if(!Number.isSafeInteger(N)||N<0||Z<0||A<1||!el||seen.has(key))throw Error('Invalid or duplicate evaluation identity at '+(i+1));seen.add(key);
  Object.assign(r,{Z,N,A,nuclide:A+el,state,value:decimalToken(v),sigma:decimalToken(s),unit:'keV',value_raw:v,sigma_raw:s,source_line:i+1,source_state_index:ix,reference:spec.reference,measurement_id:kind+'-'+key,source_kind:kind==='nubase'?'NUBASE2026 evaluated state':'AME2026 evaluated table',raw_line:l});
  rows.push(r);
 }
 if(rows.length!==spec.rows)throw Error('Evaluation record count '+rows.length+'; expected '+spec.rows);
 const text=table([...header,...extra],rows);
 return {text,rows,header:[...header,...extra],spec,observableLabel:kind==='rct1'?'S₂ₙ':kind==='rct2'?'Sₙ':'Mass excess'};
}

return Object.freeze({quantities,unit,qValue,table,parse,validate,edit,annotate,markEdits,compareOriginal,snapshot,massInputs,massSurface,compareAME,evaluationSources,evaluatedTable});
});
