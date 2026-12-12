/* Nuclear Data 3D Studio: common geometry for Canvas and true vector SVG. */
(function(host,factory){const C=host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DRender=api;})(typeof window!=='undefined'?window:null,function(C){
'use strict';
const finite=C.finite,fmt=x=>finite(x)?String(Number(x.toPrecision(6))):'—',planeAxes=p=>({xy:[0,1],xz:[0,2],yz:[1,2]})[p]||[0,1],mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,coords=p=>[p.x,p.y],safe=(v,lo,hi,d)=>finite(v)?Math.max(lo,Math.min(hi,v)):d;

// Conservative font metrics in logical CSS pixels. Shared by Canvas and SVG.
// Full text is also retained in scene metadata; long labels may wrap or ellipsize.
function textWidth(s,size){return Array.from(String(s)).reduce((n,c)=>n+size*(/[\u2e80-\u9fff\uac00-\ud7ff\uff00-\uffef]/.test(c)?1.05:/[ilI1.,:| ']/.test(c)?.4:/[MW@%]/.test(c)?1:.78),0);}
function fitText(s,size,width){const a=Array.from(String(s));if(textWidth(s,size)<=width)return String(s);while(a.length&&textWidth(a.join('')+'…',size)>width)a.pop();return a.join('')+'…';}
function wrapText(s,size,width,maxLines=2){
 const a=String(s).trim().split(/\s+/),lines=[];let line='';
 for(const word of a){const next=line?line+' '+word:word;if(line&&textWidth(next,size)>width){lines.push(line);line=word;}else line=next;}
 if(line)lines.push(line);if(!lines.length)return [''];
 if(lines.length>maxLines){lines[maxLines-1]=lines.slice(maxLines-1).join(' ');lines.length=maxLines;}
 return lines.map(x=>fitText(x,size,width));
}
function textBox(x,y,s,align,size){const w=textWidth(s,size);return {left:x-(align==='right'?w:align==='center'?w/2:0),right:x+(align==='left'?w:align==='center'?w/2:0),top:y-size*1.08,bottom:y+size*.28};}
function overlaps(a,b,gap=2){return a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;}
function plotLayout(w,h,font,pad,title,axisSummary,legend){
 const edge=Math.max(9,Math.ceil(font*.8)),titleSize=font+2;
 const titleLines=wrapText(title,titleSize,w-2*edge,2),axisLines=wrapText(axisSummary,font,w-2*edge,3);
 const step=font*1.48,titleStep=titleSize*1.45;
 let y=edge+titleSize;
 const titleItems=titleLines.map(s=>{const a={s,y,size:titleSize};y+=titleStep;return a;});
 y+=3;
 const axisItems=axisLines.map(s=>{const a={s,y:y+font*.25,size:font};y+=step;return a;});
 const top=Math.ceil(y+Math.max(14,font));
 const bottom=legend?Math.ceil(h-(font*5.7+24)):Math.ceil(h-(font*2.7+12));
 const frame={left:edge,right:w-edge,top,bottom:Math.max(top+72,bottom)};
 const margin=Math.max(12,Math.min(frame.right-frame.left,frame.bottom-frame.top)*pad/100);
 const area={left:frame.left+margin,right:frame.right-margin,top:frame.top+margin,bottom:frame.bottom-margin};
 if(area.right-area.left<24){area.left=frame.left+8;area.right=frame.right-8;}
 if(area.bottom-area.top<24){area.top=frame.top+8;area.bottom=frame.bottom-8;}
 return {titleItems,axisItems,frame,area,edge,legendTop:frame.bottom+font*1.45,axisSummary,title};
}
function projectFrame(dom,camera,area,plane,fitBounds=dom,equalXY=false){
 const base={...camera,zoom:1,panX:0,panY:0};
 const geometry=dom.map(d=>d.slice());
 if(equalXY){const span=Math.max(dom[0][1]-dom[0][0],dom[1][1]-dom[1][0]);for(const i of [0,1]){const mid=(dom[i][0]+dom[i][1])/2;geometry[i]=[mid-span/2,mid+span/2];}}
 const corners=[];
 for(const a of fitBounds[0])for(const b of fitBounds[1])for(const c of fitBounds[2])corners.push(C.project([a,b,c],geometry,base,100,100,plane));
 const minX=Math.min(...corners.map(p=>p.x)),maxX=Math.max(...corners.map(p=>p.x)),minY=Math.min(...corners.map(p=>p.y)),maxY=Math.max(...corners.map(p=>p.y));
 const scale=Math.min((area.right-area.left)/Math.max(1e-12,maxX-minX),(area.bottom-area.top)/Math.max(1e-12,maxY-minY))*safe(camera.zoom,.25,5,1);
 const cx=(area.left+area.right)/2+(camera.panX||0),cy=(area.top+area.bottom)/2+(camera.panY||0);
 return v=>{const p=C.project(v,geometry,base,100,100,plane);return {x:cx+(p.x-(minX+maxX)/2)*scale,y:cy+(p.y-(minY+maxY)/2)*scale,depth:p.depth};};
}

function integerTicks(domain,target=5,cellEdges=false){
 const lo=Math.ceil(domain[0]+(cellEdges?.5:0)),hi=Math.floor(domain[1]-(cellEdges?.5:0));
 if(lo>hi)return [];
 const step=[1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000,100000,1000000,10000000].find(s=>s>=Math.max(1,(hi-lo)/Math.max(1,target)))||Math.ceil((hi-lo)/target);
 const start=Math.ceil(lo/step)*step,out=[];for(let v=start;v<=hi&&out.length<25;v+=step)out.push(v);
 if(!out.length)out.push(lo);return out;
}
function ticksFor(domain,n,integer=false,cellEdges=false){return integer?integerTicks(domain,n,cellEdges):Array.from({length:n+1},(_,i)=>domain[0]+i*(domain[1]-domain[0])/n);}
function build(prep,opt={},width=960,height=560){
 const w=Math.max(300,width),h=Math.max(440,height,Math.ceil(240+13*safe(opt.font,9,24,12))),shapes=[],picks=[],bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb';
 const camera=opt.camera||{az:38,el:26,zoom:1},mode=opt.mode||'scatter',plane=opt.plane||'3d',scales=opt.scales||['linear','linear','linear'],labels=opt.labels||['X','Y','Z'],units=opt.units||['','',''];
 const style={palette:opt.palette||'viridis',marker:opt.marker||'circle',opacity:safe(opt.opacity,.1,1,.85),size:safe(opt.size,1,14,3.8),line:safe(opt.line,.3,5,1.3),font:safe(opt.font,9,24,12)};
 const r={width:w,height:h,bg,shapes,picks,mode,plane,bins:[],rendered:0,errorBars:0,skippedErrors:0,note:'',colourDomain:null,colourLabel:'',textBoxes:[],suppressedLabels:0,projectionCounts:{},projectionSpecs:[],binGrid:null,heightMetric:null,heightBaseline:null};
 let clipping=false;
 const add=(type,a)=>shapes.push({type,...a,...(clipping&&type!=='text'?{clip:true}:{})}),text=(x,y,t,align='center',size=style.font,fill=ink,priority='normal')=>{
  const content=fitText(t,size,w-18),tw=textWidth(content,size),left=align==='right'?tw:align==='center'?tw/2:0,right=align==='left'?tw:align==='center'?tw/2:0;
  x=Math.max(8+left,Math.min(w-8-right,x));y=Math.max(8+size*1.08,Math.min(h-8-size*.28,y));
  const box=textBox(x,y,content,align,size);
  if(priority==='tick'||priority==='axis'||priority==='selected'){const frame=r.layout?.frame;if(frame&&(box.top<frame.top-4||box.bottom>frame.bottom+4)||r.textBoxes.some(b=>overlaps(box,b,2))){r.suppressedLabels++;return false;}}
  r.textBoxes.push({...box,text:content,role:priority});add('text',{x,y,text:content,align,size,fill});return true;
 },line=(a,b,stroke=grid,sw=1,opacity=1)=>add('line',{a,b,stroke,sw,opacity}),poly=(points,fill,stroke,sw=1,opacity=1)=>add('poly',{points,fill,stroke,sw,opacity}),rect=(x,y,width,height,fill,stroke='none',sw=1,opacity=1)=>add('rect',{x,y,width,height,fill,stroke,sw,opacity}),circle=(x,y,radius,fill,stroke='none',sw=1,opacity=1)=>add('circle',{x,y,r:radius,fill,stroke,sw,opacity});
 const unitLabel=i=>labels[i]+(units[i]?' ('+units[i]+')':'')+(scales[i]!=='linear'?' · '+scales[i]:'');
 const legend=(domain,title)=>{if(!domain||opt.legend===false)return;r.colourDomain=domain;r.colourLabel=title;clipping=false;const cw=Math.min(300,w*.64),x=(w-cw)/2,y=h-(style.font*2.3+12);const lines=wrapText(title,style.font-1,w-24,2);lines.forEach((s,i)=>text(w/2,y-9-(lines.length-1-i)*(style.font*1.5+3),s,'center',style.font-1,ink,'legend'));for(let i=0;i<48;i++)rect(x+i*cw/48,y,cw/48+.5,9,C.color(domain[0]+(domain[1]-domain[0])*i/47,domain,style.palette));text(x,y+24,fmt(domain[0]),'left',style.font-1,ink,'legend');text(x+cw,y+24,fmt(domain[1]),'right',style.font-1,ink,'legend');};
 rect(0,0,w,h,bg);const domains=prep.domains;
 if(!prep.points.length||domains.some(d=>!d)){text(w/2,h/2,opt.emptyText||'No complete points for these axes and filters');return r;}
 const pt=prep.points,histAxis=safe(opt.histAxis,0,2,2)|0,binN=safe(opt.bins,2,80,24)|0;
 const lattice=mode.startsWith('lattice-'),tiles=mode==='lattice-tiles',is1d=mode==='hist1d',isHeat=mode.startsWith('heat-')||tiles;
 const histogram=['hist3d','hist3d-stat','lattice-bars','lattice-count','lattice-stems'].includes(mode),axisPair=tiles?[0,1]:planeAxes(plane);
 const countMode=mode==='hist3d'||mode==='lattice-count',metric=countMode?'count':histogram||tiles?(Object.hasOwn(C.aggregateMetrics,opt.heightMetric)?opt.heightMetric:'unique'):({'heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std'})[mode]||'count';
 const binOptions={mode:lattice?'unit':opt.binGrid||'uniform',scales},heightScale=metric==='count'?'linear':scales[2];
 const metricLabel=i=>metric==='count'?(opt.countLabel||'Record count'):(metric==='unique'?'':C.aggregateMetrics[metric]+' · ')+unitLabel(i);
 const axisIds=is1d?[histAxis]:isHeat?axisPair:histogram?[0,1,2]:plane==='3d'?[0,1,2]:axisPair;
 const summary=axisIds.map((i,j)=>(is1d?'X':isHeat?['X','Y'][j]:['X','Y','Z'][i])+': '+(histogram&&i===2?metricLabel(2):unitLabel(i))).join('   |   ')+(is1d?'   |   Y: '+(opt.countLabel||'Count'):'');
 let binError='',hb=[],heightDomain=null,baseline=0,binDomains=null;
 try{
  if(lattice&&!C.nuclearAxes(pt,scales))throw Error('Choose N and Z (or Z and N) as the two linear axes for exact nuclear cells.');
  if(histogram||isHeat){
   const ij=histogram?[0,1]:axisPair;
   const bx=C.binAxis(pt,domains[ij[0]],binN,ij[0],{mode:binOptions.mode,scale:scales[ij[0]]}),by=C.binAxis(pt,domains[ij[1]],binN,ij[1],{mode:binOptions.mode,scale:scales[ij[1]]});
   binDomains=[bx.domain,by.domain];r.binGrid=binOptions.mode;
   hb=C.bins2D(pt,domains,binN,binN,ij,opt.weightKey||'',binOptions);
   if(histogram){
    const heights=hb.map(b=>C.binMetric(b,metric)).map(v=>C.transform(v,heightScale)).filter(finite);
    const min=heights.length?Math.min(...heights):0;
    baseline=(heightScale==='log'||opt.heightOrigin==='minimum')?min:0;
    heightDomain=C.extent(heights.concat(baseline))||[-1,1];
    r.heightMetric=metric;r.heightBaseline=C.inverse(baseline,heightScale);
   }
  }else if(is1d){C.binAxis(pt,domains[histAxis],binN,histAxis,{mode:binOptions.mode,scale:scales[histAxis],max:100});r.binGrid=binOptions.mode;}
 }catch(e){binError=String(e.message||e);}
 const L=plotLayout(w,h,style.font,safe(opt.padding,3,25,11),opt.title||'Nuclear Data 3D Studio',summary,!is1d&&opt.legend!==false);r.layout=L;
 L.titleItems.forEach(a=>text(w/2,a.y,a.s,'center',a.size,ink,'title'));L.axisItems.forEach(a=>text(w/2,a.y,a.s,'center',a.size,ink,'axis-summary'));
 r.clipRect={x:L.frame.left,y:L.frame.top,width:L.frame.right-L.frame.left,height:L.frame.bottom-L.frame.top};
 if(binError){r.note=binError;wrapText(binError,style.font,w-28,3).forEach((s,i)=>text(w/2,(L.frame.top+L.frame.bottom)/2+i*(style.font+4),s));return r;}
 if(is1d||isHeat){
  const tickFont=style.font-2;let x0=Math.max(L.area.left,L.frame.left+Math.min(w*.24,Math.max(58,tickFont*6.8))),y0=L.area.bottom-Math.max(13,style.font),x1=L.area.right,y1=L.area.top;
  if(tiles){const dx=binDomains[0][1]-binDomains[0][0],dy=binDomains[1][1]-binDomains[1][0],step=Math.min((x1-x0)/dx,(y0-y1)/dy),cx=(x0+x1)/2,cy=(y0+y1)/2;x0=cx-step*dx/2;x1=cx+step*dx/2;y0=cy+step*dy/2;y1=cy-step*dy/2;}
  const ticks=w<480?2:4,z=safe(camera.zoom,.25,5,1),cx=(x0+x1)/2,cy=(y0+y1)/2,viewX=x=>cx+(x-cx)*z+(camera.panX||0),viewY=y=>cy+(y-cy)*z+(camera.panY||0),visX=x=>x>=x0&&x<=x1,visY=y=>y>=y1&&y<=y0;
  r.clipRect={x:x0,y:y1,width:x1-x0,height:y0-y1};if(tiles)r.nuclearCellPixelSize=(x1-x0)/(binDomains[0][1]-binDomains[0][0]);
  if(mode==='hist1d'){
   const bins=C.bins1D(pt,domains[histAxis],binN,histAxis,binOptions),max=Math.max(1,...bins.map(b=>b.count)),histDomain=[bins[0].lo,bins.at(-1).hi];
   r.bins=bins.map(b=>({...b,loRaw:C.inverse(b.lo,scales[histAxis]),hiRaw:C.inverse(b.hi,scales[histAxis])}));
   const px=x=>viewX(x0+C.normalize(x,histDomain)*(x1-x0)),py=n=>viewY(y0-n/max*(y0-y1));
   clipping=true;bins.forEach((b,i)=>{const a=px(b.lo),bb=px(b.hi),by=py(b.count);rect(a+.5,by,Math.max(0,bb-a-1),py(0)-by,C.color(b.count,[0,max],style.palette));if(b.count&&visX((a+bb)/2)&&visY(by))r.picks.push({x:(a+bb)/2,y:by,bin:r.bins[i]});});clipping=false;
   for(const x of ticksFor(histDomain,ticks,binOptions.mode!=='uniform',binOptions.mode!=='uniform'))if(visX(px(x)))text(px(x),y0+16,fmt(C.inverse(x,scales[histAxis])),'center',tickFont,ink,'tick');for(const n of integerTicks([0,max],ticks))if(visY(py(n))){line([x0,py(n)],[x1,py(n)],grid,1,.55);text(x0-8,py(n)+4,fmt(n),'right',tickFont,ink,'tick');}
   line([x0,y0],[x1,y0],ink);line([x0,y0],[x0,y1],ink);
   r.rendered=bins.filter(b=>b.count).length;r.note='Histogram of complete filtered XYZ rows';return r;
  }
  const [i,j]=axisPair,k=[0,1,2].find(x=>x!==i&&x!==j),[d0,d1]=binDomains,bins=hb,cd=C.extent(bins.map(b=>C.binMetric(b,metric)));
  r.bins=bins.map(b=>({...b,x0Raw:C.inverse(b.x0,scales[i]),x1Raw:C.inverse(b.x1,scales[i]),y0Raw:C.inverse(b.y0,scales[j]),y1Raw:C.inverse(b.y1,scales[j]),colour_metric:metric,colour_value:C.binMetric(b,metric),colour_status:C.binMetric(b,metric)===null?'unavailable':'available'}));
  const px=x=>viewX(x0+C.normalize(x,d0)*(x1-x0)),py=y=>viewY(y0-C.normalize(y,d1)*(y0-y1));
  clipping=true;bins.forEach((b,n)=>{const a=px(b.x0),bb=px(b.x1),top=py(b.y1),bottom=py(b.y0),value=C.binMetric(b,metric),colour=C.color(value,cd,style.palette);rect(a,top,bb-a, bottom-top,colour,tiles?bg:'none',tiles?.5:1);const x=(a+bb)/2,y=(top+bottom)/2;if(tiles&&opt.topMarkers&&value!==null)circle(x,y,Math.max(1,Math.min(style.size,(bb-a)*.22,(bottom-top)*.22)),ink,'none',1,.75);if(visX(x)&&visY(y))r.picks.push({x,y,bin:r.bins[n]});});clipping=false;
  for(const x of ticksFor(d0,ticks,binOptions.mode!=='uniform',binOptions.mode!=='uniform'))if(visX(px(x)))text(px(x),y0+16,fmt(C.inverse(x,scales[i])),'center',tickFont,ink,'tick');for(const y of ticksFor(d1,ticks,binOptions.mode!=='uniform',binOptions.mode!=='uniform'))if(visY(py(y)))text(x0-7,py(y)+4,fmt(C.inverse(y,scales[j])),'right',tickFont,ink,'tick');
  rect(x0,y1,x1-x0,y0-y1,'none',ink);
  legend(cd,metricLabel(k));r.rendered=bins.length;r.note=(tiles?'Exact 1 × 1 nuclear cells · ':'')+'Occupied bins only; missing cells are not zero-valued measurements. Grey = unavailable statistic or ambiguous unique value.'+(metric==='weightedMean'?' · Positive finite weights only; no inferred aggregate uncertainty':'');return r;
 }
 const dom=histogram?[binDomains[0],binDomains[1],heightDomain]:domains,showPlane=histogram?'3d':plane;
 const planes=showPlane==='3d'?C.projectionPlanes(dom,opt.projectionPlanes||[],safe(opt.projectionGap,0,50,12)/100,opt.projectionSide):[];
 const P=projectFrame(dom,camera,L.area,showPlane,C.projectionFitBounds(dom,planes),lattice),p2=v=>coords(P(v)),axisN=showPlane==='3d'?[0,1,2]:planeAxes(showPlane),low=dom.map(d=>d[0]),high=dom.map(d=>d[1]);
 const label=i=>['X','Y','Z'][i];
 const visible=q=>q.x>=L.frame.left&&q.x<=L.frame.right&&q.y>=L.frame.top&&q.y<=L.frame.bottom;
 const projectionOpacity=safe(opt.projectionOpacity,.1,.9,.42);
 const planeCorners=spec=>{const [a,b]=spec.axes;return [[low[a],low[b]],[high[a],low[b]],[high[a],high[b]],[low[a],high[b]]].map(([x,y])=>{const v=low.slice();v[a]=x;v[b]=y;v[spec.hidden]=spec.position;return v;});};
 r.projectionSpecs=planes;r.projectionCounts=Object.fromEntries(planes.map(x=>[x.plane,0]));
 clipping=true;
 for(const spec of planes){
  const vertices=planeCorners(spec).map(P);
  if(opt.projectionFrames!==false)poly(vertices.map(coords),opt.dark?'#64748b':'#cbd5e1',grid,.8,.23);
  const mid=vertices.reduce((a,b)=>({x:a.x+b.x/4,y:a.y+b.y/4}),{x:0,y:0});
  if(visible(mid))text(mid.x,mid.y,spec.plane.toUpperCase()+' projection','center',style.font-2,ink,'axis');
 }
 function drawProjections(v,colour,identity,isBin=false){
  for(const spec of planes){
   const p=P(C.projectToPlane(v,spec));if(!visible(p))continue;
   const size=Math.max(1.2,style.size*.65),shape=opt.projectionStyle||'square';
   if(shape==='ring')circle(p.x,p.y,size,'none',colour,1.1,projectionOpacity);
   else if(shape==='dot')circle(p.x,p.y,size,colour,'none',1,projectionOpacity);
   else rect(p.x-size,p.y-size,2*size,2*size,colour,'none',1,projectionOpacity);
   r.projectionCounts[spec.plane]++;
   if(opt.projectionLinks&&((!isBin&&opt.selected===identity?.row?.id)||(isBin&&opt.selectedBin===identity?.i+','+identity?.j)))line(coords(P(v)),coords(p),colour,.9,.55);
   r.picks.push({...p,...(isBin?{bin:identity}:{point:identity}),projection:spec.plane});
  }
 }
 if(opt.axes!==false)for(const i of axisN){
  const end=low.slice();end[i]=high[i];line(p2(low),p2(end),ink,1.4);
  const p=P(end),a=P(low),vx=p.x-a.x,vy=p.y-a.y,len=Math.hypot(vx,vy)||1,ux=vx/len,uy=vy/len;
  if(visible(p))text(p.x+ux*17,p.y+uy*17,label(i),ux>.25?'left':ux<-.25?'right':'center',style.font+1,ink,'axis');
  const ticks=w<480?2:4;
  const integer=histogram&&i===2?metric==='count':histogram&&i<2?binOptions.mode!=='uniform':pt.every(q=>Number.isSafeInteger(q.raw[i]))&&scales[i]==='linear';
  const tv=ticksFor(dom[i],ticks,integer,histogram&&i<2&&binOptions.mode!=='uniform');
  for(const [n,tick] of tv.entries()){
   const v=low.slice();v[i]=tick;const q=P(v),x=q.x-uy*5,y=q.y+ux*5;line([q.x,q.y],[x,y],ink,.8);
   if(opt.grid!==false)for(const j of axisN.filter(j=>j!==i)){const z=v.slice();z[j]=high[j];line(p2(v),p2(z),grid,.8,.44);}
   if(n===0&&i!==axisN[0]||!visible(q))continue;text(x-uy*11,y+ux*11+3,fmt(C.inverse(v[i],histogram&&i===2?heightScale:scales[i])),Math.abs(uy)>.5?(uy>0?'right':'left'):'center',style.font-2,ink,'tick');
  }
 }
 if(histogram){
  const cd=C.extent(hb.map(b=>C.binMetric(b,metric))),faces=[],tops=[],unavailable=[];
  r.bins=hb.map(b=>{const height=C.binMetric(b,metric),tv=C.transform(height,heightScale);return {...b,x0Raw:C.inverse(b.x0,scales[0]),x1Raw:C.inverse(b.x1,scales[0]),y0Raw:C.inverse(b.y0,scales[1]),y1Raw:C.inverse(b.y1,scales[1]),height_metric:metric,height_value:height,height_unit:metric==='count'?'records':units[2],height_scale:heightScale,baseline_raw:C.inverse(baseline,heightScale),height_sigma:metric==='unique'&&finite(tv)?b.unique_sigma:null,height_status:height===null?'unavailable':!finite(tv)?'outside-log-domain':'available'};});
  for(const b of r.bins){
   const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,fill=safe(opt.barWidth,20,100,88)/100,dx=(b.x1-b.x0)*fill/2,dy=(b.y1-b.y0)*fill/2,x0=cx-dx,x1=cx+dx,y0=cy-dy,y1=cy+dy,z0=baseline,z1=C.transform(b.height_value,heightScale),clr=C.color(b.height_value,cd,style.palette),base=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]];
   if(!finite(z1)){const p=P([cx,cy,z0]);unavailable.push({base:base.map(p2),p,b});continue;}
   drawProjections([cx,cy,z1],clr,b,true);
   const v=[...base,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(P),pick=P([cx,cy,z1]);
   if(mode==='lattice-stems'){line(p2([cx,cy,z0]),coords(pick),clr,style.line,.9);tops.push({pick,b,clr,marker:true});}
   else{
    const wire=opt.barStyle==='wire',opacity=safe(opt.barOpacity,.15,1,.82),topOnly=z1===z0;
    for(const f of (topOnly?[[4,5,6,7]]:[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])){
     faces.push({points:f.map(i=>coords(v[i])),depth:mean(f.map(i=>v[i].depth)),fill:wire?'none':clr,stroke:wire?clr:ink,opacity:f[0]===4?opacity:opacity*.72});
    }
    tops.push({pick,b,clr,marker:opt.topMarkers===true});
   }
   if(visible(pick))r.picks.push({...pick,bin:b});
  }
  faces.sort((a,b)=>b.depth-a.depth).forEach(f=>poly(f.points,f.fill,f.stroke,.45,f.opacity));
  for(const {base,p,b} of unavailable){poly(base,'none','#9ca3af',1,.8);if(visible(p))r.picks.push({...p,bin:b});}
  for(const {pick,b,clr,marker} of tops){
   if(marker)circle(pick.x,pick.y,Math.max(1.2,style.size*.65),clr,ink,.5,.95);
   const id=b.i+','+b.j,selected=opt.selectedBin===id,err=opt.errorMode||'none';
   if(selected)circle(pick.x,pick.y,style.size+4,'none','#e5484d',1.8);
   if(metric==='unique'&&finite(b.height_sigma)&&b.height_sigma>0&&err!=='none'&&(err!=='selected'||selected)){
    const lo=C.transform(b.height_value-b.height_sigma,heightScale),hi=C.transform(b.height_value+b.height_sigma,heightScale);
    if(finite(lo)&&finite(hi)){const x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2,A=P([x,y,lo]),B=P([x,y,hi]);line(coords(A),coords(B),ink,style.line,.85);for(const q of [A,B])line([q.x-3,q.y],[q.x+3,q.y],ink,style.line,.85);r.errorBars++;}else r.skippedErrors++;
   }
  }
  legend(cd,metricLabel(2));r.rendered=hb.length;
  r.note=(lattice?'Exact 1 × 1 nuclear lattice · ':'')+'Height: '+C.aggregateMetrics[metric]+'; baseline '+fmt(r.heightBaseline)+' '+(metric==='count'?'records':units[2])+'; '+unavailable.length+' occupied bins have no drawable height (outline only). Valid zero = zero-height coloured cap. No missing lattice cells interpolated.'+(metric==='unique'?' Duplicate-coordinate bins are unresolved.':' No aggregate uncertainty inferred.');
  if(planes.length)r.note+=' · '+planes.map(x=>x.plane.toUpperCase()).join('/')+' offset projections of available bin heights, not additional data.';
  return r;
 }
 let points=pt,limit=Math.max(1,Math.floor(opt.renderLimit||pt.length));if(pt.length>limit){const stride=pt.length/limit;points=Array.from({length:limit},(_,i)=>pt[Math.floor(i*stride)]);r.note='Deterministic display sample; exports include every filtered point';}
 const screen=points.map(point=>({...P(point.v),point})).sort((a,b)=>b.depth-a.depth),clr=p=>C.color(p.colour,prep.colourDomain,style.palette);
 for(const p of points)drawProjections(p.v,clr(p),p,false);
 if(planes.length)r.note+=(r.note?' · ':'')+planes.map(x=>x.plane.toUpperCase()).join('/')+' projected copies; offset '+fmt(safe(opt.projectionGap,0,50,12))+'% of hidden-axis span, '+(opt.projectionSide==='upper'?'upper':'lower')+' side.';
 if((mode==='surface'||mode==='wireframe')&&showPlane==='3d'){
  const faces=C.mesh(points).map(q=>({q,p:q.map(v=>P(v.v))})).sort((a,b)=>mean(b.p.map(v=>v.depth))-mean(a.p.map(v=>v.depth)));
  for(const {q,p} of faces){const vals=q.map(x=>x.colour).filter(finite),colour=vals.length?C.color(mean(vals),prep.colourDomain,style.palette):'#9ca3af';poly(p.map(coords),mode==='wireframe'?'none':colour,colour,style.line,mode==='wireframe'?.75:.46);}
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
  if(opt.points!==false){
   const sizeValue=C.field(point.row,opt.sizeKey)?.v,sd=opt.sizeDomain,sz=style.size*(finite(sizeValue)&&sd?(.55+1.55*Math.max(0,Math.min(1,C.normalize(sizeValue,sd)))):1);
   const estimated=point.ds.some(d=>d.estimated||d.sigmaEstimated),fill=estimated?bg:colour,stroke=estimated?colour:selected?ink:'none';
   if(style.marker==='square')rect(q.x-sz,q.y-sz,2*sz,2*sz,fill,stroke,1,style.opacity);
   else if(style.marker==='triangle')poly([[q.x,q.y-sz*1.25],[q.x-sz,q.y+sz],[q.x+sz,q.y+sz]],fill,stroke,1,style.opacity);
   else if(style.marker==='diamond')poly([[q.x,q.y-sz],[q.x+sz,q.y],[q.x,q.y+sz],[q.x-sz,q.y]],fill,stroke,1,style.opacity);
   else circle(q.x,q.y,sz,fill,stroke,1,style.opacity);
   const overlayPalette={magic:'#d97706',isomer:'#8b5cf6',r:'#0d9488',rp:'#ea580c',sn:'#2563eb',s2n:'#1e40af',sp:'#dc2626',s2p:'#991b1b'};
   const marked=(opt.overlayKeys||[]).filter(k=>point.row.overlays?.includes(k));
   marked.forEach((k,i)=>circle(q.x,q.y,sz+2+i*2.2,'none',overlayPalette[k]||ink,1.3,.9));
   if(selected){circle(q.x,q.y,sz+4,'none','#e5484d',1.8);if(opt.labelsVisible!==false&&visible(q)){const name=point.row.label+' '+(point.row.state||'');if(!text(q.x+sz+7,q.y-7,name,'left',style.font,ink,'selected'))text(q.x-sz-7,q.y+style.font+5,name,'right',style.font,ink,'selected');}}
   if(visible(q))r.picks.push({...q,radius:sz});
  }
 }
 clipping=false;legend(prep.colourDomain,opt.colourLabel||labels[2]);r.rendered=points.length;const ov=(opt.overlayKeys||[]).filter(k=>points.some(p=>p.row.overlays?.includes(k)));if(ov.length){r.note+=(r.note?' · ':'')+'Overlay markers: '+ov.join(', ');}return r;
}
function canvas(scene,c,scale=1){
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,scene.width,scene.height);
 for(const a of scene.shapes){c.save();if(a.clip&&scene.clipRect){const b=scene.clipRect;c.beginPath();c.rect(b.x,b.y,b.width,b.height);c.clip();}c.globalAlpha=a.opacity??1;c.lineWidth=a.sw||1;c.strokeStyle=a.stroke==='none'?'transparent':a.stroke||'#000';c.fillStyle=a.fill==='none'?'transparent':a.fill||'#000';
  if(a.type==='text'){c.font=(a.size||12)+'px system-ui, sans-serif';c.textAlign=a.align||'center';c.textBaseline='alphabetic';c.fillText(a.text,a.x,a.y);}
  else if(a.type==='line'){c.beginPath();c.moveTo(...a.a);c.lineTo(...a.b);c.stroke();}
  else if(a.type==='rect'){if(a.fill!=='none')c.fillRect(a.x,a.y,a.width,a.height);if(a.stroke&&a.stroke!=='none')c.strokeRect(a.x,a.y,a.width,a.height);}
  else if(a.type==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}
  else if(a.type==='poly'){c.beginPath();a.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}c.restore();
 }
}
function svg(scene,outputWidth=scene.width){
 const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[x]));
 const n=x=>Number(x.toFixed(5)),clip=a=>a.clip&&scene.clipRect?' clip-path="url(#studio-plot-clip)"':'',sty=a=>clip(a)+' fill="'+esc(a.fill||'none')+'" stroke="'+esc(a.stroke||'none')+'" stroke-width="'+n(a.sw||1)+'" opacity="'+n(a.opacity??1)+'"';
 const width=safe(outputWidth,300,6000,scene.width),height=Math.round(scene.height*width/scene.width),b=scene.clipRect;
 return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+scene.width+' '+scene.height+'"><title>'+esc(scene.layout?.title||'Nuclear Data 3D Studio')+'</title><desc>'+esc(scene.layout?.axisSummary||'')+'</desc>'+(b?'<defs><clipPath id="studio-plot-clip"><rect x="'+n(b.x)+'" y="'+n(b.y)+'" width="'+n(b.width)+'" height="'+n(b.height)+'"/></clipPath></defs>':'')+scene.shapes.map(a=>{
  if(a.type==='text')return '<text x="'+n(a.x)+'" y="'+n(a.y)+'" font-family="system-ui,sans-serif" font-size="'+a.size+'" text-anchor="'+({left:'start',right:'end',center:'middle'}[a.align]||'middle')+'" fill="'+esc(a.fill)+'">'+esc(a.text)+'</text>';
  if(a.type==='line')return '<line x1="'+n(a.a[0])+'" y1="'+n(a.a[1])+'" x2="'+n(a.b[0])+'" y2="'+n(a.b[1])+'"'+sty(a)+'/>';
  if(a.type==='rect')return '<rect x="'+n(a.x)+'" y="'+n(a.y)+'" width="'+n(a.width)+'" height="'+n(a.height)+'"'+sty(a)+'/>';
  if(a.type==='circle')return '<circle cx="'+n(a.x)+'" cy="'+n(a.y)+'" r="'+n(a.r)+'"'+sty(a)+'/>';
  if(a.type==='poly')return '<polygon points="'+a.points.map(p=>p.map(n).join(',')).join(' ')+'"'+sty(a)+'/>';return '';
 }).join('')+'</svg>';
}
return Object.freeze({build,canvas,svg,planeAxes,textWidth,plotLayout,projectFrame,overlaps,integerTicks});
});
