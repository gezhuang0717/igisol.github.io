# gezhuang0717.github.io

**2026-12-20** · [Website checks](docs/website/REGISTER_EN.md) · [网站核查表](docs/website/REGISTER_ZH.md) · [Pages runs](https://github.com/gezhuang0717/igisol.github.io/actions/workflows/hugo.yml)

**R144: Shell coverage and publication repair** — [operator guide and validation](docs/nuclear-3d-studio/R144_SHELL_COVERAGE_AND_DEPLOYMENT_EN_ZH.md) · [mass-filter documentation](docs/nuclear-3d-studio/R141_MASS_FILTERS.md).

**R143: Shell explorer and shared physical gates** — [operator guide](docs/nuclear-3d-studio/R143_SHELL_GATE_WORKFLOW_EN_ZH.md) · [eight editable CSV/TXT recipes](static/data/examples/shell-workspace/recipes/).

Personal academic site of Zhuang Ge, built with [Hugo](https://gohugo.io/). One set of content, three interchangeable themes.

| Theme | Config | Look |
|---|---|---|
| [Congo](https://github.com/jpanther/congo) | `sites/congo` | Light profile homepage, sapphire colours (same theme as mengkel.github.io) |
| [Blowfish](https://github.com/nunocoracao/blowfish) | `sites/blowfish` | Dark ocean scheme, gradient header, table of contents, recent posts |
| [PaperMod](https://github.com/adityatelange/hugo-PaperMod) | `sites/papermod` | Minimal profile card with buttons, auto light/dark |

The website manual is kept locally (not in this public repository).

Live site: <https://gezhuang0717.github.io>

## Structure

```
content/          shared Markdown pages (edit these)
  _index.md       homepage bio
  research.md     research themes + first-author papers
  publications.md full publication list
  projects.md, talks.md, mentorship.md, cv.md
  posts/          blog
assets/img/       profile image (processed by Congo/Blowfish)
static/img/       profile image (PaperMod); put cv.pdf in static/
sites/<theme>/_default/  per-theme config (menus, colours, links)
themes/           git submodules (added by setup.sh)
```

## Local preview

Requires Hugo **extended** ≥ 0.163 and Git.

```bash
./setup.sh                                                   # once
hugo server --configDir sites/congo    --themesDir themes    # or blowfish / papermod
```

Open http://localhost:1313.

## Deploy to GitHub Pages

1. This repository is already connected: pushes to `main` deploy to https://gezhuang0717.github.io.
2. Repository → Settings → Pages → Source: **GitHub Actions**.
3. Every push rebuilds the site. To switch theme, change `THEME:` in `.github/workflows/hugo.yml`.

## Common edits

- Bio: `content/_index.md`; headline and social links: `sites/<theme>/_default/languages.en.toml` (Congo/Blowfish) or `hugo.toml` (PaperMod).
- Colours: `colorScheme` in `params.toml` (Congo: congo, avocado, cherry, fire, ocean, sapphire, slate; Blowfish has 17 schemes).
- Replace `assets/img/zhuang-ge.png` and `static/img/zhuang-ge.png` with a photo.
- Add a blog post: `hugo new content posts/my-post.md --configDir sites/congo --themesDir themes`.

## Nuclear Data Studio

See [feature coverage and release acceptance](docs/nuclear-3d-studio/FEATURE_ACCEPTANCE.md) and [numerical validation](docs/nuclear-3d-studio/CORE_VALIDATION.md). Full-precision ± display remains the default. The shared assets are pinned to the canonical scientific release. Browser validation gates the deployment.

## 2026-12-29 · Element heatmaps and chart controls / 元素热图与核素图控件

In Periodic table, choose **Colour by → Property heat map**. Automatic follows a numeric cell property and otherwise shows mass. Choose a specific heatmap property to keep the colours fixed while changing cell text. Try density with Cividis and atomic mass in the cells. Grey indicates unavailable data. The colour key reports the actual scale. The chart keeps its isotope jump table. Expand chain options to change series, filters and axes. Full precision is the initial AME display. Selecting official rounding requests the additional table.

在元素周期表中选择“着色方式 → 性质热图”。自动模式跟随格内的数值属性，非数值属性则按原子质量着色。也可固定热图属性，例如用 Cividis 显示密度，格内显示原子质量。灰色表示缺少数据。核素图保留同位素跳转表，展开链图选项可调整数据系列、筛选和坐标轴。AME 默认显示完整精度，勾选官方舍入值后再加载相应数据。

[Layout and colour calculations](static/js/periodic-table-core.js) · [Controls and exports](static/js/periodic-table.js) · [Chart](static/js/nuclide-chart.js) · [Template](layouts/_shortcodes/nuclide-chart.html) · [Styles](assets/css/custom.css) · [Theme](layouts/_partials/extend-head.html) · [Regression test](tests/periodic-heatmap.test.cjs)

Run `node tests/periodic-heatmap.test.cjs`. The branch checks cover 120 scale combinations and 116,820 computed layouts. Before release, build Hugo, inspect Fe and Og on phone, tablet and desktop in each host, then save, change and restore a setup and compare PNG/SVG with the screen. Check the first rounded-data request and both shortcut toggles.

已通过 120 组色标和 116,820 组布局计算测试。发布前仍须构建网站，实测各尺寸的 Fe 和 Og、设置保存与恢复、图片导出、舍入数据请求和两组快捷键。
