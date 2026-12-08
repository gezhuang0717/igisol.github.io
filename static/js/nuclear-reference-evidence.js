/* AME2026 published reference evidence, independent of evaluated mass calculations.
   Exact state IDs; primary equation attribution is a candidate, not an inferred weight.
   Public source facts only. No private repository, PDF payload, or experimental data. */
(function(host){
"use strict";
const base="https://amdc.impcas.ac.cn/masstables/Ame2026/";
const sources={nubase:base+"Kondev_2026_Chinese_Phys._C_50_120001.pdf",ame1:base+"Huang_2026_Chinese_Phys._C_50_120002.pdf",ame2:base+"Huang_2026_Chinese_Phys._C_50_120003.pdf",bibliography:base+"full_references.pdf"};
const labels={
en:["Publications, mass measurements and influence — AME2026 / NUBASE2026","Machine-extracted evidence from the original publications; candidate joins need individual review. Input and adjusted values are printed strings; consult AME I for units. The influence belongs to the measurement equation, not automatically to every paper.","Printed NUBASE reference field","State-property and comment references","Published mass-adjustment influence (%)","Sum of listed influences by uniquely matched primary candidate publication","AME I input-equation candidates (explicit state mention or published influence join)","No published influence listed for this state; this is not zero influence.","No extracted records in this section; not proof of no measurement.","Unassigned equation terms (ambiguous or unresolved publication attribution)","Loading and verifying published evidence…","Reference evidence unavailable; retry the state selection.","Save selected evidence","Equation","Influence (%)","Candidate paper / NSR","Source PDF","Degree / status","Input (printed)","Adjusted (printed)","Laboratory","Reference field","Join / resolution","Property / source","Exact state not present in the extracted archive."],
zh:["文献、质量测量及影响系数 — AME2026 / NUBASE2026","原始出版物的机器提取结果；候选匹配需逐条核验。输入与调整值保留原始字符串，单位见 AME I。影响系数对应测量方程，不自动归属于每篇文献。","NUBASE 印刷参考文献栏","核态性质及备注文献","公布的质量调整影响系数 (%)","唯一匹配一级输入候选文献的已列影响系数之和","AME I 输入方程候选（明确核态提及或影响系数匹配）","未列出该核态的影响系数；不等于零影响。","未提取到本节记录；不等于没有测量。","无法唯一归属文献的方程项","正在加载并校验出版物依据…","文献依据不可用；请重新选择核态。","保存该核态依据","方程","影响系数 (%)","候选文献 / NSR","原始 PDF","级别 / 状态","输入值（原文）","调整值（原文）","实验室","文献栏","匹配状态","性质 / 来源","提取库无该精确核态。"],
fi:["Julkaisut, massamittaukset ja vaikutus — AME2026 / NUBASE2026","Koneellisesti poimitut tiedot; ehdokasliitokset on tarkistettava. Syöte- ja sovitusarvot ovat alkuperäisiä merkkijonoja; yksiköt AME I:ssä. Vaikutus kuuluu mittausyhtälölle.","Painettu NUBASE-viitekenttä","Tilojen ominaisuuksien viitteet ja kommentit","Julkaistu massan vaikutus (%)","Yksikäsitteisten ensisijaisten julkaisuehdokkaiden vaikutusten summa","AME I:n syöteyhtälöehdokkaat (tilan maininta tai vaikutusliitos)","Tilalle ei ole listattu vaikutusta; ei tarkoita nollaa.","Ei poimittuja rivejä; ei todista mittausten puuttumista.","Yhtälöt ilman yksikäsitteistä julkaisuviitettä","Ladataan ja tarkistetaan…","Viitetietoja ei saada; valitse tila uudelleen.","Tallenna tiedot","Yhtälö","Vaikutus (%)","Julkaisuehdokas / NSR","Lähde-PDF","Aste / tila","Syöte (painettu)","Sovitettu (painettu)","Laboratorio","Viitekenttä","Liitos / ratkaisu","Ominaisuus / lähde","Tarkkaa tilaa ei löytynyt."],
de:["Publikationen, Massenmessungen und Einfluss — AME2026 / NUBASE2026","Maschinell extrahierte Angaben; Kandidatenzuordnungen sind einzeln zu prüfen. Eingabe- und Anpassungswerte sind gedruckte Zeichenfolgen; Einheiten in AME I. Der Einfluss gehört zur Messgleichung.","Gedrucktes NUBASE-Referenzfeld","Referenzen für Kerneigenschaften und Kommentare","Publizierter Masseneinfluss (%)","Summe gelisteter Einflüsse eindeutig zugeordneter Primärpublikationskandidaten","AME-I-Eingabegleichungskandidaten (Zustandsnennung oder Einflusszuordnung)","Kein publizierter Einfluss für diesen Zustand gelistet; nicht null.","Keine extrahierten Einträge; kein Nachweis fehlender Messungen.","Nicht eindeutig zugeordnete Gleichungen","Publizierte Daten werden geladen und geprüft…","Referenzdaten nicht verfügbar; Zustand erneut auswählen.","Daten speichern","Gleichung","Einfluss (%)","Publikationskandidat / NSR","Quell-PDF","Grad / Status","Eingabe (gedruckt)","Angepasst (gedruckt)","Labor","Referenzfeld","Zuordnung / Auflösung","Eigenschaft / Quelle","Exakter Zustand nicht im Extrakt."],
ja:["文献・質量測定・影響度 — AME2026 / NUBASE2026","原論文から機械抽出した情報であり、候補の照合には個別確認が必要です。入力値・調整値は原文の文字列、単位は AME I を参照。影響度は測定方程式に属します。","NUBASE の印刷文献欄","核状態の物性・注記文献","公表質量調整影響度 (%)","一意な一次入力候補文献に対応する掲載影響度の和","AME I 入力方程式候補（状態の明示的言及・影響度照合）","掲載された影響度なし。影響度ゼロではありません。","抽出レコードなし。測定なしを意味しません。","文献を一意に帰属できない方程式","文献情報を取得・検証中…","文献情報を取得できません。状態を再選択してください。","情報を保存","方程式","影響度 (%)","文献候補 / NSR","原文 PDF","次数 / 状態","入力値（原文）","調整値（原文）","研究所","文献欄","照合 / 解決","物性 / 出典","該当する正確な核状態なし。"],
fr:["Publications, mesures de masse et influence — AME2026 / NUBASE2026","Extraction automatique des publications; les correspondances candidates doivent être vérifiées individuellement. Les valeurs d’entrée et ajustées sont les chaînes imprimées; unités dans AME I. L’influence appartient à l’équation de mesure.","Champ de référence NUBASE imprimé","Références des propriétés et commentaires","Influence publiée sur la masse (%)","Somme des influences listées par publication candidate primaire unique","Équations d’entrée candidates AME I (mention explicite ou correspondance d’influence)","Aucune influence publiée listée pour cet état; ne signifie pas zéro.","Aucun enregistrement extrait; ne prouve pas l’absence de mesure.","Équations sans attribution unique à une publication","Chargement et vérification des références…","Données indisponibles; sélectionner à nouveau l’état.","Enregistrer les données","Équation","Influence (%)","Publication candidate / NSR","PDF source","Degré / statut","Entrée (imprimée)","Ajustée (imprimée)","Laboratoire","Champ de référence","Correspondance / résolution","Propriété / source","État exact absent de l’extrait."]
};
const L=lang=>labels[String(lang||"en").toLowerCase().split("-")[0]]||labels.en;
const esc=x=>String(x==null||x===""?"—":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const anchor=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':esc(label);
const page=(kind,p)=>/^[1-9]\d*$/.test(String(p))?sources[kind]+"#page="+p:sources[kind];
const nsr=k=>/^(?:19|20)\d{2}[A-Z]{2}\d{2}$/.test(String(k))?"https://www.nndc.bnl.gov/nsr/nsrlink.jsp?"+k+",H":null;
// Independently reviewed paper links; original bibliography rows are immutable.
const reviewedLinks={
 "1967SP03":{doi:"10.1103/PhysRev.155.1368",source:"https://journals.aps.org/pr/abstract/10.1103/PhysRev.155.1368"},
 "1997PR02":{doi:"10.1016/S0375-9474(96)00429-0",source:"https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=182W%28N%2CG%29+E%3DTHERMAL&recid=183074005"},
 "2011BO09":{doi:"10.1016/j.nuclphysa.2010.12.008",source:"https://portal.fis.tum.de/en/publications/nuclear-levels-of-sup183supw-studied-with-nsup%CE%B3sup-and-dp-reactio/"},
 "1982IS05":{doi:"10.1103/PhysRevC.25.3184",source:"https://journals.aps.org/prc/abstract/10.1103/PhysRevC.25.3184"},
 "1989SC31":{doi:"10.1016/0375-9474(89)90280-7",source:"https://www.nndc.bnl.gov/ensdf/DSfromRefServlet?kn=1989SC31&searchType=references"},
 "2014HU02":{doi:"10.1103/PhysRevC.89.014606",source:"https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=182W%28N%2CG%29+E%3DTHERMAL&recid=183074005"},
 "2006FI.A":{resource:"https://nucleus.iaea.org/Pages/pgaa-iaea.aspx"}
};
const doiFor=(shard,key)=>reviewedLinks[key]?.doi||shard.bibliography[key]?.[2]||"";
const resourceFor=key=>reviewedLinks[key]?.resource||"";
const averageLabels={
 en:["Averaged primary input: candidate contributing references (no individual influence assigned)","Sum of listed equation influences","Listed terms need not sum to 100%; the complete signed influence column is not supplied here. No renormalization.","No uniquely attributable publication","Bibliography","Related resource","NSR lookup candidate (unverified)"],
 zh:["平均一级输入：参与平均的候选文献（不分配单篇影响系数）","已列方程影响系数之和","所列项不一定合计为 100%；此处未提供完整带符号影响列。不进行归一化。","无唯一可归属文献","文献出处","相关资料","NSR 查询候选（未核实）"],
 fi:["Keskiarvoistettu ensisijainen syöte: lähde-ehdokkaat (ei yksittäisiä vaikutusosuuksia)","Listattujen yhtälövaikutusten summa","Listatut termit eivät välttämättä summaudu 100 prosenttiin. Täydellistä etumerkillistä saraketta ei ole tässä; ei normalisointia.","Ei yksikäsitteistä julkaisua","Lähdeviite","Aiheeseen liittyvä aineisto","NSR-hakuehdokas (vahvistamaton)"],
 de:["Gemittelter Primäreingang: mögliche beitragende Referenzen (keine Einzelgewichte)","Summe der aufgeführten Gleichungseinflüsse","Die aufgeführten Terme müssen nicht 100 % ergeben. Die vollständige vorzeichenbehaftete Spalte fehlt; keine Renormierung.","Keine eindeutig zuordenbare Publikation","Bibliografie","Verwandte Ressource","NSR-Suchkandidat (ungeprüft)"],
 ja:["平均化された一次入力：寄与文献候補（個別影響度は割り当てない）","掲載された方程式影響度の合計","掲載項の合計は必ずしも100%ではありません。符号付き全影響度はここにはなく、再正規化しません。","一意に帰属できる文献なし","文献出典","関連資料","NSR検索候補（未確認）"],
 fr:["Entrée primaire moyennée : références contributrices candidates (sans poids individuel)","Somme des influences d’équations publiées","Les termes listés ne totalisent pas nécessairement 100 %. La colonne signée complète n’est pas fournie ici ; aucune renormalisation.","Aucune publication attribuable de façon unique","Bibliographie","Ressource associée","Candidat de recherche NSR (non vérifié)"]
};
const AL=lang=>averageLabels[String(lang||"en").toLowerCase().split("-")[0]]||averageLabels.en;
function publication(shard,key,lang="en"){
 const b=shard.bibliography[key],d=doiFor(shard,key),resource=resourceFor(key),a=AL(lang);
 const candidate=!b||!nsr(key)?lookupNsr(lookupCandidate(key)):null;
 const resolvedNSR=b?nsr(key):null;
 return anchor(resolvedNSR,key||"—")+(candidate?" · "+anchor(candidate,a[6]):"")+(b?" · "+esc(b[1])+" · "+anchor(page("bibliography",b[0]),a[4]+" p. "+b[0]):"")+(d&&/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(d)?" · "+anchor("https://doi.org/"+d,"DOI"):"")+(resource?" · "+anchor(resource,a[5]):"");
}
// Match only one primary average with explicit averaging-member rows.
// "ave." was a separate key in the legacy extraction. Never allocate its weight.
function averagedGroup(shard,t){
 if(t[4]!=="exact_text_candidate"||!t[3])return null;
 const k=t[3],base=shard.equations[k]||[],legacy=shard.equations[k+"ave."]||[];
 const prim=[...base,...legacy].filter(r=>r[1]==="1");
 if(prim.length!==1||!/^average$/i.test(String(prim[0][4]).trim()))return null;
 const members=base.filter(r=>["–","−","-"].includes(r[1]));
 if(!members.length)return null;
 return {primary:prim[0],members,keys:[...new Set(members.flatMap(r=>r[5]).filter(Boolean))]};
}
// Include the legacy primary average even if token-based mention extraction
// failed to associate "ave." with the selected nuclear state.
function selectedEquationKeys(shard,r){
 const keys=new Set([...r[7],...r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").map(x=>x[3])]);
 for(const x of r[6])if(averagedGroup(shard,x)&&shard.equations[x[3]+"ave."])keys.add(x[3]+"ave.");
 return keys;
}
function averageHTML(shard,t,lang){
 const g=averagedGroup(shard,t),a=AL(lang);
 if(!g)return esc(a[3]);
 return "<b>"+esc(a[0])+"</b><ul>"+g.members.map(r=>"<li>"+(r[5].length?r[5].map(k=>publication(shard,k,lang)).join(" · "):esc(r[4])+(lookupCandidate(r[4])?" · "+anchor(lookupNsr(lookupCandidate(r[4])),a[6]):""))+" · "+esc(r[2])+" · "+anchor(page("ame1",r[0]),"AME I p. "+r[0])+"</li>").join("")+"</ul>"+anchor(page("ame1",g.primary[0]),"AME I p. "+g.primary[0]);
}
function primaryKey(shard,t){
 if(t[4]!=="exact_text_candidate"||!t[3])return null;
 const rows=[...(shard.equations[t[3]]||[]),...(shard.equations[t[3]+"ave."]||[])].filter(a=>a[1]==="1");
 if(rows.length!==1||rows[0][5].length!==1)return null;
 const key=rows[0][5][0],raw=String(rows[0][4]).trim().toUpperCase();
 return nsr(key)&&shard.bibliography[key]&&(raw===key||raw===key.slice(2))?key:null;
}
function paperSummary(shard,rec){
 const sums=new Map();let unassigned=0;
 for(const t of rec[6]){
   const k=primaryKey(shard,t),v=/^\d+(?:\.\d+)?$/.test(String(t[1]))?Number(t[1]):NaN;
   if(!k||!Number.isFinite(v)){unassigned++;continue}
   const group=sums.get(k)||{key:k,percent:0,equations:[]};
   group.percent+=v;group.equations.push(t[0]);sums.set(k,group);
 }
 return {groups:[...sums.values()].sort((a,b)=>b.percent-a.percent),unassigned};
}
function table(headers,rows,empty){
 if(!rows.length)return "<p>"+esc(empty)+"</p>";
 return '<div class="nc-reference-scroll nc-reference-readable" data-nc-ref-columns="'+headers.length+'" tabindex="0" role="region" aria-label="'+esc(headers.join(" · "))+'"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map((x,i)=>'<td><span class="nc-reference-mobile-label">'+esc(headers[i])+'</span><span class="nc-reference-cell">'+x+"</span></td>").join("")+"</tr>").join("")+"</tbody></table></div>";
}
const readableStyle='<style>.nc-reference-readable{overflow-x:auto;max-width:100%}.nc-reference-readable table{width:100%;table-layout:auto!important;min-width:36rem}.nc-reference-readable td,.nc-reference-readable th{word-break:normal!important;overflow-wrap:normal!important;vertical-align:top}.nc-reference-readable td:nth-child(1){min-width:9rem}.nc-reference-readable td:nth-child(2){min-width:5rem}.nc-reference-mobile-label{display:none}.nc-reference-cell{overflow-wrap:anywhere}.nc-reference-readable ul{padding-inline-start:1.2em;margin:.4em 0}.nc-reference-readable li{margin:.5em 0}.nc-reference-sum{margin:.6em 0;padding:.6em;border-inline-start:3px solid currentColor}@media(max-width:700px){.nc-reference-readable{overflow-x:visible!important}.nc-reference-readable table,.nc-reference-readable tbody,.nc-reference-readable tr,.nc-reference-readable td{display:block!important;min-width:0!important;max-width:100%!important;width:100%!important;box-sizing:border-box}.nc-reference-readable thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.nc-reference-readable tr{margin:.65rem 0;padding:.45rem;border:1px solid #8794a450;border-radius:.45rem}.nc-reference-readable td{border:0!important;padding:.3rem .4rem!important;white-space:normal!important}.nc-reference-mobile-label{display:block;font-size:.78em;font-weight:650;opacity:.8}.nc-reference-cell{display:block;white-space:normal;overflow-wrap:anywhere}.nc-reference-readable td:nth-child(1) .nc-reference-cell{font-weight:600}.nc-reference-readable td:nth-child(2) .nc-reference-cell{font-variant-numeric:tabular-nums}}</style>';
function listedSumHTML(shard,r,lang){
 const a=AL(lang),c=influenceCoverage(shard,r);
 return '<p class="nc-reference-sum"><b>'+esc(a[1])+': '+(c.listed_influence_percent===""?"—":esc(c.listed_influence_percent)+"%")+'</b><br>'+esc(a[2])+'</p>';
}
function validateShard(shard,id,edition="2026"){
 if(edition!=="2026")return null;
 if(!shard||shard.schema!=="ame2026-published-reference-shard-v1"||shard.edition!=="2026"||!shard.states||!shard.equations||!shard.bibliography)throw Error("Invalid AME2026 evidence shard");
 return Object.hasOwn(shard.states,id)?shard.states[id]:null;
}
function render(shard,id,lang="en",edition="2026"){
 if(edition!=="2026")return "";
 const t=L(lang),r=validateShard(shard,id,edition);
 if(!r)return '<p data-ref-state="'+esc(id)+'">'+esc(t[24])+"</p>";
 const refrows=r[5].map(x=>[esc(x[0]+" / "+x[1]),esc(x[2]),publication(shard,x[3]),esc(x[6]),anchor(page("nubase",x[5]),"NUBASE p. "+x[5])]);
 const infrows=r[6].map(x=>[esc(x[0]),esc(x[1])+"%",primaryKey(shard,x)?publication(shard,primaryKey(shard,x),lang):averageHTML(shard,x,lang),esc(x[4]),anchor(page("ame2",x[2]),"AME II p. "+x[2])]);
 const summary=paperSummary(shard,r),groups=summary.groups.map(x=>[publication(shard,x.key),esc(x.percent.toFixed(1))+"%",esc(x.equations.join(" · "))]);
 const keys=selectedEquationKeys(shard,r),inputrows=[];
 for(const k of keys)for(const a of shard.equations[k]||[])inputrows.push([esc(k),esc(a[1]),esc(a[2]),esc(a[3]),esc(a[6]),esc(a[4]),a[5].map(x=>publication(shard,x)).join("<br>")||"—",anchor(page("ame1",a[0]),"AME I p. "+a[0])]);
 return readableStyle+'<details class="nc-explanation nc-full-reference-evidence" open data-ref-state="'+esc(id)+'"><summary>'+esc(t[0])+'</summary><p class="zg-small">'+esc(t[1])+'</p><p><b>'+esc(r[0])+' · '+esc(id)+'</b><br>'+esc(t[2])+': '+esc(r[2])+' · '+anchor(page("nubase",r[1]),"NUBASE p. "+r[1])+'</p><h4>'+esc(t[3])+'</h4>'+table([t[23],t[21],t[15],t[22],t[16]],refrows,t[8])+'<h4>'+esc(t[4])+'</h4>'+table([t[13],t[14],t[15],t[22],t[16]],infrows,t[7])+listedSumHTML(shard,r,lang)+'<h4>'+esc(t[5])+'</h4>'+table([t[15],t[14],t[13]],groups,t[8])+'<p>'+esc(t[9])+': '+summary.unassigned+'</p><h4>'+esc(t[6])+'</h4>'+table([t[13],t[17],t[18],t[19],t[20],t[21],t[15],t[16]],inputrows,t[8])+'</details>';
}
function selectedEvidence(shard,id){
 const r=validateShard(shard,id);if(!r)return null;
 const keys=selectedEquationKeys(shard,r),eq={},bib={},bkeys=new Set(r[5].map(x=>x[3]));
 for(const k of keys){eq[k]=shard.equations[k]||[];for(const a of eq[k])for(const x of a[5])bkeys.add(x)}
 for(const k of bkeys)if(shard.bibliography[k])bib[k]=shard.bibliography[k];
 return {schema:shard.schema,edition:"2026",review_status:"machine_extracted_pending_individual_review",state_id:id,state:r,published_equation_influences:r[6],candidate_publication_sums:paperSummary(shard,r),averaged_input_groups:r[6].map(t=>({equation:t[0],group:averagedGroup(shard,t)})).filter(x=>x.group),input_candidates:eq,bibliography:bib,sources};
}
// Spreadsheet-readable evidence: one row per distinct scientific record.
// Influence is only on equation rows; publication sums have a separate column.
// Missing numerical quantities are blank, not zero. Preserve the printed strings.
const evidenceColumns=["section","edition","state_id","nuclide","equation","degree_status","input_printed","adjusted_printed","laboratory","property_codes","reference_field","reference_key","reference_role","join_resolution","published_influence_percent","candidate_publication_sum_percent","citation","nsr_url","doi_url","source_pdf_url","bibliography_pdf_url","related_equations","notes",
 "export_schema","record_id","Z","N","A","state_index","state_label","source_table","source_pdf_page","equation_match_key","ame1_candidate_equation","degree_explanation","input_value","input_sigma_1s","input_value_tms_flag","input_sigma_tms_flag","input_parse_status","adjusted_value","adjusted_sigma_1s","adjusted_value_tms_flag","adjusted_sigma_tms_flag","adjusted_parse_status","adjusted_availability","value_unit","unit_basis","reference_status","nsr_lookup_candidate_key","nsr_lookup_candidate_url","publication_attribution_status","listed_equation_count","listed_influence_percent","candidate_attributed_percent","unassigned_influence_percent","unassigned_equation_count","unknown_percentage_count","ensdf_year_printed","ensdf_cutoff_year","catalogue_agreement","average_member_count","average_member_reference_keys","average_member_nsr_urls","average_member_doi_urls","average_member_resource_urls","average_member_bibliography_urls","average_primary_ame1_page","average_member_input_printed","average_member_reference_fields","related_resource_url","doi_verification_source","unresolved_reference_tokens","unverified_nsr_lookup_candidate_urls","average_member_unresolved_reference_tokens","average_member_lookup_candidate_urls","average_member_doi_verification_source"];
const exportLabels={
 en:["Save evidence CSV","Save evidence TXT"],zh:["保存依据 CSV","保存依据 TXT"],
 fi:["Tallenna tiedot CSV","Tallenna tiedot TXT"],de:["Belege als CSV speichern","Belege als TXT speichern"],
 ja:["根拠をCSV保存","根拠をTXT保存"],fr:["Enregistrer les preuves CSV","Enregistrer les preuves TXT"]
};
// Export presentation v2. No change to source rows, weights or the AME fit.
const exportSchema="ame2026-scientific-evidence-v3";
const tableGuide=sources.ame1+"#page=32";
const nsrGuide="https://www-nds.iaea.org/public/documents/ensdf/NSRManual.pdf#page=8";
const degrees={"1":"Primary adjustment datum","B":"Well-documented conflicting data","C":"Incomplete conflicting report","o":"Included in or superseded by later work of the same group","D":"Unverified discrepant datum; replaced by estimate","F":"Validity questioned after assessment","R":"Replaced by equivalent item for computation","U":"Low weight relative to other data","–":"Input to be averaged","-":"Input to be averaged"};
function degreeExplanation(code){
 const c=String(code??"").trim();if(/^(?:[2-9]|1[0-8])$/.test(c))return "Secondary datum, degree "+c;
 return degrees[c]||(c?"Unclassified printed code; see AME I":"Not printed");
}
function normalizedEquation(eq){return String(eq??"").normalize("NFC").replace(/[−–—]/g,"-").replace(/\s+/g,"");}
// Strict pair parser: explicit decimal points, signs and # flags survive.
// Anything else stays in the source field; no guessed value or uncertainty.
function parsePrinted(raw){
 const s=String(raw??"").trim();
 if(!s)return {status:"not_printed"};
 if(s==="*")return {status:"no_calculated_mass"};
 const m=s.match(/^([+\-−]?(?:\d+(?:\.\d*)?|\.\d+))\s*(#?)\s+((?:\d+(?:\.\d*)?|\.\d+))\s*(#?)$/);
 if(!m)return {status:"raw_only_review_required"};
 return {status:"parsed_pair",value:m[1].replace("−","-"),sigma:m[3],valueFlag:m[2]||"",sigmaFlag:m[4]||""};
}
function equationUnit(eq){
 const q=normalizedEquation(eq),isotope="\\d{1,3}[A-Z][a-z]{0,2}[mnpqrs]?";
 // Recognize only simple mass-doublet and explicit reaction/decay forms.
 // More complicated molecular/isomer relations are left for source review.
 if(new RegExp("^"+isotope+"-(?:u|"+isotope+"(?:\\d+\\.\\d+)?)$").test(q))return {unit:"µu",basis:"AME2026 I Table I; simple mass-doublet classification"};
 if(new RegExp("^"+isotope+"\\((?:[^()]+,[^()]+|β[+-]|ε|α|IT)\\)"+isotope).test(q))return {unit:"keV",basis:"AME2026 I Table I; reaction/decay classification"};
 return {unit:"",basis:"unclassified; verify equation type in AME2026 I Table I"};
}
// Candidate lookup is separate from the archive-resolved reference column;
// in particular, letter-ended NSR keys are not silently promoted to citations.
function lookupNsr(key){return /^(?:19|20)\d{2}[A-Z]{2}(?:\d{2}|[A-Z]{2})$/.test(String(key))?"https://www.nndc.bnl.gov/nsr/nsrlink.jsp?"+key+",H":"";}
function lookupCandidate(raw){
 const r=String(raw??"").trim().toUpperCase();
 if(lookupNsr(r))return r;
 if(!/^\d{2}[A-Z]{2}(?:\d{2}|[A-Z]{2})$/.test(r))return "";
 return (Number(r.slice(0,2))<=26?"20":"19")+r;
}
function cutoffYear(raw){const s=String(raw??"").trim();if(/^(?:19|20)\d{2}$/.test(s))return s;if(/^\d{2}$/.test(s))return (Number(s)<=26?"20":"19")+s;return "";}
function validPercent(raw){const s=String(raw??"");return /^\d+(?:\.\d+)?$/.test(s)&&Number.isFinite(Number(s))?Number(s):null;}
function percentText(x){return Number.isFinite(x)?String(Number(x.toFixed(8))):"";}
function influenceCoverage(shard,r){
 let listed=0,assigned=0,unassigned=0,known=0,unknown=0,unassignedCount=0;
 for(const t of r[6]){const v=validPercent(t[1]),k=primaryKey(shard,t);
  if(v===null){unknown++;unassignedCount++;continue}
  known++;listed+=v;if(k)assigned+=v;else{unassigned+=v;unassignedCount++}
 }
 return {listed_equation_count:r[6].length,listed_influence_percent:known?percentText(listed):"",candidate_attributed_percent:known?percentText(assigned):"",unassigned_influence_percent:known?percentText(unassigned):"",unassigned_equation_count:unassignedCount,unknown_percentage_count:unknown};
}
function evidenceFilename(shard,id,format){
 const r=validateShard(shard,id),identity=String(r?.[0]??id).replace(/\[([^\]]+)\]/g,"_$1").replace(/[^A-Za-z0-9_-]/g,"_");
 return identity+"_"+id+"_AME2026_references."+format;
}
function presentationRow(row,r,coverage,index){
 const [Z,N,state_index]=row.state_id.split("-").map(Number),state_label=(String(row.nuclide).match(/\[([^\]]+)\]$/)||[])[1]||"";
 const table={state:"NUBASE2026 Table I",state_property_reference:"NUBASE2026 Table I / comments",published_equation_influence:"AME2026 II Table II",candidate_publication_sum:"Derived candidate aggregation",input_equation_candidate:"AME2026 I Table I",note:"Export interpretation"}[row.section];
 const out={...row,Z,N,A:Z+N,state_index,state_label,record_id:row.section+"-"+String(index+1).padStart(3,"0"),export_schema:exportSchema,source_table:table,source_pdf_page:(String(row.source_pdf_url||"").match(/#page=(\d+)$/)||[])[1]||""};
 if(row.equation)out.equation_match_key=normalizedEquation(row.equation);
 if(row.section==="state")Object.assign(out,coverage,{ensdf_year_printed:r[3]??"",ensdf_cutoff_year:cutoffYear(r[3]),catalogue_agreement:String(r[4]??"")});
 if(row.section==="input_equation_candidate"){
  const unit=equationUnit(row.equation),a=parsePrinted(row.input_printed),b=parsePrinted(row.adjusted_printed);
  Object.assign(out,{degree_explanation:degreeExplanation(row.degree_status),value_unit:unit.unit,unit_basis:unit.basis,
   input_value:a.value,input_sigma_1s:a.sigma,input_value_tms_flag:a.valueFlag,input_sigma_tms_flag:a.sigmaFlag,input_parse_status:a.status,
   adjusted_value:b.value,adjusted_sigma_1s:b.sigma,adjusted_value_tms_flag:b.valueFlag,adjusted_sigma_tms_flag:b.sigmaFlag,adjusted_parse_status:b.status,
   adjusted_availability:b.status==="not_printed"?(/^(?:[2-9]|1[0-8])$/.test(row.degree_status)?"secondary datum: adjusted value may be omitted":"not printed; may be shared or unavailable"):b.status==="no_calculated_mass"?"no calculated mass indicated":"printed",
   publication_attribution_status:"not_applicable_to_input_row"});
 }
 const raw=String(row.reference_field??"").trim();
 if(row.unresolved_reference_tokens){out.reference_status="unresolved_printed_reference_token"}
 else if(row.reference_key){out.reference_status="archive_bibliography_candidate"}
 else if(/^average$/i.test(raw)){out.reference_status="averaged_input_not_a_publication"}
 else if(raw){const k=lookupCandidate(raw);out.reference_status=k?"unverified_nsr_lookup_candidate":"unresolved_printed_reference_or_evaluator_code";if(k){out.nsr_lookup_candidate_key=k;out.nsr_lookup_candidate_url=lookupNsr(k)}}
 else out.reference_status=["state","state_property_reference","input_equation_candidate"].includes(row.section)?"not_printed":"not_applicable";
 if(row.section==="published_equation_influence")out.publication_attribution_status=row.reference_key?"unique_primary_input_candidate":row.average_member_count?"averaged_input_members_no_individual_weight":"unassigned_no_unique_primary_publication";
 if(row.section==="candidate_publication_sum")out.publication_attribution_status="candidate_sum_not_independent_paper_weight";
 return out;
}
function reportText(rows){
 if(!rows.length)throw Error("Exact nuclear state unavailable");
 const r=rows[0],show=(x,missing="not supplied")=>x===undefined||x===null||x===""?missing:String(x);
 const lines=["AME2026 / NUBASE2026 — Scientific reference evidence",r.nuclide+"  |  Z="+r.Z+"  N="+r.N+"  A="+r.A+"  |  State ID: "+r.state_id,"Export schema: "+r.export_schema,"Review status: machine-extracted evidence; verify original publications.","",
 "1. STATE AND COVERAGE","NUBASE printed reference field: "+show(r.reference_field,"not printed"),"ENSDF cutoff: "+show(r.ensdf_cutoff_year,"unknown")+" (printed: "+show(r.ensdf_year_printed,"—")+")","Catalogue agreement: "+show(r.catalogue_agreement),"NUBASE PDF: "+r.source_pdf_url,
 "Published equation terms: "+r.listed_equation_count,"Sum of listed percentages: "+show(r.listed_influence_percent,"not published")+" %","Candidate-attributed sum: "+show(r.candidate_attributed_percent,"not applicable")+" %","Unassigned listed influence: "+show(r.unassigned_influence_percent,"not applicable")+" %","Unassigned equation terms: "+r.unassigned_equation_count+"; terms with unparsed percentage: "+r.unknown_percentage_count,
 "Totals are sums of extracted printed terms, not renormalized weights.",""];
 const refs=x=>{lines.push("  Printed reference: "+show(x.reference_field,"not printed")+"; status: "+x.reference_status);
  if(x.reference_key)lines.push("  Archive candidate NSR key: "+x.reference_key);
  if(x.nsr_lookup_candidate_key)lines.push("  Unverified lookup candidate: "+x.nsr_lookup_candidate_key);
  if(x.citation)lines.push("  Bibliography excerpt (may be truncated): "+x.citation);
  for(const [k,l] of [["nsr_url","NSR"],["nsr_lookup_candidate_url","Candidate NSR lookup"],["doi_url","DOI"],["related_resource_url","Related resource"],["doi_verification_source","Link verification source"],["unresolved_reference_tokens","Unresolved reference tokens"],["unverified_nsr_lookup_candidate_urls","Unverified NSR lookup candidates"],["bibliography_pdf_url","Bibliography PDF"],["source_pdf_url","Source PDF"]])if(x[k])lines.push("  "+l+": "+x[k]);};
 const section=(title,kind,fn)=>{lines.push(title);const items=rows.filter(x=>x.section===kind);
  if(!items.length)lines.push("  No extracted records; not proof of no measurements or zero influence.");
  for(const [i,x] of items.entries()){lines.push("");fn(x,i+1)}lines.push("")};
 section("2. NUBASE PROPERTY / COMMENT REFERENCES","state_property_reference",(x,i)=>{lines.push(i+". Property codes: "+show(x.property_codes)+"; role: "+show(x.reference_role)+"; match: "+show(x.join_resolution));refs(x)});
 section("3. AME II — PUBLISHED EQUATION INFLUENCES","published_equation_influence",(x,i)=>{lines.push(i+". "+x.equation+"  |  published influence: "+show(x.published_influence_percent,"unknown")+" %","  Attribution: "+x.publication_attribution_status+"; match: "+x.join_resolution);
  if(x.ame1_candidate_equation)lines.push("  AME I candidate equation: "+x.ame1_candidate_equation);
 if(x.average_member_count){lines.push("  Average: "+x.average_member_count+" candidate member rows; no individual influence assigned.","  Member reference keys: "+x.average_member_reference_keys,"  Printed reference fields: "+x.average_member_reference_fields,"  Printed input pairs: "+x.average_member_input_printed,"  Primary average AME I: "+page("ame1",x.average_primary_ame1_page));for(const k of ["average_member_nsr_urls","average_member_doi_urls","average_member_resource_urls","average_member_bibliography_urls","average_member_unresolved_reference_tokens","average_member_lookup_candidate_urls","average_member_doi_verification_source"])if(x[k])lines.push("  "+k+": "+x[k]);}
 refs(x)});
 section("4. CANDIDATE PUBLICATION SUMS (NOT INDEPENDENT PAPER WEIGHTS)","candidate_publication_sum",(x,i)=>{lines.push(i+". Candidate sum: "+x.candidate_publication_sum_percent+" %","  Related equations: "+show(x.related_equations));refs(x)});
 const pair=(x,p)=>{const status=x[p+"_parse_status"],raw=x[p+"_printed"];if(status!=="parsed_pair")return show(raw,"not printed")+" ["+status+"]";return x[p+"_value"]+(x[p+"_value_tms_flag"]||"")+" ± "+x[p+"_sigma_1s"]+(x[p+"_sigma_tms_flag"]||"")+" "+show(x.value_unit,"[unit unclassified]")+" (printed: "+raw+")"};
 section("5. AME I — INPUT EQUATION CANDIDATES","input_equation_candidate",(x,i)=>{lines.push(i+". "+x.equation,"  Input: "+pair(x,"input"),"  Adjusted: "+pair(x,"adjusted"),"  Adjusted availability: "+x.adjusted_availability,"  Unit basis: "+x.unit_basis,"  Degree/status: "+show(x.degree_status)+" — "+x.degree_explanation,"  Laboratory: "+show(x.laboratory)+"; selection role: "+show(x.reference_role),"  Match: "+show(x.join_resolution)+"; no allocated publication influence on this row");refs(x)});
 lines.push("6. INTERPRETATION AND SOURCE GUIDES",
 "• Mass doublets use µu; reactions and mass triplets use keV. Only recognized equation forms are classified automatically.",
 "• Numeric pairs are 1σ source quantities, not new evaluated masses. # indicates TMS involvement; * indicates a missing calculated mass.",
 "• Empty numeric fields mean not printed, not applicable or unparsed; never zero. A secondary or grouped datum may omit its adjusted value.",
 "• A candidate lookup is not a verified bibliography match; an average is not an individual publication.",
 "• Published influence belongs to a measurement equation, not automatically to every contributing paper.",
 "• Bibliographic strings are excerpts; cite the original publication after review.",
 "AME I table guide: "+tableGuide,"NSR key format: "+nsrGuide);
 for(const x of rows.filter(x=>x.section==="note"))lines.push("• "+x.notes);
 return "\uFEFF"+lines.join("\r\n")+"\r\n";
}

function evidenceTable(shard,id){
 const r=validateShard(shard,id);if(!r)return [];
 const rows=[],common={edition:"2026",state_id:id,nuclide:r[0]};
 const add=(section,fields)=>rows.push({...common,section,...fields});
 const pub=keys=>{
  keys=[...new Set(keys.filter(Boolean))];
  const unresolved=keys.filter(k=>!Object.hasOwn(shard.bibliography,k)),b=keys.map(k=>[k,shard.bibliography[k]]);
  return {reference_key:keys.join(" | "),citation:b.map(([k,a])=>a?.[1]||k).join(" | "),
   nsr_url:keys.filter(k=>Object.hasOwn(shard.bibliography,k)).map(nsr).filter(Boolean).join(" | "),
   unresolved_reference_tokens:unresolved.join(" | "),unverified_nsr_lookup_candidate_urls:unresolved.map(lookupCandidate).filter(Boolean).map(lookupNsr).filter(Boolean).join(" | "),
   doi_url:keys.map(k=>doiFor(shard,k)).filter(d=>/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(d)).map(d=>"https://doi.org/"+d).join(" | "),
   related_resource_url:keys.map(resourceFor).filter(Boolean).join(" | "),
   doi_verification_source:keys.map(k=>reviewedLinks[k]?.source).filter(Boolean).join(" | "),
   bibliography_pdf_url:b.filter(([,a])=>a).map(([,a])=>page("bibliography",a[0])).join(" | ")};
 };
 add("state",{reference_field:r[2],source_pdf_url:page("nubase",r[1]),notes:"Printed reference field; ENSDF year "+(r[3]||"unknown")+"; catalogue agreement "+r[4]+". Machine-extracted evidence; review original pages."});
 for(const x of r[5])add("state_property_reference",{property_codes:x[1],reference_field:x[2],reference_role:x[0],join_resolution:x[6],...pub([x[3]]),source_pdf_url:page("nubase",x[5])});
 for(const x of r[6]){
  const g=averagedGroup(shard,x),gp=g?pub(g.keys):{};
  add("published_equation_influence",{equation:x[0],published_influence_percent:x[1],join_resolution:x[4],ame1_candidate_equation:x[4]==="exact_text_candidate"?x[3]||"":"",...pub([primaryKey(shard,x)]),source_pdf_url:page("ame2",x[2]),notes:"Equation-level published influence; candidate primary reference is not an independent paper weight.",...(g?{average_member_count:g.members.length,average_member_reference_keys:gp.reference_key,average_member_nsr_urls:gp.nsr_url,average_member_doi_urls:gp.doi_url,average_member_resource_urls:gp.related_resource_url,average_member_bibliography_urls:gp.bibliography_pdf_url,average_primary_ame1_page:g.primary[0],average_member_input_printed:g.members.map(r=>r[2]).join(" | "),average_member_reference_fields:g.members.map(r=>r[4]).join(" | "),average_member_unresolved_reference_tokens:gp.unresolved_reference_tokens,average_member_lookup_candidate_urls:gp.unverified_nsr_lookup_candidate_urls,average_member_doi_verification_source:gp.doi_verification_source}:{})});
 }
 const summary=paperSummary(shard,r);
 for(const x of summary.groups)add("candidate_publication_sum",{...pub([x.key]),candidate_publication_sum_percent:x.percent.toFixed(1),related_equations:x.equations.join(" | "),notes:"Sum of listed influences from uniquely matched primary candidate inputs; not a full publication weight."});
 const joined=new Set(r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").map(x=>x[3])),keys=selectedEquationKeys(shard,r);
 for(const k of keys)for(const a of shard.equations[k]||[])add("input_equation_candidate",{equation:k,degree_status:a[1],input_printed:a[2],adjusted_printed:a[3],laboratory:a[6],reference_field:a[4],...pub(a[5]),source_pdf_url:page("ame1",a[0]),reference_role:[r[7].includes(k)?"explicit_state_mention":"",joined.has(k)?"published_influence_join":""].filter(Boolean).join(" / "),join_resolution:"candidate",notes:"Printed input and adjusted strings; verify units and attribution in AME I. No percentage allocated to this row."});
 if(!r[6].length)add("note",{notes:"No published influence listed for this state; not zero influence."});
 add("note",{notes:"Unassigned published equation terms: "+summary.unassigned+". A blank field does not imply absence of measurements; do not infer missing weights or renormalize listed percentages."});
 const coverage=influenceCoverage(shard,r);
 return rows.map((row,i)=>presentationRow(row,r,coverage,i));
}
function serializeEvidence(shard,id,format="csv"){
 if(!["csv","txt"].includes(format))throw Error("Save evidence as CSV or TXT");
 const rows=evidenceTable(shard,id);if(!rows.length)throw Error("Exact nuclear state unavailable");
 if(format==="txt")return reportText(rows);
 const sep=",";
 const cell=value=>{const s=String(value??"");return s.includes(sep)||/["\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s};
 return "\uFEFF"+[evidenceColumns,...rows.map(r=>evidenceColumns.map(k=>r[k]??""))].map(row=>row.map(cell).join(sep)).join("\r\n")+"\r\n";
}

const cache=new Map();
function cached(url,load){if(!cache.has(url))cache.set(url,load().catch(e=>{cache.delete(url);throw e}));return cache.get(url)}
async function digest(text){
 if(!host.crypto?.subtle||!host.TextEncoder)throw Error("SHA-256 unavailable; use HTTPS or localhost");
 const b=await host.crypto.subtle.digest("SHA-256",new host.TextEncoder().encode(text));
 return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
}
async function load(url,id){
 const u=new URL(url,host.location.href);
 if(u.origin!==host.location.origin)throw Error("Evidence must be same-origin");
 const index=await cached(u.href,async()=>{const r=await fetch(u.href);if(!r.ok)throw Error("Reference index HTTP "+r.status);const j=await r.json();if(j.schema!=="ame2026-published-reference-index-v1"||j.edition!=="2026")throw Error("Reference index edition");return j});
 const z=Number(id.split("-")[0]),d=index.shards.find(x=>z>=x.z_min&&z<=x.z_max);
 if(!d||!/^[a-z]\d{3}-\d{3}\.json$/.test(d.path)||! /^[a-f0-9]{64}$/.test(d.sha256))throw Error("Reference shard missing");
 const v=new URL(d.path,u);v.searchParams.set("v",d.sha256);
 return cached(v.href,async()=>{const r=await fetch(v.href);if(!r.ok)throw Error("Reference shard HTTP "+r.status);const s=await r.text();if(await digest(s)!==d.sha256)throw Error("Reference shard SHA-256 mismatch");const j=JSON.parse(s);if(j.schema!=="ame2026-published-reference-shard-v1"||j.edition!=="2026"||Object.keys(j.states).length!==d.states)throw Error("Reference shard schema/count");return j});
}
function mount(node,indexUrl,stateId,edition,lang){
 if(edition!=="2026")return;
 const t=L(lang),id=String(stateId);node.dataset.refState=id;node.setAttribute("aria-live","polite");node.textContent=t[10];
 if(!/^(?:0|[1-9]\d*)-(?:0|[1-9]\d*)-(?:0|[1-9]\d*)$/.test(id)||!indexUrl){node.textContent=t[11];return}
 load(indexUrl,id).then(shard=>{
  if(!node.isConnected||node.dataset.refState!==id)return;
  node.innerHTML=render(shard,id,lang,edition);node.dataset.refReady="true";
  const expand=host.ZGNuclearCardExpansion?.button(lang,"references",!!node.closest("dialog[open]"));if(expand)node.prepend(expand);
  const evidence=selectedEvidence(shard,id);if(!evidence)return;
  const actions=document.createElement("div");actions.className="nc-evidence-save-actions";
  const captions=exportLabels[String(lang||"en").toLowerCase().split("-")[0]]||exportLabels.en;
  for(const [i,format] of ["csv","txt"].entries()){
   const b=document.createElement("button");b.type="button";b.className="zg-btn zg-btn-ghost";b.textContent=captions[i];b.dataset.ncEvidenceSave=format;
   b.onclick=()=>{const text=serializeEvidence(shard,id,format),blob=new Blob([text],{type:format==="csv"?"text/csv;charset=utf-8":"text/plain;charset=utf-8"});
    if(host.zgExport?.save){host.zgExport.save(blob,evidenceFilename(shard,id,format));return}
    const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=evidenceFilename(shard,id,format);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
   };actions.appendChild(b);
  }
  node.appendChild(actions);
 }).catch(e=>{if(node.isConnected&&node.dataset.refState===id){node.textContent=t[11]+" ("+e.message+")";node.dataset.refReady="false"}});
}
const api={render,paperSummary,primaryKey,averagedGroup,selectedEquationKeys,doiFor,resourceFor,selectedEvidence,validateShard,nsr,mount,evidenceTable,serializeEvidence,evidenceColumns,evidenceFilename,parsePrinted,equationUnit,normalizedEquation,degreeExplanation,influenceCoverage};
if(typeof module==="object"&&module.exports)module.exports=api;else host.ZGNuclearReferenceEvidence=api;
})(typeof window==="undefined"?globalThis:window);
