import importlib.util, html, json
from pathlib import Path
spec=importlib.util.spec_from_file_location('installer',Path(__file__).resolve().parents[1]/'tools'/'CoN_PT_install.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
urls=['https://users.jyu.fi/~zgexy/js/'+n+'?v='+str(i) for i,n in enumerate(['nuclear-3d-core.js','nuclear-3d-render.js','nuclear-studio-workspace.js','nuclear-3d-ui.js'])]
def page(v):return '<main class="conpt-shell" data-modules="'+html.escape(v,quote=True)+'"></main>'
for lang in m.LANGS:
    m.validate_studio_manifest(page(json.dumps(urls)),urls,m.page_name(lang))
    invalid=[json.dumps(urls).replace('", "', ' "',1),json.dumps(urls[:-1]),json.dumps(urls[::-1]),json.dumps(urls+urls[:1])]
    for v in invalid:
        try:m.validate_studio_manifest(page(v),urls,m.page_name(lang))
        except ValueError:pass
        else:raise AssertionError(v)
    try:m.validate_studio_manifest('<main class="conpt-shell"></main>',urls,m.page_name(lang))
    except ValueError:pass
    else:raise AssertionError('missing manifest')
print('PASS: 6 valid language manifests and 30 invalid manifest cases')
