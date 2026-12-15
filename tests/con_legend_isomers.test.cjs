/* CoN renderer tests: execute production functions against both bundled evaluations. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const files=Object.fromEntries(["static/js/nuclide-chart.js","static/js/chart-workspace.js","static/js/chart-classes.js","static/js/ame-display-precision.js","static/js/chart-export.js","layouts/_shortcodes/nuclide-chart.html","static/data/nubase2026.json","static/data/nuclear-states2026.json","static/data/nubase2020.json","static/data/nuclear-states.json"].map(p=>[p,fs.readFileSync(path.join(__dirname,'..',p),'utf8')]));
function conChecks(round,files,A){
 const src=files["static/js/nuclide-chart.js"];
 const load=p=>{const m={exports:{}};new Function("module","globalThis",files[p])(m,{});return m.exports;};
 const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);A.ok(i>=0&&j>i,a);return src.slice(i,j);};
 const precision=load("static/js/ame-display-precision.js"),E=load("static/js/chart-export.js"),CL=load("static/js/chart-classes.js"),W=load("static/js/chart-workspace.js");
 function canvas(){const ops=[];const c={ops,font:"11px system-ui",measureText(t){return {width:String(t).length*(parseFloat(this.font)||11)*.53}},createLinearGradient(){return {addColorStop(){}}}};for(const k of ["save","restore","beginPath","closePath","moveTo","lineTo","fill","stroke","rect","clip","fillRect","strokeRect","fillText","arc","setLineDash"])c[k]=(...args)=>ops.push([k,...args]);return c;}
 const snippets=cut("  function formatGlobalPair(","  function displayCardValue(")+cut("  function sourceQuantityText(","  function selectedStateContext(")+cut("  const conLegendModes=","  function draw(c = g,")+cut("  function conExportKey(","  root.querySelector(\"[data-nc=png]\")");
 function harness(states, saved={},lang="en"){
  const g=canvas(),store={value:JSON.stringify(saved)};
  const code=`const document={documentElement:{lang}};const localStorage={getItem:()=>store.value,setItem:(k,v)=>{store.value=v}};
  const window={ZGChartExport:E},root={querySelector:()=>({checked:exportEnabled})};
  const T={stable:'stable'},unknown='?';let DISPLAY={show:true,notation:'parentheses'},isoMark=false,catalog={states},mode='precb',classOn=true,classState={mode:'precb'},USER={typed:null,scale:'linear'},exportEnabled=true;
  const MODES={precb:{label:'Mass precision',u:'keV'},dme:{label:'Mass uncertainty',rng:true},me:{label:'Mass excess',u:'MeV'},mine:{label:'Imported'}};
  const rngUnit=()=> 'keV';const activeIso=()=>null;
  let key={items:Array.from({length:11},(_,i)=>['#123456','class '+i,{classKey:String(i)}])};
  const exportColorKey=()=>key;const precisionAPI=precision;
  ${snippets}
  return {state:()=>({legend:conLegendMode,last:conLastLegend,pos:conLegendPosition,style:conIsomerStyle,fields:conIsomerFields,isomers:isoMark}),set:(o)=>{if(o.legend!==undefined)conLegendMode=o.legend;if(o.pos)conLegendPosition=o.pos;if(o.style)conIsomerStyle=o.style;if(o.fields)conIsomerFields=o.fields;if(o.isomers!==undefined)isoMark=o.isomers;if(o.mode)mode=o.mode;if(o.classes!==undefined)classOn=o.classes;if(o.classState)classState=o.classState;if(o.show!==undefined)DISPLAY.show=o.show;if(o.notation)DISPLAY.notation=o.notation;if(o.key)key=o.key;if(o.exportEnabled!==undefined)exportEnabled=o.exportEnabled;},conHalfLife,conIsomerLines,conBoxLayout,paintConIsomers,conLegendHeader,conSave,conExportKey,paintConLegend,rect:()=>conLegendRect,g,store};`;
  return new Function("states","store","lang","g","precision","E",code)(states,store,lang,g,precision,E);
 }
 if(round===1){
  for(const p of Object.keys(files).filter(p=>p.endsWith(".js")))new Function(files[p]);
  A.ok(/let classOn = true, classN = 9, classMethod = "manual"/.test(src));A.ok(/name="nc-classes"[^>]*checked/.test(files["layouts/_shortcodes/nuclide-chart.html"]));
  const edges=CL.parseEdges("0.1, 1, 2, 5, 10, 50, 100, 200");A.equal(edges.length,8);
  A.deepEqual([-1,0.1,0.1001,1,1.001,2.1,5.1,10.1,50.1,100.1,200.1].map(x=>CL.classIndex(x,edges)),[0,0,1,1,2,3,4,5,6,7,8]);
  A.equal(new Set(W.keys.map(x=>x[0])).size,W.keys.length);A.equal(W.keys.find(x=>x[0]==="l")[1],"legend");A.equal(W.keys.find(x=>x[0]==="k")[1],"labels");A.ok(W.old.has("l"));A.ok(W.old.has("i"));
  let labels=0;for(const lang of ["en","zh","fi","de","ja","fr"])for(const [,id] of W.keys){A.ok(W.labels(lang).commands[id]);labels++;}
  A.equal(W.keyOf({key:"l",ctrlKey:true}),null);A.equal(W.keyOf({key:"L",shiftKey:true}),"shift+l");
  return {scripts:5,boundaries:8,keys:W.keys.length,localizedKeyChecks:labels};
 }
 if(round===2){
  let statesChecked=0,coords=0,fieldChecks=0,overflow=0,editions={};
  for(const year of ["2026","2020"]){
   const rows=JSON.parse(files["static/data/nubase"+year+".json"]).rows,states=new Map(JSON.parse(files[year==="2026"?"static/data/nuclear-states2026.json":"static/data/nuclear-states.json"]).states.map(s=>[s.id,s]));
   const h=harness(states);let c=0,n=0;
   for(const r of rows.filter(r=>r[11].length)){
    c++;coords++;for(const i of r[11]){const st=states.get(i[7]);A.ok(st,"missing "+i[7]);A.equal(st.Z,r[0]);A.equal(st.N,r[1]);A.equal(st.label,i[0]);A.equal(st.kind,"isomer");A.ok(st.existence!=="withdrawn");A.equal(st.excitation.value,i[1]);A.equal(st.excitation.uncertainty,i[4]);n++;statesChecked++;}
    for(const f of ["both","energy","life"]){h.set({fields:f,isomers:true,style:"boxes"});const lines=h.conIsomerLines(r);A.equal(lines.length,Math.min(3,r[11].length)+(r[11].length>3?1:0));for(let j=0;j<Math.min(3,r[11].length);j++){A.equal(lines[j].length,f==="both"?2:1);A.ok(lines[j][0].startsWith(r[11][j][0]));if(f==="both"){A.equal(lines[j][1],"T½ "+h.conHalfLife(states.get(r[11][j][7]),r[11][j][2]));}fieldChecks++;}if(r[11].length>3)A.equal(lines.at(-1)[0],"+"+(r[11].length-3));}
    if(r[11].length>3)overflow++;
   }
   editions[year]={coordinates:c,isomerRecords:n};
   if(year==="2026"){const r=rows.find(r=>r[0]===21&&r[1]===23);h.set({fields:"both",notation:"parentheses"});const ex=h.conIsomerLines(r);A.equal(ex[0][0],"m: 67.8680(14)");A.equal(ex[0][1],"T½ 154.8(8) ns");A.ok(ex[1][1].includes("µs"));h.set({notation:"plusminus"});A.ok(h.conIsomerLines(r)[0][0].includes("±"));h.set({show:false});A.ok(!h.conIsomerLines(r)[0][0].includes("±"));}
  }
  return {editions,statesChecked,coordinates:coords,fieldChecks,overflowCoordinates:overflow};
 }
 if(round===3){
  const states=new Map(JSON.parse(files["static/data/nuclear-states2026.json"]).states.map(s=>[s.id,s])),r=JSON.parse(files["static/data/nubase2026.json"]).rows.find(r=>r[0]===39&&r[1]===59);
  let canvasChecks=0,legendChecks=0,storageChecks=0;const h=harness(states);
  for(const style of ["triangle","count","boxes","both"])for(const f of ["both","energy","life"])for(const size of [4,10,24,42,80,160])for(const scale of [1,6]){
   h.set({isomers:true,style,fields:f});const c=canvas();h.paintConIsomers(c,r,0,0,size*scale,scale);const layout=h.conBoxLayout(r,size);A.equal(Boolean(layout),["boxes","both"].includes(style)&&size>=42&&Math.min(13,size*.60/(f==="both"?7:4))>=8);
   if(size<5)A.equal(c.ops.length,0);else A.ok(c.ops.length>0);
   if(layout){A.ok(layout.rows.at(-1)[0]==="+3");A.ok(layout.header>=14);for(const op of c.ops.filter(o=>o[0]==="fillRect"||o[0]==="strokeRect")){A.ok(op[1]>=0&&op[2]>=0&&op[3]>0&&op[4]>0&&op[1]+op[3]<=size*scale+1e-8&&op[2]+op[4]<=size*scale+1e-8);}}
   canvasChecks++;
  }
  h.set({isomers:false});const off=canvas();h.paintConIsomers(off,r,0,0,160,1);A.equal(off.ops.length,0);
  for(const lang of ["en","zh","fi","de","ja","fr"]){const q=harness(states,{},lang);for(const layout of ["inside-row","inside-column"])for(const [w,ht] of [[320,240],[390,400],[1200,600]])for(const scale of [1,6]){q.set({legend:layout,pos:{x:.94,y:.9},isomers:true});q.paintConLegend(q.g,w*scale,ht*scale,scale);const b=q.rect();A.ok(b&&b.x>=0&&b.y>=0&&b.x+b.w<=w*scale+1e-7&&b.y+b.h<=ht*scale+1e-7);A.equal(b.hits.length,11);legendChecks++;}
   q.set({legend:"inside-column",pos:{x:.25,y:.75},style:"both",fields:"life",isomers:true});q.conSave();const q2=harness(states,JSON.parse(q.store.value),lang);A.equal(q2.state().legend,"inside-column");A.equal(q2.state().pos.y,.75);A.equal(q2.state().style,"both");A.equal(q2.state().fields,"life");A.equal(q2.state().isomers,true);storageChecks++;
  }
  const key={items:Array.from({length:11},(_,i)=>["#123456","class "+i])};h.set({legend:"row"});const row=h.conExportKey(E,canvas(),1200,1,key,true,false);h.set({legend:"column"});const col=h.conExportKey(E,canvas(),1200,1,key,true,false);A.ok(col>row);A.equal(h.conExportKey(E,canvas(),1200,1,key,false,false),0);
  h.set({legend:"inside-row",exportEnabled:false});const c=canvas();h.paintConLegend(c,1200,600,1);A.equal(c.ops.length,0);
  return {canvasChecks,legendChecks,storageChecks,exportHeight:{row,column:col}};
 }
}
for(let r=1;r<=3;r++)test('CoN validation round '+r,()=>console.log(JSON.stringify(conChecks(r,files,assert))));
