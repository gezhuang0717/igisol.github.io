"""All published S2n value and uncertainty strings must survive compaction."""
import importlib.util
from pathlib import Path


def test_s2n_reference_table():
    filename = Path(__file__).resolve().parents[1] / 'tools' / 'build_studio_s2n.py'
    spec = importlib.util.spec_from_file_location('build_studio_s2n', filename)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.check(mod.render())
