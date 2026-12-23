const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../static/js/measure-lab-core.js'),P=require('../static/js/periodic-table-core.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),json=f=>JSON.parse(read('static/data/'+f));
const I=M.ions(json('ame2026.json'),json('nubase2026.json'),json('ionization-energies.json')),cs=I.parse('133Cs'),sn=I.parse('132Sn');
const near=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m||''} ${a} vs ${b} ± ${e}`);
// Pulls of n repeated experiments: mean 0 and width 1 within five standard errors.
function honest(n,one,name){const z=[];for(let s=1;s<=n;s++)z.push(one(s));const m=z.reduce((a,b)=>a+b)/n,w=Math.sqrt(z.reduce((a,b)=>a+(b-m)**2,0)/(n-1));near(m,0,5/Math.sqrt(n),name+' mean');near(w,1,5/Math.sqrt(2*n),name+' width');}
test('ions: ground states, isomers, molecules and charge states follow the tables',()=>{
 near(I.parse('133Cs').excess,-88070.9,1);near(I.parse('133mXe').excess-I.parse('133Xe').excess,233.221,1e-6);
 near(I.parse('178m2Hf').excess-I.parse('178Hf').excess,2446,1);near(I.parse('12C4-1H8').mass,48+8*1.00782503190,1e-6);
 near(I.parse('116Sn-16O').mass,I.parse('116Sn').mass+I.parse('16O').mass,1e-9);near(I.parse('132sn').mz,sn.mz,0);assert.equal(I.parse('99mo').name,'99Mo');assert.equal(I.parse('133mxe').name,'133mXe');
 near(I.parse('40Ca',2).mz,(I.parse('40Ca').mass-2*M.ME_U+(6.11316+11.87172)/(M.U_KEV*1000))/2,2e-9);
 for(const bad of ['999Sn','Sn','116Sn16O','','133zCs'])assert.throws(()=>I.parse(bad),RangeError,bad);assert.throws(()=>I.parse('1H',2),RangeError);
 near(M.excessOf(sn,sn.mz),sn.excess,1e-3);near(M.excessOf(I.parse('40Ca',3),I.parse('40Ca',3).mz),I.parse('40Ca').excess,1e-3);
});
const fR=M.cyclotron(cs.mz,7),fX=M.cyclotron(sn.mz,7),run=(s,o={})=>M.simulateRatio({fRef:fR,fIon:fX,pairs:12,minutes:15,sigma:.003,drift:40,seed:s,...o});
test('cyclotron frequency and mass agree: exact ratio returns the exact mass',()=>{
 near(fR,808795.01,.02);const m=M.massFromRatio({R:fR/fX,error:0},cs,sn);near(m.excess,sn.excess,1e-3);near(m.parts.reference,cs.unc*sn.mz/cs.mz,1e-6);
 const p=M.massFromRatio({R:fR/fX,error:1e-9},cs,sn,{perU:2e-10,rest:3e-9}).parts;near(p.frequency,1e-9*cs.mz*M.U_KEV,1e-9);near(p.shift,2e-10*(cs.mz-sn.mz)*sn.mz*M.U_KEV,1e-9);near(p.rest,3e-9*sn.mz*M.U_KEV,1e-9);
});
test('a linear drift is removed by interpolation and by the common curve, not by the last reference alone',()=>{
 const pull=(how,order)=>s=>{const a=M.analyseRatio(run(s),{method:how,order});return (a.R-fR/fX)/a.inner;};
 honest(400,pull('linear'),'line');honest(400,pull('poly',1),'curve');honest(400,pull('poly','auto'),'automatic curve');
 const last=Array.from({length:100},(_,i)=>pull('before')(i+1)).reduce((a,b)=>a+b)/100;assert.ok(last<-3,String(last));
});
test('the mean of ratios that share references uses their covariance',()=>{
 const rows=run(3),{points,covariance:C}=M.ratios(rows,'linear');assert.equal(points.length,12);
 // neighbours share one reference with weight 1/2 each; others share none
 near(C[0][1]/(.25*(.003/fX)**2),1,1e-6);assert.equal(C[0][2],0);near(points[0].s**2,C[0][0],1e-30);
 const chi=Array.from({length:300},(_,i)=>M.analyseRatio(run(i+1)).chi2).reduce((a,b)=>a+b)/300;near(chi,11,5*Math.sqrt(22/300));
 const wide=Array.from({length:50},(_,i)=>M.analyseRatio(run(i+1,{hidden:12})).birge).reduce((a,b)=>a+b)/50;assert.ok(wide>2,String(wide));
 const a=M.analyseRatio(run(5,{hidden:12}));near(a.error,a.inner*a.birge,1e-20);
});
test('rows without a reference on both sides are left out, too few rows give no result',()=>{
 const rows=run(1).slice(1,-1);assert.equal(M.ratios(rows,'linear').points.length,10);assert.equal(M.ratios(rows,'before').points.length,11);
 assert.equal(M.analyseRatio(rows.filter(r=>r.k==='X')),null);assert.equal(M.polynomialRatio(run(1).slice(0,3),3),null);
});
const inst={b:.15,through:25,lap:17,laps:500};
test('time calibration with one, two, three and four references gives honest uncertainties',()=>{
 const R=['133Cs','129Xe','136Xe','130Te'].map(t=>I.parse(t));
 for(const n of [1,2,3,4])honest(1500,s=>{const r=M.random(s*7),sg=5e-4,cal=M.calibrateTof(R.slice(0,n).map(i=>({mz:i.mz,smz:i.smz,t:M.flight(inst,i.mz)+sg*M.gauss(r),s:sg})),{b0:.15+.5*M.gauss(r),sb0:.5}),m=M.massFromTime(cal,sn,M.flight(inst,sn.mz)+sg*M.gauss(r),sg),p=m.parts,f=Math.max(1,cal.birge||0);return (m.excess-sn.excess)/Math.hypot(p.time,p.references/f,p.masses/f,p.offset);},n+' references');
 const exact=M.calibrateTof(R.map(i=>({mz:i.mz,t:M.flight(inst,i.mz),s:1e-3})));near(exact.b,.15,1e-8);near(exact.a,(25+500*17)/10,1e-9);near(M.massFromTime(exact,sn,M.flight(inst,sn.mz),1e-3).excess,sn.excess,.01);
 const far=I.parse('85Rb'),at=x=>exact.band(x.mz);assert.ok(at(far)>4*at(cs));
 assert.throws(()=>M.calibrateTof([]),RangeError);assert.throws(()=>M.calibrateTof([{mz:1,t:1,s:1},{mz:1,t:1,s:1}]),RangeError);
});
test('the lap search finds the ion, and one lap more leaves only ions of the same m/q',()=>{
 const all=I.all({seconds:.01,qmax:2,attach:['1H','16O','16O-1H']}),t=M.flight(inst,sn.mz),o={t,b:.15,through:25,lap:17,ppm:5},a=M.lapMatches(all,o);
 assert.ok(all.length>20000&&a.length>20);const hit=a.find(x=>x.ion.name==='132Sn'&&x.ion.q===1);assert.equal(hit.laps,500);near(hit.dev,0,1e-6);
 for(const x of a){near(M.flight({...inst,laps:x.laps},x.ion.mz),t-x.dt,1e-9);assert.ok(Number.isInteger(x.laps));}
 const step=17*Math.sqrt(sn.mz/100),b=M.lapMatches(all,{...o,shift:step,sShift:.001});assert.ok(b.length>=1&&b.length<a.length/4&&b.every(x=>Math.abs(x.ion.mz-sn.mz)<.05));
 const m=M.mzFromShift(step,.001,17);near(m.mz,sn.mz,1e-9);near(m.s,2*sn.mz*.001/step,1e-12);
 assert.ok(!I.all({seconds:1}).some(x=>x.nuc.sym==='Be'&&x.nuc.a===8));
});
test('drift correction: held-out ions show the real width, small groups only look sharp',()=>{
 const o={hours:6,perMinute:30,share:.15,tRef:10000,tIon:9962,fwhm:25,drift:2,wave:3,period:120},ev=M.simulateDrift({...o,seed:2}),refs=ev.filter(e=>e.k==='R'),raw=M.robustWidth(refs.map(e=>e.t))*1000,scan=M.groupScan(ev,[5,50,100,1000]);
 assert.ok(raw>70);near(scan[2].kept,25,2);assert.ok(scan[0].own<23&&scan[0].kept>26);assert.ok(scan[3].kept>1.5*scan[2].kept);
 const c=M.driftCurve(refs,100),x=M.applyDrift(ev,c).filter(e=>e.k==='X').map(e=>e.t),w=M.robustWidth(x)*1000;near(w,25,3);
 near(M.median(x)/M.median(M.applyDrift(refs,c).map(e=>e.t)),.9962,3e-7); // the time ratio survives the correction
 near(M.robustWidth(Array.from({length:20001},(_,i)=>i/20001).map(u=>{let a=-6,b=6;for(let k=0;k<50;k++){const m=(a+b)/2;(1+Math.sign(m)*(1-Math.exp(-m*m*(2/Math.PI))) ** .5)/2<u?a=m:b=m;}return a;})),M.FWHM,.03);
});
test('ions per bunch: missed ions add their mean number, dividing by the efficiency biases the result',()=>{
 const o={mean:4,eff:.35,shift:5,sigma:200,bunches:20000},fit=(s,how)=>{const b=M.simulateBunches({...o,seed:s});return M.extrapolate(b.classes.filter(k=>k.bunches>=50).map(k=>({x:M.storedIons(k.n,b.perBunch,o.eff,how),y:k.y,s:k.s})),1);};
 const b=M.simulateBunches({...o,bunches:200000,seed:9});for(const k of b.classes.filter(k=>k.bunches>5000))near(k.stored,M.storedIons(k.n,b.perBunch,o.eff,'poisson'),.1);
 honest(300,s=>{const f=fit(s,'poisson');return f.value/(f.error/Math.max(1,f.birge));},'poisson');
 const mean=how=>Array.from({length:120},(_,i)=>fit(i+1,how).value).reduce((a,b)=>a+b)/120;near(mean('poisson'),0,2.5);near(mean('divide'),5*(.35+4*.65-1),1.5); // the biased value follows from the same algebra
 near(Array.from({length:60},(_,i)=>fit(i+1,'divide').slope).reduce((a,b)=>a+b)/60,5*.35,.4);
 assert.equal(M.extrapolate([{x:1,y:1,s:1}],0),null);
});
test('phase ladder: the planned times give the right turns, two far times do not',()=>{
 const plan=M.planTimes(20,5,1000);assert.equal(plan.times.at(-1),1000);assert.ok(plan.times.every((t,i)=>!i||t/plan.times[i-1]<=plan.step+1e-9));
 let right=0,wrong=0;for(let s=1;s<=300;s++){const g=808500+20*M.gauss(M.random(s+900));if(Math.abs(M.phaseLadder(M.simulatePhases({f:808500,ms:plan.times,sigma:5,seed:s}),g,20)[0].f-808500)<.2)right++;if(Math.abs(M.phaseLadder(M.simulatePhases({f:808500,ms:[1,1000],sigma:5,seed:s}),g,20)[0].f-808500)>.2)wrong++;}
 assert.ok(right>=299,String(right));assert.ok(wrong>200,String(wrong));
 honest(400,s=>{const L=M.phaseLadder(M.simulatePhases({f:808500,ms:plan.times,sigma:5,seed:s}),808500+20*M.gauss(M.random(s+5e4)),20)[0];return (L.f-808500)/L.s;},'ladder');
 const L=M.phaseLadder(M.simulatePhases({f:808500.25,ms:[1000],sigma:5,seed:1}),808500,20);near(L.reduce((a,c)=>a+c.p,0),.1,.09);assert.equal(M.planTimes(20,60,1000),null);
 for(let sg=.5;sg<45;sg+=.25){const q=M.planTimes(20,sg,1000);if(q)assert.ok(q.times.every((t,i)=>!i||t/q.times[i-1]<=q.step+1e-9),String(sg));}assert.equal(M.planTimes(20,30.5,1000),null);assert.equal(M.wrap(350),-10);
});
test('my spectrum: files with counts, with single times and with comments are read; bad ones give nothing',()=>{
 const a=M.readSpectrum('time (us);counts\n# note\n1,0;2\n1,1;5\n1,2;1\n');assert.equal(a.kind,'counts');assert.deepEqual(a.x,[1,1.1,1.2]);assert.equal(a.total,8);assert.ok(a.whole);
 const b=M.readSpectrum('10.5\n10.1\n10.3\n');assert.equal(b.kind,'events');assert.deepEqual(b.x,[10.1,10.3,10.5]);
 assert.equal(M.readSpectrum('hello\nworld'),null);assert.equal(M.readSpectrum('1,2\n2,-3\n3,4'),null);assert.equal(M.readSpectrum('1 2.5\n2 3\n3 4').whole,false);
 const h=M.binSpectrum(a,{lo:0.9,hi:1.5,bw:0.2});assert.equal(h.counts.reduce((x,y)=>x+y,0),8);
});
test('my spectrum: four fitted peaks return the masses with honest uncertainties, from events and from a histogram',()=>{
 const inst={b:0.15,through:25,lap:17,laps:500},ions=['133Cs','133I','133Te','133Sb'].map(n=>I.parse(n,1)),T=ions.map(i=>M.flight(inst,i.mz));let sum=0,n=0;
 for(let seed=1;seed<=16;seed++){const e=M.simulateEvents({peaks:T.map((t,i)=>({t,n:[3000,800,400,120][i]})),fwhm:T[0]/400,background:60,from:T[0]-0.12,to:T[3]+0.25,seed});let text=e.map(v=>v.toFixed(6)).join('\n');
  if(seed%2){const h=M.binSpectrum({kind:'events',x:e},{lo:T[0]-0.12,hi:T[3]+0.25,bw:0.002});text='time,counts\n'+h.counts.map((c,i)=>`${(h.lo+(i+0.5)*h.bw).toFixed(6)},${c}`).join('\n');}
  const f=M.fitSpectrum(P,M.readSpectrum(text),{tail:'0'});assert.equal(f.peaks.length,4);assert.ok(Math.abs(f.width*1000-T[0]/400)<1.5);const R=f.peaks[0],cal=M.calibrateTof([{mz:ions[0].mz,smz:ions[0].smz,t:R.x,s:R.ex}],{b0:0.15});
  for(const k of [1,2,3]){const m=M.massFromTime(cal,ions[k],f.peaks[k].x,f.peaks[k].ex);sum+=((m.excess-ions[k].excess)/Math.hypot(m.parts.time,m.parts.references))**2;n++;assert.equal(M.nearIons(ions,m.mz,m.error/M.U_KEV,1)[0].ion.name,ions[k].name);}}
 assert.ok(sum/n>0.5&&sum/n<1.7,'pull '+sum/n);
});
test('guess the ion: four answers that the instrument separates, one of them true',()=>{
 for(const R of [2e5,1e6])for(let seed=1;seed<=12;seed++){const q=M.question(I,{R,gap:3,far:30,seed});assert.equal(q.answers.length,4);assert.ok(q.answers.includes(q.truth));assert.ok(q.answers.every((a,i)=>Math.abs(a.mz-q.home.mz)>3*q.width&&q.answers.every((b,j)=>i===j||Math.abs(a.mz-b.mz)>3*q.width)));}
});
test('all words exist in six languages and the sub-tab is connected on every page',()=>{
 const s=read('static/js/measure-lab.js'),T=new Function('return '+s.match(/const TEXT = (\{[\s\S]*?\n  \});/)[1])();const same=new Set(['ame','st','mq']);
 for(const [k,v] of Object.entries(T)){assert.equal(v.length,6,k);assert.ok(v.every(x=>typeof x==='string'&&x),k);if(!same.has(k))for(const i of [1,4])assert.match(v[i],/[\u3040-\u30ff\u4e00-\u9fff]/,k+' '+i);for(const n of v[0].match(/\{\w\}/g)||[])assert.ok(v.every(x=>x.includes(n)),k);}
 for(const m of s.matchAll(/\bt\('([a-z_0-9A-Z]+)'(?! \+)/g))assert.ok(T[m[1]],m[1]);
 for(const m of s.matchAll(/c\.(?:number|choose|word)\('(\w+)'(?:[^)]*?label: (?:time \? '(\w+)' : )?'(\w+)')?/g))assert.ok(T[m[3]||m[1]],m[0]);
 for(const f of ['games','lab']){const h=read(`layouts/_shortcodes/${f}.html`);for(const k of ['data-measure-core="{{ "js/measure-lab-core.js"','data-measure="{{ "js/measure-lab.js"'])assert.equal(h.split(k).length,2,f+k);}
 const w=new Function('return '+read('static/js/trap-ions.js').match(/const WORDS = (\{[\s\S]*?\});/)[1])();for(const v of Object.values(w))assert.equal(v.length,5);
});
