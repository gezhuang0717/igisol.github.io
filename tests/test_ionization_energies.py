"""Checks for static/data/ionization-energies.json (periodic-table Ions tab)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
D = json.loads((ROOT / "static/data/ionization-energies.json").read_text(encoding="utf-8"))
PT = {e["sym"]: e for e in json.loads((ROOT / "static/data/periodic-table.json").read_text(encoding="utf-8"))["elements"]}


def test_one_energy_per_electron_for_z_1_to_103():
    assert set(D["series"]) == {s for s, e in PT.items() if e["z"] <= 103}
    for s, v in D["series"].items():
        assert len(v) == PT[s]["z"], s


def test_energies_strictly_increase_and_are_positive():
    for s, v in D["series"].items():
        assert v[0] > 0 and all(b > a for a, b in zip(v, v[1:])), s


def test_first_energy_agrees_with_table_within_five_percent():
    for s, v in D["series"].items():
        ie = PT[s]["ie"]
        assert ie is None or abs(ie - v[0]) / v[0] < 0.05, (s, ie, v[0])


def test_hydrogenlike_limit_is_close_to_z_squared_rydberg():
    for s in ("Ne", "Fe", "Sn", "U"):
        z = PT[s]["z"]; last = D["series"][s][-1]
        assert 13.6 * z * z < last < 13.6 * z * z * 1.25, s
