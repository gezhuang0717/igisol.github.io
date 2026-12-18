# CoN_PT | OES V4.3 · R145–R155

Open **Chart → Colour → OES · V4.3** or **Chain → Quantity**. The formula below the selector also works on touch devices. The OES link opens the AME2026 calculator. Compare the same quantity with model surfaces in the chart, or select a shell and quantity in Studio. In a historical chart the separate calculator still uses AME2026.

**核素图 → 颜色 → OES · V4.3** 或 **链图 → 物理量**。选择后可见公式。独立计算器固定使用 AME2026。模型比较使用主图。整数格表示计算锚点，K 和 Ā 位于半整数位置。颜色和高度表示所选量，不能仅凭符号判定壳闭合或配对机制。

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

In filters.csv each row gives ΔZ, ΔN and the mass coefficient before the indicated parity factor. Merge identical inputs before propagation. At fixed anchor the sensitivity to one mass is its signed coefficient. Diagonal σ is the Euclidean norm of weighted errors. The upper bound is the sum of absolute weighted errors. The main chart uses its installed covariance engine when available and treats uncovered inputs as independent. Model uncertainties can be unavailable. The calculator shows diagonal and bound only. A missing input produces no estimate. The legacy RN and RN_OES still require the cancelled intermediate mass for continuity. The OES group uses four masses.

系数表中的权重需乘以对应锚点奇偶因子，同一质量先合并。独立误差按平方和开根号，上界按绝对值求和。主图使用已加载的协方差，未覆盖的输入按独立处理。计算器仅显示对角误差及上界。旧版 RN 保留连续性要求，新版仅需四个质量。

## Reproduce / 复现

From the repository root use Node 22 and Python 3.12. Start a local server with `python -m http.server 8000 -d static` and open /oes/. For browser testing install Playwright and its Chromium build. For the manuscript tests supply the V4_3_full/data directory from the authorized paper archive containing mass_1.mas26 and endpoint.csv. The raw mass file SHA-256 is 475e2b8e092ccb12855a2e0f56e51bbc72af797aaa385f173ad5afb4ec0ebe45.

从仓库根目录执行以下命令。论文验证需提供原始质量表和端点表。网页计算器可直接读取站点随附的数据。

    node oes/check.cjs V4_3_full/data
    python oes/reference.py V4_3_full/data
    node oes/lab.cjs
    python oes/browser.py
    node --test tests/mass_quantity_menu.test.cjs tests/shell_explorer*.test.cjs tests/nuclear_3d_mass_draft_r133.test.cjs

The reference run recovered 2151 four-mass cases, 2141 five-mass comparisons and 60 endpoint rows. Numerical agreement does not independently establish a microscopic interpretation. Browser and deployment status must be checked in the site workflow.
