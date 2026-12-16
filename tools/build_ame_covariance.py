"""Rebuild the AMDC AME2026 lower triangle from the official covariance.zip."""
import hashlib, json, math, struct, sys, zipfile, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "static/data"
URL = "https://amdc.impcas.ac.cn/masstables/Ame2026/covariance.zip"
SOURCE = "be0368c4bcd813916e2c1bb586feb9e285507dabe169a55203d252ea2f723f04"
FILE = DATA / "ame2026-covariance.bin"
N = 1491
DIGEST = "eb39dd55d097d0af40326a4498f47b81a5c8c922c148f445495cf352e1e3c84d"


def build(path):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != SOURCE:
        raise ValueError("Unexpected AMDC archive")
    ids, values = [], bytearray()
    with zipfile.ZipFile(path) as source, source.open("covariance.mas26") as rows:
        for _ in range(5):
            next(rows)
        for i in range(N):
            for j in range(i+1):
                a, b, x = next(rows).split()
                if not j:
                    ids.append(int(a))
                assert (int(a), int(b)) == (ids[i], ids[j])
                assert math.isfinite(float(x)) and (i != j or float(x) > 0)
                values.extend(struct.pack("<d", float(x)))
        assert not any(row.strip() for row in rows)
    primary = set()
    for part in (DATA / "nuclear-references2026").glob("z*.json"):
        for key, row in json.loads(part.read_bytes())["states"].items():
            if row[6]:
                z, n, state = map(int, key.split("-"))
                primary.add(10000*(z+n)+10*z+state)
    assert len(set(ids)) == N and set(ids) == primary
    raw = struct.pack(f"<{N}I", *ids) + values
    print(len(raw), hashlib.sha256(raw).hexdigest())
    assert hashlib.sha256(raw).hexdigest() == DIGEST
    FILE.write_bytes(b"AMC1" + zlib.compress(raw, 9))


def read():
    data = FILE.read_bytes()
    raw = zlib.decompress(data[4:])
    if data[:4] != b"AMC1" or hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("Covariance integrity check failed")
    index = {x:i for i,x in enumerate(struct.unpack_from(f"<{N}I", raw))}
    def covariance(a,b):
        i,j = sorted((index[a],index[b]),reverse=True)
        return struct.unpack_from("<d", raw, N*4+8*(i*(i+1)//2+j))[0]
    return index,covariance


if __name__ == "__main__":
    build(sys.argv[1])
