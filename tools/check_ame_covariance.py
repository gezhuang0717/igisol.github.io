"""Independent audit of browser coefficients and CSV errors against AMDC's ASCII data."""
from pathlib import Path
import math, json, zipfile, struct, csv, sys, zlib
from collections import Counter

DATA = Path(__file__).resolve().parents[1] / "static/data"


def check(path):
    raw = zlib.decompress((DATA/"ame2026-covariance.bin").read_bytes()[4:])
    ids = struct.unpack_from("<1491I",raw)
    index = {x:i for i,x in enumerate(ids)}
    matrix = {}
    lines = (DATA.parent.parent/"tools/data/ame2026/mass_1.mas26").read_text().splitlines()
    rows = []
    for file in sorted((DATA/"examples/nudat3").glob("AME2026_derived_*.csv")):
        with file.open() as f:
            for r in csv.DictReader(f):
                inputs = []
                for number, coef in zip(r["input_source_lines"].split(";"),r["input_coefficients"].split(";"),strict=True):
                    line = lines[int(number)-1]
                    code = int(line[14:19])*10000+10*int(line[9:14])
                    inputs.append((code,float(coef),float(line[42:54].strip().rstrip("#"))))
                rows.append((r,inputs))
                for i,_,_ in inputs:
                    for j,_,_ in inputs:
                        if i in index and j in index:
                            matrix[tuple(sorted((i,j)))] = None
    seen = bytearray(1112286)
    with zipfile.ZipFile(path) as archive, archive.open("covariance.mas26") as stream:
        for line in stream:
            t=line.split()
            if len(t)!=3 or not t[0].isdigit():
                continue
            a,b,x=int(t[0]),int(t[1]),float(t[2])
            i,j=sorted((index[a],index[b]))
            pos=j*(j+1)//2+i
            assert not seen[pos] and struct.unpack_from("<d",raw,5964+8*pos)[0]==x
            seen[pos]=1
            pair=tuple(sorted((a,b)))
            if pair in matrix:
                matrix[pair]=x
    assert all(seen)
    counts=Counter()
    for r,inputs in rows:
        variance=math.fsum(c*c*s*s for a,c,s in inputs if a not in index)
        for k,(a,c,s) in enumerate(inputs):
            if a not in index:
                continue
            for b,d,_ in inputs[:k+1]:
                if b in index:
                    variance+=(1 if a==b else 2)*c*d*matrix[tuple(sorted((a,b)))]*(931494.10372e-9)**2
        tol=5.01e-13 if r["unit"]=="u" else 5.01e-7
        assert abs(float(r["sigma"])-math.sqrt(variance))<=tol,(r["nuclide"],r["quantity"])
        counts[r["uncertainty_model"]]+=1
    print(len(seen),"matrix entries and",len(rows),"filter uncertainties verified",dict(counts))


if __name__=="__main__":
    check(sys.argv[1])
