# AME2026 average inputs and mobile reader / 平均输入及移动端阅读
2026-12-08. Presentation correction over December 7 six-shard archive, not installation of the independently audited 9,408-key extraction. Evaluated data unchanged.

## English
Select exact Z-N-state in AME2026. A listed influence belongs to the measurement equation. A primary average has member rows marked with a dash; display the candidate references, not individual paper weights. Other low-weight and superseded rows remain in the AME I input table. For 162Dy, 100.0% + 18.3% = 118.3%; the 100% average has member references 1982IS05, 1989SC31, 2006FI.A (AME I p.262; AME II p.97). For 182W, 100.0% + 3.3% = 103.3%, with 1997PR02, 2011BO09, 2014HU02 as averaging members. Preserve printed percentages, do not renormalize; missing is not zero. Six-language explanations and stacked mobile fields. Save CSV or human-readable TXT: average-member keys, links, input pairs and source page occupy separate columns, not repeated influence rows. DOI overrides are verified via APS or NNDC; IAEA PGAA is a related resource, not a DOI. Run node --test tests/nuclear_reference_evidence.test.cjs, then full Hugo CI and real mobile browser checks before release.

## 中文
本补丁仅修复已有六个分片的展示及导出；不替换核质量评价数据，也不代表已安装独立审核的 9408 条文献数据。影响系数属于测量方程，不是每篇文献的独立权重。平均一级输入显示参与平均的候选文献，不分配权重。162Dy 已列影响之和 118.3%，182W 为 103.3%。保留原始数值、不归一化，缺失不等于零。六种语言说明，窄屏分行字段布局；CSV 与 TXT 单独保存平均成员文献和原始数值。IAEA 数据库链接是相关资料而非 DOI。完整网站 CI、真实浏览器和正式部署须另外验证。

## Verification
Focused 162Dy and 182W, six-language render and export checks passed. All evaluated data and archived shards remain unchanged. Full audited extraction deployment, full DOI resolution, site CI and actual JYU installation remain separate gates.

## Follow-up full-state audit
All 6,151 state records and 3,421 terms checked on the actual committed renderer; 918 averaged-input candidate groups. The audit found 116 cases where the old token mention index did not include the separate ave. key, now explicitly selected. 27 average-member occurrences contain unresolved short tokens; exports retain these in separate fields and provide a clearly unverified NSR lookup only if syntactically valid. These are not verified citations. / 全核态检查发现并修复 116 例漏选平均一级输入；27 例未解析简称保留原始值，明确标记未核实查询，不伪造文献链接。

## Browser acceptance and export revision v3 / 浏览器验收及导出版本 v3
The previous test expected the obsolete v2 marker and horizontally scrolling mobile tables. The corrected test requires v3, stacked labeled cells, no overflow, original Dy percentages, all three associated input references, two confirmed DOI links, and a real CSV download with no duplicated paper weights. Additional independently checked DOI links: 1967SP03 (10.1103/PhysRev.155.1368), 1997PR02 (10.1016/S0375-9474(96)00429-0), 2011BO09 (10.1016/j.nuclphysa.2010.12.008). These links are metadata overlays only. CI must pass before publishing.
旧版测试要求 v2 标记与手机横向滚动，现改为核验 v3、带标签的分行单元格、不溢出、Dy 原始百分比、三条平均输入参考文献、两个已确认的 DOI 及实际 CSV 下载。所有新增链接仅为元数据，不改变评价值。正式发布前必须通过 CI。


## Conflict reconciliation / 冲突协调 (2026-12-08)
Historical sections above describe the original PR. Current main's newer implementation takes precedence: signed percentages, stricter candidate membership, separate verified original IAEA chapter and database, associated_* export schema, and current mobile data-label layout are preserved. The older average_member_* schema and 918-group historical count are not current acceptance criteria. The real-browser Dy CSV acceptance and ambiguous-primary regression are adapted to the current implementation. CI is required; no new execution or deployment claimed here.
中文：上述为原始 PR 历史说明。本次以当前 main 较新的实现为准，保留带符号影响值、严格的平均输入候选归属、IAEA 原始章节与数据库区分、associated_* 导出字段及移动端 data-label 布局。旧字段及 918 组历史计数不作为当前验收指标。新增适配的 Dy 浏览器导出与歧义一级输入测试，须通过 CI。
