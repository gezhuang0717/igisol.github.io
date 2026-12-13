# R13.2 screenshot-driven readability corrections (2026-12-13)

## Prior exact-head evidence
Source aa45ad50020a24b435ec04879eaad16bedeb3652. Scientific run 49141677386 and visual run 49141677394 succeeded. Actual Chromium screenshots and FOLLOWUP_RESULTS.json: evidence commit 634678f84f0b3217b774f737185d31c89b88dd98. WebKit visual artifact is also available on run 49141677394. The new screenshot cases passed at 320, 850 and 1440 px, but human inspection found the first 3D error interval hidden against an exterior axis and numeric colour limits printed with six significant figures. Mobile composite legends could still reduce the effective font size. Full cross-engine action gate of the prior branch was pending at inspection (49141683475); it is not replaced by this follow-up.

## Five corrections
1. Move valid 3D uncertainty interval strokes and caps above exterior-axis strokes, with a contrasting outline, then draw corresponding markers and axis text above them. Preserve physical endpoints; interval metadata identifies source row, axis and raw endpoints.
2. If a valid interval projects to less than 0.25 pixel in a nearly axial view, indicate it with a hollow ring, explicit metadata and a diagnostic note instead of inventing a visible interval length. This is a view-dependent symbol, not a physical uncertainty magnitude.
3. Print exact numerical colour-scale endpoints and discrete class boundaries (shortest round-trip JavaScript number strings); interior tick labels may remain compact. Preserve mapping and tables.
4. Cull overlapping 1D numerical axis tick text while retaining grid geometry and prioritizing endpoints. The axis-label toggle does not change source or display domains.
5. In automatic arranged mobile composites below 480 px, stack layers at their natural figure height instead of shrinking the entire layer to fit a fixed box. Preserve explicit nondefault position and size controls and free overlay mode. The natural-height stack may be taller and require scrolling.

## Direct execution evidence
New tests: 5 groups, 111 assertions passed before commit and after remote readback of f1bc0024555489344fe65d3b3f7064e60c963031. Existing composite, colour-bar, chain-render and annotation suites: 10 + 4 + 5 + 20 = 39 groups, 1011 assertions passed using an isolated JavaScript execution adapter; real regional E2 example read from GitHub. Not a complete Node CI or browser run. The screenshot tests now check foreground interval order, printed colour endpoints and mobile layer scale; fresh screenshots are required on the exact new candidate. Source evaluations untouched.

## Cross-site parity (manifest comparison only)
- gezhuang0717/traps.github.io 47b3eb754e241653de116afff68b6f1d32075ca3: 252 matching pins, 8 differing, 5 absent from manifest. No write performed.
- gezhuang0717/igisol.github.io 3680ba145ed61ed7f584c9aafaa6e29d17dcee37: 252 matching pins, 8 differing, 5 absent from manifest. No write performed.

Do not promote until scientific, visual, Chromium and WebKit action gates pass. Synchronize shared assets against exact validated blobs; preserve each site's configuration and publication history. JYU needs separate build, upload and live validation.

## 中文记录
上一轮 aa45ad5 的科学和双浏览器绘图验证均通过，实际截图发现误差棒与三维坐标轴重合时被遮挡、色标端点显示被舍入及手机组合图字体缩小。新一轮五项修复：① 将真实误差棒和端帽放在坐标轴线前景，并保留原始端点；② 近轴向投影不足 0.25 像素时使用空心环和说明，不伪造误差长度；③ 色标端点和分级边界按实际数值显示；④ 一维坐标刻度标签自动避让，保持网格和数据不变；⑤ 手机自动排列组合图按自然高度纵向排布，保留手动布局设置。新测试五组 111 条断言通过，远端回读复验通过；旧四套绘图回归共 39 组 1011 条断言通过。以上是 JavaScript 数值和几何测试，不等同于真实浏览器全量验收。完整 CI、截图、跨站发布和 JYU 安装仍需验证。原始核数据及生产分支未改动。
