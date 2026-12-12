# Shared Chart of Nuclides release / 核素图共享版本

Revision: 2026-12-12 R2 candidate.

## Operating guide

1. Select the evaluation and nuclide, then the plotted observable, chain and datasets.
2. Select all-source uncertainty visibility and parentheses or plus/minus notation. The global control and plot toolbar mirror each other. Reset uncertainty format restores visible parentheses only; it does not reset plot ranges, series, error bars or imported measurements.
3. Enable graphical error bars separately. Full versus official rounded AME display is independent. Neither display operation changes the numerical export.
4. Enable residuals and open the point table. Choose values, residuals or both. Each row has an explicit panel and unit. The table covers the current horizontal extent; the CSV retains numeric values, uncertainties, flags and provenance.
5. The popup inherits the public display preferences and error-bar setting. Experimental rows are not passed in its URL. Marker hit testing uses the displayed horizontal offset. A plotted state ID must match its evaluated Z,N before the state is selected. Model-only points remain model predictions.
6. Keep the existing isotope-state catalogue, source tables and theoretical-model conventions. Unknown uncertainties are not zero.

## 中文使用指南

先选择评价版本、核素、物理量、核素链及数据系列。全局不确定度显示和绘图工具栏同步；括号／正负号切换仅改变数值显示。重置不确定度显示只恢复显示不确定度及括号格式，不改变误差棒、轴范围、数据系列和导入数据。官方完整精度与舍入值独立切换。开启残差后，表格可以单独显示原始绘图值、残差或两个面板，并明确标识单位。CSV 保留数值、不确定度、外推标记和来源。弹窗继承公共显示选项，不传递私人实验数据。点击绘图点时采用实际标记偏移，并核对核态身份。

## Verification and release

- Source lock: shared-release.json records exact Git blob identities of the common scientific modules, layout and AME tables. The Node test fails on unintended local drift. Synchronize and review the manifest together across repositories; never regenerate it merely to suppress a test failure.
- Run the existing full validation workflow, including Python, Node, Hugo, React, publication privacy/link gates, chart browser tests, and standalone CoN_PT tests.
- R2 browser gates exercise three reversible cycles in each independent scientific case; verify identical numerical CSV before/after, reset, residual-table selection and independent popup settings.
- Verify built and live routes separately for every website. JYU uses the separately validated JYU-base-URL package and authorized university deployment; a GitHub commit is not JYU deployment.
- Keep site-specific pages (including Traps laser cooling and trap_funs), historical evaluations and original data intact.

The R1 review workflows completed successfully on all three repositories: main 48961224594, Traps 48961342779, IGISOL 48961299430. R2 validation status must be read from its own CI runs; this document does not assert a completed R2 browser or live deployment.

## Scope limits

This is a display, interaction and shared-release maintenance update, not a new AME/NUBASE evaluation or a complete provenance/covariance extraction. The reviewed reference overlay remains a pilot. Broader scientific comparison, multi-panel plots and further export formats are separate work items.
