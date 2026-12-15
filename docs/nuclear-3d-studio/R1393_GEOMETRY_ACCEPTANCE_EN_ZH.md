# R13.9.3 — wall geometry control repair / 三维投影壁控制修复

Parent: c0a83ae3b26db04f37baa1bc17daa301209b9af5. R13.9.2 CI passed all ten Chromium action sequences (113 verified action receipts) but then failed at tests/nuclear_3d_browser.py:657: the mainGeometry checkbox had been moved inside the composite-only hidden group. Place it in the layout controls and expose it for a 3D main view or composite, without enabling or changing composite state. Preserve numerical bins and wall geometry while switching main geometry off and on. Add the renderer invariant and UI contract regressions plus explicit visibility/toggle checks in the existing browser suite.

Targeted ECMAScript tests passed before candidate creation (9 assertions). Full built-site scientific/browser gates remain mandatory and must be checked on the exact candidate. Original scientific data and all other acceptance tests are unchanged. JYU independently deployed; no server changes authorized by this source-only candidate.

中文：R13.9.2 的十组 Chromium 交互序列（113 项可验证操作）已通过；随后因主三维几何开关被放进仅复合布局可见的控件组而失败。本次将该开关移至投影布局区，保持投影壁、科学数据和分箱不变，并验证关闭及恢复主图。定向 JavaScript 检验 9 项断言通过；完整构建和浏览器验收须针对候选提交独立检查。未更改原始数据或削弱验收。
