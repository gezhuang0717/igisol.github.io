/* Export-only nuclide-chart color key. Uses the identical palette as the data. */
(function(host){
  'use strict';
  function ramp(t){
    return 'hsl('+((1-Math.max(0,Math.min(1,t)))*270)+',85%,52%)';
  }
  function palette(t,mode){
    t=Math.max(0,Math.min(1,t));
    if(!mode.div)return ramp(t);
    const zero=-mode.lo/(mode.hi-mode.lo),a=Math.abs(t-zero)*2;
    return 'hsl('+(t<zero?220:0)+',80%,'+(96-50*Math.min(1,a))+'%)';
  }
  function stops(mode,n=64){
    return Array.from({length:n+1},(_,i)=>[i/n,palette(i/n,mode)]);
  }
  function drawKey(ctx,width,sc,key,enabled,paint=true,top=0){
    if(!enabled)return 0;
    ctx.save();ctx.font=(11*sc)+'px system-ui';ctx.textBaseline='middle';
    const pad=12*sc,row=24*sc,gap=16*sc,box=12*sc;
    let y=top+row/2;
    if(key.bar){
      const x=pad,bw=Math.max(1,width-2*pad);
      const grad=ctx.createLinearGradient(x,0,x+bw,0);
      for(const [t,col] of stops(key.bar.mode))grad.addColorStop(t,col);
      if(paint){
        ctx.fillStyle=grad;ctx.fillRect(x,y-5*sc,bw,10*sc);
        ctx.strokeStyle='#555';ctx.lineWidth=.5*sc;ctx.strokeRect(x,y-5*sc,bw,10*sc);
        ctx.fillStyle='#222';ctx.textAlign='left';ctx.fillText(String(key.bar.lo),x,y+15*sc);
        ctx.textAlign='right';ctx.fillText(String(key.bar.hi),x+bw,y+15*sc);
        if(key.bar.zero!=null){
          const xx=x+bw*key.bar.zero;
          ctx.beginPath();ctx.moveTo(xx,y+5*sc);ctx.lineTo(xx,y+9*sc);ctx.stroke();
          ctx.textAlign='center';ctx.fillText('0',xx,y+15*sc);
        }
      }
      y+=row+12*sc;
    }
    let x=pad;
    for(const [col,label] of key.items||[]){
      const w=box+6*sc+ctx.measureText(label).width+gap;
      if(x>pad&&x+w>width-pad){x=pad;y+=row;}
      if(paint){ctx.fillStyle=col;ctx.fillRect(x,y-box/2,box,box);ctx.strokeStyle='#555';ctx.lineWidth=.5*sc;ctx.strokeRect(x,y-box/2,box,box);ctx.fillStyle='#222';ctx.textAlign='left';ctx.fillText(label,x+box+6*sc,y);}
      x+=w;
    }
    const height=y-top+row/2;
    ctx.restore();return Math.ceil(height);
  }
  const api={ramp,palette,stops,drawKey};
  host.ZGChartExport=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
