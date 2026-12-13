# R13.0 — scientific 1D / X–Y workspace

## English

The general scientific 1D workspace is a true two-coordinate plot, not a 3D projection. Select **Workspace → 1D → General X–Y** and independently select the X column and the Y observable. Neither a Z column nor nuclear coordinates are required. Linear, logarithmic and symmetric-log scales are independent on X and Y. Horizontal and vertical uncertainty bars use their respective input uncertainties; missing uncertainty remains missing and zero remains zero. Raw values and extrapolation flags are preserved. General X limits are separate from physical nuclear-chain coordinate limits, preventing a prior N or Z range from silently restricting arbitrary data. Changing an observable clears its incompatible numerical gates.

The isotope, isotone, isobar and N=Z modes remain available. Optional marker colour is independent of the two axes and a missing colour value does not remove a valid X–Y point. Connecting points in ascending X order is opt-in; duplicate X coordinates are not connected across ambiguities. Figure-only templates do not alter the selected columns or physical gates. Portable sessions retain both selected columns, scales and independent gates. CSV/TXT/XLSX exports include X values, units, uncertainties, flags and original tokens alongside the Y quantity/value fields; no artificial Z column is introduced. SVG/PNG/PDF retain the existing export paths.

## 中文

通用一维科学绘图采用真正的二维 X–Y 坐标，而非三维投影。选择 **工作区 → 一维 → 通用 X–Y**，独立选择 X 数据列和 Y 物理量，无需 Z 列，也无需核素 N、Z 标识。X 和 Y 分别支持线性、对数、对称对数坐标以及各自的不确定度误差棒；缺失不确定度与零不确定度严格区分，保留原始数值字符串和外推标记。通用 X 物理量范围独立于核素链坐标范围，更换物理量时清除不兼容的数值限制。

保留同位素链、同中子素链、同量异位素链及 N=Z 模式。颜色是可选的独立编码，不作为必需的第三坐标。按 X 排序连线默认关闭，避免重复坐标的错误连线。图形模板不修改数据选择及物理筛选条件；会话可保存两轴配置。CSV/TXT/XLSX 导出包含两轴数据、不确定度、单位和原始标记，不引入虚构 Z 数据；保留 SVG/PNG/PDF 导出。

## Validation / 验证

- Three direct JavaScript regression replay passes: 102 test invocations, 3126 assertions, zero failures. UI source syntax parsed.
- Browser tests extended for arbitrary two-column plots, uncertainty/export, scale independence and session restore. Production browser qualification is a separate CI gate, not claimed by the direct replay.
- Nuclear data files and existing 3D plotting features are not intentionally changed by this increment.
