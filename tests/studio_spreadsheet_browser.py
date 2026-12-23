"""Verify the spreadsheet → AME → exported data workflow. All new values are synthetic."""
from pathlib import Path
import argparse
import csv
import io
import math
import zipfile
from playwright.sync_api import sync_playwright
from studio_workflow_browser import serve

SN = '50\t81\t-77000\t1.2\n50\t82\t-76500\t\n50\t83\t-71000\t0.8\n'
XY = 'N,Z,value,value_sigma\n80,50,2.1,0.2\n81,50,2.5,0.1\n82,50,3.0,0.3\n82,51,2.2,0.1\n'


def check(browser, base, built, language, width, screenshots=None):
    ctx = browser.new_context(viewport={'width': width, 'height': 850}, accept_downloads=True,
                              has_touch=width < 500, service_workers='block')
    if built:
        ctx.route('**/*', lambda r: serve(r, built.resolve(), base))
    page = ctx.new_page()
    page.set_default_timeout(45000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    suffix = '' if language == 'en' else language + '.html'
    page.goto(base + 'CoN_PT/' + suffix + '?studio=3d', wait_until='domcontentloaded')
    studio = page.locator('[data-nc-studio]')
    page.wait_for_selector('[data-studio-state=ready]')
    assert page.locator('html').get_attribute('lang').split('-')[0] == language

    def button(name):
        return studio.locator(f'[data-studio-action="{name}"]')

    def field(name):
        return studio.locator(f'[data-studio="{name}"]')

    def ready(n):
        page.wait_for_function("""n=>{const s=document.querySelector('[data-nc-studio]').dataset;
          return s.studioState==='ready' && Number(s.studioPoints)===n &&
            !document.querySelector('[data-studio-action=csv]').disabled;}""",arg=n)

    def download(name):
        with page.expect_download() as job:
            button(name).click()
        return job.value.path().read_bytes()

    def table(name):
        raw = download(name).decode('utf-8-sig')
        return list(csv.DictReader(io.StringIO(raw), delimiter='\t' if name.endswith('-txt') else ','))

    def capture(box, kind):
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
        assert box.evaluate('e=>e.getBoundingClientRect().right<=innerWidth+2')
        if screenshots:
            screenshots.mkdir(exist_ok=True, parents=True)
            box.screenshot(path=screenshots/f'{kind}-{language}-{width}.png')

    studio.locator('[data-studio-workflow-step=masses]').click()
    box=studio.locator('[data-sheet=masses]')
    box.locator('summary').click()
    raw=field('mass-input-text')
    paste=box.locator('[data-sheet-paste]')
    assert button('review-masses').is_disabled() and button('accept-masses').is_disabled()
    for bad in [SN+SN, SN.replace('1.2','-1.2'), SN.replace('81','81.1'), SN.replace('1.2','=1+1')]:
        paste.fill(bad)
        button('review-masses').click()
        assert button('accept-masses').is_disabled() and not raw.input_value()
        assert box.locator('[data-sheet-note]').inner_text()
    paste.fill('')
    button('try-three-masses').click()
    assert paste.input_value()==SN.rstrip('\n')
    assert box.locator('tbody tr').count()==3 and not raw.input_value()
    assert box.locator('tbody tr').nth(1).locator('td').nth(2).inner_text()=='—'
    assert float(box.locator('tbody tr').nth(1).locator('td').last.inner_text())==46.541
    capture(box,'masses')
    compare=studio.locator('[data-mass-compare]')
    compare.uncheck()
    assert button('accept-masses').is_disabled()
    button('review-masses').click()
    assert box.locator('th').count()==3
    compare.check()
    button('review-masses').click()
    button('accept-masses').click()
    saved=raw.input_value()
    assert len(list(csv.DictReader(io.StringIO(saved))))==3
    assert studio.locator('[data-mass-list] tbody tr').count()==3
    paste.fill(SN)
    button('review-masses').click()
    assert button('accept-masses').is_disabled() and raw.input_value()==saved
    button('undo-mass-draft').click()
    assert not raw.input_value()
    button('review-masses').click()
    button('accept-masses').click()
    assert raw.input_value()==saved
    by_csv=table('save-mass-csv')
    assert table('save-mass-txt')==by_csv
    assert [r['sigma'] for r in by_csv]==['1.2','','0.8']
    assert all(r['input_kind']=='hypothetical' for r in by_csv)
    with zipfile.ZipFile(io.BytesIO(download('save-mass-xlsx'))) as xlsx:
        assert xlsx.testzip() is None
        assert b'132Sn' in xlsx.read('xl/worksheets/sheet1.xml')
    if language=='en':
        # The AMDC table is off until the reader ticks the box.
        cov=page.locator('input[name=nc-amdc-covariance]')
        assert not cov.is_checked()
        cov.evaluate('e=>e.click()')
        page.wait_for_function("()=>document.querySelector('[data-nuclide-chart]').dataset.covarianceStatus==='AMDC'",timeout=60000)
    field('massQuantity').select_option('s2n')
    button('mass-delta-3d').click()
    ready(5)
    results=table('full-table-csv')
    expected=dict(zip(range(131,136), [-278.343,-46.541,404.452,46.541,-126.109]))
    assert len(results)==5 and {int(r['A']) for r in results}==set(expected)
    for r in results:
        assert math.isclose(float(r['stencil_shift']),expected[int(r['A'])],abs_tol=1e-8)
        assert not r['delta_sigma']
        assert bool(r['sigma'])==(int(r['A']) not in {132,134})
        assert r['reference_edition']=='AME2026'
    button('compare-three-panels').click()
    page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioPanels==='3'")
    # Exercise the actual chart checkbox, including when its parent section is collapsed.
    # An old active table remains readable. A newly exported plot needs a fresh result.
    if language=='en':
        status=studio.locator('[data-studio-mass-status]')
        cov=page.locator('input[name=nc-amdc-covariance]')
        assert cov.is_checked()
        assert 'partial AMDC 3' in status.text_content() and 'other or unknown 2' in status.text_content()
        assert math.isclose(float(next(r['sigma'] for r in results if r['A']=='131')),2.1455500201503233,abs_tol=1e-10)
        cov.evaluate('e=>e.click()')
        assert not cov.is_checked()
        page.wait_for_function("""()=>document.querySelector('[data-nc-studio]').dataset.studioState==='ready'
          && document.querySelector('[data-studio-action=csv]').disabled
          && document.querySelector('[data-studio-action=compare-three-panels]').disabled""")
        button('recalculate-mass-inputs').click()
        ready(5)
        assert 'diagonal 3' in status.text_content() and 'other or unknown 2' in status.text_content()
        diag=table('full-table-csv')
        assert math.isclose(float(next(r['sigma'] for r in diag if r['A']=='131')),2.1458895065683135,abs_tol=1e-10)
        assert {(r['A'],r['value'],r['delta']) for r in results}=={(r['A'],r['value'],r['delta']) for r in diag}
        cov.evaluate('e=>e.click()')
        page.wait_for_function("""()=>document.querySelector('[data-studio-action=csv]').disabled""")
        button('mass-delta-3d').click()
        ready(5)
        assert 'partial AMDC 3' in status.text_content()
        print('PASS AMDC → diagonal → AMDC, mixed coverage, unchanged values, stale plot blocked',flush=True)
    button('open-input-editor').click()
    draft=field('local-text')
    draft.fill(XY)
    assert button('compare-three-panels').is_disabled() and button('csv').is_disabled()
    button('apply-local').click()
    ready(4)
    previous=draft.input_value()
    cells=studio.locator('[data-sheet=cells]')
    cells.locator('summary').click()
    assert cells.locator('[data-sheet-key]').input_value()=='value'
    block=cells.locator('[data-sheet-paste]')
    block.fill('3.6\t0\n4.20\t-0.7')
    button('review-cells').click()
    assert button('accept-cells').is_disabled() and draft.input_value()==previous
    block.fill('3.6\t0\n4.20\t')
    button('review-cells').click()
    assert button('accept-cells').is_enabled() and cells.locator('tbody tr').count()==4
    capture(cells,'cells')
    cells.locator('[data-sheet-row]').fill('2')
    assert button('accept-cells').is_disabled()
    cells.locator('[data-sheet-row]').fill('1')
    button('review-cells').click()
    button('accept-cells').click()
    assert button('csv').is_disabled() and button('undo-cells').is_enabled()
    button('undo-cells').click()
    assert draft.input_value()==previous and button('csv').is_enabled()
    # Direct Excel-style paste into an already activated cell goes to review.
    studio.locator('[data-edit-cell="1-value"]').click()
    cell=studio.locator('[data-studio-draft-preview] input').first
    cell.evaluate("""e=>{const ev=new Event('paste',{bubbles:true,cancelable:true});
      Object.defineProperty(ev,'clipboardData',{value:{getData:()=> '3.6\\t0\\n4.20\\t'}});
      e.dispatchEvent(ev)}""")
    assert button('accept-cells').is_enabled() and draft.input_value()==previous
    button('accept-cells').click()
    button('apply-local').click()
    ready(4)
    assert button('undo-cells').is_disabled()
    changed=table('full-table-csv')
    assert [(r['value'],r['value_sigma']) for r in changed[:2]]==[('3.6','0'),('4.20','')]
    assert not errors,errors
    print('PASS',language,width,'bulk ME, 5 S2n shifts, σ, 3 panels, stale protection, 2×2 paste, undo, CSV, TXT and XLSX',flush=True)
    ctx.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--built',type=Path)
    parser.add_argument('--base-url',default='https://gezhuang0717.github.io/')
    parser.add_argument('--browser',choices=['chromium','webkit'],default='chromium')
    parser.add_argument('--browser-executable')
    parser.add_argument('--languages',nargs='+',default=['en','zh'])
    parser.add_argument('--screenshots',type=Path)
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=getattr(pw,args.browser).launch(executable_path=args.browser_executable)
        for i,language in enumerate(args.languages):
            check(browser,args.base_url.rstrip('/')+'/',args.built,language,390 if i%2 else 1280,args.screenshots)
        browser.close()
