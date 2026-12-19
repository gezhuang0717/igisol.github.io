"""Check the two-edition Studio comparison and its three download formats.

Run alongside studio_workflow_browser.py with --built /path/to/public.
The 2020 and 2026 entry pages must produce the same paired results. Sn and
9N mass substitutions here are artificial and have no measurement status.
"""
import argparse
import csv
import io
import math
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
import zipfile

from playwright.sync_api import sync_playwright
from studio_workflow_browser import serve


# Independent decimal calculation from the paired release snapshots.
# For A = 131 through 135, the tuple contains S2n, sigma, tabulated S2n,
# tabulated sigma, new minus tabulated and the same-formula change, all in keV.
EXPECTED = {
    'ame2020': [
        (12552.03912, 17.311640614753993, 12816.6181, 17.6455, -264.57898, -264.579),
        (12510.41912, None, 12556.9730, 2.7224, -46.55388, -46.554),
        (10142.63612, 1.4422207786604657, 9751.9477, 4.0910, 390.68842, 390.689),
        (6076.39512, None, 6029.8413, 3.7328, 46.55382, 46.554),
        (5774.88812, 3.1763936743420202, 5900.9980, 3.6158, -126.10988, -126.110),
    ],
    'ame2026': [
        (12549.70014, 2.1455500201503233, 12828.0427, 2.6050, -278.34256, -278.343),
        (12513.01514, None, 12559.5570, 2.3157, -46.54186, -46.541),
        (10142.63614, 1.4422207785455463, 9738.1840, 2.6922, 404.45214, 404.452),
        (6076.39514, None, 6029.8535, 3.7324, 46.54164, 46.541),
        (5774.88914, 3.176393674289842, 5900.9990, 3.6158, -126.10986, -126.109),
    ],
}
COLUMNS = ('value', 'sigma', 'reference', 'reference_sigma', 'delta', 'shift')


def close_to(raw, expected, tolerance=1e-8):
    if expected is None:
        assert raw == '', ('unknown must remain blank', raw)
    else:
        assert math.isclose(float(raw), expected, rel_tol=0, abs_tol=tolerance), (raw, expected)


def check_s2n(rows):
    assert [int(r['A']) for r in rows] == list(range(131, 136))
    for i, row in enumerate(rows):
        a = i + 131
        assert (row['nuclide'], row['Z'], row['N'], row['state'], row['quantity'], row['unit']) == (
            f'{a}Sn', '50', str(a - 50), 'g', 's2n', 'keV')
        assert row['source_state_index'] == '0'
        assert row['input_nuclide'] == (f'{a}Sn' if a <= 133 else '')
        assert row['neighbour_nuclide'] == (f'{a - 2}Sn' if a >= 133 else '')
        assert row['reference_2026_minus_2020_sigma'] == ''
        close_to(row['reference_2026_minus_2020'], EXPECTED['ame2026'][i][2] - EXPECTED['ame2020'][i][2])
        for edition, values in EXPECTED.items():
            assert row[edition + '_status'] == 'ok'
            assert row[edition + '_delta_sigma'] == row[edition + '_shift_sigma'] == ''
            for field, expected in zip(COLUMNS, values[i], strict=True):
                close_to(row[edition + '_' + field], expected, 1e-10 if field == 'sigma' else 1e-8)
            model = row[edition + '_uncertainty_model'].casefold()
            if a in (132, 134):
                assert 'missing' in model, (a, model)
            elif edition == 'ame2026':
                assert 'amdc' in model, (a, model)
            else:
                assert 'diagonal' in model, (a, model)


def check_workbook(data, csv_rows):
    """Check all cells including blank positions with the stock Python XML reader."""
    with zipfile.ZipFile(io.BytesIO(data)) as book:
        assert book.testzip() is None
        doc = ET.fromstring(book.read('xl/worksheets/sheet1.xml'))
    grid = []
    for row in doc.findall('.//{*}sheetData/{*}row'):
        fields = {}
        for cell in row.findall('{*}c'):
            assert cell.find('{*}f') is None
            col = cell.attrib['r'].rstrip('0123456789')
            fields[col] = ''.join(cell.itertext())
        grid.append(fields)
    assert len(grid) == len(csv_rows) + 1
    columns = grid[0]
    assert list(columns.values()) == list(csv_rows[0])
    for values, expected in zip(grid[1:], csv_rows, strict=True):
        assert values.keys() <= columns.keys()
        for col, field in columns.items():
            assert values.get(col, '') == expected[field], (field, values.get(col), expected[field])


def check(browser, base, built, language, width, entry_year, screenshots, check_integrity):
    context = browser.new_context(viewport={'width': width, 'height': 850}, accept_downloads=True,
                                  has_touch=width < 500, service_workers='block')
    corrupt = []
    if built:
        def route(r):
            if corrupt and urlsplit(r.request.url).path.endswith('/ame2020.json'):
                # Valid JSON with an unchanged edition, altered bytes and a stale URL digest.
                body = (built / 'data/ame2020.json').read_bytes() + b' '
                corrupt.clear()
                r.fulfill(body=body, content_type='application/json')
            else:
                serve(r, built, base)
        context.route('**/*', route)
    page = context.new_page()
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    suffix = '' if language == 'en' else language + '.html'
    url = base + 'CoN_PT/' + suffix + f'?studio=3d&evaluation={entry_year}'
    studio = page.locator('[data-nc-studio]')
    result = studio.locator('[data-edition-results]')
    draft = studio.locator('[data-studio=mass-input-text]')
    quantity = studio.locator('[data-studio=massQuantity]')

    def action(name):
        return studio.locator(f'[data-studio-action="{name}"]')

    def prepare():
        page.goto(url, wait_until='domcontentloaded')
        page.wait_for_selector('[data-studio-state=ready]')
        assert page.locator('html').get_attribute('lang').split('-')[0] == language
        assert page.locator('[data-nuclide-chart]').get_attribute('data-active-evaluation') == str(entry_year)
        studio.locator('[data-studio-workflow-step=masses]').click()
        assert action('compare-editions').is_disabled()
        studio.locator('[data-sheet=masses] summary').click()
        action('try-three-masses').click()
        action('accept-masses').click()
        assert [r['sigma'] for r in csv.DictReader(io.StringIO(draft.input_value()))] == ['1.2', '', '0.8']

    def plot():
        return studio.evaluate("""s => {
            const d = s.dataset, hub = s.querySelector('[data-studio-data-hub]').dataset;
            return [d.studioPoints, d.studioMode, d.studioPlane, d.studioPanels,
                    hub.activeSource, hub.sourceRows, hub.plotRows];
        }""")

    def compare():
        before, text = plot(), draft.input_value()
        action('compare-editions').click()
        result.wait_for(state='visible')
        result.locator('tbody tr[data-edition-a]').first.wait_for(state='visible')
        assert plot() == before and draft.input_value() == text
        assert page.locator('[data-nuclide-chart]').get_attribute('data-active-evaluation') == str(entry_year)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
        assert result.evaluate('e=>e.getBoundingClientRect().right <= innerWidth + 2')
        assert all(action('edition-' + ext).is_enabled() for ext in ('csv', 'txt', 'xlsx'))

    def stale():
        result.wait_for(state='hidden')
        for ext in ('csv', 'txt', 'xlsx'):
            control = action('edition-' + ext)
            assert control.is_hidden() or control.is_disabled()

    def download(ext):
        with page.expect_download() as job:
            action('edition-' + ext).click()
        assert job.value.suggested_filename.lower().endswith('.' + ext)
        return job.value.path().read_bytes()

    def table(ext='csv'):
        body = download(ext).decode('utf-8-sig')
        return list(csv.DictReader(io.StringIO(body), delimiter='\t' if ext == 'txt' else ','))

    try:
        if check_integrity:
            prepare()
            quantity.select_option('me')
            corrupt.append(True)
            action('compare-editions').click()
            studio.locator('[data-edition-box][data-state=error]').wait_for(state='visible')
            assert not corrupt and studio.locator('[data-edition-note]').inner_text()
            stale()
            print('PASS altered edition payload refused', flush=True)
        prepare()
        quantity.select_option('me')
        compare()
        masses = table()
        assert [r['nuclide'] for r in masses] == ['131Sn', '132Sn', '133Sn']
        for prefix, ref, delta in [('ame2020', -76546.554, 46.554), ('ame2026', -76546.541, 46.541)]:
            row = masses[1]
            assert row['quantity'] == 'me' and row[prefix + '_status'] == 'ok'
            close_to(row[prefix + '_value'], -76500)
            close_to(row[prefix + '_reference'], ref)
            close_to(row[prefix + '_delta'], delta)
            assert row[prefix + '_sigma'] == row[prefix + '_delta_sigma'] == ''
        quantity.select_option('s2n')
        stale()
        compare()
        points = result.locator("tbody tr[data-edition-a='133']")
        for year, shift in [(2020, '390.689'), (2026, '404.452')]:
            cell = points.locator(f'[data-edition-field="ame{year}_shift"]')
            assert shift in cell.inner_text().replace(',', '.'), (year, cell.inner_text())
        for a in (132, 134):
            missing = result.locator(f"tbody tr[data-edition-a='{a}']")
            for year in (2020, 2026):
                assert '?' in missing.locator(f'[data-edition-field="ame{year}_sigma"]').inner_text()
        if screenshots:
            screenshots.mkdir(exist_ok=True, parents=True)
            result.screenshot(path=screenshots / f'editions-{language}-{width}.png')
        # Search and gap controls must filter only the display, never the download.
        search = result.locator('[data-edition-find]')
        gaps = result.locator('[data-edition-gaps]')
        search.fill('133Sn')
        assert result.locator('tbody tr').count() == 1 and points.is_visible()
        rows = table()
        check_s2n(rows)
        search.fill('')
        gaps.check()
        assert result.locator('tbody tr').count() == 0
        assert table('txt') == rows
        gaps.uncheck()
        assert result.locator('tbody tr').count() == 5
        check_workbook(download('xlsx'), rows)
        draft.fill('')
        stale()
        assert action('compare-editions').is_disabled()
        if language == 'en' and entry_year == 2026:
            # 9N is absent from AME2020. Preserve this identity and a real zero in 2026.
            draft.fill('Z,N,state,quantity,value,sigma,unit,input_kind,reference\n'
                       '7,2,g,me,45104,0,keV,hypothetical,Synthetic 9N example\n')
            quantity.select_option('me')
            compare()
            gaps.check()
            assert result.locator("tbody tr[data-edition-a='9'] .ns-ed-gap").is_visible()
            row, = table()
            assert row['nuclide'] == '9N' and row['ame2020_status'] == 'missing_mass'
            assert all(row['ame2020_' + k] == '' for k in COLUMNS)
            assert row['reference_2026_minus_2020'] == ''
            assert row['ame2026_status'] == 'ok'
            close_to(row['ame2026_sigma'], 0)
            close_to(row['ame2026_delta'], 0.775)
            studio.locator('[data-mass-compare]').uncheck()
            stale()
            assert action('compare-editions').is_disabled()
        assert not errors, errors
        print('PASS', language, width, entry_year, 'paired ME and S2n, plot preserved, stale checks, CSV/TXT/XLSX', flush=True)
    finally:
        context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--built', type=Path)
    parser.add_argument('--base-url', default='https://gezhuang0717.github.io/')
    parser.add_argument('--browser', choices=['chromium', 'webkit'], default='chromium')
    parser.add_argument('--browser-executable')
    parser.add_argument('--screenshots', type=Path)
    parser.add_argument('--all-languages', action='store_true')
    parser.add_argument('--check-integrity', action='store_true', help='Inject a bad local response in the EN case')
    args = parser.parse_args()
    if args.check_integrity and not args.built:
        parser.error('--check-integrity requires --built')
    languages = ['en', 'zh', 'fi', 'de', 'ja', 'fr'] if args.all_languages else ['en', 'zh']
    with sync_playwright() as pw:
        for i, lang in enumerate(languages):
            browser = getattr(pw, args.browser).launch(executable_path=args.browser_executable)
            try:
                check(browser, args.base_url.rstrip('/') + '/', args.built.resolve() if args.built else None,
                      lang, 390 if i % 2 else 1280, 2020 if i % 2 else 2026, args.screenshots,
                      args.check_integrity and i == 0)
            finally:
                browser.close()
