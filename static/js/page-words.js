/* Words that the CoN_PT and trap_funs pages still show in English, in the language of the page.
   TABLE: English text -> [zh, fi, de, ja, fr]; null = the page has its own wording (or the word is the same).
   PATTERNS: texts with numbers. ELEMENTS: element names of the chart's list and small periodic table. The rest of the file replaces matching text nodes and labels in the DOM.
   A new entry needs one line in TABLE; tests/page_words.test.cjs checks digits, symbols and completeness. */
"use strict";
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  // Two tools on one page may both ask for this file: start once.
  if (root && root.document && root.MutationObserver && !root.ZGPageWords) (root.ZGPageWords = api).start(root);
})(typeof window === "undefined" ? null : window, function () {
  const LANGS = ["zh", "fi", "de", "ja", "fr"];

  const TABLE = {
    /* ---- chart page: header, data sources, options ---- */
    "δ₂ₙ (shell gap)": ["δ₂ₙ（壳隙）", "δ₂ₙ (kuoriaukko)", "δ₂ₙ (Schalenlücke)", "δ₂ₙ（殻ギャップ）", "δ₂ₙ (écart de couche)"],
    "δ₂ₚ (shell gap)": ["δ₂ₚ（壳隙）", "δ₂ₚ (kuoriaukko)", "δ₂ₚ (Schalenlücke)", "δ₂ₚ（殻ギャップ）", "δ₂ₚ (écart de couche)"],
    "Constants CSV": ["常数 CSV", "Vakiot (CSV)", "Konstanten (CSV)", "定数 CSV", "Constantes (CSV)"],
    "Reference masses CSV": ["参考质量 CSV", "Viitemassat (CSV)", "Referenzmassen (CSV)", "参照質量 CSV", "Masses de référence (CSV)"],
    "AME2026 + NUBASE2026 (default)": ["AME2026 + NUBASE2026（默认）", "AME2026 + NUBASE2026 (oletus)", "AME2026 + NUBASE2026 (Standard)", "AME2026 + NUBASE2026（標準）", "AME2026 + NUBASE2026 (par défaut)"],
    "AME2020 + NUBASE2020 (historical)": ["AME2020 + NUBASE2020（历史版本）", "AME2020 + NUBASE2020 (aiempi versio)", "AME2020 + NUBASE2020 (frühere Ausgabe)", "AME2020 + NUBASE2020（旧版）", "AME2020 + NUBASE2020 (version antérieure)"],
    "AME2020 (historical)": ["AME2020（历史版本）", "AME2020 (aiempi versio)", "AME2020 (frühere Ausgabe)", "AME2020（旧版）", "AME2020 (version antérieure)"],
    "AME2026 (historical)": ["AME2026（历史版本）", "AME2026 (aiempi versio)", "AME2026 (frühere Ausgabe)", "AME2026（旧版）", "AME2026 (version antérieure)"],
    "AME2026 · official masses, reaction energies, NUBASE states": ["AME2026 · 官方质量、反应能与 NUBASE 核态", "AME2026 · viralliset massat, reaktioenergiat ja NUBASE-tilat", "AME2026 · offizielle Massen, Reaktionsenergien und NUBASE-Zustände", "AME2026 · 公式の質量、反応エネルギー、NUBASE の核状態", "AME2026 · masses officielles, énergies de réaction et états NUBASE"],
    "AME2026 / NUBASE2026 (official)": ["AME2026 / NUBASE2026（官方）", "AME2026 / NUBASE2026 (virallinen)", "AME2026 / NUBASE2026 (offiziell)", "AME2026 / NUBASE2026（公式）", "AME2026 / NUBASE2026 (officiel)"],
    "AME2026 rounded published table": ["AME2026 已发表的舍入表", "AME2026: julkaistu pyöristetty taulukko", "AME2026: veröffentlichte gerundete Tabelle", "AME2026 公表された丸め値の表", "AME2026 : table publiée, valeurs arrondies"],
    "AME2020 archive": ["AME2020 存档", "AME2020-arkisto", "AME2020-Archiv", "AME2020 アーカイブ", "Archive AME2020"],
    "RBF method": ["RBF 方法", "RBF-menetelmä", "RBF-Methode", "RBF 法", "Méthode RBF"],
    "Erratum (2023)": ["勘误（2023）", "Oikaisu (2023)", null, "正誤表（2023）", null],
    "β₂ (model)": ["β₂（模型）", "β₂ (malli)", "β₂ (Modell)", "β₂（模型）", "β₂ (modèle)"],
    "FRDM1992 (published 1995)": ["FRDM1992（1995 年发表）", "FRDM1992 (julkaistu 1995)", "FRDM1992 (veröffentlicht 1995)", "FRDM1992（1995 年発表）", "FRDM1992 (publié en 1995)"],
    "FRDM2012 (published 2016)": ["FRDM2012（2016 年发表）", "FRDM2012 (julkaistu 2016)", "FRDM2012 (veröffentlicht 2016)", "FRDM2012（2016 年発表）", "FRDM2012 (publié en 2016)"],
    "ME(AME) − ME(model)": ["ME(AME) − ME(模型)", "ME(AME) − ME(malli)", "ME(AME) − ME(Modell)", "ME(AME) − ME(模型)", "ME(AME) − ME(modèle)"],
    "Mass-filter physics, worked examples and saving/loading · 质量滤波原理与示例": ["质量滤波：物理原理、示例与保存／载入", "Massasuodattimet: fysiikka, esimerkit ja tallennus/lataus", "Massenfilter: Physik, Beispiele und Speichern/Laden", "質量フィルター：物理、計算例、保存／読み込み", "Filtres de masse : physique, exemples et enregistrement/chargement"],
    "Magenta": [null, null, null, "マゼンタ", null],
    "auto": ["自动", null, null, "自動", null],
    "min": ["最小", null, null, "最小", null],
    "max": ["最大", null, null, "最大", null],
    "N min": ["N 最小", null, null, "N 最小", null],
    "N max": ["N 最大", null, null, "N 最大", null],
    "Z min": ["Z 最小", null, null, "Z 最小", null],
    "Z max": ["Z 最大", null, null, "Z 最大", null],
    "x min": ["x 最小", null, null, "x 最小", null],
    "x max": ["x 最大", null, null, "x 最大", null],
    "y min": ["y 最小", null, null, "y 最小", null],
    "y max": ["y 最大", null, null, "y 最大", null],
    /* ---- chart page: overlay lines, shortcuts, links ---- */
    "Reset overlays": [null, "Palauta viivat", "Linien zurücksetzen", "重ね描きをリセット", "Réinitialiser les tracés"],
    "Clear overlays": [null, "Poista viivat", "Linien ausblenden", "重ね描きを消す", "Effacer les tracés"],
    "Magic-number lines": ["幻数线", "Maagisten lukujen viivat", "Linien der magischen Zahlen", "魔法数の線", "Lignes des nombres magiques"],
    "all off": ["全部关闭", "kaikki pois", "alle aus", "すべてオフ", "tous désactivés"],
    "No-value boxes on": ["无数值格点：显示", "arvottomat ruudut näkyvissä", "Zellen ohne Wert ein", "値なしセル：表示", "cases sans valeur affichées"],
    "No-value boxes off": ["无数值格点：隐藏", "arvottomat ruudut piilossa", "Zellen ohne Wert aus", "値なしセル：非表示", "cases sans valeur masquées"],
    "Drips enabled": ["滴线：显示", "tippurajat näkyvissä", "Abbruchlinien ein", "ドリップ線：表示", "limites de liaison affichées"],
    "Drips hidden": ["滴线：隐藏", "tippurajat piilossa", "Abbruchlinien aus", "ドリップ線：非表示", "limites de liaison masquées"],
    "Mass background on": ["质量背景：显示", "massatausta näkyvissä", "Massenhintergrund ein", "質量の背景：表示", "fond de masses affiché"],
    "Mass background off": ["质量背景：隐藏", "massatausta piilossa", "Massenhintergrund aus", "質量の背景：非表示", "fond de masses masqué"],
    "Unlisted lattice outlines": ["空格轮廓", "tyhjien ruutujen ääriviivat", "leere Rasterkonturen", "未収録マスの輪郭", "contours des cases non répertoriées"],
    "Keyboard": ["键盘", "Näppäimistö", "Tastatur", "キーボード", "Clavier"],
    "Close": ["关闭", "Sulje", "Schließen", "閉じる", "Fermer"],
    "Touch: double tap the figure to open the letter input, or use these buttons.": ["触屏：双击图形打开字母输入；也可直接使用按钮。", "Kosketusnäyttö: avaa kirjainsyöttö kaksoisnapauttamalla kuvaa tai käytä näitä painikkeita.", "Touchscreen: Zweimal auf die Abbildung tippen öffnet die Buchstabeneingabe; oder diese Tasten verwenden.", "タッチ操作：図をダブルタップすると文字入力が開きます。ボタンも使えます。", "Écran tactile : touchez deux fois la figure pour ouvrir la saisie de lettres, ou utilisez ces boutons."],
    "Figure shortcuts": ["图形快捷键", "Kuvan pikanäppäimet", "Tastenkürzel der Abbildung", "図のショートカット", "Raccourcis de la figure"],
    "Type a letter shortcut": ["输入字母快捷键", "Kirjoita pikanäppäimen kirjain", "Buchstabenkürzel eingeben", "ショートカットの文字を入力", "Saisir la lettre d’un raccourci"],
    "Type a shortcut": ["输入快捷键", "Kirjoita pikanäppäin", "Kürzel eingeben", "ショートカットを入力", "Saisir un raccourci"],
    "M · magic": ["M · 幻数", "M · maagiset", "M · magisch", "M · 魔法数", "M · magiques"],
    "P · Z parity": ["P · Z 奇偶", "P · Z:n pariteetti", "P · Z-Parität", "P · Z の偶奇", "P · parité de Z"],
    "N · N parity": ["N · N 奇偶", "N · N:n pariteetti", "N · N-Parität", "N · N の偶奇", "N · parité de N"],
    "I · isomers": ["I · 同核异能态", "I · isomeerit", "I · Isomere", "I · 核異性体", "I · isomères"],
    "L · legend": ["L · 图例", "L · selite", "L · Legende", "L · 凡例", "L · légende"],
    "D · colour": ["D · 着色", "D · väritys", "D · Farbe", "D · 色分け", "D · couleur"],
    "C · classes": ["C · 分类", "C · luokat", "C · Klassen", "C · クラス", null],
    "S · search": ["S · 搜索", "S · haku", "S · Suche", "S · 検索", "S · recherche"],
    "G · fit": ["G · 全图", "G · koko kuva", "G · Gesamtansicht", "G · 全体表示", "G · vue entière"],
    "E · errors": ["E · 误差", "E · virheet", "E · Fehlerbalken", "E · 誤差", "E · erreurs"],
    "L · lines": ["L · 连线", "L · viivat", "L · Linien", "L · 線", "L · lignes"],
    "R · residuals": ["R · 残差", "R · jäännökset", "R · Residuen", "R · 残差", "R · résidus"],
    "U · uncertainty": ["U · 不确定度", "U · epävarmuus", "U · Unsicherheit", "U · 不確かさ", "U · incertitude"],
    "Odd-even staggering (OES) pages:": ["奇偶交错（OES）页面：", null, null, null, null],
    "Laboratory": ["实验室", null, null, null, null],
    "Paper figures (47) + CSV": ["论文图（47）+ CSV", null, null, null, null],
    "Paper 3D plots": ["论文三维图", null, null, null, null],
    "LD5 / LD9 fits": ["LD5 / LD9 拟合", null, null, null, null],
    /* ---- chart page: measured masses and chain plot ---- */
    "mass · u · CSV": ["质量 · u · CSV", "massa · u · CSV", "Masse · u · CSV", "質量 · u · CSV", "masse · u · CSV"],
    "mass CSV": ["质量 CSV", "massa-CSV", "Massen-CSV", "質量 CSV", "CSV des masses"],
    "New": ["新值", "Uusi", "Neu", "新規", "Nouveau"],
    "New + AME2026": ["新值 + AME2026", "Uusi + AME2026", "Neu + AME2026", "新規 + AME2026", "Nouveau + AME2026"],
    "Eₓ from ME": ["由 ME 求得的 Eₓ", "Eₓ ME:stä", "Eₓ aus ME", "ME から求めた Eₓ", "Eₓ tirée de ME"],
    "Δ(new − AME)": ["Δ（新值 − AME）", "Δ(uusi − AME)", "Δ(neu − AME)", "Δ（新規 − AME）", "Δ(nouveau − AME)"],
    "Neighbouring chains": ["相邻链范围", "Naapuriketjut", "Benachbarte Ketten", "隣接する系列", "Chaînes voisines"],
    "Centre only": ["仅中心链", "Vain keskiketju", "Nur mittlere Kette", "中心の系列のみ", "Chaîne centrale seule"],
    "Plot nearby chains": ["绘制相邻链", "Piirrä naapuriketjut", "Nachbarketten zeichnen", "隣接系列を描画", "Tracer les chaînes voisines"],
    "Select a nucleus on the chart or load a manuscript example first.": ["请先在核素图中选择一个核素或载入论文示例。", "Valitse ensin ydin kartalta tai lataa artikkelin esimerkki.", "Zuerst einen Kern in der Karte wählen oder ein Beispiel aus der Arbeit laden.", "先に核図表で核種を選ぶか、論文の例を読み込んでください。", "Choisissez d’abord un noyau sur la carte ou chargez un exemple de l’article."],
    "Shared gate": ["当前共享范围", "Yhteinen rajaus", "Gemeinsamer Bereich", "共有範囲", "Plage partagée"],
    "Shared gate off": ["共享范围未开启", "Yhteinen rajaus pois käytöstä", "Gemeinsamer Bereich aus", "共通範囲オフ", "Plage partagée désactivée"],
    "Shared gate off. Each example uses its own limits.": ["共享范围关闭。示例使用自身范围。", "Yhteinen rajaus pois käytöstä. Kukin esimerkki käyttää omia rajojaan.", "Gemeinsamer Bereich aus. Jedes Beispiel verwendet eigene Grenzen.", "共通範囲オフ。各例は固有の範囲を使います。", "Plage partagée désactivée. Chaque exemple utilise ses propres limites."],
    "Imported-only coordinate: absent from the evaluated catalogue and selected model. No evaluated mass or nuclear-state identity is inferred.": ["仅有导入坐标：评价目录和所选模型中均无此核素。不推断评价质量或核态归属。", "Vain tuotu koordinaatti: puuttuu arvioidusta luettelosta ja valitusta mallista. Arvioitua massaa tai ydintilaa ei päätellä.", "Nur importierte Koordinate: fehlt im evaluierten Katalog und im gewählten Modell. Weder evaluierte Masse noch Kernzustand werden abgeleitet.", "インポートのみの座標：評価カタログと選択模型にありません。評価質量や核状態は推定しません。", "Coordonnée importée seule : absente du catalogue évalué et du modèle choisi. Aucune masse évaluée ni aucun état nucléaire n’en est déduit."],
    "Imported/experimental uncertainty bands": ["实验/导入不确定度带", "Tuotujen/kokeellisten arvojen epävarmuusvyöt", "Unsicherheitsbänder importierter/experimenteller Werte", "インポート値／実験値の不確かさ帯", "Bandes d’incertitude des valeurs importées/expérimentales"],
    "Residual points against AME": ["对 AME 的残差点", "Jäännöspisteet AME:hen verrattuna", "Residuenpunkte gegen AME", "AME に対する残差点", "Résidus par rapport à AME"],
    "No plot points: check chain selection, ranges, filters and enabled series.": ["无绘图点：请检查核素链、范围、筛选和数据系列。", "Ei piirrettäviä pisteitä: tarkista ketjun valinta, rajat, suodattimet ja sarjat.", "Keine Datenpunkte: Kettenauswahl, Bereiche, Filter und aktive Reihen prüfen.", "描画点がありません：系列の選択、範囲、フィルター、表示系列を確認してください。", "Aucun point à tracer : vérifiez la chaîne choisie, les plages, les filtres et les séries activées."],
    "Custom observable: no AME or mass-model reference. Select mass excess or another supported quantity to restore comparison.": ["自定义物理量无 AME 或质量模型参比；选择质量过剩等物理量恢复比较。", "Oma suure: ei AME- tai massamallivertailua. Vertailu palaa, kun valitset massaylijäämän tai muun tuetun suureen.", "Eigene Größe: kein Bezug zu AME oder Massenmodell. Massenexzess oder eine andere unterstützte Größe wählen, um den Vergleich wiederherzustellen.", "カスタム物理量：AME や質量模型の参照値がありません。質量超過など対応する量を選ぶと比較に戻ります。", "Grandeur personnalisée : pas de référence AME ni de modèle de masse. Choisissez l’excès de masse ou une autre grandeur prise en charge pour rétablir la comparaison."],
    "Chain X coordinate": ["链图 X 坐标", "Ketjun x-koordinaatti", "x-Koordinate der Kette", "系列図の X 座標", "Coordonnée x de la chaîne"],
    "X · automatic": ["X · 自动", "X · automaattinen", "X · automatisch", "X · 自動", "X · automatique"],
    /* ---- chart page: shell-closure workspace ---- */
    "Shell closures · Z / N": ["壳闭合 · Z / N", "Suljetut kuoret · Z / N", "Schalenabschlüsse · Z / N", "閉殻 · Z / N", "Fermetures de couches · Z / N"],
    "Shell policy defines valence particles and holes; it does not change masses or filter nuclei. Try the Ca example, compare the coordinate counts below, and apply the revised policy. To restrict nuclei, use the separate N/Z gate. To plot a mass quantity, open Shell explorer. Candidate closures are hypotheses, not proof of magicity.": [
      "壳闭合方案决定价粒子与价空穴的计数；它不改变质量，也不筛选核素。可先试用 Ca 示例，比较下方的坐标计数，再应用修改后的方案。要限制核素，请使用独立的 N/Z 范围；要绘制质量相关量，请打开“壳结构探索”。候选壳闭合只是假设，并非幻数的证明。",
      "Kuorivalinta määrittää valenssihiukkaset ja -aukot; se ei muuta massoja eikä suodata ytimiä. Kokeile Ca-esimerkkiä, vertaa alla olevia lukumääriä ja ota muutettu valinta käyttöön. Rajaa ytimiä erillisellä N/Z-rajauksella. Piirrä massasuure avaamalla Kuoritutkimus. Ehdotetut suljetut kuoret ovat oletuksia, eivät todiste maagisuudesta.",
      "Die Schalenfestlegung bestimmt Valenzteilchen und -löcher; sie ändert keine Massen und filtert keine Kerne. Das Ca-Beispiel ausprobieren, die Zählungen unten vergleichen und die geänderte Festlegung anwenden. Kerne werden mit dem getrennten N/Z-Bereich eingeschränkt. Zum Zeichnen einer Massengröße die Schalenanalyse öffnen. Mögliche Abschlüsse sind Hypothesen, kein Beweis für magische Zahlen.",
      "閉殻設定は価核子（粒子と空孔）の数え方を決めるもので、質量の変更や核種の選別は行いません。Ca の例を試し、下の計数を比べてから、変更した設定を適用してください。核種を制限するには別の N/Z 範囲を、質量に関する量を描くには「殻構造探索」を使います。候補の閉殻は仮説であり、魔法数の証明ではありません。",
      "Le choix des fermetures définit les particules et les trous de valence ; il ne modifie pas les masses et ne filtre pas les noyaux. Essayez l’exemple Ca, comparez les comptages ci-dessous, puis appliquez le choix modifié. Pour restreindre les noyaux, utilisez la plage N/Z séparée. Pour tracer une grandeur de masse, ouvrez l’Exploration des couches. Les fermetures candidates sont des hypothèses, pas une preuve de magicité."],
    "Shell policy example": ["壳闭合方案示例", "Kuorivalinnan esimerkki", "Beispiel für eine Schalenfestlegung", "閉殻設定の例", "Exemple de choix des fermetures"],
    "Stage example…": ["载入示例草稿…", "Lataa esimerkki luonnokseen…", "Beispiel in den Entwurf laden…", "例を下書きに読み込む…", "Charger un exemple en brouillon…"],
    "Standard reference": ["标准参考", "Vakioviite", "Standardreferenz", "標準の基準", "Référence standard"],
    "Light nuclei · test Z=14, N=16": ["轻核 · 检验 Z=14、N=16", "Kevyet ytimet · kokeile Z=14, N=16", "Leichte Kerne · Test Z=14, N=16", "軽い核 · Z=14、N=16 を検証", "Noyaux légers · tester Z=14, N=16"],
    "Neutron-rich Ca · test N=32,34": ["丰中子 Ca · 检验 N=32、34", "Neutronirikas Ca · kokeile N=32, 34", "Neutronenreiches Ca · Test N=32, 34", "中性子過剰 Ca · N=32、34 を検証", "Ca riche en neutrons · tester N=32, 34"],
    "N=40 and Z=40 hypothesis": ["N=40 与 Z=40 假设", "Oletus N=40 ja Z=40", "Hypothese N=40 und Z=40", "N=40 と Z=40 の仮説", "Hypothèse N=40 et Z=40"],
    "Rare earth · test Z=64, N=64": ["稀土区 · 检验 Z=64、N=64", "Harvinaiset maametallit · kokeile Z=64, N=64", "Seltene Erden · Test Z=64, N=64", "希土類 · Z=64、N=64 を検証", "Terres rares · tester Z=64, N=64"],
    "Heavy nuclei · test Z=100, N=184 (geometry only at N=184)": ["重核 · 检验 Z=100、N=184（N=184 处仅几何）", "Raskaat ytimet · kokeile Z=100, N=184 (N=184: vain geometria)", "Schwere Kerne · Test Z=100, N=184 (bei N=184 nur Geometrie)", "重い核 · Z=100、N=184 を検証（N=184 は座標の計算のみ）", "Noyaux lourds · tester Z=100, N=184 (géométrie seule à N=184)"],
    "Try a candidate closure": ["试用候选壳闭合", "Kokeile ehdotettua suljettua kuorta", "Möglichen Schalenabschluss testen", "候補の閉殻を試す", "Essayer une fermeture candidate"],
    "Add candidate…": ["添加候选…", "Lisää ehdokas…", "Kandidat hinzufügen…", "候補を追加…", "Ajouter une candidate…"],
    "Apply closure policy": ["应用壳闭合方案", "Käytä kuorivalintaa", "Schalenfestlegung anwenden", "閉殻設定を適用", "Appliquer le choix des fermetures"],
    "Restore standard policy": ["恢复标准方案", "Palauta vakiovalinta", "Standardfestlegung wiederherstellen", "標準の設定に戻す", "Rétablir le choix standard"],
    "Discard draft": ["放弃草稿", "Hylkää luonnos", "Entwurf verwerfen", "下書きを破棄", "Abandonner le brouillon"],
    "none": ["无", "ei mitään", "keine", "なし", "aucune"],
    "any": ["不限", "rajaton", "beliebig", "制限なし", "sans limite"],
    "Shared physical gate · main CoN / 3D / 2D / chains": ["共享物理范围 · 主核素图 / 3D / 2D / 链图", "Yhteinen fysikaalinen rajaus · pääkartta / 3D / 2D / ketjut", "Gemeinsamer physikalischer Bereich · Hauptkarte / 3D / 2D / Ketten", "共通の物理範囲 · 核図表 / 3D / 2D / 系列", "Plage physique partagée · carte principale / 3D / 2D / chaînes"],
    "Bounds are inclusive. Blank means unbounded. Applying only the gate preserves the current Studio view and other filters. Closure policy and gate are independent.": [
      "端点均包含；留空表示不限。仅应用范围时，保留 Studio 当前视图和其他筛选。壳闭合方案与范围相互独立。",
      "Rajat sisältyvät alueeseen; tyhjä = rajoittamaton. Pelkän rajauksen käyttö säilyttää Studion nykyisen näkymän ja muut suodattimet. Kuorivalinta ja rajaus ovat toisistaan riippumattomia.",
      "Grenzen inklusiv; leer = unbegrenzt. Wird nur der Bereich angewendet, bleiben die aktuelle Studio-Ansicht und andere Filter erhalten. Schalenfestlegung und Bereich sind unabhängig.",
      "端点を含みます。空欄は無制限です。範囲だけを適用すると、Studio の現在の表示と他のフィルターは保たれます。閉殻設定と範囲は独立です。",
      "Bornes incluses ; vide = sans limite. Appliquer seulement la plage conserve la vue actuelle du Studio et les autres filtres. Le choix des fermetures et la plage sont indépendants."],
    "Apply gate only": ["仅应用范围", "Käytä vain rajausta", "Nur Bereich anwenden", "範囲のみ適用", "Appliquer seulement la plage"],
    "Copy active gate": ["复制当前范围", "Kopioi nykyinen rajaus", "Aktiven Bereich kopieren", "現在の範囲をコピー", "Copier la plage active"],
    "Gate off": ["关闭范围", "Poista rajaus", "Bereich aus", "範囲オフ", "Désactiver la plage"],
    "Open Shell explorer · build / export plots": ["打开壳结构探索 · 绘图／导出", "Avaa Kuoritutkimus · piirrä / vie kuvia", "Schalenanalyse öffnen · Abbildungen erstellen / exportieren", "殻構造探索を開く · 図の作成／書き出し", "Ouvrir l’Exploration des couches · créer / exporter des figures"],
    "Closed = 0. Ties use particles. Beyond the last closure only particles are defined. Nₚ × Nₙ, sum and P use unsigned nearest counts; P at 0/0 is missing. Folded X uses markers only. Unknown is blank, not zero.": [
      "闭壳 = 0；等距时取粒子。最后一个壳闭合之外只定义粒子。Nₚ × Nₙ、二者之和与 P 使用不带符号的最近壳计数；P 在 0/0 处为缺失。折叠 X 坐标只画标记点。未知为空白，而不是零。",
      "Suljettu kuori = 0. Tasatilanteessa käytetään hiukkasia. Viimeisen suljetun kuoren jälkeen vain hiukkaset on määritelty. Nₚ × Nₙ, summa ja P käyttävät etumerkittömiä lähimmän kuoren lukuja; P puuttuu, kun se on 0/0. Taitettu x-akseli näyttää vain merkit. Tuntematon on tyhjä, ei nolla.",
      "Schalenabschluss = 0. Bei Gleichstand gelten Teilchen. Jenseits des letzten Abschlusses sind nur Teilchen definiert. Nₚ × Nₙ, Summe und P verwenden vorzeichenlose Zählungen zur nächsten Schale; P bei 0/0 fehlt. Gefaltetes X zeigt nur Marker. Unbekannt bleibt leer, nicht null.",
      "閉殻 = 0。等距離の場合は粒子とします。最後の閉殻より先では粒子だけを定義します。Nₚ × Nₙ、和、P には符号なしの最寄り殻の数を使い、0/0 の P は欠損です。折り返した X では点だけを表示します。不明は空欄で、0 ではありません。",
      "Couche fermée = 0. À égalité, on compte des particules. Au-delà de la dernière fermeture, seules les particules sont définies. Nₚ × Nₙ, la somme et P utilisent les comptages non signés jusqu’à la couche la plus proche ; P à 0/0 est manquant. L’axe X replié n’affiche que des marqueurs. L’inconnu est laissé vide, pas mis à zéro."],
    "Save / load closure table (CSV / TXT)": ["保存／载入壳闭合表（CSV / TXT）", "Tallenna / lataa kuoritaulukko (CSV / TXT)", "Abschlusstabelle speichern / laden (CSV / TXT)", "閉殻表の保存／読み込み（CSV / TXT）", "Enregistrer / charger la table des fermetures (CSV / TXT)"],
    "Exports the applied policy. Load or paste an axis,closure table to stage edits; Apply is required to change the plot.": [
      "导出已应用的方案。载入或粘贴 axis,closure 表可生成草稿；须点击“应用”才会改变图形。",
      "Vie käytössä olevan valinnan. Lataa tai liitä axis,closure-taulukko luonnokseksi; kuva muuttuu vasta, kun otat sen käyttöön.",
      "Exportiert die angewendete Festlegung. Eine axis,closure-Tabelle laden oder einfügen, um einen Entwurf anzulegen; erst „Anwenden“ ändert die Abbildung.",
      "適用中の設定を書き出します。axis,closure 形式の表を読み込むか貼り付けると下書きになり、「適用」を押すまで図は変わりません。",
      "Exporte le choix appliqué. Chargez ou collez une table axis,closure pour préparer un brouillon ; il faut l’appliquer pour modifier la figure."],
    "Closure policy table": ["壳闭合方案表", "Kuorivalinnan taulukko", "Tabelle der Schalenfestlegung", "閉殻設定の表", "Table du choix des fermetures"],
    "Stage table": ["表格转为草稿", "Taulukko luonnokseksi", "Tabelle als Entwurf übernehmen", "表を下書きにする", "Mettre la table en brouillon"],
    "Save policy CSV": ["保存方案 CSV", "Tallenna valinta (CSV)", "Festlegung speichern (CSV)", "設定を保存（CSV）", "Enregistrer le choix (CSV)"],
    "Save policy TXT": ["保存方案 TXT", "Tallenna valinta (TXT)", "Festlegung speichern (TXT)", "設定を保存（TXT）", "Enregistrer le choix (TXT)"],
    "Load policy file": ["载入方案文件", "Lataa valintatiedosto", "Festlegungsdatei laden", "設定ファイルを読み込む", "Charger un fichier de choix"],
    "Coordinate examples / user input / count report": ["坐标示例／用户输入／计数报告", "Koordinaattiesimerkit / oma syöte / lukumäärät", "Koordinatenbeispiele / eigene Eingabe / Zählbericht", "座標の例／ユーザー入力／計数結果", "Exemples de coordonnées / saisie / rapport de comptage"],
    "Enter Z,N rows (CSV or tab-separated TXT). Counts below use the applied policy, independent of evaluated masses. Download includes both closure lists and all valence definitions per row.": [
      "输入 Z,N 行（CSV 或制表符分隔的 TXT）。下方计数使用已应用的方案，与评价质量无关。下载文件每行包含两组壳闭合数及全部价核子定义。",
      "Syötä Z,N-rivit (CSV tai sarkaimin eroteltu TXT). Alla olevat lukumäärät käyttävät käytössä olevaa valintaa eivätkä riipu arvioiduista massoista. Ladattavassa tiedostossa on joka rivillä molemmat kuoriluettelot ja kaikki valenssimääritelmät.",
      "Z,N-Zeilen eingeben (CSV oder TXT mit Tabulatoren). Die Zählungen unten verwenden die angewendete Festlegung, unabhängig von evaluierten Massen. Der Download enthält je Zeile beide Abschlusslisten und alle Valenzdefinitionen.",
      "Z,N の行を入力します（CSV またはタブ区切り TXT）。下の計数は適用中の設定を使い、評価質量には依存しません。ダウンロードには各行に両方の閉殻リストとすべての価核子の定義が入ります。",
      "Saisissez des lignes Z,N (CSV ou TXT avec tabulations). Les comptages ci-dessous utilisent le choix appliqué, indépendamment des masses évaluées. Le fichier téléchargé contient, à chaque ligne, les deux listes de fermetures et toutes les définitions de valence."],
    "User Z,N coordinate table": ["用户 Z,N 坐标表", "Oma Z,N-koordinaattitaulukko", "Eigene Z,N-Koordinatentabelle", "ユーザーの Z,N 座標表", "Table de coordonnées Z,N de l’utilisateur"],
    "Example nuclei": ["示例核素", "Esimerkkiytimet", "Beispielkerne", "例の核種", "Noyaux d’exemple"],
    "Doubly magic / nearby": ["双幻核及邻近核", "Kaksoismaagiset / lähellä", "Doppelt magisch / benachbart", "二重魔法核とその近く", "Doublement magiques / voisins"],
    "Ca isotopes, N=28–36": ["Ca 同位素，N=28–36", "Ca-isotoopit, N=28–36", "Ca-Isotope, N=28–36", "Ca 同位体、N=28–36", "Isotopes de Ca, N=28–36"],
    "Beyond last closure / N=184": ["最后壳闭合之外 / N=184", "Viimeisen suljetun kuoren jälkeen / N=184", "Jenseits des letzten Abschlusses / N=184", "最後の閉殻の先 / N=184", "Au-delà de la dernière fermeture / N=184"],
    "Mid-shell and boundary": ["壳中部与边界", "Kuoren keskiosa ja raja", "Schalenmitte und Grenze", "殻の中央と境界", "Milieu de couche et limite"],
    "Ni isotopes · N=28–50": ["Ni 同位素 · N=28–50", "Ni-isotoopit · N=28–50", "Ni-Isotope · N=28–50", "Ni 同位体 · N=28–50", "Isotopes de Ni · N=28–50"],
    "Sn isotopes · N=50–82": ["Sn 同位素 · N=50–82", "Sn-isotoopit · N=50–82", "Sn-Isotope · N=50–82", "Sn 同位体 · N=50–82", "Isotopes de Sn · N=50–82"],
    "Pb isotopes · N=120–130": ["Pb 同位素 · N=120–130", "Pb-isotoopit · N=120–130", "Pb-Isotope · N=120–130", "Pb 同位体 · N=120–130", "Isotopes de Pb · N=120–130"],
    "Load coordinate file": ["载入坐标文件", "Lataa koordinaattitiedosto", "Koordinatendatei laden", "座標ファイルを読み込む", "Charger un fichier de coordonnées"],
    "Calculate counts": ["计算计数", "Laske lukumäärät", "Zählungen berechnen", "計数を計算", "Calculer les comptages"],
    "Stage bounding gate from coordinates": ["由坐标生成外接范围草稿", "Rajaus koordinaateista luonnokseksi", "Umschließenden Bereich aus Koordinaten vorbereiten", "座標を囲む範囲を下書きにする", "Préparer la plage englobant les coordonnées"],
    "Save counts CSV": ["保存计数 CSV", "Tallenna lukumäärät (CSV)", "Zählungen speichern (CSV)", "計数を保存（CSV）", "Enregistrer les comptages (CSV)"],
    "Save counts TXT": ["保存计数 TXT", "Tallenna lukumäärät (TXT)", "Zählungen speichern (TXT)", "計数を保存（TXT）", "Enregistrer les comptages (TXT)"],
    "coordinate-only; no measured masses": ["仅坐标；无测量质量", "vain koordinaatit; ei mitattuja massoja", "nur Koordinaten; keine gemessenen Massen", "座標のみ、測定質量なし", "coordonnées seules ; aucune masse mesurée"],
    /* status lines of the shell-closure workspace */
    "Counts use applied policy; calculate to refresh.": ["计数使用已应用的方案；点击计算以刷新。", "Lukumäärät käyttävät käytössä olevaa valintaa; päivitä laskemalla.", "Die Zählungen verwenden die angewendete Festlegung; zum Aktualisieren berechnen.", "計数は適用中の設定によります。計算を押すと更新されます。", "Les comptages utilisent le choix appliqué ; recalculez pour actualiser."],
    "Review and press Apply": ["检查后点击“应用”", "Tarkista ja ota käyttöön", "Prüfen und anwenden", "確認して「適用」を押してください", "Vérifiez, puis appliquez"],
    "Example staged; review and press Apply": ["示例已载入草稿；检查后点击“应用”", "Esimerkki on luonnoksena; tarkista ja ota käyttöön", "Beispiel im Entwurf; prüfen und anwenden", "例を下書きに読み込みました。確認して「適用」を押してください", "Exemple en brouillon ; vérifiez, puis appliquez"],
    "Draft discarded; applied policy unchanged": ["草稿已放弃；已应用的方案不变", "Luonnos hylätty; käytössä oleva valinta ei muuttunut", "Entwurf verworfen; angewendete Festlegung unverändert", "下書きを破棄しました。適用中の設定は変わりません", "Brouillon abandonné ; choix appliqué inchangé"],
    "Active gate copied to draft": ["当前范围已复制到草稿", "Nykyinen rajaus kopioitu luonnokseen", "Aktiver Bereich in den Entwurf kopiert", "現在の範囲を下書きにコピーしました", "Plage active copiée dans le brouillon"],
    "Shared N/Z gate applied; existing plot controls retained": ["共享 N/Z 范围已应用；保留现有绘图设置", "Yhteinen N/Z-rajaus käytössä; kuvan muut asetukset säilyivät", "Gemeinsamer N/Z-Bereich angewendet; übrige Abbildungseinstellungen bleiben erhalten", "共通 N/Z 範囲を適用しました。図の他の設定は保たれます", "Plage N/Z partagée appliquée ; les autres réglages de la figure sont conservés"],
    "Shared gate disabled": ["共享范围已关闭", "Yhteinen rajaus poistettu käytöstä", "Gemeinsamer Bereich deaktiviert", "共通範囲を無効にしました", "Plage partagée retirée"],
    "Shared gate unavailable": ["共享范围不可用", "Yhteinen rajaus ei ole käytettävissä", "Gemeinsamer Bereich nicht verfügbar", "共通範囲は使えません", "Plage partagée indisponible"],
    "Invalid or unavailable shared gate; previous gate retained": ["共享范围无效或不可用；保留先前范围", "Yhteinen rajaus on virheellinen tai ei käytettävissä; aiempi rajaus säilyi", "Gemeinsamer Bereich ungültig oder nicht verfügbar; vorheriger Bereich beibehalten", "共通範囲が無効か使用できません。以前の範囲を保持します", "Plage partagée non valide ou indisponible ; plage précédente conservée"],
    "Use integer bounds": ["端点须为整数", "Käytä kokonaislukurajoja", "Ganzzahlige Grenzen verwenden", "範囲は整数で指定してください", "Utilisez des bornes entières"],
    "Use integer coordinates": ["坐标须为整数", "Käytä kokonaislukukoordinaatteja", "Ganzzahlige Koordinaten verwenden", "座標は整数で指定してください", "Utilisez des coordonnées entières"],
    "Both closure lists must contain unique increasing integers 1–350": ["两组壳闭合数须为 1–350 内不重复的递增整数", "Kummassakin kuoriluettelossa on oltava erisuuria, kasvavia kokonaislukuja väliltä 1–350", "Beide Abschlusslisten müssen verschiedene, aufsteigende ganze Zahlen 1–350 enthalten", "どちらの閉殻リストも、1–350 の重複しない昇順の整数で指定してください", "Les deux listes de fermetures doivent contenir des entiers distincts et croissants compris entre 1 et 350"],
    "Missing or oversized table": ["表格缺失或过大", "Taulukko puuttuu tai on liian suuri", "Tabelle fehlt oder ist zu groß", "表がないか、大きすぎます", "Table absente ou trop grande"],
    "Axis must be Z or N": ["轴须为 Z 或 N", "Akselin on oltava Z tai N", "Achse muss Z oder N sein", "軸は Z か N で指定してください", "L’axe doit être Z ou N"],
    "File too large": ["文件过大", "Tiedosto on liian suuri", "Datei zu groß", "ファイルが大きすぎます", "Fichier trop volumineux"],
    "Opening Shell explorer…": ["正在打开壳结构探索…", "Avataan Kuoritutkimus…", "Schalenanalyse wird geöffnet…", "殻構造探索を開いています…", "Ouverture de l’Exploration des couches…"],
    "Shell explorer opened. Choose a worked example, preview it, then plot.": ["壳结构探索已打开。选择一个示例，预览后绘图。", "Kuoritutkimus on avattu. Valitse esimerkki, esikatsele ja piirrä.", "Schalenanalyse geöffnet. Ein Beispiel wählen, Vorschau ansehen und zeichnen.", "殻構造探索を開きました。例を選び、プレビューしてから描画してください。", "Exploration des couches ouverte. Choisissez un exemple, prévisualisez-le, puis tracez."],
    "Nuclear Studio is unavailable on this page": ["本页无法使用核数据 Studio", "Nuclear Studio ei ole käytettävissä tällä sivulla", "Nuclear Studio ist auf dieser Seite nicht verfügbar", "このページでは Nuclear Studio を使えません", "Nuclear Studio n’est pas disponible sur cette page"],
    "Shell explorer did not initialize within 30 seconds; reload the page and retry": ["壳结构探索未能在 30 秒内启动；请刷新页面后重试", "Kuoritutkimus ei käynnistynyt 30 sekunnissa; lataa sivu uudelleen ja yritä uudestaan", "Schalenanalyse wurde nicht innerhalb von 30 Sekunden gestartet; Seite neu laden und erneut versuchen", "殻構造探索が 30 秒以内に起動しませんでした。ページを再読み込みしてください", "L’Exploration des couches n’a pas démarré en 30 secondes ; rechargez la page et réessayez"],
    "Bounding rectangle staged (includes intermediate nuclei); press Apply gate only": ["外接矩形已载入草稿（包含中间核素）；点击“仅应用范围”", "Ympäröivä suorakulmio on luonnoksena (sisältää myös väliin jäävät ytimet); paina Käytä vain rajausta", "Umschließendes Rechteck im Entwurf (enthält auch dazwischenliegende Kerne); „Nur Bereich anwenden“ drücken", "座標を囲む長方形を下書きにしました（間の核種を含む）。「範囲のみ適用」を押してください", "Rectangle englobant en brouillon (noyaux intermédiaires compris) ; cliquez sur « Appliquer seulement la plage »"],
    "Applied and saved in this browser": ["已应用并保存在本浏览器", "Otettu käyttöön ja tallennettu tähän selaimeen", "Angewendet und in diesem Browser gespeichert", "適用し、このブラウザーに保存しました", "Appliqué et enregistré dans ce navigateur"],
    "Applied; browser storage unavailable. Download policy.": ["已应用；浏览器存储不可用，请下载方案。", "Otettu käyttöön; selaimen tallennustila ei ole käytettävissä. Lataa valinta tiedostona.", "Angewendet; Browserspeicher nicht verfügbar. Festlegung herunterladen.", "適用しました。ブラウザーに保存できないため、設定をダウンロードしてください。", "Appliqué ; stockage du navigateur indisponible. Téléchargez le choix."],
    "Standard reference restored. Physical gate unchanged.": ["已恢复标准参考；物理范围不变。", "Vakioviite palautettu. Fysikaalinen rajaus ei muuttunut.", "Standardreferenz wiederhergestellt. Physikalischer Bereich unverändert.", "標準の基準に戻しました。物理範囲は変わりません。", "Référence standard rétablie. Plage physique inchangée."],
    "Valid policy staged; press Apply": ["方案有效，已载入草稿；点击“应用”", "Kelvollinen valinta on luonnoksena; ota käyttöön", "Gültige Festlegung im Entwurf; anwenden", "有効な設定を下書きにしました。「適用」を押してください", "Choix valide en brouillon ; appliquez-le"],
    "Valid file staged; press Apply": ["文件有效，已载入草稿；点击“应用”", "Kelvollinen tiedosto on luonnoksena; ota käyttöön", "Gültige Datei im Entwurf; anwenden", "有効なファイルを下書きにしました。「適用」を押してください", "Fichier valide en brouillon ; appliquez-le"],
    "Download requested: applied closure policy": ["已请求下载：已应用的壳闭合方案", "Lataus pyydetty: käytössä oleva kuorivalinta", "Download angefordert: angewendete Schalenfestlegung", "ダウンロードを開始：適用中の閉殻設定", "Téléchargement demandé : choix de fermetures appliqué"],
    "Input edited. Press Calculate counts to refresh.": ["输入已修改。点击“计算计数”以刷新。", "Syötettä muutettu. Päivitä painamalla Laske lukumäärät.", "Eingabe geändert. Zum Aktualisieren „Zählungen berechnen“ drücken.", "入力が変更されました。「計数を計算」を押すと更新されます。", "Saisie modifiée. Cliquez sur « Calculer les comptages » pour actualiser."],
    "Coordinate table loaded; press Calculate counts": ["坐标表已载入；点击“计算计数”", "Koordinaattitaulukko ladattu; paina Laske lukumäärät", "Koordinatentabelle geladen; „Zählungen berechnen“ drücken", "座標表を読み込みました。「計数を計算」を押してください", "Table de coordonnées chargée ; cliquez sur « Calculer les comptages »"],
    /* ---- trap page: measurement workbenches (Chinese and French come from data/workbench_labels.yaml) ---- */
    "Loading evaluated nuclear data…": [null, "Ladataan arvioitua ydindataa…", "Evaluierte Kerndaten werden geladen…", "評価核データを読み込み中…", null],
    "Change the ion, magnetic field or confinement. The top, side and 3D views use the same ideal-trap frequencies and physical coordinates.": [null, "Muuta ionia, magneettikenttää tai koossapitoa. Ylä-, sivu- ja 3D-näkymä käyttävät samoja ideaaliloukun taajuuksia ja fysikaalisia koordinaatteja.", "Ion, Magnetfeld oder Einschluss ändern. Drauf-, Seiten- und 3D-Ansicht verwenden dieselben Frequenzen und physikalischen Koordinaten der idealen Falle.", "イオン、磁場、閉じ込め条件を変えられます。上面・側面・3D 表示は、同じ理想トラップの周波数と物理座標を使います。", null],
    "Compare individual resonances with a mixed sample. A single-species fit can give a precise-looking centre that differs from the target ion’s resonance.": [null, "Vertaa yksittäisiä resonansseja seosnäytteeseen. Yhden ionilajin sovitus voi antaa tarkalta näyttävän keskikohdan, joka poikkeaa kohdeionin resonanssista.", "Einzelne Resonanzen mit einer gemischten Probe vergleichen. Ein Fit mit nur einer Spezies kann ein scheinbar präzises Zentrum liefern, das von der Resonanz des Zielions abweicht.", "個々の共鳴と混合試料を比べます。1 種類だけを仮定したフィットは、一見精密でも目的イオンの共鳴からずれた中心を与えることがあります。", null],
    "Choose up to three ion species. Compare individual peaks with their combined spectrum, then see how separation changes with lap count.": [null, "Valitse enintään kolme ionilajia. Vertaa yksittäisiä piikkejä niiden yhteisspektriin ja katso, miten erottuminen muuttuu kierrosmäärän mukana.", "Bis zu drei Ionenspezies wählen. Einzelne Peaks mit dem Summenspektrum vergleichen und sehen, wie sich die Trennung mit der Umlaufzahl ändert.", "最大 3 種類のイオンを選びます。個々のピークと合成スペクトルを比べ、周回数で分離がどう変わるかを見ます。", null],
    "Number of species": [null, "Ionilajien määrä", "Anzahl der Spezies", "イオン種の数", null],
    "Example": [null, "Esimerkki", "Beispiel", "例", null],
    "Ground state": [null, "Perustila", "Grundzustand", "基底状態", "État fondamental"],
    "Ground state and isomer": [null, "Perustila ja isomeeri", "Grundzustand und Isomer", "基底状態と核異性体", null],
    "Overlapping isobars": [null, "Päällekkäiset isobaarit", "Überlappende Isobare", "重なった同重体", null],
    "Separated neighbours": [null, "Erottuneet naapurit", "Getrennte Nachbarn", "分離した隣接核種", null],
    "Unequal populations": [null, "Erisuuret osuudet", "Ungleiche Anteile", "異なる存在比", null],
    "Three species": [null, "Kolme ionilajia", "Drei Spezies", "3 種類のイオン", null],
    "Atomic and molecular ions": [null, "Atomi- ja molekyyli-ionit", "Atom- und Molekülionen", "原子イオンと分子イオン", null],
    "Individual peaks and combined spectrum": [null, "Yksittäiset piikit ja yhteisspektri", "Einzelne Peaks und Summenspektrum", "個々のピークと合成スペクトル", null],
    "Separation and width versus laps": [null, "Erottuminen ja leveys kierrosluvun funktiona", "Trennung und Breite gegen Umlaufzahl", "周回数に対する分離と幅", null],
    "Individual responses and mixture": [null, "Yksittäiset vasteet ja seos", "Einzelne Antworten und Mischung", "個々の応答と混合", null],
    "Single-species fit residuals": [null, "Yhden ionilajin sovituksen jäännökset", "Residuen des Fits mit einer Spezies", "1 種類を仮定したフィットの残差", null],
    "Event distributions at the selected frequency": [null, "Tapahtumajakaumat valitulla taajuudella", "Ereignisverteilungen bei der gewählten Frequenz", "選んだ周波数でのイベント分布", null],
    "Individual components": [null, "Yksittäiset komponentit", "Einzelne Komponenten", "個々の成分", null],
    "Combined sample": [null, "Seosnäyte", "Gemischte Probe", "混合試料", null],
    "Generate synthetic measurements": [null, "Luo synteettiset mittaukset", "Synthetische Messung erzeugen", "模擬測定を生成", null],
    "Fit as one species": [null, "Sovita yhtenä ionilajina", "Als eine Spezies fitten", "1 種類としてフィット", null],
    "Generate synthetic measurements → Fit as one species.": [null, "Luo synteettiset mittaukset → Sovita yhtenä ionilajina.", "Synthetische Messung erzeugen → Als eine Spezies fitten.", "模擬測定を生成 → 1 種類としてフィット。", null],
    "Target for fit bias": [null, "Kohdeioni sovituksen harhalle", "Zielion für die Fit-Verzerrung", "フィットの偏りを調べる目的イオン", null],
    "Export inputs and results": [null, "Vie syötteet ja tulokset", "Eingaben und Ergebnisse exportieren", "入力と結果を書き出す", null],
    "Save plot PNG": [null, "Tallenna kuva (PNG)", "Abbildung speichern (PNG)", "図を保存（PNG）", null],
    "Save plot CSV": [null, "Tallenna kuvan data (CSV)", "Plotdaten speichern (CSV)", "図のデータを保存（CSV）", null],
    "Random seed": [null, "Siemenluku", "Zufallsstartwert", "乱数シード", "Graine aléatoire"],
    "Total detected ions": [null, "Havaittujen ionien kokonaismäärä", "Gesamtzahl detektierter Ionen", "検出イオンの総数", null],
    "Show synthetic histogram": [null, "Näytä synteettinen histogrammi", "Synthetisches Histogramm anzeigen", "模擬ヒストグラムを表示", null],
    "Mirror laps": [null, "Kierrokset peilien välillä", "Umläufe zwischen den Spiegeln", "ミラー間の周回数", null],
    "Initial bunch FWHM (ns)": [null, "Ionipaketin alkuleveys, FWHM (ns)", "Anfängliche Paketbreite, FWHM (ns)", "初期バンチ幅 FWHM（ns）", null],
    "Broadening per lap (ps)": [null, "Levenemä kierrosta kohden (ps)", "Verbreiterung pro Umlauf (ps)", "1 周あたりの広がり（ps）", null],
    "Flight time at 100 u, q = 1 (µs)": [null, "Lentoaika, kun 100 u, q = 1 (µs)", "Flugzeit bei 100 u, q = 1 (µs)", "100 u、q = 1 での飛行時間（µs）", null],
    "Lap time at 100 u, q = 1 (µs)": [null, "Kierrosaika, kun 100 u, q = 1 (µs)", "Umlaufzeit bei 100 u, q = 1 (µs)", "100 u、q = 1 での 1 周の時間（µs）", null],
    "Fixed electronic delay (µs)": [null, "Elektroniikan vakioviive (µs)", "Feste Elektronikverzögerung (µs)", "電子回路の固定遅延（µs）", null],
    "Reference-ion mass calibration": [null, "Massakalibrointi vertailuionilla", "Massenkalibrierung mit Referenzion", "参照イオンによる質量較正", null],
    "Reference ion": [null, "Vertailuioni", "Referenzion", "参照イオン", null],
    "Reference TOF (µs)": [null, "Vertailuionin lentoaika (µs)", "Referenz-Flugzeit (µs)", "参照イオンの飛行時間（µs）", null],
    "Observed TOF (µs)": [null, "Havaittu lentoaika (µs)", "Beobachtete Flugzeit (µs)", "観測した飛行時間（µs）", null],
    "Observed-time uncertainty (ns)": [null, "Havaitun ajan epävarmuus (ns)", "Unsicherheit der beobachteten Zeit (ns)", "観測時間の不確かさ（ns）", null],
    "Reference-time uncertainty (ns)": [null, "Vertailuajan epävarmuus (ns)", "Unsicherheit der Referenzzeit (ns)", "参照時間の不確かさ（ns）", null],
    "Delay uncertainty (ns)": [null, "Viiveen epävarmuus (ns)", "Unsicherheit der Verzögerung (ns)", "遅延の不確かさ（ns）", null],
    "Calculate calibrated mass": [null, "Laske kalibroitu massa", "Kalibrierte Masse berechnen", "較正質量を計算", null],
    "Magnetic field B (T)": [null, "Magneettikenttä B (T)", "Magnetfeld B (T)", "磁場 B（T）", null],
    "Excitation time (ms)": [null, "Viritysaika (ms)", "Anregungszeit (ms)", "励起時間（ms）", null],
    "Excitation sequence": [null, "Viritysjakso", "Anregungssequenz", "励起シーケンス", null],
    "Continuous rectangular pulse": [null, "Jatkuva suorakaidepulssi", "Durchgehender Rechteckpuls", "連続矩形パルス", null],
    "Ramsey: 10% pulse / 80% wait / 10% pulse": [null, "Ramsey: 10 % pulssi / 80 % odotus / 10 % pulssi", "Ramsey: 10 % Puls / 80 % Wartezeit / 10 % Puls", "Ramsey：10% パルス / 80% 待ち時間 / 10% パルス", null],
    "Scan frequency points": [null, "Pyyhkäisyn taajuuspisteet", "Frequenzpunkte des Scans", "走査する周波数点の数", null],
    "Ions per frequency point": [null, "Ioneja taajuuspistettä kohden", "Ionen pro Frequenzpunkt", "周波数点ごとのイオン数", null],
    "Scan half-span about target (Hz; 0 = automatic)": [null, "Pyyhkäisyn puolileveys kohteen ympärillä (Hz; 0 = automaattinen)", "Halbe Scanbreite um das Ziel (Hz; 0 = automatisch)", "目的周波数まわりの走査半幅（Hz、0 = 自動）", null],
    "Distribution frequency offset from target (Hz)": [null, "Jakauman taajuuspoikkeama kohteesta (Hz)", "Frequenzabstand der Verteilung vom Ziel (Hz)", "分布を示す周波数の目的値からのずれ（Hz）", null],
    "Masses: AME2026 ground state + NUBASE2026 excitation energy. # marks extrapolated properties. Unknown uncertainty is not zero; unavailable covariance uses an explicit diagonal approximation. Ionization and molecular binding energies are omitted.": [null, "Massat: AME2026:n perustila + NUBASE2026:n viritysenergia. # merkitsee ekstrapoloituja ominaisuuksia. Tuntematon epävarmuus ei ole nolla; puuttuvan kovarianssin tilalla käytetään eksplisiittistä diagonaaliapproksimaatiota. Ionisaatio- ja molekyylisidosenergiat on jätetty pois.", "Massen: AME2026-Grundzustand + NUBASE2026-Anregungsenergie. # kennzeichnet extrapolierte Eigenschaften. Unbekannte Unsicherheit ist nicht null; fehlende Kovarianz wird ausdrücklich diagonal genähert. Ionisations- und molekulare Bindungsenergien sind vernachlässigt.", "質量：AME2026 の基底状態 + NUBASE2026 の励起エネルギー。# は外挿値を示します。不明な不確かさは 0 ではありません。共分散がない場合は対角近似を明示して使います。イオン化エネルギーと分子の結合エネルギーは無視しています。", null],
    "Flight time scales exactly as √(mion/q); fixed electronic delay is added afterwards. Width is phenomenological: FWHM² = initial width² + (laps × broadening)². Populations are detected fractions; displayed survival does not simulate decay products.": [null, "Lentoaika skaalautuu täsmälleen kuten √(mion/q); elektroniikan vakioviive lisätään sen jälkeen. Leveys on fenomenologinen: FWHM² = alkuleveys² + (kierrokset × levenemä)². Osuudet ovat havaittuja osuuksia; näytetty säilymisosuus ei simuloi hajoamistuotteita.", "Die Flugzeit skaliert exakt mit √(mion/q); die feste Elektronikverzögerung wird danach addiert. Die Breite ist phänomenologisch: FWHM² = Anfangsbreite² + (Umläufe × Verbreiterung)². Die Anteile sind detektierte Anteile; das angezeigte Überleben simuliert keine Zerfallsprodukte.", "飛行時間は √(mion/q) に厳密に比例し、その後に電子回路の固定遅延を加えます。幅は現象論的で、FWHM² = 初期幅² + (周回数 × 広がり)² です。存在比は検出された割合で、表示する生存率は崩壊生成物を模擬しません。", null],
    "Survival over flight time": [null, "Säilyminen lentoajan kuluessa", "Überleben während der Flugzeit", "飛行中の生存率", null],
    "unknown": [null, "tuntematon", "unbekannt", "不明", "inconnu"],
    "Detector spot radius (mm)": [null, "Täplän säde ilmaisimella (mm)", "Radius des Flecks auf dem Detektor (mm)", "検出器上のスポット半径（mm）", null],
    "Cartesian event σ (mm)": [null, "Yksittäisen tapahtuman karteesinen σ (mm)", "Kartesisches σ eines Ereignisses (mm)", "イベントのデカルト座標での σ（mm）", null],
    "Counts per species": [null, "Tapahtumia ionilajia kohden", "Ereignisse pro Spezies", "イオン種ごとの計数", null],
    "Quadrupole U₀ (V)": [null, "Kvadrupolijännite U₀ (V)", "Quadrupolspannung U₀ (V)", "四重極電圧 U₀（V）", null],
    "Characteristic length d (mm)": [null, "Karakteristinen pituus d (mm)", "Charakteristische Länge d (mm)", "特性長 d（mm）", null],
    "Cyclotron radius (mm)": [null, "Syklotronisäde (mm)", "Zyklotronradius (mm)", "サイクロトロン半径（mm）", null],
    "Magnetron radius (mm)": [null, "Magnetronisäde (mm)", "Magnetronradius (mm)", "マグネトロン半径（mm）", null],
    "Axial amplitude (mm)": [null, "Aksiaalinen amplitudi (mm)", "Axiale Amplitude (mm)", "軸方向の振幅（mm）", null],
    "Trajectory duration (µs)": [null, "Radan kesto (µs)", "Dauer der Bahn (µs)", "軌道の時間（µs）", null],
    "Playback speed": ["播放速度", "Toistonopeus", "Wiedergabetempo", "再生速度", "Vitesse de lecture"],
    "Pause / resume": [null, "Tauko / jatka", "Pause / Fortsetzen", "一時停止 / 再開", null],
    "Reset": [null, "Palauta", "Zurücksetzen", "リセット", null],
    "Step": [null, "Askel", "Einzelschritt", "1 ステップ進める", null],
    "Ideal potential Φ = U₀(2z² − x² − y²)/(4d²). Frequencies are physical; playback only changes how quickly the sampled trajectory is revealed. Pulse/cooling illustrations elsewhere are not instrument predictions.": [null, "Ideaalipotentiaali Φ = U₀(2z² − x² − y²)/(4d²). Taajuudet ovat fysikaalisia; toistonopeus muuttaa vain sitä, kuinka nopeasti laskettu rata piirtyy. Muualla näkyvät pulssi- ja jäähdytyskuvat eivät ole laite-ennusteita.", "Ideales Potential Φ = U₀(2z² − x² − y²)/(4d²). Die Frequenzen sind physikalisch; das Wiedergabetempo ändert nur, wie schnell die berechnete Bahn gezeigt wird. Darstellungen von Pulsen und Kühlung an anderer Stelle sind keine Vorhersagen für ein Gerät.", "理想ポテンシャル Φ = U₀(2z² − x² − y²)/(4d²)。周波数は物理的な値で、再生速度は計算した軌道を表示する速さだけを変えます。他の場所にあるパルスや冷却の図は、装置の性能を予測するものではありません。", null],
    "At least one detected population must be positive.": ["至少一种离子的探测占比须为正。", "Vähintään yhden havaitun osuuden on oltava positiivinen.", "Mindestens ein detektierter Anteil muss positiv sein.", "検出割合の少なくとも 1 つは正の値にしてください。", "Au moins une population détectée doit être positive."],
    "Shorten the trajectory duration: at least 24 samples per cyclotron cycle are required.": ["请缩短轨迹时长：每个回旋周期至少需要 24 个采样点。", "Lyhennä radan kestoa: syklotronijaksoa kohden tarvitaan vähintään 24 näytettä.", "Dauer der Bahn verkürzen: Mindestens 24 Abtastpunkte pro Zyklotronperiode sind nötig.", "軌道の時間を短くしてください。サイクロトロン 1 周期あたり 24 点以上のサンプルが必要です。", "Raccourcissez la trajectoire : il faut au moins 24 échantillons par période cyclotron."],
    "Marginal confinement": ["临界囚禁", "Koossapito rajatapaus", "Einschluss im Grenzfall", "閉じ込めの限界", "Confinement marginal"],
    "Unconfined / invalid ideal-trap parameters": ["无法囚禁／理想阱参数无效", "Ei koossapitoa / virheelliset ideaaliloukun parametrit", "Kein Einschluss / ungültige Parameter der idealen Falle", "閉じ込め不可／理想トラップのパラメータが無効", "Pas de confinement / paramètres du piège idéal non valides"],
    ". νc² − 2νz² must be positive and U₀ > 0 for confinement.": ["。囚禁要求 νc² − 2νz² 为正且 U₀ > 0。", ". Koossapito edellyttää, että νc² − 2νz² on positiivinen ja U₀ > 0.", ". Für den Einschluss müssen νc² − 2νz² positiv und U₀ > 0 sein.", "。閉じ込めには νc² − 2νz² が正で、U₀ > 0 であることが必要です。", ". Le confinement exige que νc² − 2νz² soit positif et U₀ > 0."],
    "Calibration requires finite times greater than a nonnegative delay, integer charge, and nonnegative time uncertainties.": ["标定要求：有限的时间且大于非负延迟、整数电荷态、非负时间不确定度。", "Kalibrointi edellyttää äärellisiä aikoja, jotka ovat ei-negatiivista viivettä suurempia, kokonaislukuvarausta ja ei-negatiivisia aikaepävarmuuksia.", "Die Kalibrierung erfordert endliche Zeiten größer als eine nichtnegative Verzögerung, ganzzahlige Ladung und nichtnegative Zeitunsicherheiten.", "較正には、0 以上の遅延より大きい有限の時間、整数の電荷、0 以上の時間の不確かさが必要です。", "L’étalonnage exige des temps finis supérieurs à un retard positif ou nul, une charge entière et des incertitudes de temps positives ou nulles."],
    "Use an increasing scan, 5–201 frequency points and 2–10000 ions per point.": ["扫描频率须递增，频率点 5–201 个，每点离子数 2–10000。", "Käytä kasvavaa pyyhkäisyä, 5–201 taajuuspistettä ja 2–10000 ionia pistettä kohden.", "Einen ansteigenden Scan mit 5–201 Frequenzpunkten und 2–10000 Ionen pro Punkt verwenden.", "走査は昇順で、周波数点は 5–201、点あたりのイオン数は 2–10000 にしてください。", "Utilisez un balayage croissant, 5–201 points de fréquence et 2–10000 ions par point."],
    "Charge must be an integer 1–100; population must be nonnegative.": ["电荷态须为 1–100 的整数；占比不得为负。", "Varauksen on oltava kokonaisluku 1–100; osuus ei saa olla negatiivinen.", "Die Ladung muss eine ganze Zahl 1–100 sein; der Anteil darf nicht negativ sein.", "電荷は 1–100 の整数、割合は 0 以上にしてください。", "La charge doit être un entier compris entre 1 et 100 ; la population doit être positive ou nulle."],
    "νtarget =": ["ν目标 =", "νkohde =", "νZiel =", "ν目的 =", "νcible ="],
    "Fit": ["拟合", "Sovitus", null, "フィット", "Ajustement"],
    "ok": ["正常", "kunnossa", "in Ordnung", "正常", "correct"],
    "boundary-limited fit": ["拟合受边界限制", "sovitus rajoittui reunaan", "Fit am Rand des Suchbereichs", "境界で制限されたフィット", "ajustement limité par le bord"],
    "boundary-limited interval": ["区间受边界限制", "väli rajoittui reunaan", "Intervall am Rand begrenzt", "境界で制限された区間", "intervalle limité par le bord"],
    "insufficient data": ["数据不足", "liian vähän dataa", "zu wenige Daten", "データ不足", "données insuffisantes"],
    "unconstrained fit": ["拟合无约束", "sovitus ei määräydy", "Fit unbestimmt", "データで決まらないフィット", "ajustement non contraint"],
    "multiple fit minima": ["拟合有多个极小值", "sovituksella useita minimejä", "mehrere Fit-Minima", "フィットに複数の極小", "plusieurs minima d’ajustement"],
    "Kretzschmar: Ramsey excitation": ["Kretzschmar：Ramsey 激发", "Kretzschmar: Ramsey-viritys", "Kretzschmar: Ramsey-Anregung", "Kretzschmar：Ramsey 励起", "Kretzschmar : excitation de Ramsey"],
    "top": ["俯视", "ylhäältä", "Draufsicht", "上面", "dessus"],
    "side": ["侧视", "sivulta", "Seitenansicht", "側面", "côté"],
    "ion": ["离子", "ioni", "Ion", "イオン", null],
    "atom": ["原子", "atomi", "Atom", "原子", "atome"],
    "ground": ["基态", "perustila", "Grundzustand", "基底状態", "état fondamental"],
    "isomer": ["同核异能态", "isomeeri", "Isomer", "核異性体", "isomère"],
    "analogue": ["同位旋相似态", "analogiatila", "Analogzustand", "アナログ状態", "état analogue"],
    "resonance": ["共振态", "resonanssi", "Resonanz", "共鳴状態", "résonance"],
    "unclassified": ["分类未定", "luokitus avoin", "Klassifikation offen", "分類未確定", "classement en attente"],
    "Author: Zhuang Ge": ["作者：Zhuang Ge", "Tekijä: Zhuang Ge", "Autor: Zhuang Ge", "著者：Zhuang Ge", "Auteur : Zhuang Ge"],
    "Nuclear evaluation": ["核数据评价", "Ydindatan arviointi", "Kerndatenauswertung", "核データ評価", "Évaluation nucléaire"],
    "AME2026 Table A · CODATA": ["AME2026 表 A · CODATA", "AME2026, taulukko A · CODATA", "AME2026, Tabelle A · CODATA", "AME2026 表 A · CODATA", "AME2026, tableau A · CODATA"],
    /* ---- trap page: PI-ICR game and RFQ design panel ---- */
    "Phase-imaging: after the accumulation time t_acc the cyclotron phase of each ion is projected onto a position-sensitive detector. Ground state and isomer differ in mass by Eₓ/c², so their spots move apart by Δφ = 2π Δν_c t_acc. Find a t_acc that separates them.": [null, "Vaihekuvaus: keräysajan t_acc jälkeen kunkin ionin syklotronivaihe projisoidaan paikkaherkälle ilmaisimelle. Perustilan ja isomeerin massaero on Eₓ/c², joten niiden täplät erkanevat kulman Δφ = 2π Δν_c t_acc verran. Etsi t_acc, joka erottaa ne.", "Phasenabbildung: Nach der Akkumulationszeit t_acc wird die Zyklotronphase jedes Ions auf einen ortsempfindlichen Detektor projiziert. Grundzustand und Isomer unterscheiden sich in der Masse um Eₓ/c², daher wandern ihre Flecken um Δφ = 2π Δν_c t_acc auseinander. Ein t_acc suchen, das sie trennt.", "位相イメージング：蓄積時間 t_acc の後、各イオンのサイクロトロン位相を位置敏感検出器に投影します。基底状態と核異性体の質量差は Eₓ/c² なので、スポットは Δφ = 2π Δν_c t_acc だけ離れます。両者を分離する t_acc を見つけてください。", "Imagerie de phase : après le temps d’accumulation t_acc, la phase cyclotron de chaque ion est projetée sur un détecteur sensible à la position. L’état fondamental et l’isomère diffèrent en masse de Eₓ/c² ; leurs taches s’écartent donc de Δφ = 2π Δν_c t_acc. Trouvez un t_acc qui les sépare."],
    "Nuclear state (NUBASE2026)": [null, "Ydintila (NUBASE2026)", "Kernzustand (NUBASE2026)", "核状態（NUBASE2026）", "État nucléaire (NUBASE2026)"],
    "magnetron (reference)": [null, "magnetroni (vertailu)", "Magnetron (Referenz)", "マグネトロン（基準）", "magnétron (référence)"],
    "Cartesian spot width σx,y": [null, "Täplän karteesinen leveys σx,y", "Kartesische Fleckbreite σx,y", "スポット幅 σx,y（デカルト座標）", "Largeur cartésienne de la tache σx,y"],
    "Isomer fraction": [null, "Isomeerin osuus", "Isomeranteil", "核異性体の割合", "Fraction de l’isomère"],
    "phase angle (degrees)": [null, "vaihekulma (astetta)", "Phasenwinkel (Grad)", "位相角（度）", "angle de phase (degrés)"],
    "ν_c = (φ_c + 2πn)/(2π t_acc). Δν_c/ν_c = Eₓ/(mc²). Spot angle width σ_φ ≈ σ_r/R_spot (here R_spot = 6 mm); resolving power R = 2π ν_c t_acc/(2.355 σ_φ). Because angles wrap every 2π, two states can overlap again at larger t_acc — choose t_acc so that Δφ is well away from 0 and 2π (Eliseev et al., PRL 110, 082501 (2013); Nesterenko et al., EPJA 54, 154 (2018)).": [null, "ν_c = (φ_c + 2πn)/(2π t_acc). Δν_c/ν_c = Eₓ/(mc²). Täplän kulmaleveys σ_φ ≈ σ_r/R_spot (tässä R_spot = 6 mm); erotuskyky R = 2π ν_c t_acc/(2.355 σ_φ). Koska kulmat kiertyvät 2π:n välein, kaksi tilaa voi osua taas päällekkäin suuremmalla t_acc:lla — valitse t_acc niin, että Δφ on selvästi erillään arvoista 0 ja 2π (Eliseev et al., PRL 110, 082501 (2013); Nesterenko et al., EPJA 54, 154 (2018)).", "ν_c = (φ_c + 2πn)/(2π t_acc). Δν_c/ν_c = Eₓ/(mc²). Winkelbreite des Flecks σ_φ ≈ σ_r/R_spot (hier R_spot = 6 mm); Auflösungsvermögen R = 2π ν_c t_acc/(2.355 σ_φ). Da sich Winkel alle 2π wiederholen, können zwei Zustände bei größerem t_acc wieder überlappen — t_acc so wählen, dass Δφ deutlich von 0 und 2π entfernt ist (Eliseev et al., PRL 110, 082501 (2013); Nesterenko et al., EPJA 54, 154 (2018)).", "ν_c = (φ_c + 2πn)/(2π t_acc)。Δν_c/ν_c = Eₓ/(mc²)。スポットの角度幅は σ_φ ≈ σ_r/R_spot（ここでは R_spot = 6 mm）、分解能は R = 2π ν_c t_acc/(2.355 σ_φ) です。角度は 2π ごとに一周するため、t_acc を長くすると 2 つの状態が再び重なることがあります。Δφ が 0 と 2π から十分離れるように t_acc を選んでください（Eliseev et al., PRL 110, 082501 (2013); Nesterenko et al., EPJA 54, 154 (2018)）。", "ν_c = (φ_c + 2πn)/(2π t_acc). Δν_c/ν_c = Eₓ/(mc²). Largeur angulaire de la tache σ_φ ≈ σ_r/R_spot (ici R_spot = 6 mm) ; pouvoir de résolution R = 2π ν_c t_acc/(2.355 σ_φ). Comme les angles se répètent tous les 2π, deux états peuvent se recouvrir de nouveau à t_acc plus grand — choisissez t_acc pour que Δφ soit bien éloigné de 0 et de 2π (Eliseev et al., PRL 110, 082501 (2013) ; Nesterenko et al., EPJA 54, 154 (2018))."],
    "Trap design, inverse calculations and derivations": [null, "Loukun mitoitus, käänteislaskut ja johdot", "Fallenauslegung, Rückrechnung und Herleitungen", "トラップの設計、逆算、式の導出", "Conception du piège, calculs inverses et démonstrations"],
    "RFQ rod potentials are ±(U−V cos Ωt). V is the zero-to-peak amplitude of one rod pair relative to ground; the differential amplitude is 2V. The cooling panel uses differential V_RF, so equal numerical voltages are not interchangeable.": [null, "RFQ:n sauvojen potentiaalit ovat ±(U−V cos Ωt). V on yhden sauvaparin amplitudi nollasta huippuun maahan nähden; parien välinen erotusamplitudi on 2V. Jäähdytyspaneeli käyttää erotusjännitettä V_RF, joten samat lukuarvot eivät ole keskenään vaihdettavissa.", "Die Stabpotentiale des RFQ sind ±(U−V cos Ωt). V ist die Amplitude (null bis Spitze) eines Stabpaars gegen Masse; die Differenzamplitude ist 2V. Das Kühlungsfeld verwendet die Differenzspannung V_RF, daher sind gleiche Zahlenwerte nicht austauschbar.", "この RFQ のロッド電位は ±(U−V cos Ωt) です。V は 1 組のロッドの対地電圧のゼロ–ピーク振幅で、組の間の差動振幅は 2V です。冷却パネルの V_RF は差動振幅なので、同じ数値をそのまま入れ替えることはできません。", "Les potentiels des barreaux du RFQ sont ±(U−V cos Ωt). V est l’amplitude zéro-crête d’une paire de barreaux par rapport à la masse ; l’amplitude différentielle est 2V. Le panneau de refroidissement utilise la tension différentielle V_RF : des valeurs numériques égales ne sont donc pas interchangeables."],
    "νx,y=βx,y f_RF/2; ν≈f_RF√(a+q²/2)/2 in the adiabatic approximation only.": [null, "νx,y=βx,y f_RF/2; ν≈f_RF√(a+q²/2)/2 vain adiabaattisessa approksimaatiossa.", "νx,y=βx,y f_RF/2; ν≈f_RF√(a+q²/2)/2 nur in adiabatischer Näherung.", "νx,y=βx,y f_RF/2; ν≈f_RF√(a+q²/2)/2 は断熱近似の場合だけ成り立ちます。", "νx,y=βx,y f_RF/2 ; ν≈f_RF√(a+q²/2)/2 seulement dans l’approximation adiabatique."],
    "Target q": [null, "Tavoite-q", "Ziel-q", "目標 q", "q cible"],
    "Target a": [null, "Tavoite-a", "Ziel-a", "目標 a", "a cible"],
    "Preview required voltages": [null, "Esikatsele tarvittavat jännitteet", "Nötige Spannungen anzeigen", "必要な電圧をプレビュー", "Aperçu des tensions nécessaires"],
    "Apply preview": [null, "Käytä esikatselua", "Vorschau anwenden", "プレビューを適用", "Appliquer l’aperçu"],
    "Inverse design uses the selected target ion, radius and RF frequency. Preview before applying; any edit invalidates the previous preview. Nominal depth QqV/4 is for U=0 at r=r₀ in the ideal adiabatic model, rather than a measured rod-surface barrier. Mass cutoffs describe the infinite-time first stability region; finite-residence transmission may differ.": [null, "Käänteislasku käyttää valittua kohdeionia, sädettä ja RF-taajuutta. Esikatsele ennen käyttöönottoa; jokainen muutos mitätöi edellisen esikatselun. Nimellinen syvyys QqV/4 pätee, kun U=0 ja r=r₀ ideaalisessa adiabaattisessa mallissa; se ei ole mitattu potentiaalivalli sauvan pinnalla. Massarajat kuvaavat ensimmäistä stabiilisuusaluetta äärettömän pitkällä ajalla; läpäisy äärellisellä viipymäajalla voi poiketa.", "Die Rückrechnung verwendet das gewählte Zielion, den Radius und die RF-Frequenz. Vor dem Anwenden die Vorschau ansehen; jede Änderung macht die vorherige Vorschau ungültig. Die nominelle Tiefe QqV/4 gilt für U=0 bei r=r₀ im idealen adiabatischen Modell und ist keine gemessene Barriere an der Staboberfläche. Die Massengrenzen beschreiben den ersten Stabilitätsbereich für unendliche Zeit; die Transmission bei endlicher Verweilzeit kann abweichen.", "逆算には、選択した目的イオン、半径、RF 周波数を使います。適用前にプレビューしてください。入力を変えると以前のプレビューは無効になります。公称の深さ QqV/4 は理想的な断熱模型で U=0、r=r₀ のときの値で、ロッド表面で測定した障壁ではありません。質量の限界は無限時間での第一安定領域によるもので、有限の滞在時間での透過率は異なることがあります。", "Le calcul inverse utilise l’ion cible choisi, le rayon et la fréquence RF. Affichez l’aperçu avant d’appliquer ; toute modification annule l’aperçu précédent. La profondeur nominale QqV/4 vaut pour U=0 à r=r₀ dans le modèle adiabatique idéal ; ce n’est pas une barrière mesurée à la surface d’un barreau. Les limites en masse décrivent la première région de stabilité à temps infini ; la transmission pour un temps de séjour fini peut différer."],
    "nominal RF-only depth": ["仅射频时的名义阱深", "nimellinen syvyys pelkällä RF:llä", "nominelle Tiefe nur mit RF", "RF のみの公称の深さ", "profondeur nominale en RF seule"],
    "RF cycles": ["射频周期数", "RF-jaksot", "RF-Perioden", "RF 周期数", "cycles RF"],
    "residence": ["驻留时间", "viipymäaika", "Verweilzeit", "滞在時間", "temps de séjour"],
    "stable": ["稳定", "stabiili", "stabil", "安定", null],
    "unstable target": ["目标点不稳定", "tavoitepiste epästabiili", "Zielpunkt instabil", "目標点は不安定", "point cible instable"],
    "Applied (voltage controls use their displayed resolution)": ["已应用（电压控件按其显示精度取值）", "Otettu käyttöön (jännitesäätimet käyttävät näytettyä tarkkuutta)", "Angewendet (Spannungsregler verwenden ihre angezeigte Auflösung)", "適用しました（電圧は表示桁数で設定されます）", "Appliqué (les tensions sont réglées à la résolution affichée)"],
    "Required voltage is outside game input ranges": ["所需电压超出输入范围", "Tarvittava jännite on sallitun syöttöalueen ulkopuolella", "Nötige Spannung liegt außerhalb des Eingabebereichs", "必要な電圧が入力範囲を超えています", "La tension nécessaire dépasse la plage de saisie"],
    "Nuclear data unavailable": ["核数据不可用", "Ydindata ei ole saatavilla", "Kerndaten nicht verfügbar", "核データを利用できません", "Données nucléaires indisponibles"],
    /* ---- trap page: French texts that are missing in data/games_labels.yaml, data/game_additions.yaml and data/trap_zoo.yaml ---- */
    "Start with ion mass, positive charge, B and trap voltage/size. ν₊, ν₋ and νz are modified-cyclotron, magnetron and axial frequencies; νc = ν₊ + ν₋ in this ideal model.": [null, null, null, null, "Commencez par la masse de l’ion, la charge positive, B et la tension et la taille du piège. ν₊, ν₋ et νz sont les fréquences cyclotron modifiée, magnétron et axiale ; νc = ν₊ + ν₋ dans ce modèle idéal."],
    "Use the existing presets first, then change one parameter at a time and compare the readouts. Radii/phases set initial motion, excitation settings set the applied pulse, and Speed sets playback. Fancier can use separate trap-1/trap-2 calibration; enable it explicitly in the calibration panel.": [null, null, null, null, "Utilisez d’abord les préréglages, puis changez un seul paramètre à la fois et comparez les valeurs affichées. Les rayons et les phases fixent le mouvement initial, les réglages d’excitation fixent l’impulsion appliquée et la vitesse règle la lecture. L’onglet fancier peut utiliser un étalonnage séparé des pièges 1 et 2 ; activez-le explicitement dans le panneau d’étalonnage."],
    "Animated sketches, not to scale. Red/blue = electrode polarity (switching with the RF where relevant); the coloured trail is one ion or atom.": [null, null, null, null, "Schémas animés, pas à l’échelle. Rouge/bleu = polarité des électrodes (qui alterne avec la RF le cas échéant) ; la traînée colorée est celle d’un ion ou d’un atome."],
    "Hyperbolic Penning trap": [null, null, null, null, "Piège de Penning hyperbolique"],
    "Strong axial magnetic field + weak electric quadrupole. Three eigenmotions: fast cyclotron ν₊, slow magnetron ν₋, axial ν_z; ν₊ + ν₋ = ν_c = qB/(2πm) gives the mass.": [null, null, null, null, "Champ magnétique axial intense + quadrupôle électrique faible. Trois mouvements propres : cyclotron rapide ν₊, magnétron lent ν₋, axial ν_z ; ν₊ + ν₋ = ν_c = qB/(2πm) donne la masse."],
    "Cylindrical Penning trap": [null, null, null, null, "Piège de Penning cylindrique"],
    "Same principle with stacked open cylinders: easy injection and ejection; correction electrodes make the potential harmonic. Used for purification and precision traps (e.g. JYFLTRAP).": [null, null, null, null, "Même principe avec des cylindres ouverts empilés : injection et éjection faciles ; des électrodes de correction rendent le potentiel harmonique. Utilisé pour les pièges de purification et de précision (p. ex. JYFLTRAP)."],
    "Paul (RF) trap": [null, null, null, null, "Piège de Paul (RF)"],
    "Only an oscillating (RF) electric quadrupole: the force switches faster than the ion can escape and averages to a confining pseudopotential (Mathieu stability).": [null, null, null, null, "Seulement un quadrupôle électrique oscillant (RF) : la force s’inverse avant que l’ion puisse s’échapper et équivaut en moyenne à un pseudo-potentiel confinant (stabilité de Mathieu)."],
    "Linear Paul trap / RFQ": [null, null, null, null, "Piège de Paul linéaire / RFQ"],
    "Four rods with RF give radial confinement (cross-section shown); DC end electrodes trap axially. With buffer gas it cools and bunches beams — the cooler-buncher before every trap.": [null, null, null, null, "Quatre barreaux sous RF assurent le confinement radial (coupe représentée) ; des électrodes d’extrémité continues piègent axialement. Avec un gaz tampon, il refroidit et groupe les faisceaux — le refroidisseur-groupeur placé avant chaque piège."],
    "MR-TOF mass spectrometer": [null, null, null, null, "Spectromètre de masse MR-TOF"],
    "Two electrostatic mirrors fold a flight path of kilometres into a metre: TOF ∝ √(m/q), resolving power above 10⁵ within milliseconds; also a fast isobar separator.": [null, null, null, null, "Deux miroirs électrostatiques replient un trajet de vol de plusieurs kilomètres sur un mètre : TOF ∝ √(m/q), pouvoir de résolution supérieur à 10⁵ en quelques millisecondes ; c’est aussi un séparateur d’isobares rapide."],
    "Storage ring": [null, null, null, null, "Anneau de stockage"],
    "Dipole magnets bend and quadrupoles focus the circulating ions; the revolution frequency gives m/q (isochronous or Schottky mass spectrometry), even for a single ion.": [null, null, null, null, "Des aimants dipolaires courbent et des quadrupôles focalisent les ions en circulation ; la fréquence de révolution donne m/q (spectrométrie de masse isochrone ou Schottky), même pour un seul ion."],
    "Electron-beam ion trap (EBIT)": [null, null, null, null, "Piège à ions à faisceau d’électrons (EBIT)"],
    "A dense electron beam ionises ions step by step and holds them radially by its space charge; drift-tube potentials trap them axially — source of highly charged ions.": [null, null, null, null, "Un faisceau d’électrons dense ionise les ions pas à pas et les retient radialement par sa charge d’espace ; les potentiels des tubes de dérive les piègent axialement — source d’ions très chargés."],
    "Ions orbit a spindle electrode inside a barrel and oscillate along it with ω_z = √(k·q/m); the Fourier transform of the image current gives the mass spectrum.": [null, null, null, null, "Les ions tournent autour d’une électrode en fuseau dans une électrode en tonneau et oscillent le long de celle-ci avec ω_z = √(k·q/m) ; la transformée de Fourier du courant image donne le spectre de masse."],
    "Magneto-optical trap (MOT)": [null, null, null, null, "Piège magnéto-optique (MOT)"],
    "Six red-detuned laser beams slow neutral atoms by Doppler cooling; an anti-Helmholtz quadrupole field makes the scattering force push them to the centre — clouds at µK temperatures.": [null, null, null, null, "Six faisceaux laser désaccordés vers le rouge ralentissent des atomes neutres par refroidissement Doppler ; un champ quadrupolaire anti-Helmholtz fait que la pression de radiation les pousse vers le centre — nuages à des températures de l’ordre du µK."],
    "Optical tweezer / dipole trap": [null, null, null, null, "Pince optique / piège dipolaire"],
    "A tightly focused far-detuned laser beam induces a dipole that is pulled into the intensity maximum (optical dipole force): single atoms held at the focus, arrays for quantum simulation.": [null, null, null, null, "Un faisceau laser très focalisé et loin de la résonance induit un dipôle attiré vers le maximum d’intensité (force dipolaire optique) : atomes uniques retenus au foyer, réseaux pour la simulation quantique."],
    "Set the excitation frequency ν_rf, shoot ions and find the minimum of the time of flight.": [null, null, null, null, "Réglez la fréquence d’excitation ν_rf, envoyez des ions et trouvez le minimum du temps de vol."],
    "¹³³Cs⁺ in a 7 T trap: ν_c = qB/(2πm) ≈ 808 795.01 Hz. Fewer shots and a closer guess give more points.": [null, null, null, null, "¹³³Cs⁺ dans un piège de 7 T : ν_c = qB/(2πm) ≈ 808 795.01 Hz. Moins de tirs et un meilleur essai rapportent plus de points."],
    "Excitation time T_rf": [null, null, null, null, "Temps d’excitation T_rf"],
    "rectangular": [null, null, null, null, "rectangulaire"],
    "Ramsey (two pulses)": [null, null, null, null, "Ramsey (deux impulsions)"],
    "Ions per shot (mean)": [null, null, null, null, "Ions par tir (moyenne)"],
    "points + means": [null, null, null, null, "points + moyennes"],
    "2D histogram (pixels)": [null, null, null, null, "histogramme 2D (pixels)"],
    "show expected line shape": [null, null, null, null, "afficher la forme de raie attendue"],
    "Auto-scan 15 points": [null, null, null, null, "Balayage automatique de 15 points"],
    "Fit ν_c": [null, null, null, null, "Ajuster ν_c"],
    "Scan ν_rf: at resonance the ions are fully converted and arrive EARLIEST — look for the dip.": [null, null, null, null, "Balayez ν_rf : à la résonance, les ions sont entièrement convertis et arrivent LE PLUS TÔT — cherchez le creux."],
    "💡 Physics hints": [null, null, null, null, "💡 Indices de physique"],
    "Physics hints": [null, null, null, null, "Indices de physique"],
    "At ν_rf = ν_c the quadrupole drive converts the slow magnetron motion completely into fast reduced-cyclotron motion. On the way to the detector the radial energy E_r ∝ ω₊²r² is turned into axial energy in the magnetic-field gradient, so resonant ions fly faster: the resonance is a MINIMUM of the time of flight.": [null, null, null, null, "À ν_rf = ν_c, l’excitation quadrupolaire convertit entièrement le mouvement magnétron lent en mouvement cyclotron réduit rapide. Sur le trajet vers le détecteur, l’énergie radiale E_r ∝ ω₊²r² se transforme en énergie axiale dans le gradient du champ magnétique ; les ions résonants volent donc plus vite : la résonance est un MINIMUM du temps de vol."],
    "Line width: FWHM ≈ 0.8/T_rf for a rectangular pulse. Longer excitation → narrower dip → more precise ν_c (statistical precision ∝ 1/(T_rf·√N)).": [null, null, null, null, "Largeur de raie : FWHM ≈ 0.8/T_rf pour une impulsion rectangulaire. Excitation plus longue → creux plus étroit → ν_c plus précis (précision statistique ∝ 1/(T_rf·√N))."],
    "Rectangular excitation has side minima (a sinc²-like pattern). Ramsey excitation (two short pulses with a waiting time) gives a ~40 % narrower central fringe and stronger side fringes — do not mistake a side fringe for the centre.": [null, null, null, null, "L’excitation rectangulaire a des minima latéraux (motif de type sinc²). L’excitation de Ramsey (deux impulsions courtes séparées par une attente) donne une frange centrale ~40 % plus étroite et des franges latérales plus marquées — ne confondez pas une frange latérale avec le centre."],
    "From frequency to mass: m = qB/(2πν_c) (B is calibrated with a reference ion). An error of 0.1 Hz at 808 kHz is δm/m ≈ 1.2×10⁻⁷ ≈ 15 keV for A = 133.": [null, null, null, null, "De la fréquence à la masse : m = qB/(2πν_c) (B est étalonné avec un ion de référence). Une erreur de 0.1 Hz à 808 kHz donne δm/m ≈ 1.2×10⁻⁷ ≈ 15 keV pour A = 133."],
    "Measure at least three frequencies before fitting.": [null, null, null, null, "Mesurez au moins trois fréquences avant l’ajustement."],
    "ions detected": [null, null, null, null, "ions détectés"],
    "scan done — look for the dip and zoom in with single shots": [null, null, null, null, "balayage terminé — repérez le creux et affinez avec des tirs individuels"],
    "🌀 Resolve the isomer (PI-ICR)": [null, null, null, null, "🌀 Séparez l’isomère (PI-ICR)"],
    "Resolve the isomer (PI-ICR)": [null, null, null, null, "Séparez l’isomère (PI-ICR)"],
    "Search": [null, null, null, null, "Recherche"],
    "Other levels / IAS / unresolved classification": [null, null, null, null, "Autres niveaux / IAS / classement non résolu"],
    "Several ion species (by hand)": [null, null, null, null, "Plusieurs espèces ioniques (saisie manuelle)"],
    "Mass table": [null, null, null, null, "Table des masses"],
    "Examples:": [null, null, null, null, "Exemples :"],
    "Examples": [null, null, null, null, "Exemples"],
    "not found": [null, null, null, null, "introuvable"],
    "species": [null, null, null, null, "espèces"],
    "closest pair": [null, null, null, null, "paire la plus proche"],
    "to first order independent of the mass": [null, null, null, null, "au premier ordre, indépendante de la masse"],
    "no stable motion for some ions: lower U₀ or raise d": [null, null, null, null, "pas de mouvement stable pour certains ions : diminuez U₀ ou augmentez d"],
    "centre spot": [null, null, null, null, "tache centrale"],
    "Comma-separated: 84Rb · Rb-84 · 133Cs+2 or 133Cs2+ (charge) · 45mSc, 45Scm or 45Sc* (isomer, Eₓ from NUBASE2026; m2 = second isomer) · 12C16O2 or 12C11 (molecules, clusters) · 87Rb:0.3 (relative intensity). Ion mass = atomic mass − q·mₑ (electron binding energies neglected).": [null, null, null, null, "Séparés par des virgules : 84Rb · Rb-84 · 133Cs+2 ou 133Cs2+ (charge) · 45mSc, 45Scm ou 45Sc* (isomère, Eₓ de NUBASE2026 ; m2 = deuxième isomère) · 12C16O2 ou 12C11 (molécules, agrégats) · 87Rb:0.3 (intensité relative). Masse de l’ion = masse atomique − q·mₑ (énergies de liaison électronique négligées)."],
    "Custom B (T)": [null, null, null, null, "B personnalisé (T)"],
    "Magnetron phase origin (°)": [null, null, null, null, "Origine de la phase magnétron (°)"],
    "Custom angle": [null, null, null, null, "Angle personnalisé"],
    "Connect centre to spots": [null, null, null, null, "Relier le centre aux taches"],
    "ν₋ phase offset (°)": [null, null, null, null, "Décalage de phase ν₋ (°)"],
    "ν₊ phase offset (°)": [null, null, null, null, "Décalage de phase ν₊ (°)"],
    "Overlap reference spots": [null, null, null, null, "Superposer les taches de référence"],
    "Timing clock": [null, null, null, null, "Horloge"],
    "Ideal timing": [null, null, null, null, "Temps idéal"],
    "Actual accumulation time": [null, null, null, null, "Temps d’accumulation réel"],
    "Ideal accumulation time": [null, null, null, null, "Temps d’accumulation idéal"],
    "Requested accumulation time t_acc": [null, null, null, null, "Temps d’accumulation demandé t_acc"],
    "Reference phase mismatch": [null, null, null, null, "Écart de phase de la référence"],
    "Reference phase and timing": [null, null, null, null, "Phase de référence et synchronisation"],
    "These are counterclockwise offsets of the projected detector patterns, in the magnetron-reference frame. The first entered ion, or the ground state in single-pair mode, sets the reference frequencies. With overlap enabled, the requested time advances to the next solution of νc t + (δ₊ − δ₋)/360° = integer. The default clock rounds this ideal time to 4 ns; the remaining mismatch is shown rather than hidden. Ideal timing gives exact overlap. Plots, turn counts, uncertainty, comparisons and exports use the actual time. The common origin rotates all spots without changing separations.": [null, null, null, null, "Ce sont des décalages, dans le sens antihoraire, des figures projetées sur le détecteur, dans le repère de la référence magnétron. Le premier ion saisi, ou l’état fondamental en mode paire unique, fixe les fréquences de référence. Avec la superposition activée, le temps demandé avance jusqu’à la prochaine solution de νc t + (δ₊ − δ₋)/360° = entier. L’horloge par défaut arrondit ce temps idéal à 4 ns ; l’écart restant est affiché et non masqué. Le temps idéal donne une superposition exacte. Les graphiques, nombres de tours, incertitudes, comparaisons et exports utilisent le temps réel. L’origine commune fait tourner toutes les taches sans changer leurs séparations."],
    "PI-ICR phase and overlap method": [null, null, null, null, "Méthode PI-ICR de phase et de superposition"],
    "Detector and practice": [null, null, null, null, "Détecteur et entraînement"],
    "Angular systematic floor (mrad)": [null, null, null, null, "Plancher systématique angulaire (mrad)"],
    "A shared angular offset per species/dataset; 1 mrad = 0.0573°. It does not decrease when more events are counted.": [null, null, null, null, "Décalage angulaire commun par espèce/jeu de données ; 1 mrad = 0.0573°. Il ne diminue pas quand on compte plus d’événements."],
    "Counts per centroid": [null, null, null, null, "Événements par centroïde"],
    "Assumed events used for each centroid estimate: statistical angular σ scales as 1/√N. This does not set the number of simulated hits per shot.": [null, null, null, null, "Nombre d’événements supposé pour chaque estimation du centroïde : le σ angulaire statistique varie comme 1/√N. Cela ne fixe pas le nombre d’impacts simulés par tir."],
    "Reproducible random detector hits. Use the same seed and settings, then New/Clear, to repeat a simulated sample. It is not a physical parameter.": [null, null, null, null, "Impacts aléatoires reproductibles sur le détecteur. Reprenez la même graine et les mêmes réglages, puis Nouveau/Effacer, pour répéter un échantillon simulé. Ce n’est pas un paramètre physique."],
    "Random practice only: T½ ≥ 50 ms": [null, null, null, null, "Exercices aléatoires seulement : T½ ≥ 50 ms"],
    "This limits only the dice/random isomer picker to half-lives of at least 50 ms. Manual search and ion entry stay available.": [null, null, null, null, "Cela limite seulement le tirage aléatoire d’isomères aux demi-vies d’au moins 50 ms. La recherche et la saisie manuelles restent possibles."],
    "Total νc turns": [null, null, null, null, "Nombre total de tours νc"],
    "Complete νc turns": [null, null, null, null, "Tours νc complets"],
    "Turns": [null, null, null, null, "Tours"],
    "Δ turns from first species": [null, null, null, null, "Δ tours par rapport à la première espèce"],
    "Residual Δφ from first species (°)": [null, null, null, null, "Δφ résiduel par rapport à la première espèce (°)"],
    "Δφ relative to species 1": [null, null, null, null, "Δφ par rapport à l’espèce 1"],
    "First 180° separation time (ms)": [null, null, null, null, "Premier temps de séparation à 180° (ms)"],
    "ν₊ + ν₋ = ν_c · ν₊² + ν₋² + ν_z² = ν_c² · ν₋ ≈ U₀/(4πB d²) (to first order independent of the mass)": [null, null, null, null, "ν₊ + ν₋ = ν_c · ν₊² + ν₋² + ν_z² = ν_c² · ν₋ ≈ U₀/(4πB d²) (au premier ordre, indépendante de la masse)"],
    "Detector radius": [null, null, null, null, "Rayon du détecteur"],
    "Small-angle approximation": [null, null, null, null, "Approximation des petits angles"],
    "Large angular width: the small-angle resolution estimate is outside its domain": [null, null, null, null, "Grande largeur angulaire : l’estimation de résolution aux petits angles sort de son domaine de validité"],
    "3 event σφ": [null, null, null, null, "3 σφ d’événement"],
    "Compare with first species": [null, null, null, null, "Comparer à la première espèce"],
    "Apply 180° time": [null, null, null, null, "Appliquer le temps à 180°"],
    "The first species is the reference.": [null, null, null, null, "La première espèce sert de référence."],
    "Total turns = νc t; Δ turns = (νc − νc,ref)t. Residual angles are wrapped to [−180°, 180°). The first opposite-position time is 1/(2|Δνc|); equal frequencies never separate. This time is pair-specific, and applying it rounds to the 0.01 ms control grid. All turn counts here use known simulation frequencies.": [null, null, null, null, "Tours totaux = νc t ; Δ tours = (νc − νc,ref)t. Les angles résiduels sont ramenés à [−180°, 180°). Le premier temps en opposition est 1/(2|Δνc|) ; des fréquences égales ne se séparent jamais. Ce temps est propre à la paire et, une fois appliqué, il est arrondi au pas de 0.01 ms. Tous les nombres de tours utilisent ici les fréquences connues de la simulation."],
    "Accumulation-time comparison": [null, null, null, null, "Comparaison des temps d’accumulation"],
    "Compare selected times": [null, null, null, null, "Comparer les temps choisis"],
    "Minimum wrapped pair separation versus accumulation time": [null, null, null, null, "Séparation de phase minimale (repliée) selon le temps d’accumulation"],
    "Known simulation frequencies determine the full turn count. Additional times reveal phase wrapping; this view does not determine an unknown experimental turn count.": [null, null, null, null, "Les fréquences connues de la simulation déterminent le nombre complet de tours. Des temps supplémentaires révèlent le repliement de phase ; cette vue ne détermine pas un nombre de tours expérimental inconnu."],
    "Counterclockwise angles.": [null, null, null, null, "Angles dans le sens antihoraire."],
    "The common origin rotates all spots without changing relative separations. The detector drawing radius is 21.00 mm; it expands to 32.00 mm when the spot radius exceeds 20.00 mm. This drawing does not model detector acceptance losses.": [null, null, null, null, "L’origine commune fait tourner toutes les taches sans changer leurs séparations relatives. Le rayon du détecteur dessiné est de 21.00 mm ; il passe à 32.00 mm quand le rayon des taches dépasse 20.00 mm. Ce dessin ne modélise pas les pertes d’acceptance du détecteur."],
    "σ means one event’s angular standard deviation.": [null, null, null, null, "σ désigne l’écart type angulaire d’un événement."],
    "The search checks every ion pair on a 0.01 ms grid up to 5000 ms, including phase wrapping; it is not a fitted confidence level.": [null, null, null, null, "La recherche examine chaque paire d’ions sur une grille de 0.01 ms jusqu’à 5000 ms, repliement de phase compris ; ce n’est pas un niveau de confiance ajusté."],
    "No accumulation time meets this target within 5000 ms.": [null, null, null, null, "Aucun temps d’accumulation n’atteint cet objectif en 5000 ms."],
    "Spot-to-centre radius (mm)": [null, null, null, null, "Distance de la tache au centre (mm)"],
    "Centre spot width σx,y (mm)": [null, null, null, null, "Largeur de la tache centrale σx,y (mm)"],
    "Centre-spot fraction": [null, null, null, null, "Fraction de la tache centrale"],
    "Outer-spot σ controls event blur and phase resolution. Centre-spot σ controls only the central detector cloud; increasing it does not broaden the orbiting species.": [null, null, null, null, "Le σ des taches extérieures règle l’étalement des événements et la résolution en phase. Le σ de la tache centrale ne règle que le nuage central ; l’augmenter n’élargit pas les espèces en orbite."],
    "Separation target": [null, null, null, null, "Objectif de séparation"],
    "Custom target (σ)": [null, null, null, null, "Objectif personnalisé (σ)"],
    "Shortest t_acc": [null, null, null, null, "t_acc le plus court"],
    "σ is the angular standard deviation of individual events.": [null, null, null, null, "σ est l’écart type angulaire des événements individuels."],
    "2.355σ approximates one Gaussian peak’s full width at half maximum (FWHM); it is not a confidence level or the combined uncertainty of two centroids. Presets and the custom box set the same target used by the shortest-time search and comparison line.": [null, null, null, null, "2.355σ correspond à peu près à la largeur à mi-hauteur (FWHM) d’un pic gaussien ; ce n’est ni un niveau de confiance ni l’incertitude combinée de deux centroïdes. Les préréglages et le champ personnalisé fixent le même objectif, utilisé par la recherche du temps le plus court et par la ligne de comparaison."],
    "Inputs and results": [null, null, null, null, "Entrées et résultats"],
    "Relative to the common origin, νc = (φ + 2πn)/(2πt), with phase φ in radians and complete turns n. The simulator knows n; experiments must determine it separately. For rest-energy increase E at fixed charge: |Δνc|/νc = E/(mion c² + E). At small angles σφ ≈ σx,y/r; r is editable, initially 10.00 mm. R = 2πνc t/(2.355 σφ) is a FWHM resolution guide, not mass uncertainty. Longer times can make wrapped spots overlap again.": [null, null, null, null, "Par rapport à l’origine commune, νc = (φ + 2πn)/(2πt), avec la phase φ en radians et n tours complets. Le simulateur connaît n ; une expérience doit le déterminer séparément. Pour une augmentation E de l’énergie au repos à charge fixe : |Δνc|/νc = E/(mion c² + E). Aux petits angles, σφ ≈ σx,y/r ; r est modifiable, initialement 10.00 mm. R = 2πνc t/(2.355 σφ) est un repère de résolution (FWHM), pas une incertitude de masse. Pour des temps plus longs, les taches repliées peuvent de nouveau se recouvrir."],
    "The ideal trap has fast radial motion ν₊, slow magnetron motion ν₋ and axial oscillation νz. Here Φ = U₀(z² − r²/2)/(2d²), νc = qB/(2πmion), νz = √(qU₀/(mion d²))/(2π), ν± = [νc ± √(νc² − 2νz²)]/2. Confinement requires νc² > 2νz². Ideal identities: ν₊ + ν₋ = νc and ν₊² + ν₋² + νz² = νc². First order: ν₋ ≈ U₀/(4πBd²).": [null, null, null, null, "Le piège idéal présente un mouvement radial rapide ν₊, un mouvement magnétron lent ν₋ et une oscillation axiale νz. Ici Φ = U₀(z² − r²/2)/(2d²), νc = qB/(2πmion), νz = √(qU₀/(mion d²))/(2π), ν± = [νc ± √(νc² − 2νz²)]/2. Le confinement exige νc² > 2νz². Identités idéales : ν₊ + ν₋ = νc et ν₊² + ν₋² + νz² = νc². Au premier ordre : ν₋ ≈ U₀/(4πBd²)."],
    "What angle corresponds to 1 keV?": [null, null, null, null, "Quel angle correspond à 1 keV ?"],
    "This is +1 keV of rest energy (mass), not kinetic energy: δm = 1 keV/c² = 0.00000107354410 u. With the same charge and B, δνc = −νc δm/(mion + δm) and δφ = 360° δνc t. Negative means lagging the reference in this counterclockwise convention. The result depends on the first ion and the current accumulation time; it is a hypothetical increment, not a measured isomer energy.": [null, null, null, null, "Il s’agit de +1 keV d’énergie au repos (masse), pas d’énergie cinétique : δm = 1 keV/c² = 0.00000107354410 u. À charge et B identiques, δνc = −νc δm/(mion + δm) et δφ = 360° δνc t. Une valeur négative signifie un retard sur la référence dans cette convention antihoraire. Le résultat dépend du premier ion et du temps d’accumulation actuel ; c’est un incrément hypothétique, pas une énergie d’isomère mesurée."],
    "Signed, unwrapped angle": [null, null, null, null, "Angle signé, non replié"],
    "Residual angle in [−180°, 180°)": [null, null, null, null, "Angle résiduel dans [−180°, 180°)"],
    "No matching calculable isomer": [null, null, null, null, "Aucun isomère correspondant calculable"],
    "Select valid ion states; unavailable states cannot fall back to the ground state.": [null, null, null, null, "Choisissez des états ioniques valides ; un état indisponible ne peut pas être remplacé par l’état fondamental."],
    "Invalid physical input": [null, null, null, null, "Entrée physique non valide"],
    "Unconfined ideal-trap parameters": [null, null, null, null, "Les paramètres du piège idéal ne permettent pas le confinement"],
    "Phase resolution is undefined at zero detector radius": [null, null, null, null, "La résolution en phase n’est pas définie pour un rayon nul sur le détecteur"],
    "Use a positive population": [null, null, null, null, "Utilisez une population positive"],
    "Invalid comparison time": [null, null, null, null, "Temps de comparaison non valide"],
    "A zero magnetic field has no cyclotron confinement in this model. Choose B greater than zero.": [null, null, null, null, "Un champ magnétique nul ne donne aucun confinement cyclotron dans ce modèle. Choisissez B supérieur à zéro."],
    "Ions bounce between two electrostatic mirrors; every lap adds flight time, so the time difference between two isobars grows while the peaks only broaden slowly. Start with the initial bunch width from the cooler-buncher, then add laps until the peaks separate.": [null, null, null, null, "Les ions rebondissent entre deux miroirs électrostatiques ; chaque tour ajoute du temps de vol, si bien que l’écart de temps entre deux isobares grandit alors que les pics ne s’élargissent que lentement. Partez de la largeur initiale du paquet fournie par le refroidisseur-groupeur, puis ajoutez des tours jusqu’à séparer les pics."],
    "Isobar pair": [null, null, null, null, "Paire d’isobares"],
    "🎲 Random pair from NUBASE2026": [null, null, null, null, "🎲 Paire aléatoire de NUBASE2026"],
    "Random pair from NUBASE2026": [null, null, null, null, "Paire aléatoire de NUBASE2026"],
    "enter nuclei by hand": [null, null, null, null, "saisir les noyaux à la main"],
    "Intensity ratio": [null, null, null, null, "Rapport d’intensité"],
    "Charge state": [null, null, null, null, "État de charge"],
    "sum of both peaks": [null, null, null, null, "somme des deux pics"],
    "Initial bunch width Δt₀ (FWHM)": [null, null, null, null, "Largeur initiale du paquet Δt₀ (FWHM)"],
    "Broadening per lap": [null, null, null, null, "Élargissement par tour"],
    "Lap time (A = 100)": [null, null, null, null, "Durée d’un tour (A = 100)"],
    "Flight time without laps (A = 100)": [null, null, null, null, "Temps de vol sans tours (A = 100)"],
    "Laps needed": [null, null, null, null, "Tours nécessaires"],
    "per-lap broadening equals Δt₀ after": [null, null, null, null, "l’élargissement par tour égale Δt₀ après"],
    "t(N) = t₀ + N·T_lap ∝ √m, Δt = t·Δm/(2m), FWHM² = Δt₀² + (N·δ)², R = t/(2·FWHM). Separation when Δt ≥ FWHM, i.e. R ≥ m/Δm. A short initial bunch matters most at few laps; per-lap broadening limits R at many laps.": [null, null, null, null, "t(N) = t₀ + N·T_tour ∝ √m, Δt = t·Δm/(2m), FWHM² = Δt₀² + (N·δ)², R = t/(2·FWHM). Séparation quand Δt ≥ FWHM, c’est-à-dire R ≥ m/Δm. Un paquet initial court compte surtout pour peu de tours ; l’élargissement par tour limite R pour un grand nombre de tours."],
    "🧲 Keep the ions (linear Paul trap / RFQ mass filter)": [null, null, null, null, "🧲 Gardez les ions (piège de Paul linéaire / filtre de masse RFQ)"],
    "Keep the ions (linear Paul trap / RFQ mass filter)": [null, null, null, null, "Gardez les ions (piège de Paul linéaire / filtre de masse RFQ)"],
    "Ions move in the rapidly switching quadrupole field of four rods.": [null, null, null, null, "Les ions se déplacent dans le champ quadrupolaire rapidement alterné de quatre barreaux."],
    "Only ions whose working point (q, a) lies inside the stability region stay inside r₀; the others oscillate with growing amplitude and hit a rod (spark). Set U and V so that only the target mass passes.": [null, null, null, null, "Seuls les ions dont le point de fonctionnement (q, a) se trouve dans la région de stabilité restent à l’intérieur de r₀ ; les autres oscillent avec une amplitude croissante et heurtent un barreau (étincelle). Réglez U et V pour que seule la masse cible passe."],
    "Ions in the beam": [null, null, null, null, "Ions du faisceau"],
    "only A": [null, null, null, null, "A seul"],
    "add ions (isotopes)": [null, null, null, null, "ajouter des ions (isotopes)"],
    "Target": [null, null, null, null, "Cible"],
    "V is the zero-to-peak RF voltage; U is the DC voltage.": [null, null, null, null, "V est la tension RF zéro-crête ; U est la tension continue."],
    "This collisionless transverse model illustrates finite-time transmission. Axial transport, buffer gas, space charge and fringe fields are omitted.": [null, null, null, null, "Ce modèle transverse sans collisions illustre la transmission en temps fini. Le transport axial, le gaz tampon, la charge d’espace et les champs de bord sont omis."],
    "Mathieu equation": [null, null, null, null, "Équation de Mathieu"],
    "Target mass number A": [null, null, null, null, "Nombre de masse cible A"],
    "RF amplitude V": [null, null, null, null, "Amplitude RF V"],
    "DC voltage U": [null, null, null, null, "Tension continue U"],
    "Initial spread": [null, null, null, null, "Dispersion initiale"],
    "Residence time · RF cycles": [null, null, null, null, "Temps de séjour · cycles RF"],
    "Speed": [null, null, null, null, "Vitesse"],
    "Cooler mode (U = 0, q ≈ 0.4)": [null, null, null, null, "Mode refroidisseur (U = 0, q ≈ 0.4)"],
    "Mass filter at the tip": [null, null, null, null, "Filtre de masse au sommet"],
    "⏯ Pause / run": [null, null, null, null, "⏯ Pause / marche"],
    "Pause / run": [null, null, null, null, "Pause / marche"],
    "stable in x and y": [null, null, null, null, "stable en x et y"],
    "target transmitted": [null, null, null, null, "cible transmise"],
    "best other mass": [null, null, null, null, "meilleure autre masse"],
    "Adjust U and V: the target mass (★) must pass, the others must hit the rods.": [null, null, null, null, "Réglez U et V : la masse cible (★) doit passer, les autres doivent heurter les barreaux."],
    "unknown nuclide — use e.g. 100Sn, Sn-100 or 133Cs+2": [null, null, null, null, "nucléide inconnu — utilisez p. ex. 100Sn, Sn-100 ou 133Cs+2"],
    "RF cycles is a residence-time setting, not a rod length: N cycles at frequency f MHz give t = N/f microseconds. At the defaults, 60 cycles at 1.00 MHz mean 60.00 µs. A physical filter length would also require the axial speed, L = v_z t; axial motion is not simulated here. r₀ is the distance from the axis to the electrode surface, initially 10.00 mm. V is the zero-to-peak RF voltage; U is the DC voltage and Ω = 2πf. Charge z is the number of elementary positive charges; m/z is mass per charge. Dimensionless a and q locate an ion in the Mathieu stability diagram, and the operating line is a/q = 2U/V. LMCO and HMCO are the ideal lower and upper mass-per-charge boundaries, not transmission efficiencies. The initial spread sets the launch-position disk radius as a percentage of r₀; launch velocities also use this teaching spread and are not a measured beam emittance. Animation speed changes playback, not a, q or the cutoffs. Seed repeats the same random launch sequence. Green stability means bounded motion for the ideal infinite-time equation; surviving a finite time alone does not prove stability.": [null, null, null, null, "Le nombre de cycles RF règle le temps de séjour, pas la longueur des barreaux : N cycles à la fréquence f en MHz donnent t = N/f microsecondes. Par défaut, 60 cycles à 1.00 MHz correspondent à 60.00 µs. Une longueur physique du filtre exigerait aussi la vitesse axiale, L = v_z t ; le mouvement axial n’est pas simulé ici. r₀ est la distance de l’axe à la surface des électrodes, initialement 10.00 mm. V est la tension RF zéro-crête ; U est la tension continue et Ω = 2πf. La charge z est le nombre de charges élémentaires positives ; m/z est la masse par charge. Les nombres sans dimension a et q situent un ion dans le diagramme de stabilité de Mathieu, et la droite de fonctionnement est a/q = 2U/V. LMCO et HMCO sont les limites idéales inférieure et supérieure de masse par charge, pas des efficacités de transmission. La dispersion initiale fixe le rayon du disque de départ en pourcentage de r₀ ; les vitesses initiales utilisent aussi cette dispersion pédagogique et ne représentent pas une émittance de faisceau mesurée. La vitesse d’animation change la lecture, pas a, q ni les limites. La graine reproduit la même séquence de départs aléatoires. La stabilité en vert signifie un mouvement borné pour l’équation idéale à temps infini ; survivre un temps fini ne prouve pas à lui seul la stabilité."],
    "Eigenfrequencies of an ideal hyperbolic Penning trap: ν_c = qB/(2πm), ν_z = √(qU₀/(m d²))/(2π), ν± = ν_c/2 ± √(ν_c²/4 − ν_z²/2), so ν₊ + ν₋ = ν_c and ν₊² + ν₋² + ν_z² = ν_c² (invariance theorem). The magnetron frequency ν₋ ≈ U₀/(4πB d²) hardly depends on the mass — this is why one magnetron reference serves all species (ν₊ = ν_c − ν₋, ν_z = √(ν_c² − ν₊² − ν₋²)). Each species i appears at the phase φ_i = 2π ν_c,i t_acc (mod 2π).": [null, null, null, null, "Fréquences propres d’un piège de Penning hyperbolique idéal : ν_c = qB/(2πm), ν_z = √(qU₀/(m d²))/(2π), ν± = ν_c/2 ± √(ν_c²/4 − ν_z²/2), donc ν₊ + ν₋ = ν_c et ν₊² + ν₋² + ν_z² = ν_c² (théorème d’invariance). La fréquence magnétron ν₋ ≈ U₀/(4πB d²) ne dépend guère de la masse — c’est pourquoi une seule référence magnétron sert à toutes les espèces (ν₊ = ν_c − ν₋, ν_z = √(ν_c² − ν₊² − ν₋²)). Chaque espèce i apparaît à la phase φ_i = 2π ν_c,i t_acc (mod 2π)."],
    "Event σφ": [null, null, null, null, "σφ d’événement"],
    "Centroid σφ": [null, null, null, null, "σφ du centroïde"],
    /* ---- traps site, trap page: trajectory cinema, ion packet and cooling panels (Chinese is in the page) ---- */
    "Transition data and approximations": [null, "Siirtymätiedot ja approksimaatiot", "Übergangsdaten und Näherungen", "遷移データと近似", "Données de transition et approximations"],
    "2D/3D Trajectory Cinema": [null, "Ratojen 2D/3D-animaatio", "2D/3D-Bahnanimation", "2D/3D 軌道アニメーション", "Animation 2D/3D des trajectoires"],
    "RFQ 2D/3D trajectory cinema": [null, "RFQ-ratojen 2D/3D-animaatio", "2D/3D-Animation der RFQ-Bahnen", "RFQ の 2D/3D 軌道アニメーション", "Animation 2D/3D des trajectoires dans le RFQ"],
    "Adjust trajectory parameters": [null, "Säädä radan parametreja", "Bahnparameter einstellen", "軌道のパラメータを調整", "Régler les paramètres de trajectoire"],
    "Input mode": [null, "Syöttötapa", "Eingabemodus", "入力方法", "Mode de saisie"],
    "Voltages → a, q": [null, "Jännitteet → a, q", "Spannungen → a, q", "電圧 → a, q", "Tensions → a, q"],
    "Direct a, q": [null, "Suoraan a, q", "a, q direkt", "a, q を直接入力", "a, q directement"],
    "Quadrupole DC U₀ (V)": [null, "Kvadrupolin tasajännite U₀ (V)", "Quadrupol-Gleichspannung U₀ (V)", "四重極の直流電圧 U₀（V）", "Tension continue quadrupolaire U₀ (V)"],
    "RF amplitude convention": [null, "RF-amplitudin määritelmä", "Konvention der RF-Amplitude", "RF 振幅の定義", "Convention d’amplitude RF"],
    "Single-rod peak": [null, "Yksi sauva: huippuarvo", "Einzelner Stab: Spitzenwert", "ロッド 1 本：ピーク値", "Un barreau : valeur crête"],
    "Single-rod peak-to-peak": [null, "Yksi sauva: huipusta huippuun", "Einzelner Stab: Spitze–Spitze", "ロッド 1 本：ピーク間", "Un barreau : crête à crête"],
    "Between rod pairs: differential peak": [null, "Sauvaparien välillä: erotusjännitteen huippuarvo", "Zwischen Stabpaaren: Differenz, Spitzenwert", "ロッド対の間：差動のピーク値", "Entre paires de barreaux : différentielle, valeur crête"],
    "Between rod pairs: differential peak-to-peak": [null, "Sauvaparien välillä: erotusjännite huipusta huippuun", "Zwischen Stabpaaren: Differenz, Spitze–Spitze", "ロッド対の間：差動のピーク間", "Entre paires de barreaux : différentielle, crête à crête"],
    "RF amplitude (V)": [null, "RF-amplitudi (V)", "RF-Amplitude (V)", "RF 振幅（V）", "Amplitude RF (V)"],
    "Aperture radius r₀ (mm)": [null, "Aukon säde r₀ (mm)", "Aperturradius r₀ (mm)", "開口半径 r₀（mm）", "Rayon d’ouverture r₀ (mm)"],
    "RF frequency f (MHz)": [null, "RF-taajuus f (MHz)", "RF-Frequenz f (MHz)", "RF 周波数 f（MHz）", "Fréquence RF f (MHz)"],
    "Ion mass (u)": [null, "Ionin massa (u)", "Ionenmasse (u)", "イオンの質量（u）", "Masse de l’ion (u)"],
    "Charge state z": [null, "Varaustila z", "Ladungszustand z", "電荷状態 z", "État de charge z"],
    "Voltage mode: a and q are calculated from the current voltages and ion parameters.": [null, "Jännitetila: a ja q lasketaan nykyisistä jännitteistä ja ionin parametreista.", "Spannungsmodus: a und q werden aus den aktuellen Spannungen und Ionenparametern berechnet.", "電圧モード：a と q は現在の電圧とイオンのパラメータから計算します。", "Mode tension : a et q sont calculés à partir des tensions et des paramètres de l’ion actuels."],
    "U₀ is the transverse quadrupole DC term, not an axial or platform voltage.": [null, "U₀ on poikittaisen kvadrupolikentän tasajännitetermi, ei aksiaalinen jännite eikä alustan jännite.", "U₀ ist der transversale Quadrupol-Gleichspannungsterm, keine axiale Spannung und keine Plattformspannung.", "U₀ は横方向の四重極の直流項で、軸方向の電圧やプラットフォーム電圧ではありません。", "U₀ est le terme continu du quadrupôle transverse, pas une tension axiale ni une tension de plate-forme."],
    "a = 8zeU₀/(mr₀²Ω²), q = 4zeVrod,peak/(mr₀²Ω²), Ω = 2πf. Edits update the trajectories automatically; both tabs share these parameters.": [null, "a = 8zeU₀/(mr₀²Ω²), q = 4zeVrod,peak/(mr₀²Ω²), Ω = 2πf. Muutokset päivittävät radat automaattisesti; molemmat välilehdet käyttävät samoja parametreja.", "a = 8zeU₀/(mr₀²Ω²), q = 4zeVrod,peak/(mr₀²Ω²), Ω = 2πf. Änderungen aktualisieren die Bahnen automatisch; beide Registerkarten verwenden dieselben Parameter.", "a = 8zeU₀/(mr₀²Ω²)、q = 4zeVrod,peak/(mr₀²Ω²)、Ω = 2πf。変更すると軌道は自動で更新されます。両方のタブが同じパラメータを使います。", "a = 8zeU₀/(mr₀²Ω²), q = 4zeVrod,peak/(mr₀²Ω²), Ω = 2πf. Toute modification met à jour les trajectoires automatiquement ; les deux onglets partagent ces paramètres."],
    "Fill ion from evaluated masses": [null, "Hae ioni arvioiduista massoista", "Ion aus evaluierten Massen übernehmen", "評価質量からイオンを入力", "Remplir l’ion à partir des masses évaluées"],
    "Mass and state evaluation": [null, "Massojen ja tilojen arviointi", "Massen- und Zustandsauswertung", "質量と核状態の評価", "Évaluation des masses et des états"],
    "Fill ion mass": [null, "Täytä ionin massa", "Ionenmasse übernehmen", "イオン質量を入力", "Remplir la masse de l’ion"],
    "Watch a transverse XY orbit and a rotatable 3D trajectory projection with orthographic/perspective depth and optional camera orbit. Both animations use the same ideal Mathieu integration and a synchronized timeline, speed, and real browser video recorder.": [null, "Katso poikittaista XY-rataa ja käännettävää 3D-projektiota, jossa on ortografinen tai perspektiivinen syvyys ja valinnainen kameran kierto. Molemmat animaatiot käyttävät samaa ideaalista Mathieu-integrointia sekä yhteistä aikajanaa, nopeutta ja selaimen todellista videotallennusta.", "Eine transversale XY-Bahn und eine drehbare 3D-Projektion der Bahn mit orthographischer oder perspektivischer Tiefe und wahlweise umlaufender Kamera. Beide Animationen verwenden dieselbe ideale Mathieu-Integration sowie gemeinsame Zeitachse, Geschwindigkeit und echte Videoaufnahme im Browser.", "横方向の XY 軌道と、回転できる 3D 軌道投影を表示します。奥行きは正射影／透視投影を選べ、カメラの周回も使えます。2 つのアニメーションは同じ理想 Mathieu 積分を使い、時間軸、速度、ブラウザーの実際の動画記録も共通です。", "Observez une orbite transverse XY et une projection 3D orientable de la trajectoire, en profondeur orthographique ou perspective, avec rotation facultative de la caméra. Les deux animations utilisent la même intégration de Mathieu idéale, ainsi qu’une chronologie, une vitesse et un enregistrement vidéo réel du navigateur synchronisés."],
    "Physics boundary: ideal infinite-length four-rod RF field in x/y, with free axial drift z. No realistic 3D electrode field, collisions, space charge or native SIMION trajectory is claimed.": [null, "Mallin rajat: ideaalinen, äärettömän pitkä neljän sauvan RF-kenttä x/y-suunnassa ja vapaa aksiaalinen ajelehtiminen z. Mallissa ei ole todellista 3D-elektrodikenttää, törmäyksiä, avaruusvarausta eikä SIMIONin omaa ratalaskentaa.", "Modellgrenzen: ideales, unendlich langes Vierstab-RF-Feld in x/y mit freier axialer Drift z. Kein realistisches 3D-Elektrodenfeld, keine Stöße, keine Raumladung und keine native SIMION-Bahn.", "モデルの範囲：x/y 方向は無限に長い理想的な 4 本ロッドの RF 電場、z 方向は自由ドリフトです。現実の 3D 電極電場、衝突、空間電荷、SIMION による軌道計算は含みません。", "Limites du modèle : champ RF idéal de quatre barreaux de longueur infinie en x/y, avec dérive axiale libre z. Ni champ d’électrodes 3D réaliste, ni collisions, ni charge d’espace, ni trajectoire SIMION native."],
    "3D flight": [null, "3D-lento", "3D-Flug", "3D 飛行", "Vol 3D"],
    "Radial orbit": [null, "Säteittäinen rata", "Radiale Bahn", "径方向の軌道", "Orbite radiale"],
    "Low-q motion": [null, "Liike pienellä q:lla", "Bewegung bei kleinem q", "q が小さい運動", "Mouvement à petit q"],
    "Higher-q motion": [null, "Liike suuremmalla q:lla", "Bewegung bei größerem q", "q が大きい運動", "Mouvement à plus grand q"],
    "Injection phase": [null, "Injektiovaihe", "Einschussphase", "入射位相", "Phase d’injection"],
    "Aperture loss": [null, "Häviö aukon reunaan", "Aperturverlust", "開口での損失", "Perte à l’ouverture"],
    "Left 2D view": [null, "Vasen 2D-näkymä", "Linke 2D-Ansicht", "左の 2D 表示", "Vue 2D de gauche"],
    "XY orbit and radial aperture": [null, "XY-rata ja säteittäinen aukko", "XY-Bahn und radiale Apertur", "XY 軌道と径方向の開口", "Orbite XY et ouverture radiale"],
    "x–vx phase space": [null, "x–vx-faasiavaruus", "x–vx-Phasenraum", "x–vx 位相空間", "Espace des phases x–vx"],
    "XZ axial projection": [null, "Aksiaalinen XZ-projektio", "Axiale XZ-Projektion", "XZ 軸方向投影", "Projection axiale XZ"],
    "YZ axial projection": [null, "Aksiaalinen YZ-projektio", "Axiale YZ-Projektion", "YZ 軸方向投影", "Projection axiale YZ"],
    "RZ radial projection": [null, "Säteittäinen RZ-projektio", "Radiale RZ-Projektion", "RZ 径方向投影", "Projection radiale RZ"],
    "x(t), y(t) displacement": [null, "Poikkeama x(t), y(t)", "Auslenkung x(t), y(t)", "変位 x(t), y(t)", "Déplacement x(t), y(t)"],
    "RF-period mean and residual": [null, "RF-jakson keskiarvo ja jäännös", "RF-Periodenmittel und Rest", "RF 周期の平均と残差", "Moyenne sur une période RF et résidu"],
    "z(t) free axial drift": [null, "Vapaa aksiaalinen ajelehtiminen z(t)", "Freie axiale Drift z(t)", "z(t) 軸方向の自由ドリフト", "Dérive axiale libre z(t)"],
    "Refresh both views": [null, "Päivitä molemmat näkymät", "Beide Ansichten aktualisieren", "両方の表示を更新", "Actualiser les deux vues"],
    "Mass, RF voltage/frequency and initial coordinates are shared with the Motion workbench": [null, "Massa, RF-jännite/-taajuus ja alkukoordinaatit ovat yhteisiä Liike-työpöydän kanssa", "Masse, RF-Spannung/-Frequenz und Anfangskoordinaten werden mit dem Arbeitsbereich „Bewegung“ geteilt", "質量、RF の電圧と周波数、初期座標は「運動」の画面と共通です", "Masse, tension/fréquence RF et coordonnées initiales sont partagées avec l’atelier Mouvement"],
    "2D orbit / phase space": [null, "2D-rata / faasiavaruus", "2D-Bahn / Phasenraum", "2D 軌道／位相空間", "Orbite 2D / espace des phases"],
    "3D rotatable / perspective trajectory": [null, "Käännettävä 3D-rata / perspektiivi", "Drehbare 3D-Bahn / Perspektive", "回転できる 3D 軌道／透視投影", "Trajectoire 3D orientable / perspective"],
    "Select a scene to animate synchronized 2D and 3D trajectories": [null, "Valitse kohtaus, niin 2D- ja 3D-radat liikkuvat samanaikaisesti", "Eine Szene wählen, um synchronisierte 2D- und 3D-Bahnen zu animieren", "場面を選ぶと、2D と 3D の軌道が同期して動きます", "Choisissez une scène pour animer les trajectoires 2D et 3D synchronisées"],
    "Model, movie and uncertainty explanation": [null, "Mallin, videon ja epävarmuuden selitys", "Erläuterung zu Modell, Film und Unsicherheit", "モデル、動画、不確かさの説明", "Explication du modèle, de l’animation et de l’incertitude"],
    "Export synchronized frames to SVG/PNG/PDF and, when supported, real MP4 or WebM browser recordings. Both plots show the same initial ion. Finite-aperture survival is not experimental transmission; the 3D view projects (x,y,z) coordinates and does not solve 3D electrode fields. Verify convergence with 32, 64 and 128 time steps per RF cycle.": [null, "Vie synkronoidut kuvat muodossa SVG/PNG/PDF ja, jos selain tukee, todellisina MP4- tai WebM-tallenteina. Molemmat kuvat näyttävät saman lähtöionin. Selviytyminen äärellisessä aukossa ei ole kokeellinen läpäisy; 3D-näkymä projisoi (x,y,z)-koordinaatit eikä ratkaise 3D-elektrodikenttiä. Tarkista suppeneminen 32, 64 ja 128 aika-askeleella RF-jaksoa kohden.", "Synchronisierte Einzelbilder als SVG/PNG/PDF exportieren und, sofern unterstützt, echte MP4- oder WebM-Aufnahmen des Browsers. Beide Darstellungen zeigen dasselbe Ion mit denselben Anfangswerten. Das Überleben in einer endlichen Apertur ist keine experimentelle Transmission; die 3D-Ansicht projiziert (x,y,z)-Koordinaten und löst keine 3D-Elektrodenfelder. Die Konvergenz mit 32, 64 und 128 Zeitschritten pro RF-Periode prüfen.", "同期した画像を SVG/PNG/PDF に、対応するブラウザーでは実際の MP4 または WebM 動画に書き出します。2 つの図は同じ初期イオンを示します。有限の開口での生存率は実験の透過率ではありません。3D 表示は (x,y,z) 座標の投影で、3D 電極電場を解くものではありません。収束は RF 1 周期あたり 32、64、128 の時間ステップで確認してください。", "Exportez les images synchronisées en SVG/PNG/PDF et, si le navigateur le permet, de vrais enregistrements MP4 ou WebM. Les deux graphiques montrent le même ion initial. La survie dans une ouverture finie n’est pas une transmission expérimentale ; la vue 3D projette les coordonnées (x,y,z) et ne résout pas les champs 3D des électrodes. Vérifiez la convergence avec 32, 64 et 128 pas de temps par cycle RF."],
    "Multi-ion beam · synchronized 2D/3D scientific movie": [null, "Monen ionin suihku · synkronoitu 2D/3D-tiedevideo", "Strahl aus vielen Ionen · synchronisierter wissenschaftlicher 2D/3D-Film", "多数イオンのビーム · 同期した 2D/3D 科学動画", "Faisceau de plusieurs ions · film scientifique 2D/3D synchronisé"],
    "Release a seeded Gaussian ensemble with selectable spatial and velocity spreads. Every ion uses the same ideal Mathieu/RK4 solver as Motion. Explore paths, finite-aperture losses, synchronized XY and 3D movies, recorded browser video and event exports.": [null, "Vapauta siemenluvulla määrätty Gaussin jakauman joukko, jonka paikka- ja nopeushajonnan voit valita. Jokainen ioni käyttää samaa ideaalista Mathieu/RK4-ratkaisijaa kuin Liike. Tutki ratoja, äärellisen aukon häviöitä, synkronoituja XY- ja 3D-animaatioita, selaimen videotallenteita ja tapahtumien vientiä.", "Ein Gauß-Ensemble mit festem Startwert und wählbarer Orts- und Geschwindigkeitsbreite freisetzen. Jedes Ion verwendet denselben idealen Mathieu/RK4-Löser wie „Bewegung“. Bahnen, Verluste an der endlichen Apertur, synchronisierte XY- und 3D-Filme, Browser-Videoaufnahmen und Ereignisexporte erkunden.", "シードで再現できるガウス分布のイオン群を、位置と速度の広がりを選んで放出します。どのイオンも「運動」と同じ理想 Mathieu/RK4 解法を使います。軌道、有限の開口での損失、同期した XY と 3D の動画、ブラウザーの動画記録、イベントの書き出しを試せます。", "Libérez un ensemble gaussien à graine fixée, avec dispersions spatiale et en vitesse réglables. Chaque ion utilise le même solveur idéal Mathieu/RK4 que Mouvement. Explorez les trajectoires, les pertes à l’ouverture finie, les films XY et 3D synchronisés, la vidéo enregistrée par le navigateur et l’export des événements."],
    "Only ideal transverse RF confinement and free axial drift are integrated. Packet survival is a finite-aperture *model sample*, not measured transmission; gas collisions, space charge, fringe fields and native SIMION are absent.": [null, "Laskennassa ovat vain ideaalinen poikittainen RF-koossapito ja vapaa aksiaalinen ajelehtiminen. Paketin selviytyminen on äärellisen aukon *mallinäyte*, ei mitattu läpäisy; kaasutörmäykset, avaruusvaraus, reunakentät ja SIMION puuttuvat.", "Integriert werden nur idealer transversaler RF-Einschluss und freie axiale Drift. Das Überleben des Pakets ist eine *Modellstichprobe* mit endlicher Apertur, keine gemessene Transmission; Gasstöße, Raumladung, Randfelder und natives SIMION fehlen.", "理想的な横方向 RF 閉じ込めと軸方向の自由ドリフトだけを積分します。パケットの生存率は有限の開口での*モデル標本*で、測定した透過率ではありません。ガス衝突、空間電荷、フリンジ電場（端部の漏れ電場）、SIMION の計算は含みません。", "Seuls le confinement RF transverse idéal et la dérive axiale libre sont intégrés. La survie du paquet est un *échantillon du modèle* à ouverture finie, pas une transmission mesurée ; les collisions avec le gaz, la charge d’espace, les champs de bord et SIMION natif sont absents."],
    "Steps / RF cycle": [null, "Askelia / RF-jakso", "Schritte / RF-Periode", "ステップ／RF 周期", "Pas / cycle RF"],
    "3D camera azimuth": [null, "3D-kameran atsimuutti", "Azimut der 3D-Kamera", "3D カメラの方位角", "Azimut de la caméra 3D"],
    "3D camera elevation": [null, "3D-kameran korkeuskulma", "Höhenwinkel der 3D-Kamera", "3D カメラの仰角", "Élévation de la caméra 3D"],
    "Run packet and show all ion paths": [null, "Laske paketti ja näytä kaikki ioniradat", "Paket berechnen und alle Ionenbahnen zeigen", "パケットを計算し、全イオンの軌道を表示", "Calculer le paquet et afficher toutes les trajectoires"],
    "Save ion events CSV": [null, "Tallenna ionitapahtumat (CSV)", "Ionenereignisse speichern (CSV)", "イオンイベントを保存（CSV）", "Enregistrer les événements ioniques (CSV)"],
    "Beam ensemble: XY aperture cross section": [null, "Ionijoukko: aukon XY-poikkileikkaus", "Ionenensemble: XY-Querschnitt der Apertur", "イオン群：開口の XY 断面", "Ensemble d’ions : section XY de l’ouverture"],
    "Beam ensemble: rotatable orthographic 3D": [null, "Ionijoukko: käännettävä ortografinen 3D", "Ionenensemble: drehbare orthographische 3D-Ansicht", "イオン群：回転できる正射影 3D", "Ensemble d’ions : vue 3D orthographique orientable"],
    "Different seeds sample different ideal packets. Check 32/64/128-step convergence; do not interpret numerical sample fractions as experimental efficiency or hardware uncertainties.": [null, "Eri siemenluvut antavat eri ideaalipaketteja. Tarkista suppeneminen 32/64/128 askeleella; älä tulkitse numeerisen otoksen osuuksia kokeelliseksi hyötysuhteeksi tai laitteiston epävarmuudeksi.", "Verschiedene Startwerte ergeben verschiedene ideale Pakete. Konvergenz mit 32/64/128 Schritten prüfen; numerische Stichprobenanteile nicht als experimentelle Effizienz oder Geräteunsicherheit deuten.", "シードを変えると別の理想パケットになります。32/64/128 ステップで収束を確認してください。数値標本の割合を、実験の効率や装置の不確かさと解釈しないでください。", "Des graines différentes donnent des paquets idéaux différents. Vérifiez la convergence à 32/64/128 pas ; n’interprétez pas les fractions de l’échantillon numérique comme une efficacité expérimentale ou des incertitudes de l’appareil."],
    "1 · What does each RFQ stage do?": [null, "1 · Mitä kukin RFQ-vaihe tekee?", "1 · Was macht jede RFQ-Stufe?", "1 · RFQ の各段は何をするか", "1 · Que fait chaque étage du RFQ ?"],
    "Select an ion-trajectory scenario": [null, "Valitse ioniradan tilanne", "Szenario der Ionenbahn wählen", "イオン軌道の設定例を選択", "Choisir un scénario de trajectoire ionique"],
    /* ---- traps site, trap page: resonance atlas ---- */
    "Resonances": [null, "Resonanssit", "Resonanzen", "共鳴", "Résonances"],
    "Read an ion's slow oscillation frequency from its Mathieu working point, then see which external drives or field imperfections could resonate with it. The map and response spectrum follow the shared ion and RF settings above.": [null, "Lue ionin hitaan värähtelyn taajuus sen Mathieu-toimintapisteestä ja katso, mitkä ulkoiset herätteet tai kentän epätäydellisyydet voisivat resonoida sen kanssa. Kartta ja vastespektri seuraavat yllä olevia yhteisiä ioni- ja RF-asetuksia.", "Die langsame Schwingungsfrequenz eines Ions aus seinem Mathieu-Arbeitspunkt ablesen und sehen, welche äußeren Anregungen oder Feldfehler damit in Resonanz kommen könnten. Karte und Antwortspektrum folgen den gemeinsamen Ionen- und RF-Einstellungen oben.", "イオンのゆっくりした振動の周波数を Mathieu 動作点から読み取り、どの外部駆動や電場の不完全さが共鳴しうるかを見ます。図と応答スペクトルは、上の共通のイオン設定と RF 設定に従います。", "Lisez la fréquence d’oscillation lente d’un ion à partir de son point de fonctionnement de Mathieu, puis voyez quelles excitations externes ou quels défauts de champ pourraient entrer en résonance avec elle. La carte et le spectre de réponse suivent les réglages communs de l’ion et de la RF ci-dessus."],
    "Ideal linear quadrupole · first common stability zone · numerical Floquet frequencies": [null, "Ideaalinen lineaarinen kvadrupoli · ensimmäinen yhteinen stabiilisuusalue · numeeriset Floquet-taajuudet", "Idealer linearer Quadrupol · erster gemeinsamer Stabilitätsbereich · numerische Floquet-Frequenzen", "理想的な線形四重極 · 第一共通安定領域 · 数値計算した Floquet 周波数", "Quadrupôle linéaire idéal · première zone de stabilité commune · fréquences de Floquet numériques"],
    "This view is a four-rod linear-quadrupole reference. Select the linear RFQ geometry and four rods to interpret it as your current model; higher multipoles and the 3D Paul mapping need different equations.": [null, "Tämä näkymä on neljän sauvan lineaarisen kvadrupolin vertailumalli. Valitse lineaarinen RFQ-geometria ja neljä sauvaa, jos haluat tulkita sen nykyiseksi malliksesi; korkeammat multipolit ja 3D-Paul-kuvaus vaativat eri yhtälöt.", "Diese Ansicht ist eine Referenz für den linearen Vierstab-Quadrupol. Die lineare RFQ-Geometrie und vier Stäbe wählen, um sie als aktuelles Modell zu lesen; höhere Multipole und die 3D-Paul-Abbildung brauchen andere Gleichungen.", "この表示は 4 本ロッドの線形四重極の基準です。現在のモデルとして読むには、線形 RFQ と 4 本のロッドを選んでください。高次の多重極や 3D ポールトラップの場合は別の方程式が必要です。", "Cette vue est une référence pour le quadrupôle linéaire à quatre barreaux. Choisissez la géométrie RFQ linéaire et quatre barreaux pour l’interpréter comme votre modèle actuel ; les multipôles supérieurs et le cas Paul 3D exigent d’autres équations."],
    "Choose resonance lines": [null, "Valitse resonanssiviivat", "Resonanzlinien wählen", "共鳴線を選択", "Choisir les lignes de résonance"],
    "External dipole": [null, "Ulkoinen dipoli", "Äußerer Dipol", "外部双極子", "Dipôle externe"],
    "Primary parametric": [null, "Parametrinen pääresonanssi", "Parametrische Hauptresonanz", "主パラメトリック共鳴", "Paramétrique principale"],
    "Candidate nonlinear / coupling": [null, "Mahdollinen epälineaarinen / kytkentä", "Nichtlinear / Kopplung (möglich)", "候補：非線形／結合", "Non linéaire / couplage possible"],
    "Dipole frequency f_ex (kHz)": [null, "Dipolitaajuus f_ex (kHz)", "Dipolfrequenz f_ex (kHz)", "双極子の周波数 f_ex（kHz）", "Fréquence dipolaire f_ex (kHz)"],
    "Modulation frequency f_mod (kHz)": [null, "Modulaatiotaajuus f_mod (kHz)", "Modulationsfrequenz f_mod (kHz)", "変調周波数 f_mod（kHz）", "Fréquence de modulation f_mod (kHz)"],
    "Candidate perturbation family": [null, "Mahdollinen häiriöperhe", "Mögliche Störungsfamilie", "候補となる摂動の種類", "Famille de perturbations possible"],
    "6th-order potential · round-rod A₆ candidates": [null, "6. kertaluvun potentiaali · pyöreiden sauvojen A₆-ehdokkaat", "Potential 6. Ordnung · A₆-Kandidaten bei Rundstäben", "6 次のポテンシャル · 丸ロッドの A₆ 候補", "Potentiel d’ordre 6 · candidats A₆ des barreaux ronds"],
    "4th-order potential · octupole candidates": [null, "4. kertaluvun potentiaali · oktupoliehdokkaat", "Potential 4. Ordnung · Oktupol-Kandidaten", "4 次のポテンシャル · 八重極の候補", "Potentiel d’ordre 4 · candidats octupolaires"],
    "3rd-order potential · broken-symmetry candidates": [null, "3. kertaluvun potentiaali · rikkoutuneen symmetrian ehdokkaat", "Potential 3. Ordnung · Kandidaten bei gebrochener Symmetrie", "3 次のポテンシャル · 対称性の破れによる候補", "Potentiel d’ordre 3 · candidats à symétrie brisée"],
    "Cross-plane coupling · βₓ = βᵧ": [null, "Tasojen välinen kytkentä · βₓ = βᵧ", "Kopplung zwischen den Ebenen · βₓ = βᵧ", "面間の結合 · βₓ = βᵧ", "Couplage entre plans · βₓ = βᵧ"],
    "Custom integer condition": [null, "Oma kokonaislukuehto", "Eigene Ganzzahlbedingung", "整数条件を指定", "Condition entière personnalisée"],
    "Contour grid": [null, "Käyrien laskentahila", "Konturgitter", "等高線の格子", "Grille des contours"],
    "Standard · 121 × 85": [null, "Vakio · 121 × 85", null, "標準 · 121 × 85", null],
    "Fine · 201 × 141": [null, "Tiheä · 201 × 141", "Fein · 201 × 141", "細かい · 201 × 141", null],
    "Coefficient p of βₓ": [null, "βₓ:n kerroin p", "Koeffizient p von βₓ", "βₓ の係数 p", "Coefficient p de βₓ"],
    "Coefficient r of βᵧ": [null, "βᵧ:n kerroin r", "Koeffizient r von βᵧ", "βᵧ の係数 r", "Coefficient r de βᵧ"],
    "RF harmonic index k": [null, "RF-harmonisen indeksi k", "Index k der RF-Harmonischen", "RF 高調波の次数 k", "Indice k de l’harmonique RF"],
    "A frequency match is necessary, not sufficient. The relevant perturbation coefficient, spatial parity, RF harmonics, excitation amplitude, ion amplitude and observation time determine whether a line is active. The presets show representative highest-order sums, not a complete selection-rule calculation. An ideal quadrupole alone has no such nonlinear loss lines. The selected A₆-cancellation rod rule removes its leading A₆ term in that separate field model; the candidate overlay does not reintroduce it.": [null, "Taajuuksien yhteensopivuus on välttämätön mutta ei riittävä ehto. Häiriötermin kerroin, spatiaalinen pariteetti, RF-harmoniset, herätteen amplitudi, ionin amplitudi ja havaintoaika ratkaisevat, onko viiva aktiivinen. Esiasetukset näyttävät edustavia korkeimman kertaluvun summia, eivät täydellistä valintasääntölaskua. Pelkässä ideaalisessa kvadrupolissa ei ole tällaisia epälineaarisia häviöviivoja. Valittu A₆:n kumoava sauvasääntö poistaa johtavan A₆-termin siinä erillisessä kenttämallissa; ehdokasviivat eivät palauta sitä.", "Übereinstimmende Frequenzen sind notwendig, aber nicht hinreichend. Störkoeffizient, räumliche Parität, RF-Harmonische, Anregungsamplitude, Ionenamplitude und Beobachtungszeit entscheiden, ob eine Linie aktiv ist. Die Voreinstellungen zeigen repräsentative Summen höchster Ordnung, keine vollständige Rechnung der Auswahlregeln. Ein idealer Quadrupol allein hat keine solchen nichtlinearen Verlustlinien. Die gewählte Stabregel zur A₆-Auslöschung entfernt den führenden A₆-Term in jenem getrennten Feldmodell; die eingezeichneten Kandidaten führen ihn nicht wieder ein.", "周波数の一致は必要条件ですが、十分条件ではありません。線が実際に働くかどうかは、摂動の係数、空間パリティ、RF 高調波、励起振幅、イオンの振幅、観測時間で決まります。プリセットは代表的な最高次の和を示すもので、選択則の完全な計算ではありません。理想的な四重極だけでは、このような非線形の損失線は生じません。選んだ A₆ 打ち消しのロッド比は、別の電場モデルで主要な A₆ 項を除きます。候補線の表示がそれを戻すことはありません。", "L’accord de fréquence est nécessaire, mais pas suffisant. Le coefficient de perturbation, la parité spatiale, les harmoniques RF, l’amplitude d’excitation, l’amplitude de l’ion et le temps d’observation déterminent si une ligne est active. Les préréglages montrent des sommes représentatives d’ordre le plus élevé, pas un calcul complet des règles de sélection. Un quadrupôle idéal seul n’a pas de telles lignes de perte non linéaires. La règle de barreaux choisie, qui annule A₆, supprime le terme A₆ dominant dans cet autre modèle de champ ; le tracé des candidats ne le réintroduit pas."],
    "Update figures": [null, "Päivitä kuvat", "Abbildungen aktualisieren", "図を更新", "Mettre à jour les figures"],
    "Set dipole drive to fₓ": [null, "Aseta dipoliheräte taajuudelle fₓ", "Dipolanregung auf fₓ setzen", "双極子駆動を fₓ に設定", "Régler l’excitation dipolaire sur fₓ"],
    "Set modulation to 2fₓ": [null, "Aseta modulaatio taajuudelle 2fₓ", "Modulation auf 2fₓ setzen", "変調を 2fₓ に設定", "Régler la modulation sur 2fₓ"],
    "The pale region is stable in both transverse planes. Solid lines refer to x motion; dashed lines refer to y motion. Purple lines are candidate perturbation conditions, not loss boundaries in an ideal quadrupole.": [null, "Vaalea alue on stabiili molemmissa poikittaistasoissa. Yhtenäiset viivat kuvaavat x-liikettä, katkoviivat y-liikettä. Violetit viivat ovat mahdollisia häiriöehtoja, eivät ideaalisen kvadrupolin häviörajoja.", "Der helle Bereich ist in beiden transversalen Ebenen stabil. Durchgezogene Linien gelten für die x-Bewegung, gestrichelte für die y-Bewegung. Violette Linien sind mögliche Störbedingungen, keine Verlustgrenzen eines idealen Quadrupols.", "淡い領域は両方の横方向で安定です。実線は x 方向、破線は y 方向の運動です。紫の線は摂動の候補条件で、理想的な四重極の損失境界ではありません。", "La région claire est stable dans les deux plans transverses. Les traits pleins concernent le mouvement en x, les tirets le mouvement en y. Les lignes violettes sont des conditions de perturbation possibles, pas des limites de perte d’un quadrupôle idéal."],
    "Click within the map to use that a, q as the shared direct working point. This switches the shared input mode to direct a, q; voltage controls are then illustrative.": [null, "Napsauta karttaa, niin kyseinen a, q tulee yhteiseksi suoraksi toimintapisteeksi. Yhteinen syöttötapa vaihtuu tällöin suoraan a, q -syöttöön; jännitesäätimet ovat sen jälkeen vain havainnollistavia.", "In die Karte klicken, um dieses a, q als gemeinsamen direkten Arbeitspunkt zu übernehmen. Der gemeinsame Eingabemodus wechselt dann auf a, q direkt; die Spannungsregler dienen danach nur der Veranschaulichung.", "図の中をクリックすると、その a, q を共通の動作点として直接使います。入力方法は a, q の直接入力に切り替わり、電圧の設定は参考表示になります。", "Cliquez dans la carte pour utiliser ce couple a, q comme point de fonctionnement direct commun. Le mode de saisie commun passe alors à a, q directement ; les réglages de tension ne sont plus qu’illustratifs."],
    "Some selected frequencies have no contour in this first-zone window. This is a valid result; the range is 0 < f_ex/f_RF < 1/2 for the fundamental dipole line and 0 < f_mod/f_RF < 1 for the primary parametric line.": [null, "Joillakin valituilla taajuuksilla ei ole käyrää tässä ensimmäisen alueen ikkunassa. Tulos on kelvollinen; alue on 0 < f_ex/f_RF < 1/2 dipolin perusviivalle ja 0 < f_mod/f_RF < 1 parametriselle pääviivalle.", "Einige gewählte Frequenzen haben in diesem Fenster des ersten Bereichs keine Kontur. Das ist ein gültiges Ergebnis; der Bereich ist 0 < f_ex/f_RF < 1/2 für die Linie der Dipol-Grundresonanz und 0 < f_mod/f_RF < 1 für die parametrische Hauptlinie.", "選んだ周波数の一部は、この第一領域の範囲に等高線がありません。これは正しい結果です。範囲は、双極子の基本線が 0 < f_ex/f_RF < 1/2、主パラメトリック線が 0 < f_mod/f_RF < 1 です。", "Certaines fréquences choisies n’ont pas de contour dans cette fenêtre de la première zone. C’est un résultat valide ; le domaine est 0 < f_ex/f_RF < 1/2 pour la ligne dipolaire fondamentale et 0 < f_mod/f_RF < 1 pour la ligne paramétrique principale."],
    "From the equation to a resonance": [null, "Yhtälöstä resonanssiin", "Von der Gleichung zur Resonanz", "方程式から共鳴へ", "De l’équation à la résonance"],
    "The RF field focuses one transverse direction while defocusing the other, then reverses. A stable trajectory has slow secular motion dressed by RF-period micromotion. The two fundamental solutions propagated over one RF period form a monodromy matrix M.": [null, "RF-kenttä fokusoi yhtä poikittaissuuntaa ja defokusoi toista, minkä jälkeen osat vaihtuvat. Stabiilissa radassa on hidas sekulaarinen liike, jonka päällä on RF-jakson tahtinen mikroliike. Yhden RF-jakson yli kuljetetut kaksi perusratkaisua muodostavat monodromiamatriisin M.", "Das RF-Feld fokussiert eine transversale Richtung und defokussiert die andere, dann kehrt es sich um. Eine stabile Bahn besteht aus langsamer Säkularbewegung, überlagert von Mikrobewegung mit der RF-Periode. Die beiden über eine RF-Periode propagierten Fundamentallösungen bilden die Monodromiematrix M.", "RF 電場は横方向の一方を集束させながら他方を発散させ、次に逆転します。安定な軌道は、ゆっくりした永年運動に RF 周期のマイクロ運動が重なったものです。2 つの基本解を RF 1 周期だけ進めると、モノドロミー行列 M が得られます。", "Le champ RF focalise une direction transverse et défocalise l’autre, puis s’inverse. Une trajectoire stable présente un mouvement séculaire lent auquel s’ajoute un micromouvement à la période RF. Les deux solutions fondamentales propagées sur une période RF forment une matrice de monodromie M."],
    "For a stable first-band trajectory, det M = 1 and its eigenvalues are exp(±iπβ). Hence β = arccos(tr M / 2)/π and f_sec = β f_RF / 2. The principal arccos folds all higher bands into 0 ≤ β ≤ 1, so this atlas explicitly restricts the interpretation to the first band in both planes.": [null, "Ensimmäisen vyön stabiilille radalle det M = 1 ja ominaisarvot ovat exp(±iπβ). Siis β = arccos(tr M / 2)/π ja f_sec = β f_RF / 2. Arccos-funktion pääarvo taittaa kaikki korkeammat vyöt välille 0 ≤ β ≤ 1, joten tämä kartasto rajaa tulkinnan ensimmäiseen vyöhön molemmissa tasoissa.", "Für eine stabile Bahn im ersten Band gilt det M = 1, die Eigenwerte sind exp(±iπβ). Daher β = arccos(tr M / 2)/π und f_sec = β f_RF / 2. Der Hauptwert des arccos faltet alle höheren Bänder in 0 ≤ β ≤ 1; dieser Atlas beschränkt die Deutung daher ausdrücklich auf das erste Band in beiden Ebenen.", "第一バンドの安定な軌道では det M = 1 で、固有値は exp(±iπβ) です。したがって β = arccos(tr M / 2)/π、f_sec = β f_RF / 2 です。arccos の主値は高いバンドをすべて 0 ≤ β ≤ 1 に折り返すため、この図では両方の面で第一バンドに限って解釈します。", "Pour une trajectoire stable de la première bande, det M = 1 et ses valeurs propres sont exp(±iπβ). D’où β = arccos(tr M / 2)/π et f_sec = β f_RF / 2. La valeur principale de l’arccos replie toutes les bandes supérieures dans 0 ≤ β ≤ 1 ; cet atlas limite donc explicitement l’interprétation à la première bande dans les deux plans."],
    "A uniform oscillating electric field supplies an additive force: its fundamental dipole resonance is f_ex = f_sec. Modulating the focusing strength multiplies position: the primary parametric resonance is f_mod = 2 f_sec. Their growth rates and thresholds depend on amplitude, damping and time; a line alone does not predict ejection.": [null, "Tasainen värähtelevä sähkökenttä antaa summautuvan voiman: sen dipolin perusresonanssi on f_ex = f_sec. Fokusoinnin voimakkuuden modulointi kertautuu paikalla: parametrinen pääresonanssi on f_mod = 2 f_sec. Kasvunopeudet ja kynnykset riippuvat amplitudista, vaimennuksesta ja ajasta; pelkkä viiva ei ennusta ionin poistumista.", "Ein homogenes, oszillierendes elektrisches Feld liefert eine additive Kraft: Seine Dipol-Grundresonanz liegt bei f_ex = f_sec. Eine Modulation der Fokussierstärke wirkt multiplikativ auf den Ort: Die parametrische Hauptresonanz liegt bei f_mod = 2 f_sec. Wachstumsraten und Schwellen hängen von Amplitude, Dämpfung und Zeit ab; eine Linie allein sagt keinen Auswurf voraus.", "一様な振動電場は加算的な力を与え、双極子の基本共鳴は f_ex = f_sec です。集束力の変調は位置に掛かる形で働き、主パラメトリック共鳴は f_mod = 2 f_sec です。成長率としきい値は振幅、減衰、時間によって変わり、線だけではイオンの排出は予測できません。", "Un champ électrique oscillant uniforme fournit une force additive : sa résonance dipolaire fondamentale est f_ex = f_sec. Moduler la focalisation agit en multipliant la position : la résonance paramétrique principale est f_mod = 2 f_sec. Les taux de croissance et les seuils dépendent de l’amplitude, de l’amortissement et du temps ; une ligne seule ne prédit pas l’éjection."],
    "A weak nonlinear term can mix motion frequencies. A candidate condition pβₓ + rβᵧ = 2k means p fₓ + r fᵧ = k f_RF. Only terms allowed by the actual electrode symmetry and time dependence can drive that combination. A frequency degeneracy such as βₓ = βᵧ does not exchange energy without a coupling term.": [null, "Heikko epälineaarinen termi voi sekoittaa liiketaajuuksia. Mahdollinen ehto pβₓ + rβᵧ = 2k tarkoittaa, että p fₓ + r fᵧ = k f_RF. Vain termit, jotka elektrodien todellinen symmetria ja aikariippuvuus sallivat, voivat ajaa tätä yhdistelmää. Taajuuksien yhtäsuuruus, kuten βₓ = βᵧ, ei vaihda energiaa ilman kytkentätermiä.", "Ein schwacher nichtlinearer Term kann Bewegungsfrequenzen mischen. Eine mögliche Bedingung pβₓ + rβᵧ = 2k bedeutet p fₓ + r fᵧ = k f_RF. Nur Terme, die die tatsächliche Elektrodensymmetrie und Zeitabhängigkeit zulassen, können diese Kombination antreiben. Eine Frequenzentartung wie βₓ = βᵧ tauscht ohne Kopplungsterm keine Energie aus.", "弱い非線形項は運動の周波数を混ぜることがあります。候補条件 pβₓ + rβᵧ = 2k は p fₓ + r fᵧ = k f_RF を意味します。この組み合わせを駆動できるのは、実際の電極の対称性と時間依存性が許す項だけです。βₓ = βᵧ のような周波数の縮退だけでは、結合項なしにエネルギーは移りません。", "Un faible terme non linéaire peut mélanger les fréquences du mouvement. Une condition possible pβₓ + rβᵧ = 2k signifie p fₓ + r fᵧ = k f_RF. Seuls les termes permis par la symétrie réelle des électrodes et par la dépendance temporelle peuvent exciter cette combinaison. Une dégénérescence de fréquence comme βₓ = βᵧ n’échange pas d’énergie sans terme de couplage."],
    "The full ideal Floquet spectrum also contains |n ± β/2| f_RF. This map shows fundamental dipole and primary parametric conditions; it does not display every sideband or every higher-order resonance tongue.": [null, "Täydellinen ideaalinen Floquet-spektri sisältää myös taajuudet |n ± β/2| f_RF. Tämä kartta näyttää dipolin perusehdot ja parametriset pääehdot; se ei näytä kaikkia sivunauhoja eikä kaikkia korkeamman kertaluvun resonanssikieliä.", "Das vollständige ideale Floquet-Spektrum enthält auch |n ± β/2| f_RF. Diese Karte zeigt die Bedingungen der Dipol-Grundresonanz und der parametrischen Hauptresonanz; sie zeigt nicht jedes Seitenband und nicht jede Resonanzzunge höherer Ordnung.", "理想的な Floquet スペクトル全体には |n ± β/2| f_RF も含まれます。この図は双極子の基本条件と主パラメトリック条件を示し、すべての側帯波や高次の共鳴領域を示すわけではありません。", "Le spectre de Floquet idéal complet contient aussi |n ± β/2| f_RF. Cette carte montre les conditions dipolaires fondamentales et paramétriques principales ; elle n’affiche pas toutes les bandes latérales ni toutes les langues de résonance d’ordre supérieur."],
    "Finite-pulse dipole response": [null, "Dipolivaste äärellisen mittaiseen pulssiin", "Dipolantwort bei endlichem Puls", "有限パルスに対する双極子応答", "Réponse dipolaire à une impulsion finie"],
    "This calculation actually integrates two separate driven Mathieu trajectories, one with an x-directed field and one with a y-directed field. Each starts at rest at the RF null. The plotted RMS is accumulated over the complete pulse; this is an undamped finite-time response, not a steady-state Lorentzian or a loss spectrum.": [null, "Tämä lasku integroi todella kaksi erillistä ajettua Mathieu-rataa, toisen x-suuntaisella ja toisen y-suuntaisella kentällä. Kumpikin alkaa levosta RF-kentän nollakohdasta. Piirretty RMS kertyy koko pulssin ajalta; kyseessä on vaimentamaton äärellisen ajan vaste, ei vakiotilan Lorentz-käyrä eikä häviöspektri.", "Diese Rechnung integriert tatsächlich zwei getrennte angetriebene Mathieu-Bahnen, eine mit Feld in x- und eine mit Feld in y-Richtung. Jede beginnt in Ruhe am RF-Nullpunkt. Der gezeigte RMS-Wert wird über den ganzen Puls gebildet; es ist eine ungedämpfte Antwort in endlicher Zeit, keine stationäre Lorentz-Kurve und kein Verlustspektrum.", "この計算では、x 方向の電場と y 方向の電場で駆動した 2 つの Mathieu 軌道を実際に別々に積分します。どちらも RF のゼロ点で静止した状態から始まります。表示する RMS はパルス全体で求めたもので、減衰のない有限時間の応答です。定常状態のローレンツ曲線や損失スペクトルではありません。", "Ce calcul intègre réellement deux trajectoires de Mathieu forcées distinctes, l’une avec un champ selon x, l’autre avec un champ selon y. Chacune part du repos, au zéro du champ RF. La valeur RMS tracée est accumulée sur toute l’impulsion ; c’est une réponse non amortie en temps fini, pas une lorentzienne stationnaire ni un spectre de pertes."],
    "Dipole electric-field peak (V/m)": [null, "Dipolisähkökentän huippuarvo (V/m)", "Spitzenwert des elektrischen Dipolfelds (V/m)", "双極子電場のピーク値（V/m）", "Champ électrique dipolaire crête (V/m)"],
    "Pulse duration (RF periods)": [null, "Pulssin kesto (RF-jaksoa)", "Pulsdauer (RF-Perioden)", "パルス長（RF 周期）", "Durée de l’impulsion (périodes RF)"],
    "Trajectory steps per RF period": [null, "Radan askeleita RF-jaksoa kohden", "Bahnschritte pro RF-Periode", "RF 1 周期あたりの軌道ステップ数", "Pas de trajectoire par période RF"],
    "No collisions, damping, nonlinear forces, axial confinement or aperture clipping. Responses larger than r₀ exceed the physical aperture interpretation. RF and auxiliary cosine phases start at zero. Increasing the pulse duration sharpens finite-time features; doubling a weak dipole field doubles the displacement in this linear model.": [null, "Ei törmäyksiä, vaimennusta, epälineaarisia voimia, aksiaalista koossapitoa eikä aukon rajausta. Arvoa r₀ suuremmat vasteet ylittävät fysikaalisen aukon tulkinnan. RF:n ja apukentän kosinivaiheet alkavat nollasta. Pulssin pidentäminen terävöittää äärellisen ajan piirteitä; heikon dipolikentän kaksinkertaistaminen kaksinkertaistaa poikkeaman tässä lineaarisessa mallissa.", "Keine Stöße, keine Dämpfung, keine nichtlinearen Kräfte, kein axialer Einschluss und keine Begrenzung durch die Apertur. Antworten größer als r₀ liegen jenseits der physikalischen Apertur. RF- und Hilfsfeldphase (Kosinus) beginnen bei null. Ein längerer Puls macht die durch die endliche Zeit verbreiterten Strukturen schärfer; ein doppelt so starkes schwaches Dipolfeld verdoppelt in diesem linearen Modell die Auslenkung.", "衝突、減衰、非線形の力、軸方向の閉じ込め、開口による制限は含みません。r₀ を超える応答は、物理的な開口としては解釈できません。RF と補助電場の余弦の位相は 0 から始まります。パルスを長くすると有限時間の構造が鋭くなります。この線形モデルでは、弱い双極子電場を 2 倍にすると変位も 2 倍になります。", "Ni collisions, ni amortissement, ni forces non linéaires, ni confinement axial, ni limitation par l’ouverture. Des réponses supérieures à r₀ sortent de l’interprétation physique de l’ouverture. Les phases (cosinus) de la RF et du champ auxiliaire partent de zéro. Allonger l’impulsion affine les structures de temps fini ; doubler un champ dipolaire faible double le déplacement dans ce modèle linéaire."],
    "Figure to export": [null, "Vietävä kuva", "Zu exportierende Abbildung", "書き出す図", "Figure à exporter"],
    "Resonance map": [null, "Resonanssikartta", "Resonanzkarte", "共鳴マップ", "Carte des résonances"],
    "Dipole response": [null, "Dipolivaste", "Dipolantwort", "双極子応答", "Réponse dipolaire"],
    "Save SVG": [null, "Tallenna SVG", "SVG speichern", "SVG を保存", "Enregistrer en SVG"],
    "Save PNG": [null, "Tallenna PNG", "PNG speichern", "PNG を保存", "Enregistrer en PNG"],
    "Save PDF": [null, "Tallenna PDF", "PDF speichern", "PDF を保存", "Enregistrer en PDF"],
    "Save selected data CSV": [null, "Tallenna valittu data (CSV)", "Gewählte Daten speichern (CSV)", "選択したデータを保存（CSV）", "Enregistrer les données choisies (CSV)"],
    "Save full model JSON": [null, "Tallenna koko malli (JSON)", "Ganzes Modell speichern (JSON)", "モデル全体を保存（JSON）", "Enregistrer le modèle complet (JSON)"],
    "Experiments to try": [null, "Kokeiltavaa", "Zum Ausprobieren", "試してみる", "Expériences à essayer"],
    "Hold the auxiliary frequency fixed and change RF frequency, rod voltage, aperture radius or ion mass above. The shared point and physical frequency readouts change; the fixed-Hz contours also move when f_RF changes.": [null, "Pidä aputaajuus vakiona ja muuta yllä RF-taajuutta, sauvajännitettä, aukon sädettä tai ionin massaa. Yhteinen piste ja fysikaaliset taajuuslukemat muuttuvat; myös vakiotaajuuden (Hz) käyrät siirtyvät, kun f_RF muuttuu.", "Die Hilfsfrequenz festhalten und oben RF-Frequenz, Stabspannung, Aperturradius oder Ionenmasse ändern. Der gemeinsame Punkt und die angezeigten physikalischen Frequenzen ändern sich; auch die Konturen fester Frequenz (Hz) wandern, wenn sich f_RF ändert.", "補助周波数を固定し、上で RF 周波数、ロッド電圧、開口半径、イオン質量を変えてみてください。共通の動作点と表示される物理周波数が変わります。f_RF を変えると、固定周波数（Hz）の等高線も動きます。", "Gardez la fréquence auxiliaire fixe et changez ci-dessus la fréquence RF, la tension des barreaux, le rayon d’ouverture ou la masse de l’ion. Le point commun et les fréquences physiques affichées changent ; les contours à fréquence fixe (Hz) se déplacent aussi quand f_RF change."],
    "Set U = 0 to make the two ideal secular frequencies equal; then apply a small nonzero U to split them. Compare their separately driven responses.": [null, "Aseta U = 0, jolloin kaksi ideaalista sekulaaritaajuutta ovat yhtä suuret; erota ne sitten pienellä nollasta poikkeavalla U:lla. Vertaa niiden erikseen ajettuja vasteita.", "U = 0 setzen, dann sind die beiden idealen Säkularfrequenzen gleich; danach mit einem kleinen U ungleich null aufspalten. Die getrennt angetriebenen Antworten vergleichen.", "U = 0 にすると 2 つの理想的な永年周波数が等しくなります。次に 0 でない小さな U を加えて分裂させ、別々に駆動した応答を比べてください。", "Réglez U = 0 pour rendre égales les deux fréquences séculaires idéales ; appliquez ensuite un petit U non nul pour les séparer. Comparez leurs réponses, excitées séparément."],
    "Increase pulse duration to narrow the response, or compare 64 with 128 integration steps. Treat changes near a stability edge or a narrow peak as a numerical-convergence question.": [null, "Kavenna vastetta pidentämällä pulssia tai vertaa 64 ja 128 integrointiaskelta. Käsittele muutoksia stabiilisuusrajan tai kapean piikin lähellä numeerisen suppenemisen kysymyksenä.", "Die Pulsdauer erhöhen, um die Antwort zu verschmälern, oder 64 mit 128 Integrationsschritten vergleichen. Änderungen nahe einer Stabilitätsgrenze oder eines schmalen Peaks als Frage der numerischen Konvergenz behandeln.", "パルスを長くして応答を狭くするか、積分ステップ 64 と 128 を比べてください。安定領域の端や狭いピークの近くでの変化は、数値の収束の問題として扱ってください。", "Allongez l’impulsion pour affiner la réponse, ou comparez 64 et 128 pas d’intégration. Traitez les changements près d’une limite de stabilité ou d’un pic étroit comme une question de convergence numérique."],
    "Primary references and model limits": [null, "Päälähteet ja mallin rajat", "Hauptquellen und Modellgrenzen", "主な文献とモデルの限界", "Références principales et limites du modèle"],
    "The numerical model uses an infinite ideal quadrupole, not a round-rod field solution or native SIMION calculation. Frequencies are calculated; none of the figures are experimental measurements.": [null, "Numeerinen malli käyttää ääretöntä ideaalista kvadrupolia, ei pyöreiden sauvojen kenttäratkaisua eikä SIMION-laskua. Taajuudet on laskettu; mikään kuvista ei ole kokeellinen mittaus.", "Das numerische Modell verwendet einen unendlichen idealen Quadrupol, keine Feldlösung für Rundstäbe und keine native SIMION-Rechnung. Die Frequenzen sind berechnet; keine der Abbildungen ist eine experimentelle Messung.", "数値モデルは無限に長い理想四重極を使います。丸ロッドの電場解や SIMION の計算ではありません。周波数は計算値で、図はいずれも実験の測定ではありません。", "Le modèle numérique utilise un quadrupôle idéal infini, pas une solution de champ pour barreaux ronds ni un calcul SIMION natif. Les fréquences sont calculées ; aucune des figures n’est une mesure expérimentale."],
    "AMDC official source": ["AMDC 官方来源", "AMDC:n virallinen lähde", "Offizielle AMDC-Quelle", "AMDC 公式データ", "Source officielle de l’AMDC"],
    "AME2026 + NUBASE2026 · official AMDC evaluations": ["AME2026 + NUBASE2026 · AMDC 官方评价", "AME2026 + NUBASE2026 · AMDC:n viralliset arvioinnit", "AME2026 + NUBASE2026 · offizielle AMDC-Auswertungen", "AME2026 + NUBASE2026 · AMDC の公式評価", "AME2026 + NUBASE2026 · évaluations officielles de l’AMDC"],
    "Nuclear evaluation edition": ["核数据评价版本", "Ydindatan arviointiversio", "Ausgabe der Kerndatenauswertung", "核データ評価の版", "Édition de l’évaluation nucléaire"],
    "AME / NUBASE evaluation edition": ["AME / NUBASE 评价版本", "AME- / NUBASE-arvioinnin versio", "Ausgabe der AME- / NUBASE-Auswertung", "AME / NUBASE 評価の版", "Édition de l’évaluation AME / NUBASE"],
    "Ca⁺ transition measurement": ["Ca⁺ 跃迁测量", "Ca⁺-siirtymän mittaus", "Messung des Ca⁺-Übergangs", "Ca⁺ 遷移の測定", "Mesure de la transition de Ca⁺"],
    "Ca⁺ transition source": ["Ca⁺ 跃迁来源", "Ca⁺-siirtymän lähde", "Quelle zum Ca⁺-Übergang", "Ca⁺ 遷移の出典", "Source de la transition de Ca⁺"],
    "PyLCP documentation": [null, null, null, null, "Documentation de PyLCP"],
    "JSON conditions": [null, null, null, null, "Conditions JSON"],
    "SIMION: time-dependent fields": ["SIMION：含时场", "SIMION: ajasta riippuvat kentät", "SIMION: zeitabhängige Felder", "SIMION：時間に依存する電場", "SIMION : champs dépendant du temps"],
    "SIMION: gas collisions": ["SIMION：气体碰撞", "SIMION: kaasutörmäykset", "SIMION: Gasstöße", "SIMION：ガス衝突", "SIMION : collisions avec le gaz"],
    /* ---- short words that also occur inside composed status lines ---- */
    "Applied policy": ["已应用的方案", "Käytössä oleva valinta", "Angewendete Festlegung", "適用中の設定", "Choix appliqué"],
    "Stable": ["稳定", null, null, "安定", null],
    "Source": [null, "Lähde", "Quelle", "出典", null],
    "Reference": [null, null, null, null, "Référence"],
    "fixed-minus": ["固定 ν−", "kiinteä ν−", "festes ν−", "ν− 固定", "ν− fixe"],
    "T(axial/cyc/mag)": ["T(轴向/回旋/磁控)", "T(aks./sykl./magn.)", "T(axial/Zykl./Magn.)", "T(軸方向/サイクロトロン/マグネトロン)", "T(axiale/cycl./magn.)"],
    "bias": ["偏差", "harha", "Verzerrung", "偏り", "biais"],
    "baseline": ["基线", "perustaso", "Basislinie", "ベースライン", "ligne de base"],
    "depth": ["深度", "syvyys", "Tiefe", "深さ", "profondeur"],
    "narrow": ["窄线", "kapea", "schmal", "狭線", "étroite"],
    "intercombination": ["互组合跃迁", "interkombinaatio", "Interkombination", "異重項間遷移", "intercombinaison"],
    "④ Q values": ["④ Q 值", "④ Q-arvot", "④ Q-Werte", "④ Q 値", "④ Valeurs Q"],
    "[count]": ["[计数]", "[lukumäärä]", "[Anzahl]", "[個数]", "[nombre]"],
    "[MeV/nucleon]": ["[MeV/核子]", "[MeV/nukleoni]", "[MeV/Nukleon]", "[MeV/核子]", "[MeV/nucléon]"],
    "ν_target": ["ν_目标", "ν_kohde", "ν_Ziel", "ν_目的", "ν_cible"],
    "ν_fit": ["ν_拟合", "ν_sovitus", "ν_Fit", "ν_フィット", "ν_ajust"],
    "ν_fit − ν_target": ["ν_拟合 − ν_目标", "ν_sovitus − ν_kohde", "ν_Fit − ν_Ziel", "ν_フィット − ν_目的", "ν_ajust − ν_cible"],
    "laser": ["激光", null, "Laser", "レーザー", null],
    "Simulated packet": [null, "Simuloitu paketti", "Simuliertes Paket", "模擬パケット", "Paquet simulé"],
    "aperture survivors": [null, "aukosta selvinneet", "in der Apertur verblieben", "開口内に残ったイオン", "survivants dans l’ouverture"],
    "lost": [null, "menetetty", "verloren", "損失", "perdus"],
    "seed": [null, "siemenluku", "Startwert", "シード", "graine"],
    "Ideal Mathieu + free axial drift; NOT measured": [null, "Ideaalinen Mathieu + vapaa aksiaalinen ajelehtiminen; EI mitattu", "Ideales Mathieu-Modell + freie axiale Drift; NICHT gemessen", "理想 Mathieu + 軸方向の自由ドリフト。測定値ではありません", "Mathieu idéal + dérive axiale libre ; NON mesuré"],
    "NIST Mathieu stability": ["NIST：Mathieu 稳定性", "NIST: Mathieu-stabiilisuus", "NIST: Mathieu-Stabilität", "NIST：Mathieu 安定性", "NIST : stabilité de Mathieu"],
    "Hendricks et al., Penning cooling": ["Hendricks et al., 彭宁阱冷却", "Hendricks et al., jäähdytys Penningin loukussa", "Hendricks et al., Kühlung in der Penning-Falle", "Hendricks et al.、ペニングトラップでの冷却", "Hendricks et al., refroidissement en piège de Penning"],
    "Hendricks et al., arXiv:0709.3817 (Penning-trap Doppler cooling)": ["Hendricks et al., arXiv:0709.3817（彭宁阱多普勒冷却）", "Hendricks et al., arXiv:0709.3817 (Doppler-jäähdytys Penningin loukussa)", "Hendricks et al., arXiv:0709.3817 (Doppler-Kühlung in der Penning-Falle)", "Hendricks et al., arXiv:0709.3817（ペニングトラップでのドップラー冷却）", "Hendricks et al., arXiv:0709.3817 (refroidissement Doppler en piège de Penning)"]
  };

  /* [regular expression, zh, fi, de, ja, fr]: $1 = captured text as it is, {1} = captured text translated if possible */
  const PATTERNS = [
    /* chart page */
    [/^(\d+) chains$/, "$1 条链", "Ketjuja: $1", "$1 Ketten", "$1 系列", "$1 chaîne(s)"],
    [/^Preview (.+) · Keeps the x limits\.(?: (∩ .+))?$/, "预览 $1 · 保留横轴范围。 $2", "Esikatselu $1 · X-rajat säilyvät. $2", "Vorschau $1 · x-Grenzen bleiben erhalten. $2", "プレビュー $1 · X の範囲は保持。 $2", "Aperçu $1 · Limites en x conservées. $2"],
    [/^Preview (.+) · Keeps the x limits\. Shared gate off\.$/, "预览 $1 · 保留横轴范围。共享范围未开启。", "Esikatselu $1 · X-rajat säilyvät. Yhteinen rajaus pois käytöstä.", "Vorschau $1 · x-Grenzen bleiben erhalten. Gemeinsamer Bereich aus.", "プレビュー $1 · X の範囲は保持。共通範囲オフ。", "Aperçu $1 · Limites en x conservées. Plage partagée désactivée."],
    [/^([ZN]): added ([^·]+); removed ([^·]+)$/, "$1：新增 {2}；移除 {3}", "$1 – lisätty: {2}; poistettu: {3}", "$1 – hinzugefügt: {2}; entfernt: {3}", "$1：追加 {2}、除外 {3}", "$1 – ajoutées : {2} ; supprimées : {3}"],
    [/^Active gate N (\w+)–(\w+) · Z (\w+)–(\w+)$/, "当前范围 N {1}–{2} · Z {3}–{4}", "Nykyinen rajaus N {1}–{2} · Z {3}–{4}", "Aktiver Bereich N {1}–{2} · Z {3}–{4}", "現在の範囲 N {1}–{2} · Z {3}–{4}", "Plage active N {1}–{2} · Z {3}–{4}"],
    [/^Coordinate outside (.+)$/, "坐标超出 $1", "Koordinaatti on alueen $1 ulkopuolella", "Koordinate außerhalb von $1", "座標が $1 の範囲外です", "Coordonnée hors de $1"],
    [/^Expected header (.+)$/, "表头应为 $1", "Otsikkorivin pitää olla $1", "Erwartete Kopfzeile: $1", "見出し行は $1 にしてください", "En-tête attendu : $1"],
    [/^Table requires (.+) rows$/, "表格须有 $1 行", "Taulukossa pitää olla $1 riviä", "Die Tabelle braucht $1 Zeilen", "表は $1 行にしてください", "La table doit avoir $1 lignes"],
    [/^Invalid row (\d+)$/, "第 $1 行无效", "Rivi $1 on virheellinen", "Zeile $1 ist ungültig", "$1 行目が無効です", "Ligne $1 non valide"],
    [/^(\d+) coordinate rows? calculated under applied policy$/, "已按已应用的方案计算 $1 行坐标", "$1 koordinaattiriviä laskettu käytössä olevalla valinnalla", "$1 Koordinatenzeilen mit der angewendeten Festlegung berechnet", "適用中の設定で $1 行の座標を計算しました", "$1 lignes de coordonnées calculées avec le choix appliqué"],
    [/^(\d+) coordinate rows? recalculated\. Mass values and physical gate are unchanged\.$/, "已重新计算 $1 行坐标。质量值与物理范围不变。", "$1 koordinaattiriviä laskettu uudelleen. Massa-arvot ja fysikaalinen rajaus eivät muuttuneet.", "$1 Koordinatenzeilen neu berechnet. Massenwerte und physikalischer Bereich sind unverändert.", "$1 行の座標を再計算しました。質量値と物理範囲は変わりません。", "$1 lignes de coordonnées recalculées. Les masses et la plage physique sont inchangées."],
    [/^Coordinate report not recalculated: (.+)$/, "坐标报告未重新计算：{1}", "Koordinaattiraporttia ei laskettu uudelleen: {1}", "Koordinatenbericht nicht neu berechnet: {1}", "座標の計数は再計算されませんでした：{1}", "Rapport de coordonnées non recalculé : {1}"],
    [/^Overlays: (\d+) · (.+)\. A selected contour may have no evaluated crossing points\.$/, "叠加层：$1 · {2}。选中的轮廓线可能没有评价数据的交点。", "Lisäviivat: $1 · {2}. Valitulla rajalla ei välttämättä ole arvioituja leikkauspisteitä.", "Überlagerungen: $1 · {2}. Eine gewählte Kontur hat möglicherweise keine evaluierten Schnittpunkte.", "重ね描き：$1 · {2}。選んだ線に評価値の交点がない場合もあります。", "Tracés : $1 · {2}. Un contour choisi peut n’avoir aucun point de croisement évalué."],
    [/^(S.+ = 0: .+) \(no confirmed crossing\)$/, "$1（没有可确认的零交叉）", "$1 (ei varmistettua leikkausta)", "$1 (kein bestätigter Schnittpunkt)", "$1（確認できる交点なし）", "$1 (aucun croisement confirmé)"],
    [/^(rp?)-path: loading reference points$/, "$1 过程路径：参考点加载中", "$1-polku: vertailupisteitä ladataan", "$1-Pfad: Referenzpunkte werden geladen", "$1 過程の経路：参照点を読み込み中", "Chemin $1 : chargement des points de référence"],
    [/^(rp?)-path: (\d+) reference points$/, "$1 过程路径：$2 个参考点", "$1-polku: $2 vertailupistettä", "$1-Pfad: $2 Referenzpunkte", "$1 過程の経路：参照点 $2 個", "Chemin $1 : $2 points de référence"],
    [/^Reference paths unavailable: (.+)$/, "无法加载路径数据：$1", "Vertailupolkuja ei voi ladata: $1", "Referenzpfade nicht verfügbar: $1", "参照経路を読み込めません：$1", "Chemins de référence indisponibles : $1"],
    [/^Shortcut: (.+)$/, "快捷键：$1", "Pikanäppäin: $1", "Kürzel: $1", "ショートカット：$1", "Raccourci : $1"],
    /* trap page */
    [/^(.+): invalid value$/, "{1}：数值无效", "{1}: virheellinen arvo", "{1}: ungültiger Wert", "{1}：値が無効です", "{1} : valeur non valide"],
    [/^(.+, T½ = )(?:stbl|stable) ?\)$/, "$1稳定)", "$1stabiili)", "$1stabil)", "$1安定)", "$1stable)"],
    [/^(\..* 1\/T = .+ Hz) \(scale\)\.$/, "$1（标度）。", "$1 (mittakaava).", "$1 (Skala).", "$1（目安）。", "$1 (échelle)."],
    [/^; νfit = (.+) Hz;$/, "；ν拟合 = $1 Hz；", "; νsovitus = $1 Hz;", "; νFit = $1 Hz;", "; νフィット = $1 Hz;", "; νajust = $1 Hz ;"],
    [/^; χ²\/dof = (.+) \((.+) dof\)\.$/, "；χ²/自由度 = $1（$2 个自由度）。", "; χ²/vapausaste = $1 ($2 vapausastetta).", "; χ²/Freiheitsgrad = $1 ($2 Freiheitsgrade).", "; χ²/自由度 = $1（自由度 $2）。", "; χ²/ddl = $1 ($2 ddl)."],
    [/^(\d+) dof$/, "$1 个自由度", "vapausasteita: $1", "$1 Freiheitsgrade", "自由度 $1", "$1 ddl"],
    [/^χ²\/dof$/, "χ²/自由度", "χ²/vapausaste", "χ²/Freiheitsgrad", "χ²/自由度", "χ²/ddl"],
    [/^Local Δχ² = 1 interval: (.+)\. Baseline (.+) µs; depth (.+) µs\.$/, "局部 Δχ² = 1 区间：$1。基线 $2 µs；深度 $3 µs。", "Paikallinen Δχ² = 1 -väli: $1. Perustaso $2 µs; syvyys $3 µs.", "Lokales Intervall Δχ² = 1: $1. Basislinie $2 µs; Tiefe $3 µs.", "局所的な Δχ² = 1 の区間：$1。ベースライン $2 µs、深さ $3 µs。", "Intervalle local Δχ² = 1 : $1. Ligne de base $2 µs ; profondeur $3 µs."],
    [/^(.*t = .+ µs), (\d+) samples\.$/, "$1，$2 个采样点。", "$1, $2 näytettä.", "$1, $2 Abtastpunkte.", "$1、サンプル $2 点。", "$1, $2 échantillons."],
    [/^(\d+) samples$/, "$1 个采样点", "$1 näytettä", "$1 Abtastpunkte", "サンプル $1 点", "$1 échantillons"],
    [/^(.*)\bAME(\d+) \+ NUBASE(\d+) excitation(; .+)?$/, "$1AME$2 + NUBASE$3 激发能$4", "$1AME$2 + NUBASE$3-viritysenergia$4", "$1AME$2 + NUBASE$3-Anregungsenergie$4", "$1AME$2 + NUBASE$3 励起エネルギー$4", "$1AME$2 + énergie d’excitation NUBASE$3$4"],
    [/^Mirror laps; (.+?)\.(?: (.+))?$/, null, "Kierrokset peilien välillä; $1. {2}", "Umläufe zwischen den Spiegeln; $1. {2}", "ミラー間の周回数、$1。{2}", null],
    [/^(. \(mm\); . \(mm\)\. t=.+ µs); (top|side)$/, "$1；{2}", "$1; {2}", "$1; {2}", "$1、{2}", "$1 ; {2}"],
    [/^(.+ nm) \((narrow|intercombination)\)$/, "$1（{2}）", "$1 ({2})", "$1 ({2})", "$1（{2}）", "$1 ({2})"],
    [/^RF cycles ([\d.]+\/\d+)$/, null, "RF-jaksot $1", "RF-Perioden $1", "RF 周期 $1", "Cycles RF $1"],
    [/^(.+)\[derived\](.+)\[derived\]$/, "$1[推导值]$2[推导值]", "$1[johdettu]$2[johdettu]", "$1[abgeleitet]$2[abgeleitet]", "$1[導出値]$2[導出値]", "$1[dérivé]$2[dérivé]"],
    [/^(.+) photons\/ion$/, "$1 光子/离子", "$1 fotonia/ioni", "$1 Photonen/Ion", "$1 光子/イオン", null],
    [/^([\d.]+) \/ atom$/, "$1 / 原子", "$1 / atomi", "$1 / Atom", "$1 / 原子", "$1 / atome"],
    [/^([xyz]) horizontal \/ ([xyz]) vertical in µm; both half-range (.+)$/, "$1 水平 / $2 竖直，单位 µm；两轴半范围均为 $3", "$1 vaaka / $2 pysty, µm; kummankin akselin puolialue $3", "$1 horizontal / $2 vertikal in µm; halber Bereich beider Achsen $3", "$1 横軸 / $2 縦軸（µm）、両軸の半幅 $3", "$1 horizontal / $2 vertical en µm ; demi-étendue des deux axes $3"],
    [/^3D x\/y\/z, yaw (.+), pitch (.+), µm$/, "3D x/y/z，偏航角 $1，俯仰角 $2，µm", "3D x/y/z, kiertokulma $1, kallistus $2, µm", "3D x/y/z, Gierwinkel $1, Nickwinkel $2, µm", "3D x/y/z、ヨー $1、ピッチ $2、µm", "3D x/y/z, lacet $1, tangage $2, µm"],
    [/^([xyz]{2}) mm; half-range=(.+)$/, "$1 mm；半范围=$2", "$1 mm; puolialue=$2", "$1 mm; halber Bereich=$2", "$1 mm、半幅=$2", "$1 mm ; demi-étendue=$2"],
    [/^3D x,y,z mm; yaw=(.+), pitch=(.+), half-range=(.+)$/, "3D x,y,z mm；偏航角=$1，俯仰角=$2，半范围=$3", "3D x,y,z mm; kiertokulma=$1, kallistus=$2, puolialue=$3", "3D x,y,z mm; Gierwinkel=$1, Nickwinkel=$2, halber Bereich=$3", "3D x,y,z mm、ヨー=$1、ピッチ=$2、半幅=$3", "3D x,y,z mm ; lacet=$1, tangage=$2, demi-étendue=$3"],
    [/^Temperature in mK versus time in ms; mean (.+); x\/y\/z (.+)$/, "温度（mK）随时间（ms）变化；平均 $1；x/y/z $2", "Lämpötila (mK) ajan (ms) funktiona; keskiarvo $1; x/y/z $2", "Temperatur (mK) gegen Zeit (ms); Mittelwert $1; x/y/z $2", "温度（mK）の時間（ms）変化、平均 $1、x/y/z $2", "Température (mK) en fonction du temps (ms) ; moyenne $1 ; x/y/z $2"]
  ];

  /* Element names in the order of Z, from static/data/periodic-table.json (the test compares them). */
  const SYMBOLS = "H,He,Li,Be,B,C,N,O,F,Ne,Na,Mg,Al,Si,P,S,Cl,Ar,K,Ca,Sc,Ti,V,Cr,Mn,Fe,Co,Ni,Cu,Zn,Ga,Ge,As,Se,Br,Kr,Rb,Sr,Y,Zr,Nb,Mo,Tc,Ru,Rh,Pd,Ag,Cd,In,Sn,Sb,Te,I,Xe,Cs,Ba,La,Ce,Pr,Nd,Pm,Sm,Eu,Gd,Tb,Dy,Ho,Er,Tm,Yb,Lu,Hf,Ta,W,Re,Os,Ir,Pt,Au,Hg,Tl,Pb,Bi,Po,At,Rn,Fr,Ra,Ac,Th,Pa,U,Np,Pu,Am,Cm,Bk,Cf,Es,Fm,Md,No,Lr,Rf,Db,Sg,Bh,Hs,Mt,Ds,Rg,Cn,Nh,Fl,Mc,Lv,Ts,Og";
  const ELEMENTS = {
    en: "Hydrogen,Helium,Lithium,Beryllium,Boron,Carbon,Nitrogen,Oxygen,Fluorine,Neon,Sodium,Magnesium,Aluminum,Silicon,Phosphorus,Sulfur,Chlorine,Argon,Potassium,Calcium,Scandium,Titanium,Vanadium,Chromium,Manganese,Iron,Cobalt,Nickel,Copper,Zinc,Gallium,Germanium,Arsenic,Selenium,Bromine,Krypton,Rubidium,Strontium,Yttrium,Zirconium,Niobium,Molybdenum,Technetium,Ruthenium,Rhodium,Palladium,Silver,Cadmium,Indium,Tin,Antimony,Tellurium,Iodine,Xenon,Cesium,Barium,Lanthanum,Cerium,Praseodymium,Neodymium,Promethium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutetium,Hafnium,Tantalum,Tungsten,Rhenium,Osmium,Iridium,Platinum,Gold,Mercury,Thallium,Lead,Bismuth,Polonium,Astatine,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uranium,Neptunium,Plutonium,Americium,Curium,Berkelium,Californium,Einsteinium,Fermium,Mendelevium,Nobelium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flerovium,Moscovium,Livermorium,Tennessine,Oganesson",
    zh: "氢,氦,锂,铍,硼,碳,氮,氧,氟,氖,钠,镁,铝,硅,磷,硫,氯,氩,钾,钙,钪,钛,钒,铬,锰,铁,钴,镍,铜,锌,镓,锗,砷,硒,溴,氪,铷,锶,钇,锆,铌,钼,锝,钌,铑,钯,银,镉,铟,锡,锑,碲,碘,氙,铯,钡,镧,铈,镨,钕,钷,钐,铕,钆,铽,镝,钬,铒,铥,镱,镥,铪,钽,钨,铼,锇,铱,铂,金,汞,铊,铅,铋,钋,砹,氡,钫,镭,锕,钍,镤,铀,镎,钚,镅,锔,锫,锎,锿,镄,钔,锘,铹,𬬻,𬭊,𬭳,𬭛,𬭶,鿏,𫟼,𬬭,鿔,鿭,𫓧,镆,𫟷,鿬,鿫",
    fi: "Vety,Helium,Litium,Beryllium,Boori,Hiili,Typpi,Happi,Fluori,Neon,Natrium,Magnesium,Alumiini,Pii,Fosfori,Rikki,Kloori,Argon,Kalium,Kalsium,Skandium,Titaani,Vanadiini,Kromi,Mangaani,Rauta,Koboltti,Nikkeli,Kupari,Sinkki,Gallium,Germanium,Arseeni,Seleeni,Bromi,Krypton,Rubidium,Strontium,Yttrium,Zirkonium,Niobium,Molybdeeni,Teknetium,Rutenium,Rodium,Palladium,Hopea,Kadmium,Indium,Tina,Antimoni,Telluuri,Jodi,Ksenon,Cesium,Barium,Lantaani,Cerium,Praseodyymi,Neodyymi,Prometium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Tulium,Ytterbium,Lutetium,Hafnium,Tantaali,Volframi,Renium,Osmium,Iridium,Platina,Kulta,Elohopea,Tallium,Lyijy,Vismutti,Polonium,Astatiini,Radon,Frankium,Radium,Aktinium,Torium,Protaktinium,Uraani,Neptunium,Plutonium,Amerikium,Curium,Berkelium,Kalifornium,Einsteinium,Fermium,Mendelevium,Nobelium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Röntgenium,Kopernikium,Nihonium,Flerovium,Moskovium,Livermorium,Tennessiini,Oganesson",
    de: "Wasserstoff,Helium,Lithium,Beryllium,Bor,Kohlenstoff,Stickstoff,Sauerstoff,Fluor,Neon,Natrium,Magnesium,Aluminium,Silicium,Phosphor,Schwefel,Chlor,Argon,Kalium,Calcium,Scandium,Titan,Vanadium,Chrom,Mangan,Eisen,Cobalt,Nickel,Kupfer,Zink,Gallium,Germanium,Arsen,Selen,Brom,Krypton,Rubidium,Strontium,Yttrium,Zirconium,Niob,Molybdän,Technetium,Ruthenium,Rhodium,Palladium,Silber,Cadmium,Indium,Zinn,Antimon,Tellur,Iod,Xenon,Caesium,Barium,Lanthan,Cer,Praseodym,Neodym,Promethium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutetium,Hafnium,Tantal,Wolfram,Rhenium,Osmium,Iridium,Platin,Gold,Quecksilber,Thallium,Blei,Bismut,Polonium,Astat,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uran,Neptunium,Plutonium,Americium,Curium,Berkelium,Californium,Einsteinium,Fermium,Mendelevium,Nobelium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flerovium,Moscovium,Livermorium,Tenness,Oganesson",
    ja: "水素,ヘリウム,リチウム,ベリリウム,ホウ素,炭素,窒素,酸素,フッ素,ネオン,ナトリウム,マグネシウム,アルミニウム,ケイ素,リン,硫黄,塩素,アルゴン,カリウム,カルシウム,スカンジウム,チタン,バナジウム,クロム,マンガン,鉄,コバルト,ニッケル,銅,亜鉛,ガリウム,ゲルマニウム,ヒ素,セレン,臭素,クリプトン,ルビジウム,ストロンチウム,イットリウム,ジルコニウム,ニオブ,モリブデン,テクネチウム,ルテニウム,ロジウム,パラジウム,銀,カドミウム,インジウム,スズ,アンチモン,テルル,ヨウ素,キセノン,セシウム,バリウム,ランタン,セリウム,プラセオジム,ネオジム,プロメチウム,サマリウム,ユウロピウム,ガドリニウム,テルビウム,ジスプロシウム,ホルミウム,エルビウム,ツリウム,イッテルビウム,ルテチウム,ハフニウム,タンタル,タングステン,レニウム,オスミウム,イリジウム,白金,金,水銀,タリウム,鉛,ビスマス,ポロニウム,アスタチン,ラドン,フランシウム,ラジウム,アクチニウム,トリウム,プロトアクチニウム,ウラン,ネプツニウム,プルトニウム,アメリシウム,キュリウム,バークリウム,カリホルニウム,アインスタイニウム,フェルミウム,メンデレビウム,ノーベリウム,ローレンシウム,ラザホージウム,ドブニウム,シーボーギウム,ボーリウム,ハッシウム,マイトネリウム,ダームスタチウム,レントゲニウム,コペルニシウム,ニホニウム,フレロビウム,モスコビウム,リバモリウム,テネシン,オガネソン",
    fr: "Hydrogène,Hélium,Lithium,Béryllium,Bore,Carbone,Azote,Oxygène,Fluor,Néon,Sodium,Magnésium,Aluminium,Silicium,Phosphore,Soufre,Chlore,Argon,Potassium,Calcium,Scandium,Titane,Vanadium,Chrome,Manganèse,Fer,Cobalt,Nickel,Cuivre,Zinc,Gallium,Germanium,Arsenic,Sélénium,Brome,Krypton,Rubidium,Strontium,Yttrium,Zirconium,Niobium,Molybdène,Technétium,Ruthénium,Rhodium,Palladium,Argent,Cadmium,Indium,Étain,Antimoine,Tellure,Iode,Xénon,Césium,Baryum,Lanthane,Cérium,Praséodyme,Néodyme,Prométhium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutécium,Hafnium,Tantale,Tungstène,Rhénium,Osmium,Iridium,Platine,Or,Mercure,Thallium,Plomb,Bismuth,Polonium,Astate,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uranium,Neptunium,Plutonium,Américium,Curium,Berkélium,Californium,Einsteinium,Fermium,Mendélévium,Nobélium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flérovium,Moscovium,Livermorium,Tennesse,Oganesson"
  };

  /* -- text -- */

  const FRENCH = 4;
  const STEP_WORDS = [["增加", "减少"], ["Suurenna", "Pienennä"], ["Erhöhen", "Verringern"], ["増やす", "減らす"], ["Augmenter", "Diminuer"]]; // as in decimal-controls.js, plus French
  const entries = new Map(Object.entries(TABLE));
  const EMOJI = /^((?:[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]+ )+)(.+)$/u;
  const STEP = /^(Increase|Decrease|增加|减少|Suurenna|Pienennä|Erhöhen|Verringern|増やす|減らす|Augmenter|Diminuer) ?: (.+)$/;
  const ENGLISH = /[A-Za-z]{2}/;             // shorter texts are symbols
  const PROSE = /[a-z]{4}/;                  // numbers, units and symbols have no such run
  const COLON = ["：", ": ", ": ", "：", " : "], SEMICOLON = ["; ", "; ", "; ", "; ", " ; "];

  const langIndex = lang => LANGS.indexOf(String(lang || "").toLowerCase().slice(0, 2));
  const collapse = text => text.replace(/\s+/g, " ").trim();
  const word = (text, i) => { const row = entries.get(text); return row ? row[i] || null : null; };

  function fill(template, match, i) {
    return template.replace(/\$(\d)|\{(\d)\}/g, (_, raw, part) => {
      const text = match[raw || part] || "";
      return part && text ? find(text, i) || text : text;
    }).trim();
  }

  /* the first sentence and the rest may be shown separately (folded paragraphs in zg-ui.js) or together */
  function sentences(text, i) {
    for (let end = text.lastIndexOf(". "); end > 0; end = text.lastIndexOf(". ", end - 1)) {
      let first = word(text.slice(0, end + 1), i);
      if (!first && (first = compose(text.slice(0, end), i))) first += i === 0 || i === 3 ? "。" : ".";
      if (!first) continue;
      const rest = find(text.slice(end + 2), i);
      if (rest) return first + (/[。！？]$/.test(first) ? "" : " ") + rest;
    }
    return null;
  }

  /* a label cut at 87 characters by zg-ui.js */
  function cut(text, i) {
    const start = text.slice(0, -1);
    if (start.length < 40) return null;
    for (const [key, row] of entries) {
      if (!key.startsWith(start) || !row[i]) continue;
      if (row[i].length <= 90) return row[i];
      return (i === 0 || i === 3 ? row[i].slice(0, 60) : row[i].slice(0, 87).replace(/\s+\S*$/, "")).replace(/[。、,;:.]$/, "") + "…";
    }
    return null;
  }

  /* status lines: "label = number · label: number; label" */
  function compose(text, i) {
    for (const separator of [" | ", " · ", "; "]) {
      if (!text.includes(separator)) continue;
      let changed = false, known = true;
      const parts = text.split(separator).map(part => {
        const out = find(part, i);
        if (out) changed = true; else if (separator === "; " && PROSE.test(part)) known = false;
        return out || part;
      });
      return changed && known ? parts.join(separator === "; " ? SEMICOLON[i] : separator) : null;
    }
    const pair = /^(.+?)(: | ?= ?)(.+)$/.exec(text);
    if (!pair) return null;
    if (!entries.has(pair[1])) return null;
    const label = word(pair[1], i), value = find(pair[3], i);
    if (!label && !value || !value && PROSE.test(pair[3])) return null;
    return (label || pair[1]) + (pair[2] === ": " ? COLON[i] : pair[2]) + (value || pair[3]);
  }

  /* "26 · Fe · Iron", "26 Fe Iron — 33 isotopes", "Iron — 33 isotopes"; never the word alone */
  const symbols = SYMBOLS.split(","), elements = Object.fromEntries(Object.entries(ELEMENTS).map(([lang, names]) => [lang, names.split(",")]));
  function element(text, i) {
    const m = /^(?:(\d{1,3})( · | )([A-Z][a-z]?)\2)?([A-Z][a-z]+)( — \d.*)?$/.exec(text);
    if (!m || !m[1] && !m[5]) return null;
    const n = elements.en.indexOf(m[4]);
    if (n < 0 || m[1] && (+m[1] !== n + 1 || m[3] !== symbols[n])) return null;
    return (m[1] ? m[1] + m[2] + m[3] + m[2] : "") + elements[LANGS[i]][n] + (m[5] || "");
  }

  function find(text, i) {
    if (!ENGLISH.test(text)) return null;
    if (entries.has(text)) return word(text, i);
    const name = element(text, i);
    if (name) return name;
    let m = STEP.exec(text);
    if (m) {
      const k = m[1] === "Increase" ? 0 : m[1] === "Decrease" ? 1 : -1, label = find(m[2], i);
      if (k < 0 && !label) return null;
      return (k < 0 ? m[1] : STEP_WORDS[i][k]) + (i === FRENCH ? " : " : ": ") + (label || m[2]);
    }
    m = EMOJI.exec(text);
    if (m) { const out = find(m[2], i); return out && m[1] + out; }
    for (const pattern of PATTERNS) {
      m = pattern[i + 1] && pattern[0].exec(text);
      if (m) return fill(pattern[i + 1], m, i);
    }
    if (text.endsWith("…")) return cut(text, i);
    if (/[.:]$/.test(text)) {
      const out = word(text.slice(0, -1), i);
      if (out) return out + (text.endsWith(".") ? (i === 0 || i === 3 ? "。" : ".") : COLON[i].trimEnd());
    }
    return sentences(text, i) || compose(text, i);
  }

  const memory = new Map();
  function lookup(text, i) {
    const key = i + text;
    if (memory.has(key)) return memory.get(key);
    let out = find(collapse(text), i);
    if (!out && text.trim().includes("\n")) {  // lines of a white-space: pre-line box
      const lines = text.trim().split("\n"), done = lines.map(line => find(collapse(line), i));
      if (done.some(Boolean)) out = lines.map((line, n) => done[n] || line).join("\n");
    }
    if (memory.size > 4000) memory.clear();
    memory.set(key, out);
    return out;
  }

  /* text in the language, with its outer white space (none after a full-width stop or colon); unknown text and English pages: unchanged */
  function translate(text, lang) {
    const i = langIndex(lang), out = i < 0 || typeof text !== "string" ? null : lookup(text, i);
    return out ? /^\s*/.exec(text)[0] + out + (/[：。]$/.test(out) ? "" : /\s*$/.exec(text)[0]) : text;
  }

  /* -- page -- */

  const LABELS = ["title", "aria-label", "placeholder"];
  const SKIP = "script,style,noscript,code,pre,textarea,math,.katex,[lang|=en],[translate=no],[contenteditable]:not([contenteditable=false])";
  const SVG = "http://www.w3.org/2000/svg";

  function start(win) {
    const doc = win.document;
    let lang = "", running = false;
    const optionValues = new WeakSet();      // options whose value was their text

    function textNode(node) {
      const before = node.data, parent = node.parentElement;
      if (!parent || !ENGLISH.test(before)) return;
      if (parent.namespaceURI === SVG && !parent.closest("text")) return;
      const after = translate(before, lang), option = parent.closest("option");
      if (option && (after !== before && !option.hasAttribute("value") || optionValues.has(option))) {
        option.setAttribute("value", collapse(option.textContent));
        optionValues.add(option);
      }
      if (after !== before && !parent.closest(SKIP)) node.data = after;
    }

    function labels(element) {
      for (const name of LABELS) {
        const before = element.getAttribute(name);
        if (!before) continue;
        const after = translate(before, lang);
        if (after !== before && !(element.matches("textarea") ? element.parentElement : element)?.closest(SKIP)) element.setAttribute(name, after);
      }
    }

    function drawing(svg) {
      labels(svg);
      for (const text of svg.getElementsByTagName("text")) {
        const walker = doc.createTreeWalker(text, 4);
        while (walker.nextNode()) textNode(walker.currentNode);
      }
    }

    /* glossary.js puts the first use of a term in a span: translate the whole sentence and keep the span in it */
    function glossary(parent) {
      const terms = [...parent.children];
      if (!terms.every(term => term.matches(".zg-term")) || parent.closest(SKIP)) return;
      const before = parent.textContent, after = translate(before, lang), nodes = [];
      if (after === before) return;
      let rest = after;
      for (const term of terms) {
        const text = translate(term.textContent, lang).trim();
        const at = new RegExp("(?<![A-Za-zÀ-ž])" + text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-zÀ-ž])", "i").exec(rest);
        if (!text || !at) continue;
        term.textContent = at[0];
        nodes.push(rest.slice(0, at.index), term);
        rest = rest.slice(at.index + at[0].length);
      }
      parent.replaceChildren(...nodes, rest);
    }

    function tree(top) {
      if (top.nodeType === 3) return textNode(top);
      if (top.nodeType !== 1) return;
      if (top.namespaceURI === SVG) return drawing(top);
      new Set(Array.from(top.querySelectorAll(".zg-term"), term => term.parentElement)).forEach(glossary);
      labels(top);
      if (top.matches(SKIP)) return;
      const found = [];
      const walker = doc.createTreeWalker(top, 5, {acceptNode: node => {
        if (node.nodeType === 3) return 1;
        if (node.namespaceURI === SVG) { if (node.localName === "svg") found.push(node); return 2; }
        labels(node);
        return node.matches(SKIP) ? 2 : 3;
      }});
      while (walker.nextNode()) found.push(walker.currentNode);
      for (const node of found) if (node.nodeType === 3) textNode(node); else drawing(node);
    }

    function run() {
      lang = doc.documentElement.lang;
      if (running || langIndex(lang) < 0) return;
      running = true;
      tree(doc.body);
      const observer = new win.MutationObserver(records => {
        for (const record of records) {
          if (record.type === "characterData") textNode(record.target);
          else if (record.type === "attributes") labels(record.target);
          else record.addedNodes.forEach(tree);
        }
        observer.takeRecords();              // our own changes
      });
      observer.observe(doc.body, {childList: true, characterData: true, attributes: true, attributeFilter: LABELS, subtree: true});
    }
    if (doc.readyState === "complete") run();
    else { doc.addEventListener("DOMContentLoaded", run); win.addEventListener("load", run); }
  }

  return {translate, TABLE, LANGS, PATTERNS, SYMBOLS, ELEMENTS, start};
});
