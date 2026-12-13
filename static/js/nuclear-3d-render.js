/* Nuclear Data 3D Studio: common geometry for Canvas and true vector SVG. */
(function(host,factory){const C=host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DRender=api;})(typeof window!=='undefined'?window:null,function(C){
'use strict';
const finite=C.finite,fmt=x=>finite(x)?String(Number(x.toPrecision(6))):'—',planeAxes=p=>({xy:[0,1],xz:[0,2],yz:[1,2]})[p]||[0,1],mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,coords=p=>[p.x,p.y],safe=(v,lo,hi,d)=>finite(v)?Math.max(lo,Math.min(hi,v)):d;
// Conservative text bounds are shared by Canvas and SVG; collision avoidance is deterministic.
function textWidth(s,size){return Array.from(String(s)).reduce((a,c)=>a+(/\s/.test(c)?.36:/[\u2e80-\uffff]/.test(c)?1.05:/[ilI1.,:|]/.test(c)?.45:/[MW@%]/.test(c)?.95:.73)*size,0);}
function wrapText(s,maxWidth,size,maxLines=3){
 const out=[];let line='';
 const push=()=>{if(line){out.push(line);line='';}};
 for(const word of String(s).trim().split(/\s+/).filter(Boolean)){
  const joined=line?line+' '+word:word;
  if(textWidth(joined,size)<=maxWidth){line=joined;continue;}
  push();
  if(textWidth(word,size)<=maxWidth){line=word;continue;}
  const glyphs=typeof Intl!=='undefined'&&Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word),x=>x.segment):Array.from(word);
  for(const g of glyphs){if(line&&textWidth(line+g,size)>maxWidth)push();line+=g;}
 }
 push();
 if(out.length<=maxLines)return out;
 let end=Array.from(out[maxLines-1]||'');
 while(end.length&&textWidth(end.join('')+'…',size)>maxWidth)end.pop();
 return out.slice(0,maxLines-1).concat(end.join('')+'…');
}
function fittedProjection(dom,camera,box,plane,fitBounds=dom,independent=false,fitVertices=null){
 // Normalize with the physical aspect domains, but fit only the real bounds.
 // Padding N and Z to equal spans must not make an imaginary square occupy the frame.
 const original=v=>C.project(v,dom,{...camera,zoom:1,panX:0,panY:0},100,100,plane);
 const cs=[];if(fitVertices?.length){for(const v of fitVertices)cs.push(original(v));}else for(const x of fitBounds[0])for(const y of fitBounds[1])for(const z of fitBounds[2])cs.push(original([x,y,z]));
 const xmin=Math.min(...cs.map(p=>p.x)),xmax=Math.max(...cs.map(p=>p.x)),ymin=Math.min(...cs.map(p=>p.y)),ymax=Math.max(...cs.map(p=>p.y));
 const zx=safe(camera.zoom,.25,5,1),ax=box.w/Math.max(1e-12,xmax-xmin),ay=box.h/Math.max(1e-12,ymax-ymin),s=Math.min(ax,ay);
 const sx=zx*(independent?ax:s),sy=zx*(independent?ay:s);
 return v=>{const p=original(v);return {x:box.x+box.w/2+(p.x-(xmin+xmax)/2)*sx+(camera.panX||0),y:box.y+box.h/2+(p.y-(ymin+ymax)/2)*sy+(camera.panY||0),depth:p.depth};};
}

// Equal physical spacing for discrete linear nuclear axes. Only display
// geometry is padded: bins, values, uncertainty propagation and exports are unchanged.
function equalNuclearAxes(dom,indices,integerAxes,scales,enabled=true){
 if(!enabled)return [];
 return indices.filter(i=>integerAxes[i]&&scales[i]==='linear'&&dom[i]?.length===2&&dom[i].every(finite)&&dom[i][1]>dom[i][0]);
}
function equalDisplayDomains(dom,axes){
 const out=dom.map(d=>d.slice());
 if(axes.length<2)return out;
 const span=Math.max(...axes.map(i=>dom[i][1]-dom[i][0]));
 for(const i of axes){const centre=(dom[i][0]+dom[i][1])/2;out[i]=[centre-span/2,centre+span/2];}
 return out;
}
function equalAspectFrame(frame,dx,dy){
 const sx=dx[1]-dx[0],sy=dy[1]-dy[0];
 if(!(sx>0&&sy>0))return {...frame};
 const k=Math.min(frame.w/sx,frame.h/sy),w=sx*k,h=sy*k;
 return {x:frame.x+(frame.w-w)/2,y:frame.y+(frame.h-h)/2,w,h};
}

const overlayColours={magic:'#d97706',isomer:'#8b5cf6',r:'#0d9488',rp:'#ea580c',sn:'#2563eb',s2n:'#1e40af',sp:'#dc2626',s2p:'#991b1b'};
// Every colour key, including a standalone export, uses the same mapping as
// its points. Discrete classes have equal visual widths and right-inclusive
// boundaries; their outer intervals remain open-ended, as in classIndex().
function colourBarMeta(domain,title,integer,palette,dark,mapping=null){
 const map=mapping?.domain?{method:mapping.method,domain:mapping.domain.slice(),edges:(mapping.edges||[]).slice()}:null;
 const d=map?.domain||domain;if(!d||d.length!==2||!d.every(finite)||d[0]>=d[1])return null;
 if(map&&map.method!=='continuous'&&map.edges.some((v,i)=>!finite(v)||i>0&&v<=map.edges[i-1]))throw Error('Invalid colour class boundaries');
 return {domain:d.slice(),title,integer:!!integer,palette,dark:!!dark,...(map?{mapping:map}:{})};
}
function colourBarBands(meta,steps=48){
 const map=meta.mapping,discrete=map&&map.method!=='continuous',n=discrete?map.edges.length+1:steps;
 return Array.from({length:n},(_,i)=>({fraction:i/n,width:1/n,classIndex:discrete?i:null,
   colour:discrete?C.color(n===1?.5:i/(n-1),[0,1],meta.palette):C.color(meta.domain[0]+(meta.domain[1]-meta.domain[0])*i/(n-1),meta.domain,meta.palette)}));
}
// Select exact end values and readable interior graduations. Never alter the mapping.
function colourBarTicks(meta,count=5){
 const map=meta.mapping;
 if(map&&map.method!=='continuous'){
  if(!map.edges.length)return [{raw:null,value:null,fraction:.5,label:'All finite values'}];
  return map.edges.map((raw,i)=>({raw,value:raw,fraction:(i+1)/(map.edges.length+1),label:fmt(raw)}));
 }
 const [lo,hi]=meta.domain,n=Math.max(2,Math.min(8,count)),a=meta.integer?Math.ceil(lo):lo,b=meta.integer?Math.floor(hi):hi;
 if(a>b)return [];
 const make=raw=>({raw,value:raw,label:meta.integer?String(raw):fmt(raw),fraction:C.normalize(raw,meta.domain)});
 const selected=[make(a)];if(b!==a)selected.push(make(b));
 const candidates=C.axisTicks(meta.domain,'linear',meta.integer,Math.min(10,n+3)).map(t=>make(t.raw));
 // Fill the widest remaining visual intervals with nice ticks, then exact
 // intermediate values when the nice-step algorithm produces too few.
 for(let i=1;i<n;i++){const raw=a+(b-a)*i/n;candidates.push(make(meta.integer?Math.round(raw):raw));}
 while(selected.length<n){
  const pool=candidates.filter(t=>!selected.some(s=>s.raw===t.raw||s.label===t.label)).map(t=>({t,gap:Math.min(...selected.map(s=>Math.abs(s.fraction-t.fraction)))})).sort((x,y)=>y.gap-x.gap);
  if(!pool.length||pool[0].gap<.10)break;selected.push(pool[0].t);
 }
 const sorted=selected.sort((x,y)=>x.fraction-y.fraction);
 if(new Set(sorted.map(t=>t.label)).size!==sorted.length)for(const t of sorted)t.label=String(t.raw);
 return sorted;
}
function colourBarTable(meta){
 if(!meta?.domain||meta.domain.length!==2||!meta.domain.every(finite)||meta.domain[0]>=meta.domain[1])throw Error('No defined colour scale for this plot');
 const map=meta.mapping,method=map?.method||'continuous';
 const headers=['quantity','palette','method','class_index','fraction','value','lower_bound','upper_bound','lower_inclusive','upper_inclusive','colour_hex'];
 let rows;
 if(map&&method!=='continuous')rows=colourBarBands(meta).map(b=>[meta.title,meta.palette,method,b.classIndex,null,null,b.classIndex===0?null:map.edges[b.classIndex-1],b.classIndex===map.edges.length?null:map.edges[b.classIndex],false,b.classIndex<map.edges.length,b.colour]);
 else rows=Array.from({length:257},(_,i)=>{const f=i/256,value=meta.domain[0]+(meta.domain[1]-meta.domain[0])*f;return [meta.title,meta.palette,method,null,f,value,null,null,null,null,C.color(value,meta.domain,meta.palette)];});
 return {headers,rows};
}
// Draw N and Z (or arbitrary physical X/Y axes) along the two nearest
// exterior floor edges. Place the vertical axis on the leftmost floor corner.
function exteriorAxes(dom,displayDom,camera){
 const low=dom.map(d=>d[0]),high=dom.map(d=>d[1]);
 const P=v=>C.project(v,displayDom,{...camera,zoom:1,panX:0,panY:0},100,100,'3d');
 const out=[];
 for(const i of [0,1]){
  const other=1-i,edges=[low[other],high[other]].map(v=>{const a=low.slice();a[other]=v;const b=a.slice();b[i]=high[i];return {i,a,b,depth:(P(a).depth+P(b).depth)/2};});
  edges.sort((a,b)=>a.depth-b.depth);out.push(edges[0]);
 }
 const corners=[];for(const x of dom[0])for(const y of dom[1]){const a=[x,y,low[2]],p=P(a);corners.push({a,p});}
 corners.sort((a,b)=>a.p.x-b.p.x||a.p.depth-b.p.depth);const a=corners[0].a,b=a.slice();b[2]=high[2];out.push({i:2,a,b});
 return out;
}
function buildGeometry(prep,opt={},width=960,height=560){
 // One authoritative display switch; markers remain independent.
 if(opt.pointLabelsEnabled===false)opt={...opt,labelsVisible:false,highlightLabel:false,nuclideLabels:false};
 if(opt.mode==='hist3d'&&!opt.histReordered){const base=opt.histBase||'xy',pair=planeAxes(base),order=[...pair,[0,1,2].find(i=>!pair.includes(i))];if(base!=='xy'){const next={...opt,histReordered:true,histBase:'xy'};for(const k of ['labels','units','scales','integerAxes','axisCaptions'])if(opt[k])next[k]=order.map(i=>opt[k][i]);const scene=buildGeometry(C.reorderPrepared(prep,order),next,width,height);scene.axisOrder=order;scene.histBase=base;return scene;}}

 const w=Math.max(300,width),h=Math.max(340,height,Math.ceil(155+safe(opt.font,9,24,12)*11)),shapes=[],picks=[],bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb';
 const camera=opt.camera||{az:38,el:26,zoom:1},mode=opt.mode||'scatter',plane=opt.plane||'3d',scales=opt.scales||['linear','linear','linear'],labels=opt.labels||['X','Y','Z'],units=opt.units||['','',''];
 const style={palette:opt.palette||'viridis',marker:opt.marker||'circle',opacity:safe(opt.opacity,.1,1,.85),size:safe(opt.size,1,14,3.8),line:safe(opt.line,.3,5,1.3),font:safe(opt.font,9,24,12)};
 const r={width:w,height:h,bg,shapes,picks,mode,plane,bins:[],rendered:0,errorBars:0,skippedErrors:0,note:'',colourDomain:null,colourLabel:'',overlayMarks:0,wallMarks:0,wallMarksByPlane:{xy:0,xz:0,yz:0},projectedPoints:0,colourBar:null,axisOrder:[0,1,2],histBase:opt.histBase||'xy',missingHeight:0,magicMarks:0,highlightMarks:0,pointLabels:0,pointValueLabels:0,compactLabels:0,magicGuideCount:0,referenceGuideCount:0,ordinaryLabelBudget:0,projectedPointsByPlane:{xy:0,xz:0,yz:0},wallPositions:{}};
 r.legendFacts={points:0,flaggedPoints:0,flaggedColumns:0,missingColour:0,selected:0,overlays:{}};
 const recordOverlay=k=>{r.legendFacts.overlays[k]=(r.legendFacts.overlays[k]||0)+1;};
 let clipped=false;const occupied=[];
 const add=(type,a)=>shapes.push({type,...a,...(clipped&&type!=='text'?{clip:true}:{})});
 const text=(x,y,t,align='center',size=style.font,fill=ink,kind='label',extra={})=>{
   const label=String(t),ww=textWidth(label,size);
   if(ww>w-12)return false;
   x=Math.max(6+(align==='left'?0:align==='right'?ww:ww/2),Math.min(w-6-(align==='left'?ww:align==='right'?0:ww/2),x));
   const bb={x0:x-(align==='left'?0:align==='right'?ww:ww/2)-1,x1:x+(align==='left'?ww:align==='right'?0:ww/2)+1,y0:y-size*1.1,y1:y+size*.28};
   if(bb.y0<2||bb.y1>h-2||occupied.some(b=>bb.x0<b.x1&&bb.x1>b.x0&&bb.y0<b.y1&&bb.y1>b.y0))return false;
   occupied.push(bb);add('text',{x,y,text:label,align,size,fill,kind,bounds:bb,...extra});return true;
 };
 const line=(a,b,stroke=grid,sw=1,opacity=1)=>add('line',{a,b,stroke,sw,opacity}),poly=(points,fill,stroke,sw=1,opacity=1)=>add('poly',{points,fill,stroke,sw,opacity}),rect=(x,y,width,height,fill,stroke='none',sw=1,opacity=1)=>add('rect',{x,y,width,height,fill,stroke,sw,opacity}),circle=(x,y,radius,fill,stroke='none',sw=1,opacity=1)=>add('circle',{x,y,r:radius,fill,stroke,sw,opacity});

 // Marker outlines use the displayed point radius, not an unrelated large
 // ring. Multiple categories share one perimeter rather than nesting rings.
 const markerOutlineMode=['compact','double','legacy'].includes(opt.markerOutlineMode)?opt.markerOutlineMode:'compact';
 const outlineGlyph=(q,radius,colour,kind,row,opacity=1,marker=style.marker,part=0,total=1)=>{
  const mode=markerOutlineMode,scale=safe(opt.overlayScale,.3,2,.65),w0=Math.min(1.35,Math.max(.35,style.line*.72),Math.max(.35,radius*.50));
  const rr=Math.max(.35,radius)+(mode==='legacy'?2.7:Math.min(radius*.12,.35*scale));
  const mark=()=>Object.assign(shapes.at(-1),{kind,rowId:row?.id||'',markerRadius:rr,baseMarkerRadius:radius,outlineMode:mode});
  function trace(rad,stroke,sw){
   if(total===1){if(marker==='square')rect(q.x-rad,q.y-rad,2*rad,2*rad,'none',stroke,sw,opacity);
    else if(marker==='diamond')poly([[q.x,q.y-rad],[q.x+rad,q.y],[q.x,q.y+rad],[q.x-rad,q.y]],'none',stroke,sw,opacity);
    else if(marker==='triangle')poly([[q.x,q.y-rad*1.25],[q.x-rad,q.y+rad],[q.x+rad,q.y+rad]],'none',stroke,sw,opacity);
    else circle(q.x,q.y,rad,'none',stroke,sw,opacity);mark();return;}
   // Segment the perimeter of the actual marker shape. One category is one
   // coloured segment; no arbitrary extra radius for multiple memberships.
   const vertices=marker==='square'?[[-1,-1],[1,-1],[1,1],[-1,1]]:marker==='diamond'?[[0,-1],[1,0],[0,1],[-1,0]]:marker==='triangle'?[[0,-1.25],[-1,1],[1,1]]:null;
   const at=t=>{if(!vertices){const a=t*Math.PI*2-Math.PI/2;return [q.x+rad*Math.cos(a),q.y+rad*Math.sin(a)];}
    const x=t*vertices.length,i=Math.floor(x)%vertices.length,f=x-Math.floor(x),a=vertices[i],b=vertices[(i+1)%vertices.length];return [q.x+rad*(a[0]+f*(b[0]-a[0])),q.y+rad*(a[1]+f*(b[1]-a[1]))];};
   const a=(part+.035)/total,b=(part+.965)/total,n=Math.max(3,Math.ceil(28/total));
   for(let i=0;i<n;i++){line(at(a+(b-a)*i/n),at(a+(b-a)*(i+1)/n),stroke,sw,opacity);mark();}
  }
  if(mode==='legacy')trace(rr,bg,2.7);
  if(mode==='double')trace(rr+.85,bg,w0+1.1);
  trace(rr,colour,w0);
  if(mode==='double')trace(rr+1.25,colour,Math.max(.55,w0*.7));
 };

 const axisCaption=i=>String(opt.axisCaptions?.[i]||'').trim().slice(0,100)||labels[i];
 const unitLabel=i=>C.columnCaption(axisCaption(i),units[i])+(scales[i]!=='linear'?' · '+scales[i]:'');
 const legend=(domain,title,integer=false,mapping=null)=>{
  const meta=colourBarMeta(domain,title,integer,style.palette,opt.dark,mapping);if(!meta)return;r.colourDomain=meta.domain;r.colourLabel=title;r.colourBar=meta;if(opt.legend===false)return;clipped=false;
  const cw=Math.min(480,w*.72),x=(w-cw)/2,y=h-style.font*2.0-10,sz=Math.max(9,style.font-1);
  for(const b of colourBarBands(meta)){rect(x+b.fraction*cw,y,b.width*cw+.5,8,b.colour);Object.assign(shapes.at(-1),{kind:'colourSwatch',classIndex:b.classIndex});}
  const ts=colourBarTicks(meta,w<450?4:6),order=meta.mapping&&meta.mapping.method!=='continuous'||ts.length<3?ts:[ts[0],ts.at(-1),...ts.slice(1,-1)];
  for(const t of order){const a=x+t.fraction*cw;line([a,y+8],[a,y+12],ink,.6);text(a,y+13+sz,t.label,'center',sz,ink,'colourTick',{integer,raw:t.raw});}
  const caption=title+(meta.mapping&&meta.mapping.method!=='continuous'?' · classes (upper bound included)':'');
  const ls=wrapText(caption,w-18,sz,2);ls.forEach((s,i)=>text(w/2,y-7-(ls.length-1-i)*sz*1.58,s,'center',sz,ink,'colourTitle'));
 };
 rect(0,0,w,h,bg);
 // Raw 2D scatter/line error bars must fit, including at the first and last
 // isotope. This is display padding only; data, filter and export values stay fixed.
 const raw2D=!mode.startsWith('heat-')&&mode!=='hist1d'&&mode!=='hist3d'&&plane!=='3d';
 const domains=prep.domains.map(d=>d?.slice()||null);
 if(raw2D&&opt.errorMode&&opt.errorMode!=='none'&&domains.every(Boolean)){
  for(const i of planeAxes(plane)){
   if(opt.errorMode==='z'&&i!==2)continue;
   for(const p of prep.points){
    if(opt.errorMode==='selected'&&p.row.id!==opt.selected)continue;
    const d=p.ds[i];if(d.s===null||d.s<=0)continue;
    for(const v of [d.v-d.s,d.v+d.s]){const x=C.transform(v,scales[i]);if(finite(x)){domains[i][0]=Math.min(domains[i][0],x);domains[i][1]=Math.max(domains[i][1],x);}}
   }
  }
 }
 if(!prep.points.length||domains.some(d=>!d)){text(w/2,h/2,opt.emptyText||'No complete points for these axes and filters');return r;}
 const pt=prep.points,axisPair=planeAxes(plane),histAxis=safe(opt.histAxis,0,2,2)|0,binN=safe(opt.bins,2,80,24)|0;
 const discrete=opt.integerAxes||labels.map(k=>C.integerColumn(k));
 const binColourMode=['mean','single'].includes(opt.binColourMode)?opt.binColourMode:'statistic';
 const binOptions={mode:opt.binMode||'uniform',integer:discrete,scales,colourStatistic:binColourMode};
 const binColourValue=(b,metric)=>binColourMode==='mean'?b.colour_mean:binColourMode==='single'?b.colour_single:b[metric];
 const binColourTitle=title=>binColourMode==='statistic'?title:(binColourMode==='mean'?(opt.binMeanLabel||'Mean'):(opt.binSingleLabel||'Single record'))+' · '+(opt.colourLabel||'Selected colour variable');
 const axisNames=['X','Y','Z'];
 const heading=opt.title||'Nuclear Data 3D Studio',isHeat=mode.startsWith('heat-'),isH1=mode==='hist1d',isH3=mode==='hist3d';
 const metric=isH3&&Object.hasOwn(C.histogramMetrics,opt.histMetric)?opt.histMetric:'count';
 const heightLabel=metric==='count'?(opt.countLabel||'Count'):(metric==='value'?'':(opt.metricLabels?.[metric]||C.histogramMetrics[metric])+' ')+C.columnCaption(labels[2],units[2]);
 const heightScale=opt.histHeightScale==='axis'?(metric==='count'?'linear':scales[2]):['linear','log','symlog'].includes(opt.histHeightScale)?opt.histHeightScale:'linear';
 const hBins=isH3?C.bins2D(pt,domains,binN,binN,[0,1],opt.weightKey||'',binOptions):[],heightInfo=isH3?C.histogramHeight(hBins,metric,heightScale):null;
 const heightAxisLabel=(metric==='count'?heightLabel:(metric==='value'?'':(opt.metricLabels?.[metric]||C.histogramMetrics[metric])+' ')+C.columnCaption(axisCaption(2),units[2]))+(heightScale==='linear'?'':' · '+heightScale);
 const titleSize=style.font+1,subSize=Math.max(9,style.font-1);
 let top=6;
 if(opt.titleVisible!==false){
  top+=titleSize;for(const s of wrapText(heading,w-24,titleSize,3)){text(w/2,top,s,'center',titleSize,ink,'title');top+=titleSize*1.58;}
  if(opt.customAnnotation){for(const s of wrapText(opt.customAnnotation,w-24,subSize,3)){text(w/2,top,s,'center',subSize,ink,'userCaption');top+=subSize*1.58;}}
 }
 // No duplicated X/Y/Z legend above every plot; actual quantity names label the axes.
 const margin=safe(opt.margin,0,.18,.03),pad=Math.min(Math.min(w,h)*margin,Math.max(0,(h-top-style.font*7-70)/2));
 const legendReserve=opt.legend!==false?style.font*5.25+14:8;
 const frame={x:Math.max(8,pad),y:top+pad,w:Math.max(20,w-2*Math.max(8,pad)),h:Math.max(30,h-top-legendReserve-2*pad)};
 r.layout={frame,margin,headerBottom:top,legendReserve};
 const tick=(x,y,t,align,i,size=style.font-1)=>opt.tickLabels!==false&&text(x,y,t.label,align,size,ink,'axisTick',{axis:i,integer:i==='count'||!!discrete[i],raw:t.raw});
 const ticks=(d,i,count=5)=>C.axisTicks(d,i==='count'?'linear':i==='height'?heightScale:scales[i],i==='count'||!!discrete[i],count);
 const binNote=(axes,arr)=>arr.some(b=>Object.values(b).some(v=>typeof v==='string'&&v.startsWith('integer-')))?' · Integer-aligned bins; actual widths and edges in bin table':' · Uniform bins in displayed axis coordinates';

 // R11.3: annotations are display-only and use exact row coordinates.
 // N/Z shell guides on N-A and Z-A follow A=N+Z, not constant A.
 const magicNumbers=[2,8,20,28,50,82,126],magicSet=new Set(magicNumbers);
 const validNucleus=row=>Number.isSafeInteger(row.N)&&Number.isSafeInteger(row.Z)&&Number.isSafeInteger(row.A)&&row.N>=0&&row.Z>=0&&row.A===row.N+row.Z&&row.A>0;
 const physical2D=(i,j)=>scales[i]==='linear'&&scales[j]==='linear'&&['N','Z','A'].includes(labels[i])&&['N','Z','A'].includes(labels[j])&&labels[i]!==labels[j];
 const magicRow=p=>validNucleus(p.row)&&((opt.magicN!==false&&magicSet.has(p.row.N))||(opt.magicZ!==false&&magicSet.has(p.row.Z)));
 const hasOverlay=(row,key)=>key==='magic'&&opt.unifiedMagic===true?!!row&&magicRow({row}):!!row?.overlays?.includes(key);
 const normNuclide=s=>String(s||'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,x=>String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x))).replace(/[^a-z0-9]/gi,'').toLowerCase();
 const tokens=s=>String(s||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean).slice(0,32);
 const matches=(row,list)=>tokens(list).some(x=>{if(x.startsWith('id:'))return row.id===x.slice(3);const m=/^(.*?)\[([^\]]+)\]$/.exec(x);return m?normNuclide(row.label)===normNuclide(m[1])&&String(row.state||'').toLowerCase()===m[2].toLowerCase():normNuclide(row.label)===normNuclide(x);});
 const highlightRow=p=>matches(p.row,opt.highlightNuclide);
 const hiddenLabel=row=>matches(row,opt.suppressNuclideLabels);
 const rowName=row=>String(row.label||row.id)+(row.state&&row.state!=='coordinate'?' ['+row.state+']':'')+(opt.showRowNotes&&row.annotation?' · '+String(row.annotation).slice(0,120):'');
 // Display switches never modify the row, the plotted datum, or its flags.
 const labelName=row=>opt.labelNames===false?'':rowName(row);
 const labelValue=(d,k)=>opt.labelValues===true&&d?(opt.smartUncertainty!==false?C.smartUncertainty(d,opt.labelNotation||'plusminus',opt.labelSigma!==false,!!discrete[k]&&['N','Z','A'].includes(labels[k])):C.uncertainty(d,opt.labelNotation||'plusminus',opt.labelSigma!==false))+(units[k]?' '+units[k]:''):'';
 const pointCaption=(row,d,k)=>[labelName(row),labelValue(d,k)].filter(Boolean).join(' · ');
 const inFrame=q=>{const f=r.layout.frame;return q.x>=f.x&&q.x<=f.x+f.w&&q.y>=f.y&&q.y<=f.y+f.h;};
 const guideColour=opt.dark?'#fbbf24':'#946200',pendingGuideLabels=[];
 const shellGuideStyle=['solid','dashed','double'].includes(opt.magicGuideStyle)?opt.magicGuideStyle:'dashed';
 const guideStroke=(u,v,colour,kind,meta)=>{
  const dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy);if(len<1e-8)return;
  const mode=kind==='magic'?shellGuideStyle:'dashed',width=kind==='magic'?safe(opt.magicGuideWidth,.4,2,.7):.85,opacity=kind==='magic'?safe(opt.magicGuideOpacity,.15,1,.65):.67;
  const emit=(f,g,offset=0)=>{line([u.x+dx*f-dy/len*offset,u.y+dy*f+dx/len*offset],[u.x+dx*g-dy/len*offset,u.y+dy*g+dx/len*offset],colour,width,opacity);Object.assign(shapes.at(-1),meta,{guideStyle:mode,guideOffset:offset});};
  // Two strokes denote one physical shell coordinate, not two shell numbers.
  if(mode==='double'){emit(0,1,-1.05);emit(0,1,1.05);}
  else if(mode==='solid')emit(0,1);
  else{const n=Math.max(1,Math.ceil(len/9));for(let k=0;k<n;k+=2)emit(k/n,Math.min(1,(k+1)/n));}
 };
 const guide2D=(i,j,d0,d1,project)=>{
  if(!physical2D(i,j))return;
  const names=[labels[i],labels[j]],was=clipped;clipped=true;
  const coef=name=>names.includes(name)?names.map(x=>+(x===name)):name==='A'?[1,1]:names.map(x=>x==='A'?1:-1);
  const draw=(a,b,m,caption,colour,kind,name)=>{
   const hits=[],addHit=(x,y)=>{if(x>=d0[0]-1e-8&&x<=d0[1]+1e-8&&y>=d1[0]-1e-8&&y<=d1[1]+1e-8&&!hits.some(q=>Math.hypot(q[0]-x,q[1]-y)<1e-8))hits.push([x,y]);};
   if(b)for(const x of d0)addHit(x,(m-a*x)/b);
   if(a)for(const y of d1)addHit((m-b*y)/a,y);
   if(hits.length!==2)return;
   const [u,v]=hits.map(q=>project(q[0],q[1]));if(Math.hypot(u.x-v.x,u.y-v.y)<1e-8)return;
   guideStroke(u,v,colour,kind,{kind:kind==='magic'?'magicGuideLine':'referenceGuideLine',nuclearAxis:name,magic:kind==='magic'?m:undefined,reference:kind==='magic'?undefined:caption,coefficients:[a,b],value:m});
   if(kind==='magic')r.magicGuideCount++;else r.referenceGuideCount++;
   if(opt.magicGuideLabels!==false){const q=project((hits[0][0]+hits[1][0])/2,(hits[0][1]+hits[1][1])/2);if(inFrame(q))pendingGuideLabels.push({q,name,m,caption,colour,kind});}
  };
  if(opt.magicGuides)for(const name of ['N','Z']){
   if(name==='N'&&opt.magicN===false||name==='Z'&&opt.magicZ===false)continue;
   const [a,b]=coef(name);for(const m of magicNumbers)draw(a,b,m,name+'='+m,guideColour,'magic',name);
  }
  const N=coef('N'),Z=coef('Z'),delta=N.map((v,k)=>v-Z[k]),refColour=opt.dark?'#67e8f9':'#087b8c';
  if(opt.referenceNZ===true)draw(...delta,0,'N=Z',refColour,'reference','N-Z');
  if(opt.deltaGuide===true&&finite(opt.deltaNZ)&&!(opt.referenceNZ&&opt.deltaNZ===0))draw(...delta,opt.deltaNZ,'N−Z='+opt.deltaNZ,refColour,'reference','N-Z');
  if(['N','Z','A'].includes(opt.chainGuide)&&finite(opt.chainNumber))draw(...coef(opt.chainGuide),opt.chainNumber,opt.chainGuide+'='+opt.chainNumber,opt.dark?'#c4b5fd':'#6d28d9','reference',opt.chainGuide);
  clipped=was;
 };
 const annotation2D=(candidates,i,j,k,heat=false)=>{
  const was=clipped;clipped=true;const labelsToPlace=[],eligible=physical2D(i,j);
  const ring=(q,radius,colour,kind,row,opacity=1)=>{
   circle(q.x,q.y,radius,'none',bg,2.7,opacity);circle(q.x,q.y,radius,'none',colour,1.35,opacity);Object.assign(shapes.at(-1),{kind,rowId:row.id});
  };
  for(const q of candidates){
   if(!inFrame(q))continue;const p=q.point,row=p.row,selected=opt.selected===row.id,highlight=highlightRow(p),magic=eligible&&opt.markersOn!==false&&opt.magicPoints===true&&magicRow(p),marked=opt.markersOn===false||heat&&opt.heatOverlay!==true?[]:(opt.overlayKeys||[]).filter(key=>hasOverlay(row,key));
   const radius=Math.max(.35,q.radius||style.size),categories=marked.filter(key=>!(magic&&key==='magic')).map(key=>({key,colour:overlayColours[key]||ink,kind:'overlayMark'}));
   for(const key of marked){r.overlayMarks++;recordOverlay(key);}
   if(magic){categories.unshift({key:'magic',colour:guideColour,kind:'magicMark'});r.magicMarks++;}
   categories.forEach((a,n)=>outlineGlyph(q,radius,a.colour,a.kind,row,safe(opt.overlayOpacity,.1,1,.75),heat?'circle':style.marker,n,categories.length));
   if(highlight){ring(q,radius+2.0,'#dc2626','highlightMark',row);r.highlightMarks++;}
   if(selected){ring(q,radius+(highlight?3.2:2.0),'#e5484d','selectedMark',row);r.legendFacts.selected++;}
   const priority=selected&&opt.labelsVisible!==false?0:highlight&&opt.highlightLabel!==false?1:opt.nuclideLabels===true&&(heat||opt.points!==false||magic||marked.length)?(magic||marked.length?2:3):99;
   if(opt.pointLabelsEnabled!==false&&priority<99&&!hiddenLabel(row))labelsToPlace.push({...q,priority,radius,row});
  }
  // Selection and the explicit highlight get first choice. Limit general labels,
  // keep row/state identity, and never label an aggregate as a source value.
  labelsToPlace.sort((a,b)=>a.priority-b.priority||a.x-b.x||a.y-b.y||String(a.row.id).localeCompare(String(b.row.id)));
  // The actual lattice can be a narrow strip in a square-aspect N-A/Z-A
  // heatmap. Permit annotations in its surrounding whitespace, not in the
  // title or colour-bar band. Original point coordinates remain unchanged.
  const f={x:Math.max(8,pad),y:top+pad,w:w-2*Math.max(8,pad),h:Math.max(20,h-top-legendReserve-2*pad)},requested=Math.floor(safe(opt.labelBudget,1,80,24)),budget=opt.autoLabelDensity?Math.min(requested,Math.max(3,Math.floor((w-140)/42*Math.max(.7,h/560)*12/style.font))):requested;r.ordinaryLabelBudget=budget;r.layout.annotationBounds=f;
  let ordinary=0,important=0,guidesPlaced=false;
  const guideLabels=()=>{
   if(guidesPlaced)return;guidesPlaced=true;
   for(const {q,name,m,caption,colour,kind} of pendingGuideLabels)for(const dy of [-3,-17,13,27]){
    if(q.y+dy<f.y+12||q.y+dy>f.y+f.h-5)continue;
    if(text(q.x,q.y+dy,caption,'center',Math.max(9,style.font-2),colour,kind==='magic'?'magicGuide':'referenceGuide',{halo:bg,nuclearAxis:name,magic:kind==='magic'?m:undefined}))break;
   }
  };
  for(const q of labelsToPlace){
   if(q.priority>=2)guideLabels();
   if(q.priority<2?important>=8:ordinary>=budget)continue;
   const name=labelName(q.row),value=labelValue(q.point.ds[k],k),caption=pointCaption(q.row,q.point.ds[k],k),sz=Math.max(9,style.font-1),gap=q.radius+5;
   const variants=[...(caption?[{caption,withValue:!!value}]:[]),...(value&&name?[{caption:name,withValue:false}]:[])];
   let placed=false;
   for(const {caption,withValue} of variants){
    if(placed)break;
    const ww=textWidth(caption,sz);
    // Important labels get additional positions; ordinary labels are kept
    // near the point. A small leader line identifies any displaced record.
    const offsets=q.priority<2?[gap,gap+16,gap+32,gap+55,gap+85]:[gap,gap+10];
    for(const g of offsets){
     if(placed)break;
     const offsets0=[[g,-g,'left'],[-g,-g,'right'],[g,g+sz,'left'],[-g,g+sz,'right'],[0,-g-4,'center'],[0,g+sz+4,'center'],[g,0,'left'],[-g,0,'right']],lx=safe(opt.labelOffsetX,-120,120,0),ly=safe(opt.labelOffsetY,-120,120,0);
     for(const [dx,dy,align] of lx||ly?[...offsets0.map(([a,b,c])=>[a+lx,b+ly,c]),...offsets0]:offsets0){
      const x=q.x+dx,y=q.y+dy,xl=x-(align==='left'?0:align==='right'?ww:ww/2),xr=xl+ww;
      if(xl<f.x+2||xr>f.x+f.w-2||y-sz*1.1<f.y||y+sz*.28>f.y+f.h)continue;
      const kind=q.priority===0?'selectedPointLabel':q.priority===1?'highlight':'nuclideLabel',colour=q.priority<2?'#dc2626':ink;
      if(text(x,y,caption,align,sz,colour,kind,{halo:bg,rowId:q.row.id,withValue})){
       r.pointLabels++;if(withValue)r.pointValueLabels++;else if(opt.labelValues===true)r.compactLabels++;
       if(q.priority<2)important++;else ordinary++;
       // Draw the connector below the label text and above the data. The
       // leader may cross the lattice edge but cannot enter the legend.
       const labelShape=shapes.pop(),prev=clipped;clipped=false;
       line([q.x,q.y],[Math.max(xl,Math.min(xr,q.x)),y-sz*.43],colour,q.priority<2?1.0:.55,q.priority<2?.86:.40);
       Object.assign(shapes.at(-1),{kind:'labelLeader',rowId:q.row.id});shapes.push(labelShape);clipped=prev;
       placed=true;break;
      }
     }
    }
   }
  }
  guideLabels();
  clipped=was;
 };
 if(mode==='hist1d'||mode.startsWith('heat-')){
  const leftPad=Math.min(w*.30,Math.max(40,style.font*3.8)+pad);let x0=opt.axes===false?Math.max(8,pad):leftPad,y1=top+(opt.axes===false?0:style.font*1.9)+pad,y0=Math.max(y1+30,h-legendReserve-pad-(opt.axes===false?0:style.font*3.6)),x1=Math.max(x0+20,w-Math.max(10,pad+style.font*.6));
  r.layout.frame={x:x0,y:y1,w:x1-x0,h:Math.max(1,y0-y1)};
  if(mode==='hist1d'){
   const bins=C.bins1D(pt,domains[histAxis],binN,histAxis,binOptions),max=Math.max(1,...bins.map(b=>b.count)),d=[bins[0].lo,bins.at(-1).hi];
   r.bins=bins.map(b=>({...b,loRaw:C.inverse(b.lo,scales[histAxis]),hiRaw:C.inverse(b.hi,scales[histAxis])}));
   const px=x=>x0+C.normalize(x,d)*(x1-x0),py=n=>y0-n/max*(y0-y1);
   bins.forEach((b,i)=>{const a=px(b.lo),bb=px(b.hi);rect(a+.5,py(b.count),Math.max(0,bb-a-1),y0-py(b.count),C.color(b.count,[0,max],style.palette));if(b.count)r.picks.push({x:(a+bb)/2,y:py(b.count),bin:r.bins[i]});});
   if(opt.axes!==false){for(const t of ticks(d,histAxis,w<500?4:6))tick(px(t.value),y0+style.font*1.5,t,'center',histAxis);
    for(const t of ticks([0,max],'count',5)){if(opt.grid!==false)line([x0,py(t.value)],[x1,py(t.value)],grid,1,.55);tick(x0-8,py(t.value)+style.font*.3,t,'right','count');}
    line([x0,y0],[x1,y0],ink);line([x0,y0],[x0,y1],ink);
    wrapText(unitLabel(histAxis),w-20,style.font,2).forEach((s,i)=>text((x0+x1)/2,y0+style.font*(3+i*1.4),s));
    text(x0,y1-style.font*.7,opt.countLabel||'Count','left');}
   legend([0,max],opt.countLabel||'Count',true);r.rendered=bins.filter(b=>b.count).length;r.note='Histogram of complete filtered XYZ rows'+binNote([histAxis],bins);return r;
  }
  const [i,j]=axisPair,k=[0,1,2].find(x=>x!==i&&x!==j),bx=C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}),by=C.binAxis(pt,domains[j],binN,j,{mode:binOptions.mode,integer:discrete[j],scale:scales[j]}),d0=bx.domain,d1=by.domain,bins=C.bins2D(pt,domains,binN,binN,[i,j],opt.weightKey||'',binOptions),metric=({'heat-value':'value','heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std','heat-sum':'sum'})[mode]||'count',cd=binColourMode==='statistic'?(metric==='count'?[0,Math.max(1,...bins.map(b=>b.count))]:C.extent(bins.map(b=>b[metric]))):C.extent(bins.map(b=>binColourValue(b,metric)));
  r.bins=bins.map(b=>({...b,...(binColourMode==='statistic'?{}:{colour_value:binColourValue(b,metric),colour_statistic:binColourMode,colour_label:opt.colourLabel||''}),x0Raw:C.inverse(b.x0,scales[i]),x1Raw:C.inverse(b.x1,scales[i]),y0Raw:C.inverse(b.y0,scales[j]),y1Raw:C.inverse(b.y1,scales[j])}));
  const equal=equalNuclearAxes(domains,[i,j],discrete,scales,opt.equalNuclear===true);
  if(equal.length===2){const f=equalAspectFrame({x:x0,y:y1,w:x1-x0,h:y0-y1},d0,d1);x0=f.x;y1=f.y;x1=f.x+f.w;y0=f.y+f.h;r.layout.frame=f;}
  r.layout.equalNuclear=equal.length===2;r.layout.unitPixels=[(x1-x0)/(d0[1]-d0[0]),(y0-y1)/(d1[1]-d1[0])];
  const px=x=>x0+C.normalize(x,d0)*(x1-x0),py=y=>y0-C.normalize(y,d1)*(y0-y1);
  bins.forEach((b,n)=>{rect(px(b.x0),py(b.y1),px(b.x1)-px(b.x0)+.2,py(b.y0)-py(b.y1)+.2,C.color(binColourValue(b,metric),cd,style.palette));r.picks.push({x:(px(b.x0)+px(b.x1))/2,y:(py(b.y0)+py(b.y1))/2,bin:r.bins[n]});});
  if(opt.axes!==false){for(const t of ticks(d0,i,w<500?4:6))tick(px(t.value),y0+style.font*1.5,t,'center',i);
   for(const t of ticks(d1,j,5))tick(x0-8,py(t.value)+style.font*.3,t,'right',j);
   rect(x0,y1,x1-x0,y0-y1,'none',ink);
   wrapText(unitLabel(i),w-20,style.font,2).forEach((s,k)=>text((x0+x1)/2,y0+style.font*(3+k*1.4),s));
   wrapText(unitLabel(j),w-20,style.font,2).forEach((s,k)=>text(x0,y1-style.font*(.8+k*1.4),s,'left'));}
  // A binned cell is not a nuclide. Optional overlays are exact row coordinates, drawn as rings, not aggregated values.
  guide2D(i,j,d0,d1,(x,y)=>({x:px(x),y:py(y)}));
  annotation2D(pt.map(p=>({x:px(p.v[i]),y:py(p.v[j]),point:p,radius:Math.max(.35,Math.min(3,style.size,.35*Math.abs(px(d0[0]+bx.step)-px(d0[0])),.35*Math.abs(py(d1[0]+by.step)-py(d1[0]))))})),i,j,k,true);
  legend(cd,binColourTitle(metric!=='count'?({value:'Single cell value',weightedMean:'Weighted mean',mean:opt.meanLabel||'Mean',median:'Median',min:'Minimum',max:'Maximum',std:'Sample standard deviation',sum:'Sum'}[metric])+' '+C.columnCaption(labels[k],units[k]):opt.countLabel||'Count'),binColourMode==='statistic'&&metric==='count');r.rendered=bins.length;r.note='Occupied bins only; absent bins are not zero-valued measurements'+binNote([i,j],bins)+(metric==='weightedMean'?' · Positive finite weights only; no inferred aggregate uncertainty; grey bins have no valid weights':'');return r;
 }
 const histogram=isH3,hb=hBins,dom=histogram?[0,1].map(i=>C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}).domain).concat([heightInfo.domain]):domains,showPlane=histogram?'3d':plane;
 const walls=showPlane==='3d'?C.enabledPlanes(opt.wallPlanes):[];
 const offsetFor=q=>safe(opt.wallOffsets?.[q],0,.25,safe(opt.wallOffset,0,.25,0)),opacityFor=q=>safe(opt.wallOpacities?.[q],.05,1,safe(opt.wallOpacity,.05,1,.38));
 const fitDom=dom.map(d=>d.slice());for(const q of walls){const axis={xy:2,xz:1,yz:0}[q];fitDom[axis][0]=C.wallPosition(dom,q,offsetFor(q));r.wallPositions[q]={normal:axis,value:fitDom[axis][0],offset:offsetFor(q),opacity:opacityFor(q)};}
 const equalAxes=equalNuclearAxes(dom,histogram?[0,1]:showPlane==='3d'?[0,1,2]:planeAxes(showPlane),discrete,scales,opt.equalNuclear===true);
 const displayDom=equalDisplayDomains(fitDom,equalAxes);r.layout.equalNuclear=equalAxes.length>=2;r.layout.equalAxes=equalAxes;r.layout.displayDomains=displayDom;
 const is3=showPlane==='3d',axisN=is3?[0,1,2]:planeAxes(showPlane),low=dom.map(d=>d[0]),high=dom.map(d=>d[1]),displayCamera={...camera,zAspect:safe(opt.zAspect,.35,2.5,1)},axes3=is3?exteriorAxes(dom,displayDom,displayCamera):[];
 const foreground=[],wallFront=[];const front=fn=>{const k=shapes.length;fn();foreground.push(...shapes.splice(k));};const finishAxes=()=>{shapes.push(...wallFront,...foreground);wallFront.length=0;foreground.length=0;};
 const left=opt.axes===false?5:style.font*(is3?2.2:3.8),right=opt.axes===false?5:style.font*(is3?2.2:1.5),upper=opt.axes===false?5:style.font*(is3?1.2:1.65),bottom=opt.axes===false?5:style.font*(is3?1.4:2.9);
 const inner={x:frame.x+left,y:frame.y+upper,w:Math.max(12,frame.w-left-right),h:Math.max(12,frame.h-upper-bottom)};
 // Fit actual occupied geometry and meaningful axis endpoints, not unoccupied upper cube corners.
 let fitVertices=null;
 if(is3&&!walls.length){
  fitVertices=[];
  if(opt.axes!==false)for(const a of axes3)fitVertices.push(a.a,a.b);
  if(histogram){
   for(const a of dom[0])for(const b of dom[1])fitVertices.push([a,b,heightInfo.baseline]);
   for(const b of hb){const v=C.transform(b[metric],heightScale);if(!finite(v))continue;for(const x of [b.x0,b.x1])for(const y of [b.y0,b.y1])fitVertices.push([x,y,v]);}
  }else for(const p of pt)fitVertices.push(p.v);
  if(!fitVertices.length)fitVertices=null;
 }
 const P=fittedProjection(displayDom,displayCamera,inner,showPlane,fitDom,!is3&&equalAxes.length<2,fitVertices),p2=v=>coords(P(v));
 const corners=[];if(fitVertices)for(const v of fitVertices)corners.push(P(v));else for(const a of fitDom[0])for(const b of fitDom[1])for(const c of fitDom[2])corners.push(P([a,b,c]));
 const bounds={x0:Math.min(...corners.map(p=>p.x)),x1:Math.max(...corners.map(p=>p.x)),y0:Math.min(...corners.map(p=>p.y)),y1:Math.max(...corners.map(p=>p.y))};
 r.layout.inner=inner;r.layout.fitBasis=fitVertices?'occupied geometry and axes':'physical domain';r.layout.projectedBounds=bounds;r.layout.fitFraction={x:(bounds.x1-bounds.x0)/inner.w,y:(bounds.y1-bounds.y0)/inner.h};
 const label=i=>histogram&&i===2?heightAxisLabel:unitLabel(i);
 const overlayPalette=overlayColours;
 clipped=true;
 if(opt.axes!==false&&!is3){
  const [i,j]=axisN,a=P(low),b=low.slice();b[i]=high[i];const c=low.slice();c[j]=high[j];const px=P(b),py=P(c);
  line(coords(a),coords(px),ink,style.line);line(coords(a),coords(py),ink,style.line);
  for(const t of ticks(dom[i],i,w<500?4:6)){const v=low.slice();v[i]=t.value;const q=P(v),g=v.slice();g[j]=high[j];if(opt.grid!==false)line(coords(q),p2(g),grid,.7,.5);if(q.x>=frame.x&&q.x<=frame.x+frame.w){line(coords(q),[q.x,q.y+4],ink,.8);tick(q.x,q.y+style.font+5,t,'center',i);}}
  for(const t of ticks(dom[j],j,6)){const v=low.slice();v[j]=t.value;const q=P(v),g=v.slice();g[i]=high[i];if(opt.grid!==false)line(coords(q),p2(g),grid,.7,.5);if(q.y>=frame.y&&q.y<=frame.y+frame.h){line(coords(q),[q.x-4,q.y],ink,.8);tick(q.x-7,q.y+style.font*.28,t,'right',j);}}
  text((a.x+px.x)/2,a.y+style.font*2.5,label(i),'center',style.font,ink,'axisName');
  text(a.x,py.y-style.font*.7,label(j),'left',style.font,ink,'axisName');
 }
 if(!is3){const [i,j]=axisN;guide2D(i,j,dom[i],dom[j],(x,y)=>{const v=low.slice();v[i]=x;v[j]=y;return P(v);});}
 if(opt.axes!==false&&is3){
  const centre=P([(low[0]+high[0])/2,(low[1]+high[1])/2,low[2]]);
  const projected=axes3.map(edge=>{const a=P(edge.a),b=P(edge.b),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;let nx=-uy,ny=ux;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(nx*(centre.x-mx)+ny*(centre.y-my)>0){nx=-nx;ny=-ny;}if(edge.i===2&&nx>0){nx=-nx;ny=-ny;}return {...edge,pa:a,pb:b,ux,uy,nx,ny,mx,my};});
  r.layout.exteriorAxes=axes3.map(({i,a,b})=>({axis:i,start:a,end:b}));
  // Reserve all three axis names before tick labels and draw them in a
  // foreground layer, so opaque columns cannot hide a coordinate name.
  for(const e of projected)front(()=>{
   line(coords(e.pa),coords(e.pb),ink,Math.max(.9,style.line));
   const size=Math.max(9,style.font-1),align=e.nx>.45?'left':e.nx<-.45?'right':'center';
   const tries=e.i===2?[[e.pb.x+e.nx*10,e.pb.y-8],[e.mx+e.nx*18,e.my],[e.pb.x+e.nx*24,e.pb.y+size]]:[[e.pb.x+e.ux*12+e.nx*11,e.pb.y+e.uy*12+e.ny*11+3],[e.mx+e.nx*28,e.my+e.ny*28+3],[e.pa.x+e.nx*18-e.ux*10,e.pa.y+e.ny*18-e.uy*10+3]];
   for(const [x,y] of tries){if(text(x,y,label(e.i),align,size,ink,'axisName',{axis:e.i,halo:bg}))break;}
  });
  for(const e of projected){
   const i=e.i,axis=histogram&&i===2?(metric==='count'&&heightScale==='linear'?'count':'height'):i;
   for(const t of ticks(dom[i],axis,w<500?4:6)){
    const v=e.a.slice();v[i]=t.value;const q=P(v);
    if(opt.grid!==false)for(const j of axisN.filter(j=>j!==i)){if(i<2&&j===2)continue;const z=v.slice();z[j]=v[j]===high[j]?low[j]:high[j];line(p2(v),p2(z),grid,.7,.42);}
    if(q.x<frame.x||q.x>frame.x+frame.w||q.y<frame.y||q.y>frame.y+frame.h)continue;
    front(()=>{line([q.x,q.y],[q.x+e.nx*5,q.y+e.ny*5],ink,.8);if(tick(q.x+e.nx*12,q.y+e.ny*12+3,t,e.nx>.45?'left':e.nx<-.45?'right':'center',axis,Math.max(9,style.font-2)))shapes.at(-1).halo=bg;});
   }
  }
 }

 // Wall layers are projections of displayed points, or of defined histogram
 // bin tops. A count/mean column is not an individual nuclear measurement.
 const drawWalls=entries=>{
  for(const q of walls){
   const start=shapes.length,ii=planeAxes(q),a=low.slice(),b=low.slice(),c=low.slice(),d=low.slice(),offset=offsetFor(q),alpha=opacityFor(q),size=Math.max(1,style.size*.48)*safe(opt.wallMarkerSize?.[q],.5,5,1),weight=safe(opt.wallLineWidth?.[q],.2,3,.8),glyph=opt.wallMarkerShape?.[q]||'circle',above=!!opt.wallForeground?.[q];
   Object.assign(r.wallPositions[q],{markerRadius:size,lineWidth:weight,markerShape:glyph,foreground:above});
   b[ii[0]]=high[ii[0]];c[ii[0]]=high[ii[0]];c[ii[1]]=high[ii[1]];d[ii[1]]=high[ii[1]];
   const project=v=>P(C.projectToPlane(v,dom,q,offset));
   poly([a,b,c,d].map(v=>coords(project(v))),'none',grid,weight,.65);
   Object.assign(shapes.at(-1),{kind:'wallFrame',wall:q});
   for(const entry of entries){const xy=project(entry.v);
    if(opt.wallPoints!==false){const x=xy.x,y=xy.y,stroke=opt.wallMarkerOutline?.[q]?bg:'none';if(glyph==='square')rect(x-size,y-size,size*2,size*2,entry.colour,stroke,weight,alpha);else if(glyph==='diamond')poly([[x,y-size],[x+size,y],[x,y+size],[x-size,y]],entry.colour,stroke,weight,alpha);else if(glyph==='triangle')poly([[x,y-size*1.25],[x+size,y+size],[x-size,y+size]],entry.colour,stroke,weight,alpha);else circle(x,y,size,entry.colour,stroke,weight,alpha);Object.assign(shapes.at(-1),{kind:'wallPoint',wall:q,markerRadius:size});r.projectedPoints++;r.projectedPointsByPlane[q]++;}
    if(opt.wallOverlays!==false&&(!Array.isArray(opt.wallOverlayPlanes)||opt.wallOverlayPlanes.includes(q)))(opt.overlayKeys||[]).filter(k=>hasOverlay(entry.row,k)).forEach((k,i,all)=>{outlineGlyph(xy,size,overlayPalette[k]||ink,'wallOverlayMark',entry.row,safe(opt.overlayOpacity,.1,1,.75)*alpha,glyph,i,all.length);r.wallMarks++;r.wallMarksByPlane[q]++;recordOverlay(k);});
   }
   if(above)wallFront.push(...shapes.splice(start));
   if(opt.wallLabels===true&&opt.wallLabelVisible?.[q]!==false){const at=project(c),caption=ii.map(i=>histogram&&i===2?heightAxisLabel:axisCaption(i)).join(' / '),lx=safe(opt.wallLabelX?.[q],-120,120,0),ly=safe(opt.wallLabelY?.[q],-120,120,0);front(()=>{for(const [dx,dy] of [[lx,ly-8],[lx,ly+16],[0,-8]])if(text(at.x+dx,at.y+dy,caption,'center',Math.max(9,style.font-1),ink,'wallLabel',{halo:bg,wall:q}))break;});}
   r.note+=(r.note?' · ':'')+q.toUpperCase()+' wall projection ('+(histogram?'defined bin tops':'source rows')+')';
  }
 };
 if(histogram){
  const cd=binColourMode==='statistic'?heightInfo.colourDomain:C.extent(hb.filter(b=>finite(C.transform(b[metric],heightScale))).map(b=>binColourValue(b,metric))),faces=[],labelsToDraw=[];r.histMetric=metric;r.heightDomain=heightInfo.domain.slice();r.heightScale=heightScale;r.heightBaseline=heightInfo.rawBaseline;r.missingHeight=heightInfo.missing;r.invalidLogHeight=heightInfo.invalidScale;
  r.bins=hb.map(b=>({...b,...(binColourMode==='statistic'?{}:{colour_value:binColourValue(b,metric),colour_statistic:binColourMode,colour_label:opt.colourLabel||''}),height:finite(b[metric])?b[metric]:null,height_display:C.transform(b[metric],heightScale),height_scale:heightScale,height_baseline_raw:heightInfo.rawBaseline,height_sigma:metric==='value'?b.single_sigma:null,height_statistic:metric,height_label:heightLabel,x0Raw:C.inverse(b.x0,scales[0]),x1Raw:C.inverse(b.x1,scales[0]),y0Raw:C.inverse(b.y0,scales[1]),y1Raw:C.inverse(b.y1,scales[1])}));
  if(walls.length){const rowsById=new Map(pt.map(p=>[p.row.id,p.row]));drawWalls(r.bins.filter(b=>finite(b.height_display)).map(b=>({v:[(b.x0+b.x1)/2,(b.y0+b.y1)/2,b.height_display],colour:C.color(binColourMode==='statistic'?b.height:b.colour_value,cd,style.palette),row:b.count===1?rowsById.get(b.single_id):null})));}
  const shade=(hex,k)=>/^#[0-9a-f]{6}$/i.test(hex)?'#'+hex.slice(1).match(/../g).map(v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*k))).toString(16).padStart(2,'0')).join(''):hex;
  const match=(s,t)=>String(s||'').replace(/[^a-z0-9]/gi,'').toLowerCase()===String(t||'').replace(/[^a-z0-9]/gi,'').toLowerCase();
  const barWidth=safe(opt.barWidth,.2,1,.84),barOpacity=safe(opt.columnOpacity,.15,1,.98);
  if(opt.magicGuides){for(let axis=0;axis<2;axis++){if(scales[axis]!=='linear'||!/^(N|Z)$/.test(labels[axis])||labels[axis]==='N'&&opt.magicN===false||labels[axis]==='Z'&&opt.magicZ===false)continue;for(const magic of [2,8,20,28,50,82,126]){if(magic<dom[axis][0]||magic>dom[axis][1])continue;const other=1-axis,a=[0,0,0],b=[0,0,0];a[axis]=b[axis]=magic;a[other]=dom[other][0];b[other]=dom[other][1];guideStroke(P(a),P(b),guideColour,'magic',{kind:'magicGuideLine',nuclearAxis:labels[axis],magic,value:magic});r.magicGuideCount++;const p=P(a);if(opt.magicGuideLabels!==false)text(p.x,p.y+style.font*.7,labels[axis]+'='+magic,'center',Math.max(9,style.font-2),'#a16207','magicGuide');}}}
  if(opt.mainGeometry!==false){
  for(const b of r.bins){
   const mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2,dx=(b.x1-b.x0)*barWidth/2,dy=(b.y1-b.y0)*barWidth/2,x0=mx-dx,x1=mx+dx,y0=my-dy,y1=my+dy,z1=b.height_display,clr=C.color(binColourMode==='statistic'?b.height:b.colour_value,cd,style.palette),z0=heightInfo.baseline,base=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]].map(P);
   if(opt.histTiles)poly(base.map(coords),clr,bg,.4,.24);
   if(z1===null){poly(base.map(coords),'none','#9ca3af',.65,.85);const q=P([mx,my,z0]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,bin:b});continue;}
   const vertices=base.concat([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(P));
   const sourcePoint=b.single_id?pt.find(p=>p.row.id===b.single_id):null,hit=!!sourcePoint&&highlightRow(sourcePoint);if(hit)r.highlightMarks++;
   const rowDatum=metric==='value'&&b.count===1?pt.find(p=>p.row.id===b.single_id)?.ds[2]:null,estimated=!!(rowDatum?.estimated||rowDatum?.sigmaEstimated);
   if(estimated)r.legendFacts.flaggedColumns++;
   if(!finite(binColourMode==='statistic'?b.height:b.colour_value))r.legendFacts.missingColour++;
   const parts=z1===z0?[[[4,5,6,7],1]]:[[[0,1,5,4],.78],[[1,2,6,5],.88],[[2,3,7,6],.78],[[3,0,4,7],.88],[[4,5,6,7],1]];
   for(const [f,k] of parts)faces.push({points:f.map(i=>coords(vertices[i])),depth:mean(f.map(i=>vertices[i].depth)),fill:shade(clr,k),stroke:hit?'#dc2626':estimated?'#a16207':opt.barEdges===false?'none':shade(clr,.48),sw:style.line*(hit?1.7:estimated?1.05:.40),opacity:estimated?barOpacity*.60:barOpacity});
   const q=P([mx,my,z1]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h){r.picks.push({...q,bin:b});if(hit&&opt.highlightLabel!==false&&!hiddenLabel(sourcePoint.row)){const caption=pointCaption(sourcePoint.row,rowDatum,2);if(caption)labelsToDraw.push([q,caption,!!labelValue(rowDatum,2),sourcePoint.row.id]);}}
  }
  faces.sort((a,b)=>b.depth-a.depth).forEach(f=>poly(f.points,f.fill,f.stroke,f.sw,f.opacity));
  for(const [q,caption,withValue,rowId] of labelsToDraw){for(const [dx,dy] of [[0,-24],[35,-24],[-35,-24],[0,30],[48,-48],[-48,-48]]){const x=q.x+dx+safe(opt.labelOffsetX,-120,120,0),y=q.y+dy+safe(opt.labelOffsetY,-120,120,0);if(text(x,y,caption,'center',style.font+1,'#dc2626','highlight',{rowId,withValue})){r.pointLabels++;if(withValue)r.pointValueLabels++;line([q.x,q.y],[x,y+4],'#dc2626',1.2);break;}}}
  if(opt.histMarkers&&opt.markersOn!==false)for(const p of pt){
   const q=P([p.v[0],p.v[1],heightInfo.baseline]);(opt.overlayKeys||[]).filter(k=>hasOverlay(p.row,k)).forEach((k,i,all)=>{outlineGlyph(q,Math.max(1,style.size),overlayColours[k]||ink,'overlayMark',p.row,safe(opt.overlayOpacity,.1,1,.75),'circle',i,all.length);r.overlayMarks++;recordOverlay(k);});
  }
  }
  finishAxes();legend(cd,binColourTitle(heightLabel),binColourMode==='statistic'&&metric==='count');r.rendered=heightInfo.valid;
  r.note+=(r.note?' · ':'')+'3D columns: '+heightAxisLabel+'; '+(heightScale==='log'?'positive reference baseline = '+fmt(heightInfo.rawBaseline)+'; '+heightInfo.invalidScale+' nonpositive heights excluded from geometry; ':'baseline is zero; ')+heightInfo.missing+' occupied bins without a defined display height. '+binNote([0,1],hb)+(opt.histMarkers?' · exact overlay coordinates on baseline':'');
  return r;
 }
 let points=pt,limit=Math.max(1,Math.floor(opt.renderLimit||pt.length));if(pt.length>limit){const stride=pt.length/limit;points=Array.from({length:limit},(_,i)=>pt[Math.floor(i*stride)]);r.note='Deterministic display sample; exports include every filtered point';}
 const screen=points.map(point=>({...P(point.v),point})).sort((a,b)=>b.depth-a.depth),colourValue=v=>opt.colourMap?C.mappedColor(v,opt.colourMap,style.palette):C.color(v,prep.colourDomain,style.palette),clr=p=>colourValue(p.colour);
 drawWalls(screen.map(q=>({v:q.point.v,row:q.point.row,colour:clr(q.point)})));
 if(!is3||opt.mainGeometry!==false){
 if((mode==='surface'||mode==='wireframe')&&showPlane==='3d'){
  const faces=C.mesh(points).map(q=>({q,p:q.map(v=>P(v.v))})).sort((a,b)=>mean(b.p.map(v=>v.depth))-mean(a.p.map(v=>v.depth)));
  for(const {q,p} of faces){const vals=q.map(x=>x.colour).filter(finite),colour=vals.length?colourValue(mean(vals)):'#9ca3af';poly(p.map(coords),mode==='wireframe'?'none':colour,colour,style.line,mode==='wireframe'?.75:.46);}
  r.note+=(r.note?' · ':'')+'Observed-grid facets only; no missing lattice cells interpolated';
 }
 if(mode==='lines'||opt.connect===true){const group=opt.group||'Z',order=group==='Z'?'N':'Z';for(const [a,b] of C.segments(points,group,order,opt.adjacent!==false))line(p2(a.v),p2(b.v),clr(a),style.line,.66);}
 if(mode==='stems'&&showPlane==='3d')for(const q of screen){const v=q.point.v.slice();v[2]=low[2];line(p2(v),coords(q),clr(q.point),style.line,.55);}
 for(const q of screen){
  const point=q.point,colour=clr(point),selected=opt.selected===point.row.id,err=opt.errorMode||'none';
  if(err!=='none'&&(err!=='selected'||selected))for(const i of (err==='z'?[2]:axisN)){
   if(!axisN.includes(i))continue;const d=point.ds[i];if(d.s===null||d.s<=0)continue;
   const a=point.v.slice(),b=point.v.slice(),lo=C.transform(d.v-d.s,scales[i]),hi=C.transform(d.v+d.s,scales[i]);if(lo===null||hi===null||!finite(lo)||!finite(hi)){r.skippedErrors++;continue;}
   a[i]=lo;b[i]=hi;const A=P(a),B=P(b);line(coords(A),coords(B),colour,style.line,.7);
   const dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy)||1;for(const p of [A,B])line([p.x-dy/n*3,p.y+dx/n*3],[p.x+dy/n*3,p.y-dx/n*3],colour,style.line,.7);r.errorBars++;
  }
  if(opt.points!==false||opt.markersOn!==false&&(opt.overlayKeys||[]).some(k=>hasOverlay(point.row,k))||selected||highlightRow(point)||!is3&&(opt.markersOn!==false&&opt.magicPoints===true&&physical2D(...axisN)&&magicRow(point))){
   const sizeValue=C.field(point.row,opt.sizeKey)?.v,sd=opt.sizeDomain,baseSize=opt.autoMarker?Math.min(style.size,Math.max(1,Math.sqrt(inner.w*inner.h/Math.max(1,screen.length))*.30)):style.size,sz=baseSize*(finite(sizeValue)&&sd?(.55+1.55*Math.max(0,Math.min(1,C.normalize(sizeValue,sd)))):1);
   const estimated=point.ds.some(d=>d.estimated||d.sigmaEstimated),fill=estimated?bg:colour,stroke=estimated?colour:selected?ink:'none';
   if(opt.points!==false){r.legendFacts.points++;if(estimated)r.legendFacts.flaggedPoints++;if(!finite(point.colour))r.legendFacts.missingColour++;
   if(style.marker==='square')rect(q.x-sz,q.y-sz,2*sz,2*sz,fill,stroke,1,style.opacity);
   else if(style.marker==='triangle')poly([[q.x,q.y-sz*1.25],[q.x-sz,q.y+sz],[q.x+sz,q.y+sz]],fill,stroke,1,style.opacity);
   else if(style.marker==='diamond')poly([[q.x,q.y-sz],[q.x+sz,q.y],[q.x,q.y+sz],[q.x-sz,q.y]],fill,stroke,1,style.opacity);
   else circle(q.x,q.y,sz,fill,stroke,1,style.opacity);
   }
   const marked=(opt.markersOn===false?[]:opt.overlayKeys||[]).filter(k=>hasOverlay(point.row,k));
   if(is3&&highlightRow(point)){circle(q.x,q.y,sz+2,'none','#dc2626',1.35);r.highlightMarks++;if(opt.highlightLabel!==false&&!hiddenLabel(point.row)){const caption=pointCaption(point.row,point.ds[2],2),withValue=!!labelValue(point.ds[2],2);if(caption&&text(q.x+sz+6+safe(opt.labelOffsetX,-120,120,0),q.y-7+safe(opt.labelOffsetY,-120,120,0),caption,'left',style.font,'#dc2626','highlight',{halo:bg,rowId:point.row.id,withValue})){r.pointLabels++;if(withValue)r.pointValueLabels++;}}}
   if(is3){marked.forEach((k,i)=>{outlineGlyph(q,sz,overlayPalette[k]||ink,'overlayMark',point.row,safe(opt.overlayOpacity,.1,1,.75),style.marker,i,marked.length);r.overlayMarks++;recordOverlay(k);});
   if(selected){r.legendFacts.selected++;circle(q.x,q.y,sz+(highlightRow(point)?3.2:2),'none','#e5484d',1.4);if(opt.labelsVisible!==false&&!hiddenLabel(point.row)&&!(highlightRow(point)&&opt.highlightLabel!==false)){const caption=pointCaption(point.row,point.ds[2],2),withValue=!!labelValue(point.ds[2],2);if(caption&&text(q.x+sz+7+safe(opt.labelOffsetX,-120,120,0),q.y-7+safe(opt.labelOffsetY,-120,120,0),caption,'left',style.font,ink,'selectedPointLabel',{rowId:point.row.id,withValue})){r.pointLabels++;if(withValue)r.pointValueLabels++;}}}}
   q.radius=sz;
   if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,radius:sz});
  }
 }
 }
 finishAxes();if(!is3){const [i,j]=axisN;annotation2D(screen,i,j,2);}legend(prep.colourDomain,opt.colourLabel||unitLabel(2),!!opt.colourInteger,opt.colourMap);r.rendered=points.length;const ov=(opt.overlayKeys||[]).filter(k=>points.some(p=>hasOverlay(p.row,k)));if(ov.length){r.note+=(r.note?' · ':'')+'Overlay markers: '+ov.join(', ');}return r;
}

function standaloneColourBar(meta,vertical=false){
 if(!meta?.domain||meta.domain.length!==2||!meta.domain.every(finite)||meta.domain[0]>=meta.domain[1])throw Error('No defined colour scale for this plot');
 const {domain,title,integer,palette,dark}=meta,w=vertical?320:640,h=vertical?620:180,bg=dark?'#101827':'#ffffff',ink=dark?'#f1f5f9':'#202c3c',shapes=[],ticks=colourBarTicks(meta,5);
 const occupied=[];const rect=(x,y,width,height,fill)=>shapes.push({type:'rect',x,y,width,height,fill,stroke:'none'}),line=(a,b)=>shapes.push({type:'line',a,b,stroke:ink,sw:1}),text=(x,y,text,align='center',size=14)=>{const tw=textWidth(text,size);x=Math.max(8+(align==='left'?0:tw/2),Math.min(w-8-(align==='left'?tw:tw/2),x));const box={x0:x-(align==='left'?0:tw/2),x1:x+(align==='left'?tw:tw/2),y0:y-size*1.1,y1:y+size*.28};if(box.x0<0||box.x1>w||box.y0<0||box.y1>h||occupied.some(p=>p.x0<box.x1+3&&p.x1>box.x0-3&&p.y0<box.y1+2&&p.y1>box.y0-2))return;occupied.push(box);shapes.push({type:'text',x,y,text,align,size,fill:ink,bounds:box});};
 const caption=title+(meta.mapping&&meta.mapping.method!=='continuous'?' · classes (upper bound included)':'');
 rect(0,0,w,h,bg);wrapText(caption,w-32,15,3).forEach((s,i)=>text(w/2,24+i*20,s,'center',15));
 const x=vertical?70:55,y=vertical?100:98,length=vertical?460:530,thick=vertical?35:18;
 for(const b of colourBarBands(meta,128)){if(vertical)rect(x,y+length*(1-b.fraction-b.width),thick,length*b.width+.2,b.colour);else rect(x+b.fraction*length,y,length*b.width+.2,thick,b.colour);Object.assign(shapes.at(-1),{kind:'colourSwatch',classIndex:b.classIndex});}
 const ordered=meta.mapping&&meta.mapping.method!=='continuous'||ticks.length<3?ticks:[ticks[0],ticks.at(-1),...ticks.slice(1,-1)];
 for(const t of ordered){const f=t.fraction;if(vertical){const yy=y+length*(1-f);line([x+thick,yy],[x+thick+7,yy]);text(x+thick+13,yy+4,t.label,'left');}else{const xx=x+length*f;line([xx,y+thick],[xx,y+thick+6]);text(xx,y+thick+23,t.label);}}
 return {width:w,height:h,bg,shapes,colourBar:meta,ticks};
}

/* R11.4 composite. Layer placements are display coordinates, not nuclear
 * coordinates. Scientific bins/picks of the main scene remain authoritative.
 * Orthogonal 3D walls and independent physical nuclear views are distinct. */
function compositeLayout(width,height,ids,opt={}){
 const w=Math.max(300,Math.round(width)),h=Math.max(340,Math.round(height)),gap=8,main=opt.mainVisible!==false,free=opt.layout==='free',boxes={};let H=h;
 if(free){
  if(main)boxes.main={x:0,y:0,w,h};
  const defaults={xy:[.02,.04],xz:[.65,.04],yz:[.65,.53]};
  ids.forEach(id=>{const [x,y]=defaults[id];boxes[id]={x:x*w,y:y*h,w:.33*w,h:.43*h};});
 }else if(w>=900&&main&&ids.length){
  const right=Math.max(300,Math.round(w*.34)),left=w-right-gap*3,sh=Math.max(340,Math.ceil((h-gap*(ids.length+1))/ids.length));
  H=Math.max(h,sh*ids.length+gap*(ids.length+1));
  boxes.main={x:gap,y:gap,w:left,h:H-gap*2};
  ids.forEach((id,i)=>boxes[id]={x:left+gap*2,y:gap+i*(sh+gap),w:right,h:sh});
 }else if(!main&&w>=900&&ids.length){
  const cols=Math.min(3,ids.length),sw=(w-gap*(cols+1))/cols,sh=Math.max(340,Math.round(sw*.75));H=Math.max(h,sh+gap*2);
  ids.forEach((id,i)=>boxes[id]={x:gap+i*(sw+gap),y:gap,w:sw,h:sh});
 }else{
  let y=gap;if(main){boxes.main={x:gap,y,w:w-gap*2,h};y+=h+gap;}
  const sh=Math.max(340,Math.round((w-gap*2)*.7));
  ids.forEach(id=>{boxes[id]={x:gap,y,w:w-gap*2,h:sh};y+=sh+gap;});
  H=Math.max(h,y);
 }
 for(const [id,b] of Object.entries(boxes)){
  const s=opt.positions?.[id]||{},baseW=b.w*safe(s.widthFactor,.5,2,1),baseH=b.h*safe(s.heightFactor,.5,2,1),factor=Math.min(safe(s.scale,.25,2.5,1),w/baseW,H/baseH),bw=baseW*factor,bh=baseH*factor;
  b.x=Math.max(0,Math.min(w-bw,b.x+(b.w-bw)/2+w*safe(s.dx,-100,100,0)/100));
  b.y=Math.max(0,Math.min(H-bh,b.y+(b.h-bh)/2+H*safe(s.dy,-100,100,0)/100));
  b.w=bw;b.h=bh;b.order=Math.round(safe(s.order,0,20,({main:0,xy:1,xz:2,yz:3})[id]));b.opacity=safe(s.opacity,.05,1,1);b.background=safe(s.background,0,1,free&&id!=='main'?.82:1);
 }
 return {width:w,height:H,boxes};
}

// Optional scientific key is appended outside the data viewport. It is not
// a second colour mapping and cannot modify data, axes, bins or hit geometry.
function scientificLegendEntries(scene,prep,opt){
 const f=scene.legendFacts||{},g=opt.legendGroups||{},tr=(key,english)=>opt.legendText?.[key]||english,out=[];
 const add=(group,key,caption,glyph='text',colour='',marker='circle')=>{if(g[group]!==false&&caption)out.push({group,key,text:String(caption),glyph,colour,marker});};
 const columns=scene.mode==='hist3d',binned=columns||scene.mode==='hist1d'||scene.mode.startsWith('heat-'),source=String(opt.legendSourceText||'').trim().slice(0,160);
 if(source)add('source','source',tr('source','Source')+': '+source);
 if(scene.colourLabel)add('source','colour',tr('colour','Colour')+': '+scene.colourLabel);
 if(columns&&scene.bins.length)add('source','height',tr('height','Column height')+': '+scene.bins[0].height_label+' · '+(scene.heightScale||'linear')+(scene.heightScale==='log'?' · '+tr('baseline','positive reference baseline')+' '+fmt(scene.heightBaseline):''));
 if(opt.sizeKey&&opt.legendSizeText&&f.points)add('source','size',tr('size','Marker size')+': '+opt.legendSizeText);
 if(f.points>f.flaggedPoints)add('symbols','point',tr('point','Unflagged plotted values'),'filled','#64748b',opt.marker);
 if(f.flaggedPoints)add('symbols','flagged-point',tr('flaggedPoint','Hollow: extrapolated axis value or uncertainty (#)'),'hollow','#64748b',opt.marker);
 if(f.flaggedColumns)add('symbols','flagged-column',tr('flaggedColumn','Translucent column: extrapolated value or uncertainty (#)'),'column','#a16207');
 if(scene.highlightMarks)add('symbols','highlight',tr('highlight','Highlighted nuclide')+(opt.highlightNuclide?' · '+String(opt.highlightNuclide).slice(0,60):''),'ring','#dc2626');
 if(f.selected)add('symbols','selected',tr('selected','Selected point'),'ring','#e5484d');
 if(scene.missingHeight||scene.invalidLogHeight)add('symbols','missing',tr('missing','Outlined base: no displayable column height'),'box','#9ca3af');
 if(f.missingColour)add('symbols','missing-colour',tr('missingColour','Grey: missing colour value'),'filled','#9ca3af');
 if(scene.errorBars)add('errors','error',tr('error','Uncertainty bars')+' · '+scene.errorBars,'error','#64748b');
 if(scene.skippedErrors)add('errors','skipped',tr('skipped','Uncertainty intervals outside log domain')+': '+scene.skippedErrors);
 const overlayNames={magic:['magic','Magic N/Z'],isomer:['isomer','Isomer records'],r:['r','r-process reference'],rp:['rp','rp-process reference'],sn:['sn','Sₙ boundary'],s2n:['s2n','S₂ₙ boundary'],sp:['sp','Sₚ boundary'],s2p:['s2p','S₂ₚ boundary']};
 for(const [key,n] of Object.entries(f.overlays||{}))if(n&&overlayNames[key])add('overlays','overlay-'+key,tr(...overlayNames[key]),'ring',overlayColours[key]);
 if(scene.magicMarks&&!f.overlays?.magic)add('overlays','magic-rings',tr('magic','Magic N/Z marker outlines'),'ring',opt.dark?'#fbbf24':'#946200');
  if(scene.magicGuideCount||opt.magicGuides&&columns)add('overlays','guides',tr('guides','Magic shell-number guide lines'),'line',opt.dark?'#fbbf24':'#946200',opt.magicGuideStyle||'dashed');
 if(scene.referenceGuideCount)add('overlays','reference',tr('reference','Reference lines (N=Z, N−Z or selected chain)'),'line',opt.dark?'#67e8f9':'#087b8c');
 const planes=Object.keys(scene.wallPositions||{});if(planes.length)add('layers','walls',tr('walls','Projection walls')+': '+planes.map(x=>x.toUpperCase()).join(', ')+' · '+tr('sameRows','same records / bin tops'),'box','#64748b');
 const pts=prep.points||[],flagged=pts.filter(p=>p.ds?.some(d=>d.estimated||d.sigmaEstimated)).length;
 add('counts','rows',tr('rows','Selected source rows')+': '+pts.length+' / '+(prep.total??pts.length));
 add('counts','rendered',(binned?tr('bins','Rendered bins / columns'):tr('records','Rendered records'))+': '+scene.rendered);
 if(flagged)add('counts','flagged',tr('flagged','Rows with flagged plotted axes')+': '+flagged);
 const zIndex=scene.axisOrder?.[2]??2,zLabel=opt.labels?.[zIndex]||'';
 if(!/^(N|Z|A)$/.test(zLabel)&&pts.length){const missing=pts.filter(p=>p.ds?.[zIndex]?.s===null).length;if(missing)add('errors','unknown',tr('unknown','Unknown uncertainty of plotted quantity')+': '+missing);}
 if(prep.excluded?.log||scene.invalidLogHeight)add('counts','log',tr('log','Nonpositive values / heights excluded by log scale')+': '+(prep.excluded?.log||0)+' / '+(scene.invalidLogHeight||0));
 return out;
}
function attachScientificLegend(scene,entries,opt){
 if(!opt.scientificLegend||!entries.length)return scene;
 const unique=[...new Map(entries.map(e=>[e.key+'|'+e.text,e])).values()],w=scene.width,top=scene.height,font=safe(opt.legendFont,9,24,11),ink=opt.dark?'#f1f5f9':'#202c3c',bg=scene.bg,shapes=[];
 const ncol=w>=700?2:1,margin=14,gap=18,colW=(w-2*margin-gap*(ncol-1))/ncol,step=font*1.52;
 const txt=(x,y,text,size=font)=>shapes.push({type:'text',x,y,text,size,align:'left',fill:ink,kind:'scientificLegendText'});
 const glyph=(e,x,y)=>{const a=5,c=e.colour||'#64748b',fill=e.glyph==='filled'?c:'none',base={stroke:c,sw:1.3,fill,kind:'scientificLegendGlyph'};
  if(e.glyph==='text')return;
  if(e.glyph==='error'){shapes.push({type:'line',a:[x-7,y],b:[x+7,y],stroke:c,sw:1.25},{type:'line',a:[x-7,y-4],b:[x-7,y+4],stroke:c,sw:1.25},{type:'line',a:[x+7,y-4],b:[x+7,y+4],stroke:c,sw:1.25});return;}
  if(e.glyph==='line'){if(e.marker==='double'||e.marker==='solid'){for(const dy of e.marker==='double'?[-1.05,1.05]:[0])shapes.push({type:'line',a:[x-8,y+dy],b:[x+8,y+dy],stroke:c,sw:.85});}else for(let i=-8;i<8;i+=5)shapes.push({type:'line',a:[x+i,y],b:[x+i+3,y],stroke:c,sw:1.3});return;}
  if(e.glyph==='column'||e.glyph==='box'){shapes.push({type:'rect',x:x-5,y:y-5,width:10,height:10,...base,...(e.glyph==='column'?{fill:'#d6a34d',opacity:.65}:{})});return;}
  const marker=e.marker||'circle';if(marker==='square')shapes.push({type:'rect',x:x-a,y:y-a,width:2*a,height:2*a,...base});
  else if(marker==='triangle')shapes.push({type:'poly',points:[[x,y-a*1.2],[x-a,y+a],[x+a,y+a]],...base});
  else if(marker==='diamond')shapes.push({type:'poly',points:[[x,y-a],[x+a,y],[x,y+a],[x-a,y]],...base});
  else shapes.push({type:'circle',x,y,r:a,...base});
 };
 let y=top+font*1.7;txt(margin,y,opt.legendText?.title||'Scientific legend',font+1);y+=font*.8;
 for(let i=0;i<unique.length;i+=ncol){const row=unique.slice(i,i+ncol),wrapped=row.map(e=>wrapText(e.text,colW-(e.glyph==='text'?0:22)-4,font,12));const lines=Math.max(...wrapped.map(x=>x.length));y+=step;row.forEach((e,j)=>{const x=margin+j*(colW+gap),offset=e.glyph==='text'?0:22;glyph(e,x+7,y-font*.36);wrapped[j].forEach((line,k)=>txt(x+offset,y+k*step,line));});y+=(lines-1)*step;}
 const height=Math.ceil(y-top+font*.7+8);
 shapes.unshift({type:'rect',x:0,y:top,width:w,height,fill:bg,stroke:'none'},{type:'line',a:[margin,top+2],b:[w-margin,top+2],stroke:opt.dark?'#46556c':'#d7e0eb',sw:1});
 return {...scene,height:top+height,scientificLegend:{top,height,entries:unique,shapes}};
}
function build(prep,opt={},width=960,height=560){
 const scene=buildGeometry(prep,opt,width,height);
 return opt.scientificLegend===true?attachScientificLegend(scene,scientificLegendEntries(scene,prep,opt),opt):scene;
}

function compose(main,projections,width=960,height=560,opt={}){
 const ids=projections.map(x=>x.id);
 if(ids.some(x=>!['xy','xz','yz'].includes(x))||new Set(ids).size!==ids.length)throw Error('Invalid composite views');
 const layout=compositeLayout(width,height,ids,opt),layers=[],legendOwners={},legendGroups=new Map();
 // Share only identical observable/statistic/unit, palette and colour mapping.
 // Numerical coincidence of two unrelated scales is not enough.
 const signature=(scene,spec)=>{const m=scene.colourBar;if(!m)return null;const mode=scene.mode,stat=mode==='hist3d'?scene.histMetric:mode.startsWith('heat-')?({'heat-value':'value','heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std','heat-sum':'sum'})[mode]||'count':'raw';const title=stat==='value'?m.title.replace(/^Single cell value /,''):m.title;return JSON.stringify([stat,spec.opt.binColourMode||'statistic',title,m.domain,m.palette,m.integer,m.mapping||null]);};
 const buildLayer=(spec,id)=>{
  const box=layout.boxes[id];if(!box)return null;
  const lw=Math.max(300,Math.round(box.w)),lh=Math.max(340,Math.round(box.h));let scene=buildGeometry(spec.prep,spec.opt,lw,lh);
  if(opt.sharedLegend&&spec.opt.legend!==false){const key=signature(scene,spec);if(key){const owner=legendGroups.get(key);if(owner){scene=buildGeometry(spec.prep,{...spec.opt,legend:false},lw,lh);legendOwners[id]=owner;}else{legendGroups.set(key,id);legendOwners[id]=id;}}}
  const scale=Math.min(box.w/scene.width,box.h/scene.height),w=scene.width*scale,h=scene.height*scale;
  const layer={id,scene,x:box.x+(box.w-w)/2,y:box.y+(box.h-h)/2,w,h,scale,opacity:box.opacity,background:box.background,order:box.order};
  layers.push(layer);return scene;
 };
 const base=buildLayer(main,'main')||buildGeometry(main.prep,main.opt,width,height);
 for(const spec of projections)buildLayer(spec,spec.id);
 layers.sort((a,b)=>a.order-b.order);
 const frames=layers.map(({id,x,y,w,h,scale,opacity,background,order,scene})=>({id,x,y,w,h,scale,opacity,background,order,mode:scene.mode,rendered:scene.rendered,pointLabels:scene.pointLabels,legendOwner:legendOwners[id]||null}));
 const scene={...base,width:layout.width,height:layout.height,composition:{layers,layout:opt.layout||'arranged'},layout:{...base.layout,composite:{frames,width:layout.width,height:layout.height,legendOwners}},note:base.note+' · '+layers.length+' visual layers; one source cohort, no repeated scientific rows'};
 if(main.opt.scientificLegend===true){const entries=[];for(const layer of layers){const spec=layer.id==='main'?main:projections.find(x=>x.id===layer.id);entries.push(...scientificLegendEntries(layer.scene,spec.prep,{...spec.opt,legendGroups:{...main.opt.legendGroups,counts:main.opt.legendGroups?.counts!==false&&(layer.id==='main'||!layers.some(x=>x.id==='main'))}}));}if(main.opt.legendGroups?.layers!==false)entries.push({group:'layers',key:'composite',text:(main.opt.legendText?.composite||'Composite panels')+': '+layers.map(l=>l.id.toUpperCase()).join(', '),glyph:'text'});return attachScientificLegend(scene,entries,main.opt);}return scene;
}
function layerAt(scene,x,y){return scene?.composition?.layers.slice().reverse().find(l=>x>=l.x&&x<=l.x+l.w&&y>=l.y&&y<=l.y+l.h)||null;}
function hitTest(scene,x,y,radius=14){
 if(!scene||scene.scientificLegend&&y>=scene.scientificLegend.top)return null;
 if(!scene.composition){const p=C.nearest(scene.picks,x,y,radius);return p?{...p,view:'main'}:null;}
 for(const layer of scene.composition.layers.slice().reverse()){
  if(x<layer.x||x>layer.x+layer.w||y<layer.y||y>layer.y+layer.h)continue;
  const p=C.nearest(layer.scene.picks,(x-layer.x)/layer.scale,(y-layer.y)/layer.scale,radius/layer.scale);
  // A topmost inset owns its viewport even when its background is transparent.
  return p?{...p,view:layer.id}:null;
 }
 return null;
}

function canvas(scene,c,scale=1){
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,scene.width,scene.height);
 if(scene.composition){c.save();c.fillStyle=scene.bg;c.fillRect(0,0,scene.width,scene.height);c.restore();for(const layer of scene.composition.layers){c.save();c.translate(layer.x,layer.y);c.scale(layer.scale,layer.scale);c.beginPath();c.rect(0,0,layer.scene.width,layer.scene.height);c.clip();drawShapes(layer.scene,c,layer.opacity,layer.background);c.restore();}}else drawShapes(scene,c);
 if(scene.scientificLegend)drawShapes({shapes:scene.scientificLegend.shapes,width:scene.width,height:scene.height},c);
}
function drawShapes(scene,c,alpha=1,background=1){
 for(const [index,a] of scene.shapes.entries()){c.save();if(a.clip&&scene.layout?.frame){const b=scene.layout.frame;c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();}c.globalAlpha=(a.opacity??1)*(index===0&&a.type==='rect'&&a.x===0&&a.y===0&&a.width===scene.width&&a.height===scene.height?background:alpha);c.lineWidth=a.sw||1;c.strokeStyle=a.stroke==='none'?'transparent':a.stroke||'#000';c.fillStyle=a.fill==='none'?'transparent':a.fill||'#000';
  if(a.type==='text'){c.font=(a.size||12)+'px Arial, Helvetica, sans-serif';c.textAlign=a.align||'center';c.textBaseline='alphabetic';if(a.halo){c.strokeStyle=a.halo;c.lineWidth=Math.max(.65,Math.min(1.35,(a.size||12)*.085));c.lineJoin='round';c.strokeText(a.text,a.x,a.y);}c.fillText(a.text,a.x,a.y);}
  else if(a.type==='line'){c.beginPath();c.moveTo(...a.a);c.lineTo(...a.b);c.stroke();}
  else if(a.type==='rect'){if(a.fill!=='none')c.fillRect(a.x,a.y,a.width,a.height);if(a.stroke&&a.stroke!=='none')c.strokeRect(a.x,a.y,a.width,a.height);}
  else if(a.type==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}
  else if(a.type==='poly'){c.beginPath();a.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}c.restore();
 }
}
function svg(scene){
 const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[x]));
 const n=x=>Number(x.toFixed(5));
 const content=(s,clipId,alpha=1,background=1)=>{
  const clip=s.layout?.frame,sty=(a,opacity)=>' fill="'+esc(a.fill||'none')+'" stroke="'+esc(a.stroke||'none')+'" stroke-width="'+n(a.sw||1)+'" opacity="'+n(opacity)+'"'+(a.clip&&clip?' clip-path="url(#'+clipId+')"':'');
  return (clip?'<defs><clipPath id="'+clipId+'"><rect x="'+n(clip.x)+'" y="'+n(clip.y)+'" width="'+n(clip.w)+'" height="'+n(clip.h)+'"/></clipPath></defs>':'')+s.shapes.map((a,index)=>{
   const opacity=(a.opacity??1)*(index===0&&a.type==='rect'&&a.x===0&&a.y===0&&a.width===s.width&&a.height===s.height?background:alpha);
   if(a.type==='text')return '<text x="'+n(a.x)+'" y="'+n(a.y)+'" font-family="Arial,Helvetica,sans-serif" font-size="'+a.size+'" text-anchor="'+({left:'start',right:'end',center:'middle'}[a.align]||'middle')+'" fill="'+esc(a.fill)+'"'+(opacity!==1?' opacity="'+n(opacity)+'"':'')+(a.halo?' stroke="'+esc(a.halo)+'" stroke-width="'+n(Math.max(.65,Math.min(1.35,(a.size||12)*.085)))+'" stroke-linejoin="round" paint-order="stroke fill"':'')+'>'+esc(a.text)+'</text>';
   if(a.type==='line')return '<line x1="'+n(a.a[0])+'" y1="'+n(a.a[1])+'" x2="'+n(a.b[0])+'" y2="'+n(a.b[1])+'"'+sty(a,opacity)+'/>';
   if(a.type==='rect')return '<rect x="'+n(a.x)+'" y="'+n(a.y)+'" width="'+n(a.width)+'" height="'+n(a.height)+'"'+sty(a,opacity)+'/>';
   if(a.type==='circle')return '<circle cx="'+n(a.x)+'" cy="'+n(a.y)+'" r="'+n(a.r)+'"'+sty(a,opacity)+'/>';
   if(a.type==='poly')return '<polygon points="'+a.points.map(p=>p.map(n).join(',')).join(' ')+'"'+sty(a,opacity)+'/>';return '';
  }).join('');
 };
 const body=scene.composition?'<rect width="'+scene.width+'" height="'+scene.height+'" fill="'+esc(scene.bg)+'"/>'+scene.composition.layers.map((l,i)=>'<svg data-studio-layer="'+l.id+'" x="'+n(l.x)+'" y="'+n(l.y)+'" width="'+n(l.w)+'" height="'+n(l.h)+'" viewBox="0 0 '+l.scene.width+' '+l.scene.height+'" preserveAspectRatio="xMidYMid meet" overflow="hidden">'+content(l.scene,'studio-data-frame-'+i,l.opacity,l.background)+'</svg>').join(''):content(scene,'studio-data-frame');
 return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'" viewBox="0 0 '+scene.width+' '+scene.height+'" preserveAspectRatio="xMidYMid meet"><title>Nuclear Data 3D Studio</title>'+body+(scene.scientificLegend?'<g data-scientific-legend="true">'+content({shapes:scene.scientificLegend.shapes,width:scene.width,height:scene.height},'studio-legend-frame')+'</g>':'')+'</svg>';
}
return Object.freeze({build,compose,compositeLayout,layerAt,hitTest,canvas,svg,standaloneColourBar,colourBarTable,planeAxes,textWidth,wrapText,fittedProjection,equalNuclearAxes,equalDisplayDomains,equalAspectFrame});
});
