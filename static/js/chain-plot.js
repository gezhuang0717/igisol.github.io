(function (host) {
  'use strict';
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const valid = p => finite(p.x) && finite(p.y);
  function chainExtent(data, models = [], options = {}) {
    const points = data.concat(models).filter(valid);
    const xs = options.xMode === 'full' ? (options.fullX || []).filter(finite) : points.map(p => p.x);
    let x0 = xs.length ? Math.min(...xs) - 1 : 0, x1 = xs.length ? Math.max(...xs) + 1 : 1;
    const yp = options.yMode === 'data' && data.some(valid) ? data.filter(valid) : points;
    const ys = yp.flatMap(p => options.errors === false ? [p.y] : [p.y - (finite(p.e) ? p.e : 0), p.y + (finite(p.e) ? p.e : 0)]);
    let y0 = ys.length ? Math.min(...ys) : 0, y1 = ys.length ? Math.max(...ys) : 1;
    const pad = (y1 - y0) * .08 || 1; y0 -= pad; y1 += pad;
    const warnings = [], m = options.manual || {};
    for (const [mode, lo, hi] of [[options.xMode, 'x0', 'x1'], [options.yMode, 'y0', 'y1']]) {
      if (mode !== 'manual') continue;
      if (!(finite(m[lo]) && finite(m[hi]) && m[hi] > m[lo])) warnings.push(lo[0]);
      else if (lo === 'x0') { x0 = m.x0; x1 = m.x1; } else { y0 = m.y0; y1 = m.y1; }
    }
    return { x0, x1, y0, y1, warnings };
  }
  function geometry(extent, width, height, multiple = false, scale = 1, legendHeight = 0, padding = {}) {
    const L = (padding.left??62) * scale, R = (padding.right??(multiple ? 78 : 18)) * scale, T = (18+legendHeight) * scale, B = (padding.bottom??42) * scale;
    const px = x => L + (x - extent.x0) / (extent.x1 - extent.x0) * (width - L - R);
    const py = y => height - B - (y - extent.y0) / (extent.y1 - extent.y0) * (height - B - T);
    return { L, R, T, B, right: width - R, bottom: height - B, px, py, clampY: y => Math.max(T, Math.min(height - B, py(y))) };
  }
  function nearest(points, x, y, geom, radius = 24) {
    let found = null, distance = radius ** 2;
    for (const p of points.filter(valid)) {
      const dx = geom.px(p.x) - x, dy = geom.clampY(p.y) - y;
      const d = dx * dx + dy * dy;
      if (d <= distance && geom.px(p.x) >= geom.L && geom.px(p.x) <= geom.right) { found = p; distance = d; }
    }
    return found;
  }
  const connects = (a, b, step = 1) => a && b && a.g === b.g && a.series === b.series && b.x - a.x === step;
  function lineSegments(points){
    const sorted=points.filter(valid).slice().sort((a,b)=>a.x-b.x),solid=[],gaps=[];
    for(let i=1;i<sorted.length;i++){
      const a=sorted[i-1],b=sorted[i],step=b.x-a.x;
      if(a.g!==b.g||a.series!==b.series||a.styleKey!==b.styleKey||step<=0)continue;
      (step===1?solid:gaps).push([a,b]);
    }
    return {solid,gaps};
  }
  /* Segments of the "revised" curve of one chain: AME2020 points where nothing changed, the changed (New + AME2020) value where one exists.
     mode "revised": every pair of neighbouring N; mode "changed": only the pairs that touch a changed point. Returns [[pointA, pointB], ...]. */
  function revisedSegments(amePts, changedPts, mode) {
    const byX = new Map(amePts.map(p => [p.x, { p, changed: false }]));
    for (const p of changedPts) byX.set(p.x, { p, changed: true });
    const xs = [...byX.keys()].sort((a, b) => a - b), out = [];
    for (let i = 1; i < xs.length; i++) {
      if (xs[i] - xs[i - 1] !== 1) continue;
      const a = byX.get(xs[i - 1]), b = byX.get(xs[i]);
      if (mode === 'changed' && !a.changed && !b.changed) continue;
      out.push([a.p, b.p]);
    }
    return out;
  }
  /* One mass input gives one point and one legend entry: a "loaded" (New) point is dropped when its formula also contains an AME2020 mass (S_n of a
     single new mass always needs a neighbour, so it is a "New + AME2020" value) or, for plain points, when a "hybrid" point of the same input labels,
     chain and N has the same value and uncertainty. Returns a new array; other points are untouched. */
  function mergeDuplicateInputs(points) {
    const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
    const hybrids = points.filter(p => p.series === 'hybrid');
    return points.filter(p => {
      if (p.series !== 'loaded') return true;
      // Keep input-centre points when their mixed-series counterpart is not displayed.
      const labels = JSON.stringify(p.labels || []);
      return !hybrids.some(h => h.g === p.g && h.x === p.x && JSON.stringify(h.labels || []) === labels && same(h.y, p.y) && same(h.e ?? 0, p.e ?? 0));
    });
  }
  /* Horizontal marker offset (in N) of a series, so that markers with the same value do not hide each other. */
  const seriesShift = (series, dodge) => series === 'loaded' ? -dodge : series === 'hybrid' ? dodge : series === 'mine' ? -2 * dodge : series === 'loaded-isomer' ? 2 * dodge : 0;
  function rangeFor(memory, type, own) {
    return memory[type] || { c0: String(own), c1: String(own), x0: '', x1: '' };
  }
  function zoomExtent(d,factor,ax=.5,ay=.5){
    if(!(factor>0&&finite(factor)))return {...d};
    const f=Math.max(.1,Math.min(10,factor)),out={...d};
    for(const [lo,hi,a]of [['x0','x1',ax],['y0','y1',ay]]){
      const anchor=d[lo]+Math.max(0,Math.min(1,a))*(d[hi]-d[lo]);
      out[lo]=anchor+(d[lo]-anchor)*f;out[hi]=anchor+(d[hi]-anchor)*f;
    }return out;
  }
  function panExtent(d,dx,dy){return {...d,x0:d.x0+dx,x1:d.x1+dx,y0:d.y0+dy,y1:d.y1+dy};}
  function chartFit(rows,width,height){
    let maxZ=0,maxN=0;
    for(const [z,n] of rows){if(finite(z)&&finite(n)){maxZ=Math.max(maxZ,z);maxN=Math.max(maxN,n);}}
    const s=Math.min(width/(maxN+3),height/(maxZ+3));
    return {s,x:(width-(maxN+1)*s)/2,y:(height-(maxZ+1)*s)/2};
  }
  // Count only surviving algebraic primitives; cancelled inputs are not sources.
  function composition(value) {
    const ids=Object.entries(value?.terms||{}).filter(([,t])=>finite(t.c)&&Math.abs(t.c)>=1e-14).map(([id])=>id);
    const experimental=ids.filter(id=>id.startsWith('loaded:'));
    // Fixed n, 1H and alpha reference masses do not make an otherwise fully
    // new nuclide stencil mixed. They remain present in values/uncertainties.
    // Both published evaluations use the same isotopic identity keys, but
    // evaluated 2020 and 2026 masses must remain distinct primitive IDs.
    // Exclude the shared n/H/d/He4 mass anchors used by derived stencils.
    const references=new Set([1,1000,1001,2002]);
    const ame=ids.filter(id=>{
      const match=/^AME(?:2020|2026):(\d+)$/.exec(id);
      return match&&!references.has(Number(match[1]));
    });
    return {experimental,ame,mixed:experimental.length>0&&ame.length>0};
  }
  const markers=Object.freeze({circle:['●','○'],diamond:['◆','◇'],square:['■','□'],triangle:['▲','△'],down:['▼','▽'],hexagon:['⬢','⬡'],star:['★','☆']});
  // Experimental selection uses the whole AME stencil, including neighbours.
  // Models have no experimental sigma of their own; the caller supplies the
  // AME centre sigma, or the active input sigma for New / New + AME2020.
  function experimentalFilter({mode='all',centre,reference,value,active=false,affected=false,mass,maxSigma=null}) {
    if(mode==='measured'&&(!centre||centre.est||!reference||reference.est||!value||value.est))return false;
    if(mode==='loaded'&&!active||mode==='affected'&&!affected)return false;
    if(maxSigma!=null&&(!finite(maxSigma)||maxSigma<0||!mass||!finite(mass.e)||mass.e>maxSigma))return false;
    return true;
  }
  function experimentalBands(points){
    return points.filter(p=>['ame','loaded','hybrid'].includes(p.series)&&!p.est&&finite(p.y)&&finite(p.e)&&p.e>0)
      .map(p=>({...p,lo:p.y-p.e,hi:p.y+p.e}));
  }
  function residualStyle(value,reference,isModel=false){
    return {est:!isModel&&!!value.est,referenceEstimated:!!reference.est};
  }
  function markerPath(c,shape,x,y,r){
    c.beginPath();
    if(shape==='circle'||shape==='model'){c.arc(x,y,r,0,Math.PI*2);return;}
    if(shape==='square'){c.rect(x-r,y-r,2*r,2*r);return;}
    const count=shape==='diamond'?4:shape==='hexagon'?6:shape==='star'?10:3;
    const angle=shape==='down'?Math.PI/2:-Math.PI/2;
    for(let i=0;i<count;i++){
      const radius=shape==='star'&&i%2?r*.45:r*1.25,a=angle+i*2*Math.PI/count;
      const xx=x+radius*Math.cos(a),yy=y+radius*Math.sin(a);
      if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
    }c.closePath();
  }
  function paintMarker(c,shape,x,y,r,color,open=false,background='#fff'){
    markerPath(c,shape,x,y,r);c.fillStyle=open?background:color;c.strokeStyle=color;c.fill();c.stroke();
  }

  const gateKeys=['nMin','nMax','zMin','zMax'];
  function coordinateGate(enabled,raw={}){
    const gate={enabled:!!enabled,nMin:null,nMax:null,zMin:null,zMax:null};
    if(!gate.enabled)return gate;
    for(const k of gateKeys){
      const x=raw[k];if(x===null||x===undefined||String(x).trim()==='')continue;
      if(typeof x!=='number'&&!/^\d+$/.test(String(x).trim()))throw Error('Use integer N/Z limits (0–999), or leave blank.');
      const v=Number(x);if(!Number.isInteger(v)||v<0||v>999)throw Error('Use integer N/Z limits (0–999), or leave blank.');gate[k]=v;
    }
    if(gate.nMin!==null&&gate.nMax!==null&&gate.nMin>gate.nMax||gate.zMin!==null&&gate.zMax!==null&&gate.zMin>gate.zMax)throw Error('Minimum must not exceed maximum.');
    return gate;
  }
  function inCoordinateGate(g,z,n){
    if(!g||!g.enabled)return true;
    return Number.isInteger(z)&&Number.isInteger(n)&&z>=0&&n>=0&&
      (g.nMin===null||n>=g.nMin)&&(g.nMax===null||n<=g.nMax)&&(g.zMin===null||z>=g.zMin)&&(g.zMax===null||z<=g.zMax);
  }
  function coordinateGateFit(g,rows,w,h){
    if(!g?.enabled)return chartFit(rows,w,h);
    const inside=rows.filter(r=>inCoordinateGate(g,r[0],r[1]));
    let z0=Infinity,z1=-Infinity,n0=Infinity,n1=-Infinity;
    for(const [z,n] of inside){z0=Math.min(z0,z);z1=Math.max(z1,z);n0=Math.min(n0,n);n1=Math.max(n1,n);}
    z0=g.zMin??(Number.isFinite(z0)?z0:g.zMax??0);z1=g.zMax??(Number.isFinite(z1)?z1:z0);
    n0=g.nMin??(Number.isFinite(n0)?n0:g.nMax??0);n1=g.nMax??(Number.isFinite(n1)?n1:n0);
    const s=Math.max(.15,Math.min(80,w/(n1-n0+3),h/(z1-z0+3)));
    return {s,x:(w-(n1-n0+1)*s)/2-n0*s,y:(h-(z1-z0+1)*s)/2-z0*s};
  }
  function coordinateGateClip(g,v,w,h){
    if(!g?.enabled)return {x:0,y:0,w,h};
    const left=Math.max(0,Math.min(w,g.nMin===null?0:v.x+g.nMin*v.s));
    const right=Math.max(0,Math.min(w,g.nMax===null?w:v.x+(g.nMax+1)*v.s));
    const top=Math.max(0,Math.min(h,g.zMax===null?0:h-v.y-(g.zMax+1)*v.s));
    const bottom=Math.max(0,Math.min(h,g.zMin===null?h:h-v.y-g.zMin*v.s));
    return {x:left,y:top,w:Math.max(0,right-left),h:Math.max(0,bottom-top)};
  }
  // Missing values and valid special categories (including zero) must not be conflated.
  function chartCellVisible({inside=true,selected=true,dim=false,mine=false,hasImported=false,missing=false,background=true,showMissing=true}={}){
    if(!inside||!selected&&!dim)return false;
    if(mine&&!hasImported&&!background)return false;
    if(missing&&!showMissing)return false;
    return true;
  }

  function importedOnlyRows(imported,reference,model,element){
    const out=[];
    for(const [id,value] of imported){
      if(!Number.isFinite(value)||!Number.isInteger(id)||reference.has(id)||model.has(id))continue;
      const z=Math.floor(id/1000),n=id%1000;
      if(z<0||n<0||z+n<1||n>=1000)continue;
      out.push(Object.assign([z,n,element(z)||'Z'+z,null,null,0,-97,'—','',null,'',[]],{importOnly:true}));
    }
    return out;
  }
  function emptyLattice(g,covered,limit=40000){
    if(!g?.enabled||[g.nMin,g.nMax,g.zMin,g.zMax].some(x=>!Number.isInteger(x)))return null;
    const count=(g.nMax-g.nMin+1)*(g.zMax-g.zMin+1);
    if(count>limit)return null;
    const out=[];
    for(let z=g.zMin;z<=g.zMax;z++)for(let n=g.nMin;n<=g.nMax;n++)if(z+n>0&&!covered.has(z*1000+n))out.push([z,n]);
    return out;
  }

  // What the current axes show: points in view, points cut off, and error bars hidden by their own symbol.
  function viewSummary(points,d,pixelsPerUnit=0,radius=0){
    const all=points.filter(valid),inside=all.filter(p=>p.x>=d.x0&&p.x<=d.x1&&p.y>=d.y0&&p.y<=d.y1);
    return {total:all.length,inside:inside.length,outside:all.length-inside.length,small:inside.filter(p=>p.e>0&&p.e*pixelsPerUnit<radius).length};
  }
  // An extrapolated (#) evaluation value, or a new value that still needs one as a neighbour.
  const referenceExtrapolated=p=>!!p.est&&p.usesReference===true;

  // Display-only legend keys preserve arbitrary source labels in tabular sessions.
  // Hex UTF-16 code units are reversible and valid in the existing series-key grammar.
  function legendKey(styleKey){
    const s=String(styleKey);
    return 'legend:'+Array.from({length:s.length},(_,i)=>s.charCodeAt(i).toString(16).padStart(4,'0')).join('');
  }
  function visibleLegendPoints(points,hidden){
    return points.filter(p=>!hidden.has(legendKey(p.styleKey)));
  }
  function restoreLegendHidden(series){
    return new Set(Object.entries(series||{}).filter(([k,v])=>v===false&&/^legend:(?:[0-9a-f]{4})+$/.test(k)).map(([k])=>k));
  }
  const api = { viewSummary, referenceExtrapolated, legendKey, visibleLegendPoints, restoreLegendHidden, importedOnlyRows, emptyLattice, coordinateGate, inCoordinateGate, coordinateGateFit, coordinateGateClip, chartCellVisible, chainExtent, geometry, nearest, connects, lineSegments, revisedSegments, seriesShift, mergeDuplicateInputs, rangeFor, zoomExtent, panExtent, chartFit, composition, experimentalFilter, experimentalBands, residualStyle, markers, markerPath, paintMarker };
  host.ZGChainPlot = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
