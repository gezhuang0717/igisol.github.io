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
  assert.ok(text.startsWith(format==="csv"?"\uFEFFsection,edition":"\uFEFFAME2026 / NUBASE2026 — Scientific reference evidence"));
  for(const value of ["7180 10","79.8","20.2","100.0","1982DE03","1969BL16","https://"])assert.ok(text.includes(value),value);
 }
 assert.throws(()=>E.serializeEvidence(tc,"43-59-0","json"));
});

test("user-reported 193W, 202Au and 203Hg exports retain sources and clarify units/attribution",()=>{
 const w=E.evidenceTable(find("74-119-0"),"74-119-0"),au=E.evidenceTable(find("79-123-0"),"79-123-0"),hg=E.evidenceTable(find("80-123-0"),"80-123-0");
 assert.equal(w[0].ensdf_cutoff_year,"2017");assert.equal(w[0].listed_influence_percent,"");
 assert.equal(w[0].listed_equation_count,0);
 const a=au.filter(r=>r.section==="input_equation_candidate");
 assert.equal(a.length,5);assert.equal(a[0].input_value,"-26202");assert.equal(a[0].input_sigma_1s,"34");assert.equal(a[0].value_unit,"µu");
 assert.equal(a[0].reference_key,"");assert.equal(a[0].nsr_lookup_candidate_key,"2008CHZI");
 assert.equal(a[0].reference_status,"unverified_nsr_lookup_candidate");
 assert.equal(a[4].nsr_lookup_candidate_key,"2003WIZV");assert.equal(a[4].value_unit,"keV");
 assert.equal(a[4].adjusted_parse_status,"not_printed");assert.match(a[4].adjusted_availability,/secondary/);
 assert.equal(au[0].listed_influence_percent,"");
 assert.equal(hg[0].listed_influence_percent,"100");assert.equal(hg[0].candidate_attributed_percent,"3.4");
 assert.equal(hg[0].unassigned_influence_percent,"96.6");assert.equal(hg[0].unassigned_equation_count,1);
 const inf=hg.find(r=>r.published_influence_percent==="96.6"),avg=hg.find(r=>r.reference_field==="average");
 assert.equal(inf.ame1_candidate_equation,"203Hg(β−)203Tl");assert.equal(inf.equation_match_key,avg.equation_match_key);
 assert.equal(avg.reference_status,"averaged_input_not_a_publication");assert.equal(avg.published_influence_percent,undefined);
 assert.ok(hg.filter(r=>r.section==="input_equation_candidate").every(r=>r.published_influence_percent===undefined));
 assert.equal(E.evidenceFilename(find("80-123-0"),"80-123-0","txt"),"203Hg_g_80-123-0_AME2026_references.txt");
 const txt=E.serializeEvidence(find("80-123-0"),"80-123-0","txt");
 for(const v of ["Unassigned listed influence: 96.6 %","489.2 ± 2.","average","5. AME I","203Hg(β −)203Tl"])assert.ok(txt.includes(v),v);
});
test("strict source pair parsing, flags and conservative equation classification",()=>{
 assert.deepEqual(E.parsePrinted("8660# 100#"),{status:"parsed_pair",value:"8660",sigma:"100",valueFlag:"#",sigmaFlag:"#"});
 assert.equal(E.parsePrinted("*").status,"no_calculated_mass");
 assert.equal(E.parsePrinted("not a number").status,"raw_only_review_required");
 assert.equal(E.equationUnit("C7H14−98Ru").unit,"");
 assert.equal(E.equationUnit("140Sm−133Cs1.053").unit,"µu");
 assert.equal(E.equationUnit("204Hg(d,t)203Hg").unit,"keV");
 assert.equal(E.equationUnit("202Hg(d,p)203Hg−204Hg()205Hg").unit,"keV");
});

test("162Dy and 182W averaged inputs, equation sums, six languages and conservative exports",()=>{
 for(const [id,keys,sum] of [["66-96-0",["1982IS05","1989SC31","2006FI.A"],"118.3"],["74-108-0",["1997PR02","2011BO09","2014HU02"],"103.3"]]){
  const j=find(id),r=j.states[id],g=E.averagedGroup(j,r[6][0]);
  assert.deepEqual(g.keys,keys);assert.equal(E.primaryKey(j,r[6][0]),null);assert.equal(E.influenceCoverage(j,r).listed_influence_percent,sum);
  for(const lang of ["en","zh","fi","de","ja","fr"]){const h=E.render(j,id,lang);for(const v of [...keys,sum+"%","nc-reference-mobile-label"])assert.ok(h.includes(v),lang+":"+v)}
  const row=E.evidenceTable(j,id).find(x=>x.published_influence_percent==="100.0");assert.equal(row.reference_key,"");assert.equal(row.average_member_count,3);assert.equal(row.publication_attribution_status,"averaged_input_members_no_individual_weight");
 }
 assert.ok(E.serializeEvidence(find("66-96-0"),"66-96-0","txt").includes("10.1016/0375-9474(89)90280-7"));
 for(const j of shards)for(const [id,r] of Object.entries(j.states)){const rows=E.evidenceTable(j,id);assert.equal(rows.filter(x=>x.section==="published_equation_influence").length,r[6].length);assert.ok(rows.filter(x=>x.section==="input_equation_candidate").every(x=>x.published_influence_percent===undefined));}
});

test("all averaged primary rows are exported; unresolved short keys stay explicitly unverified",()=>{
 let count=0;
 for(const j of shards)for(const [id,r] of Object.entries(j.states)){
  const rows=E.evidenceTable(j,id),sel=E.selectedEvidence(j,id);
  for(const [i,t] of r[6].entries()){
   const g=E.averagedGroup(j,t);if(!g)continue;count++;
   if(j.equations[t[3]+"ave."]){
    assert.ok(Object.hasOwn(sel.input_candidates,t[3]+"ave."));
    assert.ok(rows.some(x=>x.section==="input_equation_candidate"&&x.equation===t[3]+"ave."&&x.reference_field==="average"));
   }
   const out=rows.filter(x=>x.section==="published_equation_influence")[i],unresolved=g.keys.filter(k=>!j.bibliography[k]);
   assert.equal(out.average_member_unresolved_reference_tokens,unresolved.join(" | "));
   assert.equal(out.reference_key,"");
  }
 }
 assert.equal(count,918);
});

test("schema v3 preserves six verified DOI additions and never attributes an ambiguous primary average",()=>{
 const j=find("74-108-0"),r=j.states["74-108-0"],rows=E.evidenceTable(j,"74-108-0");
 assert.equal(rows[0].export_schema,"ame2026-scientific-evidence-v3");
 for(const [k,d] of [["1967SP03","10.1103/PhysRev.155.1368"],["1997PR02","10.1016/S0375-9474(96)00429-0"],["2011BO09","10.1016/j.nuclphysa.2010.12.008"],["2014HU02","10.1103/PhysRevC.89.014606"]])assert.equal(E.doiFor(j,k),d);
 const t=r[6][0],mixed=structuredClone(j);
 mixed.equations[t[3]].push(["291","1","1 1","1 1","97Pr02",["1997PR02"],""]);
 assert.equal(E.primaryKey(mixed,t),null);
 assert.equal(E.averagedGroup(mixed,t),null);
});
