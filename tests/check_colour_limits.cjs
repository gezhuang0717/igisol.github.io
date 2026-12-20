// Run with node tests/check_colour_limits.cjs
const C=require('../static/js/nuclear-3d-core.js'), assert=require('node:assert/strict');
for(const [a,b] of [[-2.31,8.73],[1.23,9.87],[-9.87,-1.23],[-0.0012,0.00862],[3.14,3.15]]){
 const data=[a,b,null,NaN];
 const domain=C.colourMapping(data,{method:'continuous',roundOut:true}).domain;
 assert(domain[0]<=a && domain[1]>=b);
 assert(domain[1]-domain[0]<=(b-a)*1.200001);
 for(let count=2;count<=20;count++){
  const m=C.colourMapping(data,{method:'equal',count,roundOut:true});
  assert.deepEqual(m.domain,domain);
  assert.equal(m.edges.length,count-1);
  assert.equal(m.missing,2);
 }
 assert.deepEqual(C.colourMapping(data,{method:'continuous'}).domain,[a,b]);
 assert.deepEqual(C.colourMapping(data,{roundOut:true,lo:a,hi:b}).domain,[a,b]);
 const z=C.colourMapping(data,{method:'zero',roundOut:true}).domain;
 assert.equal(z[0],-z[1]);
}
assert.deepEqual(C.colourMapping([-2.31,8.73],{roundOut:true,method:'equal'}).domain,[-3,9]);
assert.equal(C.colourMapping([null,NaN]).domain,null);
console.log('Colour domains passed');
