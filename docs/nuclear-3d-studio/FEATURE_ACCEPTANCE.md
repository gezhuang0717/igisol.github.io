# Nuclear Data Studio: coverage and release acceptance
Date: 2026-12-12. Candidate source branch; do not infer production deployment from this file.

## Scientific conventions
- Full precision and visible ± uncertainty are defaults. Parentheses, hiding numerical uncertainties and graphical error bars are separate.
- Native quantities come from existing edition-locked chart/mass surfaces, not a second nuclear evaluator.
- AME published reaction table uncertainties are retained where available. Other stencils use existing diagonal primitive covariance with shared terms combined. Full mass covariance matrices are not loaded; cross-evaluation/model significance is not inferred.
- NNDC snapshots remain distinct from AME. Comparison columns are added for mapped ground-state observables only, with explicit unit conversion, unique Z/N/A matching, and ambiguous state/duplicate exclusion.
- The model uncertainty is unknown when not supplied. Extrapolation, unknown uncertainty, and missing values are distinct.
- Weighted mean uses positive finite explicit weights, no automatic inverse-variance or aggregate uncertainty. The bin counts and valid-weight counts are separate.
- No missing lattice cells are interpolated. The path/drip overlays are from existing reference paths and sign-change boundaries, not new astrophysical network calculations.

## Priority matrix (source implementation; browser CI is a separate gate)
| Priority | Feature | Coverage / caveat |
|---|---|---|
| P0 | Cross-site synchronization guard | Pinned shared file manifest and regression gate; site-specific content is intentionally excluded. |
| P0 | Availability | Edition/source, full precision, loading/error/empty states, missing σ, extrapolated values and exclusions; independent reference failure noted. |
| P0 | Resets | Studio camera, style, filters and local data; original chart, chain, filters and My Data independently. |
| P1 | Global figure settings | Shared numeric notation, markers, palette, font, line width, opacity, axes/grid, legend, graphical uncertainty and selected label. |
| P1 | Multi-observable panels | Main + 3 Z observables, shared X/Y and optional common complete-record cohort. |
| P1 | Evaluations | Active AME edition, historical central mass-difference observables, existing archive, NuDat mapped reference comparisons. Not a complete all-observable covariance join. |
| P1 | Measurement influence explorer | Existing NSR/DOI/state-specific partitioned reference dataset and reviewed pilot; complete published influence coverage remains partial. |
| P1 | Uncertainty analysis | Absolute mass σ, relative atomic mass σ/M, uncertainty columns and flags; shared primitive cancellation where implemented; no full covariance. |
| P1 | Experimental comparison | Existing JYFLTRAP example catalogue, loaded inputs, My Data and original chain/residual sources. Transcriptions retain original provenance. |
| P1 | Scientific exports | TXT/TSV, CSV, XLSX, PNG, vector SVG, raster PDF; separate bin CSV. Active panel selected explicitly. |
| P2 | Nuclear-structure overlays | Magic Z/N and isomer markers; charge radius, deformation, moments and E(2+) available through supported source columns; source-specific limitations apply. |
| P2 | Astrophysical overlays | Existing r/rp reference paths and Sₙ/S₂ₙ/Sₚ/S₂ₚ boundaries. |
| P2 | Saved sessions | TXT settings, axis choices, source, ranges, camera, styles, active panel and applied local data; external source must still be available. Exact individual point selection not yet persisted. |
| P2 | Figure templates | Four raster/style presets; SVG is vector. Not a claim of exact compliance with any journal's typography or physical PDF dimensions. |

## Three verification gates
1. Numeric and source: node --test tests/nuclear_3d*.test.cjs ; preserve native data hashes.
2. Actual browser: python tests/nuclear_3d_browser.py --built public --base-url SITE_BASE ; three desktop/mobile/mirror cases, each three display-format cycles and actual download checks.
3. Production: same browser script with --live plus the existing CI deployment and JYU manifest/HTTPS verification. A GitHub package does not update the JYU server.

## 中文说明
默认完整精度与 ± 表示。括号表示、误差数值显示与误差条分别设置。工作台支持十种绘图样式、四种视图、独立轴变量与筛选、最多四个物理量面板、正权重加权平均、TXT/CSV/XLSX/PNG/SVG/PDF 导出及 TXT 会话恢复。NuDat 与 AME 仅按明确的基态坐标及物理量单位关联，保留来源、缺失值、外推标记与不确定度依据。未知跨源协方差不能用于推断显著性。原有参考文献及质量影响数据保持不变，但全面影响系数覆盖及完整质量协方差仍未实现。JYU 需真实服务器安装并验证。

## R3 initialization recovery
The R2 build passed 116 Python and 368 JavaScript tests and the existing scientific browser suite, but the first Studio browser initialization timed out (Actions run 48973408654). R3 separates optional source discovery from the first AME render, uses direct mass primitives for the default mass-only plot, reports dependency/phase/error diagnostics, preserves exact official full-precision ME tokens where available, and flushes queued rendering before bin/figure exports. The precise browser timeout cause has not yet been authenticated; these changes remove plausible startup blockers and make failures observable. A new complete browser pass remains required.

## R4 provenance hardening (candidate, not a deployment claim)
Point CSV/TXT/XLSX exports retain panel number, catalogue-state identifier, source decimal tokens (prefix `raw:` preserves text safely), colour uncertainty/flags/basis, selected weight and weight status, and marker-size column values. Missing weight is not interpreted as zero; only positive finite weights contribute to weighted aggregation. Local tables with known and missing units are split rather than silently assigning the known unit to unknown rows. Settings restore a selected record only when its saved identity uniquely matches the active dataset. New unit and browser assertions cover these changes. The R3 browser workflow is kept independent.

## R4 browser acceptance polling correction
R3 Actions run 48977091866 produced a timeout despite its Chromium diagnostics recording `studioState=ready`, `studioPoints=3723`, `studioRendered=3723`, one panel, loaded model/example catalogues, and zero page errors. This proves initial rendering on the built English Lab page, not complete acceptance. The readiness helper now directly polls the recorded state from Python with a monotonic deadline; it requires positive rendered points, exact optional point/panel counts, and fails immediately on an error state. The original predicate's precise timeout cause is not established. All original interaction, numerical and export assertions remain in place.

## R5 unified browser gate
Preserves all R4 point-provenance and weight-status assertions, plus source- and revision-aware DOM polling and a complete 14-mode sweep on each desktop/mobile/CoN_PT case. This candidate intentionally retains both preceding branch histories. Production acceptance is not implied by this record.

## R6 optional chart coordinate gate and visual layers (candidate)
- N/Z gate is initially off; integer inclusive limits, blank endpoints open. Invalid edits retain the last valid selection. Gate applies to chart, chain, Studio and their selected scientific exports, never to the full input mass tables used by separation-energy and drip-boundary calculations.
- Checked by default: mass-source background boxes in My Data, missing-value boxes, and the master switch for already selected drip lines. They affect presentation only. Individual Sₙ, S₂ₙ, Sₚ and S₂ₚ selections remain unchanged when master is off.
- Optional unlisted lattice outlines require all four finite bounds and at most 40,000 lattice sites; no artificial masses, uncertainties, records or interpolation are created. Imported-only points are marked † and exported distinctly with blank reference masses. Valid zero values are retained. The evaluated/theoretical coverage and imported data are separate.
- Added repeated pure coordinate/layer tests and browser assertions for all three existing routes, invariant physical quantities, source switches, invalid gates and actual exports. Release acceptance requires successful exact-commit CI; source implementation does not prove deployment.

## R7 publication and touch interaction candidate
Reconciled the projection research branch without removing the R6 N/Z gate. N/Z/A coordinate ticks and histogram counts are integers; default integer-aligned binning applies only to declared integer coordinates on linear axes. Grouped/one-per-integer/uniform transformed binning choices are explicit; unit bins cap at 512 per axis. The complete XYZ cohort, actual edges and weight status remain explicit. Empty bins are not measurements. Independent XY/XZ/YZ side views, low-coordinate wall projections and exact marker location controls use existing records without duplicating scientific rows. Heatmap marker rings are opt-in. Axis/title/legend spacing is fitted to the view with bounded collision avoidance and adjustable margins. Touch shortcuts expose a real editable field and buttons; actual iOS system keyboard behavior is not established by Chromium. Session format retains projection, marker, bin and margin settings; older sessions restore uniform binning. SVG journal presets specify 86/172 mm APS-style and 89/183 mm Nature-style physical widths. Browser PDF remains raster, journal compliance requires inspection; private Matplotlib scripts supply vector PDF. Core/render checks before browser CI: 40 tests / 19,433 assertions in the isolated JS runtime (one URL-dependent test reserved for Node); 168 mode/projection/width cases and 135 font/margin stress cases. R7 has not yet been accepted for public deployment.

## R8 scientific projection and colour-scale candidate
Adds explicit physical N–Z, N–A, Z–A views from the selected complete record cohort; malformed or missing nuclear coordinates are excluded, not repaired. Separate scatter/line/heat/3D column plots support exact 1×1 bins and signed count/mean/weighted mean/median/min/max/std/sum statistics. Heights use a linear axis in original units and zero baseline; undefined heights are missing, with raw counts preserved. 3D walls use selected X/Y/Z axes and optional detached offsets; projected marks never enter scientific counts. Main and separate-view colour bars are independently visible; standalone horizontal/vertical SVG/PNG and scale CSV export remain available when hidden. Exported bin metadata identifies actual base variables/units and selected view. Session settings persist new options. Retains public measurement status and DOI metadata from 94fd5a194c67985e7a68a1b2ee27889e99a834c7; no private preparation narrative restored. Three repeated core tests passed 1,062 assertions before UI integration. R8 requires full browser and deployment gates.

### R8 numerical replay
Three executions of the complete Studio numerical/renderer test collection passed: 150 test executions and 62,661 assertions in an isolated JavaScript environment. The URL-dependent popup test could not run in that environment (three instances); GitHub Node/browser acceptance is required. The reviewed CSV header collision was repaired. Concurrent public metadata and publication-safety changes are preserved from production main; no historical scientific source files were overwritten.

## R9 equal nuclear-coordinate geometry (candidate)
The independent N–Z, N–A and Z–A heatmaps now offer equal physical coordinate spacing: 1×1 bins are rendered as squares. In 3D, compatible linear nuclear axes share scale in model space; physical height statistics retain their independent scale. Equal spacing is default on for newly opened Studio sessions, optional, and disabled when restoring old settings without that key. Non-nuclear and logarithmic axes are not forcibly equated. Main histogram floor marker selection now follows its selected XY/XZ/YZ base rather than the generic 3D marker switch. Three repeated numerical/geometry test cycles passed 1047 assertions across all three nuclear views, all heatmap and height statistics, signed/missing/zero values, and unchanged bins/colour scales. Browser and deployment gates are independent.

### R9 browser readiness repair
R8 run 48988935852 initialized the 3,723-row evaluated source and passed overlay, source round-trip, and preceding histogram checks. The browser test then threw a TypeError when an as-yet-unrendered projection had no coordinatePlane dataset attribute. The readiness predicate now handles absent metadata and waits for the exact expected physical pair. All scientific counts, equal-spacing and export assertions are retained. This repairs the test race; exact-commit browser acceptance is still required.

## R10 independent projection layers (candidate)
Main colour bar, separate-view colour-bar master and individual XY/N–Z, XZ/N–A, YZ/Z–A colour-bar switches are independent. Hiding a colour bar does not change its numerical domain or prevent standalone SVG/PNG/CSV export. Each 3D wall now has a marker switch under the existing wall marker master; the selected 3D wall geometry and projected point switch are unchanged. Each separate view can inherit the default style or override it independently (including a 3D histogram). The new three-column preset makes physical N–Z, N–A and Z–A unit-bin histograms; signed height statistics, coordinate identity and all missing-data conventions remain unchanged. The new controls persist in TXT settings, reset to explicit defaults, and older sessions without these keys use visible colour bars, enabled wall markers and inherited styles. Public popup settings accept these nonprivate style keys. Main 3D walls still follow the selected X/Y/Z axes; the separate physical views have their explicit nuclear bases. Three numerical repetitions and three browser cases must pass; source implementation does not prove public deployment.

中文：主图、独立图色标总开关及 N–Z、N–A、Z–A 各图色标可分别设置。隐藏色标不改变数据与色标数值，可独立导出 SVG、PNG、CSV。三维壁面标记可独立开关，各独立图样式可覆盖默认值（含三维柱图）。新增三个核坐标 1×1 柱图快捷按钮。设置可保存为 TXT 并恢复；旧会话使用明确的兼容默认值。仍需浏览器及实际网站部署验证。

### R10 reconciliation with R9.2
Preserved the concurrent six-language control localization, consistent continuous/discrete renderer colour mapping, standalone colour-table export, numerical audit tests and six-language browser smoke checks. The combined revision is a candidate until all CI and deployed-site gates pass.

合并保留 R9.2 的六语言界面、连续及分级色标与导出一致性、独立数值审计及六语言浏览器检查。未通过全部发布验证前不得视为正式上线。

## R11 landscape and larger scientific plots (candidate)
Physical fitting uses real projected bounds, not equal-span padding; true nuclear-unit aspect remains optional. Positive elevation looks down on column tops. Compact header, actual axis labels, adjustable plot/projection screen heights, wide projection layout, vertical visual aspect, column width/edges/opacity and density-aware markers. Single-cell value mode preserves original value and marginal sigma only for exactly one finite row; multiple records remain undefined, not silently averaged. Signed and zero values preserved. Eleven figure presets use already archived source datasets, including the Nature-inspired 78Ni E(2+1) view; no source data modified or published figure reproduced. See Taniuchi et al., Nature 569, 53–58 (2019), DOI 10.1038/s41586-019-1155-x; Simpson, JPCS 1643 012168 (2020), DOI 10.1088/1742-6596/1643/1/012168. Template export preserves subsequent style edits. Source-level changes require browser screenshots and CI before deployment.

## R11.2 plot-first usability candidate
Quick setup retains the original source, axes, figure mode, bin statistic and main colour-bar controls. Advanced groups move (not duplicate) existing controls below the plots. Six-language contextual hints, plane-specific control groups, enlarge/show/hide actions and hover/tap inspection. Source and uncertainty notes are accessible from the quick setup. Independent projection cameras and source-specific presets from R11.1 are retained. Undefined singleton heights are outlined and inspectable without assigning a numerical zero. Browser acceptance captures actual quick setup, initial plots and exact-value columns at desktop/mobile/CoN_PT widths. Candidate only until exact-commit CI and deployed-site verification succeed.

R11.1 layout: negative azimuth (-30 deg) aligns the occupied nuclear band across the viewport; 22 deg elevation and adjustable vertical aspect show column tops. Three-dimensional fitting uses occupied geometry plus axis endpoints/floor bounds, except when explicit walls need the full domain. These are geometric display choices, not changes to N, Z, A, heights, bin edges or uncertainties. Each projection has independently saved pan/zoom/rotation controls. The 78Ni literature example is a distinct 667-row table: unchanged 666 NNDC snapshot rows plus the separately cited 2600(33) keV record from Taniuchi et al. The two E2 presets use explicit full-region and local-region coordinate filters. All original files remain intact.

## R11.2.1 exterior-axis and colour-scale readability candidate
Actual Chromium screenshots of the regional 78Ni figure revealed that the rear Z axis and its labels could be obscured by opaque columns, and the continuous key sometimes showed only one internal graduation. Draw horizontal coordinate axes on the nearest exterior floor edges, vertical observable axis on the leftmost exterior floor corner, and names/ticks above the data with a contrast halo. Fit these actual axes together with occupied geometry. Continuous keys retain exact numerical endpoints and readable interior graduations; discrete boundaries, colour mappings and exported scales remain unchanged. Three independent numerical passes using the preserved E2 and Sn tables at 320, 850 and 1440 px passed; full exact-revision browser proof remains a separate gate.

## Independent value-label controls
The Quick plot setup exposes separate names, numerical values, and uncertainty checkboxes. These apply to highlighted and selected exact records and ordinary 2D annotations; the uncertainty toggle is conditional on numerical labels and the global uncertainty display. Markers, row identity, bin statistics, raw flags, and source data are unchanged. Hidden labels remain hidden. Tests check five plot views with each combination; browser coverage verifies the real controls and saved settings. Dense labels may compact or be omitted for collision avoidance.

## Expanded evaluated and derived mass-filter examples
58 scientific presets preserve the previous 22, and add 36 cases. The engine's 40 mass quantities all have an AME2026-first example; NUBASE2026 finite half-life is separate. Official reaction tables retain their published marginal uncertainties. Newly derived filters use the original mass primitives, combine repeated coefficients before diagonal uncertainty propagation, and retain separate flags. All derived source records explicitly identify their terms, source lines and offsets; they are not independent measurements. Verify `python tools/build_studio_mass_filters.py --check` and the scientific-preset renderer suite. Each added guide documents the physical quantity, region, parity, controls, input/save procedure and scientific caution.

## R12.4 — projection-label render synchronization / 投影标签渲染同步

The three R12.3 candidate Actions runs 49034131499, 49036018670 and 49036028014 failed the same real-browser assertion at line 523 after unchecking XY point labels. The actual pure renderer, using the existing 144-record even-even 78Ni cohort, removes point and value labels when ordinary, highlight and selected-label flags are false. This release marks pending renders as queued, records the exact applied per-view flags, and makes acceptance wait for the requested state rather than just a revision increment. The test retains the zero-label assertion, verifies the other two projections and unchanged markers/cohort, and tests restoration. Three V8 source-blob replays of the four renderer tests passed (54 exact-cohort projection cases across 320/850/1200 px and scatter/cell modes). These are not real-browser or deployment qualification. See [R12_4_LABEL_RENDER_VALIDATION.json](R12_4_LABEL_RENDER_VALIDATION.json).

三个候选版本的实际浏览器测试均在关闭 XY 投影标签后失败。R12.4 对待渲染状态和实际应用的各投影标签选项提供明确标记，测试等待目标状态，同时保留零标签、其他投影独立、标记不变和核素数据不变的断言。三轮纯模块测试通过，仍须实际浏览器 CI 验证；评价数据、派生公式与既有图件不改动。
