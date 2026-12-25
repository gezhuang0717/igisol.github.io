#!/usr/bin/env python3
"""Real browser acceptance of the shared 3D Studio, on a built tree or deployed site."""
import argparse, csv, io, json, mimetypes, tempfile, zipfile, time, os
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

def check_scientific_menu(page, scientific):
    # The base catalogue, the 23 paper views and the 23 regional views are loaded together.
    ids=[p["id"] for p in scientific]+["paper_view_"+str(j) for j in range(1,24)]
    ids+=["region_e2_"+str(j) for j in (8,14,16,20,28,32,34,40,50,56,60,64,70,82,88,90,92,100,104,108,116,126,152)]
    page.wait_for_function("(n)=>document.querySelector('[data-studio=scientificExample]').options.length===n",arg=len(ids)+1,timeout=60000)
    actual=page.locator("[data-studio=scientificExample] option").evaluate_all("opts=>opts.map(o=>o.value)")
    assert sorted(actual)==sorted([""]+ids),set(ids).symmetric_difference(actual)
    assert page.locator("[data-shell-oes] select").count()==2
    assert page.locator("[data-studio-action=paired-mass-replot]").count()==1

parser=argparse.ArgumentParser()
mode=parser.add_mutually_exclusive_group(required=True)
mode.add_argument("--built",type=Path)
mode.add_argument("--live",action="store_true")
parser.add_argument("--base-url",required=True)
parser.add_argument("--browser-executable",type=Path,help="Use a specified Chromium executable; default is Playwright Chromium")
parser.add_argument("--browser",choices=("chromium","webkit"),default="chromium")
parser.add_argument("--actions-only",action="store_true",help="Run the ten independent verified-action sequences only")
args=parser.parse_args()
if args.browser_executable and args.browser!="chromium":parser.error("--browser-executable is only supported for Chromium")
base=args.base_url.rstrip("/")+"/"
origin=urlsplit(base)
prefix=origin.path.rstrip("/")+"/"
fixture="Z,N,value,sigma,w,second\n50,66,-2,0.1,1,1\n50,66,2,0.2,3,2\n51,67,4,0.3,-1,\n"

def serve(route):
    u=urlsplit(route.request.url)
    if (u.scheme,u.netloc)!=(origin.scheme,origin.netloc) or not u.path.startswith(prefix):
        route.abort();return
    root=args.built.resolve()
    p=(root/unquote(u.path[len(prefix):])).resolve()
    if not p.is_relative_to(root):
        route.fulfill(status=403,body="Outside tree");return
    if p.is_dir():p=p/"index.html"
    if not p.is_file():route.fulfill(status=404,body="Missing "+str(p.name));return
    route.fulfill(status=200,path=str(p),content_type=mimetypes.guess_type(str(p))[0] or "application/octet-stream")

def diagnostics(page):
    return page.evaluate("""()=>{
      const h=document.querySelector('[data-nc-studio]'),r=document.querySelector('[data-nuclide-chart]');
      return {url:location.href,open:h?.open,studio:h?{...h.dataset}:null,chart:r?.dataset.chartReady,chartError:r?.dataset.chartError,
              core:!!window.ZGNuclear3DCore,renderer:!!window.ZGNuclear3DRender,adapter:!!r?.zgNuclearStudio,
              source:h?.querySelector('[data-studio=source]')?.value,status:h?.querySelector('.ns-status')?.textContent,
              scripts:[...document.scripts].filter(x=>/nuclear-3d/.test(x.src)).map(x=>x.src)};
    }""")

def ready(page, count=None, panels=None, *, source=None, mode=None, plane=None, after=None, timeout=120):
    """Poll the actual DOM over the Playwright protocol, independent of RAF scheduling.
    Fail explicitly on an error, and require a fresh revision when an action changes data.
    """
    deadline=time.monotonic()+timeout
    last={}
    while time.monotonic()<deadline:
        last=diagnostics(page)
        data=last.get("studio") or {}
        if data.get("studioState")=="error":
            raise AssertionError(last)
        if (data.get("studioState")=="ready"
            and int(data.get("studioPoints") or 0)>0
            and int(data.get("studioRendered") or 0)>0
            and int(data.get("studioPanels") or 0)>0
            and (count is None or int(data.get("studioPoints") or 0)==count)
            and (panels is None or int(data.get("studioPanels") or 0)==panels)
            and (source is None or last.get("source")==source)
            and (mode is None or data.get("studioMode")==mode)
            and (plane is None or data.get("studioPlane")==plane)
            and (after is None or int(data.get("studioRevision") or 0)>after)):
            return last
        time.sleep(.15)
    print("STUDIO WAIT DIAGNOSTICS",json.dumps(last,ensure_ascii=False),flush=True)
    raise AssertionError("Studio DOM did not satisfy requested state: "+repr((count,panels,source,mode,plane,after)))

def revision(studio):
    return int(studio.get_attribute("data-studio-revision") or 0)

def receipt(page, action):
    with page.expect_download(timeout=60000) as ev:action.click()
    d=ev.value
    assert d.failure() is None
    return Path(d.path()).read_bytes()

def wait_for_chart(page, errors):
    try:
        page.wait_for_function("""()=>{const r=document.querySelector('[data-nuclide-chart]');
          return r?.dataset.chartReady==='true'||!!r?.dataset.chartError}""",timeout=120000)
        assert diagnostics(page)["chart"]=="true"
    except Exception:
        print("Chart initialization failure", diagnostics(page), list(errors)[-10:], flush=True)
        raise

def run_reference_audit(browser):
    context=browser.new_context(viewport={"width":1200,"height":920},accept_downloads=True,service_workers="block")
    if args.built:context.route("**/*",serve)
    page=context.new_page();errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    try:
        page.goto(base+"lab/",wait_until="domcontentloaded",timeout=90000)
        wait_for_chart(page,errors)
        studio=page.locator("[data-nc-studio]")
        if not studio.evaluate("(e)=>e.open"):studio.locator("summary").first.click()
        ready(page,source="ame")
        def reveal(selector):
            q=studio.locator(selector);q.evaluate("(e)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true}")
            return q
        loc=lambda n:reveal("[data-studio="+n+"]")
        action=lambda n:reveal("[data-studio-action="+n+"]")
        raw="Z,N,A,nuclide,state,quantity,value,sigma,unit,source_kind\n50,70,120,120Sn,g,s2n,12000,20,keV,hypothetical\n50,72,122,122Sn,g,s2n,11000,30,keV,hypothetical\n"
        loc("local-text").fill(raw);old=revision(studio);action("apply-local").click()
        ready(page,2,source="local",after=old)
        for k,val in [("x","c1"),("y","c0"),("z","c6")]:
            if loc(k).input_value()!=val:
                old=revision(studio);loc(k).select_option(val);ready(page,2,source="local",after=old)
        loc("mode").select_option("scatter");loc("plane").select_option("3d")
        ready(page,2,source="local",mode="scatter",plane="3d")
        original=receipt(page,action("csv"))
        ref=reveal("[data-reference-check=ame]");old=revision(studio);ref.check()
        ready(page,2,source="local",after=old)
        canvas=studio.locator("[data-studio-canvas='0']")
        page.wait_for_function("()=>JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.referenceLayers||'[]').some(x=>x.id==='ame'&&x.points>0&&x.colour==='#9ca3af')",timeout=60000)
        assert receipt(page,action("csv"))==original
        data=receipt(page,action("reference-download-csv"))
        refs=list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"))))
        assert refs and all(r["reference_layer"]=="ame" and r["z_unit"]=="keV" for r in refs)
        page.wait_for_function("document.querySelector('[data-reference-check=\"model:frdm2012\"]')!==null",timeout=60000)
        frdm=reveal('[data-reference-check="model:frdm2012"]');old=revision(studio);frdm.check()
        ready(page,2,source="local",after=old)
        page.wait_for_function("()=>{const a=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.referenceLayers||'[]');return a.some(x=>x.id==='ame'&&x.points>0)&&a.some(x=>x.id==='model:frdm2012'&&x.points>0)}",timeout=60000)
        assert receipt(page,action("csv"))==original
        evidence=Path(os.environ.get("STUDIO_EVIDENCE_DIR","studio-ui-evidence"));evidence.mkdir(parents=True,exist_ok=True)
        canvas.screenshot(path=str(evidence/("reference-layers-"+args.browser+".png")))
        old=revision(studio);frdm.uncheck();ready(page,2,source="local",after=old)
        old=revision(studio);ref.uncheck();ready(page,2,source="local",after=old)
        assert json.loads(canvas.get_attribute("data-reference-layers"))==[]
        assert receipt(page,action("csv"))==original
        action("open-mass-editor").click()
        fields=studio.locator("[data-mass-row-editor]");fields.evaluate("(e)=>e.open=true")
        # Commit text entry and stabilize the scroll target before the genuine pointer click.
        # Verify the handler receipt AND exact scientific draft; do not retry failed actions.
        for key,value in (("Z","50"),("N","50"),("value","-57247.859"),("sigma","32")):
            field=fields.locator("[data-mass-row-field="+key+"]")
            field.fill(value)
            assert field.input_value()==value
        fields.locator("[data-mass-row-field=sigma]").press("Tab")
        mass_button=action("upsert-mass-row")
        mass_button.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
        mass_button.scroll_into_view_if_needed()
        before_count=int(mass_button.get_attribute("data-studio-action-count") or 0)
        mass_button.click()
        mass_receipt=fields.locator("[data-mass-row-receipt]")
        try:
            page.wait_for_function("(n)=>Number(document.querySelector('[data-studio-action=upsert-mass-row]').dataset.studioActionCount||0)>n",arg=before_count,timeout=10000)
            assert mass_button.get_attribute("data-studio-action-state")=="returned"
            assert mass_receipt.get_attribute("data-state")=="saved"
            draft=list(csv.DictReader(io.StringIO(loc("mass-input-text").input_value())))
            assert len(draft)==1 and {k:draft[0][k] for k in ("Z","N","A","nuclide","state","quantity","value","sigma","unit","input_kind")}=={"Z":"50","N":"50","A":"100","nuclide":"100Sn","state":"g","quantity":"me","value":"-57247.859","sigma":"32","unit":"keV","input_kind":"hypothetical"}
            assert receipt(page,action("csv"))==original
        except Exception:
            print("MASS ROW FAILURE DIAGNOSTICS",json.dumps({"action_count":mass_button.get_attribute("data-studio-action-count"),"handler":mass_button.get_attribute("data-studio-action-state"),"error":studio.get_attribute("data-studio-action-error"),"receipt":mass_receipt.text_content(),"draft":loc("mass-input-text").input_value(),"fields":fields.locator("input,select").evaluate_all("(a)=>a.map(e=>[e.dataset.massRowField,e.value])")},ensure_ascii=False),flush=True)
            raise
        # The keyboard path is independent of pointer activation and updates, never duplicates.
        sigma=fields.locator("[data-mass-row-field=sigma]")
        sigma.fill("35");sigma.press("Enter")
        assert mass_receipt.get_attribute("data-state")=="saved"
        draft=list(csv.DictReader(io.StringIO(loc("mass-input-text").input_value())))
        assert len(draft)==1 and draft[0]["sigma"]=="35"
        assert receipt(page,action("csv"))==original
        assert not errors,errors
        print("PASS R13.3 reference checkboxes, simultaneous AME/model geometry, unchanged primary CSV, separate reference CSV, mass row draft",args.browser,flush=True)
    finally:context.close()

with sync_playwright() as pw:
    browser=getattr(pw,args.browser).launch(**({"executable_path":str(args.browser_executable)} if args.browser_executable else {}))
    run_reference_audit(browser)
    from nuclear_3d_action_browser import run_action_audit
    run_action_audit(browser, base, serve if args.built else None, ready, browser_name=args.browser)
    if args.actions_only:
        browser.close()
        raise SystemExit(0)
    for path,width in [("lab/",1200),("zh-hans/lab/",390),("CoN_PT/",850)]:
        context=browser.new_context(viewport={"width":width,"height":920},has_touch=width<500,accept_downloads=True,service_workers="block")
        if args.built:context.route("**/*",serve)
        page=context.new_page();errors=[]
        page.on("pageerror",lambda e:(errors.append(str(e)),print('STUDIO PAGEERROR',str(e),flush=True)))
        page.on('console',lambda msg:print('STUDIO CONSOLE',msg.text,flush=True) if msg.type=='error' and 'Studio' in msg.text else None)
        page.on('requestfailed',lambda req:print('STUDIO REQUEST FAILED',req.url,req.failure,flush=True) if 'nuclear-3d' in req.url else None)
        try:
            page.goto(base+path,wait_until="domcontentloaded",timeout=90000)
            wait_for_chart(page,errors)
            root=page.locator("[data-nuclide-chart]")
            studio=root.locator("[data-nc-studio]")
            assert studio.count()==1
            assert root.get_attribute("data-uncertainty-notation")=="parentheses"
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.massDisplayPrecision==='official-rounded'",timeout=90000)
            assert root.locator("[data-nc-precision-toggle]").first.is_checked()
            if not studio.evaluate('(e)=>e.open'):studio.locator('summary').first.click()
            page.wait_for_function("document.querySelector('[data-nc-studio]')?.dataset.studioMounted==='true' || document.querySelector('[data-nc-studio]')?.dataset.studioState==='error'",timeout=30000)
            assert studio.get_attribute('data-studio-mounted')=='true',diagnostics(page)
            assert studio.evaluate('(e)=>e.open'),diagnostics(page)
            ready(page,source="ame")
            print('PASS Studio initial source',path,json.dumps(diagnostics(page),ensure_ascii=False),flush=True)
            assert studio.locator("[data-studio=notation]").input_value()=="parentheses"
            assert studio.locator("[data-studio=showSigma]").is_checked()
            assert studio.locator("[data-studio=source]").input_value()=="ame"
            assert studio.locator("[data-studio=scientificExample]").input_value()==""
            assert studio.locator("[data-studio=examplePreset]").input_value()==""
            assert int(studio.get_attribute("data-studio-points"))>1000
            # Open only the relevant disclosure when testing an advanced control.
            def reveal(selector):
                item=studio.locator(selector)
                item.evaluate("(e)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true}")
                return item
            loc=lambda n:reveal("[data-studio="+n+"]")
            action=lambda n:reveal("[data-studio-action="+n+"]")
            assert studio.locator("[data-studio-quick]").count()==1
            assert studio.locator("[data-studio-advanced]").count()==1
            assert not studio.locator("[data-studio-advanced]").evaluate("(e)=>e.open")
            assert studio.evaluate("(e)=>{const q=e.querySelector('[data-studio-quick]'),p=e.querySelector('[data-studio-panels]'),a=e.querySelector('[data-studio-advanced]');return !!(q.compareDocumentPosition(p)&4)&&!!(p.compareDocumentPosition(a)&4)}")
            assert studio.evaluate("(e)=>{const a=[...e.querySelectorAll('[data-studio]')].map(x=>x.dataset.studio);return a.length===new Set(a).size}")
            assert studio.locator("[data-studio-mode-hint]").inner_text()
            evidence=Path(os.environ.get("STUDIO_EVIDENCE_DIR","studio-ui-evidence"));evidence.mkdir(parents=True,exist_ok=True)
            stem=path.strip("/").replace("/","-")+"-"+str(width)
            studio.locator("[data-studio-quick]").screenshot(path=str(evidence/(stem+"-quick.png")))
            studio.locator("[data-studio-canvas='0']").screenshot(path=str(evidence/(stem+"-initial.png")))
            print("PASS R11.2 quick controls and plot-first arrangement",path,width,flush=True)
            # Exact AME overlays: independent wall/main/side placement without duplicate records.
            loc("ov-magic").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);loc("ov-magic").check();ready(page,source="ame",after=old)
            loc("side-xy").check();loc("wall-xz").check()
            main_canvas=studio.locator("canvas[data-studio-canvas='0']")
            side_canvas=studio.locator("canvas[data-studio-projection='0-xy']")
            page.wait_for_function("()=>Number(document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.overlayMarks)>0 && Number(document.querySelector('[data-studio-canvas=\"0\"]').dataset.wallMarks)>0",timeout=30000)
            n=int(main_canvas.get_attribute("data-points"))
            assert int(side_canvas.get_attribute("data-points"))==n
            for _ in range(3):
                loc("mark-xy").uncheck()
                page.wait_for_function("()=>document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.overlayMarks==='0'")
                assert int(main_canvas.get_attribute("data-wall-marks"))>0
                loc("mark-xy").check()
                page.wait_for_function("()=>Number(document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.overlayMarks)>0")
            # R10: separate wall switches do not alter main or other walls.
            loc("wall-xy").check();loc("wall-yz").check()
            page.wait_for_function("()=>{const d=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.wallMarksByPlane||'{}');return ['xy','xz','yz'].every(q=>d[q]>0)}",timeout=30000)
            wall_baseline=json.loads(main_canvas.get_attribute("data-wall-marks-by-plane"))
            for _ in range(3):
                for q in ["xy","xz","yz"]:
                    loc("wall-mark-"+q).uncheck()
                    page.wait_for_function("(q)=>{const d=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.wallMarksByPlane||'{}');return d[q]===0&&['xy','xz','yz'].filter(p=>p!==q).every(p=>d[p]>0)}",arg=q,timeout=30000)
                    assert int(main_canvas.get_attribute("data-points"))==n
                    loc("wall-mark-"+q).check()
                    page.wait_for_function("(want)=>{const d=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.wallMarksByPlane||'{}');return Object.keys(want).every(q=>d[q]===want[q])}",arg=wall_baseline,timeout=30000)
            loc("wall-xy").uncheck();loc("wall-yz").uncheck()
            loc("side-xy").uncheck();loc("wall-xz").uncheck()
            old=revision(studio);loc("ov-magic").uncheck();ready(page,source="ame",after=old)
            # Authenticated existing example: actual lazy catalogue load and a saved-source round trip.
            example="example:JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv"
            page.wait_for_function("(id)=>[...document.querySelector('[data-studio=source]').options].some(o=>o.value===id)",arg=example,timeout=60000)
            loc("source").select_option(example);ready(page,source=example)
            example_before=receipt(page,action("csv"))
            example_session=receipt(page,action("save-settings"))
            loc("source").select_option("ame");ready(page,source="ame")
            loc("settings-file").set_input_files({"name":"example.txt","mimeType":"text/plain","buffer":example_session})
            ready(page,source=example)
            page.wait_for_function("()=>document.querySelector('[data-nc-studio]').dataset.studioState==='ready'",polling=100)
            assert receipt(page,action("csv"))==example_before
            print("PASS Studio overlay locations and example source round trip",path,flush=True)
            loc("local-text").evaluate("(e)=>e.closest('details').open=true")
            loc("local-text").fill(fixture);old=revision(studio);action("apply-local").click()
            ready(page,3,source="local",after=old)
            for name,value in [("x","c0"),("y","c1"),("z","c2"),("weight","c4")]:
                old=revision(studio)
                if loc(name).input_value()!=value:
                    loc(name).select_option(value);ready(page,3,source="local",after=old)
                else:ready(page,3,source="local")
            loc("bins").fill("2");loc("bins").press("Tab")
            loc("mode").select_option("heat-weighted");loc("plane").select_option("xy")
            ready(page,3,mode="heat-weighted",plane="xy")
            raw=receipt(page,action("bins-csv"))
            bins=list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))
            assert sum(int(x["count"]) for x in bins)==3
            assert all(x["x_bin_mode"].startswith("integer-") and x["y_bin_mode"].startswith("integer-") for x in bins)
            assert sum(int(x["weightCount"]) for x in bins)==2
            assert abs(float(next(x for x in bins if x["count"]=="2")["weightedMean"])-1)<1e-12
            assert next(x for x in bins if x["count"]=="1")["weightedMean"]==""
            loc("mode").select_option("scatter")
            loc("plane").select_option("3d")
            for _ in range(3):
                loc("notation").select_option("parentheses")
                assert root.get_attribute("data-uncertainty-notation")=="parentheses"
                loc("showSigma").uncheck()
                assert root.get_attribute("data-uncertainty-visible")=="false"
                loc("showSigma").check();loc("notation").select_option("plusminus")
                assert root.get_attribute("data-uncertainty-notation")=="plusminus"
            before=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
            assert len(before)==3
            assert [float(row['weight_value']) for row in before]==[1,3,-1],before
            assert [row['weight_status'] for row in before]==['positive','positive','nonpositive_excluded'],before
            assert all(row['weight_column']=='w' and row['panel']=='1' for row in before),before
            assert before[0]['z_raw_value_token']=='raw:-2',before[0]
            loc("mode").select_option("hist3d")
            ready(page,3,mode="hist3d",plane="3d")
            loc("mode").select_option("scatter")
            loc("plane").select_option("yz")
            ready(page,3,mode="scatter",plane="yz")
            after=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
            assert before==after,"Plot style altered numerical data"
            loc("multi").check();loc("extra1").select_option("c5");ready(page,2,2,source="local")
            assert [int(x) for x in studio.locator("canvas[data-studio-canvas]").evaluate_all("(a)=>a.map(e=>e.dataset.points)")]==[2,2]
            loc("multi").uncheck();ready(page,3,1,source="local")
            # Three independent style/projection sweeps (one per page in this loop).
            for plot_mode in ["scatter","lines","stems","surface","wireframe","hist3d","heat-count","heat-mean","heat-weighted","heat-median","heat-min","heat-max","heat-std","heat-sum","heat-value","hist1d"]:
                loc("mode").select_option(plot_mode)
                projection="3d" if plot_mode in ["stems","surface","wireframe","hist3d"] else "xy"
                loc("plane").select_option(projection)
                ready(page,3,mode=plot_mode,plane=projection)
                assert studio.locator("canvas[data-studio-canvas]").count()==1
            loc("mode").select_option("scatter");loc("plane").select_option("yz");ready(page,3,mode="scatter",plane="yz")
            for kind in ["xlsx","svg","png","pdf"]:
                data=receipt(page,action(kind))
                if kind=="xlsx":
                    with zipfile.ZipFile(io.BytesIO(data)) as z:
                        assert z.testzip() is None
                        assert "xl/worksheets/sheet1.xml" in z.namelist()
                elif kind=="svg":assert b"<svg" in data and b"NaN" not in data
                elif kind=="png":assert data.startswith(b"\x89PNG\r\n\x1a\n")
                else:assert data.startswith(b"%PDF-")
            # R8: physical coordinate planes, signed columns, colourbar visibility and export.
            loc("binMode").select_option("unit")
            loc("mode").select_option("hist3d");loc("histMetric").select_option("weightedMean")
            ready(page,3,mode="hist3d",plane="3d")
            # R13.9: nine equal classes are now the intentional default.
            assert loc("classMethod").input_value()=="equal"
            assert loc("classCount").input_value()=="9"
            classes=list(csv.DictReader(io.StringIO(receipt(page,action("bar-csv")).decode("utf-8-sig"))))
            assert len(classes)==9 and all(r["method"]=="equal" for r in classes),classes
            assert [int(r["class_index"]) for r in classes]==list(range(9)),classes
            assert len({r["colour_hex"] for r in classes})==9,classes
            edges=[float(r["upper_bound"]) for r in classes[:-1]]
            assert all(b>a for a,b in zip(edges,edges[1:])),edges
            assert [float(r["lower_bound"]) for r in classes[1:]]==edges,classes
            # Explicitly exercise the continuous export; it is not the default.
            loc("classMethod").select_option("continuous")
            old=revision(studio);action("apply-colour-map").click()
            ready(page,3,mode="hist3d",plane="3d",after=old)
            for _ in range(3):
                loc("legend").uncheck()
                page.wait_for_function("()=>document.querySelector('[data-studio-canvas=\"0\"]').dataset.colourBarVisible==='false'",polling=100)
                assert b'<svg' in receipt(page,action("bar-svg"))
                scale_rows=list(csv.DictReader(io.StringIO(receipt(page,action("bar-csv")).decode("utf-8-sig"))))
                assert len(scale_rows)==257 and all(r["method"]=="continuous" for r in scale_rows),scale_rows
                assert float(scale_rows[0]["value"])<float(scale_rows[-1]["value"])
                assert float(scale_rows[0]["fraction"])==0 and float(scale_rows[-1]["fraction"])==1
                loc("legend").check()
                page.wait_for_function("()=>document.querySelector('[data-studio-canvas=\"0\"]').dataset.colourBarVisible==='true'",polling=100)
            old=revision(studio);action("reset-colour-map").click()
            ready(page,3,mode="hist3d",plane="3d",after=old)
            restored=list(csv.DictReader(io.StringIO(receipt(page,action("bar-csv")).decode("utf-8-sig"))))
            assert len(restored)==9 and all(r["method"]=="equal" for r in restored),restored
            signed_text=receipt(page,action("bins-csv")).decode("utf-8-sig")
            signed_reader=csv.DictReader(io.StringIO(signed_text));signed=list(signed_reader)
            assert len(signed_reader.fieldnames)==len(set(signed_reader.fieldnames)),signed_reader.fieldnames
            assert sum(int(x["count"]) for x in signed)==3
            assert len([x for x in signed if x["height"]==""])==1
            assert abs(float(next(x for x in signed if x["count"]=="2")["height"])-1)<1e-12
            loc("histMetric").select_option("mean");loc("histBase").select_option("xz")
            page.wait_for_function("()=>document.querySelector('[data-studio-canvas=\"0\"]').dataset.histMetric==='mean'",polling=100)
            bins=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert sum(int(x["count"]) for x in bins)==3
            assert all(x["base_x_column"]=="Z" and x["base_y_column"]=="value" for x in bins)
            loc("histBase").select_option("xy");loc("histMetric").select_option("value");loc("binMode").select_option("unit")
            page.wait_for_function("()=>document.querySelector('[data-studio-canvas=\"0\"]').dataset.histMetric==='value'")
            bins=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert sum(int(x["count"]) for x in bins)==3
            assert any(x["value_status"]=="multiple" and x["height"]=="" for x in bins)
            assert any(x["value_status"]=="single" and float(x["height"])==4 and float(x["height_sigma"])==.3 for x in bins)
            studio.locator("[data-studio-canvas='0']").screenshot(path=str(evidence/(stem+"-exact-columns.png")))
            loc("histMetric").select_option("count")
            action("nuclear-cells").click()
            for plane,pair in [("xy","N–Z"),("xz","N–A"),("yz","Z–A")]:
                cv=studio.locator("[data-studio-projection='0-"+plane+"']")
                page.wait_for_function("([q,pair])=>document.querySelector('[data-studio-projection=\"0-'+q+'\"]')?.dataset.coordinatePlane===pair",arg=[plane,pair],polling=100)
                assert cv.get_attribute("data-coordinate-plane")==pair
                assert cv.get_attribute("data-points")=="3"
                assert cv.get_attribute("data-equal-nuclear")=="true"
                geom=json.loads(cv.get_attribute("data-layout")); assert abs(geom['unitPixels'][0]-geom['unitPixels'][1])<1e-8
                loc("exportView").select_option(plane)
                rows=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
                assert sum(int(x["count"]) for x in rows)==3
                assert all(float(x["x_bin_width"])==1 and float(x["y_bin_width"])==1 for x in rows)
                assert all(x["base_x_column"]==pair[0] and x["base_y_column"]==pair[-1] for x in rows)
                points=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
                assert len(points)==3 and all(x["x_column"]==pair[0] and x["y_column"]==pair[-1] for x in points)
            # R10: every separate colour bar has its own persistent switch.
            for _ in range(3):
                for q in ["xy","xz","yz"]:
                    loc("bar-"+q).uncheck()
                    page.wait_for_function("(q)=>['xy','xz','yz'].every(p=>document.querySelector('[data-studio-projection=\"0-'+p+'\"]')?.dataset.colourBarVisible===String(p!==q))",arg=q,timeout=30000)
                    assert main_canvas.get_attribute("data-colour-bar-visible")=="true"
                    loc("exportView").select_option(q)
                    assert b'<svg' in receipt(page,action("bar-svg"))
                    loc("bar-"+q).check()
                    page.wait_for_function("()=>['xy','xz','yz'].every(p=>document.querySelector('[data-studio-projection=\"0-'+p+'\"]')?.dataset.colourBarVisible==='true')",timeout=30000)
            loc("bar-xz").uncheck();loc("sideLegend").uncheck()
            page.wait_for_function("()=>['xy','xz','yz'].every(p=>document.querySelector('[data-studio-projection=\"0-'+p+'\"]')?.dataset.colourBarVisible==='false')")
            loc("sideLegend").check()
            page.wait_for_function("()=>['xy','xz','yz'].every(p=>document.querySelector('[data-studio-projection=\"0-'+p+'\"]')?.dataset.colourBarVisible===String(p!=='xz'))")
            loc("bar-xz").check()
            # Mixed 2D and 3D views use their actual independent mode and export coordinates.
            loc("side-mode-xz").select_option("hist3d");loc("side-mode-yz").select_option("heat-count")
            page.wait_for_function("()=>document.querySelector('[data-studio-projection=\"0-xz\"]')?.dataset.plotMode==='hist3d'&&document.querySelector('[data-studio-projection=\"0-yz\"]')?.dataset.plotMode==='heat-count'")
            for q,pair in [("xy","N–Z"),("xz","N–A"),("yz","Z–A")]:
                loc("exportView").select_option(q)
                rows=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
                assert sum(int(x["count"]) for x in rows)==3
                assert all(x["base_x_column"]==pair[0] and x["base_y_column"]==pair[-1] for x in rows)
            action("nuclear-columns").click()
            page.wait_for_function("()=>['xy','xz','yz'].every(p=>document.querySelector('[data-studio-projection=\"0-'+p+'\"]')?.dataset.plotMode==='hist3d')")
            assert all(loc("side-mode-"+q).input_value()=="inherit" for q in ["xy","xz","yz"])
            # Independently toggle aspect without changing a single scientific row.
            for _ in range(3):
                loc("equalNuclear").uncheck()
                page.wait_for_function("()=>document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.equalNuclear==='false'",polling=100)
                loc("equalNuclear").check()
                page.wait_for_function("()=>document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.equalNuclear==='true'",polling=100)
            loc("sideMode").select_option("hist3d");loc("histMetric").select_option("mean")
            loc("exportView").select_option("xz")
            assert b'<svg' in receipt(page,action("svg"))
            loc("sideLegend").uncheck();loc("barOrientation").select_option("vertical")
            assert b'<svg' in receipt(page,action("bar-svg"))
            assert receipt(page,action("bar-png")).startswith(b"\x89PNG\r\n\x1a\n")
            loc("histMetric").select_option("count")
            loc("sideLegend").check();loc("sideBasis").select_option("axes");loc("sideMode").select_option("scatter");loc("exportView").select_option("main")
            for q in ["xy","xz","yz"]:loc("side-"+q).uncheck()
            loc("mode").select_option("scatter");loc("plane").select_option("yz");ready(page,3,mode="scatter",plane="yz")
            assert list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))==before
            print("PASS R8 integer physical projections, signed height statistics and independent colourbar exports",path,flush=True)
            # Save the new geometry/style options and verify exported physical size.
            loc("margin").fill("0.12");loc("margin").press("Tab")
            loc("binMode").select_option("unit")
            loc("side-xy").check();loc("side-xz").check();loc("wall-yz").check();loc("mark-xz").uncheck()
            loc("wallOffset").fill("0.15");loc("wallOffset").press("Tab");loc("sideBasis").select_option("nuclear");loc("sideMode").select_option("heat-count");loc("sideLegend").uncheck()
            loc("bar-xy").uncheck();loc("wall-mark-yz").uncheck();loc("side-mode-xz").select_option("hist3d")
            loc("exportView").select_option("xy");loc("template").select_option("nature-single")
            svg=receipt(page,action("svg"))
            assert b'width="89mm"' in svg and b'<text ' in svg and b'NaN' not in svg
            settings=receipt(page,action("save-settings"))
            assert b"local_table" in settings and b"binMode" in settings and b"wall-yz" in settings
            assert all(k in settings for k in [b"bar-xy",b"wall-mark-yz",b"side-mode-xz"])
            old=revision(studio);action("clear-local").click();page.wait_for_function("(old)=>{const h=document.querySelector('[data-nc-studio]');return h.dataset.studioState==='empty'&&h.querySelector('[data-studio=source]').value==='empty'&&Number(h.dataset.studioRevision)>old}",arg=old)
            loc("settings-file").set_input_files({"name":"studio-session.txt","mimeType":"text/plain","buffer":settings})
            ready(page,3,1,source="local")
            # Restoring the source is not equivalent to restoring the saved controls.
            page.wait_for_function("document.querySelector('[data-nc-studio] [data-studio=weight]').value==='c4'",polling=100,timeout=30000)
            ready(page,3,1,source="local")
            assert loc("source").input_value()=="local"
            assert loc("weight").input_value()=="c4"
            assert loc("margin").input_value()=="0.12" and loc("binMode").input_value()=="unit"
            assert loc("side-xy").is_checked() and loc("side-xz").is_checked() and loc("wall-yz").is_checked()
            assert not loc("mark-xz").is_checked() and loc("exportView").input_value()=="xy"
            assert loc("template").input_value()=="nature-single" and loc("equalNuclear").is_checked()
            assert not loc("bar-xy").is_checked() and not loc("wall-mark-yz").is_checked()
            assert loc("side-mode-xz").input_value()=="hist3d" and loc("bar-xz").is_checked()
            assert loc("wallOffset").input_value()=="0.15" and loc("sideBasis").input_value()=="nuclear" and loc("sideMode").input_value()=="heat-count" and not loc("sideLegend").is_checked()
            assert b'width="89mm"' in receipt(page,action("svg"))
            # The input is a real editable element; test keyboard focus, letter mapping and on-screen buttons.
            action("keyboard").click();assert loc("shortcut-input").evaluate("(e)=>document.activeElement===e")
            loc("shortcut-input").fill("x");ready(page,3,plane="xy")
            action("key-3d").click();ready(page,3,plane="3d")
            if width<500:
                m=studio.locator("canvas[data-studio-canvas='0']");m.scroll_into_view_if_needed()
                m.tap(position={"x":35,"y":50});m.tap(position={"x":35,"y":50})
                assert loc("shortcut-input").is_visible()
            action("keyboard-close").click()
            def open_plot_keyboard(kind):
                bar=root.locator("[data-mobile-shortcuts="+kind+"]")
                button=bar.locator("[data-shortcut=keyboard]")
                assert bar.count()==1 and button.count()==1
                plot=root.locator("canvas.nc-canvas" if kind=="chart" else "canvas.nc-plot:not(.nc-residual)")
                # Navigate normally to the relevant plot. Never force a click or unhide a control.
                plot.evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
                try:
                    button.wait_for(state="visible",timeout=10000)
                    assert bar.get_attribute("data-shortcut-placement")=="plot"
                    button.click()
                except Exception:
                    print("SHORTCUT VISIBILITY DIAGNOSTICS",kind,json.dumps(button.evaluate("""e=>{
                      const a=[];for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p),r=p.getBoundingClientRect();a.push({tag:p.tagName,id:p.id,cls:String(p.className),hidden:p.hidden,open:p.tagName==='DETAILS'?p.open:null,display:s.display,visibility:s.visibility,contentVisibility:s.contentVisibility,width:r.width,height:r.height});}return a;
                    }"""),ensure_ascii=False),flush=True)
                    raise
            open_plot_keyboard("chart")
            field=root.locator("[data-shortcut-input=chart]")
            assert field.evaluate("(e)=>document.activeElement===e")
            magic=root.locator("[data-opt=magic]");prior=magic.is_checked();field.fill("m");assert magic.is_checked()!=prior
            field.fill("m");assert magic.is_checked()==prior
            root.locator("[data-mobile-shortcuts=chart] [data-shortcut=close]").click()
            open_plot_keyboard("chain")
            chain_field=root.locator("[data-shortcut-input=chain]");err=root.locator("[name=nc-err]")
            prior=err.is_checked();chain_field.fill("e");assert err.is_checked()!=prior
            chain_field.fill("e");assert err.is_checked()==prior
            root.locator("[data-mobile-shortcuts=chain] [data-shortcut=close]").click()
            # Disable extra panels for the subsequent existing coordinate-gate stress test.
            loc("side-xy").uncheck();loc("side-xz").uncheck();loc("wall-yz").uncheck();loc("sideBasis").select_option("axes");loc("sideMode").select_option("scatter");loc("sideLegend").check();loc("exportView").select_option("main")
            loc("bar-xy").check();loc("wall-mark-yz").check();loc("side-mode-xz").select_option("inherit")
            print("PASS Studio saved figure options, independent per-plane controls, publication SVG and touch/keyboard controls",path,flush=True)
            # Overall coordinate gate: exact inclusive selection, three reversible cycles.
            if path=="CoN_PT/" and not root.locator(".nc-more").evaluate("e=>e.open"):
                root.locator(".nc-more > summary").click()
            gate=root.locator("[name=nc-nz-gate]")
            canvas=root.locator("canvas.nc-canvas")
            assert not gate.is_checked()
            def chart_rows():
                return list(csv.DictReader(io.StringIO(receipt(page,root.locator("[data-nc=csv]")).decode("utf-8-sig"))))
            def set_gate(n0,n1,z0,z1):
                gate.check()
                for name,val in zip(("nmin","nmax","zmin","zmax"),(n0,n1,z0,z1)):
                    root.locator("[name=nc-gate-"+name+"]").fill(str(val))
                root.locator("[data-nc-gate-apply]").click()
                expect={"enabled":True,"nMin":n0,"nMax":n1,"zMin":z0,"zMax":z1}
                assert json.loads(root.get_attribute("data-nz-gate"))==expect
            original=chart_rows()
            assert len(original)>1000
            reference=next(x for x in original if x["Z"]=="50" and x["N"]=="66")
            for _ in range(3):
                old=revision(studio)
                set_gate(66,66,50,50)
                ready(page,2,source="local",after=old)
                only=chart_rows()
                assert len(only)==1 and (only[0]["Z"],only[0]["N"])==("50","66")
                for k in ("ME_keV","dME_keV","Sn_MeV","S2n_MeV","Sp_MeV","S2p_MeV"):
                    assert only[0][k]==reference[k],(k,only[0][k],reference[k])
                assert only[0]["nz_gate_enabled"].lower()=="true"
                root.locator("[name=nc-gate-nmin]").fill("67")
                root.locator("[data-nc-gate-apply]").click()
                assert root.locator("[data-nc-nz-status]").get_attribute("data-state")=="invalid"
                assert json.loads(root.get_attribute("data-nz-gate"))["nMin"]==66
                root.locator("[name=nc-gate-nmin]").fill("66")
                root.locator("[data-nc-gate-apply]").click()
                old=revision(studio);gate.uncheck();ready(page,3,source="local",after=old)
                assert json.loads(root.get_attribute("data-nz-gate"))["enabled"] is False
            assert chart_rows()==original,"Gate altered full ungated export"
            # Imported custom data includes a genuine numerical zero, negative number and an
            # explicitly synthetic unlisted coordinate. Never treat these as evaluated masses.
            ta=root.locator("[name=nc-mine-text]")
            ta.evaluate("(e)=>e.closest('details').open=true")
            ta.fill("Z,N,value\\n50,66,0\\n50,67,-1\\n130,260,7\\n".replace("\\n","\n"))
            root.locator("[name=nc-mine-quantity]").select_option("custom")
            root.locator("[name=nc-mine-custom-unit]").fill("counts")
            root.locator("[data-nc=mine-apply]").click()
            assert root.locator("[name=nc-colour]").input_value()=="mine",root.locator(".nc-mine-status").inner_text()
            bg=root.locator("[name=nc-mass-background]")
            missing=root.locator("[name=nc-missing-boxes]")
            master=root.locator("[name=nc-drip-master]")
            sn=root.locator("[data-drip=sn]")
            assert bg.is_checked() and missing.is_checked() and master.is_checked()
            set_gate(66,68,50,50)
            assert int(canvas.get_attribute("data-visible-imported"))==2
            assert int(canvas.get_attribute("data-visible-background"))>=1
            gated_data=chart_rows()
            for _ in range(3):
                bg.uncheck()
                assert int(canvas.get_attribute("data-visible-background"))==0
                assert int(canvas.get_attribute("data-visible-imported"))==2
                bg.check();missing.uncheck()
                assert int(canvas.get_attribute("data-visible-background"))==0
                assert int(canvas.get_attribute("data-visible-imported"))==2
                missing.check()
                assert int(canvas.get_attribute("data-visible-background"))>=1
                sn.check();master.uncheck()
                assert sn.is_checked() and canvas.get_attribute("data-rendered-drips")==""
                master.check()
                assert sn.is_checked() and "sn" in canvas.get_attribute("data-selected-drips").split(",")
            assert chart_rows()==gated_data,"Visual layer options altered science export"
            # Independent source selection: measured background coverage can change;
            # imported coordinates and their values must not change.
            root.locator("[name=nc-model]").select_option("frdm2012")
            page.wait_for_function("document.querySelector('canvas.nc-canvas').dataset.renderedMassSource==='frdm2012'",polling=100,timeout=120000)
            assert int(canvas.get_attribute("data-visible-imported"))==2
            root.locator("[name=nc-model]").select_option("ame")
            page.wait_for_function("document.querySelector('canvas.nc-canvas').dataset.renderedMassSource==='ame'",polling=100,timeout=30000)
            set_gate(259,260,130,130)
            lattice=root.locator("[name=nc-empty-lattice]")
            lattice.check()
            assert int(canvas.get_attribute("data-visible-imported-only"))==1
            assert int(canvas.get_attribute("data-visible-empty-lattice"))==1
            bg.uncheck();missing.uncheck()
            outside=chart_rows()
            assert len(outside)==1 and outside[0]["chart_layer"]=="imported_only"
            assert outside[0]["ME_keV"]=="" and outside[0]["mass_evaluation"]==""
            assert float(outside[0]["imported_value"])==7
            assert int(canvas.get_attribute("data-visible-imported"))==1
            lattice.uncheck();assert int(canvas.get_attribute("data-visible-empty-lattice"))==0
            bg.check();missing.check()
            gate.uncheck()
            root.locator("[data-nc=mine-clear]").click()
            assert not gate.is_checked()
            print("PASS N/Z gate, three background/drip cycles, invariant exports and unlisted lattice",path,flush=True)
            # R11: actual page rendering, scientific example defaults, larger panels,
            # exact source-cell values, independent projection camera and session.
            evdir=Path("studio-page-evidence");evdir.mkdir(exist_ok=True)
            stem=path.strip("/").replace("/","_")+"_"+str(width)
            old=revision(studio)
            reveal("[data-start-sn]").click()
            ready(page,190,source="example:AME2026_derived_d3p.csv",mode="hist3d",plane="3d",after=old)
            assert loc("histMetric").input_value()=="value"
            assert loc("sideBasis").input_value()=="nuclear"
            assert loc("sideMode").input_value()=="heat-value" and loc("sharedLegend").is_checked()
            assert [f["id"] for f in json.loads(main_canvas.get_attribute("data-composite-layers"))]==["main","xy","xz","yz"]
            main_canvas.screenshot(path=str(evdir/(stem+"_132Sn_maps.png")),animations="disabled")
            example_id="example:Literature_E2plus_NuDat3_78Ni_2019.csv"
            old=revision(studio)
            loc("examplePreset").select_option("e2region")
            action("apply-example-preset").click()
            ready(page,144,source=example_id,mode="hist3d",plane="3d",after=old)
            assert loc("histMetric").input_value()=="value"
            for k,expected in [("x","N"),("y","Z"),("z","E(2₁⁺) [keV]")]:
                assert loc(k).locator("option:checked").text_content()==expected, (k,expected,loc(k).locator("option:checked").text_content())
            rows=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            ni=next(r for r in rows if r.get("single_label")=="78Ni")
            assert float(ni["height"])==2600 and float(ni["height_sigma"])==33,ni
            assert float(ni["x_bin_width"])==float(ni["y_bin_width"])==1
            main_canvas.screenshot(path=str(evdir/(stem+"_78Ni_region.png")),animations="disabled")
            old=revision(studio)
            loc("plotHeight").fill("720");loc("plotHeight").press("Tab")
            ready(page,144,source=example_id,after=old)
            assert main_canvas.evaluate("(e)=>e.height/Math.min(2,window.devicePixelRatio||1)")>=720
            fit=json.loads(main_canvas.get_attribute("data-layout"))["fitFraction"]
            assert max(fit.values())>.999 and max(fit.values())<1.00001
            loc("sideBasis").select_option("nuclear");loc("sideMode").select_option("scatter")
            loc("sideLayout").select_option("wide");loc("side-xy").check();loc("side-xz").check();loc("side-yz").check()
            page.wait_for_function("()=>['xy','xz','yz'].every(q=>document.querySelector('[data-studio-projection=\"0-'+q+'\"]').dataset.camera)",timeout=30000)
            cv=studio.locator("[data-studio-projection='0-xy']")
            baseline_camera=json.loads(cv.get_attribute("data-camera"))
            toolbar=studio.locator("[data-view-toolbar=xy]").first
            toolbar.locator("[data-view-key='+']").click()
            page.wait_for_function("(z)=>JSON.parse(document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.camera).zoom>z",arg=baseline_camera["zoom"],timeout=30000)
            assert json.loads(studio.locator("[data-studio-projection='0-xz']").get_attribute("data-camera"))["zoom"]==1
            camera_saved=receipt(page,action("save-settings"))
            assert b"camera.xy.zoom" in camera_saved and b"plotHeight" in camera_saved
            toolbar.locator("[data-view-key='r']").click()
            page.wait_for_function("()=>JSON.parse(document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.camera).zoom===1")
            old=revision(studio);loc("settings-file").set_input_files({"name":"r11-visual.txt","mimeType":"text/plain","buffer":camera_saved})
            ready(page,144,source=example_id,after=old)
            page.wait_for_function("()=>JSON.parse(document.querySelector('[data-studio-projection=\"0-xy\"]')?.dataset.camera||'{}').zoom>1",timeout=30000)
            assert loc("plotHeight").input_value()=="720"
            toolbar.locator("[data-view-key='r']").click()
            page.wait_for_function("()=>JSON.parse(document.querySelector('[data-studio-projection=\"0-xy\"]').dataset.camera).zoom===1")
            for q in ["xy","xz","yz"]:
                studio.locator("[data-studio-projection='0-"+q+"']").screenshot(path=str(evdir/(stem+"_"+q+".png")),animations="disabled")
            # R11.3: exact 2D marker/label switches must remain independent.
            old=revision(studio)
            loc("examplePreset").select_option("e2markers");action("apply-example-preset").click()
            ready(page,144,source=example_id,mode="scatter",plane="xy",after=old)
            for q in ["xy","xz","yz"]:
                side=studio.locator("[data-studio-projection='0-"+q+"']")
                page.wait_for_function("(q)=>{const e=document.querySelector('[data-studio-projection=\"0-'+q+'\"]');return e&&+e.dataset.highlightMarks===1&&+e.dataset.magicMarks>0&&+e.dataset.pointLabels>0;}",arg=q,timeout=30000)
                side.screenshot(path=str(evdir/(stem+"_markers_"+q+".png")),animations="disabled")
            baseline_n=studio.get_attribute("data-studio-points")
            # Names, values and uncertainty have separate non-destructive switches.
            old=revision(studio);loc("labelValues").uncheck();ready(page,144,source=example_id,after=old)
            assert all(studio.locator("[data-studio-projection='0-"+q+"']").get_attribute("data-point-value-labels")=="0" for q in ["xy","xz","yz"])
            old=revision(studio);loc("labelValues").check();ready(page,144,source=example_id,after=old)
            assert all(int(studio.locator("[data-studio-projection='0-"+q+"']").get_attribute("data-point-value-labels"))>0 for q in ["xy","xz","yz"])
            old=revision(studio);loc("labelUncertainty").uncheck();ready(page,144,source=example_id,after=old)
            assert studio.get_attribute("data-studio-points")==baseline_n
            old=revision(studio);loc("labelNames").uncheck();ready(page,144,source=example_id,after=old)
            assert int(studio.locator("[data-studio-projection='0-xy']").get_attribute("data-point-value-labels"))>0
            saved_labels=receipt(page,action("save-settings"))
            assert b"labelNames" in saved_labels and b"labelUncertainty" in saved_labels
            loc("labelNames").check();old=revision(studio);loc("labelUncertainty").check();ready(page,144,source=example_id,after=old)
            old=revision(studio);loc("labels-xy").uncheck();ready(page,144,source=example_id,after=old)
            page.wait_for_function("""el => el.dataset.pointLabelsEnabled === 'false' && el.dataset.pointLabels === '0'""", arg=studio.locator("[data-studio-projection='0-xy']").element_handle(), timeout=10000)
            assert studio.locator("[data-studio-projection='0-xy']").get_attribute("data-point-labels")=="0"
            assert int(studio.locator("[data-studio-projection='0-xz']").get_attribute("data-point-labels"))>0
            old=revision(studio);loc("mark-xz").uncheck();ready(page,144,source=example_id,after=old)
            assert studio.locator("[data-studio-projection='0-xz']").get_attribute("data-magic-marks")=="0"
            assert int(studio.locator("[data-studio-projection='0-yz']").get_attribute("data-magic-marks"))>0
            assert studio.get_attribute("data-studio-points")==baseline_n
            old=revision(studio);loc("examplePreset").select_option("e2cells");action("apply-example-preset").click()
            ready(page,144,source=example_id,mode="heat-value",plane="xy",after=old)
            for q in ["xy","xz","yz"]:
                side=studio.locator("[data-studio-projection='0-"+q+"']")
                page.wait_for_function("(q)=>{const e=document.querySelector('[data-studio-projection=\"0-'+q+'\"]');return e&&+e.dataset.highlightMarks===1&&+e.dataset.magicMarks>0&&+e.dataset.pointLabels>0;}",arg=q,timeout=30000)
                side.screenshot(path=str(evdir/(stem+"_cell_labels_"+q+".png")),animations="disabled")
            print("PASS R11.3 physical plane annotations, independent switches, scatter and cell demos",path,width,flush=True)
            # R11.4: main canvas composition, real 3D walls, independent controls and vector export.
            old=revision(studio);loc("examplePreset").select_option("e2composite");action("apply-example-preset").click()
            ready(page,144,source=example_id,mode="hist3d",plane="3d",after=old)
            page.wait_for_function("()=>{const e=document.querySelector('[data-studio-canvas=\"0\"]');return e&&e.dataset.composite==='true'&&JSON.parse(e.dataset.compositeLayers||'[]').length===4;}",timeout=30000)
            frames=json.loads(main_canvas.get_attribute("data-composite-layers"));assert [f["id"] for f in frames]==["main","xy","xz","yz"]
            main_canvas.screenshot(path=str(evdir/(stem+"_composite_arranged.png")),animations="disabled")
            baseline_n=studio.get_attribute("data-studio-points")
            old=revision(studio);loc("composite-xz").uncheck();ready(page,144,source=example_id,after=old)
            assert [f["id"] for f in json.loads(main_canvas.get_attribute("data-composite-layers"))]==["main","xy","yz"]
            old=revision(studio);loc("composite-xz").check();loc("compositeLayout").select_option("free");loc("layer-dx-xy").fill("10");loc("layer-dx-xy").press("Tab");loc("layer-bg-xy").fill("0.5");loc("layer-bg-xy").press("Tab")
            page.wait_for_function("()=>{const a=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.compositeLayers||'[]');return a.length===4&&a.find(x=>x.id==='xy')?.background===0.5;}",timeout=30000)
            assert studio.get_attribute("data-studio-points")==baseline_n
            main_canvas.screenshot(path=str(evdir/(stem+"_composite_free.png")),animations="disabled")
            loc("exportView").select_option("main")
            vector=receipt(page,action("svg"))
            assert all(('data-studio-layer="'+q+'"').encode() in vector for q in ["main","xy","xz","yz"]),vector[:500]
            # Drag a visible projection and preserve the current composite viewport in SVG.
            loc("dragTarget").select_option("xy");loc("dragLayers").check()
            main_canvas.scroll_into_view_if_needed();box=main_canvas.bounding_box();assert box and box["width"]>0
            old_x=float(loc("layer-dx-xy").input_value());page.mouse.move(box["x"]+box["width"]*.5,box["y"]+min(box["height"]*.4,100));page.mouse.down();page.mouse.move(box["x"]+box["width"]*.55,box["y"]+min(box["height"]*.4,100)+10,steps=4);page.mouse.up()
            page.wait_for_function("(x)=>Number(document.querySelector(\'[data-studio=layer-dx-xy]\').value)>x",arg=old_x,timeout=30000)
            dragged_x=loc("layer-dx-xy").input_value();loc("dragLayers").uncheck();loc("sharedLegend").check()
            page.wait_for_function("()=>Object.values(JSON.parse(document.querySelector(\'[data-studio-canvas=\"0\"]\').dataset.compositeLegendOwners||\'{}\')).length===4",timeout=30000)
            assert set(json.loads(main_canvas.get_attribute("data-composite-legend-owners")).values())=={"main"}
            same_view=receipt(page,action("svg"));assert all(('data-studio-layer="'+q+'"').encode() in same_view for q in ["main","xy","xz","yz"])
            saved=receipt(page,action("save-settings"));assert b"layer-dx-xy" in saved and b"compositeLayout" in saved and b"sharedLegend" in saved
            old=revision(studio);loc("settings-file").set_input_files({"name":"r114-composite.txt","mimeType":"text/plain","buffer":saved});ready(page,144,source=example_id,after=old)
            assert loc("layer-dx-xy").input_value()==dragged_x and loc("compositeLayout").input_value()=="free" and loc("sharedLegend").is_checked()
            old=revision(studio);loc("examplePreset").select_option("e2walls");action("apply-example-preset").click();ready(page,144,source=example_id,mode="hist3d",plane="3d",after=old)
            page.wait_for_function("()=>{const a=JSON.parse(document.querySelector('[data-studio-canvas=\"0\"]').dataset.projectedPointsByPlane||'{}');return a.xy===144&&a.xz===144&&a.yz===144;}",timeout=30000)
            walls=json.loads(main_canvas.get_attribute("data-wall-positions"));assert [round(walls[q]["offset"],2) for q in ["xy","xz","yz"]]==[.05,.12,.19]
            main_canvas.screenshot(path=str(evdir/(stem+"_walls.png")),animations="disabled")
            # The geometry switch must be actionable in wall-only mode, not hidden under composite.
            assert not loc("composite").is_checked()
            assert loc("mainGeometry").is_visible() and loc("mainGeometry").is_checked()
            old=revision(studio);loc("wall-size-xy").fill("3");loc("wall-size-xy").press("Tab");loc("wall-shape-xy").select_option("square");loc("wall-front-xy").check();loc("mainGeometry").uncheck();ready(page,144,source=example_id,after=old)
            assert not loc("mainGeometry").is_checked()
            page.wait_for_function("()=>JSON.parse(document.querySelector(\'[data-studio-canvas=\"0\"]\').dataset.wallPositions||\'{}\').xy?.foreground===true",timeout=30000)
            assert json.loads(main_canvas.get_attribute("data-wall-positions"))["xy"]["markerShape"]=="square"
            assert studio.get_attribute("data-studio-points")=="144"
            main_canvas.screenshot(path=str(evdir/(stem+"_walls_only.png")),animations="disabled")
            old=revision(studio);loc("mainGeometry").check();ready(page,144,source=example_id,after=old)
            assert loc("mainGeometry").is_checked()
            print("PASS R11.4 combined one-canvas layers, controls, vector export, session and walls",path,width,flush=True)
            # R11.6: optional scientific selector, verified target values and no-op empty option.
            scientific=json.loads((Path(__file__).resolve().parents[1]/"static/data/examples/nudat3/scientific-presets.json").read_text(encoding="utf-8"))["presets"]
            check_scientific_menu(page, scientific)
            for preset in scientific[:5]+[p for p in scientific if p.get("scenario") or p.get("literature_update") or p.get("chain_layout")]:
                old=revision(studio);loc("scientificExample").select_option(preset["id"]);action("reapply-scientific").click()
                ready(page,source="example:"+preset["file"],mode=preset["mode"],plane=preset.get("chain_layout",{}).get("plane","3d"),after=old)
                page.wait_for_function("(id)=>document.querySelector('[data-nc-studio]').dataset.studioScientificExample===id && document.querySelector('[data-nc-studio]').dataset.studioScientificTarget==='1'",arg=preset["id"],timeout=60000)
                export=receipt(page,action("csv"))
                found=[r for r in csv.DictReader(io.StringIO(export.decode("utf-8-sig"))) if r["nuclide"]==preset["target"]]
                assert len(found)==1 and abs(float(found[0]["z_value"])-preset["expected"][0])<1e-7 and abs(float(found[0]["z_sigma"])-preset["expected"][1])<1e-7,(preset,found)
                if preset.get("flags"):
                    assert found[0]["z_value_extrapolated"]==str(preset["flags"][0]).lower()
                if preset.get("scenario"):
                    assert found[0]["source_kind"]=="User-defined hypothetical (not a measurement)"
                    assert found[0]["state"]==preset["scenario"]["state"]
                    assert found[0]["z_sigma_extrapolated"]=="false"
                    assert found[0]["scenario_id"]==preset["id"]
                    assert found[0]["evaluated_value_raw"]=="raw:"+str(preset["scenario"]["baseline"][0])+"#"
                    assert found[0]["evaluated_sigma_raw"]=="raw:"+str(preset["scenario"]["baseline"][1])+"#"
                    assert float(found[0]["scenario_shift_keV"])==preset["expected"][0]-preset["scenario"]["baseline"][0]
                if preset.get("literature_update"):
                    assert found[0]["state"]=="g"
                    assert found[0]["z_value_extrapolated"]=="true"
                    assert found[0]["z_sigma_extrapolated"]=="true"
                    assert found[0]["scenario_id"]==preset["id"]
                    if preset["literature_update"]["role"]=="ft_estimate":
                        assert "ft-estimated" in found[0]["source_kind"]
                        assert float(found[0]["scenario_shift_keV"])==1031
                if preset["id"]=="li11_halo":
                    assert studio.get_attribute("data-studio-panels")=="2"
                    assert not loc("common").is_checked()
                    assert loc("errorMode").input_value()=="z"
                    assert studio.locator('[data-studio-canvas="0"]').get_attribute("data-points")=="6"
                    assert studio.locator('[data-studio-canvas="1"]').get_attribute("data-points")=="5"
                    if width>=850:
                        studio.locator('[data-studio-canvas="1"]').screenshot(path=str(evdir/(stem+"_science_li11_charge_radius_panel.png")),animations="disabled")
                if width>=850:main_canvas.screenshot(path=str(evdir/(stem+"_science_"+preset["id"]+".png")),animations="disabled")
                before=studio.evaluate("(e)=>Object.fromEntries([...e.querySelectorAll('[data-studio]')].filter(x=>x.type!=='file'&&x.dataset.studio!=='scientificExample').map(x=>[x.dataset.studio,x.type==='checkbox'?x.checked:x.value]))")
                rev=revision(studio);loc("scientificExample").select_option("")
                after_settings=studio.evaluate("(e)=>Object.fromEntries([...e.querySelectorAll('[data-studio]')].filter(x=>x.type!=='file'&&x.dataset.studio!=='scientificExample').map(x=>[x.dataset.studio,x.type==='checkbox'?x.checked:x.value]))")
                assert before==after_settings and revision(studio)==rev
            print("PASS R12 scientific presets, source values and empty no-op",path,width,flush=True)
            # R12: actual built-page input editor, labels and portable session.
            old=revision(studio);loc("scientificExample").select_option("sn100_s2n");action("reapply-scientific").click()
            ready(page,source="example:AME2026_S2n_scientific_example.csv",mode="hist3d",plane="3d",after=old)
            page.wait_for_function("document.querySelector('[data-studio-example-guide]').dataset.example==='sn100_s2n'")
            action("open-input-editor").click()
            action("copy-current-input").click()
            assert "32291#" in loc("local-text").input_value()
            loc("rowValue").evaluate("(e)=>e.closest('details').open=true")
            loc("rowNuclide").fill("100Sn");loc("rowState").fill("g")
            loc("rowValue").fill("32100");loc("rowSigma").fill("32")
            loc("rowReference").fill("Browser hypothetical test; not measured")
            action("update-input-row").click()
            old=revision(studio);action("apply-local").click()
            ready(page,source="local",after=old)
            data=receipt(page,action("csv"))
            rec=[r for r in csv.DictReader(io.StringIO(data.decode("utf-8-sig"))) if r["nuclide"]=="100Sn"]
            assert len(rec)==1 and float(rec[0]["z_value"])==32100 and float(rec[0]["z_sigma"])==32
            assert rec[0]["source_kind"].startswith("User-defined hypothetical")
            # Multi-highlight and text controls must survive the self-contained session.
            loc("highlightNuclide").evaluate("(e)=>e.closest('details').open=true")
            loc("highlightNuclide").fill("100Sn[g], 102Sn[g]")
            loc("highlightNuclide").dispatch_event("change")
            loc("suppressNuclideLabels").fill("102Sn[g]");loc("suppressNuclideLabels").dispatch_event("change")
            loc("customAnnotation").fill("Browser test annotation");loc("customAnnotation").dispatch_event("change")
            portable=receipt(page,action("save-portable-session"))
            assert b"local_table" in portable and b"suppressNuclideLabels" in portable and b"32100" in portable
            old=revision(studio);loc("settings-file").set_input_files({"name":"r12-session.txt","mimeType":"text/plain","buffer":portable})
            ready(page,source="local",after=old)
            assert loc("highlightNuclide").input_value()=="100Sn[g], 102Sn[g]"
            assert loc("suppressNuclideLabels").input_value()=="102Sn[g]"
            assert loc("customAnnotation").input_value()=="Browser test annotation"
            # New mass overlay is private and independent from the measured-mass table.
            action("open-mass-editor").click();action("mass-demo-100sn").click()
            loc("massQuantity").select_option("s2n");loc("massCohort").select_option("affected")
            old=revision(studio);action("recalculate-mass-inputs").click()
            ready(page,source="local",after=old)
            massraw=loc("local-text").input_value()
            mr=list(csv.DictReader(io.StringIO(massraw)))
            a=next(x for x in mr if x["nuclide"]=="100Sn")
            b=next(x for x in mr if x["nuclide"]=="102Sn")
            assert abs(float(a["stencil_shift"])-100)<1e-6 and abs(float(b["stencil_shift"])+100)<1e-6
            assert a["delta_sigma"]=="" and a["value_raw"].endswith("#")
            assert len(mr)==2
            print("PASS R12 local observable edit, label/session recovery and AME-only mass recalculation",path,width,flush=True)
            # Generic inputs need no N/Z coordinates; every numeric column is independently selectable.
            action("open-input-editor").click()
            loc("local-text").fill("label,Energy [eV],Angle [mrad],TOF [us],TOF [us]_sigma\nA,10,-1,100,0.2\nB,20,0,110,0.3\nC,30,1,120,0.4\n")
            old=revision(studio);action("apply-local").click()
            ready(page,3,source="local",mode="scatter",plane="3d",after=old)
            numeric_axes=["c1","c2","c3","c4"]
            for name in ("x","y","z"):
                assert set(numeric_axes).issubset(set(loc(name).evaluate("(e)=>Array.from(e.options,o=>o.value)")))
            for xyz in (("c1","c2","c3"),("c3","c1","c2"),("c2","c3","c1")):
                for name,val in zip(("x","y","z"),xyz):loc(name).select_option(val)
                page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioState==='ready' && document.querySelector('[data-nc-studio]').dataset.studioPoints==='3'")
            generic_session=receipt(page,action("save-portable-session"))
            assert b"Energy [eV]" in generic_session and b"TOF [us]_sigma" in generic_session
            old=revision(studio);loc("settings-file").set_input_files({"name":"generic-session.txt","mimeType":"text/plain","buffer":generic_session})
            ready(page,3,source="local",after=old)
            assert [loc(k).input_value() for k in ("x","y","z")]==list(xyz)
            print("PASS R12 generic arbitrary axes, unknown nuclear coordinates and portable recovery",path,width,flush=True)
            # R12.7: independent colour flags, actual exported bins and full mobile legend.
            action("open-input-editor").click()
            loc("local-text").fill("Z,N,A,nuclide,height [keV],height [keV]_sigma,colour [fm],colour [fm]_sigma\n28,50,78,78Ni,-2,.1,100,2\n28,51,79,79Ni,0,0,10,1\n29,50,79,79Cu,2,.2,50,3\n29,50,79,79mCu,4,.4,70#,4\n29,52,81,81Cu,5,.3,,\n30,50,80,80Zn,6,.1,8,1#\n")
            old=revision(studio);action("apply-local").click()
            ready(page,6,source="local",after=old)
            loc("multi").uncheck();loc("measured").uncheck();loc("composite").uncheck()
            old=revision(studio)
            for name,key in (("x","c1"),("y","c0"),("z","c4"),("colour","c6")):
                loc(name).select_option(key)
            ready(page,6,source="local",after=old)
            loc("mode").select_option("hist3d");loc("plane").select_option("3d")
            loc("histMetric").select_option("mean");loc("histBase").select_option("xy")
            loc("binMode").select_option("unit");loc("histHeightScale").select_option("linear")
            loc("colourStatistic").select_option("mean");loc("classMethod").select_option("manual")
            loc("classEdges").fill("25,75");loc("classColours").fill("#112233,#445566,#778899")
            action("apply-colour-map").click()
            loc("symbolLegend").check();loc("legendFlags").check()
            loc("legendMissing").check();loc("legendQuantity").check();loc("legend").check()
            loc("exportView").select_option("main")
            cv=studio.locator("[data-studio-canvas='0']")
            page.wait_for_function("""()=>{const h=document.querySelector('[data-nc-studio]'),c=h?.querySelector('[data-studio-canvas="0"]');return h?.dataset.studioState==='ready'&&c?.dataset.histMetric==='mean'&&c.dataset.colourFlagged==='2'&&c.dataset.colourMissing==='1'&&Number(c.dataset.symbolLegendLines)>0&&c.dataset.symbolLegendDrawn===c.dataset.symbolLegendLines}""",timeout=60000)
            bins=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert any(r["colour_value"]=="60" and r["colour_sigma"]=="" and r["selected_colour_unit"]=="fm" for r in bins)
            assert any(r["height"]=="5" and r["colour_value"]=="" for r in bins)
            saved=receipt(page,action("save-portable-session"))
            assert b"legendMissing" in saved and b"legendQuantity" in saved
            loc("legend").uncheck()
            page.wait_for_function("""()=>{const c=document.querySelector('[data-studio-canvas="0"]');return c?.dataset.colourBarVisible==='false'&&Number(c.dataset.symbolLegendDrawn)>0}""")
            loc("legendMissing").uncheck();loc("legendQuantity").uncheck()
            old=revision(studio);loc("settings-file").set_input_files({"name":"r127-session.txt","mimeType":"text/plain","buffer":saved})
            ready(page,6,source="local",after=old)
            assert loc("legend").is_checked() and loc("legendMissing").is_checked() and loc("legendQuantity").is_checked()
            cv.screenshot(path=str(evidence/(stem+"-r127-colour-legend.png")))
            print("PASS R12.7 independent colour, legend, bin exports and session",path,width,flush=True)
            loc("symbolLegend").uncheck();loc("legendQuantity").uncheck();action("reset-colour-map").click()
            # Complete inputs are available in Lab and standalone CoN_PT.
            full_id="example:AME2026_full_evaluated_columns.csv"
            state_id="example:NUBASE2026_all_state_columns.csv"
            for sid in (full_id,state_id,"example:AME2026_rounded_mass_columns.csv","example:NUBASE2026_branch_records.csv"):
                assert sid in loc("source").evaluate("(e)=>Array.from(e.options,o=>o.value)")
            old=revision(studio);loc("source").select_option(full_id)
            ready(page,source=full_id,after=old)
            def axis_key(control_name, caption):
                choices=loc(control_name).evaluate("(e)=>Array.from(e.options,o=>[o.value,o.dataset.label||o.textContent])")
                hits=[key for key,label in choices if label==caption]
                assert len(hits)==1,(control_name,caption)
                return hits[0]
            for name in ("x","y","z","colour"):
                assert axis_key(name,"Mass excess [keV]")
                assert axis_key(name,"S2n [keV]")
                assert axis_key(name,"Atomic mass [u]")
            old=revision(studio)
            loc("x").select_option(axis_key("x","S2n [keV]"))
            loc("y").select_option(axis_key("y","Sn [keV]"))
            loc("z").select_option(axis_key("z","Mass excess [keV]"))
            loc("colour").select_option(axis_key("colour","Atomic mass [u]"))
            ready(page,source=full_id,after=old)
            action("copy-all-input").click()
            page.wait_for_function("document.querySelector('[data-studio=local-text]').value.includes('S2n [keV]')",timeout=60000)
            assert len(list(csv.DictReader(io.StringIO(loc("local-text").input_value()))))==3723
            assert len(list(csv.DictReader(io.StringIO(receipt(page,action("download-original-txt")).decode("utf-8-sig")),delimiter="\t")))==3723
            loc("classMethod").select_option("manual");loc("classEdges").fill("50,100,150")
            old=revision(studio);action("apply-colour-map").click();ready(page,source=full_id,after=old)
            bar=list(csv.DictReader(io.StringIO(receipt(page,action("bar-csv")).decode("utf-8-sig"))))
            assert len(bar)==4 and [float(q["upper_bound"]) for q in bar[:-1]]==[50,100,150]
            old=revision(studio);action("reset-colour-map").click();ready(page,source=full_id,after=old)
            old=revision(studio);loc("source").select_option(state_id);ready(page,source=state_id,after=old)
            for name in ("x","y","z"):
                assert axis_key(name,"Excitation energy [keV]") and axis_key(name,"Half-life [s]")
            print("PASS R12.6 complete evaluated axes, raw CSV/TXT and class colour",path,width,flush=True)
            # Full source remains available; capture the wider even-even example.
            old=revision(studio);loc("examplePreset").select_option("e2");action("apply-example-preset").click()
            ready(page,649,source=example_id,mode="hist3d",plane="3d",after=old)
            main_canvas.screenshot(path=str(evdir/(stem+"_78Ni_landscape.png")),animations="disabled")
            print("PASS R11 actual page screenshots, direct literature height, resized panels and saved independent camera",path,width,flush=True)
            # R12.8: a real two-axis chain, independent marker colour, format-only
            # recipes, source/state visibility, portable session and exact exports.
            assert not root.locator("[name=nc-nz-gate]").is_checked()
            action("open-input-editor").click()
            loc("local-text").fill("Z,N,A,nuclide,state,source,measurement_id,Observable [keV],Observable [keV]_sigma,Other [eV],Colour [fm],Colour [fm]_sigma\n3,3,6,6Li,g,Eval,a,-1.250#,0,5,100,2\n3,4,7,7Li,g,Eval,b,2,.2,,10,1\n3,5,8,8Li,g,Eval,c,3,?,8,,\n3,5,8,8Li,g,Eval,d,4,.4,9,50,3\n3,6,9,9Li,g,Eval,e,5,.5,10,60#,4\n3,4,7,7mLi,m,Eval,f,6,.6,12,20,2\n3,4,7,7Li,g,EXPT,g,2.1,.1,13,30,1\n4,4,8,8Be,g,Eval,h,7,.7,15,40,4\n4,3,7,7Be,g,Eval,i,8,.8,17,70,7\n2,4,6,6He,g,Eval,j,9,.9,19,80,8\n5,5,10,10B,g,Eval,k,10,1,20,90,9\n")
            old=revision(studio);action("apply-local").click()
            ready(page,11,source="local",after=old)
            # Replacing the complete editor table invalidates copied-input maps.
            for k in ("xmin","xmax","ymin","ymax","zmin","zmax"):
                assert loc(k).input_value()=="",(k,loc(k).input_value())
            assert loc("parity").input_value()=="all" and not loc("measured").is_checked()
            assert loc("classMethod").input_value()=="equal"
            assert loc("classCount").input_value()=="9"
            loc("multi").uncheck();loc("measured").uncheck();loc("composite").uncheck()
            loc("x").select_option(axis_key("x","N"));loc("y").select_option(axis_key("y","Z"))
            loc("z").select_option(axis_key("z","Other [eV]"))
            loc("mode").select_option("scatter");loc("plane").select_option("3d")
            old3={k:loc(k).input_value() for k in ("x","y","z","mode","plane","histMetric","source")}
            ready(page,10,source="local",mode="scatter",plane="3d")
            old=revision(studio);loc("workspaceMode").select_option("chain1d")
            loc("chainType").select_option("isotope");loc("chainFixedZ").fill("3");loc("chainFixedZ").press("Tab")
            loc("chainCoordinate").select_option("N")
            loc("chainQuantity").select_option(axis_key("chainQuantity","Observable [keV]"))
            loc("chainColour").select_option(axis_key("chainColour","Colour [fm]"))
            ready(page,7,panels=1,source="local",mode="chain1d",plane="1d",after=old)
            assert loc("x").is_disabled() and loc("mode").is_disabled()
            assert loc("chainColourMethod").input_value()=="equal" and loc("chainColourCount").input_value()=="9"
            assert loc("chainColourPalette").input_value()=="con-rainbow"
            cv=studio.locator("[data-studio-chain-canvas]")
            loc("chainColourMethod").select_option("manual")
            loc("chainColourEdges").fill("25,75");loc("chainColourEdges").press("Tab")
            page.wait_for_function("""()=>{const h=document.querySelector('[data-nc-studio]'),c=h?.querySelector('[data-studio-chain-canvas]');return h?.dataset.studioState==='ready'&&c?.dataset.chainPoints==='7'&&c.dataset.chainColourMissing==='1'&&c.dataset.chainColourFlagged==='1'&&c.dataset.chainColourMethod==='manual'&&c.dataset.chainColourClasses==='3'}""",timeout=60000)
            def chain_rows():
                return list(csv.DictReader(io.StringIO(receipt(page,action("chain-csv")).decode("utf-8-sig"))))
            rows=chain_rows();assert len(rows)==7 and "z_value" not in rows[0]
            rr={r["id"]:r for r in rows};assert rr["a"]["value_raw"]=="-1.250#" and rr["a"]["sigma"]=="0"
            assert rr["b"]["value"]=="2" and rr["c"]["sigma"]=="" and rr["c"]["colour_value"]==""
            assert rr["e"]["colour_value_extrapolated"]=="true"
            bar=list(csv.DictReader(io.StringIO(receipt(page,action("chain-bar-csv")).decode("utf-8-sig"))))
            assert len(bar)==3 and [float(r["upper_bound"]) for r in bar[:-1]]==[25,75]
            xlsx=receipt(page,action("chain-xlsx"))
            with zipfile.ZipFile(io.BytesIO(xlsx)) as book:assert "xl/worksheets/sheet1.xml" in book.namelist()
            assert b"Nuclear Data 1D Chain" in receipt(page,action("chain-svg"))
            domain=cv.get_attribute("data-chain-domain")
            series=studio.locator("[data-studio-chain-series] input").first
            series.evaluate("(e)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true}")
            old=revision(studio);series.uncheck()
            page.wait_for_function("""()=>{const c=document.querySelector('[data-studio-chain-canvas]');return c?.dataset.chainPoints==='7'&&Number(c.dataset.chainRendered)<7}""")
            assert cv.get_attribute("data-chain-domain")==domain
            hidden=chain_rows();assert len(hidden)==7 and any(r["series_visible"]=="false" for r in hidden)
            old=revision(studio);action("chain-show-all").click();ready(page,7,source="local",mode="chain1d",after=old)
            assert cv.get_attribute("data-chain-rendered")=="7"
            loc("chainType").select_option("nz");loc("chainCoordinate").select_option("A")
            ready(page,3,source="local",mode="chain1d")
            assert loc("chainFixedZ").is_disabled() and loc("chainFixedN").is_disabled() and loc("chainFixedA").is_disabled()
            assert sorted(int(r["x_value"]) for r in chain_rows())==[6,8,10]
            loc("chainType").select_option("isotone");loc("chainFixedN").fill("4");loc("chainFixedN").press("Tab");loc("chainCoordinate").select_option("Z")
            ready(page,5,source="local",mode="chain1d")
            loc("chainType").select_option("isobar");loc("chainFixedA").fill("7");loc("chainFixedA").press("Tab");loc("chainCoordinate").select_option("Z")
            ready(page,4,source="local",mode="chain1d")
            loc("chainType").select_option("isotope");loc("chainCoordinate").select_option("N")
            ready(page,7,source="local",mode="chain1d")
            loc("formatRecipe").select_option("paper");old=revision(studio);action("apply-format-recipe").click()
            ready(page,7,source="local",mode="chain1d",after=old)
            assert loc("chainFont").input_value()=="14"
            fmtfile=receipt(page,action("save-figure-format"))
            assert b"nuclear-studio-format-v1" in fmtfile and b"chainQuantity" not in fmtfile and b"chainColourEdges" not in fmtfile
            loc("chainFont").fill("10");loc("chainFont").press("Tab")
            old=revision(studio);loc("format-file").set_input_files({"name":"figure-format.txt","mimeType":"text/plain","buffer":fmtfile})
            ready(page,7,source="local",mode="chain1d",after=old)
            assert loc("chainFont").input_value()=="14" and loc("chainColourEdges").input_value()=="25,75"
            saved=receipt(page,action("save-portable-session"))
            assert b"chainQuantity" in saved and b"chainColour" in saved and b"workspaceMode" in saved
            old=revision(studio);loc("workspaceMode").select_option("studio3d")
            ready(page,10,source="local",mode="scatter",plane="3d",after=old)
            assert {k:loc(k).input_value() for k in old3}==old3 and not loc("x").is_disabled()
            loc("formatRecipe").select_option("paper");old=revision(studio);action("apply-format-recipe").click()
            ready(page,10,source="local",mode="scatter",after=old)
            assert {k:loc(k).input_value() for k in old3}==old3
            old=revision(studio);loc("settings-file").set_input_files({"name":"chain-session.txt","mimeType":"text/plain","buffer":saved})
            ready(page,7,source="local",mode="chain1d",after=old)
            assert loc("chainColourEdges").input_value()=="25,75" and loc("chainFont").input_value()=="14"
            cv.screenshot(path=str(evdir/(stem+"-r128-chain.png")),animations="disabled")
            print("PASS R12.8 four true 1D families, colour classes, independent series, exact CSV/XLSX/SVG, format-only and portable session",path,width,flush=True)
            # General scientific 1D means exactly two independently selected columns.
            loc("chainXMin").fill("3");loc("chainXMin").press("Tab")
            loc("chainType").select_option("xy")
            loc("chainXColumn").select_option(axis_key("chainXColumn","Other [eV]"))
            loc("chainQuantity").select_option(axis_key("chainQuantity","Observable [keV]"))
            ready(page,10,source="local",mode="chain1d",plane="1d")
            assert loc("chainCoordinate").is_disabled() and loc("chainFixedZ").is_disabled()
            assert loc("chainXMin").is_disabled() and loc("chainXMin").input_value()=="3"
            assert not loc("chainXYXMin").is_disabled()
            assert not loc("chainXColumn").is_disabled() and not loc("chainQuantity").is_disabled()
            assert loc("z").is_disabled()
            action("open-input-editor").click()
            loc("local-text").fill("label,measurement_id,Flight time [us],Flight time [us]_sigma,Resolving power,Resolving power_sigma\nA,a,1.250,.1,100,2\nB,b,2.500#,.2,200,4\nC,c,3.750,?,300,0\nD,d,,,400,5\nE,e,-1.000,2,500,6\n")
            old=revision(studio);action("apply-local").click()
            page.wait_for_function("""old=>{const h=document.querySelector('[data-nc-studio]');return ['ready','empty'].includes(h?.dataset.studioState)&&Number(h.dataset.studioRevision)>old&&h.querySelector('[data-studio=source]').value==='local'}""",arg=old,timeout=60000)
            loc("chainXColumn").select_option(axis_key("chainXColumn","Flight time [us]"))
            loc("chainQuantity").select_option(axis_key("chainQuantity","Resolving power"))
            loc("chainColour").select_option("")
            loc("chainState").select_option("all");loc("chainMeasured").uncheck()
            loc("chainXScale").select_option("linear");loc("chainScale").select_option("linear")
            ready(page,4,source="local",mode="chain1d",plane="1d")
            assert cv.get_attribute("data-chain-type")=="xy"
            xy=chain_rows();assert len(xy)==4 and "z_value" not in xy[0]
            rr={r["id"]:r for r in xy};assert rr["b"]["x_value_raw"]=="2.500#" and rr["b"]["x_sigma"]=="0.2"
            assert rr["e"]["x_value_raw"]=="-1.000" and rr["c"]["sigma"]=="0" and rr["c"]["x_sigma"]==""
            # Error axes are independent; disabling one never changes data or axis ranges.
            domain=cv.get_attribute("data-chain-domain")
            loc("chainXErrors").uncheck()
            page.wait_for_function("""()=>{const c=document.querySelector('[data-studio-chain-canvas]');return c?.dataset.chainXErrorBars==='0'&&c.dataset.chainYErrorBars==='3'}""")
            assert cv.get_attribute("data-chain-domain")==domain
            loc("chainXErrors").check();loc("chainErrors").uncheck()
            page.wait_for_function("""()=>{const c=document.querySelector('[data-studio-chain-canvas]');return c?.dataset.chainXErrorBars==='3'&&c.dataset.chainYErrorBars==='0'}""")
            assert cv.get_attribute("data-chain-domain")==domain
            loc("chainErrors").check()
            loc("chainXScale").select_option("log");ready(page,3,source="local",mode="chain1d")
            assert loc("chainScale").input_value()=="linear"
            xy_session=receipt(page,action("save-portable-session"))
            assert b"chainXColumn" in xy_session and b"chainXScale" in xy_session
            old=revision(studio);loc("chainXColumn").select_option(axis_key("chainXColumn","Resolving power"))
            loc("chainQuantity").select_option(axis_key("chainQuantity","Flight time [us]"))
            ready(page,4,source="local",mode="chain1d",after=old)
            old=revision(studio);loc("settings-file").set_input_files({"name":"xy-session.txt","mimeType":"text/plain","buffer":xy_session})
            ready(page,3,source="local",mode="chain1d",after=old)
            assert loc("chainXScale").input_value()=="log" and loc("chainScale").input_value()=="linear"
            assert loc("chainXColumn").input_value()==axis_key("chainXColumn","Flight time [us]")
            cv.screenshot(path=str(evdir/(stem+"-r130-xy.png")),animations="disabled")
            # Import from physical-chain mode: a non-nuclear table switches to general XY.
            loc("chainType").select_option("isotope")
            action("open-input-editor").click()
            loc("local-text").fill("X [eV],Y [us]\n1,2\n2,4\n3,6\n")
            old=revision(studio);action("apply-local").click()
            ready(page,3,source="local",mode="chain1d",after=old)
            assert loc("chainType").input_value()=="xy" and not loc("chainXColumn").is_disabled()
            loc("chainXColumn").select_option(axis_key("chainXColumn","X [eV]"))
            loc("chainQuantity").select_option(axis_key("chainQuantity","Y [us]"))
            ready(page,3,source="local",mode="chain1d")
            rr=chain_rows();assert len(rr)==3 and all(not r["Z"] and not r["N"] and not r["A"] for r in rr)
            assert [float(r["x_value"]) for r in rr]==[1,2,3] and [float(r["value"]) for r in rr]==[2,4,6]
            print("PASS R13 arbitrary two-column X-Y, X/Y uncertainty, log and session",path,width,flush=True)
            # R13.1 shared source/draft/table, visible ranges and N/Z shell families.
            hub=studio.locator("[data-studio-data-hub]")
            assert hub.locator("[data-studio-source-used]").is_checked()
            assert hub.get_attribute("data-active-source")=="local"
            table=studio.locator("[data-studio-data-table]")
            table.evaluate("(e)=>e.open=true")
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.totalRows==='3'")
            assert table.locator("tbody tr").count()==3
            assert studio.locator("[data-studio-chain-ranges]").is_visible()
            assert not loc("chainRangeXYX").is_checked()
            loc("chainXYXMin").fill("2");loc("chainXYXMin").press("Tab")
            ready(page,2,source="local",mode="chain1d")
            assert loc("chainRangeXYX").is_checked()
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.plotRows==='2'")
            assert table.get_attribute("data-total-rows")=="3"
            assert table.locator("tbody tr[data-plot-cohort=false]").count()==1
            table.locator("[data-studio-cohort-only]").check()
            assert table.locator("tbody tr").count()==2
            all_rows=list(csv.DictReader(io.StringIO(receipt(page,action("full-table-csv")).decode("utf-8-sig"))))
            assert len(all_rows)==3
            table.locator("[data-studio-cohort-only]").uncheck()
            old=revision(studio);loc("chainRangeXYX").uncheck();ready(page,3,source="local",mode="chain1d",after=old)
            assert loc("chainXYXMin").input_value()=="2"
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.plotRows==='3'")
            old=revision(studio);action("clear-active-source").click()
            page.wait_for_function("(old)=>{const h=document.querySelector('[data-nc-studio]');return h.dataset.studioState==='empty'&&Number(h.dataset.studioRevision)>old&&h.querySelector('[data-studio=source]').value==='empty'}",arg=old)
            assert not hub.locator("[data-studio-source-used]").is_checked()
            assert hub.get_attribute("data-source-rows")=="0"
            action("open-input-editor").click()
            loc("local-text").fill("N,Z,A,nuclide,state,value,sigma,comment\n28,20,48,48Ca,g,1,.1,n1\n50,28,78,78Ni,g,2,.2,n2\n51,29,80,80Cu,g,3,.3,n3\n82,50,132,132Sn,g,4,.4,n4\n83,51,134,134Sb,g,5,.5,n5\n126,82,208,208Pb,g,6,.6,n6\n127,83,210,210Bi,g,,,missing\n")
            assert hub.get_attribute("data-draft-status")=="draft"
            assert loc("source").input_value()=="empty"
            old=revision(studio);action("apply-local").click()
            page.wait_for_function("(old)=>{const h=document.querySelector('[data-nc-studio]');return ['ready','empty'].includes(h.dataset.studioState)&&Number(h.dataset.studioRevision)>old&&h.querySelector('[data-studio=source]').value==='local'}",arg=old,timeout=60000)
            assert hub.get_attribute("data-draft-status")=="applied"
            assert hub.locator("[data-studio-source-used]").is_checked()
            loc("workspaceMode").select_option("studio3d")
            loc("multi").uncheck();loc("measured").uncheck();loc("composite").uncheck()
            for k,name in [("x","N"),("y","Z"),("z","value")]:loc(k).select_option(axis_key(k,name))
            loc("mode").select_option("scatter");loc("plane").select_option("3d")
            loc("parity").select_option("all")
            ready(page,6,source="local",mode="scatter",plane="3d")
            assert studio.locator("[data-studio-axis-ranges]").is_visible()
            assert all(not loc(k).is_checked() for k in ("rangeX","rangeY","rangeZ"))
            loc("xmin").fill("50");loc("xmin").press("Tab")
            loc("xmax").fill("82");loc("xmax").press("Tab")
            ready(page,3,source="local",mode="scatter")
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.plotRows==='3'")
            assert table.get_attribute("data-total-rows")=="7"
            assert loc("rangeX").is_checked() and not loc("rangeY").is_checked() and not loc("rangeZ").is_checked()
            loc("rangeX").uncheck();ready(page,6,source="local",mode="scatter")
            assert loc("xmin").input_value()=="50" and loc("xmax").input_value()=="82"
            assert studio.locator("[data-studio-magic-quick]").is_visible()
            loc("magicGuides").check();loc("magicGuideLabels").check();loc("magicN").check();loc("magicZ").check()
            for mode in ("scatter","hist3d"):
                old=revision(studio);loc("mode").select_option(mode)
                if mode=="hist3d":
                    loc("histMetric").select_option("value");loc("histBase").select_option("xy");loc("binMode").select_option("unit")
                for az in (-90,0,90):
                    old=revision(studio)
                    loc("az").evaluate("(e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))}",az)
                    ready(page,6,source="local",mode=mode,after=old)
                    page.wait_for_function("""()=>{const c=document.querySelector('[data-studio-canvas="0"]'),m=JSON.parse(c?.dataset.magicLabelsByAxis||'{}');return m.N?.includes(50)&&m.Z?.includes(50)}""")
                    keys=json.loads(main_canvas.get_attribute("data-magic-labels-by-axis"))
                    assert keys["N"]==[28,50,82,126] and keys["Z"]==[20,28,50,82]
                loc("magicN").uncheck()
                page.wait_for_function("""()=>{const m=JSON.parse(document.querySelector('[data-studio-canvas="0"]').dataset.magicLabelsByAxis||'{}');return m.N?.length===0&&m.Z?.length===4}""")
                loc("magicN").check();loc("magicZ").uncheck()
                page.wait_for_function("""()=>{const m=JSON.parse(document.querySelector('[data-studio-canvas="0"]').dataset.magicLabelsByAxis||'{}');return m.Z?.length===0&&m.N?.length===4}""")
                loc("magicZ").check()
            main_canvas.screenshot(path=str(evdir/(stem+"-r131-NZ-magic.png")),animations="disabled")
            show_table=studio.locator("[data-show-data-table]")
            show_table.uncheck()
            assert not table.is_visible()
            print("PASS R13.1 shared data table, empty/draft/apply, visible ranges and independent rotating N/Z labels",path,width,flush=True)
            # R13.2: actual file input, not a textarea substitute. Demonstrations are explicit.
            action("open-input-editor").click()
            file_input=loc("local-file")
            receipt_box=studio.locator("[data-studio-file-receipt]")
            draft_table=studio.locator("[data-studio-draft-table]")
            learn=studio.locator("[data-studio-learning=input]")
            assert learn.locator("[data-studio-learn=input]").is_visible()
            old=revision(studio);before_source=loc("source").input_value()
            learn.locator("[data-studio-example-menu=input]").select_option("weighted")
            assert learn.locator("[data-studio-learn=input]").is_checked()
            assert learn.locator("[data-studio-example-help=input]").is_visible()
            assert revision(studio)==old and loc("source").input_value()==before_source
            action("load-settings").is_enabled() # settings import remains available
            sample=receipt(page,action("download-input-example"))
            assert b"synthetic demonstration" in sample and b"X,Y,Z,w" in sample
            action("learn-apply-input").click()
            assert draft_table.locator("tbody tr").count()==4
            assert hub.get_attribute("data-draft-status")=="draft" and revision(studio)==old
            # Auto-apply loads the new source while respecting Show data table.
            loc("autoApplyFile").check()
            file_input.set_input_files({"name":"weights.csv","mimeType":"text/csv","buffer":sample})
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='applied'",timeout=60000)
            ready(page,4,source="local",after=old)
            assert hub.locator("[data-studio-source-used]").is_checked()
            assert not show_table.is_checked() and not table.is_visible()
            show_table.check()
            assert table.is_visible() and table.evaluate("(e)=>e.open")
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.totalRows==='4'")
            assert "weights.csv" in receipt_box.inner_text()
            loc("workspaceMode").select_option("studio3d");loc("multi").uncheck();loc("measured").uncheck();loc("composite").uncheck()
            for k,name in [("x","X"),("y","Y"),("z","Z")]:loc(k).select_option(axis_key(k,name))
            loc("mode").select_option("heat-weighted");loc("plane").select_option("xy");loc("binMode").select_option("uniform")
            loc("weight").select_option(axis_key("weight","w"))
            ready(page,4,source="local",mode="heat-weighted")
            assert loc("weightEnabled").is_checked()
            weighted=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert abs(float(next(r for r in weighted if r["count"]=="2")["weightedMean"])-1)<1e-12
            old=revision(studio);loc("weightEnabled").uncheck();ready(page,4,source="local",mode="heat-weighted",after=old)
            assert loc("weight").input_value()==axis_key("weight","w")
            unit=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert float(next(r for r in unit if r["count"]=="2")["weightedMean"])==0
            loc("weightEnabled").check();ready(page,4,source="local",mode="heat-weighted")
            # File preview only, then explicit Apply: no silent active replacement.
            loc("autoApplyFile").uncheck();old=revision(studio)
            tsv="X [eV]\tY [us]\n1\t2\n2\t4\n3\t6\n"
            file_input.set_input_files({"name":"xy.txt","mimeType":"text/plain","buffer":tsv.encode()})
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='loaded'")
            assert hub.get_attribute("data-draft-status")=="draft" and revision(studio)==old
            assert draft_table.locator("tbody tr").count()==3
            action("apply-local").click();ready(page,3,source="local",mode="chain1d")
            assert receipt_box.get_attribute("data-state")=="applied"
            assert loc("chainType").input_value()=="xy"
            # XLSX emitted by the actual website must re-import.
            xlsx=receipt(page,action("full-table-xlsx"))
            assert xlsx[:2]==b"PK"
            loc("autoApplyFile").check();old=revision(studio)
            file_input.set_input_files({"name":"roundtrip.xlsx","mimeType":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","buffer":xlsx})
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='applied'",timeout=60000)
            ready(page,3,source="local",mode="chain1d",after=old)
            assert loc("inputSheet").is_visible()
            # A normal deflated workbook with two visible worksheets.
            import zipfile
            compressed=io.BytesIO()
            with zipfile.ZipFile(io.BytesIO(xlsx)) as original, zipfile.ZipFile(compressed,"w",compression=zipfile.ZIP_DEFLATED) as out:
                for path0 in original.namelist():
                    body=original.read(path0)
                    if path0=="xl/workbook.xml":body=body.replace(b"</sheets>",b'<sheet name="Second" sheetId="2" r:id="rId2"/></sheets>')
                    if path0=="xl/_rels/workbook.xml.rels":body=body.replace(b"</Relationships>",b'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>')
                    if path0=="[Content_Types].xml":body=body.replace(b"</Types>",b'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
                    out.writestr(path0,body)
                second=original.read("xl/worksheets/sheet1.xml").replace(b">6<",b">9<")
                assert second!=original.read("xl/worksheets/sheet1.xml")
                out.writestr("xl/worksheets/sheet2.xml",second)
            file_input.set_input_files({"name":"compressed.xlsx","mimeType":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","buffer":compressed.getvalue()})
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='applied' && document.querySelector('[data-studio-file-receipt]').textContent.includes('compressed.xlsx')",timeout=60000)
            loc("inputSheet").select_option("1")
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='applied' && document.querySelector('[data-studio-file-receipt]').textContent.includes('Second')",timeout=60000)
            assert "9" in loc("local-text").input_value()
            # The output example dropdown dispatches the same real export.
            studio.locator("[data-studio-example-menu=quick-output]").select_option("plot-csv")
            selected_output=receipt(page,action("learn-apply-quick-output"))
            assert len(list(csv.DictReader(io.StringIO(selected_output.decode("utf-8-sig")))))==3
            # Closing the preview must not prevent a new valid draft from being applied.
            draft_table.evaluate("(e)=>e.open=false")
            loc("local-text").fill("X [eV],Y [us]\n1,2\n2,4\n3,6\n4,8\n")
            assert action("apply-local").is_enabled()
            action("apply-local").click();ready(page,4,source="local",mode="chain1d")
            loc("local-text").fill("X [eV],Y [us]\n1,2\n2,4\n3,6\n")
            action("apply-local").click();ready(page,3,source="local",mode="chain1d")
            draft_table.evaluate("(e)=>e.open=true")
            # Malformed input must preserve the successfully applied source.
            old=revision(studio)
            file_input.set_input_files({"name":"broken.csv","mimeType":"text/csv","buffer":b"X,Y\n1,2,3\n"})
            page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='error'")
            assert hub.get_attribute("data-source-rows")=="3" and revision(studio)==old
            # The nuclear demo is explicitly selected, then used for availability/quality gates.
            learn.locator("[data-studio-example-menu=input]").select_option("nuclear")
            action("learn-apply-input").click();action("apply-local").click()
            page.wait_for_function("document.querySelector('[data-studio-data-hub]').dataset.sourceRows==='4'")
            loc("workspaceMode").select_option("studio3d");loc("multi").uncheck();loc("composite").uncheck();loc("mode").select_option("scatter");loc("plane").select_option("3d")
            for k,name in [("x","N"),("y","Z"),("z","value [MeV]")]:loc(k).select_option(axis_key(k,name))
            ready(page,4,source="local",mode="scatter")
            # Settings cards are grouped in folders; open them as a user would before using their controls.
            assert studio.locator("details[data-studio-folder=filters]").count()==1
            studio.locator("details.ns-folder").evaluate_all("a=>a.forEach(d=>d.open=true)")
            filters=studio.locator("[data-studio-learning=filters]")
            filters.locator("[data-studio-example-menu=filters]").select_option("p5both")
            old=revision(studio);action("learn-apply-filters").click();ready(page,2,source="local",after=old)
            assert loc("recordFiltersEnabled").is_checked() and loc("pairingGate").input_value()=="p5both"
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.plotRows==='2'")
            assert table.get_attribute("data-total-rows")=="4"
            old=revision(studio);loc("recordFiltersEnabled").uncheck();ready(page,4,source="local",after=old)
            # Direct chart My Data: empty, actual chart file upload, change while
            # selected and clear. The Studio's accepted table follows the chart.
            loc("source").select_option("mine")
            page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioState==='empty'")
            assert not hub.locator("[data-studio-source-used]").is_checked()
            action("open-chart-my-data").click()
            chart_file=root.locator("[name=nc-mine-file]")
            chart_file.evaluate("(e)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true}")
            chart_raw=b"Z,N,A,nuclide,state,measurement_id,value [keV],value [keV]_sigma,Other [fm],comment\n50,66,116,116Sn,g,a,10.000#,0.1#,3.5,test one\n50,67,117,117Sn,g,b,20,0.2,3.6,test two\n"
            chart_file.set_input_files({"name":"chart-input.csv","mimeType":"text/csv","buffer":chart_raw})
            page.wait_for_function("document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
            ready(page,2,source="mine",mode="scatter")
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.totalRows==='2'")
            assert "comment" in table.locator("thead").inner_text() and "test one" in table.locator("tbody").inner_text()
            assert "value [keV]" in table.locator("thead").inner_text() and "10.000#" in table.locator("tbody").inner_text()
            assert hub.locator("[data-studio-source-used]").is_checked()
            chart_file.set_input_files({"name":"chart-new.csv","mimeType":"text/csv","buffer":b"Z,N,value,sigma\n50,66,7,0.2\n"})
            ready(page,1,source="mine",mode="scatter")
            page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.totalRows==='1'")
            root.locator("[data-nc=mine-clear]").click()
            page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioState==='empty' && document.querySelector('[data-studio=source]').value==='mine'")
            assert hub.get_attribute("data-source-rows")=="0" and not hub.locator("[data-studio-source-used]").is_checked()
            # All learning switches act only on help visibility.
            old=revision(studio)
            studio.locator("[data-studio-learn-all]").check()
            assert studio.locator("[data-studio-learning][data-learn=true]").count()==18
            studio.locator("[data-studio-learn-all]").uncheck()
            assert revision(studio)==old
            print("PASS R13.2 real file upload, draft preview, XLSX round trip, My Data update/clear, weight toggle, 5-point filters, tutorial controls",path,width,flush=True)
            assert not errors,errors
            assert studio.evaluate("(e)=>e.scrollWidth<=e.clientWidth+4"),"Studio horizontal overflow"
            print("PASS Studio browser case",path,width,"3 reversible format cycles, weighted bins, multi-panel cohort, exports and restored local session",flush=True)
        except Exception:
            print('STUDIO FAILURE',path,width,json.dumps(diagnostics(page),ensure_ascii=False),'page errors',errors,flush=True)
            raise
        finally:context.close()
    # All six website languages must expose localized Studio controls. This
    # smoke check does not repeat numerical exports already covered above.
    locales=[
        ("lab/","en",1440,"3D column height","Count","Show main colour bar"),
        ("zh-hans/lab/","zh",320,"三维柱高度","计数","显示主图色标"),
        ("fi/lab/","fi",768,"3D-pylvään korkeus","Lukumäärä","Näytä pääkuvan väripalkki"),
        ("de/lab/","de",1024,"Höhe der 3D-Säulen","Anzahl","Farbbalken der Hauptansicht anzeigen"),
        ("ja/lab/","ja",390,"3D 棒の高さ","個数","主図のカラーバーを表示"),
        ("fr/lab/","fr",850,"Hauteur des colonnes 3D","Effectif","Afficher la barre de couleurs principale"),
    ]
    for path,language,width,height_label,count_label,bar_label in locales:
        context=browser.new_context(viewport={"width":width,"height":920},service_workers="block")
        if args.built:context.route("**/*",serve)
        page=context.new_page();errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        try:
            page.goto(base+path,wait_until="domcontentloaded",timeout=90000)
            page.wait_for_function("document.querySelector('[data-nc-studio]')?.dataset.studioMounted==='true' || document.querySelector('[data-nc-studio]')?.dataset.studioState==='error'",timeout=60000)
            studio=page.locator("[data-nc-studio]")
            assert studio.get_attribute("data-studio-mounted")=="true",diagnostics(page)
            assert page.locator("html").get_attribute("lang").split("-")[0]==language
            metric=studio.locator("[data-studio=histMetric]")
            assert metric.locator("..").locator("span").text_content()==height_label
            assert metric.locator("option[value=count]").text_content()==count_label
            assert studio.locator("[data-studio=legend]").locator("..").text_content()==bar_label
            assert studio.locator("[data-studio=sideLegend]").is_checked()
            assert studio.locator("[data-studio=equalNuclear]").is_checked()
            assert not page.locator("[name=nc-nz-gate]").is_checked()
            # Verify actual localized scenario options, not only the generic labels.
            if not studio.evaluate("(e)=>e.open"):studio.locator("summary").first.click()
            ready(page,source="ame")
            localized_presets=json.loads((Path(__file__).resolve().parents[1]/"static/data/examples/nudat3/scientific-presets.json").read_text(encoding="utf-8"))["presets"]
            check_scientific_menu(page, localized_presets)
            selection=studio.locator("[data-studio=scientificExample]")
            assert selection.input_value()==""
            for p in (q for q in localized_presets if q.get("scenario")):
                assert selection.locator("option[value='"+p["id"]+"']").text_content()==p["labels"][language]
            assert not errors,errors
            print("PASS Studio language controls and scenario labels",language,width,flush=True)
        finally:context.close()
    browser.close()
