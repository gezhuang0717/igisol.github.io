# R13.8 scientific qualification candidate / 科学数据质量候选版本

Date: 2026-12-14. Base: b27207250f17c16fdf919156ddcd3ddefa0c124a. Review branch, not deployed to JYU. Original AME2026, NUBASE2026 and historical NuDat CSVs are unchanged.

## Implementation and scientific conventions

1. Independent selection of evaluated non-extrapolated values, extrapolated values, other/model/hypothetical evidence, and missing values; separately select known unflagged, extrapolated, or unknown uncertainties. Non-extrapolated evaluated values do not prove direct measurement of an individual mass.
2. Explicit ground/isomer/coordinate/other state kind plus a separate questioned/confirmed/unspecified/withdrawn assignment gate. Explicit stable/finite/qualified/unknown lifetime metadata; no numerical infinite half-life.
3. Before plotting, audit the requested source columns: counts of finite/missing/flagged values, unknown/extrapolated sigma, invalid coordinates, repeated state identities, state and lifetime categories. Duplicate records are reported, not silently deleted.
4. Historical NuDat vs AME comparisons include both signed differences. Ground-state coordinate joins must be one-to-one; questioned/withdrawn assignments are excluded. Both source marginal uncertainties retained; no combined sigma/significance without cross-source covariance.
5. Derived visualization fields: absolute sigma, 100 sigma/abs(q), availability code (0 missing / 1 present), lifetime codes (0 unknown / 1 stable / 2 finite / 3 qualified). Relative uncertainty undefined at q=0; relative mass-excess uncertainty is not sigma(M)/M. Unloaded fields remain unloaded.
6. Existing shell-gap, pairing and separation-energy observables can be selected in the quality column and mapped using the selected-observable button. No new mass evaluation is generated.
7. Covariance helper evaluates c^T C c, checks dimensions, symmetry, marginal variances and positive semidefiniteness. Missing covariance gives unknown propagated sigma; diagonal approximation explicitly opt-in. The general helper is available programmatically, not yet connected to a covariance-file import or to the live derived-quantity pipeline. No numerical AME covariance matrix was supplied in this run.
8. Exported main/projection and chain figures include a source/edition/reference/uncertainty footer. Original CSV/TXT/XLSX exports remain supported. Historical NuDat edition explicitly not asserted unless supplied.

## Real-input independent comparison

| Quantity | Value |
|---|---:|
| AME2026 ground-state ME rows | 3723 |
| AME2026 non-extrapolated rows | 2687 |
| AME2026 extrapolated value rows | 1036 |
| AME2026 known marginal sigma rows | 3723 |
| AME2026 invalid coordinates / repeated state IDs | 0 / 0 |
| Historical NuDat ME rows | 3265 |
| Matched one-to-one historical rows | 3265 |
| Unmatched / invalid state / missing / ambiguous historical rows | 0 / 0 / 0 / 0 |
| AME2026-only coordinates in this comparison | 458 |
| Mean AME2026 minus NuDat (keV) | -9.016323 |
| Median (keV) | -0.001 |
| Minimum / maximum (keV) | -1854 / 920 |
| Sample standard deviation (keV) | 126.933053 |

These are unweighted descriptive statistics of matched central values, not tests of statistical significance or independent measurement discrepancies. The comparison is to the stored historical snapshot, not an asserted specific historical AME release.

Input Git blob IDs:
- AME2026_ground_state_mass_excess.csv: 39c4167358397e3220309285e15cd8a0d5e627b5
- NuDat3_ground_state_mass_excess.csv: 53dedb1ffded6f5029d61f5e0471abf415bcf622

## Validation

- New scientific qualification tests: 20 passed, 0 failed.
- Existing core tests: 17 passed.
- Existing comparison tests: 2 passed.
- Existing R13.2 filter/weight tests: 3 passed.
- Total executed: 42 passing test cases, zero failed, with checked-in JS sources evaluated in an ECMAScript isolate using synchronous assertion equivalents, NOT a native Node test runner.
- Core, renderer, UI and chart adapter parsed as JavaScript. Numerical and SVG footer unit checks passed.
- Native Node, full Chromium/WebKit, actual mobile layout, graphical PDF/PNG exports, all scientific presets, six-language localization, shared multi-site synchronization, and JYU SSH deployment have NOT been qualified. New option text is partly English. Treat this branch as a candidate, not an approved release.

Reproduce with Node from repository root:
```sh
node --test tests/scientific_qualification.test.cjs tests/nuclear_3d_core.test.cjs tests/nuclear_3d_comparison.test.cjs tests/nuclear_3d_r132_filters_weights.test.cjs
```
Then use existing browser tests and manual source selection on a local Hugo build. Select quality column; use independent filters and N/Z map controls; verify all sources and exported figure types. Confirm actual covariance provenance before integrating any covariance file. Do not deploy before validation and quota checks.

## 中文说明

本版本为候选分支，未部署。非外推评价值不等同于单独直接测量结果。外推数值与外推误差分别筛选；核态类型、归属可信度及寿命状态分别处理。绘图前检查坐标、重复核态、缺失值和误差标记。绝对误差与相对误差分开，零分母不计算相对误差。稳定核态使用类别编码，不赋予人为寿命。AME2026 与历史 NuDat 差值只对一一对应基态计算，相关性未知时不赋予合并误差或统计显著性。协方差传播函数已经测试，但真实协方差矩阵导入及现有物理量流水线集成尚未完成。42 项隔离环境测试通过；浏览器、实际设备及服务器部署仍需验证。原始数据保留不变。
