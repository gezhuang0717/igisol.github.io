const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../static/js/periodic-table-core.js'),S=2.354820045;
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)>>>0;let v=seed;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// events drawn one by one, independently of the binned model used by the fit
function sample(peaks,{lo=-200,bw=5,bins=80}={},r){const counts=new Array(bins).fill(0);for(const p of peaks)for(let i=0;i<p.n;i++){const k=Math.floor((p.x+gauss(r)*p.w/S-lo)/bw);if(k>=0&&k<bins)counts[k]++;}return {lo,bw,counts};}
test('one peak: centre, area and their uncertainties agree with the exact expectations',()=>{
  const r=rng(1),pulls=[],areas=[];for(let i=0;i<300;i++){const f=P.fitPeaks({...sample([{x:3,n:400,w:50}],{},r),starts:[{x:0,n:300,w:50}]});assert.ok(f.converged&&f.determined);assert.ok(Math.abs(f.peaks[0].ex/(50/S/20)-1)<0.02);assert.ok(Math.abs(f.peaks[0].n-400)<1);pulls.push((f.peaks[0].x-3)/f.peaks[0].ex);areas.push(f.chi2/f.ndf);}
  const mean=pulls.reduce((a,b)=>a+b)/300,sd=Math.sqrt(pulls.reduce((a,b)=>a+(b-mean)**2,0)/299);assert.ok(Math.abs(mean)<0.2,`${mean}`);assert.ok(sd>0.88&&sd<1.12,`${sd}`);const c=areas.reduce((a,b)=>a+b)/300;assert.ok(c>0.9&&c<1.1,`${c}`);
});
test('two overlapping peaks: unbiased when both are fitted, pulled towards the hidden one when only one is',()=>{
  const r=rng(2),two=[],one=[],pull=[];for(let i=0;i<200;i++){const d=sample([{x:0,n:1000,w:50},{x:40,n:500,w:50}],{},r),f=P.fitPeaks({...d,starts:[{x:0,n:900,w:50},{x:40,n:600,w:50}]});two.push(f.peaks[0].x);pull.push(f.peaks[0].x/f.peaks[0].ex);one.push(P.fitPeaks({...d,starts:[{x:0,n:1000,w:50}]}).peaks[0].x);}
  const mean=a=>a.reduce((x,y)=>x+y)/a.length,m=mean(pull),sd=Math.sqrt(mean(pull.map(x=>(x-m)**2)));assert.ok(Math.abs(mean(two))<0.6,`${mean(two)}`);assert.ok(sd>0.85&&sd<1.15,`${sd}`);assert.ok(Math.abs(mean(one)-40/3)<0.6,`${mean(one)}`);
});
test('a common free width is recovered with its uncertainty',()=>{
  const f=P.fitPeaks({...sample([{x:-60,n:4000,w:60},{x:70,n:4000,w:60}],{},rng(3)),freeWidth:true,starts:[{x:-50,n:3000,w:50},{x:60,n:3000,w:50}]});assert.ok(Math.abs(f.scale-1.2)<4*f.escale&&f.escale<0.02,`${f.scale} ${f.escale}`);
});
test('the number of peaks is found from the data and noise is not taken for a peak',()=>{
  let right=0,single=0;for(let i=0;i<20;i++){const a=P.findPeaks({...sample([{x:-90,n:600,w:50},{x:0,n:600,w:50},{x:55,n:600,w:50}],{},rng(100+i)),width:50});if(a.peaks.length===3)right++;if(P.findPeaks({...sample([{x:0,n:600,w:50}],{},rng(200+i)),width:50}).peaks.length===1)single++;}
  assert.ok(right>=18,`${right}`);assert.ok(single>=18,`${single}`);
});
test('bins wider than a peak, empty spectra and impossible input are handled',()=>{
  const f=P.fitPeaks({...sample([{x:1,n:500,w:4}],{bw:20,bins:20},rng(5)),starts:[{x:5,n:400,w:4}]});assert.ok(f===null||Number.isFinite(f.peaks[0].x));
  assert.equal(P.fitPeaks({lo:0,bw:1,counts:[0,0,1],starts:[{x:1,n:1,w:1}]}),null);assert.throws(()=>P.fitPeaks({lo:0,bw:1,counts:[5,5],starts:[{x:1,n:1,w:0}]}));
  const same=P.fitPeaks({...sample([{x:0,n:500,w:50}],{},rng(6)),starts:[{x:0,n:250,w:50},{x:0,n:250,w:50}]});assert.equal(same.determined&&same.peaks.every(p=>p.ex!==null&&p.ex<1),false);
});
test('exponential tail and flat background: areas, centres and uncertainties stay right',()=>{
  const q=P.peakShape(1.5);let area=0,mean=0;for(let z=-8;z<40;z+=0.01){area+=q.pdf(z)*0.01;mean+=z*q.pdf(z)*0.01;}assert.ok(Math.abs(area-1)<1e-4&&Math.abs(mean-1.5)<1e-3,`${area} ${mean}`);
  for(const z of [-3,0,2,6])assert.ok(Math.abs((q.cdf(z+1e-3)-q.cdf(z-1e-3))/2e-3-q.pdf(z))<1e-4);
  const r=rng(9),poisson=(m,u)=>{let k=0,p=Math.exp(-m),s=p,x=u();while(x>s&&k<5000){k++;p*=m/k;s+=p;}return k;},pull=[],bias=[];
  for(let i=0;i<150;i++){const sp={lo:-200,bw:5,bins:100,background:3,tail:1.5,peaks:[{x:4,n:800,s:20}]},f=P.fitPeaks({lo:-200,bw:5,counts:P.countSpectrum(sp,r,poisson),tail:1.5,background:true,starts:[{x:0,n:600,w:20*S}]});assert.ok(f.determined&&f.converged);pull.push((f.peaks[0].x-4)/f.peaks[0].ex);bias.push((f.background-3)/f.ebackground);}
  const m=a=>a.reduce((x,y)=>x+y)/a.length,sd=Math.sqrt(m(pull.map(x=>(x-m(pull))**2)));assert.ok(Math.abs(m(pull))<0.3&&sd>0.85&&sd<1.15,`${m(pull)} ${sd}`);assert.ok(Math.abs(m(bias))<0.4,`${m(bias)}`);
});
test('fifteen neighbouring peaks are all found and the fit describes the counts',()=>{
  const at=[2.006,4.233,-5.682,5.9,-8.027,-8.817,9.988,11.1,11.98,-12.48,13.3,-14.14,-16.5,20.5,0],w=0.809,f=P.findPeaks({...sample(at.map(x=>({x,n:400,w})),{lo:-20,bw:0.12,bins:360},rng(11)),width:w});
  assert.equal(f.peaks.length,at.length);assert.ok(f.chi2<f.ndf+5*Math.sqrt(2*f.ndf),`${f.chi2} / ${f.ndf}`);
});
