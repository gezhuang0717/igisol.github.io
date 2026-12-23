#!/usr/bin/env python3
"""Extra 3D examples for oes/atlas.html, computed from static/data/ame2026.json.
Clean values only (central Z >= 8, no extrapolated input mass); diagonal uncertainties.
Writes static/oes/atlas-more.js. --check verifies the committed file."""
import json, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'static/oes/atlas-more.js'
rows = json.loads((ROOT / 'static/data/ame2026.json').read_text(encoding='utf-8'))['rows']
SYMBOL = {r[0]: r[2] for r in rows}
MASS = {(r[0], r[1] - r[0]): (r[3], r[4]) for r in rows if not r[5] and r[3] is not None and r[4] is not None}
MN, MH = MASS[0, 1][0], MASS[1, 0][0]


def add(*terms):
    out = {}
    for f, kernel in terms:
        for key, w in kernel.items():
            out[key] = out.get(key, 0) + f * w
    return {k: w for k, w in out.items() if w}


def d3(N):      # neutron three-point indicator at N, offsets (dZ, dN) from (Z, 0)
    s = -1 if N % 2 else 1
    return {(0, N - 1): s / 2, (0, N): -s, (0, N + 1): s / 2}


def d3p(N):     # proton three-point indicator at (Z, N); parity of Z is applied later
    return {(-1, N): .5, (0, N): -1.0, (1, N): .5}


def rn(N):      # R_n(N) = half-difference form used in the paper
    return {(0, N + 1): .5, (0, N): -1.0, (0, N - 2): 1.0, (0, N - 3): -.5}


def rnoes(N):
    return add((-1 if N % 2 else 1, rn(N)))


def s2n(N):
    return {(0, N - 2): 1.0, (0, N): -1.0}


def s2p(N):
    return {(-2, N): 1.0, (0, N): -1.0}


def cdelta(N):
    return add((1, d3(N)), (-.5, {(-1, n): w for (_, n), w in d3(N).items()}), (-.5, {(1, n): w for (_, n), w in d3(N).items()}))


def dvpn(Z, N):
    """Average p-n interaction from double differences of binding energy."""
    dz, dn = (1 if Z % 2 else 2), (1 if N % 2 else 2)
    # deltaVpn = [B(Z,N) - B(Z,N-dn) - B(Z-dz,N) + B(Z-dz,N-dn)] / (dz*dn); free-nucleon terms cancel.
    f = 1.0 / (dz * dn)
    return {(0, N): -f, (0, N - dn): f, (-dz, N): f, (-dz, N - dn): -f}


psign = lambda Z: -1 if Z % 2 else 1
# key, tab (en, zh), title (en, zh), caption (en, zh), label, x shift, default Z, scale w, marks, kernel(Z, N), constant(Z, N)
S = [
 ('d3n', ('Δₙ⁽³⁾', 'Δₙ⁽³⁾'), ('Neutron three-point staggering', '中子三点奇偶差'), ('Pairing-sensitive indicator over the whole chart.', '全核素图的对关联敏感指标。'), 'Δn(3)', 0, 50, 400, [50, 82, 126], lambda Z, N: d3(N), 0),
 ('d3p', ('Δₚ⁽³⁾', 'Δₚ⁽³⁾'), ('Proton three-point staggering', '质子三点奇偶差'), ('The proton counterpart; choose a Z chain.', '质子对应量；可选 Z 链。'), 'Δp(3)', 0, 50, 400, [50, 82], lambda Z, N: add((psign(Z), d3p(N))), 0),
 ('rn', ('Rₙ', 'Rₙ'), ('Two-neutron increment Rₙ', '两中子增量 Rₙ'), ('Rₙ without the parity sign.', '未乘奇偶号的 Rₙ。'), 'Rn', 0, 50, 70, [50, 82, 126], lambda Z, N: rn(N), 0),
 ('kn', ('Kₙ', 'Kₙ'), ('Shell-gap half-difference Kₙ', '壳隙半差 Kₙ'), ('Change of the two-neutron shell gap, at N + ½.', '两中子壳隙的变化，位于 N + ½。'), 'Kn', .5, 56, 50, [50, 82, 90, 126], lambda Z, N: add((1, rn(N)), (1, rn(N + 1))), 0),
 ('abar', ('Āₙ', 'Āₙ'), ('Parity-averaged OES increment', '奇偶平均 OES 增量'), ('Average of neighbouring OES increments, at N + ½.', '相邻 OES 增量的平均，位于 N + ½。'), 'Abar', .5, 50, 70, [50, 82, 126], lambda Z, N: add((.5, rnoes(N)), (.5, rnoes(N + 1))), 0),
 ('cdn', ('C∆,n', 'C∆,n'), ('Transverse OES contrast', '跨链 OES 对比量'), ('Δₙ⁽³⁾ relative to the two neighbouring Z chains.', 'Δₙ⁽³⁾ 相对两条相邻 Z 链。'), 'C_Delta,n', 0, 50, 70, [50, 82, 126], lambda Z, N: cdelta(N), 0),
 ('cn', ('Cₙ', 'Cₙ'), ('Change of the transverse contrast', '跨链对比量的变化'), ('OES increment relative to neighbouring Z chains.', 'OES 增量相对相邻 Z 链。'), 'Cn', 0, 50, 70, [50, 82, 126], lambda Z, N: add((1, rnoes(N)), (-.5, {(-1, n): w for (_, n), w in rnoes(N).items()}), (-.5, {(1, n): w for (_, n), w in rnoes(N).items()})), 0),
 ('tn', ('Tₙ', 'Tₙ'), ('Cross-shell endpoint difference Tₙ', '跨壳端点差 Tₙ'), ('Δₙ⁽³⁾(N+2) − Δₙ⁽³⁾(N−2).', 'Δₙ⁽³⁾(N+2) − Δₙ⁽³⁾(N−2)。'), 'Tn', 0, 50, 150, [50, 82, 126], lambda Z, N: add((1, d3(N + 2)), (-1, d3(N - 2))), 0),
 ('sn', ('Sₙ', 'Sₙ'), ('One-neutron separation energy', '单中子分离能'), ('Odd-even structure and shell drops.', '奇偶结构与壳层跌落。'), 'Sn', 0, 50, 4000, [51, 83, 127], lambda Z, N: {(0, N - 1): 1.0, (0, N): -1.0}, MN),
 ('s2n', ('S₂ₙ', 'S₂ₙ'), ('Two-neutron separation energy', '双中子分离能'), ('Smooth trends with drops after magic numbers.', '平滑趋势，幻数后跌落。'), 'S2n', 0, 50, 8000, [52, 84, 128], lambda Z, N: s2n(N), 2 * MN),
 ('gap', ('Δ₂ₙ', 'Δ₂ₙ'), ('Two-neutron shell gap', '双中子壳隙'), ('S₂ₙ(N) − S₂ₙ(N+2): peaks at closures.', 'S₂ₙ(N) − S₂ₙ(N+2)：闭壳处出现峰。'), 'D2n', 0, 50, 1000, [50, 82, 126], lambda Z, N: add((1, s2n(N)), (-1, s2n(N + 2))), 0),
 ('sp', ('Sₚ', 'Sₚ'), ('One-proton separation energy', '单质子分离能'), ('Proton binding across the chart.', '全图的质子束缚。'), 'Sp', 0, 50, 4000, [50, 82], lambda Z, N: {(-1, N): 1.0, (0, N): -1.0}, MH),
 ('s2p', ('S₂ₚ', 'S₂ₚ'), ('Two-proton separation energy', '双质子分离能'), ('Smooth proton trends and shell drops.', '质子平滑趋势与壳层跌落。'), 'S2p', 0, 50, 8000, [50, 82], lambda Z, N: s2p(N), 2 * MH),
 ('gapp', ('Δ₂ₚ', 'Δ₂ₚ'), ('Two-proton shell gap', '双质子壳隙'), ('S₂ₚ(Z) − S₂ₚ(Z+2): proton closures.', 'S₂ₚ(Z) − S₂ₚ(Z+2)：质子闭壳。'), 'D2p', 0, 50, 1000, [50, 82], lambda Z, N: add((1, s2p(N)), (-1, {(dz + 2, n): w for (dz, n), w in s2p(N).items()})), 0),
 ('dvpn', ('δVₚₙ', 'δVₚₙ'), ('Proton–neutron interaction δVpn', '质子–中子相互作用 δVpn'), ('Double difference of binding energy; spikes near N = Z.', '结合能双重差分；N = Z 附近突出。'), 'dVpn', 0, 50, 300, [50, 82, 126], dvpn, 0),
]


def build():
    out = []
    for key, tab, title, cap, label, shift, z0, w, marks, kernel, const in S:
        data = []
        for Z, N in sorted(MASS):
            if Z < 8:
                continue
            terms = [((Z + dz, n), weight) for (dz, n), weight in kernel(Z, N).items()]
            if any(k not in MASS for k, _ in terms):
                continue
            value = const + sum(weight * MASS[k][0] for k, weight in terms)
            sigma = math.sqrt(sum((weight * MASS[k][1]) ** 2 for k, weight in terms))
            v, s = round(value, 4), round(sigma, 4)
            data.append([N + shift, Z, v, v, s, None])
        out.append({'key': key, 'tab': list(tab), 't': list(title), 'c': list(cap), 'label': label, 'unit': 'keV',
                    'x': 'N + ½' if shift else 'N', 'z': z0, 'sym': SYMBOL[z0], 'w': w, 'marks': marks, 'data': data})
    return out


text = '/* Generated by tools/build_atlas_more.py from AME2026; do not edit by hand. */\nwindow.ATLAS_MORE=' + json.dumps(build(), ensure_ascii=False, separators=(',', ':')) + ';\n'
if '--check' in sys.argv:
    assert OUT.read_text(encoding='utf-8') == text, 'atlas-more.js is out of date'
    print('atlas-more PASS')
else:
    OUT.write_text(text, encoding='utf-8')
    for d in build():
        print(d['key'], len(d['data']), 'sample', next((r[2] for r in d['data'] if r[1] == d['z'] and abs(r[0] - (82 + (.5 if d['x'] != 'N' else 0))) < .1), None))
    print(len(text), 'bytes')
