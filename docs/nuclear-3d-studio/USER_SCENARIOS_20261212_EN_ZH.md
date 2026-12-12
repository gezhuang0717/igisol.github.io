# User-defined extrapolation examples / 用户定义外推值示例
Date: 2026-12-12. Baseline: 67e152400ffacdd7429be7012f3161a629f791db. Candidate R11.7.

## English

The existing 13 scientific presets and empty/no-op default are retained. Two additional presets are appended to Scientific example (optional).

| State / observable | Original | Hypothetical | Shift | Uncertainty ratio |
|---|---:|---:|---:|---:|
| 100Sn g S2n | 32291# ± 557# keV | 32100 ± 32 keV | −191 keV | 17.40625 |
| 94Ag m/index 1 Ex | 1350# ± 400# keV | 950 ± 45 keV | −400 keV | 8.88889 |

These are hypothetical inputs, not experimental measurements, AME/NUBASE updates, or mass adjustments. The 94Ag source state remains m/index 1, tentative (7+), 484(5) ms.

Open Lab → Chart of nuclides → Nuclear 3D Studio → Scientific example (optional). Select the original or corresponding user scenario. Both use the same N/Z region and parity selection; the shared N/Z gate remains in effect. The default does not change settings. The new data sources are regional subsets, not complete evaluations. All neighbors retain their original data and raw flags. The only modified source record is the selected observable. The columns evaluated_value and evaluated_value_sigma hold baseline raw tokens, including #. scenario_shift is a central difference in keV with no assigned uncertainty. The new values have no # because they are user inputs, not because they have been measured. Exported source_kind and the data-source/observable labels identify the hypothetical target. Source-line numbers refer to the original evaluation.

To explore another value locally, download the scenario CSV or TXT and edit value, sigma, value_raw, sigma_raw, and scenario_shift consistently on the target row; keep source_kind as hypothetical. Import as a local table in Studio. The evaluated data should never be edited. No covariance or significance is inferred. S2n is a mass difference; changing it alone does not determine which mass changed. Ex is a state difference; no absolute mass or reaction quantity is recalculated by this example.

Reproduce: python3 tools/build_studio_user_scenarios.py --check; python3 -m pytest tests/test_studio_user_scenarios.py -q; node --test tests/nuclear_3d_scientific_examples.test.cjs. The browser test includes both new examples and verifies the no-op default. These commands are acceptance gates, not a claim that CI/browser testing has completed.

## 中文

保留原有 13 个科学示例及空白默认选项（不改变现有设置），新增两个用户假设示例：

- 100Sn 双中子分离能 S₂ₙ：32291# ± 557# keV → 32100 ± 32 keV，中心值变化 −191 keV，误差缩小 17.40625 倍。
- 94Ag 第一异能态（m，索引 1）激发能：1350# ± 400# keV → 950 ± 45 keV，中心值变化 −400 keV，误差缩小 8.88889 倍。保留暂定自旋宇称 (7+) 与半衰期 484(5) ms。

两个新值均为用户假设输入，不是实验测量，也不是 AME/NUBASE 新评价结果。原始数据、# 标志、核态及相邻核素保持不变。新增数据表仅覆盖对应示例的 N/Z 区域；与原示例使用相同筛选范围。evaluated_value 和 evaluated_value_sigma 保留原始带 # 的数值，scenario_shift 表示中心值差，不指定差值误差。source_kind 明确标识假设输入。原始文件行号仅用于追溯评价基准。可下载 CSV/TXT，修改目标行 value、sigma、value_raw、sigma_raw 及 scenario_shift 后本地导入，并保持假设来源标识。不得修改评价数据库；不自动反推质量、其他反应能或异能态绝对质量；不推断协方差或测量显著性。

验证命令同英文版。浏览器测试和网站部署必须分别确认；候选分支不是生产发布。

## R11.8 cross-workbench safeguards / 跨工作台保护

All rows now carry explicit observable `quantity` (s2n or ex) and `scenario_id`. My Data retains both raw # flags and user provenance; the measured-mass importer refuses all scenario rows, including unchanged neighbors, even after re-export. Studio point exports include the scenario ID, raw evaluated value/uncertainty and central shift; the shared N/Z gate remains in effect, while named presets reset local filters. Neither observable may be adopted as a mass-excess input. The original source tables are unchanged.

全部场景数据行新增明确的物理量和场景编号；My Data 保留原始外推标志与假设来源，实测质量导入器拒绝全部场景行（含相邻核素及再次导出的数据）。Studio 导出新增原始评价值、误差和中心差值；保留全局 N/Z 门控，仅重置示例的局部筛选。不得将分离能或激发能作为质量过剩导入。原评价表不变。

## R11.8.1 third-pass correction / 第三轮检查修正

The full Traps Node suite caught a missing document language property in its existing popup harness. Use a safe English fallback and add an actual card regression for hypothetical inputs and global uncertainty visibility. Studio detail uses the normal uncertainty formatter; the six-language browser smoke gate checks both scenario option labels and the exact 15+1 option count. The scientific numbers and source data are unchanged.

完整 Traps Node 回归发现旧弹窗测试环境缺少文档语言属性。新增安全回退及真实弹窗测试，假设值与原评价值分别显示，隐藏误差时遵循全局设置。六语浏览器检查两个新增示例标签及准确的 15+1 个选项。科学数据不变。


## R11.8.2 public citation and privacy-gate recovery / 公开引用及发布检查修复

The full website gate on R11.8.1 (Actions run [49014891394](https://github.com/gezhuang0717/gezhuang0717.github.io/actions/runs/49014891394)) rejected repository-internal URLs in the public example catalogue, not scientific numbers or the source data. Keep the existing privacy rule unchanged. Public URLs now point to the official AME2026/NUBASE2026 reference documents (Chinese Phys. C 50, 120002–120003 and 120001), IAEA LiveChart, NNDC NuDat or the corresponding published DOI. The original source-commit and input Git blob hashes remain unchanged. The precise repository recovery URLs below are repository documentation, not public website assets.

| Original pinned repository source | Public citation destination |
|---|---|
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/tools/data/ame2026/rct1.mas26 | https://www.anl.gov/phy/reference/ame-2026-rct1mas26 |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/tools/data/ame2026/nubase.mas26 | https://www.anl.gov/phy/reference/nubase-2026-nubasemas26 |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/research-cache/nuclear-properties-compact.json | https://nucleus.iaea.org/Pages/livechart-of-nuclides-av.aspx |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/Literature_E2plus_NuDat3_78Ni_2019.csv | https://doi.org/10.1038/s41586-019-1155-x |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/NuDat3_R42_energy_ratio.csv | https://www.nndc.bnl.gov/nudat3/ |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/NuDat3_Q_alpha.csv | https://www.nndc.bnl.gov/nudat3/ |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/NuDat3_Q_beta_minus.csv | https://www.nndc.bnl.gov/nudat3/ |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/NuDat3_binding_energy_per_nucleon.csv | https://www.nndc.bnl.gov/nudat3/ |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv | https://doi.org/10.1103/PhysRevLett.133.132503 |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/a6a5488b386ce1665e11b8d2562f1b11bedf1fe8/static/data/examples/nudat3/NuDat3_quadrupole_deformation_beta2.csv | https://www.nndc.bnl.gov/nudat3/ |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/67e152400ffacdd7429be7012f3161a629f791db/tools/data/ame2026/rct1.mas26#L1205 | https://www.anl.gov/phy/reference/ame-2026-rct1mas26 |
| https://github.com/gezhuang0717/gezhuang0717.github.io/blob/67e152400ffacdd7429be7012f3161a629f791db/tools/data/ame2026/nubase.mas26#L1632 | https://www.anl.gov/phy/reference/nubase-2026-nubasemas26 |

中文：R11.8.1 完整发布检查失败的原因是三份公开目录文件含个人 GitHub 仓库链接，而非科学数值错误。保持隐私检查规则不变，仅将公开引用改为官方 AME2026/NUBASE2026、IAEA、NNDC 或出版论文链接；以上保留完整 Git 溯源记录及原始输入哈希。此项修正不修改核数据、场景值、绘图逻辑或其他功能。完整发布与真实网站验证仍需检查对应提交的 CI。
