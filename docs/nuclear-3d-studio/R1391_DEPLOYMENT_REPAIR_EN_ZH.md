# R13.9.1 deployment repair / 部署回归修复

2026-12-14. Parent canonical R13.9: 4823f8b07b2977d562a09af7d5ee10e910ff8e16. The previous source trees agreed but publishing gates failed. The observed failures were a site-specific nonexistent databases route, a hidden pairing gate, a schema comparison between expanded and original columns, and recursively materialized scientific view columns after portable-session restore.

- Raw input and source-table exports contain original physical inputs, not recursively generated views. Derived science axis IDs are remapped to the saved physical columns and recomputed after re-import. Lifetime, state-kind, evidence and systematics metadata are preserved when freezing evaluated sources. Legacy exported derived columns are retained as input columns but are not recursively expanded.
- Pairing gate remains visible; applying it enables the additional filters. Same-schema chart replacement compares both sides with science-column expansion. Full API read requests only base keys.
- Mobile navigation keeps all common paths mandatory and tests the dedicated databases route on the ion-trap site. No browser workflow gate is disabled.
- Original nuclear evaluation datasets and historical NuDat files are unchanged.

Validation before commit: two targeted regression test functions evaluated against the actual corrected JavaScript modules in an ECMAScript isolate; 11 assertions passed. JavaScript UI parsed. Native Node and complete built/live browser workflows remain mandatory and are not represented as passed until their results are observed. JYU is independently hosted; do not overwrite its different live preimages or duplicate existing datasets without separate review.

中文：此次修复针对真实 CI 回归：原始数据与自动派生视图分离，防止便携会话反复导入造成派生列递归；保留科学坐标轴映射、寿命和核态元数据；配对筛选始终可见；同构数据替换采用一致的列签名；完整数据读取仅请求原始列。移动导航保留所有共用页面的验收，仅在实际含该页面的离子阱站点测试 databases。原始科学数据不改动。提交前两项定向 JavaScript 回归共 11 个断言通过；完整 Node/浏览器与 JYU 实际部署需独立验收，不将提交成功等同于上线成功。
