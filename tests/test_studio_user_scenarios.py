"""Check both new scenario tables against the original regional source records."""
import csv, importlib.util, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "static/data/examples/nudat3"

def read(name):
    with (FOLDER / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

def test_user_scenarios():
    spec = importlib.util.spec_from_file_location("scenarios", ROOT / "tools/build_studio_user_scenarios.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    for name, contents in m.generate(ROOT):
        assert (FOLDER / name).read_bytes() == contents
    cfg = json.loads((FOLDER / "scientific-presets.json").read_text(encoding="utf-8"))
    by_id = {p["id"]: p for p in cfg["presets"]}
    scenarios = [p for p in cfg["presets"] if p.get("scenario")]
    assert len(scenarios) == 2
    for p in scenarios:
        s = p["scenario"]
        base = by_id[s["base_id"]]
        assert base["flags"] == [True, True] and p["flags"] == [False, False]
        assert base["expected"] == s["baseline"]
        before = [r for r in read(base["file"]) if p["N"][0] <= int(r["N"]) <= p["N"][1]
                  and p["Z"][0] <= int(r["Z"]) <= p["Z"][1]]
        after = read(p["file"])
        assert len(before) == len(after)
        changes = 0
        for a, b in zip(before, after):
            assert b["evaluated_value"] == a["value_raw"]
            assert b["evaluated_value_sigma"] == a["sigma_raw"]
            assert b["quantity"] == s["quantity"] and b["scenario_id"] == p["id"]
            if a["nuclide"] != p["target"] or a["state"] != s["state"]:
                assert {k: b[k] for k in a} == a
                assert b["scenario_shift"] == "0"
            else:
                changes += 1
                assert [float(b["value"]), float(b["sigma"])] == p["expected"]
                assert "#" not in b["value_raw"] + b["sigma_raw"]
                assert b["source_kind"] == "User-defined hypothetical (not a measurement)"
                for k in ("Z", "N", "A", "state", "source_state_index", "source_line",
                          "spin_parity", "half_life_raw", "half_life_unit", "unit"):
                    assert a[k] == b[k]
                assert float(b["scenario_shift"]) == p["expected"][0] - s["baseline"][0]
        assert changes == 1
