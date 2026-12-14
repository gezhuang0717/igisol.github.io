# Nine divided colours and scientific release / 九级色标与科学功能同步

2026-12-14. Preserve the existing 2D mass-precision preset: 0.1, 1, 2, 5, 10, 50, 100 and 200 keV; upper boundaries inclusive. Extrapolated and unavailable records retain independent status in 2D. In 3D and 1D numeric colouring, the default is nine equal intervals over the physical data range, with the original chart rainbow (HSL hue 270° to 0°, saturation 85%, lightness 52%). Continuous, quantile, manual and symmetric modes remain available. Reset restores nine classes. Old explicit saved continuous settings remain valid; copying a continuous chart explicitly selects continuous.

The absolute uncertainty map for a positively identified mass-excess column in keV uses the fixed precision thresholds instead of equal-width bins. Other observables must not inherit these keV thresholds. Availability and lifetime maps use 2 and 4 categorical classes respectively. Existing extrapolation and missing-value indicators remain independent. Manual colours are only active for manual boundaries.

Includes the R13.8 scientific qualification functionality: independent value/sigma flags and state/assignment gates, data audits, historical NuDat comparison, derived maps and provenance footer. The covariance utility remains an offline/programmatic helper pending real covariance input integration. No original evaluation, historical NuDat, example or measured dataset is changed.

Validation: run `node --test tests/*.test.cjs` and the existing Python and browser CI, including `tests/nuclear_3d_browser.py`. JYU is independently deployed; use the existing light update, with actual server-side data audit and quota checks first. Do not claim live browser or SSH validation solely from repository edits.

中文：二维核素图保留原始九级质量精度边界及颜色，三维和一维数值色标默认采用九级等宽分级及原核素图彩虹配色。质量过剩的绝对误差图在确认单位为 keV 时采用固定精度边界；其他物理量不使用这套边界。数据可用性和寿命为类别编码，分别使用两级和四级。连续色标及其他分级方式保留，旧会话显式设置继续兼容。R13.8 科学质量筛选、数据验证、历史 NuDat 对比、误差图和来源标注同步；真实协方差矩阵导入和完整 JYU 浏览器/SSH 验证仍需独立完成。原始数据未改动。
