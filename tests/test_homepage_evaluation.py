"""Exercise the homepage's real source records, including missingness and limits."""
import copy
import json
from pathlib import Path
import sys

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import refresh_nuclide_facts as facts


def test_all_homepage_cards_reproduce_and_keep_authored_background():
    data = yaml.safe_load(facts.OUT.read_text())
    catalogue = json.loads(facts.SOURCE.read_text())
    result = facts.build(data, catalogue)
    assert facts.encoded(result) == facts.OUT.read_text()
    assert len(result["nuclides"]) == 366
    assert len({x["evaluation"]["state_id"] for x in result["nuclides"]}) == 366
    for before, after in zip(data["nuclides"], result["nuclides"]):
        if not before.get("generated"):
            assert before["fact"] == after["fact"]
            assert before["extra"] == after["extra"]
            assert after["background_source"]
    technetium = next(x for x in result["nuclides"] if x["sym"] == "⁹⁹Tc")
    assert "211.5 ± 1.1 ky" in technetium["evaluated"]["en"]
    assert technetium["source_label"] == "NUBASE2026"


def test_half_life_limits_missingness_and_independent_flags_remain_visible():
    life = {"raw": "<1", "raw_uncertainty": "", "unit": "us", "status": "limited"}
    assert facts.lifetime_text(life, "en") == "<1 us"
    assert facts.lifetime_text({**life, "raw": "", "status": "missing"}, "en") == "unknown"
    assert facts.lifetime_text({**life, "raw": "3#", "raw_uncertainty": "1#"}, "en") == "3# ± 1# us"
    assert facts.lifetime_text({**life, "raw": "3", "raw_uncertainty": "+2-1"}, "en") == "3 +2-1 us"


def test_reject_mislabelled_catalogue_or_unmatched_daily_identity():
    data = yaml.safe_load(facts.OUT.read_text())
    catalogue = json.loads(facts.SOURCE.read_text())
    with pytest.raises(ValueError, match="actual NUBASE2026"):
        facts.build(data, {**catalogue, "source": {"name": "NUBASE2020"}})
    broken = copy.deepcopy(data)
    broken["nuclides"][0]["sym"] = "⁹⁹⁹C"
    with pytest.raises(ValueError, match="absent"):
        facts.build(broken, catalogue)
