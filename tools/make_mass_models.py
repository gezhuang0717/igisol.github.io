#!/usr/bin/env python3
"""Build static/data/massmodels.json for the chart of nuclides (theory masses, drip lines, process paths).

Inputs (all in tools/data/):
  massmodels/<key>.txt   one nucleus per line: Z A ME(MeV) beta2   ('#' = comment; '-' = unavailable beta2)
                         frdm1995, hfb17, hfbd1m were extracted from TALYS-1.95 structure/masses/{moller,hfb,hfbd1m}
                         (copy on the PSSD: /Volumes/PSSD/codex/talys/TALYS-1.95-macos-arm64-v2/).
  paths/r-process-etfsi.csv  N,Z   r-process path digitised from ApJ 815, 82 (2015), Fig. 2 (doi:10.1088/0004-637X/815/2/82)
  paths/rp-process.txt       N Z   illustrative approximate rp-process path

Add another model (e.g. FRDM2012, WS4): put <key>.txt in the same format into massmodels/ and add an entry to MODELS.
Run:  python3 tools/make_mass_models.py
"""
import json, pathlib, hashlib, math
if __package__:
    from .import_bruslib import META as BRUSLIB
    from .import_ktuy import META as KTUY
    from .import_ws4 import META as WS4
else:
    from import_bruslib import META as BRUSLIB
    from import_ktuy import META as KTUY
    from import_ws4 import META as WS4
ROOT = pathlib.Path(__file__).resolve().parents[1]
D = ROOT / "tools/data"
MODELS = {
    "frdm1995": {"name": "FRDM1992 (published 1995)", "ref": "P. Möller, J.R. Nix, W.D. Myers, W.J. Swiatecki, At. Data Nucl. Data Tables 59, 185 (1995)", "url": "https://doi.org/10.1006/adnd.1995.1002"},
    "frdm2012": {"name": "FRDM2012 (published 2016)", "ref": "P. Möller, A.J. Sierk, T. Ichikawa, H. Sagawa, At. Data Nucl. Data Tables 109–110, 1–204 (2016)", "url": "https://doi.org/10.1016/j.adt.2015.10.002"},
    "hfb17": {"name": "HFB-17 (Skyrme)", "ref": "S. Goriely, N. Chamel, J.M. Pearson, Phys. Rev. Lett. 102, 152503 (2009)", "url": "https://doi.org/10.1103/PhysRevLett.102.152503"},
    "hfbd1m": {"name": "HFB-D1M (Gogny)", "ref": "S. Goriely, S. Hilaire, M. Girod, S. Péru, Phys. Rev. Lett. 102, 242501 (2009)", "url": "https://doi.org/10.1103/PhysRevLett.102.242501"},
}
MODELS.update({k:{f:v[f] for f in ('name','ref','url')} for k,v in BRUSLIB.items()})
MODELS['ktuy05'] = {f:KTUY[f] for f in ('name','ref','url')}
MODELS.update(WS4)

def read_model(path):
    rows = []
    for line in path.read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        Z, A, me, b2 = line.split()[:4]
        Z, A = int(Z), int(A)
        me = float(me)
        b2 = None if b2 == '-' else float(b2)
        if not (0 < Z <= A and math.isfinite(me) and (b2 is None or math.isfinite(b2))):
            raise ValueError(f'Invalid normalized row: {line}')
        rows.append([Z, A - Z, me * 1000, None if b2 is None else b2 * 1000])   # keV, beta2 × 1000; retain source precision
    if len({tuple(r[:2]) for r in rows}) != len(rows):
        raise ValueError(f'Duplicate normalized identity: {path.name}')
    return rows

def read_path(path, sep=None):
    pts = []
    for line in path.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line[0].isalpha():
            continue
        n, z = [int(float(x)) for x in line.replace(",", " ").split()[:2]]
        pts.append([z, n])
    return pts

def write_changed(path, text):
    if not path.is_file() or path.read_text() != text:
        path.write_text(text)

def main():
    out = {"models": {}, "paths": {}}
    for key, meta in MODELS.items():
        f = D / "massmodels" / f"{key}.txt"
        if f.exists():
            provenance = D / "massmodels" / f"{key}-source.json"
            out["models"][key] = {**meta, "rows": read_model(f), "uncertainty": None,
                                  "source": json.loads(provenance.read_text()) if provenance.exists() else {"lineage": "legacy TALYS1.95 normalized extraction; see citation"}}
    out["paths"]["r"] = {"name": "r-process path (ETFSI masses)", "ref": "digitised from ApJ 815, 82 (2015), Fig. 2", "url": "https://doi.org/10.1088/0004-637X/815/2/82",
                         "pts": read_path(D / "paths/r-process-etfsi.csv")}
    out["paths"]["rp"] = {"name": "rp-process path (approximate)", "ref": "illustrative approximate path; not a calculated trajectory", "url": "", "pts": read_path(D / "paths/rp-process.txt")}
    # RIPL-4 tables are pinned numerical inputs. Preserve provider-specific units and missing values.
    for key in ('bskg3','d1m','frdm12','hfb27','ws4'):
        table = ROOT / 'static/data' / f'ripl4-{key}.json'
        out['models']['ripl4_'+key] = json.loads(table.read_text(encoding='utf-8'))
    dst = ROOT / "static/data/massmodels.json"
    write_changed(dst, json.dumps(out, separators=(",", ":"), ensure_ascii=False, allow_nan=False))
    print(f"Wrote {dst.relative_to(ROOT)}: " + ", ".join(f"{k} {len(v['rows'])}" for k, v in out["models"].items())
          + f"; paths r {len(out['paths']['r']['pts'])}, rp {len(out['paths']['rp']['pts'])}; {dst.stat().st_size // 1024} kB")
    # Lightweight index plus independent model payloads. Browser loads selected models only.
    parts=ROOT/'static/data/massmodels';parts.mkdir(exist_ok=True)
    index={'models':{},'paths':out['paths']}
    for key,m in out['models'].items():
        payload=json.dumps(m,separators=(',',':'),ensure_ascii=False,allow_nan=False)
        location = (ROOT/'static/data'/f"{key.replace('_','-')}.json") if key.startswith('ripl4_') else parts/f'{key}.json'
        write_changed(location,payload)
        index['models'][key]={k:v for k,v in m.items() if k!='rows'}
        index['models'][key].update(data_url=location.relative_to(ROOT/'static/data').as_posix(),row_count=len(m['rows']),payload_sha256=hashlib.sha256(payload.encode()).hexdigest())
    write_changed(ROOT/'static/data/massmodels-index.json',json.dumps(index,separators=(',',':'),ensure_ascii=False,allow_nan=False))

if __name__ == '__main__':
    main()

