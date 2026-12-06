import { useEffect, useRef, useState } from "react";
import site from "./data/site.json";

function IonTrace() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;
    const size = () => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.max(1, r.width * dpr);
      c.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const color = () => getComputedStyle(document.documentElement).getPropertyValue("--trace").trim() || "#E0882A";
    const pos = (s: number, w: number) => {
      const rm = w * 0.3, rc = w * 0.11; // magnetron and reduced-cyclotron radii
      const wm = 1, wc = 17.3;          // illustrative frequency ratio
      return [w / 2 + rm * Math.cos(wm * s) + rc * Math.cos(wc * s), w / 2 + rm * Math.sin(wm * s) + rc * Math.sin(wc * s)];
    };
    const draw = () => {
      const w = c.getBoundingClientRect().width;
      ctx.clearRect(0, 0, w, w);
      const col = color();
      const span = reduce ? Math.PI * 2 : 3.2;
      const steps = 600;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < steps; i++) {
        const s0 = t - span + (span * i) / steps;
        const s1 = t - span + (span * (i + 1)) / steps;
        const [x0, y0] = pos(s0, w), [x1, y1] = pos(s1, w);
        ctx.globalAlpha = reduce ? 0.55 : (i / steps) ** 2 * 0.9;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const [hx, hy] = pos(t, w);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, Math.PI * 2); ctx.fill();
      if (!reduce) { t += 0.006; raf = requestAnimationFrame(draw); }
    };
    draw();
    const ro = new ResizeObserver(() => { size(); if (reduce) draw(); });
    ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}


type Lang = "en" | "zh" | "fi" | "de" | "ja" | "fr";
const tabs = ["about", "research", "projects", "publications", "talks", "facilities", "daily", "group", "blog", "cv"];
const siteRoot = new URL(site.config.base_url).pathname.replace(/\/?$/, "/");
function localPath(path:string){return path.startsWith("//")||path.startsWith(siteRoot)&&siteRoot!=="/"?path:siteRoot+path.replace(/^\//,"");}
function canonicalHtml(html:string){return html.replace(/(href|src)="(\/[^\"]*)"/g,(_,attribute,path)=>attribute+'="'+localPath(path)+'"');}
function prefix(lang:string){const l=site.config.languages.find(l=>l.code===lang);const keys=l&&"theme_keys" in l?l.theme_keys as Record<string,string>:{};return siteRoot+(lang==="en"?"":(keys[site.config.live_theme]||lang)+"/");}
const nodeModules = new Map<string, Promise<void>>();
function script(src:string){
  if(!nodeModules.has(src))nodeModules.set(src,new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=()=>resolve();s.onerror=reject;document.head.append(s);}));
  return nodeModules.get(src)!;
}
function SharedView({tab,lang}:{tab:string;lang:Lang}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{const root=ref.current!;root.innerHTML="";delete root.dataset.mounted;let active=true;
    const mount=async()=>{if(tab==="facilities"){await script(localPath("vendor/leaflet/leaflet.js"));await script(localPath("vendor/leaflet/markercluster.js"));await script(localPath("js/atlas.js"));if(active)(window as unknown as {mountFacilityAtlas:(r:HTMLElement)=>void}).mountFacilityAtlas(root);}else{await script(localPath("js/daily.js"));if(active)(window as unknown as {mountDaily:(r:HTMLElement)=>void}).mountDaily(root);}};
    mount().catch(()=>{if(active)root.textContent=lang==="zh"?"页面资源加载失败，请重新加载。":lang==="fr"?"Impossible de charger les ressources. Rechargez la page pour réessayer.":"Page resources could not load. Reload to retry.";});return()=>{active=false;};
  },[tab,lang]);
  return <div key={tab+lang} ref={ref} data-lang={lang} data-root={siteRoot} data-locale={prefix(lang)} data-resources={tab==="daily"?"true":undefined}/>;
}
function NobelView({lang}:{lang:Lang}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const root=ref.current!;let active=true,dispose:(()=>void)|undefined;
    const controller=new AbortController();
    const mount=async()=>{
      const response=await fetch(prefix(lang),{signal:controller.signal});
      if(!response.ok)throw Error("Homepage");
      const doc=new DOMParser().parseFromString(await response.text(),"text/html");
      const original=doc.querySelector<HTMLElement>("[data-nobel-card]");
      if(!original)throw Error("Nobel card");
      const card=document.importNode(original,true);
      // Load the shared script before inserting the card to avoid automatic double mounting.
      await script(localPath("js/nobel-of-the-day.js"));
      if(!active)return;
      root.replaceChildren(card);
      dispose=(window as unknown as {ZGNobel:{mount:(r:HTMLElement)=>()=>void}}).ZGNobel.mount(card);
    };
    mount().catch(()=>{if(active){root.replaceChildren();const a=document.createElement("a");a.href=prefix(lang)+"#nobel-of-the-day";a.textContent=({en:"Nobel Prize of the Day — open homepage",zh:"每日诺贝尔奖——打开主页",fi:"Päivän Nobel-palkinto – etusivu",de:"Nobelpreis des Tages – Startseite",ja:"今日のノーベル賞 — ホーム",fr:"Prix Nobel du jour — accueil"} as Record<string,string>)[lang];root.append(a);}});
    return()=>{active=false;controller.abort();dispose?.();root.replaceChildren();};
  },[lang]);
  return <div ref={ref} className="nobel-react"/>;
}
export default function App(){
 const initialLang=new URLSearchParams(location.search).get("lang")||"en";
 const [lang,setLang]=useState<Lang>((site.config.languages.some(l=>l.code===initialLang)?initialLang:"en") as Lang);
 const [tab,setTab]=useState(tabs.includes(location.hash.slice(1))?location.hash.slice(1):"about");
 const cfg=site.config,zh=lang==="zh",language=cfg.languages.find(l=>l.code===lang)||cfg.languages[0];
 useEffect(()=>{document.documentElement.lang=lang;},[lang]);
 const pages=(site.pages as Record<string,typeof site.pages.en>)[lang]||site.pages.en;
 const localized=(en:string,cn:string,fi:string,de:string,ja:string,fr:string)=>({en,zh:cn,fi,de,ja,fr})[lang];
 const tabLabel=(t:string)=>t==="about"?localized("About","简介","Esittely","Über mich","紹介","Présentation"):(cfg.menu.find(m=>m.page===(t==="blog"?"posts":t))?.label as Record<string,string>|undefined)?.[lang]||t;
 const go=(value:string)=>{setTab(value);history.replaceState(null,"","?lang="+lang+"#"+value);};
 const pageKey=tab==="about"?"_index":tab;
 const page=(pages as Record<string,{title:string;html?:string;markdown:string}>)[pageKey];
 const pubLabels=(site.publication_labels as Record<string,typeof site.publication_labels.en>)[lang]||site.publication_labels.en;
 const publicationRole=(p:{role:string;corresponding?:boolean})=>[p.role==="first"?pubLabels.zg_first_author_tag:p.role==="coauthor"?pubLabels.zg_coauthor_tag:zh?pubLabels.zg_corresponding_author:"",...(zh&&p.role!=="corresponding"&&p.corresponding?[pubLabels.zg_corresponding_author]:[])].filter(Boolean).join(" · ");
 const rowLink=(p:{doi?:string;arxiv?:string;url?:string})=>p.doi?"https://doi.org/"+p.doi:p.arxiv?"https://arxiv.org/abs/"+p.arxiv:p.url;
 return <div className="shell"><aside className="side"><div className="side-top"><div className="trace-box"><IonTrace/><div className="monogram">ZG</div></div><div><h1 className="name">{cfg.author}</h1><p className="role">{language.headline}</p></div></div><p><a href={"mailto:"+cfg.email}>{cfg.email}</a></p><div className="links">{cfg.links.map(l=><a className="chip" key={l.icon} href={l.url} rel="noopener">{l.icon}</a>)}</div><label className="language">{localized("Language","语言","Kieli","Sprache","言語","Langue")}<select value={lang} onChange={e=>{const value=e.target.value as Lang;setLang(value);history.replaceState(null,"","?lang="+value+"#"+tab);}}>{cfg.languages.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label><p className="note">{localized("Content generated from the canonical Hugo data and pages.","内容来自 Hugo 的统一数据与页面。","Sisältö luodaan Hugon yhteisistä tiedoista ja sivuista.","Inhalte stammen aus den gemeinsamen Hugo-Daten und -Seiten.","Hugo の共通データとページから生成したコンテンツ。","Contenu généré à partir des données et pages communes de Hugo.")}</p></aside>
 <main><nav className="nav" aria-label={localized("Sections","页面","Osiot","Abschnitte","セクション","Rubriques")}>{tabs.map(t=><button key={t} aria-current={tab===t?"page":undefined} onClick={()=>go(t)}>{tabLabel(t)}</button>)}</nav><section className="panel"><h2>{tabLabel(tab)}</h2>
 {tab==="publications"&&<><p>{site.papers.length} {pubLabels.zg_pub_records}</p><p><a href={prefix(lang)+"publications/"}>{pubLabels.zg_pub_full_list}</a></p><ol className="records" reversed start={site.papers.length}>{site.papers.map((p,i)=><li value={site.papers.length-i} key={p.doi||p.title}><strong>{p.year}</strong> · <a href={rowLink(p)} dangerouslySetInnerHTML={{__html:p.title_html}}/><p>{(p.full_authors||[p.authors.replace(/[*]/g,"")]).join("; ")} · {"journal" in p?p.journal:""}{publicationRole(p)&&<> · {publicationRole(p)}</>}</p></li>)}</ol></>}
 {tab==="talks"&&<><p>{site.talks.length} {localized("talks with public sources","条有公开来源的报告","esitystä, joilla on julkiset lähteet","Vorträge mit öffentlichen Quellen","件の公開情報に基づく講演","conférences avec des sources publiques")}</p><ol className="records">{site.talks.map(t=><li key={t.date+t.title}><strong>{t.date}</strong> · <a href={t.url} dangerouslySetInnerHTML={{__html:t.title_html}}/><p>{t.event} · {t.place}</p></li>)}</ol></>}
 {(tab==="facilities"||tab==="daily")&&<SharedView key={tab+lang} tab={tab} lang={lang}/>}
 {page&&!["publications","talks","facilities","daily"].includes(tab)&&<div className="prose" dangerouslySetInnerHTML={{__html:canonicalHtml(page.html||"")}}/>}
 {tab==="about"&&<NobelView key={lang} lang={lang}/>}
 {tab==="blog"&&<a href={prefix(lang)+"posts/"}>{localized("Read the blog","阅读博客","Lue blogia","Blog lesen","ブログを読む","Lire le blog")}</a>}
 {(tab==="about"||tab==="research")&&<div className="canonical-gallery">{site.gallery.images.filter(i=>tab==="research"||("home" in i&&i.home)).map((i,index)=><figure key={index}>{"file" in i?<img src={localPath("img/gallery/"+i.file)} alt={(i.caption as Record<string,string>)[lang]||i.caption.en} loading="lazy"/>:"video" in i?<video controls preload="none" poster={localPath("img/gallery/"+i.poster)}><source src={localPath("img/gallery/"+i.video)}/></video>:null}<figcaption>{(i.caption as Record<string,string>)[lang]||i.caption.en}{"url" in i&&<><br/><a href={i.url}>{"source" in i?i.source:zh?"来源":"Source"}</a></>}</figcaption></figure>)}</div>}
 </section></main></div>;
}
