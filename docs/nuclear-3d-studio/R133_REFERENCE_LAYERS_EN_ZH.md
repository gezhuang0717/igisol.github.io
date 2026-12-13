# R13.3 candidate — independent reference layers / 独立参考图层

Base: R13.2, 2026-12-13. Reference layers are display-only and default off. Select a primary dataset, open Reference curves / surfaces, then check AME, NUBASE or the available theory models. Choose a colour, opacity and geometry independently. For a generic untyped value column, explicitly select the physical quantity; declared quantities take precedence. Imported mixed quantities are not mapped. Only equal physical quantities and compatible units are aligned. Source files are immutable. Primary count, colour mapping, data and histogram bins are unchanged. Reference rows have separate CSV/TXT/XLSX exports. Saved settings retain reference selections. AME/NUBASE use the currently selected evaluation edition. Aggregate histograms and heatmaps intentionally omit reference geometry; use scatter, lines, surface or wireframe instead. Reference error bars and combined covariance are not inferred. This is a review candidate; browser and deployment gates are still required.

中文：选择主数据集后，在参考曲线／曲面区域独立勾选 AME、NUBASE 或已提供的理论模型。每层可独立调整颜色、透明度和几何类型。仅在物理量一致且单位兼容时显示参考数据；通用 value 列若无声明须手动指定物理量，混合物理量不能自动匹配。原评价、原始实验数据、统计分箱及主数据色标不改变。参考记录单独导出 CSV/TXT/XLSX。当前版本不叠加统计直方图和热图；可切换散点、曲线、曲面或线框。待真实浏览器和部署验收后方可上线。

## Follow-up validation and mass entry / 后续验证与质量输入

The manual mass-row editor accepts Z, N, neutral atomic mass or mass excess, value, standard uncertainty, input kind and reference. It validates against existing evaluated ground-state identities, retains a private draft and requires explicit Recalculate. XLSX mass input is accepted when exactly one compatible visible sheet exists; CSV/TXT remain available. Reference selection and styles are saved independently, and hydration of AME reactions refreshes checked evaluated layers. A built-site browser acceptance checks actual checkboxes, grey AME and FRDM2012 geometry, separate CSV exports and private mass-row entry. Aggregate histograms and heatmaps continue to omit reference geometry intentionally.

中文：可逐行添加或编辑质量草稿，支持 Z、N、质量过剩或原子质量、数值、不确定度及文献。仅匹配现有评价基态，重算才应用；支持 CSV/TXT/XLSX（唯一兼容工作表）。已选参考层随 AME 反应能表加载更新。浏览器测试检查真实控件、灰色 AME、FRDM2012、独立数据导出及质量草稿输入。
