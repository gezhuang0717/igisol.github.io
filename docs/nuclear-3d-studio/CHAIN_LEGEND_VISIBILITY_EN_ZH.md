# Interactive legend for nuclide-chain plots / 核素链图交互图例

- Each computed AME, imported, hybrid, isomer and model series receives a checkbox. Unchecking changes display only, including lines, markers, uncertainties, and residuals. The scientific source selection, underlying values and axis limits remain unchanged. Hidden series can be restored from the same controls. Show all / hide all operate on current series. The PNG export includes visible curves and visible canvas legend; the CSV retains every scientifically selected row and adds `series_visible` (separate from geometric `visible_in_axis`). Hybrid revised curves still use their reference inputs. Legend state persists across redraws during the page session; persistent settings restore not implemented. Numeric colourbar ranges and 3D overlays are separate controls and are not changed here.
- 各核素链数据系列可独立勾选或取消勾选；仅改变显示，不删除原始数据或改变分析筛选、数值、坐标范围。曲线、数据点、误差棒、不确定度带及残差同步隐藏。全部显示与全部隐藏仅作用于当前系列。PNG 遵循当前显示，CSV 保留全部已选科研数据并新增 series_visible 字段。隐藏参比曲线不改变混合计算的参比来源。页面会话内保留显示状态，暂未实现跨会话恢复。连续色标及三维覆盖层为独立控制项。

Validation: full JavaScript syntax parsing and seven behavioral checks on the actual helper executed before committing; the Node regression file is included. Full browser execution, mobile layout, and deployment remain unverified. Main branch is unchanged pending review.

## R12.4 integration / R12.4 集成

Integrated the nine exact source hunks from 83e39cc0826341aa2b51fa3f53706d145e7fbbe4 onto the R12.3 candidate 3726ad1530ecc6e0697833b3d07c41ec3d2d5330; did not replace the older branch wholesale. Three independent in-process V8 checks (10 assertions per replay, 30 total) passed, including syntax and preservation of the workspace adapter. Added a Node regression and actual built-site CSV hide/restore acceptance at desktop 1200 px and mobile 390 px. The browser test is supplied, not executed here. No production deployment claimed. All 58 scientific presets, 21 visual recipes, 40 quantities, and scientific data files remain unchanged by this patch. Cross-session chain visibility is not implemented.

保留 R12.3 工作区、全部数据与示例，仅合并 9 个精确代码补丁。V8 三次重放、每次 10 项断言共 30 项通过；新增 Node 回归与桌面/移动浏览器 CSV 验收测试（本次未执行浏览器）。隐藏系列不修改科研输入、筛选、误差或坐标范围。尚未实现跨会话图例恢复；不宣称部署。

### CI compatibility follow-up / CI 兼容性修复
The initial Personal scenario CI run 49037801108 passed 236 of 237 tests; the extracted chain CSV controller test failed because its isolated VM had no `chainVisibility` binding. The production controller already initializes this state. Injected the real chain helper into the test, added a visible/hidden export comparison asserting identical numeric/provenance fields, and replayed the extracted test three times in V8. Full GitHub CI status must be checked on the new commit. No scientific data changed.
初始 CI 236/237；独立 VM 缺少图例状态变量。测试使用真实图例模块并核对隐藏前后导出数值及来源完全相同，V8 三次重放通过。完整 CI 仍需核查。

### Reconciled December 13 production-line additions / 生产分支增量协调
Personal main already contains an independent legend update (ed410797a7b1206c773fabbabffc9cf2b6c3fc56). R12.4 now also preserves its encoded Unicode series keys in existing typed CSV/TXT sessions, mobile touch sizing, keyboard focus restoration, safe DOM construction and native checkboxes. Unlike the independent main implementation, R12.4 intentionally leaves all scientifically selected rows in CSV with `series_visible`; graphical and residual rendering follow the mask. No change to source selection, hybrid stencil inputs, scientific data or axis domains. Older typed sessions default to all visible. Full browser gate remains separate.
保留主分支的 Unicode 系列键、CSV/TXT 会话恢复、移动端触控尺寸及键盘焦点；科学导出保留全部已选行并区分显示标志，不改变数值、误差、坐标范围与混合质量输入。旧会话默认全部显示。

### Full-suite fixture follow-up / 全量测试修复
The reconciled candidates passed the narrower three-pass scenarios, but full PR CI exposed extracted renderer/diagnostic fixtures missing the visibility binding (Personal/IGISOL: two; Traps: three). Updated the fixtures to use the real mask helper and added a hidden-residual regression preserving original data. Broadened the scenario workflow to execute all Node tests per pass; no production scientific code or source data changed in this follow-up. Traps retains its separate figure-style fixture. Final full PR/browser CI remains a release gate.
扩大三次重放至全部 Node 测试，修复独立 CSV/残差/Traps 图形测试的状态依赖，保留原始数值和误差；仍须完整浏览器验收。
