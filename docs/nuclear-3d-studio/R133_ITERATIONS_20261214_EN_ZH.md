# R13.3 release qualification — 2026-12-14 / 三轮网站验收

## Iteration 1
The exact personal candidate 15a31fa9e692cb7391236e53546d4af882d488af passed scientific, visual, Chromium and WebKit built-site checks (run 49169695691). It was fast-forwarded to main from aaeb922ca5b0a5646bea9281954938811a478726 after 270/270 manifest entries matched. IGISOL and Traps passed scientific and Chromium reference acceptance but WebKit failed at the manual 100Sn draft postcondition (runs 49169725823 and 49169738936). The failed logs did not contain sufficient action-level evidence to establish whether the pointer handler or the draft computation failed. Production for the two affected sites remained unchanged.

## Iteration 2
Factor manual row insertion/update into a pure validated workspace operation. It retains other rows and original source tables, refuses duplicate or non-ground-state replacements, clears stale raw extrapolation metadata, and does not assume missing uncertainty is zero. Keep the action and explicit receipt adjacent; keyboard Enter in the row inputs invokes the same private draft action. The WebKit acceptance uses committed text fields, a stable scroll target and one genuine pointer click, then verifies handler completion, exact scientific CSV content and unchanged primary CSV. It independently tests the keyboard update; a failed action is not silently retried. Four targeted JavaScript tests were executed in an isolated JS runtime before staging; full browser CI is required to establish the effect of this change.

## 中文
第一轮：个人站点完整候选通过 Chromium/WebKit 和科学验收，270 个共享资产哈希一致后快进 main。IGISOL 与 Traps 在 WebKit 手工新增 100Sn 草稿处失败，之前的参考图层测试已通过；日志不足以确定究竟是点击未触发还是计算未通过，保留其生产版本。第二轮：抽取独立可测试的质量草稿更新函数，拒绝重复与非基态覆盖，保留其他行与原始评价数据，清除已编辑记录的旧外推标识。提供相邻的状态反馈、键盘操作和明确的浏览器断言。新增四个科学输入单元测试；完整浏览器和部署验收仍需实际 CI。

## Iteration 3 — reference identity and cross-site reproducibility / 第三轮
Reviewed examples with descriptive titles now carry a stable physical quantity ID for AME/NUBASE/model overlays. Unknown descriptive titles no longer block a deliberate quantity selection for otherwise untyped tables; authoritative declared quantities and reviewed identifiers take precedence. Mixed and partially declared quantity inputs, conflicting authoritative metadata and incompatible units are refused. Added three numerical tests, including preservation of NUBASE isomer identity, unknown uncertainty and flags. No official input files changed. The new tests must be included in the three-pass and built-browser gates before release.

第三轮：已核验的示例数据附加明确物理量标识；对无声明的自定义表可显式选择物理量。混合或部分声明的物理量、冲突的元数据和不兼容单位不能叠加。新增三个数值测试，其中包括 NUBASE 异能态身份、未知误差和外推标记保留。原评价数据未修改。正式上线前须通过三轮科学和实际浏览器验收。
