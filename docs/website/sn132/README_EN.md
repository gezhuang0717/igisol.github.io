# ¹³²Sn • 3D Studio

Open CoN_PT → 3D Studio → Try · ¹³²Sn. Choose [profiles](profiles.svg) to compare the N–Z map with the spread at fixed N and fixed Z, [maps](maps.svg) for N–Z, N–A and Z–A or [3D](solo.svg) for the landscape alone. These are renderer previews of the complete example. Clear any active coordinate gate to reproduce all 190 rows.

Height and colour encode Δₚ⁽³⁾ in keV. The thin red outline marks ¹³²Sn. Hollow profile markers flag extrapolated values or uncertainties. Each point is one record. Profiles do not average chains. At fixed N the indicator is (−1)^Z [ME(Z−1) − 2ME(Z) + ME(Z+1)] / 2. At N=82, Z=50 the three mass excesses give 3073.91 keV. The CSV supplies σ = 2.324463 keV from the AMDC covariance for this row. Other rows have differing covariance coverage. See uncertainty_model in the [input](../../../static/data/examples/nudat3/AME2026_derived_d3p.csv). The landscape uses the column concept from [Taniuchi et al., Fig. 1](https://arxiv.org/abs/1912.05978), whose observable is the first 2⁺ excitation energy.

## Input lessons

Choose a topic, inspect its columns, then load the draft. Apply example and plot sets the axes and style for an unchanged example. For edits use Apply draft as active data. Save unfinished work before switching.

1. Time and signal with independent errors. The third time error is unknown.
2. X/Y/Z with colour. Four points have heights 1–4 and colours 10–40.
3. Weighted bins. At the origin (−2 + 3 × 2) / 4 = 1. Negative and missing weights are excluded from the weighted mean.
4. Nuclear data. Inspect ground and isomeric states, # and unknown errors.
5. The 5 × 5 surface peaks at 9.
6. The 24-point wireframe omits the centre.
7. Signed residuals show −3 to 9 keV after outward rounding.
8. Four synthetic nuclei illustrate single-value columns.

From the repository root run `node tests/sn_landscape.cjs docs/website/sn132` to regenerate the SVGs and `python tests/test_scientific_display.py` for regression checks.
