# OES manuscript examples and liquid-drop laboratory / OES 论文示例与液滴拟合实验室
Date: 2026-12-18 (Helsinki). Source baseline: website commit 90a1680c3c5e47d1f361adf4aa11cc36a4512302.

## English
- The shared mass-surface module defines 64 named live AME2026 starting configurations: six regional chain families × five quantities, all 16 OES map quantities, closure endpoints, odd-proton contrasts, the Ba/Pt/Au regions, three candidate nuclei, and parity/transverse views. The chart and Studio use the same IDs. The standalone calculator offers the OES subset.
- Open the chart and expand Manuscript examples. Choose a recipe and Chain, 2D map or 3D scatter. For a global map the chain action uses the anchor chain rather than hundreds of chains. The conventional chart chain shows contiguous chain windows; the Studio uses the specified even-Z chains in the Ca/Ti/Cr, Zr/Mo/Ru and Sm/Gd/Dy examples. These are exploratory live views, not exact manuscript aggregate/model panels. Filter # inputs and keep missing data undefined. Disable a conflicting shared N/Z gate explicitly before applying.
- Thirteen original figure families are accessible in the separate pinned Literature-version atlas, including synthetic tests, closure/parity statistics, model comparison, measurement substitutions, the edition screen and covariance figures. The gallery deliberately distinguishes static reproduction from live recipes and links original PDF figures.
- The standalone OES term-table heading is now “Weighted contribution (keV)” / “加权贡献（keV）”; it still contains the mathematically necessary signed weighted mass term. Numerical stencils and covariance calculations are unchanged.
- LD5/LD9 laboratory: refit on the unrounded AME2026 non-extrapolated ground-state masses, minimum N,Z defaults to 8. Separate OLS for 5 and 9 coefficients with fixed p5=0.5 and editable p9=0.365. Design columns are normalized and a twice-orthogonalized QR factorization avoids normal equations. Binding and signed mass residuals differ in sign. Interactive same-scale 2D residual maps, rotatable 3D point landscape, signed term contributions for 132Sn/208Pb/56Ni, chain-filter residuals, parity RMS, CSV/TXT exports.
- Default validation: 2592 nuclei, RMS LD5=3.1782593062015576 MeV, LD9=2.4456972703055717 MeV; LD9 B(132Sn)=1091.9092393708308 MeV at p=0.365. Full paper uses a 2020 blocked selection and chain bootstrap; the browser is a fixed-exponent exploratory 2026 refit, not a held-out test or bootstrap/covariance reproduction. Uncertainty on fitted parameters is not invented.
- Numerical and source tests: node --test tests/oes_manuscript_ld.test.cjs tests/mass_quantity_menu.test.cjs tests/oes_v43.test.cjs tests/additional_mass_filters.test.cjs. 15 passing; existing covariance suite independently checked 30146 clean OES stencils. Local Chromium executable was missing, so browser acceptance of the changed version is still outstanding. The pre-change live public lab had 16 OES filters, JYU CoN/PT had 0, and the JYU standalone calculator had 16. JYU requires its own separate deployment; a GitHub commit does not update the university server.

## 中文
- 共享模块新增 64 个可编辑 AME2026 绘图初始设置。六个核区与五种物理量、全部 16 个 OES 核素图、跨壳端点、奇数质子对比量、Ba/Pt/Au 区域、三个候选核素及奇偶/跨链研究。核素图、链图、二维图、三维工作台使用同一编号。
- 在“论文绘图示例”选择并应用，核对实际数据点数、外推标记、协方差设置及数据来源。若已启用共享 N/Z 过滤，请先关闭。近期测量例仅展示当前评价值，不自动把新测量当作评价值。
- 独立图集保留 Literature 版本的 13 组原始论文图及 PDF 链接。合成质量面、闭壳/奇偶统计、模型比较、质量替换、版本筛选与协方差统计为静态论文图，不冒充实时重算。
- 独立 OES 计算器表头将 w × ME 改为“加权贡献（keV）”，保留正确的带符号加权数值；没有更改科学质量组合或误差传播。
- 液滴拟合页可重新执行等权最小二乘拟合，比较参数、核素各项结合能贡献、同尺度二维残差图、三维散点图、同位素/同中子素链局域残差及奇偶分类 RMS，可保存 CSV/TXT。默认 2592 个非外推 AME2026 基态；LD5 RMS 3.178259 MeV，LD9 RMS 2.445697 MeV。浏览器未执行论文整链自助法或 AMDC 协方差全覆盖统计，不应将训练误差当作独立预测结果。
- GitHub Pages 与 JYU 两处发布独立。源代码单元测试 15 项通过；改版后浏览器验收需继续，JYU 尚需部署。


- OES49.1: enabled regional 2D/3D range flags and chain-window flag explicitly, reset axis scales to linear, and translated manuscript preset error messages; added a source-level regression test. / 已明确启用区域二维/三维与链图范围、复位线性坐标及中文错误提示，并增加回归测试。

- CI diagnostic follow-up: the extracted chart fixture now supplies the actual production language variable; retained four diagnostic assertions and added English/Chinese pairing-label assertions. Six diagnostic tests passed locally, bringing the two locally run groups to 21 tests. The comprehensive publication workflow must still pass before the public build is accepted. / 全量 CI 的核素图诊断测试补充实际运行所需的语言上下文，保留原诊断断言并增加中英文配对标签测试。六项诊断测试通过，两组本地测试合计 21 项，仍需完整发布流程验收。
