#!/usr/bin/env python3
"""Real browser acceptance of the shared 3D Studio, on a built tree or deployed site."""
import argparse, csv, io, json, mimetypes, tempfile, zipfile, time
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
mode=parser.add_mutually_exclusive_group(required=True)
mode.add_argument("--built",type=Path)
mode.add_argument("--live",action="store_true")
parser.add_argument("--base-url",required=True)
args=parser.parse_args()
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

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for path,width in [("lab/",1200),("zh-hans/lab/",390),("CoN_PT/",850)]:
        context=browser.new_context(viewport={"width":width,"height":920},has_touch=True,accept_downloads=True,service_workers="block")
        if args.built:context.route("**/*",serve)
        page=context.new_page();errors=[]
        page.on("pageerror",lambda e:(errors.append(str(e)),print('STUDIO PAGEERROR',str(e),flush=True)))
        page.on('console',lambda msg:print('STUDIO CONSOLE',msg.text,flush=True) if msg.type=='error' and 'Studio' in msg.text else None)
        page.on('requestfailed',lambda req:print('STUDIO REQUEST FAILED',req.url,req.failure,flush=True) if 'nuclear-3d' in req.url else None)
        try:
            page.goto(base+path,wait_until="domcontentloaded",timeout=90000)
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.chartReady==='true'",timeout=120000)
            root=page.locator("[data-nuclide-chart]")
            studio=root.locator("[data-nc-studio]")
            assert studio.count()==1
            assert root.get_attribute("data-uncertainty-notation")=="plusminus"
            assert root.get_attribute("data-mass-display-precision")=="full"
            page.wait_for_function("document.querySelector('[data-nc-studio]')?.dataset.studioMounted==='true' || document.querySelector('[data-nc-studio]')?.dataset.studioState==='error'",timeout=30000)
            assert studio.get_attribute('data-studio-mounted')=='true',diagnostics(page)
            if not studio.evaluate('(e)=>e.open'):studio.locator('summary').first.click()
            assert studio.evaluate('(e)=>e.open'),diagnostics(page)
            ready(page,source="ame")
            print('PASS Studio initial source',path,json.dumps(diagnostics(page),ensure_ascii=False),flush=True)
            assert studio.locator("[data-studio=notation]").input_value()=="plusminus"
            assert studio.locator("[data-studio=showSigma]").is_checked()
            assert studio.locator("[data-studio=source]").input_value()=="ame"
            assert int(studio.get_attribute("data-studio-points"))>1000
            loc=lambda n:studio.locator("[data-studio="+n+"]")
            action=lambda n:studio.locator("[data-studio-action="+n+"]")
            loc("local-text").evaluate("(e)=>e.closest('details').open=true")
            loc("local-text").fill(fixture);old=revision(studio);action("apply-local").click()
            ready(page,3,source="local",after=old)
            for name,value in [("x","c0"),("y","c1"),("z","c2"),("weight","c4")]:
                old=revision(studio)
                if loc(name).input_value()!=value:
                    loc(name).select_option(value);ready(page,3,source="local",after=old)
                else:ready(page,3,source="local")

            # Mobile shortcuts work without a hardware keyboard. A real Chromium touch
            # sequence tests focus, not the physical iOS software-keyboard implementation.
            hot=studio.locator(".zg-touch-keys")
            assert hot.count()==1
            canvas3=studio.locator("canvas[data-studio-canvas]").first
            for _ in range(3):
                hot.locator("[data-touch-keys=open]").click()
                key_input=hot.locator("[data-touch-keys=input]")
                assert key_input.evaluate("(e)=>document.activeElement===e")
                old=revision(studio);key_input.fill("p")
                ready(page,3,plane="xy",after=old)
                old=revision(studio);loc("plane").select_option("3d");ready(page,3,plane="3d",after=old)
                hot.locator("[data-touch-keys=close]").click()
                assert not key_input.is_visible()
                canvas3.scroll_into_view_if_needed()
                rect=canvas3.bounding_box()
                x=rect["x"]+min(18,rect["width"]/3);y=rect["y"]+min(18,rect["height"]/3)
                page.touchscreen.tap(x,y);page.touchscreen.tap(x,y)
                key_input.wait_for(state="visible",timeout=5000)
                assert key_input.evaluate("(e)=>document.activeElement===e")
                hot.locator("[data-touch-keys=close]").click()
            print("PASS touch keyboard opening, three real double taps and typed shortcuts",path,width,flush=True)
            # Class selection and independent uncertainty gates preserve zero and
            # unknown uncertainty semantics. Restore the complete cohort before exports.
            loc("classMethod").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);loc("classMethod").select_option("manual");ready(page,3,after=old)
            old=revision(studio);loc("classEdges").fill("0, 3");loc("classEdges").press("Tab");ready(page,3,after=old)
            old=revision(studio);loc("classSelection").select_option("0");ready(page,1,after=old)
            old=revision(studio);loc("classSelection").select_option("all");ready(page,3,after=old)
            old=revision(studio);action("reset-classes").click();ready(page,3,after=old)
            loc("gate1Key").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);loc("gate1Key").select_option("c2");ready(page,3,after=old)
            old=revision(studio);loc("gate1Kind").select_option("sigma");ready(page,3,after=old)
            old=revision(studio);loc("gate1Max").fill("0.2");loc("gate1Max").press("Tab");ready(page,2,after=old)
            old=revision(studio);action("reset-extended").click();ready(page,3,after=old)
            # Three wall projections and separate 2D panels must not duplicate records.
            loc("wall-xy").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);action("all-walls").click();ready(page,3,plane="3d",after=old)
            assert int(canvas3.get_attribute("data-wall-points"))==9
            old=revision(studio);action("all-projections").click();ready(page,3,after=old)
            assert studio.locator("canvas[data-studio-projection]").count()==3
            assert studio.locator("canvas[data-studio-projection]").evaluate_all("(a)=>a.every(e=>e.dataset.points==='3')")
            assert b"<svg" in receipt(page,action("projection-svg"))
            assert receipt(page,action("projection-png")).startswith(b"\x89PNG\r\n\x1a\n")
            old=revision(studio);action("clear-projections").click();ready(page,3,after=old)
            assert studio.locator("canvas[data-studio-projection]").count()==0
            loc("marginLeft").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);action("roomy").click();ready(page,3,after=old)
            assert float(loc("ratio").input_value())==1.35
            print("PASS independent sigma gate, colour classes, three wall and side projections, roomy figures and composite export",path,width,flush=True)

            loc("bins").fill("2");loc("bins").press("Tab")
            loc("mode").select_option("heat-weighted");loc("plane").select_option("xy")
            ready(page,3,mode="heat-weighted",plane="xy")
            raw=receipt(page,action("bins-csv"))
            bins=list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))
            assert sum(int(x["count"]) for x in bins)==3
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
            for plot_mode in ["scatter","lines","stems","surface","wireframe","hist3d","heat-count","heat-mean","heat-weighted","heat-median","heat-min","heat-max","heat-std","hist1d"]:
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
            settings=receipt(page,action("save-settings"))
            assert b"local_table" in settings
            old=revision(studio);action("clear-local").click();ready(page,source="ame",after=old)
            loc("settings-file").set_input_files({"name":"studio-session.txt","mimeType":"text/plain","buffer":settings})
            ready(page,3,1,source="local")
            # Restoring the source is not equivalent to restoring the saved controls.
            page.wait_for_function("document.querySelector('[data-nc-studio] [data-studio=weight]').value==='c4'",polling=100,timeout=30000)
            ready(page,3,1,source="local")
            assert loc("source").input_value()=="local"
            assert loc("weight").input_value()=="c4"
            # Overall coordinate gate: exact inclusive selection, three reversible cycles.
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

            # Verify published examples and independent popup from the exact selected source.
            loc("recipe").evaluate("(e)=>e.closest('details').open=true")
            old=revision(studio);loc("recipe").select_option("ag");action("apply-recipe").click()
            ready(page,4,source="example:JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv",after=old)
            rows=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
            assert len(rows)==4 and any(r["state"]=="m" for r in rows),rows
            assert set(r["z_unit"] for r in rows)=={"keV"}
            with context.expect_page(timeout=30000) as opened:action("popup").click()
            child=opened.value
            try:
                child.wait_for_load_state("domcontentloaded",timeout=90000)
                ready(child,4,source="example:JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv")
                assert "workspace=studio" in child.url and "local_table" not in child.url
                assert child.locator("[data-nc-studio]").evaluate("(e)=>e.open")
            finally:child.close()
            print("PASS JYFLTRAP Ag example, state identity, keV units and independent popup",path,width,flush=True)

            assert not errors,errors
            assert studio.evaluate("(e)=>e.scrollWidth<=e.clientWidth+4"),"Studio horizontal overflow"
            print("PASS Studio browser case",path,width,"3 reversible format cycles, weighted bins, multi-panel cohort, exports and restored local session",flush=True)
        except Exception:
            print('STUDIO FAILURE',path,width,json.dumps(diagnostics(page),ensure_ascii=False),'page errors',errors,flush=True)
            raise
        finally:context.close()
    browser.close()
