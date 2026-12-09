# CoN_PT shared two-tool website

This website builds the same small six-language CoN_PT interface as the canonical personal website, using its own existing scientific data and assets. The single source of truth is:

https://github.com/gezhuang0717/gezhuang0717.github.io/tree/2b0832d2477d910e6b121d680612cf46cc6d6d5b

Pinned builder: tools/CoN_PT_install.py (Git blob f2745aca41622bc84a373ac08bd48df7245c4a59)
Pinned browser suite: tests/CoN_PT_browser.py (Git blob 9b22b4a23e7df548ed05e3bc41ef207fb75fb97f)

The existing Lab, Games, JavaScript, CSS, AME/NUBASE and model data are not replaced. The Pages workflow validates the exact build and then independently validates the actual public route. CoN_PT is not deployed if the existing build gates or the new browser gates fail. JYU continues to use its separately authenticated installer. To update the common implementation, review and test a new canonical commit, then update the pin and both blob checks in .github/workflows/hugo.yml.
