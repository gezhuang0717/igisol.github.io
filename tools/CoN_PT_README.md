# CoN_PT shared two-tool website

This website builds the same small six-language CoN_PT interface as the canonical personal website, using its own existing scientific data and assets. The single source of truth is:

https://github.com/gezhuang0717/gezhuang0717.github.io/tree/355980da216dbc0f8381c993442b4a11b7b5963b

Pinned builder: tools/CoN_PT_install.py (Git blob 4d7d81abd3ad18978c8ed1a84f8a3284e28979c2)
Pinned browser suite: tests/CoN_PT_browser.py (Git blob a430928941c2b7a0adcb49dd64c4ae56f3ef9b52)

The existing Lab, Games, JavaScript, CSS, AME/NUBASE and model data are not replaced. The Pages workflow validates the exact build and then independently validates the actual public route. CoN_PT is not deployed if the existing build gates or the new browser gates fail. JYU continues to use its separately authenticated installer. To update the common implementation, review and test a new canonical commit, then update the pin and both blob checks in .github/workflows/hugo.yml.

Author: Zhuang Ge opens this hosting website's own original homepage: https://gezhuang0717.github.io/igisol.github.io/. The JYU mirror keeps its own JYU homepage. All six language versions are checked for the correct destination.

The Blog includes one localized direct CoN_PT link entry on each of its six language indexes. Existing articles are preserved. The shared Blog builder is pinned to 8928a778f5432a64f504fd13d69a5aea4efd8cec, Git blob d6ac96a987181cadd741e799c85a2d6d1e9c3638, in the canonical repository. Both the build and live workflows verify it, including the correct local site and language destinations.

## trap_funs

A second independent six-language sharing site uses this repository's own trap simulations and shared assets. Its Blog entry follows CoN_PT. Laser cooling is intentionally absent; it remains exclusive to Traps. The canonical builder, Blog installer and browser tests are pinned to 5847ef001ce71e327569711f25ff9579082821e9. Existing Lab/Games pages and scientific assets are not replaced.
