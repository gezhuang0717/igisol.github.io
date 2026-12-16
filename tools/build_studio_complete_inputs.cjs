/* Complete evaluated input tables: original identities and raw tokens. */
'use strict';
const INPUTS={
  "full": {
    "path": "tools/data/ame2026/mass_1.mas26",
    "git_blob_sha1": "c193f90f0fc2d2a777adfb4bab6a03747721d9f1"
  },
  "rounded": {
    "path": "static/data/ame2026-mass-rounded.txt",
    "git_blob_sha1": "7014a722b8fd379c80cc8a2ab2a9bd8fade7ab29"
  },
  "rct1": {
    "path": "tools/data/ame2026/rct1_1.mas26",
    "git_blob_sha1": "143b2147ed0e0127a3e434fe81afb7d2d25a69ba"
  },
  "rct2": {
    "path": "tools/data/ame2026/rct2_1.mas26",
    "git_blob_sha1": "6ebe46ced76519f84d650cf7049ea0d65b2bab7f"
  },
  "nubase": {
    "path": "tools/data/ame2026/nubase_1.mas26",
    "git_blob_sha1": "1d428d6b306416767e52673017e7361b21b65adb"
  },
  "states": {
    "path": "static/data/nuclear-states2026.json",
    "git_blob_sha1": "199c5e10928fa0d9ea370a2ca8f1964423c7b4d3"
  }
};
const BASE='static/data/examples/nudat3/';
const REACTIONS=['S2n','S2p','Q(alpha)','Q(2beta-)','Q(ECp)','Q(beta-n)','Sn','Sp','Q(4beta-)','Q(d,alpha)','Q(p,alpha)','Q(n,alpha)'];
const NUMBER=/^[+-]?\d+(?:[.#]\d*)?(?:[eE][+-]?\d+)?#?$/;
const token=x=>{const s=String(x??'').trim();return NUMBER.test(s)?s:'';};
const pair=(v,s)=>[token(v),token(s)];
const flag=(v,f)=>Number.isFinite(v)?String(v)+(f?'#':''):'';
const head=['Z','N','A','nuclide','state','measurement_id'];
const paired=names=>names.flatMap(x=>[x,x+'_sigma']);
function table(headers,rows,sep=','){
 const enc=x=>{const s=String(x??'');return s.includes(sep)||/["\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
 if(rows.some(r=>r.length!==headers.length))throw Error('Row width mismatch');
 return [headers,...rows].map(r=>r.map(enc).join(sep)).join('\n')+'\n';
}
function reaction(raw){
 const map=new Map();raw.split(/\r?\n/).forEach((l,i)=>{
 const a=l.slice(1,4).trim(),z=l.slice(8,11).trim();
 if(!/^\d+$/.test(a)||!/^\d+$/.test(z))return;
 const k=Number(z)+','+(Number(a)-Number(z));if(map.has(k))throw Error('Duplicate reaction coordinate '+k);
 const fields=Array.from({length:6},(_,j)=>l.slice(12+j*22,12+(j+1)*22).trim().split(/\s+/));
 if(fields.some(t=>t[0]!=='*'&&(t.length!==2||!token(t[0])||!token(t[1]))))throw Error('Unexpected reaction token at '+(i+1));
 map.set(k,{line:i+1,values:fields.flatMap(t=>t[0]==='*'?['','']:pair(...t))});
 });if(map.size!==3723)throw Error('Reaction record count');return map;
}
function mass(raw,rounded,prec,r1,r2){
 const m=prec.parse2026(raw,rounded),lines=raw.split(/\r?\n/),rows=[];
 const quantities=['Mass excess [keV]','Binding energy per nucleon [keV/nucleon]','Tabulated B- energy [keV]','Tabulated B+ energy [keV]','Atomic mass [u]'];
 const headers=[...head,...paired(quantities),...(rounded?[]:paired(REACTIONS.map(x=>x+' [keV]'))),'source_line','mass_origin','beta_channel','mass_value_raw','mass_sigma_raw','binding_value_raw','binding_sigma_raw','beta_value_raw','beta_sigma_raw','atomic_integer_raw','atomic_fraction_raw','atomic_sigma_raw',...(rounded?[]:['rct1_source_line','rct2_source_line']),'source_kind','reference'];
 for(const [k,q] of m){const a=prec.pair(q,'atomic'),row=[q.Z,q.N,q.A,q.A+q.element,'g','AME2026-'+q.Z+'-'+q.N+'-0',...pair(...q.me),...pair(...q.bea),...(q.direction==='B-'?pair(...q.beta):['','']),...(q.direction==='B+'?pair(...q.beta):['','']),...pair(...a)];
 if(!rounded){const x=r1.get(k),y=r2.get(k);if(!x||!y)throw Error('Unmatched reaction coordinate '+k);row.push(...x.values,...y.values);}
 row.push(q.line,lines[q.line-1].slice(23,28).trim(),q.direction,...q.me,...q.bea,...q.beta,...q.atom);
 if(!rounded)row.push(r1.get(k).line,r2.get(k).line);
 row.push(rounded?'AME2026 published rounded mass table':'AME2026 unrounded mass and published reaction tables',rounded?'AME2026 massround.mas26':'AME2026 mass_1.mas26; rct1_1.mas26; rct2_1.mas26');
 rows.push(row);
 }return {headers,rows};
}
function evaluated(q){
 if(!q||!Number.isFinite(q.value)||q.qualifier)return ['',''];
 const v=token(q.raw)||flag(q.value,q.value_extrapolated),s=Number.isFinite(q.uncertainty)&&!q.uncertainty_qualifier?(token(q.raw_uncertainty)||flag(q.uncertainty,q.uncertainty_extrapolated)):'';
 return [v,s];
}
function branchRecord(text){
 const m=/^([A-Za-z0-9+\-]+)\s*([=<>~])\s*(.*)$/.exec(text);
 if(!m)return [text.replace(/\s*\?$/,'').trim(),'?', '', '', '', '', ''];
 const [,mode,qual,raw]=m;
 const q=/^([+-]?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?#?)(?:\s+(\d+))?$/.exec(raw);
 let v='',s='',lower='',upper='',approx='';
 if(q){const x=q[1],num=Number(x.replace(/#$/,''));if(Number.isFinite(num)&&num>=0&&num<=100){
  if(qual==='='){v=x;if(q[2]){const [mant,exp='0']=x.replace(/#$/,'').toLowerCase().split('e'),dec=(mant.split('.')[1]||'').length;s=String(Number(q[2]+'e'+(Number(exp)-dec)));}}
  if(qual==='>')lower=x;if(qual==='<')upper=x;if(qual==='~')approx=x;
 }}
 return [mode,qual,v,s,lower,upper,approx];
}
function states(raw,json){
 const d=JSON.parse(json),lines=raw.split(/\r?\n/),rows=[],branches=[],seen=new Set(),sourceRows=lines.filter(x=>/^\d{3} \d{4} /.test(x)).length;
 const headers=[...head,...paired(['Mass excess [keV]','Excitation energy [keV]','Half-life [s]']),'Half-life lower bound [s]','Half-life upper bound [s]','Approximate half-life [s]','Spin J [hbar]','Parity (signed)','source_state_index','source_line','state_kind','assignment_status','spin_parity','spin_extrapolated','spin_directly_measured','excitation_origin','ordering_uncertain','ordering_inverted','ENSDF_year_raw','discovery_year_raw','mass_value_raw','mass_sigma_raw','mass_qualifier','mass_uncertainty_qualifier','excitation_value_raw','excitation_sigma_raw','excitation_qualifier','excitation_uncertainty_qualifier','half_life_raw','half_life_unit','half_life_sigma_raw','half_life_qualifier','half_life_uncertainty_qualifier','half_life_status','decay_branches_raw','classification_basis','source_record','source_kind','reference'];
 const branchHeaders=[...head,'Branch fraction [%]','Branch fraction [%]_sigma','Branch lower bound [%]','Branch upper bound [%]','Approximate branch fraction [%]','source_state_index','source_line','branch_index','decay_mode','branch_qualifier','branch_raw','assignment_status','source_kind','reference'];
 for(const q of d.states){
 const l=lines[q.source_line-1];if(!l||!/^\d{3} \d{4} /.test(l)||Number(l.slice(0,3))!==q.A||Number(l.slice(4,7))!==q.Z||Number(l[7])!==q.source_state_index||q.A!==q.Z+q.N||seen.has(q.id))throw Error('NUBASE identity mismatch '+q.id);seen.add(q.id);
 const life=q.half_life,unqualified=life.seconds>0&&!life.qualifier,err=unqualified&&Number.isFinite(life.uncertainty)&&life.value>0&&!life.uncertainty_qualifier?life.uncertainty*(life.seconds/life.value):null;
 const spin=/^(\d+(?:\/\d+)?)([+-])([*#]?)$/.exec(String(q.spin_parity||'').trim()),j=spin?spin[1].split('/').map(Number):null,jv=j?j[0]/(j[1]||1):null;
 const coord=[q.Z,q.N,q.A,q.A+q.element,q.label,'NUBASE2026-'+q.id],reference='https://doi.org/10.1088/1674-1137/aebced';
 rows.push([...coord,...evaluated(q.mass_excess),...evaluated(q.excitation),unqualified?flag(life.seconds,life.value_extrapolated):'',flag(err,life.uncertainty_extrapolated),life.qualifier==='>'?flag(life.seconds,life.value_extrapolated):'',life.qualifier==='<'?flag(life.seconds,life.value_extrapolated):'',life.qualifier==='~'?flag(life.seconds,life.value_extrapolated):'',flag(jv,q.spin_extrapolated),spin?flag(spin[2]==='+'?1:-1,q.spin_extrapolated):'',q.source_state_index,q.source_line,q.kind,q.existence,q.spin_parity,q.spin_extrapolated,q.spin_directly_measured,q.excitation_origin,q.ordering_uncertain,q.ordering_inverted,q.ensdf_year,q.discovery_year,q.mass_excess.raw,q.mass_excess.raw_uncertainty,q.mass_excess.qualifier,q.mass_excess.uncertainty_qualifier,q.excitation.raw,q.excitation.raw_uncertainty,q.excitation.qualifier,q.excitation.uncertainty_qualifier,life.raw,life.unit,life.raw_uncertainty,life.qualifier,life.uncertainty_qualifier,life.status,q.decay,q.classification_basis,l,'NUBASE2026 published nuclear states',reference]);
 String(q.decay||'').split(';').map(x=>x.trim()).filter(Boolean).forEach((s,i)=>{const [mode,qual,v,e,lo,hi,approx]=branchRecord(s);branches.push([...coord.slice(0,5),coord[5]+'-branch-'+(i+1),v,e,lo,hi,approx,q.source_state_index,q.source_line,i+1,mode,qual,s,q.existence,'NUBASE2026 published branching token',reference]);});
 }
 if(seen.size!==6151||sourceRows!==seen.size)throw Error('NUBASE record count');
 return {states:{headers,rows},branches:{headers:branchHeaders,rows:branches}};
}
function generate(input,prec){
 const r1=reaction(input.rct1),r2=reaction(input.rct2),s=states(input.nubase,input.states);
 return {'AME2026_full_evaluated_columns':mass(input.full,false,prec,r1,r2),'AME2026_rounded_mass_columns':mass(input.rounded,true,prec),'NUBASE2026_all_state_columns':s.states,'NUBASE2026_branch_records':s.branches};
}
module.exports={INPUTS,generate,table,branchRecord};
if(typeof require==='function'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.join(__dirname,'..'),prec=require('../static/js/ame-display-precision.js');
 const data={};for(const [k,p] of Object.entries(INPUTS)){const b=fs.readFileSync(path.join(root,p.path)),sha=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==p.git_blob_sha1)throw Error('Pinned source differs: '+p.path);data[k]=b.toString('utf8');}
 const check=process.argv.includes('--check');for(const [name,q] of Object.entries(generate(data,prec)))for(const [ext,sep] of [['csv',','],['txt','\t']]){const file=path.join(root,BASE+name+'.'+ext),body=table(q.headers,q.rows,sep);if(check){if(fs.readFileSync(file,'utf8')!==body)throw Error('Generated file differs: '+file);}else fs.writeFileSync(file,body);console.log(name,ext,q.rows.length,q.headers.length);}
}
