/* Export-only chart key, shared by PNG/PDF. No mutation of chart state. */
(function(host){
  'use strict';
  function makeContinuous(lo,hi,colour,lowLabel,highLabel,zero){
    if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)throw Error('colour range');
    const ts=Array.from({length:65},(_,i)=>i/64);
    if(zero&&lo<0&&hi>0)ts.push(-lo/(hi-lo));
    return {stops:[...new Set(ts)].sort((a,b)=>a-b).map(t=>[t,colour(lo+(hi-lo)*t)]),low:String(lowLabel),high:String(highLabel),zero:zero&&lo<0&&hi>0?-lo/(hi-lo):null};
  }
  function drawKey(ctx,width,sc,key,enabled,paint=true,top=0){
    if(!enabled)return 0;
    ctx.save();ctx.font=(11*sc)+'px system-ui';ctx.textBaseline='middle';
    const pad=12*sc,row=24*sc,box=12*sc,gap=12*sc;
    let y=top+row/2,x=pad;
    if(key.bar){
      const b=key.bar,bw=Math.max(1,width-2*pad);
      if(paint){
        const g=ctx.createLinearGradient(pad,0,pad+bw,0);
        for(const [t,col] of b.stops)g.addColorStop(t,col);
        ctx.fillStyle=g;ctx.fillRect(pad,y-5*sc,bw,10*sc);ctx.strokeStyle='#555';ctx.lineWidth=.5*sc;ctx.strokeRect(pad,y-5*sc,bw,10*sc);
        ctx.fillStyle='#222';ctx.textAlign='left';ctx.fillText(b.low,pad,y+15*sc,bw/2);
        ctx.textAlign='right';ctx.fillText(b.high,pad+bw,y+15*sc,bw/2);
        if(b.zero!=null){
          const xx=pad+bw*b.zero;ctx.beginPath();ctx.moveTo(xx,y+5*sc);ctx.lineTo(xx,y+9*sc);ctx.stroke();
          if(b.zero>.12&&b.zero<.88){ctx.textAlign='center';ctx.fillText('0',xx,y+15*sc);}
        }
      }
      y+=row+14*sc;
    }
    for(const [col,raw] of key.items||[]){
      const label=String(raw),w=Math.min(width-2*pad,box+6*sc+ctx.measureText(label).width+gap);
      if(x>pad&&x+w>width-pad){x=pad;y+=row;}
      if(paint){ctx.fillStyle=col;ctx.fillRect(x,y-box/2,box,box);ctx.strokeStyle='#555';ctx.lineWidth=.5*sc;ctx.strokeRect(x,y-box/2,box,box);ctx.fillStyle='#222';ctx.textAlign='left';ctx.fillText(label,x+box+6*sc,y,Math.max(1,w-box-6*sc-gap));}
      x+=w;
    }
    const height=y-top+row/2;
    ctx.restore();return Math.ceil(height);
  }
  const api={makeContinuous,drawKey};host.ZGChartExport=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
