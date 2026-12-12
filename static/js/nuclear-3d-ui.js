/* Nuclear Data 3D Studio. Local-only visitor data; lazy initialization. */
(()=>{
'use strict';
function mountStudio(){
const root=document.querySelector('[data-nuclide-chart]'),host=root?.querySelector('[data-nc-studio]');
if(!host||host.dataset.studioMounted)return;
const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender,api=root?.zgNuclearStudio;
if(!C||!R||!api){
 host.dataset.studioState='waiting-assets';
 host.dataset.studioPhase='dependencies';
 host.dataset.studioError='Missing '+[!C?'numerical core':'',!R?'renderer':'',!api?'chart adapter':''].filter(Boolean).join(', ');
 const content=host.querySelector('[data-studio-content]');if(content)content.textContent=host.dataset.studioError;
 return;
}
host.dataset.studioMounted='mounting';
delete host.dataset.studioError;
host.querySelector('[data-studio-content]')?.replaceChildren();
const lang=(document.documentElement.lang||'en').split('-')[0];
const L={
en:['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated axes','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'],
zh:['数据来源','载入／刷新','X 列','Y 列','Z 列','颜色列','标记尺寸列','图形类型','投影','坐标尺度','范围下限','范围上限','全部','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','排除坐标外推值','重置视角','重置筛选','重置样式','计数','平均值','当前坐标及筛选无完整数据','数据点','网格','坐标轴','连接相邻核素链','跨越缺失点（仅引导）','透明度','标记尺寸','线宽','字号','分箱数','选定点','打开核素详情','本地 CSV／TXT','应用本地表格','保存设置','载入设置','导出面板','多个物理量','显示不确定度','不确定度表示','出版图模板','就绪','载入中','无数据','错误','显示／总数','未知不确定度','外推','保存分箱表','方位角','仰角','缩放','重置核素图视角','重置链图','清除我的数据','刷新数据集','数据列','标记','深色图','误差棒','直方图坐标','面板','叠加标记','Z/N 奇偶筛选','来源说明','本地数据仅保留在浏览器中。'],
fi:['Tietolähde','Lataa / päivitä','X-sarake','Y-sarake','Z-sarake','Värisarake','Kokosarake','Kuvaajatyyppi','Projektio','Asteikko','Alaraja','Yläraja','Kaikki','Parillinen Z/N','Parillinen Z, pariton N','Pariton Z, parillinen N','Pariton Z/N','Poista ekstrapoloidut akseliarvot','Palauta näkymä','Palauta suodattimet','Palauta tyyli','Lukumäärä','Keskiarvo','Ei täydellisiä pisteitä','Pisteet','Ruudukko','Akselit','Yhdistä viereiset nuklidit','Ohjeviivat aukkojen yli','Peittävyys','Merkin koko','Viivan leveys','Fonttikoko','Luokat','Valittu piste','Avaa nuklidikortti','Paikallinen CSV / TXT','Käytä taulukkoa','Tallenna asetukset','Lataa asetukset','Vie paneeli','Useita suureita','Näytä epävarmuudet','Epävarmuusmerkintä','Julkaisupohja','Valmis','Ladataan','Ei tietoja','Virhe','Näkyvät / kaikki','Tuntematon epävarmuus','Ekstrapoloitu','Tallenna luokat','Atsimuutti','Korkeuskulma','Zoomaus','Palauta karttanäkymä','Palauta ketjukuvaaja','Tyhjennä omat tiedot','Päivitä aineisto','Sarake','Merkki','Tumma kuva','Virhepalkit','Histogrammin akseli','Paneeli','Lisämerkinnät','Z/N-pariteetti','Lähdetiedot','Paikalliset tiedot säilyvät selaimessa.'],
de:['Datenquelle','Laden / aktualisieren','X-Spalte','Y-Spalte','Z-Spalte','Farbspalte','Größenspalte','Diagrammtyp','Projektion','Achsenskala','Minimum','Maximum','Alle','Gerades Z/N','Gerades Z, ungerades N','Ungerades Z, gerades N','Ungerades Z/N','Extrapolierte Achsenwerte ausschließen','Ansicht zurücksetzen','Filter zurücksetzen','Stil zurücksetzen','Anzahl','Mittelwert','Keine vollständigen Datenpunkte','Punkte','Raster','Achsen','Benachbarte Nuklide verbinden','Hilfslinien über Lücken','Deckkraft','Markergröße','Linienbreite','Schriftgröße','Klassen','Ausgewählter Punkt','Nuklidkarte öffnen','Lokale CSV / TXT','Tabelle anwenden','Einstellungen speichern','Einstellungen laden','Panel exportieren','Mehrere Größen','Unsicherheiten anzeigen','Unsicherheitsnotation','Publikationsvorlage','Bereit','Lädt','Keine Daten','Fehler','Sichtbar / gesamt','Unbekannte Unsicherheiten','Extrapoliert','Klassen speichern','Azimut','Elevation','Zoom','Kartenansicht zurücksetzen','Kettendiagramm zurücksetzen','Eigene Daten löschen','Daten aktualisieren','Spalte','Marker','Dunkle Abbildung','Fehlerbalken','Histogrammachse','Panel','Überlagerungen','Z/N-Parität','Quelleninformation','Lokale Daten bleiben im Browser.'],
ja:['データ源','読込／更新','X 列','Y 列','Z 列','色の列','サイズの列','プロット形式','投影','軸スケール','最小値','最大値','すべて','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','外挿された軸値を除外','視点をリセット','フィルターをリセット','スタイルをリセット','個数','平均','完全なデータ点がありません','点','グリッド','軸','隣接核種を結ぶ','欠損を越える補助線','不透明度','点サイズ','線幅','文字サイズ','ビン数','選択した点','核種カードを開く','ローカル CSV／TXT','表を適用','設定保存','設定読込','パネル出力','複数の物理量','不確かさを表示','不確かさの表記','出版図テンプレート','準備完了','読込中','データなし','エラー','表示／全数','不確かさ不明','外挿','ビン表を保存','方位角','仰角','ズーム','核図表の視点をリセット','系列図をリセット','自分のデータを消去','データ更新','列','マーカー','暗い図','誤差棒','ヒストグラム軸','パネル','重ね合わせ','Z/N 偶奇','出典情報','ローカルデータはブラウザー内に留まります。'],
fr:['Source de données','Charger / actualiser','Colonne X','Colonne Y','Colonne Z','Colonne couleur','Colonne taille','Type de graphique','Projection','Échelle','Minimum','Maximum','Toutes','Z et N pairs','Z pair, N impair','Z impair, N pair','Z et N impairs','Exclure les axes extrapolés','Réinitialiser la vue','Réinitialiser les filtres','Réinitialiser le style','Effectif','Moyenne','Aucun point complet','Points','Grille','Axes','Relier les nucléides adjacents','Guides par-dessus les lacunes','Opacité','Taille des marqueurs','Largeur des lignes','Taille du texte','Classes','Point sélectionné','Ouvrir la fiche du nucléide','CSV / TXT local','Appliquer le tableau','Enregistrer les réglages','Charger les réglages','Exporter le panneau','Plusieurs observables','Afficher les incertitudes','Notation des incertitudes','Modèle de publication','Prêt','Chargement','Aucune donnée','Erreur','Visibles / total','Incertitudes inconnues','Extrapolé','Exporter les classes','Azimut','Élévation','Zoom','Réinitialiser la carte','Réinitialiser la chaîne','Effacer mes données','Actualiser les données','Colonne','Marqueur','Figure sombre','Barres d’erreur','Axe histogramme','Panneau','Superpositions','Parité Z/N','Informations de source','Les données locales restent dans le navigateur.']
}[lang]||null;
const E=['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated axes','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'];
const t=i=>L?.[i]||E[i];
// Control translations only; imported column labels and source records remain verbatim.
const studioText={
"Scientific example (optional)":["科学示例（可选）","Tieteellinen esimerkki (valinnainen)","Wissenschaftliches Beispiel (optional)","科学例（任意）","Exemple scientifique (facultatif)"],
"Empty (Default)":["空（默认）","Tyhjä (oletus)","Leer (Standard)","空（既定）","Vide (par défaut)"],
"Empty keeps your current figure. A named example loads editable starting settings.":["空选项保持当前绘图；具名示例加载可编辑初始设置。","Tyhjä säilyttää nykyisen kuvan. Esimerkki lataa muokattavat alkuasetukset.","Leer lässt die aktuelle Abbildung unverändert. Ein Beispiel lädt editierbare Startwerte.","空は現在の図を保持。例は編集可能な初期設定を読み込みます。","Vide conserve la figure actuelle. Un exemple charge des réglages modifiables."],
"Reapply scientific example":["重新应用科学示例","Käytä esimerkkiä uudelleen","Beispiel erneut anwenden","例を再適用","Réappliquer l’exemple"],
"Raster export limited to safe canvas size; use SVG for full vector detail.":["位图导出受安全画布尺寸限制；完整细节请用 SVG。","Rasterivienti rajattu turvalliseen kuvakokoon; SVG säilyttää vektoriyksityiskohdat.","Rasterexport auf sichere Größe begrenzt; SVG für alle Vektordetails.","ラスター出力は安全サイズに制限。SVGで詳細を保持。","Export matriciel limité à une taille sûre ; SVG conserve les détails vectoriels."],
"Drag composite layers":["拖动组合图层","Siirrä yhdistelmäkuvan tasoja vetämällä","Bildebenen ziehen","合成レイヤーをドラッグ","Déplacer les couches par glissement"],
"Layer to move":["要移动的图层","Siirrettävä taso","Zu verschiebende Ebene","移動対象のレイヤー","Couche à déplacer"],
"Topmost layer under pointer":["指针下最上层","Osoittimen ylin taso","Oberste Ebene unter dem Zeiger","ポインター下の最上層","Couche supérieure sous le pointeur"],
"Match screen figure on export":["导出保持当前画布布局","Vie kuvan nykyinen asettelu","Bildschirmlayout beim Export erhalten","画面配置のまま出力","Exporter la disposition affichée"],
"Share identical colour bars":["合并完全相同的色标","Yhdistä identtiset väripalkit","Identische Farbbalken zusammenfassen","同一カラーバーを共有","Partager les barres de couleurs identiques"],
"Layer width factor":["图层宽度倍率","Tason leveyskerroin","Ebenen-Breitenfaktor","レイヤー幅倍率","Facteur de largeur"],
"Layer height factor":["图层高度倍率","Tason korkeuskerroin","Ebenen-Höhenfaktor","レイヤー高さ倍率","Facteur de hauteur"],
"Layer stacking order":["图层堆叠顺序","Tasojen pinoamisjärjestys","Ebenenreihenfolge","レイヤーの重なり順","Ordre de superposition"],
"Layer font size factor":["图层字体倍率","Tason kirjasinkokokerroin","Ebenen-Schriftgrößenfaktor","レイヤー文字サイズ倍率","Facteur de taille du texte"],
"Show 3D data geometry":["显示三维数据图形","Näytä 3D-datageometria","3D-Datengeometrie anzeigen","3Dデータ形状を表示","Afficher la géométrie des données 3D"],
"Wall marker size factor":["投影壁点大小倍率","Seinämerkkien kokokerroin","Wandmarker-Größenfaktor","壁面マーカーサイズ倍率","Facteur de taille des marqueurs de paroi"],
"Wall marker shape":["投影壁点形状","Seinämerkin muoto","Wandmarkerform","壁面マーカー形状","Forme du marqueur de paroi"],
"Wall line width (px)":["投影壁线宽（像素）","Seinäviivan leveys (px)","Wandlinienbreite (px)","壁面線幅 (px)","Largeur des lignes de paroi (px)"],
"Wall marker contrast outline":["投影壁点对比边框","Seinämerkkien kontrastireuna","Kontrastkontur der Wandmarker","壁面マーカーのコントラスト輪郭","Contour contrasté des marqueurs"],
"Draw wall in foreground":["投影壁绘于前景","Piirrä seinä etualalle","Wand im Vordergrund zeichnen","壁面を前面に描画","Dessiner la paroi au premier plan"],
"Show this wall label":["显示此投影壁标签","Näytä tämän seinän nimi","Diese Wand beschriften","この壁面のラベルを表示","Afficher l’étiquette de cette paroi"],
"Wall label horizontal offset (px)":["投影壁标签水平偏移（像素）","Seinän nimen vaakasiirto (px)","Wandbeschriftung horizontal (px)","壁面ラベル水平オフセット","Décalage horizontal de l’étiquette de paroi (px)"],
"Wall label vertical offset (px)":["投影壁标签垂直偏移（像素）","Seinän nimen pystysiirto (px)","Wandbeschriftung vertikal (px)","壁面ラベル垂直オフセット","Décalage vertical de l’étiquette de paroi (px)"],
"78Ni · adjustable foreground walls":["78Ni · 可调前景投影壁","78Ni · säädettävät etualan seinät","78Ni · einstellbare Vordergrundwände","78Ni · 調整可能な前面壁","78Ni · parois avant réglables"],
"78Ni · shared-scale composite":["78Ni · 共用色标组合图","78Ni · yhteinen väriskaala","78Ni · gemeinsame Farbskala","78Ni · 共通カラースケール合成","78Ni · figure à échelle commune"],
"Use drag mode to move a layer; turn it off to rotate the 3D plot. Higher stacking order is drawn in front. Independent width/height reflow the panel without changing nuclear coordinate scales.":["开启拖动模式移动图层，关闭后旋转三维图；堆叠顺序越大越靠前。独立宽高调整布局，不改变核坐标比例。","Siirrä tasoa vetotilassa, poista tila 3D-kiertoa varten. Suurempi järjestys on edessä. Leveys ja korkeus eivät muuta ydinkoordinaattien skaalaa.","Im Ziehmodus Ebenen verschieben, sonst 3D drehen. Höhere Reihenfolge liegt vorn. Breite und Höhe ändern das Layout, nicht die Kernkoordinatenskala.","ドラッグモードで移動、解除すると3D回転。順序が大きいほど前面。幅と高さは座標スケールを変えません。","Déplacer en mode glissement, le désactiver pour tourner en 3D. L’ordre élevé est devant. Largeur et hauteur réorganisent le panneau sans modifier l’échelle nucléaire."],
"One figure: main plot + 2D projections":["单图叠加：主图与二维投影","Yksi kuva: pääkuva ja 2D-projektiot","Eine Abbildung: Hauptplot und 2D-Projektionen","1枚の図：主図と2D投影","Une figure : graphique principal et projections 2D"],
"Composite layer layout":["组合图层布局","Yhdistelmäkuvan asettelu","Ebenenlayout","合成レイヤー配置","Disposition des couches"],
"Automatic arrangement":["自动排列","Automaattinen asettelu","Automatische Anordnung","自動配置","Disposition automatique"],
"Free overlay":["自由叠加","Vapaa päällekkäisasettelu","Freie Überlagerung","自由重ね合わせ","Superposition libre"],
"Show main plot in composite":["组合图显示主图","Näytä pääkuva","Hauptplot anzeigen","主図を表示","Afficher le graphique principal"],
"Include projection in composite":["组合图包含投影","Sisällytä projektio","Projektion einfügen","投影を含める","Inclure la projection"],
"Layer horizontal offset (% canvas)":["图层水平偏移（画布%）","Vaakasiirto (% kuvasta)","Horizontaler Versatz (% Fläche)","水平オフセット（画面%）","Décalage horizontal (% figure)"],
"Layer vertical offset (% canvas)":["图层垂直偏移（画布%）","Pystysiirto (% kuvasta)","Vertikaler Versatz (% Fläche)","垂直オフセット（画面%）","Décalage vertical (% figure)"],
"Layer scale":["图层缩放比例","Tason mittakaava","Ebenenmaßstab","レイヤー倍率","Échelle de la couche"],
"Layer content opacity":["图层内容透明度","Tason sisällön peittävyys","Ebenen-Deckkraft","レイヤー内容の不透明度","Opacité du contenu"],
"Layer background opacity":["图层背景透明度","Tason taustan peittävyys","Hintergrunddeckkraft","背景の不透明度","Opacité du fond"],
"Annotation horizontal offset (px)":["标注水平偏移（像素）","Merkinnän vaakasiirto (px)","Beschriftung horizontal (px)","注記の水平オフセット (px)","Décalage horizontal des annotations (px)"],
"Annotation vertical offset (px)":["标注垂直偏移（像素）","Merkinnän pystysiirto (px)","Beschriftung vertikal (px)","注記の垂直オフセット (px)","Décalage vertical des annotations (px)"],
"Automatic label density":["自动标签密度","Automaattinen tekstitiheys","Automatische Beschriftungsdichte","自動ラベル密度","Densité automatique des étiquettes"],
"Neutron magic numbers":["中子幻数","Neutronien maagiset luvut","Magische Neutronenzahlen","中性子魔法数","Nombres magiques de neutrons"],
"Proton magic numbers":["质子幻数","Protonien maagiset luvut","Magische Protonenzahlen","陽子魔法数","Nombres magiques de protons"],
"N=Z reference line":["N=Z参考线","N=Z-viiteviiva","N=Z-Referenzlinie","N=Z基準線","Ligne de référence N=Z"],
"Constant N−Z reference line":["固定N−Z参考线","Vakio N−Z","Konstantes N−Z","一定N−Z基準線","Ligne N−Z constant"],
"Reference chain":["参考核素链","Viiteketju","Referenzkette","基準核種系列","Chaîne de référence"],
"Chain coordinate":["核素链坐标","Ketjun koordinaatti","Kettenkoordinate","系列座標","Coordonnée de chaîne"],
"Independent 3D wall offsets and opacity":["三维各投影壁独立偏移和透明度","3D-seinien omat siirrot ja peittävyys","Unabhängige 3D-Wandversätze und Deckkraft","3D壁ごとのオフセットと不透明度","Décalages et opacités indépendants des parois 3D"],
"3D wall labels":["三维投影壁标签","3D-seinien nimet","3D-Wandbeschriftungen","3D壁ラベル","Étiquettes des parois 3D"],
"Wall offset (axis span)":["投影壁偏移（轴跨度）","Seinän siirto (akselin väli)","Wandversatz (Achsenspanne)","壁オフセット（軸範囲）","Décalage de paroi (étendue de l’axe)"],
"Wall opacity":["投影壁透明度","Seinän peittävyys","Wanddeckkraft","壁の不透明度","Opacité de paroi"],
"Marker size multiplier":["点大小倍率","Merkkikoon kerroin","Markergrößenfaktor","マーカーサイズ倍率","Facteur de taille des marqueurs"],
"Marker opacity multiplier":["点透明度倍率","Merkin peittävyyskerroin","Marker-Deckkraftfaktor","マーカー不透明度倍率","Facteur d’opacité des marqueurs"],
"Projection marker shape":["投影点形状","Projektion merkin muoto","Projektionsmarkerform","投影マーカー形状","Forme du marqueur de projection"],
"Composite 3D + three projections":["组合三维图与三个投影","3D ja kolme projektiota yhdessä","3D und drei Projektionen kombiniert","3Dと3投影の合成","3D et trois projections combinées"],
"Reset composite positions":["重置组合图位置","Palauta tasojen sijainnit","Ebenenpositionen zurücksetzen","合成位置をリセット","Réinitialiser les positions"],
"78Ni · combined 3D + 2D figure":["78Ni · 三维二维组合图","78Ni · 3D/2D-yhdistelmä","78Ni · kombinierte 3D/2D-Abbildung","78Ni · 3D/2D合成図","78Ni · figure 3D/2D combinée"],
"78Ni · 3D projection walls":["78Ni · 三维投影壁","78Ni · 3D-projektiopinnat","78Ni · 3D-Projektionswände","78Ni · 3D投影壁","78Ni · parois de projection 3D"],
"Layer offsets are percentages of the whole figure. Free overlay uses transparent insets; automatic arrangement avoids panel overlap. 3D walls follow displayed axes; physical N–A and Z–A are independent coordinate maps.":["图层偏移以整张图百分比计。自由叠加允许透明嵌图，自动排列避免面板重叠。三维投影壁沿显示坐标；N–A与Z–A是独立的物理坐标图。","Tasojen siirrot ovat prosentteja kuvasta. Vapaa asettelu sallii läpinäkyvät kuvat; automaattinen välttää päällekkäisyyden. 3D-seinät seuraavat akseleita, N–A ja Z–A ovat erillisiä koordinaattikuvia.","Versätze in Prozent der Gesamtfläche. Freie Überlagerung erlaubt transparente Teilbilder; automatische Anordnung vermeidet Überlappungen. 3D-Wände folgen den Achsen; N–A und Z–A sind eigene Koordinatenkarten.","オフセットは全図の百分率。自由配置は透明な挿入図、自動配置は重なりを回避。3D壁は表示軸に従い、N–AとZ–Aは独立座標図。","Décalages en pourcentage de la figure. Superposition libre avec transparence ; disposition automatique sans chevauchement. Les parois suivent les axes 3D ; N–A et Z–A sont des cartes indépendantes."],
"Axis tick numbers":["坐标轴刻度数字","Akselien lukuarvot","Achsen-Zahlenwerte","軸目盛りの数値","Valeurs des graduations"],
"Label highlighted nuclide":["标注高亮核素","Korostetun nuklidin nimi","Hervorgehobenes Nuklid beschriften","強調核種のラベル","Étiquette du nucléide mis en évidence"],
"Magic-number guide labels":["幻数参考线标签","Maagisten lukujen viivojen tekstit","Beschriftung magischer Zahlen","魔法数ガイドのラベル","Étiquettes des nombres magiques"],
"Mark magic N or Z in 2D":["二维图标记幻数 N 或 Z","Merkitse maaginen N tai Z 2D-kuvassa","Magische N oder Z in 2D markieren","2Dで魔法数NまたはZをマーク","Marquer N ou Z magique en 2D"],
"Nuclide labels in 2D (collision limited)":["二维核素标签（自动避让）","Nuklidien nimet 2D-kuvassa (ei päällekkäisyyttä)","Nuklidbeschriftungen in 2D (kollisionsarm)","2D核種ラベル（重なり回避）","Étiquettes des nucléides en 2D (anti-chevauchement)"],
"Include source values and uncertainties in labels":["标签含原始数值和不确定度","Arvot ja epävarmuudet nimissä","Quellwerte und Unsicherheiten in Beschriftungen","ラベルに元の値と不確かさを表示","Valeurs sources et incertitudes dans les étiquettes"],
"Maximum ordinary 2D labels":["普通二维标签上限","Tavallisten 2D-tekstien enimmäismäärä","Maximale Anzahl normaler 2D-Beschriftungen","通常2Dラベルの上限","Nombre maximal d’étiquettes 2D ordinaires"],
"Show point labels":["显示数据点标签","Näytä pisteiden nimet","Punktbeschriftungen anzeigen","点ラベルを表示","Afficher les étiquettes des points"],
"Three 2D scatter planes":["三个二维散点图","Kolme 2D-hajontakuvaa","Drei 2D-Streudiagramme","3つの2D散布図","Trois projections 2D en nuage de points"],
"78Ni · 2D markers and labels":["78Ni · 二维标记与标签","78Ni · 2D-merkit ja tekstit","78Ni · 2D-Markierungen und Beschriftungen","78Ni · 2Dマーカーとラベル","78Ni · marqueurs et étiquettes 2D"],
"78Ni · 2D cell maps and guides":["78Ni · 二维格点图与参考线","78Ni · 2D-ruutukartat ja apuviivat","78Ni · 2D-Zellkarten und Hilfslinien","78Ni · 2Dセルマップとガイド","78Ni · cartes de cellules 2D et guides"],
"Magic-number guides (2D and column floor)":["幻数参考线（二维图及柱图底面）","Maagiset luvut (2D ja pylväiden pohja)","Magische Zahlen (2D und Säulenboden)","魔法数ガイド（2D・棒グラフ底面）","Guides des nombres magiques (2D et base des colonnes)"],
"Labels are display-only. Exact row annotations do not replace cell aggregates; dense labels are limited and selected/highlighted records are prioritized.":["标签仅用于显示；原始记录标注不替代分箱统计量；密集标签限量，优先选中及高亮核素。","Tekstit ovat vain näyttöä varten. Tietueet eivät korvaa soluaggregaatteja; valitut ja korostetut tietueet etusijalla.","Beschriftungen dienen nur der Anzeige. Einzelwerte ersetzen keine Zellaggregate; Auswahl und Hervorhebung haben Vorrang.","ラベルは表示専用です。元のレコードはセル集計を置き換えません。選択・強調を優先します。","Les étiquettes sont visuelles ; les valeurs des lignes ne remplacent pas les agrégats. Priorité aux éléments sélectionnés et mis en évidence."],
"Quick plot setup":["快速绘图设置","Kuvaajan pika-asetukset","Schnelle Diagrammeinstellungen","クイック設定","Réglages rapides"],
"Advanced settings":["高级设置","Lisäasetukset","Erweiterte Einstellungen","詳細設定","Réglages avancés"],
"Appearance and markers":["外观与标记","Ulkoasu ja merkit","Darstellung und Marker","外観とマーカー","Apparence et marqueurs"],
"Column geometry and nuclear bins":["柱体几何与核素分箱","Pylväät ja ydinsolut","Säulengeometrie und Kernzellen","棒の形状と核セル","Colonnes et cases nucléaires"],
"Canvas and publication output":["画布与出版导出","Kuva-alue ja julkaisutuloste","Zeichenfläche und Publikationsexport","画面と出版用出力","Zone graphique et export"],
"Reading and navigating the plots":["读图与操作指南","Kuvaajien luku ja käyttö","Diagramme lesen und bedienen","図の読み方と操作","Lire et manipuler les graphiques"],
"Show three nuclear projections":["显示三个核坐标投影","Näytä kolme ydinprojektiota","Drei Kernprojektionen zeigen","3つの核座標投影を表示","Afficher les trois projections nucléaires"],
"Hide projections":["隐藏投影","Piilota projektiot","Projektionen ausblenden","投影を非表示","Masquer les projections"],
"Enlarge plot area":["扩大绘图区","Suurenna kuva-aluetta","Zeichenfläche vergrößern","描画領域を拡大","Agrandir la zone graphique"],
"Drag to rotate. Shift-drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Click or tap a point or cell to inspect it.":["拖动旋转；Shift+拖动平移；双指缩放或 Ctrl/⌘+滚轮缩放；点击数据点或单元格查看详情。","Vedä kiertääksesi. Vaihto+veto siirtää. Nipistys tai Ctrl/⌘+rulla zoomaa. Valitse piste tai solu.","Ziehen: drehen. Umschalt+Ziehen: verschieben. Pinch oder Strg/⌘+Rad: zoomen. Punkt oder Zelle anklicken.","ドラッグで回転、Shift+ドラッグで移動、ピンチまたは Ctrl/⌘+ホイールで拡大。点やセルを選択。","Glisser pour tourner ; Maj+glisser pour déplacer ; pincement ou Ctrl/⌘+molette pour zoomer. Cliquer sur un point ou une case."],
"Drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Fit restores the full range.":["拖动平移；双指或 Ctrl/⌘+滚轮缩放；复位恢复完整范围。","Vedä siirtääksesi. Nipistys tai Ctrl/⌘+rulla zoomaa. Sovita palauttaa koko alueen.","Ziehen zum Verschieben. Pinch oder Strg/⌘+Rad zum Zoomen. Einpassen zeigt den ganzen Bereich.","ドラッグで移動、ピンチまたは Ctrl/⌘+ホイールで拡大。フィットで全範囲に戻る。","Glisser pour déplacer, pincer ou Ctrl/⌘+molette pour zoomer. Ajuster restaure toute la plage."],
"Click or tap an occupied bin. Use the axis filters to select a smaller range.":["点击非空分箱；使用坐标轴筛选缩小数据范围。","Valitse täytetty solu. Rajaa aluetta akselisuodattimilla.","Belegte Zelle anklicken. Den Bereich mit Achsenfiltern einschränken.","占有セルを選択。軸フィルターで範囲を絞る。","Choisir une case occupée. Réduire la plage avec les filtres d’axe."],
"Single-value columns show one finite source value per cell; grey outlines indicate undefined height.":["单格柱高仅采用每格一条有限源数据；灰色边框表示柱高未定义。","Yksittäisarvo vain yhdelle äärelliselle tietueelle; harmaa reunus tarkoittaa puuttuvaa korkeutta.","Einzelwert bei genau einem endlichen Datensatz; graue Umrandung bedeutet undefinierte Höhe.","単一値の棒はセル内の有限レコード1件の値。灰色の枠は高さ未定義。","Valeur unique par case ; contour gris lorsque la hauteur est indéfinie."],
"Count is records, not abundance. Other aggregates retain the original observable units; aggregate uncertainties are not inferred.":["计数是记录数而非丰度；其他统计量保留原始物理单位，不推断聚合不确定度。","Lukumäärä tarkoittaa tietueita, ei runsautta. Muut tilastot alkuperäisissä yksiköissä; epävarmuutta ei päätellä.","Anzahl bedeutet Datensätze, nicht Nuklidhäufigkeit. Weitere Statistiken in Originaleinheiten; keine abgeleiteten Unsicherheiten.","件数は存在量ではない。他の統計量は元の単位。集計の不確かさは推定しない。","Le nombre indique les enregistrements, non l’abondance. Agrégats dans les unités d’origine, sans incertitude supposée."],
"Choose source and axes, then a plot type. For nuclear landscapes choose N, Z and an observable; select unit bins and single cell value.":["先选数据源与坐标，再选图型；核素景观图选 N、Z 与物理量，使用 1×1 分箱及单格原始值。","Valitse lähde ja akselit, sitten kuvaajatyyppi. Ydinmaisemalle N, Z ja suure; yksikkösolut ja yksittäisarvo.","Quelle und Achsen wählen, dann Diagrammtyp. Für Kernlandschaften N, Z und Observable; Einheitszellen und Einzelwert.","データ源と軸、次に図の種類を選択。核景観では N、Z と物理量、単位セル、単一値。","Choisir source, axes puis graphique. Pour un paysage nucléaire : N, Z et observable, cases unitaires et valeur unique."],
"Hidden colour bars do not change the colour scale. Missing values are not zero; duplicate records need an explicitly chosen statistic.":["隐藏色标不会改变颜色映射；缺失不等于零；重复记录须明确选择统计方式。","Piilotettu väripalkki ei muuta asteikkoa. Puuttuva ei ole nolla; toistot vaativat valitun tilaston.","Ausgeblendete Farbbalken ändern die Skala nicht. Fehlend ist nicht null; Mehrfachwerte benötigen eine gewählte Statistik.","カラーバーを隠しても尺度は変わらない。欠損はゼロではなく、複数値には統計量を指定。","Masquer la barre ne change pas l’échelle. Une valeur manquante n’est pas zéro ; choisir une statistique pour les doublons."],
"Screen height is independent of export dimensions. Appearance controls do not change the underlying data.":["屏幕图高与导出尺寸独立；外观控件不改变底层数据。","Näytön korkeus ei määrää vientimittoja. Ulkoasu ei muuta tietoja.","Bildschirmhöhe ist unabhängig von Exportmaßen. Darstellung ändert keine Daten.","画面の高さと出力寸法は独立。外観設定はデータを変えない。","La hauteur à l’écran est indépendante des dimensions d’export. L’apparence ne modifie pas les données."],
"Source and uncertainty conventions":["来源与不确定度约定","Lähde ja epävarmuudet","Quellen und Unsicherheiten","出典と不確かさ","Sources et incertitudes"],
 "Single cell value":["单格原始值","Yhden solun arvo","Einzelwert je Zelle","セルの単一値","Valeur unique de la case"],
 "2D single cell value":["二维单格原始值","2D-solun yksittäisarvo","2D-Einzelwert je Zelle","2D セルの単一値","Valeur unique de case en 2D"],
 "Plot height on screen (px)":["屏幕图高（像素）","Kuvaajan korkeus (px)","Diagrammhöhe am Bildschirm (px)","画面上の高さ (px)","Hauteur à l’écran (px)"],
 "Projection height on screen (px)":["投影图高（像素）","Projektion korkeus (px)","Projektionshöhe (px)","投影の高さ (px)","Hauteur des projections (px)"],
 "Projection layout":["投影布局","Projektion asettelu","Projektionslayout","投影レイアウト","Disposition des projections"],
 "Wide stacked views":["宽幅纵向排列","Leveät peräkkäiset näkymät","Breite Ansichten untereinander","幅広の縦配置","Vues larges empilées"],
 "Compact grid":["紧凑网格","Tiivis ruudukko","Kompaktes Raster","コンパクトなグリッド","Grille compacte"],
 "Vertical aspect (display only)":["纵轴比例（仅显示）","Pystysuuntainen kuvasuhde","Vertikaler Maßstab (nur Anzeige)","縦軸の表示比率","Aspect vertical (affichage seul)"],
 "Column width / cell width":["柱宽／单元格宽","Pylvään leveys / solun leveys","Säulenbreite / Zellenbreite","棒幅／セル幅","Largeur colonne / case"],
 "Column opacity":["柱体不透明度","Pylvään peittävyys","Säulendeckkraft","棒の不透明度","Opacité des colonnes"],
 "Column edges":["柱体边缘","Pylvään reunat","Säulenkanten","棒の輪郭","Contours des colonnes"],
 "Automatic marker size for dense plots":["密集图自动调整点大小","Automaattinen merkkikoko","Automatische Markergröße","密集図の自動マーカーサイズ","Taille automatique des marqueurs"],
 "Overlay marker scale":["叠加标记比例","Lisämerkkien koko","Überlagerungsgröße","重ね合わせの大きさ","Échelle des marqueurs superposés"],
 "Overlay marker opacity":["叠加标记透明度","Lisämerkkien peittävyys","Deckkraft der Überlagerungen","重ね合わせの不透明度","Opacité des superpositions"],
 "Magic-number guides on floor":["底面幻数辅助线","Taikaluvut pohjalla","Magische Zahlen auf der Grundfläche","底面の魔法数ガイド","Guides des nombres magiques au sol"],
 "Highlight nuclide (e.g. 78Ni)":["高亮核素（如78Ni）","Korosta nuklidia (esim. 78Ni)","Nuklid hervorheben (z. B. 78Ni)","核種強調 (例 78Ni)","Mettre en évidence un nucléide (ex. 78Ni)"],
 "Scientific figure examples":["科学绘图示例","Tieteelliset kuvaesimerkit","Wissenschaftliche Abbildungsbeispiele","科学図の例","Exemples de figures scientifiques"],
 "Apply figure example":["应用绘图示例","Käytä kuvaesimerkkiä","Abbildungsbeispiel anwenden","図例を適用","Appliquer l’exemple"],
 "Choose a figure example":["选择绘图示例","Valitse kuvaesimerkki","Abbildungsbeispiel auswählen","図例を選択","Choisir un exemple"],
 "Single value requires one finite record per cell; duplicates remain undefined. Counts and source rows are preserved.":["单格原始值要求每格恰有一条有效记录；多条记录时留空，保留计数和原始记录。","Yksittäisarvo edellyttää yhtä tietuetta solua kohti; toistot jäävät määrittelemättä.","Einzelwert erfordert genau einen endlichen Datensatz pro Zelle; mehrere bleiben undefiniert.","単一値はセル内の有限レコード1件に限ります。複数件は未定義です。","Une valeur unique exige un seul enregistrement fini par case ; les doublons restent indéfinis."],
 "Update required":["需要更新", "Päivitys tarvitaan", "Aktualisierung erforderlich", "更新が必要です", "Actualisation nécessaire"],
 "Clear local Studio data":["清除本工作台本地数据", "Tyhjennä Studion paikalliset tiedot", "Lokale Studio-Daten löschen", "Studio のローカルデータを消去", "Effacer les données locales du Studio"],
 "Axes, colour and filters":["坐标轴、颜色及筛选", "Akselit, värit ja suodattimet", "Achsen, Farben und Filter", "軸・色・フィルター", "Axes, couleurs et filtres"],
 "Weight column for weighted-mean heatmap":["加权平均热图的权重列", "Painosarake painotetulle keskiarvolle", "Gewichtsspalte für gewichtete Mittelwerte", "加重平均の重みの列", "Colonne de pondération pour la moyenne pondérée"],
 "Same complete-record cohort across panels":["多个面板使用相同完整记录集", "Samat täydelliset tietueet kaikissa paneeleissa", "Dieselben vollständigen Datensätze in allen Panels", "全パネルで同じ完全なレコード集合を使用", "Mêmes enregistrements complets dans tous les panneaux"],
 "Plot, projection and figure styles":["绘图、投影及图形样式", "Kuvaajat, projektiot ja kuvatyylit", "Darstellung, Projektionen und Abbildungsstil", "プロット・投影・図のスタイル", "Graphiques, projections et styles"],
 "3D column height":["三维柱高度", "3D-pylvään korkeus", "Höhe der 3D-Säulen", "3D 棒の高さ", "Hauteur des colonnes 3D"],
 "3D column base plane":["三维柱底平面", "3D-pylväiden pohjataso", "Grundebene der 3D-Säulen", "3D 棒の底面", "Plan de base des colonnes 3D"],
 "Show histogram floor tiles":["显示柱图底面色块", "Näytä histogrammin pohjaruudut", "Grundflächen des Histogramms anzeigen", "ヒストグラムの底面セルを表示", "Afficher les cases au pied de l’histogramme"],
 "Exact overlay markers on histogram floor":["在柱图底面叠加原始坐标", "Tarkat lisämerkit histogrammin pohjalla", "Überlagerungsmarker an exakten Koordinaten auf der Grundfläche", "底面に正確な座標の重ね合わせマーカーを表示", "Marqueurs superposés aux coordonnées exactes sur le plan de base"],
 "Histogram binning":["直方图分箱", "Histogrammin luokitus", "Histogrammklassierung", "ヒストグラムのビン分割", "Découpage des classes"],
 "Integer-aligned N/Z/A; grouped if needed":["N/Z/A 整数对齐，必要时合并", "N/Z/A kokonaisluvuissa; ryhmittely tarvittaessa", "Ganzzahliges N/Z/A-Raster; bei Bedarf gruppiert", "N/Z/A の整数に整列、必要時に集約", "N/Z/A sur les entiers ; regroupement si nécessaire"],
 "One bin per integer (max 512/axis)":["每整数一箱（每轴最多512）", "Yksi luokka per kokonaisluku (enintään 512/akseli)", "Eine Klasse je Ganzzahl (max. 512/Achse)", "整数ごとに 1 ビン（各軸最大 512）", "Une classe par entier (512 maximum par axe)"],
 "Uniform in displayed axis coordinates":["显示坐标内均匀分箱", "Tasavälit näytetyissä akselikoordinaateissa", "Gleichmäßig in den dargestellten Achsenkoordinaten", "表示座標で等間隔に分割", "Intervalles uniformes dans les coordonnées affichées"],
 "Extra figure margin (fraction)":["图形额外留白比例", "Kuvan lisämarginaali (osuus)", "Zusätzlicher Abbildungsrand (Anteil)", "図の追加余白（比率）", "Marge supplémentaire (fraction)"],
 "Show figure heading":["显示图题", "Näytä kuvan otsikko", "Abbildungsüberschrift anzeigen", "図の見出しを表示", "Afficher le titre de la figure"],
 "Projection views and overlay locations":["投影视图与叠加标记位置", "Projektionäkymät ja lisämerkkien sijainnit", "Projektionsansichten und Überlagerungspositionen", "投影ビューと重ね合わせ位置", "Vues projetées et emplacements des superpositions"],
 "Separate projection coordinates":["独立投影坐标", "Erillisten projektioiden koordinaatit", "Koordinaten der separaten Projektionen", "独立した投影の座標", "Coordonnées des projections séparées"],
 "Separate projection plot style":["独立投影绘图样式", "Erillisten projektioiden kuvatyyli", "Darstellungsart der separaten Projektionen", "独立した投影のプロット形式", "Style des projections séparées"],
 "Show colour bars in separate projections":["显示独立投影色标", "Näytä erillisten projektioiden väripalkit", "Farbbalken der separaten Projektionen anzeigen", "独立した投影にカラーバーを表示", "Afficher les barres de couleurs des projections séparées"],
 "3D wall offset (fraction of axis span)":["三维壁面偏移（轴跨度比例）", "3D-seinän siirto (osuus akselin laajuudesta)", "Versatz der 3D-Wände (Anteil des Achsenbereichs)", "3D 壁面のオフセット（軸範囲の比率）", "Décalage des parois 3D (fraction de l’étendue de l’axe)"],
 "Projected point opacity":["投影点透明度", "Projisoitujen pisteiden peittävyys", "Deckkraft der projizierten Punkte", "投影点の不透明度", "Opacité des points projetés"],
 "Show projected wall points":["显示壁面投影点", "Näytä seinille projisoidut pisteet", "Auf die Wände projizierte Punkte anzeigen", "壁面に投影した点を表示", "Afficher les points projetés sur les parois"],
 "All three 1×1 nuclear-cell maps":["三个 1×1 核素格点图", "Kaikki kolme 1×1-nuklidikarttaa", "Alle drei 1×1-Nuklidraster", "3 つの 1×1 核種セル図", "Les trois cartes de cases nucléaires 1×1"],
 "Overlay markers in 3D":["三维叠加标记", "Lisämerkit 3D-kuvassa", "Überlagerungsmarker in 3D", "3D の重ね合わせマーカー", "Marqueurs superposés en 3D"],
 "Overlay markers on walls":["壁面叠加标记", "Lisämerkit seinillä", "Überlagerungsmarker auf den Wänden", "壁面の重ね合わせマーカー", "Marqueurs superposés sur les parois"],
 "Exact overlay coordinates over heatmaps":["热图上标注原始坐标", "Tarkat lisämerkkien koordinaatit lämpökartoissa", "Exakte Überlagerungskoordinaten auf Heatmaps", "ヒートマップに正確な座標を重ね合わせ", "Coordonnées exactes superposées aux cartes de chaleur"],
 "Colour palette":["颜色方案", "Väripaletti", "Farbpalette", "カラーパレット", "Palette de couleurs"],
 "Connect chains by":["按核素链连接", "Ketjujen yhdistämisperuste", "Ketten verbinden nach", "系列の接続基準", "Relier les chaînes selon"],
 "Max displayed points (exports retain all)":["最大显示点数（导出保留全部）", "Näytettävien pisteiden enimmäismäärä (kaikki viedään)", "Maximal angezeigte Punkte (Export enthält alle)", "最大表示点数（データ出力は全点を保持）", "Nombre maximal de points affichés (tous les points sont exportés)"],
 "Show main colour bar":["显示主图色标", "Näytä pääkuvan väripalkki", "Farbbalken der Hauptansicht anzeigen", "主図のカラーバーを表示", "Afficher la barre de couleurs principale"],
 "Selected-point label":["选中点标签", "Valitun pisteen tunniste", "Beschriftung des ausgewählten Punktes", "選択点のラベル", "Étiquette du point sélectionné"],
 "Figure export width (px)":["导出图宽度（像素）", "Vietävän kuvan leveys (px)", "Breite der exportierten Abbildung (px)", "図の出力幅（px）", "Largeur de la figure exportée (px)"],
 "Figure width / height":["图宽／高", "Kuvan leveys / korkeus", "Abbildungsbreite / -höhe", "図の幅／高さ", "Largeur / hauteur de la figure"],
 "Rotation, pan and zoom":["旋转、平移及缩放", "Kierto, siirto ja zoomaus", "Drehung, Verschiebung und Zoom", "回転・移動・ズーム", "Rotation, déplacement et zoom"],
 "Horizontal pan (px)":["水平平移（px）", "Vaakasiirto (px)", "Horizontale Verschiebung (px)", "水平方向の移動（px）", "Déplacement horizontal (px)"],
 "Vertical pan (px)":["竖直平移（px）", "Pystysiirto (px)", "Vertikale Verschiebung (px)", "垂直方向の移動（px）", "Déplacement vertical (px)"],
 "Studio letter shortcuts":["工作台字母快捷键", "Studion kirjainpikanäppäimet", "Buchstabenkürzel des Studios", "Studio の文字ショートカット", "Raccourcis clavier du Studio"],
 "Type r, x, y, z, v, e, m, +, −":["输入 r、x、y、z、v、e、m、+、−", "Kirjoita r, x, y, z, v, e, m, +, −", "r, x, y, z, v, e, m, +, − eingeben", "r、x、y、z、v、e、m、+、− を入力", "Saisir r, x, y, z, v, e, m, +, −"],
 "Keyboard shortcuts":["键盘快捷键", "Pikanäppäimet", "Tastaturkürzel", "キーボードショートカット", "Raccourcis clavier"],
 "Fit":["复位", "Sovita", "Einpassen", "全体表示", "Ajuster"],
 "Colour bar":["色标", "Väripalkki", "Farbbalken", "カラーバー", "Barre de couleurs"],
 "Close keyboard":["关闭键盘", "Sulje näppäimistö", "Tastatur schließen", "キーボードを閉じる", "Fermer le clavier"],
 "Export figure view":["导出图形视图", "Vietävä kuvanäkymä", "Zu exportierende Ansicht", "出力する図のビュー", "Vue à exporter"],
 "Separate colour-bar orientation":["独立色标方向", "Erillisen väripalkin suunta", "Ausrichtung des separaten Farbbalkens", "独立したカラーバーの向き", "Orientation de la barre de couleurs séparée"],
 "Colour bar SVG":["色标 SVG", "Väripalkki SVG", "Farbbalken SVG", "カラーバー SVG", "Barre de couleurs SVG"],
 "Colour bar PNG":["色标 PNG", "Väripalkki PNG", "Farbbalken PNG", "カラーバー PNG", "Barre de couleurs PNG"],
 "Colour scale CSV":["色标数值 CSV", "Väriasteikko CSV", "Farbskala CSV", "カラースケール CSV", "Échelle de couleurs CSV"],
 "Uncertainty & covariance difference calculator":["不确定度与协方差差值计算器", "Erotuksen epävarmuus- ja kovarianssilaskin", "Differenzrechner für Unsicherheit und Kovarianz", "不確かさ・共分散を考慮した差の計算", "Calcul de différence avec incertitude et covariance"],
 "Calculate difference":["计算差值", "Laske erotus", "Differenz berechnen", "差を計算", "Calculer la différence"],
 "Independent existing chart resets":["独立重置原核素图控件", "Alkuperäisten kartta-asetusten erilliset palautukset", "Unabhängige Rücksetzung der vorhandenen Karten", "既存の核図表を個別にリセット", "Réinitialisations indépendantes des graphiques existants"],
 "Not in selection":["未纳入选择", "Valinnan ulkopuolella", "Nicht in der Auswahl", "選択範囲外", "Hors de la sélection"],
 "Published table":["已发表表格", "Julkaistu taulukko", "Veröffentlichte Tabelle", "公表された表", "Tableau publié"],
 "State assignment: ":["核态归属：", "Tilaosoitus: ", "Zustandszuordnung: ", "状態の割り当て：", "Attribution de l’état : "],
 "Select a point or occupied bin.":["请选择数据点或非空分箱。", "Valitse piste tai epätyhjä luokka.", "Punkt oder belegte Klasse auswählen.", "点またはデータのあるビンを選択してください。", "Sélectionner un point ou une classe occupée."],
 "Shortcut: ":["快捷键：", "Pikanäppäin: ", "Tastenkürzel: ", "ショートカット：", "Raccourci : "],
 "3D / 2D scatter":["三维／二维散点图", "3D / 2D -pistekuvaaja", "3D-/2D-Punktdiagramm", "3D／2D 散布図", "Nuage de points 3D / 2D"],
 "Chain lines + points":["核素链线与散点", "Ketjuviivat ja pisteet", "Kettenlinien und Punkte", "系列の線と点", "Lignes de chaînes et points"],
 "3D stems":["三维针状图", "3D-varsikuvaaja", "3D-Stabdiagramm", "3D ステム図", "Diagramme en tiges 3D"],
 "Observed-grid surface":["实有格点曲面", "Havaittujen ruutujen pinta", "Fläche auf beobachtetem Raster", "観測格子の曲面", "Surface sur la grille observée"],
 "Observed-grid wireframe":["实有格点网格曲面", "Havaittujen ruutujen lankamalli", "Drahtgitter auf beobachtetem Raster", "観測格子のワイヤーフレーム", "Maillage de la grille observée"],
 "3D histogram / value columns":["三维直方图／数值柱图", "3D-histogrammi / arvopylväät", "3D-Histogramm / Wertsäulen", "3D ヒストグラム／値の棒グラフ", "Histogramme 3D / colonnes de valeurs"],
 "2D count heatmap":["二维计数热图", "2D-lukumääräkartta", "2D-Häufigkeitskarte", "2D 個数ヒートマップ", "Carte 2D des effectifs"],
 "2D mean heatmap":["二维平均值热图", "2D-keskiarvokartta", "2D-Mittelwertkarte", "2D 平均値ヒートマップ", "Carte 2D des moyennes"],
 "2D weighted-mean heatmap":["二维加权平均热图", "2D-painotetun keskiarvon kartta", "2D-Karte gewichteter Mittelwerte", "2D 加重平均ヒートマップ", "Carte 2D des moyennes pondérées"],
 "2D median heatmap":["二维中位数热图", "2D-mediaanikartta", "2D-Mediankarte", "2D 中央値ヒートマップ", "Carte 2D des médianes"],
 "2D minimum heatmap":["二维最小值热图", "2D-minimikartta", "2D-Minimumkarte", "2D 最小値ヒートマップ", "Carte 2D des minima"],
 "2D maximum heatmap":["二维最大值热图", "2D-maksimikartta", "2D-Maximumkarte", "2D 最大値ヒートマップ", "Carte 2D des maxima"],
 "2D sample standard deviation":["二维样本标准差", "2D-otoksen keskihajonta", "2D-Stichprobenstandardabweichung", "2D 標本標準偏差", "Écart-type d’échantillon en 2D"],
 "2D sum heatmap":["二维总和热图", "2D-summakartta", "2D-Summenkarte", "2D 合計ヒートマップ", "Carte 2D des sommes"],
 "1D histogram":["一维直方图", "1D-histogrammi", "1D-Histogramm", "1D ヒストグラム", "Histogramme 1D"],
 "Count":["计数", "Lukumäärä", "Anzahl", "個数", "Effectif"],
 "Mean":["平均值", "Keskiarvo", "Mittelwert", "平均", "Moyenne"],
 "Weighted mean":["加权平均", "Painotettu keskiarvo", "Gewichteter Mittelwert", "加重平均", "Moyenne pondérée"],
 "Median":["中位数", "Mediaani", "Median", "中央値", "Médiane"],
 "Minimum":["最小值", "Minimi", "Minimum", "最小値", "Minimum"],
 "Maximum":["最大值", "Maksimi", "Maximum", "最大値", "Maximum"],
 "Sample standard deviation":["样本标准差", "Otoksen keskihajonta", "Stichprobenstandardabweichung", "標本標準偏差", "Écart-type d’échantillon"],
 "Sum":["总和", "Summa", "Summe", "合計", "Somme"],
 "Current X/Y/Z":["当前 X/Y/Z", "Nykyiset X/Y/Z", "Aktuelle X/Y/Z", "現在の X/Y/Z", "X/Y/Z actuels"],
 "Physical N–Z / N–A / Z–A":["物理 N–Z／N–A／Z–A", "Fysikaaliset N–Z / N–A / Z–A", "Physikalische N–Z / N–A / Z–A", "物理座標 N–Z／N–A／Z–A", "Coordonnées physiques N–Z / N–A / Z–A"],
 "Main plot":["主图", "Pääkuvaaja", "Hauptdiagramm", "主図", "Graphique principal"],
 "Horizontal":["横向", "Vaakasuora", "Horizontal", "水平", "Horizontale"],
 "Vertical":["纵向", "Pystysuora", "Vertikal", "垂直", "Verticale"],
 "Unit weight":["单位权重", "Yksikköpaino", "Einheitsgewicht", "単位重み", "Poids unitaire"],
 "Fixed size":["固定尺寸", "Kiinteä koko", "Feste Größe", "固定サイズ", "Taille fixe"],
 "Same as panel Z":["与面板 Z 相同", "Sama kuin paneelin Z", "Wie Panel-Z", "パネル Z と同じ", "Identique au Z du panneau"],
 "Linear":["线性", "Lineaarinen", "Linear", "線形", "Linéaire"],
 "Symmetric log (threshold = 1 axis unit)":["对称对数（阈值为1轴单位）", "Symmetrinen log (raja = 1 akseliyksikkö)", "Symmetrischer Logarithmus (Schwelle = 1 Achseneinheit)", "対称対数（しきい値＝1 軸単位）", "Log symétrique (seuil = 1 unité d’axe)"],
 "Off":["关闭", "Pois", "Aus", "オフ", "Désactivé"],
 "Selected point":["选定点", "Valittu piste", "Ausgewählter Punkt", "選択した点", "Point sélectionné"],
 "Z only":["仅 Z", "Vain Z", "Nur Z", "Z のみ", "Z uniquement"],
 "circle":["圆形", "ympyrä", "Kreis", "円", "cercle"],
 "square":["方形", "neliö", "Quadrat", "正方形", "carré"],
 "triangle":["三角形", "kolmio", "Dreieck", "三角形", "triangle"],
 "diamond":["菱形", "vinoneliö", "Raute", "ひし形", "losange"],
 "Custom":["自定义", "Mukautettu", "Benutzerdefiniert", "カスタム", "Personnalisé"],
 "Poster":["海报", "Juliste", "Poster", "ポスター", "Poster"],
 "Z (isotopes)":["Z（同位素）", "Z (isotoopit)", "Z (Isotope)", "Z（同位体）", "Z (isotopes)"],
 "N (isotones)":["N（同中子素）", "N (isotonit)", "N (Isotone)", "N（同中性子体）", "N (isotones)"],
 "A (isobars)":["A（同量异位素）", "A (isobaarit)", "A (Isobare)", "A（同重体）", "A (isobares)"],
 "Magic Z/N":["幻数 Z/N", "Maaginen Z/N", "Magische Z/N", "魔法数 Z/N", "Z/N magiques"],
 "Isomer records":["同质异能态记录", "Isomeeritietueet", "Isomerdatensätze", "異性体レコード", "Enregistrements d’isomères"],
 "Imported values only. Check units, state assignments and reported uncertainties.":["仅使用导入值。请核验单位、核态及不确定度。", "Vain tuodut arvot. Tarkista yksiköt, tilaosoitukset ja ilmoitetut epävarmuudet.", "Nur importierte Werte. Einheiten, Zustandszuordnungen und angegebene Unsicherheiten prüfen.", "インポートした値のみです。単位・状態の割り当て・報告された不確かさを確認してください。", "Valeurs importées uniquement. Vérifier les unités, les attributions d’état et les incertitudes publiées."],
 "Only positive finite weights contribute. Invalid weights remain in the raw point count; aggregate uncertainty is not inferred.":["仅正有限权重参与加权。无效权重保留在原始点计数中；不推断聚合不确定度。", "Vain positiiviset äärelliset painot vaikuttavat keskiarvoon. Virheelliset painot säilyvät pistemäärässä; yhdistettyä epävarmuutta ei päätellä.", "Nur positive endliche Gewichte tragen bei. Ungültige Gewichte bleiben in der Punktzahl enthalten; keine aggregierte Unsicherheit wird abgeleitet.", "正の有限の重みのみを使用します。無効な重みの点も総点数に含めます。集約値の不確かさは推定しません。", "Seuls les poids positifs et finis contribuent. Les poids invalides restent dans le comptage brut ; aucune incertitude agrégée n’est déduite."],
 "Equal spacing applies to declared linear N/Z/A axes, not energies or logarithmic axes. It changes geometry only; bin edges, values and counts are unchanged.":["等距仅用于明确的线性 N/Z/A 核坐标，不用于能量或对数坐标；不改变分箱边界、物理值和计数。", "Yhtäläinen väli koskee määriteltyjä lineaarisia N/Z/A-akseleita, ei energia- tai logaritmisia akseleita. Vain geometria muuttuu; luokkarajat, arvot ja lukumäärät säilyvät.", "Gleiche Abstände gelten für deklarierte lineare N/Z/A-Achsen, nicht für Energien oder logarithmische Achsen. Nur die Geometrie ändert sich; Klassengrenzen, Werte und Häufigkeiten bleiben gleich.", "等間隔表示は明示された線形 N/Z/A 軸に適用します。エネルギー軸や対数軸には適用しません。形状のみを変更し、ビン境界・値・個数は保持します。", "L’espacement égal s’applique aux axes N/Z/A linéaires déclarés, pas aux énergies ni aux axes logarithmiques. Seule la géométrie change ; bornes, valeurs et effectifs restent identiques."],
 "Count is the number of records. Other heights aggregate the remaining axis variable in its original units on a linear vertical axis. Signed values extend from zero; missing aggregates remain missing.":["计数为记录数；其他柱高统计剩余轴变量原始单位，采用线性高度，正负值从零延伸，缺失统计量不填零。", "Lukumäärä on tietueiden määrä. Muut korkeudet kokoavat jäljellä olevan akselimuuttujan alkuperäisissä yksiköissä lineaariselle pystyakselille. Etumerkilliset arvot alkavat nollasta; puuttuvat jäävät puuttuviksi.", "Anzahl bedeutet die Zahl der Datensätze. Andere Höhen aggregieren die verbleibende Achsenvariable in Originaleinheiten auf einer linearen Höhenachse. Vorzeichenbehaftete Werte beginnen bei null; fehlende Aggregate bleiben fehlend.", "個数はレコード数です。他の高さは残りの軸変数を元の単位で集約し、線形の縦軸に表示します。符号付きの値はゼロから伸び、欠損した集約値は欠損のままです。", "L’effectif est le nombre d’enregistrements. Les autres hauteurs agrègent la variable de l’axe restant dans ses unités d’origine, sur un axe vertical linéaire. Les valeurs signées partent de zéro ; les agrégats manquants restent manquants."],
 "3D walls follow the current X/Y/Z axes. Physical N–Z, N–A and Z–A side views use the same selected records and the panel Z observable; inconsistent or missing nuclear coordinates are excluded. Offset walls and exact marker rings are guides, not new records.":["三维壁面沿用当前 X/Y/Z 轴；物理 N–Z、N–A、Z–A 独立图使用相同记录与面板 Z 变量，排除缺失或不一致的核坐标。偏移壁面及标记为辅助显示，不新增记录。", "3D-seinät seuraavat nykyisiä X/Y/Z-akseleita. Fysikaaliset N–Z-, N–A- ja Z–A-näkymät käyttävät samoja valittuja tietueita ja paneelin Z-suuretta; ristiriitaiset tai puuttuvat ydinkoordinaatit jätetään pois. Siirretyt seinät ja merkkirenkaat ovat apukuvia, eivät uusia tietueita.", "3D-Wände folgen den aktuellen X/Y/Z-Achsen. Physikalische N–Z-, N–A- und Z–A-Ansichten verwenden dieselben ausgewählten Datensätze und die Z-Größe des Panels; widersprüchliche oder fehlende Kernkoordinaten werden ausgeschlossen. Versetzte Wände und Markerringe sind Darstellungshilfen, keine neuen Datensätze.", "3D 壁面は現在の X/Y/Z 軸に従います。物理 N–Z・N–A・Z–A ビューは同じ選択レコードとパネル Z の物理量を使用し、欠損または矛盾する核座標は除外します。壁面のオフセットとマーカーの輪は表示の補助であり、新しいレコードではありません。", "Les parois 3D suivent les axes X/Y/Z actuels. Les vues physiques N–Z, N–A et Z–A utilisent les mêmes enregistrements sélectionnés et l’observable Z du panneau ; les coordonnées nucléaires absentes ou incohérentes sont exclues. Les parois décalées et les anneaux servent de guides, sans créer de nouveaux enregistrements."],
 "Boundaries require an actual neighbouring sign change; missing values are gaps. Process paths are the existing chart reference paths, not new network predictions.":["边界须有相邻点符号变化；缺失值保留间断。过程路径来自现有核素图，并非新的反应网络计算。", "Rajat edellyttävät todellista vierekkäisten arvojen etumerkin muutosta; puuttuvat arvot jättävät aukon. Prosessipolut ovat kartan aiempia viitepolkuja, eivät uusia verkkolaskelmia.", "Grenzen erfordern einen tatsächlichen Vorzeichenwechsel benachbarter Werte; fehlende Werte bleiben Lücken. Prozesspfade sind bestehende Referenzpfade der Karte, keine neuen Netzwerkvorhersagen.", "境界には隣接する実データの符号変化が必要です。欠損値は間隙として残します。過程の経路は既存の核図表の参照経路で、新しいネットワーク予測ではありません。", "Les frontières nécessitent un changement de signe entre valeurs voisines réelles ; les valeurs manquantes restent des lacunes. Les trajectoires sont les références existantes du graphique, sans nouvelle prédiction de réseau."],
 "Touch: drag to rotate, use arrows/zoom buttons, or double tap a plot for the letter-input field. r fit · x/y/z projections · v 3D · e errors · m markers.":["触屏：拖动旋转，或使用箭头及缩放按钮；双击图形打开字母输入。r 复位；x/y/z 投影；v 三维；e 误差棒；m 标记。", "Kosketus: kierrä vetämällä, käytä nuoli- ja zoomauspainikkeita tai avaa kirjainten syöttö kaksoisnapautuksella. r sovitus · x/y/z projektiot · v 3D · e virhepalkit · m merkit.", "Touch: Zum Drehen ziehen, Pfeil-/Zoomtasten verwenden oder das Diagramm doppelt antippen, um Buchstaben einzugeben. r einpassen · x/y/z Projektionen · v 3D · e Fehlerbalken · m Marker.", "タッチ操作：ドラッグで回転、矢印・ズームボタンで操作、図をダブルタップすると文字入力欄が開きます。r 全体表示 · x/y/z 投影 · v 3D · e 誤差棒 · m マーカー。", "Tactile : glisser pour tourner, utiliser les flèches et le zoom, ou toucher deux fois le graphique pour saisir une lettre. r ajuster · x/y/z projections · v 3D · e erreurs · m marqueurs."],
 "Colour-bar export uses the selected figure view even when its colour bar is hidden. Bin-table export follows that view; point data retain the selected physical coordinates and source identity.":["独立色标导出随选定图形，即使图中色标关闭。分箱导出对应选定视图；点数据保留物理坐标与来源。", "Väripalkin vienti käyttää valittua kuvanäkymää, vaikka sen väripalkki olisi piilotettu. Luokkataulukon vienti seuraa samaa näkymää; pisteet säilyttävät fyysiset koordinaatit ja lähdetunnisteet.", "Der Farbbalkenexport verwendet die ausgewählte Ansicht, auch bei ausgeblendetem Farbbalken. Der Klassenexport folgt dieser Ansicht; Punktdaten behalten die ausgewählten physikalischen Koordinaten und Quellenidentitäten.", "図のカラーバーを非表示にしても、選択したビューのカラーバーを出力します。ビン表も選択ビューに従い、点データは選択した物理座標と出典識別情報を保持します。", "L’export de la barre de couleurs utilise la vue sélectionnée même si sa barre est masquée. L’export des classes suit cette vue ; les points conservent leurs coordonnées physiques et leur source."],
 "Use the same physical quantity and units. Blank correlation means unknown covariance. No automatic significance for AME/NuDat or cross-edition differences.":["须使用同一物理量及单位。相关系数留空表示协方差未知。AME/NuDat 或不同评价版本的差值不自动计算显著性。", "Käytä samaa fysikaalista suuretta ja yksikköä. Tyhjä korrelaatio tarkoittaa tuntematonta kovarianssia. AME/NuDat- tai arviointiversioiden eroille ei päätellä merkitsevyyttä automaattisesti.", "Dieselbe physikalische Größe und Einheit verwenden. Leere Korrelation bedeutet unbekannte Kovarianz. Keine automatische Signifikanz für AME/NuDat- oder editionsübergreifende Differenzen.", "同じ物理量と単位を使用してください。相関係数の空欄は共分散不明を意味します。AME/NuDat 間や評価版間の差の有意性は自動推定しません。", "Utiliser la même grandeur et les mêmes unités. Une corrélation vide indique une covariance inconnue. Aucune significativité automatique pour les différences AME/NuDat ou entre éditions."],
 "Provisional compilation; consult the cited publication.":["暂定汇编值；请查阅原文。", "Alustava kooste; tarkista viitattu julkaisu.", "Vorläufige Zusammenstellung; zitierte Veröffentlichung prüfen.", "暫定的な集約です。引用された論文を確認してください。", "Compilation provisoire ; consulter la publication citée."],
 "3D wall XY":["三维壁面 XY", "3D-seinä XY", "3D-Wand XY", "3D 壁面 XY", "Paroi 3D XY"],
 "Separate XY / N–Z view":["独立 XY / N–Z 图", "Erillinen XY / N–Z -näkymä", "Separate XY / N–Z-Ansicht", "独立した XY / N–Z ビュー", "Vue séparée XY / N–Z"],
 "Overlay markers on XY / N–Z":["叠加标记 XY / N–Z", "Lisämerkit XY / N–Z", "Überlagerungsmarker auf XY / N–Z", "XY / N–Z の重ね合わせマーカー", "Marqueurs superposés sur XY / N–Z"],
 "XY / N–Z view":["XY / N–Z 图", "XY / N–Z -näkymä", "XY / N–Z-Ansicht", "XY / N–Z ビュー", "Vue XY / N–Z"],
 "3D wall XZ":["三维壁面 XZ", "3D-seinä XZ", "3D-Wand XZ", "3D 壁面 XZ", "Paroi 3D XZ"],
 "Separate XZ / N–A view":["独立 XZ / N–A 图", "Erillinen XZ / N–A -näkymä", "Separate XZ / N–A-Ansicht", "独立した XZ / N–A ビュー", "Vue séparée XZ / N–A"],
 "Overlay markers on XZ / N–A":["叠加标记 XZ / N–A", "Lisämerkit XZ / N–A", "Überlagerungsmarker auf XZ / N–A", "XZ / N–A の重ね合わせマーカー", "Marqueurs superposés sur XZ / N–A"],
 "XZ / N–A view":["XZ / N–A 图", "XZ / N–A -näkymä", "XZ / N–A-Ansicht", "XZ / N–A ビュー", "Vue XZ / N–A"],
 "3D wall YZ":["三维壁面 YZ", "3D-seinä YZ", "3D-Wand YZ", "3D 壁面 YZ", "Paroi 3D YZ"],
 "Separate YZ / Z–A view":["独立 YZ / Z–A 图", "Erillinen YZ / Z–A -näkymä", "Separate YZ / Z–A-Ansicht", "独立した YZ / Z–A ビュー", "Vue séparée YZ / Z–A"],
 "Overlay markers on YZ / Z–A":["叠加标记 YZ / Z–A", "Lisämerkit YZ / Z–A", "Überlagerungsmarker auf YZ / Z–A", "YZ / Z–A の重ね合わせマーカー", "Marqueurs superposés sur YZ / Z–A"],
 "YZ / Z–A view":["YZ / Z–A 图", "YZ / Z–A -näkymä", "YZ / Z–A-Ansicht", "YZ / Z–A ビュー", "Vue YZ / Z–A"],
 "r-process":["r 过程", "r-prosessi", "r-Prozess", "r 過程", "processus r"],
 "rp-process":["rp 过程", "rp-prosessi", "rp-Prozess", "rp 過程", "processus rp"],
 "Sₙ boundary":["Sₙ 边界", "Sₙ-raja", "Sₙ-Grenze", "Sₙ 境界", "Frontière Sₙ"],
 "S₂ₙ boundary":["S₂ₙ 边界", "S₂ₙ-raja", "S₂ₙ-Grenze", "S₂ₙ 境界", "Frontière S₂ₙ"],
 "Sₚ boundary":["Sₚ 边界", "Sₚ-raja", "Sₚ-Grenze", "Sₚ 境界", "Frontière Sₚ"],
 "S₂ₚ boundary":["S₂ₚ 边界", "S₂ₚ-raja", "S₂ₚ-Grenze", "S₂ₚ 境界", "Frontière S₂ₚ"],
 "APS-style single · 86 mm":["APS 风格单栏 · 86 mm", "APS-tyylinen yksi palsta · 86 mm", "APS-Stil einspaltig · 86 mm", "APS 形式 1 段 · 86 mm", "Style APS, une colonne · 86 mm"],
 "APS-style double · 172 mm":["APS 风格双栏 · 172 mm", "APS-tyylinen kaksi palstaa · 172 mm", "APS-Stil zweispaltig · 172 mm", "APS 形式 2 段 · 172 mm", "Style APS, deux colonnes · 172 mm"],
 "Nature-style single · 89 mm":["Nature 风格单栏 · 89 mm", "Nature-tyylinen yksi palsta · 89 mm", "Nature-Stil einspaltig · 89 mm", "Nature 形式 1 段 · 89 mm", "Style Nature, une colonne · 89 mm"],
 "Nature-style double · 183 mm":["Nature 风格双栏 · 183 mm", "Nature-tyylinen kaksi palstaa · 183 mm", "Nature-Stil zweispaltig · 183 mm", "Nature 形式 2 段 · 183 mm", "Style Nature, deux colonnes · 183 mm"],
 "Presentation · 16:9":["演示文稿 · 16:9", "Esitys · 16:9", "Präsentation · 16:9", "発表用 · 16:9", "Présentation · 16:9"]
};
const localized=text=>studioText[text]?.[({zh:0,fi:1,de:2,ja:3,fr:4})[lang]]||text;
const words=(en,zh)=>lang==='zh'?zh:localized(en);
const mk=(tag,attrs={},children=[])=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='text')el.textContent=v;else if(k==='class')el.className=v;else if(k==='checked')el.checked=!!v;else el.setAttribute(k,String(v));}for(const c of children)el.append(c);return el;};
const fmt=v=>C.finite(v)?String(v):'—';
const content=host.querySelector('[data-studio-content]');
const input=(name,type,value,attrs={})=>mk('input',{'data-studio':name,type,value,...attrs});
const control={};
let dataset=null,localData=null,localRaw='',sourceList=[],catalogueList=[],exampleMap=new Map(),seq=0,prepared=[],scenes=[],projectionScenes=[],selected=null,selectedBin=null,ready=false,loading=false,renderFrame=0,dirty=false,active=0;
const defaults={camera:{az:-30,el:22,zoom:1,panX:0,panY:0},mode:'scatter',plane:'3d',palette:'viridis',marker:'circle',size:2.4,opacity:.90,line:1.0,font:12,bins:24,renderLimit:12000,margin:.03,binMode:'integer'};
let camera={...defaults.camera};
let sideCameras=Object.fromEntries(['xy','xz','yz'].map(q=>[q,{...defaults.camera}]));
const cameraFor=q=>q==='main'?camera:sideCameras[q];
function resetCameras(){camera={...defaults.camera};for(const q of ['xy','xz','yz'])sideCameras[q]={...defaults.camera};syncCamera();}
const opts=(el,items,value)=>{el.replaceChildren(...items.map(([v,label])=>mk('option',{value:v,text:label})));if(items.some(x=>x[0]===value))el.value=value;};
const select=(name,label,items,value,where)=>{const s=mk('select',{'data-studio':name});opts(s,items.map(([value,label])=>[value,localized(label)]),value);control[name]=s;const box=mk('label',{class:'ns-field'},[mk('span',{text:localized(label)}),s]);where.append(box);return s;};
const num=(name,label,value,min,max,step,where)=>{const s=input(name,'number',value,{min,max,step});control[name]=s;where.append(mk('label',{class:'ns-field'},[mk('span',{text:label}),s]));return s;};
const check=(name,label,value,where)=>{const s=input(name,'checkbox','1',{checked:value});control[name]=s;where.append(mk('label',{class:'ns-check'},[s,document.createTextNode(localized(label))]));return s;};
const button=(name,label,where,fn)=>{const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-action':name,text:label});where.append(b);b.onclick=()=>{try{const p=fn();if(p?.catch)p.catch(actionError);}catch(e){actionError(e);}};return b;};
const section=(label,open=false)=>{const d=mk('details',{class:'ns-controls'});d.open=open;const g=mk('div',{class:'ns-grid'});d.append(mk('summary',{text:label}),g);content.append(d);return g;};
const bar=mk('div',{class:'ns-bar'});content.append(bar);
const status=mk('p',{class:'ns-status zg-small',role:'status','aria-live':'polite'});content.append(status);
const sourceInfo=mk('p',{class:'zg-small zg-muted'});content.append(sourceInfo);
const values=()=>control.source?.value||'ame';
const v=k=>control[k]?.value;
const on=k=>!!control[k]?.checked;
const set=(k,x)=>{const a=control[k];if(!a)return;if(a.type==='checkbox')a.checked=!!x;else a.value=String(x);};
const cap=(k,d,lo,hi)=>{const x=C.number(v(k));return x===null?d:Math.max(lo,Math.min(hi,x));};
function state(kind,msg=''){host.dataset.studioState=kind;if(kind==='error')host.dataset.studioError=String(msg);else delete host.dataset.studioError;status.textContent=t({ready:45,loading:46,empty:47,error:48}[kind]??48)+(msg?' · '+msg:'');}
function actionError(e){console.warn('Studio action:',e);host.dataset.studioActionError=String(e?.message||e);status.textContent=t(48)+' · '+host.dataset.studioActionError;}
function fail(e){console.error('Nuclear Studio:',e);loading=false;dirty=true;prepared=[];scenes=[];selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('error',String(e?.message||e));}
function invalidate(){seq++;loading=false;dirty=true;prepared=[];scenes=[];selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('loading',words('Update required','需要更新'));}
function sourceLabel(){return control.source.selectedOptions[0]?.textContent||values();}
function formatD(d){
 if(!d)return '—';const notation=root.dataset.uncertaintyNotation||'plusminus',show=root.dataset.uncertaintyVisible!=='false';
 const F=window.ZGAMEPrecision?.formatDisplayPair;
 if(F){const a=d.rawV||String(d.v)+(d.estimated?'#':''),b=d.rawS&&d.s!==null?d.rawS:String(d.s??'?')+(d.sigmaEstimated?'#':'');return F([a,b],'?',{notation,show});}
 return C.uncertainty(d,notation,show);
}
select('source',t(0),[['ame','AME / NUBASE']], 'ame',bar);
button('refresh',t(1),bar,()=>changeSource(false));
button('reset-view',t(18),bar,()=>{resetCameras();scheduleRender();});
button('reset-filters',t(19),bar,()=>{clearFilters();refresh();});
const local=section(t(36));const file=mk('input',{type:'file',accept:'.csv,.tsv,.txt','data-studio':'local-file'}),ta=mk('textarea',{rows:4,placeholder:'Z,N,value,sigma\n50,66,-91525.979,0.096','aria-label':t(36),'data-studio':'local-text'});local.append(file,ta,mk('small',{text:t(69)}));
file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(f.size>16000000)throw Error('Table exceeds 16 MB');ta.value=await f.text();}catch(e){actionError(e);}};
button('apply-local',t(37),local,()=>{const d=C.importTable(ta.value,file.files?.[0]?.name||'Local table');localRaw=ta.value;localData={...d,edition:'local',availability:'local',precision:'source',note:words('Imported values only. Check units, state assignments and reported uncertainties.','仅使用导入值。请核验单位、核态及不确定度。')};control.source.value='local';changeSource(true);});
button('clear-local',words('Clear local Studio data','清除本工作台本地数据'),local,()=>{ta.value='';file.value='';localData=null;localRaw='';if(values()==='local'){set('source','ame');return changeSource(true);}});
const exampleControls=section(localized('Scientific figure examples'),true);
const examples=[
 ['e2','Literature_E2plus_NuDat3_78Ni_2019.csv','⁷⁸Ni · E(2₁⁺) · even–even landscape','hist3d','ee','plasma','78Ni'],
 ['e2region','Literature_E2plus_NuDat3_78Ni_2019.csv','⁷⁸Ni · E(2₁⁺) · regional close-up','hist3d','ee','plasma','78Ni'],
 ['e2shared','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · shared-scale composite','hist3d','ee','plasma','78Ni'],
 ['e2frontwalls','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · adjustable foreground walls','hist3d','ee','plasma','78Ni'],
 ['e2composite','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · combined 3D + 2D figure','hist3d','ee','plasma','78Ni'],
 ['e2walls','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 3D projection walls','hist3d','ee','plasma','78Ni'],
 ['s2p','NuDat3_two_proton_separation_energy.csv','S₂ₚ · nuclear-cell map','heat-value','all','viridis',''],
 ['qa','NuDat3_Q_alpha.csv','Q(α) · signed nuclear-cell map','heat-value','all','coolwarm',''],
 ['e2markers','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 2D markers and labels','scatter','ee','plasma','78Ni'],
 ['e2cells','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 2D cell maps and guides','heat-value','ee','plasma','78Ni'],
 ['sn','NuDat3_neutron_separation_energy.csv','Sₙ · unit-cell columns','hist3d','all','viridis',''],
 ['s2n','NuDat3_two_neutron_separation_energy.csv','S₂ₙ · nuclear-cell map','heat-value','all','viridis',''],
 ['me','NuDat3_ground_state_mass_excess.csv','Mass excess · signed columns','hist3d','all','coolwarm',''],
 ['qb','NuDat3_Q_beta_minus.csv','Q(β−) · signed columns','hist3d','all','coolwarm',''],
 ['r42','NuDat3_R42_energy_ratio.csv','R₄₂ · nuclear structure','hist3d','ee','viridis',''],
 ['beta2','NuDat3_quadrupole_deformation_beta2.csv','β₂ · deformation','heat-value','all','coolwarm',''],
 ['half','NuDat3_ground_state_half_life.csv','T₁/₂ · positive values, logarithmic scatter','scatter','all','viridis',''],
 ['ag','JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv','Ag · measured nuclear states','scatter','all','viridis',''],
 ['compare','NuDat3_Q_beta_minus.csv','NuDat / AME · Q(β−) difference','heat-value','all','coolwarm',''],
 ['coverage','JYFLTRAP_2021_2026_scope.csv','JYFLTRAP · measurement coverage','heat-count','all','accessible','']
];
select('examplePreset','Choose a figure example',[['','Empty (Default)'],...examples.map(x=>[x[0],x[2]])],'',exampleControls);
const scientificControl=select('scientificExample','Scientific example (optional)',[['','Empty (Default)']],'',exampleControls);
const scientificNote=mk('p',{class:'zg-small','data-studio-scientific-note':'',text:localized('Empty keeps your current figure. A named example loads editable starting settings.')});exampleControls.append(scientificNote);
let scientificPresets=[],scientificBusy=false,scientificJob=null;
async function scientificCatalogue(){
 if(scientificJob)return scientificJob;
 scientificJob=(async()=>{const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)throw Error('Example data unavailable');const url=new URL('scientific-presets.json',new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error('Example outside this website');const response=await fetch(url);if(!response.ok)throw Error('Scientific examples HTTP '+response.status);const data=await response.json();if(data.schema!=='studio-scientific-examples-v1'||!Array.isArray(data.presets)||data.presets.some(p=>!p.id||!p.file||!p.target||!/^[-A-Za-z0-9_]+\.csv$/.test(p.file)))throw Error('Invalid scientific example catalogue');scientificPresets=data.presets;opts(scientificControl,[['',localized('Empty (Default)')],...scientificPresets.map(p=>[p.id,p.labels?.[lang]||(lang==='zh'?p.zh:p.label)])],scientificControl.value||'');return scientificPresets;})().catch(e=>{scientificJob=null;console.warn('Optional scientific examples:',e);return [];});return scientificJob;
}
async function applyScientificExample(){
 const id=scientificControl.value;if(!id)return; // Empty is strictly a no-op.
 if(scientificBusy)return;scientificBusy=true;scientificControl.disabled=true;
 try{
  await Promise.all([optionalCatalogue(),scientificCatalogue()]);
  const p=scientificPresets.find(x=>x.id===id);if(!p)throw Error('Scientific example unavailable');const source='example:'+p.file;if(![...control.source.options].some(o=>o.value===source))throw Error('Scientific example data unavailable');
  resetStyle();clearFilters();set('multi',false);for(const q of overlayKeys)set('ov-'+q[0],false);set('source',source);await changeSource(true);if(values()!==source||dataset?.selectionId!==source||host.dataset.studioState==='error')return;
  const k=dataset.columns.find(c=>c.label==='value')?.key;if(!k)throw Error('Missing source value column');set('z',k);set('colour','');set('parity',p.parity);set('xmin',p.N[0]);set('xmax',p.N[1]);set('ymin',p.Z[0]);set('ymax',p.Z[1]);set('mode',p.mode);set('plane','3d');set('histMetric','value');set('binMode','unit');set('equalNuclear',true);set('palette',p.palette);set('highlightNuclide',p.target);set('magicGuides',p.magic);set('magicPoints',p.magic);set('nuclideLabels',true);set('labelValues',true);set('labelBudget',12);set('heatOverlay',true);set('zAspect',.70);set('barWidth',.86);set('sideBasis','nuclear');set('sideMode','heat-value');
  if(p.composite){enableComposite();set('sideMode',p.mode==='scatter'?'scatter':'heat-value');set('sharedLegend',true);}else{set('sideMode','scatter');for(const q of projectionIds)set('side-'+q,true);}
  await refresh();
  const hits=prepared[0]?.prep.points.filter(q=>q.row.label===p.target)||[];
  scientificNote.textContent=(p.notes?.[lang]||p.note)+(root.zgGetCoordinateGate?.()?.enabled?' · Existing shared N/Z gate remains active.':'')+(hits.length?' · '+p.target+': '+formatD(hits[0].ds[2])+' '+p.unit:' · Target outside current cohort or unavailable.');
  host.dataset.studioScientificExample=id;host.dataset.studioScientificTarget=String(hits.length);scheduleRender();
 }finally{scientificBusy=false;scientificControl.disabled=false;}
}
scientificControl.onchange=()=>{if(scientificControl.value)applyScientificExample().catch(actionError);};
button('reapply-scientific',localized('Reapply scientific example'),exampleControls,applyScientificExample);
button('apply-example-preset',localized('Apply figure example'),exampleControls,async()=>{
 const ex=examples.find(x=>x[0]===v('examplePreset'));if(!ex)return;
 await optionalCatalogue();const id=(ex[0]==='compare'?'compare:':'example:')+ex[1];if(![...control.source.options].some(o=>o.value===id))throw Error('Example data unavailable');
 resetStyle();set('source',id);await changeSource(true);if(values()!==id||dataset?.selectionId!==id||host.dataset.studioState==='error')return;
 set('mode',ex[3]);set('plane',ex[3].startsWith('heat-')?'xy':'3d');set('histMetric','value');set('binMode','unit');set('equalNuclear',true);set('parity',ex[4]);set('palette',ex[5]);set('highlightNuclide',ex[6]);set('magicGuides',ex[0].startsWith('e2'));set('zAspect',.70);set('barWidth',.86);
 if(ex[0]==='half')set('zscale','log');if(ex[0].startsWith('e2')){camera={...defaults.camera,az:-30,el:22};syncCamera();if(ex[0]==='e2'){set('xmin',8);set('ymin',8);}else{set('xmin',26);set('xmax',64);set('ymin',18);set('ymax',42);}}
 if(['e2markers','e2cells'].includes(ex[0])){set('plane','xy');set('magicPoints',true);set('nuclideLabels',true);set('labelValues',true);set('heatOverlay',true);set('labelBudget',18);set('sideBasis','nuclear');set('sideMode',ex[3]);for(const q of ['xy','xz','yz']){set('side-'+q,true);set('labels-'+q,true);set('mark-'+q,true);set('side-mode-'+q,'inherit');}}
 if(['e2composite','e2shared'].includes(ex[0])){enableComposite();set('nuclideLabels',true);set('labelValues',true);set('magicPoints',true);set('labelBudget',18);set('sideMode','heat-value');set('heatOverlay',true);if(ex[0]==='e2shared'){set('sharedLegend',true);set('labelBudget',12);}}
 if(['e2walls','e2frontwalls'].includes(ex[0])){set('plane','3d');set('wallIndependent',true);set('wallLabels',true);for(const [i,q] of projectionIds.entries()){set('wall-'+q,true);set('wall-offset-'+q,.05+i*.07);if(ex[0]==='e2frontwalls'){set('wall-size-'+q,2.6-i*.3);set('wall-line-'+q,1.1);set('wall-opacity-'+q,.72);set('wall-outline-'+q,true);set('wall-front-'+q,q==='xy');set('wall-shape-'+q,['square','circle','diamond'][i]);}}}
 await refresh();scheduleRender();
});
const axes=section(words('Axes, colour and filters','坐标轴、颜色及筛选'),true);
const scaleItems=[['linear','Linear'],['log','log₁₀'],['symlog','Symmetric log (threshold = 1 axis unit)']];
for(const [i,n] of ['x','y','z'].entries()){select(n,t(2+i),[],'',axes);select(n+'scale',n.toUpperCase()+' · '+t(9),scaleItems,'linear',axes);num(n+'min',n.toUpperCase()+' '+t(10),'','','','any',axes);num(n+'max',n.toUpperCase()+' '+t(11),'','','','any',axes);}
select('colour',t(5),[],'',axes);select('sizecol',t(6),[['','—']],'',axes);
select('weight',words('Weight column for weighted-mean heatmap','加权平均热图的权重列'),[['','Unit weight']],'',axes);
axes.append(mk('small',{text:words('Only positive finite weights contribute. Invalid weights remain in the raw point count; aggregate uncertainty is not inferred.','仅正有限权重参与加权。无效权重保留在原始点计数中；不推断聚合不确定度。')}));
select('parity',t(67),[['all',t(12)],['ee',t(13)],['eo',t(14)],['oe',t(15)],['oo',t(16)]],'all',axes);
check('measured',t(17),false,axes);
const panelControls=section(t(41),true);
check('multi',t(41),false,panelControls);
check('common',words('Same complete-record cohort across panels','多个面板使用相同完整记录集'),true,panelControls);
for(let i=1;i<=3;i++)select('extra'+i,t(65)+' '+(i+1),[['','—']],'',panelControls);
select('active',t(40),[['0',t(65)+' 1']],'0',panelControls);
const style=section(words('Plot, projection and figure styles','绘图、投影及图形样式'),true);
const modes=[['scatter','3D / 2D scatter'],['lines','Chain lines + points'],['stems','3D stems'],['surface','Observed-grid surface'],['wireframe','Observed-grid wireframe'],['hist3d','3D histogram / value columns'],['heat-count','2D count heatmap'],['heat-value','2D single cell value'],['heat-mean','2D mean heatmap'],['heat-weighted','2D weighted-mean heatmap'],['heat-median','2D median heatmap'],['heat-min','2D minimum heatmap'],['heat-max','2D maximum heatmap'],['heat-std','2D sample standard deviation'],['heat-sum','2D sum heatmap'],['hist1d','1D histogram']];
select('mode',t(7),modes,'scatter',style);
select('plane',t(8),[['3d','3D'],['xy','XY'],['xz','XZ'],['yz','YZ']],'3d',style);
select('histMetric',words('3D column height','三维柱高度'),Object.entries(C.histogramMetrics),'count',style);
select('histBase',words('3D column base plane','三维柱底平面'),[['xy','XY'],['xz','XZ'],['yz','YZ']],'xy',style);
check('histTiles',words('Show histogram floor tiles','显示柱图底面色块'),false,style);
 style.append(mk('small',{text:localized('Single value requires one finite record per cell; duplicates remain undefined. Counts and source rows are preserved.')}));
 num('plotHeight',localized('Plot height on screen (px)'),560,340,1200,20,style);
 num('sideHeight',localized('Projection height on screen (px)'),480,340,1200,20,style);
 select('sideLayout','Projection layout',[['wide','Wide stacked views'],['grid','Compact grid']],'wide',style);
 num('zAspect',localized('Vertical aspect (display only)'),.85,.35,2.5,.05,style);
 num('barWidth',localized('Column width / cell width'),.84,.2,1,.02,style);
 num('columnOpacity',localized('Column opacity'),.98,.15,1,.05,style);
 check('barEdges','Column edges',true,style);
 check('autoMarker','Automatic marker size for dense plots',true,style);
 num('overlayScale',localized('Overlay marker scale'),.65,.3,2,.05,style);
 num('overlayOpacity',localized('Overlay marker opacity'),.75,.1,1,.05,style);
 check('magicGuides','Magic-number guides (2D and column floor)',false,style);
 check('magicGuideLabels','Magic-number guide labels',true,style);
 check('magicPoints','Mark magic N or Z in 2D',false,style);
 check('highlightLabel','Label highlighted nuclide',true,style);
 check('tickLabels','Axis tick numbers',true,style);
 check('nuclideLabels','Nuclide labels in 2D (collision limited)',false,style);
 check('labelValues','Include source values and uncertainties in labels',false,style);
 num('labelBudget',localized('Maximum ordinary 2D labels'),24,1,80,1,style);
 check('autoLabelDensity','Automatic label density',true,style);
 check('magicN','Neutron magic numbers',true,style);check('magicZ','Proton magic numbers',true,style);
 check('referenceNZ','N=Z reference line',false,style);check('deltaGuide','Constant N−Z reference line',false,style);num('deltaNZ','N−Z',0,-200,300,1,style);
 select('chainGuide','Reference chain',[['none','—'],['Z','Z (isotopes)'],['N','N (isotones)'],['A','A (isobars)']],'none',style);num('chainNumber',localized('Chain coordinate'),50,0,350,1,style);
 style.append(mk('small',{text:localized('Labels are display-only. Exact row annotations do not replace cell aggregates; dense labels are limited and selected/highlighted records are prioritized.')}));
 const hi=input('highlightNuclide','text','',{maxlength:24});control.highlightNuclide=hi;style.append(mk('label',{class:'ns-field'},[mk('span',{text:localized('Highlight nuclide (e.g. 78Ni)')}),hi]));
const equalNuclearLabel=({en:'Equal spacing of linear nuclear coordinates (square 2D cells)',zh:'线性核坐标等距（二维方格）',fi:'Yhtäläinen ydinkoordinaattien väli (neliöruudut)',de:'Gleiche Abstände linearer Kernkoordinaten (quadratische 2D-Zellen)',ja:'線形核座標の等間隔表示（正方形の2Dセル）',fr:'Espacement égal des coordonnées nucléaires linéaires (cases 2D carrées)'})[lang]||'Equal spacing of linear nuclear coordinates';
check('equalNuclear',equalNuclearLabel,true,style);
style.append(mk('small',{text:words('Equal spacing applies to declared linear N/Z/A axes, not energies or logarithmic axes. It changes geometry only; bin edges, values and counts are unchanged.','等距仅用于明确的线性 N/Z/A 核坐标，不用于能量或对数坐标；不改变分箱边界、物理值和计数。')}));
check('histMarkers',words('Exact overlay markers on histogram floor','在柱图底面叠加原始坐标'),false,style);
style.append(mk('small',{text:words('Count is the number of records. Other heights aggregate the remaining axis variable in its original units on a linear vertical axis. Signed values extend from zero; missing aggregates remain missing.','计数为记录数；其他柱高统计剩余轴变量原始单位，采用线性高度，正负值从零延伸，缺失统计量不填零。')}));
select('binMode',words('Histogram binning','直方图分箱'),[['integer',words('Integer-aligned N/Z/A; grouped if needed','N/Z/A 整数对齐，必要时合并')],['unit',words('One bin per integer (max 512/axis)','每整数一箱（每轴最多512）')],['uniform',words('Uniform in displayed axis coordinates','显示坐标内均匀分箱')]],'integer',style);
num('margin',words('Extra figure margin (fraction)','图形额外留白比例'),.03,0,.18,.005,style);
check('titleVisible',words('Show figure heading','显示图题'),true,style);
const projectionControls=section(words('Projection views and overlay locations','投影视图与叠加标记位置'),true);
select('sideBasis',words('Separate projection coordinates','独立投影坐标'),[['axes','Current X/Y/Z'],['nuclear','Physical N–Z / N–A / Z–A']],'axes',projectionControls);
const sideModes=modes.filter(([k])=>k==='scatter'||k==='lines'||k==='hist3d'||k.startsWith('heat-'));
select('sideMode',words('Separate projection plot style','独立投影绘图样式'),sideModes,'scatter',projectionControls);
const projectionLabel=({
 en:['Colour bar','3D wall overlay markers','View style','Use default style','All three 1×1 nuclear-column histograms'],
 zh:['色标','三维壁面叠加标记','视图样式','使用默认样式','三个 1×1 核素三维柱图'],
 fi:['Väripalkki','3D-seinän lisämerkit','Näkymän tyyli','Käytä oletustyyliä','Kaikki kolme 1×1 ydinkoordinaattien pylväskuvaajaa'],
 de:['Farbbalken','3D-Wandmarkierungen','Ansichtsstil','Standardstil verwenden','Alle drei 1×1 Kernkoordinaten-Säulendiagramme'],
 ja:['カラーバー','3D壁面の重ね合わせ','表示形式','既定の形式','3つの1×1核座標ヒストグラム'],
 fr:['Barre de couleurs','Marqueurs sur la paroi 3D','Style de la vue','Utiliser le style par défaut','Les trois histogrammes nucléaires 1×1 en 3D']
})[lang]||['Colour bar','3D wall overlay markers','View style','Use default style','All three 1×1 nuclear-column histograms'];
const physicalPair={xy:'N–Z',xz:'N–A',yz:'Z–A'};
const projectionIds=['xy','xz','yz'],layerIds=['main',...projectionIds];
const compositeDefaults={dragLayers:false,dragTarget:'auto',exportScreenLayout:true,sharedLegend:false,mainGeometry:true,composite:false,compositeLayout:'arranged',compositeMain:true,autoLabelDensity:true,magicN:true,magicZ:true,referenceNZ:false,deltaGuide:false,deltaNZ:0,chainGuide:'none',chainNumber:50,wallIndependent:false,wallLabels:false,...Object.fromEntries(layerIds.flatMap(q=>[['layer-dx-'+q,0],['layer-dy-'+q,0],['layer-scale-'+q,1],['layer-width-'+q,1],['layer-height-'+q,1],['layer-order-'+q,layerIds.indexOf(q)],['layer-font-'+q,1],['layer-opacity-'+q,1],['layer-bg-'+q,q==='main'?1:.86],['label-x-'+q,0],['label-y-'+q,0]])),...Object.fromEntries(projectionIds.flatMap(q=>[['composite-'+q,true],['wall-offset-'+q,0],['wall-opacity-'+q,.38],['wall-size-'+q,1],['wall-line-'+q,.8],['wall-shape-'+q,'circle'],['wall-outline-'+q,false],['wall-front-'+q,false],['wall-label-'+q,true],['wall-label-x-'+q,0],['wall-label-y-'+q,0],['side-marker-'+q,'inherit'],['side-size-'+q,1],['side-opacity-'+q,1]]))};
const compositeKeys=Object.keys(compositeDefaults);
function resetComposite(){for(const [k,value] of Object.entries(compositeDefaults))set(k,value);}
const compositeControls=section(localized('One figure: main plot + 2D projections'),true);
check('composite','One figure: main plot + 2D projections',false,compositeControls);
select('compositeLayout','Composite layer layout',[['arranged','Automatic arrangement'],['free','Free overlay']],'arranged',compositeControls);
check('compositeMain','Show main plot in composite',true,compositeControls);
check('dragLayers','Drag composite layers',false,compositeControls);select('dragTarget','Layer to move',[['auto','Topmost layer under pointer'],['main','3D / Main'],...projectionIds.map(q=>[q,physicalPair[q]])],'auto',compositeControls);
check('sharedLegend','Share identical colour bars',false,compositeControls);check('exportScreenLayout','Match screen figure on export',true,compositeControls);check('mainGeometry','Show 3D data geometry',true,compositeControls);
compositeControls.append(mk('small',{text:localized('Use drag mode to move a layer; turn it off to rotate the 3D plot. Higher stacking order is drawn in front. Independent width/height reflow the panel without changing nuclear coordinate scales.')}));
check('wallIndependent','Independent 3D wall offsets and opacity',false,compositeControls);check('wallLabels','3D wall labels',false,compositeControls);
compositeControls.append(mk('small',{text:localized('Layer offsets are percentages of the whole figure. Free overlay uses transparent insets; automatic arrangement avoids panel overlap. 3D walls follow displayed axes; physical N–A and Z–A are independent coordinate maps.')}));
const layerCards=mk('div',{class:'ns-plane-cards'});
for(const q of layerIds){
 const card=mk('div',{class:'ns-plane-card'});card.append(mk('strong',{text:q==='main'?'3D / Main':physicalPair[q]+' / '+q.toUpperCase()}));
 if(q!=='main')check('composite-'+q,localized('Include projection in composite')+' · '+physicalPair[q],true,card);
 for(const [prefix,label,min,max,step] of [['layer-dx-','Layer horizontal offset (% canvas)',-100,100,2],['layer-dy-','Layer vertical offset (% canvas)',-100,100,2],['layer-scale-','Layer scale',.25,2.5,.05],['layer-width-','Layer width factor',.5,2,.05],['layer-height-','Layer height factor',.5,2,.05],['layer-order-','Layer stacking order',0,20,1],['layer-font-','Layer font size factor',.75,2,.05],['layer-opacity-','Layer content opacity',.05,1,.05],['layer-bg-','Layer background opacity',0,1,.05],['label-x-','Annotation horizontal offset (px)',-120,120,4],['label-y-','Annotation vertical offset (px)',-120,120,4]])num(prefix+q,localized(label),compositeDefaults[prefix+q],min,max,step,card);
 if(q!=='main'){num('wall-offset-'+q,localized('Wall offset (axis span)'),0,0,.25,.01,card);num('wall-opacity-'+q,localized('Wall opacity'),.38,.05,1,.05,card);num('wall-size-'+q,localized('Wall marker size factor'),1,.5,5,.1,card);num('wall-line-'+q,localized('Wall line width (px)'),.8,.2,3,.1,card);select('wall-shape-'+q,'Wall marker shape',['circle','square','triangle','diamond'].map(k=>[k,k]),'circle',card);check('wall-outline-'+q,'Wall marker contrast outline',false,card);check('wall-front-'+q,'Draw wall in foreground',false,card);check('wall-label-'+q,'Show this wall label',true,card);num('wall-label-x-'+q,localized('Wall label horizontal offset (px)'),0,-120,120,4,card);num('wall-label-y-'+q,localized('Wall label vertical offset (px)'),0,-120,120,4,card);select('side-marker-'+q,'Projection marker shape',[['inherit','Use default style'],...['circle','square','triangle','diamond'].map(k=>[k,k])],'inherit',card);num('side-size-'+q,localized('Marker size multiplier'),1,.4,2.5,.05,card);num('side-opacity-'+q,localized('Marker opacity multiplier'),1,.1,1,.05,card);}
 layerCards.append(card);
}
compositeControls.append(layerCards);
button('reset-composite',localized('Reset composite positions'),compositeControls,()=>{for(const [k,value] of Object.entries(compositeDefaults))if(/^(layer-|label-|wall-offset-|wall-opacity-|wall-size-|wall-line-|wall-shape-|wall-outline-|wall-front-|wall-label-|side-marker-|side-size-|side-opacity-)/.test(k))set(k,value);scheduleRender();});
function enableComposite(free=false){set('composite',true);set('compositeMain',true);set('compositeLayout',free?'free':'arranged');set('sideBasis','nuclear');set('sideMode','scatter');for(const q of projectionIds){set('composite-'+q,true);set('side-'+q,false);set('side-mode-'+q,'inherit');}if(v('mode').startsWith('heat-')||v('mode')==='hist1d')set('mode','scatter');set('plane','3d');set('exportView','main');scheduleRender();}

const sideModeFor=q=>v('side-mode-'+q)==='inherit'?v('sideMode'):v('side-mode-'+q);
const sideBarVisible=q=>on('sideLegend')&&on('bar-'+q);
check('sideLegend',words('Show colour bars in separate projections','显示独立投影色标'),true,projectionControls);
num('wallOffset',words('3D wall offset (fraction of axis span)','三维壁面偏移（轴跨度比例）'),0,0,.25,.01,projectionControls);
num('wallOpacity',words('Projected point opacity','投影点透明度'),.38,.05,1,.05,projectionControls);
check('wallPoints',words('Show projected wall points','显示壁面投影点'),true,projectionControls);
const nuclearPreset=mode=>{set('sideBasis','nuclear');set('sideMode',mode);set('binMode','unit');set('equalNuclear',true);for(const q of ['xy','xz','yz']){set('side-'+q,true);set('side-mode-'+q,'inherit');}scheduleRender();};
button('nuclear-cells',words('All three 1×1 nuclear-cell maps','三个 1×1 核素格点图'),projectionControls,()=>nuclearPreset('heat-mean'));
button('nuclear-columns',projectionLabel[4],projectionControls,()=>nuclearPreset('hist3d'));
button('nuclear-scatter',localized('Three 2D scatter planes'),projectionControls,()=>nuclearPreset('scatter'));
for(const plane of ['xy','xz','yz']){
 const planeLabel=plane.toUpperCase()+' / '+physicalPair[plane];
 check('wall-'+plane,words('3D wall '+plane.toUpperCase(),'三维壁面 '+plane.toUpperCase()),false,projectionControls);
 check('wall-mark-'+plane,projectionLabel[1]+' · '+plane.toUpperCase(),true,projectionControls);
 check('bar-'+plane,projectionLabel[0]+' · '+planeLabel,true,projectionControls);
 check('labels-'+plane,localized('Show point labels')+' · '+planeLabel,true,projectionControls);
 select('side-mode-'+plane,projectionLabel[2]+' · '+planeLabel,[['inherit',projectionLabel[3]],...sideModes],'inherit',projectionControls);
 check('side-'+plane,words('Separate '+plane.toUpperCase()+' / '+({xy:'N–Z',xz:'N–A',yz:'Z–A'})[plane]+' view','独立 '+plane.toUpperCase()+' / '+({xy:'N–Z',xz:'N–A',yz:'Z–A'})[plane]+' 图'),false,projectionControls);
 check('mark-'+plane,words('Overlay markers on '+plane.toUpperCase()+' / '+({xy:'N–Z',xz:'N–A',yz:'Z–A'})[plane],'叠加标记 '+plane.toUpperCase()+' / '+({xy:'N–Z',xz:'N–A',yz:'Z–A'})[plane]),true,projectionControls);
}
check('mark-3d',words('Overlay markers in 3D','三维叠加标记'),true,projectionControls);
check('mark-walls',words('Overlay markers on walls','壁面叠加标记'),true,projectionControls);
check('heatOverlay',words('Exact overlay coordinates over heatmaps','热图上标注原始坐标'),false,projectionControls);
const projectionHelpSuffix=({
 en:'Main and separate-view colour bars are independent; the separate-view and wall-marker master switches preserve each plane’s choice. A per-view style can override the default.',
 zh:'主图和各独立图色标分别设置；独立图色标和壁面标记总开关保留各平面选择。各视图可覆盖默认样式。',
 fi:'Pääkuvan ja erillisten näkymien väripalkit ovat riippumattomia. Erillisten näkymien väripalkkien ja seinämerkkien pääkytkimet säilyttävät kunkin tason valinnan. Näkymäkohtainen tyyli voi ohittaa oletustyylin.',
 de:'Die Farbbalken der Hauptansicht und der separaten Ansichten sind unabhängig. Die Hauptschalter für separate Farbbalken und Wandmarker behalten die Auswahl jeder Ebene bei. Ein ansichtsspezifischer Stil kann den Standardstil überschreiben.',
 ja:'主図と独立した各ビューのカラーバーは個別に設定できます。独立ビューのカラーバーと壁面マーカーの全体スイッチは、各平面の選択を保持します。ビューごとの形式で既定の形式を上書きできます。',
 fr:'Les barres de couleurs de la vue principale et des vues séparées sont indépendantes. Les commandes générales des barres séparées et des marqueurs de paroi conservent le choix de chaque plan. Un style propre à chaque vue peut remplacer le style par défaut.'
})[lang]||'Main and separate-view colour bars are independent; the separate-view and wall-marker master switches preserve each plane’s choice. A per-view style can override the default.';
projectionControls.append(mk('small',{text:words('3D walls follow the current X/Y/Z axes. Physical N–Z, N–A and Z–A side views use the same selected records and the panel Z observable; inconsistent or missing nuclear coordinates are excluded. Offset walls and exact marker rings are guides, not new records.','三维壁面沿用当前 X/Y/Z 轴；物理 N–Z、N–A、Z–A 独立图使用相同记录与面板 Z 变量，排除缺失或不一致的核坐标。偏移壁面及标记为辅助显示，不新增记录。')+' '+projectionHelpSuffix}));
select('histAxis',t(64),[['0','X'],['1','Y'],['2','Z']],'2',style);
select('palette',words('Colour palette','颜色方案'),Object.keys(C.palettes).map(k=>[k,k]),defaults.palette,style);
select('marker',t(61),['circle','square','triangle','diamond'].map(k=>[k,k]),defaults.marker,style);
select('group',words('Connect chains by','按核素链连接'),[['Z','Z (isotopes)'],['N','N (isotones)'],['A','A (isobars)']],'Z',style);
select('errorMode',t(63),[['none','Off'],['selected','Selected point'],['z','Z only'],['xyz','X / Y / Z']],'selected',style);
num('bins',t(33),24,2,80,1,style);num('size',t(30),defaults.size,1,14,.2,style);num('opacity',t(29),defaults.opacity,.1,1,.05,style);num('line',t(31),defaults.line,.3,5,.1,style);num('font',t(32),12,9,24,1,style);
num('renderLimit',words('Max displayed points (exports retain all)','最大显示点数（导出保留全部）'),12000,100,50000,100,style);
check('legend',words('Show main colour bar','显示主图色标'),true,style);check('selectedLabel',words('Selected-point label','选中点标签'),true,style);check('points',t(24),true,style);check('grid',t(25),true,style);check('axes',t(26),true,style);check('connect',t(27),false,style);check('gaps',t(28),false,style);check('dark',t(62),false,style);
select('template',t(44),[['custom','Custom'],['single','APS-style single · 86 mm'],['double','APS-style double · 172 mm'],['nature-single','Nature-style single · 89 mm'],['nature-double','Nature-style double · 183 mm'],['presentation','Presentation · 16:9'],['poster','Poster']],'custom',style);
num('width',words('Figure export width (px)','导出图宽度（像素）'),2400,600,6000,100,style);
num('ratio',words('Figure width / height','图宽／高'),1.7,.8,3,.1,style);
check('showSigma',t(42),true,style);select('notation',t(43),[['plusminus','±'],['parentheses','( )']],'plusminus',style);
button('reset-style',t(20),style,()=>{resetStyle();scheduleRender();});
const overlay=section(t(66));
const overlayKeys=[['magic','Magic Z/N'],['isomer','Isomer records'],['r','r-process'],['rp','rp-process'],['sn','Sₙ boundary'],['s2n','S₂ₙ boundary'],['sp','Sₚ boundary'],['s2p','S₂ₚ boundary']];
for(const [k,n] of overlayKeys)check('ov-'+k,n,false,overlay);
overlay.append(mk('small',{text:words('Boundaries require an actual neighbouring sign change; missing values are gaps. Process paths are the existing chart reference paths, not new network predictions.','边界须有相邻点符号变化；缺失值保留间断。过程路径来自现有核素图，并非新的反应网络计算。')}));
const cameraControls=section(words('Rotation, pan and zoom','旋转、平移及缩放'));
num('az',t(53),defaults.camera.az,-180,180,1,cameraControls);num('el',t(54),defaults.camera.el,-85,85,1,cameraControls);num('zoom',t(55),1,.25,5,.05,cameraControls);
num('panX',words('Horizontal pan (px)','水平平移（px）'),0,-2000,2000,5,cameraControls);num('panY',words('Vertical pan (px)','竖直平移（px）'),0,-2000,2000,5,cameraControls);
const shortcutBar=mk('div',{class:'ns-shortcut-bar'});
content.append(shortcutBar);
const keyboard=mk('input',{type:'text',inputmode:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false','data-studio':'shortcut-input','aria-label':words('Studio letter shortcuts','工作台字母快捷键'),placeholder:words('Type r, x, y, z, v, e, m, +, −','输入 r、x、y、z、v、e、m、+、−')});
keyboard.hidden=true;
const keyHelp=mk('span',{class:'zg-small',role:'status','aria-live':'polite'});
const showKeyboard=()=>{keyboard.hidden=false;keyboard.focus();};
button('keyboard',words('Keyboard shortcuts','键盘快捷键'),shortcutBar,showKeyboard);
for(const [id,title,key] of [['left','←','ArrowLeft'],['right','→','ArrowRight'],['up','↑','ArrowUp'],['down','↓','ArrowDown'],['plus','+','+'],['minus','−','-'],['home',words('Fit','复位'),'r'],['xy','XY','x'],['xz','XZ','y'],['yz','YZ','z'],['3d','3D','v'],['bar',words('Colour bar','色标'),'b']])button('key-'+id,title,shortcutBar,()=>studioKey(key));
button('keyboard-close',words('Close keyboard','关闭键盘'),shortcutBar,()=>{keyboard.blur();keyboard.hidden=true;});
shortcutBar.append(keyboard,keyHelp);
shortcutBar.append(mk('small',{class:'zg-small',text:words('Touch: drag to rotate, use arrows/zoom buttons, or double tap a plot for the letter-input field. r fit · x/y/z projections · v 3D · e errors · m markers.','触屏：拖动旋转，或使用箭头及缩放按钮；双击图形打开字母输入。r 复位；x/y/z 投影；v 三维；e 误差棒；m 标记。')}));
const plotHost=mk('div',{class:'ns-panels','data-studio-panels':''});content.append(plotHost);
const detail=mk('div',{class:'ns-detail','data-studio-detail':'','aria-live':'polite'});content.append(detail);
const detailBar=mk('div',{class:'ns-bar'});content.append(detailBar);
const openCard=button('open-card',t(35),detailBar,()=>{if(selected&&api.select(selected.row))root.querySelector('.nc-card')?.scrollIntoView({block:'start'});});openCard.disabled=true;
const exportBar=section(t(40),true);
select('exportView',words('Export figure view','导出图形视图'),[['main','Main plot'],['xy','XY / N–Z view'],['xz','XZ / N–A view'],['yz','YZ / Z–A view']],'main',exportBar);
const formats=['csv','txt','xlsx','png','svg','pdf'];
for(const f of formats)button(f,'↓ '+f.toUpperCase(),exportBar,()=>exportPanel(f));
button('bins-csv',t(52),exportBar,()=>exportBins());
select('barOrientation',words('Separate colour-bar orientation','独立色标方向'),[['horizontal','Horizontal'],['vertical','Vertical']],'horizontal',exportBar);
button('bar-svg',words('Colour bar SVG','色标 SVG'),exportBar,()=>exportBarOnly('svg'));
button('bar-png',words('Colour bar PNG','色标 PNG'),exportBar,()=>exportBarOnly('png'));
button('bar-csv',words('Colour scale CSV','色标数值 CSV'),exportBar,()=>exportBarOnly('csv'));
exportBar.append(mk('small',{text:words('Colour-bar export uses the selected figure view even when its colour bar is hidden. Bin-table export follows that view; point data retain the selected physical coordinates and source identity.','独立色标导出随选定图形，即使图中色标关闭。分箱导出对应选定视图；点数据保留物理坐标与来源。')}));
button('save-settings',t(38),exportBar,()=>saveSettings());
const settingsFile=mk('input',{type:'file',accept:'.txt,.tsv','data-studio':'settings-file','aria-label':t(39)});exportBar.append(settingsFile);
button('load-settings',t(39),exportBar,()=>settingsFile.click());
settingsFile.onchange=async()=>{try{const f=settingsFile.files?.[0];if(!f)return;if(f.size>16000000)throw Error('Settings file too large');await restoreSettings(await f.text());}catch(e){actionError(e);}finally{settingsFile.value='';}};

const diff=section(words('Uncertainty & covariance difference calculator','不确定度与协方差差值计算器'));
num('diffA','x','', '', '', 'any',diff);num('diffSA','σ(x)','',0,'','any',diff);
num('diffB','y','', '', '', 'any',diff);num('diffSB','σ(y)','',0,'','any',diff);
num('diffRho','ρ(x,y) (−1 … 1)','',-1,1,'any',diff);
diff.append(mk('small',{text:words('Use the same physical quantity and units. Blank correlation means unknown covariance. No automatic significance for AME/NuDat or cross-edition differences.','须使用同一物理量及单位。相关系数留空表示协方差未知。AME/NuDat 或不同评价版本的差值不自动计算显著性。')}));
const diffResult=mk('p',{'data-studio-difference':'',class:'zg-small',role:'status'});diff.append(diffResult);
const calcDifference=()=>{const q=C.difference(...['diffA','diffSA','diffB','diffSB','diffRho'].map(k=>C.number(v(k))));diffResult.textContent=q?'Δ = '+formatD(C.datum(q.value,q.sigma))+' · '+q.basis+(q.significance===null?'':' · Δ/σ = '+q.significance.toPrecision(6)):'—';};
for(const k of ['diffA','diffSA','diffB','diffSB','diffRho'])control[k].oninput=calcDifference;
button('difference-calculate',words('Calculate difference','计算差值'),diff,calcDifference);

const reset=section(words('Independent existing chart resets','独立重置原核素图控件'));
button('reset-chart',t(56),reset,()=>api.reset('chart'));button('reset-chain',t(57),reset,()=>api.reset('plot'));button('reset-chart-filters',t(19),reset,()=>api.reset('filters'));
button('clear-my-data',t(58),reset,()=>{api.reset('import');if(values()==='mine'||values()==='chain'||values()==='residual')changeSource(true);});

 // Plot-first UI. Move original controls so existing state, exports and handlers are retained.
 const quick=mk('div',{class:'ns-quick','data-studio-quick':''});
 quick.append(mk('h4',{text:localized('Quick plot setup')}));
 const quickGrid=mk('div',{class:'ns-quick-grid'});quick.append(quickGrid);
 const moveField=(k,dest)=>{const a=control[k]?.closest('label');if(a)dest.append(a);};
 const moveAction=(k,dest)=>{const a=content.querySelector('[data-studio-action="'+k+'"]');if(a)dest.append(a);};
 for(const k of ['source','scientificExample','x','y','z','mode','plane','histMetric','binMode','legend','tickLabels','nuclideLabels','magicPoints','composite','sharedLegend','mainGeometry'])moveField(k,quickGrid);
 const quickActions=mk('div',{class:'ns-quick-actions'});quick.append(quickActions);
 for(const k of ['reapply-scientific','refresh','reset-view','reset-filters','save-settings','load-settings'])moveAction(k,quickActions);
 button('show-projections',localized('Show three nuclear projections'),quickActions,()=>{set('sideBasis','nuclear');set('sideLayout','wide');for(const q of ['xy','xz','yz'])set('side-'+q,true);scheduleRender();});
 button('quick-nuclear-scatter',localized('Three 2D scatter planes'),quickActions,()=>nuclearPreset('scatter'));
 moveField('dragLayers',quickGrid);moveField('dragTarget',quickGrid);
 button('quick-composite',localized('Composite 3D + three projections'),quickActions,()=>enableComposite());
 button('quick-free-overlay',localized('Free overlay'),quickActions,()=>enableComposite(true));
 button('quick-3d-walls',localized('Independent 3D wall offsets and opacity'),quickActions,()=>{if(v('mode').startsWith('heat-')||v('mode')==='hist1d')set('mode','scatter');set('plane','3d');set('wallIndependent',true);set('wallLabels',true);for(const q of projectionIds)set('wall-'+q,true);scheduleRender();});
 const compositeQuick=mk('div',{class:'ns-grid','data-studio-composite-quick':''});quick.append(compositeQuick);compositeQuick.hidden=true;compositeQuick.style.display='none';
 for(const k of ['compositeMain','compositeLayout','composite-xy','composite-xz','composite-yz'])moveField(k,compositeQuick);
 button('edit-composite',localized('Composite layer layout'),compositeQuick,()=>{const d=compositeControls.parentElement;d.open=true;d.closest('[data-studio-advanced]').open=true;d.scrollIntoView({block:'nearest'});});
 button('hide-projections',localized('Hide projections'),quickActions,()=>{for(const q of ['xy','xz','yz'])set('side-'+q,false);scheduleRender();});
 button('enlarge-plot',localized('Enlarge plot area'),quickActions,()=>{set('plotHeight',Math.min(1200,Math.max(740,Math.round(window.innerHeight*.84),cap('plotHeight',560,340,1200))));set('sideHeight',Math.min(1200,Math.max(600,cap('sideHeight',480,340,1200))));set('sideLayout','wide');scheduleRender();});
 quick.append(scientificNote);
 const modeHint=mk('p',{class:'ns-mode-hint','data-studio-mode-hint':'','aria-live':'polite'});quick.append(modeHint);
 const help=mk('details',{class:'ns-inline-help','data-studio-help':''});help.append(mk('summary',{text:localized('Reading and navigating the plots')}));
 for(const line of ['Choose source and axes, then a plot type. For nuclear landscapes choose N, Z and an observable; select unit bins and single cell value.','Drag to rotate. Shift-drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Click or tap a point or cell to inspect it.','Drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Fit restores the full range.','Click or tap an occupied bin. Use the axis filters to select a smaller range.','Hidden colour bars do not change the colour scale. Missing values are not zero; duplicate records need an explicitly chosen statistic.','Screen height is independent of export dimensions. Appearance controls do not change the underlying data.'])help.append(mk('p',{text:localized(line)}));
 quick.append(help,status);
 const provenance=mk('details',{class:'ns-inline-help','data-studio-source-details':''});provenance.append(mk('summary',{text:localized('Source and uncertainty conventions')}),sourceInfo);quick.append(provenance,shortcutBar);
 const appearance=section(localized('Appearance and markers')),columnsStyle=section(localized('Column geometry and nuclear bins')),canvasStyle=section(localized('Canvas and publication output'));
 for(const k of ['palette','marker','size','sizecol','opacity','line','font','autoMarker','overlayScale','overlayOpacity','points','grid','axes','selectedLabel','highlightLabel','labelValues','labelBudget','autoLabelDensity','connect','gaps','dark','errorMode','colour'])moveField(k,appearance);
 for(const k of ['histBase','histTiles','histMarkers','barWidth','columnOpacity','barEdges','zAspect','magicGuides','magicGuideLabels','magicN','magicZ','referenceNZ','deltaGuide','deltaNZ','chainGuide','chainNumber','highlightNuclide','equalNuclear','bins','histAxis','weight'])moveField(k,columnsStyle);
 for(const k of ['plotHeight','sideHeight','sideLayout','margin','titleVisible','template','width','ratio','renderLimit','notation','showSigma'])moveField(k,canvasStyle);
 const planeCards=mk('div',{class:'ns-plane-cards'});
 for(const q of ['xy','xz','yz']){const card=mk('div',{class:'ns-plane-card'});card.append(mk('strong',{text:q.toUpperCase()+' / '+physicalPair[q]}));for(const p of ['side-','side-mode-','bar-','mark-','labels-','wall-','wall-mark-'])moveField(p+q,card);planeCards.append(card);}
 projectionControls.append(planeCards);
 const advanced=mk('details',{class:'ns-advanced','data-studio-advanced':''});advanced.append(mk('summary',{text:localized('Advanced settings')}));
 for(const group of [axes,panelControls,appearance,columnsStyle,canvasStyle,style,projectionControls,compositeControls,overlay,cameraControls,local,exportBar,diff,reset]){const d=group.parentElement;d.open=false;advanced.append(d);}
 if(!exampleControls.children.length)exampleControls.parentElement.remove();else advanced.append(exampleControls.parentElement);
 content.insertBefore(quick,content.firstChild);quick.after(plotHost,detail,detailBar,advanced);
 if(!bar.children.length)bar.remove();else advanced.append(bar);
 const hover=mk('div',{class:'ns-hover-inspect','data-studio-hover':'','aria-hidden':'true'});hover.hidden=true;content.append(hover);
 let selectedView='main';
 function binCaption(b){const range=(lo,hi)=>'['+fmt(lo)+', '+fmt(hi)+']';const parts=[b.x0Raw!=null?'X '+range(b.x0Raw,b.x1Raw):b.loRaw!=null?range(b.loRaw,b.hiRaw):'',b.y0Raw!=null?'Y '+range(b.y0Raw,b.y1Raw):'',localized('Count')+': '+fmt(b.count)];for(const k of ['height','value','height_sigma','single_sigma','mean','weightedMean','median','std'])if(Object.hasOwn(b,k))parts.push(k+': '+fmt(b[k]));if(b.value_status==='multiple')parts.push(localized('Single value requires one finite record per cell; duplicates remain undefined. Counts and source rows are preserved.'));return parts.filter(Boolean).join(' · ');}
 function setModeHint(){const m=v('mode'),p=v('plane');const motion=m.startsWith('heat-')||m==='hist1d'?'Click or tap an occupied bin. Use the axis filters to select a smaller range.':p==='3d'||m==='hist3d'?'Drag to rotate. Shift-drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Click or tap a point or cell to inspect it.':'Drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Fit restores the full range.';modeHint.textContent=(m==='hist3d'?localized(v('histMetric')==='value'?'Single-value columns show one finite source value per cell; grey outlines indicate undefined height.':'Count is records, not abundance. Other aggregates retain the original observable units; aggregate uncertainties are not inferred.')+' ':'')+localized(motion);}
 control.histMetric.title=localized('Count is records, not abundance. Other aggregates retain the original observable units; aggregate uncertainties are not inferred.');
 control.legend.title=localized('Hidden colour bars do not change the colour scale. Missing values are not zero; duplicate records need an explicitly chosen statistic.');
 setModeHint();

function syncCamera(){set('az',camera.az);set('el',camera.el);set('zoom',camera.zoom);set('panX',camera.panX||0);set('panY',camera.panY||0);}
function clearFilters(){for(const k of ['xmin','xmax','ymin','ymax','zmin','zmax'])set(k,'');set('parity','all');set('measured',false);}
function resetStyle(){resetComposite();root.zgSetUncertaintyDisplay?.(true,'plusminus');for(const k of ['mode','plane','palette','marker','size','opacity','line','font','bins','renderLimit','margin','binMode'])set(k,defaults[k]);for(const k of ['points','grid','axes','legend','selectedLabel','tickLabels','highlightLabel','magicGuideLabels'])set(k,true);for(const k of ['connect','gaps','dark','magicPoints','nuclideLabels','labelValues'])set(k,false);set('labelBudget',24);set('template','custom');set('width',2400);set('ratio',1.7);set('titleVisible',true);set('equalNuclear',true);set('exportView','main');set('heatOverlay',false);for(const q of ['xy','xz','yz']){set('side-'+q,false);set('wall-'+q,false);set('mark-'+q,true);set('wall-mark-'+q,true);set('bar-'+q,true);set('labels-'+q,true);set('side-mode-'+q,'inherit');}set('mark-3d',true);set('mark-walls',true);for(const [k,x] of Object.entries({histMetric:'count',histBase:'xy',histTiles:false,histMarkers:false,sideBasis:'axes',sideMode:'scatter',sideLegend:true,wallOffset:0,wallOpacity:.38,wallPoints:true,barOrientation:'horizontal'}))set(k,x);for(const [k,x] of Object.entries({plotHeight:560,sideHeight:480,sideLayout:'wide',zAspect:.85,barWidth:.84,columnOpacity:.98,barEdges:true,autoMarker:true,overlayScale:.65,overlayOpacity:.75,magicGuides:false,highlightNuclide:''}))set(k,x);set('histAxis',2);set('errorMode','selected');set('group','Z');resetCameras();}
function selections(){return [v('x'),v('y'),v('z')];}
function enabledExtras(){return on('multi')?[v('extra1'),v('extra2'),v('extra3')].filter(k=>k&&k!==v('z')):[];}
function allKeys(){return [...new Set(selections().concat(enabledExtras(),v('colour'),v('sizecol'),v('weight')).filter(Boolean))];}
function activeOverlays(){return overlayKeys.map(x=>x[0]).filter(k=>on('ov-'+k));}
function cols(){return dataset?.columns||[];}
function col(k){return cols().find(c=>c.key===k)||{key:k,label:k,unit:''};}
function label(k){const c=col(k);return c.label+(c.unit?' ['+c.unit+']':'');}
function populateColumns(columns,resetAxes=false){
 const choices=columns.map(c=>[c.key,c.label+(c.unit?' ['+c.unit+']':'')]);
 if(!choices.length)throw Error('No columns available');
 const previous=Object.fromEntries(['x','y','z','colour','sizecol','weight','extra1','extra2','extra3'].map(k=>[k,v(k)]));
 const has=k=>choices.some(x=>x[0]===k);
 const named=name=>columns.find(c=>c.label.trim().toLowerCase()===name.toLowerCase())?.key;
 const defX=has('N')?'N':named('N')||columns[0].key,defY=has('Z')?'Z':named('Z')||columns[Math.min(1,columns.length-1)].key;
 const defZ=has('delta')?'delta':has('me')?'me':has('ex')?'ex':has('value')?'value':named('value')||columns.find(c=>/^value \[/.test(c.label))?.key||columns.find(c=>!C.integerColumn(c.key,c.label)&&c.key!==defX&&c.key!==defY)?.key||columns[Math.min(2,columns.length-1)].key;
 for(const [k,d] of [['x',defX],['y',defY],['z',defZ]])opts(control[k],choices,!resetAxes&&has(previous[k])?previous[k]:d);
 opts(control.colour,[['',localized('Same as panel Z')],...choices],!resetAxes&&has(previous.colour)?previous.colour:'');
 opts(control.sizecol,[['',localized('Fixed size')],...choices],!resetAxes&&has(previous.sizecol)?previous.sizecol:'');
 opts(control.weight,[['',localized('Unit weight')],...choices],!resetAxes&&has(previous.weight)?previous.weight:'');
 for(let i=1;i<=3;i++)opts(control['extra'+i],[['','—'],...choices],!resetAxes&&has(previous['extra'+i])?previous['extra'+i]:'');
 if(resetAxes){clearFilters();for(const k of ['xscale','yscale','zscale'])set(k,'linear');}
}
// Compare only unambiguous ground-state mass-derived observables, with explicit units.
const comparisonQuantities={
 'NuDat3_ground_state_mass_excess.csv':'me',
 'NuDat3_binding_energy_per_nucleon.csv':'bea',
 'NuDat3_neutron_separation_energy.csv':'sn',
 'NuDat3_two_neutron_separation_energy.csv':'s2n',
 'NuDat3_proton_separation_energy.csv':'sp',
 'NuDat3_two_proton_separation_energy.csv':'s2p',
 'NuDat3_Q_beta_minus.csv':'qbm',
 'NuDat3_Q_electron_capture.csv':'qec',
 'NuDat3_Q_alpha.csv':'qa',
 'NuDat3_Q_double_beta_minus.csv':'q2bm',
 'NuDat3_Q_double_EC.csv':'q2ec'
};
function publicExampleMeta(p){
 const name=String(p.filename||'');
 if(name==='JYFLTRAP_2021_2026_mass_excess.csv')return {...p,label:'JYFLTRAP 2021–2026 · mass excess',source:'',note:'Selected measurement compilation; provisional entries and unresolved nuclear states are identified. Not an evaluated mass table.'};
 if(name==='JYFLTRAP_2021_2026_scope.csv')return {...p,source:'',note:'Measurement coverage and reported state-resolution flags. A coverage flag is not a mass value.'};
 return p;
}
async function loadExample(id){
 const p=exampleMap.get(id);if(!p)throw Error('Unknown example');
 const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)throw Error('Example data unavailable');
 if(!/^[A-Za-z0-9_]+\.csv$/.test(p.filename))throw Error('Invalid example filename');
 const url=new URL(p.filename,new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error('Example outside this website');
 const response=await fetch(url);if(!response.ok)throw Error('Example HTTP '+response.status);
 let d=C.importTable(await response.text(),p.label),note=p.note||'';
 const refKey=comparisonQuantities[p.filename],obs=d.columns.find(c=>c.label.toLowerCase()==='value');
 if(refKey&&obs&&['keV','keV/nucleon'].includes(obs.unit)){
  try{
   const descriptor=api.columns('ame').find(c=>c.key===refKey),expected=obs.unit==='keV/nucleon'?'MeV/nucleon':'MeV';
   if(descriptor?.unit===expected){
    const ref=await api.read('ame',[refKey]);
    if(refKey==='me'||ref.availability==='ready'){
     d=C.joinReference(d,ref,obs.key,refKey,1000,ref.edition+' '+descriptor.label);
     note+=' · Cross-source covariance unavailable; combined uncertainty is not assigned.';
    }else note+=' · Evaluated reactions are still loading or unavailable; comparison not generated. Refresh after hydration.';
   }
  }catch(e){note+=' · Reference comparison unavailable.';}
 }
 return {...d,edition:'snapshot',availability:'source snapshot',precision:'source',note,reference:p.source||'',observableLabel:p.filename.includes('E2plus')?'E(2₁⁺)':({'AME2026_dVpn_94Ag_region.csv':'δVₚₙ · AME2026-derived','Literature_94Ag_dVpn_ft_2026.csv':'δVₚₙ · ft-estimated 94Ag ground-state mass (not directly measured)','UserScenario_100Sn_S2n.csv':'S₂ₙ · user-defined scenario (not measured)','UserScenario_94mAg_Ex.csv':'Eₓ · user-defined scenario (not measured)','AME2026_S2n_scientific_example.csv':'S₂ₙ','NUBASE2026_first_long_lived_isomer.csv':'First eligible isomer Eₓ','LiveChart_ground_state_magnetic_moment.csv':'Magnetic moment μ','LiveChart_ground_state_charge_radius.csv':'RMS charge radius'})[p.filename]||p.label.replace(/^NuDat 3 · /,'')};
}

const comparisonSpec={
 'NuDat3_ground_state_mass_excess.csv':['me','keV',1000],
 'NuDat3_binding_energy_per_nucleon.csv':['bea','keV/nucleon',1000],
 'NuDat3_neutron_separation_energy.csv':['sn','keV',1000],
 'NuDat3_two_neutron_separation_energy.csv':['s2n','keV',1000],
 'NuDat3_proton_separation_energy.csv':['sp','keV',1000],
 'NuDat3_two_proton_separation_energy.csv':['s2p','keV',1000],
 'NuDat3_Q_beta_minus.csv':['qbm','keV',1000],
 'NuDat3_Q_electron_capture.csv':['qec','keV',1000],
 'NuDat3_Q_alpha.csv':['qa','keV',1000],
 'NuDat3_Q_double_beta_minus.csv':['q2bm','keV',1000],
 'NuDat3_Q_double_EC.csv':['q2ec','keV',1000],
 'JYFLTRAP_2021_2026_mass_excess.csv':['me','keV',1000],
 'JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv':['me','keV',1000]
};
async function loadComparison(id){
 const name=id.slice('compare:'.length),spec=comparisonSpec[name],p=exampleMap.get('example:'+name);
 if(!spec||!p)throw Error('Comparison source unavailable');
 const [k,unit,factor]=spec,external=await loadExample('example:'+name);
 const col=external.columns.find(c=>(c.label==='value'||c.label==='value ['+unit+']')&&c.unit===unit);
 if(!col)throw Error('Comparison units or value column do not match the reviewed mapping: '+unit);
 const ref=await api.read('ame',['Z','N','A',k],[]);
 if(k!=='me'&&ref.availability!=='ready')throw Error('Wait for the evaluated reaction table, then refresh this comparison');
 const referenceColumn=ref.columns.find(c=>c.key===k);
 if(!referenceColumn||referenceColumn.unit!==(unit==='keV/nucleon'?'MeV/nucleon':'MeV'))throw Error('Reference quantity unit mismatch');
 const edition=ref.edition,joined=C.compareRows(ref.rows,external.rows,{referenceKey:k,externalKey:col.key,referenceFactor:factor,edition,externalLabel:p.label,unit,allowCoordinate:name.startsWith('NuDat3_')});
 return {...joined,source:id,edition,precision:'full source values',availability:'matched ground-state coordinates',note:'External − reference. Cross-source covariance unavailable; marginal uncertainties remain separate.'+(name.startsWith('JYFLTRAP_2021_2026')?' Selected measurement compilation includes provisional entries.':''),reference:p.source||''};
}

async function changeSource(resetAxes=true){
 const token=++seq,id=values();loading=true;host.dataset.studioPhase='source';state('loading',sourceLabel());selected=null;selectedBin=null;prepared=[];scenes=[];plotHost.replaceChildren();
 try{
  if(id==='local'){if(!localData)throw Error('Apply a local table first');dataset=localData;}
  else if(id.startsWith('example:')||id.startsWith('compare:')){const d=await (id.startsWith('compare:')?loadComparison(id):loadExample(id));if(token!==seq)return;dataset=d;}
  else dataset={columns:api.columns(id),rows:[],source:id};
  if(token!==seq)return;
  dataset={...dataset,selectionId:id};populateColumns(dataset.columns,resetAxes);loading=false;await refresh();
 }catch(e){if(token===seq)fail(e);}
}
async function refresh(){
 if(!ready||!dataset||loading)return;
 const token=++seq,id=values(),keys=allKeys();if(!keys.length)return;loading=true;host.dataset.studioPhase='read';state('loading',sourceLabel());
 try{
  if(id!=='local'&&!id.startsWith('example:')&&!id.startsWith('compare:')){const d=await api.read(id,keys,activeOverlays());if(token!==seq)return;dataset={...d,selectionId:id};}
  if(token!==seq)return;
  host.dataset.studioPhase='prepare';
   const limits=['x','y','z'].map(k=>[C.number(v(k+'min')),C.number(v(k+'max'))]);
  if(limits.some(([a,b])=>a!==null&&b!==null&&a>b))throw Error('Minimum must not exceed maximum');
  const scale=['xscale','yscale','zscale'].map(v),zkeys=[v('z'),...new Set(enabledExtras())];
  const gate=root.zgGetCoordinateGate?.(),sourceRows=dataset.rows;
  const gatedRows=gate?.enabled?sourceRows.filter(r=>window.ZGChainPlot.inCoordinateGate(gate,r.Z,r.N)):sourceRows;
  const gateExcluded=sourceRows.length-gatedRows.length;
  prepared=zkeys.map(z=>{const keys=[v('x'),v('y'),z],colourKey=v('colour')||z,p=C.prepare(gatedRows,{keys,scales:scale,limits:z===v('z')?limits:[limits[0],limits[1],[]],parity:v('parity'),measured:on('measured'),colourKey});if(gate?.enabled){p.total=sourceRows.length;p.excluded.coordinateGate=gateExcluded;}return {keys,scales:scale,colourKey,prep:p};});
  if(on('common')&&prepared.length>1){for(const q of prepared){q.preCommonCount=q.prep.points.length;q.sourceCount=q.prep.total;}const cohort=new Set(prepared[0].prep.points.map(p=>p.row));for(const q of prepared.slice(1)){const keep=new Set(q.prep.points.map(p=>p.row));for(const row of cohort)if(!keep.has(row))cohort.delete(row);}for(const q of prepared){const before=q.prep;const shared=C.prepare(gatedRows.filter(row=>cohort.has(row)),{keys:q.keys,scales:scale,colourKey:q.colourKey});shared.total=before.total;shared.excluded={...before.excluded,cohort:before.points.length-shared.points.length};q.prep=shared;}}
  const old=Number(v('active'))||0;opts(control.active,prepared.map((p,i)=>[String(i),t(65)+' '+(i+1)+' · '+col(p.keys[2]).label]),String(Math.min(old,prepared.length-1)));active=Number(v('active'))||0;
  selected=null;selectedBin=null;dirty=false;loading=false;sourceInfo.textContent=[t(68)+': '+sourceLabel(),dataset.edition,dataset.precision||'full',dataset.availability,dataset.note,dataset.reference].filter(Boolean).join(' · ');
  rebuildPanels();render();showDetail();
 }catch(e){if(token===seq)fail(e);}
}
function requestRefresh(){if(!ready||!dataset||dataset.selectionId!==values())return;seq++;loading=false;refresh();}

function plotViewData(panel,view='main'){
 const keys=panel.keys,labels=keys.map(k=>col(k).label==='value'&&dataset?.observableLabel?dataset.observableLabel:col(k).label),units=keys.map(k=>col(k).unit),scales=panel.scales,integerAxes=keys.map(k=>C.integerColumn(k,col(k).label));
 if(view!=='main'&&v('sideBasis')==='nuclear'){
  const pair={xy:'nz',xz:'na',yz:'za'}[view],xy=C.nuclearPairs[pair];
  if(!xy)throw Error('Unknown physical projection');
  return {prep:C.nuclearPlane(panel.prep,pair),labels:[...xy,labels[2]],units:['','',units[2]],scales:['linear','linear',scales[2]],integerAxes:[true,true,integerAxes[2]],plane:'xy',title:xy.join('–')};
 }
 return {prep:panel.prep,labels,units,scales,integerAxes,plane:view==='main'?'xy':view,title:view==='main'?'Main':view.toUpperCase()};
}
function styleOptions(panel,index,view='main'){
 const d=plotViewData(panel,view),{labels,units,scales,integerAxes}=d,mode=view==='main'?v('mode'):sideModeFor(view),plane=mode==='hist3d'?'3d':view==='main'?v('plane'):d.plane,markPlane=view==='main'?(mode==='hist3d'?v('histBase'):mode.startsWith('heat-')&&plane==='3d'?'xy':plane):view;
 const overlayKeys=activeOverlays(),markersOn=on('mark-'+markPlane),mainView=view==='main',markerOverride=mainView?'inherit':v('side-marker-'+view),sizeMultiplier=mainView?1:cap('side-size-'+view,1,.4,2.5),opacityMultiplier=mainView?1:cap('side-opacity-'+view,1,.1,1);
 return {camera:{...cameraFor(view)},mode,plane,scales,labels,units,integerAxes,colourInteger:C.integerColumn(panel.colourKey,col(panel.colourKey).label),binMode:v('binMode'),histMetric:v('histMetric'),histBase:view==='main'?v('histBase'):d.plane,histTiles:on('histTiles'),histMarkers:on('histMarkers'),equalNuclear:on('equalNuclear'),wallOffset:cap('wallOffset',0,0,.25),wallOpacity:cap('wallOpacity',.38,.05,1),wallOffsets:on('wallIndependent')?Object.fromEntries(projectionIds.map(q=>[q,cap('wall-offset-'+q,0,0,.25)])):null,wallOpacities:on('wallIndependent')?Object.fromEntries(projectionIds.map(q=>[q,cap('wall-opacity-'+q,.38,.05,1)])):null,wallLabels:on('wallLabels'),wallLabelVisible:Object.fromEntries(projectionIds.map(q=>[q,on('wall-label-'+q)])),wallLabelX:Object.fromEntries(projectionIds.map(q=>[q,cap('label-x-'+q,0,-120,120)+cap('wall-label-x-'+q,0,-120,120)])),wallLabelY:Object.fromEntries(projectionIds.map(q=>[q,cap('label-y-'+q,0,-120,120)+cap('wall-label-y-'+q,0,-120,120)])),wallMarkerSize:Object.fromEntries(projectionIds.map(q=>[q,cap('wall-size-'+q,1,.5,5)])),wallLineWidth:Object.fromEntries(projectionIds.map(q=>[q,cap('wall-line-'+q,.8,.2,3)])),wallMarkerShape:Object.fromEntries(projectionIds.map(q=>[q,v('wall-shape-'+q)])),wallMarkerOutline:Object.fromEntries(projectionIds.map(q=>[q,on('wall-outline-'+q)])),wallForeground:Object.fromEntries(projectionIds.map(q=>[q,on('wall-front-'+q)])),mainGeometry:!mainView||on('mainGeometry'),wallPoints:on('wallPoints'),margin:cap('margin',.03,0,.18),zAspect:cap('zAspect',.85,.35,2.5),barWidth:cap('barWidth',.84,.2,1),barEdges:on('barEdges'),columnOpacity:cap('columnOpacity',.98,.15,1),autoMarker:on('autoMarker'),overlayScale:cap('overlayScale',.65,.3,2),overlayOpacity:cap('overlayOpacity',.75,.1,1),magicGuides:on('magicGuides'),magicGuideLabels:on('magicGuideLabels'),magicPoints:on('magicPoints'),magicN:on('magicN'),magicZ:on('magicZ'),referenceNZ:on('referenceNZ'),deltaGuide:on('deltaGuide'),deltaNZ:Math.round(cap('deltaNZ',0,-200,300)),chainGuide:v('chainGuide'),chainNumber:Math.round(cap('chainNumber',50,0,350)),autoLabelDensity:on('autoLabelDensity'),labelOffsetX:cap('label-x-'+view,0,-120,120),labelOffsetY:cap('label-y-'+view,0,-120,120),tickLabels:on('tickLabels'),nuclideLabels:on('nuclideLabels')&&(view==='main'||on('labels-'+view)),labelValues:on('labelValues'),labelBudget:cap('labelBudget',24,1,80),labelNotation:root.dataset.uncertaintyNotation||'plusminus',labelSigma:root.dataset.uncertaintyVisible!=='false',highlightLabel:on('highlightLabel')&&(view==='main'||on('labels-'+view)),highlightNuclide:v('highlightNuclide'),metricLabels:Object.fromEntries(Object.entries(C.histogramMetrics).map(([k,s])=>[k,localized(s)])),titleVisible:on('titleVisible'),wallPlanes:view==='main'?['xy','xz','yz'].filter(k=>on('wall-'+k)):[],wallOverlays:on('mark-walls'),wallOverlayPlanes:['xy','xz','yz'].filter(k=>on('wall-mark-'+k)),markersOn,heatOverlay:on('heatOverlay')&&markersOn,palette:v('palette'),marker:markerOverride==='inherit'?v('marker'):markerOverride,opacity:Math.max(.1,cap('opacity',.85,.1,1)*opacityMultiplier),size:Math.min(14,Math.max(1,cap('size',3.8,1,14)*sizeMultiplier)),line:cap('line',1.3,.3,5),font:Math.max(9,Math.min(24,cap('font',12,9,24)*cap('layer-font-'+view,1,.75,2))),bins:cap('bins',24,2,80),histAxis:Number(v('histAxis')),renderLimit:cap('renderLimit',12000,100,50000),group:v('group'),weightKey:v('weight'),errorMode:v('errorMode'),axes:on('axes'),grid:on('grid'),points:on('points'),legend:view==='main'?on('legend'):sideBarVisible(view),labelsVisible:on('selectedLabel')&&(view==='main'||on('labels-'+view)),connect:on('connect'),adjacent:!on('gaps'),dark:on('dark'),sizeKey:v('sizecol'),sizeDomain:v('sizecol')?C.extent(panel.prep.points.map(p=>C.field(p.row,v('sizecol'))?.v)):null,selected:index===active?selected?.row.id:null,overlayKeys,title:(view==='main'?'':d.title+' · ')+(mode==='hist3d'?labels[2]:view==='main'?labels.join(' / '):labels[2]),colourLabel:label(panel.colourKey),emptyText:t(23),countLabel:t(21),meanLabel:t(22)};
}
function mainScene(panel,index,w,h){
 const main={prep:panel.prep,opt:styleOptions(panel,index)};
 if(!on('composite'))return R.build(main.prep,main.opt,w,h);
 const projections=projectionIds.filter(q=>on('composite-'+q)).map(q=>{
  const d=plotViewData(panel,q),style=styleOptions(panel,index,q);
  // The composite insets are 2D only. Keep the separately displayed 3D
  // histogram option intact; use the corresponding 2D single-value/mean map.
  if(style.mode==='hist3d'){const m=style.histMetric;style.mode=({value:'heat-value',count:'heat-count',weightedMean:'heat-weighted',mean:'heat-mean',median:'heat-median',min:'heat-min',max:'heat-max',std:'heat-std',sum:'heat-sum'})[m]||'heat-count';style.plane=d.plane;}
  return {id:q,prep:d.prep,opt:style};
 });
 const positions=Object.fromEntries(layerIds.map(q=>[q,{dx:cap('layer-dx-'+q,0,-100,100),dy:cap('layer-dy-'+q,0,-100,100),scale:cap('layer-scale-'+q,1,.25,2.5),widthFactor:cap('layer-width-'+q,1,.5,2),heightFactor:cap('layer-height-'+q,1,.5,2),order:cap('layer-order-'+q,layerIds.indexOf(q),0,20),opacity:cap('layer-opacity-'+q,1,.05,1),background:cap('layer-bg-'+q,1,0,1)}]));
 return R.compose(main,projections,w,h,{layout:v('compositeLayout'),mainVisible:on('compositeMain'),positions,sharedLegend:on('sharedLegend')});
}
function viewKey(view,k,is3D=false){
 const c=cameraFor(view);if(!c)return false;
 if(k==='r'||k==='Home')sideCameras[view]={...defaults.camera};
 else if(k==='+'||k==='=')c.zoom=Math.min(5,c.zoom*1.12);
 else if(k==='-'||k==='−')c.zoom=Math.max(.25,c.zoom/1.12);
 else if(k==='ArrowLeft'||k==='ArrowRight'){if(is3D)c.az=((c.az+(k==='ArrowLeft'?-5:5)+540)%360)-180;else c.panX+=k==='ArrowLeft'?-12:12;}
 else if(k==='ArrowUp'||k==='ArrowDown'){if(is3D)c.el=Math.max(-85,Math.min(85,c.el+(k==='ArrowUp'?5:-5)));else c.panY+=k==='ArrowUp'?-12:12;}
 else return false;
 scheduleRender();return true;
}
function projectionToolbar(q){
 const bar=mk('div',{class:'ns-view-toolbar','data-view-toolbar':q});
 for(const [key,label] of [['r',localized('Fit')],['+','+'],['−','−'],['ArrowLeft','←'],['ArrowRight','→'],['ArrowUp','↑'],['ArrowDown','↓']]){
  const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-view-key':key,text:label,'aria-label':q.toUpperCase()+' '+key});
  b.onclick=()=>viewKey(q,key,sideModeFor(q)==='hist3d');bar.append(b);
 }
 return bar;
}
function rebuildPanels(){
 plotHost.replaceChildren();
 prepared.forEach((p,i)=>{
  const panel=mk('div',{class:'ns-panel'}),title=mk('div',{class:'ns-panel-title',text:t(65)+' '+(i+1)+' · '+label(p.keys[2])}),canvas=mk('canvas',{width:960,height:560,tabindex:'0','aria-label':t(65)+' '+(i+1)+' '+label(p.keys[2]),'data-studio-canvas':i});
  panel.append(title,canvas,mk('p',{class:'ns-panel-note zg-small','data-studio-note':i}));plotHost.append(panel);
  attachPointer(canvas,i);
  const side=mk('div',{class:'ns-side-views','data-studio-side':i});panel.append(side);
  for(const q of ['xy','xz','yz']){const cv=mk('canvas',{width:600,height:420,tabindex:'0','aria-label':q.toUpperCase()+' projection','data-studio-projection':i+'-'+q}),box=mk('div',{class:'ns-side-panel','data-side-plane':q},[mk('div',{class:'ns-panel-title',text:q.toUpperCase()}),projectionToolbar(q),cv]);box.hidden=!on('side-'+q);side.append(box);attachPointer(cv,i,q);}
 });
}
function render(){
 if(!prepared.length||dirty||loading)return;
 host.dataset.studioPhase='render';setModeHint();hover.hidden=true;compositeQuick.hidden=!on('composite');compositeQuick.style.display=on('composite')?'flex':'none';
 const n=prepared.length;plotHost.classList.toggle('ns-multi',n>1);plotHost.classList.toggle('ns-wide-projections',v('sideLayout')==='wide');projectionScenes=Array.from({length:n},()=>({}));
 scenes=prepared.map((p,i)=>{
  const canvas=plotHost.querySelector('[data-studio-canvas="'+i+'"]'),w=Math.max(300,Math.round(canvas.getBoundingClientRect().width)||960),h=Math.max(cap('plotHeight',560,340,1200),Math.round(w/cap('ratio',1.7,.8,3))),scale=Math.min(2,window.devicePixelRatio||1);
  const scene=mainScene(p,i,w,h);canvas.width=Math.round(scene.width*scale);canvas.height=Math.round(scene.height*scale);canvas.style.aspectRatio=scene.width+' / '+scene.height;R.canvas(scene,canvas.getContext('2d'),scale);
  const u=p.prep.points.filter(p=>p.ds.some(d=>d.s===null)).length,e=p.prep.points.filter(p=>p.ds.some(d=>d.estimated||d.sigmaEstimated)).length;
  plotHost.querySelector('[data-studio-note="'+i+'"]').textContent=t(49)+': '+p.prep.points.length+'/'+p.prep.total+' · '+t(50)+': '+u+' · '+t(51)+': '+e+' · '+words('Not in selection','未纳入选择')+': '+Math.max(0,p.prep.total-p.prep.points.length)+(p.preCommonCount!=null?' · Common cohort '+p.prep.points.length+' of '+p.preCommonCount+' eligible / '+p.sourceCount+' source rows':'')+' · '+scene.note;
  canvas.dataset.composite=String(!!scene.composition);canvas.dataset.compositeLegendOwners=JSON.stringify(scene.layout?.composite?.legendOwners||{});canvas.dataset.dragLayers=String(on('dragLayers')&&!!scene.composition);canvas.style.cursor=on('dragLayers')&&scene.composition?'move':'';canvas.dataset.compositeLayers=JSON.stringify(scene.layout?.composite?.frames||[]);canvas.dataset.wallPositions=JSON.stringify(scene.wallPositions||{});canvas.dataset.projectedPointsByPlane=JSON.stringify(scene.projectedPointsByPlane||{});canvas.dataset.points=String(p.prep.points.length);canvas.dataset.rendered=String(scene.rendered);canvas.dataset.bins=String(scene.bins.length);canvas.dataset.errorBars=String(scene.errorBars);
  for(const q of ['xy','xz','yz']){
   const side=plotHost.querySelector('[data-studio-projection="'+i+'-'+q+'"]'),box=side?.parentElement;if(!box)continue;box.hidden=!on('side-'+q);if(box.hidden)continue;
   const sw=Math.max(300,Math.round(side.getBoundingClientRect().width)||w),sh=Math.max(cap('sideHeight',480,340,1200),Math.round(sw/cap('ratio',1.7,.8,3)));
   const d=plotViewData(p,q);box.querySelector('.ns-panel-title').textContent=d.title+' · '+sideModeFor(q);side.setAttribute('aria-label',d.title+' projection');
   const sub=R.build(d.prep,styleOptions(p,i,q),sw,sh);side.width=Math.round(sub.width*scale);side.height=Math.round(sub.height*scale);side.style.aspectRatio=sub.width+' / '+sub.height;R.canvas(sub,side.getContext('2d'),scale);projectionScenes[i][q]=sub;side.dataset.points=String(d.prep.points.length);side.dataset.rendered=String(sub.rendered);side.dataset.overlayMarks=String(sub.overlayMarks);side.dataset.magicMarks=String(sub.magicMarks);side.dataset.highlightMarks=String(sub.highlightMarks);side.dataset.pointLabels=String(sub.pointLabels);side.dataset.pointValueLabels=String(sub.pointValueLabels);side.dataset.compactLabels=String(sub.compactLabels);side.dataset.magicGuideCount=String(sub.magicGuideCount);side.dataset.coordinatePlane=d.title;side.dataset.equalNuclear=String(!!sub.layout?.equalNuclear);side.dataset.layout=JSON.stringify(sub.layout||{});side.dataset.bins=String(sub.bins.length);side.dataset.missingCoordinates=String(d.prep.planeExcluded||0);side.dataset.colourBar=String(!!sub.colourBar);side.dataset.colourBarVisible=String(sideBarVisible(q)&&!!sub.colourBar);side.dataset.plotMode=sideModeFor(q);side.dataset.camera=JSON.stringify(cameraFor(q));box.querySelector('[data-view-toolbar]').hidden=sideModeFor(q).startsWith('heat-');
  }
  canvas.dataset.colourBar=String(!!scene.colourBar);canvas.dataset.colourBarVisible=String(on('legend')&&!!scene.colourBar);canvas.dataset.histMetric=scene.histMetric||'';canvas.dataset.missingHeight=String(scene.missingHeight||0);canvas.dataset.overlayMarks=String(scene.overlayMarks);canvas.dataset.magicMarks=String(scene.magicMarks);canvas.dataset.highlightMarks=String(scene.highlightMarks);canvas.dataset.pointLabels=String(scene.pointLabels);canvas.dataset.pointValueLabels=String(scene.pointValueLabels);canvas.dataset.compactLabels=String(scene.compactLabels);canvas.dataset.magicGuideCount=String(scene.magicGuideCount);canvas.dataset.wallMarks=String(scene.wallMarks);canvas.dataset.wallMarksByPlane=JSON.stringify(scene.wallMarksByPlane);canvas.dataset.projectedPoints=String(scene.projectedPoints);canvas.dataset.integerAxes=JSON.stringify(styleOptions(p,i).integerAxes);canvas.dataset.layout=JSON.stringify(scene.layout||{});canvas.dataset.equalNuclear=String(!!scene.layout?.equalNuclear);
  return scene;
 });
 const p=prepared[active]?.prep,s=scenes[active];
 host.dataset.studioPoints=String(p?.points.length||0);host.dataset.studioRendered=String(s?.rendered||0);host.dataset.studioBins=String(s?.bins.length||0);host.dataset.studioPanels=String(prepared.length);host.dataset.studioMode=v('mode');host.dataset.studioPlane=v('plane');
 host.dataset.studioGate=root.dataset.nzGate||'';host.dataset.studioBinMode=v('binMode');host.dataset.studioProjections=['xy','xz','yz'].filter(k=>on('side-'+k)).join(',');host.dataset.studioMargin=String(cap('margin',.065,0,.18));
 host.dataset.studioPhase='complete';host.dataset.studioRevision=String(Number(host.dataset.studioRevision||0)+1);
  state(p?.points.length?'ready':'empty',t(49)+': '+(p?.points.length||0)+' / '+(p?.total||0));
}
function scheduleRender(){cancelAnimationFrame(renderFrame);renderFrame=requestAnimationFrame(()=>{renderFrame=0;try{render();}catch(e){fail(e);}});}
function showDetail(){
 detail.replaceChildren(mk('strong',{text:t(34)}));
 if(selected){
  detail.append(mk('p',{text:selected.row.label+(selected.row.state?' ['+selected.row.state+']':'')+' · '+selected.row.source+(selected.row.reference?' · '+selected.row.reference:'')}));
  if(selected.row.publication_status)detail.append(mk('p',{text:selected.row.publication_status==='provisional_compilation'?words('Provisional compilation; consult the cited publication.','暂定汇编值；请查阅原文。'):words('Published table','已发表表格')}));
  if(selected.row.sourceKind?.startsWith('User-defined hypothetical')){detail.append(mk('p',{text:words('User-defined hypothetical input — not a measurement; original evaluation unchanged.','用户假设输入，非实测；原始评价值保持不变。')}));if(selected.row.evaluatedValueRaw)detail.append(mk('p',{text:words('Evaluated baseline: ','原始评价值：')+formatD(C.measurement(selected.row.evaluatedValueRaw,selected.row.evaluatedSigmaRaw))+' keV · Δ = '+selected.row.scenarioShift+' keV'}));}
  if(selected.row.assignment_status)detail.append(mk('p',{text:words('State assignment: ','核态归属：')+selected.row.assignment_status}));
  const p=prepared[active];if(p){const d=plotViewData(p,selectedView);const hit=d.prep.points.find(q=>q.row===selected.row)||selected;for(let i=0;i<3;i++){const value=hit.ds[i];detail.append(mk('p',{text:d.labels[i]+(d.units[i]?' ('+d.units[i]+')':'')+': '+formatD(value)+(value?.basis?' · '+value.basis:'')}));}}
  openCard.disabled=!Number.isInteger(selected.row.Z)||!Number.isInteger(selected.row.N);
 }else if(selectedBin){
  detail.append(mk('p',{text:binCaption(selectedBin)}));for(const k of ['height_statistic','height_label','value_status','single_id','single_label'])if(selectedBin[k]!=null)detail.append(mk('p',{text:k+': '+selectedBin[k]}));openCard.disabled=true;
 }else{detail.append(mk('p',{text:words('Select a point or occupied bin.','请选择数据点或非空分箱。')}));openCard.disabled=true;}
}
function selectPick(canvas,i,e,view='main'){const scene=view==='main'?scenes[i]:projectionScenes[i]?.[view];if(!scene)return;const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*scene.width/b.width,y=(e.clientY-b.top)*scene.height/b.height,p=R.hitTest(scene,x,y,18),hitView=scene.composition?(p?.view||'main'):view;
 active=i;selectedView=hitView;set('active',i);set('exportView',scene.composition?'main':view);selected=p?.point?(prepared[i].prep.points.find(x=>x.row===p.point.row)||null):null;selectedBin=p?.bin||null;showDetail();scheduleRender();}
function studioKey(k){
 if(!ready||!prepared.length)return false;
 const low=String(k).toLowerCase(),view={x:'xy',y:'xz',z:'yz',v:'3d'}[low];
 if(view){set('plane',view);if(v('mode')==='hist3d'&&view!=='3d'||v('mode').startsWith('heat-')&&view==='3d')set('mode','scatter');}
 else if(low==='r'||k==='Home')camera={...defaults.camera};
 else if(k==='+'||k==='=')camera.zoom=Math.min(5,camera.zoom*1.12);
 else if(k==='-'||k==='−')camera.zoom=Math.max(.25,camera.zoom/1.12);
 else if(k==='ArrowLeft'||k==='ArrowRight'){if(v('plane')==='3d')camera.az=((camera.az+(k==='ArrowLeft'?-5:5)+540)%360)-180;else camera.panX+=k==='ArrowLeft'?-12:12;}
 else if(k==='ArrowUp'||k==='ArrowDown'){if(v('plane')==='3d')camera.el=Math.max(-85,Math.min(85,camera.el+(k==='ArrowUp'?5:-5)));else camera.panY+=k==='ArrowUp'?-12:12;}
 else if(low==='b')set('legend',!on('legend'));
 else if(low==='e')set('errorMode',v('errorMode')==='none'?'selected':'none');
 else if(low==='m')set('mark-'+v('plane'),!on('mark-'+v('plane')));
 else return false;
 syncCamera();keyHelp.textContent=words('Shortcut: ','快捷键：')+k;host.dataset.studioLastKey=k;scheduleRender();return true;
}
keyboard.addEventListener('keydown',e=>{if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'){keyboard.blur();keyboard.hidden=true;return;}if(studioKey(e.key)){e.preventDefault();keyboard.value='';}});
const consumeShortcutInput=()=>{const chars=Array.from(keyboard.value);keyboard.value='';for(const k of chars)studioKey(k);};
keyboard.addEventListener('input',e=>{if(!e.isComposing)consumeShortcutInput();});keyboard.addEventListener('compositionend',consumeShortcutInput);

function attachPointer(canvas,i,view='main'){
 const touches=new Map();let drag=null,lastTap=null,pinch=null,gesture=false;
 const modeFor=()=>view==='main'?v('mode'):sideModeFor(view),is3D=()=>modeFor()==='hist3d'||view==='main'&&v('plane')==='3d';
 const canMove=()=>!modeFor().startsWith('heat-')&&modeFor()!=='hist1d';
 const cam=()=>cameraFor(view),changed=()=>{if(view==='main')syncCamera();scheduleRender();};
 const pair=()=>[...touches.values()].slice(0,2);
 const distance=([a,b])=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 const mid=([a,b])=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 canvas.addEventListener('pointerdown',e=>{
  if(e.button>0||touches.size>=2||drag?.layer)return;hover.hidden=true;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);
  if(touches.size===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,time:performance.now()};gesture=false;
   if(view==='main'&&on('dragLayers')&&scenes[i]?.composition){const s=scenes[i],b=canvas.getBoundingClientRect(),target=v('dragTarget'),layer=target==='auto'?R.layerAt(s,(e.clientX-b.left)*s.width/b.width,(e.clientY-b.top)*s.height/b.height):s.composition.layers.find(x=>x.id===target);if(layer)Object.assign(drag,{layer:layer.id,offsetX:cap('layer-dx-'+layer.id,0,-100,100),offsetY:cap('layer-dy-'+layer.id,0,-100,100),canvasWidth:b.width,canvasHeight:b.height});}
  }
  else{const p=pair();pinch={d:distance(p),mid:mid(p),camera:{...cam()}};gesture=true;lastTap=null;if(drag)drag.moved=true;}
 });
 canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId)&&e.pointerType==='mouse'&&e.buttons===0){const scene=view==='main'?scenes[i]:projectionScenes[i]?.[view],b=canvas.getBoundingClientRect();const hit=scene&&b.width&&b.height?R.hitTest(scene,(e.clientX-b.left)*scene.width/b.width,(e.clientY-b.top)*scene.height/b.height,14):null;if(hit){const d=plotViewData(prepared[i],scene.composition?hit.view:view);hover.textContent=hit.point?hit.point.row.label+' · '+hit.point.raw.map((x,j)=>d.labels[j]+': '+formatD(hit.point.ds[j])+(d.units[j]?' '+d.units[j]:'')).join(' · '):binCaption(hit.bin);hover.hidden=false;hover.style.left=Math.max(8,Math.min(window.innerWidth-hover.offsetWidth-8,e.clientX+12))+'px';hover.style.top=Math.max(8,Math.min(window.innerHeight-hover.offsetHeight-8,e.clientY+12))+'px';}else hover.hidden=true;return;}
  if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2&&pinch){if(canMove()){const p=pair(),m=mid(p);cam().zoom=Math.max(.25,Math.min(5,pinch.camera.zoom*distance(p)/pinch.d));cam().panX=pinch.camera.panX+m.x-pinch.mid.x;cam().panY=pinch.camera.panY+m.y-pinch.mid.y;changed();}return;}
  if(!drag||drag.id!==e.pointerId||gesture)return;
  const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;if(!drag.moved)return;lastTap=null;drag.lastX=e.clientX;drag.lastY=e.clientY;
  if(view==='main'&&on('dragLayers')&&scenes[i]?.composition){if(drag.layer&&drag.canvasWidth>0&&drag.canvasHeight>0){const clamp=x=>Math.round(Math.max(-100,Math.min(100,x))*10)/10;set('layer-dx-'+drag.layer,clamp(drag.offsetX+100*(e.clientX-drag.x)/drag.canvasWidth));set('layer-dy-'+drag.layer,clamp(drag.offsetY+100*(e.clientY-drag.y)/drag.canvasHeight));scheduleRender();}return;}
  if(!canMove())return;
  if(is3D()&&!e.shiftKey){cam().az=((cam().az+dx*.5+540)%360)-180;cam().el=Math.max(-85,Math.min(85,cam().el-dy*.5));}else{cam().panX+=dx;cam().panY+=dy;}changed();
 });
 function finish(e,cancelled=false){
  if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);pinch=null;
  if(!cancelled&&!gesture&&drag&&drag.id===e.pointerId&&!drag.moved&&performance.now()-drag.time<450){
   const now=performance.now(),double=e.pointerType==='touch'&&lastTap&&now-lastTap.time<380&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<24;
   if(double){lastTap=null;showKeyboard();}else{lastTap={time:now,x:e.clientX,y:e.clientY};selectPick(canvas,i,e,view);}
  }else lastTap=null;
  drag=null;if(!touches.size)gesture=false;
 }
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));
 canvas.addEventListener('pointerleave',()=>{hover.hidden=true;});
 canvas.addEventListener('dblclick',e=>{e.preventDefault();showKeyboard();});
 canvas.addEventListener('wheel',e=>{if(view==='main'&&on('dragLayers')&&scenes[i]?.composition||!canMove()||!e.ctrlKey&&!e.metaKey)return;e.preventDefault();cam().zoom=Math.max(.25,Math.min(5,cam().zoom*Math.exp(-e.deltaY*.001)));changed();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;if(view==='main'){if(studioKey(e.key))e.preventDefault();}else if(canMove()&&viewKey(view,e.key,is3D()))e.preventDefault();});
}

function save(blob,name){window.zgExport.save(blob,'nuclide-studio-'+name);}
function exportedScene(){
 if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;render();}
 const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');
 const view=v('exportView')||'main',ratio=cap('ratio',1.7,.8,3),widthMm=({single:86,double:172,'nature-single':89,'nature-double':183})[v('template')]||null;
 let w=cap('width',2400,600,6000),logical=900,style=styleOptions(p,active,view);
 if(widthMm){logical=720;w=Math.max(w,Math.ceil(widthMm/25.4*600));} // A template sets starting parameters; never override later user edits during export.
 const d=plotViewData(p,view),height=Math.max(300,Math.round(logical/ratio)),scene=view==='main'?(on('composite')&&on('exportScreenLayout')&&scenes[active]?.composition?scenes[active]:mainScene(p,active,logical,height)):R.build(d.prep,style,logical,height);
 return {scene,w,h:Math.round(w*scene.height/scene.width),widthMm,view,data:d};
}
function exportPanel(format){
 const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');const rawView=v('exportView')||'main',d=plotViewData(p,rawView),keys=d.labels,units=d.units,suffix='panel-'+(active+1),dataSuffix=suffix+(rawView==='main'?'':'-'+d.title.toLowerCase().replace('–','-'));
 const descriptor=k=>k?{key:k,label:col(k).label,unit:col(k).unit}:null;
 const context={panel:active+1,colour:descriptor(p.colourKey),weight:descriptor(v('weight')),marker_size:descriptor(v('sizecol'))};
 if(format==='csv'||format==='txt'){save(new Blob([C.exportPoints(d.prep,keys,units,d.scales,format==='csv'?',':'\t',context)],{type:'text/plain;charset=utf-8'}),dataSuffix+'.'+format);return;}
 if(format==='xlsx'){save(new Blob([C.xlsx(C.exportRows(d.prep,keys,units,d.scales,context))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),dataSuffix+'.xlsx');return;}
 const {scene,w,h,widthMm,view}=exportedScene();
 const output=suffix+(view==='main'?'':'-'+view);
 if(format==='svg'){let svg=R.svg(scene);if(widthMm)svg=svg.replace('<svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'"','<svg xmlns="http://www.w3.org/2000/svg" width="'+widthMm+'mm" height="'+(widthMm*scene.height/scene.width).toFixed(3)+'mm"');save(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),output+'.svg');return;}
 const canvas=document.createElement('canvas'),requested=w/scene.width,scale=Math.min(requested,16384/scene.width,16384/scene.height,Math.sqrt(64000000/(scene.width*scene.height)));canvas.width=Math.max(1,Math.floor(scene.width*scale));canvas.height=Math.max(1,Math.floor(scene.height*scale));if(scale<requested)status.textContent=localized('Raster export limited to safe canvas size; use SVG for full vector detail.')+' '+canvas.width+' × '+canvas.height;R.canvas(scene,canvas.getContext('2d'),scale);
 if(format==='pdf'){window.zgExport.pdf(canvas,'nuclide-studio-'+output);return;}
 canvas.toBlob(b=>{if(!b)fail(Error('PNG export failed'));else save(b,output+'.png');},'image/png');
}

function exportBins(){
 const {scene,view,data}=exportedScene(),bins=scene.bins;if(!bins?.length)throw Error('Choose a histogram or heatmap for the selected export view');
 const order=scene.axisOrder||[0,1,2],labels=order.map(i=>data.labels[i]),units=order.map(i=>data.units[i]);
 const is3=scene.mode==='hist3d',axes=is3?[0,1]:scene.mode==='hist1d'?[Number(v('histAxis'))]:R.planeAxes(scene.plane);
 const rem=[0,1,2].find(i=>!axes.includes(i));
 const head=[...new Set(bins.flatMap(b=>Object.keys(b)).filter(k=>!['sum','scaledWeight','weightScale'].includes(k)))];
 if(bins.some(b=>Object.hasOwn(b,'sum'))&&!head.includes('sum'))head.push('sum');
 const meta=['source','plot_mode','projection','view','x_column','y_column','z_column','weight_column','base_x_column','base_y_column','base_x_unit','base_y_unit','aggregate_column','aggregate_unit','display_height_statistic'];
 save(new Blob([C.delimited([...meta,...head],bins.map(b=>[sourceLabel(),scene.mode,scene.plane,view,...labels,v('weight')?label(v('weight')):'unit weight',labels[axes[0]],axes.length>1?labels[axes[1]]:'',units[axes[0]],axes.length>1?units[axes[1]]:'',axes.length===2?labels[rem]:'',axes.length===2?units[rem]:'',scene.histMetric||'',...head.map(k=>b[k]??null)]))],{type:'text/csv;charset=utf-8'}),'bins-'+view+'.csv');
}
function exportBarOnly(format){
 const {scene,view}=exportedScene(),meta=scene.colourBar;if(!meta)throw Error('This view has no defined colour scale');
 const bar=R.standaloneColourBar(meta,v('barOrientation')==='vertical'),name='colour-bar-'+view;
 if(format==='csv'){const table=R.colourBarTable(meta);save(new Blob([C.delimited(table.headers,table.rows)],{type:'text/csv;charset=utf-8'}),name+'.csv');return;}
 if(format==='svg'){save(new Blob([R.svg(bar)],{type:'image/svg+xml;charset=utf-8'}),name+'.svg');return;}
 const cv=document.createElement('canvas'),s=3;cv.width=bar.width*s;cv.height=bar.height*s;R.canvas(bar,cv.getContext('2d'),s);cv.toBlob(b=>{if(b)save(b,name+'.png');else fail(Error('Colour-bar PNG failed'));},'image/png');
}

const settingsKeys=[...compositeKeys,'tickLabels','magicGuideLabels','magicPoints','nuclideLabels','labelValues','labelBudget','highlightLabel','plotHeight','sideHeight','sideLayout','zAspect','barWidth','columnOpacity','barEdges','autoMarker','overlayScale','overlayOpacity','magicGuides','highlightNuclide','source','x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3','active','mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','template','width','ratio','binMode','margin','titleVisible','heatOverlay','exportView','mark-3d','mark-walls','histMetric','histBase','histTiles','histMarkers','equalNuclear','sideBasis','sideMode','sideLegend','wallOffset','wallOpacity','wallPoints','barOrientation',...['xy','xz','yz'].flatMap(q=>['wall-'+q,'side-'+q,'mark-'+q,'wall-mark-'+q,'bar-'+q,'labels-'+q,'side-mode-'+q]),...overlayKeys.map(x=>'ov-'+x[0])];
function saveSettings(){
 const pairs=[['schema','nuclear-studio-settings-v1'],['edition',root.dataset.activeEvaluation||'2026'],...settingsKeys.map(k=>[k,control[k].type==='checkbox'?String(on(k)):control[k].type==='number'&&v(k)!==''?C.number(v(k)):v(k)]),...Object.entries(camera).map(([k,x])=>['camera.'+k,x]),...Object.entries(sideCameras).flatMap(([q,c])=>Object.entries(c).map(([k,x])=>['camera.'+q+'.'+k,x])),['notation',root.dataset.uncertaintyNotation||'plusminus'],['showSigma',root.dataset.uncertaintyVisible||'true']];
 const gate=root.zgGetCoordinateGate?.();if(gate)pairs.push(['nz_gate',JSON.stringify(gate)]);
 if(selected?.row){const row=selected.row;pairs.push(['selected_point',JSON.stringify({id:row.id,source:row.source,state:row.state,Z:row.Z,N:row.N,A:row.A})]);}
 if(values()==='local'&&localData&&localRaw)pairs.push(['local_table','TABLE\n'+localRaw],['local_source_name',localData.source||'Local table']);
 save(new Blob([C.delimited(['key','value'],pairs,'\t')],{type:'text/tab-separated-values;charset=utf-8'}),'settings.txt');
}
async function restoreSettings(text){
 set('scientificExample',''); // Restoring saved settings never applies a preset.
 const p=C.readTable(text);if(p.header.join(',')!=='key,value')throw Error('Invalid settings columns');const map=new Map(p.rows);if(map.size!==p.rows.length||map.get('schema')!=='nuclear-studio-settings-v1')throw Error('Invalid settings schema');
 if(map.get('edition')!==(root.dataset.activeEvaluation||'2026'))throw Error('Settings belong to a different evaluation');
 const src=map.get('source');if(![...control.source.options].some(o=>o.value===src))await optionalCatalogue();if(![...control.source.options].some(o=>o.value===src))throw Error('Saved source unavailable');if(src==='local'){const raw=map.get('local_table');if(raw?.startsWith('TABLE\n')){localRaw=raw.slice(6);ta.value=localRaw;localData={...C.importTable(localRaw,map.get('local_source_name')||'Local table'),edition:'local',availability:'local',precision:'source'};}else if(!localData)throw Error('Reload the original local table first');}
 if(map.has('nz_gate')){
  const g=JSON.parse(map.get('nz_gate'));if(!g||typeof g.enabled!=='boolean')throw Error('Invalid saved N/Z gate');
  window.ZGChainPlot.coordinateGate(g.enabled,g);
  if(!root.zgSetCoordinateGate?.(g.enabled,g))throw Error('Could not restore N/Z gate');
 }
 set('source',src);await changeSource(true);
 if(!map.has('binMode'))set('binMode','uniform');
 if(!map.has('equalNuclear'))set('equalNuclear',false); // reproduce historical uniform binning
 for(const q of ['xy','xz','yz'])for(const [prefix,value] of [['wall-',false],['side-',false],['mark-',true],['wall-mark-',true],['bar-',true],['labels-',true],['side-mode-','inherit']])if(!map.has(prefix+q))set(prefix+q,value);
 for(const [k,value] of Object.entries({tickLabels:true,magicGuideLabels:true,magicPoints:false,nuclideLabels:false,labelValues:false,labelBudget:24,highlightLabel:true,plotHeight:560,sideHeight:480,sideLayout:'wide',zAspect:.85,barWidth:.84,columnOpacity:.98,barEdges:true,autoMarker:true,overlayScale:.65,overlayOpacity:.75,magicGuides:false,highlightNuclide:'',margin:.065,titleVisible:true,heatOverlay:false,exportView:'main','mark-3d':true,'mark-walls':true,...{histMetric:'count',histBase:'xy',histTiles:false,histMarkers:false,sideBasis:'axes',sideMode:'scatter',sideLegend:true,wallOffset:0,wallOpacity:.38,wallPoints:true,barOrientation:'horizontal'}}))if(!map.has(k))set(k,value);
 for(const [k,value] of Object.entries(compositeDefaults))if(!map.has(k))set(k,value);
 for(const k of settingsKeys){if(k==='source'||k==='active'||!map.has(k))continue;const a=control[k],value=map.get(k);if(a.type==='checkbox'){if(['true','false'].includes(value))set(k,value==='true');}else if(a.tagName==='SELECT'){if([...a.options].some(o=>o.value===value))set(k,value);}else if(k==='highlightNuclide')set(k,value.slice(0,24));else if(value===''||C.number(value)!==null)set(k,value);}
 const raw=Object.fromEntries(['az','el','zoom','panX','panY'].map(k=>[k,C.number(map.get('camera.'+k))]));camera=C.validatedSettings({camera:raw},[]).camera;for(const q of ['xy','xz','yz'])sideCameras[q]=C.validatedSettings({camera:Object.fromEntries(['az','el','zoom','panX','panY'].map(k=>[k,C.number(map.get('camera.'+q+'.'+k))]))},[]).camera;syncCamera();
 root.zgSetUncertaintyDisplay?.(map.get('showSigma')!=='false',map.get('notation')==='parentheses'?'parentheses':'plusminus');await refresh();const i=Number(map.get('active'));if(Number.isInteger(i)&&i>=0&&i<prepared.length){active=i;set('active',i);}
 if(map.has('selected_point')){try{const id=JSON.parse(map.get('selected_point')),hits=prepared[active]?.prep.points.filter(p=>['id','source','state','Z','N','A'].every(k=>p.row[k]===id[k]))||[];if(hits.length===1)selected=hits[0];}catch(_){/* Invalid or absent original identity: do not substitute a different record. */}}
 selectedView=v('exportView')||'main';showDetail();scheduleRender();
}
control.source.onchange=()=>changeSource(true);
for(const k of ['x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3',...overlayKeys.map(x=>'ov-'+x[0])])control[k].onchange=requestRefresh;
for(const k of [...compositeKeys,'tickLabels','magicGuideLabels','magicPoints','nuclideLabels','labelValues','labelBudget','highlightLabel','plotHeight','sideHeight','sideLayout','zAspect','barWidth','columnOpacity','barEdges','autoMarker','overlayScale','overlayOpacity','magicGuides','highlightNuclide','mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','ratio','binMode','margin','titleVisible','heatOverlay','mark-3d','mark-walls','histMetric','histBase','histTiles','histMarkers','equalNuclear','sideBasis','sideMode','sideLegend','wallOffset','wallOpacity','wallPoints','barOrientation',...['xy','xz','yz'].flatMap(q=>['wall-'+q,'side-'+q,'mark-'+q,'wall-mark-'+q,'bar-'+q,'labels-'+q,'side-mode-'+q])])control[k].onchange=scheduleRender;
control.composite.onchange=()=>{if(on('composite'))set('exportView','main');compositeQuick.hidden=!on('composite');scheduleRender();};
control.mode.onchange=()=>{if(v('mode')==='hist3d')set('plane','3d');if(v('mode').startsWith('heat-')&&v('plane')==='3d')set('plane','xy');scheduleRender();};
control.active.onchange=()=>{active=Number(v('active'))||0;selected=null;selectedBin=null;showDetail();scheduleRender();};
for(const k of ['az','el','zoom','panX','panY'])control[k].oninput=()=>{camera={...camera,az:cap('az',defaults.camera.az,-180,180),el:cap('el',defaults.camera.el,-85,85),zoom:cap('zoom',1,.25,5),panX:cap('panX',0,-2000,2000),panY:cap('panY',0,-2000,2000)};scheduleRender();};
control.template.onchange=()=>{const d={single:[2032,1.35,14,4,1.4],double:[4064,1.7,13,3.8,1.3],'nature-single':[2103,1.35,13,3.5,1.2],'nature-double':[4323,1.7,13,3.5,1.2],presentation:[2560,16/9,16,5,1.8],poster:[4800,1.5,20,6,2]}[v('template')];if(d){for(const [i,k] of ['width','ratio','font','size','line'].entries())set(k,d[i]);if(['single','double','nature-single','nature-double'].includes(v('template'))){set('dark',false);set('titleVisible',false);}scheduleRender();}};
function syncSigma(){set('showSigma',root.dataset.uncertaintyVisible!=='false');set('notation',root.dataset.uncertaintyNotation||'plusminus');control.notation.disabled=!on('showSigma');showDetail();}
control.showSigma.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));control.notation.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));
new MutationObserver(syncSigma).observe(root,{attributes:true,attributeFilter:['data-uncertainty-visible','data-uncertainty-notation']});
let lastWidth=0;new ResizeObserver(entries=>{const width=Math.round(entries[0].contentRect.width);if(width!==lastWidth){lastWidth=width;if(host.open&&prepared.length)scheduleRender();}}).observe(plotHost);
root.addEventListener('zg-nz-gate-change',()=>{if(ready&&dataset&&dataset.selectionId===values())requestRefresh();});
const reaction=root.querySelector('[data-nc-reaction-status]');if(reaction)new MutationObserver(()=>{if(host.open&&ready&&values()==='ame')requestRefresh();}).observe(reaction,{attributes:true,attributeFilter:['data-ready']});
let optionalSourcesJob=null,optionalExamplesJob=null;
function updateSourceOptions(){
 const current=values();
 opts(control.source,sourceList.map(s=>[s.id,s.label]).concat(catalogueList.map(p=>['example:'+p.filename,p.label]),catalogueList.filter(p=>comparisonSpec[p.filename]).map(p=>['compare:'+p.filename,p.label+' ↔ '+(root.dataset.activeEvaluation==='2020'?'AME2020':'AME2026')]),[['local',t(36)]]),current);
}
function optionalCatalogue(){
 if(!optionalSourcesJob)optionalSourcesJob=Promise.resolve().then(()=>api.sources()).then(list=>{sourceList=list;updateSourceOptions();host.dataset.studioModels='ready';}).catch(e=>{host.dataset.studioModels='error';console.warn('Optional Studio model catalogue:',e);optionalSourcesJob=null;});
 const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;
 if(base&&!optionalExamplesJob)optionalExamplesJob=Promise.resolve().then(async()=>{
  const url=new URL('catalogue.csv',new URL(base,document.baseURI)),res=await fetch(url);if(!res.ok)throw Error('catalogue HTTP '+res.status);
  const c=C.readTable(await res.text());catalogueList=c.rows.map(r=>Object.fromEntries(c.header.map((h,i)=>[h,r[i]]))).filter(p=>/^[A-Za-z0-9_]+\.csv$/.test(p.filename)).map(publicExampleMeta);for(const p of catalogueList)exampleMap.set('example:'+p.filename,p);updateSourceOptions();host.dataset.studioExamples='ready';
 }).catch(e=>{host.dataset.studioExamples='error';console.warn('Optional Studio example catalogue:',e);optionalExamplesJob=null;});
 return Promise.all([optionalSourcesJob,optionalExamplesJob]);
}
async function init(){
 if(ready||loading)return;
 if(root.dataset.chartReady!=='true'){host.dataset.studioPhase='chart';state(root.dataset.chartReady==='false'?'error':'loading',root.dataset.chartError||'');return;}
 loading=true;host.dataset.studioPhase='bootstrap';state('loading');
 try{
  sourceList=api.baseSources();updateSourceOptions();
  ready=true;loading=false;syncSigma();
  // First render is independent of model and NNDC catalogue downloads.
  await changeSource(true);
  optionalCatalogue();scientificCatalogue();
 }catch(e){ready=false;fail(e);}
}

host.addEventListener('toggle',()=>{if(host.open){if(!ready)init();else if(!prepared.length&&!loading)changeSource(false);else scheduleRender();}});
new MutationObserver(()=>{if(host.open&&!ready)init();}).observe(root,{attributes:true,attributeFilter:['data-chart-ready']});
host.dataset.studioVersion='20261212-r11.8.1-user-scenario-guards';host.dataset.studioMounted='true';host.dataset.studioPhase='mounted';
if(host.open)init();
}
function start(){try{mountStudio();}catch(e){const h=document.querySelector('[data-nc-studio]');if(h){h.dataset.studioState='error';h.dataset.studioPhase='mount';h.dataset.studioError=String(e?.message||e);const p=h.querySelector('[data-studio-content]');if(p)p.textContent='Nuclear Studio initialization failed: '+h.dataset.studioError;}console.error('Nuclear Studio mount:',e);}}
start();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
window.addEventListener?.('load',start,{once:true});
})();
