const assert=require('node:assert/strict');
for(const year of ['2020','2026']){
 const c=require(process.argv[2]||'../static/js/physics.js').catalogue(require(__dirname+'/../static/data'+'/nuclear-states'+(year==='2020'?'':year)+'.json'),require(__dirname+'/../static/data'+'/ame'+year+'.json'));
 function lookup(q){const {name,index}=c.parseNuclide(q);return c.lookupState(name,index)?.id}
 for(const s of c.ground.values()){
  for(const q of [s.A+s.element,s.A+s.element.toLowerCase(),s.element+'-'+s.A])assert.equal(lookup(q),s.id,q);
 }
 for(const s of c.states.values())assert.equal(lookup(s.A+s.element+'['+s.source_state_index+']'),s.id);
 for(const q of ['158Pm','Pm-158','158PM','¹⁵⁸Pm','Pm 158','158pm','158Pm[g]']){
   assert.equal(lookup(q),'61-97-0');assert.equal(c.resolve(q).atoms[0].state.id,'61-97-0')
 }
 for(const q of ['99mTc','99Tcm','99Tc[m]','Tc-99m','99Tc*','99m1Tc'])assert.equal(lookup(q),'43-56-1',q);
 assert.equal(lookup('32Pm'),undefined);
 assert.equal(c.resolve('158Pm2+').q,2);
 console.log(year,c.ground.size,c.states.size,'OK')
}
