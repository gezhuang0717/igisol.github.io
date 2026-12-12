# Mass-filter scientific example atlas / 质量滤波科研示例图集

## English

The new catalogue preserves 22 earlier scientific presets and adds 36: 21 calculated mass-filter tables, 14 additional AME2026 published/evaluated-table presets and one finite NUBASE2026 ground-state half-life preset. It now contains 58 named scientific examples, alongside 21 visual recipes and 16 plot modes. All 40 mass quantities supported by the existing local mass recalculation engine have an AME2026-first scientific example. The NUBASE half-life example is separate and uses logarithmic z display; it is not mass-derived.

Each example has its own guide: physical definition, selected N/Z range, parity, highlighted state, source, limitations and input/settings recovery. Open Lab → Chart of nuclides → Nuclear 3D Studio, choose a scientific example, then open its instructions. In Quick plot setup independently toggle isotope/state names, numerical values, uncertainty in numerical labels, ordinary labels, axis ticks and colour bar. Use the existing highlight/annotation actions to add/remove selected highlights, hide/restore exact labels or clear captions; hiding a label does not delete a record. Choose a fixed Z and plane XZ for an isotope chain, fixed N and YZ for an isotone chain (N, Z, value axes). Select Chain lines + points when appropriate; do not bridge missing data or connect distinct states. Exact 2D nuclear maps and all other plot modes remain available.

Input data: download the original CSV or copy all currently loaded source rows into the editor; apply local changes, save CSV/TXT and Save portable session TXT. For a new mass, use New masses / AME comparison and select the dependent physical quantity, rather than editing S2n as if it were the atomic mass. New-versus-AME marginal comparisons retain the source edition; no difference uncertainty without covariance. Non-AME nuclear properties use the original reference source. Browser PDF is raster; SVG is editable vector. Independent Python figures can provide vector PDF and high-resolution PNG.

Published AME values/uncertainties remain as published. Derived files retain all contributing atomic mass excesses, coefficients, raw uncertainty tokens, source line identifiers, constant offsets and separate # flags. The 21 calculated tables contain 3,998 regional records. A full input covariance is not provided: repeated primitive coefficients are combined before diagonal propagation, and derived filters are explicitly not direct observables or new mass measurements. Atomic mass conversion uses the engine's declared CODATA2018 u energy. The higher-order differences and Wigner indicator are finite-difference diagnostics, not microscopic matrix elements. No missing stencils are filled. Q signs are preserved; energetic allowance does not establish a decay branch or reaction rate.

## Coverage / 覆盖
| Quantity | Example ID | Source |
|---|---|---|
| atomic | ame2026_filter_atomic | AME2026_derived_atomic.csv |
| BE | ame2026_filter_be | AME2026_derived_BE.csv |
| qecbp | ame2026_filter_qecbp | AME2026_derived_qecbp.csv |
| q2bp | ame2026_filter_q2bp | AME2026_derived_q2bp.csv |
| d2n | ame2026_filter_d2n | AME2026_derived_d2n.csv |
| d2p | ame2026_filter_d2p | AME2026_derived_d2p.csv |
| d3n | ame2026_filter_d3n | AME2026_derived_d3n.csv |
| d3p | ame2026_filter_d3p | AME2026_derived_d3p.csv |
| d5n | ame2026_filter_d5n | AME2026_derived_d5n.csv |
| d5p | ame2026_filter_d5p | AME2026_derived_d5p.csv |
| wig | ame2026_filter_wig | AME2026_derived_wig.csv |
| D1nS1n | ame2026_filter_d1ns1n | AME2026_derived_D1nS1n.csv |
| D1pS1p | ame2026_filter_d1ps1p | AME2026_derived_D1pS1p.csv |
| D1nS2n | ame2026_filter_d1ns2n | AME2026_derived_D1nS2n.csv |
| D1pS2p | ame2026_filter_d1ps2p | AME2026_derived_D1pS2p.csv |
| D2pS2n | ame2026_filter_d2ps2n | AME2026_derived_D2pS2n.csv |
| D1pS1n | ame2026_filter_d1ps1n | AME2026_derived_D1pS1n.csv |
| D1pS2n | ame2026_filter_d1ps2n | AME2026_derived_D1pS2n.csv |
| D2pS1n | ame2026_filter_d2ps1n | AME2026_derived_D2pS1n.csv |
| Gplus | ame2026_filter_gplus | AME2026_derived_Gplus.csv |
| Gsym | ame2026_filter_gsym | AME2026_derived_Gsym.csv |
| me | ame2026_filter_me | AME2026_ground_state_mass_excess.csv |
| sn | ame2026_filter_sn | AME2026_neutron_separation_energy.csv |
| sp | ame2026_filter_sp | AME2026_proton_separation_energy.csv |
| s2p | ame2026_filter_s2p | AME2026_two_proton_separation_energy.csv |
| qec | ame2026_filter_qec | AME2026_Q_electron_capture.csv |
| qbp | ame2026_filter_qbp | AME2026_Q_beta_plus.csv |
| q2bm | ame2026_filter_q2bm | AME2026_Q_double_beta_minus.csv |
| q2ec | ame2026_filter_q2ec | AME2026_Q_double_EC.csv |
| q4bm | ame2026_filter_q4bm | AME2026_Q_quadruple_beta_minus.csv |
| qep | ame2026_filter_qep | AME2026_Q_EC_proton.csv |
| qbmn | ame2026_filter_qbmn | AME2026_Q_beta_minus_1n.csv |
| qda | ame2026_filter_qda | AME2026_Q_d_alpha.csv |
| qpa | ame2026_filter_qpa | AME2026_Q_p_alpha.csv |
| qna | ame2026_filter_qna | AME2026_Q_n_alpha.csv |
| half_life | nubase2026_half_life_100sn | NUBASE2026_ground_state_half_life.csv |
| BEA | fe56_bea_ame2026 | AME2026_binding_energy_per_nucleon.csv |
| s2n | sn100_s2n | AME2026_S2n_scientific_example.csv |
| qbm | al22_qbeta_ame2026 | AME2026_Q_beta_minus.csv |
| qa | u238_qa_ame2026 | AME2026_Q_alpha.csv |
| vpn | ag94_dvpn_ame2026 | AME2026_dVpn_94Ag_region.csv |

## Validation / 验证
- Python: `python tools/build_studio_mass_filters.py --check` independently reconstructs all 21 derived tables from the original mass file using Decimal and an explicit stencil, verifies each CSV/TXT row, source-line identity, coefficient, flags, and uncertainty.
- Node: `node --test tests/nuclear_3d_mass_filter_examples.test.cjs tests/nuclear_3d_scientific_examples.test.cjs tests/nuclear_3d_label_switches.test.cjs` verifies coverage, selected values and flags, data import and renderer invariants.
- Full browser and deployment gates are separate; check the exact GitHub commit run.

## 中文

保留原 22 个科学示例，新增 36 个：21 个质量推导滤波表、14 个 AME2026 评价表示例及 1 个 NUBASE2026 有限基态半衰期示例。共 58 个科学示例，另有 21 个图形配方及 16 种绘图模式。质量重算引擎全部 40 个量有 AME2026 优先示例；半衰期单列，用对数 z 轴，不是质量推导量。

每例有物理定义、范围、奇偶条件、目标核态、来源、限制和保存方法。进入 Lab → Chart of nuclides → Nuclear 3D Studio，选择示例并打开其操作说明。快速设置中独立勾选核素/核态名称、数值、数值误差、普通标签、坐标刻度及色标。可添加/移除高亮、隐藏/恢复指定核态标签、清空附注；关闭标签不删除数据。固定 Z 选择 XZ 平面绘同位素链；固定 N 用 YZ 绘同中子素链（N,Z,value）。选择链线时不跨缺失记录或连接不同核态。二维核素图及其余绘图模式仍可使用。

下载原始 CSV 或复制全部已载入记录到编辑区；应用本地修改，保存 CSV/TXT 和可移植会话 TXT。新的原子质量输入应使用与 AME 重算及指定推导物理量，不能把 S2n 当作原子质量。新值与 AME 差值不在协方差未知时计算差值误差；非 AME 物理量与保存原始参考源比较。网页 PDF 为栅格，SVG 为可编辑矢量；独立 Python 版可输出矢量 PDF 及高分辨率 PNG。

评价值与原始边际误差保持不变。21 个推导表共 3998 条区域记录，保存原始质量、系数、来源行、误差及独立 # 标志；重复质量项先合并，后做对角原始误差传播。未取得完整协方差，不宣称新测量、官方新评价或微观相互作用。原子质量换算沿用引擎 CODATA2018 常数。缺失组合不补零；保留 Q 值符号。以上测试分别验证数值、绘图及来源，完整浏览器和部署需核对对应提交。
