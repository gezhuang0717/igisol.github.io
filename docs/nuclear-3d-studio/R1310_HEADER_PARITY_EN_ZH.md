# R13.10 — top-of-chart feature parity / 核素图顶部功能同步
Date: 2026-12-15 (Helsinki). Parent 3a6360825e55923740a1d0ee91c9e6f867ff3c08. Draft, not released.

## Verified public baseline / 已核查公开基线
All 48 HTTP GETs (four sites × six languages × integrated Lab and standalone CoN_PT) returned 200. This is route availability, not functional acceptance. JYU implements explicit number examples, chart/chain key buttons and a Studio header shortcut in deployed JS. The other three GitHub Pages builds share the older chart and Studio UI code and do not implement these header enhancements. JYU chart SHA-256 prefix 506e195480e4; GitHub three 7b8d704da27b. JYU Studio UI d30069898bcb; GitHub three 4001457e8339. Precision and uncertainty controls otherwise exist in all 48 source pages. No user/site data changed.

Latest exact-parent CI failed: 49411159590, 49411172321, 49411159637. Independent chart/plot popup gate passed in the reviewed canonical log; export acceptance incorrectly compared valid PNG bytes against literal backslash escapes. Feature inventory also failed on 12 built routes with two precision selectors. The candidate quick toolbar changed which .nc-bar was first, resulting in creation of an extra primary precision control, independent from the intentionally available selected-nuclide card control.

## Repair / 修复
- Move the existing primary precision control and its status to the one header after the H2; do not generate a second primary control. Retain the selected-nuclide-card control and synchronization.
- Move the existing global uncertainty checkbox to the header; preserve lower plot controls and numerical data.
- Display exact JYU examples 8.123 ± 0.045 and 8.123(45), with selected checkmark and aria-pressed, followed by chart keys, chain keys and Studio action. Six language texts retained.
- Browser tests require one header precision selector, separately account for the optional card selector, actually toggle precision back and forth, verify uncertainty visibility synchronization and literal examples. PNG signature now verifies exact eight bytes, not escaped text. All original acceptance checks retained.
- ECMAScript syntax parsing and Python compile passed; independent PNG signature assertion passed. Real browser gates have not yet passed on this revision. No production deploy, no JYU SSH or mirror writes.

中文：四站 × 六语言 × 两类入口共48个公开网页均返回 HTTP 200，并不代表功能一致。JYU 旧站的顶部快捷键、不确定度示例及打开三维工作台按钮仍未同步至另三站。此次仅修复现有候选分支：迁移原图表精度控件和全局不确定度显示控件，保留核素卡片独立控件及链图工具栏；两种不确定度示例恢复完整显示；对原图表导出 PNG 字节签名及控件计数测试作精确修正。科学数据、计算精度与来源未改变。必须等待新提交全部强制浏览器及科学测试通过后再发布。无生产站更新。