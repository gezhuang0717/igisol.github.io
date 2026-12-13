# R13.2 — WebKit interaction compatibility, 2026-12-13

## Observed failure and preserved evidence

Source 37b7b80e046e0e312729b6a9eaeffd5d83ae30f2: scientific workflow 49143587363 and Chromium/WebKit visual workflow 49143587282 passed. Built-site workflow 49143591940 failed. The complete log contains 105 successful Chromium action receipts, all ten Chromium sequences completed; WebKit logged 93 successful action receipts, but only two complete sequences. Seven WebKit sequences failed the mandatory zero-page-error assertion with "ResizeObserver loop completed with undelivered notifications." The tenth sequence timed out on the mass CSV download and also recorded the observer error. The preceding aa45ad5 built-site workflow 49141683475 had the same failure pattern. These are actual browser results, not counts of test definitions.

The prior renderer screenshot archive is 41a8c2f3808083b7bb370d81355a0724f1d08138. Readback of FOLLOWUP_RESULTS.json and three actual PNGs confirms both exact uncertainty intervals are drawn over axes, the displayed signed colour limits are -123456789 and +123456789, and the mobile composite uses larger native-width panels. These findings do not establish successful WebKit interaction.

## Corrections

1. Chart ResizeObserver delivery now only records width changes and queues a coalesced animation-frame resize. Height-only notifications do not recursively resize canvases. This addresses an identified source-level feedback risk; cross-engine confirmation is required.
2. Avoid redundant backing-buffer and aspect-ratio assignments. The Studio render scheduler also coalesces pending requests.
3. CSV downloads use the CSV MIME type. A synchronous user-initiated download uses an out-of-flow temporary anchor, with a 30-second object-URL lease and cleanup if the click throws. These changes address plausible download lifecycle risks, not a proven root cause of the earlier timeout.
4. Mass input has an explicit local draft state: empty, reading, invalid or draft. Structural mass-table validation and encoding-aware UTF-8/UTF-16 import prevent malformed files from replacing an existing draft. Draft save controls and recalculation cannot run while reading; scientific validity is still checked by the existing AME-only mass-input routine. No draft file read applies mass data automatically.
5. The mass file epoch cancels obsolete reads on newer file selection, manual editing, tutorial/template loading or session restoration. Action handler receipts distinguish started, returned and error. Returning from a handler is NOT a successful download.

## Validation

Four targeted JavaScript groups: 41 assertions passed before and after readback of e86fd3d5d2ab9f26a472604c86245cbe0488b601. Fifth group: 14 additional assertions passed for stale reads and invalid-file preservation, using an isolated ASCII byte-decoder adapter for the synthetic race fixture; Node CI uses the actual workspace decoder. The tests execute extracted implementation functions with mocked browser interfaces; they are not browser acceptance. JS syntax checks passed for the three modified scripts.

The browser suite now exercises three actual viewport widths (390/850/1200), checks the mass-template draft before export, reads downloaded CSV/TXT bytes, reloads UTF-16 mass input, rejects malformed input and checks unchanged full source CSV bytes. Download timeout diagnostics include the actual handler count/state, error and receipt. No page errors are ignored. Complete exact-head Chromium/WebKit action acceptance is still required.

Cross-site manifest comparison at e86fd3d: each Traps and IGISOL R13.2 learning candidate has 252 matching, 8 differing and 7 absent manifest entries, including the newly pinned shared exporter; missing manifest entries do not imply missing physical files. Preserve site-specific workflow and publication history; do not promote before acceptance.

## 中文说明

上一版本 37b7b80 的科学回归和双浏览器截图均通过，但实际 Chromium 十组动作通过、WebKit 仅两组完整通过。WebKit 七组出现 ResizeObserver 回调循环错误，第十组质量输入 CSV 下载超时并伴随同类错误。保留失败记录，不过滤页面错误。新修复：① 将观察器内画布修改移至下一动画帧并合并宽度变化；② 避免重复修改画布尺寸及重复绘图调度；③ CSV 使用正确 MIME 类型，下载链接不参与页面布局，延长对象 URL 生命周期并清理失败资源；④ 质量输入独立草稿状态，支持 UTF-8/UTF-16，错误文件不覆盖草稿，读取期间禁用导出及重算；⑤ 文件读取代数防止旧结果覆盖新草稿，按钮记录实际处理器状态，下载仍须验证文件字节。前四组 41 条断言回读复验通过，第五组 14 条断言通过；并非真实浏览器全量验收。新增浏览器实际调整窗口、质量模板检查、CSV/TXT 下载内容、UTF-16 导入及原始数据字节不变检查。所有原始科学数据及生产分支保持不变。
