"""Check the read-only Studio axis guide on a Hugo build or a live website.

Run next to studio_workflow_browser.py. --all-languages includes all localized
Chart pages. Input rows are synthetic and use arbitrary units of time and energy.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
from studio_workflow_browser import serve


def check(browser, base, built, language='en', width=390):
    context = browser.new_context(viewport={'width': width, 'height': 850},
                                  has_touch=width < 500, service_workers='block')
    if built:
        context.route('**/*', lambda r: serve(r, built.resolve(), base))
    page = context.new_page()
    page.set_default_timeout(60000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    suffix = '' if language == 'en' else language + '.html'
    page.goto(base + 'CoN_PT/' + suffix + '?studio=3d', wait_until='domcontentloaded')
    page.wait_for_selector('[data-studio-state=ready]')
    assert page.locator('html').get_attribute('lang').split('-')[0] == language
    studio = page.locator('[data-nc-studio]')
    guide = studio.locator('[data-studio-axis-map]')
    cols = guide.locator('[data-axis-columns]')
    assert guide.get_attribute('role') == 'status' and guide.is_visible()

    def control(key):
        return studio.locator(f'[data-studio="{key}"]')

    def check_guide(reason):
        page.wait_for_function(
            "k=>document.querySelector('[data-studio-axis-map]').dataset.reason===k", arg=reason)
        assert guide.evaluate("el=>el.scrollWidth <= el.clientWidth+2 && "
                              "el.getBoundingClientRect().right<=innerWidth+2")
        assert guide.locator('[data-axis-advice]').inner_text().strip()
        assert 'undefined' not in guide.inner_text() and 'NaN' not in guide.inner_text()

    def change(field, value):
        # Exercise the existing controls, including options inside collapsed panels.
        revision = studio.get_attribute('data-studio-revision')
        control(field).evaluate("""(el,value)=>{
            el.value=value;
            if(el.value!==value) throw Error('Unsupported value '+value);
            el.dispatchEvent(new Event('change',{bubbles:true}));
        }""", value)
        page.wait_for_function(
            "r=>document.querySelector('[data-nc-studio]').dataset.studioRevision!==r", arg=revision)

    check_guide('records')
    assert 'X = N' in cols.inner_text() and 'Y = Z' in cols.inner_text()
    assert '[MeV]' in cols.inner_text()
    if language != 'en':
        assert 'Main plot' not in guide.inner_text() and 'Select 3D' not in guide.inner_text()
    studio.locator('[data-studio-workflow-step=edit]').click()
    control('local-text').fill('Time [ns],Signal [keV],Flux\n2,1,-1\n3,2,-2\n4,3,-3\n')
    studio.locator('[data-studio-action=apply-local]').click()
    page.wait_for_function(
        "document.querySelector('[data-nc-studio]').dataset.studioPoints==='3'")
    check_guide('records')
    assert 'X = Time [ns]' in cols.inner_text() and 'Y = Signal [keV]' in cols.inner_text()
    assert 'Z = Flux' in cols.inner_text()
    change('mode', 'hist3d')
    change('histMetric', 'mean')
    change('histBase', 'xz')
    check_guide('bins')
    assert '(Y)' in cols.inner_text()
    change('mode', 'heat-value')
    change('plane', 'yz')
    check_guide('single')
    assert '(X)' in cols.inner_text()
    change('colour', control('x').input_value())
    check_guide('colour')
    assert '(Time [ns])' in cols.inner_text()
    change('mode', 'hist1d')
    check_guide('count')
    assert '(Time [ns])' not in cols.inner_text()
    change('mode', 'scatter')
    change('zscale', 'log')
    check_guide('log')
    assert studio.get_attribute('data-studio-points') == '0'
    change('zscale', 'linear')
    check_guide('records')
    assert studio.get_attribute('data-studio-points') == '3'
    change('workspaceMode', 'chain1d')
    change('chainType', 'xy')
    check_guide('chain')
    assert 'Z = ' not in cols.inner_text()
    assert not errors, errors
    print('PASS', language, width, 'axes, units, statistics, independent colour, log recovery, two axes', flush=True)
    context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--built', type=Path)
    parser.add_argument('--base-url', default='https://gezhuang0717.github.io/')
    parser.add_argument('--browser-executable')
    parser.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
    parser.add_argument('--all-languages', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.browser_executable)
        for lang in (['en', 'zh', 'fi', 'de', 'ja', 'fr'] if args.all_languages else ['en']):
            check(browser, args.base_url.rstrip('/') + '/', args.built, lang)
        browser.close()
