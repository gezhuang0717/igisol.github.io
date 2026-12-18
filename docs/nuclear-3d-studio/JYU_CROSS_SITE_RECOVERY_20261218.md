# JYU and cross-site 3D recovery — 2026-12-18

## Live evidence
- JYU `/CoN_PT/`: 0 new OES chart options, Studio `waiting-assets` / `Missing local workspace`, console TypeError in nuclear-studio-workspace.js. Its HTML lacked mass-quantity-menu.js and referenced old chart/Studio query hashes.
- JYU `/lab/`: 16 OES quantities available in each inspected selector; 3723 AME2026 finite mass-excess points, 3D scatter, ready, five canvases; old R145 build.
- Main GitHub `/lab/`: same 3723 rendered 3D points; old R145, not OES49.1.
- JYU `/oes/` Chinese: 16 OES filters, T_n at Z=86,N=126 131.54550 keV, 31 chain points; old `w × ME (keV)` label.
- Main JYU package workflow 50351472335: source/data tests passed; built-site privacy gate rejected personal Git repository URLs in two new HTML pages. Privacy gate is not weakened.

## Recovery
- Copy exact 52 pinned manuscript PNG/PDF assets locally on website, source `gezhuang0717/OES_202612` commit `fb5933dac1c6a4b63df72ad3fed575eb0531ca2c` from Literature EN/ZH. Source paths and original Git hashes retained in `OES_ATLAS_ASSET_PROVENANCE.json`. Public navigation uses relative URLs only.
- Regenerate CoN/PT from working JYU Lab/Games/lab-panel HTML with current installer, compare shared script SHA256, then check mirror references and HTTPS. No data replacement for this immediate repair. Preserve gzip/plain existing policy; exact private rollback. Three new unit tests verify skew detection, stale mirror rejection and gzip preservation.
- Do not use the historical OES49 compact updater against the stale mirror. Complete validated JYU package remains necessary for all new features; deployment requires authorized university SSH.

中文：已定位为 JYU 独立核素图 HTML 与共享脚本版本不一致，而不是 3D 科学功能删除。公共网站发布失败来自原有隐私规则拒绝新页面的个人 GitHub 链接。现改用完整本地论文图集；六语言镜像的修复采用现有 Lab/Games 页面重新生成及哈希校验。JYU 实际上传须有大学服务器权限。
