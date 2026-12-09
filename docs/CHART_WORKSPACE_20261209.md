# Chart workspace / 核素图工作区 — 2026-12-09

Draft, additive UI only. Reuses the existing localized lab-panel route and the existing scientific chart / chain-plot renderer; no changes to mass calculations, datasets, colour constants, class boundaries or original eight shortcuts. New controls: pop out chart, independent plot, full screen, command palette, keyboard reference; arrows select an adjacent existing evaluated nucleus, numbers select quantities, X/Y/Shift+X open isotopic/isotonic/isobaric windows. W and Shift+W create independent windows. Imported measured masses and custom datasets are intentionally not copied. The unique panelId uses existing isolated measured-mass storage. Selected evaluation, nuclide and state, supported quantity/filter/parity and selected boolean display controls are passed to the new window. Applied class method, class count, palette, valid manual class boundaries, manual colour range and empty-cell colour are also copied through the existing validation handlers. Zoom/pan, model/overlay configuration and imported data are not full workspace snapshots; linked windows, custom bindings and arbitrary X/Y/colour scatter plotting remain future work. Browser popup blockers get a new-tab link. New controls have six locale translations. The class vocabulary in Chinese is 类 / 类别 / 颜色分类, not 等级.

## Validation / 验证
- Node tests: node --test tests/chart_workspace.test.cjs; full suite node --test tests/*.test.cjs.
- Browser: focus chart, try M/P/N/I/D/G/S/C, Shift+D, numbers 0–9, arrows, ?, /, W, X, Y, Shift+X, F. Test shortcut exclusion in text fields, popup blocked fallback, exact isomer and AME2020/2026, separate local measured-mass storage, all six locales, desktop and mobile, original colours and export regressions.
- Do not merge or deploy before CI and browser regression evidence.

中文：本补丁不改变核数据、物理公式、原配色或原快捷键。独立窗口沿用现有核素图与链图引擎。独立窗口不自动复制用户实验数据；已应用的类别边界、类别数、配色、手动色标范围和缺失值颜色可复制；视图位置、模型和完整会话尚未同步。联动窗口、自定义快捷键、任意 X/Y/颜色散点图尚待开发。必须经过六语言及浏览器回归验证再发布。

## Imported uncertainties and mobile / 导入不确定度与手机端

- Both separate numeric value and σ columns and inline last-digit parentheses or ± / +/- are accepted. Unknown and reported zero are distinct. If an inline uncertainty and a selected separate column are both reported, they must agree; otherwise the row is rejected with a conflict reason. Original source text and numerical uncertainty are retained.
- Imported values default to parentheses; a display-only checkbox and ± selector apply to own data and examples. Imported error bars follow the checkbox; evaluated error bars and numeric exports retain their previous behavior. The CSV/TXT session preserves the display preference. Tables with numeric σ remain numeric. Long units (over eight characters, e.g. fraction per fission) are omitted inside imported chart cells; the full unit is in the legend, chart footer, cards, and numerical data. No changes to palettes or physical calculations.
- The mobile compact card had position:static while its close button was absolute to the chart stage. The button now lives in its own header, with a 44 × 44 CSS-pixel minimum target. Browser tests include 320/390/430 px.
- 中文：支持数值与 σ 分列、末位括号表示及正负号表示；未知与零严格区分。显示复选框及表示方式仅影响导入数据的显示，不改变数据或配色。过长的单位移至图例。关闭按钮随核素卡片标题排列，触控目标至少 44 × 44 像素。

## Explicit navigation on desktop and mobile

Search & zoom, Enter, zoom in/out and whole-chart actions reveal the canvas at all viewport widths. Previously search scrolled only for canvases <=640 px, and the zoom controls did not scroll. Successful user navigation focuses the chart for hotkeys and scrolls immediately below the header; invalid searches do not scroll or change selection. Existing zoom geometry and colours are unchanged. Unit tests cover five widths, and real-browser acceptance covers 1200 and 390 px. The desktop/mobile regression must pass before deployment.

中文：搜索并放大、回车、放大、缩小与全图按钮统一定位至核素图画布，桌面端与手机端一致。有效操作后聚焦画布并避开页眉；无效搜索不移动画布、不改变所选核素。保留原缩放几何、物理量和配色。

## Published measured-mass examples / 已发表质量测量示例
The live comparison panel now includes an opt-in checkbox and a separate published dataset selector. Five CSVs (13 state-specific rows) are derived from the existing repository's published Ag example and primary-table transcriptions (Cu-76, Br-84, Tc-104/105/106, Pd-115); no invented values or audit-only rows. Loading is explicit and append-only, rejects overlapping states without changing the table, and selects the corresponding isotopic ME chain with error bars. Original DOI, year, state, value, sigma and provenance are retained; isomer masses are not substituted for ground states. Published values may already contribute to AME2026, and no covariance is supplied. Synthetic 116Sn demos remain separate. Six language controls. Tests and live deployment pending.
中文：在实时测量比较区域新增复选框及真实 JYFLTRAP 示例选择框，保留原合成 116Sn 示例。明确点击载入后追加，重复核态拒绝，不覆盖原有数据；选择相应同位素链及误差棒。保留 DOI、年份、核态及不确定度。已发表结果可能纳入 AME，不能视为独立比较。

## Independent live-comparison source audit — 2026-12-09
All 13 published ME/sigma values matched the original preprint tables: arXiv:2401.07976 Table I p.3, 2401.14018 Table 1 p.3, 2403.04710 Table I p.4, 2505.15625v2 Table 1. Four source-reported excitation energies are retained separately in the CSV, with source method, URL, table and DOI. These are provenance, not substituted for the diagonal mass-difference uncertainty. In particular 84mBr: 193.6(15) keV (published) vs sqrt(1.6²+2.2²)=2.72 keV diagonal sigma. Historical 76Cu assignment is rejected against AME2020, rather than silently remapped. The measurement table and card label differences as diagonal approximations, not independent sigma significance. Editing a published record marks it edited. Example loading resets stale chain filters and sigma caps, links to the source and offers a plot jump. The command palette handles Escape explicitly. Browser regression covers all five examples; latest CI pending.
中文：13条质量及不确定度均与原文表格一致；保留四条原文激发能及测量方法、出处。重算差值采用对角近似，不宣称独立显著性。84mBr 原文激发能 193.6(15) keV，独立边缘质量误差近似为 2.72 keV，不能混用。76Cu 核态重新指认后不得直接映射 AME2020。编辑发表值后标记为已编辑。载入示例清除旧筛选和误差上限，并提供论文及链图入口。
