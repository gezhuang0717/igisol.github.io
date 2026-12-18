"""Protect the independently deployed JYU mirror against stale script references."""
import importlib.util
import gzip
import html
import json
from pathlib import Path
import tempfile
import unittest

spec=importlib.util.spec_from_file_location('conpt',Path(__file__).resolve().parents[1]/'tools/CoN_PT_install.py')
c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)

class MirrorRepairTest(unittest.TestCase):
    def setUp(self):
        c.configure_site(c.JYU_BASE)
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name).resolve()
        data=b'complete workspace'
        self.sha=c.sha(data)
        self.url=c.BASE+'js/nuclear-studio-workspace.js?v='+self.sha
        self.eager=c.BASE+'js/mass-surface.js?v=fixture'
        self.src=f'<script src="{self.eager}"></script><script src="{self.url}"></script>'.encode()
        manifest=html.escape(json.dumps([self.url]),quote=True)
        self.mirror=f'<main class="conpt-shell" data-modules="{manifest}"></main><script src="{self.eager}"></script>'.encode()
        self.sources={rel:self.src if '/games/' not in rel and not rel.startswith('games/') else b'<html></html>' for rel in c.ALL_SOURCES}
        path=self.root/'js/nuclear-studio-workspace.js'
        path.parent.mkdir();path.write_bytes(gzip.compress(data))
        self.path=path
        self.good={c.page_name(l):self.mirror for l in c.LANGS}
    def test_hash_check_rejects_mixed_version(self):
        c.validate_shared_revisions(self.root,self.sources)
        self.path.write_bytes(b'old workspace')
        with self.assertRaisesRegex(ValueError,'hash mismatch'):c.validate_shared_revisions(self.root,self.sources)
    def test_verify_rejects_stale_standalone(self):
        c.assert_current_mirror(self.good,self.sources)
        old=dict(self.good)
        old['index.html']=self.mirror.replace(self.eager.encode(),b'old.js')
        with self.assertRaisesRegex(ValueError,'Mirror is stale'):c.assert_current_mirror(old,self.sources)
        old['index.html']=self.mirror.replace(self.url.encode(),b'old-studio.js')
        with self.assertRaisesRegex(ValueError,'Invalid 3D studio manifest'):c.assert_current_mirror(old,self.sources)
    def test_gzip_policy_and_idempotence(self):
        raw=gzip.compress(b'old',mtime=5)
        new=c.mirror_storage(raw,self.src)
        self.assertEqual(gzip.decompress(new),self.src)
        self.assertEqual(c.mirror_storage(new,self.src),new)
        self.assertEqual(c.mirror_storage(b'old',self.src),self.src)

if __name__=='__main__':unittest.main()
