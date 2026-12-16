const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const C=require('../static/js/nuclear-3d-core.js');
test('public example metadata excludes internal preparation narrative and preserves provenance',()=>{
 const base='static/data/examples/nudat3/',forbidden=/Matching counts|prior_audit_transcription|measurement-master transcription|await primary-table recheck|history records at|after deduplication|Publication DOIs in CSV|audit candidate/i;
 for(const p of ['static/js/nuclear-3d-ui.js','static/js/nuclide-chart.js',base+'catalogue.csv',base+'catalogue.txt',base+'README.txt',base+'JYFLTRAP_2021_2026_mass_excess.csv',base+'JYFLTRAP_2021_2026_scope.csv','static/data/jyfltrap-2021-2026/provenance.txt'])assert.doesNotMatch(fs.readFileSync(p,'utf8'),forbidden,p);
 assert.ok(!fs.existsSync('static/data/jyfltrap-2021-2026/measurement_history.csv'));assert.ok(!fs.existsSync('static/data/jyfltrap-2021-2026/missing_mass_coordinates.csv'));
 const csv=C.readTable(fs.readFileSync(base+'catalogue.csv','utf8')),txt=C.readTable(fs.readFileSync(base+'catalogue.txt','utf8'));assert.deepEqual(csv,txt);
 const d=C.readTable(fs.readFileSync(base+'JYFLTRAP_2021_2026_mass_excess.csv','utf8')),i=Object.fromEntries(d.header.map((k,i)=>[k,i]));
 assert.equal(d.rows.length,129);assert.equal(d.rows.filter(r=>r[i.evidence]==='provisional_compilation').length,93);
 assert.ok(d.rows.every(r=>r[i.doi]&&C.number(r[i.value])!==null&&r[i.state]));
});

test('measurement status and DOI survive raw numeric export',()=>{const d=C.importTable('Z,N,value,sigma,doi,evidence,assignment_status\n50,66,0,0.1,10.1234/example,provisional_compilation,as_reported');const p=C.prepare(d.rows,{keys:['c0','c1','c2']});const [h,row]=C.exportRows(p,['Z','N','ME'],['','','keV'],['linear','linear','linear']);assert.equal(row[h.indexOf('reference')],'10.1234/example');assert.equal(row[h.indexOf('publication_status')],'provisional_compilation');assert.equal(row[h.indexOf('z_value')],0);});


test('public scientific catalogue uses official citations without exposing personal repository URLs',()=>{
 const base='static/data/examples/nudat3/';
 for(const name of ['scientific-presets.json','catalogue.csv','catalogue.txt'])assert.doesNotMatch(fs.readFileSync(base+name,'utf8'),/github\.com\/gezhuang0717/i,name);
 const cfg=JSON.parse(fs.readFileSync(base+'scientific-presets.json','utf8'));
 assert.equal(cfg.inputs['tools/data/ame2026/rct1_1.mas26'].source_url,'https://amdc.impcas.ac.cn/masstables/Ame2026/rct1_1.mas26');
 assert.equal(cfg.inputs['tools/data/ame2026/nubase_1.mas26'].source_url,'https://amdc.impcas.ac.cn/masstables/Ame2026/nubase_1.mas26');
 const scenarios=cfg.presets.filter(p=>p.scenario);assert.equal(scenarios.length,2);
 const cat=C.readTable(fs.readFileSync(base+'catalogue.csv','utf8')),ix=Object.fromEntries(cat.header.map((k,i)=>[k,i]));
 for(const p of scenarios){const row=cat.rows.find(r=>r[ix.filename]===p.file);assert.ok(row);assert.equal(row[ix.source],p.scenario.baseline_url);assert.match(p.scenario.baseline_url,/^https:\/\/amdc\.impcas\.ac\.cn\/masstables\/Ame2026\//);}
});
