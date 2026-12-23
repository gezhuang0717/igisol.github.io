const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../static/js/periodic-table-core.js'),near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),`${a} vs ${b}`);
const base={total:10000,lap:20,offset:0,resolving:100000,width:0.01,fromWidth:false};
test('default settings: R = 100000 at 10000 us means a 0.05 us width; 0.010 us means R = 500000',()=>{
 const a=P.mrInstrument(base);near(a.fwhm,0.05);assert.equal(a.laps,499);near(a.through,20);near(a.resolving,1e5);
 const b=P.mrInstrument({...base,fromWidth:true});near(b.resolving,5e5);near(b.fwhm,0.01);
});
test('total time = offset + through flight + laps x lap time, for any offset and lap',()=>{
 for(const o of [0,0.5,12.3])for(const lap of [7.7,20,10.8366716]){const i=P.mrInstrument({...base,offset:o,lap});near(i.offset+i.through+i.laps*i.lap,10000);assert.ok(i.through>0&&i.through<=lap+1e-6);near(i.fwhm,(10000-o)/2e5);}
});
test('time of flight scales with sqrt(m/q) and leaves the electronic offset alone',()=>{
 const i=P.mrInstrument({...base,offset:2}),x=P.mrIon(i,133,133*(1+2e-5));near(x.tof-2,9998*Math.sqrt(1+2e-5));near(x.dT,9998*(Math.sqrt(1+2e-5)-1),1e-9);near(x.lap,20*Math.sqrt(1+2e-5));assert.equal(x.laps,499);
});
test('an ion 1/R away in mass is one FWHM away in time; two equal peaks then share 23.9 % of their area',()=>{
 const i=P.mrInstrument(base),x=P.mrIon(i,133,133*(1+1e-5));near(x.separation,1,2e-5);near(P.peakOverlap(1),0.2390,1e-3);assert.equal(P.mrIon(i,133,133*(1+0.9e-5)).separated,false);assert.equal(P.mrIon(i,133,133*(1+1.1e-5)).separated,true);near(P.peakOverlap(0),1,1e-6);
});
test('fewest laps: exactly at that lap number the pair separates, one lap earlier it does not',()=>{
 for(const perLap of [0,1e-6])for(const k of [1,2])for(const ppm of [30,-80,400]){
  const o={...base,fromWidth:true,width:0.01,perLap},i=P.mrInstrument(o),mz=133*(1+ppm*1e-6),n=P.mrIon(i,133,mz,k).minLaps;assert.ok(Number.isFinite(n)&&n>0,`${ppm}`);
  const at=N=>P.mrIon(P.mrInstrument({...o,total:i.offset+i.through+N*i.lap}),133,mz,k);assert.equal(at(n).laps,n);assert.equal(at(n).separated,true,`${perLap} ${k} ${ppm} ${n}`);assert.equal(at(n-1).separated,false);
  const t=P.mrIon(i,133,mz,k).minTof;assert.ok(t<=i.through+n*i.lap+1e-6&&t>i.through+(n-1)*i.lap-1e-6);
 }
});
test('broadening that grows with every lap can make a close pair inseparable at any lap number',()=>{
 const i=P.mrInstrument({...base,fromWidth:true,width:0.01,perLap:0.001});assert.equal(P.mrIon(i,133,133*(1+1e-6)).minLaps,Infinity);assert.equal(P.mrIon(i,133,133).minLaps,Infinity);
 near(i.fwhm,Math.hypot(0.01,0.499));assert.ok(P.mrResolvingAt(i,1e6)<=20/(2*0.001)*1.0001);
});
test('a light or heavy ion leaves on another lap once it is half a lap ahead or behind',()=>{
 const i=P.mrInstrument(base),near1=P.mrIon(i,133,133*(1+1.9e-3)),far=P.mrIon(i,133,133*(1+2.2e-3)),light=P.mrIon(i,133,133*(1-8e-3));
 assert.equal(near1.laps,499);assert.equal(far.laps,498);assert.ok(light.laps>499);assert.ok(Math.abs(light.dT)<=light.lap);near(light.lapDifference,(10000/Math.sqrt(1-8e-3)-20)/20-499,1e-9);
});
test('Penning trap: R = 1e6 for 133Cs+ at 7 T needs about one second',()=>{
 const nu=P.cyclotronHz(132.905,7),T=P.ptTime(nu,1e6);assert.ok(T>0.9&&T<1.05,String(T));near(P.ptResolving(nu,T),1e6);
});
test('impossible settings are refused',()=>{for(const x of [{total:0},{lap:0},{resolving:0},{offset:10000},{offset:-1},{fromWidth:true,width:0}])assert.throws(()=>P.mrInstrument({...base,...x}));});
test('t = delay + t0 + N x lap with a typed t0: the total snaps to whole laps, and only the delay is not scaled',()=>{
 const i=P.mrInstrument({total:10000,lap:20,offset:2,outside:35,width:0.05,fromWidth:true,perLap:1e-4});assert.equal(i.laps,498);near(i.total,2+35+498*20);near(i.through,35);
 near(i.fwhm,Math.hypot(0.05,498e-4));near(i.resolving,(i.total-2)/(2*i.fwhm));near(i.limit,1e5);
 const x=P.mrIon(i,133,133*(1+1e-5));near(x.tof-2,(i.total-2)*Math.sqrt(1+1e-5));assert.throws(()=>P.mrInstrument({...base,outside:0}));
});
test('resolving power rises with the laps towards lap / (2 x width per lap)',()=>{
 const o={lap:20,offset:0,outside:20,width:0.05,fromWidth:true,perLap:1e-4},R=n=>P.mrInstrument({...o,total:20+20*n}).resolving;assert.ok(R(100)<R(1000)&&R(1000)<R(20000)&&R(20000)<1e5);near(R(1e5),1e5,1e-3);
 assert.equal(P.mrInstrument({...base,fromWidth:true}).limit,Infinity);
});
