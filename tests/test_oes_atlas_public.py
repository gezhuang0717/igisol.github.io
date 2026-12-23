"""The public gallery is self-contained and cannot accidentally disclose personal repository URLs."""
from pathlib import Path
import csv
import json
import re
import unittest

ROOT=Path(__file__).resolve().parents[1]
GALLERY=ROOT/'static/oes/figures.html'
LD=ROOT/'static/oes/ld.html'
EXPECTED=('fig1_kernels','figB_comparison','fig2_maps_neutron','figC_chains','figC_models',
          'figD6_closures','figE6_parity','figF6_pn','figG6_odd_proton','figI6_screen',
          'figJ7_recent','K90','LD_cov','endpoint')

class PublicAtlasTest(unittest.TestCase):
    def test_self_contained_urls(self):
        for path in (GALLERY,LD):
            text=path.read_text(encoding='utf-8')
            self.assertNotRegex(text,r'(?i)(?:github\.com|raw\.githubusercontent\.com)/gezhuang0717')
        html=GALLERY.read_text(encoding='utf-8')
        self.assertIn('base="./manuscript/"',html)
        self.assertIn("im.src=base+lang+'/figures/'+id+'.png'",html)
        self.assertIn("link.href=base+lang+'/figures/'+id+'.pdf'",html)
    def test_all_bilingual_panels_present(self):
        html=GALLERY.read_text(encoding='utf-8')
        ids=re.findall(r'\["([A-Za-z0-9_]+)","',html.split('zh=new URLSearchParams')[0])
        self.assertEqual(tuple(ids),EXPECTED)
        for lang in ('EN','ZH'):
            for name in EXPECTED:
                for extension,magic in (('png',b'\x89PNG\r\n\x1a\n'),('pdf',b'%PDF-')):
                    path=GALLERY.parent/'manuscript'/lang/'figures'/f'{name}.{extension}'
                    self.assertTrue(path.is_file(),str(path))
                    with path.open('rb') as f:self.assertEqual(f.read(len(magic)),magic,str(path))

    def test_paper_figures_and_whole_chart_examples(self):
        """47 paper figures with picture and data; every on-demand 3D example finds its columns."""
        oes=GALLERY.parent;html=GALLERY.read_text(encoding='utf-8')
        names=['fig%02d'%i for i in range(1,14)]+['S%02d'%i if (oes/('paper/S%02d.png'%i)).is_file() else 'S%d'%i for i in range(1,35)]
        for name in names:
            self.assertIn(f'paper/{name}.png',html)
            self.assertTrue((oes/f'paper/{name}.png').is_file(),name)
            self.assertTrue((oes/f'paper/data/{name}.csv').is_file(),name)
        charts=json.loads((oes/'atlas-chart.js').read_text(encoding='utf-8').split('window.ATLAS_CHART=',1)[1].strip().rstrip(';'))
        self.assertEqual(len(charts),16)
        self.assertIn('atlas-chart.js',(oes/'atlas.html').read_text(encoding='utf-8'))
        for d in charts:
            with (oes/d['file']).open(encoding='utf-8') as f:rows=[r for r in csv.DictReader(f) if r['panel'] in d['panel']]
            for value in d['f'].values():
                for column in value if isinstance(value,list) else [value]:self.assertIn(column,rows[0],d['tab'])
            self.assertIn(str(d['z']),{r[d['f']['y']] for r in rows},d['tab'])
