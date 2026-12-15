const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),ui=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
test('1D workspace is independent and participates in the saved session and source read',()=>{
 assert.doesNotThrow(()=>new Function(ui));
 for(const k of ['workspaceMode','chainType','chainQuantity','chainCoordinate','chainFixedZ','chainFixedN','chainFixedA','chain_hidden_series','chainScale','chainState'])assert.ok(ui.includes(k),k);
 assert.match(ui,/function render\(\)\{\s*if\(chainActive\(\)\)\{renderChain\(\);return;\}/);
 assert.match(ui,/if\(chainActive\(\)\)\{loading=false;dirty=false;.*renderChain\(\);return;\}/);
 assert.match(ui,/const axisKeys=\[[^\n]*'chainQuantity'/);assert.match(ui,/const settingsKeys=\[[^\n]*\.\.\.chainKeys/);assert.match(ui,/const settingsKeys=\[[^\n]*\.\.\.projectionGroupKeys/);
 assert.match(ui,/disabled3D\.set\(a,a\.disabled\)/);assert.match(ui,/a\.disabled=prior/);
});
test('chain exports retain hidden rows and make visibility explicit; popup strips private source data',()=>{
 const d=C.importTable('Z,N,state,source,value\n50,50,g,A,1\n50,51,m,B,2');
 const p=C.prepareChain(d.rows,{type:'isotope',fixed:50,quantity:'c4'}),out=C.chainExportRows(p,'Value','keV',[p.series[0].id]);
 assert.equal(out.rows.length,2);assert.equal(out.rows[0].at(-1),false);assert.equal(out.rows[1].at(-1),true);
 const pub=C.sanitizePopupSettings({source:'ame',workspaceMode:'chain1d',chainType:'nz',chainQuantity:'me',chain_hidden_series:'private labels',chainHighlight:'private note'});
 assert.equal(pub.settings.workspaceMode,'chain1d');assert.equal(pub.settings.chainType,'nz');assert.equal(pub.settings.chainQuantity,'me');
 assert.equal(pub.settings.chain_hidden_series,undefined);assert.equal(pub.settings.chainHighlight,undefined);
 const local=C.sanitizePopupSettings({source:'local',workspaceMode:'chain1d',chainQuantity:'c3'});assert.equal(local.settings.source,'ame');assert.equal(local.settings.chainQuantity,undefined);
});

test('R13.9.3 geometry switch is not nested inside the composite-only controls',()=>{
 assert.match(ui,/moveField\('mainGeometry',layoutBox\)/);
 assert.doesNotMatch(ui,/\['sharedLegend','mainGeometry','dragLayers','dragTarget'\]/);
 assert.match(ui,/visible\(control\.mainGeometry\.closest\('label'\),comp\|\|v\('mode'\)==='hist3d'/);
});
