"""Five independent real-browser action sequences. No PASS from clickability alone.

Invoked by nuclear_3d_browser.py on the built website and on live acceptance.
Synthetic fixtures exercise UI behavior; evaluated source files stay unchanged.
Each successful download is read from disk, parsed, and retained with SHA-256.
"""
import csv
import hashlib
import io
import json
import os
import re
import subprocess
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

WEIGHTED = b"X,Y,Z,w,comment\n0,0,-2,1,synthetic\n0,0,2,3,synthetic\n1,1,4,-1,negative\n2,2,6,,missing\n"
NUCLEAR = b"Z,N,A,nuclide,state,value,sigma,unit,d3n,d3p,d5n,d5p\n50,50,100,100Sn,g,1.00,0.10,MeV,1,2,3,4\n50,51,101,101Sn,g,2.00#,?,MeV,1,,5,\n50,52,102,102Sn,g,3.00,0.20,MeV,1,2,,4\n50,53,103,103Sn,m,4.00,0.30,MeV,1,2,6,7\n"
CHART = b"Z,N,A,nuclide,state,measurement_id,value [keV],value [keV]_sigma,Other [fm],comment\n50,66,116,116Sn,g,a,10.000#,0.1#,3.5,test one\n50,67,117,117Sn,g,b,20,0.2,3.6,test two\n"


def run_action_audit(browser, base, route_handler, ready, browser_name="chromium"):
    evidence = Path(os.environ.get("STUDIO_EVIDENCE_DIR", "studio-ui-evidence")) / ("action-audit" if browser_name == "chromium" else "action-audit-" + browser_name)
    evidence.mkdir(parents=True, exist_ok=True)
    records, failures, inventories = [], [], []
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()

    def persist():
        report = {"commit": commit, "base": base, "scope": "built site" if route_handler else "live site",
                  "browser": browser.version, "browser_engine": browser_name, "records": records, "failed_sequences": failures,
                  "button_inventory": inventories}
        (evidence / "ACTION_ACCEPTANCE.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        with (evidence / "ACTION_ACCEPTANCE.csv").open("w", encoding="utf-8", newline="") as stream:
            out = csv.DictWriter(stream, fieldnames=["sequence", "page", "viewport", "action", "result", "evidence", "screenshot", "verified_buttons"])
            out.writeheader()
            for row in records:
                out.writerow({**row, "evidence": json.dumps(row["evidence"], ensure_ascii=False),
                              "verified_buttons": ";".join(row.get("verified_buttons", []))})
        verified = {(r["sequence"], button) for r in records if r["result"] == "PASS"
                    for button in r.get("verified_buttons", [])}
        with (evidence / "ACTION_INVENTORY.csv").open("w", encoding="utf-8", newline="") as stream:
            out = csv.writer(stream)
            out.writerow(["sequence", "page", "viewport", "button_id", "label", "initially_disabled", "action_result"])
            for row in inventories:
                out.writerow([row["sequence"], row["page"], row["viewport"], row["id"], row["label"],
                              row["disabled"], "PASS" if (row["sequence"], row["id"]) in verified else "NOT_RUN"])

    cases = [("lab/", 1200, "weighted-outputs"), ("zh-hans/lab/", 390, "preview-xlsx"),
             ("CoN_PT/", 850, "chart-sync"), ("fi/lab/", 768, "pairing"),
             ("ja/lab/", 390, "race-projection"),
             ("de/lab/", 960, "table-navigation"), ("fr/lab/", 850, "row-edit"),
             ("lab/", 1200, "session-preflight"), ("CoN_PT/", 850, "format-reset"),
             ("zh-hans/lab/", 390, "scientific-actions")]
    for index, (path, width, name) in enumerate(cases, 1):
        context = browser.new_context(viewport={"width": width, "height": 920}, has_touch=width < 500,
                                      accept_downloads=True, service_workers="block")
        if route_handler:
            context.route("**/*", route_handler)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        stem = f"pass{index}-{name}"
        try:
            page.goto(base + path, wait_until="domcontentloaded", timeout=90000)
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.chartReady==='true'", timeout=120000)
            root = page.locator("[data-nuclide-chart]")
            studio = root.locator("[data-nc-studio]")
            page.wait_for_function("document.querySelector('[data-nc-studio]')?.dataset.studioMounted==='true'", timeout=60000)
            if not studio.evaluate("(e)=>e.open"):
                studio.locator("summary").first.click()
            ready(page, source="ame")
            hub = studio.locator("[data-studio-data-hub]")
            table = studio.locator("[data-studio-data-table]")
            receipt_box = studio.locator("[data-studio-file-receipt]")
            buttons = studio.locator("button[data-studio-action]").evaluate_all(
                "(all)=>all.map(b=>({id:b.dataset.studioAction,label:b.textContent.trim(),disabled:b.disabled}))")
            for item in buttons:
                inventories.append({"sequence": index, "page": path, "viewport": width, **item})
            persist()

            def reveal(item):
                item.evaluate("(e)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true}")
                return item

            def loc(key):
                return reveal(studio.locator("[data-studio='" + key + "']"))

            def action(key):
                return reveal(studio.locator("[data-studio-action='" + key + "']"))

            def rev():
                return int(studio.get_attribute("data-studio-revision") or 0)

            def capture(label, item=None):
                file = stem + "-" + label + ".png"
                if item is not None:
                    reveal(item).scroll_into_view_if_needed()
                    item.screenshot(path=str(evidence / file), animations="disabled")
                else:
                    page.screenshot(path=str(evidence / file), animations="disabled")
                return file

            def record(label, detail, screenshot="", verified_buttons=()):
                records.append({"sequence": index, "page": path, "viewport": width, "action": label,
                                "result": "PASS", "evidence": detail, "screenshot": screenshot,
                                "verified_buttons": list(verified_buttons)})
                print("ACTION PASS", stem, label, json.dumps(detail, ensure_ascii=False), flush=True)
                persist()

            def download(key, check):
                item = action(key)
                assert item.is_enabled(), key + " unexpectedly disabled"
                previous = int(item.get_attribute("data-studio-action-count") or 0)
                item.scroll_into_view_if_needed()
                try:
                    with page.expect_download(timeout=60000) as event:
                        item.click()
                    download = event.value
                except Exception as exc:
                    diagnostic = {"button": key, "before": previous,
                                  "after": item.get_attribute("data-studio-action-count"),
                                  "handler_state": item.get_attribute("data-studio-action-state"),
                                  "last_action": studio.get_attribute("data-studio-last-action"),
                                  "action_error": studio.get_attribute("data-studio-action-error"),
                                  "receipt": studio.locator("[data-studio-action-receipt]").inner_text()}
                    print("DOWNLOAD FAILURE DIAGNOSTICS", json.dumps(diagnostic, ensure_ascii=False), flush=True)
                    raise AssertionError(diagnostic) from exc
                assert int(item.get_attribute("data-studio-action-count") or 0) == previous + 1
                assert download.failure() is None, download.failure()
                data = Path(download.path()).read_bytes()
                assert data, key + " empty download"
                detail = check(data)
                file = stem + "-" + str(len(records)) + "-" + re.sub(r"[^A-Za-z0-9._-]", "_", download.suggested_filename)
                (evidence / file).write_bytes(data)
                record(key, {"file": file, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(),
                             "verified": detail}, verified_buttons=[key])
                return data

            def csv_rows(data, sep=","):
                return list(csv.DictReader(io.StringIO(data.decode("utf-8-sig")), delimiter=sep))

            def count_csv(data, count, sep=","):
                rows = csv_rows(data, sep)
                assert len(rows) == count, (len(rows), count)
                return {"rows": count, "columns": list(rows[0]) if rows else []}

            def workbook(data, expected):
                with zipfile.ZipFile(io.BytesIO(data)) as book:
                    assert book.testzip() is None
                    assert "xl/workbook.xml" in book.namelist()
                    sheet = ET.fromstring(book.read("xl/worksheets/sheet1.xml"))
                    ns = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
                    rows = sheet.findall(".//x:sheetData/x:row", ns)
                    assert len(rows) == expected + 1, (len(rows), expected + 1)
                    return {"worksheet_rows_including_header": len(rows), "zip_crc": "verified"}

            def ready_file(count, mode=None):
                page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='applied'", timeout=60000)
                ready(page, count, source="local", mode=mode)
                assert hub.get_attribute("data-source-rows") == str(count)
                assert hub.locator("[data-studio-source-used]").is_checked()

            def upload(data, filename="audit.csv", count=4, mode=None):
                action("open-input-editor").click()
                loc("autoApplyFile").check()
                loc("local-file").set_input_files({"name": filename, "mimeType": "application/octet-stream", "buffer": data})
                ready_file(count, mode)

            def empty_source(source="empty"):
                page.wait_for_function("(s)=>document.querySelector('[data-studio=source]').value===s && document.querySelector('[data-nc-studio]').dataset.studioState==='empty'", arg=source, timeout=60000)
                assert hub.get_attribute("data-source-rows") == "0"
                assert not hub.locator("[data-studio-source-used]").is_checked()

            def axis(control, label):
                choices = loc(control).evaluate("(e)=>Array.from(e.options,o=>[o.value,o.textContent])")
                keys = [k for k, v in choices if v == label]
                assert len(keys) == 1, (control, label, choices)
                return keys[0]

            if name == "weighted-outputs":
                canvas = studio.locator("[data-studio-canvas='0']")
                old_width = canvas.evaluate("(e)=>e.getBoundingClientRect().width")
                for target in (390, 850, 1200):
                    old = rev()
                    page.set_viewport_size({"width":target,"height":920})
                    ready(page, source="ame", after=old)
                    page.wait_for_function("""()=>{const c=document.querySelector('canvas.nc-canvas');return c&&c._cw>0&&Math.abs(c.getBoundingClientRect().width-c._cw)<=3}""", timeout=20000)
                    assert canvas.evaluate("(e)=>e.getBoundingClientRect().width") > 0
                assert abs(canvas.evaluate("(e)=>e.getBoundingClientRect().width")-old_width)<5
                assert not errors, errors
                record("responsive resize replay", {"widths":[390,850,1200],"source":"ame","page_errors":errors})
                action("clear-active-source").click()
                empty_source()
                blocked = ["csv", "txt", "xlsx", "svg", "png", "pdf", "bins-csv", "bar-csv", "full-table-csv", "save-portable-session"]
                assert all(action(k).is_disabled() for k in blocked), [k for k in blocked if action(k).is_enabled()]
                assert loc("local-file").is_enabled()
                record("clear-active-source and empty-state gating", {"disabled": blocked, "picker_enabled": True})
                learn = reveal(studio.locator("[data-studio-learning=input]"))
                toggle = learn.locator("[data-studio-learn=input]")
                toggle.uncheck()
                assert action("learn-apply-input").is_disabled() and action("download-input-example").is_disabled()
                learn.locator("[data-studio-example-menu=input]").select_option("weighted")
                assert toggle.is_checked()
                old = rev()
                sample = download("download-input-example", lambda b: count_csv(b, 4))
                action("learn-apply-input").click()
                assert hub.get_attribute("data-draft-status") == "draft" and rev() == old
                assert hub.get_attribute("data-source-rows") == "0"
                record("learn-apply-input", {"draft_only": True, "source_rows": 0}, capture("draft", studio.locator("[data-studio-draft-table]")))
                toggle.uncheck()
                assert action("learn-apply-input").is_disabled() and action("download-input-example").is_disabled()
                loc("autoApplyFile").check()
                loc("local-file").set_input_files({"name": "weighted-example.csv", "mimeType": "text/csv", "buffer": sample})
                ready_file(4)
                record("CSV automatic apply", {"rows": 4, "receipt": receipt_box.inner_text()})
                loc("workspaceMode").select_option("studio3d")
                assert [loc(k).input_value() for k in ("x","y","z")] == [axis("x","X"),axis("y","Y"),axis("z","Z")]
                record("Cartesian default axis identity", {"axes":["X","Y","Z"],"generic_Z_not_proton_number":True})
                loc("mode").select_option("heat-weighted");loc("plane").select_option("xy");loc("binMode").select_option("uniform")
                loc("weight").select_option(axis("weight", "w"))
                ready(page, 4, source="local", mode="heat-weighted")
                assert loc("weightEnabled").is_checked()

                def weighted(data, value):
                    rows = csv_rows(data)
                    assert sum(int(r["count"]) for r in rows) == 4
                    targets = [r for r in rows if r["count"] == "2"]
                    assert len(targets) == 1, {"expected_duplicate_xy_bin":True,"bins":rows}
                    target = targets[0]
                    assert target["base_x_column"] == "X" and target["base_y_column"] == "Y" and target["aggregate_column"] == "Z", target
                    assert abs(float(target["weightedMean"]) - value) < 1e-12
                    assert target["single_point_index"] == ""
                    singles=[r for r in rows if r["count"]=="1"]
                    assert sorted(int(r["single_point_index"]) for r in singles)==[2,3], singles
                    return {"count": 4, "two_record_weighted_mean": value, "weightCount": target["weightCount"],"single_point_indexes":[2,3]}

                download("bins-csv", lambda b: weighted(b, 1))
                old = rev()
                loc("weightEnabled").uncheck();ready(page, 4, source="local", mode="heat-weighted", after=old)
                assert loc("weight").input_value() == axis("weight", "w")
                download("bins-csv", lambda b: weighted(b, 0))
                record("weight toggle and retained column", {"weighted_mean": 1, "unit_mean": 0}, capture("weighted-plot", studio.locator("[data-studio-canvas='0']")))
                full = download("full-table-csv", lambda b: count_csv(b, 4))
                txt = download("full-table-txt", lambda b: count_csv(b, 4, "\t"))
                assert csv_rows(full) == csv_rows(txt, "\t")
                download("full-table-xlsx", lambda b: workbook(b, 4))
                download("csv", lambda b: count_csv(b, 4))
                def svg_check(b):
                    node = ET.fromstring(b)
                    assert node.tag.endswith("svg") and node.get("viewBox")
                    assert not re.search(rb"\b(?:NaN|Infinity|undefined)\b", b)
                    return {"root": "svg", "viewBox": node.get("viewBox")}
                def png_check(b):
                    assert b.startswith(b"\x89PNG\r\n\x1a\n") and b[12:16] == b"IHDR"
                    w, h = int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")
                    assert w > 0 and h > 0
                    return {"width": w, "height": h}
                def pdf_check(b):
                    assert b.startswith(b"%PDF-") and b"%%EOF" in b[-2048:]
                    return {"format": "PDF", "eof": True}
                download("svg", svg_check);download("png", png_check);download("pdf", pdf_check)
                old = rev();loc("mode").select_option("scatter");ready(page, 4, mode="scatter", after=old)
                assert action("bins-csv").is_disabled() and action("csv").is_enabled()
                record("mode-specific output state", {"scatter_bins_disabled": True, "point_csv_enabled": True})

            elif name == "preview-xlsx":
                upload(WEIGHTED)
                original = download("full-table-csv", lambda b: count_csv(b, 4))
                loc("autoApplyFile").uncheck()
                old = rev()
                text = "X [eV]\tY [us]\n1\t2\n2\t4\n3\t6\n"
                loc("local-file").set_input_files({"name": "utf16.txt", "mimeType": "text/plain", "buffer": text.encode("utf-16")})
                page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='loaded'")
                assert hub.get_attribute("data-source-rows") == "4" and rev() == old
                assert hub.get_attribute("data-draft-status") == "draft"
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == original
                record("UTF-16 preview without replacement", {"active_rows": 4, "draft_rows": 3}, capture("preview", studio.locator("[data-studio-draft-table]")))
                action("apply-local").click()
                ready_file(3, "chain1d")
                assert loc("chainType").input_value() == "xy"
                record("apply-local creates true independent XY", {"rows": 3, "mode": "chain1d"})
                xlsx = download("full-table-xlsx", lambda b: workbook(b, 3))
                loc("autoApplyFile").check()
                loc("local-file").set_input_files({"name": "roundtrip.xlsx", "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "buffer": xlsx})
                ready_file(3, "chain1d")
                assert loc("inputSheet").is_visible()
                record("XLSX roundtrip", {"rows": 3, "worksheet_selector": True}, capture("xy", studio.locator("[data-studio-chain-canvas]")) if studio.locator("[data-studio-chain-canvas]").count() else "")
                before = download("full-table-csv", lambda b: count_csv(b, 3))
                old = rev()
                loc("local-file").set_input_files({"name": "bad.csv", "mimeType": "text/csv", "buffer": b"X,Y\n1,2,3\n"})
                page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='error'")
                assert rev() == old and hub.get_attribute("data-source-rows") == "3"
                assert download("full-table-csv", lambda b: count_csv(b, 3)) == before
                record("malformed file nonreplacement", {"source_preserved": True, "file_state": "error"})
                loc("local-file").set_input_files({"name":"bad-uncertainty.csv","mimeType":"text/csv","buffer":b"X,Y,Y_sigma\n1,2,-0.1\n"})
                page.wait_for_function("document.querySelector('[data-studio-file-receipt]').dataset.state==='error' && document.querySelector('[data-studio-file-receipt]').textContent.includes('Invalid paired uncertainty')")
                assert rev()==old and hub.get_attribute("data-source-rows")=="3"
                assert download("full-table-csv",lambda b:count_csv(b,3))==before
                record("invalid generic uncertainty cannot replace applied source",{"source_preserved":True,"rows":3})
                draft = loc("local-text").input_value()
                loc("local-text").fill("X,Y\n1,2\n2,4\n3,6\n4,8\n")
                action("restore-draft").click()
                assert loc("local-text").input_value() == draft
                assert not studio.get_attribute("data-studio-action-error")
                record("restore-draft", {"restored_exact_text": True, "stale_error_cleared": True})
                download("chain-csv", lambda b: count_csv(b, 3))

            elif name == "chart-sync":
                upload(WEIGHTED)
                loc("source").select_option("mine");empty_source("mine")
                action("open-chart-my-data").click()
                chart_text = reveal(root.locator("[name=nc-mine-text]"))
                assert chart_text.evaluate("(e)=>document.activeElement===e")
                record("open-chart-my-data", {"focused_actual_chart_editor": True})
                chart_file = reveal(root.locator("[name=nc-mine-file]"))
                chart_file.set_input_files({"name": "chart.csv", "mimeType": "text/csv", "buffer": CHART})
                ready(page, 2, source="mine")
                first = download("full-table-csv", lambda b: count_csv(b, 2))
                assert b"10.000#" in first and b"0.1#" in first and b"test one" in first
                loc("z").select_option(axis("z", "Other [fm]"))
                ready(page, 2, source="mine")
                old = rev()
                chart_file.set_input_files({"name": "invalid.csv", "mimeType": "text/csv", "buffer": b"bad\ntext\n"})
                page.wait_for_function("document.querySelector('.nc-mine-status').dataset.mineReady!=='true'")
                assert rev() == old and hub.get_attribute("data-source-rows") == "2"
                assert download("full-table-csv", lambda b: count_csv(b, 2)) == first
                record("invalid Chart My Data preserves applied snapshot", {"rows": 2, "revision_unchanged": True})
                replacement = CHART.splitlines()[0] + b"\n" + CHART.splitlines()[1].replace(b"10.000#", b"11.000#") + b"\n"
                chart_file.set_input_files({"name": "chart-replacement.csv", "mimeType": "text/csv", "buffer": replacement})
                ready(page, 1, source="mine", after=old)
                assert loc("z").input_value() == axis("z", "Other [fm]")
                latest = download("full-table-csv", lambda b: count_csv(b, 1))
                assert b"11.000#" in latest and b"10.000#" not in latest
                record("same-schema Chart My Data replacement", {"rows": 1, "axis_retained": "Other [fm]"}, capture("chart-table", table))
                reveal(root.locator("[data-nc=mine-clear]")).click();empty_source("mine")
                record("Chart My Data clear", {"linked_rows": 0, "active_indicator": False})
                loc("source").select_option("local");ready(page, 4, source="local")
                assert hub.get_attribute("data-source-rows") == "4"
                record("independent Studio file survived Chart clear", {"local_rows": 4})

            elif name == "pairing":
                upload(NUCLEAR)
                loc("workspaceMode").select_option("studio3d")
                loc("mode").select_option("scatter")
                ready(page, 4, source="local", mode="scatter")
                original = download("full-table-csv", lambda b: count_csv(b, 4))
                for gate, count in [("p3n", 4), ("p3p", 3), ("p5n", 3), ("p5p", 3), ("p5both", 2)]:
                    old = rev()
                    loc("pairingGate").select_option(gate)
                    ready(page, count, source="local", after=old)
                    assert loc("recordFiltersEnabled").is_checked()
                    assert hub.get_attribute("data-source-rows") == "4"
                    download("csv", lambda b, n=count: count_csv(b, n))
                    record("pairing " + gate, {"plot_rows": count, "source_rows": 4})
                loc("recordFiltersEnabled").uncheck();ready(page, 4, source="local")
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == original
                record("disable filters restores source cohort", {"rows": 4}, capture("pairing-restored", studio.locator("[data-studio-canvas='0']")))

            elif name == "race-projection":
                upload(WEIGHTED)
                loc("workspaceMode").select_option("studio3d")
                loc("mode").select_option("scatter");ready(page, 4, source="local", mode="scatter")
                loc("sideBasis").select_option("nuclear")
                loc("exportView").select_option("xy")
                assert action("csv").is_disabled() and action("svg").is_disabled()
                record("unavailable physical projection cannot advertise data/figure export", {"data_disabled": True, "figure_disabled": True})
                loc("sideBasis").select_option("axes")
                page.wait_for_function("!document.querySelector('[data-studio-action=csv]').disabled")
                download("csv", lambda b: count_csv(b, 4))
                record("valid hidden axes projection remains exportable", {"rows": 4})
                loc("exportView").select_option("main")
                # Delay the actual browser file-read promise, not the application
                # handler. The real picker still dispatches a real change event.
                page.evaluate("""()=>{const orig=File.prototype.arrayBuffer;window.auditOriginalRead=orig;
                  File.prototype.arrayBuffer=async function(){if(this.name==='slow.csv'){
                    await new Promise(resolve=>{window.auditRelease=resolve;window.auditStarted=true;});}
                    const b=await orig.call(this);if(this.name==='slow.csv')window.auditReturned=true;return b;};}""")
                loc("local-file").set_input_files({"name": "slow.csv", "mimeType": "text/csv", "buffer": NUCLEAR})
                page.wait_for_function("window.auditStarted===true")
                assert action("apply-local").is_disabled()
                action("clear-active-source").click();empty_source()
                page.evaluate("()=>window.auditRelease()")
                page.wait_for_function("window.auditReturned===true")
                page.wait_for_function("document.querySelector('[data-studio=source]').value==='empty'")
                assert hub.get_attribute("data-source-rows") == "0"
                assert receipt_box.get_attribute("data-state") == "cancelled"
                page.evaluate("()=>{File.prototype.arrayBuffer=window.auditOriginalRead;}")
                record("cancelled slow file cannot reactivate cleared source", {"source_rows": 0, "file_state": "cancelled"}, capture("cancelled"))
                upload(WEIGHTED)
                record("new file accepted after cancellation", {"source_rows": 4}, capture("recovered", studio.locator("[data-studio-canvas='0']")))
            elif name == "table-navigation":
                raw = ("X,Y,Z,w,comment\n" + "".join(f"{i},{i%5},{i*2},1,row-{i:03d}\n" for i in range(37))).encode()
                upload(raw, count=37)
                loc("workspaceMode").select_option("studio3d")
                for k, label in [("x", "X"), ("y", "Y"), ("z", "Z")]:
                    loc(k).select_option(axis(k, label))
                ready(page, 37, source="local")
                reveal(table)
                page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.totalRows==='37'")
                size = reveal(table.locator("[data-studio-table-page-size]"))
                size.select_option("10")
                assert table.locator("tbody tr").count() == 10
                assert table.get_attribute("data-page") == "1"
                assert action("table-prev").is_disabled()
                action("table-next").click()
                assert table.get_attribute("data-page") == "2"
                assert table.locator("tbody tr").first.get_attribute("data-studio-source-row") == "11"
                action("table-prev").click()
                assert table.get_attribute("data-page") == "1"
                record("full-source pagination", {"page_size": 10, "rows": 37, "forward_and_back": True},
                       capture("table-page", table), ["table-next", "table-prev"])
                search = reveal(table.locator("[data-studio-table-search]"))
                search.fill("row-031")
                assert table.locator("tbody tr").count() == 1
                assert "row-031" in table.locator("tbody").inner_text()
                assert action("table-next").is_disabled()
                search.fill("")
                old = rev()
                loc("xmin").fill("5");loc("xmin").dispatch_event("change")
                loc("xmax").fill("10");loc("xmax").dispatch_event("change")
                ready(page, 6, source="local", after=old)
                page.wait_for_function("document.querySelector('[data-studio-data-table]').dataset.plotRows==='6'")
                reveal(table.locator("[data-studio-cohort-only]")).check()
                assert table.locator("tbody tr").count() == 6
                assert table.get_attribute("data-total-rows") == "37"
                download("full-table-csv", lambda b: count_csv(b, 37))
                download("csv", lambda b: count_csv(b, 6))
                record("table search and plot-cohort-only", {"source": 37, "plot": 6})
                preview = reveal(studio.locator("[data-studio-draft-table]"))
                action("draft-next").click()
                assert preview.get_attribute("data-page") == "2"
                assert preview.locator("tbody tr").count() == 12
                action("draft-prev").click()
                assert preview.get_attribute("data-page") == "1"
                record("draft preview pagination", {"total": 37, "page_two_rows": 12}, verified_buttons=["draft-next", "draft-prev"])
                action("clear-active-source").click();empty_source()
                assert action("table-next").is_disabled() and action("table-prev").is_disabled()
                assert size.is_disabled() and search.is_disabled()
                assert preview.get_attribute("data-total-rows") == "37"
                record("clear active source preserves independent draft", {"table_controls_disabled": True, "draft_rows": 37},
                       verified_buttons=["clear-active-source"])
                action("clear-local").click()
                assert loc("local-text").input_value() == ""
                assert hub.get_attribute("data-draft-status") == "empty"
                assert action("draft-next").is_disabled()
                record("clear local removes draft", {"draft_empty": True}, verified_buttons=["clear-local"])

            elif name == "row-edit":
                upload(NUCLEAR)
                original = download("full-table-csv", lambda b: count_csv(b, 4))
                action("open-input-editor").click()
                loc("rowNuclide").fill("100Sn");loc("rowState").fill("g")
                loc("rowValue").fill("8.5");loc("rowSigma").fill("")
                loc("rowReference").fill("Synthetic browser audit, not measured")
                old_draft=loc("local-text").input_value()
                loc("rowUnit").fill("keV");action("update-input-row").click()
                assert loc("local-text").input_value()==old_draft and "unit differs" in studio.get_attribute("data-studio-action-error")
                loc("rowUnit").fill("MeV");loc("rowZ").fill("51");action("update-input-row").click()
                assert loc("local-text").input_value()==old_draft and "differs from selected identity" in studio.get_attribute("data-studio-action-error")
                loc("rowZ").fill("50");loc("rowN").fill("50")
                record("row update rejects incompatible coordinate or unit", {"draft_unchanged":True,"active_rows":4})
                action("update-input-row").click()
                draft = csv_rows(loc("local-text").input_value().encode())
                row = next(r for r in draft if r["nuclide"] == "100Sn")
                assert float(row["value"]) == 8.5 and row["sigma"] == ""
                assert float(row["baseline_value"]) == 1.0 and row["source_kind"].startswith("User-defined hypothetical")
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == original
                record("update row edits draft only", {"value": 8.5, "baseline": 1.0, "sigma": "unknown"},
                       verified_buttons=["update-input-row"])
                loc("rowAnnotation").fill("Browser audit label")
                action("set-row-annotation").click()
                assert next(r for r in csv_rows(loc("local-text").input_value().encode()) if r["nuclide"] == "100Sn")["annotation"] == "Browser audit label"
                record("row annotation", {"annotation": "Browser audit label"}, verified_buttons=["set-row-annotation"])
                loc("rowNuclide").fill("104Sn");loc("rowZ").fill("50");loc("rowN").fill("54")
                loc("rowValue").fill("5");loc("rowSigma").fill("0.2");loc("rowUnit").fill("MeV")
                action("add-input-row").click()
                assert len(csv_rows(loc("local-text").input_value().encode())) == 5
                assert hub.get_attribute("data-source-rows") == "4"
                draftfile = download("save-input-csv", lambda b: count_csv(b, 5))
                assert any(r["nuclide"] == "104Sn" for r in csv_rows(draftfile))
                record("add row without changing active source", {"draft": 5, "active": 4}, verified_buttons=["add-input-row"])
                old = rev();action("apply-local").click();ready(page, 5, source="local", after=old)
                applied = download("full-table-csv", lambda b: count_csv(b, 5))
                assert next(r for r in csv_rows(applied) if r["nuclide"] == "100Sn")["annotation"] == "Browser audit label"
                record("apply edited draft", {"active": 5}, verified_buttons=["apply-local"])
                action("delete-input-row").click()
                assert len(csv_rows(loc("local-text").input_value().encode())) == 4
                assert hub.get_attribute("data-source-rows") == "5"
                old = rev();action("apply-local").click();ready(page, 4, source="local", after=old)
                deleted = download("full-table-csv", lambda b: count_csv(b, 4))
                assert all(r["nuclide"] != "104Sn" for r in csv_rows(deleted))
                record("delete explicit row and apply", {"active": 4, "removed": "104Sn"},
                       capture("row-edited", table), ["delete-input-row", "apply-local"])

            elif name == "session-preflight":
                upload(WEIGHTED)
                loc("workspaceMode").select_option("studio3d")
                loc("x").select_option(axis("x", "X"));loc("y").select_option(axis("y", "Y"));loc("z").select_option(axis("z", "Z"))
                loc("weight").select_option(axis("weight", "w"))
                old = rev();loc("xmax").fill("1");loc("xmax").dispatch_event("change")
                ready(page, 3, source="local", after=old)
                saved = download("save-portable-session", lambda b: {"keys": len(list(csv.reader(io.StringIO(b.decode("utf-8-sig")), delimiter="\t")))})
                pairs = dict(list(csv.reader(io.StringIO(saved.decode("utf-8-sig")), delimiter="\t"))[1:])
                assert pairs["source"] == "local" and pairs["weightEnabled"] == "true"
                assert pairs["xmax"] == "1" and pairs["local_table"].startswith("TABLE\n")
                source_bytes = download("full-table-csv", lambda b: count_csv(b, 4))
                draft = loc("local-text").input_value()
                def bad_session(changes):
                    candidate = {**pairs, **changes}
                    stream = io.StringIO()
                    csv.writer(stream, delimiter="\t", lineterminator="\n").writerows([["key", "value"], *candidate.items()])
                    before = rev()
                    loc("settings-file").set_input_files({"name":"bad-session.txt","mimeType":"text/plain","buffer":stream.getvalue().encode()})
                    page.wait_for_function("!!document.querySelector('[data-nc-studio]').dataset.studioActionError")
                    assert rev() == before and hub.get_attribute("data-source-rows") == "4"
                    assert loc("local-text").input_value() == draft
                    assert loc("weightEnabled").is_checked() and loc("xmax").input_value() == "1"
                    assert download("full-table-csv", lambda b: count_csv(b, 4)) == source_bytes
                bad_session({"local_table": "TABLE\nX,Y,Z\n9,9,9\n", "nz_gate": json.dumps({"enabled":True,"nMin":90,"nMax":1})})
                bad_session({"local_table": "TABLE\nX,Y,Z\n9,9,9\n", "chain_hidden_series": "{}"})
                bad_session({"rangeX":"true","xmin":"10","xmax":"1"})
                bad_session({"local_table":"TABLE\nX,Y,Z\n1,2\n"})
                record("four malformed session preflight rejections", {"source_and_draft_unchanged": True, "weight_and_range_unchanged": True})
                action("clear-active-source").click();empty_source()
                old = rev()
                loc("settings-file").set_input_files({"name":"session-utf16.txt","mimeType":"text/plain","buffer":saved.decode("utf-8-sig").encode("utf-16")})
                ready(page, 3, source="local", after=old)
                assert hub.get_attribute("data-source-rows") == "4"
                assert loc("weightEnabled").is_checked() and loc("xmax").input_value() == "1"
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == source_bytes
                record("UTF-16 portable session restores applied data and controls", {"source":4,"plot":3,"weight":True},
                       capture("restored-session", studio.locator("[data-studio-canvas='0']")))

            elif name == "format-reset":
                upload(NUCLEAR)
                loc("workspaceMode").select_option("studio3d")
                loc("formatRecipe").select_option("")
                assert action("apply-format-recipe").is_disabled()
                assert action("apply-example-format").is_disabled()
                assert action("reapply-scientific").is_disabled()
                assert action("apply-example-preset").is_disabled()
                original = download("full-table-csv", lambda b: count_csv(b, 4))
                loc("formatRecipe").select_option("projection");old=rev();action("apply-format-recipe").click()
                ready(page, 4, source="local", mode="scatter", plane="xz", after=old)
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == original
                record("apply format recipe without replacing scientific data", {"plane":"xz","rows":4},
                       verified_buttons=["apply-format-recipe"])
                loc("formatRecipe").select_option("paper");old=rev();action("apply-format-recipe").click()
                ready(page, 4, source="local", after=old)
                assert loc("font").input_value() == "14"
                def format_contents(b):
                    p = dict(list(csv.reader(io.StringIO(b.decode("utf-8-sig")), delimiter="\t"))[1:])
                    assert p["schema"] == "nuclear-studio-format-v1" and p["font"] == "14"
                    assert "source" not in p and "x" not in p and "weight" not in p
                    return {"font":14,"workspace":p["workspace"]}
                fmt = download("save-figure-format", format_contents)
                loc("font").fill("10");loc("font").dispatch_event("change")
                old=rev()
                loc("format-file").set_input_files({"name":"format-utf16.txt","mimeType":"text/plain","buffer":fmt.decode("utf-8-sig").encode("utf-16")})
                ready(page, 4, source="local", after=old)
                assert loc("font").input_value() == "14"
                # A deferred resize may advance the rendering revision without
                # changing format or scientific data. Test the actual postcondition:
                # no format-control mutation and unchanged exported source bytes.
                snapshot = """()=>{const s=document.querySelector('[data-nc-studio]');return Array.from(s.querySelectorAll('[data-studio]')).filter(e=>e.matches('input:not([type=file]):not([type=button]),select,textarea')).map(e=>[e.dataset.studio,e.type==='checkbox'?e.checked:e.value]).filter(([k])=>!['active','chainRecord'].includes(k))}"""
                before_controls = page.evaluate(snapshot)
                before = rev()
                loc("format-file").set_input_files({"name":"invalid-format.txt","mimeType":"text/plain","buffer":b"key\tvalue\nschema\tnuclear-studio-format-v1\nworkspace\tstudio3d\nfont\t-100\n"})
                page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioActionError === 'Invalid figure-format range: font'")
                after_controls = page.evaluate(snapshot)
                assert after_controls == before_controls, {"before":before_controls,"after":after_controls,"revision_before":before,"revision_after":rev()}
                assert loc("font").input_value()=="14" and hub.get_attribute("data-source-rows")=="4"
                assert download("full-table-csv", lambda b: count_csv(b, 4)) == original
                assert download("save-figure-format", format_contents) == fmt
                record("figure-format file roundtrip and invalid-format rejection", {"font":14,"active_source_unchanged":True,"controls_unchanged":True,"format_bytes_unchanged":True,"revision_before":before,"revision_after":rev()})
                old=rev();loc("pairingGate").select_option("p5n");ready(page,3,source="local",after=old)
                old=rev();action("reset-style").click();ready(page,3,source="local",mode="scatter",plane="3d",after=old)
                assert loc("recordFiltersEnabled").is_checked()
                record("reset style preserves scientific filters", {"plot":3,"filter":"p5n"}, verified_buttons=["reset-style"])
                old=rev();action("reset-filters").click();ready(page,4,source="local",after=old)
                assert not loc("recordFiltersEnabled").is_checked()
                assert download("full-table-csv", lambda b: count_csv(b,4)) == original
                record("reset filters restores all original source rows", {"plot":4}, capture("reset",studio.locator("[data-studio-canvas='0']")), ["reset-filters"])

            elif name == "scientific-actions":
                upload(NUCLEAR)
                for key,value in [("diffA","10"),("diffSA","2"),("diffB","3"),("diffSB","2"),("diffRho","0.5")]:
                    loc(key).evaluate("(e,v)=>{e.value=v}",value)
                action("difference-calculate").click()
                result = studio.locator("[data-studio-difference]").inner_text()
                assert "3.50000" in result and "Δ =" in result, result
                loc("diffRho").evaluate("(e)=>{e.value=''}")
                action("difference-calculate").click()
                missing = studio.locator("[data-studio-difference]").inner_text()
                assert "Δ/σ" not in missing and "Covariance not specified" in missing, missing
                record("covariance difference calculator", {"difference":7,"sigma":2,"significance":3.5,"unknown_covariance_no_significance":True},
                       verified_buttons=["difference-calculate"])
                before_mass=download("full-table-csv",lambda b:count_csv(b,4))
                action("open-mass-editor").click()
                mass_text=loc("mass-input-text")
                assert not mass_text.input_value().strip()
                assert action("save-mass-csv").is_disabled() and action("recalculate-mass-inputs").is_disabled()
                demo=action("mass-demo-100sn");demo.scroll_into_view_if_needed();demo.click()
                assert demo.get_attribute("data-studio-action-state")=="returned", studio.get_attribute("data-studio-action-error")
                draft=csv_rows(mass_text.input_value().encode())
                assert len(draft)==1 and draft[0]["nuclide"]=="100Sn" and draft[0]["input_kind"]=="hypothetical"
                assert hub.get_attribute("data-source-rows")=="4"
                record("mass template draft postcondition", {"rows":1,"nuclide":"100Sn","active_rows":4},verified_buttons=["mass-demo-100sn"])
                massfile=download("save-mass-csv",lambda b:count_csv(b,1))
                mass_txt=download("save-mass-txt",lambda b:count_csv(b,1,"\t"))
                assert csv_rows(massfile)==csv_rows(mass_txt,"\t")==draft
                row=csv_rows(massfile)[0]
                good=massfile.decode("utf-8-sig").encode("utf-16")
                picker=loc("mass-input-file")
                picker.set_input_files({"name":"mass-utf16.txt","mimeType":"text/plain","buffer":good})
                page.wait_for_function("""()=>document.querySelector('[data-studio-mass-status]').textContent.includes('mass-utf16.txt')""")
                assert csv_rows(mass_text.input_value().encode())==draft
                picker.set_input_files({"name":"bad-mass.csv","mimeType":"text/csv","buffer":b"invalid"})
                page.wait_for_function("""()=>!!document.querySelector('[data-nc-studio]').dataset.studioActionError""")
                assert csv_rows(mass_text.input_value().encode())==draft
                assert download("full-table-csv",lambda b:count_csv(b,4))==before_mass
                record("mass file encoding and nonreplacement", {"utf16":True,"invalid_preserved":True,"active_rows":4,"source_bytes_unchanged":True})
                assert row["nuclide"]=="100Sn" and row["input_kind"]=="hypothetical" and row["unit"]=="keV"
                record("100Sn hypothetical input template is not an applied source", {"input_kind":"hypothetical"},verified_buttons=["mass-demo-100sn"])
                loc("massQuantity").select_option("s2n");loc("massCohort").select_option("affected")
                old=rev();action("recalculate-mass-inputs").click();ready(page,source="local",after=old)
                massrows=csv_rows(loc("local-text").input_value().encode())
                assert len(massrows)==2
                a=next(r for r in massrows if r["nuclide"]=="100Sn")
                b=next(r for r in massrows if r["nuclide"]=="102Sn")
                assert abs(float(a["stencil_shift"])-100)<1e-6 and abs(float(b["stencil_shift"])+100)<1e-6
                assert a["delta_sigma"]=="" and a["value_raw"].endswith("#")
                record("AME-only hypothetical mass recalculation", {"100Sn_S2n_shift_keV":100,"102Sn_S2n_shift_keV":-100,"delta_sigma":"unavailable"},
                       capture("mass-scenario",table),["recalculate-mass-inputs"])
                # Reference is a separate view layer, never a new active source.
                before_reference=download("full-table-csv",lambda b:count_csv(b,2))
                old=rev();loc("ref1Source").select_option("ame");ready(page,source="local",after=old)
                old=rev();action("reference-scatter").click();ready(page,source="local",mode="scatter",after=old)
                canvas=studio.locator("[data-studio-canvas='0']")
                assert int(canvas.get_attribute("data-reference-rendered") or 0)>0
                assert loc("ref1Color").input_value().lower()=="#808080"
                assert hub.get_attribute("data-source-rows")=="2"
                assert download("full-table-csv",lambda b:count_csv(b,2))==before_reference
                action("reference-compare").click()
                comparison=csv_rows(loc("local-text").input_value().encode())
                assert len(comparison)==2 and all(r["match_status"]=="matched" and r["delta_sigma"]=="" for r in comparison)
                assert download("full-table-csv",lambda b:count_csv(b,2))==before_reference
                record("independent evaluated reference and comparison draft", {"reference_points":int(canvas.get_attribute("data-reference-rendered")),"primary_rows":2,"comparison_rows":len(comparison),"source_bytes_unchanged":True},
                       capture("reference-overlay",canvas),["reference-scatter","reference-compare"])
                old=rev();loc("ref1Source").select_option("");ready(page,source="local",after=old)
                old=rev();loc("scientificExample").select_option("sn100_s2n")
                assert rev()==old and loc("source").input_value()=="local"
                assert action("reapply-scientific").is_enabled()
                action("reapply-scientific").click()
                ready(page,source="example:AME2026_S2n_scientific_example.csv",mode="hist3d",after=old)
                page.wait_for_function("document.querySelector('[data-studio-example-guide]').dataset.example==='sn100_s2n'")
                record("explicit scientific example load", {"source":"AME2026_S2n_scientific_example.csv","example":"sn100_s2n"},
                       capture("scientific-example",studio.locator("[data-studio-canvas='0']")),["reapply-scientific"])
            assert not errors, errors
            record("sequence completed", {"page_errors": errors})
        except Exception as exc:
            failure = {"sequence": index, "page": path, "error": repr(exc), "page_errors": errors}
            try:
                failure["diagnostics"] = page.evaluate("""()=>{const s=document.querySelector('[data-nc-studio]');return {last:s?.dataset.studioLastAction,actionError:s?.dataset.studioActionError,receipt:s?.querySelector('[data-studio-action-receipt]')?.textContent,massDraft:s?.querySelector('[data-studio=mass-input-text]')?.value?.slice(0,500)}}""")
            except Exception:
                pass
            failures.append(failure)
            screenshot = stem + "-FAIL.png"
            try:
                page.screenshot(path=str(evidence / screenshot), animations="disabled")
            except Exception:
                screenshot = ""
            records.append({"sequence": index, "page": path, "viewport": width, "action": name,
                            "result": "FAIL", "evidence": failure, "screenshot": screenshot})
            print("ACTION FAIL", json.dumps(failure, ensure_ascii=False), flush=True)
            persist()
        finally:
            context.close()
    persist()
    if failures:
        raise AssertionError(f"Action audit failed: {failures}")
    print("PASS ten independent real-browser action sequences", browser_name, "; verified action receipts", len(records), flush=True)
