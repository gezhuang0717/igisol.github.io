# CoN_PT standalone share page

The target URL is https://users.jyu.fi/~zgexy/CoN_PT/. The only primary
navigation tabs are Chart of nuclides and Periodic table & origin of the
elements. The Author: Zhuang Ge link opens the homepage of the hosting site (JYU for the JYU mirror).
All original scientific controls remain within the respective tab.

The installer reads the three existing JYU HTML source pages, including legacy
gzip storage, and reuses their exact chart and periodic markup, stylesheet and
script references. It does not duplicate JS/CSS/data or alter the original
website. The English index plus five translated HTML siblings share one asset tree. Each file is bounded to 512 KiB and all six to 2 MiB; preview prints exact sizes. One global language selector controls both tools. Language changes reload the page; the active tab and URL selection are retained and unsaved data triggers a confirmation.
The shared main chart data-save key is namespaced for the mirror.

Run from Mac Terminal using the downloaded installer:

```bash
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --preview' < ~/Downloads/CoN_PT_install.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --apply' < ~/Downloads/CoN_PT_install.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --verify' < ~/Downloads/CoN_PT_install.py
```

The apply command only changes the six managed CoN_PT HTML files and verifies every public HTML response byte-for-byte, rolling back failed writes. No full ZIP is uploaded.
Future changes to original tool HTML require rerunning this small mirror
generator. Shared data and JavaScript URLs remain on JYU; no separate database
is needed. No original HTML or configuration file is modified.

This branch does not deploy GitHub Pages or JYU. The browser test intercepts
only the candidate document while requesting existing assets from the real
JYU server. It validates 116Sn, 96Ag, 208Pb, AME and model series and CSV,
all 118 periodic-table elements, Origins, author link, both tabs, persistence,
and three viewport sizes. Actual installation requires the user's JYU SSH.

The French mirror also supplies translations for inherited English chart controls without modifying the original scientific pages. The original periodic-table language dropdown is hidden only in CoN_PT to avoid two conflicting language controls.

Language guard regression: the existing measured-mass tool fills a read-only
example preview even for a clean page. This is intentionally excluded from
unsaved-data detection. Browser tests assert that clean language changes do
not prompt and that genuinely entered data produces a confirmation with
working Cancel (preserving input) and Continue behavior.

## One shared implementation for four sites

The author link points to the original homepage of the hosting website: Main → https://gezhuang0717.github.io/, IGISOL → https://gezhuang0717.github.io/igisol.github.io/, Traps → https://gezhuang0717.github.io/traps.github.io/, and JYU → https://users.jyu.fi/~zgexy/. The main GitHub site, IGISOL and
Traps use this exact implementation with their own public base and scientific
asset tree, not JYU assets. Browser saves are namespaced per site (GitHub
project sites share an origin). All six HTML files together are capped at 2 MiB.

Build from an existing Hugo/React output, before the final link/privacy gate:

```bash
python tools/CoN_PT_install.py --build-tree --root public --base-url "$SITE_BASE_URL"
python tests/CoN_PT_browser.py --built public --base-url "$SITE_BASE_URL"
```

Public candidate and deployed acceptance:

```bash
python tools/CoN_PT_install.py --public-build --base-url "$SITE_BASE_URL" --output candidate/index.html
python tests/CoN_PT_browser.py candidate/index.html --base-url "$SITE_BASE_URL"
python tests/CoN_PT_browser.py --live --base-url "$SITE_BASE_URL"
```

The main repository owns both scripts. Peer sites fetch an immutable reviewed
commit and verify the Git object hash of each script. No original Lab, Games,
scientific data or CSS is overwritten. JYU SSH installation remains independent.

Traps retains its own existing scientific implementation: the separate AME display-precision module is included only when present in that site's source HTML. No module is silently skipped for Main, IGISOL or JYU.

## One direct CoN_PT entry on the Blog

The shared build step adds one localized link card at the top of each of the six Blog pages. It retains all existing article links and original HTML. Each card links directly to the corresponding site's own language page. This is a featured link entry, not a separate dated article or RSS post. The same small standard-library script installs it on JYU without a full website upload:

```bash
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --preview' < CoN_PT_blog_install.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --apply' < CoN_PT_blog_install.py
ssh zgexy@jalava.cc.jyu.fi 'python3 -I -u - --verify' < CoN_PT_blog_install.py
```

Only six existing blog index HTML files are updated. The JYU updater retains each file's original gzip/plain storage policy, validates the live target and original HTTPS bytes, keeps a private verified backup, and rolls back a failed installation. No .htaccess or original articles are modified.

## Related independent scientific sharing site

See [trap_funs_README.md](trap_funs_README.md) for the lightweight interactive trap page and its second Blog entry. Laser cooling remains exclusive to the Traps hosting site. Both sharing websites use the existing asset trees and can be installed independently on JYU.

## 18 December 2026: repair of stale JYU standalone pages

Live CoN_PT failed with `Missing local workspace` and zero OES filters, while the existing JYU Lab rendered a 3D AME mass-excess plot with 3723 points. The standalone HTML was older than Lab and included different content hashes; the mass-quantity-menu script tag was absent. Regenerate all six mirror pages using the **current** Lab/Games/lab-panel HTML, not manual query-string edits. The repaired installer validates content-hashed scripts before write, detects mismatched mirror script URLs on verify, preserves existing gzip/plain bytes when unchanged, and verifies decoded HTTPS content. Its preview is read-only. Use the three SSH commands above; they do not upgrade the underlying older scientific software. The complete JYU build must still be applied to enable the newest manuscript pages.

中文：独立 CoN/PT 六语言页面的脚本版本过旧；JYU Lab 三维绘图正常。用本安装器从当前 Lab、Games、lab-panel 重新生成六个镜像 HTML，先预览，再部署和验证。不要使用旧增量补丁或仅改版本字符串。
