# Lithium halo example — source data, settings and reproduction / 锂同位素晕核示例

## English

The original broad H–O S2n landscape is preserved as li11_halo_region. The improved default li11_halo uses two stacked isotope panels, not a crowded 3D projection of a single isotope chain. The third preset li11_charge_radius shows the charge-radius chain alone. Both select the actual isotope range A=6–11, Z=3, all parities, XZ scatter, marginal Z error bars, 11Li highlight and no automatic point connection. Common cohort is OFF for the two-panel plot: six S2n points and five radii. 10Li is neutron-unbound (AME2026 Sn=-26.40(12.72) keV) and has no radius datum. Missing values are not zero and are not interpolated.

Source data: [CSV](../../static/data/examples/nudat3/Li6_11_AMe2026_halo_charge_radii.csv) and [TXT](../../static/data/examples/nudat3/Li6_11_AMe2026_halo_charge_radii.txt) join the existing AME2026 S2n and Sn source tables and the five ground-state charge radii in the saved LiveChart snapshot. Source blob pins: S2n a1ae28a609be6f2b59e8b58510027bd94ad71adb; Sn 2ced3a60f6b39bec3ee796f725394c1d1afd243f; radii 92a0f2ae64c0b400855eecb0a114633d6c6a1621. The radii match [Nörtershäuser et al., Phys. Rev. C 84, 024307 (2011), Table II](https://doi.org/10.1103/PhysRevC.84.024307), with the 6Li electron-scattering reference 2.589(39) fm. See also [Sánchez et al., PRL 96, 033002 (2006)](https://doi.org/10.1103/PhysRevLett.96.033002), the original laser spectroscopy, which used a different absolute-radius calibration. Do not mix the two absolute reference conventions. [A 2026 ETH thesis](https://www.research-collection.ethz.ch/items/654eabe1-c24b-47c5-bc73-f604bb23f16f) reports newer stable-isotope anchor values; an optional reanchoring would require a separately documented isotope-shift/covariance calculation and is not included in the 2011 series.

## Use and edit

1. Lab → Chart of nuclides → Nuclear 3D Studio → Scientific example → 11Li halo: S2n and charge-radius chains. Two panels display distinct observables with independent units and uncertainties.
2. Main axes A / Z / value (S2n), XZ projection. Extra1 = RMS charge radius [fm]. All parities; A=6–11, Z=3; common cohort off. Set main Z limits 0–1000 keV for the weak-binding zoom, or use an ordinary logarithm for positive S2n. Extra panel retains its independent cohort. To plot Sn choose S_n [keV]; signed linear axis keeps negative 10Li visible. Turn multi off to inspect a single quantity.
3. For a meaningful 3D correlation, clear X/Y/Z numeric ranges, select X=A, Y=value (S2n), Z=RMS charge radius [fm], choose 3D scatter, disable multi. Five complete pairs only, no interpolation. The general numeric column selectors also allow uncertainties or published Delta r2 vs 6Li [fm²].
4. Change highlight list (11Li or 9Li,11Li); add/remove selected highlights or hide selected labels; value/σ, ticks, caption, colour bar, font and projection labels can be independently changed. Blank custom caption restores auto title. The 2D scatter labels now name the actual selected Z observable rather than the hidden coordinate. Word-aware title wrapping, consistent unit captions and thinner text halos avoid common deformation. Resize or reduce label density if crowded.
5. Copy current input to editor, modify a local row or paste a custom CSV/TXT, apply, save input CSV/TXT and Save portable session. Original evaluated files are unchanged. A future new mass belongs in the separate AME-only mass-input calculator; radius and S2n are not atomic masses.

## Physics and uncertainty

For neutral atomic masses, S2n(Z,N)=ME(Z,N−2)+2 ME(n)−ME(Z,N), with AME2026 published reaction uncertainty preferred. 9Li→11Li: S2n decreases from 6094.84(19) to 369.28(64) keV, factor 16.50; charge radius increases from 2.245(46) to 2.482(43) fm (central increase 0.237 fm, 10.56%). Absolute radii share a common reference uncertainty; do not calculate the uncertainty of their difference using independent marginals. The table also includes the published mean-square radius changes relative to 6Li and uncertainties from the same Table II. The 6Li relative zero is a reference identity, not an independent measurement. The charge radius is not the matter radius; weak binding alone is not a halo measurement. No microscopic model, absolute-radius reanchoring or matter radius inferred.

## Validation

Three numerical replays of CSV/TXT: 60 two-panel render/geometry checks across widths 300/320/390/850/1440, six S2n and five radius points, all corresponding marginal error bars, correct highlighted values, non-overlapping computed text boxes, no duplicate units, no data mutation. The exact source joins are tested separately. The renderer uses equal aspect scaling for glyphs; full browser acceptance remains distinct. New browser matrix captures both Chromium and WebKit at four widths and three iterations; actual font-metric diagnostics and screenshots are recorded. No journal approval or live deployment claimed before the gates pass.

## 中文

保留原氢至氧区域 S₂ₙ 实例（li11_halo_region），默认 li11_halo 改为两个上下排列的锂同位素链图，另增电荷半径单图 li11_charge_radius。A=6–11、Z=3、全部奇偶、XZ 散点、Z 误差棒；关闭共同数据集及自动连线。6 个 S₂ₙ 点、5 个电荷半径点；10Li 的 Sn=-26.40(12.72) keV，中子不束缚，半径无数据，不能填零或插值。

源表见上述 CSV/TXT。S₂ₙ 和 Sn 为 AME2026 原始评价值及边际误差；电荷半径与 PRC 84, 024307 (2011) 表 II 一致，6Li 参考半径 2.589(39) fm。2006 原始激光谱论文采用不同绝对参考值，不混合；2026 ETH 学位论文新参考值需独立重新定标，当前保留统一 2011 序列。

操作：选择科学实例；X=A、Y=Z、Z=value(S₂ₙ)，附加图选 RMS charge radius [fm]。主图 Z 范围设 0–1000 keV 放大弱束缚区域；选 Sn 显示负值；三维相关图先清除筛选范围，再设 X=A、Y=S₂ₙ、Z=电荷半径、三维散点且关闭多图，仅五个完整点。可选择误差列与文献相对 6Li 的均方半径差。添加/删除高亮、隐藏/恢复标签，独立设置刻度、数值/误差、附注、字体与色标。复制输入表、局部编辑、应用，保存 CSV/TXT 和可移植会话；原始评价数据不改变。新质量使用独立 AME-only 重算，不得以 S₂ₙ 或半径作为原子质量。

9Li→11Li：S₂ₙ 从 6094.84(19) 降至 369.28(64) keV，约 16.50 倍；电荷半径 2.245(46) 增至 2.482(43) fm，中心差 0.237 fm。共享参考误差，不能简单独立传播差值误差；电荷半径不等于物质半径。三轮 CSV/TXT、五种宽度共 60 次双图数值/几何检查；真实 Chromium/WebKit 截图及完整网站发布须单独验证。
