const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../static/js/chart-export.js');
function context(){
  const calls=[],grad={addColorStop:(...a)=>calls.push(['stop',...a])};
  const ctx={calls,save(){},restore(){},createLinearGradient(){return grad;},
    measureText(s){return {width:String(s).length*6}},fillRect(...a){calls.push(['rect',...a])},
    strokeRect(){},fillText(...a){calls.push(['text',...a])},beginPath(){},moveTo(){},lineTo(){},stroke(){}};
  return ctx;
}
test('export unchecked adds no height and paints nothing',()=>{
  const c=context();assert.equal(E.drawKey(c,400,1,{items:[['red','test']]},false),0);assert.deepEqual(c.calls,[]);
});
test('continuous export uses exact palette and includes endpoint labels',()=>{
  const c=context(),mode={lo:-.3,hi:.4,div:true};
  const h=E.drawKey(c,400,1,{bar:{mode,lo:'-0.3',hi:'0.4',zero:3/7},items:[['#e5e7eb','Unknown']]},true);
  assert.ok(h>24);assert.equal(c.calls.filter(x=>x[0]==='stop').length,65);
  assert.ok(c.calls.some(x=>x[0]==='text'&&x[1]==='-0.3'));
  assert.ok(c.calls.some(x=>x[0]==='text'&&x[1]==='0.4'));
  assert.ok(c.calls.some(x=>x[0]==='text'&&x[1]==='0'));
  assert.equal(E.palette(-mode.lo/(mode.hi-mode.lo),mode),'hsl(0,80%,96%)');
});
test('categorical export wraps and measure pass never paints',()=>{
  const c=context(),key={items:Array.from({length:10},(_,i)=>['red','category '+i])};
  const h=E.drawKey(c,150,1,key,true,false);
  assert.ok(h>24);assert.deepEqual(c.calls,[]);
  assert.equal(E.drawKey(c,150,1,key,true,true),h);
  assert.equal(c.calls.filter(x=>x[0]==='text').length,10);
});
