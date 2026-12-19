"""Reproduce the Studio table, chart transfer and AME workflow on a built tree or live host.
Use a fresh Playwright context. All input values here are synthetic.
"""
from pathlib import Path
import argparse
import csv
import io
import mimetypes
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright


def serve(route, root, base):
    current = urlsplit(route.request.url)
    origin = urlsplit(base)
    if (origin.scheme, origin.netloc) != (current.scheme, current.netloc) or not current.path.startswith(origin.path):
        route.abort()
        return
    path = (root / unquote(current.path[len(origin.path):])).resolve()
    if path.is_dir():
        path = path / 'index.html'
    if not path.is_relative_to(root) or not path.is_file():
        route.fulfill(status=404, body='Missing asset')
        return
    route.fulfill(path=path, content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream')


def rows(text):
    return list(csv.DictReader(io.StringIO(text)))


def check(browser, base, built, width):
    context = browser.new_context(viewport={'width': width, 'height': 905}, service_workers='block',
                                  has_touch=width < 500, accept_downloads=True)
    if built:
        context.route('**/*', lambda r: serve(r, built.resolve(), base))
    page = context.new_page()
    page.set_default_timeout(60000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base+'CoN_PT/?studio=3d', wait_until='domcontentloaded')
    studio = page.locator('[data-nc-studio]')
    def action(name):
        return studio.locator(f'[data-studio-action="{name}"]')
    def field(name):
        return studio.locator(f'[data-studio="{name}"]')
    def mass(name):
        return studio.locator(f'[data-mass-row-field="{name}"]')
    def ready(count=None):
        page.wait_for_function("""n=>{
          const s=document.querySelector('[data-nc-studio]')?.dataset;
          return s?.studioState==='ready' && (n===null||Number(s.studioPoints)===n);
        }""",arg=count)
    def export():
        with page.expect_download() as downloaded:
            action('full-table-csv').click()
        return rows(downloaded.value.path().read_text(encoding='utf-8-sig'))

    ready()
    page.wait_for_function("Math.abs(document.querySelector('[data-nc-studio]').getBoundingClientRect().top)<80")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
    show = studio.locator('[data-show-data-table]')
    table = studio.locator('[data-studio-data-table]')
    search = studio.locator('[data-studio-table-search]')
    assert show.is_checked() and table.is_visible()
    # First click in the standalone view may trigger a lazy reaction-table
    # request. Its loading state must never swallow the row's click.
    search.fill('132Sn')
    table.locator('[data-me-at="50,82"]').click()
    assert mass('Z').input_value()=='50' and mass('N').input_value()=='82'
    assert '76546.541' in studio.locator('[data-row-ame]').inner_text()
    search.fill('')
    show.uncheck()
    studio.locator('[data-start-sn]').click()
    ready(190)
    assert not table.is_visible()
    page.reload(wait_until='domcontentloaded')
    ready()
    assert not show.is_checked() and not table.is_visible()
    studio.locator('[data-start-sn]').click()
    ready(190)
    show.check()
    search.fill('132Sn')
    assert table.locator('tbody tr').count()==1
    assert '3073.91' in table.locator('tbody tr').first.inner_text()
    canvas = studio.locator('[data-studio-canvas="0"]')
    assert canvas.get_attribute('data-unknown-sigma-rows')=='0'
    assert canvas.get_attribute('data-covariance-counts')=='[32,100,58,0]'
    # A clean snapshot leaves the plotted data exportable until actually edited.
    action('copy-plot-input').click()
    copied=field('local-text')
    original=copied.input_value()
    assert original and action('csv').is_enabled()
    copied.fill(original.replace('3073.91','3074.91',1))
    assert copied.input_value()!=original and action('csv').is_disabled()
    for key in ('copy-all-input','copy-current-input','quick-copy-all'):
        assert action(key).is_disabled()
    action('restore-draft').click()
    assert copied.input_value()==original and action('csv').is_enabled()
    assert action('copy-all-input').is_enabled()
    mode = field('mode').input_value()
    studio.locator('[data-primary-plot]').click()
    assert field('mode').input_value()==mode
    table.locator('[data-me-at="50,82"]').click()
    assert '76546.541' in studio.locator('[data-row-ame]').inner_text()
    assert not mass('value').input_value()
    mass('value').fill('-76526.541')
    mass('sigma').fill('1.0')
    action('upsert-mass-row').click()
    assert float(studio.locator('[data-mass-list] tbody tr td').nth(5).inner_text())==20
    text=field('mass-input-text')
    raw=text.input_value()
    text.fill(raw.replace('1.0,keV','-1.0,keV'))
    assert action('mass-delta-3d').is_disabled()
    text.fill(raw)
    compare=studio.locator('[data-mass-compare]')
    compare.uncheck()
    assert action('mass-delta-3d').is_disabled()
    action('plot-masses-alone').click()
    ready(1)
    records=export()
    assert len(records)==1 and 'ame_value' not in records[0]
    compare.check()
    field('massQuantity').select_option('s2n')
    action('mass-delta-3d').click()
    ready(2)
    result=export()
    assert {r['nuclide']:float(r['stencil_shift']) for r in result}=={'132Sn':-20,'134Sn':20}
    assert all(not r['delta_sigma'] for r in result)
    assert all(abs(float(r['value'])-float(r['ame_value'])-float(r['delta']))<1e-8 for r in result)
    for key,other in [('massQuantity','me'),('massCohort','all')]:
        before=field(key).input_value()
        field(key).select_option(other)
        assert action('compare-three-panels').is_disabled() and action('csv').is_disabled()
        assert action('mass-delta-3d').is_enabled()
        field(key).select_option(before)
        assert action('compare-three-panels').is_enabled() and action('csv').is_enabled()
    action('compare-three-panels').click()
    page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioPanels==='3'")
    studio.locator('[data-remove-mass="132Sn"]').click()
    assert action('mass-delta-3d').is_disabled() and action('csv').is_disabled()
    action('undo-mass-draft').click()
    assert not action('mass-delta-3d').is_disabled()

    # Supply chart data through the chart's public form and its import handler.
    fixture=('nuclide,value,uncertainty,unit,quantity,reference\n'
             '132Sn,-76555.234,1,keV,me,example\n116Sn,-92000,1,keV,me,exercise\n'
             '118Sn,-93000,2,keV,me,exercise')
    page.locator('textarea[name=nc-mass-paste]').evaluate(
        "(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",fixture)
    page.locator('.nc-measured [data-mass=import]').evaluate('e=>e.click()')
    preview = studio.locator('[data-chart-masses]')
    assert not preview.is_checked() and action('copy-chart-masses').is_disabled()
    preview.check()
    assert studio.locator('[data-transfer-table] tbody tr').count()==3
    action('copy-chart-masses').click()
    assert '132Sn' in studio.locator('[data-transfer-summary]').inner_text() and text.input_value()==raw
    studio.locator('[data-transfer-table] input[aria-label="132Sn"]').uncheck()
    action('copy-chart-masses').click()
    assert len(rows(text.input_value()))==3
    assert rows(text.input_value())[0]['value']=='-76526.541'
    field('massQuantity').select_option('me')
    action('mass-delta-3d').click()
    ready(3)
    values=export()
    assert len(values)==3
    assert float(next(r['delta'] for r in values if r['nuclide']=='132Sn'))==20
    action('open-input-editor').click()
    field('local-text').fill('N,Z,value,value_sigma\n80,50,2.1,0.2\n81,50,2.5,0.1\n82,50,3.0,0.3\n82,51,2.2,0.1\n')
    action('apply-local').click()
    ready(4)
    studio.locator('[data-edit-cell="1-value"]').click()
    cell=studio.locator('[data-studio-draft-preview] input').first
    cell.fill('3.6')
    cell.press('Enter')
    assert action('csv').is_disabled()
    action('apply-local').click()
    page.wait_for_function("!document.querySelector('[data-studio-action=csv]').disabled")
    assert export()[0]['value']=='3.6'
    assert not errors,errors
    print('PASS',width,'table visibility, exact identity, 190-row audit, mass-only and AME modes, '
          'two S2n shifts, three panels, chart conflict, three measurements, cell edit and CSV',flush=True)
    context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--built',type=Path)
    parser.add_argument('--base-url',default='https://gezhuang0717.github.io/')
    parser.add_argument('--browser-executable')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.browser_executable)
        for width in (1320,390):
            check(browser,args.base_url.rstrip('/')+'/',args.built,width)
        browser.close()
