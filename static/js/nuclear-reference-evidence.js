/* AME2026 published reference evidence, independent of evaluated mass calculations.
   Exact state IDs; primary equation attribution is a candidate, not an inferred weight.
   Public source facts only. No private repository, PDF payload, or experimental data. */
(function(host){
"use strict";
const base="https://amdc.impcas.ac.cn/masstables/Ame2026/";
const sources={nubase:base+"Kondev_2026_Chinese_Phys._C_50_120001.pdf",ame1:base+"Huang_2026_Chinese_Phys._C_50_120002.pdf",ame2:base+"Huang_2026_Chinese_Phys._C_50_120003.pdf",bibliography:base+"full_references.pdf"};
const labels={
en:["Publications, mass measurements and influence — AME2026 / NUBASE2026","Machine-extracted evidence from the original publications; candidate joins need individual review. Input and adjusted values are printed strings; consult AME I for units. The influence belongs to the measurement equation, not automatically to every paper.","Printed NUBASE reference field","State-property and comment references","Published mass-adjustment influence (%)","Sum of listed influences by uniquely matched primary candidate publication","AME I input-equation candidates (explicit state mention or published influence join)","No published influence listed for this state; this is not zero influence.","No extracted records in this section; not proof of no measurement.","Unassigned equation terms (ambiguous or unresolved publication attribution)","Loading and verifying published evidence…","Reference evidence unavailable; retry the state selection.","Save selected evidence","Equation","Influence (%)","Candidate paper / NSR","Source PDF","Degree / status","Input (printed)","Adjusted (printed)","Laboratory","Reference field","Join / resolution","Property / source","Exact state not present in the extracted archive."],
zh:["文献、质量测量及影响系数 — AME2026 / NUBASE2026","原始出版物的机器提取结果；候选匹配需逐条核验。输入与调整值保留原始字符串，单位见 AME I。影响系数对应测量方程，不自动归属于每篇文献。","NUBASE 印刷参考文献栏","核态性质及备注文献","公布的质量调整影响系数 (%)","唯一匹配一级输入候选文献的已列影响系数之和","AME I 输入方程候选（明确核态提及或影响系数匹配）","未列出该核态的影响系数；不等于零影响。","未提取到本节记录；不等于没有测量。","无法唯一归属文献的方程项","正在加载并校验出版物依据…","文献依据不可用；请重新选择核态。","保存该核态依据","方程","影响系数 (%)","候选文献 / NSR","原始 PDF","级别 / 状态","输入值（原文）","调整值（原文）","实验室","文献栏","匹配状态","性质 / 来源","提取的数据中没有该核态。"],
fi:["Julkaisut, massamittaukset ja vaikutus — AME2026 / NUBASE2026","Koneellisesti poimitut tiedot; ehdokasliitokset on tarkistettava. Syöte- ja sovitusarvot ovat alkuperäisiä merkkijonoja; yksiköt AME I:ssä. Vaikutus kuuluu mittausyhtälölle.","Painettu NUBASE-viitekenttä","Tilojen ominaisuuksien viitteet ja kommentit","Julkaistu massan vaikutus (%)","Yksikäsitteisten ensisijaisten julkaisuehdokkaiden vaikutusten summa","AME I:n syöteyhtälöehdokkaat (tilan maininta tai vaikutusliitos)","Tilalle ei ole listattu vaikutusta; ei tarkoita nollaa.","Ei poimittuja rivejä; ei todista mittausten puuttumista.","Yhtälöt ilman yksikäsitteistä julkaisuviitettä","Ladataan ja tarkistetaan…","Viitetietoja ei saada; valitse tila uudelleen.","Tallenna tiedot","Yhtälö","Vaikutus (%)","Julkaisuehdokas / NSR","Lähde-PDF","Aste / tila","Syöte (painettu)","Sovitettu (painettu)","Laboratorio","Viitekenttä","Liitos / ratkaisu","Ominaisuus / lähde","Tarkkaa tilaa ei löytynyt."],
de:["Publikationen, Massenmessungen und Einfluss — AME2026 / NUBASE2026","Maschinell extrahierte Angaben; Kandidatenzuordnungen sind einzeln zu prüfen. Eingabe- und Anpassungswerte sind gedruckte Zeichenfolgen; Einheiten in AME I. Der Einfluss gehört zur Messgleichung.","Gedrucktes NUBASE-Referenzfeld","Referenzen für Kerneigenschaften und Kommentare","Publizierter Einfluss auf den Massenausgleich (%)","Summe gelisteter Einflüsse eindeutig zugeordneter Primärpublikationskandidaten","AME-I-Eingabegleichungskandidaten (Zustandsnennung oder Einflusszuordnung)","Kein publizierter Einfluss für diesen Zustand gelistet; nicht null.","Keine extrahierten Einträge; kein Nachweis fehlender Messungen.","Nicht eindeutig zugeordnete Gleichungen","Publizierte Daten werden geladen und geprüft…","Referenzdaten nicht verfügbar; Zustand erneut auswählen.","Daten speichern","Gleichung","Einfluss (%)","Publikationskandidat / NSR","Quell-PDF","Grad / Status","Eingabe (gedruckt)","Angepasst (gedruckt)","Labor","Referenzfeld","Zuordnung / Auflösung","Eigenschaft / Quelle","Exakter Zustand nicht im Extrakt."],
ja:["文献・質量測定・影響度 — AME2026 / NUBASE2026","原論文から機械抽出した情報であり、候補の照合には個別確認が必要です。入力値・調整値は原文の文字列、単位は AME I を参照。影響度は測定方程式に属し、各論文に自動的に帰属するものではありません。","NUBASE の印刷文献欄","核状態の物性・注記文献","公表質量調整影響度 (%)","一意な一次入力候補文献に対応する掲載影響度の和","AME I 入力方程式候補（状態の明示的言及・影響度照合）","掲載された影響度なし。影響度ゼロではありません。","抽出レコードなし。測定なしを意味しません。","文献を一意に帰属できない方程式","文献情報を取得・検証中…","文献情報を取得できません。状態を再選択してください。","情報を保存","方程式","影響度 (%)","文献候補 / NSR","原文 PDF","次数 / 状態","入力値（原文）","調整値（原文）","研究所","文献欄","照合 / 解決","物性 / 出典","抽出データに該当する核状態がありません。"],
fr:["Publications, mesures de masse et influence — AME2026 / NUBASE2026","Extraction automatique des publications ; les correspondances candidates doivent être vérifiées individuellement. Les valeurs d’entrée et ajustées sont reproduites telles qu’imprimées ; unités dans AME I. L’influence appartient à l’équation de mesure, pas automatiquement à chaque article.","Champ de référence NUBASE imprimé","Références des propriétés et commentaires","Influence publiée sur la masse (%)","Somme des influences listées par publication candidate primaire unique","Équations d’entrée candidates AME I (mention explicite ou correspondance d’influence)","Aucune influence publiée listée pour cet état ; ne signifie pas zéro.","Aucun enregistrement extrait ; ne prouve pas l’absence de mesure.","Équations sans attribution unique à une publication","Chargement et vérification des références…","Données indisponibles ; sélectionner à nouveau l’état.","Enregistrer les données","Équation","Influence (%)","Publication candidate / NSR","PDF source","Degré / statut","Entrée (imprimée)","Ajustée (imprimée)","Laboratoire","Champ de référence","Correspondance / résolution","Propriété / source","État exact absent de l’extrait."]
};
const L=lang=>labels[String(lang||"en").toLowerCase().split("-")[0]]||labels.en;
const esc=x=>String(x==null||x===""?"—":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const anchor=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':esc(label);
const page=(kind,p)=>/^[1-9]\d*$/.test(String(p))?sources[kind]+"#page="+p:sources[kind];
const nsr=k=>/^(?:19|20)\d{2}[A-Z]{2}\d{2}$/.test(String(k))?"https://www.nndc.bnl.gov/nsr/nsrlink.jsp?"+k+",H":null;
// 2026-12-08: verified DOI supplement; source records remain immutable.
const verifiedDoi={
 "1982IS05":["10.1103/PhysRevC.25.3184","https://journals.aps.org/prc/abstract/10.1103/PhysRevC.25.3184"],
 "1989SC31":["10.1016/0375-9474(89)90280-7","https://www.nndc.bnl.gov/ensdf/DSfromRefServlet?kn=1989SC31&searchType=references"],
 "1967SP03":["10.1103/PhysRev.155.1368","https://journals.aps.org/pr/abstract/10.1103/PhysRev.155.1368"],
 "1997PR02":["10.1016/S0375-9474(96)00429-0","https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=182W%28N%2CG%29+E%3DTHERMAL&recid=183074005"],
 "2011BO09":["10.1016/j.nuclphysa.2010.12.008","https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=COMMENTS&recid=183000001"],
 "2014HU02":["10.1103/PhysRevC.89.014606","https://journals.aps.org/prc/abstract/10.1103/PhysRevC.89.014606"]
};
const originalPublications={"2006FI.A":"https://www-pub.iaea.org/MTCD/Publications/PDF/Pub1263_web.pdf#page=56"};
const publicationVerification={"2006FI.A":"https://www-nds.iaea.org/publications/tecdocs/sti-pub-1263.pdf#page=9"};
const relatedResources={"2006FI.A":"https://nucleus.iaea.org/Pages/pgaa-iaea.aspx"};
const extraLabels={
 en:["Candidate inputs to the printed average (no individual paper weights)","Related input candidates (no paper weights)","Sum of listed influences","Published subset, not normalized. A sum above 100% is not by itself evidence of an incorrect mass. Missing is not zero.","Related database (not exact chapter)","Unverified NSR lookup","No unique publication assigned","Printed average","Original publication / chapter"],
 zh:["参与印刷平均值的候选输入（无单篇论文权重）","相关输入候选（无论文权重）","已列影响系数之和","仅为已公布子集，未归一化。总和超过100%本身不证明质量错误；缺失不等于零。","相关数据库（非精确章节）","待核验 NSR 查询","未唯一归属文献","印刷平均值","原始出版物／章节"],
 fi:["Painetun keskiarvon syöte-ehdokkaat (ei julkaisukohtaisia painoja)","Liittyvät syöte-ehdokkaat (ei julkaisupainoja)","Listattujen vaikutusten summa","Julkaistu osajoukko, ei normalisointia. Yli 100 % ei yksin osoita massavirhettä. Puuttuva ei ole nolla.","Liittyvä tietokanta (ei tarkka luku)","Vahvistamaton NSR-haku","Ei yksilöllistä julkaisua","Painettu keskiarvo","Alkuperäinen julkaisu / luku"],
 de:["Mögliche Eingaben zum gedruckten Mittelwert (keine Einzelpublikationsgewichte)","Zugehörige Eingabekandidaten (keine Publikationsgewichte)","Summe der aufgeführten Einflüsse","Publizierte Teilmenge, nicht normiert. Über 100 % allein belegt keinen Massenfehler. Fehlend ist nicht null.","Verwandte Datenbank (nicht das genaue Kapitel)","Ungeprüfte NSR-Suche","Keine eindeutige Publikation","Gedruckter Mittelwert","Originalpublikation / Kapitel"],
 ja:["印刷された平均値への入力候補（個別論文の重みなし）","関連入力候補（論文の重みなし）","掲載された影響度の合計","公表された部分集合であり正規化していません。100%超だけでは質量の誤りを示しません。欠損はゼロではありません。","関連データベース（該当章ではない）","未確認 NSR 検索","一意の論文割当なし","印刷された平均値","原著論文／章"],
 fr:["Entrées candidates de la moyenne imprimée (aucun poids individuel)","Entrées candidates liées (aucun poids par publication)","Somme des influences listées","Sous-ensemble publié, non normalisé. Un total supérieur à 100 % ne démontre pas à lui seul une erreur de masse. Une absence n'est pas zéro.","Base de données connexe (pas le chapitre exact)","Recherche NSR non vérifiée","Pas de publication unique","Moyenne imprimée","Publication / chapitre original"]
};
const X=lang=>extraLabels[String(lang||"en").toLowerCase().split("-")[0]]||extraLabels.en;
function doiFor(shard,k){const v=verifiedDoi[k]?.[0]||shard.bibliography[k]?.[2];return v&&/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(v)?"https://doi.org/"+v:"";}
function publication(shard,key,lang="en"){
 const b=shard.bibliography[key],d=b?doiFor(shard,key):"",lookup=(!b||!nsr(key))?lookupNsr(lookupCandidate(key)):"";
 return anchor(b?nsr(key):null,key||"—")+(b?" · "+esc(b[1])+" · "+anchor(page("bibliography",b[0]),"Bibliography p. "+b[0]):"")+(d?" · "+anchor(d,"DOI"):"")+(lookup?" · "+anchor(lookup,X(lang)[5]):"")+(originalPublications[key]?" · "+anchor(originalPublications[key],X(lang)[8]):"")+(relatedResources[key]?" · "+anchor(relatedResources[key],X(lang)[4]):"");
}
function candidateEquationKeys(shard,k){
 if(!k)return [];
 const base=String(k).replace(/\s*ave\.$/i,""), keys=[k,base,base+"ave.",base+" ave."];
 return [...new Set(keys)].filter(x=>Object.hasOwn(shard.equations,x)&&(x===k||x===base||shard.equations[x].some(a=>a[1]==="1"&&/^average$/i.test(String(a[4]).trim()))));
}
function candidateRows(shard,t){
 return t[4]==="exact_text_candidate"?candidateEquationKeys(shard,t[3]).flatMap(k=>shard.equations[k]):[];
}
function association(shard,t){
 const rows=candidateRows(shard,t),primary=rows.filter(a=>a[1]==="1"),averaged=primary.length===1&&/^average$/i.test(String(primary[0][4]).trim());
 // Legacy shards lack row coordinates: restrict to preceding dash-coded inputs.
 // Candidate memberships do not imply individually verified paper weights.
 const members=averaged?rows.filter(a=>{
  if(!/^[–−-]$/.test(a[1])||Number(a[0])>Number(primary[0][0]))return false;
  const shared=candidateEquationKeys(shard,t[3]).map(k=>shard.equations[k]).find(q=>q.includes(a)&&q.includes(primary[0]));
  return !shared||shared.indexOf(a)<shared.indexOf(primary[0]);
 }):[];
 return {role:averaged?"averaged_input_contributor":"related_input_candidate",rows:averaged?members:rows.filter(a=>a[5].length||lookupCandidate(a[4]))};
}
function rowReferenceHtml(shard,a,lang){
 if(a[5].length)return a[5].map(k=>publication(shard,k,lang)).join("<br>");
 const k=lookupCandidate(a[4]);return k?esc(a[4])+" · "+anchor(lookupNsr(k),X(lang)[5]):esc(a[4]);
}
function attributionHtml(shard,t,lang){
 const k=primaryKey(shard,t);if(k)return publication(shard,k,lang);
 const a=association(shard,t),x=X(lang);
 if(!a.rows.length)return esc(x[6]);
 return "<strong>"+esc(a.role==="averaged_input_contributor"?x[0]:x[1])+"</strong><br>"+a.rows.map(r=>esc(r[1])+" · "+rowReferenceHtml(shard,r,lang)+" · "+anchor(page("ame1",r[0]),"AME I p. "+r[0])).join("<br>");
}
function evidenceKeys(shard,r){
 return [...new Set([...r[7],...r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").flatMap(x=>candidateEquationKeys(shard,x[3]))])];
}

function primaryKey(shard,t){
 if(t[4]!=="exact_text_candidate"||!t[3])return null;
 const rows=candidateRows(shard,t).filter(a=>a[1]==="1");
 if(rows.length!==1||rows[0][5].length!==1)return null;
 const key=rows[0][5][0],raw=String(rows[0][4]).trim().toUpperCase();
 return nsr(key)&&shard.bibliography[key]&&(raw===key||raw===key.slice(2))?key:null;
}
function paperSummary(shard,rec){
 const sums=new Map();let unassigned=0;
 for(const t of rec[6]){
   const k=primaryKey(shard,t),v=validPercent(t[1]);
   if(!k||v===null){unassigned++;continue}
   const group=sums.get(k)||{key:k,percent:0,equations:[]};
   group.percent+=v;group.equations.push(t[0]);sums.set(k,group);
 }
 return {groups:[...sums.values()].sort((a,b)=>b.percent-a.percent),unassigned};
}
// Keep native table semantics on desktop; stack complete labeled cells on narrow screens.
const responsiveStyle='<style>@media(max-width:720px){.nc-full-reference-evidence .nc-reference-scroll{overflow:visible!important;min-width:0!important}.nc-full-reference-evidence .nc-reference-scroll table,.nc-full-reference-evidence .nc-reference-scroll tbody{display:block;width:100%!important;min-width:0!important;max-width:100%!important;table-layout:auto!important}.nc-full-reference-evidence .nc-reference-scroll thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.nc-full-reference-evidence .nc-reference-scroll tr{display:block;margin:.75rem 0;padding:.6rem;border:1px solid currentColor;border-radius:.5rem}.nc-full-reference-evidence .nc-reference-scroll td{display:block;width:auto!important;min-width:0!important;max-width:100%!important;padding:.4rem 0!important;white-space:normal!important;word-break:normal!important;overflow-wrap:anywhere;line-height:1.45;text-align:left!important;border:0!important}.nc-full-reference-evidence .nc-reference-scroll td::before{content:attr(data-label);display:block;font-weight:600;font-size:.78em;opacity:.8;margin-bottom:.15rem}.nc-full-reference-evidence .nc-reference-scroll a{white-space:normal;overflow-wrap:anywhere}}</style>';
function table(headers,rows,empty){
 if(!rows.length)return "<p>"+esc(empty)+"</p>";
 return '<div class="nc-reference-scroll" data-nc-ref-columns="'+headers.length+'" tabindex="0" role="region" aria-label="'+esc(headers.join(" · "))+'" style="overflow-x:auto;max-width:100%"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>"<tr>"+r.map((x,i)=>'<td data-label="'+esc(headers[i])+'">'+x+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
}

function validateShard(shard,id,edition="2026"){
 if(edition!=="2026")return null;
 if(!shard||shard.schema!=="ame2026-published-reference-shard-v1"||shard.edition!=="2026"||!shard.states||!shard.equations||!shard.bibliography)throw Error("Invalid AME2026 evidence shard");
 return Object.hasOwn(shard.states,id)?shard.states[id]:null;
}
// The printed Table II is immutable. Join the AMDC supplement by ground state and equation.
const signedInputs={
 "1H": [
  [
   "C2 H4-28Si",
   "-0.12",
   "2008Re16"
  ],
  [
   "31P-28Si H3",
   "-0.07",
   "2008Re16"
  ],
  [
   "13C H-14N",
   "-0.02",
   "2004Ra33"
  ],
  [
   "O2-31P H",
   "-0.02",
   "2008Re16"
  ],
  [
   "C D H-15N",
   "-0.01",
   "1995Di08"
  ],
  [
   "C10 H10-129Xe",
   "-0.01",
   "2009Re03"
  ],
  [
   "132Xe-C10 H10",
   "-0.01",
   "2009Re03"
  ]
 ],
 "2H": [
  [
   "32S-C2 D4",
   "-0.04",
   "2005Sh38"
  ],
  [
   "17O2-28Si D3",
   "-0.01",
   "2010Mo29"
  ]
 ],
 "13C": [
  [
   "13C D3-19F",
   "-0.37",
   "2009Re15"
  ]
 ],
 "35Cl": [
  [
   "204Hg 35Cl2-200Hg 37Cl2",
   "-0.02",
   "1980Ko25"
  ],
  [
   "204Hg 35Cl-202Hg 37Cl",
   "-0.02",
   "1980Ko25"
  ]
 ],
 "40Ca": [
  [
   "40Ca(n,g)41Ca",
   "-0.03",
   "average"
  ],
  [
   "40Ca(p,g)41Sc",
   "-0.03",
   "1987Zi02"
  ]
 ],
 "46Ti": [
  [
   "46V-46Ti",
   "-5.66",
   "2011Er02"
  ],
  [
   "46Ti(3He,t)46V-48Ti()48Vxi",
   "-0.01",
   "2009Fa15"
  ]
 ],
 "48Ti": [
  [
   "48Ti(n,g)49Ti",
   "-6.19",
   "1983Ru08"
  ],
  [
   "47Ti-48Ti.979",
   "-2.15",
   "2017Ka53"
  ],
  [
   "46Ti-48Ti.958",
   "-0.2",
   "2017Ka53"
  ]
 ],
 "56Fe": [
  [
   "58Fe(p,g)59Co-56Fe()57Co",
   "-0.09",
   "1975Br29"
  ]
 ],
 "58Ni": [
  [
   "58Ni(p,g)59Cu",
   "-0.36",
   "1963Bo07"
  ]
 ],
 "76Se": [
  [
   "76Ge-76Se",
   "-0.03",
   "2010Mo03"
  ],
  [
   "76Se(n,g)77Se",
   "-0.03",
   "average"
  ]
 ],
 "143Nd": [
  [
   "143Nd(3He,d)144Pm-142Nd()143Pm",
   "-0.13",
   "1975Ma04"
  ]
 ],
 "144Nd": [
  [
   "144Nd(3He,d)145Pm-143Nd()144Pm",
   "-0.19",
   "1975Ma04"
  ]
 ],
 "148Sm": [
  [
   "148Gd(p,d)147Gd-148Sm()147Sm",
   "-0.19",
   "average"
  ]
 ],
 "156Gd": [
  [
   "156Gd(a,t)157Tb-158Gd()159Tb",
   "-2.89",
   "1975Bu02"
  ],
  [
   "158Gd(t,a)157Eu-156Gd()155Eu",
   "-0.51",
   "1979Bu05"
  ]
 ],
 "158Gd": [
  [
   "160Gd(t,a)159Eu-158Gd()157Eu",
   "-0.52",
   "1979Bu05"
  ],
  [
   "157Gd(a,t)158Tb-158Gd()159Tb",
   "-0.21",
   "1984Bu14"
  ],
  [
   "158Gd(d,t)157Gd-159Tb()158Tb",
   "-0.09",
   "1984Bu14"
  ]
 ],
 "159Tb": [
  [
   "160Gd(a,t)161Tb-158Gd()159Tb",
   "-3.41",
   "1975Bu02"
  ]
 ],
 "162Dy": [
  [
   "162Dy(3He,d)163Ho-164Dy()165Ho",
   "-19.1",
   "1975Bu02"
  ]
 ],
 "163Dy": [
  [
   "162Dy(n,g)163Dy",
   "-1.05",
   "average"
  ],
  [
   "159Tb(d,t)158Tb-164Dy()163Dy",
   "-0.11",
   "1984Bu14"
  ]
 ],
 "164Er": [
  [
   "164Er(n,g)165Er",
   "-0.13",
   "1970Bo29"
  ]
 ],
 "165Ho": [
  [
   "163Dy(3He,d)164Ho-164Dy()165Ho",
   "-0.03",
   "1975Bu02"
  ]
 ],
 "168Er": [
  [
   "166Er(a,t)167Tm-168Er()169Tm",
   "-0.01",
   "1975Bu02"
  ]
 ],
 "178Hf": [
  [
   "179Hf(t,a)178Lu-178Hf()177Lu",
   "-0.04",
   "1993Bu02"
  ]
 ],
 "182W": [
  [
   "186W(p,t)184W-184W()182W",
   "-6.02",
   "2009Le.A"
  ]
 ],
 "183W": [
  [
   "182W(n,g)183W",
   "-2.74",
   "average"
  ]
 ],
 "192Pt": [
  [
   "192Pt(p,d)191Pt",
   "-3",
   "1980Ka19"
  ]
 ],
 "193Ir": [
  [
   "193Ir(t,a)192Os-191Ir()190Os",
   "-1.42",
   "1982La22"
  ]
 ],
 "204Hg": [
  [
   "202Hg(d,p)203Hg-204Hg()205Hg",
   "-0.16",
   "1972Mo12"
  ]
 ],
 "220Rn": [
  [
   "212Pb-220Rn.964",
   "-0.63",
   "2023Ya.A"
  ]
 ],
 "236U": [
  [
   "236U(a)232Th",
   "-1.88",
   "average"
  ]
 ]
};
const noteURL=base+"AME2026_influence_note.txt",negativeURL=base+"AME2026_negative_influences.csv";
const signedLabels={
 en:["AMDC signed influences","Positive","Negative","Signed subtotal","Printed subset","Only the complete column sums to 100%. A term may exceed 100% because other terms can be negative.","Correction","Examples"],
 zh:["AMDC 带符号的影响系数","正贡献","负贡献","已列项代数和","论文原表节选","全部输入对同一质量的影响系数之和为 100%。由于存在负贡献，单项可以超过 100%。","勘误说明","示例"],
 de:["AMDC-Einflüsse mit Vorzeichen","Positiv","Negativ","Teilsumme","Gedruckter Auszug","Nur die vollständige Spalte ergibt 100 %. Negative Beiträge ermöglichen Werte über 100 %.","Korrektur","Beispiele"],
 fi:["AMDC-vaikutukset","Positiiviset","Negatiiviset","Osasumma","Painettu ote","Koko sarakkeen summa on 100 %. Negatiivisten osuuksien vuoksi yksittäinen osuus voi ylittää 100 %.","Korjaus","Esimerkit"],
 fr:["Influences signées AMDC","Positives","Négatives","Sous-total signé","Extrait imprimé","Seule la colonne complète totalise 100 %. Les contributions négatives permettent des valeurs supérieures à 100 %.","Correction","Exemples"],
 ja:["AMDC 符号付き影響度","正の影響度","負の影響度","小計","掲載分","全項の和は100%です。負の影響度があるため、単独の影響度が100%を超える場合があります。","訂正","例"]
};
function signedEvidence(r){
 const name=r[0].replace(/\[g\]$/,"");
 if(r[0]!==name+"[g]"||!Object.hasOwn(signedInputs,name))return null;
 const terms=r[6].map(([eq,printed,p])=>{
  const corrected=name==="162Dy"&&eq==="162Dy(n,γ)163Dy"?"100.84":name==="182W"&&eq==="182W(n,γ)183W"?"102.69":null;
  return {eq,printed,value:corrected||printed,ref:corrected?"average":"",url:corrected?noteURL:page("ame2",p)};
 });
 for(const [eq,value,ref] of signedInputs[name])terms.push({eq,value,ref,printed:"",url:negativeURL});
 const sum=fn=>(terms.filter(fn).reduce((a,t)=>a+Math.round(Number(t.value)*100),0)/100).toFixed(2);
 return {terms,positive:sum(t=>+t.value>0),negative:sum(t=>+t.value<0),subtotal:sum(()=>true)};
}
function signedPanel(r,lang){
 const x=signedEvidence(r);if(!x)return "";
 const l=signedLabels[String(lang).split("-")[0]]||signedLabels.en;
 const bars=x.terms.map(t=>{
  const v=Number(t.value),c=v<0?"#bc512f":"#078678";
  return '<details style="margin:.45rem 0;overflow-wrap:anywhere"><summary style="cursor:pointer"><b>'+v.toFixed(2)+'%</b> · '+esc(t.eq)+'<span style="display:block;height:9px;background:linear-gradient(to right,#8494a52b 19.8%,currentColor 19.8% 20%,#8494a52b 20%)"><span style="display:block;position:relative;height:100%;background:'+c+';left:'+(20+Math.min(v,0)/1.3)+'%;width:'+Math.abs(v)/1.3+'%"></span></span></summary>'+anchor(t.url,t.url===negativeURL?"AMDC CSV":t.url===noteURL?l[6]:"AME II · II")+' '+esc(t.ref)+(t.printed?' · '+esc(l[4])+' '+esc(t.printed)+'%':'')+'</details>';
 }).join("");
 return '<section data-ame-signed style="padding:.65rem;border:1px solid #8798a888;border-radius:.5rem;min-width:0"><h4>'+l[0]+'</h4>'+l[1]+' '+x.positive+'% · '+l[2]+' '+x.negative+'%<br><b>'+l[3]+' '+x.subtotal+'%</b>'+bars+'<p>'+l[5]+'</p>'+anchor(noteURL,l[6])+' · '+anchor(negativeURL,'AMDC CSV')+'<details><summary>'+l[7]+'</summary>¹⁶²Dy · 100.84 + 18.30 − 19.10 = 100.04 %<br>¹⁸²W · 102.69 + 3.30 − 6.02 = 99.97 %</details></section><h4>'+l[4]+' · AME II, Table II</h4>';
}

function render(shard,id,lang="en",edition="2026"){
 if(edition!=="2026")return "";
 const t=L(lang),r=validateShard(shard,id,edition);
 if(!r)return '<p data-ref-state="'+esc(id)+'">'+esc(t[24])+"</p>";
 const refrows=r[5].map(x=>[esc(x[0]+" / "+x[1]),esc(x[2]),x[3]?publication(shard,x[3],lang):(lookupCandidate(x[2])?anchor(lookupNsr(lookupCandidate(x[2])),X(lang)[5]):esc(x[2])),esc(x[6]),anchor(page("nubase",x[5]),"NUBASE p. "+x[5])]);
 const infrows=r[6].map(x=>[esc(x[0]),esc(x[1])+"%",attributionHtml(shard,x,lang),esc(x[4]),anchor(page("ame2",x[2]),"AME II p. "+x[2])]);
 const summary=paperSummary(shard,r),groups=summary.groups.map(x=>[publication(shard,x.key),esc(x.percent.toFixed(1))+"%",esc(x.equations.join(" · "))]);
 const keys=evidenceKeys(shard,r),inputrows=[];
 for(const k of keys)for(const a of shard.equations[k]||[])inputrows.push([esc(k),esc(a[1]),esc(a[2]),esc(a[3]),esc(a[6]),esc(a[4]),rowReferenceHtml(shard,a,lang),anchor(page("ame1",a[0]),"AME I p. "+a[0])]);
 return '<details class="nc-explanation nc-full-reference-evidence" open data-ref-state="'+esc(id)+'">'+responsiveStyle+'<summary>'+esc(t[0])+'</summary><p class="zg-small">'+esc(t[1])+'</p><p><b>'+esc(r[0])+' · '+esc(id)+'</b><br>'+esc(t[2])+': '+esc(r[2])+' · '+anchor(page("nubase",r[1]),"NUBASE p. "+r[1])+'</p><h4>'+esc(t[3])+'</h4>'+table([t[23],t[21],t[15],t[22],t[16]],refrows,t[8])+'<h4>'+esc(t[4])+'</h4>'+signedPanel(r,lang)+table([t[13],t[14],t[15],t[22],t[16]],infrows,t[7])+'<p><strong>'+esc(X(lang)[2])+': '+esc(influenceCoverage(shard,r).listed_influence_percent||t[7])+(influenceCoverage(shard,r).listed_influence_percent!==''?'%':'')+'</strong><br>'+esc(X(lang)[3])+'</p><h4>'+esc(t[5])+'</h4>'+table([t[15],t[14],t[13]],groups,t[8])+'<p>'+esc(t[9])+': '+summary.unassigned+'</p><h4>'+esc(t[6])+'</h4>'+table([t[13],t[17],t[18],t[19],t[20],t[21],t[15],t[16]],inputrows,t[8])+'</details>';
}
function selectedEvidence(shard,id){
 const r=validateShard(shard,id);if(!r)return null;
 const keys=evidenceKeys(shard,r),eq={},bib={},bkeys=new Set(r[5].map(x=>x[3]));
 for(const k of keys){eq[k]=shard.equations[k]||[];for(const a of eq[k])for(const x of a[5])bkeys.add(x)}
 for(const k of bkeys)if(shard.bibliography[k])bib[k]=shard.bibliography[k];
 return {schema:shard.schema,edition:"2026",review_status:"machine_extracted_pending_individual_review",state_id:id,state:r,published_equation_influences:r[6],amdc_signed:signedEvidence(r),candidate_publication_sums:paperSummary(shard,r),input_candidates:eq,bibliography:bib,sources};
}
// Spreadsheet-readable evidence: one row per distinct scientific record.
// Influence is only on equation rows; publication sums have a separate column.
// Missing numerical quantities are blank, not zero. Preserve the printed strings.
const evidenceColumns=["section","edition","state_id","nuclide","equation","degree_status","input_printed","adjusted_printed","laboratory","property_codes","reference_field","reference_key","reference_role","join_resolution","published_influence_percent","candidate_publication_sum_percent","citation","nsr_url","doi_url","source_pdf_url","bibliography_pdf_url","related_equations","notes",
 "export_schema","record_id","Z","N","A","state_index","state_label","source_table","source_pdf_page","equation_match_key","ame1_candidate_equation","degree_explanation","input_value","input_sigma_1s","input_value_tms_flag","input_sigma_tms_flag","input_parse_status","adjusted_value","adjusted_sigma_1s","adjusted_value_tms_flag","adjusted_sigma_tms_flag","adjusted_parse_status","adjusted_availability","value_unit","unit_basis","reference_status","nsr_lookup_candidate_key","nsr_lookup_candidate_url","publication_attribution_status","listed_equation_count","listed_influence_percent","candidate_attributed_percent","unassigned_influence_percent","unassigned_equation_count","unknown_percentage_count","ensdf_year_printed","ensdf_cutoff_year","catalogue_agreement","associated_reference_role","associated_reference_keys","associated_nsr_urls","associated_nsr_candidate_urls","associated_doi_urls","associated_bibliography_urls","associated_source_urls","related_resource_urls","doi_verification_sources","associated_printed_references","publication_urls","associated_publication_urls","publication_verification_sources","unresolved_reference_tokens","associated_unresolved_reference_tokens"];
evidenceColumns.push("signed_influence_percent","positive_subset_percent","negative_subset_percent","signed_subtotal_percent","amdc_source_url");
const exportLabels={
 en:["Save evidence CSV","Save evidence TXT"],zh:["保存依据 CSV","保存依据 TXT"],
 fi:["Tallenna tiedot CSV","Tallenna tiedot TXT"],de:["Belege als CSV speichern","Belege als TXT speichern"],
 ja:["根拠をCSV保存","根拠をTXT保存"],fr:["Enregistrer les données CSV","Enregistrer les données TXT"]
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
function normalizedEquation(eq){return String(eq??"").normalize("NFC").replace(/\s*ave\.$/i,"").replace(/[−–—]/g,"-").replace(/\s+/g,"");}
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
function validPercent(raw){const s=String(raw??"");return /^[-+−]?\d+(?:\.\d+)?$/.test(s)&&Number.isFinite(Number(s.replace("−","-")))?Number(s.replace("−","-")):null;}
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
 const table={amdc_negative_influence:"AMDC negative CSV",state:"NUBASE2026 Table I",state_property_reference:"NUBASE2026 Table I / comments",published_equation_influence:"AME2026 II Table II",candidate_publication_sum:"Derived candidate aggregation",input_equation_candidate:"AME2026 I Table I",note:"Export interpretation"}[row.section];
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
 if(row.reference_key){out.reference_status=row.unresolved_reference_tokens?"partially_resolved_bibliography_candidate":"archive_bibliography_candidate"}
 else if(row.unresolved_reference_tokens){out.reference_status=row.nsr_lookup_candidate_url?"unverified_nsr_lookup_candidate":"unresolved_printed_reference_or_evaluator_code"}
 else if(/^average$/i.test(raw)){out.reference_status="averaged_input_not_a_publication"}
 else if(raw){const k=lookupCandidate(raw);out.reference_status=k?"unverified_nsr_lookup_candidate":"unresolved_printed_reference_or_evaluator_code";if(k){out.nsr_lookup_candidate_key=k;out.nsr_lookup_candidate_url=lookupNsr(k)}}
 else out.reference_status=["state","state_property_reference","input_equation_candidate"].includes(row.section)?"not_printed":"not_applicable";
 if(row.section==="published_equation_influence")out.publication_attribution_status=row.reference_key?"unique_primary_input_candidate":row.associated_reference_role?"unassigned_"+row.associated_reference_role:"unassigned_no_unique_primary_publication";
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
  if(x.unresolved_reference_tokens)lines.push("  Unresolved printed reference tokens: "+x.unresolved_reference_tokens);
  if(x.associated_unresolved_reference_tokens)lines.push("  Associated unresolved printed reference tokens: "+x.associated_unresolved_reference_tokens);
  if(x.citation)lines.push("  Bibliography excerpt (may be truncated): "+x.citation); if(x.associated_reference_role)lines.push("  Associated input role: "+x.associated_reference_role+" (no paper-level weights)","  Associated printed references: "+x.associated_printed_references,"  Associated bibliography keys: "+x.associated_reference_keys,"  Associated NSR: "+x.associated_nsr_urls,"  Associated candidate NSR: "+x.associated_nsr_candidate_urls,"  Associated DOI: "+x.associated_doi_urls,"  Associated bibliography PDF: "+x.associated_bibliography_urls,"  Associated AME I pages: "+x.associated_source_urls); if(x.publication_urls||x.associated_publication_urls)lines.push("  Original publication / chapter: "+(x.publication_urls||x.associated_publication_urls));if(x.publication_verification_sources)lines.push("  Publication identification source: "+x.publication_verification_sources);if(x.related_resource_urls)lines.push("  Related database, not exact chapter: "+x.related_resource_urls);if(x.doi_verification_sources)lines.push("  DOI verification: "+x.doi_verification_sources);
  for(const [k,l] of [["nsr_url","NSR"],["nsr_lookup_candidate_url","Candidate NSR lookup"],["doi_url","DOI"],["bibliography_pdf_url","Bibliography PDF"],["source_pdf_url","Source PDF"]])if(x[k])lines.push("  "+l+": "+x[k]);};
 const section=(title,kind,fn)=>{lines.push(title);const items=rows.filter(x=>x.section===kind);
  if(!items.length)lines.push("  No extracted records; not proof of no measurements or zero influence.");
  for(const [i,x] of items.entries()){lines.push("");fn(x,i+1)}lines.push("")};
 section("2. NUBASE PROPERTY / COMMENT REFERENCES","state_property_reference",(x,i)=>{lines.push(i+". Property codes: "+show(x.property_codes)+"; role: "+show(x.reference_role)+"; match: "+show(x.join_resolution));refs(x)});
 section("3. AME II — PUBLISHED EQUATION INFLUENCES","published_equation_influence",(x,i)=>{lines.push(i+". "+x.equation+"  |  published influence: "+show(x.published_influence_percent,"unknown")+" %","  Attribution: "+x.publication_attribution_status+"; match: "+x.join_resolution);
  if(x.ame1_candidate_equation)lines.push("  AME I candidate equation: "+x.ame1_candidate_equation);refs(x)});
 if(r.signed_subtotal_percent){
  lines.push("AMDC SIGNED INFLUENCES (%)");
  for(const x of rows.filter(x=>x.signed_influence_percent))lines.push(x.equation+"  "+x.signed_influence_percent+"%  "+(x.reference_field||"")+"  "+x.amdc_source_url);
 }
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
  const missing=keys.filter(k=>!Object.hasOwn(shard.bibliography,k)),resolved=keys.filter(k=>Object.hasOwn(shard.bibliography,k)),b=resolved.map(k=>[k,shard.bibliography[k]]);
  const candidates=[...new Set(keys.filter(k=>!Object.hasOwn(shard.bibliography,k)||!nsr(k)).map(lookupCandidate).filter(Boolean))];
  keys=resolved;
  return {reference_key:keys.join(" | "),unresolved_reference_tokens:missing.join(" | "),nsr_lookup_candidate_key:candidates.join(" | "),nsr_lookup_candidate_url:candidates.map(lookupNsr).filter(Boolean).join(" | "),citation:b.map(([k,a])=>a?.[1]||k).join(" | "),
   nsr_url:keys.map(nsr).filter(Boolean).join(" | "),
   doi_url:keys.map(k=>doiFor(shard,k)).filter(Boolean).join(" | "),publication_urls:keys.map(k=>originalPublications[k]).filter(Boolean).join(" | "),publication_verification_sources:keys.map(k=>publicationVerification[k]).filter(Boolean).join(" | "),related_resource_urls:keys.map(k=>relatedResources[k]).filter(Boolean).join(" | "),doi_verification_sources:keys.map(k=>verifiedDoi[k]?.[1]).filter(Boolean).join(" | "),
   bibliography_pdf_url:b.filter(([,a])=>a).map(([,a])=>page("bibliography",a[0])).join(" | ")};
 };
 add("state",{reference_field:r[2],source_pdf_url:page("nubase",r[1]),notes:"Printed reference field; ENSDF year "+(r[3]||"unknown")+"; catalogue agreement "+r[4]+". Machine-extracted evidence; review original pages."});
 for(const x of r[5])add("state_property_reference",{property_codes:x[1],reference_field:x[2],reference_role:x[0],join_resolution:x[6],...pub([x[3]]),source_pdf_url:page("nubase",x[5])});
 for(const x of r[6]){
   const k=primaryKey(shard,x),a=association(shard,x),related=k?[]:a.rows,ks=[...new Set(related.flatMap(q=>q[5]))],p=pub(ks);
   const assoc=related.length?{associated_reference_role:a.role,associated_reference_keys:p.reference_key,associated_unresolved_reference_tokens:p.unresolved_reference_tokens,associated_nsr_urls:p.nsr_url,associated_nsr_candidate_urls:[...new Set([...p.nsr_lookup_candidate_url.split(" | "),...related.filter(q=>!q[5].length).map(q=>lookupNsr(lookupCandidate(q[4])))].filter(Boolean))].join(" | "),associated_doi_urls:p.doi_url,associated_publication_urls:p.publication_urls,publication_verification_sources:p.publication_verification_sources,associated_bibliography_urls:p.bibliography_pdf_url,associated_source_urls:[...new Set(related.map(q=>page("ame1",q[0])))].join(" | "),associated_printed_references:related.map(q=>q[4]).join(" | "),related_resource_urls:p.related_resource_urls,doi_verification_sources:p.doi_verification_sources}:{};
   add("published_equation_influence",{equation:x[0],published_influence_percent:x[1],join_resolution:x[4],ame1_candidate_equation:x[4]==="exact_text_candidate"?x[3]||"":"",...pub([k]),...assoc,source_pdf_url:page("ame2",x[2]),notes:"Equation-level published influence; related inputs do not receive individual paper weights."});
 }
 const summary=paperSummary(shard,r);
 for(const x of summary.groups)add("candidate_publication_sum",{...pub([x.key]),candidate_publication_sum_percent:x.percent.toFixed(1),related_equations:x.equations.join(" | "),notes:"Sum of listed influences from uniquely matched primary candidate inputs; not a full publication weight."});
 const joined=new Set(r[6].filter(x=>x[3]&&x[4]==="exact_text_candidate").flatMap(x=>candidateEquationKeys(shard,x[3]))),keys=evidenceKeys(shard,r);
 for(const k of keys)for(const a of shard.equations[k]||[])add("input_equation_candidate",{equation:k,degree_status:a[1],input_printed:a[2],adjusted_printed:a[3],laboratory:a[6],reference_field:a[4],...pub(a[5]),source_pdf_url:page("ame1",a[0]),reference_role:[r[7].includes(k)?"explicit_state_mention":"",joined.has(k)?"published_influence_join":""].filter(Boolean).join(" / "),join_resolution:"candidate",notes:"Printed input and adjusted strings; verify units and attribution in AME I. No percentage allocated to this row."});
 if(!r[6].length)add("note",{notes:"No published influence listed for this state; not zero influence."});
 add("note",{notes:"Unassigned published equation terms: "+summary.unassigned+". A blank field does not imply absence of measurements; do not infer missing weights or renormalize listed percentages."});
 const coverage=influenceCoverage(shard,r),signed=signedEvidence(r);
 if(signed){
  Object.assign(coverage,{positive_subset_percent:signed.positive,negative_subset_percent:signed.negative,signed_subtotal_percent:signed.subtotal});
  for(const t of signed.terms){
   const fields={signed_influence_percent:Number(t.value).toFixed(2),amdc_source_url:t.url};
   if(t.printed)Object.assign(rows.find(x=>x.section==="published_equation_influence"&&x.equation===t.eq),fields);
   else add("amdc_negative_influence",{...fields,equation:t.eq,reference_field:t.ref,notes:"AMDC negative contribution. Reference as supplied."});
  }
  add("note",{notes:"AMDC signed subset, without normalization. Positive "+signed.positive+"%, negative "+signed.negative+"%, subtotal "+signed.subtotal+"%. "+noteURL+" "+negativeURL});
 }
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
const api={signedEvidence,render,paperSummary,primaryKey,selectedEvidence,validateShard,nsr,mount,evidenceTable,serializeEvidence,evidenceColumns,evidenceFilename,parsePrinted,equationUnit,normalizedEquation,degreeExplanation,influenceCoverage,candidateEquationKeys,association,doiFor};
if(typeof module==="object"&&module.exports)module.exports=api;else host.ZGNuclearReferenceEvidence=api;
})(typeof window==="undefined"?globalThis:window);
