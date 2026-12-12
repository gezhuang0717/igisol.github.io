/* Nuclear Data 3D Studio: common geometry for Canvas and true vector SVG. */
(function(host,factory){const C=host?.ZGNuclear3DCore||(typeof require==='function'?require('./nuclear-3d-core.js'):null),api=factory(C);if(typeof module==='object'&&module.exports)module.exports=api;if(host)host.ZGNuclear3DRender=api;})(typeof window!=='undefined'?window:null,function(C){
'use strict';
const finite=C.finite,fmt=x=>finite(x)?String(Number(x.toPrecision(6))):'—',planeAxes=p=>({xy:[0,1],xz:[0,2],yz:[1,2]})[p]||[0,1],mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length,coords=p=>[p.x,p.y],safe=(v,lo,hi,d)=>finite(v)?Math.max(lo,Math.min(hi,v)):d;

function frameLayout(w,h,opt={}){
 const font=safe(opt.font,9,24,12),m=opt.margins||{};
 const left=Math.min(w*.24,safe(m.left,0,180,58)),right=Math.min(w*.24,safe(m.right,0,180,58));
 const top=Math.min(h*.18,safe(m.top,0,180,42))+font*3.1;
 const bottom=Math.min(h*.20,safe(m.bottom,0,180,44))+font*(opt.legend===false?1.4:3.3);
 return {x0:left,x1:w-right,y0:top,y1:Math.max(top+24,h-bottom),legendY:h-Math.max(29,font*2.35)};
}
function framedProject(dom,camera,w,h,plane,f){
 const cam={az:camera.az,el:camera.el,zoom:1,panX:0,panY:0};
 const corners=[];for(const x of dom[0])for(const y of dom[1])for(const z of dom[2])corners.push(C.project([x,y,z],dom,cam,100,100,plane));
 const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 const scale=Math.min((f.x1-f.x0)/Math.max(1e-12,b-a),(f.y1-f.y0)/Math.max(1e-12,d-c))*safe(camera.zoom,.25,5,1);
 return v=>{const p=C.project(v,dom,cam,100,100,plane);return {x:(f.x0+f.x1)/2+(camera.panX||0)+(p.x-(a+b)/2)*scale,y:(f.y0+f.y1)/2+(camera.panY||0)+(p.y-(c+d)/2)*scale,depth:p.depth};};
}
function textWidth(s,size){return [...String(s)].reduce((a,ch)=>a+(/[\u2e80-\u9fff\uac00-\ud7ff\uff00-\uffef]/u.test(ch)?1.05:/[MW@%]/.test(ch)?.98:/[ilI1.,:| ]/.test(ch)?.43:.76)*size,0);}
function fitLabel(value,size,width){const a=[...String(value)];if(textWidth(a.join(''),size)<=width)return a.join('');while(a.length&&textWidth(a.join('')+'…',size)>width)a.pop();return a.join('')+'…';}

function build(prep,opt={},width=960,height=560){
 const w=Math.max(300,width),h=Math.max(260,height),shapes=[],picks=[],bg=opt.dark?'#101827':'#ffffff',ink=opt.dark?'#f1f5f9':'#202c3c',grid=opt.dark?'#46556c':'#d7e0eb';
 const camera=opt.camera||{az:38,el:26,zoom:1},mode=opt.mode||'scatter',plane=opt.plane||'3d',scales=opt.scales||['linear','linear','linear'],labels=opt.labels||['X','Y','Z'],units=opt.units||['','',''];
 const style={palette:opt.palette||'viridis',marker:opt.marker||'circle',opacity:safe(opt.opacity,.1,1,.85),size:safe(opt.size,1,14,3.8),line:safe(opt.line,.3,5,1.3),font:safe(opt.font,9,24,12)};
 const frame=frameLayout(w,h,opt),labelBoxes=[],r={width:w,height:h,bg,shapes,picks,mode,plane,bins:[],rendered:0,errorBars:0,skippedErrors:0,note:'',colourDomain:null,colourLabel:'',frame,labelBoxes,omittedLabels:0,wallPoints:0};
 const add=(type,a)=>shapes.push({type,...a}),text=(x,y,t,align='center',size=style.font,fill=ink,fixed=false)=>{
 const full=String(t),value=fitLabel(full,size,w-16),tw=textWidth(value,size);
 let left=x-(align==='center'?tw/2:align==='right'?tw:0);left=Math.min(w-8-tw,Math.max(8,left));x=left+(align==='center'?tw/2:align==='right'?tw:0);y=Math.max(size+5,Math.min(h-7,y));
 for(const dy of fixed?[0]:[0,-size*1.35,size*1.35,-size*2.7,size*2.7]){
  const yy=y+dy,box={x:left-1,y:yy-size*1.12,w:tw+2,h:size*1.35,text:value,full};
  if(box.y<2||box.y+box.h>h-2||labelBoxes.some(b=>box.x<b.x+b.w&&box.x+box.w>b.x&&box.y<b.y+b.h&&box.y+box.h>b.y))continue;
  labelBoxes.push(box);add('text',{x,y:yy,text:value,full,align,size,fill});return true;
 }r.omittedLabels++;return false;
},line=(a,b,stroke=grid,sw=1,opacity=1)=>add('line',{a,b,stroke,sw,opacity}),poly=(points,fill,stroke,sw=1,opacity=1)=>add('poly',{points,fill,stroke,sw,opacity}),rect=(x,y,width,height,fill,stroke='none',sw=1,opacity=1)=>add('rect',{x,y,width,height,fill,stroke,sw,opacity}),circle=(x,y,radius,fill,stroke='none',sw=1,opacity=1)=>add('circle',{x,y,r:radius,fill,stroke,sw,opacity});
 const unitLabel=i=>labels[i]+(units[i]?' ('+units[i]+')':'')+(scales[i]!=='linear'?' · '+scales[i]:'');

 const colourMap=(values,domain)=>C.colourMapping(values,opt.colourClasses||{},domain);
 const legend=(domain,title,map=null)=>{
  if(!domain||opt.legend===false)return;r.colourDomain=domain;r.colourLabel=title;
  const cw=Math.min(300,w*.62),x=(w-cw)/2,y=frame.legendY;
  map=map||C.colourMapping([],{method:'continuous'},domain);
  text(x+cw/2,y-9,title+(map.method==='continuous'?'':' · '+(map.edges.length+1)+' classes'),'center',style.font-1,ink,true);
  if(map.method==='continuous'){
   for(let i=0;i<48;i++)rect(x+i*cw/48,y,cw/48+.5,9,C.color(domain[0]+(domain[1]-domain[0])*i/47,domain,style.palette));
   text(x,y+21,fmt(domain[0]),'left',style.font-1,ink,true);text(x+cw,y+21,fmt(domain[1]),'right',style.font-1,ink,true);
  }else{
   const n=map.edges.length+1;for(let i=0;i<n;i++)rect(x+i*cw/n,y,cw/n+.25,9,C.color(n===1?.5:i/(n-1),[0,1],style.palette));
   for(let i=0;i<map.edges.length;i++)text(x+(i+1)*cw/n,y+21,fmt(map.edges[i]),'center',Math.max(9,style.font-2),ink,true);
   r.classEdges=map.edges.slice();r.classCounts=map.counts.slice();r.classMissing=map.missing;
  }
 };

 rect(0,0,w,h,bg);const domains=prep.domains;
 if(!prep.points.length||domains.some(d=>!d)){text(w/2,h/2,opt.emptyText||'No complete points for these axes and filters');return r;}
 const pt=prep.points,axisPair=planeAxes(plane),histAxis=safe(opt.histAxis,0,2,2)|0,binN=safe(opt.bins,2,80,24)|0;
 text(w/2,style.font+9,opt.title||'Nuclear Data 3D Studio','center',style.font+2,ink,true);
 text(w/2,style.font*2.65+9,labels.map((v,i)=>['X','Y','Z'][i]+': '+unitLabel(i)).join('  ·  '),'center',Math.max(9,style.font-1),ink,true);
 if(mode==='hist1d'||mode.startsWith('heat-')){
  const x0=frame.x0,y0=frame.y1,x1=frame.x1,y1=frame.y0;
  if(mode==='hist1d'){
   const bins=C.bins1D(pt,domains[histAxis],binN,histAxis),max=Math.max(1,...bins.map(b=>b.count)),mapping=colourMap(bins.map(b=>b.count),[0,max]);
   r.bins=bins.map(b=>({...b,loRaw:C.inverse(b.lo,scales[histAxis]),hiRaw:C.inverse(b.hi,scales[histAxis])}));
   const px=x=>x0+C.normalize(x,domains[histAxis])*(x1-x0),py=n=>y0-n/max*(y0-y1);
   bins.forEach((b,i)=>{const a=px(b.lo),bb=px(b.hi);rect(a+.5,py(b.count),Math.max(0,bb-a-1),y0-py(b.count),C.mappedColor(b.count,mapping,style.palette));if(b.count)r.picks.push({x:(a+bb)/2,y:py(b.count),bin:r.bins[i]});});
   for(let i=0;i<=4;i++){const x=domains[histAxis][0]+i*(domains[histAxis][1]-domains[histAxis][0])/4;text(px(x),y0+19,fmt(C.inverse(x,scales[histAxis])));const n=max*i/4;line([x0,py(n)],[x1,py(n)],grid,1,.55);text(x0-8,py(n)+4,fmt(n),'right');}
   line([x0,y0],[x1,y0],ink);line([x0,y0],[x0,y1],ink);text((x0+x1)/2,y0+42,unitLabel(histAxis));text(x0-8,y1-10,opt.countLabel||'Count','left');
   legend(mapping.domain,opt.countLabel||'Count',mapping);r.rendered=bins.filter(b=>b.count).length;r.note='Histogram of complete filtered XYZ rows';return r;
  }
  const [i,j]=axisPair,k=[0,1,2].find(x=>x!==i&&x!==j),d0=domains[i],d1=domains[j],bins=C.bins2D(pt,domains,binN,binN,[i,j],opt.weightKey||''),metric=({'heat-weighted':'weightedMean','heat-mean':'mean','heat-median':'median','heat-min':'min','heat-max':'max','heat-std':'std'})[mode]||'count',cd=C.extent(bins.map(b=>b[metric]));
  r.bins=bins.map(b=>({...b,x0Raw:C.inverse(b.x0,scales[i]),x1Raw:C.inverse(b.x1,scales[i]),y0Raw:C.inverse(b.y0,scales[j]),y1Raw:C.inverse(b.y1,scales[j])}));
  const px=x=>x0+C.normalize(x,d0)*(x1-x0),py=y=>y0-C.normalize(y,d1)*(y0-y1),mapping=colourMap(bins.map(b=>b[metric]),cd);
  bins.forEach((b,n)=>{rect(px(b.x0),py(b.y1),px(b.x1)-px(b.x0)+.2,py(b.y0)-py(b.y1)+.2,C.mappedColor(b[metric],mapping,style.palette));r.picks.push({x:(px(b.x0)+px(b.x1))/2,y:(py(b.y0)+py(b.y1))/2,bin:r.bins[n]});});
  for(let n=0;n<=4;n++){const x=d0[0]+n*(d0[1]-d0[0])/4,y=d1[0]+n*(d1[1]-d1[0])/4;text(px(x),y0+18,fmt(C.inverse(x,scales[i])));text(x0-7,py(y)+4,fmt(C.inverse(y,scales[j])),'right');}
  rect(x0,y1,x1-x0,y0-y1,'none',ink);text((x0+x1)/2,y0+41,unitLabel(i));text(x0-7,y1-10,unitLabel(j),'left');
  legend(mapping.domain,metric!=='count'?({weightedMean:'Weighted mean',mean:opt.meanLabel||'Mean',median:'Median',min:'Minimum',max:'Maximum',std:'Sample standard deviation'}[metric])+' '+labels[k]+(units[k]?' ('+units[k]+')':''):opt.countLabel||'Count',mapping);r.rendered=bins.length;r.note='Occupied bins only; absent bins are not zero-valued measurements'+(metric==='weightedMean'?' · Positive finite weights only; no inferred aggregate uncertainty; grey bins have no valid weights':'');return r;
 }
 const histogram=mode==='hist3d',hb=histogram?C.bins2D(pt,domains,binN,binN,[0,1]):[],maxCount=Math.max(1,...hb.map(b=>b.count)),dom=histogram?[domains[0],domains[1],[0,maxCount]]:domains,showPlane=histogram?'3d':plane;
 const P=framedProject(dom,camera,w,h,showPlane,frame),p2=v=>coords(P(v)),axisN=showPlane==='3d'?[0,1,2]:planeAxes(showPlane),low=dom.map(d=>d[0]),high=dom.map(d=>d[1]);
 const label=i=>histogram&&i===2?opt.countLabel||'Count':unitLabel(i);
 if(opt.axes!==false)for(const i of axisN){
  const end=low.slice();end[i]=high[i];line(p2(low),p2(end),ink,1.4);
  const p=P(end),a=P(low),vx=p.x-a.x,vy=p.y-a.y,len=Math.hypot(vx,vy)||1,ux=vx/len,uy=vy/len;
  text(p.x+ux*23,p.y+uy*23,label(i),ux>.25?'left':ux<-.25?'right':'center');
  const tickN=Math.max(2,Math.min(8,Math.round(opt.ticks||4)));
  for(let n=0;n<=tickN;n++){
   const v=low.slice();v[i]=low[i]+n*(high[i]-low[i])/tickN;const q=P(v),x=q.x-uy*5,y=q.y+ux*5;line([q.x,q.y],[x,y],ink,.8);
   if(opt.grid!==false)for(const j of axisN.filter(j=>j!==i)){const z=v.slice();z[j]=high[j];line(p2(v),p2(z),grid,.8,.44);}
   if(n===0&&i!==axisN[0])continue;text(x-uy*10,y+ux*10+3,fmt(histogram&&i===2?v[i]:C.inverse(v[i],scales[i])),Math.abs(uy)>.5?(uy>0?'right':'left'):'center',style.font-2);
  }
 }
 if(histogram){
  const cd=[0,maxCount],mapping=colourMap(hb.map(b=>b.count),cd),faces=[];r.bins=hb.map(b=>({...b,x0Raw:C.inverse(b.x0,scales[0]),x1Raw:C.inverse(b.x1,scales[0]),y0Raw:C.inverse(b.y0,scales[1]),y1Raw:C.inverse(b.y1,scales[1])}));
  for(const [i,b] of hb.entries()){
   const x0=b.x0,x1=b.x1,y0=b.y0,y1=b.y1,z0=0,z1=b.count,vertices=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(P),clr=C.mappedColor(b.count,mapping,style.palette);
   for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])faces.push({points:f.map(i=>coords(vertices[i])),depth:mean(f.map(i=>vertices[i].depth)),fill:clr,opacity:f[0]===4?.96:.63});
   r.picks.push({...P([(x0+x1)/2,(y0+y1)/2,z1]),bin:r.bins[i]});
  }
  faces.sort((a,b)=>b.depth-a.depth).forEach(f=>poly(f.points,f.fill,bg,.55,f.opacity));legend(mapping.domain,opt.countLabel||'Count',mapping);r.rendered=hb.length;r.note='3D histogram: vertical axis is count, not the selected Z observable';return r;
 }
 let points=pt,limit=Math.max(1,Math.floor(opt.renderLimit||pt.length));if(pt.length>limit){const stride=pt.length/limit;points=Array.from({length:limit},(_,i)=>pt[Math.floor(i*stride)]);r.note='Deterministic display sample; exports include every filtered point';}
 const mapping=opt.pointColourMapping||colourMap(pt.map(p=>p.colour),prep.colourDomain);
 const screen=points.map(point=>({...P(point.v),point})).sort((a,b)=>b.depth-a.depth),clr=p=>C.mappedColor(p.colour,mapping,style.palette);
 if((mode==='surface'||mode==='wireframe')&&showPlane==='3d'){
  const faces=C.mesh(points).map(q=>({q,p:q.map(v=>P(v.v))})).sort((a,b)=>mean(b.p.map(v=>v.depth))-mean(a.p.map(v=>v.depth)));
  for(const {q,p} of faces){const vals=q.map(x=>x.colour).filter(finite),colour=vals.length?C.mappedColor(mean(vals),mapping,style.palette):'#9ca3af';poly(p.map(coords),mode==='wireframe'?'none':colour,colour,style.line,mode==='wireframe'?.75:.46);}
  r.note+=(r.note?' · ':'')+'Observed-grid facets only; no missing lattice cells interpolated';
 }
 if(mode==='lines'||opt.connect===true){const group=opt.group||'Z',order=group==='Z'?'N':'Z';for(const [a,b] of C.segments(points,group,order,opt.adjacent!==false))line(p2(a.v),p2(b.v),clr(a),style.line,.66);}
 if(mode==='stems'&&showPlane==='3d')for(const q of screen){const v=q.point.v.slice();v[2]=low[2];line(p2(v),coords(q),clr(q.point),style.line,.55);}
 if(showPlane==='3d'){
  const planes=C.enabledPlanes(opt.wallPlanes);
  for(const plane of planes)for(const p of points){const v=C.projectToPlane(p.v,dom,plane),q=P(v);if(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h){circle(q.x,q.y,Math.max(1,style.size*.47),clr(p),'none',1,.26);r.wallPoints++;}}
  if(planes.length)r.note+=(r.note?' · ':'')+'Wall projections '+planes.map(x=>x.toUpperCase()).join('/')+': same observed XYZ records; no extra measurements';
 }
 for(const q of screen){
  const point=q.point,colour=clr(point),selected=opt.selected===point.row.id,err=opt.errorMode||'none';
  if(err!=='none'&&(err!=='selected'||selected))for(const i of (err==='z'?[2]:axisN)){
   if(!axisN.includes(i))continue;const d=point.ds[i];if(d.s===null||d.s<=0)continue;
   const a=point.v.slice(),b=point.v.slice(),lo=C.transform(d.v-d.s,scales[i]),hi=C.transform(d.v+d.s,scales[i]);if(lo===null||hi===null||!finite(lo)||!finite(hi)){r.skippedErrors++;continue;}
   a[i]=lo;b[i]=hi;const A=P(a),B=P(b);line(coords(A),coords(B),colour,style.line,.7);
   const dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy)||1;for(const p of [A,B])line([p.x-dy/n*3,p.y+dx/n*3],[p.x+dy/n*3,p.y-dx/n*3],colour,style.line,.7);r.errorBars++;
  }
  if(opt.points!==false||['scatter','stems','lines'].includes(mode)){
   const sizeValue=C.field(point.row,opt.sizeKey)?.v,sd=opt.sizeDomain,sz=style.size*(finite(sizeValue)&&sd?(.55+1.55*Math.max(0,Math.min(1,C.normalize(sizeValue,sd)))):1);
   const estimated=point.ds.some(d=>d.estimated||d.sigmaEstimated),fill=estimated?bg:colour,stroke=estimated?colour:selected?ink:'none';
   if(style.marker==='square')rect(q.x-sz,q.y-sz,2*sz,2*sz,fill,stroke,1,style.opacity);
   else if(style.marker==='triangle')poly([[q.x,q.y-sz*1.25],[q.x-sz,q.y+sz],[q.x+sz,q.y+sz]],fill,stroke,1,style.opacity);
   else if(style.marker==='diamond')poly([[q.x,q.y-sz],[q.x+sz,q.y],[q.x,q.y+sz],[q.x-sz,q.y]],fill,stroke,1,style.opacity);
   else circle(q.x,q.y,sz,fill,stroke,1,style.opacity);
   const overlayPalette={magic:'#d97706',isomer:'#8b5cf6',r:'#0d9488',rp:'#ea580c',sn:'#2563eb',s2n:'#1e40af',sp:'#dc2626',s2p:'#991b1b'};
   const marked=(opt.overlayKeys||[]).filter(k=>point.row.overlays?.includes(k));
   marked.forEach((k,i)=>circle(q.x,q.y,sz+2+i*2.2,'none',overlayPalette[k]||ink,1.3,.9));
   if(selected){circle(q.x,q.y,sz+4,'none','#e5484d',1.8);if(opt.labelsVisible!==false)text(q.x+sz+7,q.y-7,point.row.label+' '+(point.row.state||''),'left');}
   if(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h)r.picks.push({...q,radius:sz});
  }
 }
 legend(mapping.domain,opt.colourLabel||labels[2],mapping);r.rendered=points.length;const ov=(opt.overlayKeys||[]).filter(k=>points.some(p=>p.row.overlays?.includes(k)));if(ov.length){r.note+=(r.note?' · ':'')+'Overlay markers: '+ov.join(', ');}return r;
}
function canvas(scene,c,scale=1){
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,scene.width,scene.height);
 for(const a of scene.shapes){c.save();c.globalAlpha=a.opacity??1;c.lineWidth=a.sw||1;c.strokeStyle=a.stroke==='none'?'transparent':a.stroke||'#000';c.fillStyle=a.fill==='none'?'transparent':a.fill||'#000';
  if(a.type==='text'){c.font=(a.size||12)+'px system-ui, sans-serif';c.textAlign=a.align||'center';c.textBaseline='alphabetic';c.fillText(a.text,a.x,a.y);}
  else if(a.type==='line'){c.beginPath();c.moveTo(...a.a);c.lineTo(...a.b);c.stroke();}
  else if(a.type==='rect'){if(a.fill!=='none')c.fillRect(a.x,a.y,a.width,a.height);if(a.stroke&&a.stroke!=='none')c.strokeRect(a.x,a.y,a.width,a.height);}
  else if(a.type==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}
  else if(a.type==='poly'){c.beginPath();a.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(a.fill!=='none')c.fill();if(a.stroke&&a.stroke!=='none')c.stroke();}c.restore();
 }
}
function svg(scene){
 const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[x]));
 const n=x=>Number(x.toFixed(5)),sty=a=>' fill="'+esc(a.fill||'none')+'" stroke="'+esc(a.stroke||'none')+'" stroke-width="'+n(a.sw||1)+'" opacity="'+n(a.opacity??1)+'"';
 return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'" viewBox="0 0 '+scene.width+' '+scene.height+'"><title>Nuclear Data 3D Studio</title>'+scene.shapes.map(a=>{
  if(a.type==='text')return '<text x="'+n(a.x)+'" y="'+n(a.y)+'" font-family="system-ui,sans-serif" font-size="'+a.size+'" text-anchor="'+({left:'start',right:'end',center:'middle'}[a.align]||'middle')+'" fill="'+esc(a.fill)+'">'+esc(a.text)+'</text>';
  if(a.type==='line')return '<line x1="'+n(a.a[0])+'" y1="'+n(a.a[1])+'" x2="'+n(a.b[0])+'" y2="'+n(a.b[1])+'"'+sty(a)+'/>';
  if(a.type==='rect')return '<rect x="'+n(a.x)+'" y="'+n(a.y)+'" width="'+n(a.width)+'" height="'+n(a.height)+'"'+sty(a)+'/>';
  if(a.type==='circle')return '<circle cx="'+n(a.x)+'" cy="'+n(a.y)+'" r="'+n(a.r)+'"'+sty(a)+'/>';
  if(a.type==='poly')return '<polygon points="'+a.points.map(p=>p.map(n).join(',')).join(' ')+'"'+sty(a)+'/>';return '';
 }).join('')+'</svg>';
}
return Object.freeze({build,canvas,svg,planeAxes,frameLayout,framedProject,textWidth});
});
