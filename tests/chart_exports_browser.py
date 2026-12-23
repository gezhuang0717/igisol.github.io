#!/usr/bin/env python3
"""Real browser acceptance of the chart exports, using the exact built website.
No remote services or credentials are required; all downloads are temporary.
Run: python tests/chart_exports_browser.py public https://example.test/base/
"""
import csv
import mimetypes
import json
from pathlib import Path
import struct
import sys
import tempfile
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

PUBLIC=Path(sys.argv[1]).resolve()
BASE=sys.argv[2].rstrip("/")+"/"
ORIGIN=urlsplit(BASE)
PREFIX=ORIGIN.path.rstrip("/")+"/"
assert (PUBLIC/"lab/index.html").is_file(), PUBLIC
def local_asset(route):
    # Serve the exact production build under its intended origin, preserving SRI.
    # Never fetch a deployed or stale asset from the real website.
    u=urlsplit(route.request.url)
    if (u.scheme,u.netloc)!=(ORIGIN.scheme,ORIGIN.netloc):
        route.abort()
        return
    if not u.path.startswith(PREFIX):
        route.fulfill(status=404,body="Outside built site")
        return
    path=(PUBLIC/unquote(u.path[len(PREFIX):])).resolve()
    if not path.is_relative_to(PUBLIC):
        route.fulfill(status=403,body="Outside build")
        return
    if path.is_dir(): path=path/"index.html"
    if not path.is_file():
        route.fulfill(status=404,body="Missing built asset")
        return
    mime=mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    route.fulfill(status=200,path=str(path),content_type=mime)


def png_size(path):
    with path.open("rb") as f: b=f.read(24)
    assert b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR", path
    w,h=struct.unpack(">II",b[16:24])
    assert w>100 and h>100, (w,h)
    return w,h

def get_download(page, button, dest, tag, suffix, timeout=45000):
    with page.expect_download(timeout=timeout) as pending:
        button.click()
    d=pending.value
    assert d.failure() is None, d.failure()
    assert d.suggested_filename.lower().endswith(suffix), d.suggested_filename
    path=dest/(tag+Path(d.suggested_filename).suffix)
    d.save_as(path)
    assert path.stat().st_size>0, path
    print("DOWNLOAD",tag,path.stat().st_size,flush=True)
    return path

def pdf_check(path):
    data=path.read_bytes()
    assert data.startswith(b"%PDF-") and data.rstrip().endswith(b"%%EOF")
    assert b"/Subtype /Image" in data

def csv_check(path, fields):
    with path.open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.reader(f))
    assert len(rows)>1 and len(rows[0])==len(set(rows[0])), path
    assert set(fields)<=set(rows[0]), (path,fields)
    assert all(len(r)==len(rows[0]) for r in rows[1:]), path
    return rows


def shared_lab_acceptance(page,temp):
    """Actual upper-selector Clear, synthetic tin plot, and genuine new windows."""
    page.context.route("**/*",local_asset)
    chart=page.locator("#nuclide-chart")
    assert chart.get_attribute("data-uncertainty-visible")=="true"
    assert chart.get_attribute("data-uncertainty-notation")=="parentheses"
    page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.massDisplayPrecision==='official-rounded'",timeout=90000)
    assert chart.locator("[data-nc-precision-toggle]").first.is_checked()
    chart.locator("[data-nc-precision-toggle]").first.uncheck()
    assert chart.get_attribute("data-mass-display-precision")=="full"
    assert not chart.locator("[data-nc-precision-toggle]").first.is_checked()
    # Three repeated display cycles without loading My Data.
    chart.locator("[name=nc-search]").fill("116Sn")
    chart.locator("[data-nc=search-zoom]").click()
    chart.locator("[name=nc-pq]").select_option("me")
    table=chart.locator(".nc-point-table")
    table.evaluate("(e)=>e.open=true")
    chart.locator("[name=nc-pq]").select_option("s2n")
    chart.locator("[name=nc-pq]").select_option("me")
    cell=table.locator('[data-nc-measurement][data-series-id=ame]').first
    cell.wait_for()
    before=csv_check(get_download(page,chart.locator("[data-nc=pcsv]"),temp,"global-unc-before",".csv"),["value","uncertainty","series"])
    primary=chart.locator("[name=nc-mine-show-uncertainty]")
    primary_style=chart.locator("[name=nc-mine-uncertainty-notation]")
    mirror=chart.locator("[data-nc-global-show]")
    mirror_style=chart.locator("[data-nc-global-notation]")
    assert primary_style.input_value()=="parentheses" and mirror_style.input_value()=="parentheses"
    for _ in range(3):
        mirror_style.select_option("parentheses")
        assert "(" in cell.inner_text()
        primary_style.select_option("plusminus")
        assert " ± " in cell.inner_text() and mirror_style.input_value()=="plusminus"
        mirror.uncheck()
        assert " ± " not in cell.inner_text() and "(" not in cell.inner_text()
        assert not primary.is_checked() and primary_style.is_disabled()
        primary.check()
        mirror_style.select_option("parentheses")
        assert "(" in cell.inner_text() and primary_style.input_value()=="parentheses"
    mirror.uncheck()
    chart.locator("[data-nc-reset-display]").click()
    assert primary.is_checked() and primary_style.input_value()=="parentheses" and mirror_style.input_value()=="parentheses"
    after=csv_check(get_download(page,chart.locator("[data-nc=pcsv]"),temp,"global-unc-after",".csv"),["value","uncertainty","series"])
    assert before==after,"Notation changed numerical export"
    table.evaluate("(e)=>e.open=false")
    print("PASS three all-source uncertainty display cycles; identical CSV",flush=True)
    mine=chart.locator(".nc-mine")
    mine.evaluate("(e)=>e.open=true")
    chart.locator("[name=nc-colour]").select_option("me")
    for width,name in [(1200,"JYFLTRAP_2021_2026_scope.csv"),(390,"JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv"),(1024,"NUBASE2026_114Ag_known_states.csv")]:
        page.set_viewport_size({"width":width,"height":900})
        toggle=mine.locator("[name=nc-mine-use-examples]")
        toggle.check()
        chooser=mine.locator("[name=nc-mine-example]")
        page.wait_for_function("(name)=>Array.from(document.querySelector('[name=nc-mine-example]').options).some(o=>o.value===name)",arg=name,timeout=60000)
        chooser.select_option(name)
        page.wait_for_function("document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
        assert chart.locator("[name=nc-colour]").input_value()=="mine"
        mine.locator("[data-nc=mine-clear]").click()
        assert mine.locator("[name=nc-mine-text]").input_value()==""
        assert not toggle.is_checked() and chooser.is_disabled()
        assert chart.locator("[name=nc-colour]").input_value()=="me"
        assert chart.locator("[name=nc-pq]").input_value()!="mine"
        assert not chart.locator("[data-series=mine]").is_checked()
        assert mine.locator(".nc-mine-status").get_attribute("data-mine-ready") is None
        assert mine.locator(".nc-mine-status").get_attribute("data-mine-cleared")=="true"
        assert chart.locator(".nc-fcount").get_attribute("data-colour-quantity")=="me"
        print("PASS real upper selector load/clear and restored evaluated chart",width,name,flush=True)
    page.set_viewport_size({"width":1200,"height":900})
    measured=chart.locator(".nc-measured")
    if measured.get_attribute("open") is None: measured.locator("summary").first.click()
    measured.locator("[data-mass=clear]").click()
    chart.locator("[name=nc-pchain]").select_option("N")
    chart.locator("[name=nc-pq]").select_option("s2n")
    chart.locator("[name=nc-exp-filter]").select_option("affected")
    chart.locator("[name=nc-max-sigma]").fill("0.001")
    measured.locator("[data-mass=demo]").click()
    plot=chart.locator("canvas.nc-plot:not(.nc-residual)")
    page.wait_for_function("()=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)');return p.dataset.selectedNuclide==='116Sn'&&p.dataset.selectedAmePoint==='true'&&Number(p.dataset.renderedLoadedCount)>0}",timeout=30000)
    assert chart.locator("[name=nc-pq]").input_value()=="me"
    assert chart.locator("[name=nc-pchain]").input_value()=="Z"
    assert chart.locator("[name=nc-exp-filter]").input_value()=="all"
    ref=next(r for r in json.loads((PUBLIC/"data/ame2026.json").read_text())["rows"] if r[0]==50 and r[1]==116)
    out=get_download(page,chart.locator("[data-nc=pcsv]"),temp,"shared-tin-demo",".csv")
    with out.open(encoding="utf-8-sig",newline="") as f: rows=list(csv.DictReader(f))
    own=next(r for r in rows if r["panel"]=="value" and r["series"]=="loaded" and r["Z"]=="50" and r["N"]=="66")
    assert abs(float(own["value"])*1000-(ref[3]+10))<1e-7 and abs(float(own["uncertainty"])*1000-1)<1e-9 and own["visible_in_axis"].lower()=="true",own
    print("PASS synthetic 116Sn actual visible mass point",own["value"],own["uncertainty"],flush=True)
    chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
    chart.locator("[data-model-series=frdm2012]").check()
    page.wait_for_function("Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.modelPoints)>0",timeout=60000)
    for width,kind in [(1200,"plot"),(390,"chart")]:
        page.set_viewport_size({"width":width,"height":900})
        if kind=="chart":
            chart.locator("[name=nc-search]").fill("116Sn")
            chart.locator("[name=nc-search]").press("Enter")
        link=chart.locator("[data-workspace-open="+kind+"]")
        chart.locator("canvas.nc-canvas").evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
        assert link.count()==1
        assert chart.locator(".nc-workspace-tools").get_attribute("data-workspace-placement")=="plot"
        try:
            link.wait_for(state="visible",timeout=10000)
            with page.context.expect_page(timeout=15000) as opened:
                link.click()
        except Exception:
            print("WORKSPACE LINK VISIBILITY",kind,json.dumps(link.evaluate("""e=>{const a=[];for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p),r=p.getBoundingClientRect();a.push({tag:p.tagName,cls:String(p.className),hidden:p.hidden,open:p.tagName==='DETAILS'?p.open:null,display:s.display,visibility:s.visibility,contentVisibility:s.contentVisibility,width:r.width,height:r.height})}return a}""")),flush=True)
            raise
        child=opened.value
        try:
            child.wait_for_load_state("domcontentloaded",timeout=60000)
            child.wait_for_function("()=>document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            child.wait_for_function("()=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)');return p.dataset.selectedNuclide==='116Sn'&&p.dataset.selectedAmePoint==='true'&&Number(p.dataset.modelPoints)>0}",timeout=60000)
            assert child.locator("[data-model-series=frdm2012]").is_checked()
            assert "workspace="+kind in child.url
            print("PASS real independent native window",width,kind,child.url,flush=True)
        finally: child.close()
    page.set_viewport_size({"width":1200,"height":900})
    measured.locator("[data-mass=clear]").click()



def selected_range_fit_acceptance(page,temp):
    """Check actual CSV domain and the displayed selection after each of three reset gestures."""
    import math
    chart=page.locator("#nuclide-chart")
    control=lambda name:chart.locator("[name=nc-"+name+"]")
    canvas=chart.locator("canvas.nc-plot:not(.nc-residual)")
    chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
    chart.locator("[data-series=ame]").check()
    control("exp-filter").select_option("all")
    control("max-sigma").fill("")
    control("axis-errors").check()
    for name,ch,coord,lo,hi,model,width in [
        ("116Sn","Z",50,60,70,"frdm2012",1200),
        ("96Ag","N",49,43,51,"ws4",390),
        ("208Pb","A",208,80,85,"frdm2012",1024),
    ]:
        page.set_viewport_size({"width":width,"height":900})
        control("search").fill(name);control("search").press("Enter")
        control("pchain").select_option(ch);control("pq").select_option("me")
        control("range").check()
        for key,v in [("c0",coord),("c1",coord),("x0",lo),("x1",hi)]:control(key).fill(str(v))
        model_check=chart.locator("[data-model-series="+model+"]")
        model_check.check()
        page.wait_for_function("Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.modelPoints)>0",timeout=60000)
        control("xscale").select_option("data");control("yscale").select_option("all")
        def read_points(tag):
            out=get_download(page,chart.locator("[data-nc=pcsv]"),temp,tag,".csv")
            with out.open(encoding="utf-8-sig",newline="") as f:return [r for r in csv.DictReader(f) if r["panel"]=="value"]
        def extent(rows):return tuple(float(rows[0][k]) for k in ("axis_x0","axis_x1","axis_y0","axis_y1"))
        before=read_points("fit-initial-"+name)
        assert before and {"ame",model}<=set(r["series"] for r in before)
        x=[float(r["x"]) for r in before]
        assert min(x)>=lo and max(x)<=hi,(name,x)
        expected=extent(before)
        assert math.isclose(expected[0],min(x)-1) and math.isclose(expected[1],max(x)+1),(name,expected)
        for action in ("button","Home","double-click"):
            chart.locator("[data-plot=in]").click()
            assert control("xscale").input_value()=="manual"
            if action=="button":chart.locator("[data-plot=fit]").click()
            elif action=="Home":canvas.focus();page.keyboard.press("Home")
            else:canvas.dblclick(position={"x":120,"y":100})
            after=read_points("fit-"+name+"-"+action)
            actual=extent(after)
            assert all(math.isclose(a,b,abs_tol=1e-10) for a,b in zip(expected,actual)),(name,action,expected,actual)
            assert control("range").is_checked() and [control(k).input_value() for k in ("c0","c1","x0","x1")]==list(map(str,[coord,coord,lo,hi]))
            assert model_check.is_checked() and control("xscale").input_value()=="data" and control("yscale").input_value()=="all"
            assert len(before)==len(after) and all(r["visible_in_axis"].lower()=="true" for r in after),(name,action)
            print("PASS selected range fit",name,ch,action,len(after),actual,flush=True)
        model_check.uncheck()
    control("range").uncheck()
    page.set_viewport_size({"width":1200,"height":900})

def measured_plot_acceptance(page, temp):
    """Test actual numerical points and rendered markers, not merely loaded rows."""
    chart=page.locator("#nuclide-chart")
    panel=chart.locator(".nc-measured")
    if panel.get_attribute("open") is None: panel.locator("summary").first.click()
    pub=panel.locator(".nc-published-mass-examples")
    opt=pub.locator("[name=nc-mass-published-enable]")
    choice=pub.locator("[name=nc-mass-published-set]")
    load=pub.locator("[data-mass=published-example]")
    info=pub.locator(".nc-mass-published-status")
    canvas=chart.locator("canvas.nc-plot:not(.nc-residual)")
    expected={
      "ag95-97":{(47,48,"g"):(-59743.3,1.4),(47,49,"g"):(-64656.69,.95),(47,49,"m"):(-64541.7,1.5),(47,50,"g"):(-70935.3,1.4)},
      "cu76":{(29,47,"g"):(-51011.4,2),(29,47,"m"):(-50946.6,1.4)},
      "br84":{(35,49,"g"):(-77767.1,1.6),(35,49,"m"):(-77573.5,2.2)},
      "tc104-106":{(43,61,"g"):(-82578.3,2.2),(43,62,"g"):(-82196.1,8.6),(43,63,"g"):(-79736.1,1.8)},
      "la148-153":{(57,91,"g"):(-62698.5,2.8),(57,93,"g"):(-56309.4,3.5),(57,94,"g"):(-53524.5,2.9),(57,95,"g"):(-49178,11),(57,96,"g"):(-46032,16)},
      "ce151":{(58,93,"g"):(-61219.7,2.7)},
      "pd115":{(46,69,"g"):(-80420.5,1.8),(46,69,"m"):(-80333.7,2.3)}
    }
    for width in [1200,390]:
        page.set_viewport_size({"width":width,"height":900 if width==1200 else 844})
        for name,values in expected.items():
            panel.locator("[data-mass=clear]").click()
            opt.check()
            choice.select_option(name)
            # Deliberately leave stale filters and sigma caps from previous use.
            chart.locator("[name=nc-exp-filter]").select_option("affected")
            chart.locator("[name=nc-max-sigma]").fill("0.001")
            load.click()
            page.wait_for_function("(x)=>{const s=document.querySelector('.nc-mass-published-status');return s.dataset.loadedExample===x[0]&&s.dataset.loadedRows===String(x[1])}",arg=[name,len(values)],timeout=60000)
            assert info.get_attribute("data-plot-ready")=="true",(width,name,info.inner_text())
            g=sum(s=="g" for _,_,s in values)
            m=len(values)-g
            assert int(canvas.get_attribute("data-rendered-loaded-count"))==g,(width,name,canvas.get_attribute("data-rendered-loaded-count"))
            assert int(canvas.get_attribute("data-rendered-isomer-count"))==m,(width,name)
            rect=json.loads(canvas.get_attribute("data-plot-rect"))
            assert rect["width"]>60 and rect["height"]>100,(width,name,rect)
            export=get_download(page,chart.locator("[data-nc=pcsv]"),temp,"mass-plot-"+str(width)+"-"+name,".csv")
            with export.open(encoding="utf-8-sig",newline="") as stream: points=list(csv.DictReader(stream))
            own=[r for r in points if r["panel"]=="value" and r["series"] in ("loaded","loaded-isomer")]
            assert len(own)==len(values),(width,name,own)
            for r in own:
                key=(int(r["Z"]),int(r["N"]),r["state"])
                v,e=values[key]
                assert r["unit"]=="MeV" and abs(float(r["value"])*1000-v)<1e-7 and abs(float(r["uncertainty"])*1000-e)<1e-8,(width,name,r)
                assert r["state_id"]==f"{key[0]}-{key[1]}-{0 if key[2]=='g' else 1}",r
                assert r["visible_in_axis"].lower()=="true",r
            assert any(r["panel"]=="residual" and r["series"]=="loaded" for r in points),(width,name,"missing comparison")
            assert not any(r["panel"]=="residual" and r["series"]=="loaded-isomer" for r in points),"isomer compared with ground state"
            if m:
                chart.locator("[name=nc-show-isomer-me]").uncheck()
                assert int(canvas.get_attribute("data-rendered-isomer-count"))==0,(width,name)
                chart.locator("[name=nc-show-isomer-me]").check()
                assert int(canvas.get_attribute("data-rendered-isomer-count"))==m,(width,name)
            # A real derived plot must still contain points if the hybrid series
            # is disabled while the duplicate-merge option remains enabled.
            if name=="ag95-97":
                chart.locator("[name=nc-pq]").select_option("sn")
                chart.locator("[data-series=hybrid]").uncheck()
                assert int(canvas.get_attribute("data-rendered-loaded-count"))>0,(width,name,"Sn new-only series empty")
                assert int(canvas.get_attribute("data-rendered-isomer-count"))==0
            print("PASS measured actual plotted/exported points",width,name,g,m,flush=True)
        panel.locator("[data-mass=clear]").click()
        opt.uncheck()
    page.set_viewport_size({"width":1200,"height":900})

with tempfile.TemporaryDirectory(prefix="chart-acceptance-") as tmp:
    temp=Path(tmp)
    url=BASE
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
            context=browser.new_context(viewport={"width":1200,"height":900},accept_downloads=True,service_workers="block")
            page=context.new_page()
            page.route("**/*",local_asset)
            errors=[];page.on("pageerror",lambda e:(errors.append(str(e)),print("PAGEERROR",str(e),flush=True)))
            page.on("console",lambda msg:print("BROWSER",msg.type,msg.text,flush=True) if msg.type=="error" else None)
            # Follow the real upper shortcut, not merely a constructed direct URL.
            page.goto(url+"lab/?evaluation=2026",wait_until="domcontentloaded",timeout=60000)
            shortcut=page.locator('.zg-learning-links a[href$="#nuclide-chart"]').first
            assert shortcut.count()==1, "Missing upper nuclear chart shortcut"
            shortcut.click()
            page.wait_for_function("()=>location.hash==='#nuclide-chart'")
            assert page.locator("#nuclide-chart").count()==1
            assert page.locator("#nuclear-chart").count()==1
            assert "evaluation=2026" in page.url, "Lab shortcut discarded selected evaluation"
            page.goto(url+"lab/#nuclear-chart",wait_until="domcontentloaded",timeout=60000)
            assert page.locator("#nuclear-chart").is_visible()
            page.goto(url+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            chart=page.locator("#nuclide-chart")
            page.wait_for_function("()=>['true','false'].includes(document.querySelector('#nuclide-chart')?.dataset.chartReady)",timeout=60000)
            assert chart.get_attribute("data-chart-ready")=="true", (chart.get_attribute("data-chart-error"),errors)
            page.wait_for_function("()=>document.querySelector('[data-nc-reaction-status]')?.dataset.ready==='ready'",timeout=90000)
            assert chart.get_attribute("data-active-evaluation")=="2026"
            # Run measured-mass acceptance in an isolated page BEFORE unrelated palette/navigation tests.
            audit=page.context.new_page()
            audit.route("**/*",local_asset)
            audit_errors=[]
            audit.on("pageerror",lambda e:audit_errors.append(str(e)))
            audit.goto(url+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            audit.wait_for_function("()=>document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            audit.locator("[data-nc=random]").first.evaluate("(b)=>b.click()")
            entries=audit.locator(".nc-card details.oes-all details[data-filter]")
            assert entries.count()==16
            assert set(entries.evaluate_all("rows=>rows.map(r=>r.dataset.filter)"))=={"oes_"+f+"_"+axis for f in ("r","ro","k","a","g","cd","c","t") for axis in ("n","p")}
            assert entries.evaluate_all("rows=>rows.every(r=>r.querySelector('summary') && r.querySelector('p').textContent.includes('='))")
            switch=audit.locator("[name=nc-amdc-covariance]")
            # The large covariance table is fetched only on request.
            assert switch.is_enabled() and not switch.is_checked()
            assert audit.locator("#nuclide-chart").get_attribute("data-covariance-status")=="diagonal"
            assert not audit.evaluate("()=>performance.getEntriesByType('resource').some(r=>r.name.includes('covariance.bin'))")
            switch.evaluate("(b)=>b.click()")
            audit.wait_for_function("()=>document.querySelector('#nuclide-chart').dataset.covarianceStatus==='AMDC'",timeout=60000)
            assert switch.is_checked()
            switch.evaluate("(b)=>b.click()")
            assert audit.locator("#nuclide-chart").get_attribute("data-covariance-status")=="diagonal"
            audit.reload(wait_until="domcontentloaded")
            audit.wait_for_function("()=>document.getElementById('nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            measured_plot_acceptance(audit,temp)
            selected_range_fit_acceptance(audit,temp)
            shared_lab_acceptance(audit,temp)
            assert not audit_errors,audit_errors
            audit.close()
            wc=chart.locator("canvas.nc-canvas")
            wc.focus()
            axes=chart.locator("[name=nc-axis-scale]")
            initial_axes=axes.is_checked()
            page.keyboard.press("a")
            assert axes.is_checked()!=initial_axes
            page.keyboard.press("a")
            assert axes.is_checked()==initial_axes
            wc.focus()
            page.keyboard.press("Shift+/")
            palette=chart.locator("dialog.nc-workspace-dialog[open]")
            palette.wait_for(state="visible")
            palette.locator("input").fill("mass excess")
            assert palette.locator("button.nc-workspace-command").count()>=1
            page.keyboard.press("Escape")
            palette.wait_for(state="hidden")
            wc.focus()
            page.keyboard.press("/")
            palette.wait_for(state="visible")
            page.keyboard.press("Escape")
            palette.wait_for(state="hidden")
            wc.focus()
            # Simulate the browser blocking a popup; the fallback URL must remain usable.
            page.evaluate("()=>{window.__testOpen=window.open;window.open=()=>null}")
            page.keyboard.press("w")
            page.evaluate("()=>{window.open=window.__testOpen;delete window.__testOpen}")
            # Verify popup route and independent identity via the persistent fallback link.
            fallback=chart.locator("[data-workspace-fallback]")
            assert fallback.is_visible()
            from urllib.parse import parse_qs
            target=urlsplit(fallback.get_attribute("href"))
            query=parse_qs(target.query)
            assert target.path.endswith("/lab-panel/") and query["workspace"]==["chart"]
            assert query["evaluation"]==["2026"] and query["panelId"][0]
            # Test the actual independent page using the same offline origin fixture.
            child=page.context.new_page()
            child.route("**/*",local_asset)
            child.goto(fallback.get_attribute("href"),wait_until="domcontentloaded",timeout=60000)
            child.wait_for_function("()=>document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            assert child.locator("[name=nc-colour]").input_value()=="precb"
            assert child.locator("[name=nc-class-edges]").input_value()=="0.1, 1, 2, 5, 10, 50, 100, 200"
            assert child.locator(".nc-workspace-tools").is_visible()
            child.close()
            for other in page.context.pages:
                if other!=page:
                    other.close()
            print("PASS command palette, focused shortcuts and independent chart route",flush=True)
            assert chart.locator("[name=nc-search]").input_value()=="100Sn","Default search must be a real editable value"
            assert chart.locator(".nc-card").is_hidden(),"Default text must not open the card automatically"
            # The actual page must scroll to the chart, not just redraw an off-screen canvas.
            search=chart.locator("[name=nc-search]")
            chart_visible="""()=>{const r=document.querySelector('#nuclide-chart canvas.nc-canvas').getBoundingClientRect();return r.top>=-2&&r.top<innerHeight*.35&&r.bottom<=innerHeight+3}"""
            for viewport in [{"width":1200,"height":900},{"width":390,"height":844}]:
                page.set_viewport_size(viewport)
                search.fill("100Sn")
                search.press("Enter")
                page.wait_for_function(chart_visible,timeout=10000)
                assert chart.locator(".nc-card").is_visible()
                assert wc.evaluate("(c)=>document.activeElement===c")
                search.fill("96Ag")
                chart.locator("[data-nc=search-zoom]").click()
                page.wait_for_function(chart_visible,timeout=10000)
                assert chart.locator(".nc-card").is_visible()
                for command in ["in","out","fit"]:
                    chart.locator("[data-nc="+command+"]").click()
                    page.wait_for_function(chart_visible,timeout=10000)
                    assert wc.evaluate("(c)=>document.activeElement===c"),command
                assert chart.locator(".nc-card").is_hidden()
            page.set_viewport_size({"width":1200,"height":900})
            search.fill("100Sn")
            print("PASS search button/Enter and zoom in/out/whole chart reveal canvas on desktop and phone",flush=True)
            # Three independent scientific cases, desktop and mobile, verifying actual canvas
            # drawing AND the exported numerical data against the archived source tables.
            page.evaluate("""()=>{
              const canvas=document.querySelector('canvas.nc-plot:not(.nc-residual)'),ctx=canvas.getContext('2d'),cp=window.ZGChainPlot;
              const a=window.__chainAudit={markers:[],segments:[],last:null,geom:null};
              const geometry=cp.geometry, marker=cp.paintMarker, clear=ctx.clearRect, move=ctx.moveTo, line=ctx.lineTo;
              cp.geometry=function(...args){const g=geometry.apply(this,args);if(args[1]===canvas._cw&&args[2]===canvas._ch)a.geom=g;return g;};
              cp.paintMarker=function(c,shape,x,y,...args){if(c===ctx)a.markers.push({shape,x,y});return marker.call(this,c,shape,x,y,...args);};
              ctx.clearRect=function(...args){a.markers=[];a.segments=[];a.last=null;return clear.apply(this,args);};
              ctx.moveTo=function(x,y){a.last=[x,y];return move.call(this,x,y);};
              ctx.lineTo=function(x,y){if(a.last)a.segments.push([a.last[0],a.last[1],x,y]);a.last=[x,y];return line.call(this,x,y);};
              a.marker=({n,y,shape})=>!!a.geom&&a.markers.some(m=>m.shape===shape&&Math.abs(m.x-a.geom.px(n))<0.05&&Math.abs(m.y-a.geom.py(y))<0.05&&m.x>=a.geom.L&&m.x<=a.geom.right&&m.y>=a.geom.T&&m.y<=a.geom.bottom);
              a.error=({n,y,e})=>!!a.geom&&a.segments.some(s=>Math.abs(s[0]-a.geom.px(n))<0.05&&Math.abs(s[2]-a.geom.px(n))<0.05&&Math.abs(s[1]-a.geom.py(y-e))<0.00001&&Math.abs(s[3]-a.geom.py(y+e))<0.00001);
              a.restore=()=>{cp.geometry=geometry;cp.paintMarker=marker;ctx.clearRect=clear;ctx.moveTo=move;ctx.lineTo=line;delete window.__chainAudit;};
            }""")
            ame_rows=json.loads((PUBLIC/"data/ame2026.json").read_text())["rows"]
            model_index=json.loads((PUBLIC/"data/massmodels-index.json").read_text())["models"]
            plot=chart.locator("canvas.nc-plot:not(.nc-residual)")
            reference=chart.locator("[data-series=ame]")
            chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
            chart.locator("[name=nc-dodge]").evaluate("(e)=>{e.value=0;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            chart.locator("[name=nc-exp-filter]").select_option("all")
            chart.locator("[name=nc-max-sigma]").fill("")
            chart.locator("[name=nc-xscale]").select_option("data")
            chart.locator("[name=nc-yscale]").select_option("all")
            chart.locator("[name=nc-err]").check()
            for iteration,(name,z,n,model_key,viewport) in enumerate([
                ("116Sn",50,66,"frdm2012",{"width":1200,"height":900}),
                ("96Ag",47,49,"ws4",{"width":390,"height":844}),
                ("208Pb",82,126,"frdm2012",{"width":1024,"height":768})
            ],1):
                page.set_viewport_size(viewport)
                search.fill(name)
                search.press("Enter")
                chart.locator("[name=nc-pchain]").select_option("Z")
                chart.locator("[name=nc-pq]").select_option("me")
                reference.check()
                ar=next(r for r in ame_rows if r[0]==z and r[1]==z+n)
                assert ar[3] is not None and ar[4]>0 and not ar[5], ar
                expected={"n":n,"y":ar[3]/1000,"e":ar[4]/1000,"shape":"circle"}
                page.wait_for_function("a=>document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.selectedAmePoint==='true'&&window.__chainAudit.marker(a)&&window.__chainAudit.error(a)",arg=expected,timeout=30000)
                assert plot.get_attribute("data-selected-nuclide")==name
                assert int(plot.get_attribute("data-ame-points"))>0
                ame_image=plot.evaluate("(c)=>c.toDataURL()")
                model_rows=json.loads((PUBLIC/"data"/model_index[model_key]["data_url"]).read_text())["rows"]
                mr=next(r for r in model_rows if r[0]==z and r[1]==n)
                model=chart.locator("[data-model-series="+model_key+"]")
                model.check()
                prediction={"n":n,"y":mr[2]/1000,"shape":"model"}
                page.wait_for_function("a=>window.__chainAudit.marker(a)&&Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.modelPoints)>0",arg=prediction,timeout=60000)
                assert plot.evaluate("(c)=>c.toDataURL()")!=ame_image
                assert page.evaluate("a=>window.__chainAudit.marker(a)&&window.__chainAudit.error(a)",expected)
                out=get_download(page,chart.locator("[data-nc=pcsv]"),temp,"chain-scientific-"+name,".csv")
                with out.open(encoding="utf-8-sig",newline="") as f:
                    data=list(csv.DictReader(f))
                selected={r["series"]:r for r in data if r["panel"]=="value" and int(r["Z"])==z and int(r["N"])==n}
                assert {"ame",model_key}<=selected.keys(),selected
                av,mv=selected["ame"],selected[model_key]
                assert av["AME_version"].startswith("AME2026/") and av["unit"]=="MeV" and int(av["A"])==z+n
                assert abs(float(av["value"])-expected["y"])<1e-10
                assert abs(float(av["uncertainty"])-expected["e"])<1e-12
                assert abs(float(mv["value"])-prediction["y"])<1e-10 and mv["uncertainty"]==""
                reference.uncheck()
                page.wait_for_function("a=>Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.amePoints)===0&&window.__chainAudit.marker(a)",arg=prediction,timeout=30000)
                reference.check()
                model.uncheck()
                page.wait_for_function("a=>Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.modelPoints)===0&&window.__chainAudit.marker(a)&&window.__chainAudit.error(a)",arg=expected,timeout=30000)
                print("PASS scientific iteration",iteration,name,model_key,"AME keV",ar[3],"+/-",ar[4],"model keV",mr[2],"canvas markers, error-bar geometry, model-only and combined CSV",flush=True)
            page.evaluate("()=>window.__chainAudit.restore()")
            chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=false")
            page.set_viewport_size({"width":1200,"height":900})
            search.fill("100Sn")
            search.press("Enter")
            chart.locator("[name=nc-pq]").select_option("s2n")
            chart.locator("[data-nc=fit]").click()
            measured_panel=chart.locator(".nc-measured")
            measured_panel.locator("summary").first.click()
            published=measured_panel.locator(".nc-published-mass-examples")
            opt=published.locator("[name=nc-mass-published-enable]")
            choice=published.locator("[name=nc-mass-published-set]")
            load=published.locator("[data-mass=published-example]")
            assert not opt.is_checked() and choice.is_disabled() and load.is_disabled()
            opt.check()
            choice.select_option("ag95-97")
            load.click()
            page.wait_for_function("()=>document.querySelector('.nc-mass-published-status').dataset.loadedRows==='4'",timeout=60000)
            inputs=measured_panel.locator("tbody [data-field=nuclide]")
            assert inputs.count()==4
            assert set(inputs.evaluate_all("(els)=>els.map(e=>e.value)"))=={"95Ag[g]","96Ag[g]","96Ag[m]","97Ag[g]"}
            assert chart.locator("[name=nc-pchain]").input_value()=="Z"
            assert chart.locator("[name=nc-pq]").input_value()=="me"
            assert chart.locator("[data-series=loaded]").is_checked()
            assert chart.locator("[name=nc-exp-filter]").input_value()=="all"
            assert chart.locator("[name=nc-max-sigma]").input_value()==""
            assert "Published Eₓ" in measured_panel.locator("tbody").inner_text()
            assert "covariance unavailable" in measured_panel.locator("tbody").inner_text()
            assert published.locator("[data-mass-published-source]").get_attribute("href")=="https://doi.org/10.1103/PhysRevLett.133.132503"
            assert published.locator("[data-mass-published-plot]").is_visible()
            assert published.locator(".nc-mass-published-status").get_attribute("data-plot-ready")=="true"
            load.click()
            page.wait_for_function("()=>document.querySelector('.nc-mass-published-status').textContent.includes('overlaps')",timeout=60000)
            assert inputs.count()==4
            measured_panel.locator("[data-mass=clear]").click()
            for dataset,expected_count in [("cu76",2),("br84",2),("tc104-106",3),("pd115",2)]:
                choice.select_option(dataset)
                load.click()
                page.wait_for_function("(x)=>{const s=document.querySelector('.nc-mass-published-status');return s.dataset.loadedExample===x[0]&&s.dataset.loadedRows===String(x[1])}",arg=[dataset,expected_count],timeout=60000)
                assert inputs.count()==expected_count
                measured_panel.locator("[data-mass=clear]").click()
            opt.uncheck()
            measured_panel.locator("summary").first.click()
            print("PASS opt-in published Ag mass example, exact four states, chain focus and duplicate protection",flush=True)
            colour=chart.locator("[name=nc-colour]")
            classes=chart.locator("[name=nc-classes]")
            edges=chart.locator("[name=nc-class-edges]")
            manual=chart.locator("[name=nc-range-manual]")
            assert colour.input_value()=="precb" and classes.is_checked() and classes.is_enabled()
            assert chart.locator("[name=nc-class-n]").input_value()=="9"
            chart.locator("[name=nc-precision-preset]").select_option("paper")
            assert chart.locator("[name=nc-class-n]").input_value()=="7"
            assert chart.locator("[name=nc-class-method]").input_value()=="nubase26"
            assert edges.input_value()=="1, 2, 4, 12, 60, 200"
            chart.locator("[name=nc-precision-preset]").select_option("custom")
            assert chart.locator("[name=nc-class-n]").input_value()=="9"
            assert edges.is_enabled() and manual.is_enabled()
            assert chart.locator("[name=nc-class-method]").input_value()=="manual"
            precision_before=chart.locator("canvas.nc-canvas").evaluate("(c)=>c.toDataURL()")
            edges.fill("0.01, 0.02, 0.05, 0.1, 1, 10, 50, 100")
            assert chart.locator("canvas.nc-canvas").evaluate("(c)=>c.toDataURL()")!=precision_before,"Precision edges did not recolour cells"
            manual.check()
            chart.locator("[name=nc-range-max]").fill("1")
            assert chart.locator(".nc-range-note").get_attribute("data-range-state")=="manual"
            assert chart.locator(".nc-range-note").get_attribute("data-range-hi")=="1"
            manual.uncheck()
            edges.fill("0.1, 1, 2, 5, 10, 50, 100, 200")
            classes.uncheck()
            assert chart.locator(".nc-legend .nc-ramp").count()==1
            classes.check()
            assert chart.locator(".nc-legend [data-class='8']").count()==1
            chart.locator("[name=nc-precision-preset]").select_option("paper")
            assert chart.locator("[name=nc-class-n]").input_value()=="7"
            assert chart.locator(".nc-legend [data-class='6']").count()==1
            assert chart.locator(".nc-legend [data-class='extrap']").count()==1
            chart.locator("[name=nc-precision-preset]").select_option("custom")
            assert chart.locator("[name=nc-class-n]").input_value()=="9"
            print("PASS precision presets and custom edges",flush=True)
            overlays=chart.locator(".nc-ovl input[data-drip],.nc-ovl input[data-opt],.nc-ovl input[data-path]")
            assert overlays.count()==8 and sum(x.is_checked() for x in overlays.all())==2
            assert chart.locator('[data-opt=nz]').is_checked() and chart.locator('[data-opt=magic]').is_checked()
            chart.locator('[data-nc-overlay-clear]').click()
            assert not any(x.is_checked() for x in overlays.all())
            chart.locator("[data-nc=fit]").click()
            canvas=chart.locator("canvas.nc-canvas")
            before=canvas.evaluate("(c)=>c.toDataURL()")
            assert before.startswith("data:image/png;base64,") and len(before)>1000, ("Invalid or empty chart canvas",canvas.evaluate("(c)=>({width:c.width,height:c.height,cssWidth:c._cw,cssHeight:c._ch,rect:c.getBoundingClientRect().toJSON()})"),errors)
            chart.locator("[data-opt=nz]").check()
            try:
                page.wait_for_function("""old=>{const c=document.querySelector('#nuclide-chart canvas.nc-canvas');return c.dataset.renderedGeometry?.split(',').includes('nz')&&c.toDataURL()!==old}""",arg=before,timeout=10000)
            except Exception:
                print("OVERLAY DIAGNOSTIC",page.evaluate("""()=>{const r=document.querySelector('#nuclide-chart'),c=r.querySelector('canvas.nc-canvas');return {width:c.width,height:c.height,cssWidth:c._cw,cssHeight:c._ch,geometry:c.dataset.renderedGeometry,checked:r.querySelector('[data-opt=nz]').checked,ready:r.dataset.chartReady,error:r.dataset.chartError,feedback:r.querySelector('[data-nc-overlay-feedback]').textContent}}"""),errors,flush=True)
                raise
            chart.locator("[data-opt=magic]").check()
            assert chart.locator("[data-nc-overlay-feedback]").get_attribute("data-count")=="2"
            chart.locator("[name=nc-colour]").select_option("year")
            page.wait_for_function("()=>document.querySelector('[data-nc-source-info]').textContent.includes('NUBASE2020:')&&document.querySelector('[data-nc-source-info]').textContent.includes('ready')")
            year_image=canvas.evaluate("(c)=>c.toDataURL()")
            chart.locator("[name=nc-axis-scale]").uncheck()
            assert canvas.evaluate("(c)=>c.toDataURL()")!=year_image,"Integer axes did not change pixels"
            chart.locator("[name=nc-axis-scale]").check()
            assert canvas.evaluate("(c)=>c.toDataURL()")==year_image,"Re-enabling N/Z numbers did not restore the chart"
            chart.locator("[name=nc-colour]").select_option("me")
            foreground=chart.locator("[name=nc-ame-foreground]")
            assert foreground.is_checked()
            chart.locator("[name=nc-model]").select_option("frdm2012")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart canvas.nc-canvas').dataset.chartLayerMode==='evaluated-foreground'",timeout=90000)
            layered_image=canvas.evaluate("(c)=>c.toDataURL()")
            assert "AME2026" in chart.locator("[data-nc-source-info]").inner_text()
            assert "75%" in chart.locator("[data-nc-source-info]").inner_text()
            assert canvas.get_attribute("data-theory-opacity")=="0.75"
            assert chart.locator("[name=nc-theory-opacity]").get_attribute("max")=="1.00"
            foreground.uncheck()
            assert canvas.get_attribute("data-chart-layer-mode")=="pure-model"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            foreground.check()
            assert canvas.get_attribute("data-chart-layer-mode")=="evaluated-foreground"
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=.55;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.get_attribute("data-theory-opacity")=="0.55"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.get_attribute("data-theory-opacity")=="1"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=.75;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.evaluate("(c)=>c.toDataURL()")==layered_image
            chart.locator("[name=nc-model]").select_option("ame")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart canvas.nc-canvas').dataset.chartLayerMode==='evaluated-only'")
            chart.locator("[data-nc=fit]").click()
            print("PASS model background, evaluated foreground, pure-model alternative and opacity",flush=True)
            chart.locator("[name=nc-export-colorbar]").check()
            withkey=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-key",".png"))
            chart.locator("[name=nc-export-colorbar]").uncheck()
            bare=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-no-key",".png"))
            assert withkey[0]==bare[0] and withkey[1]>bare[1],(withkey,bare)
            chart.locator("[name=nc-export-overlays]").uncheck()
            nolegends=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-no-legends",".png"))
            assert bare[0]==nolegends[0] and bare[1]>nolegends[1],(bare,nolegends)
            chart.locator("[name=nc-export-overlays]").check()
            pdf_check(get_download(page,chart.locator("[data-nc=png] + button[data-pdf-export]"),temp,"chart-pdf",".pdf"))
            csv_check(get_download(page,chart.locator("[data-nc=csv]"),temp,"chart-data",".csv"),
                      ["mass_evaluation","state_evaluation","Z","N","ME_keV","dME_keV","Qbeta-_source"])
            chart.locator("[name=nc-search]").fill("100Sn")
            chart.locator("[data-nc=search-zoom]").click()
            assert "AME2026" in chart.locator(".nc-card").inner_text()
            assert chart.locator(".nc-state-references").count()==1
            assert "ENSDF:" in chart.locator(".nc-state-references").inner_text()
            assert chart.locator(".nc-state-references a[href*='nndc.bnl.gov/nsr']").count()==1
            # Printed reference fields are independent of the raw NUBASE ASCII.
            for nuclide,state_id,expected in [
                ("182Hf","72-110-0",["2004VO16","1983BU03","1974WA14","No published influence listed"]),
                ("102Tc","43-59-0",["79.8%","20.2%","100.0%","1982DE03","1969BL16"])]:
                chart.locator("[name=nc-search]").fill(nuclide)
                chart.locator("[data-nc=search-zoom]").click()
                evidence=chart.locator(".nc-published-evidence[data-ref-state='"+state_id+"'][data-ref-ready='true']")
                evidence.wait_for(state="visible",timeout=60000)
                body=evidence.inner_text()
                assert all(x in body for x in expected),(nuclide,body)
                assert evidence.locator("a[href*='nndc.bnl.gov/nsr/nsrlink.jsp']").count()>0
            # The exact reported 162Ta case: retain the same selected card and
            # publication rows while opening a viewport-sized native dialog.
            chart.locator("[name=nc-search]").fill("162Ta")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='73-89-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            before_text=evidence.inner_text()
            assert all(x in before_text for x in ["1986RU05","1992HA10","1978SC26","1982DE11","1984SC06","1992ME10"]),before_text
            card=chart.locator(".nc-card")
            compact_width=card.bounding_box()["width"]
            card.evaluate("(e)=>e.dataset.expansionIdentity='same-card'")
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            box=modal.bounding_box()
            assert box["width"]>=1000 and box["width"]>2*compact_width,box
            assert modal.locator(".nc-card").get_attribute("data-expansion-identity")=="same-card"
            assert evidence.inner_text().replace("↙ Return to compact view","").strip()==before_text.replace("↗ Expand publications and influences","").strip()
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollHeight>e.clientHeight")
            saved=get_download(page,evidence.locator("[data-nc-evidence-save='csv']"),temp,"expanded-162Ta-csv",".csv")
            with saved.open(encoding="utf-8-sig",newline="") as stream:
                evidence_rows=list(csv.DictReader(stream))
            assert evidence_rows and all(r["state_id"]=="73-89-0" and r["edition"]=="2026" and r["export_schema"]=="ame2026-scientific-evidence-v3" for r in evidence_rows)
            assert {"associated_reference_role","associated_reference_keys","associated_doi_urls","associated_source_urls","related_resource_urls","doi_verification_sources"} <= set(evidence_rows[0])
            assert any(r["section"]=="input_equation_candidate" and "1986RU05" in r["reference_key"] for r in evidence_rows)
            assert all(not r["published_influence_percent"] for r in evidence_rows if r["section"]=="input_equation_candidate")
            report=get_download(page,evidence.locator("[data-nc-evidence-save='txt']"),temp,"expanded-162Ta-txt",".txt").read_text(encoding="utf-8-sig")
            for token in ["Scientific reference evidence","State ID: 73-89-0","1986RU05","5. AME I","6. INTERPRETATION"]:
                assert token in report,token
            page.keyboard.press("Escape")
            modal.wait_for(state="hidden")
            assert chart.locator(".nc-stage > .nc-card").get_attribute("data-expansion-identity")=="same-card"
            assert abs(card.bounding_box()["width"]-compact_width)<=2
            card.locator("[data-nc-expand=details]").click()
            modal.wait_for(state="visible")
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            print("PASS expanded 162Ta publication reader: width, exact state, same card, CSV/TXT, Escape and collapse",flush=True)
            chart.locator("[name=nc-search]").fill("100Sn")
            chart.locator("[data-nc=search-zoom]").click()
            chart.locator("[name=nc-cell-labels]").select_option("identity")
            chart.locator("[name=nc-cell-zoom]").evaluate("(e)=>{e.value=75;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            identity_image=canvas.evaluate("(c)=>c.toDataURL()")
            chart.locator("[name=nc-cell-labels]").select_option("adaptive")
            assert canvas.evaluate("(c)=>c.toDataURL()")!=identity_image,"Adaptive cell labels did not change rendered pixels"
            chart.locator("[name=nc-pq]").select_option("me")
            chart.locator("[name=nc-lines]").check()
            chart.locator("[name=nc-gap-lines]").check()
            chart.locator("[name=nc-import-lines]").check()
            style=chart.locator("[data-chain-figure-style] .zg-figure-style")
            style.locator("summary").first.click()
            style.locator("[data-figure-style=rasterWidth]").fill("1440")
            w,h=png_size(get_download(page,chart.locator("[data-nc=ppng]"),temp,"chain-png",".png"))
            assert w==1440,(w,h)
            pdf_check(get_download(page,chart.locator("[data-nc=ppng] + button[data-pdf-export]"),temp,"chain-pdf",".pdf"))
            rows=csv_check(get_download(page,chart.locator("[data-nc=pcsv]"),temp,"chain-csv",".csv"),
                           ["Z","N","value","uncertainty","source","figure_style_json","line_mode","gap_guides","connect_imported_points"])
            assert all(r[rows[0].index("gap_guides")]=="true" for r in rows[1:])
            assert all(r[rows[0].index("connect_imported_points")]=="true" for r in rows[1:])
            actions=style.locator(".zg-figure-actions button")
            assert actions.count()==3
            csv_check(get_download(page,actions.nth(0),temp,"style-csv",".csv"),["name","value"])
            txt=get_download(page,actions.nth(1),temp,"style-txt",".txt").read_text()
            assert "rasterWidth" in txt and "1440" in txt
            assert "rasterWidth\t1440" in txt
            # One actual recording, at a small canvas size, on browsers supporting recording.
            desktop_width=canvas.bounding_box()["width"]
            page.set_viewport_size({"width":390,"height":844})
            page.wait_for_function("()=>{const c=document.querySelector('#nuclide-chart canvas.nc-canvas');return c.getBoundingClientRect().width<=innerWidth}")
            assert canvas.bounding_box()["width"]<desktop_width
            assert page.evaluate("()=>document.querySelector('#nuclide-chart').getBoundingClientRect().right<=innerWidth+2"),"Chart overflows phone viewport"
            chart.locator("[data-nc=fit]").click()
            mobile_axes=chart.locator("[name=nc-axis-scale]")
            assert mobile_axes.is_visible() and mobile_axes.is_checked()
            mobile_with=canvas.evaluate("(c)=>c.toDataURL()")
            mobile_axes.uncheck()
            assert canvas.evaluate("(c)=>c.toDataURL()")!=mobile_with,"Mobile N/Z numbers did not hide"
            mobile_axes.check()
            assert canvas.evaluate("(c)=>c.toDataURL()")==mobile_with,"Mobile N/Z numbers did not restore"
            chart.locator("[name=nc-search]").fill("133Xe[m]")
            chart.locator("[data-nc=search-zoom]").click()
            assert not chart.locator(".nc-card").is_hidden()
            for width in [320,390,430]:
                page.set_viewport_size({"width":width,"height":844})
                close=chart.locator(".nc-card .nc-close")
                close.scroll_into_view_if_needed()
                cb=close.bounding_box(); cardbox=chart.locator(".nc-card").bounding_box()
                assert cb["width"]>=44 and cb["height"]>=44,(width,cb)
                assert cb["x"]>=cardbox["x"]-1 and cb["x"]+cb["width"]<=cardbox["x"]+cardbox["width"]+1,(width,cb,cardbox)
                assert cb["y"]>=cardbox["y"]-1 and cb["y"]+cb["height"]<=cardbox["y"]+cardbox["height"]+1,(width,cb,cardbox)
                assert cb["x"]>=0 and cb["x"]+cb["width"]<=width+1,(width,cb)
            close.click()
            assert chart.locator(".nc-card").is_hidden()
            page.set_viewport_size({"width":390,"height":844})
            print("PASS mobile close button inside card at 320/390/430 px",flush=True)
            chart.locator("[name=nc-search]").fill("162Ta")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='73-89-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            box=modal.bounding_box()
            assert box["width"]>=370 and box["x"]>=0 and box["x"]+box["width"]<=392,box
            assert box["y"]>=0 and box["y"]+box["height"]<=846,box
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            stacked=evidence.locator(".nc-reference-scroll[data-nc-ref-columns='8']")
            assert stacked.evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            assert stacked.locator("tbody tr").first.evaluate("(e)=>getComputedStyle(e).display==='block'")
            assert stacked.locator("tbody td").first.get_attribute("data-label")
            assert stacked.locator("tbody td").first.evaluate("(e)=>getComputedStyle(e).display==='block'")
            assert evidence.get_attribute("data-ref-state")=="73-89-0"
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            assert chart.locator(".nc-stage > .nc-card").is_visible()
            print("PASS mobile expanded publication reader: viewport and labeled stacked rows",flush=True)
            # Reconciled PR: use current v3 associated_* schema, not the superseded average_member_* fields.
            chart.locator("[name=nc-search]").fill("162Dy")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='66-96-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            for token in ["118.3%","100.0%","18.3%","1982IS05","1989SC31","2006FI.A"]:
                assert token in evidence.inner_text(),token
            for doi in ["10.1103/PhysRevC.25.3184","10.1016/0375-9474(89)90280-7"]:
                assert evidence.locator("a[href='https://doi.org/"+doi+"']").count()>0,doi
            assert evidence.locator("a[href*='Pub1263_web.pdf#page=56']").count()>0
            saved=get_download(page,evidence.locator("[data-nc-evidence-save='csv']"),temp,"mobile-162Dy-averages",".csv")
            with saved.open(encoding="utf-8-sig",newline="") as stream:
                dy_rows=list(csv.DictReader(stream))
            terms=[r for r in dy_rows if r["section"]=="published_equation_influence"]
            assert [r["published_influence_percent"] for r in terms]==["100.0","18.3"]
            assert terms[0]["associated_reference_role"]=="averaged_input_contributor" and not terms[0]["reference_key"]
            assert set(terms[0]["associated_reference_keys"].split(" | "))=={"1982IS05","1989SC31","2006FI.A"}
            assert all(not r["published_influence_percent"] for r in dy_rows if r["section"]=="input_equation_candidate")
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            print("PASS mobile 162Dy: original 118.3 percent, three average members, DOI and chapter links, exact CSV",flush=True)
            if page.evaluate("()=>!!window.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream"):
                movie=get_download(page,chart.locator("[data-nc=video]"),temp,"chart-tour",(".mp4",".webm"),timeout=90000)
                with movie.open("rb") as f: head=f.read(16)
                assert head[:4]==b"\x1a\x45\xdf\xa3" or head[4:8]==b"ftyp",head
            else:
                print("SKIP video: browser recording API unavailable",flush=True)
            # Test the actual opt-in example workflow on a clean mobile page.
            page.goto(url+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            chart=page.locator("#nuclide-chart")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            chart.locator(".nc-mine > summary").click()
            toggle=chart.locator("[name=nc-mine-use-examples]")
            chooser=chart.locator("[name=nc-mine-example]")
            quantity=chart.locator("[name=nc-mine-quantity]")
            manual_file=chart.locator("[name=nc-mine-file]")
            status=chart.locator(".nc-mine-status")
            assert not toggle.is_checked() and chooser.is_disabled() and quantity.is_enabled() and manual_file.is_enabled()
            toggle.check()
            # The catalogue is append-only; compare every actual option with the exact
            # published CSV, not a hard-coded count that includes the blank placeholder.
            with (PUBLIC/"data/examples/nudat3/catalogue.csv").open(encoding="utf-8-sig",newline="") as stream:
                catalogue_rows=list(csv.DictReader(stream))
            all_examples=[r["filename"] for r in catalogue_rows]
            # The physical nuclear-coordinate importer deliberately excludes
            # generic demonstrations without Z/N coordinates. Studio must
            # still offer the complete catalogue, including these records.
            expected_examples=[r["filename"] for r in catalogue_rows if r["group"] not in ("Synthetic demonstration", "Complete evaluated inputs (Studio)")]
            studio_only={r["filename"] for r in catalogue_rows if r["group"] in ("Synthetic demonstration", "Complete evaluated inputs (Studio)")}
            assert len(all_examples)==len(set(all_examples))
            assert "Synthetic_MRTOF_arbitrary_axes.csv" in studio_only
            assert len(expected_examples)==len(set(expected_examples)) and len(expected_examples)>=47
            assert {"NuDat3_E2plus_first.csv","JYFLTRAP_2021_2026_scope.csv","Literature_E2plus_NuDat3_78Ni_2019.csv"}<=set(expected_examples)
            page.wait_for_function("""expected=>{const s=document.querySelector('[name=nc-mine-example]');
              if(!s||s.disabled)return false;
              const values=[...s.options].map(o=>o.value);
              return values.filter(v=>v==='').length===1
                && JSON.stringify(values.filter(Boolean).sort())===JSON.stringify([...expected].sort());
            }""",arg=expected_examples,timeout=60000)
            print("PASS exact nuclear-coordinate catalogue: "+str(len(expected_examples))+" datasets + placeholder",flush=True)
            studio=chart.locator("[data-nc-studio]")
            was_open=studio.evaluate("(e)=>e.open")
            if not was_open:
                studio.locator("summary").first.click()
            page.wait_for_function("""expected=>{const h=document.querySelector('[data-nc-studio]');
                const s=h?.querySelector('[data-studio=source]');
                if(!s||h.dataset.studioExamples!=='ready')return false;
                const actual=[...s.options].map(o=>o.value).filter(v=>v.startsWith('example:')).map(v=>v.slice(8));
                return JSON.stringify(actual.sort())===JSON.stringify([...expected].sort());
            }""",arg=all_examples,timeout=60000)
            if not was_open:
                studio.locator("summary").first.click()
            print("PASS complete Studio catalogue: "+str(len(all_examples))+" datasets; generic examples remain available",flush=True)
            assert quantity.is_disabled() and manual_file.is_disabled()
            chooser.select_option("JYFLTRAP_2021_2026_scope.csv")
            page.wait_for_function("()=>{const s=document.querySelector('.nc-mine-status');return s.dataset.mineReady==='true'&&s.dataset.mineRows==='133'&&s.dataset.mineState==='coordinate'}",timeout=60000)
            assert "JYFLTRAP 2021" in chart.locator(".nc-fcount").inner_text()
            assert "Reported long-lived state / isomer resolved" in chart.locator(".nc-legend").inner_text()
            chooser.select_option("NuDat3_E2plus_first.csv")
            page.wait_for_function("()=>{const s=document.querySelector('.nc-mine-status');return s.dataset.mineReady==='true'&&s.dataset.mineRows==='666'}",timeout=60000)
            assert quantity.locator("option:checked").inner_text()==chooser.locator("option:checked").inner_text()
            assert chart.locator("[name=nc-mine-custom-unit]").input_value()=="keV"
            assert chart.locator("[name=nc-mine-scale]").input_value()=="log"
            show_sigma=chart.locator("[name=nc-mine-show-uncertainty]")
            notation=chart.locator("[name=nc-mine-uncertainty-notation]")
            assert show_sigma.is_checked() and notation.input_value()=="parentheses"
            example_raw=chart.locator("[name=nc-mine-text]").input_value()
            show_sigma.uncheck()
            assert notation.is_disabled() and status.get_attribute("data-mine-uncertainty-visible")=="false"
            assert status.get_attribute("data-mine-rows")=="666"
            assert chart.locator("[name=nc-mine-text]").input_value()==example_raw
            show_sigma.check()
            notation.select_option("plusminus")
            assert status.get_attribute("data-mine-uncertainty-notation")=="plusminus"
            notation.select_option("parentheses")
            print("PASS example uncertainty display independent of imported values",flush=True)
            colour_footer=chart.locator(".nc-fcount")
            assert colour_footer.is_visible()
            assert colour_footer.evaluate("(e)=>!!(e.parentElement.querySelector('.nc-canvas').compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)")
            assert colour_footer.get_attribute("data-colour-quantity")=="mine"
            assert 0<int(colour_footer.get_attribute("data-colour-available"))<=666
            assert chooser.locator("option:checked").inner_text() in colour_footer.inner_text()
            chooser.select_option("JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv")
            page.wait_for_function("()=>{const s=document.querySelector('.nc-mine-status');return s.dataset.mineAllRows==='4'&&s.dataset.mineRows==='3'}",timeout=60000)
            assert quantity.locator("option:checked").inner_text()==chooser.locator("option:checked").inner_text()
            chart.locator("[name=nc-mine-state]").select_option("m")
            assert status.get_attribute("data-mine-rows")=="1"
            assert status.get_attribute("data-mine-state")=="m"
            assert colour_footer.get_attribute("data-colour-available")=="1"
            assert chart.locator("[data-nc=mine-append]").is_disabled()
            raw=chart.locator("[name=nc-mine-text]").input_value()
            toggle.uncheck()
            assert chooser.is_disabled() and quantity.is_enabled() and manual_file.is_enabled()
            assert chart.locator("[name=nc-mine-text]").input_value()==raw
            assert status.get_attribute("data-mine-all-rows")=="4"
            overflow=chart.locator(".nc-mine").evaluate("(e)=>({width:e.clientWidth,scroll:e.scrollWidth,offenders:[...e.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>e.getBoundingClientRect().right+2&&n.getBoundingClientRect().width>0).slice(0,12).map(n=>n.tagName+' '+(n.name||n.className||''))})")
            assert overflow["scroll"]<=overflow["width"]+2,overflow
            print("PASS opt-in NuDat selector, synced quantity/unit, state switch, and manual editing",flush=True)
            # Three actual save/clear/file-upload/restore cycles in each portable format.
            text_area=chart.locator("[name=nc-mine-text]")
            clear=chart.locator("[data-nc=mine-clear]")
            mine_series=chart.locator("[data-series=mine]")
            expected_raw=text_area.input_value()
            expected_label=chart.locator("[name=nc-mine-label]").input_value()
            expected_ref=chart.locator("[name=nc-mine-reference]").input_value()
            mine_series.evaluate("(e)=>{e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}))}")
            for fmt,button_name in [("csv","mine-save"),("txt","mine-save-txt")]:
                for iteration in range(3):
                    saved=get_download(page,chart.locator("[data-nc="+button_name+"]"),temp,"mine-"+fmt+"-"+str(iteration),"."+fmt)
                    with saved.open(encoding="utf-8-sig",newline="") as stream:
                        table=list(csv.reader(stream,delimiter="," if fmt=="csv" else "\t"))
                    assert table[0]==["typed_data_section","key","value"]
                    options={row[1]:row[2] for row in table if row[0]=="option"}
                    assert options["state"]=="m" and options["customUnit"]=="keV" and options["scale"]=="linear",options
                    assert options["label"]==expected_label and options["reference"]==expected_ref
                    assert ["series","mine","false"] in table
                    assert next(row[2] for row in table if row[:2]==["data","text"])==expected_raw
                    clear.click()
                    assert status.get_attribute("data-mine-ready") is None
                    assert text_area.input_value()==""
                    manual_file.set_input_files(str(saved))
                    page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
                    assert text_area.input_value()==expected_raw
                    assert status.get_attribute("data-mine-state")=="m" and status.get_attribute("data-mine-rows")=="1"
                    assert status.get_attribute("data-mine-all-rows")=="4"
                    assert not mine_series.is_checked()
                    assert chart.locator("[name=nc-mine-label]").input_value()==expected_label
                    assert chart.locator("[name=nc-mine-reference]").input_value()==expected_ref
            print("PASS six browser session save/clear/reload cycles, state, labels, units and selected series",flush=True)
            # Edit without applying: reject stale save rather than pair new bytes with old plot.
            text_area.fill("Z,N,value,unit\n50,50,123,keV")
            chart.locator("[data-nc=mine-save]").click()
            assert status.get_attribute("data-mine-ready") is None
            chart.locator("[data-nc=mine-apply]").click()
            page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
            assert status.get_attribute("data-mine-rows")=="1"
            print("PASS edited source requires Apply before saving",flush=True)
            # Native file input, not a parser shortcut, for all supported formats.
            source_csv="Z,N,A,state,value,sigma,unit\n47,49,96,g,-64656.69,0.95,keV\n47,49,96,m,-64541.7,0,keV\n47,50,97,g,-70935.3,,keV"
            source_txt="Z N A state value sigma unit\n47 49 96 g -64656.69 0.95 keV\n47 49 96 m -64541.7 0 keV\n47 50 97 g -70935.3 NaN keV"
            source_json=json.dumps([dict(Z=47,N=49,A=96,state="g",value=-64656.69,sigma=.95,unit="keV"),dict(Z=47,N=49,A=96,state="m",value=-64541.7,sigma=0,unit="keV"),dict(Z=47,N=50,A=97,state="g",value=-70935.3,sigma=None,unit="keV")])
            for ext,raw_input in [("csv",source_csv),("tsv",source_csv.replace(",","\t")),("txt",source_txt),("json",source_json)]:
                clear.click()
                source_path=temp/("manual."+ext);source_path.write_text(raw_input,encoding="utf-8")
                manual_file.set_input_files(str(source_path))
                page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
                assert status.get_attribute("data-mine-all-rows")=="3",ext
                assert status.get_attribute("data-mine-rows")=="2",ext
                assert chart.locator("[name=nc-mine-custom-unit]").input_value()=="keV",ext
                chart.locator("[name=nc-mine-state]").select_option("m")
                assert status.get_attribute("data-mine-rows")=="1",ext
            print("PASS browser file loading: CSV, TSV, TXT and legacy JSON",flush=True)
            # Inline uncertainty and a long physical unit use the same numeric data.
            clear.click()
            text_area.fill("Z,N,value\n47,49,0.284(12)\n47,50,0.300 ± 0.020")
            chart.locator("[name=nc-mine-quantity]").select_option("custom")
            chart.locator("[name=nc-mine-custom-unit]").fill("fraction per fission")
            chart.locator("[data-nc=mine-apply]").click()
            page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
            chart.locator("[name=nc-search]").fill("96Ag")
            chart.locator("[data-nc=search-zoom]").click()
            own=chart.locator(".nc-card .nc-imported-records")
            assert "0.284(12) fraction per fission" in own.inner_text()
            assert "fraction per fission" in chart.locator(".nc-mine-unit-legend").inner_text()
            notation.select_option("plusminus")
            assert "0.284 ± 0.012 fraction per fission" in own.inner_text()
            show_sigma.uncheck()
            assert "0.284 fraction per fission" in own.inner_text()
            assert "0.012" not in own.inner_text()
            show_sigma.check()
            notation.select_option("parentheses")
            assert "0.284(12) fraction per fission" in own.inner_text()
            print("PASS inline uncertainty, mobile popup, display checkbox and long legend unit",flush=True)
            assert chart.locator(".nc-mine").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")

            assert not errors,errors
            browser.close()
            print("PASS real browser: line controls, colorbar on/off, chart and chain PNG/PDF/CSV, style files, mobile search, supported video",flush=True)
    finally:
        pass
