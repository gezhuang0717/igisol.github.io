#!/usr/bin/env python3
"""Regenerate isolated user-defined scenarios from the existing evaluated CSVs."""
import argparse, csv, io, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
FOLDER = Path("static/data/examples/nudat3")
EXTRA = ["evaluated_value", "evaluated_value_sigma", "scenario_shift", "quantity", "scenario_id"]

def generate(root=ROOT):
    folder = root / FOLDER
    config = json.loads((folder / "scientific-presets.json").read_text(encoding="utf-8"))
    by_id = {p["id"]: p for p in config["presets"]}
    for p in config["presets"]:
        if "scenario" not in p:
            continue
        s = p["scenario"]
        base = by_id[s["base_id"]]
        with (folder / base["file"]).open(encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            fields = reader.fieldnames
            rows = [r for r in reader if p["N"][0] <= int(r["N"]) <= p["N"][1]
                    and p["Z"][0] <= int(r["Z"]) <= p["Z"][1]]
        targets = [r for r in rows if r["nuclide"] == p["target"] and r["state"] == s["state"]]
        assert len(targets) == 1
        target = targets[0]
        assert [target["value_raw"], target["sigma_raw"]] == [str(x) + "#" for x in s["baseline"]]
        assert [float(target["value"]), float(target["sigma"])] == s["baseline"]
        for r in rows:
            r.update(evaluated_value=r["value_raw"], evaluated_value_sigma=r["sigma_raw"], scenario_shift="0",
                     quantity=s["quantity"], scenario_id=p["id"])
        target.update(
            value=str(p["expected"][0]), sigma=str(p["expected"][1]),
            value_raw=str(p["expected"][0]), sigma_raw=str(p["expected"][1]),
            source_kind="User-defined hypothetical (not a measurement)",
            reference="Baseline only: " + s["baseline_label"] + "; user input " + s["input_date"],
            measurement_id="UserScenario-" + p["id"],
            assignment_status="; ".join(filter(None, [target["assignment_status"],
                "Hypothetical observable only; state unchanged; source line refers to baseline"])),
            scenario_shift=str(p["expected"][0] - s["baseline"][0]),
        )
        for extension, delimiter in [(".csv", ","), (".txt", "\t")]:
            out = io.StringIO(newline="")
            w = csv.DictWriter(out, fieldnames=fields + EXTRA, delimiter=delimiter, lineterminator="\n")
            w.writeheader()
            w.writerows(rows)
            yield Path(p["file"]).with_suffix(extension), out.getvalue().encode("utf-8")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for name, contents in generate(args.root):
        path = args.root / FOLDER / name
        if args.check:
            assert path.read_bytes() == contents, f"Byte mismatch: {path}"
        else:
            path.write_bytes(contents)
        print(f"{'PASS' if args.check else 'WROTE'} {name}")

if __name__ == "__main__":
    main()
