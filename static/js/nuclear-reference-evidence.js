/* AME2026 published reference evidence, independent of evaluated mass calculations.
   Exact state IDs; primary equation attribution is a candidate, not an inferred weight.
   Public source facts only. No private repository, PDF payload, or experimental data. */
(function(host){
"use strict";
const base="https://amdc.impcas.ac.cn/masstables/Ame2026/";
const sources={nubase:base+"Kondev_2026_Chinese_Phys._C_50_120001.pdf",ame1:base+"Huang_2026_Chinese_Phys._C_50_120002.pdf",ame2:base+"Huang_2026_Chinese_Phys._C_50_120003.pdf",bibliography:base+"full_references.pdf"};
const labels={
en:["Publications, mass measurements and influence — AME2026 / NUBASE2026","Machine-extracted evidence from the original publications; candidate joins need individual review. Input and adjusted values are printed strings; consult AME I for units. The influence belongs to the measurement equation, not automatically to every paper.","Printed NUBASE reference field","State-property and comment references","Published mass-adjustment influence (%)","Sum of listed influences by uniquely matched primary candidate publication","AME I input-equation candidates (explicit state mention or published influence join)","No published influence listed for this state; this is not zero influence.","No extracted records in this section; not proof of no measurement.","Unassigned equation terms (ambiguous or unresolved publication attribution)","Loading and verifying published evidence…","Reference evidence unavailable; retry the state selection.","Save selected evidence (JSON)","Equation","Influence (%)","Candidate paper / NSR","Source PDF","Degree / status","Input (printed)","Adjusted (printed)","Laboratory","Reference field","Join / resolution","Property / source","Exact state not present in the extracted archive."],
zh:["文献、质量测量及影响系数 — AME2026 / NUBASE2026","原始出版物的机器提取结果；候选匹配需逐条核验。输入与调整值保留原始字符串，单位见 AME I。影响系数对应测量方程，不自动归属于每篇文献。","NUBASE 印刷参考文献栏","核态性质及备注文献","公布的质量调整影响系数 (%)","唯一匹配一级输入候选文献的已列影响系数之和","AME I 输入方程候选（明确核态提及或影响系数匹配）","未列出该核态的影响系数；不等于零影响。","未提取到本节记录；不等于没有测量。","无法唯一归属文献的方程项","正在加载并校验出版物依据…","文献依据不可用；请重新选择核态。","保存该核态依据 (JSON)","方程","影响系数 (%)","候选文献 / NSR","原始 PDF","级别 / 状态","输入值（原文）","调整值（原文）","实验室","文献栏","匹配状态","性质 / 来源","提取库无该精确核态。"],
fi:["Julkaisut, massamittaukset ja vaikutus — AME2026 / NUBASE2026","Koneellisesti poimitut tiedot; ehdokasliitokset on tarkistettava. Syöte- ja sovitusarvot ovat alkuperäisiä merkkijonoja; yksiköt AME I:ssä. Vaikutus kuuluu mittausyhtälölle.","Painettu NUBASE-viitekenttä","Tilojen ominaisuuksien viitteet ja kommentit","Julkaistu massan vaikutus (%)","Yksikäsitteisten ensisijaisten julkaisuehdokkaiden vaikutusten summa","AME I:n syöteyhtälöehdokkaat (tilan maininta tai vaikutusliitos)","Tilalle ei ole listattu vaikutusta; ei tarkoita nollaa.","Ei poimittuja rivejä; ei todista mittausten puuttumista.","Yhtälöt ilman yksikäsitteistä julkaisuviitettä","Ladataan ja tarkistetaan…","Viitetietoja ei saada; valitse tila uudelleen.","Tallenna tiedot (JSON)","Yhtälö","Vaikutus (%)","Julkaisuehdokas / NSR","Lähde-PDF","Aste / tila","Syöte (painettu)","Sovitettu (painettu)","Laboratorio","Viitekenttä","Liitos / ratkaisu","Ominaisuus / lähde","Tarkkaa tilaa ei löytynyt."],
de:["Publikationen, Massenmessungen und Einfluss — AME2026 / NUBASE2026","Maschinell extrahierte Angaben; Kandidatenzuordnungen sind einzeln zu prüfen. Eingabe- und Anpassungswerte sind gedruckte Zeichenfolgen; Einheiten in AME I. Der Einfluss gehört zur Messgleichung.","Gedrucktes NUBASE-Referenzfeld","Referenzen für Kerneigenschaften und Kommentare","Publizierter Masseneinfluss (%)","Summe gelisteter Einflüsse eindeutig zugeordneter Primärpublikationskandidaten","AME-I-Eingabegleichungskandidaten (Zustandsnennung oder Einflusszuordnung)","Kein publizierter Einfluss für diesen Zustand gelistet; nicht null.","Keine extrahierten Einträge; kein Nachweis fehlender Messungen.","Nicht eindeutig zugeordnete Gleichungen","Publizierte Daten werden geladen und geprüft…","Referenzdaten nicht verfügbar; Zustand erneut auswählen.","Daten speichern (JSON)","Gleichung","Einfluss (%)","Publikationskandidat / NSR","Quell-PDF","Grad / Status","Eingabe (gedruckt)","Angepasst (gedruckt)","Labor","Referenzfeld","Zuordnung / Auflösung","Eigenschaft / Quelle","Exakter Zustand nicht im Extrakt."],
ja:["文献・質量測定・影響度 — AME2026 / NUBASE2026","原論文から機械抽出した情報であり、候補の照合には個別確認が必要です。入力値・調整値は原文の文字列、単位は AME I を参照。影響度は測定方程式に属します。","NUBASE の印刷文献欄","核状態の物性・注記文献","公表質量調整影響度 (%)","一意な一次入力候補文献に対応する掲載影響度の和","AME I 入力方程式候補（状態の明示的言及・影響度照合）","掲載された影響度なし。影響度ゼロではありません。","抽出レコードなし。測定なしを意味しません。","文献を一意に帰属できない方程式","文献情報を取得・検証中…","文献情報を取得できません。状態を再選択してください。","情報を保存 (JSON)","方程式","影響度 (%)","文献候補 / NSR","原文 PDF","次数 / 状態","入力値（原文）","調整値（原文）","研究所","文献欄","照合 / 解決","物性 / 出典","該当する正確な核状態なし。"],
fr:["Publications, mesures de masse et influence — AME2026 / NUBASE2026","Extraction automatique des publications; les correspondances candidates doivent être vérifiées individuellement. Les valeurs d’entrée et ajustées sont les chaînes imprimées; unités dans AME I. L’influence appartient à l’équation de mesure.","Champ de référence NUBASE imprimé","Références des propriétés et commentaires","Influence publiée sur la masse (%)","Somme des influences listées par publication candidate primaire unique","Équations d’entrée candidates AME I (mention explicite ou correspondance d’influence)","Aucune influence publiée listée pour cet état; ne signifie pas zéro.","Aucun enregistrement extrait; ne prouve pas l’absence de mesure.","Équations sans attribution unique à une publication","Chargement et vérification des références…","Données indisponibles; sélectionner à nouveau l’état.","Enregistrer les données (JSON)","Équation","Influence (%)","Publication candidate / NSR","PDF source","Degré / statut","Entrée (imprimée)","Ajustée (imprimée)","Laboratoire","Champ de référence","Correspondance / résolution","Propriété / source","État exact absent de l’extrait."]
};
const L=lang=>labels[String(lang||"en").toLowerCase().split("-")[0]]||labels.en;
const esc=x=>String(x==null||x===""?"—":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const anchor=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':esc(label);
const page=(kind,p)=>/^[1-9]\d*$/.test(String(p))?sources[kind]+"#page="+p:sources[kind];
const nsr=k=>/^(?:19|20)\d{2}[A-Z]{2}\d{2}$/.test(String(k))?"https://www.nndc.bnl.gov/nsr/nsrlink.jsp?"+k+",H":null;
function publication(shard,key){
 const b=shard.bibliography[key];
 return anchor(nsr(key),key||"—")+(b?" · "+esc(b[1])+" · "+anchor(page("bibliography",b[0]),"Bibliography p. "+b[0])+(b[2]&&/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(b[2])?" · "+anchor("https://doi.org/"+b[2],"DOI"):""):"");
}
function primaryKey(shard,t){
 if(t[4]!=="exact_text_candidate"||!t[3])return null;
 const rows=(shard.equations[t[3]]||[]).filter(a=>a[1]==="1");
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
 return '<div class="nc-reference-scroll" data-nc-ref-columns="'+headers.length+'" tabindex="0" role="region" aria-label="'+esc(headers.join(" · "))+'" style="overflow-x:auto;max-width:100%"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>"<tr>"+r.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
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
 const infrows=r[6].map(x=>[esc(x[0]),esc(x[1])+"%",primaryKey(shard,x)?publication(shard,primaryKey(shard,x)):"—",esc(x[4]),anchor(page("ame2",x[2]),"AME II p. "+x[2])]);
 const summary=paperSummary(shard,r),groups=summary.groups.map(x=>[publication(shard,x.key),esc(x.percent.toFixed(1))+"%",esc(x.equations.join(" · "))]);
 const keys=new Set([...r[7],...r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").map(x=>x[3])]),inputrows=[];
 for(const k of keys)for(const a of shard.equations[k]||[])inputrows.push([esc(k),esc(a[1]),esc(a[2]),esc(a[3]),esc(a[6]),esc(a[4]),a[5].map(x=>publication(shard,x)).join("<br>")||"—",anchor(page("ame1",a[0]),"AME I p. "+a[0])]);
 return '<details class="nc-explanation nc-full-reference-evidence" open data-ref-state="'+esc(id)+'"><summary>'+esc(t[0])+'</summary><p class="zg-small">'+esc(t[1])+'</p><p><b>'+esc(r[0])+' · '+esc(id)+'</b><br>'+esc(t[2])+': '+esc(r[2])+' · '+anchor(page("nubase",r[1]),"NUBASE p. "+r[1])+'</p><h4>'+esc(t[3])+'</h4>'+table([t[23],t[21],t[15],t[22],t[16]],refrows,t[8])+'<h4>'+esc(t[4])+'</h4>'+table([t[13],t[14],t[15],t[22],t[16]],infrows,t[7])+'<h4>'+esc(t[5])+'</h4>'+table([t[15],t[14],t[13]],groups,t[8])+'<p>'+esc(t[9])+': '+summary.unassigned+'</p><h4>'+esc(t[6])+'</h4>'+table([t[13],t[17],t[18],t[19],t[20],t[21],t[15],t[16]],inputrows,t[8])+'</details>';
}
function selectedEvidence(shard,id){
 const r=validateShard(shard,id);if(!r)return null;
 const keys=new Set([...r[7],...r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").map(x=>x[3])]),eq={},bib={},bkeys=new Set(r[5].map(x=>x[3]));
 for(const k of keys){eq[k]=shard.equations[k]||[];for(const a of eq[k])for(const x of a[5])bkeys.add(x)}
 for(const k of bkeys)if(shard.bibliography[k])bib[k]=shard.bibliography[k];
 return {schema:shard.schema,edition:"2026",review_status:"machine_extracted_pending_individual_review",state_id:id,state:r,published_equation_influences:r[6],candidate_publication_sums:paperSummary(shard,r),input_candidates:eq,bibliography:bib,sources};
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
  const b=document.createElement("button");b.type="button";b.className="zg-btn zg-btn-ghost";b.textContent=t[12];b.dataset.ncEvidenceSave="";
  b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(evidence,null,2)+"\n"],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download=id+"_AME2026_references.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
  node.appendChild(b);
 }).catch(e=>{if(node.isConnected&&node.dataset.refState===id){node.textContent=t[11]+" ("+e.message+")";node.dataset.refReady="false"}});
}
const api={render,paperSummary,primaryKey,selectedEvidence,validateShard,nsr,mount};
if(typeof module==="object"&&module.exports)module.exports=api;else host.ZGNuclearReferenceEvidence=api;
})(typeof window==="undefined"?globalThis:window);
