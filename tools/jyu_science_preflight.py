#!/usr/bin/env python3
"""Read-only inventory of existing JYU nuclear-data files. No downloads or writes.
Run on the server with --webroot /autowebhome/home/zgexy/public_html.
The CSV report goes to stdout; redirect it to a local file if desired.
"""
import argparse
import csv
import hashlib
import io
import re
import sys
from pathlib import Path

FIELDS = ["file","status","bytes","sha256","rows","malformed_rows","invalid_NZA",
          "systematics_values","value_hash_flags","sigma_hash_flags","blank_values","blank_sigma"]

def inspect(path):
    raw = path.read_bytes()
    f = io.StringIO(raw.decode("utf-8-sig"), newline="")
    reader = csv.DictReader(f, strict=True)
    names = reader.fieldnames or []
    if not names or len(set(names)) != len(names) or not {"Z","N","A","value"}.issubset(names):
        raise ValueError("missing required columns or duplicate headers")
    r = dict.fromkeys(FIELDS, 0)
    r.update(file=path.name,status="present",bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest())
    for row in reader:
        r["rows"] += 1
        if None in row or any(x is None for x in row.values()):
            r["malformed_rows"] += 1
            continue
        try:
            z,n,a = (int(row[k]) for k in ("Z","N","A"))
            if min(z,n)<0 or a<=0 or z+n!=a:
                raise ValueError()
        except ValueError:
            r["invalid_NZA"] += 1
        r["systematics_values"] += row.get("systematics_raw","").strip().lower() in {"true","1","yes"}
        r["value_hash_flags"] += "#" in row.get("value_raw",row.get("value",""))
        r["sigma_hash_flags"] += "#" in row.get("sigma_raw",row.get("sigma",""))
        r["blank_values"] += not row["value"].strip()
        r["blank_sigma"] += not row.get("sigma","").strip()
    if r["malformed_rows"] or r["invalid_NZA"]:
        r["status"] = "review"
    return r

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--webroot",type=Path,required=True)
    parser.add_argument("--expected-files",type=int,default=None)
    parser.add_argument("--expected-rows",type=int,default=None)
    args = parser.parse_args()
    base = args.webroot/"data"/"examples"/"nudat3"
    if not base.is_dir():
        parser.error("existing data directory not found: "+str(base))
    result = []
    for path in sorted(base.glob("*.csv")):
        if path.name=="catalogue.csv":
            continue
        try:
            result.append(inspect(path))
        except (OSError,ValueError,csv.Error) as e:
            result.append({"file":path.name,"status":"ERROR: "+str(e)})
    w = csv.DictWriter(sys.stdout, fieldnames=FIELDS)
    w.writeheader()
    w.writerows(result)
    count = len(result)
    rows = sum(r.get("rows",0) for r in result)
    issues = sum(r.get("status")!="present" for r in result)
    print(f"Existing CSV datasets={count}; rows={rows}; review/errors={issues}; no writes or uploads.",file=sys.stderr)
    return int(bool(issues or (args.expected_files is not None and count!=args.expected_files)
                      or (args.expected_rows is not None and rows!=args.expected_rows)))
if __name__=="__main__":
    sys.exit(main())
