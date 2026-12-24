/* Folded physics handbook under the chart of nuclides: definitions, derivations, every plotted
   quantity and filter, and a worked calculation from the same mass surface the plots use.
   Built only when first opened. Mounted by nuclide-chart.js. */
(function (host) {
  'use strict';
  const LANGS = ['en', 'zh', 'fi', 'de', 'fr', 'ja'];
  const doc = host.document;
  const el = (tag, attrs = {}, ...kids) => {
    const n = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'text' ? (n.textContent = v) : n.setAttribute(k, v);
    n.append(...kids.filter(x => x != null));
    return n;
  };
  const CSS = '.nc-handbook{border:2px solid #7c4dff;border-radius:.8rem;padding:.3rem .7rem;margin:.6rem 0}' +
    '.nc-handbook>summary{cursor:pointer;font-weight:700;min-height:34px;padding:.3rem 0}' +
    '.nc-handbook details{border:1px solid rgba(127,127,127,.35);border-radius:.6rem;padding:.2rem .6rem;margin:.4rem 0}' +
    '.nc-handbook details>summary{cursor:pointer;font-weight:600;min-height:30px;padding:.2rem 0}' +
    '.nc-hb-eq{display:block;font-family:ui-monospace,monospace;background:rgba(124,77,255,.09);border-left:4px solid #7c4dff;border-radius:.3rem;padding:.35rem .6rem;margin:.3rem 0;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.nc-hb-tip{border-left:4px solid #f59e0b;background:rgba(245,158,11,.1);border-radius:.3rem;padding:.3rem .6rem;margin:.35rem 0}' +
    '.nc-hb-warn{border-left-color:#ef4444;background:rgba(239,68,68,.09)}' +
    '.nc-hb-stencil{border-collapse:collapse;margin:.3rem 0}.nc-hb-stencil th,.nc-hb-stencil td{border:1px solid rgba(127,127,127,.4);min-width:2.6rem;text-align:center;padding:.15rem .3rem}' +
    '.nc-hb-plus{background:rgba(59,130,246,.25)}.nc-hb-minus{background:rgba(239,68,68,.22)}.nc-hb-anchor{outline:3px solid #7c4dff;outline-offset:-3px}' +
    '.nc-hb-wrap{overflow-x:auto}.nc-handbook input[type=search],.nc-handbook input[type=text]{max-width:100%;margin:.2rem .4rem .2rem 0}';

  function mount(box, api) {
    if (!box || box.dataset.mounted) return;
    box.dataset.mounted = '1';
    const i = Math.max(0, LANGS.indexOf(api.lang));
    // w(en, zh, fi, de, fr, ja) -> text in the page language
    const w = (...s) => s[i] ?? s[0];
    const root = el('details', { class: 'nc-handbook', 'data-nc-handbook-root': '' });
    root.append(el('summary', { text: w('📚 Physics handbook: filters, plotted quantities and derivations', '📚 物理手册：滤波器、图中物理量与推导', '📚 Fysiikan käsikirja: suodattimet, suureet ja johdot', '📚 Physik-Handbuch: Filter, Größen und Herleitungen', '📚 Manuel de physique : filtres, grandeurs et dérivations', '📚 物理ハンドブック：フィルター・物理量・導出') }));
    box.append(el('style', { text: CSS }), root);
    let built = false;
    root.addEventListener('toggle', () => { if (root.open && !built) { built = true; build(); } });

    function folder(title, open) {
      const d = el('details');
      d.open = !!open;
      d.append(el('summary', { text: title }));
      return d;
    }
    const p = text => el('p', { class: 'zg-small', text });
    const eq = text => el('code', { class: 'nc-hb-eq', text });
    const tip = text => el('div', { class: 'nc-hb-tip zg-small', text: '💡 ' + text });
    const warn = text => el('div', { class: 'nc-hb-tip nc-hb-warn zg-small', text: '⚠️ ' + text });

    function derivations() {
      // Published CODATA strings: show every quoted digit, never a rounded value.
      const K = /2018/.test(api.codata) ? { u: '931494.10242(28)', me: '510.99895000(15)', me2: '1021.99790000' } : { u: '931494.10372(29)', me: '510.99895069(16)', me2: '1021.99790138' };
      const top = folder(w('1 · Derivations, step by step', '1 · 逐步推导', '1 · Johdot vaihe vaiheelta', '1 · Herleitungen Schritt für Schritt', '1 · Dérivations pas à pas', '1 · 導出を順に'), true);
      const step = (title, ...body) => { const d = folder(title); d.append(...body); top.append(d); };
      step('① M → ME',
        p(w('Tables give the mass M of the neutral atom. The mass excess ME is the small remainder after removing A atomic mass units, so it is convenient in keV.', '数据表给出中性原子质量 M。质量过剩 ME 是扣除 A 个原子质量单位后的余量，用 keV 表示很方便。', 'Taulukot antavat neutraalin atomin massan M. Massaylimäärä ME on jäännös, kun A atomimassayksikköä on vähennetty.', 'Tabellen geben die Masse M des neutralen Atoms. Der Massenexzess ME ist der Rest nach Abzug von A atomaren Masseneinheiten.', 'Les tables donnent la masse M de l’atome neutre. L’excès de masse ME est le reste après retrait de A unités de masse atomique.', '表は中性原子の質量 M を与えます。質量超過 ME は A 原子質量単位を引いた残りです。')),
        eq('ME(Z,N) = [ M(Z,N) − A·u ] c²        A = Z + N\nM(Z,N) = A·u + ME/c²\nu c² = ' + K.u + ' keV (' + api.codata + ', as AME' + api.evaluation + ')'),
        eq('M_nucleus c² = M_atom c² − Z·mₑc² + B_e(Z)          mₑc² = ' + K.me + ' keV\nB_e(Z) ≈ 14.4381 Z^2.39 + 1.55468×10⁻⁶ Z^5.35  eV   (Lunney, Pearson, Thibault, RMP 75, 1021, 2003)'));
      step('② ME → B, B/A',
        p(w('Binding energy is the mass lost when Z hydrogen atoms and N neutrons form the atom. Electrons cancel, apart from small electron-binding differences.', '结合能是 Z 个氢原子和 N 个中子组成该原子时减少的质量。电子相互抵消，仅剩很小的电子结合能差。', 'Sidosenergia on massa, joka häviää, kun Z vetyatomia ja N neutronia muodostavat atomin. Elektronit kumoutuvat.', 'Die Bindungsenergie ist der Massenverlust, wenn Z Wasserstoffatome und N Neutronen das Atom bilden. Elektronen heben sich auf.', 'L’énergie de liaison est la masse perdue quand Z atomes d’hydrogène et N neutrons forment l’atome. Les électrons se compensent.', '結合エネルギーは Z 個の水素原子と N 個の中性子が原子になるとき失われる質量です。')),
        eq('B(Z,N) = Z·ME(¹H) + N·ME(n) − ME(Z,N)\nB/A = B(Z,N) / (Z+N)'),
        tip(w('B/A peaks near iron and nickel. Fusion releases energy below the peak, fission above it.', 'B/A 在铁、镍附近最大。峰值以下聚变放能，峰值以上裂变放能。', 'B/A on suurimmillaan raudan ja nikkelin lähellä.', 'B/A ist nahe Eisen und Nickel maximal.', 'B/A est maximal près du fer et du nickel.', 'B/A は鉄・ニッケル付近で最大です。')));
      step('③ Sₙ, S₂ₙ, Sₚ, S₂ₚ',
        p(w('Energy needed to remove nucleons: final masses minus the initial mass.', '移除核子所需能量：末态质量减初态质量。', 'Nukleonin irrottamiseen tarvittava energia: lopputilan massat miinus alkutila.', 'Energie zum Entfernen von Nukleonen: Endmassen minus Anfangsmasse.', 'Énergie pour retirer des nucléons : masses finales moins masse initiale.', '核子を取り出すエネルギー：終状態の質量 − 始状態の質量。')),
        eq('Sₙ  = ME(Z,N−1) + ME(n)  − ME(Z,N) = B(Z,N) − B(Z,N−1)\nS₂ₙ = ME(Z,N−2) + 2ME(n) − ME(Z,N)\nSₚ  = ME(Z−1,N) + ME(¹H)  − ME(Z,N)\nS₂ₚ = ME(Z−2,N) + 2ME(¹H) − ME(Z,N)'),
        tip(w('S₂ₙ removes a pair, so odd–even zigzags cancel. A sudden drop just after a certain N marks a shell closure; a bump can signal deformation.', 'S₂ₙ 成对移除，奇偶锯齿抵消。某一 N 之后突然下降提示闭壳；局部隆起可能提示形变。', 'S₂ₙ poistaa parin, joten parillisuusvaihtelu kumoutuu. Äkillinen pudotus viittaa kuoren sulkeutumiseen.', 'S₂ₙ entfernt ein Paar, daher entfällt das Gerade-ungerade-Zickzack. Ein plötzlicher Abfall zeigt einen Schalenabschluss.', 'S₂ₙ retire une paire : l’alternance pair–impair disparaît. Une chute brusque signale une fermeture de couche.', 'S₂ₙ は対で取り出すので偶奇振動が消えます。急な低下は閉殻を示します。')),
        warn(w('Sₙ < 0 or Sₚ < 0 means the nucleus is unbound to that emission; it may still live briefly behind a barrier.', 'Sₙ < 0 或 Sₚ < 0 表示对该发射不束缚；仍可能因势垒短暂存在。', 'Sₙ < 0 tai Sₚ < 0: ydin on sitomaton, mutta voi elää hetken vallin takana.', 'Sₙ < 0 oder Sₚ < 0: ungebunden, kann aber hinter einer Barriere kurz existieren.', 'Sₙ < 0 ou Sₚ < 0 : noyau non lié, qui peut survivre brièvement derrière une barrière.', 'Sₙ < 0 や Sₚ < 0 は非束縛ですが、障壁により短時間存在し得ます。')));
      step('④ Q values',
        p(w('Q is initial mass minus final mass. Q > 0 means the channel is energetically open; it says nothing about the rate.', 'Q 为初态质量减末态质量。Q > 0 表示能量上允许，但不说明速率。', 'Q on alkumassa miinus loppumassa. Q > 0: energeettisesti mahdollinen.', 'Q ist Anfangs- minus Endmasse. Q > 0: energetisch erlaubt.', 'Q = masse initiale − masse finale. Q > 0 : voie énergétiquement ouverte.', 'Q は始状態 − 終状態の質量。Q > 0 はエネルギー的に可能。')),
        eq('Q(β⁻)  = ME(Z,N) − ME(Z+1,N−1)\nQ(EC)  = ME(Z,N) − ME(Z−1,N+1)          (minus the captured electron’s binding energy)\nQ(β⁺)  = Q(EC) − 2mₑc²  = Q(EC) − ' + K.me2 + ' keV\nQ(α)   = ME(Z,N) − ME(Z−2,N−2) − ME(⁴He)\nQ(2β⁻) = ME(Z,N) − ME(Z+2,N−2)'),
        tip(w('Small Q(β) or Q(EC) values are of interest for neutrino-mass studies: check them with the “low Q” filter, and compare with level energies of the daughter.', '很小的 Q(β) 或 Q(EC) 与中微子质量研究有关：可用“低 Q”筛选，并与子核能级比较。', 'Pienet Q-arvot kiinnostavat neutriinomassatutkimuksessa.', 'Kleine Q-Werte sind für Neutrinomassen-Studien interessant.', 'Les faibles valeurs de Q intéressent les études de masse du neutrino.', '小さな Q 値はニュートリノ質量研究で重要です。')));
      step('⑤ δ₂ₙ, δ₂ₚ — ' + w('shell gaps', '壳能隙', 'kuorivälit', 'Schalenlücken', 'gaps de couche', '殻ギャップ'),
        eq('δ₂ₙ(Z,N) = S₂ₙ(Z,N) − S₂ₙ(Z,N+2) = ME(Z,N−2) − 2ME(Z,N) + ME(Z,N+2)\nδ₂ₚ(Z,N) = S₂ₚ(Z,N) − S₂ₚ(Z+2,N)'),
        tip(w('A ridge of large δ₂ₙ along one N is the fingerprint of a magic number. Follow the ridge towards exotic Z to see whether it weakens.', '沿某一 N 的 δ₂ₙ 高脊是幻数的指纹。沿脊线走向奇特 Z 可看它是否减弱。', 'Suurten δ₂ₙ-arvojen harjanne paljastaa maagisen luvun.', 'Ein Grat großer δ₂ₙ-Werte zeigt eine magische Zahl.', 'Une crête de δ₂ₙ élevés révèle un nombre magique.', 'δ₂ₙ の尾根は魔法数の指紋です。')));
      step('⑥ Δ⁽³⁾, Δ⁽⁵⁾ — ' + w('pairing and odd–even staggering', '配对与奇偶交错', 'parinmuodostus', 'Paarung', 'appariement', '対相関'),
        eq('Δ³ₙ(N) = (−1)ᴺ/2 · [ ME(N−1) − 2ME(N) + ME(N+1) ]          (Z fixed)\nΔ⁵ₙ(N) = [ Δ³ₙ(N−1) + 2Δ³ₙ(N) + Δ³ₙ(N+1) ] / 4\nΔₚ: the same with Z varied at fixed N'),
        p(w('An odd nucleus has one unpaired nucleon and is heavier than the average of its even neighbours. The sign factor makes this positive for both parities.', '奇数核有一个未配对核子，比两侧偶数邻核的平均值重。符号因子使两种奇偶性下均为正。', 'Parittomassa ytimessä on pariton nukleoni, joten se on naapureitaan raskaampi.', 'Ein ungerader Kern hat ein ungepaartes Nukleon und ist schwerer als das Mittel der Nachbarn.', 'Un noyau impair a un nucléon célibataire et est plus lourd que la moyenne de ses voisins.', '奇核は対を組まない核子があるため、隣の偶核の平均より重くなります。')),
        warn(w('At a shell closure these differences also contain the shell gap, so they are not a pure pairing gap.', '在闭壳处这些差分还包含壳能隙，并非纯配对能隙。', 'Kuoren kohdalla arvot sisältävät myös kuorivälin.', 'An Schalenabschlüssen enthalten sie auch die Schalenlücke.', 'Aux fermetures de couche, elles contiennent aussi le gap.', '閉殻では殻ギャップも含まれます。')));
      step('⑦ δVpn, W — ' + w('proton–neutron interaction', '质子—中子相互作用', 'protoni–neutroni-vuorovaikutus', 'Proton-Neutron-Wechselwirkung', 'interaction proton–neutron', '陽子中性子相互作用'),
        eq('δVpn = [ B(Z,N) − B(Z−dZ,N) − B(Z,N−dN) + B(Z−dZ,N−dN) ] / (dZ·dN)\n       dZ = 2 (even Z) or 1 (odd Z);  dN = 2 (even N) or 1 (odd N)\nW = δVpn(N) − ½ [ δVpn(N−2) + δVpn(N+2) ]'),
        tip(w('Look for a spike at N = Z in light nuclei: that is the Wigner energy.', '轻核中 N = Z 处的尖峰即 Wigner 能。', 'Piikki kohdassa N = Z on Wigner-energia.', 'Eine Spitze bei N = Z ist die Wigner-Energie.', 'Un pic à N = Z est l’énergie de Wigner.', 'N = Z の鋭いピークは Wigner エネルギーです。')));
      step('⑧ σ — ' + w('uncertainties and # values', '不确定度与 # 数值', 'epävarmuudet ja #-arvot', 'Unsicherheiten und #-Werte', 'incertitudes et valeurs #', '不確かさと # 値'),
        eq('f = Σ wᵢ MEᵢ + constants\nσ²(f) = Σ wᵢ² σᵢ²  +  2 Σᵢ<ⱼ wᵢ wⱼ cov(i,j)'),
        p(w('AME masses are correlated. Tick “AMDC covariance” to include the correlations where the matrix covers the inputs; the box is off at first because the table is large. Published reaction uncertainties are used where available.', 'AME 质量之间存在相关。勾选“AMDC 协方差”后，凡矩阵覆盖的输入都会计入相关性；由于数据表较大，初始为未勾选。有已发表的反应能不确定度时优先采用。', 'AME-massat korreloivat. Valitse ”AMDC-kovarianssi”, niin korrelaatiot otetaan mukaan, kun matriisi kattaa syötteet; valinta on aluksi pois.', 'AME-Massen sind korreliert. Mit dem Häkchen „AMDC-Kovarianz“ werden die Korrelationen einbezogen, soweit die Matrix die Eingaben erfasst; anfangs ist es aus.', 'Les masses AME sont corrélées. Cochez « Covariance AMDC » pour inclure les corrélations quand la matrice couvre les données ; la case est décochée au départ.', 'AME 質量には相関があります。「AMDC 共分散」をチェックすると、行列に含まれる入力の相関を考慮します。最初はオフです。')),
        warn(w('# marks a value estimated from systematics, not measured. Any result built from a # input is also marked #.', '# 表示由系统学估计而非实测。由任何 # 输入得到的结果同样标记 #。', '# = systematiikasta arvioitu, ei mitattu.', '# = aus Systematik geschätzt, nicht gemessen.', '# = estimé par systématique, non mesuré.', '# は系統性からの推定値で、実測ではありません。')));
      step('⑨ T½, β₂, ⟨r²⟩, ' + w('models', '模型', 'mallit', 'Modelle', 'modèles', '模型'),
        eq('colour for half-life = log₁₀(T½ / s)\nmodel comparison = ME(AME) − ME(model)        (> 0: model predicts a lighter atom)\nrms charge radius r_ch = √⟨r²⟩\n|β₂| = 4π √B(E2↑) / (3 Z e R₀²),   R₀ = 1.2 A^(1/3) fm'),
        warn(w('β₂ from B(E2) gives only the size of the deformation, not its sign.', '由 B(E2) 得到的 β₂ 只给出形变大小，不含正负。', 'B(E2):sta saatu β₂ ei kerro merkkiä.', 'β₂ aus B(E2) liefert kein Vorzeichen.', 'β₂ tiré de B(E2) ne donne pas le signe.', 'B(E2) からの β₂ は符号を与えません。')));
      return top;
    }

    function worked() {
      const d = folder(w('2 · Worked example with real numbers — any nucleus', '2 · 任意核素的实际数值计算', '2 · Laskuesimerkki mille tahansa ytimelle', '2 · Rechenbeispiel für jeden Kern', '2 · Exemple numérique pour tout noyau', '2 · 任意の核種の数値例'), false);
      const input = el('input', { type: 'text', value: '132Sn', 'aria-label': w('Nucleus', '核素', 'Ydin', 'Kern', 'Noyau', '核種'), 'data-hb-nuclide': '' });
      const go = el('button', { type: 'button', class: 'zg-btn', text: w('Calculate', '计算', 'Laske', 'Berechnen', 'Calculer', '計算') });
      const chips = el('span');
      for (const name of ['16O', '56Ni', '100Sn', '132Sn', '208Pb']) {
        const b = el('button', { type: 'button', class: 'zg-btn zg-btn-ghost', text: name });
        b.onclick = () => { input.value = name; run(); };
        chips.append(b);
      }
      const out = el('div', { 'data-hb-result': '', role: 'status' });
      const num = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3);
      function run() {
        out.replaceChildren();
        const hit = api.find(input.value);
        if (!hit) { out.append(warn(w('Not found. Type for example 132Sn or Sn-132.', '未找到。请输入如 132Sn 或 Sn-132。', 'Ei löydy. Esim. 132Sn.', 'Nicht gefunden. Z. B. 132Sn.', 'Introuvable. Ex. 132Sn.', '見つかりません。例：132Sn'))); return; }
        const [Z, N] = hit, { MEn, MEH, MEa } = api.constants(), D = api.derive(Z, N);
        const mass = (z, n) => { const m = api.get(z, n); return m ? m : null; };
        const show = (label, terms, result) => {
          // terms: [weight, symbol, {v, est}]
          if (!result || terms.some(t => !t[2])) { out.append(eq(label + ' : ' + w('not available (a required mass is missing)', '不可用（缺少所需质量）', 'ei saatavilla', 'nicht verfügbar', 'indisponible', '利用できません'))); return; }
          const sym = terms.map((t, k) => (t[0] < 0 ? '− ' : k ? '+ ' : '') + (Math.abs(t[0]) === 1 ? '' : Math.abs(t[0]) + '·') + t[1]).join(' ');
          const val = terms.map((t, k) => (t[0] < 0 ? '− ' : k ? '+ ' : '') + (Math.abs(t[0]) === 1 ? '' : Math.abs(t[0]) + '·') + '(' + num(t[2].v) + (t[2].est ? '#' : '') + ')').join(' ');
          out.append(eq(label + ' = ' + sym + '\n      = ' + val + '\n      = ' + num(result.v) + (result.e == null ? '' : ' ± ' + num(result.e)) + ' keV' + (result.est ? '  #' : '')));
        };
        const me = (z, n) => 'ME(' + z + ',' + n + ')', T = (wt, z, n) => [wt, me(z, n), mass(z, n)];
        const H = wt => [wt, 'ME(¹H)', MEH], n = wt => [wt, 'ME(n)', MEn];
        out.append(el('p', { class: 'zg-small', text: api.symbol(Z) + '-' + (Z + N) + ' · Z = ' + Z + ', N = ' + N + ' · ' + w('all values in keV, ME(Z,N) notation', '单位 keV，记号 ME(Z,N)', 'arvot keV', 'Werte in keV', 'valeurs en keV', '単位 keV') }));
        show('B', [[Z, 'ME(¹H)', MEH], [N, 'ME(n)', MEn], T(-1, Z, N)], D.BE);
        show('Sₙ', [T(1, Z, N - 1), n(1), T(-1, Z, N)], D.sn);
        show('S₂ₙ', [T(1, Z, N - 2), n(2), T(-1, Z, N)], D.s2n);
        show('Sₚ', [T(1, Z - 1, N), H(1), T(-1, Z, N)], D.sp);
        show('S₂ₚ', [T(1, Z - 2, N), H(2), T(-1, Z, N)], D.s2p);
        show('Q(β⁻)', [T(1, Z, N), T(-1, Z + 1, N - 1)], D.qbm);
        show('Q(EC)', [T(1, Z, N), T(-1, Z - 1, N + 1)], D.qec);
        show('Q(α)', [T(1, Z, N), T(-1, Z - 2, N - 2), [-1, 'ME(⁴He)', MEa]], D.qa);
        show('δ₂ₙ', [T(1, Z, N - 2), T(-2, Z, N), T(1, Z, N + 2)], D.d2n);
        if (D.d3n) out.append(eq('Δ³ₙ = ' + num(D.d3n.v) + (D.d3n.e == null ? '' : ' ± ' + num(D.d3n.e)) + ' keV' + (D.d3n.est ? '  #' : '')));
        if (D.vpn) out.append(eq('δVpn = ' + num(D.vpn.v) + (D.vpn.e == null ? '' : ' ± ' + num(D.vpn.e)) + ' keV' + (D.vpn.est ? '  #' : '')));
        out.append(tip(w('The quoted σ comes from the site’s mass surface and may differ from a simple sum in quadrature because of correlations.', '所列 σ 来自网站的质量面计算，因相关性可能与简单平方和不同。', 'σ voi poiketa neliösummasta korrelaatioiden vuoksi.', 'σ kann wegen Korrelationen von der quadratischen Summe abweichen.', 'σ peut différer d’une somme quadratique à cause des corrélations.', '相関のため σ は単純な二乗和と異なる場合があります。')));
      }
      go.onclick = run;
      input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); run(); } };
      d.append(input, go, chips, out);
      d.addEventListener('toggle', () => { if (d.open && !out.childElementCount) run(); });
      return d;
    }

    function stencil(terms) {
      const zs = terms.map(t => t[0]), ns = terms.map(t => t[1]);
      const lo = a => Math.min(0, ...a), hi = a => Math.max(0, ...a);
      const table = el('table', { class: 'nc-hb-stencil' });
      const head = el('tr', {}, el('th', { text: 'ΔZ \\ ΔN' }));
      for (let n = lo(ns); n <= hi(ns); n++) head.append(el('th', { text: (n > 0 ? '+' : '') + n }));
      table.append(head);
      for (let z = hi(zs); z >= lo(zs); z--) {
        const row = el('tr', {}, el('th', { text: (z > 0 ? '+' : '') + z }));
        for (let n = lo(ns); n <= hi(ns); n++) {
          const t = terms.find(x => x[0] === z && x[1] === n);
          const cls = [t ? (t[2] > 0 ? 'nc-hb-plus' : 'nc-hb-minus') : '', z === 0 && n === 0 ? 'nc-hb-anchor' : ''].join(' ').trim();
          row.append(el('td', cls ? { class: cls, text: t ? String(t[2]) : '' } : {}));
        }
        table.append(row);
      }
      return el('div', { class: 'nc-hb-wrap' }, table);
    }

    function searchable(title, items) {
      const d = folder(title + ' (' + items.length + ')', false);
      const q = el('input', { type: 'search', placeholder: w('Search…', '搜索…', 'Hae…', 'Suchen…', 'Chercher…', '検索…'), 'aria-label': title });
      const list = el('div');
      for (const item of items) {
        const one = folder(item.name, false);
        one.dataset.search = (item.name + ' ' + item.text).toLowerCase();
        for (const line of item.text.split('\n').filter(Boolean)) one.append(p(line));
        if (item.terms) {
          const show = () => { if (one.open && !one.querySelector('table')) one.append(stencil(item.terms)); };
          one.addEventListener('toggle', show);
        }
        list.append(one);
      }
      q.oninput = () => { const s = q.value.trim().toLowerCase(); for (const one of list.children) one.hidden = !!s && !one.dataset.search.includes(s); };
      d.append(q, list);
      return d;
    }

    function hints() {
      const d = folder(w('6 · Reading the plots: quick hints', '6 · 读图技巧', '6 · Vinkkejä kuvien lukemiseen', '6 · Tipps zum Lesen der Plots', '6 · Conseils de lecture', '6 · 図の読み方'), false);
      for (const s of [
        w('Start with “Mass precision”: it shows where new mass measurements matter most.', '先看“质量精度”：可看出哪里最需要新的质量测量。', 'Aloita massatarkkuudesta.', 'Mit der Massenpräzision beginnen.', 'Commencez par la précision des masses.', 'まず質量精度を見ます。'),
        w('Plot chains (isotopes for S₂ₙ, isotones for S₂ₚ) to see trends; a single point rarely tells much.', '用链图看趋势（同位素链看 S₂ₙ，同中子素链看 S₂ₚ）；单点信息很少。', 'Katso ketjuja, älä yksittäisiä pisteitä.', 'Ketten zeigen Trends besser als Einzelpunkte.', 'Les chaînes montrent mieux les tendances.', '核種系列の傾向を見ます。'),
        w('Turn off extrapolated values to see what is really measured.', '关闭外推值，查看哪些是真正实测的。', 'Piilota ekstrapoloidut arvot.', 'Extrapolierte Werte ausblenden.', 'Masquez les valeurs extrapolées.', '外挿値を隠して実測を確認します。'),
        w('Compare mass models where masses are unmeasured: their spread is a rough guide to model uncertainty.', '在无实测处比较多个质量模型：其分散度可粗略反映模型不确定性。', 'Vertaa malleja: hajonta kertoo epävarmuudesta.', 'Modellstreuung gibt ein grobes Unsicherheitsmaß.', 'La dispersion des modèles indique leur incertitude.', '模型間のばらつきは不確かさの目安です。'),
        w('Keyboard: M magic lines, I isomers, L legend, D colour, C classes, S search, G fit.', '键盘：M 幻数线，I 同核异能素，L 图例，D 颜色，C 分级，S 搜索，G 适应窗口。', 'Näppäimet: M, I, L, D, C, S, G.', 'Tasten: M, I, L, D, C, S, G.', 'Clavier : M, I, L, D, C, S, G.', 'キー：M, I, L, D, C, S, G。')
      ]) d.append(tip(s));
      const old = api.evaluation === '2020';
      const cite = 'AME' + api.evaluation + ' (I) & (II), Chin. Phys. C ' + (old ? '45, 030002 & 030003 (2021)' : '50, 120002 & 120003 (2026)') +
        ' · NUBASE' + api.evaluation + ', Chin. Phys. C ' + (old ? '45, 030001 (2021)' : '50, 120001 (2026)') + ' · ' +
        (old ? 'CODATA 2018: E. Tiesinga et al., Rev. Mod. Phys. 93, 025010 (2021)' : 'CODATA 2022: P. J. Mohr et al., Rev. Mod. Phys. 97, 025002 (2025)') +
        ' · D. Lunney, J. M. Pearson, C. Thibault, Rev. Mod. Phys. 75, 1021 (2003).';
      d.append(p(w('Sources: ', '来源：', 'Lähteet: ', 'Quellen: ', 'Sources : ', '出典：') + cite));
      return d;
    }

    function build() {
      const body = el('div');
      body.append(p(w('Open a folder. Every formula below is what the plots on this page compute.', '展开任一文件夹。下列公式即本页绘图所用的计算。', 'Avaa kansio. Kaavat ovat samat kuin kuvissa.', 'Ordner öffnen. Die Formeln entsprechen den Plots.', 'Ouvrez un dossier. Les formules sont celles des graphiques.', 'フォルダーを開いてください。図と同じ式です。')));
      body.append(derivations(), worked(),
        searchable(w('3 · Every plotted quantity', '3 · 全部绘图物理量', '3 · Kaikki piirrettävät suureet', '3 · Alle Plotgrößen', '3 · Toutes les grandeurs tracées', '3 · すべての物理量'), api.quantities()),
        searchable(w('4 · Mass filters and their neighbour patterns', '4 · 质量滤波器及其邻核模板', '4 · Massasuodattimet ja naapurikuviot', '4 · Massenfilter und Nachbarmuster', '4 · Filtres de masse et voisins', '4 · 質量フィルターと近傍パターン'), api.massFilters()),
        searchable(w('5 · “Show” selections on the chart', '5 · 核素图“显示”筛选项', '5 · Kartan näyttösuodattimet', '5 · Anzeigefilter der Karte', '5 · Filtres d’affichage', '5 · 表示フィルター'), api.selections()),
        hints());
      root.append(body);
    }
  }
  host.ZGChartHandbook = { mount };
})(window);
