# CoN element navigation restoration and shell-closure workspace — 17 December 2026

## Historical audit
- December 9 reference 355980da216dbc0f8381c993442b4a11b7b5963b: 118 elements click through to chart, nuclide card, isotope chain and zoom.
- December 15 reference b8a0c9274e121b4546ac34b9f125ad0a275ce8ad: both element grid and dropdown.
- December 16 commit 90c3a0a60d75dd2472698f3c712bda28bdb0adec introduced display:none on the grid and heading in standalone CoN_PT.
- 17 December baseline d6dd218ad8f4a03170642077f908826698682b51 (personal): recursive repository tree compared to Dec 15 (1242 vs 1261 entries); no deleted tracked blob paths. CoN shortcode named/control attributes: 96 distinct in Dec 9 and 105 on Dec 15/current; no missing tokens. Studio literal control declarations: 290 on Dec 15 and 293 on current; no removed tokens. This is a source inventory, not proof every feature behaves identically. Live pre-fix checks of all four CoN_PT routes found hidden grid, intact separate chemical table and current Studio. Traps-only advanced trap modules are intentionally different; not deployed to other sites.
- Fixed standalone styling, retaining both controls, and added live/built acceptance checks for all six languages and both Lab/standalone entry-point families. Narrow grid uses horizontal scrolling rather than tiny element tiles.

## Workflow
1. Open a shell closure panel in CoN or Studio. Stage a candidate/preset or type strictly increasing Z and N integers (1–350). Press Apply; both panels use the same policy.
2. Save applied policy CSV or tab-separated TXT; load or paste a file with header axis,closure, one row per axis/closure. Loading stages edits; invalid values do not change the current policy.
3. Choose coordinate example or paste/load Z,N. Calculate counts and download CSV/TXT with A, the actual policy, 11 valence observables and an explicit coordinate-only basis. Z=1–118, N=0–350; up to 500 records. Duplicate rows remain separate, missing values export blank.
4. Open Shell explorer. Choose standard/candidate closure, quantity and 3D/2D/chain view. To use folded valence X first apply the relevant closure. Plot example resets display but not the policy. Inspect flagged estimated masses, missing neighbours and error bars. Geometry is not mass evidence; physical magic guides are standard references.
5. Export current prepared data CSV/TXT/XLSX and figures PDF/SVG, plus the scientific report TXT. Report describes actual current view, not necessarily the last selected preset. Save ordinary or portable Studio session TXT, now including both exact closure lists. Load complete session using the existing validated settings reader. Legacy sessions lacking closure policy retain the current policy; save again for full reproducibility.
6. Reusable files are under static/data/examples/shell-workspace (6 policy sets × 2 formats, 4 coordinate sets × 2 formats). No measurements or uncertainties fabricated.

## Physics
For x between lower and upper closures L,U, p=x−L, h=U−x, nearest=min(p,h); signed is positive for p≤h, negative otherwise. At a closure all four counts are zero. Above the final defined closure only the particle convention is defined. The group product and sum use unsigned nearest counts; P=p_n p_p/(p_n+p_p) is undefined at 0/0. Candidate closures change the coordinate convention, not the evaluated masses or their uncertainty. Demonstrate with Ca at N=34: standard neutron edges yield nearest count 6, candidate N=34 yields 0. This does not establish a shell closure.

## Validation / limitations
Local Node 24 targeted test: 5/5 pass. Python 3.12 compilation and JS syntax checks passed. Browser fixture included for local reproducibility; local Chromium binary unavailable in initial execution environment. Full integrated browser checks and release/deployment must pass independently; source commits alone do not prove live deployment. JYU requires a separate authorized university SSH install using the existing validated full-site or incremental installer; do not overwrite unknown server state. No change to numerical mass evaluation, covariance, or tab inventory.

## 中文
恢复独立 CoN 页内部的 118 元素点击网格，同时保留下拉菜单及化学周期表独立标签。原回归由 CSS 隐藏造成，事件处理仍存在。新增六种壳闭合方案、四种坐标示例、CSV/TXT 方案与坐标表导入导出、输入校验、价核子计数表，以及 Studio 当前图数据、报告及可恢复会话。应用方案后两个面板同步；候选幻数仅为研究假设。坐标示例不是实验质量数据；不将缺失值转换为零。保存会话记录 Z/N 壳闭合方案，旧会话没有此字段时保留当前方案。独立页面和 Lab 页面新增验收检查。JYU 部署需独立授权 SSH 及线上验证，不能以 Git 提交替代。
