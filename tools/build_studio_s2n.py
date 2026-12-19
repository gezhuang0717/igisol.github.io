"""Generate Studio's small two-edition S2n table from the site's reaction snapshots."""
import argparse
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'static/data/ame-s2n-paired.tsv'


def render():
    lines = []
    records = []
    for year in ('2020', '2026'):
        path = ROOT / f'static/data/ame{year}-reactions.json'
        data = path.read_bytes()
        doc = json.loads(data)
        if doc['unit'] != 'keV' or doc['schema'] != f'zg-ame{year}-reactions-v1':
            raise ValueError(f'Edition or unit mismatch in {path.name}')
        digest = hashlib.sha256(data).hexdigest()
        lines.append(f'# AME{year}\t{path.name}\t{digest}')
        for key, entry in doc['records'].items():
            z, n = map(int, key.split(','))
            source = entry['values']['s2n']
            row = [year, str(z), str(n)]
            for name, token in [('value','raw'), ('uncertainty','raw_uncertainty')]:
                value = source[name]
                text = source[token]
                if value is None:
                    if text not in ('', '*', '?') or source[name+'_extrapolated']:
                        raise ValueError((year, key, name, text))
                elif (not re.fullmatch(r'[+-]?\d+(?:\.\d+)?#?', text) or
                      float(text.removesuffix('#')) != value or
                      text.endswith('#') != source[name+'_extrapolated']):
                    raise ValueError((year, key, name, text, value))
                row.append(text)
            records.append('\t'.join(row))
    lines.append('edition\tZ\tN\tS2n_keV\tsigma_keV')
    return ('\n'.join(lines + records) + '\n').encode('utf-8')


def check(data):
    digest = hashlib.sha256(data).hexdigest()
    if OUT.read_bytes() != data:
        raise ValueError('Rebuild ame-s2n-paired.tsv from the current input tables')
    if f'ame-s2n-paired.tsv?v={digest}' not in (ROOT / 'static/js/nuclear-3d-ui.js').read_text():
        raise ValueError('Update the S2n version reference in nuclear-3d-ui.js')
    return digest


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify both output and UI pin without writing')
    args = parser.parse_args()
    payload = render()
    if not args.check:
        OUT.write_bytes(payload)
    print(OUT.name, len(payload), check(payload) if args.check else hashlib.sha256(payload).hexdigest())
