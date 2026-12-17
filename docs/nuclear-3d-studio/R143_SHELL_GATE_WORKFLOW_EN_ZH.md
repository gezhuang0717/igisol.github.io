# Shell explorer: editable gates and reproducible plots

## Start here (R143 · 17 December 2026)

Open **Shell closures · Z / N** to choose, stage, review and apply the counting convention. The applied list is displayed independently of draft additions/removals. The inclusive physical gate is independent of the closure list: enter N min/max and Z min/max, apply only the gate, or turn it off. Empty bounds are unbounded. The coordinate-table button stages its *bounding rectangle*, not an exact list of nuclei. For instance, Ca with N=28–36 stages Z=20–20 and N=28–36. Apply gate only after checking it.

Open **Shell explorer · 3D / 2D / chains**. It is an editor for the existing main Studio, not a second independent plot. Eight worked examples are selectable and also supplied as editable CSV/TXT recipes. The selected example is staged, never silently applied. The active gate is shown separately.

1. Choose closure, quantity and view. Choose a standard or candidate closure; choose gap, separation, pairing, mass excess, binding energy, R(N), R(N) OES, other separation energies, decay Q values or clearly marked analytical geometry.
2. Enter physical N/Z limits or stage ±2, ±8, ±15 or the exact closure band. Set parity and optionally exclude flagged estimates. For chains, enter the fixed coordinate and up to 12 additional distinct chains (family view).
3. **Apply N/Z gate only**: changes the common gate without changing existing plot axes, quantity, camera or other filters. **Apply gate + fit physical plot axes**: clears manual N/Z/A axis windows, not quantity windows. **Build view in main Studio**: applies the draft policy/gate and creates the selected view, resetting display and record filters to the recipe. No additional hidden ±8 axis restriction is applied. Geometry grids themselves cover the original ±8 neighbourhood; wider gates cannot create new points.
4. Use **Go to main plot**, inspect points/exclusions and change the upper/main Studio controls directly. Existing filter/axis controls remain available. A narrow or exact band may not provide enough adjacent points for a surface; use scatter, stems or a 2D map. If no rows are available, widen the physical gate and inspect source coverage and flags. The relevant mass neighbours are used by the existing evaluation engine, not invented by the gate.
5. Save draft setup CSV/TXT to repeat or edit the gate, quantity, view, parity, chain coordinates and shell policy. Load and validate it, then apply/build. A draft can differ from the actual plotted view. Save current plot CSV/TXT/XLSX and PDF/SVG for results; save scientific report TXT for the actual source, policy, gate, view and status; save complete session TXT after manually modifying main controls. Use the portable session (data plus settings) when the selected source data also need to travel between machines. Load full sessions with the existing Studio session loader.

## Physics and worked tests

The physical gate is a selection of inclusive integer N and Z intervals, not a model or a data edit. For consecutive shell boundaries L and U, nearest valence count is min(x−L,U−x), and the signed coordinate is positive for particle-side ties and negative for hole-side values. At closure the count is zero. At 0/0 the Casten factor is undefined; above the last closure only the particle convention is defined. The candidate N=34 policy deliberately differs from the standard reference, but this is not evidence that a shell closure exists.

Two-neutron separation S₂ₙ(N,Z) = B(N,Z) − B(N−2,Z); the gap δ₂ₙ = S₂ₙ(N,Z) − S₂ₙ(N+2,Z). Analogous expressions hold for protons. Missing required masses remain missing. Uncertainty, extrapolation flags and source identity follow the original evaluated-data pipeline; independent measurements or cross-edition covariance are not created. Unflagged selection is not a certification of experimental quality. R(N) and its parity-modulated OES variant use the existing implemented formula definitions in CoN.

| Example | Gate N | Gate Z | Intended view |
|---|---|---|---|
| Ca N=34 | 28–40 | 18–24 | Three isotope chains, candidate hypothesis |
| Ca folded N=34 | 28–40 | 20–20 | Folded coordinate markers (no connecting lines) |
| Ni N=50 | 40–56 | 26–40 | S₂ₙ surface |
| Sn N=82 | 82–82 | 45–60 | Exact shell gap band, 2D |
| Pb N=126 | 118–134 | 76–88 | 3D and side projections |
| Z=50 | 64–84 | 44–56 | Three isotone chains |
| N=82 R(N) OES | 76–88 | 44–64 | Even-even 3D columns |
| N=184 | 176–192 | 106–118 | Coordinate-only signed offset |

## Validation and limitations

74 local Node tests pass, including five new recipe/UI-handler tests using the real numerical table and gate codecs and a mocked DOM/workspace. These verify exact inclusive gates, invalid-file rejection without mutation, example staging, gate-only vs fit, 1D-to-3D settings transfer, folded markers and CSV/TXT round trips. JS syntax checks passed. The browser executable wrapper exists but its underlying Chromium binary is missing, so a rendered full-site browser test was not performed. Live releases and JYU SSH deployment must be verified separately. Recipes do not represent measured datasets; evaluated results depend on the active source and coverage.

## 中文操作说明

**壳闭合方案**与**物理 N/Z 筛选范围**相互独立。先选择参考方案或候选幻数，检查新增和删除的闭合值，点击 Apply 后才改变已应用方案。物理范围为含端点整数区间，空白为无界。坐标表可以生成包围矩形，不等同于仅选中输入的核素。

打开 Shell explorer，选择八个示例之一，或自主编辑壳、物理量、3D/2D/链视图、N/Z 范围、奇偶条件及固定链坐标。仅应用范围会保留原主图；应用并适配物理坐标会清除 N/Z/A 手动轴范围，但保留物理量筛选。生成新主图则按草稿设置重置显示和数据筛选。没有隐含的 ±8 主图轴范围；纯几何示例的原始网格仍为中心 ±8。

修改主图后下载当前图的 CSV/TXT/XLSX、PDF/SVG、科学报告 TXT，可保存完整 TXT 会话及包含数据的可移植会话，再加载继续调整。CSV/TXT 草稿配方保存的是准备应用的条件，并非当前图的最终状态。N=184 示例为纯坐标几何，不是质量实验数据。候选壳闭合只改变价核子计数约定；缺失数据不填零，保持原始不确定度与外推标记。74 项本地 Node 测试通过；真实浏览器二进制缺失，线上部署尚须验证。
