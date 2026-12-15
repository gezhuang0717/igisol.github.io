# R13.10 — keyboard reachability and cross-language feature parity / 键盘可达性与多语言功能一致性

Candidate baseline 98b4cde51b757157f5a7936d0b49f9c28e9afe1f. PR #58, existing consolidated branch. The previous PR workflow 49398760668 passed ten independent Chromium action sequences (113 verified receipts), then failed at tests/nuclear_3d_browser.py:460 because the CoN chart keyboard button resolved but remained invisible for 30 seconds.

Iteration: mount each chart/chain shortcut bar beside its actual plot instead of anchoring to optional explanatory or toolbar text. Preserve existing controls, folding, keyboard input and touch behavior. The full Studio browser test now navigates to the actual plot, requires the real button to be visible, performs a genuine click, and captures computed-style/ancestor diagnostics if it fails. No force click, test removal or bypass.

The existing CoN_PT acceptance suite additionally checks 27 chart selectors, 65 Studio controls and 19 Studio actions per entry point, plus actual reversible chart/chain keyboard toggles, science audit and 1D/3D plot round trip. Built/live test matrix: all six CoN_PT and all six Lab languages (12 routes per site), or six CoN_PT pages in HTML-only candidate mode. Full numerical and browser action tests remain mandatory; inventory presence alone is not functional or scientific validation. No dataset or workflow gate changed.

JavaScript syntax and checked-context patching are verified before candidate submission. Full browser regression, all mirror/site-specific differences, JYU existing data/extension compatibility, deployment and live acceptance remain unverified until their evidence is recorded.

中文：此次修复针对真实浏览器失败：CoN 键盘按钮存在但不可见。快捷键栏改为靠近对应实际绘图区域，保留原功能；完整测试要求真实点击并记录失败元素的祖先及样式，不强制点击。新增六种语言的独立 CoN_PT 及集成 Lab 共 12 个入口的功能清单、科学审计、键盘往返和一维／三维实际切换检查。功能存在不等于全面科学验收，仍需完整测试与上线验证。原始科学数据、现有验收门槛和历史分支不变。
