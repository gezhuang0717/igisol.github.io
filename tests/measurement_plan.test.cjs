const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js'),near=(a,b,r=1e-9)=>assert.ok(Math.abs(a/b-1)<r,`${a} ${b}`);
const data=n=>JSON.parse(fs.readFileSync(__dirname+'/../static/data/'+n,'utf8')),nuc=P.nuclides(data('ame2026.json')),row=(s,a)=>nuc.find(n=>n.sym===s&&n.a===a),KEV=P.U_KEV;
const run=(target,o={})=>P.contaminants({nuclides:nuc,species:[],maxAtoms:0,core:'none',natural:new Set(),target,qMax:1,ppm:1000,ionization:null,isobars:true,...o}).list;
test('mass uncertainties: independent nuclides add in quadrature, common parts cancel',()=>{
 const sn=row('Sn',132),sb=row('Sb',132),x=run({z:50,a:132,q:1}).find(c=>c.core===sb&&!c.keV),mz=P.targetIon(nuc,{z:50,a:132,q:1}).mz;
 near(x.sigma*mz*KEV,Math.hypot(sn.unc,sb.unc)*KEV,1e-9);
 const iso=run({z:50,a:132,q:1},{isobars:false,isomers:[{state:'m',keV:4848.52,dE:.2,life:2.08e-6}]})[0];near(iso.sigma*mz*KEV,.2,1e-9);assert.equal(iso.life,2.08e-6);
 // The same oxygen in both ions: only the two cores remain.
 const o16={sym:'O',a:16,mass:row('O',16).mass},oxide=run({z:50,a:132,q:1,attached:[{sym:'O',a:16,n:1}]},{isobars:false,extra:[{core:sb,parts:[[o16,1]],q:1}]})[0],m2=P.targetIon(nuc,{z:50,a:132,q:1,attached:[{sym:'O',a:16,n:1}]}).mz;
 near(oxide.sigma*m2,Math.hypot(sn.unc,sb.unc),1e-9);
});
test('an ion on another lap number has the width of its own laps',()=>{
 const i=P.mrInstrument({total:20020,lap:20,offset:0,outside:20,width:.05,fromWidth:true,perLap:1e-4}),x=P.mrIon(i,133,133*1.02);assert.notEqual(x.laps,i.laps);near(x.width,Math.hypot(.05,x.laps*1e-4));near(x.resolving,x.tof/2/x.width);
 near(P.mrIon(i,133,133*(1+1e-6)).width,i.fwhm);
});
const inst=P.mrInstrument({total:10000,lap:20,offset:0,width:.05,fromWidth:true}),base={inst,nu:8e5,c:.9,blur:.06,mass:132*KEV,want:5,rate:100,eff:.3,dead:.02,most:1e9,life:Infinity};
test('uncertainty of one ion and ions needed: values by hand',()=>{
 near(P.oneIon('mr',.01,base),1/(2.354820045*1e5));near(P.oneIon('icr',1,base),.9/8e5);near(P.oneIon('pi',.5,base),.12/(2*Math.PI*8e5*.5));
 const p=P.measurementPlan('mr',.01,base);near(p.one,132*KEV/235482.0045);near(p.ions,(p.one/5)**2);near(p.cycle,.03);near(p.detected,100*.03*.3);near(p.beam,p.ions/30);near(p.after(p.beam),5);
});
test('decay: losses in the trap, while collecting, and the limit per cycle',()=>{
 near(P.survival(1,1),.5);assert.equal(P.survival(1,undefined),1);assert.equal(P.survival(1,Infinity),1);
 const c=P.ionsPerCycle(1,{rate:100,eff:1,dead:0,most:1e9,life:1});near(c.detected,100*(1-.5)/Math.LN2*.5);assert.equal(c.limited,false);
 const m=P.ionsPerCycle(1,{rate:100,eff:.5,dead:0,most:5,life:1});near(m.detected,1.25);assert.equal(m.limited,true);
 // Monte Carlo of the same cycle
 const rng=P.makeRng(7);let n=0;const N=200000;for(let i=0;i<N;i++){const age=rng(),life=-Math.log(1-rng())/Math.LN2;if(life>age+1)n++;}near(n/N*100,c.detected,.02);
});
test('best measuring time: 1.45 mean lives when collecting all the time, one mean life when the number per cycle is limited',()=>{
 const o={...base,dead:0,life:Math.LN2};let a=1,b=2;for(let i=0;i<60;i++){const m=(a+b)/2;1/m+1/(Math.exp(m)-1)>1?a=m:b=m;}
 near(P.bestTime('icr',o,1e-3,100).seconds,a,1e-4);near(a,1.4456,1e-3);near(P.bestTime('pi',{...o,most:1e-3},1e-3,100).seconds,1,1e-4);
 assert.equal(P.bestTime('icr',base,1e-3,10).edge,true);
 for(const k of ['mr','icr','pi']){const x={...o,dead:.01,life:.05,most:3},best=P.bestTime(k,x,1e-3,10),f=t=>P.measurementPlan(k,t,x).beam;for(let t=.002;t<5;t*=1.1)assert.ok(f(t)>=f(best.seconds)*(1-1e-6)||P.measurementPlan(k,t,x).ions===1,k+t);}
});
test('unwanted ions, reference ion and systematic error: values by hand',()=>{
 near(P.ionsPerCycle(.5,{rate:100,eff:.4,dead:0,most:5,load:4}).detected,.4);near(P.ionsPerCycle(.5,{rate:100,eff:.4,dead:0,most:5}).detected,2);
 const f=.25,o={...base,share:f,refIons:2,syst:1e-8},p=P.measurementPlan('icr',.4,o),n=p.detected,cyc=.42,V=1/(n*.75)+1/(2*.25);near(p.spread,V);near(p.sys,1e-8*o.mass);
 near(p.after(3600),Math.hypot(p.one*Math.sqrt(V*cyc/3600),1e-8*o.mass));near(p.after(p.beam),5);
 assert.equal(P.measurementPlan('icr',.4,{...o,syst:1e-7}).beam,Infinity);
 // Monte Carlo: difference of two averages, ion in 75 % and reference in 25 % of 400 cycles
 const rng=P.makeRng(11),g=()=>Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng()),N=[Math.round(400*.75*4),Math.round(400*.25*2)];let q=0;const M=3000;for(let i=0;i<M;i++){let a=0,b=0;for(let j=0;j<N[0];j++)a+=g();for(let j=0;j<N[1];j++)b+=g();q+=(a/N[0]-b/N[1])**2;}
 near(Math.sqrt(q/M),Math.sqrt((1/(4*.75)+1/(2*.25))/400),.05);
});
test('best share of the reference, lowest rate, shortest time that separates',()=>{
 const F=(x)=>1/(6*(1-x))+1/(1.5*x),b=P.bestShare(6,1.5);near(b,2/3);for(let x=.01;x<1;x+=.01)assert.ok(F(x)>=F(b)-1e-12);
 const o={...base,life:.3,most:5},T=7200,r=P.lowestRate('icr',.3,o,T);assert.ok(P.measurementPlan('icr',.3,{...o,rate:r}).beam<=T*(1+1e-9)&&P.measurementPlan('icr',.3,{...o,rate:r*.99}).beam>T);
 assert.equal(P.lowestRate('icr',.001,{...o,want:1e-3},T),Infinity);
 near(P.timeApart(x=>x>=.1234,1e-3,10),.1234,1e-9);assert.equal(P.timeApart(()=>false,1e-3,10),Infinity);assert.equal(P.timeApart(()=>true,1e-3,10),1e-3);
 near(P.timeApart(x=>x>=.5||x<.01,1e-3,10),.5,1e-9);
});
test('MR-TOF has its own systematic uncertainty with a least value; ions and statistics are given apart',()=>{
 const o={...base,syst:8e-9,systMr:3e-8,floorMr:1},m=P.measurementPlan('mr',.01,o),i=P.measurementPlan('icr',.4,o);
 near(m.sys,Math.max(3e-8*o.mass,1));near(i.sys,8e-9*o.mass);near(P.measurementPlan('mr',.01,{...o,mass:10e6}).sys,1);
 near(m.got(3600),m.detected*3600/m.cycle);near(m.stat(3600),m.one/Math.sqrt(m.got(3600)));near(m.after(3600),Math.hypot(m.stat(3600),m.sys));
 assert.ok(m.after(1e9)>=1);
});
