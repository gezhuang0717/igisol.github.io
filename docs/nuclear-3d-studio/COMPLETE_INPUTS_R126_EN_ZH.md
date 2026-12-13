# Complete AME2026 and NUBASE2026 input sources / 完整评价输入

The four wide tables are Studio inputs, not single-observable chart presets. Select them from Data source in Lab or CoN_PT. Any available numeric column is independently selectable as X/Y/Z or colour. The ordinary nuclear-coordinate importer still uses the original single-observable presets.

- AME2026 full: 3723 source ground-state rows, mass excess, binding energy per nucleon, tabulated beta channel, atomic mass and all 12 published reaction columns with marginal uncertainties.
- AME2026 rounded: 3723 published rounded rows, separate from the full evaluation.
- NUBASE2026 states: 6151 source state rows, including questioned and withdrawn identities. Finite half-lives, limits and approximate values are distinct; stable is never a numerical zero. Original spin, decay, uncertainty and source records retained.
- NUBASE2026 branch records: 9492 raw branching tokens, separately parsed simple numeric percentages and symmetric last-digit uncertainties. Complex/asymmetric records remain text. No unreported branching fractions or covariances are inferred.

Use node tools/build_studio_complete_inputs.cjs --check to reproduce the pinned inputs and byte-compare the CSV/TXT. Do not edit the evaluated originals; copy to the local input editor. Original source tables are in tools/data/ame2026 and static/data/ame2026-mass-rounded.txt.

中文：四个完整多列数据表只在 Studio 中提供任意数值轴选择；原核素图单物理量示例保持独立。AME 完整及舍入表分别保存；NUBASE 全核态及衰变分支原始字段保留，稳定核、上下限、近似值和缺失值不混同。只转换明确的对称误差，复杂或非对称分支数据原样保留。使用同一固定源重新生成并逐字节检查 CSV/TXT；修改请复制到本地输入编辑器。
