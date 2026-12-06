const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../static/js/chart-export.js');
function context(){const calls=[],grad={addColorStop:(...a)=>calls.push(['stop',...a])};return {calls,save(){},restore(){},createLinearGradient(){return grad;},measureText(s){return {width:String(s).length*6}},fillRect(...a){calls.push(['rect',...a])},strokeRect(){},fillText(...a){calls.push(['text',...a])},beginPath(){},moveTo(){},lineTo(){},stroke(){},setLineDash(...a){calls.push(['dash',...a]);},arc(){},fill(){}};}
test('unchecked export adds no height or drawing',()=>{const c=context();assert.equal(E.drawKey(c,400,1,{items:[['red','test']]},false),0);assert.deepEqual(c.calls,[]);});
test('continuous colorbar uses exact current bounds and caller palette',()=>{const c=context(),bar=E.makeContinuous(-3,7,v=>'rgb('+Math.round(v+3)+',0,0)','-3','7 keV',true);assert.equal(bar.zero,.3);assert.equal(bar.stops[0][1],'rgb(0,0,0)');assert.equal(bar.stops.at(-1)[1],'rgb(10,0,0)');assert.ok(bar.stops.some(([t])=>t===.3));assert.ok(E.drawKey(c,400,1,{bar},true)>24);assert.ok(c.calls.some(x=>x[0]==='text'&&x[1]==='7 keV'));});
test('classified color key wraps without clipping and measure pass paints nothing',()=>{const c=context(),key={items:Array.from({length:12},(_,i)=>['red','class '+i])};const h=E.drawKey(c,150,1,key,true,false);assert.ok(h>24);assert.deepEqual(c.calls,[]);assert.equal(E.drawKey(c,150,1,key,true,true),h);assert.equal(c.calls.filter(x=>x[0]==='text').length,12);});

test('caption wraps naturally and measurement and rendering heights agree',()=>{
 const c=context(),text='Decay mode · NUBASE2026 reference data · theoretical mass boundaries · Sₙ = 0: 80 crossing segments · fixed process path';
 const height=E.drawCaption(c,160,1,text,false);assert.ok(height>40);assert.deepEqual(c.calls,[]);
 assert.equal(E.drawCaption(c,160,1,text,true),height);
 const lines=c.calls.filter(x=>x[0]==='text');assert.ok(lines.length>1);
 assert.ok(lines.every(x=>x.length===4&&c.measureText(x[1]).width<=136));
});
test('overlay legend uses line and path symbols, with opt-out',()=>{
 const c=context(),key={items:[['blue','Sn = 0',{kind:'line',dash:[6,4]}],['orange','r path',{kind:'dot'}]]};
 assert.equal(E.drawKey(c,400,1,key,false),0);
 assert.ok(E.drawKey(c,400,1,key,true)>0);
 assert.ok(c.calls.some(x=>x[0]==='dash'&&x[1][0]===6));
});
