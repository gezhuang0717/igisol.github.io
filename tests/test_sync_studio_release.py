"""Offline regression for safe, immutable-input Studio synchronization."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("sync", Path(__file__).resolve().parents[1] / "tools/sync_studio_release.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)

class ReleaseSyncTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.a, self.b = (Path(self.tmp.name) / p for p in ("canonical", "site"))
        for root in (self.a, self.b):
            root.mkdir()
            for p in sync.RAW:
                self.put(root, p, b"immutable original")
        self.put(self.a, sync.STATES, json.dumps({"states":[{"id":"1","value":2,"kind":"unclassified","classification_basis":"qualified"}]}).encode())
        self.put(self.b, sync.STATES, json.dumps({"states":[{"id":"1","value":2,"kind":"isomer","classification_basis":"old"}]}).encode())
        self.put(self.a, "static/js/plot.js", b"new")
        self.put(self.b, "static/js/plot.js", b"old")
        self.put(self.b, "site-only.txt", b"preserve")
        self.manifest()

    @staticmethod
    def put(root, path, data):
        p = root / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)

    def manifest(self):
        files = {p: sync.blob((self.a / p).read_bytes()) for p in [sync.STATES, "static/js/plot.js", *sync.RAW]}
        self.put(self.a, sync.MANIFEST, json.dumps({"schema":"nuclear-studio-shared-v1","release":"test","files":files}).encode())

    def test_exact_copy_preserves_site_files(self):
        pre = sync.synchronize(self.a, self.b, check=True)
        self.assertEqual(pre["state_delta"]["classification_kind_changes"], 1)
        self.assertEqual((self.b / "static/js/plot.js").read_bytes(), b"old")
        post = sync.synchronize(self.a, self.b)
        self.assertEqual(len(post["changed"]), 2)
        self.assertEqual((self.b / "site-only.txt").read_bytes(), b"preserve")
        self.assertEqual(sync.synchronize(self.a, self.b, check=True)["changed"], [])

    def test_original_difference_refused_before_any_copy(self):
        self.put(self.b, sync.RAW[0], b"changed")
        with self.assertRaisesRegex(ValueError, "Immutable"):
            sync.synchronize(self.a, self.b)
        self.assertEqual((self.b / "static/js/plot.js").read_bytes(), b"old")

    def test_physical_state_difference_refused(self):
        self.put(self.b, sync.STATES, b'{"states":[{"id":"1","value":3,"kind":"isomer"}]}')
        with self.assertRaisesRegex(ValueError, "Scientific state difference"):
            sync.synchronize(self.a, self.b)
        self.assertEqual((self.b / "static/js/plot.js").read_bytes(), b"old")

    def test_invalid_manifest_refused(self):
        self.put(self.a, "static/js/plot.js", b"untracked change")
        with self.assertRaisesRegex(ValueError, "Canonical blob differs"):
            sync.synchronize(self.a, self.b)
        self.assertEqual((self.b / "static/js/plot.js").read_bytes(), b"old")

if __name__ == "__main__":
    unittest.main()
