#!/usr/bin/env python3
"""Independent JYU two-tab share page. Python 3.8+. No third-party packages.

Preview: ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --preview' < CoN_PT_install.py
Apply:   ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --apply'   < CoN_PT_install.py
Verify:  ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --verify'  < CoN_PT_install.py

Only six small CoN_PT HTML files are published. Existing website assets are read, never
copied or modified. Any previous page created by this utility is backed up
privately; unrelated files or configurations are not overwritten.
"""
import argparse
import gzip
import hashlib
import html
import json
from html.parser import HTMLParser
import os
from pathlib import Path
import re
import stat
import tempfile
import time
from urllib.parse import urljoin, urlsplit, unquote, parse_qs
from urllib.request import Request, urlopen

JYU_BASE = "https://users.jyu.fi/~zgexy/"
BASE = JYU_BASE
SITES = (
    JYU_BASE,
    "https://gezhuang0717.github.io/",
    "https://gezhuang0717.github.io/igisol.github.io/",
    "https://gezhuang0717.github.io/traps.github.io/",
)

def configure_site(base):
    global BASE
    base=base.rstrip("/")+"/"
    if base not in SITES:raise ValueError("Unsupported CoN_PT site base: "+base)
    BASE=base

def storage_scope():
    return "CoN-PT" if BASE==JYU_BASE else "CoN-PT-"+(urlsplit(BASE).path.strip("/").replace(".","-") or "main")
WEBROOT = Path("/autowebhome/home/zgexy/public_html")
FOLDER = "CoN_PT"
MARKER = "<!-- CoN_PT standalone mirror; managed by CoN_PT_install.py -->"
SOURCE_PAGES = ("lab/index.html", "games/index.html", "lab-panel/index.html")
# code: (existing JYU prefix, HTML language, native name, selector label, two tab labels)
LANGS = {
    "en": ("", "en-US", "English", "Language", "Chart of nuclides", "Periodic table & origin of the elements"),
    "zh": ("zh-hans/", "zh-CN", "中文", "语言", "核素图", "元素周期表与元素的起源"),
    "fi": ("fi/", "fi-FI", "Suomi", "Kieli", "Nuklidikartta", "Jaksollinen järjestelmä ja alkuaineiden alkuperä"),
    "de": ("de/", "de-DE", "Deutsch", "Sprache", "Nuklidkarte", "Periodensystem & Herkunft der Elemente"),
    "ja": ("ja/", "ja-JP", "日本語", "言語", "核図表", "周期表と元素の起源"),
    "fr": ("fr/", "fr-FR", "Français", "Langue", "Carte des nucléides", "Tableau périodique et origine des éléments"),
}
PAGE_TEXT = {'en': ['Explore nuclear masses, decay data and isotope chains alongside the periodic table and the origins of the elements.', 'Scientific tools', 'Enable JavaScript to use these interactive tools.', 'More options', 'Periodic table', 'Author'], 'zh': ['探索核质量、衰变数据、同位素链、元素周期表及元素起源。', '科学工具', '请启用 JavaScript 以使用交互式工具。', '更多选项', '元素周期表', '作者'], 'fi': ['Tutki ydinmassoja, hajoamistietoja, isotooppiketjuja ja alkuaineiden alkuperää.', 'Tutkimustyökalut', 'Ota JavaScript käyttöön käyttääksesi näitä työkaluja.', 'Lisäasetukset', 'Jaksollinen järjestelmä', 'Tekijä'], 'de': ['Kernmassen, Zerfallsdaten, Isotopenketten und die Herkunft der Elemente im Periodensystem erkunden.', 'Wissenschaftliche Werkzeuge', 'Aktivieren Sie JavaScript für diese interaktiven Werkzeuge.', 'Weitere Optionen', 'Periodensystem', 'Autor'], 'ja': ['核質量、崩壊データ、同位体列、周期表と元素の起源を調べます。', '科学ツール', '操作には JavaScript を有効にしてください。', 'その他の設定', '周期表', '作成者'], 'fr': ['Explorez les masses nucléaires, les désintégrations, les chaînes isotopiques et l’origine des éléments.', 'Outils scientifiques', 'Activez JavaScript pour utiliser ces outils interactifs.', 'Plus d’options', 'Tableau périodique', 'Auteur']}

def page_name(lang):
    return "index.html" if lang == "en" else lang + ".html"

def source_pages(lang):
    return tuple(LANGS[lang][0]+p for p in SOURCE_PAGES)

def mirror_url(lang):
    return BASE+FOLDER+"/"+("" if lang == "en" else page_name(lang))

ALL_SOURCES = tuple(p for lang in LANGS for p in source_pages(lang))
MAX_TOTAL_OUTPUT = 2 * 1024 * 1024
MAX_PAGE = 4 * 1024 * 1024
MAX_OUTPUT = 512 * 1024
CHART_JS = (
    "zg-ui.js", "glossary.js", "zg-export.js", "physics.js", "independent-panels.js",
    "chain-plot.js", "figure-style.js", "mass-quantity-menu.js", "ame-evaluated.js",
    "mass-surface.js", "measured-masses.js", "measured-masses-ui.js",
    "chart-user-data.js", "chart-typed-data.js", "chart-classes.js", "chart-stats.js",
    "chart-export.js", "nuclear-card-expansion.js", "nuclear-reference-evidence.js",
    "ame-display-precision.js", "chart-handbook.js", "nuclide-chart.js", "chart-workspace.js",
    "nuclear-3d-core.js", "nuclear-3d-render.js", "nuclear-studio-workspace.js", "nuclear-3d-ui.js",
    "decimal-controls.js", "setup-store.js", "page-words.js",
)
PT_JS = ("periodic-table-core.js", "periodic-table.js")
WORDS_VERSION = "?v=20261227"
URL_DATA = {
    "data-child","data-lab","data-workspace-route","data-reference-index","data-aux",
    "data-mass-full","data-mass-rounded","data-discovery","data-catalogue","data-ame",
    "data-src","data-reactions","data-ame-2020","data-src-2020","data-catalogue-2020",
    "data-reactions-2020","data-models","data-nc-example-base","data-nc-example-remote-base",
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def decoded(raw):
    return gzip.decompress(raw) if raw.startswith(b"\x1f\x8b") else raw

def fetch(url):
    req=Request(url,headers={"Accept-Encoding":"identity","Cache-Control":"no-cache",
                            "User-Agent":"CoN_PT-validation/1.0"})
    with urlopen(req,timeout=45) as r:
        if not r.geturl().startswith(BASE):
            raise ValueError("Unexpected redirect: "+r.geturl())
        raw=r.read(MAX_PAGE+1)
        enc=(r.headers.get("Content-Encoding") or "").strip().lower()
        if len(raw)>MAX_PAGE: raise ValueError("Oversized response: "+url)
        if enc=="gzip":
            if not raw.startswith(b"\x1f\x8b"): raise ValueError("Invalid gzip: "+url)
            raw=gzip.decompress(raw)
        elif enc not in ("","identity") or raw.startswith(b"\x1f\x8b"):
            raise ValueError("Incorrect HTTP encoding: "+url)
        if len(raw)>MAX_PAGE: raise ValueError("Oversized decoded response: "+url)
        return raw

class Extract(HTMLParser):
    """Preserve exact source ranges; don't serialize or simplify tool markup."""
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source=source
        self.lines=[0]+[m.end() for m in re.finditer("\n",source)]
        self.blocks={};self.active=[];self.links=[];self.scripts={};self.tags=[]
        self.feed(source);self.close()
        if self.active: raise ValueError("Unclosed source section/script")
    def pos(self):
        line,col=self.getpos();return self.lines[line-1]+col
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);start=self.pos();end=start+len(self.get_starttag_text())
        self.tags.append((start,end,tag,attrs))
        for item in self.active:
            if item[0]==tag:item[3]+=1
        key=None
        if tag=="section":
            if a.get("id") in ("nuclide-chart","g-ptable"):key=a["id"]
            elif "data-independent-panels" in a:key="independent"
        elif tag=="script" and a.get("id") in ("zg-gloss-data","zg-figure-notes","zg-tool-steps"):
            key=a["id"]
        if key:self.active.append([tag,key,start,1])
        if tag=="link" and a.get("href") and urlsplit(a["href"]).path.endswith(".css"):
            self.links.append(a)
        if tag=="script" and a.get("src"):
            name=urlsplit(a["src"]).path.rsplit("/",1)[-1]
            self.scripts[name]=a
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
    def handle_endtag(self,tag):
        end=self.source.index(">",self.pos())+1
        for item in self.active[:]:
            if item[0]==tag:
                item[3]-=1
                if item[3]==0:
                    if item[1] in self.blocks:raise ValueError("Duplicate tool: "+item[1])
                    self.blocks[item[1]]=self.source[item[2]:end]
                    self.active.remove(item)

def attr_url(url, source):
    return urljoin(BASE+source,url)

def shared_path(url):
    u=urlsplit(url)
    b=urlsplit(BASE)
    if (u.scheme,u.netloc)!=(b.scheme,b.netloc) or not u.path.startswith(b.path):
        return None
    rel=unquote(u.path[len(b.path):])
    if not rel or any(p in (".","..") for p in Path(rel).parts):return None
    return rel

def asset_tag(tag,attrs):
    return "<"+tag+"".join(" "+k if v is None else ' '+k+'="'+html.escape(v,quote=True)+'"' for k,v in attrs)+">"

def normalize(fragment, source, deps, lang):
    doc=Extract(fragment)
    changes=[]
    for start,end,tag,attrs in doc.tags:
        new=[];changed=False
        for k,v in attrs:
            if v and k in ({"href","src","poster"}|URL_DATA) and not v.startswith(("#","mailto:","tel:","data:","javascript:","blob:")):
                resolved=attr_url(v,source)
                if k=="data-lab" and tag=="section" and "data-independent-panels" in dict(attrs):
                    resolved=mirror_url(lang)
                if k in URL_DATA or k in ("src","poster"):
                    rel=shared_path(resolved)
                    if rel and not rel.startswith(FOLDER+"/"):deps.add(rel)
                # Retain exact original markup unless the URL is actually relative,
                # or a panel's full-view link should remain in the standalone mirror.
                if (not v.startswith(("/","https://","http://"))) or (k=="data-lab" and resolved==mirror_url(lang)):
                    v=resolved;changed=True
            new.append((k,v))
        if changed:changes.append((start,end,asset_tag(tag,new)))
    for start,end,markup in reversed(changes):fragment=fragment[:start]+markup+fragment[end:]
    return fragment

CSS = """
.conpt-h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#conpt-tabs button{hyphens:manual;word-break:normal;overflow-wrap:normal;min-inline-size:0}
#conpt-chart .nc-more{margin:.35rem 0;border:1px solid var(--zg-line,#9aabbc66);border-radius:.65rem;background:var(--zg-soft,#6789ab08);padding:0 .7rem}
.nc-more>summary{cursor:pointer;line-height:2.4;font-weight:600}
#conpt-chart .nc-primary{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
.nc-primary [name=nc-search]{flex:1 1 11rem;min-width:0}
.nc-primary label{flex:1 1 16rem}
.nc-primary select{min-width:0;max-width:100%}
/* Keep the CoN element navigator and the separate chemistry tab independent. */
#conpt-chart .nc-ptable{display:grid;grid-template-columns:repeat(18,minmax(28px,1fr));overflow-x:auto;padding:.3rem;max-width:100%;overscroll-behavior-inline:contain}
#conpt-chart .nc-ptable button:focus-visible{outline:2px solid #2563eb;outline-offset:-2px}
#conpt-chart .nc-element-picker{max-width:100%;margin-block:.35rem}
#conpt-chart .nc-shell-workspace{max-width:100%}
#conpt-chart .nc>h2{margin-block:.35rem .65rem}
#conpt-chart [data-figure-save]{display:flex;align-items:center}
@media(max-width:480px){
 #conpt-tabs button{min-height:44px;hyphens:manual}
 #conpt-tab-periodic[data-short]{font-size:0}
 #conpt-tab-periodic[data-short]::after{content:attr(data-short);font-size:.89rem}
 #conpt-chart .nc-primary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem}
 #conpt-chart .nc-primary [type=search]{grid-column:span 2}
 #conpt-chart .nc-primary label{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr)}
 #conpt-chart .nc-primary button{font-size:.79rem;line-height:1.2;padding:.4rem .25rem;white-space:normal;min-width:0}
 #conpt-chart [data-figure-save] strong{display:none}
 #conpt-chart [data-figure-save] select{flex:1 1 6rem;min-width:0}
}

*{box-sizing:border-box}
html{scroll-behavior:auto}
body{margin:0;color:var(--zg-ink,#172334);background:var(--zg-soft,#f7f9fc);font:16px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,input,select,textarea{font:inherit;max-width:100%}
a{color:var(--zg-blue,#2457a5)}
[hidden]{display:none!important}
.conpt-shell{max-width:1500px;margin:auto;padding:0 clamp(8px,2.4vw,36px) 28px}
.conpt-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:10px 0 8px}
.conpt-author{text-align:right;font-size:.88rem;margin:0}
.conpt-language{display:flex;align-items:center;gap:8px;font-size:.88rem}
.conpt-language select{padding:5px 8px;border:1px solid var(--zg-line,#cbd5e1);border-radius:7px;background:var(--zg-card,#fff);color:var(--zg-ink,#172334)}
/* One shared language control, not a second selector inside the periodic table. */
#conpt-periodic .pt-head > .pt-field{display:none!important}
.conpt-author a{color:inherit;text-decoration:underline;text-underline-offset:3px}
#conpt-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border:1px solid var(--zg-line,#cbd5e1);border-radius:11px;background:var(--zg-card,#fff);margin-bottom:14px}
#conpt-tabs button{border:0;border-radius:8px;padding:12px 8px;cursor:pointer;background:transparent;color:inherit;font-weight:650;line-height:1.3}
#conpt-tabs button[aria-selected="true"]{background:#2457a5;color:white}
#conpt-tabs button:focus-visible{outline:2px solid #2563eb;outline-offset:3px}
.conpt-view{min-width:0;max-width:100%}
.conpt-view>.zg-card{margin:0 0 12px;width:100%;max-width:100%}
#nuclide-chart{max-width:100%}
h2{font-size:clamp(1.2rem,2.2vw,1.65rem);line-height:1.25}
canvas,svg,img{max-width:100%}
table{border-collapse:collapse}
th,td{text-align:left;padding:.3rem}
@media(max-width:480px){body{font-size:15px}#conpt-tabs button{padding:10px 5px;font-size:.89rem}.conpt-shell{padding-inline:7px}.conpt-author{margin-top:7px}}
"""
# The regular chart and popup code share same-origin storage. Give the
# standalone main panel a separate namespace without rewriting the share URL.
INIT = """
Object.defineProperty(window,'ZGIndependentPanels',{configurable:true,set(api){
 const original=api.storageKey;
 if(typeof original==='function')api.storageKey=function(search){
  const u=new URLSearchParams(search);if(!u.has('panelId'))u.set('panelId','CoN-PT');
  return original.call(this,u.toString());
 };
 Object.defineProperty(window,'ZGIndependentPanels',{value:api,writable:true,configurable:true});
}});
"""
TABS = """
document.addEventListener('DOMContentLoaded',()=>{
 const shell=document.querySelector('.conpt-shell'),root=document.querySelector('[data-nuclide-chart]'),stage=root.querySelector('.nc-stage'),studio=root.querySelector('[data-nc-studio]');
 const q=x=>root.querySelector(x);
 const main=document.createElement('div'),more=document.createElement('details'),summary=document.createElement('summary');
 main.className='nc-bar nc-primary';more.className='nc-more';summary.textContent=shell.dataset.more;more.append(summary);
 for(const selector of ['[name=nc-search]','[data-nc=search-zoom]','[data-nc=in]','[data-nc=out]','[data-nc=fit]','[name=nc-colour]']){
  const el=q(selector);if(el)main.append(el.closest('label')||el);
 }
 const save=q('[data-figure-save]'),h=root.querySelector('h2');
 for(const el of [...root.children]){
  if(el===stage)break;
  if(el===h||el===save||el.matches('script,style,link,dialog'))continue;
  more.append(el);
 }
 const independent=document.querySelector('#conpt-chart [data-independent-panels]');
 if(independent)more.append(independent);
 stage.before(main,more);if(save)stage.before(save);
 const keys=q('[data-mobile-shortcuts=chart]');if(keys)stage.before(keys);
 more.addEventListener('toggle',()=>window.dispatchEvent(new Event('resize')));
 const modules=JSON.parse(shell.dataset.modules);let job;
 const boot=()=>{
  if(!studio?.open||job)return;
  job=(async()=>{
   for(const src of modules){
    if(document.querySelector('script[data-loaded-studio][src="'+src+'"]'))continue;
    await new Promise((ok,bad)=>{const a=document.createElement('script');a.src=src;a.onload=()=>{a.dataset.loadedStudio='';ok()};a.onerror=()=>{a.remove();bad(Error(src))};document.head.append(a)});
   }
  })().catch(e=>{job=null;studio.dataset.studioState='error';console.error(e);});
 };
 studio?.addEventListener('toggle',boot);boot();
});

(function(){
 const tabs=[document.getElementById('conpt-tab-chart'),document.getElementById('conpt-tab-periodic')];
 const views=[document.getElementById('conpt-chart'),document.getElementById('conpt-periodic')];
 const hashes=['#nuclide-chart','#g-ptable'];
 function select(i,changeHash){
  tabs.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;views[j].hidden=j!==i;});
  if(changeHash){const u=new URL(location.href);u.hash=hashes[i];history.replaceState(null,'',u);}
  requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'));requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));});
 }
 function fromHash(){select(location.hash==='#g-ptable'||location.hash==='#periodic-table'?1:0,false);}
 tabs.forEach((b,i)=>{
  b.addEventListener('click',()=>select(i,true));
  b.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight'||e.key==='ArrowLeft')n=1-i;else if(e.key==='Home')n=0;else if(e.key==='End')n=1;
   if(n!==undefined){e.preventDefault();select(n,true);tabs[n].focus();}});
 });
 const lang=document.getElementById('conpt-language');
 lang.addEventListener('change',()=>{
   // A language change reloads the document. Preserve the active tab and
   // URL parameters; do not silently overwrite an imported measurement table.
   // Read-only example/JSON preview fields are automatically populated by
   // the scientific tool; they are NOT user edits. Detect real import/paste
   // values and actual measurement rows (including invalid/unplotted rows).
   const mine=document.querySelector('[name=nc-mine-text]');
   const paste=document.querySelector('[name=nc-mass-paste]');
   const loaded=document.querySelector('canvas.nc-plot:not(.nc-residual)')?.dataset||{};
   const hasInput=!!(mine?.value.trim()||paste?.value.trim()||
     document.querySelector('#nuclide-chart .nc-measured [data-row][data-field]')||
     Number(loaded.computedLoadedCount||0)>0||Number(loaded.computedIsomerCount||0)>0||
     Number(loaded.renderedLoadedCount||0)>0||Number(loaded.renderedIsomerCount||0)>0||
     document.querySelector('[data-independent-panels] iframe'));
   if(hasInput && !confirm(lang.dataset.confirm)){lang.value=lang.dataset.current;return;}
   const u=new URL(lang.value,location.href);
   u.search=location.search;
   const name=document.querySelector('[name=nc-search]')?.value?.trim();
   // The card link carries the catalogue source index, even for filtered states.
   // Preserve the pair atomically. Typed text may be stale or still being edited.
   const link=document.querySelector('#nuclide-chart .nc-card:not([hidden]) a[data-nc-state-bookmark]');
   const selected=link ? new URL(link.href,location.href).searchParams : null;
   if(selected?.has('nuclide') && selected.has('state')){
     u.searchParams.set('nuclide',selected.get('nuclide'));
     u.searchParams.set('state',selected.get('state'));
   }else if(name && /^(?:[0-9]{1,3}[a-zA-Z]{1,3}|[a-zA-Z]{1,3}-?[0-9]{1,3})$/.test(name)){
     if(name!==u.searchParams.get('nuclide'))u.searchParams.delete('state');
     u.searchParams.set('nuclide',name);
   }
   u.hash=tabs[1].getAttribute('aria-selected')==='true'?hashes[1]:hashes[0];
   location.assign(u.href);
 });
 window.addEventListener('hashchange',fromHash);
 fromHash();
})();
"""

# French fallback labels inherited from the original English chart template.
# Translate presentation only; never change nuclear values, units or sources.
FR_FALLBACK = {
    "abund":"abondance", "cl_n":"Classes", "colour":"Colorier par", "csv":"Données CSV",
    "decay":"Désintégration", "disc":"Découvert", "errnote":"Les énergies tabulées AME2026 utilisent les incertitudes évaluées ; les grandeurs non tabulées, nouvelles et théoriques utilisent la propagation de masses indépendantes (corrélations AME négligées)",
    "extrap":"extrapolé (#)", "f_be":"Énergie de liaison totale {e} MeV : le noyau est {p} % plus léger que ses nucléons libres.",
    "f_dmagic":"Doublement magique : Z et N sont tous deux des nombres magiques.",
    "f_heavy":"L’isotope connu le plus lourd de cet élément.", "f_left":"Il resterait {p} % de l’échantillon après une journée.",
    "f_light":"L’isotope connu le plus léger de cet élément.", "f_magic":"Nombre magique {k} : couche fermée.",
    "f_mirror":"Son noyau miroir est {m}.", "f_nunb":"Au-delà de la limite de stabilité neutronique (Sₙ < 0).",
    "f_nz":"N = Z : nombres égaux de protons et de neutrons.", "f_punb":"Au-delà de la limite de stabilité protonique (Sₚ < 0).",
    "f_year":"Identifié pour la première fois en {y}, il y a {n} ans.", "filter":"Afficher", "fit":"Carte entière",
    "fl_all":"Tous les nucléides", "fl_extr":"Masses extrapolées (#)", "fl_hl":"Période radioactive connue",
    "fl_iso":"Avec isomères", "fl_magic":"Z ou N magique", "fl_meas":"Masses mesurées", "fl_stable":"Stable",
    "hashnote":"# = valeur issue de la systématique (extrapolée), selon AME2026/NUBASE2026",
    "hl":"Période radioactive", "in":"Zoom avant", "isomers":"isomères", "known":"isotopes connus",
    "m_bea":"Énergie de liaison par nucléon", "m_decay":"Mode de désintégration", "m_dme":"Incertitude de masse",
    "m_eo":"Parité de Z et N", "m_est":"Masse mesurée ou extrapolée", "m_hl":"Période radioactive",
    "m_iso":"Nombre d’isomères", "m_me":"Excès de masse", "m_qa":"Valeur Q de désintégration α",
    "m_qb":"Valeur Q de désintégration β⁻", "m_s2n":"Énergie de séparation de deux neutrons S₂ₙ",
    "m_sn":"Énergie de séparation d’un neutron Sₙ", "m_sp":"Énergie de séparation d’un proton Sₚ",
    "m_year":"Année de découverte", "me":"Excès de masse", "measured":"mesuré", "model":"Masses",
    "note":"Utilisez la molette ou +/− pour zoomer, faites glisser la carte pour la déplacer et cliquez sur un nucléide pour afficher ses propriétés. Recherchez par exemple 100Sn ou Cs-133. Les lignes indiquent les nombres magiques et N = Z.",
    "notfound":"Introuvable — essayez par exemple 100Sn", "nuclides":"nucléides", "out":"Zoom arrière",
    "p_hint":"Cliquez sur un nucléide pour tracer sa chaîne.", "p_iso":"Chaîne isotopique",
    "p_isob":"Chaîne isobarique", "p_isot":"Chaîne isotonique", "pchain":"Chaîne",
    "plot":"Courbes par chaîne avec barres d’incertitude", "png":"PNG (haute résolution)", "pq":"Grandeur",
    "pt":"Tableau périodique — cliquez sur un élément pour accéder à ses isotopes",
    "ptnote":"Teinte = nombre d’isotopes connus (violet foncé = plus nombreux).",
    "punst":"instable vis-à-vis de l’émission de particules", "random":"Surprenez-moi",
    "search":"Rechercher un nucléide", "title":"Carte des nucléides — AME2026 / NUBASE2026",
    "video":"Visite vidéo",
}

class FrenchChart(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source=source
        self.lines=[0]+[m.end() for m in re.finditer("\n",source)]
        self.edits=[];self.words={};self.script_depth=0
        self.feed(source);self.close()
    def pos(self):
        line,col=self.getpos();return self.lines[line-1]+col
    def translate(self,text):
        # Exact presentation strings or a known button glyph + exact string.
        # Avoid substring replacement in file names, references and data.
        if text in self.words:return self.words[text]
        t=text.strip()
        if t in self.words:return text.replace(t,self.words[t],1)
        for prefix in ("＋ ","− ","⤓ ","💡 ","# ","📈 ","🗂 "):
            if t.startswith(prefix) and t[len(prefix):] in self.words:
                return text.replace(t,prefix+self.words[t[len(prefix):]],1)
        return text
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="script":self.script_depth+=1
        if tag=="section" and a.get("id")=="nuclide-chart":
            labels=json.loads(a["data-labels"])
            for k,v in FR_FALLBACK.items():
                old=labels.get(k)
                if old and old!=v:self.words[old]=v;labels[k]=v
            attrs=[(k,json.dumps(labels,ensure_ascii=False,separators=(",",":")) if k=="data-labels" else v) for k,v in attrs]
        else:
            if self.script_depth:return
            attrs=[(k,self.translate(v) if v and k in ("title","aria-label","placeholder","data-nc-aria-label") else v) for k,v in attrs]
        if attrs!=list(a.items()):
            start=self.pos();self.edits.append((start,start+len(self.get_starttag_text()),asset_tag(tag,attrs)))
    def handle_endtag(self,tag):
        if tag=="script":self.script_depth=max(0,self.script_depth-1)
    def handle_data(self,data):
        if self.script_depth:return
        new=self.translate(data)
        if new!=data:
            start=self.pos();self.edits.append((start,start+len(data),html.escape(new,quote=False)))
    def result(self):
        text=self.source
        for start,end,value in reversed(self.edits):text=text[:start]+value+text[end:]
        return text

def make_page(sources, lang="en"):
    pages=source_pages(lang)
    _, locale, _, label, chart_title, pt_title=LANGS[lang]
    desc,tools_label,nojs,more,short,author=map(html.escape,PAGE_TEXT[lang])
    title=html.escape(chart_title+' · '+short+' — Zhuang Ge')
    alternates=['<link rel="alternate" hreflang="'+LANGS[k][1]+'" href="'+mirror_url(k)+'">' for k in LANGS]
    alternates.append('<link rel="alternate" hreflang="x-default" href="'+mirror_url('en')+'">')
    docs={r:Extract(sources[r].decode("utf-8-sig")) for r in pages}
    lab,games,panel=(docs[r] for r in pages)
    if not {"nuclide-chart","independent"}<=lab.blocks.keys() or "g-ptable" not in games.blocks:
        raise ValueError("Existing site lacks one of the requested tools")
    deps=set()
    chart=normalize(lab.blocks["independent"],pages[0],deps,lang)+normalize(lab.blocks["nuclide-chart"],pages[0],deps,lang)
    if lang=="fr":
        chart=FrenchChart(chart).result()
    periodic=normalize(games.blocks["g-ptable"],pages[1],deps,lang)
    # The historic French partial sometimes falls back to English headings.
    # Preserve the scientific implementation, but ensure the public heading
    # follows the same language as the tab and the periodic-table JS.
    periodic=re.sub(r"<h2\b[^>]*>.*?</h2>", "<h2>"+html.escape(pt_title)+"</h2>",periodic,count=1,flags=re.S)
    styles=[];seen=set()
    # The existing standalone chart page supplies the fingerprinted rainbow
    # stylesheet containing both chart and periodic-table styles.
    for source,doc in ((pages[2],panel),(pages[0],lab),(pages[1],games)):
        for a in doc.links:
            url=attr_url(a["href"],source);rel=shared_path(url)
            if not rel or rel in seen:continue
            if not (re.fullmatch(r'css/extended/zg-rainbow(?:[.][a-zA-Z0-9_-]+)*[.]css',rel) or rel in {
                'css/chart-user-data.css','css/chart-workspace.css','css/figure-style.css',
                'css/nuclear-3d-studio.css','css/nuclear-card-expansion.css','css/workbenches.css'}):continue
            seen.add(rel);deps.add(rel)
            attrs=[("rel","stylesheet"),("href",url)]
            if a.get("integrity"):attrs.append(("integrity",a["integrity"]))
            styles.append(asset_tag("link",attrs))
    if not any("zg-rainbow" in x for x in seen):raise ValueError("Shared standalone tool stylesheet missing")
    scripts=[];lazy=[]
    for name in CHART_JS+PT_JS:
        source=pages[1] if name in PT_JS else pages[0]
        doc=docs[source];a=doc.scripts.get(name)
        if not a:
            if name=="glossary.js" or (name=="page-words.js" and lang=="en"):continue
            if name in ("page-words.js","setup-store.js"):
                # Pages rendered before these files existed (JYU): address them beside the chart script.
                chart_js=attr_url(doc.scripts["nuclide-chart.js"]["src"],source).split("?")[0]
                url=chart_js.rsplit("/",1)[0]+"/"+name;deps.add(shared_path(url))
                scripts.append(asset_tag("script",[("defer",None),("src",url+WORDS_VERSION)])+"</script>")
                continue
            # Traps has its own existing precision/formatting implementation.
            # Never introduce an undeclared scientific module into that site.
            if name=="ame-display-precision.js" and BASE.endswith("/traps.github.io/"):continue
            raise ValueError("Required shared script missing from source: "+name)
        url=attr_url(a["src"],source);rel=shared_path(url)
        if not rel:raise ValueError("Shared script outside JYU webroot: "+url)
        deps.add(rel)
        attrs=[("defer",None),("src",url)]
        if a.get("integrity"):attrs.append(("integrity",a["integrity"]))
        if name in ('nuclear-3d-core.js','nuclear-3d-render.js','nuclear-studio-workspace.js','nuclear-3d-ui.js'):
            lazy.append(url)
            continue
        scripts.append(asset_tag("script",attrs)+"</script>")
    metadata="".join(lab.blocks.get(k,"") for k in ("zg-gloss-data","zg-figure-notes","zg-tool-steps"))
    warnings={
        "en":"Changing language reloads the tools. Export unsaved imported data first. Continue?",
        "zh":"切换语言将重新加载工具。请先导出未保存的导入数据。继续？",
        "fi":"Kielen vaihtaminen lataa työkalut uudelleen. Vie tallentamattomat tiedot ensin. Jatketaanko?",
        "de":"Beim Sprachwechsel werden die Werkzeuge neu geladen. Nicht gespeicherte Daten zuerst exportieren. Fortfahren?",
        "ja":"言語を変更すると再読み込みします。未保存のデータを先にエクスポートしてください。続けますか？",
        "fr":"Changer la langue recharge les outils. Exportez d’abord les données non enregistrées. Continuer ?",
    }
    options="".join('<option value="'+html.escape(mirror_url(k),quote=True)+'"'+(" selected" if k==lang else "")+'>'+html.escape(v[2])+'</option>' for k,v in LANGS.items())
    selector='<label class="conpt-language" for="conpt-language">'+html.escape(label)+'<select id="conpt-language" data-current="'+mirror_url(lang)+'" data-confirm="'+html.escape(warnings[lang],quote=True)+'">'+options+'</select></label>'
    result=("\n".join((
        "<!doctype html>",MARKER,'<html lang="'+locale+'"><head><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<meta name="author" content="Zhuang Ge">',
        '<meta name="description" content="'+desc+'">',
        '<meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'">',
        '<meta property="og:image" content="'+BASE+'apple-touch-icon.png"><meta property="og:url" content="'+mirror_url(lang)+'">',
        '<meta name="twitter:card" content="summary"><link rel="icon" href="'+BASE+'favicon-32x32.png">',*alternates,
        '<title>'+html.escape(chart_title+' | '+pt_title)+'</title>',
        '<link rel="canonical" href="'+mirror_url(lang)+'">',
        *styles,'<style>'+CSS+'</style>','<script>'+INIT.replace("'CoN-PT'",json.dumps(storage_scope()))+'</script>',*scripts,
        '</head><body><main class="conpt-shell" data-more="'+more+'" data-modules="'+html.escape(json.dumps(lazy),quote=True)+'"><h1 class="conpt-h1">'+title+'</h1>',
        '<div class="conpt-top">'+selector+'<p class="conpt-author"><a href="'+html.escape(BASE,quote=True)+'">'+author+': Zhuang Ge</a></p></div>',
        '<div id="conpt-tabs" role="tablist" aria-label="'+tools_label+'">',
        '<button type="button" id="conpt-tab-chart" role="tab" aria-controls="conpt-chart" aria-selected="true">'+html.escape(chart_title)+'</button>',
        '<button type="button" id="conpt-tab-periodic" role="tab" aria-controls="conpt-periodic" aria-selected="false" tabindex="-1" data-short="'+short+'">'+html.escape(pt_title)+'</button></div>',
        '<div id="conpt-chart" class="conpt-view" role="tabpanel" aria-labelledby="conpt-tab-chart">'+chart+'</div>',
        '<div id="conpt-periodic" class="conpt-view" role="tabpanel" aria-labelledby="conpt-tab-periodic" hidden>'+periodic+'</div>',
        '<noscript>'+nojs+'</noscript>',
        metadata,'<script>'+TABS+'</script>','</main></body></html>',''
    ))).encode("utf-8")
    validate_studio_manifest(result.decode("utf-8"),lazy,page_name(lang))
    if len(result)>MAX_OUTPUT:raise ValueError("Standalone page exceeds 512 KiB budget")
    return result,sorted(deps)

def path_under(root,rel):
    path=root.joinpath(*Path(rel).parts)
    if root not in path.resolve().parents and path.resolve()!=root:raise ValueError("Path outside webroot: "+rel)
    if path.is_symlink():raise ValueError("Refusing symlink: "+rel)
    return path

def check_shared(root,deps):
    for rel in deps:
        p=path_under(root,rel)
        if rel.endswith("/"):
            if not p.is_dir():raise ValueError("Missing shared directory: "+rel)
            if rel.rstrip("/").endswith("lab-panel") and not (p/"index.html").is_file():raise ValueError("Missing shared popup page")
        elif not p.is_file():raise ValueError("Missing shared file: "+rel)

def canonical_script_urls(sources, lang):
    """The standalone page must reference the very same scripts as its source pages."""
    lab, games, _ = source_pages(lang)
    result = []
    for rel, names in ((lab, CHART_JS), (games, PT_JS)):
        doc = Extract(sources[rel].decode("utf-8-sig"))
        for name in names:
            if name in doc.scripts:
                result.append(attr_url(doc.scripts[name]["src"], rel))
    return result

def validate_shared_revisions(root, sources):
    """Detect an HTML/asset skew before changing *any* of the six mirrors."""
    checked = {}
    for lang in LANGS:
        for url in canonical_script_urls(sources, lang):
            rel = shared_path(url)
            version = parse_qs(urlsplit(url).query).get("v", [""])[0]
            if rel and re.fullmatch(r"[a-fA-F0-9]{64}", version):
                if rel not in checked:
                    checked[rel] = sha(decoded(path_under(root, rel).read_bytes()))
                if checked[rel] != version.lower():
                    raise ValueError("Source HTML/script hash mismatch: "+rel+" ("+lang+")")
    print("Validated content-hashed shared scripts:",len(checked),flush=True)

def validate_studio_manifest(page, expected, name):
    """Check the parsed HTML attribute, not just URL substrings in raw HTML."""
    class ManifestParser(HTMLParser):
        def __init__(self):
            super().__init__()
            self.manifests=[]
        def handle_starttag(self, tag, attrs):
            if tag=="main" and "conpt-shell" in dict(attrs).get("class","").split():
                self.manifests.extend(v for k,v in attrs if k=="data-modules")
    parser=ManifestParser()
    parser.feed(page)
    parser.close()
    try:
        if len(parser.manifests)!=1:
            raise ValueError("expected exactly one data-modules attribute")
        actual=json.loads(parser.manifests[0])
        if not isinstance(actual,list) or actual!=expected:
            raise ValueError("lazy module list differs from canonical source")
    except (ValueError,TypeError) as exc:
        raise ValueError("Invalid 3D studio manifest in "+name+": "+str(exc)) from exc


def assert_current_mirror(old, sources):
    for lang in LANGS:
        name = page_name(lang)
        if old.get(name) is None:
            raise ValueError("Missing mirror: "+name)
        raw_page = decoded(old[name]).decode("utf-8-sig")
        canonical = canonical_script_urls(sources, lang)
        lazy = [url for url in canonical if urlsplit(url).path.rsplit("/",1)[-1] in
                ("nuclear-3d-core.js","nuclear-3d-render.js","nuclear-studio-workspace.js","nuclear-3d-ui.js")]
        validate_studio_manifest(raw_page,lazy,name)
        page = html.unescape(raw_page)
        missing = [url for url in canonical if url not in page]
        if missing:
            raise ValueError("Mirror is stale: "+name+"; "+str(len(missing))+
                             " shared script URL(s) differ. Run --preview then --apply.")
    print("All six mirror script references match their Lab/Games sources",flush=True)

def mirror_storage(original, page):
    """Retain the existing gzip/plain storage policy on the JYU server."""
    if original is not None and decoded(original) == page:
        return original
    return gzip.compress(page,compresslevel=9,mtime=0) if original and original.startswith(b"\x1f\x8b") else page

def disk_sources(root):
    sources={}
    for rel in ALL_SOURCES:
        b=path_under(root,rel).read_bytes()
        if len(b)>MAX_PAGE:raise ValueError("Oversized source: "+rel)
        plain=decoded(b)
        if len(plain)>MAX_PAGE:raise ValueError("Oversized decoded source: "+rel)
        sources[rel]=plain
    return sources

def build_all(sources):
    pages={};deps=set()
    for lang in LANGS:
        data,shared=make_page(sources,lang)
        pages[page_name(lang)]=data;deps.update(shared)
    if sum(map(len,pages.values()))>MAX_TOTAL_OUTPUT:
        raise ValueError("Six-language mirror exceeds 2 MiB budget")
    return pages,sorted(deps)

def verify_public(expected):
    for name,data in expected.items():
        suffixes=("","index.html") if name=="index.html" else (name,)
        for suffix in suffixes:
            url=BASE+FOLDER+"/"+suffix+"?conptcheck="+str(time.time_ns())
            got=fetch(url)
            if got!=data:raise ValueError("Public byte mismatch: "+url)
            print("PASS HTTPS",url.split("?")[0],sha(got),flush=True)

def atomic(path,data,mode=0o644):
    fd,tmp=tempfile.mkstemp(prefix=".conpt-",dir=path.parent)
    try:
        with os.fdopen(fd,"wb") as f:
            f.write(data);f.flush();os.fsync(f.fileno());os.fchmod(f.fileno(),mode)
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)

def state_parts(raw):
    """Split by state class, preserve order and prove round-trip equality."""
    import base64
    source=json.loads(decoded(raw))
    ground=[];excited=[]
    for i,record in enumerate(source["states"]):
        (excited if record["source_state_index"] else ground).append([i,record])
    out={};links=[]
    for k,data in (("ground",dict(source,states=ground)),("excited",excited)):
        b=gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode(),mtime=0)
        if json.loads(gzip.decompress(b))!=data:raise ValueError("State round-trip failed")
        path="data/chart-states2026-"+k+".json"
        out[path]=json.dumps(base64.b64encode(b).decode()).encode()
        links.append([BASE+path+"?v="+sha(out[path])[:16],sha(b)])
    if [v for i,v in sorted(ground+excited)]!=source["states"]:raise ValueError("State ordering")
    return out,html.escape(json.dumps(links),quote=True).encode()

def add_parts(pages,attrs):
    result={}
    for name,b in pages.items():
        key=b'data-nuclide-chart'
        if key not in b:raise ValueError("Missing chart")
        result[name]=b.replace(key,key+b' data-state-parts="'+attrs+b'"',1)
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group(required=True)
    for m in ("preview","apply","verify","public-build","build-tree"):
        mode.add_argument("--"+m,action="store_true")
    parser.add_argument("--output",type=Path,help="Local English index.html for --public-build; siblings contain translations")
    parser.add_argument("--base-url",default=JYU_BASE,help="Existing site base for candidate/build-tree only")
    parser.add_argument("--root",type=Path,help="Completed public build directory, only for --build-tree")
    a=parser.parse_args()
    configure_site(a.base_url)
    if a.build_tree:
        if a.root is None or a.output is not None:parser.error("--build-tree requires --root and no --output")
        root=a.root.resolve(strict=True)
        sources=disk_sources(root)
        pages,deps=build_all(sources)
        check_shared(root,deps)
        packed,attrs=state_parts(path_under(root,'data/nuclear-states2026.json').read_bytes())
        for name,payload in packed.items():atomic(path_under(root,name),payload)
        pages=add_parts(pages,attrs)
        folder=path_under(root,FOLDER)
        # Never replace an unrelated route or copy any dependency.
        destinations={n:path_under(root,FOLDER+"/"+n) for n in pages}
        for n,p in destinations.items():
            if p.exists() and MARKER.encode() not in p.read_bytes():
                raise ValueError("Existing unrelated file: "+n)
        folder.mkdir(exist_ok=True)
        for n,b in pages.items():
            atomic(destinations[n],b)
            if destinations[n].read_bytes()!=b:raise ValueError("Build readback failed: "+n)
            print("CoN_PT BUILT",n,len(b),"bytes",sha(b))
        if disk_sources(root)!=sources:raise ValueError("Source HTML changed")
        print("CoN_PT TOTAL",sum(map(len,pages.values())),"bytes;",len(deps),"existing shared assets; no duplicated data",flush=True)
        return
    if a.root is not None:parser.error("--root is only for --build-tree")
    if a.public_build:
        if not a.output:parser.error("--public-build requires --output")
        sources={r:fetch(BASE+r) for r in ALL_SOURCES}
        pages,deps=build_all(sources)
        a.output.parent.mkdir(parents=True,exist_ok=True)
        for name,data in pages.items():
            dest=a.output.parent/name
            dest.write_bytes(data)
            print("CANDIDATE ONLY:",dest,len(data),"bytes; SHA-256",sha(data))
        print("TOTAL:",sum(map(len,pages.values())),"bytes;",len(deps),"shared assets")
        return
    if a.output:parser.error("--output is only for --public-build")
    if BASE!=JYU_BASE:parser.error("SSH deployment modes are JYU-only")
    root=WEBROOT.resolve(strict=True)
    if not (root/"lab/index.html").is_file():raise ValueError("Unexpected webroot")
    folder=path_under(root,FOLDER)
    if folder.exists() and not folder.is_dir():raise ValueError("CoN_PT is not a directory")
    destinations={page_name(k):path_under(root,FOLDER+"/"+page_name(k)) for k in LANGS}
    old={name:p.read_bytes() if p.exists() else None for name,p in destinations.items()}
    for name,data in old.items():
        if data is not None and MARKER.encode() not in decoded(data):
            raise ValueError("Existing unrelated file will not be overwritten: "+name)
    sources=disk_sources(root)
    pages,deps=build_all(sources)
    check_shared(root,deps)
    validate_shared_revisions(root,sources)
    if a.verify:
        assert_current_mirror(old,sources)
        verify_public({n:decoded(b) for n,b in old.items()});print("VERIFIED; no files written");return
    plain_pages=pages
    pages={n:mirror_storage(old[n],b) for n,b in plain_pages.items()}
    for name,data in pages.items():
        print("Output:",destinations[name],"bytes:",len(data),"SHA-256:",sha(data))
    print("Shared existing files/directories:",len(deps))
    print("Total HTML bytes:",sum(map(len,pages.values())))
    print("Additional logical bytes:",sum(len(data)-len(old[name] or b"") for name,data in pages.items()))
    print("No duplicated JS, CSS or scientific data. Only six managed CoN_PT HTML files can be written.")
    if a.preview:
        print("PREVIEW COMPLETE; no files written");return
    import fcntl
    home=Path.home().resolve()
    # Use the same deployment lock as the full-site updater, plus the old mirror lock.
    with (home/".jyu-full-sync.lock").open("a+b") as global_lock, (home/".conpt-mirror.lock").open("a+b") as lock:
        fcntl.flock(global_lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        if disk_sources(root)!=sources:raise ValueError("Source changed during preview; retry")
        if any((p.read_bytes() if p.exists() else None)!=old[n] for n,p in destinations.items()):
            raise ValueError("Destination changed concurrently")
        changed=[name for name in pages if pages[name]!=old[name]]
        if not changed:
            assert_current_mirror(pages,sources);verify_public(plain_pages);print("UNCHANGED AND VERIFIED");return
        if any(old[n] is not None for n in changed):
            backup=Path(tempfile.mkdtemp(prefix="conpt-backup-",dir=home))
            for n in changed:
                if old[n] is not None:
                    (backup/n).write_bytes(old[n])
                    if (backup/n).read_bytes()!=old[n]:raise ValueError("Backup readback failed")
            print("Private rollback backup:",backup)
        made=not folder.exists()
        if made:
            folder.mkdir(mode=0o755)
            folder.chmod(0o755)
        attempted=[]
        try:
            # Write English last so its selector points to existing translations.
            for n in sorted(changed,key=lambda n:n=="index.html"):
                if (destinations[n].read_bytes() if destinations[n].exists() else None)!=old[n]:
                    raise ValueError("Concurrent destination change: "+n)
                atomic(destinations[n],pages[n]);attempted.append(n)
                if destinations[n].read_bytes()!=pages[n]:raise ValueError("Disk readback failed: "+n)
            assert_current_mirror(pages,sources)
            verify_public(plain_pages)
            if disk_sources(root)!=sources:raise ValueError("Source changed concurrently")
        except BaseException:
            for n in reversed(attempted):
                p=destinations[n]
                if p.exists() and p.read_bytes()==pages[n]:
                    if old[n] is None:p.unlink()
                    else:atomic(p,old[n])
            if made:
                try:folder.rmdir()
                except OSError:pass
            raise
        print("PUBLISHED AND VERIFIED:",BASE+FOLDER+"/")
        print("Original website source pages unchanged.")

if __name__=="__main__":
    try:main()
    except Exception as e:raise SystemExit("STOPPED: "+str(e))

