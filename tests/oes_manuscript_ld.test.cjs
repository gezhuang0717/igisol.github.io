const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../static/js/mass-surface'),P=require('../static/js/physics'),L=require('../static/oes/ld'),data=require('../static/data/ame2026.json');
test('LD5 and LD9 independently refit the 2592 measured AME2026 masses',()=>{
 const rows=L.measured(data,8);assert.equal(rows.length,2592);
 const a=L.fit(rows,.5,5),b=L.fit(rows,.365,9);
 assert.ok(Math.abs(a.rms-3.1782593062)<1e-8);
 assert.ok(Math.abs(b.rms-2.4456972703)<1e-8);
 assert.ok(Math.abs(L.dot(L.basis(50,82,.365,9),b.a)-1091.90923937)<1e-7);
 assert.equal(a.a.length,5);assert.equal(b.a.length,9);
 assert.notEqual(a.a[0],b.a[0]);
 assert.ok(Math.abs(L.fit(rows,.4,9).a[4]-b.a[4])>0.01);
 // Residuals are orthogonal to the unweighted design columns.
 for(const f of [a,b])for(let j=0;j<f.k;j++){const v=rows.map(r=>L.basis(r.z,r.n,f.p,f.k)[j]);assert.ok(Math.abs(L.dot(v,f.res))/Math.hypot(...v)<1e-8);}
});
test('Manuscript recipes use real quantity identities and valid OES anchor stencils',()=>{
 const rs=S.manuscriptExamples;assert.equal(rs.length,64);assert.equal(new Set(rs.map(r=>r.id)).size,rs.length);
 const m=new Map(data.rows.filter(r=>!r[5]).map(r=>[r[0]+','+(r[1]-r[0]),P.primitive(r[0]+','+(r[1]-r[0]),r[3],r[4])]));
 const get=(z,n)=>m.get(z+','+n);
 for(const r of rs){assert.ok(S.quantities.includes(r.q),r.id);assert.ok(r.en&&r.zh&&r.Z[0]<=r.z&&r.z<=r.Z[1]&&r.N[0]<=r.n&&r.n<=r.N[1],r.id);if(S.paper[r.q])assert.ok(S.evaluatePaper(r.q,r.z,r.n,get),r.id);}
});
test('Studio manuscript presets explicitly enable their declared N/Z and chain windows',()=>{
 const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
 const block=source.split('root.zgApplyManuscriptExample=async')[1].split('const examples=')[0];
 assert.match(block,/rangeX:true,rangeY:true,rangeZ:false,xmin:r\.N\[0\],xmax:r\.N\[1\],ymin:r\.Z\[0\],ymax:r\.Z\[1\]/);
 assert.match(block,/chainRangeX:true,chainXMin:xrange\[0\],chainXMax:xrange\[1\]/);
 assert.match(block,/xscale:'linear',yscale:'linear',zscale:'linear'/);
});
