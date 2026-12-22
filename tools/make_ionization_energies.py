#!/usr/bin/env python3
"""Rebuild static/data/ionization-energies.json from the mendeleev package (pip install mendeleev==1.4.0)."""
import json, sys
from pathlib import Path
from mendeleev import element
ROOT = Path(__file__).resolve().parents[1]
pt = json.loads((ROOT / "static/data/periodic-table.json").read_text(encoding="utf-8"))
out = json.loads((ROOT / "static/data/ionization-energies.json").read_text(encoding="utf-8"))
series = {}
for e in pt["elements"]:
    if e["z"] <= 103:
        ie = element(e["z"]).ionenergies
        v = [ie[k] for k in range(1, e["z"] + 1)]
        series[e["sym"]] = [float("%.7g" % x) for x in v]
out["series"] = series
(ROOT / "static/data/ionization-energies.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
print("elements", len(series))
