# Scientific file loading and saving / 科学数据导入导出 (2026-12-09)

Corrected a real 390 px overflow failure by wrapping controls, not hiding overflowing content. Saving validates the applied source and selected options without rebuilding or altering the displayed series. Edited text must be applied before saving. Restoring a session reinstates saved series after building the data. Raw source files remain limited to 5 MB; portable quoted CSV/TXT session envelopes may be larger (up to 10,065,536 bytes), within the existing parser limits. Clear refreshes the pinned popup. Added all-example, all-usable-state three-cycle CSV/TXT round trips and browser download/reload tests plus CSV/TSV/TXT/legacy JSON uploads. Full browser CI is required before deployment.

中文：移动端控件自动换行，不裁切。保存前须应用编辑后的数据；保存不改变绘图范围或选中的数据系列。恢复会话保留原始数据、核态、单位、标签和系列。新增全部示例的三轮 CSV/TXT 往返测试及浏览器文件导入导出回归测试。未通过完整 CI 不发布。
