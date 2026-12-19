# Nuclear Data Studio · Inputs, comparisons and 3D figures

[Main chart](https://gezhuang0717.github.io/CoN_PT/?studio=3d) · [IGISOL](https://gezhuang0717.github.io/igisol.github.io/CoN_PT/?studio=3d) · [Traps](https://gezhuang0717.github.io/traps.github.io/CoN_PT/?studio=3d) · [中文](#中文操作指南)

Release 20261219-Studio-mass-scope. Section 5 includes a three-mass exercise and the spreadsheet editor. The links show the build currently deployed on each host. Check the visible controls before relying on the release.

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

## 5. Spreadsheet edits and chart transfer

### Reproduce a three-mass comparison

Open **Masses & AME → Paste several masses**. Leave **Compare with AME** on and check that AME2026 is selected. With both the paste field and the mass draft empty, choose **Try 3 synthetic Sn masses**. Alternatively, copy the following four columns from a spreadsheet as tab-separated numbers, without headings. All three masses are hypothetical neutral ground-state mass excesses. The fourth cell in the middle row is deliberately empty.

| Z | N | ME (keV) | σ (keV) |
|---|---|---:|---:|
| 50 | 81 | −77000 | 1.2 |
| 50 | 82 | −76500 | |
| 50 | 83 | −71000 | 0.8 |

1. Select **Review changes** after pasting. Inspect each isotope, unit, reference and signed difference. For ¹³²Sn, −76500 − (−76546.541) = +46.541 keV. Switching off comparison hides the AME columns. Any change to the selection, destination or comparison setting requires another review.
2. Select **Update draft**. This appends rows to the private mass draft. Existing identities block the entire paste. To change one, select that nucleus in the draft and use the single-row editor. **Undo draft change** restores the preceding mass draft. Save the input CSV, tab-separated TXT or XLSX.
3. Choose **S₂ₙ → 3D · New − AME**. Remove restrictive shared gates if necessary. Open the three panels, then export **Full table**. The calculated quantity and its published reference may have different rounding. The signed difference plotted in this view is `delta`. To isolate the effect of your changed masses, choose `stencil_shift`.
4. Check the five rows below. The same-stencil shift is δME(Z,N−2) − δME(Z,N), where δME is zero for an unchanged input. For ¹³³Sn both terms contribute, +278.343 − (−126.109) = +404.452 keV. The ¹³²Sn input has unknown σ, which affects the calculated uncertainties of ¹³²Sn and ¹³⁴Sn. The same-stencil formula cancels the neutron term. The difference alone does not determine a significance.

| A of Sn | 131 | 132 | 133 | 134 | 135 |
|---|---:|---:|---:|---:|---:|
| Same-stencil S₂ₙ shift (keV) | −278.343 | −46.541 | +404.452 | +46.541 | −126.109 |

For all five rows, leave `delta_sigma` blank unless the joint covariance is available. For a recalculated value, inspect `uncertainty_model`. With AME2026 covariance enabled, Studio uses the AMDC submatrix for covered, unchanged masses. It treats new masses and uncovered inputs as independent. The three known uncertainties use partial AMDC coverage. The remaining two are unknown. With covariance disabled, Studio uses the diagonal approximation. For ¹³¹Sn these choices give 2.145550 and 2.145890 keV respectively. The central value stays fixed. Changing the covariance setting requires recalculation before plot export. The full table still describes the last calculation. Editing an observable creates a local scenario and removes the evaluated covariance label from the edited value.

### Why five affected rows are enough

In the **affected rows** view, Studio now starts with the possible S₂ₙ outputs. Each input at (Z, N) can change only (Z, N) and (Z, N+2). The neutron constant is locked. The two sets overlap at ¹³³Sn in this example. After removing that overlap, the program has five candidates. The original calculation still checks both masses, the published reference and the uncertainty model. If the required neighbour is missing, the row is excluded. Select **All complete AME stencils** and recalculate to include the unchanged rows.

Other quantities retain their own formula and selection rules. During a full calculation the two temporary mass tables clear their intermediate results every 32 centres. This leaves input values, the reference table and output rows intact.

### Edit multiple numeric cells in a draft

Choose **Edit a copy** or open the four-row example in section 2. In **Input preview → Paste cells from Excel**, choose row 1 and column **value**. Copy a two-by-two rectangle with 3.6 and 0 in the first row and 4.20 and an empty final cell in the second. Tab separators determine column positions. A trailing tab keeps that final cell. You can also paste a rectangle directly into an open cell editor.

Select **Review changes**. Inspect the old and new values. The first σ becomes zero and the second becomes unknown. **Update draft** edits the draft only. **Undo paste** restores the immediately preceding draft before other edits or application. **Apply draft as active data** redraws the plot and re-enables exports once it is ready. Protect the original data by saving your new input under a separate name.

- Use decimal points and plain finite numbers. Paste at most 2,000 rows, 60 columns, 20,000 cells and 2,000,000 characters. Mass input accepts three or four columns only and has a total limit of 2,000 rows. Use the existing file importer for headers, atomic mass in u, values in MeV, measured inputs, references or per-row status.
- A review shows the first 100 changes and the total. The complete rectangle is checked before any edit. Oversized selections, unequal row lengths, formulas, missing central values, negative errors, identity changes and protected columns prevent application. For an estimated pair, supply both value and σ. Enter a blank σ only when it is unknown. Use the full editor for ambiguous formats.
- On narrow screens each preview row lists its own field names. The main table remains the active source until Apply or recalculation. A separate unapplied input draft blocks mass recalculation. Apply it or restore the original draft first.

### Return to the chart and inspect the axes

**Send input ME to Chart My Data → Copy for review** stages the validated ground-state input masses in keV. The chart editor must be empty and idle, examples off, with no applied My Data. Save existing chart work first. Review the staged values and press **Apply** in My Data. This creates a separate local scenario layer. Adopted chart masses remain untouched. Returning in the opposite direction uses the distinct controls in section 3. Neither direction runs a live synchronization.

In **3. Plot setup**, inspect the axis guide before interpreting a figure. X, Y and Z identify the selected columns and units. For a count map, a bin gives the count of eligible rows. For a mean map, it gives the mean of the remaining axis unless an independent colour has been selected. For a two-column dataset choose X–Y in the 1D workspace. If a plot is empty, check shared N/Z gates, overlapping non-missing values, ranges and logarithmic scales. A signed mass difference may require a linear scale.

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

### 5. 表格批量编辑、与 AME 比较及传回核图

打开 **质量与 AME → 粘贴多条质量数据**，确认选用 AME2026 并勾选 **与 AME 比较**。粘贴区和质量草稿均为空时，点击 **试用 3 个模拟锡核质量**。也可在电子表格中复制以下四列，不含表头，以制表符分隔。均为中性原子基态质量过剩的假设值。第二行最后一格故意留空。

| Z | N | ME (keV) | σ (keV) |
|---|---|---:|---:|
| 50 | 81 | −77000 | 1.2 |
| 50 | 82 | −76500 | |
| 50 | 83 | −71000 | 0.8 |

1. 点击 **核对更改**，查看核素、单位、AME 参考值及差值。¹³²Sn 的差值为 −76500 − (−76546.541) = +46.541 keV。取消比较后将隐藏参考列。更改粘贴内容、起始位置、草稿或比较选项后须重新核对。
2. 点击 **更新草稿** 追加数据。重复核素会阻止整次追加。修改已有记录时，选中核素使用单行编辑器。**撤销质量草稿修改** 可恢复上一份草稿。可单独保存输入 CSV、制表符 TXT 或 XLSX。
3. 选择 **S₂ₙ → 三维 · 新值 − AME**。必要时解除共享范围限制。查看三面板并导出完整表。图中的 `delta` 是新计算值减去评价表值，可能包含取整差异。单独考察质量替换效应时，请选 `stencil_shift`。
4. 同一质量组合给出 δS₂ₙ(Z,N) = δME(Z,N−2) − δME(Z,N)，未替换质量的改变量为零，中子项相消。¹³³Sn 两项均有贡献，+278.343 − (−126.109) = +404.452 keV。¹³²Sn 的输入不确定度未知，因此 ¹³²Sn 和 ¹³⁴Sn 的重算不确定度均未知。

| 锡核质量数 | 131 | 132 | 133 | 134 | 135 |
|---|---:|---:|---:|---:|---:|
| 同一质量组合的 S₂ₙ 变化 (keV) | −278.343 | −46.541 | +404.452 | +46.541 | −126.109 |

查看逐行的 `uncertainty_model`。启用 AME2026 协方差时，未修改且有覆盖的质量采用 AMDC 子矩阵，新质量和无覆盖的输入按独立量处理。三项已知不确定度使用部分 AMDC 覆盖，另两项未知。关闭协方差后使用对角近似。¹³¹Sn 两种情况下的标准不确定度分别为 2.145550 和 2.145890 keV，中心值不变。切换设置后请重算再导出图，完整表仍对应上一次计算。五行均无完整跨来源协方差，`delta_sigma` 留空，不能据此计算显著性。修改物理量后该行标记为本地假设值，原评价协方差标签不再适用。

**为何只需五个候选核素。** 选择仅受影响的记录时，每个 (Z, N) 输入只能改变 (Z, N) 与 (Z, N+2) 的 S₂ₙ，中子常量已锁定。示例中两组候选在 ¹³³Sn 重叠，去重后只需检查五个核素。仍按原公式核对两项质量、已发表的评价量与不确定度模型，缺邻核时不生成该行。如需保留未改变的记录，请改选所有完整的 AME 组合并重算。其他物理量继续使用各自公式与原筛选方式。全部重算时，每处理 32 个中心核素，清理两张临时计算表的中间结果。输入、评价基准和输出记录不变。

**批量编辑。** 选择 **编辑副本 → 输入预览 → 从 Excel 粘贴单元格**。用第 2 节四行示例，从第 1 行的 value 列开始，粘贴两行两列。首行填 3.6 和 0，第二行填 4.20，最后一格留空并保留制表符。也可打开单元格直接粘贴矩形数据。点击 **核对更改**，检查原值与新值，确认首行 σ 为 0、第二行 σ 未知。点击 **更新草稿** 后可立即 **撤销粘贴**。应用草稿后图形才会更新。另有未应用的普通输入草稿时，须先应用或恢复，才能重算质量。

- 使用英文小数点和有限数值。单次最多 2000 行、60 列、20000 格和 200 万字符。质量批量输入仅接受三列或四列，质量草稿共限 2000 行。含表头、原子质量 (u)、MeV 单位、报告值、文献或逐行状态时，请用原文件导入功能。
- 预览列出前 100 项及总数，完整数据一并验证。越界、各行列数不等、公式、中心值缺失、负不确定度、修改核素标识或只读列时均不应用。替换带外推标记的数值及不确定度时请同时提供两列。复杂格式使用完整编辑器。窄屏预览逐行显示字段名称。

**传回核图。** 勾选 **将输入的质量过剩传到核图“我的数据”**，点击 **复制并核对**。请先另存核图中已有的数据，清空输入、关闭示例并确保没有已应用的用户表。核对基态质量过剩和 σ（keV），再在核图点击应用。该图层保留假设值身份，不改变核图已采用的质量。第 3 节介绍相反方向的操作。两种传递均须手动执行一次。

**选轴与检查空图。** 在 **3. 绘图设置** 中查看 X、Y、Z 对应的实际列和单位。计数图统计通过筛选的有效行。均值图汇总剩余轴的量，独立颜色列可另行控制着色。只有两列时使用一维工作区的 X–Y。若图形为空，检查共享 N/Z 范围、同一行是否具备全部坐标、坐标范围与对数刻度。带正负号的差值宜先使用线性轴。

## Reproduction checks

From the repository root with Node.js, Python 3.12 and Playwright installed, run the following. Add `--built public` after building the site to test the local output. Use `--browser-executable /path/to/chromium` for a local Chromium executable.

```bash
node --test tests/nuclear_3d_chart_bridge.test.cjs tests/nuclear_3d_guide_coverage.test.cjs tests/nuclear_3d_observable_audit.test.cjs
node --test tests/nuclear_3d_spreadsheet.test.cjs tests/nuclear_3d_chart_return.test.cjs
RUN_MASS_SCOPE_FULL=1 node --test tests/nuclear_3d_mass_scope.test.cjs
python tests/studio_workflow_browser.py --base-url https://gezhuang0717.github.io/
python tests/studio_spreadsheet_browser.py --built public --languages en zh
python tests/studio_spreadsheet_browser.py --built public --browser webkit
python tests/studio_axis_browser.py --built public --all-languages
python tests/studio_chart_return_browser.py --built public --all-languages
```

The browser check uses a fresh context at 1320 and 390 CSS pixels. It includes a test conflict and three synthetic masses, verifies the CSV sign, and exercises stale output and edit recovery. Browser emulation is separate from checking a physical iPhone.
