# Shell explorer workflow and regression checks — R145

18 December 2026 · Shared CoN and Nuclear Studio operator guide

## 1. What the two tools do

**Shell closures Z/N** changes the counting convention for valence particles and holes. It does not change masses or filter nuclei. Standard closures and proposed candidates are distinct. Select the calcium coordinate example and stage N=32 and N=34 using the candidate selector. Press Apply closure policy. The report recalculates the nine calcium coordinates. At Z=20, N=34, the nearest neutron count is zero with the hypothesis included; with standard N=28 and N=50 it is six particles. This is a coordinate convention, not a measurement of a shell gap.

**Shared N/Z gate** selects physical coordinates (inclusive), independently of the policy. An empty field means no bound. Gate off restores the unrestricted physical domain, but other plot filters can still restrict it.

**Shell explorer** builds a separate plot in the main Studio. Open it directly from the closure panel. If the Studio is still loading, wait for initialization. No preliminary manual opening is needed.

## 2. Worked examples and expected results

1. Select **Calcium N=34 — three isotope chains**. The draft identifies the example. The gate is N=28–40, Z=18–24; fixed Z=20 plus Z=18, 22. Quantity is the two-neutron gap (the N-axis definition). Preview before Plot. The live R144 evaluation initially gave 32 candidate rows, three on N=34, and chain counts 12, 7, 13 in order Z=20, 18, 22. Counts depend on evaluation, flags and available neighbours.
2. Select **Tin N=82 — exact shell gap band**; change View to 3D surface. Because the gate has only N=82, no adjacent rectangular cells can be formed. Preview and Plot explicitly fall back to scatter, instead of inventing a surface.
3. Select **N=184 hypothesis — coordinate-only geometry**. This produces a 221-point geometric grid and 192 complete surface cells within the supplied Z/N limits. Changing Quantity to mass gap produces no evaluated records in that example's gate. An empty preview does not modify the existing plot or gate. Geometry is not a prediction of binding energy.
4. Choose **N=82 R(N) OES** for the even-even neutron stencil. On a Z-selected map R(N) and R(N) OES still use the neutron stencil, not a proton substitute. Consult the mass-filter manual for the exact definitions and missing-neighbour convention.
5. For a Z closure, choose the Z=50 isotone example; the fixed N coordinate and additional N chains become visible. For a 3D view these controls are hidden and ignored.

**Plot** builds a new view with linear physical axes, no previous weight or reference overlay, blank manual plot windows, and the selected draft parity. The prior global uncertainty-display preference is retained. The checkbox controls whether the displayed draft closure policy is applied. Uncheck it to keep the current policy; a folded view requires the selected closure in the effective policy. Folded X uses markers only.

**Apply gate only** retains the current view, quantities and limits. **Apply gate + fit** removes physical coordinate windows, not a quantity window. **Go to main plot** goes to the active figure; **Return to Shell explorer** goes back to the editor. The current-figure summary is distinct from the example draft.

## 3. Saving and reuse

- Save draft setup CSV/TXT: records the proposed physics quantity, gate, parity, view and effective shell convention; loading stages it but does not modify the old plot.
- Export current plot CSV/TXT/XLSX: records the current plot data, not the draft. For 3D the main Studio export-target selector also applies. Inspect uncertainties, flags and source identity. PNG, PDF and SVG export the figure; scientific report TXT records applied policy and gate.
- Complete session TXT: restores saved controls, source, selected state and applied gate/policy on the same evaluation. Portable session TXT embeds an input table; it is intended to reproduce the view even without the original source selection. A local file is still required if the embedded session exceeds the size limit. Imports are local to the browser. Save a snapshot before changing the evaluation.
- Closure table and coordinate report remain CSV/TXT independently of the plot. A gate from input coordinates is a bounding rectangle, not selection of only the entered nuclei.

## 4. Verification and limitations

R144 live personal-site check: 118 clickable element boxes and the dropdown present; an unopened Studio could not be opened from the shell button; the Ca example rendered 32/32. All three R144 Pages deployment and live acceptance jobs succeeded. R145 corrects the direct-open handler and adds explicit draft/current status, inactive-control isolation, independent policy choice, deterministic scale/weight/reference setup, PNG export and ready-plot checks. Failed build attempts use the existing complete-session restore path to recover the previous view; this is best-effort, not a guarantee of exact transient chart pin or viewport restoration.

Local test suite: 86 Node tests passed (including parameter-matrix and mocked R145 failure recovery). The browser CI now also exercises the unopened-Studio link, automatic count preview, TXT setup roundtrip and real chain CSV download. Browser validation of R145 and JYU deployment must be checked separately. No scientific source data or existing publication figure archives were changed.

## 中文：操作指南

壳闭合表定义价质子和价中子的计数规则，不改变原始质量数据，也不筛选核素。标准壳和候选壳必须区分。选择钙同位素示例，添加 N=32、34，再点击 Apply closure policy，坐标计数表自动更新。对于 Z=20、N=34，采用候选闭壳时最近壳计数为零；采用标准闭壳时距 N=28 为六个粒子。这仅是计数约定，不是新闭壳的实验证据。

共享 N/Z gate 是物理坐标筛选，端点包含在内；空白表示无边界。关闭 gate 后，其他筛选仍可能限制数据显示。

点击 Open Shell explorer 可直接进入工作台。选择钙三条同位素链示例，N=28–40、Z=18–24，三条链固定 Z=20、18、22。先预览，再绘图。旧版本在线实测显示 32 个点，其中 N=34 有三个点；实际数量取决于数据版本和相邻质量是否存在。锡 N=82 单行无法形成完整曲面，程序应明确回退为散点图。N=184 几何示例包含 221 个坐标点和 192 个完整网格单元，不能视为实验质量数据。R(N) 及 R(N) OES 始终使用中子方向的定义。

Plot 使用新图的线性坐标和清晰的筛选设置，不继承旧图权重或参考叠加；不改变用户的不确定度显示习惯。取消 Apply draft closure policy 可保留当前计数规则。仅应用 gate 不改变核物理量和其他设置。使用 Go to main plot 和 Return to Shell explorer 来回修改。

保存草稿 CSV/TXT 和保存当前图是两种不同的操作。加载草稿后需明确绘图或应用 gate。当前图可导出数据 CSV/TXT/XLSX 和图形 PNG/PDF/SVG。完整会话 TXT 保存当前设置；便携会话 TXT 嵌入输入数据。超过大小限制则需要分别保存数据表和设置。报告包含当前已应用的壳闭合规则和 gate。未知值不能填成零。

本地 86 项 Node 测试通过。新增线上浏览器回归测试仍需等待 CI；JYU 服务器尚未直接更新。本次未修改核质量源数据或现有论文图集。
