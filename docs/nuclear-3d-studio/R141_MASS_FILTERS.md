---
title: "Nuclear mass filters — worked physics and reproducibility / 核质量滤波：物理与复现"
lang: en
---

# 1. Physical foundation / 物理基础

Use neutral atomic ground-state masses, not bare nuclear masses unless converted consistently. Define $A=Z+N$, $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$ in keV. The reference constants $ME_H$ and $ME_n$ are the atomic hydrogen and neutron mass excesses. The identity $B=Z ME_H+N ME_n-ME$ holds in this atomic-mass convention (electron binding corrections needed for strictly nuclear binding). $B/A$ is a mean binding energy, not the energy of the last nucleon. Atomic mass $M/u=A+ME/(uc^2)$, with the website's declared $uc^2=931494.10372$ keV (CODATA 2022, as AME2026; AME2020 uses 931494.10242 keV).

使用中性原子基态质量，$A=Z+N$，质量过剩 $ME=(M-Au)c^2$，单位 keV。氢原子和中子的质量过剩分别作为常数。结合能按该原子质量约定计算；严格核结合能需考虑电子结合能。平均结合能不是末端核子的分离能。所有相邻核必须是相同评价版本与明确核态。

# 2. First differences / 一阶差分

| Quantity | Equation | Interpretation / 物理含义 |
|---|---|---|
| $S_n$ | $ME(Z,N-1)+ME_n-ME(Z,N)$ | Remove one neutron / 单中子分离能 |
| $S_{2n}$ | $ME(Z,N-2)+2ME_n-ME(Z,N)$ | Remove two neutrons / 双中子分离能 |
| $S_p$ | $ME(Z-1,N)+ME_H-ME(Z,N)$ | Remove one proton / 单质子分离能 |
| $S_{2p}$ | $ME(Z-2,N)+2ME_H-ME(Z,N)$ | Remove two protons / 双质子分离能 |

Derivation: removing one neutron leaves $(Z,N-1)$ and a neutron. Subtract initial mass-energy from final mass-energy. The $Au$ terms cancel. Positive separation energy means the system costs energy to emit that particle from the ground state. Negative values indicate energetic allowance, not a measured branching ratio. A two-neutron difference averages away some odd-even behaviour, making shell changes easier to inspect.

推导：反应前后质量能量守恒，扣除共同的 $Au$ 项。正分离能表示移除核子需能量，负分离能仅表示能量允许，不等于观测到某衰变。双核子分离能可减弱部分奇偶交错。

# 3. Decay and reaction Q values / 衰变及反应能

For any balanced reaction, $Q=(\sum M_i-\sum M_f)c^2$. The following use atomic masses with the appropriate electron bookkeeping; isomeric and excited states change the threshold by their excitation energies. For positron emission subtract $2m_ec^2$ per positron from the same atomic EC mass difference. EC energy allowance is not the shell-specific neutrino line. For emitted alpha particles, use the neutral helium-4 mass excess.

反应能为初态总质量能减末态总质量能。原子质量约定下每个正电子需额外扣除两个电子静质量能。电子俘获总能量不等于特定电子壳层的中微子能量；异能态和激发态必须单独计算。以下 $m_e c^2$ 与各质量过剩均用 keV。

| Quantity | Equation (ME notation, center $M=ME(Z,N)$) | Meaning / 含义 |
|---|---|---|
| $Q_{\beta^-}$ | $M-ME(Z+1,N-1)$ | Beta minus / β负 |
| $Q_{EC}$ | $M-ME(Z-1,N+1)$ | Electron capture / 电子俘获 |
| $Q_{\beta^+}$ | $Q_{EC}-2m_ec^2$ | Positron threshold / β正阈值 |
| $Q_\alpha$ | $M-ME(Z-2,N-2)-ME_{^4He}$ | Alpha decay / α衰变 |
| $Q_{2\beta^-}$ | $M-ME(Z+2,N-2)$ | Double beta minus / 双β负 |
| $Q_{2EC}$ | $M-ME(Z-2,N+2)$ | Double capture / 双电子俘获 |
| $Q_{EC\beta^+}$ | $Q_{2EC}-2m_ec^2$ | Mixed capture/positron / 混合 |
| $Q_{2\beta^+}$ | $Q_{2EC}-4m_ec^2$ | Double positron / 双β正 |
| $Q_{4\beta^-}$ | $M-ME(Z+4,N-4)$ | Four beta minus energy allowance / 四β负能量 |
| $Q_{ECp}$ | $M-ME(Z-2,N+1)-ME_H$ | EC-delayed proton / 延迟质子 |
| $Q_{\beta^-n}$ | $M-ME(Z+1,N-2)-ME_n$ | Beta-delayed neutron / 延迟中子 |
| $Q_{d,\alpha}$ | $M+ME_{^2H}-ME(Z-1,N-1)-ME_{^4He}$ | Deuteron-induced alpha / 氘诱发α |
| $Q_{p,\alpha}$ | $M+ME_H-ME(Z-1,N-2)-ME_{^4He}$ | Proton-induced alpha / 质子诱发α |
| $Q_{n,\alpha}$ | $M+ME_n-ME(Z-2,N-1)-ME_{^4He}$ | Neutron-induced alpha / 中子诱发α |

These are energy balances, not rates, spectra, or confirmation of a decay branch. For example $Q_{\beta^-n}=Q_{\beta^-}-S_n$ of the immediate daughter: the daughter mass cancels. Avoid direct subtraction of published derived Q uncertainties as if independent.

# 4. Shell gaps, pairing and proton-neutron interactions / 壳隙、配对、质子中子关联

A change in separation energies measures a discrete derivative along the chart. Positive $\delta_{2n}=S_{2n}(Z,N)-S_{2n}(Z,N+2)=ME(Z,N-2)-2ME(Z,N)+ME(Z,N+2)$ can be enhanced at a closed shell, but deformation and other correlations also contribute. Proton analogue exchanges Z and N. Pairing indicators have sign conventions; no absolute-value clamp. For coordinate $x=N$ or $Z$, with all other coordinate fixed:

$$\Delta^{(3)}(x)=\frac{(-1)^x}{2}[ME(x-1)-2ME(x)+ME(x+1)].$$

$$\Delta^{(5)}(x)=\frac{(-1)^x}{8}[-ME(x-2)+4ME(x-1)-6ME(x)+4ME(x+1)-ME(x+2)].$$

These mass-excess signs correspond to the existing engine; changing from ME to B reverses the signed differences. Odd-even variations reflect pairing plus other smooth and nonsmooth contributions; five-point combinations remove more low-order smooth terms at the price of larger neighborhoods and noise.

壳隙为分离能差，闭壳附近可能增强，但不能排除形变等效应。三点与五点奇偶指标按质量过剩而非结合能符号定义。五点公式抑制更高阶平滑背景，同时要求更多连续质量数据。

For $\delta V_{pn}$ let $d_Z=2$ if Z is even, else 1; $d_N=2$ if N is even, else 1. Then

$$\delta V_{pn}=\frac{B(Z,N)-B(Z-d_Z,N)-B(Z,N-d_N)+B(Z-d_Z,N-d_N)}{d_Zd_N}.$$

This mixed binding-energy difference is parity dependent (factor 1/4, 1/2 or 1) and not a direct microscopic interaction matrix element. Wigner diagnostic in the website: $W=\delta V_{pn}(Z,N)-[\delta V_{pn}(Z,N-2)+\delta V_{pn}(Z,N+2)]/2$. This subtracts neighboring mixed differences; enhancement near N=Z is a diagnostic rather than proof of a specific mechanism.

$\delta V_{pn}$ 为结合能混合差分，根据 Z、N 奇偶采用不同步长与因子；Wigner 差分减去邻核背景。不等同于单独测量的微观相互作用。

# 5. All extended finite differences / 扩展滤波

| Engine key | Equation | Purpose / 含义 |
|---|---|---|
| D1nS1n | $S_n(Z,N)-S_n(Z,N+1)$ | One-step neutron slope with chosen sign / 单中子能差 |
| D1pS1p | $S_p(Z,N)-S_p(Z+1,N)$ | One-step proton slope / 单质子能差 |
| D1nS2n | $S_{2n}(Z,N+1)-S_{2n}(Z,N)$ | Adjacent two-neutron slope / 双中子能差 |
| D1pS2p | $S_{2p}(Z+1,N)-S_{2p}(Z,N)$ | Adjacent two-proton slope / 双质子能差 |
| D2pS2n | $[S_{2n}(Z,N)-S_{2n}(Z-2,N)]/4$ | Mixed two-step difference / 混合双步差 |
| D1pS1n | $S_n(Z,N)-S_n(Z-1,N)$ | Cross-coordinate difference / 交叉差 |
| D1pS2n | $[S_{2n}(Z,N)-S_{2n}(Z-1,N)]/2$ | Mixed step 1×2 / 混合差 |
| D2pS1n | $[S_n(Z,N)-S_n(Z-2,N)]/2$ | Mixed step 2×1 / 混合差 |
| Gplus | $\delta_{2n}(Z,N)-\delta_{2n}(Z,N+2)$ | Third difference / 三阶差 |
| Gsym | $[2\delta_{2n}(Z,N)-\delta_{2n}(Z,N-2)-\delta_{2n}(Z,N+2)]/2$ | Symmetric fourth difference / 对称四阶差 |
| RN | $S_{2n}(Z,N)-[S_{2n}(Z,N-1)+S_{2n}(Z,N+1)]/2$ | Local curvature / 局域曲率 |
| RN_OES | $(-1)^N R_N$ | Parity-folded signed curvature / 奇偶交错 |

Each row is a discrete stencil, not a fit. The lower-order affine contributions cancel in the corresponding finite differences, but shell and correlation effects may overlap. The sign of D1nS2n is reversed relative to the shell-gap convention; do not silently take absolute values. The previous 40 static examples plus the two live R(N) quantities form the current mass-filter family.

# 6. R(N) and OES worked example / 中子局域曲率实例

Write $m_j=ME(Z,N+j)$. Substituting $S_{2n}(Z,N+j)=m_{j-2}-m_j+2ME_n$ yields

$$R_N=m_{-2}-m_0-\tfrac12(m_{-3}-m_{-1})-\tfrac12(m_{-1}-m_{+1})=-\tfrac12m_{-3}+m_{-2}-m_0+\tfrac12m_{+1}.$$

The $N-1$ mass cancels both in value and variance; the engine still requires it as a continuity check. All five neighboring mass positions must exist. Example synthetic ME values $(m_{-3},m_{-2},m_{-1},m_0,m_{+1})=(-100,-103,-105,-108,-109)$ keV give $50-103+108-54.5=0.5$ keV. If each independent input has 0.1 keV uncertainty, the diagonal $\sigma_R=0.1\sqrt{0.25+1+1+0.25}=0.1581$ keV. For odd N, OES gives −0.5 keV; even N gives +0.5 keV. Standard uncertainty is unchanged by the sign.

Five contiguous masses are checked, but only four enter the coefficients $(-1/2,1,-1,1/2)$. The example is illustrative, not measured. The saved AME2026-derived figures use the compact unrounded mass data and explicitly diagonal approximations because the full covariance binary was not available to the offline run. The website's live AME R(N) calculation remains covariance aware and its uncertainty may differ. Do not substitute offline diagonal errors for the evaluated covariance.

将双中子分离能代入，$N-1$ 项严格抵消，仍检查连续性。五个相邻质量位置均需存在，四项系数进入误差传播。上述合成算例 $R_N=0.5$ keV，独立误差为 0.1581 keV；奇数 N 后乘 −1，误差不变。离线图使用 AME2026 未舍入紧凑质量表，明确标注对角误差近似；网页实时 AMDC 协方差计算保持不变。

# 7. Uncertainty, validation and source hierarchy / 误差与验证

For $f=c_0+\sum c_i m_i$, calculate $\sigma_f^2=\mathbf c^T C\mathbf c$. Combine repeated primitive masses before propagation. If covered covariance is unavailable, the diagonal assumption is an approximation, not an official uncertainty. Missing mass or required continuity point means no output; absent uncertainty remains blank. Extrapolation flags (#) remain attached to contributing values and uncertainty estimates separately. Published evaluated reaction energies take precedence over reconstructing uncertainties from rounded masses. Compare only matching evaluation, state, unit and sign. Do not infer independence between a published input and an AME entry that may use it.

所有推导使用同一评价及核态、物理量单位、质量过剩符号约定。先合并重复原始质量，再用完整协方差传播；缺失协方差只可标注对角近似。缺失值不补零。原始值与误差的 # 标志分开保存；已发表评价的反应能误差不应用舍入质量的简单平方和替代。

# 8. Sources and traceability / 来源

- Pinned website source (personal): release e91bc8d (source snapshot); see static/js/mass-surface.js, physics.js, nuclear-studio-workspace.js and chart UI.
- Compact AME2026 source metadata cites Huang et al., Chinese Physics C 50, 120002 and 120003 (2026), DOI 10.1088/1674-1137/aebcec and 10.1088/1674-1137/aebceb. Metadata retained with exact dataset. Source attribution is from the repository, not a new independent literature review.
- Existing website links: Ayet San Andrés et al. (2019), DOI 10.1103/PhysRevC.99.064313; erratum DOI 10.1103/PhysRevC.107.029901; Cakirli et al. (2005), DOI 10.1103/PhysRevLett.94.092501.


# 9. Try and save / 实际示例

1. CoN: select the element box or dropdown, set the quantity R(N) or OES, inspect the chain and export data.
2. Studio: use the **live AME** R(N) buttons for covariance-aware results, or Scientific examples → 132Sn saved offline example (diagonal σ). Choose the isotope chain with Z=50; keep both even and odd N. Click Load scientific example + settings.
3. Save plot CSV/TXT/XLSX and the portable session; export SVG/PDF/PNG. Reload to check selected identity, quantities, units, range and closure policy. The full source table has a different scope from the plotted cohort.
4. Saved offline input tables (151 records each): [R(N) CSV](../nudat3/Tutorial_RN_diagonal.csv), [R(N) TXT](../nudat3/Tutorial_RN_diagonal.txt), [OES CSV](../nudat3/Tutorial_RN_OES_diagonal.csv), [OES TXT](../nudat3/Tutorial_RN_OES_diagonal.txt). No mass adoption. Compare values, not diagonal errors against full covariance errors.

先选元素、评价与量；实时 AME 按钮计算协方差误差，离线示例仅对角近似。固定 Z=50，保留奇偶 N。保存绘图表、可移植会话和图形，再载入并校验。
