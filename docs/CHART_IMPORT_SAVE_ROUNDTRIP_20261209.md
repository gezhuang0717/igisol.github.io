# Chart data round-trip and mobile repair / 导入导出回归

2026-12-09. Fix confirmed narrow-screen overflow without hiding controls. Save only applied valid input and matching settings; preserve unchecked series on restore; refresh popup on clear. All 44 source datasets and evaluated masses unchanged. Search & Zoom unchanged.

New gates: all 44 examples and usable states, three save/reload cycles in CSV and TXT, four input formats, actual Chromium save/clear/reload and rejection of unapplied edits. Full CI and live JYU verification remain required.

中文：修复移动端溢出，防止保存未应用的数据，恢复核态、单位、误差列、色标与曲线开关，清除后刷新弹窗。44 个示例数据不变。增加三轮 CSV/TXT 往返与浏览器回读测试。需独立验证 CI 和 JYU 实际部署。
