/* Explicit observable adapter. Parsing identities never implies a mass measurement. */
(function(host){
  'use strict';
  const energy=[...['r','ro','k','a','g','cd','c','t'].flatMap(id=>['n','p'].map(axis=>'oes_'+id+'_'+axis)),'me','be','sn','s2n','sp','s2p','qbm','qec','qa','d2n','d2p','d3n','d3p','d5n','d5p','vpn','wig','q2bm','q2ec','qecbp','q2bp','q4bm','qep','qbmn','qda','qpa','qna','D1nS1n','D1pS1p','D1nS2n','D1pS2p','D2pS2n','D1pS1n','D1pS2n','D2pS1n','Gplus','Gsym','RN','RN_OES'];
  const specs=Object.fromEntries(energy.map(k=>[k,{unit:'MeV',units:{MeV:1,keV:.001,eV:.000001}}]));
  Object.assign(specs,{
    bea:{unit:'MeV/nucleon',units:{'MeV/nucleon':1,'keV/nucleon':.001}},
    atomic:{unit:'u',units:{u:1,'µu':.000001}},
    rms:{unit:'fm',units:{fm:1}},mu:{unit:'μN',units:{'μN':1}},
    qmom:{unit:'b',units:{b:1,'fm²':.01}},e2p:{unit:'keV',units:{keV:1,MeV:1000,eV:.001}},
    be2:{unit:'e²b²',units:{'e²b²':1,'e²fm⁴':.0001}},
    beta2e:{unit:'1',units:{'1':1}},beta2:{unit:'1',units:{'1':1}}
  });
  const massTypes=['me','be','bea','atomic'];
  const finite=x=>x!==null&&x!==undefined&&String(x).trim()!==''&&Number.isFinite(Number(x));
  const fail=code=>{throw new Error(code);};
  function units(quantity){if(quantity==='custom')return ['custom'];if(!specs[quantity])fail('quantity');return Object.keys(specs[quantity].units);}
  function formatMeasurement(value,sigma,options={}){
 if(typeof value!=="number"||!Number.isFinite(value))return "—";
 const known=typeof sigma==="number"&&Number.isFinite(sigma)&&sigma>=0;
 const v=options.compact?Number(value.toPrecision(12)):value;
 const s=known?(options.compact?Number(sigma.toPrecision(12)):sigma):null;
 const vflag=options.estimated?"#":"",sflag=options.sigmaEstimated?"#":"";
 const unit=String(options.unit??"").trim();
 const suffix=(unit&&(!options.cell||unit.length<=8&&unit!=="1")?" "+unit:"");
 if(options.show===false)return String(v)+vflag+suffix;
 const pm=()=>String(v)+vflag+" ± "+(known?String(s)+sflag:"?")+suffix;
 if(options.notation==="plusminus")return pm();
 function parts(x){
  const [m,e="0"]=String(Math.abs(x)).toLowerCase().split("e");
  const [a,b=""]=m.split(".");
  return {digits:(a+b).replace(/^0+/,"")||"0",exp:Number(e)-b.length};
 }
 const vp=parts(v),sp=known?parts(s):null;
 const magnitude=Math.abs(v)||s||1;
 const order=Math.floor(Math.log10(magnitude));
 const exp=order<=-4||order>=7?order:0;
 const decimals=Math.max(0,vp.digits==="0"?0:exp-vp.exp,sp&&sp.digits!=="0"?exp-sp.exp:0);
 if(decimals>28)return pm();
 const digits=p=>p.digits==="0"?"0":p.digits+"0".repeat(Math.max(0,p.exp-exp+decimals));
 const vd=digits(vp).padStart(decimals+1,"0");
 const sd=sp?digits(sp):"?";
 if(vd.length>42||sd.length>42)return pm();
 const fixed=(v<0?"-":"")+(decimals?vd.slice(0,-decimals)+"."+vd.slice(-decimals):vd);
 return fixed+vflag+"("+sd+(known?sflag:"")+")"+(exp?"e"+exp:"")+suffix;
}
  // A scenario is an observable-only teaching input, not a mass measurement.
  const scenarioRow=raw=>!!String(raw?.scenario_id||'').trim()||/^User-defined hypothetical/i.test(String(raw?.source_kind||''))||String(raw?.scenario_shift??'').trim()!==''&&String(raw?.evaluated_value??'').trim()!=='';
  const sourceFlag=(raw,column)=>String(raw?.[column+'_raw']??raw?.[column]??'').includes('#');
  function adapt(parsed,options){
    if(!parsed||!Array.isArray(parsed.rows)||!Array.isArray(parsed.valueColumns))fail('rows');
    const quantity=options.quantity||'custom',custom=quantity==='custom',spec=specs[quantity];
    if(!custom&&!spec)fail('quantity');
    const unit=String(options.unit||'').trim(),displayUnit=custom?String(options.customUnit||'').trim():spec.unit;
    if(custom?!displayUnit:!Object.hasOwn(spec.units,unit))fail('unit');
    const valueColumn=String(options.valueColumn||''),sigmaColumn=String(options.sigmaColumn||'');
    if(!parsed.valueColumns.includes(valueColumn)||sigmaColumn&&(!parsed.valueColumns.includes(sigmaColumn)||sigmaColumn===valueColumn))fail('column');
    const factor=custom?1:spec.units[unit],rows=[],errors=[],scenarioTable=parsed.rows.some(r=>scenarioRow(r.raw)||String(r.raw?.quantity||'').trim()&&!massTypes.includes(String(r.raw.quantity).toLowerCase()));
    for(const [i,r]of parsed.rows.entries()){
      if(!Number.isInteger(r.Z)||!Number.isInteger(r.N)||r.Z<0||r.N<0||r.Z+r.N<1)fail('identity');
      if(options.state!==undefined&&String(options.state)!==String(r.state||''))continue;
      const inputValue=r.values[valueColumn];if(!finite(inputValue)){errors.push({row:i+1,code:'value'});continue;}
      const separate=sigmaColumn?r.values[sigmaColumn]:null,inline=r.inlineSigmas?.[valueColumn]??null;
      const sigmaText=sigmaColumn?String(r.raw?.[sigmaColumn]??'').trim():'';
      const missing=/^(?:|nan|n\/a|na|null|none|unknown|[?—–-])$/i.test(sigmaText);
      const hasSeparate=separate!==null&&separate!==undefined;
      if(sigmaColumn&&(Object.hasOwn(r.inlineSigmas||{},sigmaColumn)||hasSeparate&&(!finite(separate)||Number(separate)<0)||!hasSeparate&&!missing)){errors.push({row:i+1,code:'sigma'});continue;}
      if(hasSeparate&&inline!==null&&Math.abs(Number(separate)-inline)>1e-12*Math.max(Math.abs(Number(separate)),Math.abs(inline))){errors.push({row:i+1,code:'sigma_conflict'});continue;}
      const inputSigma=hasSeparate?Number(separate):inline,value=Number(inputValue)*factor,sigma=inputSigma===null?null:inputSigma*factor;
      if(!Number.isFinite(value)||sigma!==null&&!Number.isFinite(sigma)){errors.push({row:i+1,code:'value'});continue;}
      rows.push({Z:r.Z,N:r.N,state:r.state||'',measurementId:r.measurementId||'',estimated:sourceFlag(r.raw,valueColumn)||/^(true|#|1)$/i.test(r.raw?.systematics_raw||r.raw?.extrapolated||''),sigmaEstimated:!!sigmaColumn&&sourceFlag(r.raw,sigmaColumn),sourceKind:String(r.raw?.source_kind||''),hypothetical:/^User-defined hypothetical/i.test(String(r.raw?.source_kind||'')),scenarioId:String(r.raw?.scenario_id||''),evaluatedValueRaw:String(r.raw?.evaluated_value||''),evaluatedSigmaRaw:String(r.raw?.evaluated_value_sigma||''),scenarioShift:finite(r.raw?.scenario_shift)?Number(r.raw.scenario_shift):null,value,sigma,inputValue:Number(inputValue),inputSigma,inputUnit:custom?displayUnit:unit,quantity,unit:displayUnit,label:String(options.label||'').trim(),reference:String(options.reference||'').trim(),uncertainty_status:sigma===null?'unknown':'reported'});
    }
    if(!rows.length)fail(errors[0]?.code||'rows');
    return {quantity,unit:displayUnit,inputUnit:custom?displayUnit:unit,valueColumn,sigmaColumn,label:String(options.label||'').trim(),reference:String(options.reference||'').trim(),rows,errors,massAdoptable:!scenarioTable&&massTypes.includes(quantity)&&rows.every(r=>(!r.state||r.state==='g')&&!r.estimated&&!r.sigmaEstimated)&&new Set(rows.map(r=>r.Z+','+r.N)).size===rows.length};
  }
  function massRows(table){
    if(!table?.massAdoptable||!massTypes.includes(table.quantity))fail('mass_quantity');
    return table.rows.map(r=>({Z:r.Z,N:r.N,state:'g',value:r.inputValue,uncertainty:r.inputSigma,uncertainty_status:r.uncertainty_status,unit:r.inputUnit,quantity:table.quantity,label:r.label||'My data',reference:r.reference,note:'Explicit typed chart input; ground state',input_origin:'typed-chart',use:true}));
  }
  function portable(text,options,checked={}){return {schema:'traps.typed-data.v1',text:String(text),options:{...options},series:{...checked}};}
  // A three-column table preserves raw source text, settings and checked
  // series. Standard quoted CSV/TSV cells preserve commas, tabs and newlines.
  const tableHeader='typed_data_section';
  const tableSchema='traps.typed-data.v2';
  const optionKeys=['quantity','unit','customUnit','valueColumn','sigmaColumn','label','reference','state','scale','showUncertainty','uncertaintyNotation'];
  function portableDelimited(text,options,checked={},format='csv'){
    if(!['csv','txt'].includes(format))fail('settings');
    const sep=format==='csv'?',':'\t';
    const rows=[[tableHeader,'key','value'],['meta','schema',tableSchema],['data','text',String(text)],
      ...optionKeys.filter(k=>Object.hasOwn(options,k)).map(k=>['option',k,String(options[k]??'')]),
      ...Object.entries(checked).map(([k,v])=>{if(typeof v!=='boolean')fail('settings');return ['series',k,String(v)];})];
    const cell=x=>{const s=String(x);return s.includes(sep)||/["\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;};
    return '\uFEFF'+rows.map(row=>row.map(cell).join(sep)).join('\r\n')+'\r\n';
  }
  function isPortable(text){
    const s=String(text).replace(/^\uFEFF/,'').trimStart();
    if(s.startsWith(tableHeader+',key,value')||s.startsWith(tableHeader+'\tkey\tvalue'))return true;
    if(s.startsWith('{'))try{return JSON.parse(s)?.schema==='traps.typed-data.v1';}catch{return false;}
    return false;
  }
  function tableRows(text,sep){
    const rows=[];let row=[],cell='',quoted=false,closed=false;
    const endCell=()=>{row.push(cell);cell='';closed=false;},endRow=()=>{endCell();if(row.some(v=>v!==''))rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
      if(c===sep){endCell();continue;}
      if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;endRow();continue;}
      if(closed)fail('settings');if(c==='"'){if(cell)fail('settings');quoted=true;}else cell+=c;
    }
    if(quoted)fail('settings');if(cell||row.length||closed)endRow();return rows;
  }
  function restoreTable(text){
    const s=String(text).replace(/^\uFEFF/,'').trimStart(),sep=s.startsWith(tableHeader+',')?',':'\t';
    const rows=tableRows(s,sep);
    if(rows.shift()?.join('|')!==tableHeader+'|key|value')fail('settings');
    const options=Object.create(null),series=Object.create(null),seen=new Set();let version=null,raw=null;
    for(const row of rows){
      if(row.length!==3)fail('settings');const [kind,key,value]=row,id=kind+'|'+key;
      if(seen.has(id))fail('settings');seen.add(id);
      if(kind==='meta'&&key==='schema')version=value;
      else if(kind==='data'&&key==='text')raw=value;
      else if(kind==='option'&&optionKeys.includes(key))options[key]=value;
      else if(kind==='series'&&/^[A-Za-z0-9_:-]+$/.test(key)&&['true','false'].includes(value))series[key]=value==='true';
      else fail('settings');
    }
    if(version!==tableSchema||raw===null)fail('settings');
    return portable(raw,{...options},{...series});
  }
  function restore(text){
    if(/^typed_data_section[,\t]/.test(String(text).replace(/^\uFEFF/,'').trimStart()))return restoreTable(text);
    const data=JSON.parse(text);if(data?.schema!=='traps.typed-data.v1'||typeof data.text!=='string'||!data.options||typeof data.options!=='object'||Array.isArray(data.options)||data.series&&Object.values(data.series).some(x=>typeof x!=='boolean'))fail('settings');
    return data;
  }
  const api={specs,units,adapt,massRows,portable,portableDelimited,isPortable,restore,formatMeasurement};host.ZGChartTypedData=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
