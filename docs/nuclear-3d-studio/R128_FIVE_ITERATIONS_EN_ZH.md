# R12.8 five-iteration consolidated Studio candidate / 五轮迭代候选版本

## Source and release boundary / 源代码与发布边界

Production baseline: b5e0b0a07674aef75730f9d75d89429bfc69faaf. Preserved, fully CI-passed R12.7 baseline: 6bc03e53ffd1a7587c4f7b8f34d1e306d6fa26e7 (full build/browser run 49056137199; scenario 49056096947; Chromium/WebKit 49056096926). The independently developed true-1D candidate 13e9fe0bf359885f52460b75ce570477f7379320 also passed its own full validation (49056609813). It is preserved; its independent numerical-colour requirement is incorporated into this separate consolidated workspace without overwriting its branch. The candidate builds on the R12.7 colour/legend and R12.6 complete-input branch; no original evaluation files were edited in these five iterations.

| Iteration | Source commit | Scope |
|---|---|---|
| 1 | d5ffdaf55b1b1197b7922fd65b4dccf5a05f8262 | Exact physical 1D cohorts, state/source identity, duplicate protection, gaps, data exports |
| 2 | 2ba152249afae5a1a8119e836ff5f2c3dc97c752 | Dedicated 1D renderer, error bars, integer ticks and independent source/state series |
| 3 | fdb62923f17f8ea702404854269fc47ba344e50f | Independent workspace, inspect exact records, switches and portable settings |
| 4 | da87a73aec3d7b5e94f6d657975b02b97452b2c0 | Data-independent reusable figure formats, exact raw tokens and corrected Excel export |
| 5 | 085dd28a7ed917466d230bb636acd5627780606f | Independent numeric marker colour, classes, colourbar, integrated browser acceptance and previous-regression replay |

## Use / 使用

1. Open Lab → nuclear chart → Nuclear Data 3D Studio, or standalone CoN_PT. Select Source, then Plot workspace → 1D nuclear chains.
2. Select isotope (fixed Z), isotone (fixed N), isobar (fixed A), or N=Z; choose its physical horizontal coordinate and numeric observable. Blank/missing observable is excluded, never replaced by zero. The shared N/Z gate remains active. All explicitly imported states are retained unless a state filter is enabled.
3. Enable source/state series visibility, uncertainties, markers, exact record inspection, and optional connecting lines. Duplicate coordinates within a source/state series remain distinct; no ambiguous segment is drawn. Unknown states are not connected. By default gaps are not bridged; N=Z plotted by A has step 2.
4. Choose an independent numeric marker colour, or use categorical source/state colours. Missing numeric colour is grey; the plotted ordinate is retained. The extrapolated-colour ring is amber; the ordinate's extrapolated marker remains open. Manual physical-unit boundaries, continuous/equal/quantile/zero-centred classes and independent colourbar visibility are supported. Colour scale is defined by the eligible chain cohort, not by which series are visible. With the measured-only gate active, flagged ordinate or active colour data are excluded. Numeric colours use marker fill; source/state line colours and marker outlines still distinguish series.
5. Export full chain CSV, TXT or XLSX; hidden series are exported with explicit visibility. The table contains true physical X and Y, not a fabricated Z axis. Value/uncertainty raw tokens, flags, source, state, reference and colour metadata are retained. The CSV/TXT writer protects formula-like free text while preserving strict signed numeric tokens. Export SVG for editable vector figures; PNG/PDF are raster. Colourbar CSV/SVG can be exported separately.
6. Reusable figure format — keep current data: apply a style recipe, reuse a visual example layout, or save/load a strict format-only TXT. It contains appearance and explicit plot geometry, not dataset, axis columns, filters, manual numeric colour boundaries, units, row identities, custom captions or data. A heatmap recipe explicitly chooses its indicated statistic; a column recipe preserves the current height statistic. Full scientific examples continue loading original example datasets separately. A format from the other workspace must be applied only after switching to that workspace. Normal/portable sessions retain scientific selections and formats; portable files contain the loaded source columns, not necessarily every unselected source column.
7. Switching workspace preserves current 3D settings for the same source. When changing source, a chain observable/colour is preserved only if the column label and unit match; incompatible numeric ranges and colour mapping definitions are reset to avoid applying stale physical thresholds.

中文：进入 Lab 或 CoN_PT 后选择“绘图工作区 → 一维核素链”。支持固定 Z、N、A 与 N=Z 的真实二维坐标表达，纵坐标独立选取物理量，不因无关第三列缺失而排除点。重复测量、核态、来源、零误差与缺失误差均独立保留；默认不跨缺失核坐标连线。一维颜色变量独立于纵坐标，缺失颜色显示灰色，外推颜色采用琥珀色轮廓。可单独显示来源/核态图例、色标、误差棒；隐藏序列不修改科学数据或色标范围。CSV/TXT/XLSX 包含全部当前筛选记录及可见性字段；SVG 为矢量图，PNG/PDF 为栅格图。可保存纯格式 TXT 并应用于不同数据源，模板不替换数据、单位、核态、滤选条件和数值色标边界。切换工作区保留原三维设置；不同数据源仅在列名与单位一致时继承一维物理量或颜色选择。

## Validation / 验证

- Iterations 1–4 individual code replays: 126, 285, 81 and 126 assertions respectively.
- Iteration 5 integrated direct V8 replay of seven regression files: 27 test invocations per pass, 3 passes, 81/81 invocations, 1,734/1,734 assertions. This total includes reruns of earlier tests; it is not additive with the individual iteration counts. UI JavaScript parsed. The final acceptance wrapper adds a fresh-revision manual-colour wait and unambiguous series-checkbox selection; it does not change scientific calculations.
- Built-page Playwright acceptance added for English Lab, Chinese mobile Lab and CoN_PT: four chain families, missing third observable, independent colour, manual classes, source/state visibility, exact raw exports, XLSX ZIP structure, SVG, format-only round trip, portable session and 3D setting preservation. It must run on the pinned candidate before promotion.
- Pre-promotion comparison: 176 of 210 previously tracked canonical shared assets matched each of the three production repository trees. 34 differed, including eight complete evaluated CSV/TXT inputs and the newer renderer/controls/tests. This is a staged-candidate vs production comparison, not a claim that every differing site-specific file is defective. Do not copy raw evaluation state outputs indiscriminately; compare input provenance, generate site-specific builds, verify all pinned shared blobs.
- No production merge, no four-site release, no direct JYU upload is claimed here. The prior JYU package is a separate baseline; a fresh base-URL-aware package must be built and verified after candidate promotion. Browser/device validation and all six languages' runtime acceptance are release gates.
