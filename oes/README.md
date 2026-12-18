# CoN_PT | OES mass filters

Open **Chart → Colour → OES · n / p** or **Chain → Quantity**. The formula below the selector also works on touch devices. The OES link opens the AME2026 calculator. Compare the same quantity with model surfaces in the chart, or select a shell and quantity in Studio. In a historical chart the separate calculator still uses AME2026.

**核素图 → 颜色 → OES · n / p** 或 **链图 → 物理量**。选择后可见公式。独立计算器固定使用 AME2026。模型比较使用主图。整数格表示计算锚点，K 和 Ā 位于半整数位置。颜色和高度表示所选量，不能仅凭符号判定壳闭合或配对机制。

## Choosing a filter / 如何选择质量滤波器

Consider x = N for neutron filters and x = Z for proton filters. The transverse coordinate is y. The three-point OES indicator is written Δ³. Half-step observables use integer chart anchors.

中子方向 x = N，质子方向 x = Z。横向坐标为 y。Δ³ 表示三点奇偶交错指标。半步量在图上用整数锚点标记。

### Rₙ · Two-neutron separation-energy residual / 双中子分离能残差

N = x, Z = y · R(x) = S₂ₙ(x) − [S₂ₙ(x−1)+S₂ₙ(x+1)]/2 · 4 ME

Use R to find a local bend in S₂ₙ. Positive means the central value lies above the midpoint of its neighbours. A quadratic mass background cancels.

用 R 定位双中子分离能的局部弯折。正值表示中心值高于两侧平均值。质量的二次背景相消。

### Rᴼᴱˢₙ · Same-parity OES increment / 同奇偶性奇偶交错增量

N = x, Z = y · Rᴼᴱˢ(x) = (−1)ˣ R(x) = Δ³(x) − Δ³(x−2) · 4 ME

Compare the three-point indicator at x and x−2. Positive means it increased. At odd x the sign reverses relative to R. Both pairing and mean-field structure can contribute.

比较 x 与 x−2 的三点指标。正值表示指标增大。x 为奇数时符号与 R 相反。配对和平均场均可产生贡献。

### Kₙ · Shell-gap half-difference / 双中子壳隙半差

N = x, Z = y · K(x+½) = R(x) + R(x+1) = [δ₂ₙ(x) − δ₂ₙ(x−1)]/2, δ₂ₙ(x) = S₂ₙ(x) − S₂ₙ(x+2) · 6 ME

Use K to track how the two-neutron shell gap changes between adjacent anchors. It suppresses constant alternating contributions. Read K at x+½. A large K alone does not establish a shell closure.

用 K 比较相邻锚点的双中子壳隙，抑制恒定交错项。位置为 x+½。仅凭较大的 K 不能确认闭壳。

### Āₙ · Parity-averaged OES increment / 奇偶平均交错增量

N = x, Z = y · Ā(x+½) = [Rᴼᴱˢ(x)+Rᴼᴱˢ(x+1)]/2 · 6 ME

Average neighbouring same-parity increments at x and x+1. This reduces the effect of a slowly varying common residual. Read the result at x+½.

将 x 和 x+1 处的同奇偶性增量取平均，减弱缓慢变化的共同残差。结果位于 x+½。

### Gᴼᴱˢₙ · Parity-averaged OES curvature / 奇偶平均交错曲率

N = x, Z = y · G(x) = Ā(x+5/2) − Ā(x+½) · 8 ME

Compare the averaged increments at x+½ and x+5/2. A constant increment cancels. A positive value means the later increment is larger.

比较 x+½ 和 x+5/2 处的平均增量。恒定增量相消，正值表示后一个增量更大。

### CΔₙ · Transverse OES contrast / 跨链奇偶交错对比量

N = x, Z = y · CΔ(x,y) = Δ³(x,y) − [Δ³(x,y−1)+Δ³(x,y+1)]/2 · 9 ME

Compare the three-point indicator with the mean on both adjacent chains at fixed x. Negative values indicate a lower central indicator. Check transverse parity before interpreting quenching.

固定 x，将本链三点指标与两侧相邻链平均值比较。负值表示本链较低。讨论猝灭前应核对横向奇偶性。

### Cₙ · Change in transverse OES contrast / 跨链奇偶交错对比量的增量

N = x, Z = y · C(x,y) = CΔ(x,y) − CΔ(x−2,y) · 12 ME

Compare the transverse contrast at x and x−2. Positive means the contrast became more positive, even if it remains negative. Twelve masses contribute.

比较 x 与 x−2 处的跨链对比量。正值表示对比量上升，即使其本身仍为负。共有十二个质量参与。

### Tₙ · Cross-shell OES difference / 跨壳奇偶交错差

N = x, Z = y · T(x) = Δ³(x+2) − Δ³(x−2) = Rᴼᴱˢ(x) + Rᴼᴱˢ(x+2) · 6 ME

Place x at a shell closure to compare the three-point indicators at x+2 and x−2. The central indicator cancels, so a small difference can coexist with a large shell gap.

将 x 选在闭壳处，比较 x+2 与 x−2 的三点指标。中心项相消，因此较小的跨壳差也可与较大的壳隙并存。

### Rₚ · Two-proton separation-energy residual / 双质子分离能残差

Z = x, N = y · R(x) = S₂ₚ(x) − [S₂ₚ(x−1)+S₂ₚ(x+1)]/2 · 4 ME

Use R to find a local bend in S₂ₚ. Positive means the central value lies above the midpoint of its neighbours. A quadratic mass background cancels.

用 R 定位双质子分离能的局部弯折。正值表示中心值高于两侧平均值。质量的二次背景相消。

### Rᴼᴱˢₚ · Same-parity OES increment / 同奇偶性奇偶交错增量

Z = x, N = y · Rᴼᴱˢ(x) = (−1)ˣ R(x) = Δ³(x) − Δ³(x−2) · 4 ME

Compare the three-point indicator at x and x−2. Positive means it increased. At odd x the sign reverses relative to R. Both pairing and mean-field structure can contribute.

比较 x 与 x−2 的三点指标。正值表示指标增大。x 为奇数时符号与 R 相反。配对和平均场均可产生贡献。

### Kₚ · Shell-gap half-difference / 双质子壳隙半差

Z = x, N = y · K(x+½) = R(x) + R(x+1) = [δ₂ₚ(x) − δ₂ₚ(x−1)]/2, δ₂ₚ(x) = S₂ₚ(x) − S₂ₚ(x+2) · 6 ME

Use K to track how the two-proton shell gap changes between adjacent anchors. It suppresses constant alternating contributions. Read K at x+½. A large K alone does not establish a shell closure.

用 K 比较相邻锚点的双质子壳隙，抑制恒定交错项。位置为 x+½。仅凭较大的 K 不能确认闭壳。

### Āₚ · Parity-averaged OES increment / 奇偶平均交错增量

Z = x, N = y · Ā(x+½) = [Rᴼᴱˢ(x)+Rᴼᴱˢ(x+1)]/2 · 6 ME

Average neighbouring same-parity increments at x and x+1. This reduces the effect of a slowly varying common residual. Read the result at x+½.

将 x 和 x+1 处的同奇偶性增量取平均，减弱缓慢变化的共同残差。结果位于 x+½。

### Gᴼᴱˢₚ · Parity-averaged OES curvature / 奇偶平均交错曲率

Z = x, N = y · G(x) = Ā(x+5/2) − Ā(x+½) · 8 ME

Compare the averaged increments at x+½ and x+5/2. A constant increment cancels. A positive value means the later increment is larger.

比较 x+½ 和 x+5/2 处的平均增量。恒定增量相消，正值表示后一个增量更大。

### CΔₚ · Transverse OES contrast / 跨链奇偶交错对比量

Z = x, N = y · CΔ(x,y) = Δ³(x,y) − [Δ³(x,y−1)+Δ³(x,y+1)]/2 · 9 ME

Compare the three-point indicator with the mean on both adjacent chains at fixed x. Negative values indicate a lower central indicator. Check transverse parity before interpreting quenching.

固定 x，将本链三点指标与两侧相邻链平均值比较。负值表示本链较低。讨论猝灭前应核对横向奇偶性。

### Cₚ · Change in transverse OES contrast / 跨链奇偶交错对比量的增量

Z = x, N = y · C(x,y) = CΔ(x,y) − CΔ(x−2,y) · 12 ME

Compare the transverse contrast at x and x−2. Positive means the contrast became more positive, even if it remains negative. Twelve masses contribute.

比较 x 与 x−2 处的跨链对比量。正值表示对比量上升，即使其本身仍为负。共有十二个质量参与。

### Tₚ · Cross-shell OES difference / 跨壳奇偶交错差

Z = x, N = y · T(x) = Δ³(x+2) − Δ³(x−2) = Rᴼᴱˢ(x) + Rᴼᴱˢ(x+2) · 6 ME

Place x at a shell closure to compare the three-point indicators at x+2 and x−2. The central indicator cancels, so a small difference can coexist with a large shell gap.

将 x 选在闭壳处，比较 x+2 与 x−2 的三点指标。中心项相消，因此较小的跨壳差也可与较大的壳隙并存。

## Reading the result / 结果解读

For neutrons set x=N and y=Z. For protons set x=Z and y=N. Every mass is a neutral ground-state atomic mass excess in keV. The chart and Studio convert to MeV. The independent calculator uses keV. R subtracts the adjacent midpoint from the two-nucleon separation energy. Its parity-adjusted value is the change in three-point staggering across two steps. K adds adjacent residuals. Ā averages adjacent parity-adjusted changes. G measures a change of Ā across two steps. CΔ compares three-point staggering with adjacent chains and C measures the change of that contrast. T compares the endpoints two steps beyond and before the anchor. It does not measure a central shell gap.

中子方向 x=N，质子方向 x=Z。质量过剩采用中性原子基态。主图单位 MeV，计算器单位 keV。R 是双核子分离能相对两侧平均值的残差。奇偶修正后得到三点奇偶交错量跨两步的变化。K 为相邻残差之和，Ā 为奇偶修正后相邻增量的平均，G 表示 Ā 跨两步的变化。CΔ 比较相邻链，C 给出其变化。T 比较中心两侧的端点。

- **oes_r_n**  N = x, Z = y · R(x) = S₂ₙ(x) − [S₂ₙ(x−1)+S₂ₙ(x+1)]/2 · 4 ME
- **oes_ro_n**  N = x, Z = y · Rᴼᴱˢ(x) = (−1)ˣ R(x) = Δ³(x) − Δ³(x−2) · 4 ME
- **oes_k_n**  N = x, Z = y · K(x+½) = R(x) + R(x+1) · 6 ME
- **oes_a_n**  N = x, Z = y · Ā(x+½) = [Rᴼᴱˢ(x)+Rᴼᴱˢ(x+1)]/2 · 6 ME
- **oes_g_n**  N = x, Z = y · G(x) = Ā(x+5/2) − Ā(x+½) · 8 ME
- **oes_cd_n**  N = x, Z = y · CΔ(x,y) = Δ³(x,y) − [Δ³(x,y−1)+Δ³(x,y+1)]/2 · 9 ME
- **oes_c_n**  N = x, Z = y · C(x,y) = CΔ(x,y) − CΔ(x−2,y) · 12 ME
- **oes_t_n**  N = x, Z = y · T(x) = Δ³(x+2) − Δ³(x−2) = Rᴼᴱˢ(x) + Rᴼᴱˢ(x+2) · 6 ME
- **oes_r_p**  Z = x, N = y · R(x) = S₂ₚ(x) − [S₂ₚ(x−1)+S₂ₚ(x+1)]/2 · 4 ME
- **oes_ro_p**  Z = x, N = y · Rᴼᴱˢ(x) = (−1)ˣ R(x) = Δ³(x) − Δ³(x−2) · 4 ME
- **oes_k_p**  Z = x, N = y · K(x+½) = R(x) + R(x+1) · 6 ME
- **oes_a_p**  Z = x, N = y · Ā(x+½) = [Rᴼᴱˢ(x)+Rᴼᴱˢ(x+1)]/2 · 6 ME
- **oes_g_p**  Z = x, N = y · G(x) = Ā(x+5/2) − Ā(x+½) · 8 ME
- **oes_cd_p**  Z = x, N = y · CΔ(x,y) = Δ³(x,y) − [Δ³(x,y−1)+Δ³(x,y+1)]/2 · 9 ME
- **oes_c_p**  Z = x, N = y · C(x,y) = CΔ(x,y) − CΔ(x−2,y) · 12 ME
- **oes_t_p**  Z = x, N = y · T(x) = Δ³(x+2) − Δ³(x−2) = Rᴼᴱˢ(x) + Rᴼᴱˢ(x+2) · 6 ME

## Uncertainties / 不确定度

In filters.csv each row gives ΔZ, ΔN and the mass coefficient before the indicated parity factor. Merge identical inputs before propagation. At fixed anchor the sensitivity to one mass is its signed coefficient. Diagonal σ is the Euclidean norm of weighted errors. The upper bound is the sum of absolute weighted errors. The main chart uses its installed covariance engine when available and treats uncovered inputs as independent. Model uncertainties can be unavailable. The calculator starts in diagonal mode. Enable AMDC covariance to include covered entries. The table retains diagonal errors and bounds. A missing input produces no estimate. The legacy RN and RN_OES still require the cancelled intermediate mass for continuity. The OES group uses four masses.

系数表中的权重需乘以对应锚点奇偶因子，同一质量先合并。独立误差按平方和开根号，上界按绝对值求和。主图使用已加载的协方差，未覆盖的输入按独立处理。计算器默认显示对角误差，可勾选 AMDC 协方差，同时保留对角误差与上界。旧版 RN 保留连续性要求，新版仅需四个质量。

## Reproduce / 复现

From the repository root use Node 22 and Python 3.12. Start a local server with `python -m http.server 8000 -d static` and open /oes/. For browser testing install Playwright and its Chromium build. For the manuscript tests supply the V4_3_full/data directory from the authorized paper archive containing mass_1.mas26 and endpoint.csv. The raw mass file SHA-256 is 475e2b8e092ccb12855a2e0f56e51bbc72af797aaa385f173ad5afb4ec0ebe45.

从仓库根目录执行以下命令。论文验证需提供原始质量表和端点表。网页计算器可直接读取站点随附的数据。

    node oes/check.cjs V4_3_full/data
    python oes/reference.py V4_3_full/data
    node oes/lab.cjs
    python oes/browser.py
    node --test tests/mass_quantity_menu.test.cjs tests/shell_explorer*.test.cjs tests/nuclear_3d_mass_draft_r133.test.cjs

The reference run recovered 2151 four-mass cases, 2141 five-mass comparisons and 60 endpoint rows. Numerical agreement does not independently establish a microscopic interpretation. Browser and deployment status must be checked in the site workflow.
