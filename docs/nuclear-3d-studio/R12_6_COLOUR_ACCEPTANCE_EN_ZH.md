# R12.6 — independent colour / 独立颜色映射

Baseline: b5e0b0a07674aef75730f9d75d89429bfc69faaf. No original evaluations or scientific source CSVs changed.

## Physics and display contract

- Automatic point colour = panel Z; automatic 3D column colour = the actual selected height statistic and its units.
- An explicitly selected numeric colour column supplies independent bin colours: mean of finite values (default) or single record only. Missing values are neutral grey. Duplicate records never become a single observation. The bin export includes colour_value, colour_count, colour_missing, colour_statistic, colour_label and colour_hex. No uncertainty of an aggregate is inferred.
- Manual min/max, continuous/equal/quantile/manual/symmetric classes use one mapping for rendering, walls and colourbar CSV/SVG/PNG. Class changes do not filter observations. Heatmaps and 1D histograms use their stated aggregate, not an unrelated source column.
- Invalid colour inputs retain the previously applied mapping. TXT settings save the applied mapping and restore older settings with automatic continuous defaults. Source-specific selection is retained; no private data is published.

## Validation / 验证

Previous three-pass source replay: 117/117 selected pure checks. Final candidate source: 15/15 new tests across three V8 replays and UI syntax parsing. This is not Node CI, actual browser acceptance or a live deployment. The augmented existing Chromium suite tests the actual controls and TXT round trip; its execution remains required before promotion.

三维柱高度与颜色变量相互独立；默认自动使用高度，选定颜色列后使用明确的分箱统计量。缺失不等于零；单值模式遇到重复记录不推断数值。连续及分级色标、导出、墙面投影共用映射。输入无效时保留上次有效色标。TXT 保存实际应用的设置。原始 AME/NUBASE/NuDat 及用户示例数据均未更改。

上述结果仅为纯模块 V8 重放，尚需真实浏览器和部署验收。独立一维链图仍为后续任务（现有 lines 仍依赖 XYZ 完整记录）。
