"""Check the real mass-draft controls. Use only a temporary context and synthetic data."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright
from studio_workflow_browser import serve

DRAFT = ('Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n'
         '50,81,131,131Sn,g,me,-77000.0,0,keV,hypothetical,synthetic\n'
         '50,82,132,132Sn,g,me,-76500,,keV,hypothetical,synthetic')
KEY = 'nuclear-studio.mass-draft.v1:'


def check(browser, base, built, language, width, screenshots=None, extended=False):
    ctx = browser.new_context(viewport={'width': width, 'height': 850}, has_touch=width<500,
                              service_workers='block')
    if built:
        ctx.route('**/*',lambda r:serve(r,built.resolve(),base))
    page=ctx.new_page()
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    url=base+'CoN_PT/'+('' if language=='en' else language+'.html')+'?studio=3d'
    studio=page.locator('[data-nc-studio]')
    panel=studio.locator('[data-mass-recovery]')
    save=studio.locator('[data-mass-autosave]')
    raw=studio.locator('[data-studio=mass-input-text]')
    restore=studio.locator('[data-studio-action=restore-tab-masses]')
    forget=studio.locator('[data-studio-action=forget-tab-masses]')

    def visit(target=None):
        if target:
            page.goto(target,wait_until='domcontentloaded')
        else:
            page.reload(wait_until='domcontentloaded')
        page.wait_for_selector('[data-studio-state=ready]')
        studio.locator('[data-studio-workflow-step=masses]').click()
        assert panel.is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')

    def state(expected):
        actual=panel.get_attribute('data-recovery-state')
        assert actual==expected,(expected,actual,panel.inner_text())
        assert not errors,errors

    def records():
        return page.evaluate("""p=>Object.keys(sessionStorage).filter(k=>k.startsWith(p))
                  .map(k=>[k,JSON.parse(sessionStorage.getItem(k))])""",KEY)

    visit(url)
    state('off')
    raw.fill(DRAFT)
    assert not records() and not save.is_checked()
    save.check()
    state('saved')
    key,record=records()[0]
    assert key.endswith(':AME2026') and record['raw']==DRAFT and record['rows']==2
    raw.fill(DRAFT.replace('132Sn,g','132Sn,m'))
    state('unsaved')
    assert records()[0][1]==record
    visit()
    state('available')
    assert not raw.input_value() and not save.is_checked() and restore.is_enabled()
    assert panel.evaluate('e=>e.getBoundingClientRect().right<=innerWidth+2')
    if screenshots:
        screenshots.mkdir(parents=True,exist_ok=True)
        panel.screenshot(path=screenshots/f'recovery-{language}-{width}.png')
    raw.fill(DRAFT.splitlines()[0])
    state('occupied')
    assert restore.is_disabled() and records()[0][1]==record
    raw.fill('')
    restore.click()
    state('saved')
    assert raw.input_value()==DRAFT and save.is_checked()
    assert not studio.locator('[data-studio-action=save-mass-csv]').is_disabled()
    assert not page.evaluate('p=>Object.keys(localStorage).some(k=>k.startsWith(p))',KEY)
    raw.fill('')
    state('on')
    assert not records()
    raw.fill(DRAFT)
    save.uncheck()
    state('off')
    assert not records() and raw.input_value()==DRAFT
    if extended:
        save.check()
        visit(url+'&evaluation=2020')
        state('off')
        assert not raw.input_value() and not restore.is_visible()
        visit(url)
        state('available')
        forget.click()
        state('off')
        assert not records() and not raw.input_value()
        page.evaluate('([k,r])=>sessionStorage.setItem(k,JSON.stringify({...r,raw:r.raw.replace("132Sn,g","132Sn,m")}))',[key,record])
        visit()
        state('invalid')
        assert not restore.is_visible() and save.is_disabled()
        forget.click()
        state('off')
        page.evaluate("""() => {Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}}""")
        raw.fill(DRAFT)
        save.evaluate('el=>el.click()')
        state('unavailable')
        assert not save.is_checked() and raw.input_value()==DRAFT and not records()
    print('PASS',language,width,'session recovery, opt-in, blank/zero, malformed draft protection, clearing',
          '+ edition, stale data and quota' if extended else '',flush=True)
    ctx.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--built',type=Path)
    parser.add_argument('--base-url',default='https://gezhuang0717.github.io/')
    parser.add_argument('--browser',choices=['chromium','webkit'],default='chromium')
    parser.add_argument('--browser-executable')
    parser.add_argument('--screenshots',type=Path)
    parser.add_argument('--extended',action='store_true')
    parser.add_argument('--all-languages',action='store_true')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=getattr(pw,args.browser).launch(executable_path=args.browser_executable)
        for lang in (['en','zh','fi','de','ja','fr'] if args.all_languages else ['en','zh']):
            check(browser,args.base_url,args.built,lang,1280 if lang=='en' else 390,
                  args.screenshots,args.extended and lang=='en')
        browser.close()
