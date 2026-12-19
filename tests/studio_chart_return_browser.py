"""Test Studio → Chart My Data staging with synthetic ground-state inputs.
Run next to studio_workflow_browser.py with --built /path/to/Hugo/public.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
from studio_workflow_browser import serve, rows


def check(browser, base, built, language='en', width=1280):
    context = browser.new_context(viewport={'width': width, 'height': 850},
                                  has_touch=width < 500, service_workers='block')
    if built:
        context.route('**/*', lambda r: serve(r, built.resolve(), base))
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    suffix = '' if language == 'en' else language + '.html'
    page.goto(base + 'CoN_PT/' + suffix + '?studio=3d', wait_until='domcontentloaded')
    page.wait_for_selector('[data-studio-state=ready]')
    assert page.locator('html').get_attribute('lang').split('-')[0] == language
    page.locator('[data-studio-workflow-step=masses]').click()
    option = page.locator('[data-stage-chart-me]')
    copy = page.locator('[data-studio-action=stage-chart-me]')
    draft = page.locator('[data-studio=mass-input-text]')
    field = page.locator('[name=nc-mine-text]')
    status = page.locator('.nc-mine-status')
    chart = page.locator('[data-nuclide-chart]')
    data = ('Z,N,state,quantity,value,sigma,unit,input_kind,reference\n'
            '50,82,g,me,-76.55,0.001,MeV,reported,"A, B"\n'
            '50,66,g,me,-92000,,keV,hypothetical,unknown\n'
            '50,68,g,me,-93000,0,keV,hypothetical,zero\n')
    assert option.is_disabled() and copy.is_disabled() and not option.is_checked()
    draft.fill(data.replace('0.001', '-0.001'))
    assert option.is_disabled()
    draft.fill(data)
    assert option.is_enabled() and copy.is_disabled()
    option.check()
    assert copy.is_enabled() and field.input_value() == ''
    # Changes after opt-in require a fresh selection.
    draft.fill(data.replace('0.001', '0.002'))
    assert not option.is_checked() and copy.is_disabled()
    draft.fill(data)
    option.check()
    # Protect even a change without an input event between review and copy.
    field.evaluate("e=>e.value='occupied'")
    copy.click()
    assert field.input_value() == 'occupied' and option.is_disabled()
    field.evaluate("e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}))}")
    option.check()
    copy.click()
    assert option.is_disabled() and copy.is_disabled() and not option.is_checked()
    assert field.evaluate('e=>document.activeElement===e')
    assert page.locator('[data-chart-stage-receipt]').is_visible()
    assert not status.get_attribute('data-mine-ready')
    assert chart.evaluate('e=>e.zgNuclearStudio.myDataStatus().rows') == 0
    inputs = rows(field.input_value())
    me = list(inputs[0])[5]
    assert [float(r[me]) for r in inputs] == [-76550, -92000, -93000]
    assert [r['sigma'] for r in inputs] == ['1', '', '0']
    assert [r['nuclide'] for r in inputs] == ['132Sn', '116Sn', '118Sn']
    assert inputs[0]['reference'] == 'A, B' and 'reported' in inputs[0]['source_kind']
    assert 'hypothetical' in inputs[1]['source_kind']
    assert all(r['state']=='g' and r['unit']=='keV' and r['scenario_id']=='studio-me' for r in inputs)
    page.locator('[data-nc=mine-apply]').click()
    assert status.get_attribute('data-mine-rows') == '3'
    assert status.get_attribute('data-mine-unit') == 'keV'
    assert page.locator('[name=nc-mine-label]').input_value() == me
    assert page.locator('[name=nc-mine-sigma]').input_value() == 'sigma'
    assert page.locator('[data-chart-stage-receipt]').is_hidden()
    assert page.locator('[data-nc=mine-append]').is_disabled()
    assert page.locator('[data-nc=mine-replace]').is_disabled()
    # The scenario remains ineligible if the user reassigns it to the typed ME quantity.
    page.locator('[name=nc-mine-quantity]').select_option('me')
    page.locator('[name=nc-mine-unit]').select_option('keV')
    assert page.locator('[data-nc=mine-append]').is_disabled()
    assert page.locator('[data-nc=mine-replace]').is_disabled()
    field.fill('')
    assert option.is_disabled() and chart.evaluate('e=>e.zgNuclearStudio.myDataStatus().rows') == 3
    page.locator('[data-nc=mine-clear]').click()
    assert option.is_enabled()
    page.locator('[name=nc-mine-use-examples]').check()
    assert option.is_disabled()
    page.locator('[name=nc-mine-use-examples]').uncheck()
    assert option.is_enabled() and not option.is_checked()
    assert draft.input_value() == data
    assert not errors, errors
    print('PASS', language, width, 'staging, protection, units, σ, reference, explicit Apply, no mass adoption', flush=True)
    context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--built', type=Path)
    parser.add_argument('--browser-executable')
    parser.add_argument('--browser', choices=['chromium','webkit'], default='chromium')
    parser.add_argument('--all-languages', action='store_true')
    parser.add_argument('--base-url', default='https://gezhuang0717.github.io/')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.browser).launch(executable_path=args.browser_executable)
        for i, lang in enumerate(['en', 'zh', 'fi', 'de', 'ja', 'fr'] if args.all_languages else ['en', 'zh']):
            check(browser, args.base_url.rstrip('/')+'/', args.built, lang, 390 if i%2 else 1280)
        browser.close()
