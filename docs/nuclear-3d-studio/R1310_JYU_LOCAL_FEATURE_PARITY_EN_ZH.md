# R13.10 — preserve JYU-only capabilities / 保留 JYU 独有功能

Based on the live JYU readback on 2026-12-14 (the chart script Git blob was ee8c4129284fff8aaebd1485b8f8075a1c4553ac). This is an unpublished source candidate, not an accepted deployment.

- Unify display-only two-significant-digit uncertainty labels for computed points and remove insignificant binary floating-point tails. Official AME decimal tokens, central-value arrays, uncertainty arrays, flags and CSV exports are not modified.
- Restore scoped hardware E/L/R/U/P chain shortcuts, keeping text entry, modifier keys and chart controls independent. P changes notation without enabling hidden error labels; the explicit notation buttons can enable them.
- Unify six-language quick navigation, notation buttons, direct 3D opening and deep links. Keep existing uncertainty controls and Studio controls; no duplicate implementation.
- Extend the independent 12-route feature inventory by six selectors and verify actual hardware-key, quick-navigation and notation interactions. Full browser acceptance is required.
- JYU live renderer matches the preceding candidate; the other six of seven checked public assets do not. GitHub public deployments are older. Do not copy an old JYU script over the canonical implementation.
- JYU currently lists 49 of 100 catalogue entries; a read-only check of 62 manifest-listed example files found four exact, three different and 55 HTTP 404. Install only absent approved data and metadata, not copies of existing files. The differing catalogue and JYFLTRAP example tables require review and backup before replacement. The 100-entry catalogue needs a complete audit before release.
- IGISOL and traps each retain an older pinned CoN_PT browser script in their workflows; switch to the new manifest-tracked local test during approved synchronization. Keep site-specific workflows and layout features.
- Production promotion remains blocked pending full native and browser qualification, mirror readback and JYU quota/SSH preflight.

中文：合并 JYU 的显示精度、核链图物理键盘快捷键、六语言快速导航及三维工作室直接入口到唯一代码。仅改变标签呈现，不修改核质量、不确定度、原始数值或导出精度。保留现有控件。JYU 数据缺项需增量补齐，已有文件不重复上传，不同内容需比对和备份。候选版本未经完整浏览器验收，不部署，不改主分支。
