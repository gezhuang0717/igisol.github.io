"""Independent Decimal and source-provenance check of all 21 derived tables."""
from pathlib import Path
import runpy
def test_mass_filter_tables():
    root=Path(__file__).resolve().parents[1]
    module=runpy.run_path(str(root/"tools/build_studio_mass_filters.py"))
    assert module["run"](root,check=True)==(21,3998)
