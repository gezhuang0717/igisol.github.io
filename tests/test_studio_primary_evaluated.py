from pathlib import Path
import runpy

def test_primary_evaluated_tables():
    p=Path(__file__).resolve().parents[1]/'tools/check_studio_primary_evaluated.py'
    assert runpy.run_path(str(p))['check']()>60000
