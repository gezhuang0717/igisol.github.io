# Nuclear Data Studio · Inputs, comparisons and 3D figures

[Main chart](https://gezhuang0717.github.io/CoN_PT/?studio=3d) · [IGISOL](https://gezhuang0717.github.io/igisol.github.io/CoN_PT/?studio=3d) · [Traps](https://gezhuang0717.github.io/traps.github.io/CoN_PT/?studio=3d) · [中文](#中文操作指南)

Release 20261219-Studio-data-workflow. These instructions describe the first implementation of the data and comparison workflow. The links show the build currently deployed on each host. Check the visible controls before relying on the release.

## 1. Find the data behind a plot

1. Open **1. Data**. Select one source or choose **Try · ¹³²Sn Δₚ⁽³⁾**. The first example is regional scatter. The **Examples** menu also offers scientific recipes that load a specific figure and settings.
2. Keep **Show data table** checked. It remembers your choice on the same origin when browser storage is available. If the table is hidden, **View data** opens it. The table contains the active dataset. The input preview is a separate draft.
3. Enter **132Sn** in the table search. The exact nucleus takes priority over mentions in neighbouring formulas. With no cuts the regional example has 190 rows. Check N = 82, Z = 50 and Δₚ⁽³⁾ = 3073.91 keV with standard uncertainty 2.324463 keV. This indicator includes contributions other than pairing.
4. **Plotted** reports membership in the active selection. Multiple rows can contribute to one bin. Search, pagination and the table visibility checkbox leave the plot unchanged. **All source columns** requests extra columns on demand. A full table export includes all rows and columns regardless of search or page.
5. The preview thumbnail and **View current plot** preserve the chosen plot. **Switch to scatter** deliberately changes the plot style. For an empty figure inspect the shared N/Z gate, local ranges, parity, log scales and required values.

The 190-row example contains 32 rows with AMDC covariance, 100 with partial coverage and independent remaining inputs, and 58 with diagonal propagation. Inspect the row's uncertainty model. Exact nuclear coordinates do not need quoted errors. Measurement uncertainty can be zero or unknown. A # denotes an estimate. Blank or missing errors must never be treated as zero.

## 2. Edit a copy or create a mass scenario

| Task | Start with | What changes |
|---|---|---|
| Change an observable or a general XYZ value | **Edit a copy** | A local copy of the active inputs |
| Replace one ground-state mass | **New ME…** on the row | A separate mass draft with Z and N filled in |
| Start with several masses | **Masses & AME** | Manual rows, pasted text, one compatible file or copied chart measurements |
| Plot only the chart's user table | **Use Chart My Data** | Primary source switches to the applied My Data rows. Uncheck to return to the preceding source |

**General data.** Open **2. Edit inputs**. A file can apply automatically when its checkbox is enabled. Pasted text waits for **Apply draft as active data**. This synthetic table gives four points.

```csv
N,Z,value,value_sigma
80,50,2.1,0.2
81,50,2.5,0.1
82,50,3.0,0.3
82,51,2.2,0.1
```

Select 2.1 in the input preview, type 3.6 and press Enter or ✓. Escape or × cancels the cell. The old figure remains visible while you edit. Apply the draft before downloading the updated plot. Restore a copied draft with **Undo unapplied edits**. A manually pasted draft without a saved starting point has no earlier version to restore.

The cell editor covers eligible numeric cells on tables up to 60 columns, including canonical nuclear value and sigma fields. Use the text editor for other columns, blank cells or ambiguous schemas. Comparison results are recalculated from inputs. Keep original input files and change linked values and raw tokens consistently. In a nuclear table, a changed value is a local hypothetical scenario unless you explicitly supply another supported status and reference.

**Mass input.** Use neutral atomic ground-state mass excess in keV or MeV, or atomic mass in u. **New ME…** fills only the identity for a new row. The displayed AME reference is separate. Enter a value, optionally add a standard uncertainty and choose **Add / update mass draft**. A reported value needs a reference. Select a nuclide in the mass list to edit it. The × button removes the row and **Undo draft change** restores the preceding draft. This is a one-step undo. Save your data before a reset or page reload.

## 3. Use chart data deliberately

**My Data** and **adopted chart masses** are different inputs.

- For a general applied chart table, use **Open chart My Data input**, load or apply its table, then check **Use Chart My Data**. The checkbox stays disabled until rows are available. The chart's own filters, reference layers and displayed overlays have separate controls.
- For a mass scenario, open **Masses & AME → Preview adopted chart masses**. Review the edition, duplicate policy, selected count, exclusions and references. Deselect unwanted rows and choose **Copy selected to draft**. The default copied status is hypothetical. The copy neither writes back nor keeps synchronizing.
- A duplicate in the draft blocks the entire copy. Deselect that row or review the existing entry. A changed chart requires another preview. Unsupported or uncertain state assignments, isomers, estimated or mixed inputs and locked constants cannot silently enter the ground-state copy. The skipped count refers to adopted entries, and invalid input rows are reported separately.

## 4. Compare and plot

1. Uncheck **Compare with AME** for a mass-only view and select **Plot input ME only**. This option converts supported inputs to keV and adds no reference rows. The mass editor still requires recognized ground-state identities. Use the general editor for independent XYZ or unsupported nuclides.
2. Check **Compare with AME** to see your ME, its uncertainty, the reference and the signed difference. Choose the observable and row scope. Unchanged neighbours for a mass-derived calculation come from the stated AME edition.
3. **Recalculate with AME** uses the chosen scope. **3D · New − AME** selects affected rows, clears local plot filters and uses scatter. The shared chart gate may still exclude rows. Use **Show new, AME and difference panels** after the comparison is available.
4. Distinguish the two difference fields. **New − reference** subtracts the AME quantity. **Same-stencil shift** subtracts the value calculated with the same formula before changing the mass. Reference rounding or separately evaluated reaction values can cause small differences. The difference uncertainty is unavailable without the required covariance. It cannot be used as a significance estimate.
5. Save mass inputs separately from plotted results. **Full table** exports the complete source. A plot CSV follows the selected figure. A portable session TXT freezes the plotted table and settings. Keep the original data, assumptions and evaluation edition alongside it.

### Synthetic check

For ¹³²Sn, choose AME2026. Its displayed mass excess is −76546.541 keV. Enter **−76526.541 keV** with hypothetical σ = 1 keV. Check ΔME = +20 keV. For fixed Z, S₂ₙ(N) = ME(N−2) + 2 ME(n) − ME(N). The modified term has coefficient −1 for N = 82 and +1 for N = 84.

| Quantity | Same-stencil shift | New − AME2026 in the tested snapshot |
|---|---:|---:|
| S₂ₙ(¹³²Sn) | −20 keV | −20.00086 keV |
| S₂ₙ(¹³⁴Sn) | +20 keV | +20.00064 keV |

These values test the software using a hypothetical input. They have no experimental status.

## 中文操作指南

### 1. 查看核素与当前数据

打开“1. 数据”，选择一个主数据源或 ¹³²Sn 的 Δₚ⁽³⁾ 示例。勾选“显示数据表”，在搜索栏输入 132Sn。若没有其他筛选，区域图有 190 行。目标核素 N = 82、Z = 50，Δₚ⁽³⁾ = 3073.91 keV，标准不确定度为 2.324463 keV。该指标还包含配对以外的贡献。表格搜索、翻页和显隐不改变绘图范围。勾选“全部源列”可按需读取附加列。完整表格导出包括所有行列。

点击预览图或“查看当前图形”会保持已有图形。“切换散点图”才会改变图形类型。图为空时检查共享 N/Z 窗口、本地范围、奇偶性、对数坐标与缺失值。上述示例含 32 行完整 AMDC 协方差、100 行部分覆盖并对未覆盖项采用独立近似、58 行对角传播。精确核坐标不需要测量误差。# 表示估算。未提供的误差不能视为零。

### 2. 编辑副本与新质量输入

- 需要修改物理量时选择“编辑副本”。也可以打开“2. 编辑输入”并粘贴上方四行 CSV。选择预览中的 2.1，输入 3.6，按回车或 ✓ 保存到草稿，按 Esc 或 × 取消。选择“将草稿应用为当前数据”更新图形。文件导入可自动应用，粘贴后需手动应用。复制的草稿可撤销未应用的修改。
- 最多 60 列的普通表支持部分数值单元格编辑。标准核数据表支持数值和标准不确定度。其他列、空白单元格和复杂结构请使用文本编辑器。比较结果应从原始输入重算。
- 修改基态质量时点击对应行的“新质量…”或打开“质量与 AME”。输入中性原子的质量过剩（keV 或 MeV）或原子质量（u）。输入不确定度和来源后选择“添加／更新质量草稿”。报告值需要参考来源。点击质量列表中的核素名可编辑，× 删除，“撤销质量草稿修改”恢复上一次草稿。刷新前请另存数据。

### 3. 选择核图数据

“使用核图‘我的数据’”仅选择核图中已应用的用户表。为空时按钮灰显，请先打开核图输入并应用。取消勾选可返回上一数据源。

对于核图已采用的质量，在“质量与 AME”中勾选“预览核图已采用质量”。检查版本、重复值处理策略、已选数、跳过数、错误数与来源。取消不需要的行后点击“将所选行复制到草稿”。该操作为一次性复制，默认标为假设值，不写回核图。重复项将阻止整次导入。核图更新后要重新核对。异能态、态序不确定、估算或混合输入、受保护常量等不直接复制到基态草稿。

### 4. 比较、绘图与导出

取消“与 AME 比较”，选择“仅绘制输入质量过剩”，只绘制输入值，不补入参考行。质量编辑器仍需可识别基态。任意 XYZ 数据请使用普通编辑器。勾选“与 AME 比较”可查看新值、参考值、各自的不确定度和有符号差值。推导量重算中未替换的邻核采用所列版本的 AME 质量。

“与 AME 重算”使用所选行范围。“三维 · 新值 − AME”仅绘制受影响行并清除本地筛选，共享范围仍有效。比较完成后可显示三面板。用上述假设的 ¹³²Sn 质量过剩 −76526.541 keV 验证，ΔME = +20 keV。选择 S₂ₙ，同公式重算对 ¹³²Sn 和 ¹³⁴Sn 分别给出 −20 和 +20 keV。与 AME2026 所列数值比较分别为 −20.00086 和 +20.00064 keV。缺少交叉协方差时差值误差留空，不能据此计算显著性。

质量输入、完整源表和绘图数据请分别保存。便携会话 TXT 保存绘图表及设置。保留原始文件、评价版本及假设条件。

## Reproduction checks

From the repository root with Node.js, Python 3.12 and Playwright installed, run the following. Add `--built public` after building the site to test the local output. Use `--browser-executable /path/to/chromium` for a local Chromium executable.

```bash
node --test tests/nuclear_3d_chart_bridge.test.cjs tests/nuclear_3d_guide_coverage.test.cjs tests/nuclear_3d_observable_audit.test.cjs
python tests/studio_workflow_browser.py --base-url https://gezhuang0717.github.io/
```

The browser check uses a fresh context at 1320 and 390 CSS pixels. It includes a test conflict and three synthetic masses, verifies the CSV sign, and exercises stale output and edit recovery. Browser emulation is separate from checking a physical iPhone.
