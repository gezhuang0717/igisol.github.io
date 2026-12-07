const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const E=require("../static/js/nuclear-reference-evidence.js");
const dir=path.join(__dirname,"../static/data/nuclear-references2026"),idx=JSON.parse(fs.readFileSync(path.join(dir,"index.json")));
const shards=idx.shards.map(d=>{const b=fs.readFileSync(path.join(dir,d.path));assert.equal(crypto.createHash("sha256").update(b).digest("hex"),d.sha256);const j=JSON.parse(b);assert.equal(Object.keys(j.states).length,d.states);return j});
const find=id=>shards.find(j=>Object.hasOwn(j.states,id));
test("complete exact-state coverage and published influence inventory",()=>{
 const states=shards.flatMap(j=>Object.entries(j.states));assert.equal(states.length,6151);assert.equal(new Set(states.map(x=>x[0])).size,6151);
 assert.equal(states.reduce((n,x)=>n+x[1][5].length,0),15092);
 assert.equal(states.reduce((n,x)=>n+x[1][6].length,0),3421);
 assert.equal(states.filter(x=>x[1][6].length).length,1491);
 assert.equal(states.filter(x=>x[1][7].length).length,3532);
 assert.equal(states.flatMap(x=>x[1][6]).filter(t=>t[4]==="exact_text_candidate").length,3420);
});
test("182Hf recovers printed reference despite blank ASCII, plus input candidates without fabricated weights",()=>{
 const j=find("72-110-0"),r=j.states["72-110-0"],html=E.render(j,"72-110-0");
 assert.equal(r[2],"04Vo16 T");assert.equal(r[6].length,0);
 for(const k of ["2004VO16","1983BU03","1974WA14","3931 6","431 50","No published influence listed"])assert.ok(html.includes(k),k);
 assert.ok(html.includes("10.1103/PhysRevLett.93.172501"));
 assert.equal(E.paperSummary(j,r).groups.length,0);
});
test("102Tc equation influences and conservative same-paper sum; isomer stays separate",()=>{
 const j=find("43-59-0"),r=j.states["43-59-0"],s=E.paperSummary(j,r);
 assert.deepEqual(r[6].map(x=>x[1]),["79.8","20.2"]);assert.equal(s.groups.length,1);assert.equal(s.groups[0].key,"1982DE03");assert.equal(s.groups[0].percent,100);
 const html=E.render(j,"43-59-0");for(const k of ["79.8%","20.2%","100.0%","1969BL16","1982DE03","7180 10","6054 20"])assert.ok(html.includes(k),k);
 assert.equal(E.selectedEvidence(j,"43-59-1").state_id,"43-59-1");
 assert.notDeepEqual(E.selectedEvidence(j,"43-59-1").published_equation_influences,r[6]);
 assert.equal(E.render(j,"43-59-0","en","2020"),"");
});
test("unmatched 46V influence is retained, no automatic multi-paper weight and safe HTML",()=>{
 const j=find("23-23-0"),r=j.states["23-23-0"],t=r[6].find(x=>x[4]==="unresolved");assert.ok(t);assert.equal(E.primaryKey(j,t),null);
 const tc=find("43-59-0"),copy=structuredClone(tc),a=copy.equations[copy.states["43-59-0"][6][0][3]][0];a[5].push("1969BL16");assert.equal(E.primaryKey(copy,copy.states["43-59-0"][6][0]),null);
 copy.states["43-59-0"][2]="<script>alert(1)</script>";assert.ok(E.render(copy,"43-59-0").includes("&lt;script&gt;"));assert.ok(!E.render(copy,"43-59-0").includes("<script>"));
});
test("all six language renderings include the exact measurement and state",()=>{
 const j=find("43-59-0");
 for(const lang of ["en","zh","fi","de","ja","fr"])assert.match(E.render(j,"43-59-0",lang),/data-ref-state="43-59-0"/);
});

test("readable CSV/TXT evidence preserves scientific rows and never allocates weights to candidate inputs",()=>{
 const tc=find("43-59-0"),rows=E.evidenceTable(tc,"43-59-0");
 assert.deepEqual(rows.filter(r=>r.section==="published_equation_influence").map(r=>r.published_influence_percent),["79.8","20.2"]);
 const group=rows.find(r=>r.section==="candidate_publication_sum");
 assert.equal(group.candidate_publication_sum_percent,"100.0");assert.equal(group.reference_key,"1982DE03");
 assert.ok(rows.some(r=>r.section==="input_equation_candidate"&&r.reference_key==="1969BL16"));
 assert.ok(rows.filter(r=>r.section==="input_equation_candidate").every(r=>r.published_influence_percent===undefined));
 const hf=E.evidenceTable(find("72-110-0"),"72-110-0");
 assert.ok(hf.some(r=>r.section==="state_property_reference"&&r.reference_key==="2004VO16"));
 assert.ok(!hf.some(r=>r.section==="published_equation_influence"));
 assert.ok(hf.some(r=>r.section==="input_equation_candidate"&&r.input_printed==="3931 6"));
 for(const format of ["csv","txt"]){
  const text=E.serializeEvidence(tc,"43-59-0",format);
  assert.ok(text.startsWith("\uFEFFsection"+(format==="csv"?",":"\t")+"edition"));
  for(const value of ["7180 10","79.8","20.2","100.0","1982DE03","1969BL16","https://"])assert.ok(text.includes(value),value);
 }
 assert.throws(()=>E.serializeEvidence(tc,"43-59-0","json"));
});
