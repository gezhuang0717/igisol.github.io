const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
const dataset=()=>C.importTable('Z,N,value\n50,66,-91525.979\n50,67,0\n51,66,4\n51,67,8\n50,69,');
test('01 finite, missing, zero, signed and unknown uncertainty',()=>{assert.equal(C.number(''),null);assert.equal(C.number('0'),0);assert.equal(C.datum(3,null).s,null);assert.equal(C.datum(3,0).s,0);assert.equal(C.number('1e-9'),1e-9);});
test('02 arbitrary columns, quoted headers, TSV and malformed input',()=>{assert.equal(C.importTable('x\ty\tz\n1\t2\t3').rows[0].values.c2.v,3);assert.equal(C.importTable('"mass, keV",y\n-5,0').columns[0].label,'mass, keV');assert.throws(()=>C.readTable('a,a\n1,2'));assert.throws(()=>C.readTable('a,b\n1'));});
test('03 axis scale and inverse',()=>{for(const x of [-30,-1,0,1,30])assert.ok(Math.abs(C.inverse(C.transform(x,'symlog'),'symlog')-x)<1e-12);assert.equal(C.transform(0,'log'),null);assert.equal(C.transform(100,'log'),2);});
test('04 filters exclude rather than replace absent or invalid values',()=>{const p=C.prepare(dataset().rows,{keys:['c0','c1','c2'],scales:['linear','linear','log']});assert.equal(p.points.length,2);assert.equal(p.excluded.missing,1);assert.equal(p.excluded.log,2);assert.equal(C.prepare(dataset().rows,{keys:['c0','c1','c2'],parity:'ee'}).points.length,1);});
test('05 rotation and all three projections',()=>{const d=[[0,2],[0,2],[0,2]],c={az:0,el:0,zoom:1};for(const plane of ['3d','xy','xz','yz'])assert.equal(C.project([1,1,1],d,c,100,100,plane).x,50);assert.ok(C.project([2,1,1],d,c,100,100).x>50);});
test('06 observed complete grid only; chain gaps are not bridged',()=>{const p=C.prepare(dataset().rows,{keys:['c0','c1','c2']}).points;assert.equal(C.mesh(p).length,1);assert.equal(C.mesh(p.slice(0,3)).length,0);assert.equal(C.segments(p).length,2);});
test('07 conservation of histogram counts and binned means in all projections',()=>{const p=C.prepare(dataset().rows,{keys:['c0','c1','c2']});for(const axes of [[0,1],[0,2],[1,2]]){const bins=C.bins2D(p.points,p.domains,2,2,axes);assert.equal(bins.reduce((s,b)=>s+b.count,0),4);assert.ok(bins.every(b=>Number.isFinite(b.mean)));}assert.equal(C.bins1D(p.points,p.domains[2]).reduce((s,b)=>s+b.count,0),4);});
test('08 palettes, missing color',()=>{for(const k of Object.keys(C.palettes))assert.match(C.color(.5,[0,1],k),/^#[0-9a-f]{6}$/);assert.equal(C.color(null,[0,1]),'#9ca3af');});
test('09 nearest visible point and both scientific uncertainty forms',()=>{assert.equal(C.uncertainty(C.datum(-91525.979,.096),'parentheses'),'-91525.979(96)');assert.equal(C.uncertainty(C.datum(2,null),'plusminus'),'2 ± ?');assert.equal(C.nearest([{x:1,y:2}],100,100),null);});
test('10 exact raw export and safe settings',()=>{const p=C.prepare(dataset().rows,{keys:['c0','c1','c2']});const before=JSON.stringify(p);assert.match(C.exportPoints(p,['Z','N','ME'],['','','keV'],['linear','linear','linear']),/-91525\.979/);assert.equal(JSON.stringify(p),before);assert.equal(C.validatedSettings({camera:{zoom:99}},[]).camera.zoom,5);assert.match(C.delimited(['a'],[['=2+2']]),/'=2\+2/);});

test('11 default plus/minus, raw source flags, unknown and conflicting uncertainty',()=>{
 assert.equal(C.uncertainty(C.datum(-57147.859,240.01)),'-57147.859 ± 240.01');
 assert.equal(C.measurement('8.123(45)').s,.045);assert.equal(C.measurement('1.23(4)e-5').s,4e-7);
 assert.equal(C.measurement('12#34','0.1#').v,12.34);assert.equal(C.measurement('12#34','0.1#').sigmaEstimated,true);
 assert.equal(C.measurement('8.123(45)','0.046'),null);
 const d=C.importTable('Z,N,value,sigma,unit\n50,66,8.123,0.045,keV\n50,67,0.1,0.02,MeV');
 assert.equal(d.columns.filter(c=>c.key.startsWith('c2u')).length,2);
 assert.equal(d.rows[0].values.c2u0.s,.045);assert.equal(d.rows[0].values.c2u1,null);
});
test('12 XLSX ZIP structure and numeric/string/boolean cell integrity',()=>{
 const data=C.xlsx([['Z','ME','literal','flag','中文'],[50,-91525.979,'=1+1',true,'核素']]);
 const v=new DataView(data.buffer);assert.equal(v.getUint32(0,true),0x04034b50);assert.equal(v.getUint32(data.length-22,true),0x06054b50);
 assert.equal(v.getUint16(data.length-12,true),5);
 assert.equal(C.crc32(Uint8Array.from([49,50,51,52,53,54,55,56,57])),0xcbf43926);
 let p=0,files=0;while(v.getUint32(p,true)===0x04034b50){const crc=v.getUint32(p+14,true),n=v.getUint32(p+18,true),nl=v.getUint16(p+26,true),ex=v.getUint16(p+28,true),start=p+30+nl+ex;assert.equal(C.crc32(data.slice(start,start+n)),crc);p=start+n;files++;}
 assert.equal(files,5);
});

test('13 covariance must be specified; correlated difference has exact limits',()=>{
 assert.equal(C.difference(10,2,8,2).sigma,null);assert.equal(C.difference(10,2,8,2,1).sigma,0);
 assert.equal(C.difference(10,2,8,2,-1).sigma,4);
 assert.ok(Math.abs(C.difference(10,2,8,2,0).sigma-Math.sqrt(8))<1e-14);
 assert.equal(C.difference(10,2,8,2,1.1).sigma,null);
});
test('14 binned statistics preserve missing values',()=>{
 const s=C.summarize([1,2,3]);assert.equal(s.mean,2);assert.equal(s.median,2);assert.equal(s.std,1);
 assert.equal(C.summarize([1]).std,null);assert.equal(s.min,1);assert.equal(s.max,3);
});

test('15 exact state-aware source comparison, no invented uncertainty',()=>{
 const row=(Z,N,state,source,value,sigma,id)=>({Z,N,A:Z+N,state,source,id,label:'X',values:{v:C.datum(value,sigma)}});
 const ref=[row(13,9,'g','AME2026',-13.734798,.054027,'r'),row(14,9,'g','NUBASE2026',-12,.1,'fallback')];
 const ext=[row(13,9,'coordinate','NuDat',-15439,641,'e'),row(13,9,'m','NuDat',-15000,100,'isomer'),row(14,9,'g','NuDat',-13000,100,'other')];
 const d=C.compareRows(ref,ext,{referenceKey:'v',externalKey:'v',referenceFactor:1000,edition:'AME2026',externalLabel:'NuDat',allowCoordinate:true});
 assert.equal(d.rows.length,1);assert.ok(Math.abs(d.rows[0].values.delta.v-(-1704.202))<1e-8);
 assert.equal(d.rows[0].values.delta.s,null);assert.equal(d.rows[0].values.externalSigma.v,641);
 assert.equal(d.counts.invalidState,1);assert.equal(d.counts.unmatched,1);
});

test('16 scientific exports preserve weights, marker size, raw tokens, and missing auxiliaries',()=>{
 const d=C.importTable('Z,N,value,sigma,w,size\n50,66,-2.000,0.10,1,7\n50,67,0.00,0.00,0,\n51,68,4.0,0.3,,5');
 const p=C.prepare(d.rows,{keys:['c0','c1','c2'],colourKey:'c2'}),context={panel:2,colour:{key:'c2',label:'value',unit:'keV'},weight:{key:'c4',label:'w',unit:'counts'},marker_size:{key:'c5',label:'size',unit:'fm'}};
 const original=JSON.stringify(p),[head,...rows]=C.exportRows(p,['Z','N','ME'],['','','keV'],['linear','linear','linear'],context);
 const q=rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]])));
 assert.equal(q[0].z_value,-2);assert.equal(q[0].z_raw_value_token,'raw:-2.000');assert.equal(q[0].z_raw_sigma_token,'raw:0.10');
 assert.equal(q[0].colour_sigma,.1);assert.equal(q[0].weight_value,1);assert.equal(q[0].weight_status,'positive');
 assert.equal(q[0].marker_size_value,7);assert.equal(q[0].panel,2);assert.equal(q[1].weight_status,'nonpositive_excluded');
 assert.equal(q[1].marker_size_value,null);assert.equal(q[2].weight_status,'missing');assert.equal(q[2].weight_value,null);
 assert.equal(JSON.stringify(p),original);assert.equal(new Set(head).size,head.length);
 assert.match(C.exportPoints(p,['Z','N','ME'],['','','keV'],['linear','linear','linear'],'\t',context),/raw:-2\.000/);
 assert.equal(C.exportRows(p,['Z','N','ME'],['','','keV'],['linear','linear','linear'])[1][head.indexOf('weight_status')],'unit_weight');
});
test('17 an unknown unit cannot be treated as the only known unit',()=>{
 const d=C.importTable('Z,N,value,sigma,unit\n50,66,8.123,0.045,keV\n50,67,0.1,0.02,');
 assert.equal(d.rows[0].values.c2u0.v,8.123);assert.equal(d.rows[1].values.c2u0,null);
 assert.equal(d.rows[1].values.c2uunknown.v,.1);assert.equal(d.rows[0].values.c2uunknown,null);
});

test('row-level publication DOI metadata survives imports, comparison and scientific exports',()=>{
 const data=C.importTable('Z,N,A,state,value,sigma,unit,publication_dois,evidence,source_state,assignment_status\n50,66,116,g,5,0.1,keV,10.1234/abc; 10.5678/def,literature_transcription,116Sn,as_reported\n50,67,117,g,6,0.2,keV,,primary_table,117Sn,as_reported');
 const x=data.rows[0];assert.equal(x.publication_dois,'10.1234/abc; 10.5678/def');assert.equal(x.publication_doi_urls,'https://doi.org/10.1234/abc; https://doi.org/10.5678/def');
 assert.equal(C.publicationMetadata({doi:'javascript:alert(1)'}).publication_doi_urls,'');assert.equal(C.publicationMetadata({},'https://doi.org/10.1234/ABC').publication_dois,'10.1234/ABC');
 assert.equal(C.publicationMetadata({doi:'10.1234/abc',publication_dois:'10.1234/ABC; 10.5678/def'}).publication_dois,x.publication_dois);
 for(let i=0;i<3;i++){const p=C.prepare(data.rows,{keys:['c0','c1','c4']}),[h,...rows]=C.exportRows(p,['Z','N','ME'],['','','keV'],['linear','linear','linear']);const a=Object.fromEntries(h.map((k,n)=>[k,rows[0][n]]));assert.equal(a.publication_dois,x.publication_dois);assert.equal(a.evidence_status,'literature_transcription');assert.equal(a.z_value,5);assert.equal(a.z_sigma,.1);assert.equal(a.source_state,'116Sn');assert.equal(rows[1][h.indexOf('publication_dois')],'');}
 const ref={...x,source:'AME2026',values:{me:C.datum(3,.2)}};const p=C.compareRows([ref],[x],{referenceKey:'me',externalKey:'c4',edition:'AME2026'}).rows[0];assert.equal(p.publication_dois,x.publication_dois);assert.equal(p.values.delta.v,2);assert.equal(p.values.delta.s,null);
});
