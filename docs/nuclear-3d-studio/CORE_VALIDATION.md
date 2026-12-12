# Nuclear Data 3D Studio — core validation

Ten sequential implementation stages were assembled and their pure JavaScript checks executed before this commit. This does not claim DOM or browser validation. A mean-bin indexing error was found and corrected before the final test sequence.

1. Typed values, flags and missing uncertainties: 7 assertions — PASS
2. CSV/TSV and arbitrary numerical columns: 7 assertions — PASS
3. Three independent scales and inverse transforms: 6 assertions — PASS
4. Ranges, parity, flags and exclusion accounting: 3 assertions — PASS
5. 3D rotation and three orthogonal projections: 4 assertions — PASS
6. Chain lines and observed-grid surfaces: 4 assertions — PASS
7. Histograms, count conservation and binned means: 6 assertions — PASS
8. Five palettes and missing colors: 4 assertions — PASS
9. Point selection and uncertainty notation: 6 assertions — PASS
10. Raw exports and bounded saved settings: 5 assertions — PASS

Independent complete-core replay: 48 assertions passed.

Reference interfaces: https://www.nndc.bnl.gov/nudat3/guide/ ; https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html .

Additional import and XLSX verification: 3 complete core regression replays; 201 assertions passed. The new default is ±. Mixed-unit value columns are split; inline and separate conflicting uncertainties are rejected. This validates the ZIP container and CRCs, not an external spreadsheet application's rendering.
