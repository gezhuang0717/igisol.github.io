#!/usr/bin/env python3
"""Common CoN_PT acceptance for JYU and GitHub Pages.
Candidate mode intercepts only the six new HTML responses and uses live assets.
Built mode serves exact build bytes. Live mode intercepts nothing.
"""
import argparse
import csv
import mimetypes
import io
import json
import sys
import traceback
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

jyu_base="https://users.jyu.fi/~zgexy/"
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("candidate",nargs="?",type=Path)
parser.add_argument("--base-url",default=jyu_base)
parser.add_argument("--built",type=Path,help="Exact complete site artifact")
parser.add_argument("--live",action="store_true",help="Test deployed routes without interception")
parser.add_argument("--evidence",type=Path,default=Path("conpt-evidence"))
args=parser.parse_args()
base=args.base_url.rstrip("/")+"/"
origin=urlsplit(base)
prefix=origin.path
expected_files={'index.html','zh.html','fi.html','de.html','ja.html','fr.html'}
scope="CoN-PT" if base==jyu_base else "CoN-PT-"+(prefix.strip("/").replace(".","-") or "main")
if sum((args.candidate is not None,args.built is not None,args.live))!=1:parser.error("Choose candidate, --built, or --live")
if args.built:
    root=args.built.resolve(strict=True)
    assert set(p.name for p in (root/"CoN_PT").glob("*.html"))==expected_files
elif args.candidate:
    candidate_dir=args.candidate.parent
    candidates={p.name:p.read_bytes() for p in candidate_dir.glob('*.html')}
    assert set(candidates)==expected_files
out=args.evidence;out.mkdir(parents=True,exist_ok=True)

def intercept(r):
    u=urlsplit(r.request.url)
    same=(u.scheme,u.netloc)==(origin.scheme,origin.netloc)
    if args.live:
        raise AssertionError("Live tests must not intercept requests")
    if args.built:
        if not same or not u.path.startswith(prefix):
            r.abort();return
        path=(root/unquote(u.path[len(prefix):])).resolve()
        if path!=root and root not in path.parents:
            r.fulfill(status=403,body="Outside build");return
        if path.is_dir():path=path/"index.html"
        if not path.is_file():
            r.fulfill(status=404,body="Missing built asset");return
        mime=mimetypes.guess_type(str(path))[0] or "application/octet-stream"
        r.fulfill(status=200,path=str(path),content_type=mime);return
    if same and (u.path==prefix+"CoN_PT" or u.path.startswith(prefix+"CoN_PT/")):
        key=u.path.rsplit("/",1)[-1] or "index.html"
        if key=="CoN_PT":key="index.html"
        if key not in candidates:r.fulfill(status=404,body="Unexpected candidate path");return
        r.fulfill(status=200,content_type="text/html; charset=utf-8",body=candidates[key])
    else:r.continue_()

def route_context(ctx):
    if not args.live:ctx.route("**/*",intercept)
def element_navigation_acceptance(page, chart):
    # Structural count alone missed display:none in the 16 December update.
    grid=chart.locator(".nc-ptable")
    assert grid.is_visible(), "CoN element grid hidden"
    assert grid.locator("button[data-z]").count()==118
    assert chart.locator(".nc-element-picker").is_visible()
    for z,symbol in [(26,"Fe"),(50,"Sn")]:
        grid.locator(f'button[data-z="{z}"]').click()
        page.wait_for_function("s=>document.querySelector('[name=nc-search]')?.value.endsWith(s)",arg=symbol)
        assert chart.locator("[name=nc-pchain]").input_value()=="Z"
    chart.locator(".nc-element-picker").select_option("28")
    page.wait_for_function("()=>document.querySelector('[name=nc-search]')?.value.endsWith('Ni')")
    assert chart.locator("[name=nc-pchain]").input_value()=="Z"

def shell_workspace_acceptance(page, chart):
    panel=chart.locator("[data-shell-workspace]").first
    panel.locator("summary").first.click()
    panel.locator('[aria-label="Shell policy example"]').select_option("2")
    panel.locator("[data-shell-apply]").click()
    assert page.evaluate("window.ZGShells.snapshot().N.includes(34)")
    nested=panel.get_by_text("Coordinate examples / user input / count report",exact=True)
    nested.evaluate("(e)=>e.parentElement.open=true")
    assert panel.locator("[data-shell-result] tbody tr").count()==6
    panel.locator("[data-shell-coordinate-example]").select_option("ca")
    panel.locator("[data-shell-count]").click()
    assert panel.locator("[data-shell-result] tbody tr").count()==9
    with page.expect_download() as ev:
        panel.locator('[data-shell-count-save="csv"]').click()
    raw=Path(ev.value.path()).read_text()
    records=list(csv.DictReader(io.StringIO(raw)))
    assert len(records)==9 and records[6]["val_n_near"]=="0"
    panel.locator("[data-shell-reset]").click()
    assert not page.evaluate("window.ZGShells.snapshot().N.includes(34)")

def con_presentation_acceptance(page, width, target, iteration):
    """Check actual canvas input and download using existing evaluated state data."""
    chart=page.locator("#nuclide-chart")
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    canvas=chart.locator("canvas.nc-canvas")
    control=lambda key:chart.locator("[name=nc-"+key+"]")
    classes=control("classes")
    assert control("colour").input_value()=="precb" and classes.is_checked()
    assert control("class-method").input_value()=="manual" and control("class-n").input_value()=="9"
    assert control("class-edges").input_value()=="0.1, 1, 2, 5, 10, 50, 100, 200"
    control("precision-preset").select_option("paper")
    assert control("class-method").input_value()=="nubase26" and control("class-n").input_value()=="7"
    assert control("class-edges").input_value()=="1, 2, 4, 12, 60, 200"
    assert chart.locator(".nc-legend [data-class='6']").count()==1
    control("precision-preset").select_option("custom")
    assert control("class-method").input_value()=="manual" and control("class-n").input_value()=="9"
    assert control("class-edges").input_value()=="0.1, 1, 2, 5, 10, 50, 100, 200"
    assert chart.locator(".nc-legend [data-class='8']").count()==1
    canvas.focus();page.keyboard.press("c");assert not classes.is_checked()
    page.keyboard.press("c");assert classes.is_checked()
    control("legend-layout").select_option("column")
    assert chart.locator(".nc-legend").evaluate("(e)=>getComputedStyle(e).flexDirection")=="column"
    canvas.focus();page.keyboard.press("l");assert control("legend-layout").input_value()=="hidden"
    page.keyboard.press("l");assert control("legend-layout").input_value()=="column"
    control("legend-layout").select_option("row")
    control("search").fill(target);control("search").press("Enter")
    control("isomer-style").select_option("both")
    control("isomer-fields").select_option("both")
    control("cell-zoom").evaluate("(e)=>{e.value='160';e.dispatchEvent(new Event('input',{bubbles:true}))}")
    page.wait_for_function("()=>Number(document.querySelector('canvas.nc-canvas').dataset.conIsomerStates)>0")
    selected=json.loads(canvas.get_attribute("data-con-selected-isomer-lines"))
    assert len(selected)>=1 and selected[0][1].startswith("T½"),selected
    for fields,expected in [("energy",1),("life",1),("both",2)]:
        control("isomer-fields").select_option(fields)
        selected=json.loads(canvas.get_attribute("data-con-selected-isomer-lines"))
        assert len(selected[0])==expected,(target,fields,selected)
    canvas.focus();page.keyboard.press("i")
    assert not control("isomark").is_checked()
    assert canvas.get_attribute("data-con-isomer-markers")=="0"
    page.keyboard.press("i")
    assert control("isomark").is_checked()
    for style in ["triangle","count","boxes","both"]:
        control("isomer-style").select_option(style)
        assert int(canvas.get_attribute("data-con-isomer-markers"))>0
        assert (int(canvas.get_attribute("data-con-isomer-states"))>0)==(style in ["boxes","both"])
    # Drag the canvas legend header; verify chart view stays fixed.
    for layout in ["inside-row","inside-column"]:
        control("legend-layout").select_option(layout)
        chart.locator("[data-nc=legend-reset]").click()
        canvas.scroll_into_view_if_needed()
        box=canvas.bounding_box()
        rect=json.loads(canvas.get_attribute("data-con-legend-rect"))
        before=json.loads(canvas.get_attribute("data-con-view"))
        logical=canvas.evaluate("(c)=>({w:c._cw,h:c._ch})")
        px=lambda x:box["x"]+x*box["width"]/logical["w"]
        py=lambda y:box["y"]+y*box["height"]/logical["h"]
        x,y=px(rect["x"]+10),py(rect["y"]+10)
        page.mouse.move(x,y);page.mouse.down()
        page.mouse.move(px(5+10),py(rect["y"]+10+24),steps=8)
        page.mouse.up()
        after=json.loads(canvas.get_attribute("data-con-legend-rect"))
        assert (after["x"],after["y"])!=(rect["x"],rect["y"]),(layout,rect,after)
        assert json.loads(canvas.get_attribute("data-con-view"))==before
        assert after["x"]>=0 and after["y"]>=0
        if after["hits"]:
            hit=after["hits"][0]
            page.mouse.click(px(hit["x"]+4),py(hit["y"]+hit["h"]/2))
            assert chart.locator(".nc-legend [data-class='"+hit["key"]+"']").get_attribute("aria-pressed")=="true"
            chart.locator("[data-nc=legend-clear-classes]").click()
        page.screenshot(path=str(out/("con-"+str(iteration)+"-"+layout+".png")))
    def download(tag):
        with page.expect_download(timeout=60000) as ev:
            chart.locator("[data-nc=png]").click()
        d=ev.value
        assert d.failure() is None
        raw=Path(d.path()).read_bytes()
        assert raw[:8]==bytes.fromhex("89504e470d0a1a0a"),raw[:8].hex()
        (out/("con-"+str(iteration)+"-"+tag+".png")).write_bytes(raw)
        return raw
    control("export-colorbar").check();with_legend=download("legend")
    control("export-colorbar").uncheck();without_legend=download("no-legend")
    assert with_legend!=without_legend
    control("export-colorbar").check()
    # Persist placement/style/fields across a reload of the real page.
    expected=page.evaluate("JSON.parse(localStorage.getItem('zg-con-presentation-v2'))")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    assert control("legend-layout").input_value()==expected["legend"]
    assert control("isomer-style").input_value()==expected["style"]
    assert control("isomer-fields").input_value()==expected["fields"]
    control("legend-layout").select_option("row")
    control("isomer-style").select_option("triangle")
    control("isomark").uncheck()
    chart.locator("[data-nc=fit]").click()
    print("CON PRESENTATION PASS",iteration,width,target,flush=True)


# Feature parity is intentionally independent of the detailed scientific action suite.
# Check every language and both published entry-point families, not just HTTP/HTML markers.
FEATURE_CHART = ["[name=nc-edition]","[data-chart-quick] [data-nc-precision-toggle]","[data-chart-quick] [data-nc-precision-status]","[data-chart-quick] [name=nc-mine-show-uncertainty]","[name=nc-classes]","[name=nc-class-method]","[name=nc-class-n]","[name=nc-class-edges]","[name=nc-nz-gate]","[name=nc-colour]","[name=nc-filter]","[name=nc-zpar]","[name=nc-npar]","[name=nc-legend-layout]","[name=nc-isomer-style]","[name=nc-isomer-fields]","[name=nc-isomark]","[name=nc-search]","[name=nc-mine-text]","[name=nc-pchain]","[name=nc-pq]","[name=nc-max-sigma]","[data-series=ame]","[data-nc=png]","[data-nc=csv]","[data-nc=pcsv]","[data-nc=ppng]","[data-mobile-shortcuts=chart] [data-shortcut=keyboard]","[data-mobile-shortcuts=chain] [data-shortcut=keyboard]","[data-chart-quick]","[data-quick-plot=chart]","[data-quick-plot=chain]","[name=nc-mine-uncertainty-notation]","[data-figure-save]","[data-open-studio]","[data-workspace-open=chart]","[data-workspace-open=plot]"]
FEATURE_STUDIO = ["source","workspaceMode","x","y","z","colour","mode","plane","mainGeometry","classMethod","classCount","recordFiltersEnabled","scienceNonExtrapolated","scienceExtrapolated","scienceOther","scienceMissing","scienceSigmaFlag","scienceStateGate","scienceAssignmentGate","scienceLifeGate","pairingGate","qualityFilter","sigmaMax","projectionLineMode","projectionSelectedGroups","projectionGroupColour","projectionGroupErrors","chainType","chainQuantity","chainXColumn","chainColour","chainColourMethod","chainColourCount","chainXScale","chainScale","massQuantity","comparisonView","diffRho","side-xy","wall-xy","projectionSideGroup-xy","projectionSideLines-xy","projectionWallGroup-xy","projectionWallLines-xy","projectionScale-xy-x","projectionScale-xy-y","projectionScale-xy-z","side-xz","wall-xz","projectionSideGroup-xz","projectionSideLines-xz","projectionWallGroup-xz","projectionWallLines-xz","projectionScale-xz-x","projectionScale-xz-y","projectionScale-xz-z","side-yz","wall-yz","projectionSideGroup-yz","projectionSideLines-yz","projectionWallGroup-yz","projectionWallLines-yz","projectionScale-yz-x","projectionScale-yz-y","projectionScale-yz-z"]
FEATURE_ACTIONS = ["save-settings","save-portable-session","full-table-csv","full-table-txt","full-table-xlsx","upsert-mass-row","recalculate-mass-inputs","difference-calculate","png","pdf","svg","csv","txt","xlsx","chain-csv","chain-txt","chain-xlsx","chain-bar-csv","chain-bar-svg"]

def feature_inventory(browser):
    routes=[("en","CoN_PT/"),("zh","CoN_PT/zh.html"),("fi","CoN_PT/fi.html"),("de","CoN_PT/de.html"),("ja","CoN_PT/ja.html"),("fr","CoN_PT/fr.html")]
    # Candidate mode deliberately substitutes only the six standalone HTML files.
    # Built and live acceptance must also qualify the integrated Lab pages.
    if args.candidate is None:
        routes += [("en","lab/"),("zh","zh-hans/lab/"),("fi","fi/lab/"),("de","de/lab/"),("ja","ja/lab/"),("fr","fr/lab/")]
    evidence=[]
    for code,route in routes:
        ctx=browser.new_context(viewport={"width":1200,"height":920},service_workers="block")
        route_context(ctx)
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        rec={"language":code,"route":route}
        try:
            resp=page.goto(base+route,wait_until="domcontentloaded",timeout=90000)
            assert resp and resp.ok,(route,resp.status if resp else None)
            chart=page.locator("[data-nuclide-chart]")
            assert chart.count()==1
            if route.startswith("CoN_PT/"):
                page.locator("#conpt-tab-chart").click()
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.chartReady==='true'",timeout=120000)
            oes_items=chart.locator('.oes-guide > div > details').evaluate_all("""items=>items
                .filter(item=>item.querySelector(':scope > p'))
                .map(item=>[...item.querySelectorAll(':scope > p')].map(p=>p.textContent.trim()))""")
            assert len(oes_items)==16 and all(len(row)==3 and all(row) for row in oes_items),route
            extra=chart.locator('.oes-guide details[data-filter-guide]').evaluate_all("""items=>items.map(item=>
                [item.dataset.filterGuide,item.querySelector('p').textContent.trim()])""")
            expected=chart.locator('select[name="nc-pq"] option').evaluate_all("""os=>os.map(o=>o.value).filter(k=>!k.startsWith('oes_'))""")
            assert len(extra)==len(set(expected))==68 and sorted(k for k,_ in extra)==sorted(expected),route
            assert all(body and 'undefined' not in body for _,body in extra),route
            assert chart.locator('.oes-chain button[data-oes]').count()==16
            assert 'lang='+code in chart.locator('.oes-chain a').get_attribute('href')
            assert chart.locator('.oes-guide > summary').text_content()=={'en':'Choosing a filter','zh':'如何选择质量滤波器','fi':'Suodattimen valinta','fr':'Choisir un filtre','ja':'フィルターの選び方','de':'Filter auswählen'}[code]
            for control in ['nc-colour','nc-pq']:
                options=chart.locator(f'select[name="{control}"] option[value^="oes_"]')
                assert options.count()==16 and all(options.evaluate_all("os=>os.map(o=>o.title.length>8)")),route
            if route=="CoN_PT/":
                lab=page.context.new_page()
                try:
                    lab.goto(base+"oes/",wait_until="domcontentloaded",timeout=60000)
                    lab.wait_for_selector("#plot svg",timeout=30000)
                    # Compare at the published five decimal places while permitting full precision.
                    import re
                    assert lab.input_value("#q") == "oes_t_n"
                    assert lab.input_value("#z") == "86" and lab.input_value("#n") == "126"
                    assert f"{float(lab.inner_text('#value').split()[0]):.5f}" == "131.54550"
                    bounds = re.findall(r"(?:=|≤)\s*([-+0-9.eE]+)\s*keV", lab.inner_text("#error"))
                    assert [f"{float(x):.5f}" for x in bounds[:2]] == ["12.20322","26.14400"], bounds
                    assert lab.locator('#guide .oes-guide details').count()==16
                    assert lab.locator('#allResults tr').count()==16
                    for k in ['n','p']:
                        lab.select_option('#q','oes_k_'+k)
                        assert 'Shell-gap half-difference' in lab.inner_text('#formula')
                        assert '壳隙' not in lab.inner_text('#formula') and ' ME' not in lab.inner_text('#formula')
                    lab.select_option('#q','oes_t_n')
                    lab.fill('#z','50')
                    lab.fill('#n','66')
                    initial=lab.inner_text('#value')
                    lab.check('#cov')
                    lab.wait_for_function("()=>document.querySelector('#status').textContent.includes('AMDC on')",timeout=60000)
                    assert lab.inner_text('#value')==initial and 'AMDC ' in lab.inner_text('#error')
                    for fmt,signature in [('svg',b'<svg'),('png',b'\x89PNG'),('pdf',b'%PDF')]:
                        with lab.expect_download(timeout=25000) as receipt:
                            lab.locator('#'+fmt).click()
                        result=receipt.value
                        payload=Path(result.path()).read_bytes()
                        assert result.suggested_filename.endswith('.'+fmt) and payload.startswith(signature)
                        if fmt=='png':assert int.from_bytes(payload[16:20],'big')==3080 and int.from_bytes(payload[20:24],'big')==1160
                        if fmt=='pdf':assert payload.rstrip().endswith(b'%%EOF')
                    lab.uncheck('#cov')
                    assert lab.inner_text('#value')==initial
                    for i in range(17):
                        lab.select_option("#q",index=i)
                        assert lab.locator("#terms tr").count()>=3 and lab.locator("#plot svg").count()==1
                finally:
                    lab.close()
            def inventory(root,selectors):
                counts=root.evaluate("(r,ss)=>ss.map(s=>[s,r.querySelectorAll(s).length])",selectors)
                bad=[(s,n) for s,n in counts if n!=1]
                assert not bad,(route,bad)
                return len(counts)
            rec["chart_controls"]=inventory(chart,FEATURE_CHART)
            assert chart.locator(".nc-ptable").is_visible() and chart.locator(".nc-ptable button[data-z]").count()==118
            assert chart.locator(".nc-element-picker").is_visible()
            if route.startswith('CoN_PT/'):
                field=chart.locator("[name=nc-search]")
                field.fill("116Sn")
                field.press("Enter")
                popup=chart.locator(".nc-card .oes-all")
                popup.wait_for(state="attached",timeout=12000)
                assert popup.locator("details[data-filter]").count()==16
                assert popup.evaluate("""e=>Array.from(e.querySelectorAll('details[data-filter]')).every(d=>
                    d.querySelector("summary").textContent.includes("±") &&
                    d.querySelector("div").textContent.includes("AMDC") &&
                    d.querySelector("p").textContent.includes("="))""")
                assert not any(t in popup.text_content() for t in ['Midpoint residual','4 ME','undefined','NaN'])
                if code=='en': assert '滤波器' not in popup.text_content()
                if code=='zh': assert 'Two-neutron' not in popup.text_content()
                rec["oes_popup"]=16
            quick=chart.locator("[data-chart-quick]")
            if route.startswith('CoN_PT/'):
                assert not chart.locator('.nc-more').evaluate('e=>e.open')
                assert chart.locator('.nc-canvas').bounding_box()['y'] < 850
                chart.locator('.nc-more > summary').click()
            else:
                assert quick.evaluate("(e)=>e.previousElementSibling?.tagName==='H2'")
            precision=quick.locator("[data-nc-precision-toggle]")
            card_precision=chart.locator(".nc-card [data-nc-precision-toggle]")
            assert card_precision.count()<=1
            assert chart.locator("[data-nc-precision-toggle]").count()==1+card_precision.count()
            page.wait_for_function("!document.querySelector('[data-chart-quick] [data-nc-precision-toggle]')?.disabled",timeout=90000)
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.massDisplayPrecision==='official-rounded'",timeout=90000)
            assert precision.is_checked()
            precision.uncheck()
            assert chart.get_attribute("data-mass-display-precision")=="full"
            precision.check()
            page.wait_for_function("""document.querySelector("[data-nuclide-chart]").dataset.massDisplayPrecision==="official-rounded" """)
            assert chart.get_attribute("data-mass-display-precision")=="official-rounded"
            assert all(x.is_checked() for x in card_precision.all())
            precision.uncheck()
            assert chart.get_attribute("data-mass-display-precision")=="full"
            assert all(not x.is_checked() for x in card_precision.all())
            show=quick.locator("[name=nc-mine-show-uncertainty]")
            assert show.is_checked()
            show.uncheck()
            assert chart.get_attribute("data-uncertainty-visible")=="false"
            assert not chart.locator("[data-nc-global-show]").is_checked()
            show.check()
            assert chart.get_attribute("data-uncertainty-visible")=="true"
            assert chart.locator("[data-nc-global-show]").is_checked()
            studio=chart.locator("[data-nc-studio]")
            assert studio.count()==1
            if code=="en":
                workspace=chart.locator("[data-shell-workspace]").first
                workspace.evaluate("(e)=>e.open=true")
                workspace.locator("[data-shell-open-explorer]").click()
                page.wait_for_function("()=>document.querySelector('[data-shell-gallery]')?.open===true",timeout=35000)
                assert studio.evaluate("(e)=>e.open")
            else:
                chart.locator("[data-open-studio]").click()
            page.wait_for_function("""document.querySelector("[data-nc-studio]")?.dataset.studioMounted==="true" """,timeout=90000)
            assert studio.evaluate("(e)=>e.open")
            def ready_mode(mode,after=0):
                page.wait_for_function("""([mode,after])=>{
                    const h=document.querySelector('[data-nc-studio]');
                    return h?.dataset.studioState==='ready'&&h.dataset.studioWorkspace===mode&&h.dataset.studioPhase==='complete'&&Number(h.dataset.studioRevision)>after&&Number(h.dataset.studioRendered)>0;
                }""",arg=[mode,after],timeout=120000)
            ready_mode("studio3d")
            rec["studio_controls"]=inventory(studio,["[data-studio="+s+"]" for s in FEATURE_STUDIO])
            rec["studio_actions"]=inventory(studio,["[data-studio-action="+s+"]" for s in FEATURE_ACTIONS])
            audit=json.loads(studio.get_attribute("data-science-audit"))
            assert audit["rows"]>1000 and audit["coordinateInvalid"]==0,(route,audit)
            rec["source_rows"]=audit["rows"]
            # The shortcut buttons must stay usable even when the Studio is open.
            for kind,key,selector in [("chart","m","[data-opt=magic]"),("chain","e","[name=nc-err]")]:
                bar=chart.locator("[data-mobile-shortcuts="+kind+"]")
                plot=chart.locator("canvas.nc-canvas" if kind=="chart" else "canvas.nc-plot:not(.nc-residual)")
                plot.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
                assert bar.get_attribute("data-shortcut-placement")=="plot"
                bar.locator("[data-shortcut=keyboard]").click()
                field=bar.locator("[data-shortcut-input="+kind+"]")
                assert field.evaluate("(e)=>document.activeElement===e")
                control=chart.locator(selector)
                before=control.is_checked()
                field.fill(key);assert control.is_checked()!=before
                field.fill(key);assert control.is_checked()==before
                bar.locator("[data-shortcut=close]").click()
                assert not field.is_visible()
            # Preserve the physical chain keyboard and shared uncertainty controls.
            chart.locator("[data-quick-plot=chain]").click()
            plot=chart.locator("canvas.nc-plot:not(.nc-residual)")
            assert plot.evaluate("(e)=>document.activeElement===e")
            control=chart.locator("[name=nc-err]")
            before=control.is_checked()
            plot.press("e");assert control.is_checked()!=before
            plot.press("e");assert control.is_checked()==before
            for notation in ["parentheses","plusminus"]:
                button=chart.locator("[name=nc-mine-uncertainty-notation]")
                button.select_option(notation)
                assert chart.get_attribute("data-uncertainty-notation")==notation
                assert button.input_value()==notation
            chart.locator("[data-quick-plot=chart]").click()
            assert chart.locator("canvas.nc-canvas").evaluate("(e)=>document.activeElement===e")
            # Actual 1D/3D round trip, not a feature claim based on DOM presence.
            mode=studio.locator("[data-studio=workspaceMode]")
            rev=int(studio.get_attribute("data-studio-revision"))
            mode.select_option("chain1d");ready_mode("chain1d",rev)
            rec["chain_points"]=int(studio.get_attribute("data-studio-points"))
            rev=int(studio.get_attribute("data-studio-revision"))
            mode.select_option("studio3d");ready_mode("studio3d",rev)
            rec["studio_points"]=int(studio.get_attribute("data-studio-points"))
            assert studio.locator("[data-studio=source]").input_value()=="ame"
            # R144 actual built/live integration: source preview is non-mutating;
            # analytical surfaces have facets; the physical exact-band fallback
            # is explicit. Run in English standalone and integrated entry points.
            if code=="en":
                gallery=studio.locator("[data-shell-gallery]")
                gallery.evaluate("(e)=>e.open=true")
                example=gallery.locator('[aria-label="Load worked example"]')
                quantity=gallery.locator('[aria-label="Quantity"]')
                view=gallery.locator('[aria-label="View"]')
                preview=gallery.locator('[data-studio-action="shell-preview-coverage"]')
                coverage=gallery.locator('[data-shell-coverage]')
                plot_example=gallery.locator('[data-shell-recipe-action="plot"]')
                example.select_option("7")
                quantity.select_option("gap")
                before_gate=chart.evaluate("e=>e.zgGetCoordinateGate()")
                before_source=studio.locator("[data-studio=source]").input_value()
                preview.click()
                page.wait_for_function("()=>document.querySelector('[data-shell-coverage]')?.textContent.includes('NO DATA')",timeout=120000)
                assert chart.evaluate("e=>e.zgGetCoordinateGate()")==before_gate
                assert studio.locator("[data-studio=source]").input_value()==before_source
                example.select_option("7")
                rev=int(studio.get_attribute("data-studio-revision"))
                plot_example.click();ready_mode("studio3d",rev)
                assert studio.locator("[data-studio=source]").input_value()=="geometry_N184"
                assert studio.locator("[data-studio=mode]").input_value()=="surface"
                assert int(studio.get_attribute("data-studio-points"))==221
                page.wait_for_function("()=>document.querySelector('[data-shell-coverage]')?.textContent.includes('complete surface cells 192')",timeout=120000)
                example.select_option("3")
                view.select_option("surface")
                rev=int(studio.get_attribute("data-studio-revision"))
                plot_example.click();ready_mode("studio3d",rev)
                assert studio.locator("[data-studio=mode]").input_value()=="scatter"
                page.wait_for_function("()=>document.querySelector('[data-shell-coverage]')?.textContent.includes('no complete adjacent cells')",timeout=120000)
                example.select_option("0")
                rev=int(studio.get_attribute("data-studio-revision"))
                plot_example.click();ready_mode("chain1d",rev)
                assert studio.locator("[data-studio=chainQuantity]").input_value()=="d2n"
                assert studio.locator("[data-studio=chainFixedZ]").input_value()=="20"
                page.wait_for_function("()=>document.querySelector('[data-shell-coverage]')?.textContent.includes('chain counts')",timeout=120000)
                assert gallery.locator("[data-shell-draft-status]").inner_text().find("Calcium")>=0
                with page.expect_download(timeout=30000) as receipt:
                    gallery.locator('[data-studio-action="shell-recipe-txt"]').click()
                setup=receipt.value
                assert setup.suggested_filename=="nuclide-studio-shell-setup.txt",setup.suggested_filename
                assert "geometry_N34" in Path(setup.path()).read_text()
                gallery.locator('[data-shell-recipe-file]').set_input_files(str(setup.path()))
                page.wait_for_function("()=>document.querySelector('[data-shell-draft-status]')?.textContent.includes('Imported setup')",timeout=30000)
                with page.expect_download(timeout=30000) as receipt:
                    gallery.locator('[data-studio-action="shell-export-csv"]').click()
                assert receipt.value.suggested_filename=="nuclide-studio-chain-1d.csv",receipt.value.suggested_filename
                rec["shell_actual_browser"]="direct lazy jump, preflight, geometry surface, exact band fallback, Ca chain, TXT setup roundtrip, CSV export"
            assert not errors,errors
            rec["ok"]=True
            print("FEATURE PARITY PASS",json.dumps(rec,ensure_ascii=False),flush=True)
        except Exception:
            rec.update(ok=False,error=traceback.format_exc(),page_errors=errors)
            print("FEATURE PARITY FAIL",json.dumps(rec,ensure_ascii=False),flush=True)
            page.screenshot(path=str(out/("feature-"+route.strip("/").replace("/","-")+".png")))
        finally:
            evidence.append(rec)
            ctx.close()
    (out/"feature-parity.json").write_text(json.dumps(evidence,ensure_ascii=False,indent=2),encoding="utf-8")
    assert len(evidence)==len(routes) and all(x["ok"] for x in evidence),evidence

cases=[("116Sn","frdm2012",1200,900),("96Ag","ws4",390,844),("208Pb","frdm2012",1024,768)]
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for iteration,(name,model,width,height) in enumerate(cases,1):
        ctx=browser.new_context(viewport={"width":width,"height":height},accept_downloads=True,service_workers="block")
        page=ctx.new_page()
        route_context(ctx)
        errors=[];requests=[];rec={"nuclide":name,"width":width,"model":model}
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("request",lambda r:requests.append(r.url))
        try:
            page.goto(base+"CoN_PT/",wait_until="domcontentloaded",timeout=60000)
            tabs=page.locator("#conpt-tabs [role=tab]")
            assert tabs.count()==2
            assert tabs.all_text_contents()==["Chart of nuclides","Periodic table & origin of the elements"], tabs.all_text_contents()
            assert page.locator(".conpt-author a").get_attribute("href")==base, ("Incorrect author homepage",base,page.locator(".conpt-author a").get_attribute("href"))
            chart=page.locator("#nuclide-chart")
            page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            element_navigation_acceptance(page,chart)
            shell_workspace_acceptance(page,chart)
            con_presentation_acceptance(page,width,["12Be","44Sc","90Nb"][iteration-1],iteration)
            plot=chart.locator("canvas.nc-plot:not(.nc-residual)")
            s=chart.locator("[name=nc-search]");s.fill(name);s.press("Enter")
            chart.locator("[name=nc-pchain]").select_option("Z")
            chart.locator("[name=nc-pq]").select_option("me")
            chart.locator("[name=nc-exp-filter]").select_option("all")
            chart.locator("[name=nc-max-sigma]").fill("")
            chart.locator("[data-series=ame]").check()
            chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
            chart.locator("[data-model-series="+model+"]").check()
            page.wait_for_function("n=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)');return p?.dataset.selectedNuclide===n&&p.dataset.selectedAmePoint==='true'&&Number(p.dataset.modelPoints)>0}",arg=name,timeout=60000)
            before=plot.evaluate("(e)=>({...e.dataset})")
            with page.expect_download(timeout=30000) as ev:chart.locator("[data-nc=pcsv]").click()
            data=ev.value
            assert data.failure() is None
            rows=list(csv.DictReader(io.StringIO(Path(data.path()).read_text(encoding="utf-8-sig"))))
            assert {"ame",model}<=set(r["series"] for r in rows if r["panel"]=="value"), set(r["series"] for r in rows if r["panel"]=="value")
            page.locator("#conpt-tab-periodic").click()
            assert not page.locator("#conpt-chart").is_visible()
            pt=page.locator("#g-ptable")
            pt.locator(".pt-grid .pt-cell").first.wait_for(timeout=60000)
            assert pt.locator(".pt-grid .pt-cell").count()==118, ("table count",pt.locator(".pt-grid .pt-cell").count())
            pt.locator('.pt-cell[data-sym="Fe"]').click()
            assert "sel" in (pt.locator('.pt-grid .pt-cell[data-sym="Fe"]').first.get_attribute("class") or ""), "Fe not selected"
            # On a phone the details open as a popup by default; check it, then close it before using the tabs.
            dialog=page.locator("dialog.pt-dialog[open]")
            if width<600:
                dialog.wait_for(timeout=10000)
                page.keyboard.press("Escape")
                dialog.wait_for(state="detached",timeout=10000) if dialog.count() else None
                assert dialog.count()==0,"element popup did not close"
            pt.get_by_role("tab",name="Origins",exact=True).click()
            assert pt.locator(".pt-grid .pt-cell").count()>=118, ("Origins count",pt.locator(".pt-grid .pt-cell").count())
            page.screenshot(path=str(out/("periodic-"+str(width)+".png")))
            page.locator("#conpt-tab-chart").click()
            page.wait_for_function("n=>document.querySelector('canvas.nc-plot:not(.nc-residual)')?.dataset.selectedNuclide===n",arg=name)
            assert chart.locator("[data-model-series="+model+"]").is_checked()
            assert not pt.is_visible()
            assert all("/CoN_PT/data/" not in u and "/CoN_PT/js/" not in u and "/CoN_PT/css/" not in u for u in requests)
            assert page.evaluate("window.ZGIndependentPanels.storageKey('')")=="traps.measured-masses.v1.panel."+scope
            assert not errors,errors
            rec.update(ok=True,ame_points=before["amePoints"],model_points=before["modelPoints"],elements=118)
            page.screenshot(path=str(out/("chart-"+str(width)+".png")))
            print("PASS",json.dumps(rec),flush=True)
        except Exception as e:
            rec.update(ok=False,error=traceback.format_exc(),page_errors=errors)
            print("FAIL",json.dumps(rec),flush=True)
            page.screenshot(path=str(out/("failure-"+str(width)+".png")))
        finally:
            results.append(rec);ctx.close()
    # Independent six-language acceptance; use the actual global selector and
    # retain the active tab. No science assets are intercepted.
    languages=[("en","en-US","Table","index.html"),("zh","zh-CN","周期表","zh.html"),("fi","fi-FI","Taulukko","fi.html"),("de","de-DE","Tabelle","de.html"),("ja","ja-JP","周期表","ja.html"),("fr","fr-FR","Tableau","fr.html")]
    ctx=browser.new_context(viewport={"width":1200,"height":900},service_workers="block")
    route_context(ctx)
    page=ctx.new_page()
    clean_dialogs=[]
    def dismiss_unexpected(dialog):
        clean_dialogs.append(dialog.message)
        print("UNEXPECTED CLEAN DIALOG",dialog.message,flush=True)
        dialog.dismiss()
    page.on("dialog",dismiss_unexpected)
    page.goto(base+"CoN_PT/",wait_until="domcontentloaded")
    page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
    # Reproduce the original bug: the read-only, populated scientific example
    # must not trigger the unsaved-input warning.
    assert page.locator('[name=nc-mass-example-text]').input_value().strip()
    assert page.locator('[name=nc-mass-example-text]').get_attribute("readonly") is not None
    # Follow the selected source state across all six locales, including
    # periodic-table navigation. A query string alone is insufficient.
    from urllib.parse import parse_qs
    field=page.locator('#nuclide-chart [name=nc-search]')
    field.fill("102Tc")
    field.press("Enter")
    selected=page.locator('#nuclide-chart .nc-ground-context')
    page.locator('#nuclide-chart .nc-state-buttons [data-state="43-59-1"]').click()
    assert "102Tc [m]" in selected.inner_text()
    lang_errors=[]
    for code,locale,table_label,filename in languages:
        try:
            select=page.locator("#conpt-language")
            assert select.locator("option").count()==6
            page.locator("#conpt-tab-periodic").click()
            target=base+"CoN_PT/"+("" if code=="en" else filename)
            if select.input_value()!=target:
                select.select_option(target)
                page.wait_for_url(lambda u:urlsplit(u).path==urlsplit(target).path,wait_until="domcontentloaded",timeout=30000)
            assert page.locator("html").get_attribute("lang")==locale
            assert page.locator("#conpt-tab-periodic").get_attribute("aria-selected")=="true"
            pt=page.locator("#g-ptable")
            pt.locator(".pt-grid .pt-cell").first.wait_for(timeout=60000)
            assert pt.locator(".pt-grid .pt-cell").count()==118
            pt.get_by_role("tab",name=table_label,exact=True).wait_for()
            page.locator("#conpt-tab-chart").click()
            page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            if code!="en":
                query=parse_qs(urlsplit(page.url).query)
                assert (query.get("nuclide"),query.get("state"))==(["102Tc"],["1"]),page.url
            assert "102Tc [m]" in selected.inner_text(),(code,selected.inner_text())
            if code=="fr":
                assert "État NUBASE2026 sélectionné" in selected.inner_text()
            labels=json.loads(page.locator("#nuclide-chart").get_attribute("data-labels"))
            assert labels["search"],labels
            if code!="en":
                assert labels["search"]!="Search nuclide", ("not localized",code)
            assert page.locator(".conpt-author a").get_attribute("href")==base, ("Incorrect author homepage",base,page.locator(".conpt-author a").get_attribute("href"))
            assert not page.locator("#g-ptable .pt-head > .pt-field").is_visible()
            assert not clean_dialogs,clean_dialogs
            print("LANG PASS",code,labels["search"],table_label,flush=True)
            page.screenshot(path=str(out/("lang-"+code+".png")))
        except Exception:
            lang_errors.append((code,traceback.format_exc()))
            print("LANG FAIL",code,lang_errors[-1][1],flush=True)
    # Also switch back to English using the same selector.
    page.locator("#conpt-language").select_option(base+"CoN_PT/")
    page.wait_for_url(lambda u:urlsplit(u).path==prefix+"CoN_PT/",wait_until="domcontentloaded",timeout=30000)
    assert page.locator("html").get_attribute("lang")=="en-US"
    assert not clean_dialogs,clean_dialogs
    assert page.locator(".conpt-author a").get_attribute("href")==base
    selected.wait_for(state="visible",timeout=60000)
    assert "102Tc [m]" in selected.inner_text()
    page.locator('#nuclide-chart .nc-state-buttons [data-state="43-59-0"]').click()
    assert "102Tc [g]" in selected.inner_text()
    page.locator("#conpt-language").select_option(base+"CoN_PT/zh.html")
    page.wait_for_url(lambda u:urlsplit(u).path==prefix+"CoN_PT/zh.html",wait_until="domcontentloaded",timeout=30000)
    selected.wait_for(state="visible",timeout=60000)
    assert parse_qs(urlsplit(page.url).query).get("state")==["0"]
    assert "102Tc [g]" in selected.inner_text()
    print("LANG PASS English return and ground-state reset",flush=True)
    print("AUTHOR PASS all six languages link to",base,flush=True)
    ctx.close()
    # Test the real guard: user-entered data must cause a confirmation; cancel
    # keeps the original page/input, and accepting permits the requested
    # language change. Test both outcomes rather than globally auto-accepting.
    ctx=browser.new_context(viewport={"width":1200,"height":900},service_workers="block")
    route_context(ctx)
    page=ctx.new_page()
    page.goto(base+"CoN_PT/",wait_until="domcontentloaded")
    page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
    chart=page.locator("#nuclide-chart")
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    chart.locator(".nc-mine").evaluate("(e)=>e.open=true")
    mine=chart.locator("[name=nc-mine-text]")
    sample="Z,N,value,sigma\n50,66,8,1"
    mine.fill(sample)
    guard=[]
    accept=[False]
    def decide(dialog):
        guard.append((dialog.type,dialog.message,accept[0]))
        if accept[0]:dialog.accept()
        else:dialog.dismiss()
    page.on("dialog",decide)
    target=base+"CoN_PT/zh.html"
    page.locator("#conpt-language").select_option(target)
    assert len(guard)==1 and guard[0][0]=="confirm",guard
    assert urlsplit(page.url).path==urlsplit(base+"CoN_PT/").path
    assert mine.input_value()==sample
    assert page.locator("#conpt-language").input_value()==base+"CoN_PT/"
    accept[0]=True
    page.locator("#conpt-language").select_option(target)
    page.wait_for_url(lambda u:urlsplit(u).path==urlsplit(target).path,wait_until="domcontentloaded",timeout=30000)
    assert len(guard)==2 and guard[1][0]=="confirm",guard
    assert page.locator("html").get_attribute("lang")=="zh-CN"
    print("GUARD PASS: genuine input cancel preserves data, accept changes language",flush=True)
    print("SITE ACCEPTANCE",base, "live" if args.live else "built" if args.built else "candidate",flush=True)
    ctx.close()
    # Numeric isomer ordinals are edition-local. 95Pd index 1 in 2020
    # (1875.13 keV) is index 2 in 2026; 2026 index 1 is 800 keV.
    ctx=browser.new_context(viewport={"width":1200,"height":900},service_workers="block")
    route_context(ctx)
    page=ctx.new_page()
    chart=page.locator("#nuclide-chart")
    edition=chart.locator("[name=nc-edition]")
    card=chart.locator(".nc-card")
    field=chart.locator("[name=nc-search]")
    note=chart.locator("[data-nc-edition-reselect]")
    page.goto(base+"CoN_PT/?evaluation=2020&nuclide=95Pd&state=1",wait_until="domcontentloaded")
    page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
    old=card.locator('[data-state="46-49-1"]')
    old.wait_for(timeout=60000)
    assert old.get_attribute("aria-pressed")=="true" and "1875.13" in old.inner_text()
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    edition.select_option("2026")
    page.wait_for_url(lambda u:parse_qs(urlsplit(u).query).get("state")==["reselect"],wait_until="domcontentloaded",timeout=30000)
    note.wait_for(state="visible",timeout=90000)
    assert chart.get_attribute("data-active-evaluation")=="2026"
    assert "95Pd" in note.inner_text() and "NUBASE2026" in note.inner_text()
    assert not card.is_visible() and field.input_value()=="95Pd"
    field.press("Enter")
    card.wait_for(state="visible",timeout=60000)
    assert not note.is_visible()
    moved=card.locator('[data-state="46-49-2"]')
    moved.click()
    assert moved.get_attribute("aria-pressed")=="true" and "1875.13" in moved.inner_text()
    wrong=card.locator('[data-state="46-49-1"]')
    assert wrong.get_attribute("aria-pressed")=="false" and "800" in wrong.inner_text()
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    edition.select_option("2020")
    page.wait_for_url(lambda u:parse_qs(urlsplit(u).query).get("evaluation")==["2020"],wait_until="domcontentloaded",timeout=30000)
    note.wait_for(state="visible",timeout=90000)
    assert not card.is_visible() and field.input_value()=="95Pd"
    field.press("Enter")
    ground=card.locator('[data-state="46-49-0"]')
    ground.click()
    chart.locator(".nc-more").evaluate("e=>e.open=true")
    edition.select_option("2026")
    page.wait_for_url(lambda u:parse_qs(urlsplit(u).query).get("state")==["0"],wait_until="domcontentloaded",timeout=30000)
    ground.wait_for(state="visible",timeout=90000)
    assert ground.get_attribute("aria-pressed")=="true" and not note.is_visible()
    print("EDITION PASS: 95Pd ordinal is not carried between releases; explicit ground retained",flush=True)
    ctx.close()
    feature_inventory(browser)
    browser.close()
(out/"results.json").write_text(json.dumps({"science":results,"language_errors":lang_errors,"clean_dialogs":clean_dialogs,"guard":guard},indent=2))
assert not lang_errors,lang_errors
assert not clean_dialogs,clean_dialogs
assert all(x["ok"] for x in results),results
