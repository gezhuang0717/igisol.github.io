# R12.7 independent-colour qualification / 独立颜色变量验证

Baseline: 6b7810af69cd78aa7f4d6926e3e2c40e6427f2ab. Review candidate, not a production deployment.

- Independent colour values and their uncertainties retain their original extrapolation flags. Amber outlines identify extrapolated colour values or uncertainties without replacing the selected palette/class colour. The rule applies to point markers, heatmap cells, column faces and wall markers. Surface faces retain their palette fill; flagged faces receive an amber border. Wireframe lines retain palette colours; point markers carry the warning when enabled.
- Grey represents missing independent colour, not zero. Single-record and mean-bin policies are unchanged. Mean-bin uncertainties are not invented. Binned exports retain the colour label and selected source column/unit.
- Scientific symbol legends and colourbars remain independent. Two new optional legend switches control missing-colour explanation and quantity/unit text. Saved settings retain the new switches. The colour scale stays stable across linear/log height changes because it is defined by the occupied-bin cohort; geometry counts exclude nonpositive log heights. Marker visibility never changes source data.
- Evaluated inputs and raw values were not modified. Three V8 executions of four dedicated tests (447 assertions total) passed against the actual candidate core/renderer; JavaScript UI parsed. Full Node, browser, deployment and JYU acceptance are not claimed by this record.

中文：本次修复将颜色变量及其不确定度的外推标记独立于柱高和坐标轴处理。琥珀色轮廓表示颜色变量或不确定度含外推标记，保留原配色；灰色表示颜色缺失而非零。热图、三维柱、投影及散点采用一致标记。分箱均值不虚构不确定度。图例与色标独立，可分别控制缺失值和物理量单位说明；改变对数柱高不会改变颜色映射定义。原始核数据未修改。当前仅为候选分支，完整浏览器和部署验证尚未完成。
