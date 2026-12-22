#!/usr/bin/env python3
"""Whole-chart neutron mass filters (Paper_view_7..9.csv) from the committed AME2026 table.
Clean values only: central Z >= 8 and no extrapolated input mass. Uncertainties are diagonal
(independent masses). --check verifies the committed files."""
import json, math, sys
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / 'static/data'
OUT = DATA / 'examples/nudat3'
rows = json.loads((DATA / 'ame2026.json').read_text(encoding='utf-8'))['rows']
SYMBOL = {r[0]: r[2] for r in rows}
MASS = {(r[0], r[1] - r[0]): (r[3], r[4]) for r in rows if not r[5] and r[3] is not None and r[4] is not None}


def add(*terms):
    """Linear combination of kernels {(dZ, dN): weight}; equal masses are combined first."""
    out = {}
    for factor, shift, kernel in terms:
        for (z, n), w in kernel.items():
            key = (z + shift[0], n + shift[1])
            out[key] = out.get(key, 0) + factor * w
    return {k: w for k, w in out.items() if w}


RN = {(0, 1): 0.5, (0, 0): -1.0, (0, -2): 1.0, (0, -3): -0.5}


def kernel(name, N):
    """Weights relative to (Z, N). RnOES = (-1)^N Rn; K and Abar sit at N + 1/2."""
    sign = lambda n: -1 if n % 2 else 1
    oes = lambda n: add((sign(n), (0, n - N), RN))
    if name == 'rnoes':
        return oes(N)
    if name == 'kn':
        return add((1, (0, 0), RN), (1, (0, 1), RN))
    if name == 'abar':
        return add((0.5, (0, 0), oes(N)), (0.5, (0, 1), oes(N + 1)))
    return add((1, (0, 0), oes(N)), (-0.5, (-1, 0), oes(N)), (-0.5, (1, 0), oes(N)))


def evaluate(name, Z, N):
    value = variance = 0.0
    for (dz, dn), w in kernel(name, N).items():
        m = MASS.get((Z + dz, N + dn))
        if m is None:
            return None
        value += w * m[0]
        variance += (w * m[1]) ** 2
    return value, math.sqrt(variance)


# file number, filter, x offset of the plotted position
VIEWS = [(7, 'kn', 0.5), (8, 'abar', 0.5), (9, 'cn', 0)]  # Rn(OES) itself is Paper_view_1
HEAD = 'Z,N,A,nuclide,state,value,sigma,unit,N_plot,reference'


def table(number, name, offset):
    lines = [HEAD]
    for r in rows:
        Z, N = r[0], r[1] - r[0]
        if Z < 8:
            continue
        result = evaluate(name, Z, N)
        if result:
            value, sigma = (f'{round(x, 4):.4f}'.rstrip('0').rstrip('.') for x in result)
            lines.append(f'{Z},{N},{Z + N},{Z + N}{SYMBOL[Z]},coordinate,{value},{sigma},keV,{N + offset:g},OES paper view {number}')
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    bad = []
    for number, name, offset in VIEWS:
        path, text = OUT / f'Paper_view_{number}.csv', table(number, name, offset)
        if '--check' in sys.argv:
            if not path.exists() or path.read_text(encoding='utf-8') != text:
                bad.append(path.name)
        else:
            path.write_text(text, encoding='utf-8')
            print(path.name, name, len(text.splitlines()) - 1)
    if '--check' in sys.argv:
        print('paper filter maps', 'STALE: ' + ', '.join(bad) if bad else 'PASS')
        sys.exit(1 if bad else 0)
