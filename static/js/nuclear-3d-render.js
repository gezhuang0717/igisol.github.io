/* Nuclear Data 3D Studio: common geometry for Canvas and true vector SVG. */
(function(host,factory){const C=host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DRender=api;})(typeof window!=='undefined'?window:null,function(C){
'use strict';
const finite=C.finite,fmt=x=>finite(x)?String(Number(x.toPrecision(6))):'—',planeAxes=p=>({xy:[0,1],xz:[0,2],yz:[1,2]})[p]||[0,1],mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,coords=p=>[p.x,p.y],safe=(v,lo,hi,d)=>finite(v)?Math.max(lo,Math.min(hi,v)):d;
// Conservative text bounds are shared by Canvas and SVG; collision avoidance is deterministic.
// Position entire index runs at one baseline even when font fallback differs.
function runs(label){
 return String(label).split(/([₀₁₂₃₄₅₆₇₈₉ₙₚ]+)/u).map((t,i)=>({sub:i%2===1,t:i%2?t.replace(/[₀-₉ₙₚ]/gu,c=>'0123456789np'['₀₁₂₃₄₅₆₇₈₉ₙₚ'.indexOf(c)]):t})).filter(r=>r.t);
}
function canvasLabel(c,a){
 const size=a.size||12,parts=runs(a.text),font=r=>(r.sub ? .72 : 1)*size+'px Arial, Helvetica, sans-serif';
 let width=0;
 for(const r of parts){c.font=font(r);r.w=c.measureText(r.t).width;width+=r.w;}
 let x=a.x-width*(a.align==='right'?1:a.align==='left'?0:.5);
 c.textAlign='left';c.textBaseline='alphabetic';
 if(a.halo){c.strokeStyle=a.halo;c.lineWidth=Math.max(.65,Math.min(1.35,size*.085));c.lineJoin='round';}
 for(const r of parts){c.font=font(r);const y=a.y+(r.sub ? .21*size : 0);if(a.halo)c.strokeText(r.t,x,y);c.fillText(r.t,x,y);x+=r.w;}
}
function scaleLabels(values,exact=false){
 if(!exact)for(let digits=5;digits<=15;digits++){
  const labels=values.map(x=>String(Number(x.toPrecision(digits))));
  if(new Set(labels).size===values.length)return labels;
 }
 return values.map(String);
}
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
// Stream extrema instead of spreading large point arrays into Math.min/max.
function projectedExtrema(points){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const p of points){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
 return {x0,x1,y0,y1};}
function fittedProjection(dom,camera,box,plane,fitBounds=dom,independent=false,fitVertices=null){
 // Normalize with the physical aspect domains, but fit only the real bounds.
 // Padding N and Z to equal spans must not make an imaginary square occupy the frame.
 const original=v=>C.project(v,dom,{...camera,zoom:1,panX:0,panY:0},100,100,plane);
 function* projected(){if(fitVertices?.length){for(const v of fitVertices)yield original(v);}else for(const x of fitBounds[0])for(const y of fitBounds[1])for(const z of fitBounds[2])yield original([x,y,z]);}
 const {x0:xmin,x1:xmax,y0:ymin,y1:ymax}=projectedExtrema(projected());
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
 const map=mapping?.domain?{method:mapping.method,domain:mapping.domain.slice(),edges:(mapping.edges||[]).slice(),...(mapping.boundary?{boundary:mapping.boundary}:{}),...(mapping.colours?{colours:mapping.colours.slice()}: {})}:null;
 const d=map?.domain||domain;if(!d||d.length!==2||!d.every(finite)||d[0]>=d[1])return null;
 if(map&&map.method!=='continuous'&&map.edges.some((v,i)=>!finite(v)||i>0&&v<=map.edges[i-1]))throw Error('Invalid colour class boundaries');
 return {domain:d.slice(),title,integer:!!integer,palette,dark:!!dark,...(map?{mapping:map}:{})};
}
function colourBarBands(meta,steps=48){
 const map=meta.mapping,discrete=map&&map.method!=='continuous',n=discrete?map.edges.length+1:steps;
 return Array.from({length:n},(_,i)=>({fraction:i/n,width:1/n,classIndex:discrete?i:null,
   colour:discrete?C.classColour(map,i,meta.palette):C.color(meta.domain[0]+(meta.domain[1]-meta.domain[0])*i/(n-1),meta.domain,meta.palette)}));
}
// Select exact end values and readable interior graduations. Never alter the mapping.
function barCaption(meta){
 const m=meta.mapping;
 if(!m||m.method==='continuous')return meta.title;
 if(meta.integer&&m.method==='equal'&&m.domain[1]-m.domain[0]<=8)return meta.title;
 const labels=scaleLabels(m.edges,m.method==='manual');
 const rounded=m.edges.some((v,i)=>Number(labels[i])!==v);
 const range=m.method==='equal'||m.method==='zero'?' · '+scaleLabels(m.domain).join(' – '):'';
 return meta.title+range+(m.boundary==='lower'?' · lower bound included':' · upper bound included')+(rounded?' (rounded)':'');
}
function colourBarTicks(meta,count=5){
 const map=meta.mapping;
 if(map&&map.method!=='continuous'){
  if(!map.edges.length)return [{raw:null,value:null,fraction:.5,label:'All finite values'}];
  if(meta.integer&&map.method==='equal'&&map.domain[1]-map.domain[0]<=8){
   const ticks=[];
   for(let raw=Math.ceil(map.domain[0]);raw<=Math.floor(map.domain[1])&&Number.isSafeInteger(raw);raw++){
    const i=C.classIndex(raw,map.edges,map.boundary);
    if(!ticks.some(t=>t.index===i))ticks.push({raw,value:raw,index:i,fraction:(i+.5)/(map.edges.length+1),label:String(raw)});
   }
   if(ticks.length===Math.floor(map.domain[1])-Math.ceil(map.domain[0])+1&&ticks.length)return ticks;
  }
  const labels=scaleLabels(map.edges,map.method==='manual');
  return map.edges.map((raw,i)=>({raw,value:raw,fraction:(i+1)/(map.edges.length+1),label:labels[i]}));
 }
 const [lo,hi]=meta.domain,n=Math.max(2,Math.min(8,count)),a=meta.integer?Math.ceil(lo):lo,b=meta.integer?Math.floor(hi):hi;
 if(a>b)return [];
 const make=(raw,exact=false)=>({raw,value:raw,label:meta.integer||exact?String(raw):fmt(raw),fraction:C.normalize(raw,meta.domain)});
 const selected=[make(a,true)];if(b!==a)selected.push(make(b,true));
 const candidates=C.axisTicks(meta.domain,'linear',meta.integer,Math.min(10,n+3)).map(t=>make(t.raw));
 // Fill the widest remaining visual intervals with nice ticks, then exact
 // intermediate values when the nice-step algorithm produces too few.
 if(!candidates.length)for(let i=1;i<n;i++){const raw=a+(b-a)*i/n;candidates.push(make(meta.integer?Math.round(raw):raw));}
 while(selected.length<n){
  const pool=candidates.filter(t=>!selected.some(s=>s.raw===t.raw||s.label===t.label)).map(t=>({t,gap:Math.min(...selected.map(s=>Math.abs(s.fraction-t.fraction)))})).sort((x,y)=>y.gap-x.gap);
  if(!pool.length||pool[0].gap<.10)break;selected.push(pool[0].t);
 }
 const sorted=selected.sort((x,y)=>x.fraction-y.fraction);
 const labels=scaleLabels(sorted.map(t=>t.raw),meta.integer);sorted.forEach((t,i)=>t.label=i===0||i===sorted.length-1?String(t.raw):labels[i]);
 return sorted;
}
function colourBarTable(meta){
 if(!meta?.domain||meta.domain.length!==2||!meta.domain.every(finite)||meta.domain[0]>=meta.domain[1])throw Error('No defined colour scale for this plot');
 const map=meta.mapping,method=map?.method||'continuous';
 const headers=['quantity','palette','method','class_index','fraction','value','lower_bound','upper_bound','lower_inclusive','upper_inclusive','colour_hex'];
 let rows;
 if(map&&method!=='continuous')rows=colourBarBands(meta).map(b=>[meta.title,meta.palette,method,b.classIndex,null,null,b.classIndex===0?null:map.edges[b.classIndex-1],b.classIndex===map.edges.length?null:map.edges[b.classIndex],map.boundary==='lower'&&b.classIndex>0,map.boundary!=='lower'&&b.classIndex<map.edges.length,b.colour]);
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
// Dedicated 1D plot: actual (coordinate, observable), not a 3D projection.
// Padding changes geometry, not the physical sign of the measured interval.
function measuredTickDomain(display,observed,scale='linear'){
 if(!observed||!observed.every(finite)||scale==='log')return display;
 const d=display.slice();
 if(observed[0]>=0)d[0]=Math.max(0,d[0]);
 else if(observed[1]<=0)d[1]=Math.min(0,d[1]);
 return d[1]>d[0]?d:display;
}
function includeBound(d,v){if(finite(v)){d[0]=Math.min(d[0],v);d[1]=Math.max(d[1],v);}}
function axisTitleAnchor(start,end,position='middle'){
 const f=position==='start'?0:position==='end'?1:.5;
 return start+(end-start)*f;
}
function buildChain(chain,opt={},width=960,height=460){
 const primary=chain,refChains=(opt.referenceChains||[]).filter(l=>l.chain?.points?.length),primaryIndex=new Map(primary.series.map((s,i)=>[s.id,i]));
 if(refChains.length){
  const points=[...refChains.flatMap(l=>l.chain.points),...chain.points];
  const series=[...refChains.flatMap(l=>l.chain.series.map(s=>({...s,referenceStyle:l.style}))),...chain.series];
  chain={...chain,points,series,domains:[C.extent(points.map(p=>finite(p.xDisplay)?p.xDisplay:p.x)),C.extent(points.map(p=>p.y))]};
 }
 const w=Math.max(300,Math.round(width)),h=Math.max(340,Math.round(height)),font=safe(opt.font,9,24,12),bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb',size=safe(opt.size,1,14,4),sw=safe(opt.line,.3,5,1.2),hidden=new Set(opt.hiddenSeries||[]),palette=C.palettes[opt.palette]||C.palettes.accessible,shapes=[],picks=[],series=chain.series.map((s,i)=>({id:s.id,label:s.label,colour:s.referenceStyle?.colour||palette[(primaryIndex.get(s.id)??i)%palette.length],marker:s.referenceStyle?'circle':['circle','square','diamond','triangle'][Math.floor((primaryIndex.get(s.id)??i)/palette.length)%4],referenceStyle:s.referenceStyle,visible:!hidden.has(s.id),count:s.points.length}));
 const numericColour=!!chain.colourKey,numericPalette=opt.numericPalette||opt.palette||'accessible',mapping=numericColour?C.colourMapping(primary.points.map(p=>p.colour),opt.colourConfig||{}):null;
 const meta=numericColour?colourBarMeta(mapping?.domain,opt.colourLabel||chain.colourKey,false,numericPalette,opt.dark,mapping):null;
 const r={mode:'chain1d',width:w,height:h,bg,shapes,picks,series,rendered:0,errorBars:0,skippedErrors:0,segments:0,pointLabels:0,highlightMarks:0,sourcePoints:primary.points.length,referenceRendered:0,ambiguous:primary.ambiguous,layout:{},domains:null,colourBar:meta,colourMissing:0,colourFlagged:0,xErrorBars:0,yErrorBars:0};
 const rect=(x,y,width,height,fill,stroke='none',extra={})=>shapes.push({type:'rect',x,y,width,height,fill,stroke,...extra});
 const text=(x,y,text,align='center',extra={})=>shapes.push({type:'text',x,y,text:String(text),size:font,align,fill:ink,...extra});
 const line=(a,b,stroke=ink,extra={})=>shapes.push({type:'line',a,b,stroke,sw,...extra});
 const glyph=(x,y,colour,marker,open,extra={})=>{
  const fill=open?bg:colour,stroke=colour,e={kind:'chainPoint',clip:true,...extra};
  if(marker==='square')rect(x-size,y-size,size*2,size*2,fill,stroke,e);
  else if(marker==='diamond'||marker==='triangle')shapes.push({type:'poly',points:marker==='diamond'?[[x,y-size],[x+size,y],[x,y+size],[x-size,y]]:[[x,y-size],[x+size,y+size],[x-size,y+size]],fill,stroke,sw:1.2,...e});
  else shapes.push({type:'circle',x,y,r:size,fill,stroke,sw:1.2,...e});
 };
 const title=opt.title||({isotope:'Isotopic chain, Z = ',isotone:'Isotonic chain, N = ',isobar:'Isobaric chain, A = ',nz:'N = Z chain',xy:'Scientific X–Y plot'}[chain.type]+(chain.fixed??'')),caption=C.columnCaption(opt.quantityLabel||chain.quantity,opt.unit||'')+(chain.scale!=='linear'?' · '+chain.scale:'');
 const xCaption=C.columnCaption(chain.xLabel||chain.coordinate,chain.xUnit||'')+(chain.xScale&&chain.xScale!=='linear'?' · '+chain.xScale:'');
 const xCoord=p=>finite(p.xDisplay)?p.xDisplay:p.x;
 let top=12;
 if(opt.titleVisible!==false)for(const l of wrapText(title,w-24,font+1,Number.MAX_SAFE_INTEGER)){top+=font*1.55;text(w/2,top,l,'center',{size:font+1,kind:'title'});}
 if(opt.axisTitlePosition!=='hidden')for(const l of wrapText(caption,w-24,font,Number.MAX_SAFE_INTEGER)){top+=font*1.5;const pos=opt.axisTitlePosition||'auto';text(pos==='middle'?w/2:pos==='end'?w-12:12,top,l,pos==='middle'?'center':pos==='end'?'right':'left',{kind:'axisName'});}
 const empty=!chain.points.length||chain.domains.some(d=>!d);
 if(empty){rect(0,0,w,h,bg);const cover=shapes.pop();shapes.unshift(cover);text(w/2,h/2,opt.emptyText||'No matching nuclear records','center',{kind:'empty'});return r;}
 // Keep domains stable when series/legend/error bars are hidden. Include valid
 // uncertainty endpoints even when error bars are off; do not clamp log errors.
 let xd=chain.domains[0].slice(),yd=chain.domains[1].slice();const ox=[Infinity,-Infinity],oy=[Infinity,-Infinity];
 const interval=(d,scale)=>{if(!finite(d?.s)||d.s<=0)return null;const lo=C.transform(d.v-d.s,scale),hi=C.transform(d.v+d.s,scale);return finite(lo)&&finite(hi)?[lo,hi]:null;};
 for(const p of chain.points){includeBound(ox,xCoord(p));includeBound(oy,p.y);const a=interval(p.datum,chain.scale),b=interval(p.xDatum,chain.xScale||'linear');if(a){for(const v of a){includeBound(yd,v);includeBound(oy,v);}}if(b){for(const v of b){includeBound(xd,v);includeBound(ox,v);}}}
 const pad=(d,frac)=>{const a=(d[1]-d[0])*frac;return [d[0]-a,d[1]+a];};
 xd=pad(xd,.035);yd=pad(yd,.065);if(chain.type!=='xy'&&chain.points.every(p=>p.x>=0)&&(chain.xScale||'linear')==='linear')xd[0]=Math.max(-.45,xd[0]);if(opt.viewport&&(opt.viewport.zoom!==1||opt.viewport.x||opt.viewport.y)){
  const z=safe(opt.viewport.zoom,1,100,1);
  const windowFor=(d,p)=>{const span=d[1]-d[0],mid=d[0]+span*(.5+safe(p,-.5,.5,0)),half=span/(2*z);return mid-half<mid+half?[mid-half,mid+half]:d;};
  xd=windowFor(xd,opt.viewport.x);yd=windowFor(yd,opt.viewport.y);
 }
 r.domains=[xd,yd];
 const yt=C.axisTicks(measuredTickDomain(yd,oy,chain.scale),chain.scale,false,w<500?5:7),xt=C.axisTicks(measuredTickDomain(xd,ox,chain.xScale||'linear'),chain.xScale||'linear',chain.type==='xy'?chain.xInteger:true,w<500?5:9),left=Math.min(w*.38,Math.max(42,...yt.map(t=>textWidth(t.label,font-1)+13))),right=14,xLines=wrapText(xCaption,Math.max(40,w-left-right),font,Number.MAX_SAFE_INTEGER),bottom=font*(2.1+1.3*xLines.length)+10;
 const f={x:left,y:top+12,w:Math.max(40,w-left-right),h:Math.max(60,h-top-12-bottom)};
 const baseHeight=Math.max(h,f.y+f.h+bottom);
 r.layout.frame=f;const px=x=>f.x+C.normalize(x,xd)*f.w,py=y=>f.y+(1-C.normalize(y,yd))*f.h;
 const occupied=[],labelQueue=[];
 const tickBoxes={x:[],y:[]};
 const tick=(x,y,t,align,axis)=>{
  if(opt.tickLabels===false||opt.axes===false)return;
  const sz=font-1,ww=textWidth(t.label,sz);if(ww>w-8)return;
  if(align==='center')x=Math.max(4+ww/2,Math.min(w-4-ww/2,x));
  const b={x0:x-(align==='right'?ww:ww/2),x1:x+(align==='right'?0:ww/2),y0:y-sz*1.1,y1:y+sz*.28};
  if(b.x0<2||b.x1>w-2||tickBoxes[axis].some(a=>a.x0<b.x1+3&&a.x1>b.x0-3&&a.y0<b.y1+2&&a.y1>b.y0-2))return;
  text(x,y,t.label,align,{size:sz,kind:'axisTick',axis,raw:t.raw,bounds:b});tickBoxes[axis].push(b);
 };
 const endpointsFirst=ts=>ts.length<3?ts:[ts[0],ts.at(-1),...ts.slice(1,-1)];
 for(const t of yt){const y=py(t.value);if(opt.grid!==false)line([f.x,y],[f.x+f.w,y],grid,{sw:.7});}
 for(const t of xt){const x=px(t.value);if(opt.grid!==false)line([x,f.y],[x,f.y+f.h],grid,{sw:.7});}
 for(const t of endpointsFirst(yt))tick(f.x-7,py(t.value)+font*.30,t,'right','y');
 for(const t of endpointsFirst(xt))tick(px(t.value),f.y+f.h+font*1.45,t,'center','x');
 if(opt.axes!==false){rect(f.x,f.y,f.w,f.h,'none',ink);if(opt.axisTitlePosition!=='hidden')for(const [i,l] of xLines.entries()){const pos=opt.axisTitlePosition;text(axisTitleAnchor(f.x,f.x+f.w,pos),f.y+f.h+font*(2.9+1.3*i),l,pos==='start'?'left':pos==='end'?'right':'center',{kind:'axisName'});}}
 for(const [i,s] of chain.series.entries()){
  const st=series[i];if(!st.visible)continue;
  if(st.referenceStyle?(st.referenceStyle.mode!=='points'&&(st.referenceStyle.mode!=='auto'||chain.type!=='xy')):opt.connect!==false)for(const [a,b] of s.segments){line([px(xCoord(a)),py(a.y)],[px(xCoord(b)),py(b.y)],st.colour,{clip:true,kind:st.referenceStyle?'referenceCurve':'chainSegment',seriesId:s.id,opacity:st.referenceStyle?.opacity??1});if(!st.referenceStyle)r.segments++;}
  for(const p of s.points){
   const x=px(xCoord(p)),y=py(p.y),d=p.datum,flag=!!(d.estimated||d.sigmaEstimated||p.xDatum?.estimated||p.xDatum?.sigmaEstimated),a=interval(d,chain.scale),b=interval(p.xDatum,chain.xScale||'linear');
   if((!st.referenceStyle||opt.referenceErrors===true)&&opt.errors!==false&&finite(d.s)&&d.s>0){if(a){const lo=py(a[0]),hi=py(a[1]);line([x,lo],[x,hi],st.colour,{clip:true,kind:'chainError',seriesId:s.id,rowId:p.row.id});for(const yy of [lo,hi])line([x-3,yy],[x+3,yy],st.colour,{clip:true,kind:'chainErrorCap'});r.errorBars++;r.yErrorBars++;}else r.skippedErrors++;}
   if((!st.referenceStyle||opt.referenceErrors===true)&&(opt.xErrors??opt.errors)!==false&&finite(p.xDatum?.s)&&p.xDatum.s>0){if(b){const lo=px(b[0]),hi=px(b[1]);line([lo,y],[hi,y],st.colour,{clip:true,kind:'chainXError',seriesId:s.id,rowId:p.row.id});for(const xx of [lo,hi])line([xx,y-3],[xx,y+3],st.colour,{clip:true,kind:'chainXErrorCap'});r.errorBars++;r.xErrorBars++;}else r.skippedErrors++;}
   if(opt.viewport&&(x<f.x-1e-6||x>f.x+f.w+1e-6||y<f.y-1e-6||y>f.y+f.h+1e-6))continue;
   const colourFlag=!!(p.colourDatum?.estimated||p.colourDatum?.sigmaEstimated),pointColour=st.referenceStyle?st.colour:numericColour?C.mappedColor(p.colour,mapping,numericPalette):st.colour;
   if(st.referenceStyle){glyph(x,y,st.colour,'circle',flag,{kind:'referencePoint',seriesId:s.id,rowId:p.row.id,opacity:st.referenceStyle.opacity});r.referenceRendered++;continue;}
   if(numericColour&&p.colour===null)r.colourMissing++;if(numericColour&&colourFlag)r.colourFlagged++;
   if(opt.points!==false){glyph(x,y,pointColour,st.marker,flag,{seriesId:s.id,rowId:p.row.id,extrapolated:flag,colourExtrapolated:colourFlag,colourValue:p.colour,...(numericColour&&!flag?{stroke:st.colour}:{})});if(numericColour&&colourFlag)shapes.push({type:'circle',x,y,r:size+1.6,fill:'none',stroke:'#a16207',sw:1.1,clip:true,kind:'chainColourFlag',rowId:p.row.id});}
   const picked=opt.selectedRow===p.row;
   if(picked&&opt.selectionRing)shapes.push({type:'circle',x,y,r:size+5,fill:'none',stroke:'#e5484d',sw:1.6,clip:true,kind:'chainSelection'});
   if(opt.highlight&&String(p.row.label).toLowerCase()===String(opt.highlight).trim().toLowerCase()){shapes.push({type:'circle',x,y,r:size+4,fill:'none',stroke:'#dc2626',sw:1.5,clip:true,kind:'chainHighlight'});r.highlightMarks++;}
   picks.push({x,y,point:p,radius:size,seriesId:s.id});r.rendered++;
   const label=[opt.labelNames===true||picked&&opt.selectionLabel?String(p.row.label||p.row.id)+(p.row.state?' ['+p.row.state+']':''):'',opt.labelValues===true?(chain.type==='xy'?C.compactUncertainty(p.xDatum,opt.notation||'plusminus',opt.labelSigma!==false)+' / ':'')+C.compactUncertainty(d,opt.notation||'plusminus',opt.labelSigma!==false):''].filter(Boolean).join(' · ');
   if(label)labelQueue.push({x,y,label,rowId:p.row.id,highlight:picked&&opt.selectionLabel||!!opt.highlight&&String(p.row.label).toLowerCase()===String(opt.highlight).trim().toLowerCase()});
  }
 }
 labelQueue.sort((a,b)=>Number(b.highlight)-Number(a.highlight)||a.x-b.x||a.y-b.y||String(a.rowId).localeCompare(String(b.rowId)));
 for(const q of labelQueue){
  if(r.pointLabels>=Math.max(1,Math.min(100,opt.labelBudget||24)))break;
  const sz=font-1,ww=textWidth(q.label,sz),gap=size+5,colour=q.highlight?'#dc2626':ink;
  const candidates=[[gap,-gap,'left'],[-gap,-gap,'right'],[gap,gap+sz,'left'],[-gap,gap+sz,'right'],[0,-gap-2,'center'],[0,gap+sz+2,'center']];
  for(const [dx,dy,align] of candidates){
   const x=q.x+dx,y=q.y+dy,x0=x-(align==='left'?0:align==='right'?ww:ww/2),b={x0,x1:x0+ww,y0:y-sz*1.1,y1:y+sz*.3};
   if(b.x0<f.x+2||b.x1>f.x+f.w-2||b.y0<f.y+2||b.y1>f.y+f.h-2||occupied.some(o=>o.x0<b.x1+2&&o.x1>b.x0-2&&o.y0<b.y1+2&&o.y1>b.y0-2))continue;
   if(q.highlight)line([q.x,q.y],[Math.max(b.x0,Math.min(b.x1,q.x)),y-sz*.4],colour,{kind:'chainLabelLeader',sw:.7});
   text(x,y,q.label,align,{size:sz,fill:colour,halo:bg,kind:'chainLabel',rowId:q.rowId,highlight:q.highlight,bounds:b});occupied.push(b);r.pointLabels++;break;
  }
 }
 // Full categorical legend below the axes; hiding a series never changes the
 // scientific cohort, domains or source identities.
 let y=baseHeight+font*.5,extra=false;
 if(meta&&opt.colourBar!==false){
  extra=true;for(const l of wrapText(barCaption(meta),w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'colourTitle'});}
  y+=font*.5;const left=22,bw=w-44,bh=Math.max(9,font*.8);
  for(const band of colourBarBands(meta)){rect(left+band.fraction*bw,y,band.width*bw+.2,bh,band.colour,'none',{kind:'colourSwatch',classIndex:band.classIndex});}
  const ticks=colourBarTicks(meta,w<500?4:7),ordered=meta.mapping&&meta.mapping.method!=='continuous'||ticks.length<3?ticks:[ticks[0],ticks.at(-1),...ticks.slice(1,-1)],used=[];
  for(const t of ordered){const x=left+t.fraction*bw,sz=font-2,tw=textWidth(t.label,sz),labelX=Math.max(4+tw/2,Math.min(w-4-tw/2,x)),start=labelX-tw/2,end=labelX+tw/2;
   if(tw>w-8||used.some(a=>a[0]<end+3&&a[1]>start-3))continue;
   line([x,y+bh],[x,y+bh+4],ink,{sw:.6});text(labelX,y+bh+font*1.25,t.label,'center',{size:sz,kind:'colourTick',raw:t.raw,bounds:{x0:start,x1:end,y0:y+bh+font*1.25-sz*1.1,y1:y+bh+font*1.25+sz*.3}});used.push([start,end]);
  }
  y+=bh+font*1.65;
 }
 if(opt.legend!==false){extra=true;
  if(numericColour){for(const l of wrapText(opt.numericLegend||'Marker colour: selected numeric field; series line and outline: source/state',w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'chainLegendNote'});}
   if(chain.points.some(p=>p.colour===null))for(const l of wrapText(opt.missingColourLegend||'Grey: missing colour value, not zero',w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'chainLegendNote'});}
   if(chain.points.some(p=>p.colourDatum?.estimated||p.colourDatum?.sigmaEstimated))for(const l of wrapText(opt.colourFlagLegend||'Amber ring: extrapolated colour value or uncertainty',w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'chainLegendNote'});}
  }
  for(const s of series){const lines=wrapText(s.label+' · '+s.count+(s.visible?'':' · hidden'),w-44,font-1,Number.MAX_SAFE_INTEGER);for(const [j,l] of lines.entries()){y+=font*1.5;if(j===0)glyph(16,y-font*.3,s.colour,s.marker,!s.visible,{clip:false,kind:'chainLegendGlyph'});text(30,y,l,'left',{size:font-1,kind:'chainLegend',seriesId:s.id});}}
  if(chain.points.some(p=>p.datum.estimated||p.datum.sigmaEstimated||p.xDatum?.estimated||p.xDatum?.sigmaEstimated))for(const l of wrapText(opt.flagLegend||'Open marker: extrapolated value or uncertainty',w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'chainLegendFlag'});}
  if(chain.ambiguous)for(const l of wrapText((opt.duplicateLegend||'Repeated coordinates: separate records; connecting lines omitted')+' ('+chain.ambiguous+')',w-24,font-1,Number.MAX_SAFE_INTEGER)){y+=font*1.5;text(12,y,l,'left',{size:font-1,kind:'chainLegendNote'});}
 }
 r.height=extra?Math.max(baseHeight,Math.ceil(y+font+6)):baseHeight;
 shapes.unshift({type:'rect',x:0,y:0,width:w,height:r.height,fill:bg,stroke:'none'});
 return r;
}

function build(prep,opt={},width=960,height=560){
 // One authoritative display switch; markers remain independent.
 if(opt.pointLabelsEnabled===false)opt={...opt,labelsVisible:false,highlightLabel:false,nuclideLabels:false};
 if(opt.mode==='hist3d'&&!opt.histReordered){const base=opt.histBase||'xy',pair=planeAxes(base),order=[...pair,[0,1,2].find(i=>!pair.includes(i))];if(base!=='xy'){const next={...opt,histReordered:true,histBase:'xy'};for(const k of ['labels','units','scales','integerAxes','axisCaptions'])if(opt[k])next[k]=order.map(i=>opt[k][i]);const scene=build(C.reorderPrepared(prep,order),next,width,height);scene.axisOrder=order;scene.histBase=base;return scene;}}

 const w=Math.max(300,width),h=Math.max(340,height,Math.ceil(155+safe(opt.font,9,24,12)*11)),shapes=[],picks=[],bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb';
 const camera=opt.camera||{az:38,el:26,zoom:1},mode=opt.mode||'scatter',plane=opt.plane||'3d',scales=opt.scales||['linear','linear','linear'],labels=opt.labels||['X','Y','Z'],units=opt.units||['','',''];
 const style={palette:opt.palette||'viridis',marker:opt.marker||'circle',opacity:safe(opt.opacity,.1,1,.85),size:safe(opt.size,1,14,3.8),line:safe(opt.line,.3,5,1.3),font:safe(opt.font,9,24,12)};
 const r={width:w,height:h,bg,shapes,picks,mode,plane,bins:[],rendered:0,errorBars:0,skippedErrors:0,note:'',colourDomain:null,colourLabel:'',overlayMarks:0,wallMarks:0,wallMarksByPlane:{xy:0,xz:0,yz:0},projectedPoints:0,colourBar:null,axisOrder:[0,1,2],histBase:opt.histBase||'xy',missingHeight:0,magicMarks:0,highlightMarks:0,pointLabels:0,pointValueLabels:0,compactLabels:0,magicGuideCount:0,referenceGuideCount:0,ordinaryLabelBudget:0,projectedPointsByPlane:{xy:0,xz:0,yz:0},wallPositions:{},colourFlagged:0,colourMissing:0};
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
 const explicitColour=opt.colourColumnSelected===true&&mode!=='hist1d',isColourFlagged=p=>explicitColour&&finite(p.colour)&&!!(p.colourDatum?.estimated||p.colourDatum?.sigmaEstimated||C.field(p.row,opt.colourKey)?.estimated||C.field(p.row,opt.colourKey)?.sigmaEstimated),isBinColourFlagged=b=>explicitColour&&finite(b.colour_value)&&!!(b.colour_value_extrapolated||b.colour_sigma_extrapolated),colourWarning='#a16207';
 const symbols=[];if(opt.symbolLegend){const add=(key,condition,fallback)=>{if(condition&&opt[key]!==false)symbols.push(fallback);},raw=!mode.startsWith('heat-')&&mode!=='hist1d'&&mode!=='hist3d';
 add('legendFlags',raw&&opt.points!==false,'Open marker: extrapolated axis');add('legendFlags',mode==='hist3d'&&opt.histMetric==='value','Amber edge: extrapolated height');add('legendErrors',raw&&opt.errorMode&&opt.errorMode!=='none','Error bars: available symmetric uncertainty');add('legendHighlights',!!opt.highlightNuclide,mode==='hist3d'?'Red edge: highlight':'Red ring: highlight');add('legendOverlays',!!opt.overlayKeys?.length&&opt.markersOn!==false,'Coloured outlines: enabled overlays');add('legendWalls',!!opt.wallPlanes?.length,'Walls: projected points or bin tops');if(opt.magicGuides){const s=[opt.magicN!==false?'Gold: N shell guides':'',opt.magicZ!==false?'Blue: Z shell guides':''].filter(Boolean).join(' · ');if(s)add('legendOverlays',true,s);}else if(opt.magicPoints)add('legendOverlays',true,'Gold: shell-reference outlines (* candidate; not an established closure)');
 add('legendFlags',explicitColour&&prep.points.some(isColourFlagged),'Amber outline: extrapolated colour value or uncertainty');
 add('legendMissing',explicitColour,'Grey: missing independent colour');
 add('legendQuantity',opt.legendQuantity===true,'Axes: '+labels.map((l,i)=>C.columnCaption(l,units[i])).join(' / ')+(explicitColour?' · Colour: '+(opt.colourLabel||'selected column'):''));}
 const symbolFont=Math.max(9,style.font-2),symbolLines=symbols.flatMap(s=>wrapText(s,w-24,symbolFont,Number.MAX_SAFE_INTEGER)),symbolReserve=0,symbolHeight=symbolLines.length?Math.ceil((symbolLines.length+1)*symbolFont*1.65+8):0;
 r.symbolLegendLines=symbolLines.length;r.symbolLegendDrawn=0;
 const drawSymbolLegend=()=>{r.symbolLegend=symbols.slice();if(!symbolLines.length)return;clipped=false;const legendBase=r.height;rect(0,legendBase,w,symbolHeight,bg);Object.assign(shapes.at(-1),{kind:'sceneBackground'});r.height=legendBase+symbolHeight;for(const [i,s] of symbolLines.entries()){const x=w/2,y=legendBase+symbolFont*(i+1)*1.65,ww=textWidth(s,symbolFont);add('text',{x,y,text:s,align:'center',size:symbolFont,fill:ink,kind:'symbolLegend',bounds:{x0:x-ww/2-1,x1:x+ww/2+1,y0:y-symbolFont*1.1,y1:y+symbolFont*.28}});r.symbolLegendDrawn++;}};
 const axisCaption=i=>String(opt.axisCaptions?.[i]||'').trim().slice(0,100)||labels[i];
 const unitLabel=i=>C.columnCaption(axisCaption(i),units[i])+(scales[i]!=='linear'?' · '+scales[i]:'');
 const legend=(domain,title,integer=false,mapping=null)=>{
  const meta=colourBarMeta(domain,title,integer,style.palette,opt.dark,mapping);if(!meta){drawSymbolLegend();return;}r.colourDomain=meta.domain;r.colourLabel=title;r.colourBar=meta;if(opt.legend===false){drawSymbolLegend();return;}clipped=false;
  const cw=Math.min(640,w*.84),x=(w-cw)/2,sz=Math.max(9,style.font-1),stagger=meta.mapping?.edges?.length>1&&meta.mapping.edges.length<=10&&cw/(meta.mapping.edges.length+1)<sz*5,dy=stagger?sz*1.5:0,y=h-symbolReserve-style.font*2.0-10-dy;
  for(const b of colourBarBands(meta)){rect(x+b.fraction*cw,y,b.width*cw+.5,8,b.colour);Object.assign(shapes.at(-1),{kind:'colourSwatch',classIndex:b.classIndex});}
  const ts=colourBarTicks(meta,w<450?4:6),order=meta.mapping&&meta.mapping.method!=='continuous'||ts.length<3?ts:[ts[0],ts.at(-1),...ts.slice(1,-1)];
  for(const t of order){const a=x+t.fraction*cw;line([a,y+8],[a,y+12],ink,.6);text(a,y+13+sz+(ts.indexOf(t)%2)*dy,t.label,'center',sz,ink,'colourTick',{integer,raw:t.raw});}
  const caption=barCaption(meta);
  const split=caption.lastIndexOf(' · '),ls=split>0&&textWidth(caption,sz)>w-18&&textWidth(caption.slice(0,split),sz)<=w-18&&textWidth(caption.slice(split+3),sz)<=w-18?[caption.slice(0,split),caption.slice(split+3)]:wrapText(caption,w-18,sz,2);ls.forEach((s,i)=>text(w/2,y-7-(ls.length-1-i)*sz*1.58,s,'center',sz,ink,'colourTitle'));drawSymbolLegend();
 };
 rect(0,0,w,h,bg);Object.assign(shapes.at(-1),{kind:'sceneBackground'});
 // Raw 2D scatter/line error bars must fit, including at the first and last
 // isotope. This is display padding only; data, filter and export values stay fixed.
 const rawPlot=!mode.startsWith('heat-')&&mode!=='hist1d'&&mode!=='hist3d',raw2D=rawPlot&&plane!=='3d',fitErrors=rawPlot&&opt.errorMode&&opt.errorMode!=='none';
 const refs=rawPlot?(opt.referenceLayers||[]).filter(l=>l.prep?.points?.length):[],refPoints=refs.flatMap(l=>l.prep.points);
 const domains=prep.domains.map((d,i)=>refPoints.length?C.extent([...prep.points,...refPoints].map(p=>p.v[i])):d?.slice()||null),hasNuclear=[...prep.points,...refPoints].some(p=>C.validNuclearIdentity(p.row)),observed=Array.from({length:3},()=>[Infinity,-Infinity]);
 const errorVertices=[];
 if(raw2D||fitErrors)for(const p of [...prep.points,...refPoints])for(let i=0;i<3;i++)includeBound(observed[i],p.v[i]);
 if(fitErrors&&domains.every(Boolean)){
  for(const i of (plane==='3d'?[0,1,2]:planeAxes(plane))){
   if(opt.errorMode==='z'&&i!==2)continue;
   for(const p of prep.points){
    if(opt.errorMode==='selected'&&p.row.id!==opt.selected)continue;
    const d=p.ds[i];if(d.s===null||d.s<=0)continue;
    const interval=[d.v-d.s,d.v+d.s].map(v=>C.transform(v,scales[i]));if(interval.every(finite))for(const x of interval){includeBound(domains[i],x);includeBound(observed[i],x);if(plane==='3d'){const vertex=p.v.slice();vertex[i]=x;errorVertices.push(vertex);}}
   }
  }
 }
 // Raw 2D endpoints and their uncertainty caps need visual breathing room.
 // The nuclear padding is strictly less than one lattice unit, preventing
 // spurious negative N/Z/A ticks. This never changes the filtered source.
 if(raw2D&&domains.every(Boolean))for(const i of planeAxes(plane)){
   const d=domains[i],nuclear=hasNuclear&&['N','Z','A'].includes(labels[i])&&scales[i]==='linear';
   const pad=(d[1]-d[0])*.035,delta=nuclear?Math.min(.45,pad):pad;
   domains[i]=[d[0]-delta,d[1]+delta];
 }
 // A constant zero physical coordinate has a synthetic extent of [-1,1]
 // in the generic numerical core. Do not expose a fictitious negative
 // neutron/proton/mass-number tick while retaining room for its marker.
 if(hasNuclear&&domains.every(Boolean))for(let i=0;i<3;i++)if(['N','Z','A'].includes(labels[i])&&scales[i]==='linear'&&prep.points.every(p=>p.raw[i]>=0))
   domains[i][0]=Math.max(-.45,domains[i][0]);
 if((!prep.points.length&&!refPoints.length)||domains.some(d=>!d)){text(w/2,h/2,opt.emptyText||'No complete points for these axes and filters');return r;}
 const pt=prep.points,axisPair=planeAxes(plane),histAxis=safe(opt.histAxis,0,2,2)|0,binN=safe(opt.bins,2,80,24)|0;
 const discrete=opt.integerAxes||labels.map(k=>C.plotIntegerColumn(k,k,hasNuclear));
 const independentColour=explicitColour,colourStat=opt.colourStatistic||'single',colourTitle=()=> (colourStat==='mean'?'Mean colour: ':'Single-record colour: ')+(opt.colourLabel||'Selected colour column');
 const mapFor=(values,domain)=>opt.colourOptions?C.colourMapping(values,opt.colourOptions,domain):null;
 const binOptions={mode:opt.binMode||'uniform',integer:discrete,scales,...(independentColour?{colourStatistic:colourStat,colourKey:opt.colourKey}:{})};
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
 const legendReserve=(opt.legend!==false?style.font*5.25+14:8)+symbolReserve;
 const frame={x:Math.max(8,pad),y:top+pad,w:Math.max(20,w-2*Math.max(8,pad)),h:Math.max(30,h-top-legendReserve-2*pad)};
 r.layout={frame,margin,headerBottom:top,legendReserve};
 const titlePos=opt.axisTitlePosition||'auto';
 const horizontalTitle=(caption,x0,x1,y,i)=>{if(titlePos==='hidden')return;wrapText(caption,Math.max(40,x1-x0),style.font,2).forEach((s,k)=>text(axisTitleAnchor(x0,x1,titlePos),y+k*style.font*1.4,s,titlePos==='start'?'left':titlePos==='end'?'right':'center',style.font,ink,'axisName',{axis:i}));};
 const verticalTitle=(caption,x,y0,y1,i)=>{if(titlePos==='hidden')return;const xx=titlePos==='auto'?x:x+8;const lines=wrapText(caption,Math.max(40,w-xx-12),style.font,2);const y=titlePos==='auto'?y1-style.font*.7:axisTitleAnchor(y0-style.font*1.6,y1+style.font*1.8,titlePos);lines.forEach((s,k)=>{for(const dy of [0,style.font*1.5,-style.font*1.5,style.font*3])if(text(xx,y+(titlePos==='auto'?-1:1)*k*style.font*1.4+dy,s,'left',style.font,ink,'axisName',{axis:i,halo:bg}))break;});};
 const tick=(x,y,t,align,i,size=style.font-1)=>opt.tickLabels!==false&&text(x,y,t.label,align,size,ink,'axisTick',{axis:i,integer:i==='count'||discrete[i]===true,raw:t.raw});
 const ticks=(d,i,count=5)=>{const scale=i==='count'?'linear':i==='height'?heightScale:scales[i];if(discrete[i]==='half'&&scale==='linear'){
   const first=Math.ceil(d[0]-.5)+.5,last=Math.floor(d[1]-.5)+.5;
   const out=[],step=Math.max(1,Math.ceil((last-first)/Math.max(1,count-1)));
   for(let x=first;x<=last&&out.length<=count;x+=step)out.push({raw:x,value:x,label:String(x)});
   return out;
 }return C.axisTicks(raw2D&&Number.isInteger(i)?measuredTickDomain(d,observed[i],scale):d,scale,i==='count'||!!discrete[i],count);};
 const binNote=(axes,arr)=>arr.some(b=>Object.values(b).some(v=>typeof v==='string'&&v.startsWith('integer-')))?' · Integer-aligned bins; actual widths and edges in bin table':' · Uniform bins in displayed axis coordinates';

 // R11.3: annotations are display-only and use exact row coordinates.
 // N/Z shell guides on N-A and Z-A follow A=N+Z, not constant A.
 const magicNumbers=[2,8,20,28,50,82,126],standardClosures={N:magicNumbers,Z:magicNumbers.slice(0,-1)},closures=globalThis.ZGShells?.shells||standardClosures;
 const shellToken=(axis,value)=>axis+'='+value+(standardClosures[axis].includes(value)?'':'*');
 const validNucleus=row=>Number.isSafeInteger(row.N)&&Number.isSafeInteger(row.Z)&&Number.isSafeInteger(row.A)&&row.N>=0&&row.Z>=0&&row.A===row.N+row.Z&&row.A>0;
 const physical2D=(i,j)=>hasNuclear&&discrete[i]&&discrete[j]&&scales[i]==='linear'&&scales[j]==='linear'&&['N','Z','A'].includes(labels[i])&&['N','Z','A'].includes(labels[j])&&labels[i]!==labels[j];
 const magicRow=p=>validNucleus(p.row)&&((opt.magicN!==false&&closures.N.includes(p.row.N))||(opt.magicZ!==false&&closures.Z.includes(p.row.Z)));
 const normNuclide=s=>String(s||'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,x=>String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x))).replace(/[^a-z0-9]/gi,'').toLowerCase();
 const tokens=s=>String(s||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean).slice(0,32);
 const matches=(row,list)=>tokens(list).some(x=>{if(x.startsWith('id:'))return row.id===x.slice(3);const m=/^(.*?)\[([^\]]+)\]$/.exec(x);return m?normNuclide(row.label)===normNuclide(m[1])&&String(row.state||'').toLowerCase()===m[2].toLowerCase():normNuclide(row.label)===normNuclide(x);});
 const highlightRow=p=>matches(p.row,opt.highlightNuclide);
 const hiddenLabel=row=>matches(row,opt.suppressNuclideLabels);
 const rowName=row=>String(row.label||row.id)+(row.state&&row.state!=='coordinate'?' ['+row.state+']':'')+(opt.showRowNotes&&row.annotation?' · '+String(row.annotation).slice(0,120):'');
 // Display switches never modify the row, the plotted datum, or its flags.
 const labelName=row=>opt.labelNames===false?'':rowName(row);
 const labelValue=(d,k)=>opt.labelValues===true&&d?C.compactUncertainty(d,opt.labelNotation||'plusminus',opt.labelSigma!==false,discrete[k])+(units[k]?' '+units[k]:''):'';
 const pointCaption=(row,d,k)=>[labelName(row),labelValue(d,k)].filter(Boolean).join(' · ');
 const inFrame=q=>{const f=r.layout.frame;return q.x>=f.x&&q.x<=f.x+f.w&&q.y>=f.y&&q.y<=f.y+f.h;};
 const guideColour=opt.dark?'#fbbf24':'#946200',shellColours={N:guideColour,Z:opt.dark?'#93c5fd':'#205aa7'},pendingGuideLabels=[],physicalMagic={N:new Set(),Z:new Set()};
 r.magicGuideCountByAxis={N:0,Z:0};r.magicLabelsByAxis={N:[],Z:[]};r.magicInlineLabelsByAxis={N:0,Z:0};
 const shellLine=(u,v,colour,kind,meta)=>{const len=Math.hypot(u.x-v.x,u.y-v.y);if(len<1e-8)return;
 const m=kind==='magicGuideLine'&&['solid','dashed','double'].includes(opt.magicGuideStyle)?opt.magicGuideStyle:'dashed',width=kind==='magicGuideLine'?safe(opt.magicGuideWidth,.4,2.5,.75):.85,alpha=kind==='magicGuideLine'?safe(opt.magicGuideOpacity,.15,1,.70):.67;
 const emit=(a,b)=>{line(a,b,colour,width,alpha);Object.assign(shapes.at(-1),{kind,...meta,guideStyle:m});};
 if(m==='solid'){emit([u.x,u.y],[v.x,v.y]);return;}
 if(m==='double'){const dx=-(v.y-u.y)/len*.9,dy=(v.x-u.x)/len*.9;for(const sign of [-1,1])emit([u.x+sign*dx,u.y+sign*dy],[v.x+sign*dx,v.y+sign*dy]);return;}
 const seg=Math.max(1,Math.ceil(len/9));for(let k=0;k<seg;k+=2){const f=k/seg,g=Math.min(1,(k+1)/seg);emit([u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f],[u.x+(v.x-u.x)*g,u.y+(v.y-u.y)*g]);}
 };
 const guide2D=(i,j,d0,d1,project,meta={})=>{
  if(!physical2D(i,j))return;
  const names=[labels[i],labels[j]],was=clipped;clipped=true;
  const coef=name=>names.includes(name)?names.map(x=>+(x===name)):name==='A'?[1,1]:names.map(x=>x==='A'?1:-1);
  const draw=(a,b,m,caption,colour,kind,name)=>{
   const hits=[],addHit=(x,y)=>{if(x>=d0[0]-1e-8&&x<=d0[1]+1e-8&&y>=d1[0]-1e-8&&y<=d1[1]+1e-8&&!hits.some(q=>Math.hypot(q[0]-x,q[1]-y)<1e-8))hits.push([x,y]);};
   if(b)for(const x of d0)addHit(x,(m-a*x)/b);
   if(a)for(const y of d1)addHit((m-b*y)/a,y);
   if(hits.length!==2)return;
   if(kind==='magic')physicalMagic[name].add(m);
   const [u,v]=hits.map(q=>project(q[0],q[1]));if(Math.hypot(u.x-v.x,u.y-v.y)<1e-8)return;
   shellLine(u,v,colour,kind==='magic'?'magicGuideLine':'referenceGuideLine',{nuclearAxis:name,magic:kind==='magic'?m:undefined,reference:kind==='magic'?undefined:caption,coefficients:[a,b],value:m,...meta,physicalEndpoints:hits.map(p=>p.slice())});
   if(kind==='magic'){r.magicGuideCount++;r.magicGuideCountByAxis[name]++;}else r.referenceGuideCount++;
   if(opt.magicGuideLabels!==false){const q=project((hits[0][0]+hits[1][0])/2,(hits[0][1]+hits[1][1])/2);if(inFrame(q)||meta.floorBaseline!==undefined||meta.floorAxis!==undefined)pendingGuideLabels.push({q,name,m,caption,colour,kind,ends:[u,v]});}
  };
  if(opt.magicGuides)for(const name of ['N','Z']){
   if(name==='N'&&opt.magicN===false||name==='Z'&&opt.magicZ===false)continue;
   const [a,b]=coef(name);for(const m of closures[name])draw(a,b,m,shellToken(name,m),shellColours[name],'magic',name);
  }
  const N=coef('N'),Z=coef('Z'),delta=N.map((v,k)=>v-Z[k]),refColour=opt.dark?'#67e8f9':'#087b8c';
  if(opt.referenceNZ===true)draw(...delta,0,'N=Z',refColour,'reference','N-Z');
  if(opt.deltaGuide===true&&finite(opt.deltaNZ)&&!(opt.referenceNZ&&opt.deltaNZ===0))draw(...delta,opt.deltaNZ,'N−Z='+opt.deltaNZ,refColour,'reference','N-Z');
  if(['N','Z','A'].includes(opt.chainGuide)&&finite(opt.chainNumber))draw(...coef(opt.chainGuide),opt.chainNumber,opt.chainGuide+'='+opt.chainNumber,opt.dark?'#c4b5fd':'#6d28d9','reference',opt.chainGuide);
  clipped=was;
 };
 // The 3D floor can be occluded or edge-on. Try both line ends, alternate
 // N/Z placement, and append an uncropped, axis-specific key outside geometry.
 const place3DGuideLabels=()=>{
  if(opt.magicGuideLabels===false)return;
  clipped=false;
  const by={N:[],Z:[],reference:[]};
  for(const g of pendingGuideLabels)by[g.kind==='magic'?g.name:'reference'].push(g);
  const ordered=[];for(let i=0;i<Math.max(by.N.length,by.Z.length);i++){if(by.N[i])ordered.push(by.N[i]);if(by.Z[i])ordered.push(by.Z[i]);}ordered.push(...by.reference);
  for(const {q,name,m,caption,colour,kind,ends} of ordered){
   const f=r.layout.frame,sz=Math.max(9,style.font-2);
   const endpoint=(ends||[]).slice().sort((a,b)=>b.y-a.y||a.x-b.x);
   const candidates=[...endpoint.flatMap(p=>[[p.x,p.y+sz+6],[p.x-14,p.y-7],[p.x+14,p.y-7]]),[q.x,q.y-6],[q.x,q.y+17],[q.x-22,q.y-20],[q.x+22,q.y+30]];
   for(const [x,y] of candidates){
    if(y<f.y+sz||y>f.y+f.h+sz)continue;
    if(text(x,y,caption,'center',sz,colour,kind==='magic'?'magicGuide':'referenceGuide',{halo:bg,nuclearAxis:name,magic:kind==='magic'?m:undefined})){if(kind==='magic')r.magicInlineLabelsByAxis[name]++;break;}
   }
  }
 };
 const append3DMagicKey=()=>{
  if(!opt.magicGuides||opt.magicGuideLabels===false)return;
  const activeAxes=['N','Z'].filter(a=>opt['magic'+a]!==false&&physicalMagic[a].size);
  if(!activeAxes.length)return;
  clipped=false;const base=r.height,sz=Math.max(11,style.font-1),gap=sz*1.65;
  const rows=[];
  for(const axis of activeAxes){
   const values=[...physicalMagic[axis]].sort((a,b)=>a-b);r.magicLabelsByAxis[axis]=values.slice();
   // Full caption and values remain visible even if the corresponding floor
   // lines are foreshortened. No angle-dependent collision suppression here.
   const caption=values.some(value=>!standardClosures[axis].includes(value))?axis+' shell references (* candidate hypothesis)':axis==='N'?(opt.magicNCaption||'N magic numbers'):(opt.magicZCaption||'Z magic numbers');
   wrapText(caption+':',w-44,sz,Number.MAX_SAFE_INTEGER).forEach((part,i)=>rows.push({axis,text:part,heading:true,first:i===0}));
   const max=w-38;let row=[],used=0;
   for(const value of values){const token=shellToken(axis,value),tw=textWidth(token,sz)+14;if(row.length&&used+tw>max){rows.push({axis,tokens:row});row=[];used=0;}row.push({token,value});used+=tw;}
   if(row.length)rows.push({axis,tokens:row});
  }
  const height=Math.ceil(12+rows.length*gap+6);rect(0,base,w,height,bg);Object.assign(shapes.at(-1),{kind:'sceneBackground'});r.height=base+height;
  let y=base+sz+7;
  for(const row of rows){
   const axis=row.axis,colour=shellColours[axis];
   if(row.heading){if(row.first)line([12,y-sz*.35],[26,y-sz*.35],colour,2,1);add('text',{x:33,y,text:row.text,size:sz,align:'left',fill:colour,kind:'magicKeyHeading',nuclearAxis:axis,bounds:{x0:32,x1:33+textWidth(row.text,sz),y0:y-sz*1.1,y1:y+sz*.28}});}
   else{let x=18;for(const {token,value} of row.tokens){const tw=textWidth(token,sz);add('text',{x,y,text:token,size:sz,align:'left',fill:colour,kind:'magicKeyLabel',nuclearAxis:axis,magic:value,bounds:{x0:x,x1:x+tw,y0:y-sz*1.1,y1:y+sz*.28}});x+=tw+14;}}
   y+=gap;
  }
 };
 const annotation2D=(candidates,i,j,k,heat=false)=>{
  const was=clipped;clipped=true;const labelsToPlace=[],eligible=physical2D(i,j);
  const ring=(q,radius,colour,kind,row,opacity=1)=>{
   circle(q.x,q.y,radius,'none',bg,Math.min(1.7,radius*.65),opacity);circle(q.x,q.y,radius,'none',colour,Math.min(1.15,radius*.45),opacity);Object.assign(shapes.at(-1),{kind,rowId:row.id});
  };
  for(const q of candidates){
   if(!inFrame(q))continue;const p=q.point,row=p.row,selected=opt.selected===row.id,highlight=highlightRow(p),magic=eligible&&opt.markersOn!==false&&opt.magicPoints===true&&magicRow(p),marked=opt.markersOn===false||heat&&opt.heatOverlay!==true?[]:(opt.overlayKeys||[]).filter(key=>row.overlays?.includes(key));
   const radius=Math.max(.5,q.radius||style.size),increment=Math.min(1.25,Math.max(.25,radius*.25));
   marked.forEach((key,n)=>{r.overlayMarks++;if(key==='magic'&&magic)return;ring(q,radius+increment*Math.min(2,n+1)*safe(opt.overlayScale,.3,2,1),overlayColours[key]||ink,'overlayMark',row,safe(opt.overlayOpacity,.1,1,.75));});
   if(magic){if(opt.magicPointStyle==='double')ring(q,radius+increment,guideColour,'magicMarkOuter',row);ring(q,radius,guideColour,'magicMark',row);Object.assign(shapes.at(-1),{magicN:opt.magicN!==false&&closures.N.includes(row.N),magicZ:opt.magicZ!==false&&closures.Z.includes(row.Z),combinedOverlay:marked.includes('magic')});r.magicMarks++;}
   if(highlight){ring(q,radius+Math.min(2,radius*.5+.5),'#dc2626','highlightMark',row);r.highlightMarks++;}
   if(selected)ring(q,radius+Math.min(3,radius*.75+1),'#e5484d','selectedMark',row);
   const priority=selected&&opt.labelsVisible!==false?0:highlight&&opt.highlightLabel!==false?1:opt.nuclideLabels===true&&(heat||opt.points!==false||magic||marked.length)?(magic||marked.length?2:3):99;
   if(opt.pointLabelsEnabled!==false&&priority<99&&!hiddenLabel(row))labelsToPlace.push({...q,priority,radius,row});
  }
  // Selection and the explicit highlight get first choice. Limit general labels,
  // keep row/state identity, and never label an aggregate as a source value.
  labelsToPlace.sort((a,b)=>a.priority-b.priority||a.x-b.x||a.y-b.y||String(a.row.id).localeCompare(String(b.row.id)));
  // The actual lattice can be a narrow strip in a square-aspect N-A/Z-A
  // heatmap. Permit annotations in its surrounding whitespace, not in the
  // title or colour-bar band. Original point coordinates remain unchanged.
  const f={x:Math.max(8,pad),y:top+pad,w:w-2*Math.max(8,pad),h:Math.max(20,h-top-legendReserve-2*pad)},requested=Math.floor(safe(opt.labelBudget,1,80,24)),compactMobile=opt.autoLabelDensity===true&&w<480,budget=opt.autoLabelDensity?Math.min(requested,compactMobile?2:Math.max(3,Math.floor((w-140)/42*Math.max(.7,h/560)*12/style.font))):requested;r.ordinaryLabelBudget=budget;r.layout.annotationBounds=f;
  let ordinary=0,important=0,guidesPlaced=false;
  const guideLabels=()=>{
   if(guidesPlaced)return;guidesPlaced=true;
   for(const {q,name,m,caption,colour,kind,ends} of pendingGuideLabels){
    // Put labels near the guide ends first, rather than across the dense
    // middle of the nuclear lattice. Reserve the highlight before guides.
    const candidates=[...(ends||[]).flatMap(p=>[[p.x,p.y-7],[p.x,p.y+17],[p.x-18,p.y-7],[p.x+18,p.y-7]]),...[-3,-17,13,27].map(dy=>[q.x,q.y+dy])];
    for(const [x,y] of candidates){
     if(y<f.y+12||y>f.y+f.h-5)continue;
     if(text(x,y,caption,'center',Math.max(9,style.font-2),colour,kind==='magic'?'magicGuide':'referenceGuide',{halo:bg,nuclearAxis:name,magic:kind==='magic'?m:undefined}))break;
    }
   }
  };
  for(const q of labelsToPlace){
   if(q.priority>=2)guideLabels();
   if(q.priority<2?important>=8:ordinary>=budget)continue;
   const name=labelName(q.row),value=labelValue(q.point.ds[k],k),caption=pointCaption(q.row,q.point.ds[k],k),sz=Math.max(9,style.font-1),gap=q.radius+5;
   const variants=compactMobile&&q.priority>=2&&name?[{caption:name,withValue:false}]:[...(caption?[{caption,withValue:!!value}]:[]),...(value&&name?[{caption:name,withValue:false}]:[])];
   let placed=false;
   for(const {caption,withValue} of variants){
    if(placed)break;
    const ww=textWidth(caption,sz);
    // Important labels get additional positions; ordinary labels are kept
    // near the point. A small leader line identifies any displaced record.
    const offsets=q.priority<2?[gap,gap+16,gap+32,gap+55,gap+85]:[gap,gap+10];
    // First try positions clear of the axis numbers (left and bottom); fall back if none fits.
    const plot=r.layout.frame,axes=heat?{x0:plot.x,x1:plot.x+plot.w,y1:plot.y+plot.h}:r.layout.projectedBounds;
    for(const strict of axes&&axes.x1-axes.x0>=200?[true,false]:[false])
    for(const g of offsets){
     if(placed)break;
     const offsets0=[[g,-g,'left'],[-g,-g,'right'],[g,g+sz,'left'],[-g,g+sz,'right'],[0,-g-4,'center'],[0,g+sz+4,'center'],[g,0,'left'],[-g,0,'right']],lx=safe(opt.labelOffsetX,-120,120,0),ly=safe(opt.labelOffsetY,-120,120,0);
     for(const [dx,dy,align] of lx||ly?[...offsets0.map(([a,b,c])=>[a+lx,b+ly,c]),...offsets0]:offsets0){
      const x=q.x+dx,y=q.y+dy,xl=x-(align==='left'?0:align==='right'?ww:ww/2),xr=xl+ww;
      if(xl<f.x+2||xr>f.x+f.w-2||y-sz*1.1<f.y||y+sz*.28>f.y+f.h)continue;
      if(strict&&(xl<axes.x0+2||y+sz*.28>axes.y1))continue;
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
   bins.forEach((b,i)=>{const a=px(b.lo),bb=px(b.hi);rect(a+.5,py(b.count),Math.max(0,bb-a-1),y0-py(b.count),C.color(b.count,[0,max],style.palette));if(b.count)r.picks.push({x:(a+bb)/2,y:py(b.count),bin:r.bins[i],sourceRow:b.count===1?pt[b.single_point_index]?.row:null});});
   if(opt.axes!==false){for(const t of ticks(d,histAxis,w<500?4:6))tick(px(t.value),y0+style.font*1.5,t,'center',histAxis);
    for(const t of ticks([0,max],'count',5)){if(opt.grid!==false)line([x0,py(t.value)],[x1,py(t.value)],grid,1,.55);tick(x0-8,py(t.value)+style.font*.3,t,'right','count');}
    line([x0,y0],[x1,y0],ink);line([x0,y0],[x0,y1],ink);
    horizontalTitle(unitLabel(histAxis),x0,x1,y0+style.font*3,histAxis);
    verticalTitle(opt.countLabel||'Count',x0,y0,y1,'count');}
   legend([0,max],opt.countLabel||'Count',true);r.rendered=bins.filter(b=>b.count).length;r.note='Histogram of complete filtered XYZ rows'+binNote([histAxis],bins);return r;
  }
  const [i,j]=axisPair,k=[0,1,2].find(x=>x!==i&&x!==j),bx=C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}),by=C.binAxis(pt,domains[j],binN,j,{mode:binOptions.mode,integer:discrete[j],scale:scales[j]}),d0=bx.domain,d1=by.domain,bins=C.bins2D(pt,domains,binN,binN,[i,j],opt.weightKey||'',binOptions),metric=({'heat-value':'value','heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std','heat-sum':'sum'})[mode]||'count',cv=b=>independentColour?b.colour_value:b[metric],cd=independentColour?C.extent(bins.map(cv)):metric==='count'?[0,Math.max(1,...bins.map(b=>b.count))]:C.extent(bins.map(cv)),map=mapFor(bins.map(cv),cd),cellColour=b=>map?C.mappedColor(cv(b),map,style.palette):C.color(cv(b),cd,style.palette);
  r.bins=bins.map(b=>({...b,bin_id:b.i+','+b.j,colour_hex:cellColour(b),colour_mapping_value:finite(cv(b))?cv(b):null,...(independentColour?{colour_label:opt.colourLabel||'Selected colour column'}:{}),x0Raw:C.inverse(b.x0,scales[i]),x1Raw:C.inverse(b.x1,scales[i]),y0Raw:C.inverse(b.y0,scales[j]),y1Raw:C.inverse(b.y1,scales[j])}));
  const equal=equalNuclearAxes(domains,[i,j],discrete,scales,opt.equalNuclear===true);
  if(equal.length===2){const f=equalAspectFrame({x:x0,y:y1,w:x1-x0,h:y0-y1},d0,d1);x0=f.x;y1=f.y;x1=f.x+f.w;y0=f.y+f.h;r.layout.frame=f;}
  r.layout.equalNuclear=equal.length===2;r.layout.unitPixels=[(x1-x0)/(d0[1]-d0[0]),(y0-y1)/(d1[1]-d1[0])];
  const px=x=>x0+C.normalize(x,d0)*(x1-x0),py=y=>y0-C.normalize(y,d1)*(y0-y1);
  r.colourFlagged=bins.filter(isBinColourFlagged).length;r.colourMissing=independentColour?bins.filter(b=>!finite(b.colour_value)).length:0;
  bins.forEach((b,n)=>{const flagged=isBinColourFlagged(b);const dx=px(b.x1)-px(b.x0),dy=py(b.y0)-py(b.y1),edge=Math.min(dx,dy),stroke=flagged?Math.min(1.2,edge*.22):0,inset=(stroke+Math.min(.6,edge*.1))/2;
   rect(px(b.x0)+inset,py(b.y1)+inset,dx-2*inset,dy-2*inset,cellColour(b),flagged?colourWarning:'none',stroke);Object.assign(shapes.at(-1),{kind:'heatCell',binId:b.i+','+b.j,colourExtrapolated:flagged,colourValue:cv(b)});r.picks.push({x:(px(b.x0)+px(b.x1))/2,y:(py(b.y0)+py(b.y1))/2,bin:r.bins[n],sourceRow:b.count===1?pt[b.single_point_index]?.row:null});});
  if(opt.axes!==false){for(const t of ticks(d0,i,w<500?4:6))tick(px(t.value),y0+style.font*1.5,t,'center',i);
   for(const t of ticks(d1,j,5))tick(x0-8,py(t.value)+style.font*.3,t,'right',j);
   rect(x0,y1,x1-x0,y0-y1,'none',ink);
   horizontalTitle(unitLabel(i),x0,x1,y0+style.font*3,i);
   verticalTitle(unitLabel(j),x0,y0,y1,j);}
  // A binned cell is not a nuclide. Optional overlays are exact row coordinates, drawn as rings, not aggregated values.
  guide2D(i,j,d0,d1,(x,y)=>({x:px(x),y:py(y)}));
  annotation2D(pt.map(p=>({x:px(p.v[i]),y:py(p.v[j]),point:p,radius:Math.max(.5,Math.min(3,style.size,(x1-x0)/(2*bx.count),(y0-y1)/(2*by.count)))})),i,j,k,true);
  legend(cd,independentColour?colourTitle():metric!=='count'?({value:'Single cell value',weightedMean:'Weighted mean',mean:opt.meanLabel||'Mean',median:'Median',min:'Minimum',max:'Maximum',std:'Sample standard deviation',sum:'Sum'}[metric])+' '+C.columnCaption(labels[k],units[k]):opt.countLabel||'Count',!independentColour&&metric==='count',map);r.rendered=bins.length;r.note='Occupied bins only; absent bins are not zero-valued measurements'+binNote([i,j],bins)+(metric==='weightedMean'?' · Positive finite weights only; no inferred aggregate uncertainty; grey bins have no valid weights':'');return r;
 }
 const histogram=isH3,hb=hBins,dom=histogram?[0,1].map(i=>C.binAxis(pt,domains[i],binN,i,{mode:binOptions.mode,integer:discrete[i],scale:scales[i]}).domain).concat([heightInfo.domain]):domains,showPlane=histogram?'3d':plane;
 const walls=showPlane==='3d'?C.enabledPlanes(opt.wallPlanes):[];
 const offsetFor=q=>safe(opt.wallOffsets?.[q],0,.25,safe(opt.wallOffset,0,.25,0)),opacityFor=q=>safe(opt.wallOpacities?.[q],.05,1,safe(opt.wallOpacity,.05,1,.38));
 const fitDom=dom.map(d=>d.slice());for(const q of walls){const axis={xy:2,xz:1,yz:0}[q];fitDom[axis][0]=C.wallPosition(dom,q,offsetFor(q));r.wallPositions[q]={normal:axis,value:fitDom[axis][0],offset:offsetFor(q),opacity:opacityFor(q)};}
 const equalAxes=equalNuclearAxes(dom,histogram?[0,1]:showPlane==='3d'?[0,1,2]:planeAxes(showPlane),discrete,scales,opt.equalNuclear===true);
 const displayDom=equalDisplayDomains(fitDom,equalAxes);r.layout.equalNuclear=equalAxes.length>=2;r.layout.equalAxes=equalAxes;r.layout.displayDomains=displayDom;
 const is3=showPlane==='3d',axisN=is3?[0,1,2]:planeAxes(showPlane),low=dom.map(d=>d[0]),high=dom.map(d=>d[1]),displayCamera={...camera,zAspect:safe(opt.zAspect,.35,2.5,1)},axes3=is3?exteriorAxes(dom,displayDom,displayCamera):[];
 const foreground=[],wallFront=[],errorFront=[],errorMarkers=[];const front=fn=>{const k=shapes.length;fn();for(const shape of shapes.splice(k))foreground.push(shape);};const finishAxes=()=>{const annotations=[];for(let i=shapes.length-1;i>=0;i--)if(shapes[i].type==='text'&&['highlight','selectedPointLabel'].includes(shapes[i].kind))annotations.unshift(...shapes.splice(i,1));for(const layer of [wallFront,foreground.filter(a=>a.type!=='text'),errorFront,errorMarkers,foreground.filter(a=>a.type==='text'),annotations])for(const shape of layer)shapes.push(shape);for(const layer of [wallFront,foreground,errorFront,errorMarkers])layer.length=0;};
 const left=opt.axes===false?5:style.font*(is3?3.9:3.8),right=opt.axes===false?5:style.font*(is3?3.9:1.5),upper=opt.axes===false?5:style.font*(is3?1.2:1.65),bottom=opt.axes===false?5:style.font*(is3?1.4:2.9);
 const inner={x:frame.x+left,y:frame.y+upper,w:Math.max(12,frame.w-left-right),h:Math.max(12,frame.h-upper-bottom)};
 // Fit actual occupied geometry and meaningful axis endpoints, not unoccupied upper cube corners.
 let fitVertices=null;
 if(is3&&!walls.length){
  fitVertices=[];
  if(opt.axes!==false)for(const a of axes3)fitVertices.push(a.a,a.b);
  if(histogram){
   for(const a of dom[0])for(const b of dom[1])fitVertices.push([a,b,heightInfo.baseline]);
   for(const b of hb){const v=C.transform(b[metric],heightScale);if(!finite(v))continue;for(const x of [b.x0,b.x1])for(const y of [b.y0,b.y1])fitVertices.push([x,y,v]);}
  }else{for(const p of [...pt,...refPoints])fitVertices.push(p.v);for(const v of errorVertices)fitVertices.push(v);}
  if(!fitVertices.length)fitVertices=null;
 }
 const P=fittedProjection(displayDom,displayCamera,inner,showPlane,fitDom,!is3&&equalAxes.length<2,fitVertices),p2=v=>coords(P(v));
 function* fittedCorners(){if(fitVertices){for(const v of fitVertices)yield P(v);}else for(const a of fitDom[0])for(const b of fitDom[1])for(const c of fitDom[2])yield P([a,b,c]);}
 const bounds=projectedExtrema(fittedCorners());
 r.layout.inner=inner;r.layout.fitBasis=fitVertices?'occupied geometry and axes':'physical domain';r.layout.projectedBounds=bounds;r.layout.fitFraction={x:(bounds.x1-bounds.x0)/inner.w,y:(bounds.y1-bounds.y0)/inner.h};
 const label=i=>histogram&&i===2?heightAxisLabel:unitLabel(i);
 const overlayPalette=overlayColours;
 clipped=true;
 if(opt.axes!==false&&!is3){
  const [i,j]=axisN,a=P(low),b=low.slice();b[i]=high[i];const c=low.slice();c[j]=high[j];const px=P(b),py=P(c);
  line(coords(a),coords(px),ink,style.line);line(coords(a),coords(py),ink,style.line);
  for(const t of ticks(dom[i],i,w<500?4:6)){const v=low.slice();v[i]=t.value;const q=P(v),g=v.slice();g[j]=high[j];if(opt.grid!==false)line(coords(q),p2(g),grid,.7,.5);if(q.x>=frame.x&&q.x<=frame.x+frame.w){line(coords(q),[q.x,q.y+4],ink,.8);tick(q.x,q.y+style.font+5,t,'center',i);}}
  for(const t of ticks(dom[j],j,6)){const v=low.slice();v[j]=t.value;const q=P(v),g=v.slice();g[i]=high[i];if(opt.grid!==false)line(coords(q),p2(g),grid,.7,.5);if(q.y>=frame.y&&q.y<=frame.y+frame.h){line(coords(q),[q.x-4,q.y],ink,.8);tick(q.x-7,q.y+style.font*.28,t,'right',j);}}
  horizontalTitle(label(i),a.x,px.x,a.y+style.font*2.5,i);
  verticalTitle(label(j),a.x,a.y,py.y,j);
 }
 if(!is3){const [i,j]=axisN;guide2D(i,j,dom[i],dom[j],(x,y)=>{const v=low.slice();v[i]=x;v[j]=y;return P(v);});}
 if(opt.axes!==false&&is3){
  const centre=P([(low[0]+high[0])/2,(low[1]+high[1])/2,low[2]]);
  const projected=axes3.map(edge=>{const a=P(edge.a),b=P(edge.b),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;let nx=-uy,ny=ux;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(nx*(centre.x-mx)+ny*(centre.y-my)>0){nx=-nx;ny=-ny;}if(edge.i===2&&nx>0){nx=-nx;ny=-ny;}return {...edge,pa:a,pb:b,ux,uy,nx,ny,mx,my};});
  r.layout.exteriorAxes=axes3.map(({i,a,b})=>({axis:i,start:a,end:b}));
  // Reserve all three axis names before tick labels and draw them in a
  // foreground layer, so opaque columns cannot hide a coordinate name.
  for(const e of projected)front(()=>{
   line(coords(e.pa),coords(e.pb),ink,Math.max(.9,style.line));Object.assign(shapes.at(-1),{kind:'exteriorAxisLine',axis:e.i});
   const size=Math.max(9,style.font-1),align=e.nx>.45?'left':e.nx<-.45?'right':'center';
   const tries=e.i===2?[[e.pb.x+e.nx*10,e.pb.y-8],[e.mx+e.nx*18,e.my],[e.pb.x+e.nx*24,e.pb.y+size]]:[[e.pb.x+e.ux*12+e.nx*11,e.pb.y+e.uy*12+e.ny*11+3],[e.mx+e.nx*28,e.my+e.ny*28+3],[e.pa.x+e.nx*18-e.ux*10,e.pa.y+e.ny*18-e.uy*10+3]];
   if(titlePos!=='hidden'){const f=titlePos==='start'?0:titlePos==='middle'?.5:1;const x=e.pa.x+(e.pb.x-e.pa.x)*f,y=e.pa.y+(e.pb.y-e.pa.y)*f;const positions=titlePos==='auto'?tries:[28,40,52].map(d=>[x+e.nx*d,y+e.ny*d+3]);for(const [x,y] of positions){if(text(x,y,label(e.i),align,size,ink,'axisName',{axis:e.i,halo:bg}))break;}}
  });
  for(const e of projected){
   const i=e.i,axis=histogram&&i===2?(metric==='count'&&heightScale==='linear'?'count':'height'):i;
   for(const t of ticks(dom[i],axis,i===2?8:w<500?5:7)){
    const v=e.a.slice();v[i]=t.value;const q=P(v);
    if(opt.grid!==false)for(const j of axisN.filter(j=>j!==i)){if(i<2&&j===2)continue;const z=v.slice();z[j]=v[j]===high[j]?low[j]:high[j];line(p2(v),p2(z),grid,.7,.42);}
    if(q.x<frame.x||q.x>frame.x+frame.w||q.y<frame.y||q.y>frame.y+frame.h)continue;
    front(()=>{line([q.x,q.y],[q.x+e.nx*5,q.y+e.ny*5],ink,.8);if(tick(q.x+e.nx*12,q.y+e.ny*12+3,t,e.nx>.45?'left':e.nx<-.45?'right':'center',axis,Math.max(9,style.font-2)))shapes.at(-1).halo=bg;});
   }
  }
 }

 // Wall layers are projections of displayed points, or of defined histogram
 // bin tops. A count/mean column is not an individual nuclear measurement.
 const lineOptions=(group,mode)=>({group,lineMode:mode,selectedGroups:opt.selectedGroups,connectGaps:opt.adjacent===false});
 const seriesPalette=['#2563eb','#059669','#d97706','#9333ea','#dc2626','#0891b2','#be185d','#4d7c0f','#6366f1','#a16207'];
 const groupColour=(p,group=opt.group||'Z')=>{const g=C.projectionGroup(p,group);if(g===null)return '#9ca3af';let h=2166136261;for(const c of String(g))h=Math.imul(h^c.charCodeAt(0),16777619);return seriesPalette[(h>>>0)%seriesPalette.length];};
 const drawConnection=(a,b,project,colour,width,alpha,gap,kind,extra={})=>{
   const u=coords(project(a.v)),v=coords(project(b.v)),len=Math.hypot(v[0]-u[0],v[1]-u[1]);
   if(gap){const n=Math.max(2,Math.ceil(len/8));for(let i=0;i<n;i+=2){const f=i/n,g=Math.min(1,(i+1)/n);line(u.map((x,j)=>x+(v[j]-x)*f),u.map((x,j)=>x+(v[j]-x)*g),colour,width,alpha);Object.assign(shapes.at(-1),{kind,gap:true,...extra});}}
   else{line(u,v,colour,width,alpha);Object.assign(shapes.at(-1),{kind,gap:false,...extra});}
 };
 const drawWalls=entries=>{
  for(const q of walls){
   const start=shapes.length,ii=planeAxes(q),a=low.slice(),b=low.slice(),c=low.slice(),d=low.slice(),offset=offsetFor(q),alpha=opacityFor(q),size=Math.max(1,style.size*.48)*safe(opt.wallMarkerSize?.[q],.5,5,1),weight=safe(opt.wallLineWidth?.[q],.2,3,.8),glyph=opt.wallMarkerShape?.[q]||'circle',above=!!opt.wallForeground?.[q];
   Object.assign(r.wallPositions[q],{markerRadius:size,lineWidth:weight,markerShape:glyph,foreground:above});
   b[ii[0]]=high[ii[0]];c[ii[0]]=high[ii[0]];c[ii[1]]=high[ii[1]];d[ii[1]]=high[ii[1]];
   const project=v=>P(C.projectToPlane(v,dom,q,offset));
   poly([a,b,c,d].map(v=>coords(project(v))),'none',grid,weight,.65);
   Object.assign(shapes.at(-1),{kind:'wallFrame',wall:q});
   if(!histogram){const mode=opt.wallConnect?.[q]||'inherit',effective=mode==='inherit'?(opt.lineMode||'none'):mode,group=opt.wallGroup?.[q]||'inherit';
    for(const e of C.projectionSegments(entries.filter(p=>p.row),lineOptions(group==='inherit'?(opt.group||'Z'):group,effective)))drawConnection(e.a,e.b,project,opt.groupColour===true?groupColour(e.a,group==='inherit'?(opt.group||'Z'):group):e.a.colour,weight,alpha,e.gap,'wallChainLine',{wall:q});}
   for(const entry of entries){const xy=project(entry.v);
    if(opt.wallPoints!==false){const x=xy.x,y=xy.y,stroke=entry.colourExtrapolated?colourWarning:opt.wallMarkerOutline?.[q]?bg:'none';if(glyph==='square')rect(x-size,y-size,size*2,size*2,entry.colour,stroke,weight,alpha);else if(glyph==='diamond')poly([[x,y-size],[x+size,y],[x,y+size],[x-size,y]],entry.colour,stroke,weight,alpha);else if(glyph==='triangle')poly([[x,y-size*1.25],[x+size,y+size],[x-size,y+size]],entry.colour,stroke,weight,alpha);else circle(x,y,size,entry.colour,stroke,weight,alpha);Object.assign(shapes.at(-1),{kind:'wallPoint',wall:q,markerRadius:size,colourExtrapolated:!!entry.colourExtrapolated,...(entry.binId?{binId:entry.binId}:{})});r.projectedPoints++;r.projectedPointsByPlane[q]++;}
    if(opt.wallOverlays!==false&&(!Array.isArray(opt.wallOverlayPlanes)||opt.wallOverlayPlanes.includes(q)))(opt.overlayKeys||[]).filter(k=>entry.row?.overlays?.includes(k)).forEach((k,i)=>{circle(xy.x,xy.y,size+Math.min(1,Math.max(.2,size*.25))*Math.min(2,i+1)*safe(opt.overlayScale,.3,2,1),'none',overlayPalette[k]||ink,Math.max(.5,weight),safe(opt.overlayOpacity,.1,1,.75)*alpha);r.wallMarks++;r.wallMarksByPlane[q]++;});
   }
   if(above)for(const shape of shapes.splice(start))wallFront.push(shape);
   if(opt.wallLabels===true&&opt.wallLabelVisible?.[q]!==false){const at=project(c),caption=ii.map(i=>histogram&&i===2?heightAxisLabel:axisCaption(i)).join(' / '),lx=safe(opt.wallLabelX?.[q],-120,120,0),ly=safe(opt.wallLabelY?.[q],-120,120,0);front(()=>{for(const [dx,dy] of [[lx,ly-8],[lx,ly+16],[0,-8]])if(text(at.x+dx,at.y+dy,caption,'center',Math.max(9,style.font-1),ink,'wallLabel',{halo:bg,wall:q}))break;});}
   r.note+=(r.note?' · ':'')+q.toUpperCase()+' wall projection ('+(histogram?'defined bin tops':'source rows')+')';
  }
 };
 if(histogram){
  // Resolve single cells by the exact point occurrence, not a possibly reused measurement ID.
  const cv=b=>independentColour?b.colour_value:b[metric],cd=independentColour?C.extent(hb.map(cv)):heightInfo.colourDomain,map=mapFor(hb.map(cv),cd),barColour=b=>map?C.mappedColor(cv(b),map,style.palette):C.color(cv(b),cd,style.palette),faces=[],labelsToDraw=[],flagHighlights=[];r.histMetric=metric;r.heightDomain=heightInfo.domain.slice();r.heightScale=heightScale;r.heightBaseline=heightInfo.rawBaseline;r.missingHeight=heightInfo.missing;r.invalidLogHeight=heightInfo.invalidScale;
  r.bins=hb.map(b=>({...b,bin_id:b.i+','+b.j,colour_hex:barColour(b),colour_mapping_value:finite(cv(b))?cv(b):null,height:finite(b[metric])?b[metric]:null,height_display:C.transform(b[metric],heightScale),height_scale:heightScale,height_baseline_raw:heightInfo.rawBaseline,height_sigma:metric==='value'?b.single_sigma:null,height_statistic:metric,height_label:heightLabel,...(independentColour?{colour_label:opt.colourLabel||'Selected colour column'}:{}),x0Raw:C.inverse(b.x0,scales[0]),x1Raw:C.inverse(b.x1,scales[0]),y0Raw:C.inverse(b.y0,scales[1]),y1Raw:C.inverse(b.y1,scales[1])}));
  if(walls.length){drawWalls(r.bins.filter(b=>finite(b.height_display)).map(b=>({v:[(b.x0+b.x1)/2,(b.y0+b.y1)/2,b.height_display],colour:barColour(b),binId:b.bin_id,colourExtrapolated:isBinColourFlagged(b),row:b.count===1?pt[b.single_point_index]?.row:null})));}
  r.colourFlagged=r.bins.filter(b=>finite(b.height_display)&&isBinColourFlagged(b)).length;r.colourMissing=independentColour?r.bins.filter(b=>finite(b.height_display)&&!finite(b.colour_value)).length:0;
  const shade=(hex,k)=>/^#[0-9a-f]{6}$/i.test(hex)?'#'+hex.slice(1).match(/../g).map(v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*k))).toString(16).padStart(2,'0')).join(''):hex;
  const match=(s,t)=>String(s||'').replace(/[^a-z0-9]/gi,'').toLowerCase()===String(t||'').replace(/[^a-z0-9]/gi,'').toLowerCase();
  const barWidth=safe(opt.barWidth,.2,1,.84),barOpacity=safe(opt.columnOpacity,.15,1,.98);
  guide2D(0,1,dom[0],dom[1],(x,y)=>P([x,y,heightInfo.baseline]),{floorBaseline:heightInfo.rawBaseline,floorDisplay:heightInfo.baseline});
  if(opt.mainGeometry!==false){
  for(const b of r.bins){
   const mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2,dx=(b.x1-b.x0)*barWidth/2,dy=(b.y1-b.y0)*barWidth/2,x0=mx-dx,x1=mx+dx,y0=my-dy,y1=my+dy,z1=b.height_display,clr=barColour(b),z0=heightInfo.baseline,base=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]].map(P);
   if(opt.histTiles)poly(base.map(coords),clr,bg,.4,.24);
   if(z1===null){poly(base.map(coords),'none','#9ca3af',.65,.85);const q=P([mx,my,z0]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,bin:b,sourceRow:b.count===1?pt[b.single_point_index]?.row:null});continue;}
   const vertices=base.concat([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(P));
   const sourcePoint=b.count===1?pt[b.single_point_index]:null,hit=!!sourcePoint&&highlightRow(sourcePoint);if(hit)r.highlightMarks++;
   const rowDatum=metric==='value'&&b.count===1?sourcePoint?.ds[2]:null,estimated=!!(rowDatum?.estimated||rowDatum?.sigmaEstimated),colourFlag=isBinColourFlagged(b);
   const parts=z1===z0?[[[4,5,6,7],1]]:[[[0,1,5,4],.78],[[1,2,6,5],.88],[[2,3,7,6],.78],[[3,0,4,7],.88],[[4,5,6,7],1]];
   for(const [f,k] of parts)faces.push({points:f.map(i=>coords(vertices[i])),depth:mean(f.map(i=>vertices[i].depth)),fill:shade(clr,k),stroke:hit?'#dc2626':colourFlag?colourWarning:estimated?'#a16207':opt.barEdges===false?'none':shade(clr,.48),sw:style.line*(hit?1.7:estimated||colourFlag?1.05:.40),opacity:estimated?barOpacity*.60:barOpacity,colourExtrapolated:colourFlag,colourValue:cv(b),binId:b.bin_id,top:k===1});
   const q=P([mx,my,z1]);if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h){r.picks.push({...q,bin:b,sourceRow:sourcePoint?.row||null});if(hit&&colourFlag)flagHighlights.push({q,value:cv(b)});if(hit&&opt.highlightLabel!==false&&!hiddenLabel(sourcePoint.row)){const caption=pointCaption(sourcePoint.row,rowDatum,2);if(caption)labelsToDraw.push([q,caption,!!labelValue(rowDatum,2),sourcePoint.row.id]);}}
  }
  faces.sort((a,b)=>b.depth-a.depth).forEach(f=>{poly(f.points,f.fill,f.stroke,f.sw,f.opacity);Object.assign(shapes.at(-1),{kind:'columnFace',colourExtrapolated:f.colourExtrapolated,colourValue:f.colourValue,binId:f.binId,top:f.top});});
  for(const {q,value} of flagHighlights){circle(q.x,q.y,Math.max(3,style.size+1),'none',colourWarning,1.3,1);Object.assign(shapes.at(-1),{kind:'columnColourFlag',colourExtrapolated:true,colourValue:value});}
  for(const [q,caption,withValue,rowId] of labelsToDraw){for(const [dx,dy] of [[0,-24],[35,-24],[-35,-24],[0,30],[48,-48],[-48,-48]]){const x=q.x+dx+safe(opt.labelOffsetX,-120,120,0),y=q.y+dy+safe(opt.labelOffsetY,-120,120,0);if(text(x,y,caption,'center',style.font+1,'#dc2626','highlight',{rowId,withValue,halo:bg})){r.pointLabels++;if(withValue)r.pointValueLabels++;line([q.x,q.y],[x,y+4],'#dc2626',1.2);break;}}}
  if(opt.histMarkers&&opt.markersOn!==false)for(const p of pt){
   const q=P([p.v[0],p.v[1],heightInfo.baseline]);(opt.overlayKeys||[]).filter(k=>p.row.overlays?.includes(k)).forEach((k,i)=>{circle(q.x,q.y,safe(opt.overlayScale,.3,2,1)*(2+i*1.2),'none',overlayColours[k]||ink,Math.max(.5,style.line*.7),safe(opt.overlayOpacity,.1,1,.75));r.overlayMarks++;});
  }
  }
  finishAxes();place3DGuideLabels();append3DMagicKey();
  legend(cd,independentColour?colourTitle():heightLabel,!independentColour&&metric==='count',map);r.rendered=heightInfo.valid;
  r.note+=(r.note?' · ':'')+'3D columns: '+heightAxisLabel+'; '+(heightScale==='log'?'positive reference baseline = '+fmt(heightInfo.rawBaseline)+'; '+heightInfo.invalidScale+' nonpositive heights excluded from geometry; ':'baseline is zero; ')+heightInfo.missing+' occupied bins without a defined display height. '+binNote([0,1],hb)+(opt.histMarkers?' · exact overlay coordinates on baseline':'');
  return r;
 }
 if(is3){const pair=[[0,1],[0,2],[1,2]].find(([i,j])=>physical2D(i,j));if(pair){const [i,j]=pair,k=[0,1,2].find(x=>x!==i&&x!==j);guide2D(i,j,dom[i],dom[j],(x,y)=>{const a=low.slice();a[i]=x;a[j]=y;return P(a);},{floorAxis:k,floorDisplay:low[k],floorBaseline:C.inverse(low[k],scales[k])});}}
 // References have independent geometry, colour and counts.
 r.referenceLayers=[];
 for(const layer of refs){
  const ps=layer.prep.points,colour=layer.style.colour,opacity=safe(layer.style.opacity,.05,1,.35),mode=layer.style.mode||'auto';
  const surface=is3&&(mode==='surface'||mode==='auto'),curves=mode==='line'||mode==='auto'&&!is3||surface;
  let faces=0,segments=0;
  if(surface)for(const q of C.mesh(ps)){
   poly(q.map(p=>coords(P(p.v))),colour,colour,.55,opacity*.55);
   Object.assign(shapes.at(-1),{kind:'referenceSurface',referenceLayer:layer.id});faces++;
  }
  if(curves)for(const [a,b] of C.segments(ps,opt.group||'Z',opt.group==='N'?'Z':'N',true)){
   line(p2(a.v),p2(b.v),colour,Math.max(.7,style.line*.85),opacity);
   Object.assign(shapes.at(-1),{kind:'referenceCurve',referenceLayer:layer.id});segments++;
  }
  for(const p of ps){
   const q=P(p.v),flag=p.ds.some(d=>d.estimated||d.sigmaEstimated);
   circle(q.x,q.y,Math.max(1.2,style.size*.58),flag?'none':colour,flag?colour:'none',.8,opacity);
   Object.assign(shapes.at(-1),{kind:'referencePoint',referenceLayer:layer.id,rowId:p.row.id});
  }
  r.referenceLayers.push({id:layer.id,label:layer.label,colour,opacity,points:ps.length,faces,segments});
 }
 let points=pt,limit=Math.max(1,Math.floor(opt.renderLimit||pt.length));if(pt.length>limit){const stride=pt.length/limit;points=Array.from({length:limit},(_,i)=>pt[Math.floor(i*stride)]);r.note='Deterministic display sample; exports include every filtered point';}
 const screen=points.map(point=>({...P(point.v),point})).sort((a,b)=>b.depth-a.depth),mapping=opt.colourMap||mapFor(pt.map(p=>p.colour),prep.colourDomain),colourValue=v=>mapping?C.mappedColor(v,mapping,style.palette):C.color(v,prep.colourDomain,style.palette),clr=p=>colourValue(p.colour);
 r.colourFlagged=points.filter(isColourFlagged).length;r.colourMissing=independentColour?points.filter(p=>!finite(p.colour)).length:0;
 drawWalls(screen.map(q=>({v:q.point.v,row:q.point.row,colour:clr(q.point),colourExtrapolated:isColourFlagged(q.point)})));
 if(!is3||opt.mainGeometry!==false){
 if((mode==='surface'||mode==='wireframe')&&showPlane==='3d'){
  const faces=C.mesh(points).map(q=>({q,p:q.map(v=>P(v.v))})).sort((a,b)=>mean(b.p.map(v=>v.depth))-mean(a.p.map(v=>v.depth)));
  for(const {q,p} of faces){const vals=q.map(x=>x.colour).filter(finite),colour=vals.length?colourValue(mean(vals)):'#9ca3af',flagged=q.some(isColourFlagged);poly(p.map(coords),mode==='wireframe'?'none':colour,flagged&&mode!=='wireframe'?colourWarning:colour,style.line,mode==='wireframe'?.75:.46);Object.assign(shapes.at(-1),{kind:'surfaceFace',colourExtrapolated:flagged});}
  r.note+=(r.note?' · ':'')+'Observed-grid facets only; no missing lattice cells interpolated';
 }
 if(mode==='lines'||opt.connect===true||opt.lineMode==='all'||opt.lineMode==='selected'){const effective=opt.lineMode||'all';for(const e of C.projectionSegments(points,lineOptions(opt.group||'Z',effective)))drawConnection(e.a,e.b,P,opt.groupColour===true?groupColour(e.a):clr(e.a),style.line,.66,e.gap,'projectionChainLine');}
 // Bound the marker and its outline by the projected lattice pitch.
 let markerLimit=Infinity;
 if(!is3&&opt.autoMarker&&axisN.every(i=>discrete[i]&&scales[i]==='linear')){
  const origin=P(low);
  for(const i of axisN){
   const next=low.slice();next[i]+=1;
   const p=P(next),pitch=Math.hypot(p.x-origin.x,p.y-origin.y);
   if(pitch>0)markerLimit=Math.min(markerLimit,.45*pitch);
  }
 }
 if(mode==='stems'&&showPlane==='3d')for(const q of screen){const v=q.point.v.slice();v[2]=low[2];line(p2(v),coords(q),clr(q.point),style.line,.55);}
 for(const q of screen){
  const point=q.point,colour=clr(point),selected=opt.selected===point.row.id,err=opt.errorMode||'none';let visibleError=false;
  if(err!=='none'&&(err!=='selected'||selected)&&(opt.groupErrors!==true||String(opt.selectedGroups||'').split(/[ ,;]+/).includes(String(C.projectionGroup(point,opt.group||'Z')))))for(const i of (err==='z'?[2]:axisN)){
   if(!axisN.includes(i))continue;const d=point.ds[i];if(d.s===null||d.s<=0)continue;
   const a=point.v.slice(),b=point.v.slice(),lo=C.transform(d.v-d.s,scales[i]),hi=C.transform(d.v+d.s,scales[i]);if(lo===null||hi===null||!finite(lo)||!finite(hi)){r.skippedErrors++;continue;}
   a[i]=lo;b[i]=hi;const A=P(a),B=P(b),dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy),start=shapes.length,meta={rowId:point.row.id,axis:i,lowerRaw:d.v-d.s,upperRaw:d.v+d.s};
   // Error intervals are exact in screen coordinates. For a nearly axial
   // view use a hollow indicator, never an invented visible interval length.
   if(n<.25&&is3){
    circle(q.x,q.y,Math.max(3,style.size+2),'none',ink,Math.max(1.3,style.line),1);
    Object.assign(shapes.at(-1),{kind:'uncertaintyForeshortened',...meta,projectedLength:n});
    r.foreshortenedErrors=(r.foreshortenedErrors||0)+1;
   }else{
    const draw=(u,v,kind)=>{
     if(is3){line(u,v,ink,Math.max(2,style.line+1.35),1);Object.assign(shapes.at(-1),{kind:'uncertaintyOutline',...meta});}
     line(u,v,colour,Math.max(.7,style.line),is3?1:.7);Object.assign(shapes.at(-1),{kind,...meta});
    };
    draw(coords(A),coords(B),'uncertaintyInterval');
    if(n>0)for(const p of [A,B])draw([p.x-dy/n*3,p.y+dx/n*3],[p.x+dy/n*3,p.y-dx/n*3],'uncertaintyCap');
   }
   if(is3)for(const shape of shapes.splice(start))errorFront.push(shape);
   visibleError=true;r.errorBars++;
  }
  if(opt.points!==false||opt.markersOn!==false&&(opt.overlayKeys||[]).some(k=>point.row.overlays?.includes(k))||selected||highlightRow(point)||!is3&&(opt.markersOn!==false&&opt.magicPoints===true&&physical2D(...axisN)&&magicRow(point))){
   const sizeValue=C.field(point.row,opt.sizeKey)?.v,sd=opt.sizeDomain,baseSize=opt.autoMarker?Math.min(style.size,Math.max(1,Math.sqrt(inner.w*inner.h/Math.max(1,screen.length))*.30)):style.size,requestedSize=baseSize*(finite(sizeValue)&&sd?(.55+1.55*Math.max(0,Math.min(1,C.normalize(sizeValue,sd)))):1);
   const unit=Math.min(1,markerLimit/(requestedSize*(style.marker==='triangle'?1.25:1)+(isColourFlagged(point)?2.2:.6))),sz=requestedSize*unit;
   const estimated=point.ds.some(d=>d.estimated||d.sigmaEstimated),fill=estimated?bg:colour,stroke=estimated?colour:selected?ink:'none';
   if(opt.points!==false){
   const markerStart=shapes.length;
   if(style.marker==='square')rect(q.x-sz,q.y-sz,2*sz,2*sz,fill,stroke,unit,style.opacity);
   else if(style.marker==='triangle')poly([[q.x,q.y-sz*1.25],[q.x-sz,q.y+sz],[q.x+sz,q.y+sz]],fill,stroke,unit,style.opacity);
   else if(style.marker==='diamond')poly([[q.x,q.y-sz],[q.x+sz,q.y],[q.x,q.y+sz],[q.x-sz,q.y]],fill,stroke,unit,style.opacity);
   else circle(q.x,q.y,sz,fill,stroke,unit,style.opacity);
   Object.assign(shapes.at(-1),{rowId:point.row.id,colourValue:point.colour,colourExtrapolated:isColourFlagged(point)});
   if(isColourFlagged(point)){circle(q.x,q.y,sz+1.6*unit,'none',colourWarning,1.1*unit,Math.max(.7,style.opacity));Object.assign(shapes.at(-1),{kind:'colourFlag',rowId:point.row.id});}
   if(is3&&visibleError)for(const shape of shapes.splice(markerStart))errorMarkers.push(shape);
   }
   const marked=(opt.markersOn===false?[]:opt.overlayKeys||[]).filter(k=>point.row.overlays?.includes(k));
   if(is3&&highlightRow(point)){circle(q.x,q.y,sz+4,'none','#dc2626',1.6);r.highlightMarks++;if(opt.highlightLabel!==false&&!hiddenLabel(point.row)){const caption=pointCaption(point.row,point.ds[2],2),withValue=!!labelValue(point.ds[2],2);if(caption&&text(q.x+sz+6+safe(opt.labelOffsetX,-120,120,0),q.y-7+safe(opt.labelOffsetY,-120,120,0),caption,'left',style.font,'#dc2626','highlight',{halo:bg,rowId:point.row.id,withValue})){r.pointLabels++;if(withValue)r.pointValueLabels++;}}}
   if(is3){marked.forEach((k,i)=>{circle(q.x,q.y,sz+Math.min(1.25,Math.max(.25,sz*.25))*Math.min(2,i+1)*safe(opt.overlayScale,.3,2,1),'none',overlayPalette[k]||ink,Math.max(.5,style.line*.75),safe(opt.overlayOpacity,.1,1,.75));r.overlayMarks++;});
   if(selected){circle(q.x,q.y,sz+4,'none','#e5484d',1.8);if(opt.labelsVisible!==false&&!hiddenLabel(point.row)&&!(highlightRow(point)&&opt.highlightLabel!==false)){const caption=pointCaption(point.row,point.ds[2],2),withValue=!!labelValue(point.ds[2],2);if(caption&&text(q.x+sz+7+safe(opt.labelOffsetX,-120,120,0),q.y-7+safe(opt.labelOffsetY,-120,120,0),caption,'left',style.font,ink,'selectedPointLabel',{rowId:point.row.id,withValue})){r.pointLabels++;if(withValue)r.pointValueLabels++;}}}}
   q.radius=sz;
   if(q.x>=frame.x&&q.x<=frame.x+frame.w&&q.y>=frame.y&&q.y<=frame.y+frame.h)r.picks.push({...q,radius:sz});
  }
 }
 }
 finishAxes();if(r.foreshortenedErrors)r.note+=(r.note?' · ':'')+r.foreshortenedErrors+' uncertainty intervals foreshortened by view; hollow ring indicates interval along line of sight';if(!is3){const [i,j]=axisN;annotation2D(screen,i,j,2);}else{place3DGuideLabels();append3DMagicKey();}legend(prep.colourDomain,opt.colourLabel||unitLabel(2),!!opt.colourInteger,mapping);r.rendered=points.length;const ov=(opt.overlayKeys||[]).filter(k=>points.some(p=>p.row.overlays?.includes(k)));if(ov.length){r.note+=(r.note?' · ':'')+'Overlay markers: '+ov.join(', ');}if(r.referenceLayers?.length){clipped=false;const sz=Math.max(9,style.font-1),base=r.height,entries=r.referenceLayers.flatMap(l=>wrapText(l.label+' · '+l.points+' reference points',w-44,sz,Number.MAX_SAFE_INTEGER).map((text,i)=>({text,l,i})));r.height=base+(entries.length+1)*sz*1.6;rect(0,base,w,r.height-base,bg);Object.assign(shapes.at(-1),{kind:'sceneBackground'});entries.forEach((e,i)=>{const y=base+(i+1)*sz*1.6;if(!e.i)line([8,y-sz*.3],[26,y-sz*.3],e.l.colour,2,e.l.opacity);add('text',{x:32,y,text:e.text,size:sz,align:'left',fill:ink,kind:'referenceLegend'});});r.note+=(r.note?' · ':'')+'Reference geometry only; primary records unchanged.';}return r;
}

function standaloneColourBar(meta,vertical=false){
 if(!meta?.domain||meta.domain.length!==2||!meta.domain.every(finite)||meta.domain[0]>=meta.domain[1])throw Error('No defined colour scale for this plot');
 const {domain,title,integer,palette,dark}=meta,w=vertical?320:640,h=vertical?620:180,bg=dark?'#101827':'#ffffff',ink=dark?'#f1f5f9':'#202c3c',shapes=[],ticks=colourBarTicks(meta,5);
 const occupied=[];const rect=(x,y,width,height,fill)=>shapes.push({type:'rect',x,y,width,height,fill,stroke:'none'}),line=(a,b)=>shapes.push({type:'line',a,b,stroke:ink,sw:1}),text=(x,y,text,align='center',size=14)=>{const tw=textWidth(text,size);x=Math.max(8+(align==='left'?0:tw/2),Math.min(w-8-(align==='left'?tw:tw/2),x));const box={x0:x-(align==='left'?0:tw/2),x1:x+(align==='left'?tw:tw/2),y0:y-size*1.1,y1:y+size*.28};if(box.x0<0||box.x1>w||box.y0<0||box.y1>h||occupied.some(p=>p.x0<box.x1+3&&p.x1>box.x0-3&&p.y0<box.y1+2&&p.y1>box.y0-2))return;occupied.push(box);shapes.push({type:'text',x,y,text,align,size,fill:ink,bounds:box});};
 const caption=barCaption(meta);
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
  let y=gap;if(main){const mainHeight=w<480&&opt.positions?.main?.heightFactor==null?Math.min(h,Math.max(340,Math.round((w-gap*2)*1.25))):h;boxes.main={x:gap,y,w:w-gap*2,h:mainHeight};y+=mainHeight+gap;}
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
function compose(main,projections,width=960,height=560,opt={}){
 const ids=projections.map(x=>x.id);
 if(ids.some(x=>!['xy','xz','yz'].includes(x))||new Set(ids).size!==ids.length)throw Error('Invalid composite views');
 const layout=compositeLayout(width,height,ids,opt),layers=[],legendOwners={},legendGroups=new Map();
 const manualGeometry=Object.values(opt.positions||{}).some(s=>['dx','dy'].some(k=>finite(s?.[k])&&s[k]!==0)||['scale','widthFactor','heightFactor'].some(k=>finite(s?.[k])&&s[k]!==1));
 const flowMobile=layout.width<480&&opt.layout!=='free'&&ids.length>0&&!manualGeometry;let nextY=8;
 // Share only identical observable/statistic/unit, palette and colour mapping.
 // Numerical coincidence of two unrelated scales is not enough.
 const signature=(scene,spec)=>{const m=scene.colourBar;if(!m)return null;const mode=scene.mode,stat=mode==='hist3d'?scene.histMetric:mode.startsWith('heat-')?({'heat-value':'value','heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std','heat-sum':'sum'})[mode]||'count':'raw';const title=stat==='value'?m.title.replace(/^Single cell value /,''):m.title;const kind=stat==='raw'&&spec.opt.colourKey&&!spec.opt.colourColumnSelected&&spec.opt.colourKey===main.opt.colourKey&&main.opt.histMetric==='value'&&main.opt.mode==='hist3d'&&main.opt.histBase==='xy'&&spec.prep===main.prep?'value':stat;return JSON.stringify([kind,title,m.domain,m.palette,m.integer,m.mapping||null]);};
 const buildLayer=(spec,id)=>{
  const box=layout.boxes[id];if(!box)return null;
  const lw=Math.max(300,Math.round(box.w)),lh=Math.max(340,Math.round(flowMobile&&id==='main'?Math.min(box.h,Math.max(340,box.w*1.25)):box.h));let scene=build(spec.prep,spec.opt,lw,lh);
  if(opt.sharedLegend&&spec.opt.legend!==false){const key=signature(scene,spec);if(key){const owner=legendGroups.get(key);if(owner){scene=build(spec.prep,{...spec.opt,legend:false},lw,lh);legendOwners[id]=owner;}else{legendGroups.set(key,id);legendOwners[id]=id;}}}
  const scale=flowMobile?box.w/scene.width:Math.min(box.w/scene.width,box.h/scene.height),w=scene.width*scale,h=scene.height*scale;
  const layer={id,scene,x:box.x+(box.w-w)/2,y:flowMobile?nextY:box.y+(box.h-h)/2,w,h,scale,opacity:box.opacity,background:box.background,order:box.order};
  if(flowMobile)nextY+=h+8;
  layers.push(layer);return scene;
 };
 const base=buildLayer(main,'main')||build(main.prep,main.opt,width,height);
 for(const spec of projections)buildLayer(spec,spec.id);
 if(flowMobile)layout.height=Math.max(340,Math.ceil(nextY));
 layers.sort((a,b)=>a.order-b.order);
 const frames=layers.map(({id,x,y,w,h,scale,opacity,background,order,scene})=>({id,x,y,w,h,scale,opacity,background,order,mode:scene.mode,rendered:scene.rendered,pointLabels:scene.pointLabels,legendOwner:legendOwners[id]||null}));
 return {...base,width:layout.width,height:layout.height,composition:{layers,layout:opt.layout||'arranged'},layout:{...base.layout,composite:{frames,width:layout.width,height:layout.height,legendOwners}},note:base.note+' · '+layers.length+' visual layers; one source cohort, no repeated scientific rows'};
}
function layerAt(scene,x,y){return scene?.composition?.layers.slice().reverse().find(l=>x>=l.x&&x<=l.x+l.w&&y>=l.y&&y<=l.y+l.h)||null;}
function hitTest(scene,x,y,radius=14){
 if(!scene)return null;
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
 if(scene.composition){c.save();c.fillStyle=scene.bg;c.fillRect(0,0,scene.width,scene.height);c.restore();for(const layer of scene.composition.layers){c.save();c.translate(layer.x,layer.y);c.scale(layer.scale,layer.scale);c.beginPath();c.rect(0,0,layer.scene.width,layer.scene.height);c.clip();drawShapes(layer.scene,c,layer.opacity,layer.background);c.restore();}return;}
 drawShapes(scene,c);
}
function drawShapes(scene,c,alpha=1,background=1){
 for(const [index,a] of scene.shapes.entries()){c.save();if(a.clip&&scene.layout?.frame){const b=scene.layout.frame;c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();}c.globalAlpha=(a.opacity??1)*(a.kind==='sceneBackground'||index===0&&a.type==='rect'&&a.x===0&&a.y===0&&a.width===scene.width&&a.height===scene.height?background:alpha);c.lineWidth=a.sw||1;c.strokeStyle=a.stroke==='none'?'transparent':a.stroke||'#000';c.fillStyle=a.fill==='none'?'transparent':a.fill||'#000';
  if(a.type==='text')canvasLabel(c,a);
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
   const opacity=(a.opacity??1)*(a.kind==='sceneBackground'||index===0&&a.type==='rect'&&a.x===0&&a.y===0&&a.width===s.width&&a.height===s.height?background:alpha);
   if(a.type==='text')return '<text x="'+n(a.x)+'" y="'+n(a.y)+'" font-family="Arial,Helvetica,sans-serif" font-size="'+a.size+'" text-anchor="'+({left:'start',right:'end',center:'middle'}[a.align]||'middle')+'" fill="'+esc(a.fill)+'"'+(opacity!==1?' opacity="'+n(opacity)+'"':'')+(a.halo?' stroke="'+esc(a.halo)+'" stroke-width="'+n(Math.max(.65,Math.min(1.35,(a.size||12)*.085)))+'" stroke-linejoin="round" paint-order="stroke fill"':'')+'>'+runs(a.text).map((r,i,parts)=>r.sub?'<tspan font-size="72%" dy="'+n(a.size*.21)+'">'+esc(r.t)+'</tspan>':i&&parts[i-1].sub?'<tspan dy="'+n(-a.size*.21)+'">'+esc(r.t)+'</tspan>':esc(r.t)).join('')+'</text>';
   if(a.type==='line')return '<line x1="'+n(a.a[0])+'" y1="'+n(a.a[1])+'" x2="'+n(a.b[0])+'" y2="'+n(a.b[1])+'"'+sty(a,opacity)+'/>';
   if(a.type==='rect')return '<rect x="'+n(a.x)+'" y="'+n(a.y)+'" width="'+n(a.width)+'" height="'+n(a.height)+'"'+sty(a,opacity)+'/>';
   if(a.type==='circle')return '<circle cx="'+n(a.x)+'" cy="'+n(a.y)+'" r="'+n(a.r)+'"'+sty(a,opacity)+'/>';
   if(a.type==='poly')return '<polygon points="'+a.points.map(p=>p.map(n).join(',')).join(' ')+'"'+sty(a,opacity)+'/>';return '';
  }).join('');
 };
 const body=scene.composition?'<rect width="'+scene.width+'" height="'+scene.height+'" fill="'+esc(scene.bg)+'"/>'+scene.composition.layers.map((l,i)=>'<svg data-studio-layer="'+l.id+'" x="'+n(l.x)+'" y="'+n(l.y)+'" width="'+n(l.w)+'" height="'+n(l.h)+'" viewBox="0 0 '+l.scene.width+' '+l.scene.height+'" preserveAspectRatio="xMidYMid meet" overflow="hidden">'+content(l.scene,'studio-data-frame-'+i,l.opacity,l.background)+'</svg>').join(''):content(scene,'studio-data-frame');
 return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'" viewBox="0 0 '+scene.width+' '+scene.height+'" preserveAspectRatio="xMidYMid meet"><title>'+ (scene.mode==='chain1d'?'Nuclear Data 1D Chain':'Nuclear Data 3D Studio') +'</title>'+body+'</svg>';
}
return Object.freeze({buildChain,build,compose,compositeLayout,layerAt,hitTest,canvas,svg,standaloneColourBar,colourBarTable,planeAxes,textWidth,wrapText,fittedProjection,equalNuclearAxes,equalDisplayDomains,equalAspectFrame});
});
