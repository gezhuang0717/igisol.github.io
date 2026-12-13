# R13.2 — five further iterations and follow-up visual/action gates

## Evidence from the completed previous cycle

Pinned source: 8af921c62158a03764d773bc3d8ecb3f66ec0842. All three CI workflows completed successfully: scientific 49134731672, visual 49134731644, built site 49134733837. The built-site log contains 105 ACTION PASS records, zero ACTION FAIL and 10 completed isolated Chromium sequences without page errors. This is not a claim that every inventoried button was exercised. The WebKit renderer passed, but the complete action suite had only been executed in Chromium. A divergent IO candidate 2cc8f151113880e388ef18be970fc86ee41b04ce failed five sequences in each browser (run 49131475485; 90 s wait timeouts), and remains preserved separately. Earlier source datasets and production branches are unchanged.

## Five further display and acceptance iterations

1. Fit valid 3D raw scatter uncertainty endpoints in both physical domain and occupied geometry, including the large signed synthetic interval [-18,22]. Invalid log intervals remain skipped. Remove spread of potentially large foreground wall shape arrays.
2. In automatic label-density mode below 480 px, use at most two ordinary compact nuclide-name labels; the highlighted or selected record retains priority and full value/uncertainty when possible. Turn auto density off to retain manual label choices.
3. Prioritize a highlighted isotope-chain record for labels, reserve its text bounding box, and try left/right/above/below positions instead of silently losing an endpoint label. Do not alter source values or series membership.
4. Keep numeric colour-bar endpoints ahead of interior labels and clamp long labels to the canvas. No change to numerical colour mapping.
5. Reuse the ten independent built-site verified-action sequences in WebKit in addition to Chromium. Distinct directories preserve each engine's downloaded files, hashes, screenshots and action inventory. A renderer screenshot alone is not action acceptance.

## Executed and pending validation

- 91 new targeted JS numerical/renderer assertions executed before commit and repeated against the retrieved pinned source. Includes 5 camera rotations, 3 nuclear planes, 4 viewport widths for both chain and colour ticks. Test source: tests/nuclear_3d_five_pass.test.cjs.
- Executed the exact JS screenshot fixture logic for all nine new cases against the retrieved core and renderer with a minimal non-browser canvas adapter. This is a geometry preflight, not a browser screenshot. The real screenshot script will capture 9 additional screenshots per engine on 320/850/1440 px, saved as FOLLOWUP_RESULTS.json and individual PNGs. Existing 63-case screenshot regression remains intact.
- Latest complete browser and visual CI execution remains pending at document creation; do not promote the new candidate until exact-head acceptance succeeds. Older screenshots belong to their original source commit.
- Original evaluation files remain unchanged. No production deployment or JYU installation was performed.

## 中文说明

上一轮 8af921c 的科学、绘图和构建网站验证全部通过。真实 Chromium 浏览器日志记录 105 项动作通过、0 项动作失败，10 个独立流程无页面错误；这不代表所有按钮均已验证。独立 IO 分支 2cc8f15 的 Chromium 和 WebKit 各五轮等待超时，保留其失败证据，不覆盖。

新一轮五项：① 三维散点图将有效误差棒端点纳入几何范围，避免截断；② 手机自动密度模式下普通标签最多两个，保留高亮核素数值和误差优先级；③ 一维同位素链优先放置高亮端点标签，并尝试不同方位；④ 色标优先保留两端数值并防止超出画布；⑤ 在 WebKit 中执行相同的十组实际按钮操作与下载内容核验，分别保存两个浏览器证据。新增 91 条断言通过并完成远端源代码回读复验。九个新增绘图场景已通过 JavaScript 几何预检，但不是实际浏览器截图。新提交完整 CI、截图和四网站发布仍待验收。原始核数据不修改。
