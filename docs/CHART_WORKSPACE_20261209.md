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
