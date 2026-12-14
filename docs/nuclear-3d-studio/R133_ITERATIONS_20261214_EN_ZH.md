# R13.3 release qualification — 2026-12-14 / 三轮网站验收

## Iteration 1
The exact personal candidate 15a31fa9e692cb7391236e53546d4af882d488af passed scientific, visual, Chromium and WebKit built-site checks (run 49169695691). It was fast-forwarded to main from aaeb922ca5b0a5646bea9281954938811a478726 after 270/270 manifest entries matched. IGISOL and Traps passed scientific and Chromium reference acceptance but WebKit failed at the manual 100Sn draft postcondition (runs 49169725823 and 49169738936). The failed logs did not contain sufficient action-level evidence to establish whether the pointer handler or the draft computation failed. Production for the two affected sites remained unchanged.

## Iteration 2
Factor manual row insertion/update into a pure validated workspace operation. It retains other rows and original source tables, refuses duplicate or non-ground-state replacements, clears stale raw extrapolation metadata, and does not assume missing uncertainty is zero. Keep the action and explicit receipt adjacent; keyboard Enter in the row inputs invokes the same private draft action. The WebKit acceptance uses committed text fields, a stable scroll target and one genuine pointer click, then verifies handler completion, exact scientific CSV content and unchanged primary CSV. It independently tests the keyboard update; a failed action is not silently retried. Four targeted JavaScript tests were executed in an isolated JS runtime before staging; full browser CI is required to establish the effect of this change.

## 中文
第一轮：个人站点完整候选通过 Chromium/WebKit 和科学验收，270 个共享资产哈希一致后快进 main。IGISOL 与 Traps 在 WebKit 手工新增 100Sn 草稿处失败，之前的参考图层测试已通过；日志不足以确定究竟是点击未触发还是计算未通过，保留其生产版本。第二轮：抽取独立可测试的质量草稿更新函数，拒绝重复与非基态覆盖，保留其他行与原始评价数据，清除已编辑记录的旧外推标识。提供相邻的状态反馈、键盘操作和明确的浏览器断言。新增四个科学输入单元测试；完整浏览器和部署验收仍需实际 CI。
