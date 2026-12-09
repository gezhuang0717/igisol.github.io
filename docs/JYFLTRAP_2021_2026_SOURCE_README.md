# JYFLTRAP 2021–2026 — selected published results / 公开发表结果

**Status: audit candidate, not a fully primary-verified absolute-mass compilation.**

Use `JYFLTRAP_2021_2026_scope.csv` to display the complete revised Figure 1 scope: 133 coordinates, 48 reported state/isomer-resolution flags. `value=1` is coverage, not a physical mass; `state_or_isomer_resolved=1` is the published-resolution flag, not an independently measured mass of every known isomer. The scope includes 114 mass/state measurements, 18 ratio partners/references, and one Q-linked improved mass.

Use `JYFLTRAP_2021_2026_mass_excess_plot.csv` for actual numerical mass excesses in keV with reported sigma, DOI, publication year, raw state label, evidence tier and assignment notes. 129 plottable records at 87 coordinates; `JYFLTRAP_2021_2026_mass_excess.csv` retains the 130-record history. One duplicate 76Cu ground-state result with identical numerical values in two papers is collapsed only for plotting. 94 records derive from the earlier audit, 36 from rechecked primary tables; the former remain pending individual primary-table verification. No AME/NUBASE replacement values or unpublished/internal measurement values are included. 46 coverage coordinates lack extracted absolute masses; some are Q-only or reference partners. See `JYFLTRAP_2021_2026_missing_mass_coordinates.csv` and original per-row citations. The superseded 149La assignment is retained as unassigned; 118Agx and explicitly unresolved In mixtures are not a unique isomer mass. 114Ag ground state is included; its known isomer was not measured in the cited paper. Primary text/table retrieval was used; PDF screenshot verification was unavailable for several sources. No covariance recalculation was performed.

`build_review_data.py` requires the user-supplied revised scope CSV and the September 24 measurement master TeX (not redistributed), and uses `primary_table_supplements.csv`. Its output validation records exact source hashes. CSV/TXT data were re-read and compared cell by cell three times. This local test does not constitute a browser acceptance test or primary verification of every historical row.

## 中文

数据集名称为 JYFLTRAP 2021–2026。按修订版综述图1纳入全部133个核素坐标及48个长寿命态/同质异能态分辨标记。`scope.csv` 为测量覆盖范围，数值1不是质量值。129条可绘图质量记录覆盖87个坐标；历史表保留130条记录，其中94条来自既有审核表，36条来自本次核对的原文表格。46个坐标尚无已提取的绝对质量，其中部分仅为质量比参考核或Q值测量。保留原始质量、标准不确定度、DOI、核态及证据等级；不将AME/NUBASE评价值或未发表内部数据冒充测量值。149La原测量作为未定核态保留，118Agx及明确的In混合态不赋予唯一同质异能态。114Ag已知同质异能态未在该文测量。CSV及制表符TXT均通过三轮逐字段回读测试；完整原文核对及真实浏览器部署验证仍需完成。
