# AME2026 reference display and export correction — 2026-12-08

## Scope and scientific conventions

This compatibility patch operates on the six existing checksum-verified machine-extracted shards. It does **not** replace them with the larger audited December 8 atlas. No evaluated mass, excitation energy, half-life, uncertainty or published influence is changed. Standard NSR-format keys link to NSR; unresolved or letter-ended lookup candidates are explicitly labeled. DOI links are supplied only for archived verified associations and the six new checks listed below. A missing DOI is not a nonexistent paper. Bibliography PDF pages are always retained when available. The related IAEA PGAA database is separate from the matched original IAEA chapter.

### 162Dy benchmark

State ID 66-96-0. AME II PDF page 97: 162Dy(n,γ)163Dy, 100.0%; 161Dy(n,γ)162Dy, 18.3%. Sum of listed terms = 118.3%; never rescale. The first equation's AME I page 262 average of 6271.01(5) keV has three degree-dash input references: 1982IS05, 1989SC31, 2006FI.A. They appear as inputs to the printed average, not three 100% publications. The second equation has the unique primary input candidate 1982IS05 at page 261. See the table guide for printed units. AME II provides only a subset of influences; no mass error is inferred from a sum above 100%.

### DOI verification

- 1982IS05: https://journals.aps.org/prc/abstract/10.1103/PhysRevC.25.3184
- 1989SC31: https://www.nndc.bnl.gov/ensdf/DSfromRefServlet?kn=1989SC31&searchType=references
- 1967SP03: https://journals.aps.org/pr/abstract/10.1103/PhysRev.155.1368
- 1997PR02: https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=182W%28N%2CG%29+E%3DTHERMAL&recid=183074005
- 2014HU02: https://journals.aps.org/prc/abstract/10.1103/PhysRevC.89.014606

### Local preview and tests

Use the repository's existing Hugo preview command. In the 2026 chart select 162Dy (66-96-0), expand the reference panel, then reduce viewport width to 390 px. Verify the labeled stacked rows, full equation, percentages, links, and 118.3% total. Repeat for 182W, 102Tc, 102Tc[m], 182Hf and 203Hg. Export CSV and TXT and inspect separate published influence and associated input columns. Never interpret the associated reference list as an allocation of the published influence to each paper.

Run `node --test tests/nuclear_reference_evidence.test.cjs`. The candidate renderer was executed against all 6,151 existing state records and all 3,421 listed nuclear influence terms. Full browser CI and JYU installation are separate release gates. Source data checksums remain unchanged.

## 中文说明

此兼容补丁仅更新现有六个数据分片的展示和导出，不代表完整的 2026-12-08 审计数据库已部署。保留所有原始评估质量、能量、半衰期、不确定度、PDF 页码和影响系数。标准 NSR 键提供查询链接，待核验的键明确标记；仅为已核对的 DOI 增加直达链接。IAEA 相关数据库与已匹配的原书章节分别链接。

162Dy 的 100.0% 对应 AME I 第262页的平均输入，不是每篇文献各占100%。三个参与平均的参考键分别为 1982IS05、1989SC31、2006FI.A；另一项18.3%来自161Dy俘获方程。已列总和118.3%不归一化，也不能据此认定质量错误。手机界面改为带列标题的纵向记录，CSV/TXT 区分原始影响系数、候选文献与平均输入关联字段。请运行上述测试并检查 390px 手机预览；GitHub 提交不等于 JYU 服务器安装。完整 DOI 核验与逐条科学审核仍待完成。

## Verified publication-link supplement / 文献链接补充

- 2011BO09: Bondarenko et al., Nucl. Phys. A856, 1 (2011), DOI https://doi.org/10.1016/j.nuclphysa.2010.12.008 ; NNDC key https://www.nndc.bnl.gov/ensdf/getrefs.jsp?dsid=COMMENTS&recid=183000001 .
- 2006FI.A: Firestone, Mughabghab and Molnar, *Thermal neutron capture cross-sections and neutron separation energies*, IAEA STI/PUB/1263, printed p.45 / PDF p.56: https://www-pub.iaea.org/MTCD/Publications/PDF/Pub1263_web.pdf#page=56 . Official contents: https://www-nds.iaea.org/publications/tecdocs/sti-pub-1263.pdf#page=9 . Indexed title/author/page match; direct visual PDF access was blocked. No DOI invented.
- CSV/TXT now separates original publication/chapter links, identification sources and related resources. 182W average has three independently verified DOI links (1997PR02, 2011BO09, 2014HU02); individual publication influences are not assigned.

中文：补充 2011BO09 的 DOI 与 2006FI.A 的原书章节链接，后者依据 IAEA 官方目录、作者与页码匹配；未能直接核对 PDF 图像，保留原始引文及关联数据库，未编造 DOI。原始影响系数不改变。

## Additional audit: unresolved reference tokens and average grouping

The legacy source arrays lack PDF row coordinates. Candidate average members are limited to dash-coded inputs on or before the primary average page and, where a shared equation array permits it, preceding that primary record. Their membership is not independently verified. An exhaustive preflight on 6151 states and 3421 influence terms produced 918 candidate groups and 2288 member occurrences. 90 unresolved associated tokens are preserved separately in the CSV/TXT fields `associated_unresolved_reference_tokens` and `unresolved_reference_tokens`; they are not resolved bibliography keys. NSR lookup candidates are explicitly labeled. The separate audited December 8 release has coordinate-level grouping and remains the scientific reference dataset. All 85960 targeted assertions passed before committing; full native CI is required for deployment.

中文：旧版分片没有 PDF 行坐标；平均输入候选仅保留平均一级记录所在页或之前的短横线输入，共用方程数组时还检查行顺序。未解析的参考记号在 CSV/TXT 中独立保存，不伪装成已匹配文献键。NSR 候选查询不等于已核实原始论文。完整审计数据仍以独立的 12 月 8 日版为准。
