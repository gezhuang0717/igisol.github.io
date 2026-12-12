/* Nuclear Data 3D Studio: common geometry for Canvas and true vector SVG. */
(function(host,factory){const C=host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DRender=api;})(typeof window!=='undefined'?window:null,function(C){
'use strict';
const finite=C.finite,fmt=x=>finite(x)?String(Number(x.toPrecision(6))):'—',planeAxes=p=>({xy:[0,1],xz:[0,2],yz:[1,2]})[p]||[0,1],mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,coords=p=>[p.x,p.y],safe=(v,lo,hi,d)=>finite(v)?Math.max(lo,Math.min(hi,v)):d;
// Conservative text bounds are shared by Canvas and SVG; collision avoidance is deterministic.
function textWidth(s,size){return Array.from(String(s)).reduce((a,c)=>a+(/\s/.test(c)?.36:/[\u2e80-\uffff]/.test(c)?1.05:/[ilI1.,:|]/.test(c)?.45:/[MW@%]/.test(c)?.95:.73)*size,0);}
function wrapText(s,maxWidth,size,maxLines=3){
 const chars=Array.from(String(s)),out=[];let line='';
 for(const c of chars){if(line&&textWidth(line+c,size)>maxWidth){out.push(line.trim());line='';}line+=c;}
 if(line.trim())out.push(line.trim());
 if(out.length<=maxLines)return out;
 const last=out[maxLines-1];let end=last;
 while(end&&textWidth(end+'…',size)>maxWidth)end=end.slice(0,-1);
 return out.slice(0,maxLines-1).concat(end+'…');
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
function build(prep,opt={},width=960,height=560){
 if(opt.mode==='hist3d'&&!opt.histReordered){const base=opt.histBase||'xy',pair=planeAxes(base),order=[...pair,[0,1,2].find(i=>!pair.includes(i))];if(base!=='xy'){const next={...opt,histReordered:true,histBase:'xy'};for(const k of ['labels','units','scales','integerAxes'])if(opt[k])next[k]=order.map(i=>opt[k][i]);const scene=build(C.reorderPrepared(prep,order),next,width,height);scene.axisOrder=order;scene.histBase=base;return scene;}}

 const w=Math.max(300,width),h=Math.max(340,height,Math.ceil(155+safe(opt.font,9,24,12)*11)),shapes=[],picks=[],bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb';
 const camera=opt.camera||{az:38,el:26,zoom:1},mode=opt.mode||'scatter',plane=opt.plane||'3d',scales=opt.scales||['linear','linear','linear'],labels=opt.labels||['X','Y','Z'],units=opt.units||['','',''];
 const style={palette:opt.palette||'viridis',marker:opt.marker||'circle',opacity:safe(opt.opacity,.1,1,.85),size:safe(opt.size,1,14,3.8),line:safe(opt.line,.3,5,1.3),font:safe(opt.font,9,24,12)};
 const r={width:w,height:h,bg,shapes,picks,mode,plane,bins:[],rendered:0,errorBars:0,skippedErrors:0,note:'',colourDomain:null,colourLabel:'',overlayMarks:0,wallMarks:0,wallMarksByPlane:{xy:0,xz:0,yz:0},projectedPoints:0,colourBar:null,axisOrder:[0,1,2],histBase:opt.histBase||'xy',missingHeight:0};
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
 const unitLabel=i=>labels[i]+(units[i]?' ('+units[i]+')':'')+(scales[i]!=='linear'?' · '+scales[i]:'');
 const legend=(domain,title,integer=false,mapping=null)=>{
  const meta=colourBarMeta(domain,title,integer,style.palette,opt.dark,mapping);if(!meta)return;r.colourDomain=meta.domain;r.colourLabel=title;r.colourBar=meta;if(opt.legend===false)return;clipped=false;
  const cw=Math.min(480,w*.72),x=(w-cw)/2,y=h-style.font*2.0-10,sz=Math.max(9,style.font-1);
  for(const b of colourBarBands(meta)){rect(x+b.fraction*cw,y,b.width*cw+.5,8,b.colour);Object.assign(shapes.at(-1),{kind:'colourSwatch',classIndex:b.classIndex});}
  const ts=colourBarTicks(meta,w<450?4:6),order=meta.mapping&&meta.mapping.method!=='continuous'||ts.length<3?ts:[ts[0],ts.at(-1),...ts.slice(1,-1)];
  for(const t of order){const a=x+t.fraction*cw;line([a,y+8],[a,y+12],ink,.6);text(a,y+13+sz,t.label,'center',sz,ink,'colourTick',{integer,raw:t.raw});}
  const caption=title+(meta.mapping&&meta.mapping.method!=='continuous'?' · classes (upper bound included)':'');
  const ls=wrapText(caption,w-18,sz,2);ls.forEach((s,i)=>text(w/2,y-7-(ls.length-1-i)*sz*1.35,s,'center',sz,ink,'colourTitle'));
 };
 rect(0,0,w,h,bg);const domains=prep.domains;
 if(!prep.points.length||domains.some(d=>!d)){text(w/2,h/2,opt.emptyText||'No complete points for these axes and filters');return r;}
 const pt=prep.points,axisPair=planeAxes(plane),histAxis=safe(opt.histAxis,0,2,2)|0,binN=safe(opt.bins,2,80,24)|0;
 const discrete=opt.integerAxes||labels.map(k=>C.integerColumn(k));
 const binOptions={mode:opt.binMode||'uniform',integer:discrete,scales};
 const axisNames=['X','Y','Z'];
 const heading=opt.title||'Nuclear Data 3D Studio',isHeat=mode.startsWith('heat-'),isH1=mode==='hist1d',isH3=mode==='hist3d';
 const metric=isH3&&Object.hasOwn(C.histogramMetrics,opt.histMetric)?opt.histMetric:'count';
 const heightLabel=metric==='count'?(opt.countLabel||'Count'):(metric==='value'?'':(opt.metricLabels?.[metric]||C.histogramMetrics[metric])+' ')+labels[2]+(units[2]?' ('+units[2]+')':'');
 const hBins=isH3?C.bins2D(pt,domains,binN,binN,[0,1],opt.weightKey||'',binOptions):[],heightInfo=isH3?C.histogramHeight(hBins,metric):null;
 const titleSize=style.font+1,subSize=Math.max(9,style.font-1);
 let top=6;
 if(opt.titleVisible!==false){top+=titleSize;for(const s of wrapText(heading,w-24,titleSize,2)){if(text(w/2,top,s,'center',titleSize,ink,'title'))top+=titleSize*1.25;}}
 // No duplicated X/Y/Z legend above every plot; actual quantity names label the axes.
 const margin=safe(opt.margin,0,.18,.03),pad=Math.min(Math.min(w,h)*margin,Math.max(0,(h-top-style.font*7-70)/2));
 const legendReserve=opt.legend!==false?style.font*4.8+10:8;
 const frame={x:Math.max(8,pad),y:top+pad,w:Math.max(20,w-2*Math.max(8,pad)),h:Math.max(30,h-top-legendReserve-2*pad)};
 r.layout={frame,margin,headerBottom:top,legendReserve};
 const tick=(x,y,t,align,i,size=style.font-1)=>text(x,y,t.label,align,size,ink,'axisTick',{axis:i,integer:i==='count'||!!discrete[i],raw:t.raw});
 const ticks=(d,i,count=5)=>C.axisTicks(d,i==='count'||i==='height'?'linear':scales[i],i==='count'||!!discrete[i],count);
 const binNote=(axes,arr)=>arr.some(b=>Object.values(b).some(v=>typeof v==='string'&&v.startsWith('integer-')))?' · Integer-aligned bins; actual widths and edges in bin table':' · Uniform bins in displayed axis coordinates';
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
  const [i,j]=axisPair,k=[0,1,2].find(x=>x!==i&&x!==j),bx=C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}),by=C.binAxis(pt,domains[j],binN,j,{mode:binOptions.mode,integer:discrete[j],scale:scales[j]}),d0=bx.domain,d1=by.domain,bins=C.bins2D(pt,domains,binN,binN,[i,j],opt.weightKey||'',binOptions),metric=({'heat-value':'value','heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std','heat-sum':'sum'})[mode]||'count',cd=metric==='count'?[0,Math.max(1,...bins.map(b=>b.count))]:C.extent(bins.map(b=>b[metric]));
  r.bins=bins.map(b=>({...b,x0Raw:C.inverse(b.x0,scales[i]),x1Raw:C.inverse(b.x1,scales[i]),y0Raw:C.inverse(b.y0,scales[j]),y1Raw:C.inverse(b.y1,scales[j])}));
  const equal=equalNuclearAxes(domains,[i,j],discrete,scales,opt.equalNuclear===true);
  if(equal.length===2){const f=equalAspectFrame({x:x0,y:y1,w:x1-x0,h:y0-y1},d0,d1);x0=f.x;y1=f.y;x1=f.x+f.w;y0=f.y+f.h;r.layout.frame=f;}
  r.layout.equalNuclear=equal.length===2;r.layout.unitPixels=[(x1-x0)/(d0[1]-d0[0]),(y0-y1)/(d1[1]-d1[0])];
  const px=x=>x0+C.normalize(x,d0)*(x1-x0),py=y=>y0-C.normalize(y,d1)*(y0-y1);
  bins.forEach((b,n)=>{rect(px(b.x0),py(b.y1),px(b.x1)-px(b.x0)+.2,py(b.y0)-py(b.y1)+.2,C.color(b[metric],cd,style.palette));r.picks.push({x:(px(b.x0)+px(b.x1))/2,y:(py(b.y0)+py(b.y1))/2,bin:r.bins[n]});});
  if(opt.axes!==false){for(const t of ticks(d0,i,w<500?4:6))tick(px(t.value),y0+style.font*1.5,t,'center',i);
   for(const t of ticks(d1,j,5))tick(x0-8,py(t.value)+style.font*.3,t,'right',j);
   rect(x0,y1,x1-x0,y0-y1,'none',ink);
   wrapText(unitLabel(i),w-20,style.font,2).forEach((s,k)=>text((x0+x1)/2,y0+style.font*(3+k*1.4),s));
   wrapText(unitLabel(j),w-20,style.font,2).forEach((s,k)=>text(x0,y1-style.font*(.8+k*1.4),s,'left'));}
  // A binned cell is not a nuclide. Optional overlays are exact row coordinates, drawn as rings, not aggregated values.
  const projectedOverlay=(opt.overlayKeys||[]);
  if(opt.heatOverlay===true&&projectedOverlay.length)for(const p of pt){const marks=projectedOverlay.filter(k=>p.row.overlays?.includes(k));marks.forEach((k,iMark)=>{circle(px(p.v[i]),py(p.v[j]),safe(opt.overlayScale,.3,2,1)*(2+iMark*1.2),'none',overlayColours[k]||ink,Math.max(.5,style.line*.7),safe(opt.overlayOpacity,.1,1,.75));r.overlayMarks++;});}
  legend(cd,metric!=='count'?({value:'Single cell value',weightedMean:'Weighted mean',mean:opt.meanLabel||'Mean',median:'Median',min:'Minimum',max:'Maximum',std:'Sample standard deviation',sum:'Sum'}[metric])+' '+labels[k]+(units[k]?' ('+units[k]+')':''):opt.countLabel||'Count',metric==='count');r.rendered=bins.length;r.note='Occupied bins only; absent bins are not zero-valued measurements'+binNote([i,j],bins)+(metric==='weightedMean'?' · Positive finite weights only; no inferred aggregate uncertainty; grey bins have no valid weights':'');return r;
 }
 const histogram=isH3,hb=hBins,dom=histogram?[0,1].map(i=>C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}).domain).concat([heightInfo.domain]):domains,showPlane=histogram?'3d':plane;
 const walls=!histogram&&showPlane==='3d'?C.enabledPlanes(opt.wallPlanes):[];
 const fitDom=walls.length?C.wallDomains(dom,walls,safe(opt.wallOffset,0,.25,0)):dom;
 const equalAxes=equalNuclearAxes(dom,histogram?[0,1]:showPlane==='3d'?[0,1,2]:planeAxes(showPlane),discrete,scales,opt.equalNuclear===true);
 const displayDom=equalDisplayDomains(fitDom,equalAxes);r.layout.equalNuclear=equalAxes.length>=2;r.layout.equalAxes=equalAxes;r.layout.displayDomains=displayDom;
 const is3=showPlane==='3d',axisN=is3?[0,1,2]:planeAxes(showPlane),low=dom.map(d=>d[0]),high=dom.map(d=>d[1]),displayCamera={...camera,zAspect:safe(opt.zAspect,.35,2.5,1)},axes3=is3?exteriorAxes(dom,displayDom,displayCamera):[];
 const foreground=[];const front=fn=>{const k=shapes.length;fn();foreground.push(...shapes.splice(k));};const finishAxes=()=>{shapes.push(...foreground);foreground.length=0;};
 const left=opt.axes===false?5:style.font*(is3?2.2:3.8),right=opt.axes===false?5:style.font*(is3?2.2:1.5),upper=opt.axes===false?5:style.font*(is3?1.2:1.65),bottom=opt.axes===false?5:style.font*(is3?1.4:2.9);
 const inner={x:frame.x+left,y:frame.y+upper,w:Math.max(12,frame.w-left-right),h:Math.max(12,frame.h-upper-bottom)};
 // Fit actual occupied geometry and meaningful axis endpoints, not unoccupied upper cube corners.
 let fitVertices=null;
 if(is3&&!walls.length){
  fitVertices=[];
  if(opt.axes!==false)for(const a of axes3)fitVertices.push(a.a,a.b);
  if(histogram){
   for(const a of dom[0])for(const b of dom[1])fitVertices.push([a,b,0]);
   for(const b of hb){const v=b[metric];if(!finite(v))continue;for(const x of [b.x0,b.x1])for(const y of [b.y0,b.y1])fitVertices.push([x,y,v]);}
  }else for(const p of pt)fitVertices.push(p.v);
  if(!fitVertices.length)fitVertices=null;
 }
 const P=fittedProjection(displayDom,displayCamera,inner,showPlane,fitDom,!is3&&equalAxes.length<2,fitVertices),p2=v=>coords(P(v));
 const corners=[];if(fitVertices)for(const v of fitVertices)corners.push(P(v));else for(const a of fitDom[0])for(const b of fitDom[1])for(const c of fitDom[2])corners.push(P([a,b,c]));
 const bounds={x0:Math.min(...corners.map(p=>p.x)),x1:Math.max(...corners.map(p=>p.x)),y0:Math.min(...corners.map(p=>p.y)),y1:Math.max(...corners.map(p=>p.y))};
 r.layout.inner=inner;r.layout.fitBasis=fitVertices?'occupied geometry and axes':'physical domain';r.layout.projectedBounds=bounds;r.layout.fitFraction={x:(bounds.x1-bounds.x0)/inner.w,y:(bounds.y1-bounds.y0)/inner.h};
 const label=i=>histogram&&i===2?heightLabel:unitLabel(i);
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
   const i=e.i,axis=histogram&&i===2?(metric==='count'?'count':'height'):i;
   for(const t of ticks(dom[i],axis,w<500?4:6)){
    const v=e.a.slice();v[i]=t.value;const q=P(v);
    if(opt.grid!==false)for(const j of axisN.filter(j=>j!==i)){if(i<2&&j===2)continue;const z=v.slice();z[j]=v[j]===high[j]?low[j]:high[j];line(p2(v),p2(z),grid,.7,.42);}
    if(q.x<frame.x||q.x>frame.x+frame.w||q.y<frame.y||q.y>frame.y+frame.h)continue;
    front(()=>{line([q.x,q.y],[q.x+e.nx*5,q.y+e.ny*5],ink,.8);if(tick(q.x+e.nx*12,q.y+e.ny*12+3,t,e.nx>.45?'left':e.nx<-.45?'right':'center',axis,Math.max(9,style.font-2)))shapes.at(-1).halo=bg;});
   }
  }
 }

 if(histogram){
  const cd=heightInfo.colourDomain,faces=[],labelsToDraw=[];r.histMetric=metric;r.heightDomain=heightInfo.domain.slice();r.missingHeight=heightInfo.missing;
  r.bins=hb.map(b=>({...b,height:finite(b[metric])?b[metric]:null,height_sigma:metric==='value'?b.single_sigma:null,height_statistic:metric,height_label:heightLabel,x0Raw:C.inverse(b.x0,scales[0]),x1Raw:C.inverse(b.x1,scales[0]),y0Raw:C.inverse(b.y0,scales[1]),y1Raw:C.inverse(b.y1,scales[1])}));
  const shade=(hex,k)=>/^#[0-9a-f]{6}$/i.test(hex)?'#'+hex.slice(1).match(/../g).map(v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*k))).toString(16).padStart(2,'0')).join(''):hex;
  const match=(s,t)=>String(s||'').replace(/[^a-z0-9]/gi,'').toLowerCase()===String(t||'').replace(/[^a-z0-9]/gi,'').toLowerCase();
  const barWidth=safe(opt.barWidth,.2,1,.84),barOpacity=safe(opt.columnOpacity,.15,1,.98);
  if(opt.magicGuides){for(let axis=0;axis<2;axis++){if(!/^(N|Z)$/.test(labels[axis]))continue;for(const magic of [2,8,20,28,50,82,126]){if(magic<dom[axis][0]||magic>dom[axis][1])continue;const other=1-axis,a=[0,0,0],b=[0,0,0];a[axis]=b[axis]=magic;a[other]=dom[other][0];b[other]=dom[other][1];for(let j=0;j<20;j+=2){const u=a.map((x,i)=>x+(b[i]-x)*j/20),v=a.map((x,i)=>x+(b[i]-x)*(j+1)/20);line(p2(u),p2(v),'#a16207',.8,.65);}const p=P(a);text(p.x,p.y+style.font*.7,labels[axis]+'='+magic,'center',Math.max(9,style.font-2),'#a16207','magicGuide');}}}
  for(const b of r.bins){
   const mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2,dx=(b.x1-b.x0)*barWidth/2,dy=(b.y1-b.y0)*barWidth/2,x0=mx-dx,x1=mx+dx,y0=my-dy,y1=my+dy,z1=b.height,clr=C.color(z1,cd,style.palette),base=[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]].map(P);
   if(opt.histTiles)poly(base.map(coords),clr,bg,.4,.24);
   if(z1===null){poly(base.map(coords),'none','#9ca3af',.65,.85);const q=P([mx,my,0]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,bin:b});continue;}
   const vertices=base.concat([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(P));
   const hit=!!opt.highlightNuclide&&b.single_label&&match(b.single_label,opt.highlightNuclide);
   const parts=z1===0?[[[4,5,6,7],1]]:[[[0,1,5,4],.78],[[1,2,6,5],.88],[[2,3,7,6],.78],[[3,0,4,7],.88],[[4,5,6,7],1]];
   for(const [f,k] of parts)faces.push({points:f.map(i=>coords(vertices[i])),depth:mean(f.map(i=>vertices[i].depth)),fill:shade(clr,k),stroke:hit?'#dc2626':opt.barEdges===false?'none':shade(clr,.48),sw:hit?1.7:.40,opacity:barOpacity});
   const q=P([mx,my,z1]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h){r.picks.push({...q,bin:b});if(hit)labelsToDraw.push([q,b.single_label]);}
  }
  faces.sort((a,b)=>b.depth-a.depth).forEach(f=>poly(f.points,f.fill,f.stroke,f.sw,f.opacity));
  for(const [q,caption] of labelsToDraw){for(const [dx,dy] of [[0,-24],[35,-24],[-35,-24],[0,30],[48,-48],[-48,-48]]){if(text(q.x+dx,q.y+dy,caption,'center',style.font+1,'#dc2626','highlight')){line([q.x,q.y],[q.x+dx,q.y+dy+4],'#dc2626',1.2);break;}}}
  if(opt.histMarkers&&opt.markersOn!==false)for(const p of pt){
   const q=P([p.v[0],p.v[1],0]);(opt.overlayKeys||[]).filter(k=>p.row.overlays?.includes(k)).forEach((k,i)=>{circle(q.x,q.y,safe(opt.overlayScale,.3,2,1)*(2+i*1.2),'none',overlayColours[k]||ink,Math.max(.5,style.line*.7),safe(opt.overlayOpacity,.1,1,.75));r.overlayMarks++;});
  }
  finishAxes();legend(cd,heightLabel,metric==='count');r.rendered=heightInfo.valid;
  r.note='3D columns: '+heightLabel+'; baseline is zero; '+heightInfo.missing+' occupied bins without a defined height. '+binNote([0,1],hb)+(opt.histMarkers?' · exact overlay coordinates on baseline':'');
  return r;
 }
 let points=pt,limit=Math.max(1,Math.floor(opt.renderLimit||pt.length));if(pt.length>limit){const stride=pt.length/limit;points=Array.from({length:limit},(_,i)=>pt[Math.floor(i*stride)]);r.note='Deterministic display sample; exports include every filtered point';}
 const screen=points.map(point=>({...P(point.v),point})).sort((a,b)=>b.depth-a.depth),colourValue=v=>opt.colourMap?C.mappedColor(v,opt.colourMap,style.palette):C.color(v,prep.colourDomain,style.palette),clr=p=>colourValue(p.colour);
 // Project actual data rows onto selected low-coordinate planes; walls are guides, not new records.
 if(showPlane==='3d')for(const plane of walls){
  const normal={xy:2,xz:1,yz:0}[plane],a=low.slice(),b=low.slice(),c=low.slice(),d=low.slice(),ii=planeAxes(plane);
  b[ii[0]]=high[ii[0]];c[ii[0]]=high[ii[0]];c[ii[1]]=high[ii[1]];d[ii[1]]=high[ii[1]];
  const offset=safe(opt.wallOffset,0,.25,0),wallOpacity=safe(opt.wallOpacity,.05,1,.38);
  poly([a,b,c,d].map(v=>p2(C.projectToPlane(v,dom,plane,offset))),'none',grid,.8,.65);
  for(const q of screen){const p=q.point,v=C.projectToPlane(p.v,dom,plane,offset),xy=P(v);
   if(opt.wallPoints!==false){circle(xy.x,xy.y,Math.max(1,style.size*.48),clr(p),'none',.6,wallOpacity);r.projectedPoints++;}
   if(opt.wallOverlays!==false&&(!Array.isArray(opt.wallOverlayPlanes)||opt.wallOverlayPlanes.includes(plane)))(opt.overlayKeys||[]).filter(k=>p.row.overlays?.includes(k)).forEach((k,i)=>{circle(xy.x,xy.y,safe(opt.overlayScale,.3,2,1)*(2+i*1.2),'none',overlayPalette[k]||ink,Math.max(.5,style.line*.65),safe(opt.overlayOpacity,.1,1,.75));r.wallMarks++;r.wallMarksByPlane[plane]++;});
  }r.note+=(r.note?' · ':'')+plane.toUpperCase()+' wall projection (guide)';
 }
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
  if(opt.points!==false||opt.markersOn!==false&&(opt.overlayKeys||[]).some(k=>point.row.overlays?.includes(k))||selected){
   const sizeValue=C.field(point.row,opt.sizeKey)?.v,sd=opt.sizeDomain,baseSize=opt.autoMarker?Math.min(style.size,Math.max(1,Math.sqrt(inner.w*inner.h/Math.max(1,screen.length))*.30)):style.size,sz=baseSize*(finite(sizeValue)&&sd?(.55+1.55*Math.max(0,Math.min(1,C.normalize(sizeValue,sd)))):1);
   const estimated=point.ds.some(d=>d.estimated||d.sigmaEstimated),fill=estimated?bg:colour,stroke=estimated?colour:selected?ink:'none';
   if(opt.points!==false){
   if(style.marker==='square')rect(q.x-sz,q.y-sz,2*sz,2*sz,fill,stroke,1,style.opacity);
   else if(style.marker==='triangle')poly([[q.x,q.y-sz*1.25],[q.x-sz,q.y+sz],[q.x+sz,q.y+sz]],fill,stroke,1,style.opacity);
   else if(style.marker==='diamond')poly([[q.x,q.y-sz],[q.x+sz,q.y],[q.x,q.y+sz],[q.x-sz,q.y]],fill,stroke,1,style.opacity);
   else circle(q.x,q.y,sz,fill,stroke,1,style.opacity);
   }
   const marked=(opt.markersOn===false?[]:opt.overlayKeys||[]).filter(k=>point.row.overlays?.includes(k));
   marked.forEach((k,i)=>{circle(q.x,q.y,sz+safe(opt.overlayScale,.3,2,1)*(1.1+i*1.4),'none',overlayPalette[k]||ink,Math.max(.5,style.line*.75),safe(opt.overlayOpacity,.1,1,.75));r.overlayMarks++;});
   if(selected){circle(q.x,q.y,sz+4,'none','#e5484d',1.8);if(opt.labelsVisible!==false)text(q.x+sz+7,q.y-7,point.row.label+' '+(point.row.state||''),'left');}
   if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,radius:sz});
  }
 }
 finishAxes();legend(prep.colourDomain,opt.colourLabel||unitLabel(2),!!opt.colourInteger,opt.colourMap);r.rendered=points.length;const ov=(opt.overlayKeys||[]).filter(k=>points.some(p=>p.row.overlays?.includes(k)));if(ov.length){r.note+=(r.note?' · ':'')+'Overlay markers: '+ov.join(', ');}return r;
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

function canvas(scene,c,scale=1){
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,scene.width,scene.height);
 for(const a of scene.shapes){c.save();if(a.clip&&scene.layout?.frame){const b=scene.layout.frame;c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();}c.globalAlpha=a.opacity??1;c.lineWidth=a.sw||1;c.strokeStyle=a.stroke==='none'?'transparent':a.stroke||'#000';c.fillStyle=a.fill==='none'?'transparent':a.fill||'#000';
  if(a.type==='text'){c.font=(a.size||12)+'px Arial, Helvetica, sans-serif';c.textAlign=a.align||'center';c.textBaseline='alphabetic';if(a.halo){c.strokeStyle=a.halo;c.lineWidth=2.5;c.lineJoin='round';c.strokeText(a.text,a.x,a.y);}c.fillText(a.text,a.x,a.y);}
  else if(a.type==='line'){c.beginPath();c.moveTo(...a.a);c.lineTo(...a.b);c.stroke();}
  else if(a.type==='rect'){if(a.fill!=='none')c.fillRect(a.x,a.y,a.width,a.height);if(a.stroke&&a.stroke!=='none')c.strokeRect(a.x,a.y,a.width,a.height);}
  else if(a.type==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}
  else if(a.type==='poly'){c.beginPath();a.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}c.restore();
 }
}
function svg(scene){
 const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[x]));
 const n=x=>Number(x.toFixed(5)),clip=scene.layout?.frame,sty=a=>' fill="'+esc(a.fill||'none')+'" stroke="'+esc(a.stroke||'none')+'" stroke-width="'+n(a.sw||1)+'" opacity="'+n(a.opacity??1)+'"'+(a.clip&&clip?' clip-path="url(#studio-data-frame)"':'');
 return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'" viewBox="0 0 '+scene.width+' '+scene.height+'"><title>Nuclear Data 3D Studio</title>'+(clip?'<defs><clipPath id="studio-data-frame"><rect x="'+n(clip.x)+'" y="'+n(clip.y)+'" width="'+n(clip.w)+'" height="'+n(clip.h)+'"/></clipPath></defs>':'')+scene.shapes.map(a=>{
  if(a.type==='text')return '<text x="'+n(a.x)+'" y="'+n(a.y)+'" font-family="Arial,Helvetica,sans-serif" font-size="'+a.size+'" text-anchor="'+({left:'start',right:'end',center:'middle'}[a.align]||'middle')+'" fill="'+esc(a.fill)+'"'+(a.halo?' stroke="'+esc(a.halo)+'" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke fill"':'')+'>'+esc(a.text)+'</text>';
  if(a.type==='line')return '<line x1="'+n(a.a[0])+'" y1="'+n(a.a[1])+'" x2="'+n(a.b[0])+'" y2="'+n(a.b[1])+'"'+sty(a)+'/>';
  if(a.type==='rect')return '<rect x="'+n(a.x)+'" y="'+n(a.y)+'" width="'+n(a.width)+'" height="'+n(a.height)+'"'+sty(a)+'/>';
  if(a.type==='circle')return '<circle cx="'+n(a.x)+'" cy="'+n(a.y)+'" r="'+n(a.r)+'"'+sty(a)+'/>';
  if(a.type==='poly')return '<polygon points="'+a.points.map(p=>p.map(n).join(',')).join(' ')+'"'+sty(a)+'/>';return '';
 }).join('')+'</svg>';
}
return Object.freeze({build,canvas,svg,standaloneColourBar,colourBarTable,planeAxes,textWidth,wrapText,fittedProjection,equalNuclearAxes,equalDisplayDomains,equalAspectFrame});
});
