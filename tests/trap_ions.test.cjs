const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
test('TOF-ICR conversion: full at resonance, first zero and width follow the excitation time',()=>{
 for(const T of [.05,.2,1]){
  assert.ok(Math.abs(P.icrConversion(0,T)-1)<1e-12);
  assert.ok(P.icrConversion(Math.sqrt(3)/(2*T),T)<1e-12); // rectangular pi pulse: first zero at sqrt(3)/(2T)
  let lo=0,hi=1/T;for(let i=0;i<60;i++){const m=(lo+hi)/2;P.icrConversion(m,T)>.5?lo=m:hi=m;}
  assert.ok(Math.abs(2*lo*T-.8)<.005,String(2*lo*T)); // FWHM = 0.8/T, the width used for R = nu T/0.8
 }
 assert.ok(P.icrMean(1)<P.icrMean(.5)&&P.icrMean(.5)<P.icrMean(0));
 for(const F of [0,.3,1])assert.ok(P.icrSquare(F)>P.icrMean(F)**2);
});
test('PI-ICR: two spots are one spot width apart after the calculated time',()=>{
 const dnu=2,blur=.06,t=P.phaseTime(dnu,blur,1);
 assert.ok(Math.abs(2*Math.PI*dnu*t-2.354820045*blur)<1e-12);
 assert.ok(Math.abs(P.phaseTime(dnu,blur,2)/t-2)<1e-12);assert.equal(P.phaseTime(0,blur),Infinity);
});
test('every trap tool gets the three sub-tabs before topic-navigation connects them',()=>{
 for(const f of ['games','lab']){const s=read(`layouts/_shortcodes/${f}.html`),a=s.indexOf('js/trap-ions.js'),b=s.indexOf('js/topic-navigation.js');assert.ok(a>0&&a<b,f);for(const k of ['data-core','data-panel','data-src','data-measure-core','data-measure='])assert.ok(s.slice(a,b).includes(k),k);}
 const s=read('static/js/trap-ions.js'),words=new Function('return '+s.match(/const WORDS = (\{[\s\S]*?\});/)[1])();
 assert.deepEqual(Object.keys(words).sort(),['de','en','fi','fr','ja','zh']);for(const w of Object.values(words))assert.equal(w.filter(Boolean).length,5);
 for(const id of ['g-mr','g-tof','g-pi','penning-tools'])assert.ok(s.includes(`"${id}"`),id);
});
test('the chain plot starts with all centres, also after a paper example',()=>{
 const s=read('static/js/nuclide-chart.js');assert.ok(!/exp-filter'\)\.value='measured'/.test(s));
 assert.match(read('layouts/_shortcodes/nuclide-chart.html'),/name="nc-exp-filter" autocomplete="off"><option value="all"/);
});
