# 94Ag δVpn: AME2026 and literature ft estimate / 文献基态质量估计及质子-中子相互作用

## English

The 94Ag ground-state mass in Virtanen et al., [arXiv:2611.34355](https://arxiv.org/abs/2611.34355), is an indirect estimate of −53430(100) keV based on superallowed beta-decay ft, not a directly identified ground-state ion. The directly measured isomers must not substitute for the ground-state mass. Only this one input is changed; 93Pd and 95Ag are deliberately kept at AME2026 for an isolated comparison. The evaluated data file is unchanged. The source is AME2026 mass.mas26, Git blob 599310803ed9103db03ebd3c133d8b5320ded417, [official table](https://www.anl.gov/phy/reference/ame-2026-massmas26); cite Chinese Phys. C 50, 120002 and 120003 (2026).

The existing website uses parity-adaptive differences: dz=1 for odd Z, 2 for even Z; dn=1 for odd N, 2 for even N. δVpn=[−ME(Z,N)+ME(Z,N−dn)+ME(Z−dz,N)−ME(Z−dz,N−dn)]/(dz dn). Neutral atomic mass-excess linear terms cancel. This is a mass filter, not an exact microscopic two-body matrix element.

| Input | AME2026 ME keV | sigma keV | coefficient | source line |
|---|---:|---:|---:|---:|
| 94Ag | -52399# | 400# | -1 | 1107 |
| 93Ag | -46400# | 401# | 1 | 1092 |
| 93Pd | -59085.146 | 6.972 | 1 | 1091 |
| 92Pd | -54645.232 | 25.242 | -1 | 1076 |

AME2026-derived: 1559.086 ± 566.998031 keV (#); literature-updated: 2590.086 ± 414.109608 keV (#). Both flags persist because 93Ag is extrapolated. Marginal uncertainties are propagated with a diagonal primitive covariance approximation. The four masses appear with coefficients c; sigma²=cᵀ C c. No full AME covariance for these derived estimates is supplied; the before/after differences share neighbors, so do not sum the marginal errors as independent or infer a significance. The central shift is +1031 keV. 93Ag accounts for 93.77% of the updated diagonal variance.

Region: Z=38–54, N=38–64; 336 complete stencils; 78 odd-odd points in the default view. Only 94Ag changes under the parity-adaptive convention. No interpolation or incomplete-stencil fill. Both tables are non-mass derived quantities; scenario_id prevents accidental mass adoption. Original source-state index 0 and line identities are retained; for the changed mass the recorded line identifies the replaced AME baseline, not a new evaluation. The numerical source flags in derived rows indicate dependence on extrapolated input. Select either new scientific example in Nuclear 3D Studio, or import CSV/TXT in My Data. Existing 15 presets remain unchanged.

Reproduce: python tools/build_dvpn_example.py --check; python -m pytest tests/test_dvpn_example.py -q; node --test tests/nuclear_3d_dvpn_literature.test.cjs tests/nuclear_3d_scientific_examples.test.cjs. The same generator exposes read_ame(), stencil(), derive(), override(), and propagate_covariance() for arbitrary data. Custom literature overlays must carry their own reference and state identification. These are acceptance commands, not a claim that CI has finished.

## 中文

采用 Virtanen 等 arXiv:2611.34355 中通过超允许 β 衰变 ft 估计的 94Ag (0+) 基态质量过剩 −53430(100) keV；不是 MR-TOF 直接确认的基态质量。不能以 (7+) 或 (21+) 实测异能态质量代替基态。仅替换 94Ag 基态质量；其余 AME2026 未舍入质量保持原样，包括 93Pd 和 95Ag。采用网站现有按奇偶性定义的四点质量滤波，奇 Z/N 步长 1、偶 Z/N 步长 2；δVpn=[−ME(Z,N)+ME(Z,N−dn)+ME(Z−dz,N)−ME(Z−dz,N−dn)]/(dz dn)。线性质量项相消；不等价于微观相互作用矩阵元。

94Ag 的 AME2026 推导值为 1559.086 ± 566.998031 keV，文献替换后为 2590.086 ± 414.109608 keV，中心值增加 1031 keV。93Ag 仍为外推，保留中心值和误差的 # 标志；占更新后对角近似方差的 93.77%。协方差未知，采用对角原始质量误差传播，不能将两个情景的误差独立相加计算显著性。区域 Z=38–54、N=38–64，共 336 个完整四点组合，默认奇奇核 78 个点；按此奇偶滤波公式只有 94Ag 数值改变。CSV/TXT 保留各输入质量、误差、系数、来源行及基准。两个表均为推导量，不可当作原子质量采用。原 15 个实例全部保留。使用上列命令重现及检查；实际 CI 和部署需单独确认。
