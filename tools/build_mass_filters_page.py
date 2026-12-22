#!/usr/bin/env python3
"""Build static/data/examples/reproducibility/mass_filters.html in six languages (needs pandoc).
Equations are written once; only the prose is translated. --check verifies the committed page."""
import re, subprocess, sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'static/data/examples/reproducibility/mass_filters.html'
LANGS = [('en', 'English'), ('zh', '中文'), ('fi', 'Suomi'), ('de', 'Deutsch'), ('ja', '日本語'), ('fr', 'Français')]
i = lambda *v: dict(zip([l for l, _ in LANGS], v))

T = {
'title': i('Nuclear mass filters: physics and worked examples', '核质量滤波：物理与实例', 'Ydinmassasuodattimet: fysiikka ja esimerkit', 'Kernmassenfilter: Physik und Beispiele', '原子核質量フィルター：物理と計算例', 'Filtres de masse nucléaire : physique et exemples'),
'studio': i('← Back to the 3D Studio', '← 返回 3D 工作台', '← Takaisin 3D-studioon', '← Zurück zum 3D-Studio', '← 3D スタジオに戻る', '← Retour au studio 3D'),
'contents': i('Contents', '目录', 'Sisällys', 'Inhalt', '目次', 'Sommaire'),
'h1': i('Masses and conventions', '质量与约定', 'Massat ja sopimukset', 'Massen und Konventionen', '質量と約束', 'Masses et conventions'),
'p1': i(
 'All formulas use neutral-atom ground-state masses. With $A=Z+N$, the mass excess is $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$ in keV; $ME_H$ and $ME_n$ are those of the hydrogen atom and the neutron. The binding energy is $B=Z\\,ME_H+N\\,ME_n-ME$. AME2026 uses $uc^2=931494.10372$ keV (CODATA 2022); AME2020 uses $931494.10242$ keV. All neighbouring masses must come from the same evaluation and the same nuclear state.',
 '所有公式使用中性原子基态质量。记 $A=Z+N$，质量过剩 $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$，单位 keV；$ME_H$ 与 $ME_n$ 分别为氢原子和中子的质量过剩。结合能 $B=Z\\,ME_H+N\\,ME_n-ME$。AME2026 使用 $uc^2=931494.10372$ keV（CODATA 2022），AME2020 使用 $931494.10242$ keV。所有相邻核必须取自同一评价版本和同一核态。',
 'Kaikki kaavat käyttävät neutraalien atomien perustilan massoja. Kun $A=Z+N$, massaylijäämä on $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$ (keV); $ME_H$ ja $ME_n$ ovat vetyatomin ja neutronin arvot. Sidosenergia on $B=Z\\,ME_H+N\\,ME_n-ME$. AME2026: $uc^2=931494.10372$ keV (CODATA 2022); AME2020: $931494.10242$ keV. Naapurimassojen on oltava samasta arvioinnista ja samasta tilasta.',
 'Alle Formeln benutzen Grundzustandsmassen neutraler Atome. Mit $A=Z+N$ ist der Massenexzess $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$ in keV; $ME_H$ und $ME_n$ gelten für Wasserstoffatom und Neutron. Die Bindungsenergie ist $B=Z\\,ME_H+N\\,ME_n-ME$. AME2026 nutzt $uc^2=931494.10372$ keV (CODATA 2022), AME2020 $931494.10242$ keV. Alle Nachbarmassen müssen aus derselben Evaluation und demselben Zustand stammen.',
 'すべての式は中性原子の基底状態質量を使います。$A=Z+N$ とすると質量超過は $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$（keV）、$ME_H$ と $ME_n$ は水素原子と中性子の値です。結合エネルギーは $B=Z\\,ME_H+N\\,ME_n-ME$。AME2026 は $uc^2=931494.10372$ keV（CODATA 2022）、AME2020 は $931494.10242$ keV です。隣接核は同じ評価版・同じ状態を使います。',
 'Toutes les formules utilisent les masses d’atomes neutres dans l’état fondamental. Avec $A=Z+N$, l’excès de masse est $ME(Z,N)=[M_{atom}(Z,N)-Au]c^2$ en keV ; $ME_H$ et $ME_n$ sont ceux de l’atome d’hydrogène et du neutron. L’énergie de liaison vaut $B=Z\\,ME_H+N\\,ME_n-ME$. AME2026 utilise $uc^2=931494.10372$ keV (CODATA 2022), AME2020 $931494.10242$ keV. Les voisins doivent provenir de la même évaluation et du même état.'),
'h2': i('Separation energies', '分离能', 'Separaatioenergiat', 'Separationsenergien', '分離エネルギー', 'Énergies de séparation'),
'p2': i(
 'Removing a neutron from $(Z,N)$ leaves $(Z,N-1)$ plus a neutron, so $S_n$ is final minus initial mass-energy and the $Au$ terms cancel. A positive value is the energy needed. A negative value only means emission is energetically allowed; it is not a measured decay. Two-nucleon values average away part of the odd–even staggering, so shell changes are easier to see.',
 '从 $(Z,N)$ 移去一个中子得到 $(Z,N-1)$ 和一个中子，因此 $S_n$ 是末态与初态质量能之差，$Au$ 项抵消。正值表示需要供给的能量；负值仅表示能量上允许发射，并非已观测到的衰变。双核子分离能抵消部分奇偶交错，壳结构变化更易看出。',
 'Kun $(Z,N)$:stä poistetaan neutroni, saadaan $(Z,N-1)$ ja neutroni; $S_n$ on lopputilan ja alkutilan massaenergioiden erotus, ja $Au$-termit kumoutuvat. Positiivinen arvo on tarvittava energia. Negatiivinen arvo tarkoittaa vain, että emissio on energeettisesti sallittu. Kahden nukleonin arvot tasoittavat parillis–pariton-vaihtelua.',
 'Entfernt man aus $(Z,N)$ ein Neutron, bleiben $(Z,N-1)$ und ein Neutron; $S_n$ ist End- minus Anfangsmassenenergie, die $Au$-Terme heben sich auf. Positiv: benötigte Energie. Negativ heißt nur, dass die Emission energetisch erlaubt ist. Zwei-Nukleon-Werte mitteln das Gerade-ungerade-Staggering teilweise heraus.',
 '$(Z,N)$ から中性子を 1 個取り除くと $(Z,N-1)$ と中性子になります。$S_n$ は終状態と始状態の質量エネルギー差で、$Au$ 項は打ち消し合います。正の値は必要なエネルギーです。負の値は放出がエネルギー的に可能というだけで、観測された崩壊ではありません。2 核子の値は偶奇の振動を一部平均化します。',
 'Retirer un neutron à $(Z,N)$ laisse $(Z,N-1)$ et un neutron ; $S_n$ est la différence des masses-énergies finale et initiale, les termes $Au$ s’annulent. Une valeur positive est l’énergie à fournir ; une valeur négative signifie seulement que l’émission est permise. Les valeurs à deux nucléons atténuent l’alternance pair-impair.'),
'h3': i('Decay and reaction Q values', '衰变与反应 Q 值', 'Hajoamisten ja reaktioiden Q-arvot', 'Q-Werte von Zerfällen und Reaktionen', '崩壊と反応の Q 値', 'Valeurs Q des désintégrations et réactions'),
'p3': i(
 '$Q=(\\sum M_{initial}-\\sum M_{final})c^2$. Below, $M$ is $ME(Z,N)$ and all terms are in keV. Atomic masses already count the electrons; each emitted positron costs an extra $2m_ec^2$. Excited states and isomers shift a threshold by their excitation energy. These are energy balances, not decay rates.',
 '$Q=(\\sum M_{初}-\\sum M_{末})c^2$。下表中 $M$ 即 $ME(Z,N)$，各项单位为 keV。原子质量已计入电子；每发射一个正电子需再扣除 $2m_ec^2$。激发态和同核异能态按其激发能移动阈值。这些是能量平衡，不是衰变率。',
 '$Q=(\\sum M_{alku}-\\sum M_{loppu})c^2$. Alla $M$ on $ME(Z,N)$ (keV). Atomimassat sisältävät elektronit; jokainen positroni maksaa lisäksi $2m_ec^2$. Viritystilat ja isomeerit siirtävät kynnystä viritysenergiallaan. Kyse on energiataseista, ei hajoamisnopeuksista.',
 '$Q=(\\sum M_{Anfang}-\\sum M_{Ende})c^2$. Unten ist $M=ME(Z,N)$ (keV). Atommassen enthalten die Elektronen; jedes emittierte Positron kostet zusätzlich $2m_ec^2$. Angeregte Zustände und Isomere verschieben die Schwelle. Es sind Energiebilanzen, keine Zerfallsraten.',
 '$Q=(\\sum M_{始}-\\sum M_{終})c^2$。以下の $M$ は $ME(Z,N)$（keV）です。原子質量は電子を含みます。陽電子を 1 個放出するごとに $2m_ec^2$ が余分に必要です。励起状態や核異性体は励起エネルギー分だけ閾値をずらします。これはエネルギー収支であり崩壊率ではありません。',
 '$Q=(\\sum M_{initial}-\\sum M_{final})c^2$. Ci-dessous $M=ME(Z,N)$ (keV). Les masses atomiques comptent les électrons ; chaque positon émis coûte $2m_ec^2$ de plus. Les états excités et isomères déplacent le seuil. Ce sont des bilans d’énergie, pas des taux de désintégration.'),
'h4': i('Shell gaps and pairing', '壳隙与对效应', 'Kuoriaukot ja pariutuminen', 'Schalenlücken und Paarung', '殻ギャップと対相関', 'Gaps de couche et appariement'),
'p4': i(
 '$\\delta_{2n}$ is the drop of $S_{2n}$ between neighbours two neutrons apart. It is large at a closed shell, but deformation and other correlations also contribute. Exchange $Z$ and $N$ for the proton quantity. The three- and five-point indicators keep their sign; here $x$ is $N$ or $Z$ with the other fixed. Using $B$ instead of $ME$ reverses the sign. The five-point form removes more of the smooth background but needs more masses.',
 '$\\delta_{2n}$ 是相距两个中子的 $S_{2n}$ 之降。闭壳处数值大，但形变等关联也有贡献。质子量把 $Z$ 与 $N$ 互换即可。三点与五点指标保留符号；$x$ 为 $N$ 或 $Z$，另一坐标固定。若用 $B$ 代替 $ME$，符号相反。五点公式能去除更多平滑背景，但需要更多质量数据。',
 '$\\delta_{2n}$ on $S_{2n}$:n pudotus kahden neutronin välein. Se on suuri suljetulla kuorella, mutta myös deformaatio vaikuttaa. Protonisuure saadaan vaihtamalla $Z$ ja $N$. Kolmen ja viiden pisteen indikaattorit säilyttävät etumerkin; $x$ on $N$ tai $Z$. $B$:n käyttö kääntäisi etumerkin. Viiden pisteen muoto poistaa enemmän sileää taustaa mutta vaatii enemmän massoja.',
 '$\\delta_{2n}$ ist der Abfall von $S_{2n}$ über zwei Neutronen. Er ist an Schalenabschlüssen groß, doch auch Deformation trägt bei. Für Protonen $Z$ und $N$ vertauschen. Drei- und Fünfpunkt-Indikatoren behalten ihr Vorzeichen; $x$ ist $N$ oder $Z$. Mit $B$ statt $ME$ kehrt sich das Vorzeichen um. Die Fünfpunktform entfernt mehr glatten Untergrund, braucht aber mehr Massen.',
 '$\\delta_{2n}$ は中性子 2 個離れた $S_{2n}$ の落差です。閉殻で大きくなりますが、変形などの相関も寄与します。陽子側は $Z$ と $N$ を入れ替えます。3 点・5 点指標は符号を保ちます。$x$ は $N$ または $Z$ です。$ME$ の代わりに $B$ を使うと符号が反転します。5 点式は滑らかな背景をより除けますが、より多くの質量が必要です。',
 '$\\delta_{2n}$ est la chute de $S_{2n}$ sur deux neutrons. Elle est grande à une fermeture de couche, mais la déformation contribue aussi. Échanger $Z$ et $N$ pour les protons. Les indicateurs à trois et cinq points gardent leur signe ; $x$ vaut $N$ ou $Z$. Avec $B$ au lieu de $ME$ le signe s’inverse. La forme à cinq points retire mieux le fond lisse mais demande plus de masses.'),
'h5': i('Proton–neutron interaction: δVpn and Wigner term', '质子–中子相互作用：δVpn 与 Wigner 项', 'Protoni–neutroni-vuorovaikutus: δVpn ja Wigner-termi', 'Proton-Neutron-Wechselwirkung: δVpn und Wigner-Term', '陽子・中性子相互作用：δVpn とウィグナー項', 'Interaction proton–neutron : δVpn et terme de Wigner'),
'p5': i(
 'The step sizes depend on parity: $d_Z=2$ for even $Z$ and $1$ for odd $Z$; $d_N=2$ for even $N$ and $1$ for odd $N$. So the factor $1/(d_Zd_N)$ is ¼ (even–even), ½ (odd-$A$) or 1 (odd–odd). It is a mixed difference of binding energies, not a measured interaction matrix element. $W$ subtracts the two neighbouring values; a peak near $N=Z$ is a diagnostic, not a proof of a mechanism.',
 '步长取决于奇偶性：$Z$ 为偶数时 $d_Z=2$，奇数时为 1；$N$ 为偶数时 $d_N=2$，奇数时为 1。因此系数 $1/(d_Zd_N)$ 为 ¼（偶偶核）、½（奇 $A$ 核）或 1（奇奇核）。它是结合能的混合差分，并非直接测得的相互作用矩阵元。$W$ 扣除两个邻点；$N=Z$ 附近的峰只是诊断量，不能证明具体机制。',
 'Askelpituudet riippuvat pariteetista: $d_Z=2$ parilliselle $Z$:lle ja 1 parittomalle; $d_N=2$ parilliselle $N$:lle ja 1 parittomalle. Kerroin $1/(d_Zd_N)$ on siis ¼, ½ tai 1. Kyse on sidosenergioiden sekaerotuksesta, ei mitatusta matriisielementistä. $W$ vähentää naapurit; piikki lähellä $N=Z$ on vain diagnostiikka.',
 'Die Schrittweiten hängen von der Parität ab: $d_Z=2$ für gerades und 1 für ungerades $Z$; $d_N=2$ für gerades und 1 für ungerades $N$. Der Faktor $1/(d_Zd_N)$ ist also ¼, ½ oder 1. Es ist eine gemischte Differenz der Bindungsenergien, kein gemessenes Matrixelement. $W$ zieht die Nachbarn ab; eine Spitze bei $N=Z$ ist nur ein Hinweis.',
 '刻み幅は偶奇で決まります。$Z$ が偶数なら $d_Z=2$、奇数なら 1、$N$ が偶数なら $d_N=2$、奇数なら 1 です。係数 $1/(d_Zd_N)$ は ¼（偶偶）、½（奇 $A$）、1（奇奇）になります。これは結合エネルギーの混合差分で、行列要素の直接測定ではありません。$W$ は両隣を差し引きます。$N=Z$ 付近のピークは指標であり機構の証明ではありません。',
 'Les pas dépendent de la parité : $d_Z=2$ pour $Z$ pair et 1 pour $Z$ impair ; $d_N=2$ pour $N$ pair et 1 pour $N$ impair. Le facteur $1/(d_Zd_N)$ vaut donc ¼, ½ ou 1. C’est une différence mixte d’énergies de liaison, pas un élément de matrice mesuré. $W$ soustrait les voisins ; un pic près de $N=Z$ n’est qu’un diagnostic.'),
'h6': i('Extended finite differences', '扩展有限差分', 'Laajennetut erotukset', 'Erweiterte Differenzen', '拡張差分', 'Différences finies étendues'),
'p6': i(
 'Each row is a discrete stencil, not a fit. Keep the sign as written; note that D1nS2n has the opposite sign to the shell gap.',
 '每一行是离散模板，不是拟合。按所写符号使用；注意 D1nS2n 与壳隙符号相反。',
 'Jokainen rivi on diskreetti kaava, ei sovitus. Säilytä etumerkki; D1nS2n on vastakkaismerkkinen kuoriaukkoon nähden.',
 'Jede Zeile ist eine diskrete Differenz, kein Fit. Vorzeichen beibehalten; D1nS2n hat das umgekehrte Vorzeichen der Schalenlücke.',
 '各行は離散的な差分式で、フィットではありません。符号はそのまま使います。D1nS2n は殻ギャップと符号が逆です。',
 'Chaque ligne est un gabarit discret, pas un ajustement. Garder le signe ; D1nS2n est de signe opposé au gap de couche.'),
'h7': i('Worked example: local curvature R(N)', '算例：局域曲率 R(N)', 'Laskuesimerkki: paikallinen kaarevuus R(N)', 'Rechenbeispiel: lokale Krümmung R(N)', '計算例：局所曲率 R(N)', 'Exemple : courbure locale R(N)'),
'p7': i(
 'Write $m_j=ME(Z,N+j)$. Inserting $S_{2n}$ gives the expression below; the $N-1$ mass cancels, but it is still required as a continuity check. For the invented values $(-100,-103,-105,-108,-109)$ keV, $R_N=0.5$ keV. With 0.1 keV independent uncertainty on each mass, $\\sigma_R=0.1\\sqrt{0.25+1+1+0.25}=0.158$ keV. The parity-folded OES value is $(-1)^N R_N$.',
 '记 $m_j=ME(Z,N+j)$。代入 $S_{2n}$ 得下式；$N-1$ 质量抵消，但仍用于检查连续性。取虚构数值 $(-100,-103,-105,-108,-109)$ keV，得 $R_N=0.5$ keV。各质量独立不确定度为 0.1 keV 时，$\\sigma_R=0.1\\sqrt{0.25+1+1+0.25}=0.158$ keV。奇偶折叠的 OES 值为 $(-1)^N R_N$。',
 'Merkitään $m_j=ME(Z,N+j)$. Sijoittamalla $S_{2n}$ saadaan alla oleva lauseke; $N-1$-massa kumoutuu, mutta se vaaditaan silti jatkuvuuden tarkistukseen. Keksityillä arvoilla $(-100,-103,-105,-108,-109)$ keV saadaan $R_N=0.5$ keV. Kun kunkin massan riippumaton epävarmuus on 0.1 keV, $\\sigma_R=0.158$ keV. OES-arvo on $(-1)^N R_N$.',
 'Mit $m_j=ME(Z,N+j)$ und eingesetztem $S_{2n}$ folgt der Ausdruck unten; die Masse bei $N-1$ fällt heraus, wird aber zur Kontinuitätsprüfung verlangt. Für die erfundenen Werte $(-100,-103,-105,-108,-109)$ keV ist $R_N=0.5$ keV. Bei je 0.1 keV unabhängiger Unsicherheit ist $\\sigma_R=0.158$ keV. Der OES-Wert ist $(-1)^N R_N$.',
 '$m_j=ME(Z,N+j)$ と書き $S_{2n}$ を代入すると下式になります。$N-1$ の質量は打ち消し合いますが、連続性の確認には必要です。架空の値 $(-100,-103,-105,-108,-109)$ keV では $R_N=0.5$ keV。各質量の独立な不確かさを 0.1 keV とすると $\\sigma_R=0.158$ keV。OES 値は $(-1)^N R_N$ です。',
 'Avec $m_j=ME(Z,N+j)$, en remplaçant $S_{2n}$ on obtient l’expression ci-dessous ; la masse $N-1$ s’annule mais reste exigée pour vérifier la continuité. Pour les valeurs fictives $(-100,-103,-105,-108,-109)$ keV, $R_N=0.5$ keV. Avec 0.1 keV d’incertitude indépendante par masse, $\\sigma_R=0.158$ keV. La valeur OES est $(-1)^N R_N$.'),
'h8': i('Uncertainties', '不确定度', 'Epävarmuudet', 'Unsicherheiten', '不確かさ', 'Incertitudes'),
'p8': i(
 'For $f=c_0+\\sum c_i m_i$, $\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$, combining repeated masses first. Where the covariance is not available, the diagonal sum is only an approximation. A missing mass gives no result; a missing uncertainty stays blank. The # flag for extrapolated input is carried through. Published reaction energies are preferred over recomputing them from rounded masses.',
 '对 $f=c_0+\\sum c_i m_i$，$\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$，先合并重复出现的质量。无协方差时，对角求和只是近似。缺少质量则无结果；缺少不确定度保持空白。外推输入的 # 标记会传递下去。已发表的反应能优于用舍入质量重新计算。',
 'Kun $f=c_0+\\sum c_i m_i$, $\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$; yhdistä toistuvat massat ensin. Ilman kovarianssia diagonaalinen summa on vain likiarvo. Puuttuva massa ei anna tulosta; puuttuva epävarmuus jää tyhjäksi. Ekstrapoloinnin #-merkki siirtyy tulokseen. Julkaistut reaktioenergiat ovat ensisijaisia.',
 'Für $f=c_0+\\sum c_i m_i$ gilt $\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$; wiederholte Massen zuerst zusammenfassen. Ohne Kovarianz ist die diagonale Summe nur eine Näherung. Fehlende Masse: kein Ergebnis; fehlende Unsicherheit bleibt leer. Die #-Markierung wird weitergegeben. Veröffentlichte Reaktionsenergien haben Vorrang.',
 '$f=c_0+\\sum c_i m_i$ に対し $\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$ です。重複する質量は先にまとめます。共分散がない場合の対角和は近似にすぎません。質量が欠ければ結果はなく、不確かさが欠ければ空欄です。外挿値の # 印は引き継がれます。丸めた質量から再計算するより公表された反応エネルギーを優先します。',
 'Pour $f=c_0+\\sum c_i m_i$, $\\sigma_f^2=\\mathbf c^T C\\,\\mathbf c$, en regroupant d’abord les masses répétées. Sans covariance, la somme diagonale n’est qu’une approximation. Masse manquante : pas de résultat ; incertitude manquante : champ vide. Le signe # des valeurs extrapolées est propagé. Préférer les énergies de réaction publiées.'),
'h9': i('Try it and save your work', '动手试试并保存', 'Kokeile ja tallenna', 'Ausprobieren und speichern', '試して保存する', 'Essayer et enregistrer'),
'p9': i(
 '1. In the Chart of Nuclides pick an element and press a filter button (for example R(N)).\n2. In the 3D Studio, “Scientific examples → 132Sn saved offline example” draws R(N) with diagonal uncertainties.\n3. “Save whole view” keeps the numbers and the plot settings in one file; open it later with “Open saved view”. CSV and TXT keep the numbers only.\n4. Download the offline input tables:',
 '1. 在核素图中选择元素，点击滤波按钮（如 R(N)）。\n2. 在 3D 工作台中，“科学示例 → 132Sn 离线示例”按对角不确定度绘制 R(N)。\n3. “保存整个视图”把数值和绘图设置存入一个文件，以后用“打开已存视图”打开。CSV 和 TXT 只保存数值。\n4. 下载离线输入表：',
 '1. Valitse nuklidikartassa alkuaine ja paina suodatinpainiketta (esim. R(N)).\n2. 3D-studiossa tieteellinen esimerkki 132Sn piirtää R(N):n diagonaalisilla epävarmuuksilla.\n3. ”Tallenna koko näkymä” tallentaa luvut ja asetukset; avaa ”Avaa tallennettu näkymä” -painikkeella. CSV ja TXT sisältävät vain luvut.\n4. Lataa syöttötaulukot:',
 '1. In der Nuklidkarte ein Element wählen und einen Filterknopf drücken (z. B. R(N)).\n2. Im 3D-Studio zeichnet das gespeicherte 132Sn-Beispiel R(N) mit diagonalen Unsicherheiten.\n3. „Ganze Ansicht speichern“ sichert Zahlen und Einstellungen; später mit „Gespeicherte Ansicht öffnen“. CSV und TXT enthalten nur Zahlen.\n4. Eingabetabellen herunterladen:',
 '1. 核図表で元素を選び、フィルターのボタン（例：R(N)）を押します。\n2. 3D スタジオの科学例「132Sn 保存済みオフライン例」は対角の不確かさで R(N) を描きます。\n3. 「表示全体を保存」は数値と作図設定を保存し、「保存した表示を開く」で再表示できます。CSV と TXT は数値のみです。\n4. 入力表のダウンロード：',
 '1. Dans la carte des nucléides, choisir un élément et presser un bouton de filtre (p. ex. R(N)).\n2. Dans le studio 3D, l’exemple enregistré 132Sn trace R(N) avec des incertitudes diagonales.\n3. « Enregistrer toute la vue » garde nombres et réglages ; les rouvrir avec « Ouvrir une vue enregistrée ». CSV et TXT ne gardent que les nombres.\n4. Télécharger les tables d’entrée :'),
'h10': i('Sources', '来源', 'Lähteet', 'Quellen', '出典', 'Sources'),
}
HEAD = {
'q': i('Quantity', '物理量', 'Suure', 'Größe', '量', 'Grandeur'),
'e': i('Equation', '公式', 'Yhtälö', 'Gleichung', '式', 'Équation'),
'm': i('Meaning', '含义', 'Merkitys', 'Bedeutung', '意味', 'Signification'),
}
SEP = [('S_n', 'ME(Z,N-1)+ME_n-M', i('one-neutron separation', '单中子分离能', 'yhden neutronin separaatio', 'Ein-Neutron-Separation', '1 中性子分離', 'séparation d’un neutron')),
 ('S_{2n}', 'ME(Z,N-2)+2ME_n-M', i('two-neutron separation', '双中子分离能', 'kahden neutronin separaatio', 'Zwei-Neutronen-Separation', '2 中性子分離', 'séparation de deux neutrons')),
 ('S_p', 'ME(Z-1,N)+ME_H-M', i('one-proton separation', '单质子分离能', 'yhden protonin separaatio', 'Ein-Proton-Separation', '1 陽子分離', 'séparation d’un proton')),
 ('S_{2p}', 'ME(Z-2,N)+2ME_H-M', i('two-proton separation', '双质子分离能', 'kahden protonin separaatio', 'Zwei-Protonen-Separation', '2 陽子分離', 'séparation de deux protons'))]
QV = [('Q_{\\beta^-}', 'M-ME(Z+1,N-1)', 'β⁻'), ('Q_{EC}', 'M-ME(Z-1,N+1)', 'EC'), ('Q_{\\beta^+}', 'Q_{EC}-2m_ec^2', 'β⁺'), ('Q_\\alpha', 'M-ME(Z-2,N-2)-ME_{^4He}', 'α'),
 ('Q_{2\\beta^-}', 'M-ME(Z+2,N-2)', '2β⁻'), ('Q_{2EC}', 'M-ME(Z-2,N+2)', '2EC'), ('Q_{EC\\beta^+}', 'Q_{2EC}-2m_ec^2', 'ECβ⁺'), ('Q_{2\\beta^+}', 'Q_{2EC}-4m_ec^2', '2β⁺'),
 ('Q_{4\\beta^-}', 'M-ME(Z+4,N-4)', '4β⁻'), ('Q_{ECp}', 'M-ME(Z-2,N+1)-ME_H', 'EC + p'), ('Q_{\\beta^-n}', 'M-ME(Z+1,N-2)-ME_n', 'β⁻ + n'),
 ('Q_{d,\\alpha}', 'M+ME_{^2H}-ME(Z-1,N-1)-ME_{^4He}', '(d,α)'), ('Q_{p,\\alpha}', 'M+ME_H-ME(Z-1,N-2)-ME_{^4He}', '(p,α)'), ('Q_{n,\\alpha}', 'M+ME_n-ME(Z-2,N-1)-ME_{^4He}', '(n,α)')]
EXT = [('D1nS1n', 'S_n(Z,N)-S_n(Z,N+1)'), ('D1pS1p', 'S_p(Z,N)-S_p(Z+1,N)'), ('D1nS2n', 'S_{2n}(Z,N+1)-S_{2n}(Z,N)'), ('D1pS2p', 'S_{2p}(Z+1,N)-S_{2p}(Z,N)'),
 ('D2pS2n', '[S_{2n}(Z,N)-S_{2n}(Z-2,N)]/4'), ('D1pS1n', 'S_n(Z,N)-S_n(Z-1,N)'), ('D1pS2n', '[S_{2n}(Z,N)-S_{2n}(Z-1,N)]/2'), ('D2pS1n', '[S_n(Z,N)-S_n(Z-2,N)]/2'),
 ('Gplus', '\\delta_{2n}(Z,N)-\\delta_{2n}(Z,N+2)'), ('Gsym', '[2\\delta_{2n}(Z,N)-\\delta_{2n}(Z,N-2)-\\delta_{2n}(Z,N+2)]/2'), ('R_N', 'S_{2n}(Z,N)-[S_{2n}(Z,N-1)+S_{2n}(Z,N+1)]/2')]
EQ4 = r'''$$\delta_{2n}=S_{2n}(Z,N)-S_{2n}(Z,N+2)=ME(Z,N-2)-2ME(Z,N)+ME(Z,N+2)$$

$$\Delta^{(3)}(x)=\frac{(-1)^x}{2}\left[ME(x-1)-2ME(x)+ME(x+1)\right]$$

$$\Delta^{(5)}(x)=\frac{(-1)^x}{8}\left[-ME(x-2)+4ME(x-1)-6ME(x)+4ME(x+1)-ME(x+2)\right]$$'''
EQ5 = r'''$$\delta V_{pn}=\frac{B(Z,N)-B(Z-d_Z,N)-B(Z,N-d_N)+B(Z-d_Z,N-d_N)}{d_Zd_N}$$

$$W=\delta V_{pn}(Z,N)-\tfrac12\left[\delta V_{pn}(Z,N-2)+\delta V_{pn}(Z,N+2)\right]$$'''
EQ7 = r'$$R_N=-\tfrac12m_{-3}+m_{-2}-m_0+\tfrac12m_{+1}$$'
SOURCES = '''- W. J. Huang et al., M. Wang et al., *Chinese Physics C* **50** (2026): AME2026, [10.1088/1674-1137/aebcec](https://doi.org/10.1088/1674-1137/aebcec), [10.1088/1674-1137/aebceb](https://doi.org/10.1088/1674-1137/aebceb)
- M. Wang et al., *Chinese Physics C* **45**, 030003 (2021): AME2020, [10.1088/1674-1137/abddaf](https://doi.org/10.1088/1674-1137/abddaf)
- R. B. Cakirli et al., *Phys. Rev. Lett.* **94**, 092501 (2005), [10.1103/PhysRevLett.94.092501](https://doi.org/10.1103/PhysRevLett.94.092501)
- A. Ayet San Andrés et al., *Phys. Rev. C* **99**, 064313 (2019), [10.1103/PhysRevC.99.064313](https://doi.org/10.1103/PhysRevC.99.064313); erratum [10.1103/PhysRevC.107.029901](https://doi.org/10.1103/PhysRevC.107.029901)
- [AMDC](https://amdc.impcas.ac.cn/) · [NNDC NuDat](https://www.nndc.bnl.gov/nudat3/)'''

def table(rows, l):
    return f"| {HEAD['q'][l]} | {HEAD['e'][l]} | {HEAD['m'][l]} |\n|---|---|---|\n" + ''.join(f'| ${a}$ | ${b}$ | {c} |\n' for a, b, c in rows)

def markdown(l):
    parts = []
    def h(n): parts.append(f"## {n}. {T[f'h{n}'][l]} {{#{l}-{n}}}")
    add = parts.append
    h(1); add(T['p1'][l])
    h(2); add(T['p2'][l]); add(table([(a, b, c[l]) for a, b, c in SEP], l))
    h(3); add(T['p3'][l]); add(table(QV, l))
    h(4); add(T['p4'][l]); add(EQ4)
    h(5); add(T['p5'][l]); add(EQ5)
    h(6); add(T['p6'][l]); add(f"| {HEAD['q'][l]} | {HEAD['e'][l]} |\n|---|---|\n" + ''.join(f'| {a} | ${b}$ |\n' for a, b in EXT))
    h(7); add(T['p7'][l]); add(EQ7)
    h(8); add(T['p8'][l])
    h(9); add(T['p9'][l]); add('[R(N) CSV](../nudat3/Tutorial_RN_diagonal.csv) · [R(N) TXT](../nudat3/Tutorial_RN_diagonal.txt) · [OES CSV](../nudat3/Tutorial_RN_OES_diagonal.csv) · [OES TXT](../nudat3/Tutorial_RN_OES_diagonal.txt)')
    h(10); add(SOURCES)
    return '\n\n'.join(parts)

def build():
    sections = []
    for l, _ in LANGS:
        body = subprocess.run(['pandoc', '-f', 'markdown', '-t', 'html5', '--mathml', '--wrap=none'], input=markdown(l), capture_output=True, text=True, check=True).stdout
        body = re.sub(r'(<math display="block".*?</math>)', r'<div class="eq">\1</div>', body, flags=re.S)
        toc = ''.join(f'<li><a href="#{l}-{n}">{T[f"h{n}"][l]}</a></li>' for n in range(1, 11))
        sections.append(f'<article lang="{l}" data-lang="{l}"><h1>{T["title"][l]}</h1><p><a class="back" href="../../../CoN_PT/?studio=3d" data-back>{T["studio"][l]}</a></p>'
                        f'<details open><summary>{T["contents"][l]}</summary><ol>{toc}</ol></details>{body}</article>')
    nav = ''.join(f'<button type="button" data-set="{l}">{n}</button>' for l, n in LANGS)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nuclear mass filters · 核质量滤波</title>
<style>
body{{margin:0 auto;max-width:52rem;padding:1rem;font:16px/1.65 system-ui,sans-serif;color:#1b1f24;background:#fdfdfd;overflow-wrap:break-word}}
nav{{position:sticky;top:0;background:#fdfdfd;display:flex;flex-wrap:wrap;gap:.35rem;padding:.5rem 0;border-bottom:1px solid #8885}}
button{{font:inherit;border:1px solid #7c4dff88;border-radius:999px;background:none;color:inherit;padding:.25rem .8rem;cursor:pointer;min-height:36px}}
button[aria-pressed=true]{{background:#7c4dff;color:#fff}}
table{{border-collapse:collapse;display:block;overflow-x:auto;max-width:100%}}td,th{{border:1px solid #8885;padding:.3rem .6rem;text-align:left}}
.eq{{overflow-x:auto;max-width:100%;padding:.3rem 0}}
.js article{{display:none}}.js article.on{{display:block}}
a{{color:#4527a0}}
@media(prefers-color-scheme:dark){{body,nav{{background:#14171c;color:#e6e6e6}}a{{color:#b39ddb}}}}
@media print{{nav,.back{{display:none}}}}
</style>
</head>
<body>
<nav aria-label="Language">{nav}</nav>
{''.join(sections)}
<script>
(function(){{
  document.documentElement.classList.add('js');
  var codes={[l for l,_ in LANGS]!r}, q=new URLSearchParams(location.search).get('lang')||(location.hash.slice(1,3))||(navigator.language||'en').slice(0,2);
  function show(l){{
    if(codes.indexOf(l)<0)l='en';
    document.documentElement.lang=l;
    document.querySelectorAll('article').forEach(function(a){{a.classList.toggle('on',a.dataset.lang===l);
      a.querySelector('[data-back]').href='../../../CoN_PT/'+(a.dataset.lang==='en'?'':a.dataset.lang+'.html')+'?studio=3d';}});
    document.querySelectorAll('[data-set]').forEach(function(b){{b.setAttribute('aria-pressed',String(b.dataset.set===l));}});
  }}
  document.querySelectorAll('[data-set]').forEach(function(b){{b.onclick=function(){{var u=new URL(location.href);u.searchParams.set('lang',b.dataset.set);u.hash='';history.replaceState(null,'',u);show(b.dataset.set);}};}});
  show(q);
}})();
</script>
</body>
</html>
'''

if __name__ == '__main__':
    html = build()
    if '--check' in sys.argv:
        ok = OUT.read_text(encoding='utf-8') == html
        print('mass filter page', 'PASS' if ok else 'DIFFERS'); sys.exit(0 if ok else 1)
    OUT.write_text(html, encoding='utf-8'); print('wrote', OUT, len(html.encode()))
