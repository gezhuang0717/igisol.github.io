# AME2026 covariance and revised tables • 16 December 2026

[AMDC release directory](https://amdc.impcas.ac.cn/masstables/Ame2026/filel.html) supplies mass_1.mas26, nubase_1.mas26, rct1_1.mas26, rct2_1.mas26 and covariance.zip. The updated 160Os ground-state half-life is 210(50) µs. Its isomer remains 45(12) µs. Use the revised 22-character reaction blocks, retaining scientific notation and extrapolation flags.

## Calculation

Single evaluated masses and directly tabulated reactions retain their published standard uncertainties. For a derived mass combination first sum coefficients of repeated inputs. For covered mass excesses in keV evaluate the quadratic form cᵀ C c, converting covariance from (10⁻⁹ u)² by multiplying by (0.00093149410372 keV)². Keep all signed cross terms. No matrix refit is performed. The existing calculator constants for central mass conversion are unchanged.

AMDC IDs are 10000 A + 10 Z + i. All 1,491 indexed parameters are preserved. The chart uses the 1,338 ground-state entries. Never substitute absolute isomer mass covariance for an excitation energy. NUBASE excitation energies, user measurements and other uncovered inputs use independent marginal variances. Missing uncertainties stay unknown. AME2020 and cross-edition comparisons receive no AME2026 correlations. A missing or corrupt matrix triggers a labelled diagonal approximation on the chart. The compact file uses AMC1 followed by zlib-compressed little-endian uint32 IDs and a row-major float64 lower triangle. The browser checks the decompressed SHA-256 before use.

For 208Pb, coefficients of 206Pb, n and 208Pb are +1, +2 and −1. The matrix gives 0.1082675688 keV for σ(S₂ₙ), agreeing with the revised tabulation of 0.1083 keV. Of 3,998 regional derived examples, 789 use the covered matrix alone, 2,182 also require independent terms and 1,027 use only independent terms. The uncertainty_model column records the method.

## Reproduction from repository root

    python tools/import_ame2026.py --check
    curl -fLO https://amdc.impcas.ac.cn/masstables/Ame2026/covariance.zip
    python tools/build_ame_covariance.py covariance.zip
    python tools/check_ame_covariance.py covariance.zip
    python tools/check_studio_primary_evaluated.py
    python tools/build_studio_mass_filters.py --check
    node --test tests/ame2026_covariance.test.cjs

The archive hash is pinned in the builder. The independent check reads all 1,112,286 ASCII coefficients and reconstructs filter sigmas using the original mass lines. Use HTTPS for browser verification.

## 中文说明

直接查表的质量和反应能保留官方标准不确定度。推导量先合并重复质量的系数，再用 AMDC 矩阵计算 cᵀ C c，保留正负交叉项。矩阵共 1491 个参数，其中基态 1338 个。未覆盖的质量、用户输入及激发能按独立项处理。缺失误差不置零。矩阵下载或校验失败时，核素图会提示独立质量近似。¹⁶⁰Os 基态半衰期为 210(50) 微秒，异能态为 45(12) 微秒。上方命令可复核官方文件、矩阵和质量滤波结果。
