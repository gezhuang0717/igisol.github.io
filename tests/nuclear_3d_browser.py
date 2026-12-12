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
        context=browser.new_context(viewport={"width":width,"height":920},has_touch=width<=480,accept_downloads=True,service_workers="block")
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

            # Real browser touch/desktop shortcut routes and reversible camera/format actions.
            # Native OS keyboard appearance is deliberately not inferred from Chromium focus.
            def invoke(scope,key,target=None):
                dialog=root.locator('[data-plot-shortcut-dialog="'+scope+'"]')
                field=dialog.locator('[data-plot-shortcut-input="'+scope+'"]')
                if target is None:
                    root.locator('[data-plot-shortcuts="'+scope+'"]').click()
                elif width<=480:
                    target.scroll_into_view_if_needed()
                    bounds=target.bounding_box()
                    x=bounds["x"]+bounds["width"]*.5
                    y=max(10,min(910,bounds["y"]+bounds["height"]*.5))
                    page.touchscreen.tap(x,y)
                    page.touchscreen.tap(x,y)
                else:
                    target.dblclick(position={"x":100,"y":70})
                dialog.wait_for(state="visible")
                assert field.evaluate("(e)=>document.activeElement===e"),scope
                assert field.get_attribute("inputmode")=="text"
                field.fill(key);field.press("Enter")
                dialog.wait_for(state="hidden")
            chart_canvas=root.locator("canvas.nc-canvas")
            chain_canvas=root.locator("canvas.nc-plot:not(.nc-residual)")
            studio_canvas=studio.locator("canvas[data-studio-canvas]").first
            chart_axes=root.locator("[name=nc-axis-scale]")
            chain_errors=root.locator("[name=nc-err]")
            for iteration in range(3):
                axes_before=chart_axes.is_checked()
                invoke("chart","a",chart_canvas)
                assert chart_axes.is_checked()!=axes_before
                invoke("chart","a")
                assert chart_axes.is_checked()==axes_before
                errors_before=chain_errors.is_checked()
                invoke("chain","e",chain_canvas)
                assert chain_errors.is_checked()!=errors_before
                invoke("chain","e")
                assert chain_errors.is_checked()==errors_before
                invoke("studio","x",studio_canvas)
                ready(page,3,plane="xy")
                invoke("studio","3")
                ready(page,3,plane="3d")
                action("quick-fit").click()
                ready(page,3)
                for key,name,expected in [("pan-left","panX",-24),("pan-right","panX",0),("pan-up","panY",-24),("pan-down","panY",0)]:
                    action(key).click()
                    assert float(loc(name).input_value())==expected,(key,loc(name).input_value())
                invoke("studio","+")
                assert float(loc("zoom").input_value())>1
                action("quick-fit").click()
                assert float(loc("zoom").input_value())==1
                print("PASS touch/desktop shortcut cycle",path,width,iteration+1,flush=True)
            # Exercise the actual two-pointer path on the touch-enabled phone viewport.
            if width<=480:
                action("quick-fit").click()
                studio_canvas.scroll_into_view_if_needed()
                rect=studio_canvas.bounding_box()
                cx=rect["x"]+rect["width"]/2;cy=max(120,min(800,rect["y"]+rect["height"]/2))
                client=context.new_cdp_session(page)
                def touches(kind,points):
                    client.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[{"x":x,"y":y,"id":i+1} for i,(x,y) in enumerate(points)]})
                touches("touchStart",[(cx-25,cy),(cx+25,cy)])
                touches("touchMove",[(cx-52,cy+10),(cx+52,cy+10)])
                touches("touchEnd",[])
                assert float(loc("zoom").input_value())>1.5,loc("zoom").input_value()
                assert not root.locator('[data-plot-shortcut-dialog="studio"]').evaluate("(e)=>e.open")
                action("quick-fit").click()
                print("PASS real two-finger pinch and pan",path,flush=True)
            # Spacing and exports: same raw points after changing margins and view.
            old=revision(studio)
            loc("padding").fill("20");loc("padding").press("Tab")
            loc("font").fill("24");loc("font").press("Tab")
            ready(page,3,after=old)
            page.wait_for_function("document.querySelector('canvas[data-studio-canvas]')?.dataset.plotMargin==='20'",timeout=30000)
            boxes=json.loads(studio_canvas.get_attribute("data-plot-text-boxes"))
            frame=json.loads(studio_canvas.get_attribute("data-plot-frame"))
            assert frame["bottom"]>frame["top"] and boxes
            assert studio_canvas.get_attribute("data-plot-margin")=="20"
            for i,a in enumerate(boxes):
                for b in boxes[i+1:]:
                    assert not (a["left"]<b["right"] and a["right"]>b["left"] and a["top"]<b["bottom"] and a["bottom"]>b["top"]),(a,b)
            loc("width").fill("1800");loc("width").press("Tab")
            svg=receipt(page,action("svg"))
            assert b'width="1800"' in svg and b'clipPath id="studio-plot-clip"' in svg
            assert list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))==before
            loc("padding").fill("11");loc("padding").press("Tab");loc("font").fill("12");loc("font").press("Tab")
            print("PASS responsive margins, large fonts and SVG / CSV invariance",path,flush=True)

            # Exact lattice and offset projections, with original numerical CSV invariance.
            loc("mode").select_option("lattice-bars");ready(page,3,mode="lattice-bars",plane="3d")
            lattice_canvas=studio.locator("canvas[data-studio-canvas]").first
            assert lattice_canvas.get_attribute("data-bin-grid")=="unit"
            bins=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
            assert len(bins)==2 and sum(int(x["count"]) for x in bins)==3
            assert all(float(x["x1Raw"])-float(x["x0Raw"])==1 and float(x["y1Raw"])-float(x["y0Raw"])==1 for x in bins)
            duplicate=next(x for x in bins if x["count"]=="2")
            assert duplicate["height_value"]=="" and duplicate["height_status"]=="unavailable"
            for iteration in range(3):
                loc("heightMetric").select_option("mean");ready(page,3,mode="lattice-bars")
                page.wait_for_function("document.querySelector('canvas[data-studio-canvas]').dataset.heightMetric==='mean'",polling=100)
                b=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
                assert float(next(x for x in b if x["count"]=="2")["height_value"])==0
                loc("heightMetric").select_option("min");ready(page,3,mode="lattice-bars")
                page.wait_for_function("document.querySelector('canvas[data-studio-canvas]').dataset.heightMetric==='min'",polling=100)
                b=list(csv.DictReader(io.StringIO(receipt(page,action("bins-csv")).decode("utf-8-sig"))))
                assert float(next(x for x in b if x["count"]=="2")["height_value"])==-2
                for plane in ("xy","xz","yz"):loc("proj-"+plane).check()
                loc("projectionGap").fill("25");loc("projectionGap").press("Tab")
                page.wait_for_function("Object.keys(JSON.parse(document.querySelector('canvas[data-studio-canvas]').dataset.projectionCounts||'{}')).length===3",polling=100)
                assert json.loads(lattice_canvas.get_attribute("data-projection-counts"))=={"xy":2,"xz":2,"yz":2}
                loc("mode").select_option("lattice-tiles");ready(page,3,mode="lattice-tiles",plane="xy")
                loc("mode").select_option("lattice-count");ready(page,3,mode="lattice-count",plane="3d")
                loc("mode").select_option("lattice-stems");ready(page,3,mode="lattice-stems",plane="3d")
                loc("mode").select_option("hist3d-stat");ready(page,3,mode="hist3d-stat",plane="3d")
                for plane in ("xy","xz","yz"):loc("proj-"+plane).uncheck()
                loc("mode").select_option("lattice-bars");ready(page,3,mode="lattice-bars",plane="3d")
            loc("heightMetric").select_option("unique")
            loc("mode").select_option("scatter");loc("plane").select_option("yz");ready(page,3,mode="scatter",plane="yz")
            assert list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))==before
            print("PASS exact N/Z lattice, signed heights, explicit statistics, offsets and raw export invariance",path,flush=True)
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
            assert not errors,errors
            assert studio.evaluate("(e)=>e.scrollWidth<=e.clientWidth+4"),"Studio horizontal overflow"
            print("PASS Studio browser case",path,width,"3 reversible format cycles, weighted bins, multi-panel cohort, exports and restored local session",flush=True)
        except Exception:
            print('STUDIO FAILURE',path,width,json.dumps(diagnostics(page),ensure_ascii=False),'page errors',errors,flush=True)
            raise
        finally:context.close()
    browser.close()
