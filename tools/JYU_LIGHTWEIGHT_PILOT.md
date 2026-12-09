# JYU lightweight pilot — 2026-12-09

IGISOL-only isolated validation branch. No deployment to GitHub Pages or JYU. The candidate ZIP is NOT a personal-site release.

Full version: https://gezhuang0717.github.io/igisol.github.io/

The Hugo home, 11 menu destinations in each of six languages, facility atlas,
Lab and Games, scientific mass and model data, books, measured examples and
JYFLTRAP inputs remain local. Generated facility-detail pages become tiny local
redirect/link pages to the corresponding full IGISOL page. The alternate React
website links to its full IGISOL copy. Only NuDat3_*.csv examples use the pinned
raw GitHub source on demand; the catalogue and other examples stay local. Full
source and full public build are unchanged.

Acceptance: 425 MiB maximum logical size, 4 KiB allocation scenario plus 23 MiB
preserved files <= 480 MiB, 72 nonempty navigation pages, original core data hashes,
all original browser acceptance tests, actual remote CSV hashes/CORS and three
independent real browser imports. The quota scenario is not measured quota.

Do not apply the pilot ZIP to the personal JYU site. Promotion to the canonical
personal repository and a verified migration plan for existing files are required.
The existing installer never deletes paths missing from a new manifest. Do not
remove react/, facilities/, data/, or any user research data by prefix.

## Existing JYU MIME repair (independent of candidate installation)
Download JYU_fix_encoding.py to your Mac and run via SSH stdin. It defaults to
HTML-only; --include-json also audits and repairs the legacy root JSON mapping.

```bash
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --preview --include-json' < ~/Downloads/JYU_fix_encoding.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --apply --include-json' < ~/Downloads/JYU_fix_encoding.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --verify' < ~/Downloads/JYU_fix_encoding.py
```

The local Apache integration test verified 156/156 routes, including mixed genuine
compressed and plaintext files, both URL forms, exact preservation and rollback.
The script does not authenticate itself to JYU. A fresh audit of managed rules is
required after any future content-format change; this pilot does not authorize
production deployment or obsolete file deletion.
