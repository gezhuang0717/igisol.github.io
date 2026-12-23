#!/usr/bin/env python3
"""CSV files and website-example plots for the newest figure set in static/oes (from AME2026).
Clean values only; diagonal uncertainties. --check verifies the committed CSVs."""
import csv, io, sys, importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'static/oes/newest'
spec = importlib.util.spec_from_file_location('am', ROOT / 'tools/build_atlas_more.py')
argv, sys.argv = sys.argv, [sys.argv[0], '--check']
am = importlib.util.module_from_spec(spec); spec.loader.exec_module(am)
sys.argv = argv

K = {d['key']: d for d in am.build()}
FIELDS = ['quantity', 'Z', 'element', 'N_or_midpoint', 'value_keV', 'sigma_keV']


def table(keys, keep):
    rows = []
    for key in keys:
        for x, Z, v, _, s, _ in K[key]['data']:
            if keep(Z, x):
                rows.append([K[key]['label'], Z, am.SYMBOL[Z], x, v, s])
    return rows


CHAINS = {20, 22, 24, 28, 29, 30, 40, 42, 44, 50, 51, 52, 62, 64, 66, 82, 83, 84}
FILES = {
    'fig04_chains.csv': table(['s2n', 'd3n', 'rn'], lambda Z, N: Z in CHAINS),
    'fig09_Cdelta_near_closures.csv': table(['cdn'], lambda Z, N: (Z in (27, 28, 29) and 20 <= N <= 40) or (Z in (49, 50, 51) and 74 <= N <= 88) or (Z in (81, 82, 83) and 118 <= N <= 134)),
    'fig11_K_near_N90.csv': table(['kn'], lambda Z, N: 54 <= Z <= 66 and 86 <= N <= 97),
    'fig14_Tn.csv': table(['tn'], lambda Z, N: N in (28, 50, 82, 126)),
}
for name, rows in FILES.items():
    buf = io.StringIO(newline='')
    w = csv.writer(buf, lineterminator='\n'); w.writerow(FIELDS); w.writerows(rows)
    if '--check' in sys.argv:
        assert (OUT / name).read_text(encoding='utf-8') == buf.getvalue(), name
    else:
        (OUT / name).write_text(buf.getvalue(), encoding='utf-8')
    print(name, len(rows))
