# Nuclear Studio R13.3 — independent reference layers / 独立参考图层

## English

- Select & load dataset is the primary scientific dataset. Edit/import and Apply continue to use local browser data only. Two independent Reference / background layer slots accept the currently loaded AME/NUBASE evaluation or any listed theory model. Both start Off; choose source, colour (layer 1 grey #808080), opacity, and points/lines/3D wireframe. The settings file retains these controls. A reference load never replaces the primary table.
- Use N, Z, A and compatible physical quantities. A declared single quantity (e.g. s2n, me, d5n) is matched automatically; for an otherwise unspecified value column choose the reference observable explicitly. Mixed declared quantities and incompatible dimensions are rejected, not silently converted. eV/keV/MeV conversions preserve uncertainty and extrapolation flags. The shared N/Z gate, physical axis windows and chain selection constrain reference geometry. Primary quality and arbitrary record gates do not change reference data. Background colour does not enter the main colour scale or primary statistics. Background shapes are excluded from primary point picks, bins, exports and counts. Use scatter/lines/wireframe rather than histogram or heatmap when a background is needed; binned modes deliberately omit it.
- Layer 1 comparison action prepares a new local draft using the active 1D Y or 3D Z quantity. New minus reference; explicit ground state or edition-locked exact catalogue state; ambiguous/unmatched states never silently substitute. Marginal uncertainties remain separate; delta uncertainty remains blank because covariance is unknown. The draft must be applied explicitly. Save in TXT, CSV or XLSX. Missing primary observables are not manufactured; the original active data are unchanged until Apply.
- New masses use the existing Recalculate from new masses editor, ground-state neutral atomic masses or mass excess; select a filter and the affected/all/input cohort. Original AME and NUBASE records remain unchanged. The mass editor now accepts XLSX with exactly one valid mass sheet and exports XLSX; multi-valid-sheet workbooks must be selected through the ordinary input editor. The original ground-state-only AME substitution rules remain. No isomer mass substitution or model substitution is inferred.
- Edition selection follows the existing AME/NUBASE page evaluation. No new simultaneous historical-edition API is introduced. Use separate page editions for historical evaluations. Do not equate theoretical curves with experimental data. A reference-only 3D display with no foreground points is not supported. Background rows are not separately exported except via the comparison draft. No heatmap/bin overlay mixing.

## 中文

- “选择并载入数据集”始终为主数据。两个独立背景图层可选择当前版本 AME/NUBASE 或已登记的理论质量模型，自由设置颜色（第一层默认灰色）、透明度、散点、线或三维线框。默认关闭，不覆盖原始主数据，设置文件保存图层选项。
- 物理量及单位必须匹配；通用 value 列应声明 quantity 或手动指定参考量，混合物理量不自动合并。能量单位可在 eV/keV/MeV 之间转换，保持误差和外推标记。共享 N/Z 及坐标范围约束背景，主数据的任意记录筛选不改变参考数据。背景不计入主图统计、分箱、点选择、主数据导出或色标。直方图与热图不叠加背景，使用散点或线图。
- “创建比较草稿（图层1）”以 1D 的 Y 或 3D 的 Z 为比较量，差值为新值减参考值。基态必须明确；异能态要求同版本明确核态标识。不自动合并歧义记录，差值误差在协方差未知时留空。比较仅生成本地草稿，需明确应用；可保存 TXT/CSV/XLSX。
- 新质量输入继续采用现有 AME 基态中性原子质量重算工具，支持分离能、Q值、配对及其他质量滤波量。可导入/保存单个有效质量工作表 XLSX。保留评价数据及历史记录。未实现异能态质量替换、同时跨版本背景、直方图背景混合或无前景的三维绘图。

## Verification

The pure core and render regression tests exercise unit mapping, conversion, mixed quantities, exact-state differences, missing/ambiguous matches, independent grey points, 1D series, 3D scatter, and unchanged histogram counts. UI JavaScript parses in an isolated runtime. Browser interaction, production build and live deployment remain release gates. Do not merge until those checks pass.
