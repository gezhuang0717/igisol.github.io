const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/chain-plot.js');
const gate=(g={})=>C.coordinateGate(true,g);
for(let pass=1;pass<=3;pass++){
 test('coordinate gate validation and exact disabled identity, pass '+pass,()=>{
   const rows=[[1,1],[50,66],[50,67],[51,67],[82,126]];
   const off=C.coordinateGate(false,{nMin:'broken',zMax:-1});
   assert.deepEqual(off,{enabled:false,nMin:null,nMax:null,zMin:null,zMax:null});
   assert.ok(rows.every(r=>C.inCoordinateGate(off,...r)));
   assert.deepEqual(C.coordinateGateFit(off,rows,800,600),C.chartFit(rows,800,600));
   const g=gate({nMin:'66',nMax:67,zMin:50,zMax:50});
   assert.deepEqual(rows.filter(r=>C.inCoordinateGate(g,...r)),[[50,66],[50,67]]);
   assert.ok(C.inCoordinateGate(g,50,66)&&C.inCoordinateGate(g,50,67));
   assert.ok(!C.inCoordinateGate(g,50,65)&&!C.inCoordinateGate(g,51,67));
   for(const v of [-1,1.5,Infinity,NaN,'2e2','-1','1.1','x',1000])assert.throws(()=>gate({nMin:v}));
   for(const [a,b] of [['nMin','nMax'],['zMin','zMax']])assert.throws(()=>gate({[a]:8,[b]:7}));
   assert.ok(C.inCoordinateGate(gate({nMax:67}),50,67));
   assert.ok(C.inCoordinateGate(gate({zMin:0,zMax:0}),0,1));
   assert.ok(!C.inCoordinateGate(gate(),-1,2));
   assert.ok(!C.inCoordinateGate(gate(),50,1.5));
   const v=C.coordinateGateFit(g,rows,800,600),clip=C.coordinateGateClip(g,v,800,600);
   assert.ok(v.s>0&&clip.w>0&&clip.h>0);
   assert.equal(clip.w,2*v.s);assert.equal(clip.h,v.s);
   const one=gate({nMin:259,nMax:259,zMin:130,zMax:130}),fv=C.coordinateGateFit(one,rows,390,400);
   assert.ok(Object.values(fv).every(Number.isFinite));
   assert.deepEqual(C.coordinateGateClip(off,v,800,600),{x:0,y:0,w:800,h:600});
 });
 test('independent background, missing, dim, and hard gate, pass '+pass,()=>{
   for(const background of [false,true])for(const showMissing of [false,true]){
    assert.equal(C.chartCellVisible({mine:true,hasImported:true,background,showMissing}),true);
    assert.equal(C.chartCellVisible({mine:true,hasImported:false,missing:true,background,showMissing}),background&&showMissing);
    assert.equal(C.chartCellVisible({mine:false,missing:false,background,showMissing}),true);
    assert.equal(C.chartCellVisible({mine:false,missing:true,background,showMissing}),showMissing);
    assert.equal(C.chartCellVisible({inside:false,dim:true,mine:true,hasImported:true,background,showMissing}),false);
   }
   assert.equal(C.chartCellVisible({selected:false,dim:false}),false);
   assert.equal(C.chartCellVisible({selected:false,dim:true}),true);
 });
 test('import-only coordinates and visual lattice never enter reference map, pass '+pass,()=>{
   const key=(z,n)=>z*1000+n,ref=new Map([[key(50,66),[50,66]]]),model=new Set([key(50,67)]);
   const input=new Map([[key(50,66),0],[key(50,67),-1],[key(130,260),7],[key(129,260),0],[key(129,259),NaN]]);
   const rows=C.importedOnlyRows(input,ref,model,z=>z===50?'Sn':null);
   assert.deepEqual(rows.map(r=>[r[0],r[1],r.importOnly,r[3]]),[[130,260,true,null],[129,260,true,null]]);
   assert.equal(ref.size,1);assert.equal(model.size,1);assert.equal(input.size,5);
   const g=gate({nMin:259,nMax:260,zMin:130,zMax:130});
   assert.deepEqual(C.emptyLattice(g,new Set([key(130,260)])),[[130,259]]);
   assert.equal(C.emptyLattice(gate({nMin:0}),new Set()),null);
   assert.equal(C.emptyLattice(gate({nMin:0,nMax:999,zMin:0,zMax:999}),new Set()),null);
   assert.deepEqual(C.emptyLattice(C.coordinateGate(false),new Set()),null);
 });
}
