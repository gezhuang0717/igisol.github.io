# R12.7 mobile legend and coincident highlight / 手机端完整图例及重叠标记

Follow-up to 93b5c5f19d625d83f50378d9ed96cbc08d9d82bf. Preserve all independent-colour flags and scientific values. The legend now occupies a separate area beneath the figure instead of cutting the list at six lines, with enough line spacing to prevent collision rejection. The plotting frame stays unchanged when the scientific legend is switched on. A highlighted flagged column keeps its red border and has a separate amber ring at its top. Added actual Lab/CoN_PT browser acceptance for colour flags, bin CSV, colourbar-independent legend, and portable-session restoration; that browser test is not yet executed by this replay. Three direct candidate V8 passes of eight tests (831 assertions) passed. UI syntax parsed. No evaluated source changed.

中文：手机端图例不再截断为六行，而是增加独立图例区域并保留原绘图区。外推颜色和高亮重合时保留红色柱边及独立琥珀色圆环。新增实际页面的分箱导出、图例开关与会话恢复测试；本记录仅确认数值和渲染代码复测，完整浏览器和部署结果尚待 CI 验证。
