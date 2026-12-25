/* Nuclear Data 3D Studio. Local-only visitor data; lazy initialization. */
(()=>{
'use strict';
function mountStudio(){
const root=document.querySelector('[data-nuclide-chart]'),host=root?.querySelector('[data-nc-studio]');
if(!host||host.dataset.studioMounted)return;
const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender,W=window.ZGNuclearStudioWorkspace,api=root?.zgNuclearStudio;
if(!C||!R||!W||!api){
 host.dataset.studioState='waiting-assets';
 host.dataset.studioPhase='dependencies';
 host.dataset.studioError='Missing '+[!C?'numerical core':'',!R?'renderer':'',!W?'local workspace':'',!api?'chart adapter':''].filter(Boolean).join(', ');
 const content=host.querySelector('[data-studio-content]');if(content)content.textContent=host.dataset.studioError;
 return;
}
host.dataset.studioMounted='mounting';
delete host.dataset.studioError;
host.querySelector('[data-studio-content]')?.replaceChildren();
const lang=(document.documentElement.lang||'en').split('-')[0];
const L={
en:['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'],
zh:['数据来源','载入／刷新','X 列','Y 列','Z 列','颜色列','标记尺寸列','图形类型','投影','坐标尺度','范围下限','范围上限','全部','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','排除外推值','重置视角','重置筛选','重置样式','计数','平均值','当前坐标及筛选无完整数据','数据点','网格','坐标轴','连接相邻核素链','跨越缺失点（仅引导）','透明度','标记尺寸','线宽','字号','分箱数','选定点','打开核素详情','本地 CSV／TXT','应用本地表格','保存设置','载入设置','导出面板','多个物理量','显示不确定度','不确定度表示','出版图模板','就绪','载入中','无数据','错误','显示／总数','未知不确定度','外推','保存分箱表','方位角','仰角','缩放','重置核素图视角','重置链图','清除我的数据','刷新数据集','数据列','标记','深色图','误差棒','直方图坐标','面板','叠加标记','Z/N 奇偶筛选','来源说明','本地数据仅保留在浏览器中。'],
fi:['Tietolähde','Lataa / päivitä','X-sarake','Y-sarake','Z-sarake','Värisarake','Kokosarake','Kuvaajatyyppi','Projektio','Asteikko','Alaraja','Yläraja','Kaikki','Parillinen Z/N','Parillinen Z, pariton N','Pariton Z, parillinen N','Pariton Z/N','Poista ekstrapoloidut','Palauta näkymä','Palauta suodattimet','Palauta tyyli','Lukumäärä','Keskiarvo','Ei täydellisiä pisteitä','Pisteet','Ruudukko','Akselit','Yhdistä viereiset nuklidit','Ohjeviivat aukkojen yli','Peittävyys','Merkin koko','Viivan leveys','Fonttikoko','Luokat','Valittu piste','Avaa nuklidikortti','Paikallinen CSV / TXT','Käytä taulukkoa','Tallenna asetukset','Lataa asetukset','Vie paneeli','Useita suureita','Näytä epävarmuudet','Epävarmuusmerkintä','Julkaisupohja','Valmis','Ladataan','Ei tietoja','Virhe','Näkyvät / kaikki','Tuntematon epävarmuus','Ekstrapoloitu','Tallenna luokat','Atsimuutti','Korkeuskulma','Zoomaus','Palauta karttanäkymä','Palauta ketjukuvaaja','Tyhjennä omat tiedot','Päivitä aineisto','Sarake','Merkki','Tumma kuva','Virhepalkit','Histogrammin akseli','Paneeli','Lisämerkinnät','Z/N-pariteetti','Lähdetiedot','Paikalliset tiedot säilyvät selaimessa.'],
de:['Datenquelle','Laden / aktualisieren','X-Spalte','Y-Spalte','Z-Spalte','Farbspalte','Markergrößen-Spalte','Diagrammtyp','Projektion','Achsenskala','Minimum','Maximum','Alle','Gerades Z/N','Gerades Z, ungerades N','Ungerades Z, gerades N','Ungerades Z/N','Extrapolierte Werte ausschließen','Ansicht zurücksetzen','Filter zurücksetzen','Stil zurücksetzen','Anzahl','Mittelwert','Keine vollständigen Datenpunkte','Punkte','Raster','Achsen','Benachbarte Nuklide verbinden','Hilfslinien über Lücken','Deckkraft','Markergröße','Linienbreite','Schriftgröße','Klassen','Ausgewählter Punkt','Nuklidkarte öffnen','Lokale CSV / TXT','Tabelle anwenden','Einstellungen speichern','Einstellungen laden','Panel exportieren','Mehrere Größen','Unsicherheiten anzeigen','Unsicherheitsnotation','Publikationsvorlage','Bereit','Lädt','Keine Daten','Fehler','Sichtbar / gesamt','Unbekannte Unsicherheiten','Extrapoliert','Klassen speichern','Azimut','Höhenwinkel','Zoom','Kartenansicht zurücksetzen','Kettendiagramm zurücksetzen','Eigene Daten löschen','Daten aktualisieren','Spalte','Marker','Dunkle Abbildung','Fehlerbalken','Histogrammachse','Panel','Überlagerungen','Z/N-Parität','Quelleninformation','Lokale Daten bleiben im Browser.'],
ja:['データ源','読込／更新','X 列','Y 列','Z 列','色の列','サイズの列','プロット形式','投影','軸スケール','最小値','最大値','すべて','偶 Z／偶 N','偶 Z／奇 N','奇 Z／偶 N','奇 Z／奇 N','外挿値を除外','視点をリセット','フィルターをリセット','スタイルをリセット','個数','平均','完全なデータ点がありません','点','グリッド','軸','隣接核種を結ぶ','欠損を越える補助線','不透明度','点サイズ','線幅','文字サイズ','ビン数','選択した点','核種カードを開く','ローカル CSV／TXT','表を適用','設定保存','設定読込','パネル出力','複数の物理量','不確かさを表示','不確かさの表記','出版図テンプレート','準備完了','読込中','データなし','エラー','表示／全数','不確かさ不明','外挿','ビン表を保存','方位角','仰角','ズーム','核図表の視点をリセット','系列図をリセット','自分のデータを消去','データ更新','列','マーカー','暗い図','誤差棒','ヒストグラム軸','パネル','重ね合わせ','Z/N 偶奇','出典情報','ローカルデータはブラウザー内に留まります。'],
fr:['Source de données','Charger / actualiser','Colonne X','Colonne Y','Colonne Z','Colonne couleur','Colonne taille','Type de graphique','Projection','Échelle','Minimum','Maximum','Toutes','Z et N pairs','Z pair, N impair','Z impair, N pair','Z et N impairs','Exclure les valeurs extrapolées','Réinitialiser la vue','Réinitialiser les filtres','Réinitialiser le style','Effectif','Moyenne','Aucun point complet','Points','Grille','Axes','Relier les nucléides adjacents','Guides par-dessus les lacunes','Opacité','Taille des marqueurs','Largeur des lignes','Taille du texte','Classes','Point sélectionné','Ouvrir la fiche du nucléide','CSV / TXT local','Appliquer le tableau','Enregistrer les réglages','Charger les réglages','Exporter le panneau','Plusieurs observables','Afficher les incertitudes','Notation des incertitudes','Modèle de publication','Prêt','Chargement','Aucune donnée','Erreur','Visibles / total','Incertitudes inconnues','Extrapolé','Exporter les classes','Azimut','Élévation','Zoom','Réinitialiser la carte','Réinitialiser la chaîne','Effacer mes données','Actualiser les données','Colonne','Marqueur','Figure sombre','Barres d’erreur','Axe de l’histogramme','Panneau','Superpositions','Parité Z/N','Informations de source','Les données locales restent dans le navigateur.']
}[lang]||null;
const E=['Data source','Load / refresh','X column','Y column','Z column','Colour column','Marker-size column','Plot style','Projection','Axis scale','Range min','Range max','All','Even Z / even N','Even Z / odd N','Odd Z / even N','Odd Z / odd N','Exclude extrapolated','Reset view','Reset filters','Reset style','Count','Mean','No complete data for these axes','Points','Grid','Axes','Connect adjacent chain','Bridge gaps (guides only)','Opacity','Marker size','Line width','Font size','Bins','Selected point','Open nuclide card','Local CSV / TXT','Apply local table','Save settings','Load settings','Export panel','Multiple observables','Show uncertainties','Uncertainty notation','Publication template','Ready','Loading','No data','Error','Visible / total','Unknown uncertainties','Extrapolated','Save bin table','Azimuth','Elevation','Zoom','Reset chart view','Reset chain plot','Clear My Data','Refresh dataset','Column','Marker','Dark figure','Error bars','Histogram axis','Panel','Overlay markers','Filter by Z/N parity','Source information','Local data remain in this browser.'];
const t=i=>L?.[i]||E[i];
// Control translations only; imported column labels and source records remain verbatim.
const studioText={
 'Jump to plot':['跳至图形','Siirry kuvaajaan','Zum Diagramm','グラフへ','Voir le graphique'],
 'Back to data':['返回数据','Takaisin tietoihin','Zurück zu den Daten','データへ戻る','Retour aux données'],
 "Column height scale":["柱高尺度","Pylvään korkeuden asteikko","Säulenhöhenskala","棒の高さのスケール","Échelle de hauteur des colonnes"],
 "Inherit observable axis scale":["继承物理量坐标尺度","Suureen akselin asteikko","Skala der Messgrößenachse übernehmen","物理量の軸スケールを継承","Reprendre l’échelle de l’axe de la grandeur"],
 "Log axes require positive values. Use symmetric log for signed quantities. Column-height scaling leaves physical statistics and bin counts unchanged.":["普通对数要求正值；有符号物理量请用对称对数。柱高尺度不改变物理统计量或分箱计数。","Logaritmiasteikko vaatii positiiviset arvot. Käytä etumerkillisille suureille symmetristä logaritmia. Korkeusasteikko ei muuta tilastoarvoja eikä lukumääriä.","Logarithmische Achsen erfordern positive Werte. Für vorzeichenbehaftete Größen die symmetrische Logarithmusskala verwenden. Die Höhenskala ändert weder Statistikwerte noch Häufigkeiten.","通常の対数軸は正値のみ。符号付きの量には対称対数を使用してください。棒の高さの尺度は統計量や度数を変えません。","Une échelle logarithmique exige des valeurs positives. Utiliser le logarithme symétrique pour les grandeurs signées. L’échelle de hauteur ne modifie ni les statistiques ni les effectifs."],
 "Excluded by log domain":["对数定义域排除","Logaritmin määrittelyjoukon ulkopuolella","Außerhalb des Logarithmusbereichs","対数の定義域外","Hors du domaine logarithmique"],
 "Publication axis caption":["出版图坐标标题","Julkaisukuvan akselin otsikko","Achsenbeschriftung für Publikation","出版図の軸ラベル","Libellé d’axe pour publication"],
 "Automatic caption":["自动标题","Automaattinen otsikko","Automatische Beschriftung","自動ラベル","Libellé automatique"],
 "Layer line width factor":["图层线宽系数","Tason viivanleveyskerroin","Linienbreitenfaktor der Ebene","レイヤーの線幅係数","Facteur de largeur des traits"],
 "Manual point size in this view":["本视图手动点尺寸","Pistekoko käsin tässä näkymässä","Manuelle Punktgröße in dieser Ansicht","この表示で点サイズを手動設定","Taille manuelle des points dans cette vue"],
 "Captions change display only. Enter names without units; original units remain. Z caption applies to the first observable panel.":["标题只用于显示；输入名称而不含单位。保留原始单位。Z 标题仅用于首个物理量面板。","Otsikot muuttavat vain esitystä. Syötä nimet ilman yksikköä. Yksiköt säilyvät. Z-otsikko koskee ensimmäistä suurepaneelia.","Beschriftungen ändern nur die Darstellung; Namen ohne Einheit eingeben. Einheiten bleiben erhalten. Die Z-Beschriftung gilt für das erste Größenpanel.","ラベルは表示専用です。単位を付けずに名前を入力してください。元の単位を保持します。Z ラベルは最初の物理量パネルに適用されます。","Les libellés sont visuels : saisir le nom sans unité. Les unités d’origine sont conservées. Le libellé Z concerne le premier panneau de grandeur."],
 "Excludes rows with an extrapolated selected-axis value or uncertainty (#).":["排除所选坐标值或其不确定度带外推标志（#）的记录。","Poistaa rivit, joiden valitun akselin arvo tai epävarmuus on ekstrapoloitu (#).","Schließt Zeilen mit extrapoliertem Wert oder extrapolierter Unsicherheit (#) auf einer gewählten Achse aus.","選択した軸の値または不確かさが外挿（#）された行を除外します。","Exclut les lignes dont une valeur ou incertitude sur un axe sélectionné est extrapolée (#)."],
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
 "Isomer records":["同核异能态记录", "Isomeeritietueet", "Isomerdatensätze", "異性体レコード", "Enregistrements d’isomères"],
 "Imported values only. Check units, state assignments and reported uncertainties.":["仅使用导入值。请核验单位、核态及不确定度。", "Vain tuodut arvot. Tarkista yksiköt, tilaosoitukset ja ilmoitetut epävarmuudet.", "Nur importierte Werte. Einheiten, Zustandszuordnungen und angegebene Unsicherheiten prüfen.", "インポートした値のみです。単位・状態の割り当て・報告された不確かさを確認してください。", "Valeurs importées uniquement. Vérifier les unités, les attributions d’état et les incertitudes publiées."],
 "Only positive finite weights contribute. Invalid weights remain in the raw point count; aggregate uncertainty is not inferred.":["仅正有限权重参与加权。无效权重保留在原始点计数中；不推断聚合不确定度。", "Vain positiiviset äärelliset painot vaikuttavat keskiarvoon. Virheelliset painot säilyvät pistemäärässä; yhdistettyä epävarmuutta ei päätellä.", "Nur positive endliche Gewichte tragen bei. Ungültige Gewichte bleiben in der Punktzahl enthalten; keine aggregierte Unsicherheit wird abgeleitet.", "正の有限の重みのみを使用します。無効な重みの点も総点数に含めます。集約値の不確かさは推定しません。", "Seuls les poids positifs et finis contribuent. Les poids invalides restent dans le comptage brut ; aucune incertitude agrégée n’est déduite."],
 "Equal spacing applies to declared linear N/Z/A axes, not energies or logarithmic axes. It changes geometry only; bin edges, values and counts are unchanged.":["等距仅用于明确的线性 N/Z/A 核坐标，不用于能量或对数坐标；不改变分箱边界、物理值和计数。", "Yhtäläinen väli koskee määriteltyjä lineaarisia N/Z/A-akseleita, ei energia- tai logaritmisia akseleita. Vain geometria muuttuu; luokkarajat, arvot ja lukumäärät säilyvät.", "Gleiche Abstände gelten für deklarierte lineare N/Z/A-Achsen, nicht für Energien oder logarithmische Achsen. Nur die Geometrie ändert sich; Klassengrenzen, Werte und Häufigkeiten bleiben gleich.", "等間隔表示は明示された線形 N/Z/A 軸に適用します。エネルギー軸や対数軸には適用しません。形状のみを変更し、ビン境界・値・個数は保持します。", "L’espacement égal s’applique aux axes N/Z/A linéaires déclarés, pas aux énergies ni aux axes logarithmiques. Seule la géométrie change ; bornes, valeurs et effectifs restent identiques."],
 "Count is the number of records. Other heights aggregate the remaining axis variable in its original units on a linear vertical axis. Signed values extend from zero; missing aggregates remain missing.":["计数为记录数；其他柱高统计剩余轴变量原始单位，采用线性高度，正负值从零延伸，缺失统计量不填零。", "Lukumäärä on tietueiden määrä. Muut korkeudet kokoavat jäljellä olevan akselimuuttujan alkuperäisissä yksiköissä lineaariselle pystyakselille. Etumerkilliset arvot alkavat nollasta; puuttuvat jäävät puuttuviksi.", "Anzahl bedeutet die Zahl der Datensätze. Andere Höhen aggregieren die verbleibende Achsenvariable in Originaleinheiten auf einer linearen Höhenachse. Vorzeichenbehaftete Werte beginnen bei null; fehlende Aggregate bleiben fehlend.", "個数はレコード数です。他の高さは残りの軸変数を元の単位で集約し、線形の縦軸に表示します。符号付きの値はゼロから伸び、欠損した集約値は欠損のままです。", "L’effectif est le nombre d’enregistrements. Les autres hauteurs agrègent la variable de l’axe restant dans ses unités d’origine, sur un axe vertical linéaire. Les valeurs signées partent de zéro ; les agrégats manquants restent manquants."],
 "3D walls follow the current X/Y/Z axes. Physical N–Z, N–A and Z–A side views use the same selected records and the panel Z observable; inconsistent or missing nuclear coordinates are excluded. Offset walls and exact marker rings are guides, not new records.":["三维壁面沿用当前 X/Y/Z 轴；物理 N–Z、N–A、Z–A 独立图使用相同记录与面板 Z 变量，排除缺失或不一致的核坐标。偏移壁面及标记为辅助显示，不新增记录。", "3D-seinät seuraavat nykyisiä X/Y/Z-akseleita. Fysikaaliset N–Z-, N–A- ja Z–A-näkymät käyttävät samoja valittuja tietueita ja paneelin Z-suuretta; ristiriitaiset tai puuttuvat ydinkoordinaatit jätetään pois. Siirretyt seinät ja merkkirenkaat ovat apukuvia, eivät uusia tietueita.", "3D-Wände folgen den aktuellen X/Y/Z-Achsen. Physikalische N–Z-, N–A- und Z–A-Ansichten verwenden dieselben ausgewählten Datensätze und die Z-Größe des Panels; widersprüchliche oder fehlende Kernkoordinaten werden ausgeschlossen. Versetzte Wände und Markerringe sind Darstellungshilfen, keine neuen Datensätze.", "3D 壁面は現在の X/Y/Z 軸に従います。物理 N–Z・N–A・Z–A ビューは同じ選択レコードとパネル Z の物理量を使用し、欠損または矛盾する核座標は除外します。壁面のオフセットとマーカーの輪は表示の補助であり、新しいレコードではありません。", "Les parois 3D suivent les axes X/Y/Z actuels. Les vues physiques N–Z, N–A et Z–A utilisent les mêmes enregistrements sélectionnés et l’observable Z du panneau ; les coordonnées nucléaires absentes ou incohérentes sont exclues. Les parois décalées et les anneaux servent de guides, sans créer de nouveaux enregistrements."],
 "Boundaries require an actual neighbouring sign change; missing values are gaps. Process paths are the existing chart reference paths, not new network predictions.":["边界须有相邻点符号变化；缺失值保留间断。过程路径来自现有核素图，并非新的反应网络计算。", "Rajat edellyttävät todellista vierekkäisten arvojen etumerkin muutosta; puuttuvat arvot jättävät aukon. Prosessipolut ovat kartan aiempia viitepolkuja, eivät uusia verkkolaskelmia.", "Grenzen erfordern einen tatsächlichen Vorzeichenwechsel benachbarter Werte; fehlende Werte bleiben Lücken. Prozesspfade sind bestehende Referenzpfade der Karte, keine neuen Netzwerkvorhersagen.", "境界には隣接する実データの符号変化が必要です。欠損値は間隙として残します。過程の経路は既存の核図表の参照経路で、新しいネットワーク予測ではありません。", "Les frontières nécessitent un changement de signe entre valeurs voisines réelles ; les valeurs manquantes restent des lacunes. Les chemins des processus sont les références existantes du graphique, sans nouvelle prédiction de réseau."],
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
 "Presentation · 16:9":["演示文稿 · 16:9", "Esitys · 16:9", "Präsentation · 16:9", "発表用 · 16:9", "Présentation · 16:9"],
 "2D XZ scatter":["二维 XZ 散点图", "2D XZ-pistekuvio", "2D-XZ-Streudiagramm", "2D XZ 散布図", "Nuage de points 2D XZ"],
 "2D heatmap and projections":["二维热图与投影", "2D-lämpökartta ja projektiot", "2D-Heatmap und Projektionen", "2D ヒートマップと投影", "Carte 2D et projections"],
 "2D map":["二维图", "2D-kartta", "2D-Karte", "2D マップ", "Carte 2D"],
 "2D single-record cell map":["二维单记录格图", "2D-ruutukartta, yksi tietue", "2D-Zellkarte, ein Datensatz", "2D 単一レコードのセル図", "Carte 2D, un enregistrement par case"],
 "2D · New − AME":["二维 · 新值 − AME", "2D · uusi − AME", "2D · neu − AME", "2D · 新値 − AME", "2D · nouveau − AME"],
 "2D · colour by uncertainty":["二维 · 按不确定度着色", "2D · väri epävarmuuden mukaan", "2D · Farbe nach Unsicherheit", "2D · 不確かさで色分け", "2D · couleur selon l’incertitude"],
 "3D + side projections":["三维 + 侧面投影", "3D + sivuprojektiot", "3D + Seitenprojektionen", "3D + 側面投影", "3D + projections latérales"],
 "3D + three projections":["三维 + 三个投影", "3D + kolme projektiota", "3D + drei Projektionen", "3D + 3 投影", "3D + trois projections"],
 "3D / Main":["三维／主图", "3D / pääkuva", "3D / Hauptbild", "3D／主図", "3D / principal"],
 "3D columns":["三维柱图", "3D-pylväät", "3D-Säulen", "3D 柱", "Colonnes 3D"],
 "3D columns (current height statistic)":["三维柱图（当前高度统计量）", "3D-pylväät (nykyinen korkeussuure)", "3D-Säulen (aktuelle Höhenstatistik)", "3D 柱（現在の高さ統計量）", "Colonnes 3D (statistique de hauteur actuelle)"],
 "3D scatter":["三维散点图", "3D-pistekuvio", "3D-Streudiagramm", "3D 散布図", "Nuage de points 3D"],
 "3D surface":["三维曲面", "3D-pinta", "3D-Fläche", "3D 曲面", "Surface 3D"],
 "3D value columns":["三维数值柱图", "3D-arvopylväät", "3D-Wertsäulen", "3D 数値柱", "Colonnes de valeurs 3D"],
 "3D · New − AME":["三维 · 新值 − AME", "3D · uusi − AME", "3D · neu − AME", "3D · 新値 − AME", "3D · nouveau − AME"],
 "3D · height + three projections":["三维 · 高度 + 三个投影", "3D · korkeus + kolme projektiota", "3D · Höhe + drei Projektionen", "3D · 高さ + 3 投影", "3D · hauteur + trois projections"],
 "4 · Parity chains":["4 · 奇偶性核素链", "4 · Pariteettiketjut", "4 · Paritätsketten", "4 · 偶奇性の系列", "4 · Chaînes par parité"],
 "5 · σ correlations":["5 · σ 相关性", "5 · σ-korrelaatiot", "5 · σ-Korrelationen", "5 · σ の相関", "5 · Corrélations de σ"],
 "5-point neutron pairing":["五点中子对能", "Viiden pisteen neutroniparitus", "5-Punkt-Neutronenpaarung", "5 点中性子対エネルギー", "Appariement neutronique à 5 points"],
 "AME2026 + adopted ground-state measurements":["AME2026 + 采用的基态测量", "AME2026 + hyväksytyt perustilan mittaukset", "AME2026 + übernommene Grundzustandsmessungen", "AME2026 + 採用された基底状態の測定値", "AME2026 + mesures adoptées de l’état fondamental"],
 "AME2026 / NUBASE2026 ground states":["AME2026 / NUBASE2026 基态", "AME2026 / NUBASE2026, perustilat", "AME2026 / NUBASE2026, Grundzustände", "AME2026 / NUBASE2026 基底状態", "AME2026 / NUBASE2026, états fondamentaux"],
 "NUBASE2026 nuclear-state catalogue":["NUBASE2026 核态目录", "NUBASE2026, ydintilojen luettelo", "NUBASE2026, Katalog der Kernzustände", "NUBASE2026 核状態カタログ", "NUBASE2026, catalogue des états nucléaires"],
 "AME2026 · S₂ₙ cell map":["AME2026 · S₂ₙ 格图", "AME2026 · S₂ₙ-ruutukartta", "AME2026 · S₂ₙ-Zellkarte", "AME2026 · S₂ₙ セル図", "AME2026 · carte de S₂ₙ"],
 "AME2026 · S₂ₚ cell map":["AME2026 · S₂ₚ 格图", "AME2026 · S₂ₚ-ruutukartta", "AME2026 · S₂ₚ-Zellkarte", "AME2026 · S₂ₚ セル図", "AME2026 · carte de S₂ₚ"],
 "AME2026 · Sₙ columns":["AME2026 · Sₙ 柱图", "AME2026 · Sₙ-pylväät", "AME2026 · Sₙ-Säulen", "AME2026 · Sₙ 柱", "AME2026 · colonnes de Sₙ"],
 "AME2026 · mass excess":["AME2026 · 质量过剩", "AME2026 · massaylijäämä", "AME2026 · Massenexzess", "AME2026 · 質量超過", "AME2026 · excès de masse"],
 "AME2026 · signed Q(α) map":["AME2026 · 带符号 Q(α) 图", "AME2026 · etumerkillinen Q(α)-kartta", "AME2026 · Karte von Q(α) mit Vorzeichen", "AME2026 · 符号付き Q(α) 図", "AME2026 · carte signée de Q(α)"],
 "AME2026 · signed Q(β⁻)":["AME2026 · 带符号 Q(β⁻)", "AME2026 · etumerkillinen Q(β⁻)", "AME2026 · Q(β⁻) mit Vorzeichen", "AME2026 · 符号付き Q(β⁻)", "AME2026 · Q(β⁻) signé"],
 "AME2026 · δ₂ₙ gap at N = 82, ¹³²Sn · 3D with projections":["AME2026 · N = 82 处的 δ₂ₙ 壳隙，¹³²Sn · 三维加投影", "AME2026 · δ₂ₙ-kuorirako, N = 82, ¹³²Sn · 3D ja projektiot", "AME2026 · δ₂ₙ-Schalenlücke bei N = 82, ¹³²Sn · 3D mit Projektionen", "AME2026 · N = 82 の δ₂ₙ ギャップ、¹³²Sn · 3D と投影", "AME2026 · écart δ₂ₙ à N = 82, ¹³²Sn · 3D avec projections"],
 "Absolute value":["绝对值", "Itseisarvo", "Betrag", "絶対値", "Valeur absolue"],
 "Absolute σ map":["绝对 σ 图", "Absoluuttisen σ:n kartta", "Karte des absoluten σ", "絶対 σ 図", "Carte de σ absolu"],
 "Add / change / clear row label note":["添加／修改／清除行标签附注", "Lisää / muuta / poista rivin huomautus", "Zeilennotiz hinzufügen / ändern / löschen", "行ラベル注記の追加・変更・消去", "Ajouter / modifier / effacer la note de ligne"],
 "Add row to local draft":["在本地草稿中添加行", "Lisää rivi luonnokseen", "Zeile zum Entwurf hinzufügen", "下書きに行を追加", "Ajouter une ligne au brouillon"],
 "Add selected highlight":["高亮所选核素", "Korosta valittu", "Auswahl hervorheben", "選択項目を強調", "Mettre la sélection en évidence"],
 "Affected stencils only":["仅受影响组合", "Vain muuttuneet yhdistelmät", "Nur betroffene Kombinationen", "影響を受ける組合せのみ", "Combinaisons affectées seulement"],
 "Ag · measured nuclear states":["Ag · 已测核态", "Ag · mitatut ydintilat", "Ag · gemessene Kernzustände", "Ag · 測定された核状態", "Ag · états nucléaires mesurés"],
 "All":["全部", "Kaikki", "Alle", "すべて", "Tous"],
 "All complete AME stencils":["所有完整的 AME 组合", "Kaikki täydelliset AME-yhdistelmät", "Alle vollständigen AME-Kombinationen", "完全な AME 組合せすべて", "Toutes les combinaisons AME complètes"],
 "All nuclear groups":["所有核素类别", "Kaikki ydinryhmät", "Alle Kerngruppen", "すべての核種群", "Tous les groupes de noyaux"],
 "Apply N/Z gate only (keep existing plot)":["仅应用 N/Z 范围（保留现有图）", "Käytä vain N/Z-rajausta (säilytä kuva)", "Nur N/Z-Bereich anwenden (Bild behalten)", "N/Z 範囲のみ適用（図は保持）", "Appliquer seulement le filtre N/Z (garder la figure)"],
 "Apply colour mapping":["应用色标映射", "Käytä väriasteikkoa", "Farbskala anwenden", "配色を適用", "Appliquer l’échelle de couleurs"],
 "Apply draft closure policy with new plot":["应用闭壳草稿并生成新图", "Käytä kuoriluonnosta uudessa kuvassa", "Schalenentwurf mit neuem Bild anwenden", "閉殻の下書きを新しい図で適用", "Appliquer le choix de couches avec une nouvelle figure"],
 "Apply edits & show plot":["应用修改并绘图", "Käytä muutokset ja näytä kuva", "Änderungen anwenden und zeichnen", "編集を適用して描画", "Appliquer et afficher la figure"],
 "Apply gate + fit physical plot axes":["应用范围并适配坐标轴", "Käytä rajausta ja sovita akselit", "Bereich anwenden und Achsen anpassen", "範囲を適用し軸を合わせる", "Appliquer le filtre et ajuster les axes"],
 "Auto · quantiles":["自动 · 分位数", "Automaattinen · kvantiilit", "Automatisch · Quantile", "自動 · 分位数", "Automatique · quantiles"],
 "Automatic range":["自动范围", "Automaattinen alue", "Automatischer Bereich", "自動範囲", "Plage automatique"],
 "Axes":["坐标轴", "Akselit", "Achsen", "軸", "Axes"],
 "Binding energy":["结合能", "Sidosenergia", "Bindungsenergie", "結合エネルギー", "Énergie de liaison"],
 "Binding energy / A":["结合能 / A", "Sidosenergia / A", "Bindungsenergie / A", "結合エネルギー / A", "Énergie de liaison / A"],
 "Binding energy per nucleon":["每核子结合能", "Sidosenergia nukleonia kohti", "Bindungsenergie pro Nukleon", "核子あたり結合エネルギー", "Énergie de liaison par nucléon"],
 "Both 5-point pairing quantities":["两个五点对能量", "Molemmat viiden pisteen paritussuureet", "Beide 5-Punkt-Paarungsgrößen", "両方の 5 点対エネルギー", "Les deux appariements à 5 points"],
 "CSV · bin statistics":["CSV · 分箱统计", "CSV · lokerotilastot", "CSV · Bin-Statistik", "CSV · ビン統計", "CSV · statistiques des classes"],
 "CSV · colour scale":["CSV · 色标", "CSV · väriasteikko", "CSV · Farbskala", "CSV · カラースケール", "CSV · échelle de couleurs"],
 "CSV · full source table":["CSV · 完整源表", "CSV · koko lähdetaulukko", "CSV · vollständige Quelltabelle", "CSV · 元データ全表", "CSV · table source complète"],
 "CSV · plot data":["CSV · 绘图数据", "CSV · kuvan tiedot", "CSV · Bilddaten", "CSV · 図のデータ", "CSV · données de la figure"],
 "Calcium N=34 · folded valence marker view":["钙 N=34 · 折叠价核子标记图", "Kalsium N=34 · taitettu valenssikuva", "Calcium N=34 · gefaltete Valenzdarstellung", "カルシウム N=34 · 価核子の折返し表示", "Calcium N=34 · vue repliée des nucléons de valence"],
 "Calcium N=34 · test candidate, three isotope chains":["钙 N=34 · 检验候选闭壳，三条同位素链", "Kalsium N=34 · kuoriehdokas, kolme isotooppiketjua", "Calcium N=34 · möglicher Schalenabschluss, drei Isotopenketten", "カルシウム N=34 · 閉殻候補、3 本の同位体系列", "Calcium N=34 · fermeture possible, trois chaînes isotopiques"],
 "Change axes or plot type":["更改坐标轴或图形类型", "Vaihda akseleita tai kuvatyyppiä", "Achsen oder Darstellung ändern", "軸や図の種類を変更", "Changer les axes ou le type de figure"],
 "Changed mass centers only":["仅质量改变的核素", "Vain nuklidit, joiden massa muuttui", "Nur Nuklide mit geänderter Masse", "質量が変わった核種のみ", "Seulement les nucléides à masse modifiée"],
 "Choose example…":["选择示例…", "Valitse esimerkki…", "Beispiel wählen …", "例を選択…", "Choisir un exemple…"],
 "Clear all highlights":["清除所有高亮", "Poista kaikki korostukset", "Alle Hervorhebungen entfernen", "強調をすべて解除", "Effacer toutes les mises en évidence"],
 "Closure":["闭壳", "Kuorisulkeuma", "Schalenabschluss", "閉殻", "Fermeture de couche"],
 "Colour bar CSV":["色标 CSV", "Väriasteikko CSV", "Farbskala CSV", "カラーバー CSV", "Échelle de couleurs CSV"],
 "Colour connecting lines by group (markers retain scalar colours)":["按类别给连线着色（标记保持数值颜色）", "Väritä yhdysviivat ryhmittäin (merkit säilyttävät arvon värin)", "Verbindungslinien nach Gruppe färben (Marker behalten Wertfarben)", "連線を群ごとに色分け（マーカーは数値の色のまま）", "Colorer les lignes par groupe (les marqueurs gardent leur couleur)"],
 "Compare edited observable with AME":["把修改后的物理量与 AME 比较", "Vertaa muokattua suuretta AME:hen", "Geänderte Größe mit AME vergleichen", "編集した量を AME と比較", "Comparer la grandeur modifiée à AME"],
 "Compare edited observable with saved original":["把修改后的物理量与保存的原值比较", "Vertaa muokattua suuretta alkuperäiseen", "Geänderte Größe mit dem Original vergleichen", "編集した量を元の値と比較", "Comparer la grandeur modifiée à l’original"],
 "Composite layout":["组合布局", "Yhdistelmän asettelu", "Anordnung der Kombination", "複合図の配置", "Disposition composée"],
 "Confirmed":["已确认", "Vahvistettu", "Bestätigt", "確認済み", "Confirmé"],
 "Connect points":["连接各点", "Yhdistä pisteet", "Punkte verbinden", "点を結ぶ", "Relier les points"],
 "Continuous":["连续", "Jatkuva", "Kontinuierlich", "連続", "Continue"],
 "Continuous colour":["连续颜色", "Jatkuva väri", "Kontinuierliche Farbe", "連続カラー", "Couleur continue"],
 "Coordinate only":["仅坐标", "Vain koordinaatit", "Nur Koordinaten", "座標のみ", "Coordonnées seulement"],
 "Copy currently applied shell policy":["复制当前应用的闭壳设置", "Kopioi käytössä olevat kuoriasetukset", "Aktuelle Schaleneinstellung kopieren", "適用中の閉殻設定をコピー", "Copier le choix de couches actuel"],
 "Current chain plot — plotted values":["当前链图 — 绘图数值", "Nykyinen ketjukuva — piirretyt arvot", "Aktuelles Kettendiagramm — gezeichnete Werte", "現在の系列図 — 描画値", "Figure de chaîne actuelle — valeurs tracées"],
 "Current chain plot — residuals":["当前链图 — 残差", "Nykyinen ketjukuva — jäännökset", "Aktuelles Kettendiagramm — Residuen", "現在の系列図 — 残差", "Figure de chaîne actuelle — résidus"],
 "Dark plot":["深色图", "Tumma kuva", "Dunkles Diagramm", "暗い背景の図", "Figure sombre"],
 "Dashed":["虚线", "Katkoviiva", "Gestrichelt", "破線", "Tirets"],
 "Data ranges · Automatic":["数据范围 · 自动", "Tietojen alueet · automaattinen", "Datenbereiche · automatisch", "データ範囲 · 自動", "Plages de données · automatique"],
 "Dataset (no automatic links)":["数据集（不自动连线）", "Aineisto (ei automaattisia viivoja)", "Datensatz (keine automatischen Linien)", "データセット（自動連線なし）", "Jeu de données (sans liaison automatique)"],
 "Delete row from local draft":["从本地草稿删除行", "Poista rivi luonnoksesta", "Zeile aus dem Entwurf löschen", "下書きから行を削除", "Supprimer la ligne du brouillon"],
 "Double":["双线", "Kaksoisviiva", "Doppelt", "二重線", "Double trait"],
 "Download selected example":["下载所选示例", "Lataa valittu esimerkki", "Gewähltes Beispiel herunterladen", "選択した例をダウンロード", "Télécharger l’exemple choisi"],
 "Edit / add / delete one input row":["编辑／添加／删除一行输入", "Muokkaa / lisää / poista yksi rivi", "Eine Eingabezeile ändern / hinzufügen / löschen", "入力行の編集・追加・削除", "Modifier / ajouter / supprimer une ligne"],
 "Edit one record":["编辑一条记录", "Muokkaa yhtä tietuetta", "Einen Datensatz bearbeiten", "1 レコードを編集", "Modifier un enregistrement"],
 "Enable N/Z gate":["启用 N/Z 范围", "Käytä N/Z-rajausta", "N/Z-Bereich verwenden", "N/Z 範囲を有効にする", "Activer le filtre N/Z"],
 "Equal intervals":["等间隔", "Tasavälinen", "Gleiche Intervalle", "等間隔", "Intervalles égaux"],
 "Error bar legend":["误差棒图例", "Virhepalkkien selite", "Legende der Fehlerbalken", "誤差棒の凡例", "Légende des barres d’erreur"],
 "Evaluated source vs example":["评价数据与示例", "Arvioitu lähde ja esimerkki", "Evaluierte Quelle und Beispiel", "評価済みデータと例", "Source évaluée et exemple"],
 "Even A":["偶 A", "Parillinen A", "Gerades A", "偶数 A", "A pair"],
 "Odd A":["奇 A", "Pariton A", "Ungerades A", "奇数 A", "A impair"],
 "Even Z · even N":["偶 Z · 偶 N", "Parillinen Z · parillinen N", "Gerades Z · gerades N", "偶数 Z · 偶数 N", "Z pair · N pair"],
 "Even Z · odd N":["偶 Z · 奇 N", "Parillinen Z · pariton N", "Gerades Z · ungerades N", "偶数 Z · 奇数 N", "Z pair · N impair"],
 "Odd Z · even N":["奇 Z · 偶 N", "Pariton Z · parillinen N", "Ungerades Z · gerades N", "奇数 Z · 偶数 N", "Z impair · N pair"],
 "Odd Z · odd N":["奇 Z · 奇 N", "Pariton Z · pariton N", "Ungerades Z · ungerades N", "奇数 Z · 奇数 N", "Z impair · N impair"],
 "Even-even":["偶偶", "Parillis-parillinen", "gg-Kerne", "偶偶", "Pair-pair"],
 "Even-odd":["偶奇", "Parillis-pariton", "gu-Kerne", "偶奇", "Pair-impair"],
 "Odd-even":["奇偶", "Pariton-parillinen", "ug-Kerne", "奇偶", "Impair-pair"],
 "Odd-odd":["奇奇", "Pariton-pariton", "uu-Kerne", "奇奇", "Impair-impair"],
 "Exact closure band":["仅闭壳本身", "Vain sulkeuma itse", "Nur der Schalenabschluss selbst", "閉殻のみ", "Seulement la fermeture"],
 "Exclude flagged estimates":["排除带标记的估计值", "Jätä merkityt arviot pois", "Markierte Schätzwerte ausschließen", "印付きの推定値を除外", "Exclure les estimations marquées"],
 "Explicit excited / isomer":["明确的激发态／同核异能态", "Merkitty viritystila / isomeeri", "Ausgewiesener angeregter Zustand / Isomer", "明示された励起状態・アイソマー", "État excité / isomère explicite"],
 "Explore uncertainties":["查看不确定度", "Tutki epävarmuuksia", "Unsicherheiten untersuchen", "不確かさを調べる", "Explorer les incertitudes"],
 "Extrapolated value or σ":["外推值或外推 σ", "Ekstrapoloitu arvo tai σ", "Extrapolierter Wert oder σ", "外挿された値または σ", "Valeur ou σ extrapolé"],
 "Extrapolated σ (#)":["外推 σ（#）", "Ekstrapoloitu σ (#)", "Extrapoliertes σ (#)", "外挿 σ（#）", "σ extrapolé (#)"],
 "Extrapolation symbols":["外推符号", "Ekstrapoloinnin merkit", "Zeichen für Extrapolation", "外挿の記号", "Symboles d’extrapolation"],
 "Finite":["有限值", "Äärellinen", "Endlich", "有限", "Finie"],
 "Finite value":["有限数值", "Äärellinen arvo", "Endlicher Wert", "有限の値", "Valeur finie"],
 "Format vs portable session":["图形格式与可移植会话", "Muotoilu ja siirrettävä istunto", "Format und portable Sitzung", "書式と持ち運び用セッション", "Format et session portable"],
 "Full source vs plot cohort":["完整数据与绘图数据", "Koko lähde ja piirretty joukko", "Gesamte Quelle und gezeichnete Auswahl", "全データと描画対象", "Source complète et données tracées"],
 "G · Fit":["G · 适配", "G · Sovita", "G · Einpassen", "G · 全体表示", "G · Ajuster"],
 "Go to main plot":["转到主图", "Siirry pääkuvaan", "Zum Hauptbild", "主図へ", "Aller à la figure principale"],
 "Grid":["网格", "Ruudukko", "Gitter", "グリッド", "Grille"],
 "Ground":["基态", "Perustila", "Grundzustand", "基底状態", "Fondamental"],
 "Hide selected label":["隐藏所选标签", "Piilota valittu nimiö", "Gewählte Beschriftung ausblenden", "選択したラベルを隠す", "Masquer l’étiquette choisie"],
 "Highlight legend":["高亮图例", "Korostusten selite", "Legende der Hervorhebungen", "強調の凡例", "Légende des mises en évidence"],
 "Highlight, add or remove labels and captions":["高亮、添加或删除标签与附注", "Korosta, lisää tai poista nimiöitä ja tekstejä", "Beschriftungen hervorheben, hinzufügen oder entfernen", "強調・ラベル・注記の追加と削除", "Mettre en évidence, ajouter ou retirer étiquettes et légendes"],
 "Hypothetical new mass input":["假设的新质量输入", "Kuvitteellinen uusi massa", "Eingabe einer angenommenen neuen Masse", "仮の新質量の入力", "Saisie d’une nouvelle masse hypothétique"],
 "Hypothetical — not measured":["假设 — 未测量", "Kuvitteellinen — ei mitattu", "Angenommen — nicht gemessen", "仮定 — 未測定", "Hypothétique — non mesuré"],
 "Include evaluated non-extrapolated values":["包括评价的非外推值", "Mukaan arvioidut, ei-ekstrapoloidut arvot", "Evaluierte, nicht extrapolierte Werte einschließen", "外挿でない評価値を含める", "Inclure les valeurs évaluées non extrapolées"],
 "Include extrapolated values (#)":["包括外推值（#）", "Mukaan ekstrapoloidut arvot (#)", "Extrapolierte Werte (#) einschließen", "外挿値（#）を含める", "Inclure les valeurs extrapolées (#)"],
 "Include missing values in source selection":["源数据选择中包括缺失值", "Mukaan puuttuvat arvot lähdevalintaan", "Fehlende Werte in der Quellauswahl einschließen", "元データ選択に欠損値を含める", "Inclure les valeurs manquantes dans la sélection"],
 "Include model / hypothetical / unknown evidence":["包括模型／假设／来源不明的数据", "Mukaan malli-, oletus- ja tuntemattomat arvot", "Modell-, angenommene und ungeklärte Werte einschließen", "模型・仮定・根拠不明の値を含める", "Inclure les valeurs de modèle, hypothétiques ou d’origine inconnue"],
 "Include reference error bars":["包括参考误差棒", "Mukaan vertailun virhepalkit", "Fehlerbalken der Referenz einschließen", "参照の誤差棒を含める", "Inclure les barres d’erreur de référence"],
 "Independent 2D views":["独立二维视图", "Erilliset 2D-näkymät", "Unabhängige 2D-Ansichten", "独立した 2D 表示", "Vues 2D indépendantes"],
 "Independent X–Y":["独立 X–Y 图", "Erillinen X–Y", "Unabhängiges X–Y", "独立した X–Y", "X–Y indépendant"],
 "Inherit":["沿用主设置", "Peri pääasetus", "Übernehmen", "主設定に従う", "Hériter"],
 "Input data / edit / save":["输入数据／编辑／保存", "Syötä / muokkaa / tallenna tiedot", "Daten eingeben / bearbeiten / speichern", "データの入力・編集・保存", "Saisir / modifier / enregistrer les données"],
 "Isobaric / isotonic / N=Z":["同量异位素／同中子素／N=Z", "Isobaarit / isotonit / N=Z", "Isobare / Isotone / N=Z", "同重体・同中性子体・N=Z", "Isobares / isotones / N=Z"],
 "Isomer":["同核异能态", "Isomeeri", "Isomerer Zustand", "アイソマー", "Isomère"],
 "Isotopic chain":["同位素链", "Isotooppiketju", "Isotopenkette", "同位体系列", "Chaîne isotopique"],
 "JYFLTRAP · measurement coverage":["JYFLTRAP · 测量范围", "JYFLTRAP · mitatut nuklidit", "JYFLTRAP · gemessene Nuklide", "JYFLTRAP · 測定範囲", "JYFLTRAP · nucléides mesurés"],
 "Known uncertainty":["已知不确定度", "Tunnettu epävarmuus", "Bekannte Unsicherheit", "既知の不確かさ", "Incertitude connue"],
 "Known, not extrapolated":["已知，非外推", "Tunnettu, ei ekstrapoloitu", "Bekannt, nicht extrapoliert", "既知（外挿でない）", "Connue, non extrapolée"],
 "Lead N=126 · 3D + side projections":["铅 N=126 · 三维 + 侧面投影", "Lyijy N=126 · 3D + sivuprojektiot", "Blei N=126 · 3D + Seitenprojektionen", "鉛 N=126 · 3D + 側面投影", "Plomb N=126 · 3D + projections latérales"],
 "Lifetime status map":["寿命状态图", "Elinaikojen tilakartta", "Karte des Lebensdauerstatus", "寿命情報の図", "Carte du statut des durées de vie"],
 "Load 100Sn hypothetical mass template":["载入 100Sn 假设质量模板", "Lataa 100Sn:n kuvitteellinen massa", "Vorlage mit angenommener 100Sn-Masse laden", "100Sn の仮質量テンプレートを読み込む", "Charger le modèle de masse hypothétique de 100Sn"],
 "Load complete session TXT":["载入完整会话 TXT", "Lataa koko istunto TXT", "Vollständige Sitzung TXT laden", "全セッション TXT を読み込む", "Charger la session complète TXT"],
 "Load mass tutorial":["载入质量教程", "Lataa massaharjoitus", "Massen-Übung laden", "質量の練習例を読み込む", "Charger le tutoriel des masses"],
 "Load worked example":["载入完整示例", "Lataa valmis esimerkki", "Ausgearbeitetes Beispiel laden", "実例を読み込む", "Charger un exemple traité"],
 "Loaded experimental mass measurements":["已载入的实验质量测量", "Ladatut kokeelliset massamittaukset", "Geladene experimentelle Massenmessungen", "読み込んだ実験質量", "Mesures de masse expérimentales chargées"],
 "Log10 (positive only)":["Log10（仅正值）", "Log10 (vain positiiviset)", "Log10 (nur positive Werte)", "Log10（正の値のみ）", "Log10 (valeurs positives)"],
 "Logarithmic":["对数", "Logaritminen", "Logarithmisch", "対数", "Logarithmique"],
 "Lower bound included":["包含下界", "Alaraja mukana", "Untere Grenze eingeschlossen", "下限を含む", "Borne inférieure incluse"],
 "Upper bound included":["包含上界", "Yläraja mukana", "Obere Grenze eingeschlossen", "上限を含む", "Borne supérieure incluse"],
 "Magic N":["幻数 N", "Maaginen N", "Magisches N", "魔法数 N", "N magique"],
 "Magic N or Z":["幻数 N 或 Z", "Maaginen N tai Z", "Magisches N oder Z", "魔法数 N または Z", "N ou Z magique"],
 "Magic Z":["幻数 Z", "Maaginen Z", "Magisches Z", "魔法数 Z", "Z magique"],
 "Manual boundaries":["手动界限", "Omat rajat", "Eigene Grenzen", "手動の境界", "Limites manuelles"],
 "Manual colour classes":["手动颜色分级", "Omat väriluokat", "Eigene Farbklassen", "手動の色区分", "Classes de couleur manuelles"],
 "Manual lower / upper limit":["手动下限／上限", "Oma ala- / yläraja", "Eigene Unter- / Obergrenze", "手動の下限・上限", "Limite inférieure / supérieure manuelle"],
 "Mass excess":["质量过剩", "Massaylijäämä", "Massenexzess", "質量超過", "Excès de masse"],
 "Mean of finite colour values":["有限颜色值的平均", "Äärellisten väriarvojen keskiarvo", "Mittelwert der endlichen Farbwerte", "有限な色の値の平均", "Moyenne des valeurs de couleur finies"],
 "Missing value":["缺失值", "Puuttuva arvo", "Fehlender Wert", "欠損値", "Valeur manquante"],
 "Missing-data map":["缺失数据图", "Puuttuvien tietojen kartta", "Karte fehlender Daten", "欠損データ図", "Carte des données manquantes"],
 "Multiple chains":["多条链", "Useita ketjuja", "Mehrere Ketten", "複数の系列", "Plusieurs chaînes"],
 "Single chain":["单条链", "Yksi ketju", "Einzelne Kette", "単一の系列", "Une seule chaîne"],
 "My Data / files":["我的数据／文件", "Omat tiedot / tiedostot", "Eigene Daten / Dateien", "マイデータ・ファイル", "Mes données / fichiers"],
 "N projection":["N 投影", "N-projektio", "N-Projektion", "N 投影", "Projection sur N"],
 "Z projection":["Z 投影", "Z-projektio", "Z-Projektion", "Z 投影", "Projection sur Z"],
 "N=184 hypothesis · coordinate-only geometry":["N=184 假设闭壳 · 仅坐标", "N=184, oletettu sulkeuma · vain koordinaatit", "N=184, vermuteter Abschluss · nur Koordinaten", "N=184 仮説の閉殻 · 座標のみ", "N=184, fermeture supposée · coordonnées seulement"],
 "N=82 · R(N) OES, even-even selection":["N=82 · R(N) 奇偶效应，仅偶偶核", "N=82 · R(N) OES, vain parillis-parilliset", "N=82 · R(N) OES, nur gg-Kerne", "N=82 · R(N) OES、偶偶核のみ", "N=82 · R(N) OES, noyaux pair-pair"],
 "NUBASE2026 · finite half-life":["NUBASE2026 · 有限半衰期", "NUBASE2026 · äärellinen puoliintumisaika", "NUBASE2026 · endliche Halbwertszeit", "NUBASE2026 · 有限の半減期", "NUBASE2026 · demi-vie finie"],
 "Neutral atomic mass":["中性原子质量", "Neutraalin atomin massa", "Masse des neutralen Atoms", "中性原子の質量", "Masse de l’atome neutre"],
 "Neutron and proton magic labels":["中子和质子幻数标签", "Neutronien ja protonien maagiset luvut", "Beschriftung der magischen Zahlen", "中性子・陽子の魔法数ラベル", "Étiquettes des nombres magiques"],
 "New + AME / local value":["新值 + AME／本地值", "Uusi + AME / oma arvo", "Neu + AME / eigener Wert", "新値 + AME・ローカル値", "Nouveau + AME / valeur locale"],
 "New ME…":["新的质量过剩…", "Uusi massaylijäämä…", "Neuer Massenexzess …", "新しい質量超過…", "Nouvel excès de masse…"],
 "New masses / AME comparison":["新质量／AME 比较", "Uudet massat / AME-vertailu", "Neue Massen / AME-Vergleich", "新しい質量と AME の比較", "Nouvelles masses / comparaison AME"],
 "New − reference":["新值 − 参考值", "Uusi − vertailu", "Neu − Referenz", "新値 − 参照値", "Nouveau − référence"],
 "Nickel N=50 · separation-energy surface":["镍 N=50 · 分离能曲面", "Nikkeli N=50 · erotusenergian pinta", "Nickel N=50 · Fläche der Separationsenergie", "ニッケル N=50 · 分離エネルギー曲面", "Nickel N=50 · surface d’énergie de séparation"],
 "No additional filters":["无附加筛选", "Ei lisäsuodattimia", "Keine weiteren Filter", "追加の絞り込みなし", "Aucun filtre supplémentaire"],
 "No lines":["无连线", "Ei viivoja", "Keine Linien", "線なし", "Aucune ligne"],
 "None":["无", "Ei mitään", "Keine", "なし", "Aucun"],
 "Not extrapolated":["非外推", "Ei ekstrapoloitu", "Nicht extrapoliert", "外挿でない", "Non extrapolé"],
 "NuDat / AME · Q(β−) difference":["NuDat / AME · Q(β−) 之差", "NuDat / AME · Q(β−):n ero", "NuDat / AME · Differenz von Q(β−)", "NuDat / AME · Q(β−) の差", "NuDat / AME · différence de Q(β−)"],
 "N−Z (neutron excess)":["N−Z（中子过剩）", "N−Z (neutroniylijäämä)", "N−Z (Neutronenüberschuss)", "N−Z（中性子過剰）", "N−Z (excès de neutrons)"],
 "OES · 16 AME maps":["OES · 16 幅 AME 图", "OES · 16 AME-karttaa", "OES · 16 AME-Karten", "OES · AME 図 16 枚", "OES · 16 cartes AME"],
 "Only extrapolated values or σ (#)":["仅外推值或外推 σ（#）", "Vain ekstrapoloidut arvot tai σ (#)", "Nur extrapolierte Werte oder σ (#)", "外挿された値または σ のみ（#）", "Seulement les valeurs ou σ extrapolés (#)"],
 "Other / unspecified":["其他／未注明", "Muu / ei ilmoitettu", "Andere / nicht angegeben", "その他・指定なし", "Autre / non précisé"],
 "Overlay and magic-number legend":["叠加线与幻数图例", "Lisäviivojen ja maagisten lukujen selite", "Legende für Überlagerungen und magische Zahlen", "重ね描きと魔法数の凡例", "Légende des superpositions et nombres magiques"],
 "PDF · figure":["PDF · 图", "PDF · kuva", "PDF · Abbildung", "PDF · 図", "PDF · figure"],
 "PNG · raster figure":["PNG · 位图", "PNG · rasterikuva", "PNG · Rasterbild", "PNG · ラスター画像", "PNG · image matricielle"],
 "SVG · vector figure":["SVG · 矢量图", "SVG · vektorikuva", "SVG · Vektorgrafik", "SVG · ベクター画像", "SVG · image vectorielle"],
 "TXT · full source table":["TXT · 完整源表", "TXT · koko lähdetaulukko", "TXT · vollständige Quelltabelle", "TXT · 元データ全表", "TXT · table source complète"],
 "XLSX · full source table":["XLSX · 完整源表", "XLSX · koko lähdetaulukko", "XLSX · vollständige Quelltabelle", "XLSX · 元データ全表", "XLSX · table source complète"],
 "TXT · portable session":["TXT · 可移植会话", "TXT · siirrettävä istunto", "TXT · portable Sitzung", "TXT · 持ち運び用セッション", "TXT · session portable"],
 "Plot example in main Studio":["在主工作台绘制示例", "Piirrä esimerkki päästudiossa", "Beispiel im Hauptstudio zeichnen", "主スタジオで例を描画", "Tracer l’exemple dans le Studio principal"],
 "Plot selected comparison column":["绘制所选比较列", "Piirrä valittu vertailusarake", "Gewählte Vergleichsspalte zeichnen", "選択した比較列を描画", "Tracer la colonne de comparaison choisie"],
 "Points":["点", "Pisteet", "Punkte", "点", "Points"],
 "Presentation":["演示文稿", "Esitys", "Präsentation", "発表用", "Présentation"],
 "Preview actual data coverage":["预览实际数据覆盖范围", "Esikatsele käytettävissä olevat tiedot", "Vorhandene Daten vorab ansehen", "実際のデータ範囲を確認", "Aperçu des données disponibles"],
 "Projection legend":["投影图例", "Projektioiden selite", "Legende der Projektionen", "投影の凡例", "Légende des projections"],
 "Projection walls":["投影面", "Projektioseinät", "Projektionswände", "投影面", "Plans de projection"],
 "Publication":["论文", "Julkaisu", "Veröffentlichung", "論文用", "Pour publication"],
 "Publication format only":["仅论文格式", "Vain julkaisumuotoilu", "Nur Format für Veröffentlichung", "論文用の書式のみ", "Format de publication seulement"],
 "Qualified / limit":["带限定／界限值", "Rajoitettu / raja-arvo", "Eingeschränkt / Grenzwert", "条件付き・限界値", "Avec réserve / limite"],
 "Quantiles":["分位数", "Kvantiilit", "Quantile", "分位数", "Quantiles"],
 "Quantity":["物理量", "Suure", "Größe", "物理量", "Grandeur"],
 "Questioned":["存疑", "Kyseenalainen", "Fraglich", "疑問あり", "Douteux"],
 "Raw scatter / surface":["原始散点／曲面", "Pisteet / pinta sellaisenaan", "Rohdaten als Punkte / Fläche", "元データの散布図・曲面", "Points / surface bruts"],
 "Relative σ/|q| (%) map":["相对 σ/|q|（%）图", "Suhteellisen σ/|q|:n (%) kartta", "Karte von σ/|q| (%)", "相対 σ/|q|（%）図", "Carte de σ/|q| relatif (%)"],
 "Remove extra caption":["删除附加说明", "Poista lisäteksti", "Zusätzliche Beschriftung entfernen", "追加注記を削除", "Retirer la légende ajoutée"],
 "Remove selected highlight":["取消所选高亮", "Poista valittu korostus", "Gewählte Hervorhebung entfernen", "選択した強調を解除", "Retirer la mise en évidence choisie"],
 "Reported by user — unverified":["用户提供 — 未核实", "Käyttäjän ilmoittama — ei vahvistettu", "Vom Nutzer angegeben — ungeprüft", "利用者による報告 — 未確認", "Fourni par l’utilisateur — non vérifié"],
 "Reset additional filters":["重置附加筛选", "Nollaa lisäsuodattimet", "Weitere Filter zurücksetzen", "追加の絞り込みをリセット", "Réinitialiser les filtres supplémentaires"],
 "Reset colour mapping":["重置色标映射", "Nollaa väriasteikko", "Farbskala zurücksetzen", "配色をリセット", "Réinitialiser l’échelle de couleurs"],
 "Restore all hidden labels":["恢复所有隐藏标签", "Palauta piilotetut nimiöt", "Ausgeblendete Beschriftungen wiederherstellen", "隠したラベルをすべて戻す", "Rétablir les étiquettes masquées"],
 "Restrict enabled error bars to selected groups":["误差棒仅限所选类别", "Rajaa virhepalkit valittuihin ryhmiin", "Fehlerbalken nur für gewählte Gruppen", "誤差棒を選択した群に限定", "Limiter les barres d’erreur aux groupes choisis"],
 "Return to Shell explorer":["返回壳结构探索", "Takaisin kuorirakenteeseen", "Zurück zum Schalen-Explorer", "殻構造エクスプローラーに戻る", "Retour à l’explorateur de couches"],
 "Round range outward":["范围向外取整", "Pyöristä alue ulospäin", "Bereich nach außen runden", "範囲を外側に丸める", "Arrondir la plage vers l’extérieur"],
 "R₄₂ · nuclear structure":["R₄₂ · 核结构", "R₄₂ · ydinrakenne", "R₄₂ · Kernstruktur", "R₄₂ · 核構造", "R₄₂ · structure nucléaire"],
 "Same size outline":["同尺寸轮廓", "Samankokoinen ääriviiva", "Umriss gleicher Größe", "同じ大きさの輪郭", "Contour de même taille"],
 "Same-stencil shift":["相同质量组合差值", "Saman yhdistelmän siirtymä", "Änderung derselben Kombination", "同じ組合せでの変化", "Écart à combinaison identique"],
 "Save complete session TXT":["保存完整会话 TXT", "Tallenna koko istunto TXT", "Vollständige Sitzung TXT speichern", "全セッション TXT を保存", "Enregistrer la session complète TXT"],
 "Save draft setup CSV":["保存草稿设置 CSV", "Tallenna luonnoksen asetukset CSV", "Entwurfseinstellungen CSV speichern", "下書き設定 CSV を保存", "Enregistrer les réglages du brouillon CSV"],
 "Save draft setup TXT":["保存草稿设置 TXT", "Tallenna luonnoksen asetukset TXT", "Entwurfseinstellungen TXT speichern", "下書き設定 TXT を保存", "Enregistrer les réglages du brouillon TXT"],
 "Save mass inputs CSV":["保存质量输入 CSV", "Tallenna massat CSV", "Masseneingaben CSV speichern", "質量入力 CSV を保存", "Enregistrer les masses CSV"],
 "Save mass inputs TXT":["保存质量输入 TXT", "Tallenna massat TXT", "Masseneingaben TXT speichern", "質量入力 TXT を保存", "Enregistrer les masses TXT"],
 "Save mass inputs XLSX":["保存质量输入 XLSX", "Tallenna massat XLSX", "Masseneingaben XLSX speichern", "質量入力 XLSX を保存", "Enregistrer les masses XLSX"],
 "Save portable session TXT (data + settings)":["保存可移植会话 TXT（数据 + 设置）", "Tallenna siirrettävä istunto TXT (tiedot + asetukset)", "Portable Sitzung TXT speichern (Daten + Einstellungen)", "持ち運び用セッション TXT を保存（データ + 設定）", "Enregistrer la session portable TXT (données + réglages)"],
 "Save scientific report TXT":["保存科学报告 TXT", "Tallenna tieteellinen raportti TXT", "Wissenschaftlichen Bericht TXT speichern", "科学レポート TXT を保存", "Enregistrer le rapport scientifique TXT"],
 "Saved original source":["保存的原始数据", "Tallennettu alkuperäinen lähde", "Gespeicherte Originalquelle", "保存された元データ", "Source originale enregistrée"],
 "Search and page":["搜索与翻页", "Haku ja sivut", "Suchen und blättern", "検索とページ送り", "Recherche et pages"],
 "Selected nuclear groups":["所选核素类别", "Valitut ydinryhmät", "Gewählte Kerngruppen", "選択した核種群", "Groupes de noyaux choisis"],
 "Selected nuclear observable map":["所选核物理量图", "Valitun suureen kartta", "Karte der gewählten Kerngröße", "選択した核物理量の図", "Carte de la grandeur nucléaire choisie"],
 "Selected point label":["所选点标签", "Valitun pisteen nimiö", "Beschriftung des gewählten Punktes", "選択した点のラベル", "Étiquette du point choisi"],
 "Selection ring":["选中圆环", "Valintarengas", "Auswahlring", "選択リング", "Anneau de sélection"],
 "Shell explorer · 3D / 2D / chains":["壳结构探索 · 三维 / 二维 / 核素链", "Kuorirakenne · 3D / 2D / ketjut", "Schalen-Explorer · 3D / 2D / Ketten", "殻構造エクスプローラー · 3D / 2D / 系列", "Explorateur de couches · 3D / 2D / chaînes"],
 "Show axis tick labels":["显示坐标刻度", "Näytä akselien luvut", "Achsenbeschriftung zeigen", "軸の目盛りを表示", "Afficher les graduations"],
 "Show colour bar":["显示色标", "Näytä väriasteikko", "Farbskala zeigen", "カラーバーを表示", "Afficher l’échelle de couleurs"],
 "Show label uncertainty":["标签显示不确定度", "Näytä nimiöissä epävarmuus", "Unsicherheit in Beschriftungen zeigen", "ラベルに不確かさを表示", "Afficher l’incertitude dans les étiquettes"],
 "Show new, AME and difference panels":["显示新值、AME 和差值面板", "Näytä uusi, AME ja erotus", "Neu, AME und Differenz zeigen", "新値・AME・差の図を表示", "Afficher nouveau, AME et différence"],
 "Show nuclide names":["显示核素名称", "Näytä nuklidien nimet", "Nuklidnamen zeigen", "核種名を表示", "Afficher les noms des nucléides"],
 "Show numerical values":["显示数值", "Näytä lukuarvot", "Zahlenwerte zeigen", "数値を表示", "Afficher les valeurs numériques"],
 "Show points":["显示点", "Näytä pisteet", "Punkte zeigen", "点を表示", "Afficher les points"],
 "Show scientific legend":["显示科学图例", "Näytä tieteellinen selite", "Wissenschaftliche Legende zeigen", "科学的凡例を表示", "Afficher la légende scientifique"],
 "Show scientific symbol legend in figure":["在图中显示科学符号图例", "Näytä merkkien selite kuvassa", "Symbollegende im Bild zeigen", "図に記号の凡例を表示", "Afficher la légende des symboles dans la figure"],
 "Show selected label":["显示所选标签", "Näytä valittu nimiö", "Gewählte Beschriftung zeigen", "選択したラベルを表示", "Afficher l’étiquette choisie"],
 "Show title":["显示标题", "Näytä otsikko", "Titel zeigen", "タイトルを表示", "Afficher le titre"],
 "Show user row-label notes":["显示用户行附注", "Näytä omat rivihuomautukset", "Eigene Zeilennotizen zeigen", "利用者の行注記を表示", "Afficher les notes de ligne"],
 "Signed log":["带符号对数", "Etumerkillinen logaritmi", "Logarithmus mit Vorzeichen", "符号付き対数", "Logarithme signé"],
 "Single record only":["仅单一记录", "Vain yksi tietue", "Nur einzelner Datensatz", "単一レコードのみ", "Un seul enregistrement"],
 "Solid":["实线", "Yhtenäinen", "Durchgezogen", "実線", "Trait plein"],
 "Stable":["稳定", "Pysyvä", "Stabil", "安定", "Stables"],
 "Stage this closure in draft policy":["把此闭壳加入草稿", "Lisää sulkeuma luonnokseen", "Abschluss in den Entwurf übernehmen", "この閉殻を下書きに追加", "Ajouter cette fermeture au brouillon"],
 "Standard uncertainty σ":["标准不确定度 σ", "Standardiepävarmuus σ", "Standardunsicherheit σ", "標準不確かさ σ", "Incertitude type σ"],
 "Start with no data":["从空数据开始", "Aloita ilman tietoja", "Ohne Daten beginnen", "データなしで開始", "Commencer sans données"],
 "State (no automatic links)":["核态（不自动连线）", "Tila (ei automaattisia viivoja)", "Zustand (keine automatischen Linien)", "状態（自動連線なし）", "État (sans liaison automatique)"],
 "Surface":["曲面", "Pinta", "Fläche", "曲面", "Surface"],
 "Symmetric about zero":["以零对称", "Symmetrinen nollan suhteen", "Symmetrisch um null", "ゼロを中心に対称", "Symétrique par rapport à zéro"],
 "Symmetric log":["对称对数", "Symmetrinen logaritmi", "Symmetrischer Logarithmus", "対称対数", "Logarithme symétrique"],
 "Synthetic MR-TOF · arbitrary X/Y/Z columns":["合成 MR-TOF 数据 · 任意 X/Y/Z 列", "Synteettinen MR-TOF · vapaat X/Y/Z-sarakkeet", "Synthetische MR-TOF-Daten · beliebige X/Y/Z-Spalten", "合成 MR-TOF データ · 任意の X/Y/Z 列", "MR-TOF synthétique · colonnes X/Y/Z libres"],
 "Thin double outline":["细双线轮廓", "Ohut kaksoisääriviiva", "Dünner Doppelumriss", "細い二重輪郭", "Double contour fin"],
 "Three-point pairing (axis dependent)":["三点对能（取决于坐标轴）", "Kolmen pisteen paritus (akselin mukaan)", "3-Punkt-Paarung (je nach Achse)", "3 点対エネルギー（軸に依存）", "Appariement à trois points (selon l’axe)"],
 "Two-nucleon gap (axis dependent)":["双核子壳隙（取决于坐标轴）", "Kahden nukleonin rako (akselin mukaan)", "Zwei-Nukleonen-Lücke (je nach Achse)", "2 核子ギャップ（軸に依存）", "Écart à deux nucléons (selon l’axe)"],
 "Two-nucleon separation (axis dependent)":["双核子分离能（取决于坐标轴）", "Kahden nukleonin erotusenergia (akselin mukaan)", "Zwei-Nukleonen-Separation (je nach Achse)", "2 核子分離エネルギー（軸に依存）", "Séparation de deux nucléons (selon l’axe)"],
 "Tin N=82 · exact shell gap band":["锡 N=82 · 闭壳处的壳隙", "Tina N=82 · kuorirako sulkeumassa", "Zinn N=82 · Schalenlücke am Abschluss", "スズ N=82 · 閉殻での殻ギャップ", "Étain N=82 · écart à la fermeture"],
 "Turn off one family":["关闭其中一类", "Poista yksi ryhmä käytöstä", "Eine Gruppe ausschalten", "一方の系列を消す", "Désactiver une famille"],
 "Turn shared gate off":["关闭共用范围", "Poista yhteinen rajaus", "Gemeinsamen Bereich ausschalten", "共有範囲を解除", "Désactiver le filtre partagé"],
 "Undo unapplied edits":["撤销未应用的修改", "Kumoa käyttämättömät muutokset", "Nicht angewandte Änderungen verwerfen", "未適用の編集を取り消す", "Annuler les modifications non appliquées"],
 "Unit weights":["等权重", "Yksikköpainot", "Gleiche Gewichte", "重み 1", "Poids unitaires"],
 "Unknown":["未知", "Tuntematon", "Unbekannt", "不明", "Inconnu"],
 "Unknown uncertainty":["未知不确定度", "Tuntematon epävarmuus", "Unbekannte Unsicherheit", "不確かさ不明", "Incertitude inconnue"],
 "Unknown σ":["未知 σ", "Tuntematon σ", "Unbekanntes σ", "σ 不明", "σ inconnu"],
 "Unspecified":["未注明", "Ei ilmoitettu", "Nicht angegeben", "指定なし", "Non précisé"],
 "Update row in local draft":["更新本地草稿中的行", "Päivitä luonnoksen rivi", "Zeile im Entwurf aktualisieren", "下書きの行を更新", "Mettre à jour la ligne du brouillon"],
 "Use Studio-only N/Z/A window":["仅在工作台使用 N/Z/A 范围", "Käytä N/Z/A-ikkunaa vain studiossa", "N/Z/A-Fenster nur im Studio verwenden", "スタジオ専用の N/Z/A 範囲を使う", "Utiliser une fenêtre N/Z/A propre au Studio"],
 "Use default style":["使用默认样式", "Käytä oletustyyliä", "Standardstil verwenden", "既定のスタイルを使う", "Utiliser le style par défaut"],
 "Use plot style / Connect checkbox":["使用图形样式／连线选项", "Käytä kuvan tyyliä / yhdistämisvalintaa", "Diagrammstil / Option Verbinden verwenden", "図のスタイル・連線設定を使う", "Utiliser le style de la figure / l’option Relier"],
 "Use selected nuclide/state":["使用所选核素／核态", "Käytä valittua nuklidia/tilaa", "Gewähltes Nuklid / gewählten Zustand verwenden", "選択した核種・状態を使う", "Utiliser le nucléide / l’état choisi"],
 "Valence X · markers":["价核子 X · 标记", "Valenssi-X · merkit", "Valenz-X · Marker", "価核子 X · マーカー", "X de valence · marqueurs"],
 "Value":["数值", "Arvo", "Wert", "値", "Valeur"],
 "View":["视图", "Näkymä", "Ansicht", "表示", "Vue"],
 "Weighted mean using w":["以 w 加权平均", "Painotettu keskiarvo painolla w", "Gewichteter Mittelwert mit w", "w による加重平均", "Moyenne pondérée par w"],
 "Wigner indicator":["Wigner 指标", "Wigner-indikaattori", "Wigner-Indikator", "ウィグナー指標", "Indicateur de Wigner"],
 "Withdrawn":["已撤回", "Peruttu", "Zurückgezogen", "撤回", "Retiré"],
 "Z=50 · isotone chains, proton separation":["Z=50 · 同中子素链，质子分离能", "Z=50 · isotoniketjut, protonin erotusenergia", "Z=50 · Isotonenketten, Protonenseparation", "Z=50 · 同中性子体系列、陽子分離", "Z=50 · chaînes isotoniques, séparation du proton"],
 "±15 around shell":["闭壳附近 ±15", "±15 kuoren ympärillä", "±15 um die Schale", "閉殻の周り ±15", "±15 autour de la couche"],
 "±2 around shell":["闭壳附近 ±2", "±2 kuoren ympärillä", "±2 um die Schale", "閉殻の周り ±2", "±2 autour de la couche"],
 "±8 reference window":["±8 参考窗口", "±8 vertailualue", "±8 Referenzfenster", "±8 参照範囲", "Fenêtre de référence ±8"],
 "β₂ · deformation":["β₂ · 形变", "β₂ · deformaatio", "β₂ · Deformation", "β₂ · 変形", "β₂ · déformation"],
 "⁷⁸Ni · E(2₁⁺) · even–even landscape":["⁷⁸Ni · E(2₁⁺) · 偶偶核全貌", "⁷⁸Ni · E(2₁⁺) · parillis-parilliset ytimet", "⁷⁸Ni · E(2₁⁺) · Übersicht der gg-Kerne", "⁷⁸Ni · E(2₁⁺) · 偶偶核の全体像", "⁷⁸Ni · E(2₁⁺) · ensemble des noyaux pair-pair"],
 "⁷⁸Ni · E(2₁⁺) · regional close-up":["⁷⁸Ni · E(2₁⁺) · 局部放大", "⁷⁸Ni · E(2₁⁺) · lähikuva alueesta", "⁷⁸Ni · E(2₁⁺) · Ausschnitt", "⁷⁸Ni · E(2₁⁺) · 周辺の拡大", "⁷⁸Ni · E(2₁⁺) · vue rapprochée"],
 "Choose a shell and quantity, edit the inclusive physical N/Z gate, then apply to the existing plot or build a new view in the main Studio. Both use the same gate as CoN. Draft changes do not affect the plot until applied. Plot creates a fresh view with linear axes and no previous reference layers or weights. Gate only keeps the existing view.":["选择壳与物理量，编辑包含端点的 N/Z 范围；仅应用筛选或在主 Studio 中生成新图。与核素图共用范围，草稿不会立即改变图。", "Valitse kuori ja suure, muokkaa N/Z-rajausta (päätepisteet mukana) ja käytä sitä nykyiseen kuvaan tai tee uusi näkymä pääStudioon. Molemmat käyttävät samaa rajausta kuin CoN. Luonnos ei muuta kuvaa ennen käyttöönottoa. Uusi kuva käyttää lineaarisia akseleita ilman aiempia vertailuja ja painoja. Pelkkä rajaus säilyttää näkymän.", "Schale und Größe wählen, den N/Z-Bereich (Grenzen eingeschlossen) festlegen und auf das vorhandene Bild anwenden oder im Hauptstudio eine neue Ansicht erzeugen. Beide verwenden denselben Bereich wie CoN. Der Entwurf ändert das Bild erst nach dem Anwenden. Ein neues Bild hat lineare Achsen, ohne frühere Referenzen und Gewichte. Nur den Bereich anwenden behält die Ansicht.", "殻と物理量を選び、N/Z 範囲（端点を含む）を編集し、現在の図に適用するか、主スタジオで新しい図を作ります。どちらも CoN と同じ範囲を使います。下書きは適用するまで図に影響しません。新しい図は線形軸で、以前の参照や重みを使いません。範囲のみの適用では表示を保ちます。", "Choisissez une couche et une grandeur, modifiez le domaine N/Z (bornes incluses), puis appliquez-le à la figure actuelle ou créez une nouvelle vue dans le Studio principal. Les deux utilisent le même domaine que CoN. Le brouillon ne change rien avant d’être appliqué. Une nouvelle figure a des axes linéaires, sans références ni poids antérieurs. Appliquer seulement le domaine conserve la vue."],
 "1. Choose physics and view":["1. 选择物理量和视图", "1. Valitse fysiikka ja näkymä", "1. Physik und Ansicht wählen", "1. 物理量と表示を選ぶ", "1. Choisir la physique et la vue"],
 "2. Edit the shared physical gate (inclusive)":["2. 编辑共享物理范围（含端点）", "2. Muokkaa yhteistä N/Z-rajausta (päätepisteet mukana)", "2. Gemeinsamen N/Z-Bereich ändern (Grenzen eingeschlossen)", "2. 共有 N/Z 範囲を編集（端点を含む）", "2. Modifier le domaine N/Z partagé (bornes incluses)"],
 "3. Chain selection (for 1D views)":["3. 链选择（一维）", "3. Ketjun valinta (1D-näkymät)", "3. Kette wählen (für 1D-Ansichten)", "3. 系列の選択（1D 表示用）", "3. Choix de la chaîne (vues 1D)"],
 "4. Apply to the main plot":["4. 应用到主图", "4. Käytä pääkuvaan", "4. Auf das Hauptbild anwenden", "4. 主図に適用", "4. Appliquer à la figure principale"],
 "5. Save / load draft setup (does not change plot)":["5. 保存／加载草稿（不改变图）", "5. Tallenna / lataa luonnoksen asetukset (ei muuta kuvaa)", "5. Entwurf speichern / laden (ändert das Bild nicht)", "5. 下書き設定の保存・読込（図は変わりません）", "5. Enregistrer / charger le brouillon (la figure ne change pas)"],
 "6. Export current rendered plot or reload a session":["6. 导出当前图或加载会话", "6. Vie nykyinen kuva tai lataa istunto", "6. Aktuelles Bild exportieren oder Sitzung laden", "6. 現在の図を出力、またはセッションを読込", "6. Exporter la figure actuelle ou recharger une session"],
 "Current plot ":["Current plot ", "Nykyinen kuva ", "Aktuelles Bild ", "現在の図 ", "Figure actuelle "],
 "uncertainty unavailable":["不确定度未提供", "epävarmuutta ei saatavilla", "Unsicherheit nicht verfügbar", "不確かさなし", "incertitude non disponible"],
 "reported σ = 0 (source precision)":["原始精度所列 σ = 0", "ilmoitettu σ = 0 (lähteen tarkkuus)", "angegebenes σ = 0 (Genauigkeit der Quelle)", "報告された σ = 0（出典の精度）", "σ indiqué = 0 (précision de la source)"],
 "Local values; original evaluations are unchanged. Numeric columns can be X/Y/Z independently. Check provenance, units, state and uncertainty.":["本地数据，原评价不变；检查来源、单位、核态和误差。", "Omat arvot; alkuperäiset arviot eivät muutu. Numerosarakkeet voivat olla X, Y tai Z. Tarkista alkuperä, yksiköt, tila ja epävarmuus.", "Eigene Werte; die Evaluationen bleiben unverändert. Zahlenspalten können X, Y oder Z sein. Herkunft, Einheiten, Zustand und Unsicherheit prüfen.", "ローカル値です。元の評価値は変わりません。数値列は X・Y・Z のどれにも使えます。出典、単位、状態、不確かさを確認してください。", "Valeurs locales ; les évaluations d’origine ne changent pas. Toute colonne numérique peut servir de X, Y ou Z. Vérifiez la provenance, les unités, l’état et l’incertitude."],
 "Draft loaded; not used until Apply.":["草稿已载入；应用前不参与绘图。", "Luonnos ladattu; ei käytössä ennen hyväksymistä.", "Entwurf geladen; erst nach dem Anwenden aktiv.", "下書きを読み込みました。適用するまで使われません。", "Brouillon chargé ; il n’est utilisé qu’après application."],
 "rows":["行", "riviä", "Zeilen", "行", "lignes"],
 "Source loaded; plot not ready. Check the axis and filter settings.":["源已载入；图形未就绪，请检查坐标与筛选。", "Lähde ladattu; kuva ei valmis. Tarkista akselit ja suodattimet.", "Quelle geladen; Bild nicht bereit. Achsen und Filter prüfen.", "データを読み込みましたが図は未完成です。軸と絞り込みを確認してください。", "Source chargée ; figure non prête. Vérifiez les axes et les filtres."],
 "Applied local input; original source unchanged.":["已应用本地输入；原始源不变。", "Omat tiedot käytössä; alkuperäinen lähde ei muuttunut.", "Eigene Eingabe angewandt; Originalquelle unverändert.", "ローカル入力を適用しました。元データは変わりません。", "Données locales appliquées ; source d’origine inchangée."],
 "Edited input applied to active table":["已将编辑后的输入应用为当前表", "Muokatut tiedot käytössä taulukossa", "Geänderte Eingabe auf die aktive Tabelle angewandt", "編集した入力を現在の表に適用しました", "Saisie modifiée appliquée à la table active"],
 "Applied to active table":["已应用为当前表", "Käytössä aktiivisessa taulukossa", "Auf die aktive Tabelle angewandt", "現在の表に適用しました", "Appliqué à la table active"],
 "File read cancelled; active data unchanged.":["文件读取已取消；当前数据未改变。", "Tiedoston luku peruttu; tiedot eivät muuttuneet.", "Lesen abgebrochen; aktive Daten unverändert.", "読み込みを中止しました。現在のデータは変わりません。", "Lecture annulée ; données actives inchangées."],
 "Input not applied: ":["输入未应用：", "Syötettä ei otettu käyttöön: ", "Eingabe nicht angewandt: ", "入力は適用されていません: ", "Saisie non appliquée : "],
 "columns":["列", "saraketta", "Spalten", "列", "colonnes"],
 "Reading file: ":["正在读取文件：", "Luetaan tiedostoa: ", "Datei wird gelesen: ", "ファイルを読み込み中: ", "Lecture du fichier : "],
 "unavailable":["不可用", "ei saatavilla", "nicht verfügbar", "利用不可", "non disponible"],
 "Nuclide":["核素", "Nuklidi", "Nuklid", "核種", "Nucléide"],
 "Exact state":["准确核态", "Tarkka tila", "Genauer Zustand", "正確な状態", "État exact"],
 "New value":["新值", "Uusi arvo", "Neuer Wert", "新しい値", "Nouvelle valeur"],
 "Uncertainty (blank = unknown)":["误差（空白=未知）", "Epävarmuus (tyhjä = tuntematon)", "Unsicherheit (leer = unbekannt)", "不確かさ（空欄 = 不明）", "Incertitude (vide = inconnue)"],
 "Unit (existing or new row)":["原行或新行单位", "Yksikkö (vanha tai uusi rivi)", "Einheit (vorhandene oder neue Zeile)", "単位（既存または新しい行）", "Unité (ligne existante ou nouvelle)"],
 "Reference / measurement ID":["参考文献 / 测量编号", "Viite / mittauksen tunnus", "Referenz / Messungs-ID", "文献・測定 ID", "Référence / identifiant de mesure"],
 "Optional label note":["可选标签文字", "Nimiön huomautus (valinnainen)", "Notiz zur Beschriftung (optional)", "ラベル注記（任意）", "Note d’étiquette (facultative)"],
 "Input status":["输入状态", "Syötteen tila", "Status der Eingabe", "入力の状態", "État de la saisie"],
 "Draft changed — Apply to plot or save. Evaluated data unchanged.":["草稿已修改；应用或保存。原评价不变。", "Luonnos muuttunut — ota käyttöön tai tallenna. Arvioidut tiedot eivät muutu.", "Entwurf geändert — anwenden oder speichern. Evaluierte Daten unverändert.", "下書きが変わりました。適用するか保存してください。評価済みデータは変わりません。", "Brouillon modifié — appliquez-le ou enregistrez-le. Données évaluées inchangées."],
 "Label note edited; Apply to plot. Blank note removes it.":["标签文字已编辑；应用。空白删除文字。", "Huomautusta muokattu; ota käyttöön. Tyhjä huomautus poistaa sen.", "Notiz geändert; bitte anwenden. Eine leere Notiz entfernt sie.", "注記を編集しました。適用してください。空欄にすると削除されます。", "Note modifiée ; appliquez-la. Une note vide la supprime."],
 "For arbitrary columns use the full text editor. Value and value_raw (and sigma and sigma_raw) must agree. Add/remove changes only the local copy. A deleted row is not a hidden label.":["任意列使用完整文本编辑器；数值和原始数值、误差及原始误差必须一致。增删仅改变本地副本；删除数据行不等于隐藏标签。", "Käytä vapaille sarakkeille tekstieditoria. value ja value_raw (sekä sigma ja sigma_raw) on oltava samat. Lisäys ja poisto muuttavat vain omaa kopiota. Poistettu rivi ei ole piilotettu nimiö.", "Für beliebige Spalten den Texteditor verwenden. value und value_raw (sowie sigma und sigma_raw) müssen übereinstimmen. Hinzufügen und Löschen ändern nur die eigene Kopie. Eine gelöschte Zeile ist keine ausgeblendete Beschriftung.", "任意の列にはテキストエディターを使います。value と value_raw（sigma と sigma_raw も）は一致させてください。追加・削除はローカルの写しだけに作用します。行の削除はラベルを隠すこととは違います。", "Pour des colonnes libres, utilisez l’éditeur de texte. value et value_raw (de même sigma et sigma_raw) doivent concorder. Ajouter ou supprimer ne change que la copie locale. Une ligne supprimée n’est pas une étiquette masquée."],
 "Ground-state mass input CSV/TXT":["基态质量输入 CSV/TXT", "Perustilan massat CSV/TXT", "Grundzustandsmassen CSV/TXT", "基底状態の質量入力 CSV/TXT", "Masses de l’état fondamental CSV/TXT"],
 "Load mass input file":["载入质量输入文件", "Lataa massatiedosto", "Massendatei laden", "質量入力ファイルを読み込む", "Charger un fichier de masses"],
 "Use neutral ground-state mass excess (me in keV/MeV) or neutral atomic mass (atomic in u). Recalculate all affected stencils using the current AME edition only. Hypothetical inputs are not experimental adoption. Blank uncertainty remains unknown.":["使用中性基态质量过剩 me（keV/MeV）或中性原子质量 atomic（u）；仅当前 AME 版本重算全部受影响组合。假设输入不当作实测采用，空误差仍未知。", "Käytä neutraalin perustilan massaylijäämää (me, keV/MeV) tai neutraalin atomin massaa (atomic, u). Kaikki muuttuvat yhdistelmät lasketaan vain nykyisellä AME:lla. Kuvitteelliset arvot eivät ole hyväksyttyjä mittauksia. Tyhjä epävarmuus jää tuntemattomaksi.", "Massenexzess des neutralen Grundzustands (me in keV/MeV) oder neutrale Atommasse (atomic in u) verwenden. Alle betroffenen Kombinationen werden nur mit der aktuellen AME-Ausgabe neu berechnet. Angenommene Werte sind keine übernommenen Messungen. Eine leere Unsicherheit bleibt unbekannt.", "中性原子の基底状態の質量超過（me、keV/MeV）または原子質量（atomic、u）を使います。影響を受ける組合せはすべて現在の AME だけで再計算されます。仮の値は採用された測定値ではありません。空欄の不確かさは不明のままです。", "Utilisez l’excès de masse de l’état fondamental neutre (me en keV/MeV) ou la masse atomique neutre (atomic en u). Toutes les combinaisons affectées sont recalculées avec la seule édition AME actuelle. Une valeur hypothétique n’est pas une mesure adoptée. Une incertitude vide reste inconnue."],
 "Quantity to recalculate / compare":["重算 / 比较物理量", "Laskettava / verrattava suure", "Neu zu berechnende / zu vergleichende Größe", "再計算・比較する物理量", "Grandeur à recalculer / comparer"],
 "Mass scenario rows":["质量场景记录", "Massarivit", "Massenzeilen", "質量の入力行", "Lignes de masses"],
 "Compare / display quantity":["比较 / 显示物理量", "Verrattava / näytettävä suure", "Größe für Vergleich / Anzeige", "比較・表示する物理量", "Grandeur à comparer / afficher"],
 "Draft only: ":["仅草稿：", "Vain luonnos: ", "Nur Entwurf: ", "下書きのみ: ", "Brouillon seulement : "],
 "File loaded as draft, not applied: ":["文件载入为草稿，尚未应用：", "Tiedosto ladattu luonnokseksi, ei käytössä: ", "Datei als Entwurf geladen, nicht angewandt: ", "ファイルを下書きとして読み込みました（未適用）: ", "Fichier chargé comme brouillon, non appliqué : "],
 "Example only: change value and sigma to your own mass input.":["仅示例：将值与误差改为你的质量输入。", "Vain esimerkki: vaihda value ja sigma omiksi arvoiksi.", "Nur Beispiel: value und sigma durch eigene Werte ersetzen.", "例です。value と sigma を自分の値に変えてください。", "Exemple seulement : remplacez value et sigma par vos valeurs."],
 "Small changes can disappear on a full mass surface. Plot only affected nuclei below. These views reset local plot filters and show new minus AME. Save inputs separately from plot data.":["全图可能看不出微小变化。下方按钮重置局部筛选，仅显示受影响核素的新值减 AME。请分别保存质量输入和绘图数据。", "Pienet muutokset voivat hävitä koko massapinnalla. Piirrä alla vain muuttuneet ytimet. Näkymät nollaavat kuvan suodattimet ja näyttävät uusi − AME. Tallenna syötteet erikseen.", "Kleine Änderungen verschwinden auf der gesamten Massenfläche. Unten nur die betroffenen Kerne zeichnen. Diese Ansichten setzen lokale Filter zurück und zeigen neu − AME. Eingaben getrennt speichern.", "小さな変化は質量面全体では見えないことがあります。下で影響を受ける核だけを描いてください。この表示は図の絞り込みをリセットし、新値 − AME を示します。入力は別に保存してください。", "Les petits changements peuvent disparaître sur la surface complète. Tracez ci-dessous les seuls noyaux affectés. Ces vues réinitialisent les filtres et montrent nouveau − AME. Enregistrez les saisies à part."],
 "No complete affected stencil for this quantity. Check neighbouring masses.":["此物理量没有完整的受影响组合，请检查相邻质量。", "Suureelle ei ole täydellistä yhdistelmää. Tarkista naapurien massat.", "Keine vollständige Kombination für diese Größe. Nachbarmassen prüfen.", "この量には完全な組合せがありません。隣の核の質量を確認してください。", "Aucune combinaison complète pour cette grandeur. Vérifiez les masses voisines."],
 "New − AME · affected rows: ":["新值 − AME · 受影响记录：", "Uusi − AME · muuttuneet rivit: ", "Neu − AME · betroffene Zeilen: ", "新値 − AME · 影響を受ける行: ", "Nouveau − AME · lignes affectées : "],
 " · Check shared N/Z gates. Export CSV and PNG from the current view.":[" · 检查共享 N/Z 范围。从当前视图导出 CSV 和 PNG。", " · Tarkista yhteinen N/Z-rajaus. Vie CSV ja PNG nykyisestä näkymästä.", " · Gemeinsamen N/Z-Bereich prüfen. CSV und PNG aus der aktuellen Ansicht exportieren.", " · 共有 N/Z 範囲を確認してください。CSV と PNG は現在の表示から出力できます。", " · Vérifiez le domaine N/Z partagé. Exportez CSV et PNG depuis la vue actuelle."],
 "Matched / unmatched: ":["匹配 / 未匹配：", "Vastaavat / vastaamattomat: ", "Zugeordnet / nicht zugeordnet: ", "対応あり・なし: ", "Appariés / non appariés : "],
 "For mass-derived quantities, only the affected rows are recalculated; unchanged rows retain AME reference values. The difference is new − AME; no delta uncertainty without covariance. Non-AME observables (Eₓ, μ, radii, etc.) use saved original instead.":["质量推导量只重算受影响行；其余保留 AME 值。差值新值减 AME，未知协方差不计算差值误差。非 AME 物理量（Eₓ、μ、半径等）与保存原始源比较。", "Massoista johdetuissa suureissa lasketaan uudelleen vain muuttuneet rivit; muut säilyttävät AME-arvon. Erotus on uusi − AME, eikä sille anneta epävarmuutta ilman kovarianssia. Muille suureille (Eₓ, μ, säteet jne.) verrataan tallennettuun alkuperäiseen.", "Bei massenabhängigen Größen werden nur die betroffenen Zeilen neu berechnet; die übrigen behalten den AME-Wert. Die Differenz ist neu − AME; ohne Kovarianz wird keine Unsicherheit angegeben. Andere Größen (Eₓ, μ, Radien usw.) werden mit dem gespeicherten Original verglichen.", "質量から導く量では、影響を受ける行だけを再計算し、他の行は AME の値を保ちます。差は新値 − AME で、共分散がないため不確かさは示しません。AME 以外の量（Eₓ、μ、半径など）は保存した元の値と比べます。", "Pour les grandeurs dérivées des masses, seules les lignes affectées sont recalculées ; les autres gardent la valeur AME. La différence est nouveau − AME, sans incertitude faute de covariance. Les autres grandeurs (Eₓ, μ, rayons…) sont comparées à l’original enregistré."],
 "Expand or disable the shared gate first":["请先扩大或关闭共享范围", "Laajenna yhteistä rajausta tai poista se ensin", "Zuerst den gemeinsamen Bereich erweitern oder ausschalten", "先に共有範囲を広げるか解除してください", "Élargissez ou désactivez d’abord le domaine partagé"],
 "Select AME2026 first":["请先选择 AME2026", "Valitse ensin AME2026", "Zuerst AME2026 wählen", "先に AME2026 を選んでください", "Choisissez d’abord AME2026"],
 "Wait until the data are ready":["请等待数据就绪", "Odota, kunnes tiedot ovat valmiina", "Warten, bis die Daten bereit sind", "データの準備ができるまでお待ちください", "Attendez que les données soient prêtes"],
 "Observable unavailable":["物理量不可用", "Suure ei saatavilla", "Größe nicht verfügbar", "この量は利用できません", "Grandeur non disponible"],
 "AME2026 unavailable":["AME2026 无法载入", "AME2026 ei saatavilla", "AME2026 nicht verfügbar", "AME2026 は利用できません", "AME2026 non disponible"],
 "No valid plotted rows; check source and filters":["无有效绘图数据，请检查来源和筛选", "Ei piirrettäviä rivejä; tarkista lähde ja suodattimet", "Keine darstellbaren Zeilen; Quelle und Filter prüfen", "描画できる行がありません。データと絞り込みを確認してください", "Aucune ligne à tracer ; vérifiez la source et les filtres"],
 "Figure example (data + layout on Apply)":["图形示例（应用时载入数据与布局）", "Kuvaesimerkki (tiedot + asettelu)", "Bildbeispiel (Daten + Layout beim Anwenden)", "図の例（適用時にデータと配置）", "Exemple de figure (données + mise en page)"],
 "Scientific example (data + settings on Apply)":["科学示例（应用时载入数据与设置）", "Tieteellinen esimerkki (tiedot + asetukset)", "Wissenschaftliches Beispiel (Daten + Einstellungen beim Anwenden)", "科学的な例（適用時にデータと設定）", "Exemple scientifique (données + réglages)"],
 "Original input: ":["原始输入：", "Alkuperäinen syöte: ", "Ursprüngliche Eingabe: ", "元の入力: ", "Saisie d’origine : "],
 "Choose an example to read its starting settings; an empty selection leaves the plot unchanged.":["选择示例查看初始设置；空选项不改变绘图。", "Valitse esimerkki nähdäksesi sen asetukset; tyhjä valinta ei muuta kuvaa.", "Beispiel wählen, um seine Einstellungen zu lesen; eine leere Auswahl ändert das Bild nicht.", "例を選ぶと初期設定を読めます。空の選択では図は変わりません。", "Choisissez un exemple pour lire ses réglages ; un choix vide ne change pas la figure."],
 "Current plot type: ":["当前图形：", "Nykyinen kuvatyyppi: ", "Aktuelle Darstellung: ", "現在の図の種類: ", "Type de figure actuel : "],
 "Add/Remove highlight: select one point or single-record cell, or enter comma-separated labels (100Sn, 94Ag[m]). Hide/show label separately. Add/change/clear caption; axis quantities and units remain tied to data. Toggle title, axis tick numbers, ordinary labels, value/σ, magic guides, and independent projection labels in advanced settings.":["增删高亮：选择一个数据点或单记录格，或输入逗号分隔核素（100Sn, 94Ag[m]）。独立隐藏/显示标签；增加/修改/清空附注；轴物理量和单位由数据决定。高级设置可开关图题、刻度、普通标签、数值/误差、魔数线与各投影标签。", "Korostus: valitse piste tai ruutu, tai kirjoita nuklidit pilkuin eroteltuina (100Sn, 94Ag[m]). Nimiön voi näyttää tai piilottaa erikseen. Kuvatekstin voi lisätä, muuttaa tai poistaa; akselien suureet ja yksiköt seuraavat tietoja. Otsikko, asteikon luvut, nimiöt, arvo/σ, maagiset viivat ja projektioiden nimiöt säädetään lisäasetuksissa.", "Hervorheben: einen Punkt oder eine Zelle wählen oder Nuklide mit Komma eingeben (100Sn, 94Ag[m]). Die Beschriftung lässt sich getrennt zeigen oder ausblenden. Ein Zusatztext kann hinzugefügt, geändert oder gelöscht werden; Achsengrößen und Einheiten folgen den Daten. Titel, Achsenzahlen, Beschriftungen, Wert/σ, magische Linien und Projektionsbeschriftungen stehen in den erweiterten Einstellungen.", "強調: 点またはセルを 1 つ選ぶか、核種をコンマで区切って入力します（100Sn, 94Ag[m]）。ラベルは別に表示・非表示にできます。注記は追加・変更・削除できます。軸の量と単位はデータに従います。タイトル、目盛り、ラベル、値と σ、魔法数の線、投影のラベルは詳細設定で切り替えます。", "Mise en évidence : choisissez un point ou une case, ou saisissez des nucléides séparés par des virgules (100Sn, 94Ag[m]). L’étiquette s’affiche ou se masque à part. La légende peut être ajoutée, modifiée ou effacée ; grandeurs et unités des axes suivent les données. Titre, graduations, étiquettes, valeur/σ, lignes magiques et étiquettes des projections se règlent dans les paramètres avancés."],
 "Every finite numeric column is independently selectable as X/Y/Z, colour, marker size or weight. Use Current X/Y/Z projections for non-nuclear tables; N/Z/A maps, nuclear chains and magic guides require valid nuclear identities. A matching column_name_sigma or column_name_uncertainty supplies error bars. Missing numeric cells are excluded, not replaced by zero.":["每个有限数值列可独立选为 X/Y/Z、色标、点大小或权重。非核数据用当前 X/Y/Z 投影；N/Z/A 图、核素链与魔数线须有效核坐标。对应列名_sigma 或 _uncertainty 提供误差棒；缺失不填零。", "Jokainen numerosarake voi olla X, Y, Z, väri, merkin koko tai paino. Käytä muille kuin ydintiedoille nykyisiä X/Y/Z-projektioita; N/Z/A-kartat, ketjut ja maagiset viivat vaativat kelvolliset nuklidit. Sarake nimi_sigma tai nimi_uncertainty antaa virhepalkit. Puuttuvat luvut jätetään pois, niitä ei korvata nollalla.", "Jede Zahlenspalte kann X, Y, Z, Farbe, Markergröße oder Gewicht sein. Für nicht nukleare Tabellen die aktuellen X/Y/Z-Projektionen verwenden; N/Z/A-Karten, Ketten und magische Linien brauchen gültige Nuklide. Eine Spalte Name_sigma oder Name_uncertainty liefert Fehlerbalken. Fehlende Zahlen werden weggelassen, nicht durch null ersetzt.", "数値列はどれも X・Y・Z、色、マーカーの大きさ、重みに使えます。核種以外の表では現在の X/Y/Z 投影を使ってください。N/Z/A 図、系列、魔法数の線には正しい核種が必要です。列名_sigma または 列名_uncertainty の列が誤差棒になります。欠けた数値は除外され、ゼロにはなりません。", "Toute colonne numérique peut servir de X, Y, Z, couleur, taille ou poids. Pour des tables non nucléaires, utilisez les projections X/Y/Z actuelles ; les cartes N/Z/A, les chaînes et les lignes magiques exigent des nucléides valides. Une colonne nom_sigma ou nom_uncertainty fournit les barres d’erreur. Les nombres manquants sont exclus, jamais remplacés par zéro."],
 "Choose Edit a copy, then Apply draft as active data. Save the input CSV or TXT and the portable session. Export SVG for vector editing; browser PDF is raster. Reapply restores the starting recipe, not your original source file edits.":["复制当前输入、编辑、应用，保存 CSV/TXT 和可移植会话。SVG 为矢量编辑，网页 PDF 为栅格。重新应用恢复初始绘图配方，不修改原数据文件。", "Valitse Muokkaa kopiota ja ota luonnos käyttöön. Tallenna syöte (CSV tai TXT) ja siirrettävä istunto. Vie SVG vektorimuokkausta varten; selaimen PDF on rasterikuva. Uudelleen käyttö palauttaa alkuasetukset, ei omia muutoksiasi lähteeseen.", "Kopie bearbeiten wählen und den Entwurf anwenden. Eingabe (CSV oder TXT) und portable Sitzung speichern. SVG für Vektorbearbeitung exportieren; das PDF des Browsers ist ein Rasterbild. Erneutes Anwenden stellt das Startrezept wieder her, nicht Ihre Änderungen an der Quelle.", "「コピーを編集」を選び、下書きを現在のデータとして適用します。入力（CSV または TXT）と持ち運び用セッションを保存してください。ベクター編集には SVG を使います。ブラウザーの PDF はラスター画像です。再適用で戻るのは最初の設定で、元データへの編集ではありません。", "Choisissez Modifier une copie, puis appliquez le brouillon. Enregistrez la saisie (CSV ou TXT) et la session portable. Exportez en SVG pour l’édition vectorielle ; le PDF du navigateur est matriciel. Réappliquer rétablit la recette initiale, pas vos modifications de la source."],
 "Mass-filter physics and worked examples · saving and loading":["质量滤波原理与示例 · 保存与载入", "Massasuodattimien fysiikka ja esimerkit · tallennus ja lataus", "Physik der Massenfilter und Beispiele · Speichern und Laden", "質量フィルターの物理と実例 · 保存と読込", "Physique des filtres de masse et exemples · enregistrer et charger"],
 "Invalid example table. Retry the load.":["示例表格无效，请重试。", "Virheellinen esimerkkitaulukko. Yritä uudelleen.", "Ungültige Beispieltabelle. Bitte erneut laden.", "例の表が正しくありません。もう一度読み込んでください。", "Table d’exemple non valide. Rechargez-la."],
 "Example timed out. Retry or reset Studio.":["示例载入超时，请重试或重置工作台。", "Esimerkin lataus kesti liian kauan. Yritä uudelleen tai nollaa Studio.", "Zeitüberschreitung beim Beispiel. Erneut versuchen oder Studio zurücksetzen.", "例の読み込みが時間切れです。再試行するかスタジオをリセットしてください。", "Délai dépassé pour l’exemple. Réessayez ou réinitialisez le Studio."],
 " · Existing shared N/Z gate remains active.":[" · 共享 N/Z 范围筛选仍启用。", " · Yhteinen N/Z-rajaus on yhä käytössä.", " · Der gemeinsame N/Z-Bereich bleibt aktiv.", " · 共有 N/Z 範囲は有効のままです。", " · Le domaine N/Z partagé reste actif."],
 " · Target outside current cohort or unavailable.":[" · 目标不在当前样本中或无法获得。", " · Kohde ei ole nykyisessä joukossa tai puuttuu.", " · Ziel nicht in der aktuellen Auswahl oder nicht verfügbar.", " · 対象が現在の範囲外か、利用できません。", " · Cible hors de la sélection actuelle ou indisponible."],
 "Weight column for weighted mean":["加权平均的权重列", "Painotetun keskiarvon painosarake", "Gewichtsspalte für den gewichteten Mittelwert", "加重平均の重み列", "Colonne de poids de la moyenne pondérée"],
 "Data column":["数据列", "Tietosarake", "Datenspalte", "データ列", "Colonne de données"],
 "Filter quantity":["筛选物理量", "Suodatettava suure", "Gefilterte Größe", "絞り込む物理量", "Grandeur filtrée"],
 "Quality / uncertainty column":["质量标记 / 不确定度列", "Laatu- / epävarmuussarake", "Spalte für Qualität / Unsicherheit", "品質・不確かさの列", "Colonne de qualité / d’incertitude"],
 "Data availability / quality":["数据有效性 / 质量", "Tietojen saatavuus / laatu", "Verfügbarkeit / Qualität der Daten", "データの有無・品質", "Disponibilité / qualité des données"],
 "Maximum uncertainty column":["最大误差对应列", "Suurimman epävarmuuden sarake", "Spalte für die größte Unsicherheit", "最大不確かさの対象列", "Colonne de l’incertitude maximale"],
 "Maximum σ (column units)":["最大 σ（列单位）", "Suurin σ (sarakkeen yksikössä)", "Größtes σ (Einheit der Spalte)", "最大 σ（列の単位）", "σ maximal (unité de la colonne)"],
 "Record state":["记录核态", "Tietueen tila", "Status des Datensatzes", "レコードの状態", "État de l’enregistrement"],
 "Nuclear category":["核素类别", "Ydinluokka", "Kernkategorie", "核種の分類", "Catégorie de noyau"],
 "Scientific qualification (before plotting)":["科学数据质量检查（绘图前）", "Tieteellinen rajaus (ennen piirtämistä)", "Wissenschaftliche Auswahl (vor dem Zeichnen)", "科学的な選別（描画前）", "Sélection scientifique (avant le tracé)"],
 "Independent uncertainty flag":["独立误差标记", "Epävarmuuden merkintä", "Kennzeichen der Unsicherheit", "不確かさの印", "Marque d’incertitude"],
 "Explicit nuclear-state kind":["明确核态类型", "Merkitty ydintilan laji", "Ausgewiesene Art des Kernzustands", "明示された核状態の種類", "Type d’état nucléaire indiqué"],
 "Independent state assignment":["独立核态归属", "Tilan tunnistuksen varmuus", "Zuordnung des Zustands", "状態の同定", "Attribution de l’état"],
 "Lifetime status":["寿命状态", "Eliniän tila", "Status der Lebensdauer", "寿命の情報", "Statut de la durée de vie"],
 "Choose the quality column in the additional filters. Non-extrapolated does not prove direct measurement. Availability and lifetime codes are categorical, never physical zero or infinite half-life.":["在附加筛选中选择质量列；非外推不等于直接测量。可用性和寿命编码仅为类别，不代表物理零值或无限寿命。", "Valitse laatusarake lisäsuodattimista. Ei-ekstrapoloitu ei todista suoraa mittausta. Saatavuus- ja elinaikakoodit ovat luokkia, eivät fysikaalinen nolla tai ääretön puoliintumisaika.", "Die Qualitätsspalte in den weiteren Filtern wählen. Nicht extrapoliert beweist keine direkte Messung. Codes für Verfügbarkeit und Lebensdauer sind Kategorien, nie eine physikalische Null oder unendliche Halbwertszeit.", "追加の絞り込みで品質の列を選びます。外挿でないことは直接測定の証明ではありません。有無と寿命のコードは分類であり、物理的なゼロや無限の半減期ではありません。", "Choisissez la colonne de qualité dans les filtres supplémentaires. Non extrapolé ne prouve pas une mesure directe. Les codes de disponibilité et de durée de vie sont des catégories, jamais un zéro physique ni une demi-vie infinie."],
 "Choose q above or leave the field blank to use the height column. Choosing q alone does not turn on additional filters. Each cell represents N and Z. Absolute σ is the reported standard uncertainty in the units of q. Relative uncertainty is 100 σ/|q|. For q = −500 keV and σ = 2 keV this gives 0.4%. At q = 0 the percentage is undefined. Missing σ stays blank. For mass excess this percentage refers to mass excess, not atomic mass.":["在上方选择质量标记对应的物理量 q，默认使用高度列。每格对应 N、Z。绝对 σ 与 q 同单位，相对值为 100 σ/|q|。例如 q = −500 keV、σ = 2 keV 时为 0.4%。q 为零时百分比无定义，缺少 σ 时留空。质量过剩的相对不确定度与原子质量的相对不确定度不同。", "Valitse q yllä tai jätä tyhjäksi, jolloin käytetään korkeussaraketta. Pelkkä valinta ei ota lisäsuodattimia käyttöön. Jokainen ruutu on yksi N ja Z. Absoluuttinen σ on ilmoitettu standardiepävarmuus q:n yksikössä. Suhteellinen epävarmuus on 100 σ/|q|. Kun q = −500 keV ja σ = 2 keV, se on 0,4 %. Kun q = 0, prosentti on määrittelemätön. Puuttuva σ jää tyhjäksi. Massaylijäämälle prosentti koskee massaylijäämää, ei atomimassaa.", "q oben wählen oder das Feld leer lassen, dann gilt die Höhenspalte. Die Wahl allein schaltet keine weiteren Filter ein. Jede Zelle steht für N und Z. Das absolute σ ist die angegebene Standardunsicherheit in der Einheit von q. Die relative Unsicherheit ist 100 σ/|q|. Für q = −500 keV und σ = 2 keV ergibt das 0,4 %. Bei q = 0 ist sie nicht definiert. Fehlendes σ bleibt leer. Beim Massenexzess bezieht sich der Prozentwert auf den Massenexzess, nicht auf die Atommasse.", "上で q を選ぶか、空欄のままにすると高さの列を使います。q を選んだだけでは追加の絞り込みは有効になりません。各セルは N と Z を表します。絶対 σ は q の単位での標準不確かさです。相対不確かさは 100 σ/|q| です。q = −500 keV、σ = 2 keV なら 0.4% です。q = 0 では定義されません。欠けた σ は空白のままです。質量超過の場合、この割合は原子質量ではなく質量超過に対するものです。", "Choisissez q ci-dessus ou laissez vide pour utiliser la colonne de hauteur. Ce choix seul n’active pas les filtres supplémentaires. Chaque case représente N et Z. Le σ absolu est l’incertitude type indiquée, dans l’unité de q. L’incertitude relative est 100 σ/|q|. Pour q = −500 keV et σ = 2 keV, elle vaut 0,4 %. Pour q = 0, elle n’est pas définie. Un σ manquant reste vide. Pour l’excès de masse, ce pourcentage se rapporte à l’excès de masse, non à la masse atomique."],
 "Uncertainty plot style":["不确定度绘图方式", "Epävarmuuden kuvatyyppi", "Darstellung der Unsicherheit", "不確かさの図の種類", "Type de figure des incertitudes"],
 "Apply the edited rows first.":["请先应用修改的数据。", "Ota ensin muokatut rivit käyttöön.", "Zuerst die geänderten Zeilen anwenden.", "先に編集した行を適用してください。", "Appliquez d’abord les lignes modifiées."],
 "Check the N/Z gate, source values and available uncertainties.":["请检查 N/Z 范围、源数据和不确定度。", "Tarkista N/Z-rajaus, lähteen arvot ja epävarmuudet.", "N/Z-Bereich, Quellwerte und Unsicherheiten prüfen.", "N/Z 範囲、元の値、不確かさの有無を確認してください。", "Vérifiez le domaine N/Z, les valeurs sources et les incertitudes."],
 "Uncertainty plotted directly. No error bars supplied for σ itself.":["已直接绘制不确定度。未提供 σ 本身的误差棒。", "Epävarmuus piirretty suoraan. σ:lla itsellään ei ole virhepalkkeja.", "Unsicherheit direkt gezeichnet. Für σ selbst gibt es keine Fehlerbalken.", "不確かさを直接描いています。σ 自体には誤差棒がありません。", "Incertitude tracée directement. σ n’a pas lui-même de barres d’erreur."],
 "Additional filters off — all source rows retained.":["附加筛选已关闭 — 保留全部源记录。", "Lisäsuodattimet pois — kaikki rivit mukana.", "Weitere Filter aus — alle Quellzeilen bleiben erhalten.", "追加の絞り込みなし。すべての行を保持します。", "Filtres supplémentaires désactivés — toutes les lignes sont conservées."],
 "pass additional filters":["通过附加筛选", "läpäisee lisäsuodattimet", "erfüllen die weiteren Filter", "行が追加の絞り込みを通過", "passent les filtres supplémentaires"],
 "Magic-number line width":["幻数线宽", "Maagisen viivan leveys", "Breite der magischen Linien", "魔法数の線の太さ", "Épaisseur des lignes magiques"],
 "Magic-number line opacity":["幻数线透明度", "Maagisen viivan peittävyys", "Deckkraft der magischen Linien", "魔法数の線の不透明度", "Opacité des lignes magiques"],
 "Magic point outline":["幻数点轮廓", "Maagisen pisteen ääriviiva", "Umriss magischer Punkte", "魔法数の点の輪郭", "Contour des points magiques"],
 "Highlight nuclides (comma-separated, e.g. 78Ni, 94Ag[m])":["高亮核素（逗号分隔，例如 78Ni, 94Ag[m]）", "Korosta nuklidit (pilkuin, esim. 78Ni, 94Ag[m])", "Nuklide hervorheben (mit Komma, z. B. 78Ni, 94Ag[m])", "核種を強調（コンマ区切り、例 78Ni, 94Ag[m]）", "Nucléides à mettre en évidence (virgules, p. ex. 78Ni, 94Ag[m])"],
 "Hide labels for these nuclides/states":["隐藏这些核素/核态标签", "Piilota näiden nuklidien/tilojen nimiöt", "Beschriftungen dieser Nuklide/Zustände ausblenden", "これらの核種・状態のラベルを隠す", "Masquer les étiquettes de ces nucléides/états"],
 "Additional plot caption (blank removes)":["附加图题文字（空白删除）", "Kuvan lisäteksti (tyhjä poistaa)", "Zusätzlicher Bildtext (leer entfernt ihn)", "図の追加注記（空欄で削除）", "Légende supplémentaire (vide pour la retirer)"],
 "3D wall ":["3D wall ", "3D-seinä ", "3D-Wand ", "3D 投影面 ", "Plan 3D "],
 "Separate ":["Separate ", "Erillinen ", "Getrennt ", "独立 ", "Séparé "],
 "Overlay markers on ":["Overlay markers on ", "Merkit päällä: ", "Marker überlagern auf ", "マーカーを重ねる: ", "Superposer les marqueurs sur "],
 "Colour classes":["色标分级", "Väriluokat", "Farbklassen", "色の区分", "Classes de couleur"],
 "Number of classes":["分级数", "Luokkien määrä", "Anzahl der Klassen", "区分の数", "Nombre de classes"],
 "Class boundaries in physical units":["物理单位分级边界", "Luokkarajat fysikaalisissa yksiköissä", "Klassengrenzen in physikalischen Einheiten", "区分の境界（物理単位）", "Limites des classes en unités physiques"],
 "Colour minimum (blank = auto)":["色标最小值（空白=自动）", "Värin minimi (tyhjä = automaattinen)", "Farbminimum (leer = automatisch)", "色の最小値（空欄 = 自動）", "Minimum de couleur (vide = auto)"],
 "Colour maximum (blank = auto)":["色标最大值（空白=自动）", "Värin maksimi (tyhjä = automaattinen)", "Farbmaximum (leer = automatisch)", "色の最大値（空欄 = 自動）", "Maximum de couleur (vide = auto)"],
 "Boundary inclusion":["边界归属", "Rajan kuuluminen luokkaan", "Zuordnung der Grenze", "境界の含め方", "Appartenance de la limite"],
 "Manual class colours (#RRGGBB; blank = palette)":["自定义分级颜色（空白=配色方案）", "Omat luokkavärit (#RRGGBB; tyhjä = paletti)", "Eigene Klassenfarben (#RRGGBB; leer = Palette)", "区分の色を指定（#RRGGBB、空欄 = パレット）", "Couleurs des classes (#RRGGBB ; vide = palette)"],
 "Independent binned colour":["独立分箱颜色", "Erillinen väri lokeroille", "Unabhängige Farbe der Bins", "ビンの独立した色", "Couleur indépendante des classes"],
 "Choose continuous colour with optional manual limits, OR discrete classes. Auto limits round outward. Uncheck for data min and max. Manual bounds take priority. Apply to update the plot.":["选择连续色标（可设范围）或离散分级；默认向外取整，取消后采用实际最小值和最大值。手动边界优先。点击应用更新图形。", "Valitse jatkuva väri (rajat valinnaiset) tai erilliset luokat. Automaattiset rajat pyöristetään ulospäin. Poista valinta, jos haluat tietojen minimin ja maksimin. Omat rajat ovat etusijalla. Ota käyttöön päivittääksesi kuvan.", "Kontinuierliche Farbe mit optionalen Grenzen oder feste Klassen wählen. Automatische Grenzen werden nach außen gerundet. Abwählen für Minimum und Maximum der Daten. Eigene Grenzen haben Vorrang. Zum Aktualisieren anwenden.", "連続カラー（限界は任意）か、区分カラーを選びます。自動の限界は外側に丸めます。解除するとデータの最小値と最大値を使います。手動の限界が優先されます。適用すると図が更新されます。", "Choisissez une couleur continue (limites facultatives) ou des classes. Les limites automatiques sont arrondies vers l’extérieur ; décochez pour utiliser le minimum et le maximum des données. Les limites manuelles sont prioritaires. Appliquez pour mettre à jour la figure."],
 "Colour uses its own physical units. With no explicit colour column, bins use their height or cell statistic. Explicit colours use one record per bin, or the selected finite-value mean. Undefined colours are grey. 1D count histograms retain count colours.":["颜色使用独立物理单位。未选择颜色列时使用柱高或分箱统计量；选择颜色列后使用单条记录或有限值均值。未定义颜色为灰色。一维计数直方图保留计数配色。", "Värillä on omat fysikaaliset yksiköt. Ilman värisaraketta lokero käyttää korkeuttaan tai ruudun tunnuslukua. Oma väri käyttää yhtä tietuetta lokeroa kohti tai valittua äärellisten arvojen keskiarvoa. Määrittelemätön väri on harmaa. 1D-histogrammit säilyttävät lukumäärävärit.", "Die Farbe hat eigene physikalische Einheiten. Ohne Farbspalte verwenden Bins ihre Höhe oder Zellstatistik. Eine eigene Farbe nutzt einen Datensatz je Bin oder den gewählten Mittelwert. Nicht definierte Farben sind grau. 1D-Histogramme behalten die Farben der Anzahl.", "色には独自の物理単位があります。色の列を指定しない場合、ビンは高さまたはセルの統計量を使います。指定した場合は 1 ビン 1 レコード、または有限値の平均を使います。定義できない色は灰色です。1D 度数分布は度数の色を保ちます。", "La couleur a ses propres unités physiques. Sans colonne de couleur, les classes utilisent leur hauteur ou la statistique de la case. Une couleur explicite prend un enregistrement par classe, ou la moyenne choisie. Une couleur non définie est grise. Les histogrammes 1D gardent les couleurs des effectifs."],
 "Nuclear chain lines":["核素链连线", "Ydinketjujen viivat", "Linien der Kernketten", "核種系列の線", "Lignes des chaînes de noyaux"],
 "Selected group values (comma separated)":["选定组数值（逗号分隔）", "Valitut ryhmäarvot (pilkuin eroteltuina)", "Gewählte Gruppenwerte (mit Komma getrennt)", "選択する群の値（コンマ区切り）", "Valeurs de groupe choisies (séparées par des virgules)"],
 "Projection chain and scales":["投影连线与刻度", "Projektion ketju ja asteikot", "Kette und Skalen der Projektion", "投影の系列とスケール", "Chaîne et échelles de la projection"],
 "3D wall group":["三维壁面分组", "3D-seinän ryhmä", "Gruppe der 3D-Wand", "3D 投影面の群", "Groupe du plan 3D"],
 "3D wall lines":["三维壁面连线", "3D-seinän viivat", "Linien der 3D-Wand", "3D 投影面の線", "Lignes du plan 3D"],
 "2D group":["二维分组", "2D-ryhmä", "2D-Gruppe", "2D の群", "Groupe 2D"],
 "2D lines":["二维连线", "2D-viivat", "2D-Linien", "2D の線", "Lignes 2D"],
 "scale (separate view only)":["刻度（独立图）", "asteikko (vain erillinen näkymä)", "Skala (nur getrennte Ansicht)", "スケール（独立表示のみ）", "échelle (vue séparée seulement)"],
 "Separate projections rescale the main filtered cohort; points excluded by the main plot are not recovered. N, Z and A remain linear in separate views. 3D walls share the parent scale. Selected group values are shared across views and interpreted using each view’s group variable. Zero and negative values are never replaced for log axes.":["独立投影在主图筛选后的数据上重新变换；主图已排除的数据不会恢复。独立图的 N、Z、A 保持线性；三维壁面共享主图刻度。选定组数值在各视图共享，按该视图的分组变量解释。对数轴不会替换零或负数。", "Erilliset projektiot skaalaavat pääkuvan suodatetun joukon uudelleen; pääkuvasta poistetut pisteet eivät palaa. N, Z ja A pysyvät lineaarisina. 3D-seinät käyttävät pääkuvan asteikkoa. Valitut ryhmäarvot ovat yhteisiä, ja kukin näkymä tulkitsee ne omalla ryhmämuuttujallaan. Nollia ja negatiivisia arvoja ei koskaan korvata log-akselilla.", "Getrennte Projektionen skalieren die gefilterte Auswahl des Hauptbilds neu; dort ausgeschlossene Punkte kommen nicht zurück. N, Z und A bleiben linear. 3D-Wände übernehmen die Skala des Hauptbilds. Gewählte Gruppenwerte gelten für alle Ansichten und werden mit deren Gruppenvariable gelesen. Null und negative Werte werden auf Log-Achsen nie ersetzt.", "独立した投影は主図の絞り込み後のデータを再スケールします。主図で除かれた点は戻りません。N・Z・A は線形のままです。3D 投影面は主図のスケールを使います。群の値は全表示で共有され、各表示の群変数で解釈されます。対数軸でゼロや負の値を置き換えることはありません。", "Les projections séparées remettent à l’échelle la sélection filtrée ; les points exclus de la figure principale ne reviennent pas. N, Z et A restent linéaires. Les plans 3D gardent l’échelle principale. Les valeurs de groupe sont communes et lues avec la variable de groupe de chaque vue. Les valeurs nulles ou négatives ne sont jamais remplacées sur un axe logarithmique."],
 "Additional groups can be entered by value.":["其他组可直接输入数值。", "Lisäryhmiä voi antaa arvoina.", "Weitere Gruppen können als Wert eingegeben werden.", "他の群は値で入力できます。", "D’autres groupes peuvent être saisis par valeur."],
 "Copy all source columns to editor":["复制全部源列到编辑区", "Kopioi kaikki lähdesarakkeet editoriin", "Alle Quellspalten in den Editor kopieren", "元の全列をエディターへコピー", "Copier toutes les colonnes dans l’éditeur"],
 "Use guides for shell closures, or small point outlines. Both magic point and magic overlay options share one outline in 2D. Tap a point to inspect its state, source and values.":["壳闭合优先使用参考线，也可用小点轮廓。二维幻数与叠加幻数同时开启时共用轮廓。点击数据点查看核态、来源及数值。", "Käytä viivoja kuorisulkeumille tai pieniä pisteiden ääriviivoja. 2D-kuvassa molemmat asetukset käyttävät samaa ääriviivaa. Napauta pistettä nähdäksesi tilan, lähteen ja arvot.", "Linien für Schalenabschlüsse oder kleine Umrisse verwenden. In 2D teilen sich beide Optionen einen Umriss. Einen Punkt antippen, um Zustand, Quelle und Werte zu sehen.", "閉殻には線、または点の小さな輪郭を使えます。2D では両方の設定が同じ輪郭を使います。点をタップすると状態・出典・値が見えます。", "Utilisez des lignes pour les fermetures de couche ou de petits contours de points. En 2D, les deux options partagent un seul contour. Touchez un point pour voir son état, sa source et ses valeurs."],
 "Quick setup: Names and numerical values are separate. Uncertainty accompanies the value only; the global uncertainty switch also applies. Turning either off never removes a point, highlight, error bar or source record. Dense labels may be shortened to names; increase canvas width or reduce label density.":["快速设置：名称与数值独立；误差仅随数值显示，且受全局误差开关控制。关闭标签不删除点、高亮、误差棒或源记录。密集时可简化为名称；增大画布或减少标签数量。", "Nimet ja lukuarvot valitaan erikseen. Epävarmuus kuuluu vain arvoon, ja yleinen epävarmuuskytkin vaikuttaa myös. Pois kytkeminen ei koskaan poista pistettä, korostusta, virhepalkkia tai tietuetta. Tiheät nimiöt voidaan lyhentää nimiksi; levennä kuvaa tai vähennä nimiöitä.", "Namen und Zahlenwerte werden getrennt gewählt. Die Unsicherheit gehört nur zum Wert; der globale Schalter gilt ebenfalls. Ausschalten entfernt nie einen Punkt, eine Hervorhebung, einen Fehlerbalken oder Datensatz. Dichte Beschriftungen werden auf Namen gekürzt; Bild verbreitern oder weniger Beschriftungen wählen.", "名称と数値は別々に選びます。不確かさは値にだけ付き、全体の不確かさ設定にも従います。切っても点・強調・誤差棒・レコードは消えません。混み合うラベルは名称だけになります。図を広げるかラベルを減らしてください。", "Noms et valeurs se choisissent séparément. L’incertitude n’accompagne que la valeur et suit aussi le réglage global. Les désactiver ne retire jamais un point, une mise en évidence, une barre d’erreur ou un enregistrement. Les étiquettes denses peuvent être réduites au nom ; élargissez la figure ou diminuez leur nombre."],
 "Checks axes, colour, size and active weight. Unchecked allows flagged rows through this filter. Ranges and record gates below still apply.":["检查坐标轴、颜色、大小和启用的权重列。不勾选时此项允许外推数据，仍应用下方范围和记录筛选。", "Tarkistaa akselit, värin, koon ja käytössä olevan painon. Ilman valintaa merkityt rivit läpäisevät tämän suodattimen. Alla olevat rajat pätevät silti.", "Prüft Achsen, Farbe, Größe und aktives Gewicht. Ohne Häkchen passieren markierte Zeilen diesen Filter. Die Bereiche und Filter unten gelten weiterhin.", "軸・色・大きさ・有効な重みを調べます。チェックなしでは印付きの行もこの絞り込みを通ります。下の範囲と条件は引き続き有効です。", "Vérifie axes, couleur, taille et poids actif. Décoché, les lignes marquées passent ce filtre. Les plages et conditions ci-dessous restent valables."],
 "Custom combination":["自定义组合", "Oma yhdistelmä", "Eigene Kombination", "独自の組合せ", "Combinaison personnalisée"],
 " (inactive outside 3D)":["（非三维视图中无效）", " (ei käytössä 3D:n ulkopuolella)", " (außerhalb von 3D inaktiv)", "（3D 以外では無効）", " (inactif hors 3D)"],
 "excluded":["已排除", "jätetty pois", "ausgeschlossen", "除外", "exclus"],
 "Toggle the label in the plot and saved figure. The selection ring and data are unchanged.":["切换图中和导出图中的所选标签。保留选中圆环和数据。", "Näytä tai piilota nimiö kuvassa ja tallennetussa kuvassa. Valintarengas ja tiedot eivät muutu.", "Beschriftung im Bild und im gespeicherten Bild ein- oder ausschalten. Auswahlring und Daten bleiben gleich.", "図と保存した図でのラベル表示を切り替えます。選択リングとデータは変わりません。", "Affiche ou masque l’étiquette dans la figure et le fichier enregistré. L’anneau et les données ne changent pas."],
 "Chain coordinate min":["核素链坐标下限", "Ketjun koordinaatin minimi", "Kettenkoordinate, Minimum", "系列座標の最小値", "Coordonnée de chaîne, minimum"],
 "Chain coordinate max":["核素链坐标上限", "Ketjun koordinaatin maksimi", "Kettenkoordinate, Maximum", "系列座標の最大値", "Coordonnée de chaîne, maximum"],
 "X observable min":["X 物理量下限", "X-suureen minimi", "X-Größe, Minimum", "X の量の最小値", "Grandeur X, minimum"],
 "X observable max":["X 物理量上限", "X-suureen maksimi", "X-Größe, Maximum", "X の量の最大値", "Grandeur X, maximum"],
 "Highlight nuclide":["高亮核素", "Korosta nuklidi", "Nuklid hervorheben", "核種を強調", "Mettre un nucléide en évidence"],
 "Font size":["字体大小", "Kirjasinkoko", "Schriftgröße", "文字の大きさ", "Taille des caractères"],
 "Marker size":["标记大小", "Merkin koko", "Markergröße", "マーカーの大きさ", "Taille des marqueurs"],
 "Line width":["线宽", "Viivan leveys", "Linienbreite", "線の太さ", "Épaisseur des lignes"],
 "Numeric colour palette":["数值颜色配色", "Lukuarvojen väripaletti", "Farbpalette für Zahlenwerte", "数値の配色", "Palette de couleurs numérique"],
 "Nuclear parity filter (Z, N)":["核子数奇偶筛选 (Z, N)", "Pariteettisuodatin (Z, N)", "Filter für Paritäten (Z, N)", "偶奇性の絞り込み（Z, N）", "Filtre de parité (Z, N)"],
 "Maximum Y σ (blank = all)":["Y 标准不确定度上限（留空不限）", "Suurin Y:n σ (tyhjä = kaikki)", "Größtes σ von Y (leer = alle)", "Y の最大 σ（空欄 = すべて）", "σ maximal de Y (vide = tous)"],
 "Additional chains":["附加核素链", "Lisäketjut", "Weitere Ketten", "追加の系列", "Chaînes supplémentaires"],
 "Both # switches off includes all records. Flags apply to X, Y and selected colour. A σ limit excludes missing Y uncertainties.":["两个 # 开关均关闭时包含所有记录。筛选 X、Y 和所选颜色列的标记。设置 σ 上限时排除 Y 不确定度缺失的记录。", "Kun molemmat #-valinnat ovat pois, kaikki tietueet ovat mukana. Merkinnät koskevat X:ää, Y:tä ja väriä. σ-raja jättää pois arvot, joiden Y-epävarmuus puuttuu.", "Sind beide #-Schalter aus, bleiben alle Datensätze. Die Kennzeichen gelten für X, Y und die gewählte Farbe. Eine σ-Grenze schließt fehlende Y-Unsicherheiten aus.", "# の設定が両方とも切なら全レコードを含みます。印は X・Y・選択した色に適用します。σ の限界を設けると Y の不確かさがない行は除かれます。", "Avec les deux options # désactivées, tous les enregistrements sont inclus. Les marques concernent X, Y et la couleur choisie. Une limite de σ exclut les incertitudes de Y manquantes."],
 "Data ranges and gates":["数据范围与筛选", "Tietojen alueet ja rajaukset", "Datenbereiche und Filter", "データの範囲と条件", "Plages et filtres de données"],
 "E · Y bars   L · lines   U · uncertainties   Esc · clear selection":["E · Y 误差棒   L · 连线   U · 不确定度   Esc · 取消选择", "E · Y-palkit   L · viivat   U · epävarmuudet   Esc · poista valinta", "E · Y-Balken   L · Linien   U · Unsicherheiten   Esc · Auswahl aufheben", "E · Y 誤差棒   L · 線   U · 不確かさ   Esc · 選択解除", "E · barres Y   L · lignes   U · incertitudes   Esc · annuler la sélection"],
 "Error bars and label text are independent. Data exports keep source uncertainties.":["误差棒与标签文字独立，数据导出保留原始不确定度。", "Virhepalkit ja nimiötekstit ovat erillisiä. Tietojen vienti säilyttää epävarmuudet.", "Fehlerbalken und Beschriftungen sind unabhängig. Datenexporte behalten die Unsicherheiten.", "誤差棒とラベルの文字は独立です。データ出力には不確かさが残ります。", "Barres d’erreur et étiquettes sont indépendantes. Les exports conservent les incertitudes."],
 "Uncertainty text is off. Error bars remain independent.":["不确定度文字已关闭。误差棒可单独设置。", "Epävarmuusteksti on pois. Virhepalkit ovat erikseen.", "Unsicherheitstext ist aus. Fehlerbalken bleiben unabhängig.", "不確かさの文字は非表示です。誤差棒は別に設定します。", "Le texte d’incertitude est masqué. Les barres d’erreur restent indépendantes."],
 "Data ranges":["数据范围", "Tietojen alueet", "Datenbereiche", "データ範囲", "Plages de données"],
 "Automatic":["自动", "Automaattinen", "Automatisch", "自動", "Automatique"],
 "No points in view. Press G to fit or show hidden series. ":["当前视野中无点。按 G 适配或显示隐藏序列。 ", "Ei pisteitä näkymässä. Paina G sovittaaksesi tai näytä piilotetut sarjat. ", "Keine Punkte im Bild. G zum Einpassen drücken oder ausgeblendete Reihen zeigen. ", "表示範囲に点がありません。G で全体表示にするか、隠した系列を表示してください。 ", "Aucun point visible. Appuyez sur G pour ajuster ou affichez les séries masquées. "],
 "PDF export requested":["已请求 PDF 导出", "PDF-vienti pyydetty", "PDF-Export angefordert", "PDF 出力を開始しました", "Export PDF demandé"],
 "Saved original":["保存的原值", "Tallennettu alkuperäinen", "Gespeichertes Original", "保存した元データ", "Original enregistré"],
 "Original input":["原输入", "Alkuperäinen syöte", "Ursprüngliche Eingabe", "元の入力", "Saisie d’origine"],
 "Choose data columns":["选择数据列", "Valitse tietosarakkeet", "Datenspalten wählen", "データ列を選ぶ", "Choisir les colonnes"],
 "Local input / scenario":["本地输入 / 场景", "Oma syöte / skenaario", "Eigene Eingabe / Szenario", "ローカル入力・シナリオ", "Saisie locale / scénario"],
 "User-defined hypothetical input — not a measurement; original evaluation unchanged.":["用户假设输入，非实测；原始评价值保持不变。", "Käyttäjän kuvitteellinen arvo — ei mittaus; alkuperäinen arvio ei muutu.", "Vom Nutzer angenommener Wert — keine Messung; die Evaluation bleibt unverändert.", "利用者が仮定した値で、測定値ではありません。元の評価値は変わりません。", "Valeur hypothétique de l’utilisateur — pas une mesure ; l’évaluation d’origine est inchangée."],
 "Evaluated baseline: ":["原始评价值：", "Arvioitu vertailuarvo: ", "Evaluierter Vergleichswert: ", "評価された基準値: ", "Valeur évaluée de référence : "],
 "Source kind: ":["来源类别：", "Lähteen laji: ", "Art der Quelle: ", "出典の種類: ", "Type de source : "],
 "User label note: ":["用户标签文字：", "Käyttäjän huomautus: ", "Notiz des Nutzers: ", "利用者の注記: ", "Note de l’utilisateur : "],
 "Download requested: ":["已请求下载：", "Lataus pyydetty: ", "Download angefordert: ", "ダウンロードを開始: ", "Téléchargement demandé : "],
 "Enter a nuclide such as 132Sn for an exact match, or search text":["输入 132Sn 等核素精确匹配，或搜索文本", "Kirjoita nuklidi, esim. 132Sn, tai hae tekstillä", "Nuklid wie 132Sn für einen genauen Treffer eingeben oder Text suchen", "132Sn のように核種を入力すると完全一致、または文字で検索", "Saisissez un nucléide comme 132Sn (correspondance exacte) ou un texte"],
 "Choose one primary dataset. Chart My Data uses the applied user table only. Reference layers are separate. A shared chart gate can still limit the plotted region.":["选择一个主数据源。核图“我的数据”仅使用已应用的用户表。参考图层单独控制。共享核图范围仍可能限制绘图区域。", "Valitse yksi pääaineisto. Kartan omat tiedot käyttää vain käyttöön otettua taulukkoa. Vertailutasot ovat erillisiä. Kartan yhteinen rajaus voi silti rajoittaa aluetta.", "Einen Hauptdatensatz wählen. Karteneigene Daten nutzt nur die angewandte Tabelle. Referenzebenen sind getrennt. Ein gemeinsamer Bereich der Karte kann das Bild weiter einschränken.", "主データを 1 つ選びます。「核図表マイデータ」は適用済みの表だけを使います。参照レイヤーは別です。核図表の共有範囲は引き続き描画範囲を制限します。", "Choisissez un jeu de données principal. Mes données de la carte n’utilise que la table appliquée. Les couches de référence sont séparées. Le domaine partagé de la carte peut encore limiter la région."],
 "Edit a copy opens a private draft. Select a value in the input preview, edit it and apply the draft. Cancel or undo to recover the prior value. The original source stays intact.":["“编辑副本”打开本地草稿。选择输入预览中的数值，编辑后应用。可取消或撤销。原始数据保持不变。", "Muokkaa kopiota avaa oman luonnoksen. Valitse arvo esikatselusta, muuta sitä ja ota luonnos käyttöön. Peruuta tai kumoa palauttaa arvon. Alkuperäinen lähde säilyy.", "Kopie bearbeiten öffnet einen eigenen Entwurf. Einen Wert in der Vorschau wählen, ändern und den Entwurf anwenden. Abbrechen oder Rückgängig stellt den alten Wert her. Die Originalquelle bleibt erhalten.", "「コピーを編集」で自分用の下書きを開きます。プレビューで値を選び、編集して適用します。取消で元の値に戻ります。元データはそのままです。", "Modifier une copie ouvre un brouillon privé. Choisissez une valeur dans l’aperçu, modifiez-la et appliquez le brouillon. Annuler rétablit la valeur. La source d’origine reste intacte."],
 "New ME opens a separate ground-state mass draft. Add your value and uncertainty, then update the draft. To change only the displayed observable use Edit a copy instead.":["“新质量”打开独立的基态质量草稿。输入值和不确定度并更新草稿。如仅修改所示物理量，使用“编辑副本”。", "Uusi ME avaa erillisen perustilan massaluonnoksen. Lisää arvo ja epävarmuus ja päivitä luonnos. Jos haluat muuttaa vain näytettävää suuretta, käytä Muokkaa kopiota.", "Neuer ME öffnet einen getrennten Entwurf für Grundzustandsmassen. Wert und Unsicherheit eintragen und den Entwurf aktualisieren. Um nur die gezeigte Größe zu ändern, Kopie bearbeiten verwenden.", "「新 ME」は基底状態質量の別の下書きを開きます。値と不確かさを加えて更新します。表示中の量だけを変えるときは「コピーを編集」を使います。", "Nouveau ME ouvre un brouillon séparé de masses de l’état fondamental. Ajoutez valeur et incertitude, puis mettez-le à jour. Pour changer seulement la grandeur affichée, utilisez Modifier une copie."],
 "Plot inputs only uses your mass excesses in keV. Compare with AME gives new minus reference. A derived quantity such as S₂ₙ takes unchanged neighbours from the named AME edition. No difference σ is inferred from missing covariance.":["“仅绘制输入”使用质量过剩（keV）。比较差值为新值减 AME。S₂ₙ 等推导量从所示 AME 版本读取未替换的邻核。缺少协方差时不推断差值误差。", "Piirrä vain syötteet näyttää omat massaylijäämäsi (keV). AME-vertailu antaa uusi − vertailu. Johdettu suure, kuten S₂ₙ, ottaa muuttumattomat naapurit nimetystä AME:sta. Erotukselle ei päätellä σ:aa, koska kovarianssi puuttuu.", "Nur Eingaben zeichnen verwendet Ihre Massenexzesse in keV. Der AME-Vergleich liefert neu minus Referenz. Eine abgeleitete Größe wie S₂ₙ nimmt unveränderte Nachbarn aus der genannten AME-Ausgabe. Ohne Kovarianz wird kein σ der Differenz angegeben.", "「入力だけを描く」は keV 単位の自分の質量超過を使います。AME との比較は新値 − 参照値です。S₂ₙ のような導出量では、変わらない隣の核は指定の AME から取ります。共分散がないため差の σ は推定しません。", "Tracer seulement les saisies utilise vos excès de masse en keV. La comparaison avec AME donne nouveau moins référence. Une grandeur dérivée comme S₂ₙ prend les voisins inchangés dans l’édition AME indiquée. Sans covariance, aucun σ de la différence n’est donné."],
 "View current plot keeps the chosen figure. Switching to scatter changes its style. Save mass inputs separately from result rows. Keep a portable session for the plotted data and settings.":["“查看当前图形”保持原图。切换散点图会改变图形样式。质量输入与结果行分别保存，使用便携会话保存绘图数据和设置。", "Näytä nykyinen kuva säilyttää valitun kuvan. Pistekuvioon vaihto muuttaa tyyliä. Tallenna massasyötteet erikseen tuloksista. Säilytä siirrettävä istunto tietoja ja asetuksia varten.", "Aktuelles Bild zeigen behält die gewählte Darstellung. Der Wechsel zum Streudiagramm ändert sie. Masseneingaben getrennt von Ergebnissen speichern. Für Daten und Einstellungen eine portable Sitzung behalten.", "「現在の図を見る」は選んだ図を保ちます。散布図に切り替えると種類が変わります。質量入力は結果の行と別に保存してください。データと設定には持ち運び用セッションを残してください。", "Voir la figure actuelle conserve la figure choisie. Passer au nuage de points change son style. Enregistrez les masses saisies à part des résultats. Gardez une session portable pour les données et les réglages."],
 "Applied chart rows only. Uncheck to return to the previous source.":["仅使用核图中已应用的数据行。取消勾选返回上一来源。", "Vain kartan käyttöön otetut rivit. Poista valinta palataksesi edelliseen lähteeseen.", "Nur angewandte Zeilen der Karte. Abwählen, um zur vorigen Quelle zurückzukehren.", "核図表で適用した行だけです。解除すると前のデータに戻ります。", "Seulement les lignes appliquées de la carte. Décochez pour revenir à la source précédente."],
 "First apply a table in Chart My Data. For adopted masses use New masses / AME comparison.":["先在核图“我的数据”中应用数据表。已采用质量请使用“新质量 / AME 比较”。", "Ota ensin taulukko käyttöön kartan omissa tiedoissa. Hyväksytyille massoille käytä kohtaa Uudet massat / AME-vertailu.", "Zuerst eine Tabelle in den karteneigenen Daten anwenden. Für übernommene Massen Neue Massen / AME-Vergleich verwenden.", "先に核図表マイデータで表を適用してください。採用した質量には「新しい質量と AME の比較」を使います。", "Appliquez d’abord une table dans Mes données de la carte. Pour les masses adoptées, utilisez Nouvelles masses / comparaison AME."],
 "Resume input draft":["继续编辑输入草稿", "Jatka luonnosta", "Entwurf fortsetzen", "入力の下書きを再開", "Reprendre le brouillon"],
 "Ticks show plotted rows. Search filters this table only. Full table exports include every row and column.":["勾选标记表示已进入绘图。搜索只筛选此表。完整表导出全部行列。", "Rastit näyttävät piirretyt rivit. Haku suodattaa vain tätä taulukkoa. Koko taulukon vienti sisältää kaikki rivit ja sarakkeet.", "Häkchen zeigen gezeichnete Zeilen. Die Suche filtert nur diese Tabelle. Der Export der ganzen Tabelle enthält alle Zeilen und Spalten.", "チェックは描画中の行を示します。検索はこの表だけを絞り込みます。全表の出力にはすべての行と列が含まれます。", "Les coches indiquent les lignes tracées. La recherche ne filtre que cette table. L’export complet contient toutes les lignes et colonnes."],
 " The shift holds the formula fixed and substitutes your masses. Δ compares with the published AME quantity and can differ slightly.":[" 质量组合差值使用同一公式替换新质量。Δ 与已发表的 AME 量比较，两者可能有微小差异。", " Siirtymä käyttää samaa kaavaa ja vaihtaa vain massasi. Δ vertaa julkaistuun AME-arvoon ja voi poiketa hieman.", " Die Änderung behält die Formel bei und setzt Ihre Massen ein. Δ vergleicht mit dem veröffentlichten AME-Wert und kann leicht abweichen.", " この変化は同じ式に自分の質量を入れたものです。Δ は公表された AME の値との比較で、わずかに異なることがあります。", " L’écart garde la formule et remplace vos masses. Δ compare à la valeur AME publiée et peut différer légèrement."],
 "Calculate a comparison with common rows first.":["请先计算含匹配数据行的比较结果。", "Laske ensin vertailu, jossa on yhteisiä rivejä.", "Zuerst einen Vergleich mit gemeinsamen Zeilen berechnen.", "先に共通の行がある比較を計算してください。", "Calculez d’abord une comparaison ayant des lignes communes."],
 "Mass inputs or settings changed. Plot again before exporting. The table still shows the previous result.":["质量输入或设置已变更，请重新绘图后导出。当前表格仍为上次结果。", "Massat tai asetukset muuttuivat. Piirrä uudelleen ennen vientiä. Taulukko näyttää yhä edellisen tuloksen.", "Massen oder Einstellungen geändert. Vor dem Export neu zeichnen. Die Tabelle zeigt noch das vorige Ergebnis.", "質量または設定が変わりました。出力の前に描き直してください。表はまだ前の結果です。", "Masses ou réglages modifiés. Retracez avant d’exporter. La table montre encore le résultat précédent."],
 "Input draft pending. Apply it to update the plot. The active source is unchanged.":["输入草稿尚未应用。请应用后更新绘图，当前数据源保持不变。", "Luonnos odottaa. Ota käyttöön päivittääksesi kuvan. Aktiivinen lähde ei ole muuttunut.", "Entwurf wartet. Zum Aktualisieren des Bildes anwenden. Die aktive Quelle ist unverändert.", "未適用の下書きがあります。適用すると図が更新されます。現在のデータは変わっていません。", "Brouillon en attente. Appliquez-le pour mettre à jour la figure. La source active est inchangée."],
 "State":["核态", "Tila", "Zustand", "状態", "État"],
 "Source":["数据源", "Lähde", "Quelle", "データ源", "Source"],
 "Optional one-time copy of adopted ground states. Review the rows first. The chart stays unchanged.":["可选操作：预览并一次性复制已采用基态。核图数据保持不变。", "Valinnainen kertakopio hyväksytyistä perustiloista. Tarkista rivit ensin. Kartta ei muutu.", "Optionale einmalige Kopie übernommener Grundzustände. Zeilen zuerst prüfen. Die Karte bleibt unverändert.", "採用済み基底状態を一度だけコピーできます（任意）。先に行を確認してください。核図表は変わりません。", "Copie unique et facultative des états fondamentaux adoptés. Vérifiez d’abord les lignes. La carte ne change pas."],
 "selected":["选中", "valittu", "gewählt", "選択済み", "choisi"],
 "Skipped":["已跳过", "Ohitettu", "Übersprungen", "スキップ", "Ignoré"],
 "Invalid":["无效", "Virheellinen", "Ungültig", "無効", "Non valide"],
 "Ground states only. Copied as hypothetical. Existing rows cannot be overwritten.":["仅基态。作为假设值复制，禁止覆盖已有行。", "Vain perustilat. Kopioidaan kuvitteellisina. Olemassa olevia rivejä ei voi korvata.", "Nur Grundzustände. Als angenommene Werte kopiert. Vorhandene Zeilen können nicht überschrieben werden.", "基底状態のみ。仮の値としてコピーします。既存の行は上書きできません。", "États fondamentaux seulement. Copiés comme hypothétiques. Les lignes existantes ne peuvent pas être remplacées."],
 "Use":["采用", "Käytä", "Verwenden", "使用", "Utiliser"],
 "Reference":["来源", "Viite", "Referenz", "参照", "Référence"],
 "Chart changed. Review the updated selection before copying.":["核图数据已改变，请重新核对选择。", "Kartta muuttui. Tarkista valinta ennen kopiointia.", "Karte geändert. Auswahl vor dem Kopieren prüfen.", "核図表が変わりました。コピーの前に選択を確認してください。", "Carte modifiée. Vérifiez la sélection avant de copier."],
 "Already in draft. Clear these selections or edit the existing rows. ":["草稿已包含以下核素。请取消选择或编辑已有行。", "On jo luonnoksessa. Poista valinnat tai muokkaa rivejä. ", "Bereits im Entwurf. Auswahl aufheben oder vorhandene Zeilen ändern. ", "すでに下書きにあります。選択を解除するか既存の行を編集してください。 ", "Déjà dans le brouillon. Retirez ces choix ou modifiez les lignes existantes. "],
 "Chart rows copied into private draft":["核图数据已复制到本地草稿", "Kartan rivit kopioitu luonnokseen", "Zeilen der Karte in den Entwurf kopiert", "核図表の行を下書きにコピーしました", "Lignes de la carte copiées dans le brouillon"],
 "Previous draft restored":["已恢复上一份草稿", "Edellinen luonnos palautettu", "Voriger Entwurf wiederhergestellt", "前の下書きに戻しました", "Brouillon précédent rétabli"],
 "Input ME only · keV · no reference rows added":["仅绘制输入质量过剩 · keV · 未添加参考数据行", "Vain syötetyt ME:t · keV · ei vertailurivejä", "Nur eingegebene ME · keV · keine Referenzzeilen", "入力した ME のみ · keV · 参照行なし", "ME saisis seulement · keV · sans ligne de référence"],
 "Input editor contains a separate draft. Apply or clear it before replacing the result.":["输入编辑器中另有草稿。请先应用或清除该草稿。", "Editorissa on erillinen luonnos. Ota se käyttöön tai tyhjennä ennen tuloksen korvaamista.", "Der Editor enthält einen anderen Entwurf. Vor dem Ersetzen des Ergebnisses anwenden oder löschen.", "エディターに別の下書きがあります。結果を置き換える前に適用するか消去してください。", "L’éditeur contient un autre brouillon. Appliquez-le ou effacez-le avant de remplacer le résultat."],
 "new − AME":["新值 − AME", "uusi − AME", "neu − AME", "新値 − AME", "nouveau − AME"],
 "Remove ":["移除 ", "Poista ", "Entfernen: ", "削除 ", "Retirer "],
 "Row removed. Undo restores it.":["该行已移除，可撤销。", "Rivi poistettu. Kumoa palauttaa sen.", "Zeile entfernt. Rückgängig stellt sie wieder her.", "行を削除しました。「元に戻す」で復元できます。", "Ligne retirée. Annuler la rétablit."],
 "Add a ground-state mass or load a draft to enable plotting.":["请先添加基态质量或载入草稿以启用绘图。", "Lisää perustilan massa tai lataa luonnos, jotta voit piirtää.", "Eine Grundzustandsmasse hinzufügen oder einen Entwurf laden, um zu zeichnen.", "基底状態の質量を加えるか下書きを読み込むと描画できます。", "Ajoutez une masse de l’état fondamental ou chargez un brouillon pour tracer."],
 "Draft comparison in keV. # marks estimates. No σ for Δ without covariance. Recalculating derived quantities uses AME for unchanged neighbours.":["草稿比较单位为 keV，# 表示估算。未提供协方差时差值误差留空。推导量重算沿用未修改的 AME 邻核。", "Luonnoksen vertailu, keV. # merkitsee arviota. Δ:lle ei anneta σ:aa ilman kovarianssia. Johdetut suureet käyttävät AME-arvoja muuttumattomille naapureille.", "Entwurfsvergleich in keV. # kennzeichnet Schätzwerte. Ohne Kovarianz kein σ für Δ. Abgeleitete Größen verwenden AME für unveränderte Nachbarn.", "下書きの比較（keV）。# は推定値です。共分散がないため Δ の σ はありません。導出量では、変わらない隣の核に AME を使います。", "Comparaison du brouillon en keV. # marque les estimations. Pas de σ pour Δ sans covariance. Les grandeurs dérivées utilisent AME pour les voisins inchangés."],
 "Inputs only. Turn on AME comparison to calculate changes or derived quantities.":["仅使用输入。启用 AME 比较后才能计算变化和推导量。", "Vain syötteet. Kytke AME-vertailu päälle laskeaksesi muutokset tai johdetut suureet.", "Nur Eingaben. AME-Vergleich einschalten, um Änderungen oder abgeleitete Größen zu berechnen.", "入力のみです。変化や導出量を計算するには AME 比較を有効にしてください。", "Saisies seulement. Activez la comparaison AME pour calculer les écarts ou les grandeurs dérivées."],
 "The figure shows the previous calculation. Plot the current inputs or recalculate to export.":["当前图形是上一次的计算结果。请重新绘制输入或重算后再导出。", "Kuva näyttää edellisen laskun. Piirrä syötteet tai laske uudelleen ennen vientiä.", "Das Bild zeigt die vorige Rechnung. Zum Export die Eingaben zeichnen oder neu berechnen.", "図は前の計算です。出力するには現在の入力を描くか再計算してください。", "La figure montre le calcul précédent. Tracez les saisies ou recalculez avant d’exporter."],
 "Apply or discard the separate input draft first.":["请先应用或放弃单独的输入草稿。", "Ota erillinen luonnos ensin käyttöön tai hylkää se.", "Zuerst den getrennten Entwurf anwenden oder verwerfen.", "先に別の下書きを適用するか破棄してください。", "Appliquez ou abandonnez d’abord le brouillon séparé."],
 "Δ compares with the published reference. Same-stencil shift compares two calculations using the same mass formula. Small differences can arise from reference precision.":["Δ 与发表的参考值比较。同一质量组合差值比较相同公式的两次重算。参考值精度可使两者略有差异。", "Δ vertaa julkaistuun vertailuun. Saman yhdistelmän siirtymä vertaa kahta laskua samalla kaavalla. Pieniä eroja voi syntyä vertailuarvon tarkkuudesta.", "Δ vergleicht mit der veröffentlichten Referenz. Die Änderung derselben Kombination vergleicht zwei Rechnungen mit derselben Formel. Kleine Unterschiede können aus der Genauigkeit der Referenz stammen.", "Δ は公表された参照値との比較です。「同じ組合せでの変化」は同じ式による 2 つの計算の比較です。参照値の桁数のため小さな差が出ることがあります。", "Δ compare à la référence publiée. L’écart à combinaison identique compare deux calculs faits avec la même formule. De petites différences peuvent venir de la précision de la référence."],
 "No plot yet. Check numeric columns and shared N/Z limits in Plot setup.":["尚无图形。请检查数值列和共享 N/Z 范围。", "Ei vielä kuvaa. Tarkista numerosarakkeet ja yhteinen N/Z-rajaus kuvan asetuksista.", "Noch kein Bild. Zahlenspalten und gemeinsame N/Z-Grenzen in den Diagrammeinstellungen prüfen.", "まだ図がありません。描画設定で数値列と共有 N/Z 範囲を確認してください。", "Pas encore de figure. Vérifiez les colonnes numériques et les limites N/Z partagées dans les réglages."],
 "Shared with CoN and chains":["与核素图和链图共享", "Yhteinen CoN:n ja ketjujen kanssa", "Gemeinsam mit CoN und Ketten", "CoN と系列で共有", "Partagé avec CoN et les chaînes"],
 "Shared gate off. Reset keeps editor text.":["共享筛选已关闭。重置保留编辑器文本。", "Yhteinen rajaus pois. Nollaus säilyttää editorin tekstin.", "Gemeinsamer Bereich aus. Zurücksetzen behält den Text im Editor.", "共有範囲は切れています。リセットしてもエディターの文字は残ります。", "Domaine partagé désactivé. La réinitialisation garde le texte de l’éditeur."],
 "Edit draft row ":["编辑草稿行 ", "Muokkaa luonnoksen riviä ", "Entwurfszeile ändern: ", "下書きの行を編集 ", "Modifier la ligne du brouillon "],
 "Save cell":["保存单元格", "Tallenna solu", "Zelle speichern", "セルを保存", "Enregistrer la case"],
 "Cancel":["取消", "Peruuta", "Abbrechen", "キャンセル", "Annuler"],
 "Draft changed. Apply the draft to update the plot.":["草稿已修改。应用后更新绘图。", "Luonnos muuttunut. Ota käyttöön päivittääksesi kuvan.", "Entwurf geändert. Zum Aktualisieren des Bildes anwenden.", "下書きが変わりました。適用すると図が更新されます。", "Brouillon modifié. Appliquez-le pour mettre à jour la figure."],
 "Draft not ready: ":["草稿尚未就绪：", "Luonnos ei valmis: ", "Entwurf nicht bereit: ", "下書きが未完成です: ", "Brouillon non prêt : "],
 "Draft not ready; check the input format.":["草稿尚未就绪，请检查输入格式。", "Luonnos ei valmis; tarkista muoto.", "Entwurf nicht bereit; Eingabeformat prüfen.", "下書きが未完成です。入力形式を確認してください。", "Brouillon non prêt ; vérifiez le format."],
 "plot update required":["绘图需要更新", "kuva on päivitettävä", "Bild muss aktualisiert werden", "図の更新が必要", "mise à jour de la figure requise"],
 "Show current plot":["查看当前图形", "Näytä nykyinen kuva", "Aktuelles Bild zeigen", "現在の図を表示", "Afficher la figure actuelle"],
 "Paste a table with headers or choose a file.":["请粘贴带表头的数据或选择文件。", "Liitä taulukko otsikkoineen tai valitse tiedosto.", "Eine Tabelle mit Kopfzeile einfügen oder eine Datei wählen.", "見出し付きの表を貼り付けるか、ファイルを選んでください。", "Collez une table avec en-têtes ou choisissez un fichier."],
 "Draft only. Apply to plot these rows. X and Y give a curve. Add Z for 3D.":["当前为草稿。应用后绘图。X、Y 可绘制曲线，加入 Z 可绘制三维图。", "Vain luonnos. Ota käyttöön piirtääksesi rivit. X ja Y antavat käyrän. Lisää Z 3D-kuvaan.", "Nur Entwurf. Zum Zeichnen anwenden. X und Y ergeben eine Kurve. Für 3D ein Z hinzufügen.", "下書きのみです。適用すると描画されます。X と Y で曲線、Z を加えると 3D になります。", "Brouillon seulement. Appliquez pour tracer. X et Y donnent une courbe. Ajoutez Z pour la 3D."],
 "Active rows":["当前行数", "Aktiiviset rivit", "Aktive Zeilen", "現在の行", "Lignes actives"],
 "Check axes and gates":["检查坐标和范围", "Tarkista akselit ja rajaukset", "Achsen und Filter prüfen", "軸と条件を確認", "Vérifiez axes et filtres"],
 "positive":["正值", "positiivinen", "positiv", "正", "positif"],
 "missing":["缺失", "puuttuu", "fehlend", "欠損", "manquant"],
 "nonpositive (excluded from weighted means)":["非正值（不参与加权均值）", "ei positiivinen (ei mukana painotetuissa keskiarvoissa)", "nicht positiv (in gewichteten Mittelwerten ausgeschlossen)", "正でない（加重平均から除外）", "non positif (exclu des moyennes pondérées)"],
 "Unit weights (1 per record). Weighted mean = ordinary mean.":["单位权重（每条记录为 1）；加权均值等于普通均值。", "Yksikköpainot (1 tietuetta kohti). Painotettu keskiarvo = tavallinen keskiarvo.", "Gleiche Gewichte (1 je Datensatz). Gewichteter Mittelwert = gewöhnlicher Mittelwert.", "重み 1（1 レコードごと）。加重平均は普通の平均と同じです。", "Poids unitaires (1 par enregistrement). Moyenne pondérée = moyenne ordinaire."],
 "loaded; plot not ready":["已载入；绘图尚未就绪", "ladattu; kuva ei valmis", "geladen; Bild nicht bereit", "読込済み・図は未完成", "chargé ; figure non prête"],
 " · Full columns unavailable. Retry with All source columns. ":[" · 完整列暂不可用，可重新勾选全部源列。", " · Kaikkia sarakkeita ei saatu. Yritä uudelleen kohdasta Kaikki sarakkeet. ", " · Vollständige Spalten nicht verfügbar. Mit Alle Quellspalten erneut versuchen. ", " · 全列を取得できません。「全列」で再試行してください。 ", " · Colonnes complètes indisponibles. Réessayez avec Toutes les colonnes. "],
 "Plotted":["已绘制", "Piirretty", "Gezeichnet", "描画済み", "Tracé"],
 "Ground state":["基态", "Perustila", "Grundzustand", "基底状態", "État fondamental"],
 "matched":["匹配", "vastaavia", "zugeordnet", "一致", "appariés"],
 "Input edited — apply the draft to update the active table.":["输入已编辑 — 应用草稿以更新当前表。", "Syötettä muokattu — ota luonnos käyttöön päivittääksesi taulukon.", "Eingabe geändert — Entwurf anwenden, um die aktive Tabelle zu aktualisieren.", "入力を編集しました。適用すると現在の表が更新されます。", "Saisie modifiée — appliquez le brouillon pour mettre à jour la table."],
 "Example placed in draft; press Apply to use it.":["示例已进入草稿；点击应用后使用。", "Esimerkki on luonnoksessa; ota se käyttöön.", "Beispiel im Entwurf; zum Verwenden anwenden.", "例を下書きに入れました。「適用」で使えます。", "Exemple placé dans le brouillon ; appliquez-le pour l’utiliser."],
 "Example file format":["示例文件格式", "Esimerkkitiedoston muoto", "Format der Beispieldatei", "例ファイルの形式", "Format du fichier d’exemple"],
 "Download example file":["下载示例文件", "Lataa esimerkkitiedosto", "Beispieldatei herunterladen", "例ファイルをダウンロード", "Télécharger le fichier d’exemple"],
 "Choose None or Clear active data. Upload a file or load an example. The active source checkbox turns on only when records are loaded.":["选择无数据或清除当前数据；上传文件或载入示例。数据成功载入后使用状态勾选。", "Valitse Ei mitään tai Tyhjennä aktiiviset tiedot. Lataa tiedosto tai esimerkki. Lähteen valintaruutu syttyy vasta, kun tietueita on ladattu.", "Keine oder Aktive Daten löschen wählen. Eine Datei hochladen oder ein Beispiel laden. Das Häkchen der aktiven Quelle erscheint erst, wenn Datensätze geladen sind.", "「なし」または「現在のデータを消去」を選び、ファイルか例を読み込みます。データ源のチェックは、レコードが読み込まれたときだけ付きます。", "Choisissez Aucun ou Effacer les données actives. Chargez un fichier ou un exemple. La case de la source active ne se coche qu’une fois des enregistrements chargés."],
 "Select AME/NUBASE, a model or a named example file. The optional scientific recipe also changes figure settings; figure-format-only recipes do not change source data.":["选择评价库、模型或示例文件；科学示例也改变图形设置；纯格式示例不改变数据。", "Valitse AME/NUBASE, malli tai nimetty esimerkki. Tieteellinen resepti muuttaa myös kuvan asetuksia; pelkät muotoilureseptit eivät muuta tietoja.", "AME/NUBASE, ein Modell oder ein benanntes Beispiel wählen. Das wissenschaftliche Rezept ändert auch Bildeinstellungen; reine Formatrezepte ändern keine Daten.", "AME/NUBASE、模型、または名前付きの例を選びます。科学的な例は図の設定も変えます。書式だけの設定はデータを変えません。", "Choisissez AME/NUBASE, un modèle ou un exemple nommé. La recette scientifique change aussi les réglages de la figure ; les recettes de format ne changent pas les données."],
 "Full table includes every accepted source row. The cohort checkbox is read-only and indicates data passing the filters; it is not a delete control.":["完整表包含所有接受的源记录；绘图记录勾选仅表示通过筛选，不删除数据。", "Koko taulukossa on kaikki hyväksytyt rivit. Joukon ruutu on vain luettavissa ja kertoo, mitkä tiedot läpäisevät suodattimet; se ei poista mitään.", "Die ganze Tabelle enthält alle akzeptierten Zeilen. Das Häkchen ist nur lesbar und zeigt, welche Daten die Filter erfüllen; es löscht nichts.", "全表には受け入れたすべての行があります。チェックは読み取り専用で、絞り込みを通ったデータを示します。削除用ではありません。", "La table complète contient toutes les lignes acceptées. La case, en lecture seule, indique les données qui passent les filtres ; elle ne supprime rien."],
 "Search any column, choose a page size, or show the plot cohort only. Full-table CSV/TXT/XLSX downloads ignore the page and search.":["可搜索任意列并分页，也可仅显示绘图记录；完整表下载不受分页和搜索限制。", "Hae mistä tahansa sarakkeesta, valitse sivun koko tai näytä vain piirretyt. Koko taulukon CSV/TXT/XLSX ei riipu sivusta eikä hausta.", "Beliebige Spalten durchsuchen, Seitengröße wählen oder nur gezeichnete Zeilen zeigen. CSV/TXT/XLSX der ganzen Tabelle ignorieren Seite und Suche.", "どの列でも検索でき、1 ページの行数や描画中の行だけの表示も選べます。全表の CSV/TXT/XLSX はページや検索に影響されません。", "Cherchez dans toute colonne, choisissez la taille de page ou n’affichez que les lignes tracées. Les CSV/TXT/XLSX complets ignorent la page et la recherche."],
 "Requires a finite d5n / Δₙ⁽⁵⁾ value in the selected dataset. Missing neighbours are never fabricated.":["要求当前源存在有限 d5n / Δₙ⁽⁵⁾；不捏造缺失邻核。", "Vaatii äärellisen arvon d5n / Δₙ⁽⁵⁾ aineistossa. Puuttuvia naapureita ei koskaan keksitä.", "Erfordert einen endlichen Wert d5n / Δₙ⁽⁵⁾ im gewählten Datensatz. Fehlende Nachbarn werden nie erfunden.", "選んだデータに有限の d5n / Δₙ⁽⁵⁾ が必要です。欠けた隣の核を作り出すことはありません。", "Exige une valeur finie de d5n / Δₙ⁽⁵⁾. Les voisins manquants ne sont jamais inventés."],
 "Keep only records having both d5n and d5p. The original source table remains complete.":["仅保留同时具有 d5n 和 d5p 的绘图记录；源表不变。", "Säilytä vain tietueet, joilla on sekä d5n että d5p. Alkuperäinen taulukko säilyy täydellisenä.", "Nur Datensätze mit d5n und d5p behalten. Die ursprüngliche Tabelle bleibt vollständig.", "d5n と d5p の両方があるレコードだけを残します。元の表は完全なままです。", "Ne garder que les enregistrements ayant d5n et d5p. La table d’origine reste complète."],
 "Select an observable and retain rows with known σ, including reported zero. Add a maximum σ in that column’s own unit if needed.":["选择物理量，保留已知 σ（含报告的零）；可按该列单位另设最大 σ。", "Valitse suure ja säilytä rivit, joiden σ tunnetaan, myös ilmoitettu nolla. Lisää tarvittaessa suurin σ sarakkeen omassa yksikössä.", "Größe wählen und Zeilen mit bekanntem σ behalten, auch angegebenes null. Bei Bedarf ein größtes σ in der Einheit der Spalte setzen.", "物理量を選び、σ が分かっている行（報告値ゼロも含む）を残します。必要なら列の単位で最大 σ を加えます。", "Choisissez une grandeur et gardez les lignes à σ connu, y compris zéro. Ajoutez au besoin un σ maximal dans l’unité de la colonne."],
 "Requires valid nuclear coordinates. Intersects other active gates.":["要求有效核素坐标，并与其他条件取交集。", "Vaatii kelvolliset ydinkoordinaatit. Yhdistyy muihin käytössä oleviin rajauksiin.", "Erfordert gültige Kernkoordinaten. Gilt zusammen mit den anderen aktiven Filtern.", "正しい核種の座標が必要です。他の有効な条件と同時に適用されます。", "Exige des coordonnées nucléaires valides. Se combine aux autres filtres actifs."],
 "Turn off the additional filters or reset them; existing X/Y/Z windows are independent.":["关闭或重置附加筛选；X/Y/Z 范围独立。", "Poista lisäsuodattimet käytöstä tai nollaa ne; X/Y/Z-rajat ovat erillisiä.", "Weitere Filter ausschalten oder zurücksetzen; vorhandene X/Y/Z-Bereiche sind unabhängig.", "追加の絞り込みを切るかリセットします。X/Y/Z の範囲は独立しています。", "Désactivez ou réinitialisez les filtres supplémentaires ; les plages X/Y/Z sont indépendantes."],
 "With the synthetic weighted example, select w and check Use a weight column. Only positive finite weights contribute.":["使用合成加权示例时选择 w 并勾选权重；仅正有限权重参与。", "Valitse synteettisessä esimerkissä w ja rasti Käytä painosaraketta. Vain positiiviset äärelliset painot vaikuttavat.", "Beim synthetischen Beispiel w wählen und Gewichtsspalte verwenden ankreuzen. Nur positive endliche Gewichte zählen.", "合成の加重例では w を選び「重みの列を使う」にチェックします。正で有限の重みだけが寄与します。", "Avec l’exemple pondéré synthétique, choisissez w et cochez l’utilisation d’une colonne de poids. Seuls les poids positifs et finis comptent."],
 "Uncheck Use a weight column to retain the selected column but use weight 1 for every record.":["取消勾选，保留所选列，但每条记录使用权重 1。", "Poista Käytä painosaraketta, jolloin sarake säilyy mutta jokaisen tietueen paino on 1.", "Gewichtsspalte verwenden abwählen: Die Spalte bleibt gewählt, aber jeder Datensatz zählt mit Gewicht 1.", "「重みの列を使う」を外すと、列の選択は残り、全レコードの重みが 1 になります。", "Décochez l’utilisation de la colonne de poids : la colonne reste choisie, mais chaque enregistrement a le poids 1."],
 "Unchecked means automatic; old entered limits are retained but ignored.":["未勾选为自动；保留但忽略旧边界。", "Ilman valintaa alue on automaattinen; vanhat rajat säilyvät mutta niitä ei käytetä.", "Ohne Häkchen automatisch; alte Grenzen bleiben erhalten, werden aber nicht verwendet.", "チェックなしは自動です。以前の限界は残りますが使われません。", "Décoché signifie automatique ; les anciennes limites sont conservées mais ignorées."],
 "Enter a limit in the original physical unit to activate the axis. Blank endpoints are unrestricted; range gates do not edit the source.":["按原物理单位输入边界启用；空边界不限；不修改源数据。", "Anna raja alkuperäisessä fysikaalisessa yksikössä, niin se otetaan käyttöön. Tyhjä pää on rajaton; rajat eivät muuta lähdettä.", "Eine Grenze in der ursprünglichen physikalischen Einheit eingeben, um sie zu aktivieren. Leere Enden sind unbegrenzt; Bereiche ändern die Quelle nicht.", "元の物理単位で限界を入力すると有効になります。空欄の端は無制限です。範囲は元データを変えません。", "Saisissez une limite dans l’unité physique d’origine pour l’activer. Une borne vide est libre ; les plages ne modifient pas la source."],
 "Select independent numerical axes. Surface connects observed grid facets only; missing cells are not interpolated.":["选择独立数值轴；曲面仅连接已有网格，不插补缺失。", "Valitse erilliset numeroakselit. Pinta yhdistää vain havaitut ruudut; puuttuvia ei interpoloida.", "Unabhängige Zahlenachsen wählen. Die Fläche verbindet nur vorhandene Rasterfelder; fehlende Zellen werden nicht interpoliert.", "独立した数値軸を選びます。曲面は観測された格子だけをつなぎ、欠けたセルは補間しません。", "Choisissez des axes numériques indépendants. La surface ne relie que les mailles observées ; les cases manquantes ne sont pas interpolées."],
 "For N/Z with one value per cell use unit bins and Single cell value. Count measures record frequency; mean aggregates duplicates.":["N/Z 单值格点用单位分箱和单格数值；计数是记录数，均值聚合重复记录。", "Kun N/Z-ruudussa on yksi arvo, käytä yhtä lokeroa kokonaislukua kohti ja yksittäistä arvoa. Lukumäärä laskee tietueet; keskiarvo yhdistää toistot.", "Für N/Z mit einem Wert je Zelle ein Bin je ganzer Zahl und Einzelwert verwenden. Anzahl zählt Datensätze; der Mittelwert fasst Mehrfachwerte zusammen.", "N/Z で 1 セル 1 値なら、整数ごとに 1 ビンと「セルの単一値」を使います。度数はレコード数、平均は重複をまとめます。", "Pour N/Z avec une valeur par case, prenez une classe par entier et la valeur unique. L’effectif compte les enregistrements ; la moyenne regroupe les doublons."],
 "Choose XY/XZ/YZ; set the aggregate and independent colour mapping. Projection walls are displayed separately.":["选择投影面、聚合和独立颜色；投影壁另行控制。", "Valitse XY/XZ/YZ, koostetapa ja erillinen väriasteikko. Projektioseinät näytetään erikseen.", "XY/XZ/YZ, Zusammenfassung und unabhängige Farbskala wählen. Projektionswände werden getrennt gezeigt.", "XY/XZ/YZ、集計方法、独立した配色を選びます。投影面は別に表示されます。", "Choisissez XY/XZ/YZ, la statistique et une échelle de couleurs propre. Les plans de projection sont affichés à part."],
 "General X–Y needs exactly two numerical columns; X and Y error bars and log scales are independent.":["通用 X–Y 只需两个数值列；X/Y 误差棒和对数标度独立。", "Yleinen X–Y tarvitsee tasan kaksi numerosaraketta; X- ja Y-virhepalkit ja log-asteikot ovat erillisiä.", "Allgemeines X–Y braucht genau zwei Zahlenspalten; Fehlerbalken und Log-Skalen von X und Y sind unabhängig.", "一般の X–Y には数値列がちょうど 2 つ必要です。X と Y の誤差棒と対数軸は独立しています。", "Le mode X–Y général exige exactement deux colonnes numériques ; barres d’erreur et échelles log de X et Y sont indépendantes."],
 "Choose fixed Z, coordinate N or A and an observable. Duplicate measurements and states stay separate.":["选择固定 Z、N 或 A 坐标与物理量；重复测量和核态保持独立。", "Valitse kiinteä Z, koordinaatti N tai A ja suure. Toistuvat mittaukset ja tilat pysyvät erillään.", "Festes Z, Koordinate N oder A und eine Größe wählen. Mehrfachmessungen und Zustände bleiben getrennt.", "固定する Z、座標 N または A、物理量を選びます。重複する測定や状態は別々のままです。", "Choisissez Z fixe, la coordonnée N ou A et une grandeur. Mesures multiples et états restent séparés."],
 "Choose the physical family and its fixed coordinate. Do not select an arbitrary Z axis in 1D.":["选择物理链类型与固定坐标；一维无需任意 Z 轴。", "Valitse ketjun laji ja sen kiinteä koordinaatti. 1D-kuvassa ei valita mielivaltaista Z-akselia.", "Kettenart und ihre feste Koordinate wählen. In 1D keine beliebige Z-Achse wählen.", "系列の種類と固定座標を選びます。1D では任意の Z 軸は選びません。", "Choisissez le type de chaîne et sa coordonnée fixe. En 1D, ne choisissez pas d’axe Z quelconque."],
 "Select a colour column independently from height. Missing colour is grey, not zero.":["颜色列与柱高独立；缺失颜色显示灰色而非零。", "Valitse värisarake korkeudesta riippumatta. Puuttuva väri on harmaa, ei nolla.", "Farbspalte unabhängig von der Höhe wählen. Fehlende Farbe ist grau, nicht null.", "高さとは別に色の列を選びます。欠けた色は灰色で、ゼロではありません。", "Choisissez la colonne de couleur indépendamment de la hauteur. Une couleur manquante est grise, pas nulle."],
 "Enter strictly increasing boundaries in the colour quantity’s units and Apply. Boundary inclusion controls values exactly on an edge.":["输入按物理单位严格递增的边界后应用；边界归属控制恰好等于边界的数值。", "Anna aidosti kasvavat rajat värisuureen yksikössä ja ota käyttöön. Rajan kuuluminen määrää, mihin luokkaan täsmälleen rajalla oleva arvo menee.", "Streng ansteigende Grenzen in der Einheit der Farbgröße eingeben und anwenden. Die Zuordnung der Grenze bestimmt die Klasse eines Werts genau auf der Grenze.", "色の量の単位で、必ず増加する境界を入力して適用します。境界ちょうどの値がどちらに入るかは「境界の含め方」で決まります。", "Saisissez des limites strictement croissantes dans l’unité de la couleur, puis appliquez. L’appartenance de la limite règle le cas d’une valeur exactement au bord."],
 "Gold N and blue Z guides are separate. Their full axis-specific key remains under the rotated 3D figure.":["金色 N、蓝色 Z 独立；旋转图下保留两个完整幻数列表。", "Kultaiset N- ja siniset Z-viivat ovat erillisiä. Niiden täysi selite pysyy käännetyn 3D-kuvan alla.", "Goldene N- und blaue Z-Linien sind getrennt. Ihre vollständige Legende bleibt unter dem gedrehten 3D-Bild.", "金色の N と青色の Z の線は別々です。軸ごとの説明は回転した 3D 図の下に残ります。", "Les lignes dorées N et bleues Z sont séparées. Leur légende complète reste sous la figure 3D tournée."],
 "Uncheck N or Z independently; the other family remains visible.":["分别取消 N 或 Z；另一系列仍显示。", "Poista N tai Z erikseen; toinen jää näkyviin.", "N oder Z einzeln abwählen; die andere Gruppe bleibt sichtbar.", "N と Z は別々に外せます。もう一方は残ります。", "Décochez N ou Z séparément ; l’autre famille reste visible."],
 "Enable individual XY/XZ/YZ walls and adjust their offsets, opacity and markers. Walls show projections, not new measurements.":["分别启用投影壁并调位置、透明度和点；投影不是新测量。", "Ota XY/XZ/YZ-seinät käyttöön yksitellen ja säädä etäisyyttä, peittävyyttä ja merkkejä. Seinät ovat projektioita, eivät uusia mittauksia.", "XY/XZ/YZ-Wände einzeln einschalten und Abstand, Deckkraft und Marker einstellen. Wände zeigen Projektionen, keine neuen Messungen.", "XY/XZ/YZ の面を個別に表示し、距離・不透明度・マーカーを調整します。面は投影であり、新しい測定ではありません。", "Activez les plans XY/XZ/YZ un à un et réglez distance, opacité et marqueurs. Ils montrent des projections, pas de nouvelles mesures."],
 "Side plots have independent camera, marker and colour-bar controls.":["侧图相机、点和色标独立。", "Sivukuvilla on omat kamera-, merkki- ja väriasteikkoasetukset.", "Seitenbilder haben eigene Einstellungen für Kamera, Marker und Farbskala.", "側面図には独立した視点・マーカー・カラーバーの設定があります。", "Les figures latérales ont leurs propres réglages de vue, de marqueurs et d’échelle de couleurs."],
 "Choose arranged main and side figures or free overlay. Each layer has its own display geometry; the source cohort is shared.":["选择自动排列或自由叠加；图层显示几何独立、源记录共享。", "Valitse järjestetyt pää- ja sivukuvat tai vapaa asettelu. Jokaisella osalla on oma geometria; tiedot ovat yhteiset.", "Angeordnete Haupt- und Seitenbilder oder freie Überlagerung wählen. Jede Ebene hat eine eigene Geometrie; die Daten sind gemeinsam.", "整列した主図と側面図、または自由配置を選びます。各層の配置は独立で、データは共通です。", "Choisissez des figures disposées ou une superposition libre. Chaque couche a sa géométrie ; les données sont communes."],
 "Apply a format recipe to the current dataset. It never replaces your data or changes physical axes.":["把格式应用到当前数据，不替换数据或改变物理轴。", "Käytä muotoilureseptiä nykyiseen aineistoon. Se ei korvaa tietoja eikä muuta fysikaalisia akseleita.", "Ein Formatrezept auf den aktuellen Datensatz anwenden. Es ersetzt keine Daten und ändert keine physikalischen Achsen.", "現在のデータに書式設定を適用します。データや物理軸は変わりません。", "Appliquez une recette de format au jeu actuel. Elle ne remplace pas les données et ne change pas les axes physiques."],
 "Format saves appearance only. Portable session stores plotting data and settings; use the proper file input when restoring.":["格式只保存外观；可移植会话保存绘图数据与设置，请使用相应载入控件。", "Muotoilu tallentaa vain ulkoasun. Siirrettävä istunto sisältää tiedot ja asetukset; käytä palautukseen oikeaa tiedostokenttää.", "Das Format speichert nur das Aussehen. Die portable Sitzung enthält Daten und Einstellungen; beim Wiederherstellen das passende Dateifeld verwenden.", "書式は見た目だけを保存します。持ち運び用セッションはデータと設定を含みます。復元には対応するファイル欄を使ってください。", "Le format n’enregistre que l’apparence. La session portable contient données et réglages ; utilisez le bon champ de fichier pour la restaurer."],
 "Use a unique nuclide/state or measurement identity. Edit the local draft, then Apply. Do not silently overwrite an ambiguous measurement.":["使用唯一核素/核态或测量身份；编辑草稿后应用；不覆盖有歧义的记录。", "Käytä yksiselitteistä nuklidia, tilaa tai mittaustunnusta. Muokkaa luonnosta ja ota se käyttöön. Älä korvaa epäselvää mittausta huomaamatta.", "Eindeutiges Nuklid, Zustand oder Messungs-ID verwenden. Den Entwurf ändern, dann anwenden. Eine mehrdeutige Messung nicht stillschweigend überschreiben.", "一意の核種・状態または測定 ID を使います。下書きを編集してから適用します。あいまいな測定を黙って上書きしないでください。", "Utilisez un nucléide, un état ou un identifiant de mesure unique. Modifiez le brouillon, puis appliquez. N’écrasez pas une mesure ambiguë."],
 "The tutorial is synthetic, not a measured mass. Use neutral ground-state mass excess with units and uncertainty; only an explicit recalculation makes a scenario.":["教程为合成假设，非实测质量；输入中性基态质量过剩、单位、误差；明确重算后生成场景。", "Harjoitus on synteettinen, ei mitattu massa. Käytä neutraalin perustilan massaylijäämää yksikköineen ja epävarmuuksineen; skenaario syntyy vasta laskemalla uudelleen.", "Die Übung ist synthetisch, keine gemessene Masse. Massenexzess des neutralen Grundzustands mit Einheit und Unsicherheit verwenden; erst eine ausdrückliche Neuberechnung ergibt ein Szenario.", "練習例は合成値で、測定質量ではありません。中性の基底状態の質量超過を単位と不確かさ付きで使います。再計算して初めてシナリオになります。", "L’exercice est synthétique, pas une masse mesurée. Utilisez l’excès de masse de l’état fondamental neutre avec unité et incertitude ; seul un recalcul explicite crée un scénario."],
 "Synthetic tutorial loaded; no recalculation or adoption has occurred.":["已载入合成教程；尚未重算或采用。", "Synteettinen harjoitus ladattu; mitään ei ole laskettu uudelleen tai hyväksytty.", "Synthetische Übung geladen; nichts wurde neu berechnet oder übernommen.", "合成の練習例を読み込みました。再計算や採用はしていません。", "Exercice synthétique chargé ; aucun recalcul ni adoption."],
 "full source table":["完整源表", "koko lähdetaulukko", "vollständige Quelltabelle", "元データ全表", "table source complète"],
 "Exports every accepted source row, independent of filters.":["导出全部接受的源记录，不受筛选影响。", "Vie kaikki hyväksytyt rivit suodattimista riippumatta.", "Exportiert alle akzeptierten Zeilen, unabhängig von Filtern.", "絞り込みに関係なく、受け入れた全行を出力します。", "Exporte toutes les lignes acceptées, sans tenir compte des filtres."],
 "Tab-separated scientific table for re-import.":["制表符分隔科研表，可重新导入。", "Sarkaimilla eroteltu taulukko uudelleen lataamista varten.", "Tabulatorgetrennte Tabelle zum erneuten Einlesen.", "再読み込みできるタブ区切りの表です。", "Table séparée par des tabulations, à réimporter."],
 "Excel workbook preserving source text tokens.":["保留源字符串的 Excel 表。", "Excel-työkirja, joka säilyttää lähteen tekstin.", "Excel-Arbeitsmappe, die den Quelltext erhält.", "元の文字を保つ Excel ブックです。", "Classeur Excel conservant le texte source."],
 "plot data":["绘图数据", "kuvan tiedot", "Bilddaten", "図のデータ", "données de la figure"],
 "Exports the current selected plot cohort, not all source rows.":["导出当前绘图记录，不是完整源表。", "Vie nykyisen kuvan tiedot, ei kaikkia lähderivejä.", "Exportiert die aktuell gezeichnete Auswahl, nicht alle Quellzeilen.", "現在描画中のデータだけを出力します。全行ではありません。", "Exporte la sélection tracée, pas toutes les lignes sources."],
 "vector figure":["矢量图", "vektorikuva", "Vektorgrafik", "ベクター画像", "image vectorielle"],
 "Vector output is preferred for scalable figures.":["矢量图适合高质量缩放。", "Vektorimuoto sopii parhaiten skaalattaviin kuviin.", "Vektorausgabe ist für skalierbare Abbildungen am besten.", "拡大縮小する図にはベクター形式が適しています。", "Le format vectoriel convient le mieux aux figures à agrandir."],
 "raster figure":["位图", "rasterikuva", "Rasterbild", "ラスター画像", "image matricielle"],
 "Uses the selected figure size; very large raster output is limited.":["使用所选尺寸；超大位图受限制。", "Käyttää valittua kuvakokoa; hyvin suuria rasterikuvia rajoitetaan.", "Verwendet die gewählte Bildgröße; sehr große Rasterbilder sind begrenzt.", "選んだ図の大きさを使います。非常に大きな画像には上限があります。", "Utilise la taille choisie ; les très grandes images sont limitées."],
 "figure":["图形", "kuva", "Abbildung", "図", "figure"],
 "Exports the current figure with its labels and guides.":["导出当前图形、标签与参考线。", "Vie nykyisen kuvan nimiöineen ja viivoineen.", "Exportiert das aktuelle Bild mit Beschriftungen und Linien.", "ラベルや補助線を含む現在の図を出力します。", "Exporte la figure actuelle avec étiquettes et lignes."],
 "bin statistics":["分箱统计", "lokerotilastot", "Bin-Statistik", "ビン統計", "statistiques des classes"],
 "Requires a histogram or heatmap. Exports occupied bins and their explicit statistic, not individual measurements.":["需直方图或热图；导出分箱及统计量，不是单独测量。", "Vaatii histogrammin tai lämpökartan. Vie täytetyt lokerot ja niiden tunnusluvut, ei yksittäisiä mittauksia.", "Erfordert ein Histogramm oder eine Heatmap. Exportiert besetzte Bins und ihre Statistik, keine Einzelmessungen.", "度数分布またはヒートマップが必要です。値のあるビンとその統計量を出力し、個々の測定は出力しません。", "Exige un histogramme ou une carte 2D. Exporte les classes occupées et leur statistique, pas les mesures individuelles."],
 "colour scale":["色标", "väriasteikko", "Farbskala", "カラースケール", "échelle de couleurs"],
 "Exports the defined colour mapping even if the visible colour bar is hidden.":["导出已定义色标，即使图中色标隐藏。", "Vie väriasteikon, vaikka se olisi piilotettu kuvasta.", "Exportiert die Farbzuordnung auch bei ausgeblendeter Farbskala.", "カラーバーを隠していても配色の定義を出力します。", "Exporte l’échelle de couleurs même si elle est masquée."],
 "portable session":["可移植会话", "siirrettävä istunto", "portable Sitzung", "持ち運び用セッション", "session portable"],
 "Saves data and settings for restoration. The dataset remains local.":["保存数据和设置供恢复；数据保留在本地。", "Tallentaa tiedot ja asetukset palautusta varten. Aineisto pysyy omalla koneellasi.", "Speichert Daten und Einstellungen zum Wiederherstellen. Der Datensatz bleibt lokal.", "復元用にデータと設定を保存します。データは手元に残ります。", "Enregistre données et réglages pour la restauration. Les données restent locales."],
 "mass excess":["质量过剩", "massaylijäämä", "Massenexzess", "質量超過", "excès de masse"],
 "Ag mass excess":["Ag 质量过剩", "Ag:n massaylijäämä", "Ag-Massenexzess", "Ag の質量超過", "excès de masse de Ag"],
 "96mAg excitation":["96mAg 激发能", "96mAg:n viritysenergia", "96mAg-Anregungsenergie", "96mAg の励起エネルギー", "excitation de 96mAg"],
 "Binding energy B":["结合能 B", "Sidosenergia B", "Bindungsenergie B", "結合エネルギー B", "Énergie de liaison B"],
 "AME2026-derived":["由 AME2026 导出", "johdettu AME2026:sta", "aus AME2026 abgeleitet", "AME2026 から導出", "dérivé d’AME2026"],
 "Neutral atomic mass from ME":["由质量过剩得到的中性原子质量", "Neutraalin atomin massa ME:stä", "Neutrale Atommasse aus ME", "ME から求めた中性原子質量", "Masse atomique neutre tirée de ME"],
 "saved offline example (diagonal σ)":["保存的离线示例（对角 σ）", "tallennettu esimerkki (diagonaalinen σ)", "gespeichertes Beispiel (diagonales σ)", "保存済みの例（対角 σ）", "exemple enregistré (σ diagonal)"],
 "Wigner mass-filter indicator":["Wigner 质量滤波指标", "Wignerin massasuodatin", "Wigner-Massenfilter", "ウィグナー質量フィルター", "indicateur de Wigner (filtre de masse)"],
 "complete rounded mass table":["完整的取整质量表", "koko pyöristetty massataulukko", "vollständige gerundete Massentabelle", "丸めた質量表（全体）", "table complète des masses arrondies"],
 "complete unrounded mass + 12 reaction columns":["完整的未取整质量 + 12 列反应能", "koko pyöristämätön taulukko + 12 reaktiosaraketta", "vollständige ungerundete Massen + 12 Reaktionsspalten", "丸めない質量表 + 反応 12 列", "masses non arrondies + 12 colonnes de réactions"],
 "measurement coverage":["测量范围", "mitatut nuklidit", "gemessene Nuklide", "測定範囲", "nucléides mesurés"],
 "Ground-state half-life":["基态半衰期", "Perustilan puoliintumisaika", "Halbwertszeit des Grundzustands", "基底状態の半減期", "Demi-vie de l’état fondamental"],
 "Ground-state ME":["基态质量过剩", "Perustilan ME", "ME des Grundzustands", "基底状態の ME", "ME de l’état fondamental"],
 "114Ag evaluated ME":["114Ag 评价质量过剩", "114Ag:n arvioitu ME", "evaluierter ME von 114Ag", "114Ag の評価済み ME", "ME évalué de 114Ag"],
 "every branching token":["全部衰变分支记录", "kaikki haarautumistiedot", "alle Zerfallszweige", "すべての分岐データ", "tous les embranchements"],
 "every source nuclear state":["全部核态", "kaikki ydintilat", "alle Kernzustände", "すべての核状態", "tous les états nucléaires"],
 "first eligible isomer Eₓ":["第一个合格同核异能态的 Eₓ", "ensimmäisen isomeerin Eₓ", "Eₓ des ersten Isomers", "最初のアイソマーの Eₓ", "Eₓ du premier isomère"],
 "first long-lived isomer Eₓ":["第一个长寿命同核异能态的 Eₓ", "ensimmäisen pitkäikäisen isomeerin Eₓ", "Eₓ des ersten langlebigen Isomers", "最初の長寿命アイソマーの Eₓ", "Eₓ du premier isomère à vie longue"],
 "First excited 0⁺ (NuDat field)":["第一个 0⁺ 激发态（NuDat 字段）", "Ensimmäinen viritetty 0⁺ (NuDat)", "Erster angeregter 0⁺ (NuDat-Feld)", "最初の励起 0⁺（NuDat）", "Premier 0⁺ excité (champ NuDat)"],
 "First excited state":["第一激发态", "Ensimmäinen viritystila", "Erster angeregter Zustand", "第一励起状態", "Premier état excité"],
 "Listed excited levels":["已列激发能级数", "Luetellut viritystilat", "Aufgeführte angeregte Niveaus", "記載された励起準位", "Niveaux excités répertoriés"],
 "Neutron pairing gap":["中子对能隙", "Neutronien paritusrako", "Neutronen-Paarungslücke", "中性子対ギャップ", "Écart d’appariement neutronique"],
 "Proton pairing gap":["质子对能隙", "Protonien paritusrako", "Protonen-Paarungslücke", "陽子対ギャップ", "Écart d’appariement protonique"],
 "Thermal σ(n,F)":["热中子 σ(n,F)", "Terminen σ(n,F)", "Thermischer σ(n,F)", "熱中性子 σ(n,F)", "σ(n,F) thermique"],
 "Thermal σ(n,γ)":["热中子 σ(n,γ)", "Terminen σ(n,γ)", "Thermischer σ(n,γ)", "熱中性子 σ(n,γ)", "σ(n,γ) thermique"],
 "RMS charge radius":["均方根电荷半径", "RMS-varaussäde", "RMS-Ladungsradius", "荷電半径（RMS）", "rayon de charge RMS"],
 "AME2026 S₂ₙ / Sₙ + charge radii":["AME2026 S₂ₙ / Sₙ + 电荷半径", "AME2026 S₂ₙ / Sₙ + varaussäteet", "AME2026 S₂ₙ / Sₙ + Ladungsradien", "AME2026 S₂ₙ / Sₙ + 荷電半径", "AME2026 S₂ₙ / Sₙ + rayons de charge"],
 "magnetic moment μ":["磁矩 μ", "magneettinen momentti μ", "magnetisches Moment μ", "磁気モーメント μ", "moment magnétique μ"],
 "N=126 shell closure":["N=126 闭壳", "kuorisulkeuma N=126", "Schalenabschluss N=126", "N=126 閉殻", "fermeture de couche N=126"],
 "two-neutron separation S₂ₙ":["双中子分离能 S₂ₙ", "kahden neutronin erotusenergia S₂ₙ", "Zwei-Neutronen-Separationsenergie S₂ₙ", "2 中性子分離エネルギー S₂ₙ", "séparation de deux neutrons S₂ₙ"],
 "user-defined scenario (not measured)":["用户自定义情形（非测量）", "käyttäjän oma skenaario (ei mitattu)", "eigenes Szenario (nicht gemessen)", "利用者のシナリオ（未測定）", "scénario de l’utilisateur (non mesuré)"],
 "literature ft mass estimate (not direct)":["文献 ft 值估计的质量（非直接测量）", "kirjallisuuden ft-arvio massasta (ei suora)", "Massenschätzung aus ft-Wert (nicht direkt)", "文献の ft 値による質量推定（間接）", "masse estimée par ft (indirecte)"],
 "resolved ground and isomer masses":["已分辨的基态与同核异能态质量", "erotetut perustilan ja isomeerin massat", "aufgelöste Massen von Grundzustand und Isomer", "分離した基底状態とアイソマーの質量", "masses résolues du fondamental et de l’isomère"],
 "historical NuDat":["历史 NuDat 数据", "vanha NuDat", "älterer NuDat-Stand", "過去の NuDat", "NuDat ancien"],
 "signed Q(β⁻)":["带符号 Q(β⁻)", "etumerkillinen Q(β⁻)", "Q(β⁻) mit Vorzeichen", "符号付き Q(β⁻)", "Q(β⁻) signé"],
 "α-decay Q value":["α 衰变 Q 值", "α-hajoamisen Q-arvo", "Q-Wert des α-Zerfalls", "α 崩壊の Q 値", "valeur Q de la désintégration α"],
 "binding energy per nucleon":["每核子结合能", "sidosenergia nukleonia kohti", "Bindungsenergie pro Nukleon", "核子あたり結合エネルギー", "énergie de liaison par nucléon"],
 "collective structure":["集体结构", "kollektiivinen rakenne", "kollektive Struktur", "集団構造", "structure collective"],
 "quadrupole deformation β₂":["四极形变 β₂", "kvadrupolideformaatio β₂", "Quadrupoldeformation β₂", "四重極変形 β₂", "déformation quadrupolaire β₂"],
 "Nature paper":["《Nature》论文", "Nature-artikkeli", "Nature-Artikel", "Nature 論文", "article de Nature"],
 "arbitrary axes":["任意坐标轴", "vapaat akselit", "beliebige Achsen", "任意の軸", "axes libres"],
 "Synthetic MR-TOF":["合成 MR-TOF 数据", "Synteettinen MR-TOF", "Synthetische MR-TOF-Daten", "合成 MR-TOF データ", "MR-TOF synthétique"],
 "Parity (Z,N)":["奇偶性（Z,N）", "Pariteetti (Z,N)", "Parität (Z,N)", "偶奇性（Z,N）", "Parité (Z,N)"],
 "Half-life":["半衰期", "Puoliintumisaika", "Halbwertszeit", "半減期", "Demi-vie"],
 "Excitation energy":["激发能", "Viritysenergia", "Anregungsenergie", "励起エネルギー", "Énergie d’excitation"],
 "Isomer count":["同核异能态数目", "Isomeerien määrä", "Anzahl der Isomere", "アイソマーの数", "Nombre d’isomères"],
 "Discovery year":["发现年份", "Löytövuosi", "Entdeckungsjahr", "発見年", "Année de découverte"],
 "Rows per page":["每页行数", "Rivejä sivulla", "Zeilen je Seite", "1 ページの行数", "Lignes par page"],
 "Next data page":["下一页数据", "Seuraava sivu", "Nächste Datenseite", "次のページ", "Page suivante"],
 "Previous data page":["上一页数据", "Edellinen sivu", "Vorige Datenseite", "前のページ", "Page précédente"],
 "Apply draft closure policy":["应用闭壳草稿", "Käytä kuoriluonnosta", "Schalenentwurf anwenden", "閉殻の下書きを適用", "Appliquer le choix de couches"],
 "Load shell setup":["载入闭壳设置", "Lataa kuoriasetukset", "Schaleneinstellung laden", "閉殻設定を読み込む", "Charger les réglages de couches"],
 "Extra fixed coordinates":["其他固定坐标", "Muut kiinteät koordinaatit", "Weitere feste Koordinaten", "追加の固定座標", "Autres coordonnées fixes"],
 "Fixed other coordinate":["固定的另一坐标", "Toinen kiinteä koordinaatti", "Andere feste Koordinate", "もう一方の固定座標", "Autre coordonnée fixe"],
 "Preview coverage before plotting (no changes applied).":["绘图前预览覆盖范围（不作任何更改）。", "Esikatsele tiedot ennen piirtämistä (ei muutoksia).", "Abdeckung vor dem Zeichnen ansehen (nichts wird geändert).", "描画前に範囲を確認します（変更はしません）。", "Aperçu avant le tracé (aucune modification)."],
 "Active shared gate: off (full domain).":["共用范围：关闭（全部数据）。", "Yhteinen rajaus: pois (koko alue).", "Gemeinsamer Bereich: aus (alles).", "共有範囲: なし（全範囲）。", "Domaine partagé : désactivé (tout)."],
 "XY projection":["XY 投影", "XY-projektio", "XY-Projektion", "XY 投影", "Projection XY"],
 "XZ projection":["XZ 投影", "XZ-projektio", "XZ-Projektion", "XZ 投影", "Projection XZ"],
 "YZ projection":["YZ 投影", "YZ-projektio", "YZ-Projektion", "YZ 投影", "Projection YZ"],
 "How mass correlations change precision":["质量相关性如何改变精度", "Miten massojen korrelaatiot muuttavat tarkkuutta", "Wie Massenkorrelationen die Genauigkeit ändern", "質量の相関が精度をどう変えるか", "Effet des corrélations de masse sur la précision"],
 "Changes between mass evaluations":["两次质量评价之间的变化", "Muutokset massa-arvioiden välillä", "Änderungen zwischen Massenevaluationen", "質量評価の間の変化", "Changements entre évaluations de masse"],
 "AME2026 − AME2020 in AME2020 uncertainties":["AME2026 − AME2020，以 AME2020 不确定度为单位", "AME2026 − AME2020 AME2020:n epävarmuuksissa", "AME2026 − AME2020 in AME2020-Unsicherheiten", "AME2026 − AME2020（AME2020 の不確かさ単位）", "AME2026 − AME2020 en incertitudes AME2020"],
 "Local shell-gap changes near N = 90":["N = 90 附近壳隙的局部变化", "Kuorirakojen paikalliset muutokset lähellä N = 90", "Lokale Änderungen der Schalenlücke bei N = 90", "N = 90 付近の殻ギャップの局所変化", "Variations locales de l’écart de couche près de N = 90"],
 "Shell-gap changes over the whole chart":["整个核素图上的壳隙变化", "Kuorirakojen muutokset koko kartalla", "Änderungen der Schalenlücke auf der ganzen Karte", "核図表全体の殻ギャップの変化", "Variations de l’écart de couche sur toute la carte"],
 "Change of the transverse OES contrast":["横向 OES 差异的变化", "Poikittaisen OES-eron muutos", "Änderung des transversalen OES-Kontrasts", "横方向の OES 差の変化", "Variation du contraste OES transverse"],
 "Neutron parity along isotopic chains":["沿同位素链的中子奇偶性", "Neutronipariteetti isotooppiketjuissa", "Neutronenparität entlang von Isotopenketten", "同位体系列に沿う中性子の偶奇性", "Parité neutronique le long des chaînes isotopiques"],
 "Shell signatures across the nuclear chart":["核素图上的壳结构特征", "Kuorirakenteen merkit nuklidikartalla", "Schalensignaturen auf der Nuklidkarte", "核図表に見る殻構造の特徴", "Signatures de couches sur la carte des noyaux"],
 "Structure beyond the nine-term liquid drop":["九项液滴模型之外的结构", "Rakenne yhdeksän termin nestepisaran ulkopuolella", "Struktur jenseits des neungliedrigen Tröpfchenmodells", "9 項液滴模型を超える構造", "Structure au-delà de la goutte liquide à neuf termes"],
 "model spread of δVpn":["各模型 δVpn 的分散", "mallien hajonta, δVpn", "Streuung der Modelle für δVpn", "δVpn の模型間のばらつき", "dispersion des modèles pour δVpn"],
 "model spread of δ₂ₙ or δ₂ₚ":["各模型 δ₂ₙ 或 δ₂ₚ 的分散", "mallien hajonta, δ₂ₙ tai δ₂ₚ", "Streuung der Modelle für δ₂ₙ oder δ₂ₚ", "δ₂ₙ または δ₂ₚ の模型間のばらつき", "dispersion des modèles pour δ₂ₙ ou δ₂ₚ"],
 "Unmeasured masses":["未测量的质量", "Mittaamattomat massat", "Nicht gemessene Massen", "未測定の質量", "Masses non mesurées"],
 "Parity-averaged OES increment":["按奇偶平均的 OES 增量", "Pariteettikeskiarvoistettu OES-muutos", "Paritätsgemittelte OES-Änderung", "偶奇平均した OES の増分", "Incrément OES moyenné sur la parité"],
 "Δₙ⁽³⁾ at odd N":["奇 N 处的 Δₙ⁽³⁾", "Δₙ⁽³⁾ parittomilla N", "Δₙ⁽³⁾ bei ungeradem N", "奇数 N の Δₙ⁽³⁾", "Δₙ⁽³⁾ à N impair"],
 "Δₚ⁽³⁾ at odd Z":["奇 Z 处的 Δₚ⁽³⁾", "Δₚ⁽³⁾ parittomilla Z", "Δₚ⁽³⁾ bei ungeradem Z", "奇数 Z の Δₚ⁽³⁾", "Δₚ⁽³⁾ à Z impair"],
 "Proton–neutron interaction over the whole chart":["整个核素图上的质子–中子相互作用", "Protoni–neutroni-vuorovaikutus koko kartalla", "Proton-Neutron-Wechselwirkung auf der ganzen Karte", "核図表全体の陽子・中性子相互作用", "Interaction proton–neutron sur toute la carte"],
 "mean of four mass models":["四个质量模型的平均", "neljän massamallin keskiarvo", "Mittel aus vier Massenmodellen", "4 つの質量模型の平均", "moyenne de quatre modèles de masse"],
 "Neutron shell gap over the whole chart":["整个核素图上的中子壳隙", "Neutronien kuorirako koko kartalla", "Neutronen-Schalenlücke auf der ganzen Karte", "核図表全体の中性子殻ギャップ", "Écart de couche neutronique sur toute la carte"],
 "Proton shell gap over the whole chart":["整个核素图上的质子壳隙", "Protonien kuorirako koko kartalla", "Protonen-Schalenlücke auf der ganzen Karte", "核図表全体の陽子殻ギャップ", "Écart de couche protonique sur toute la carte"],
 "3. Isotope chains – fixed proton number Z":["3. 同位素链 – 固定质子数 Z", "3. Isotooppiketjut – kiinteä protoniluku Z", "3. Isotopenketten – feste Protonenzahl Z", "3. 同位体系列 – 陽子数 Z 固定", "3. Chaînes isotopiques – Z fixe"],
 "Geometry":["几何", "Geometria", "Geometrie", "配置", "Géométrie"],
 "distance to centre":["到中心的距离", "etäisyys keskipisteestä", "Abstand zur Mitte", "中心までの距離", "distance au centre"],
 "signed offset":["带符号偏移", "etumerkillinen poikkeama", "Abweichung mit Vorzeichen", "符号付きのずれ", "écart signé"],
 "Absolute uncertainty":["绝对不确定度", "Absoluuttinen epävarmuus", "Absolute Unsicherheit", "絶対不確かさ", "Incertitude absolue"],
 "Relative uncertainty":["相对不确定度", "Suhteellinen epävarmuus", "Relative Unsicherheit", "相対不確かさ", "Incertitude relative"],
 "Availability (0 missing / 1 present)":["是否有数据（0 无 / 1 有）", "Saatavuus (0 puuttuu / 1 on)", "Verfügbarkeit (0 fehlt / 1 vorhanden)", "データの有無（0 なし / 1 あり）", "Disponibilité (0 absent / 1 présent)"],
 "Lifetime status (0 unknown / 1 stable / 2 finite / 3 qualified)":["寿命状态（0 未知 / 1 稳定 / 2 有限 / 3 带限定）", "Elinaika (0 tuntematon / 1 pysyvä / 2 äärellinen / 3 rajoitettu)", "Lebensdauer (0 unbekannt / 1 stabil / 2 endlich / 3 eingeschränkt)", "寿命（0 不明 / 1 安定 / 2 有限 / 3 条件付き）", "Durée de vie (0 inconnue / 1 stable / 2 finie / 3 avec réserve)"],
 "T½ (finite value)":["T½（有限值）", "T½ (äärellinen)", "T½ (endlicher Wert)", "T½（有限値）", "T½ (valeur finie)"],
 "Relative uncertainty σ/|q|":["相对不确定度 σ/|q|", "Suhteellinen epävarmuus σ/|q|", "Relative Unsicherheit σ/|q|", "相対不確かさ σ/|q|", "Incertitude relative σ/|q|"],
 "BSkG4 minus AME2026":["BSkG4 减 AME2026", "BSkG4 miinus AME2026", "BSkG4 minus AME2026", "BSkG4 − AME2026", "BSkG4 moins AME2026"],
 "WS4 minus AME2026":["WS4 减 AME2026", "WS4 miinus AME2026", "WS4 minus AME2026", "WS4 − AME2026", "WS4 moins AME2026"],
 "Projection":["投影", "Projektio", "Projektion", "投影", "Projection"],
 "ArrowLeft":["左箭头", "vasen nuoli", "Pfeil links", "左矢印", "flèche gauche"],
 "ArrowRight":["右箭头", "oikea nuoli", "Pfeil rechts", "右矢印", "flèche droite"],
 "ArrowUp":["上箭头", "ylänuoli", "Pfeil oben", "上矢印", "flèche haut"],
 "ArrowDown":["下箭头", "alanuoli", "Pfeil unten", "下矢印", "flèche bas"]
};
// Repeated forms (model names, shell closures, reversed palettes) follow one rule each.
const studioForms=[
 [/^(.+) \(published (\d{4})\) — model$/,['$1（发表于 $2）— 模型','$1 (julkaistu $2) — malli','$1 (veröffentlicht $2) — Modell','$1（$2 年発表）— 模型','$1 (publié en $2) — modèle']],
 [/^σ\((Mass excess)\)$/,['σ(质量过剩)','σ(massaylijäämä)','σ(Massenexzess)','σ(質量超過)','σ(excès de masse)']],
 [/^(.+) — model$/,['$1 — 模型','$1 — malli','$1 — Modell','$1 — 模型','$1 — modèle']],
 [/^([NZ] = \d+) · standard$/,['$1 · 公认','$1 · vakiintunut','$1 · etabliert','$1 · 確立','$1 · établie']],
 [/^([NZ] = \d+) · hypothesis$/,['$1 · 假设','$1 · oletettu','$1 · vermutet','$1 · 仮説','$1 · hypothétique']],
 [/^Geometry · ([NZ] = \d+)$/,['几何 · $1','Geometria · $1','Geometrie · $1','配置 · $1','Géométrie · $1']],
 [/^Geometry · ([NZ] = \d+) · hypothesis$/,['几何 · $1 · 假设','Geometria · $1 · oletettu','Geometrie · $1 · vermutet','配置 · $1 · 仮説','Géométrie · $1 · hypothétique']],
 [/^([a-z]+(?:-[a-z]+)?)-reverse$/,['$1（反向）','$1 (käännetty)','$1 (umgekehrt)','$1（反転）','$1 (inversée)']]
];
const localIndex={zh:0,fi:1,de:2,ja:3,fr:4}[lang];
const localized=text=>{
 if(localIndex===undefined||typeof text!=='string')return text;
 const hit=studioText[text]?.[localIndex];if(hit)return hit;
 for(const [form,out] of studioForms)if(form.test(text))return text.replace(form,out[localIndex]);
 // Labels made of parts, such as "132Sn · Mass excess [keV]", are translated part by part.
 const unit=/^(.+)( \[[^\]]+\])$/.exec(text);if(unit)return localized(unit[1])+unit[2];
 if(/ [·↔] /.test(text))return text.split(/( [·↔] )/).map(part=>/^ [·↔] $/.test(part)?part:localized(part)).join('');
 return text;
};
// Status lines are assembled from fixed phrases and numbers; each phrase is replaced, the numbers stay.
const studioPhrases=[
 ["Candidate closures are hypotheses. Missing values are not zero. Geometry is coordinate-only. Inspect exported row flags and uncertainty basis. This report describes the current view, not necessarily the example selection.", "候选闭壳只是假设。缺失值不是零。几何图仅含坐标。请检查导出行的标记和不确定度来源。本报告描述当前视图，不一定是所选示例。", "Ehdokassulkeumat ovat oletuksia. Puuttuva arvo ei ole nolla. Geometria sisältää vain koordinaatit. Tarkista rivien merkinnät ja epävarmuuksien perusta. Raportti kuvaa nykyistä näkymää.", "Mögliche Abschlüsse sind Vermutungen. Fehlende Werte sind nicht null. Die Geometrie enthält nur Koordinaten. Kennzeichen und Grundlage der Unsicherheit prüfen. Der Bericht beschreibt die aktuelle Ansicht.", "候補の閉殻は仮説です。欠損値はゼロではありません。配置図は座標だけです。出力行の印と不確かさの根拠を確認してください。この報告は現在の表示についてのものです。", "Les fermetures candidates sont des hypothèses. Une valeur manquante n’est pas nulle. La géométrie ne contient que des coordonnées. Vérifiez les marques et l’origine des incertitudes. Ce rapport décrit la vue actuelle."],
 ["Setup = editable draft gate and policy. Current plot exports = rendered data/figure. Complete session = final view and settings. Portable session embeds source tables for reloading in Studio.", "设置 = 可编辑的草稿范围和闭壳。当前图导出 = 已绘制的数据和图。完整会话 = 最终视图和设置。可移植会话还包含源表，可在工作台重新载入。", "Asetukset = muokattava rajaus ja kuoret. Kuvan vienti = piirretyt tiedot ja kuva. Koko istunto = näkymä ja asetukset. Siirrettävä istunto sisältää myös lähdetaulukot.", "Entwurf = bearbeitbarer Bereich und Schalen. Bildexport = gezeichnete Daten und Bild. Vollständige Sitzung = Ansicht und Einstellungen. Die portable Sitzung enthält auch die Quelltabellen.", "設定 = 編集できる範囲と閉殻の下書き。図の出力 = 描画したデータと図。全セッション = 最終の表示と設定。持ち運び用セッションは元の表も含みます。", "Réglages = domaine et couches du brouillon. Export = données et figure tracées. Session complète = vue et réglages. La session portable contient aussi les tables sources."],
 ["Coordinate-only geometry: source covers ±8 around the original centre; a wider gate cannot create more grid points. No experimental mass data.", "仅坐标几何：数据覆盖原中心 ±8；更宽的范围不会产生更多格点。无实验质量数据。", "Vain koordinaatit: lähde kattaa ±8 keskipisteen ympärillä; laajempi rajaus ei lisää pisteitä. Ei mitattuja massoja.", "Nur Koordinaten: Die Quelle reicht ±8 um die Mitte; ein größerer Bereich ergibt keine weiteren Punkte. Keine gemessenen Massen.", "座標のみ: 中心の周り ±8 だけです。範囲を広げても格子点は増えません。実験質量はありません。", "Coordonnées seulement : la source couvre ±8 autour du centre ; élargir le domaine n’ajoute pas de points. Pas de masse mesurée."],
 ["Gate applied; physical axis windows cleared so the main plot can fit the gated records. Quantity filters retained.", "范围已应用；坐标轴窗口已清除以适配范围内的记录。保留物理量筛选。", "Rajaus käytössä; akselien rajat poistettu, jotta kuva sovittuu. Suodattimet säilyvät.", "Bereich angewandt; Achsengrenzen gelöscht, damit das Bild passt. Größenfilter bleiben.", "範囲を適用し、主図が合うよう軸の範囲を解除しました。物理量の絞り込みは残ります。", "Domaine appliqué ; fenêtres d’axes effacées pour l’ajustement. Filtres de grandeur conservés."],
 ["Shared gate applied; current plot settings retained. Existing axis limits or other filters can still exclude rows.", "共用范围已应用；保留当前图设置。坐标轴界限或其他筛选仍可能排除部分行。", "Yhteinen rajaus käytössä; kuvan asetukset säilyvät. Akselirajat ja suodattimet voivat yhä poistaa rivejä.", "Gemeinsamer Bereich angewandt; Bildeinstellungen bleiben. Achsengrenzen oder andere Filter können weiter Zeilen ausschließen.", "共有範囲を適用し、図の設定は保ちました。軸の範囲や他の絞り込みで除かれる行もあります。", "Domaine partagé appliqué ; réglages conservés. Les limites d’axes ou d’autres filtres peuvent encore exclure des lignes."],
 [" records but the renderer produced no visible points. Check the main status and refresh; no success claimed.", " 条记录，但没有可见的点。请检查主状态并刷新；不视为成功。", " tietuetta, mutta näkyviä pisteitä ei ole. Tarkista tila ja päivitä.", " Datensätze, aber keine sichtbaren Punkte. Hauptstatus prüfen und aktualisieren.", " 件ありますが見える点がありません。主状態を確認して更新してください。", " enregistrements, mais aucun point visible. Vérifiez l’état principal et actualisez."],
 ["Uses evaluated rows with available neighbours; an observed gap alone does not establish a closure.", "使用邻近核齐全的评价数据；仅有壳隙不足以确立闭壳。", "Käyttää arvioituja rivejä, joiden naapurit tunnetaan; pelkkä rako ei todista sulkeumaa.", "Verwendet evaluierte Zeilen mit vorhandenen Nachbarn; eine Lücke allein beweist keinen Abschluss.", "隣の核がそろった評価値を使います。ギャップだけでは閉殻の証明になりません。", "Utilise les lignes évaluées dont les voisins existent ; un écart seul ne prouve pas une fermeture."],
 [" · NO DATA: widen the gate, change fixed chains, quantity or filters. Current figure is retained.", " · 无数据：请扩大范围，或更改固定链、物理量或筛选。保留当前图。", " · EI TIETOJA: laajenna rajausta tai vaihda ketjuja, suuretta tai suodattimia. Nykyinen kuva säilyy.", " · KEINE DATEN: Bereich erweitern oder Ketten, Größe oder Filter ändern. Das aktuelle Bild bleibt.", " · データなし: 範囲を広げるか、系列・物理量・絞り込みを変えてください。現在の図は残ります。", " · AUCUNE DONNÉE : élargissez le domaine ou changez chaînes, grandeur ou filtres. La figure actuelle est conservée."],
 ["No valid records for this selection. The existing main figure and gate have not been changed.", "此选择没有有效记录。现有主图和范围未改变。", "Valinnalla ei ole kelvollisia tietueita. Pääkuva ja rajaus eivät muuttuneet.", "Keine gültigen Datensätze für diese Auswahl. Hauptbild und Bereich unverändert.", "この選択に有効なレコードはありません。主図と範囲は変えていません。", "Aucun enregistrement valide. La figure et le domaine n’ont pas changé."],
 [" · no selected record on the stated closure; nearby values only, not a closure measurement", " · 闭壳处没有选中的记录；只有邻近数值，并非闭壳测量", " · sulkeumalla ei tietuetta; vain lähiarvoja", " · kein Datensatz genau am Abschluss; nur benachbarte Werte", " · 閉殻上に選択された値がなく、近くの値だけです", " · aucun enregistrement à la fermeture ; valeurs voisines seulement"],
 [" No complete adjacent lattice cells: rendered 3D scatter, not a fabricated surface.", " 没有完整的相邻格点：改画三维散点图，不虚构曲面。", " Ei täydellisiä vierekkäisiä ruutuja: piirretty 3D-pisteet, ei keksittyä pintaa.", " Keine vollständigen Nachbarzellen: 3D-Streudiagramm statt einer erfundenen Fläche.", " 隣り合う完全な格子がないため、曲面を作らず 3D 散布図にしました。", " Pas de cases voisines complètes : nuage de points 3D plutôt qu’une surface inventée."],
 ["Candidate added to draft reference policy (* hypothesis), not applied until Plot.", "候选闭壳已加入草稿（* 假设），绘图时才应用。", "Ehdokas lisätty luonnokseen (* oletus); käyttöön vasta piirrettäessä.", "Kandidat in den Entwurf übernommen (* Vermutung); erst beim Zeichnen aktiv.", "候補を下書きに追加しました（* 仮説）。描画するまで適用されません。", "Candidat ajouté au brouillon (* hypothèse), appliqué seulement au tracé."],
 ["Selected closure added to the draft valence policy; it is not applied until Plot.", "所选闭壳已加入草稿；绘图时才应用。", "Sulkeuma lisätty luonnokseen; käyttöön vasta piirrettäessä.", "Abschluss in den Entwurf übernommen; erst beim Zeichnen aktiv.", "選んだ閉殻を下書きに追加しました。描画するまで適用されません。", "Fermeture ajoutée au brouillon ; appliquée seulement au tracé."],
 [" Folded valence X uses the draft shell policy (markers; no connecting lines).", " 折叠价核子 X 使用闭壳草稿（仅标记，无连线）。", " Taitettu valenssi-X käyttää kuoriluonnosta (merkit, ei viivoja).", " Das gefaltete Valenz-X nutzt den Schalenentwurf (Marker ohne Linien).", " 折返した価核子 X は閉殻の下書きを使います（マーカーのみ）。", " Le X de valence replié utilise le brouillon de couches (marqueurs, sans lignes)."],
 [" Unflagged selection is not an independent measurement-quality certification.", " 无标记并不等于对测量质量的独立认证。", " Merkitsemätön arvo ei ole todistus mittauksen laadusta.", " Eine Auswahl ohne Kennzeichen ist kein unabhängiger Qualitätsnachweis.", " 印がないことは測定品質の独立した保証ではありません。", " L’absence de marque ne certifie pas la qualité de la mesure."],
 ["Candidate staged, not applied. Building a view applies the displayed policy.", "候选已准备，尚未应用。生成视图时应用所示设置。", "Ehdokas valmiina, ei käytössä. Näkymän luonti ottaa asetukset käyttöön.", "Kandidat vorgemerkt, nicht angewandt. Beim Erzeugen der Ansicht gilt die gezeigte Einstellung.", "候補を準備しました（未適用）。図を作ると表示中の設定が適用されます。", "Candidat préparé, non appliqué. Créer une vue applique le choix affiché."],
 ["Physical horizontal coordinates N and Z; colour/height = chosen quantity.", "水平坐标为 N 和 Z；颜色／高度 = 所选物理量。", "Vaaka-akselit N ja Z; väri/korkeus = valittu suure.", "Horizontale Koordinaten N und Z; Farbe/Höhe = gewählte Größe.", "横の座標は N と Z、色・高さは選んだ物理量です。", "Coordonnées horizontales N et Z ; couleur/hauteur = grandeur choisie."],
 [" Modify the main plot controls and save a complete or portable session.", " 可调整主图设置，并保存完整或可移植会话。", " Muokkaa pääkuvan asetuksia ja tallenna koko tai siirrettävä istunto.", " Einstellungen des Hauptbilds ändern und eine vollständige oder portable Sitzung speichern.", " 主図の設定を変え、全セッションまたは持ち運び用を保存できます。", " Modifiez les réglages de la figure et enregistrez une session complète ou portable."],
 ["Coordinate geometry has no mass-based folded view; selected 3D scatter.", "坐标几何没有基于质量的折叠视图；已选择三维散点图。", "Koordinaattigeometrialla ei ole taitettua näkymää; valittu 3D-pistekuvio.", "Für reine Koordinaten gibt es keine gefaltete Ansicht; 3D-Streudiagramm gewählt.", "座標だけの配置には折返し表示がないため、3D 散布図を選びました。", "La géométrie seule n’a pas de vue repliée ; nuage 3D choisi."],
 [" · Plot uses draft quantity/view; Apply gate only changes N/Z bounds.", " · 绘图使用草稿的物理量和视图；仅应用范围只改变 N/Z 界限。", " · Kuva käyttää luonnoksen suuretta ja näkymää; pelkkä rajaus muuttaa vain N/Z-rajat.", " · Das Bild nutzt Größe und Ansicht des Entwurfs; nur Bereich anwenden ändert nur N/Z.", " · 描画は下書きの物理量と表示を使います。範囲のみの適用は N/Z だけを変えます。", " · La figure utilise la grandeur et la vue du brouillon ; appliquer le domaine ne change que N/Z."],
 [" R(N) always uses the neutron stencil, including on Z-selected maps.", " R(N) 始终使用中子组合，在按 Z 选择的图上也是如此。", " R(N) käyttää aina neutroniyhdistelmää, myös Z-kartoissa.", " R(N) verwendet immer die Neutronenkombination, auch bei Z-Karten.", " R(N) は Z で選んだ図でも常に中性子の組合せを使います。", " R(N) utilise toujours la combinaison neutronique, même sur les cartes en Z."],
 ["Example staged. Review the bounds and policy; preview, then plot.", "示例已准备。请检查界限和设置，预览后绘图。", "Esimerkki valmiina. Tarkista rajat ja asetukset, esikatsele ja piirrä.", "Beispiel vorgemerkt. Grenzen und Einstellung prüfen, Vorschau ansehen, dann zeichnen.", "例を準備しました。範囲と設定を確認し、確認後に描画してください。", "Exemple préparé. Vérifiez bornes et choix, faites un aperçu, puis tracez."],
 [" Preview count differs; review the live source and filters.", " 与预览数量不同；请检查数据源和筛选。", " Määrä poikkeaa esikatselusta; tarkista lähde ja suodattimet.", " Anzahl weicht von der Vorschau ab; Quelle und Filter prüfen.", " 確認時の数と異なります。データと絞り込みを確認してください。", " Le nombre diffère de l’aperçu ; vérifiez la source et les filtres."],
 ["Preview complete. No policy, gate, or figure was changed.", "预览完成。设置、范围和图均未改变。", "Esikatselu valmis. Mitään ei muutettu.", "Vorschau fertig. Einstellung, Bereich und Bild unverändert.", "確認が完了しました。設定・範囲・図は変えていません。", "Aperçu terminé. Rien n’a été modifié."],
 ["Gate off; existing plot axes and other filters retained.", "范围已关闭；保留坐标轴和其他筛选。", "Rajaus pois; akselit ja muut suodattimet säilyvät.", "Bereich aus; Achsen und andere Filter bleiben.", "範囲を解除しました。軸と他の絞り込みは残ります。", "Domaine désactivé ; axes et autres filtres conservés."],
 [" · analytical coordinates only; not experimental masses", " · 仅为解析坐标，非实验质量", " · vain koordinaatteja, ei mitattuja massoja", " · nur berechnete Koordinaten, keine gemessenen Massen", " · 計算上の座標のみで、実験質量ではありません", " · coordonnées calculées seulement, pas de masses mesurées"],
 ["Download requested; also save plotted data and session.", "已开始下载；也请保存绘图数据和会话。", "Lataus pyydetty; tallenna myös kuvan tiedot ja istunto.", "Download angefordert; auch Bilddaten und Sitzung speichern.", "ダウンロードを開始しました。図のデータとセッションも保存してください。", "Téléchargement demandé ; enregistrez aussi les données et la session."],
 ["Reading source data without changing the existing plot…", "正在读取数据，不改变现有图…", "Luetaan tietoja muuttamatta kuvaa…", "Daten werden gelesen, das Bild bleibt unverändert …", "現在の図を変えずにデータを読み込み中…", "Lecture des données sans changer la figure…"],
 ["Preview coverage before plotting (no changes applied).", "绘图前预览覆盖范围（不作任何更改）。", "Esikatsele tiedot ennen piirtämistä (ei muutoksia).", "Abdeckung vor dem Zeichnen ansehen (nichts wird geändert).", "描画前に範囲を確認します（変更はしません）。", "Aperçu avant le tracé (aucune modification)."],
 [" · no complete adjacent cells: use 3D scatter instead", " · 没有完整的相邻格：请改用三维散点图", " · ei täydellisiä vierekkäisiä ruutuja: käytä 3D-pistekuviota", " · keine vollständigen Nachbarzellen: 3D-Streudiagramm verwenden", " · 隣り合う完全なセルなし: 3D 散布図を使ってください", " · pas de cases voisines complètes : utilisez le nuage 3D"],
 ["Draft edited; preview or plot to use these settings.", "草稿已修改；预览或绘图以使用这些设置。", "Luonnosta muokattu; esikatsele tai piirrä.", "Entwurf geändert; Vorschau oder Zeichnen verwendet diese Einstellungen.", "下書きを編集しました。確認または描画で使われます。", "Brouillon modifié ; aperçu ou tracé pour utiliser ces réglages."],
 ["Valid setup staged. Apply gate only or build view.", "设置有效。可仅应用范围或生成视图。", "Asetukset kelpaavat. Käytä vain rajausta tai luo näkymä.", "Gültige Einstellung vorgemerkt. Nur Bereich anwenden oder Ansicht erzeugen.", "有効な設定を準備しました。範囲のみ適用するか図を作ってください。", "Réglages valides. Appliquez le domaine ou créez la vue."],
 [" complete after quantity/flag/parity selection · ", " 条在物理量／标记／奇偶性选择后完整 · ", " täydellistä suure-, merkintä- ja pariteettivalinnan jälkeen · ", " vollständig nach Auswahl von Größe/Kennzeichen/Parität · ", " 件が物理量・印・偶奇性の選択後に完全 · ", " complets après choix de grandeur/marque/parité · "],
 [" rendered rows. Export or jump to the main plot.", " 行已绘制。可导出或转到主图。", " piirrettyä riviä. Vie kuva tai siirry pääkuvaan.", " gezeichnete Zeilen. Exportieren oder zum Hauptbild gehen.", " 行を描画。出力するか主図へ移動できます。", " lignes tracées. Exportez ou allez à la figure principale."],
 [" · main view updated. Further edits are drafts.", " · 主视图已更新。之后的修改为草稿。", " · pääkuva päivitetty. Seuraavat muutokset ovat luonnoksia.", " · Hauptansicht aktualisiert. Weitere Änderungen sind Entwürfe.", " · 主図を更新しました。以後の編集は下書きです。", " · vue principale mise à jour. Les modifications suivantes sont des brouillons."],
 ["Current policy copied; draft is now up to date.", "已复制当前设置；草稿为最新。", "Nykyiset asetukset kopioitu; luonnos on ajan tasalla.", "Aktuelle Einstellung kopiert; der Entwurf ist aktuell.", "現在の設定をコピーし、下書きは最新です。", "Choix actuel copié ; le brouillon est à jour."],
 ["Wait for the current dataset to finish loading.", "请等待当前数据载入完成。", "Odota, kunnes aineisto on ladattu.", "Bitte warten, bis der Datensatz geladen ist.", "データの読み込みが終わるまでお待ちください。", "Attendez la fin du chargement."],
 ["Active gate copied into draft; edit and apply.", "当前范围已复制到草稿；编辑后应用。", "Rajaus kopioitu luonnokseen; muokkaa ja käytä.", "Aktiver Bereich in den Entwurf kopiert; ändern und anwenden.", "現在の範囲を下書きにコピーしました。編集して適用してください。", "Domaine actif copié dans le brouillon ; modifiez et appliquez."],
 ["policy differs; Plot will keep applied policy", "闭壳设置不同；绘图保留已应用设置", "kuoret poikkeavat; käytössä olevat säilyvät", "Schalen abweichend; angewandte bleiben", "閉殻設定が異なるが、適用中の設定を保持", "choix différent ; le choix appliqué est conservé"],
 ["Draft changed during preview. Preview again.", "预览期间草稿已改变，请重新预览。", "Luonnos muuttui esikatselun aikana. Esikatsele uudelleen.", "Entwurf während der Vorschau geändert. Bitte erneut ansehen.", "確認中に下書きが変わりました。もう一度確認してください。", "Brouillon modifié pendant l’aperçu. Recommencez."],
 [" · N/Z gate not applied to non-nuclear table", " · N/Z 范围不用于非核素表格", " · N/Z-rajausta ei käytetä muihin taulukoihin", " · N/Z-Bereich gilt nicht für nicht nukleare Tabelle", " · 核種以外の表には N/Z 範囲を適用しません", " · domaine N/Z non appliqué à une table non nucléaire"],
 [" · Could not restore previous session: ", " · 无法恢复之前的会话： ", " · Edellistä istuntoa ei voitu palauttaa: ", " · Vorige Sitzung nicht wiederherstellbar: ", " · 前のセッションに戻せません: ", " · Session précédente non rétablie : "],
 ["Current figure is not ready for export.", "当前图尚不能导出。", "Nykyinen kuva ei ole valmis vietäväksi.", "Das aktuelle Bild ist nicht exportbereit.", "現在の図はまだ出力できません。", "La figure actuelle n’est pas prête à l’export."],
 ["Active shared gate: off (full domain).", "共用范围：关闭（全部数据）。", "Yhteinen rajaus: pois (koko alue).", "Gemeinsamer Bereich: aus (alles).", "共有範囲: なし（全範囲）。", "Domaine partagé : désactivé (tout)."],
 ["Fixed/extra chain coordinates outside ", "固定／附加链坐标超出 ", "Kiinteät tai lisäketjut rajauksen ulkopuolella: ", "Feste/weitere Ketten außerhalb von ", "固定・追加系列の座標が範囲外 ", "Coordonnées de chaînes hors de "],
 ["Quantity unavailable for this source", "此数据源没有该物理量", "Suure ei saatavilla tästä lähteestä", "Größe in dieser Quelle nicht verfügbar", "このデータにはこの物理量がありません", "Grandeur absente de cette source"],
 [". Draft setup is not exported here.", "。此处不导出草稿设置。", ". Luonnoksen asetuksia ei viedä tässä.", ". Der Entwurf wird hier nicht exportiert.", "。下書きの設定はここでは出力しません。", ". Le brouillon n’est pas exporté ici."],
 ["policy differs; Plot will apply it", "闭壳设置不同；绘图时应用", "kuoret poikkeavat; piirto ottaa ne käyttöön", "Schalen abweichend; beim Zeichnen angewandt", "閉殻設定が異なり、描画時に適用", "choix différent ; appliqué au tracé"],
 ["signed nearest-shell valence count", "到最近闭壳的带符号价核子数", "etumerkillinen valenssiluku lähimmästä kuoresta", "Valenzzahl mit Vorzeichen zur nächsten Schale", "最近の閉殻からの符号付き価核子数", "nombre de valence signé (couche la plus proche)"],
 [" excluded by projection log domain", " 个因投影的对数定义域排除", " pois projektion log-alueen vuoksi", " durch Log-Bereich der Projektion ausgeschlossen", " 件が投影の対数範囲で除外", " exclus par le domaine log de la projection"],
 ["Checking actual source coverage…", "正在检查实际数据覆盖范围…", "Tarkistetaan saatavilla olevia tietoja…", "Vorhandene Daten werden geprüft …", "実際のデータ範囲を確認中…", "Vérification des données disponibles…"],
 ["Export or jump to the main plot.", "可导出或转到主图。", "Vie kuva tai siirry pääkuvaan.", "Exportieren oder zum Hauptbild gehen.", "出力するか主図へ移動できます。", "Exportez ou allez à la figure principale."],
 [" · folded coordinate undefined ", " · 折叠坐标无定义 ", " · taitettu koordinaatti määrittelemätön ", " · gefaltete Koordinate nicht definiert ", " · 折返し座標が未定義 ", " · coordonnée repliée non définie "],
 [" invalid log error intervals · ", " 个误差区间在对数轴上无效 · ", " virheväliä ei sovi log-akselille · ", " auf Log-Achse ungültige Fehlerintervalle · ", " 個の誤差範囲が対数軸で無効 · ", " intervalles d’erreur non valides en log · "],
 ["Draft policy will be applied: ", "将应用草稿闭壳设置： ", "Käyttöön otettavat kuoret: ", "Anzuwendende Schalen: ", "適用する閉殻: ", "Couches à appliquer : "],
 [" · Previous session restored.", " · 已恢复之前的会话。", " · Edellinen istunto palautettu.", " · Vorige Sitzung wiederhergestellt.", " · 前のセッションに戻しました。", " · Session précédente rétablie."],
 ["policy matches applied policy", "闭壳设置与已应用一致", "kuoret samat kuin käytössä", "Schalen wie angewandt", "閉殻設定は適用中と同じ", "choix identique à celui appliqué"],
 [" valid source coordinates · ", " 个有效源坐标 · ", " kelvollista lähdekoordinaattia · ", " gültige Quellkoordinaten · ", " 件の有効な座標 · ", " coordonnées valides · "],
 [" · complete surface cells ", " · 完整曲面格 ", " · täydellisiä pinnan ruutuja ", " · vollständige Flächenzellen ", " · 完全な曲面セル ", " · mailles complètes "],
 [" · shared N/Z gate active", " · 共用 N/Z 范围有效", " · yhteinen N/Z-rajaus käytössä", " · gemeinsamer N/Z-Bereich aktiv", " · 共有 N/Z 範囲が有効", " · domaine N/Z partagé actif"],
 [" plotted candidates · ", " 个可绘制 · ", " piirrettävää · ", " darstellbar · ", " 件が描画候補 · ", " à tracer · "],
 ["Active shared gate: N ", "共用范围：N ", "Yhteinen rajaus: N ", "Gemeinsamer Bereich: N ", "共有範囲: N ", "Domaine partagé : N "],
 ["Main Studio updated · ", "主工作台已更新 · ", "Päästudio päivitetty · ", "Hauptstudio aktualisiert · ", "主スタジオを更新 · ", "Studio principal mis à jour · "],
 ["; Y = chosen quantity.", "；Y = 所选物理量。", "; Y = valittu suure.", "; Y = gewählte Größe.", "、Y = 選んだ物理量。", " ; Y = grandeur choisie."],
 ["Keep applied policy: ", "保留已应用设置： ", "Säilytetään käytössä olevat kuoret: ", "Angewandte Einstellung behalten: ", "適用中の設定を保持: ", "Conserver le choix appliqué : "],
 [" repeated coordinates", " 个重复坐标", " toistuvaa koordinaattia", " mehrfache Koordinaten", " 個の重複座標", " coordonnées répétées"],
 [" · missing quantity ", " · 缺少该物理量 ", " · suure puuttuu ", " · Größe fehlt ", " · 物理量なし ", " · grandeur manquante "],
 ["Setup file too large", "设置文件过大", "Asetustiedosto on liian suuri", "Einstellungsdatei zu groß", "設定ファイルが大きすぎます", "Fichier de réglages trop volumineux"],
 [" · excluded parity ", " · 因奇偶性排除 ", " · pariteetin vuoksi pois ", " · wegen Parität ausgeschlossen ", " · 偶奇性により除外 ", " · exclus par parité "],
 [" visible primary · ", " 个可见点 · ", " näkyvää pistettä · ", " sichtbare Punkte · ", " 点表示 · ", " points visibles · "],
 [" · excluded flags ", " · 因标记排除 ", " · merkinnän vuoksi pois ", " · wegen Kennzeichen ausgeschlossen ", " · 印により除外 ", " · exclus par marque "],
 ["Export requested: ", "已请求导出： ", "Vienti pyydetty: ", "Export angefordert: ", "出力を開始: ", "Export demandé : "],
 [" · export target ", " · 导出目标 ", " · vientikohde ", " · Exportziel ", " · 出力対象 ", " · cible d’export "],
 [" plotted rows / ", " 行已绘制 / ", " piirrettyä riviä / ", " gezeichnete Zeilen / ", " 行を描画 / ", " lignes tracées / "],
 ["Current figure: ", "当前图： ", "Nykyinen kuva: ", "Aktuelles Bild: ", "現在の図: ", "Figure actuelle : "],
 ["Custom selection", "自定义选择", "Oma valinta", "Eigene Auswahl", "独自の選択", "Sélection personnalisée"],
 [" rendered rows.", " 行已绘制。", " piirrettyä riviä.", " gezeichnete Zeilen.", " 行を描画。", " lignes tracées."],
 [" chain counts ", " 各链数量 ", " ketjujen määrät ", " Kettenzahlen ", " 系列ごとの数 ", " effectifs des chaînes "],
 [" (inclusive).", "（含端点）。", " (päätepisteet mukana).", " (Grenzen eingeschlossen).", "（端点を含む）。", " (bornes incluses)."],
 [" reference · ", " 个参考点 · ", " vertailupistettä · ", " Referenzpunkte · ", " 参照点 · ", " points de référence · "],
 ["Built from: ", "生成自： ", "Luotu: ", "Erstellt aus: ", "作成元: ", "Créé à partir de : "],
 [" negative / ", " 个负 / ", " negatiivista / ", " negativ / ", " 個が負 / ", " négatifs / "],
 [" in gate / ", " 在范围内 / ", " rajauksessa / ", " im Bereich / ", " 件が範囲内 / ", " dans le domaine / "],
 [" σ bars (X ", " 条误差棒（X ", " virhepalkkia (X ", " Fehlerbalken (X ", " 本の誤差棒（X ", " barres σ (X "],
 [" series · ", " 个系列 · ", " sarjaa · ", " Reihen · ", " 系列 · ", " séries · "],
 [" zero / ", " 个零 / ", " nollaa / ", " null / ", " 個がゼロ / ", " nuls / "],
 [" missing", " 个缺失", " puuttuu", " fehlend", " 個が欠損", " manquants"],
 ["Draft: ", "草稿： ", "Luonnos: ", "Entwurf: ", "下書き: ", "Brouillon : "]
];
const localPhrases=text=>localIndex===undefined?text:studioPhrases.reduce((out,row)=>out.split(row[0]).join(row[localIndex+1]),String(text));
const studioHelp={"How to plot, edit and export · 3D guide": ["3D-opas · muokkaa ja vie", "3D-Anleitung · Bearbeiten und Exportieren", "Guide 3D · modifier et exporter", "3D ガイド・編集と出力"], "1. Save your current work first. Select AME2026. A shared gate must contain the entire example. Expand it or turn it off if needed.": ["1. Tallenna työsi. Valitse AME2026, poista yhteinen N/Z-rajaus ja odota latausta.", "1. Arbeit sichern, AME2026 wählen, gemeinsamen N/Z-Bereich deaktivieren und Laden abwarten.", "1. Enregistrez votre travail. Sélectionnez AME2026, désactivez le filtre N/Z commun et attendez le chargement.", "1. 保存後に AME2026 を選び、共通の N/Z 制限を解除し、読み込みを待ちます。"], "2. For the paper figures, choose a Scientific example and load its settings. At K(90.5), the residuals are at 90 and 91 and the gaps are at 89 and 90. E2 excitation energies are separate spectroscopy data.": ["2. Lataa tutkimusesimerkki. K kohdassa 90,5 käyttää ankkuria N = 90. E2 on erillistä spektroskopiaa.", "2. Wissenschaftliches Beispiel laden. K bei 90,5 verwendet den Anker N = 90. E2 stammt aus der Spektroskopie.", "2. Chargez un exemple scientifique. K à 90,5 utilise N = 90 comme ancrage. E2 provient de la spectroscopie.", "2. 科学例を読み込みます。90.5 の K は N = 90 を基準とします。E2 は別の分光データです。"], "3. For a live filter, choose a manuscript region and use 3D columns + projections. Switch to 2D or a chain to check the same region. Choose the colour scale after loading a preset.": ["3. Valitse alue ja 3D-pylväät projektioineen. Tarkista sama alue 2D-kuvassa tai ketjussa. Valitse lopuksi väriskaala.", "3. Bereich und 3D-Säulen mit Projektionen wählen. In 2D oder entlang der Kette prüfen, dann Farbskala wählen.", "3. Choisissez la région et les colonnes 3D avec projections. Vérifiez en 2D ou en chaîne, puis choisissez les couleurs.", "3. 領域と投影付き三次元棒グラフを選択し、二次元図か核種系列で確認してから配色を選びます。"], "4. Paper tables are snapshots. For a new mass, open the mass editor, load the example CSV, replace the ground-state mass excess and uncertainty in keV, then choose the filter and plot its 2D or 3D change. A missing neighbour can leave a gap.": ["4. Julkaisun taulukot ovat kiinteitä. Muuta massaylijäämä ja epävarmuus (keV) CSV-muokkaimessa ja laske uudelleen. Puuttuva arvo ei ole nolla.", "4. Publikationstabellen sind fest. Massenexzess und Unsicherheit (keV) im CSV-Editor ändern und neu berechnen. Fehlende Werte sind keine Nullen.", "4. Les tables publiées sont fixes. Modifiez l’excès de masse et son incertitude (keV) dans le CSV et recalculez. Une valeur absente ne vaut pas zéro.", "4. 論文の表は固定です。CSV で質量超過と不確かさ（keV）を変更し再計算します。欠測値はゼロではありません。"], "5. Save the input CSV separately. Export the plotted CSV for numerical checks and PNG for the figure. Reload the original example to compare.": ["5. Tallenna syöte ja tulokset erillisiin CSV-tiedostoihin ja kuva PNG-muodossa. Vertaa alkuperäiseen.", "5. Eingaben und Ergebnisse als getrennte CSV-Dateien und die Grafik als PNG speichern. Mit dem Original vergleichen.", "5. Enregistrez les entrées et les résultats dans deux CSV et le graphique en PNG. Comparez avec l’original.", "5. 入力と結果は別々の CSV、図は PNG として保存し、元の例と比較します。"], "LD5 / LD9 · Fit masses and plot residuals ↗": ["LD5 / LD9 · Massasovitus ja jäännökset ↗", "LD5 / LD9 · Massenanpassung und Residuen ↗", "LD5 / LD9 · Ajustement et résidus ↗", "LD5 / LD9・質量フィットと残差 ↗"], "6. LD5 / LD9 opens a separate fit. Enter a ground-state mass excess and σ in keV there. Select frozen or refit, then Apply. The paper R − LD9 table stays unchanged.": ["6. Syötä LD-sivulla massaylijäämä ja σ (keV). Valitse kiinteät kertoimet tai uusi sovitus. R − LD9 ei muutu.", "6. Auf der LD-Seite Massenexzess und σ (keV) eingeben. Feste oder neue Anpassung wählen. R − LD9 bleibt unverändert.", "6. Saisissez l’excès de masse et σ (keV) sur la page LD. Choisissez les paramètres fixes ou le réajustement. R − LD9 reste inchangé.", "6. LD 画面で質量超過と σ（keV）を入力し、係数固定か再フィットを選びます。R − LD9 表は変わりません。"], "3D columns + projections": ["3D-pylväät ja projektiot", "3D-Säulen und Projektionen", "Colonnes 3D et projections", "三次元棒グラフと投影"], "Select a manuscript region first": ["Valitse ensin tutkimusalue.", "Zuerst einen Bereich wählen.", "Choisissez d’abord une région.", "先に領域を選択してください。"], "Shell gap × OES · linked 3D and two projections": ["Kuorirako × OES · 3D ja kaksi projektiota", "Schalenlücke × OES · 3D und zwei Projektionen", "Écart de couche × OES · 3D et deux projections", "殻ギャップ × OES・三次元図と二つの投影"], "Isotope or isotone": ["Isotooppi tai isotoni", "Isotop oder Isoton", "Isotope ou isotone", "同位体または同中性子体"], "Pairing filter": ["Pariutumissuodatin", "Paarungsfilter", "Filtre d’appariement", "対相関フィルター"], "Select a fixed chain and an OES filter. X follows N or Z. XY shows the two-nucleon gap and XZ shows pairing. Both use the same complete points. Rotate the 3D view or export CSV to inspect the values.": ["Valitse ketju ja OES-suodatin. X on N tai Z. XY näyttää kahden nukleonin kuoriraon ja XZ pariutumisen samoille ytimille.", "Kette und OES-Filter wählen. X ist N oder Z. XY zeigt die Zweinukleonenschalenlücke, XZ die Paarung für dieselben Kerne.", "Choisissez une chaîne et un filtre OES. X suit N ou Z. XY montre l’écart à deux nucléons et XZ l’appariement pour les mêmes noyaux.", "核種系列と OES フィルターを選択します。X は N または Z。XY は二核子殻ギャップ、XZ は同じ核種の対相関を示します。"], "Plot linked views": ["Piirrä näkymät", "Ansichten zeichnen", "Tracer les vues liées", "連動図を描画"], "Filter unavailable": ["Suodatin ei ole käytettävissä.", "Filter nicht verfügbar.", "Filtre indisponible.", "フィルターを使用できません。"], "For a substitution, enter ground-state masses in the mass editor, then replot here. Use Plot linked views to return to AME. Save inputs separately.": ["Syötä perustilan massa muokkaimessa ja piirrä uudelleen. Ensimmäinen painike palauttaa AME-arvot.", "Grundzustandsmasse im Editor ändern und neu zeichnen. Die erste Taste stellt die AME-Werte wieder her.", "Modifiez la masse fondamentale et retracez. Le premier bouton rétablit les valeurs AME.", "基底状態の質量を編集して再描画します。最初のボタンで AME 値に戻ります。"], "Open mass editor": ["Avaa massaeditori", "Masseneditor öffnen", "Ouvrir l’éditeur de masses", "質量エディターを開く"], "Replot with edited masses": ["Piirrä muutetuilla massoilla", "Mit geänderten Massen neu zeichnen", "Retracer avec les masses modifiées", "変更した質量で再描画"], "Wait for AME2026 and clear the shared gate.": ["Odota AME2026-aineistoa ja poista yhteinen rajaus.", "AME2026 abwarten und gemeinsamen Bereich deaktivieren.", "Attendez AME2026 et désactivez le filtre commun.", "AME2026 の読み込み後、共通制限を解除してください。"], "No value changed on this chain. Check the isotope and the filter neighbours.": ["Ei muutosta. Tarkista nuklidi ja naapurit.", "Keine Änderung. Nuklid und Nachbarn prüfen.", "Aucune modification. Vérifiez le nucléide et ses voisins.", "変化なし。核種と隣接核を確認してください。"], " points changed. Local inputs use diagonal propagation. Export the plot and save mass inputs separately.": [" pistettä muuttui. Epävarmuudet lasketaan ilman kovariansseja. Tallenna kuva ja syötteet erikseen.", " Punkte geändert. Unsicherheiten ohne Kovarianzen. Grafik und Eingaben getrennt sichern.", " points modifiés. Incertitudes sans covariances. Enregistrez les entrées et la figure séparément.", " 点が変化しました。共分散を除いた不確かさです。図と入力は別々に保存します。"]};
const words=(en,zh)=>lang==='zh'?zh:(studioHelp[en]?.[['fi','de','fr','ja'].indexOf(lang)]||localized(en));
const mk=(tag,attrs={},children=[])=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='text')el.textContent=/^(?:button|summary|h[2-5])$/.test(tag)?localized(v):v;else if(k==='class')el.className=v;else if(k==='checked')el.checked=!!v;else el.setAttribute(k,String(v));}for(const c of children)el.append(c);return el;};
const fmt=v=>C.finite(v)?String(v):'—';
const content=host.querySelector('[data-studio-content]');
const input=(name,type,value,attrs={})=>mk('input',{'data-studio':name,type,value,...attrs});
const control={};
const rangeBoundSwitch=Object.fromEntries(Object.entries(C.axisRangeGroups).flatMap(([flag,keys])=>keys.map(k=>[k,flag])));
let dataset=null,localData=null,localRaw='',sourceList=[],catalogueList=[],exampleMap=new Map(),seq=0,prepared=[],scenes=[],projectionScenes=[],selected=null,selectedBin=null,selectedBinRow=null,ready=false,loading=false,renderFrame=0,dirty=false,active=0;
const referenceSettings=new Map(),referenceCache=new Map();
let mappedReferences=[],referenceQuantity='',referencePanel=null,referenceList=null,referenceStatus=null,referenceQuantitySelect=null;
const defaults={camera:{az:-30,el:22,zoom:1,panX:0,panY:0},mode:'scatter',plane:'3d',palette:'con-rainbow',marker:'circle',size:2.4,opacity:.90,line:1.0,font:12,bins:24,renderLimit:12000,margin:.03,binMode:'integer'};
let camera={...defaults.camera};
let sideCameras=Object.fromEntries(['xy','xz','yz'].map(q=>[q,{...defaults.camera}]));
const cameraFor=q=>q==='main'?camera:sideCameras[q];
function resetCameras(){camera={...defaults.camera};for(const q of ['xy','xz','yz'])sideCameras[q]={...defaults.camera};syncCamera();}
const opts=(el,items,value)=>{el.replaceChildren(...items.map(([v,label])=>{const o=mk('option',{value:v,text:localized(label)});o.dataset.label=String(label);return o;}));if(items.some(x=>x[0]===value))el.value=value;};
const select=(name,label,items,value,where)=>{const s=mk('select',{'data-studio':name});opts(s,items.map(([value,label])=>[value,localized(label)]),value);control[name]=s;const box=mk('label',{class:'ns-field'},[mk('span',{text:localized(label)}),s]);where.append(box);return s;};
const num=(name,label,value,min,max,step,where)=>{const s=input(name,'number',value,{min,max,step});control[name]=s;where.append(mk('label',{class:'ns-field'},[mk('span',{text:label}),s]));return s;};
const check=(name,label,value,where)=>{const s=input(name,'checkbox','1',{checked:value});control[name]=s;where.append(mk('label',{class:'ns-check'},[s,document.createTextNode(localized(label))]));return s;};
const button=(name,label,where,fn)=>{const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-action':name,text:label});where.append(b);b.onclick=()=>{
 if(b.disabled)return;clearActionError();
 // A handler receipt is diagnostic, not proof of a successful download.
 const count=String(Number(b.dataset.studioActionCount||0)+1);b.dataset.studioActionCount=count;b.dataset.studioActionState='started';
 host.dataset.studioLastAction=name;
 const finish=state=>{if(b.dataset.studioActionCount===count)b.dataset.studioActionState=state;};
 const reject=e=>{finish('error');actionError(e);};
 try{const p=fn();if(p&&typeof p.then==='function')p.then(()=>finish('returned'),reject);else finish('returned');}catch(e){reject(e);}
 };return b;};
const section=(label,open=false)=>{const d=mk('details',{class:'ns-controls'});d.open=open;const g=mk('div',{class:'ns-grid'});d.append(mk('summary',{text:label}),g);content.append(d);return g;};
const bar=mk('div',{class:'ns-bar'});content.append(bar);window.ZGShells?.panel(content);
// Shell draft recipes are intentionally distinct from the full applied Studio
// session. Strict preflight ensures an invalid file cannot change the gate.
function shellRecipe(raw,items){
 const recipeKeys=['schema','closure','quantity','view','gate','nMin','nMax','zMin','zMax','fixed','extra','parity','measured','shell_Z','shell_N'];
 const quantities=[...Object.keys(globalThis.ZGMassSurface?.paper||{}),'gap','sep','pair','RN','RN_OES','bea','me','sn','sp','s2n','s2p','d2n','d2p','qbm','qa','radius','offset'];
 const views=['surface','hist3d','stems','scatter','heat-value','project','xz','yz','chain','family','fold'];
 if(!raw||Object.keys(raw).length!==recipeKeys.length||recipeKeys.some(k=>!Object.hasOwn(raw,k))||raw.schema!=='shell-recipe-v1')throw Error('Invalid shell recipe schema');
 const item=items.find(o=>o.id===raw.closure);
 if(!item||!quantities.includes(raw.quantity)||!views.includes(raw.view)||!['all','ee','eo','oe','oo'].includes(raw.parity)||!['true','false'].includes(raw.gate)||!['true','false'].includes(raw.measured))throw Error('Unknown shell recipe option');
 const rawGate=window.ZGChainPlot.coordinateGate(true,raw);
 const gate={...rawGate,enabled:raw.gate==='true'};
 const fixedMax=item.a==='N'?118:350,fixedMin=item.a==='N'?1:0;
 const integer=x=>{if(!/^\d+$/.test(String(x).trim())||+x<fixedMin||+x>fixedMax)throw Error('Fixed/extra chain coordinates outside '+fixedMin+'–'+fixedMax);return +x;};
 const fixed=integer(raw.fixed),extra=raw.extra.trim()?raw.extra.split(/[;,\s]+/).map(integer):[];
 if(extra.length>12||new Set(extra).size!==extra.length||extra.includes(fixed))throw Error('Use up to 12 distinct extra chains, excluding the fixed coordinate');
 const list=x=>x.split(';').map(s=>/^\d+$/.test(s)?+s:NaN);
 const policy=window.ZGShells.validate({Z:list(raw.shell_Z),N:list(raw.shell_N)});
 return {raw:{...raw},item,gate,fixed,extra,policy};
}
// A preflight is a pure selection of the actual source rows. It must not
// mutate the shared gate, closure policy, data source, or existing figure.
function shellPlan(d){
 const {a,c,id}=d.item,n=a==='N',layout=d.raw.view,kind=d.raw.quantity;
 const chain=['chain','family','fold'].includes(layout),geo=['radius','offset'].includes(kind);
 const q=geo?kind:kind==='gap'?(n?'d2n':'d2p'):kind==='sep'?(n?'s2n':'s2p'):kind==='pair'?(n?'d3n':'d3p'):kind;
 if(geo&&layout==='fold')throw Error('Folded valence X requires a mass quantity; choose a different view for coordinate geometry.');
 if(layout==='fold'&&!d.policy[a].includes(c))throw Error('Selected closure must be in the draft policy for folded X.');
 return {a,c,n,b:n?'Z':'N',layout,chain,geo,q,source:geo?id:'ame'};
}
function shellCoverage(d,p,data){
 const rows=Array.isArray(data?.rows)?data.rows:[],valid=rows.filter(C.validNuclearIdentity);
 const gated=valid.filter(r=>window.ZGChainPlot.inCoordinateGate(d.gate,r.Z,r.N));
 const prepared=C.prepare(gated,{keys:['N','Z',p.q],parity:d.raw.parity,measured:!p.geo&&d.raw.measured==='true'});
 let points=prepared.points,chainCounts=[],foldMissing=0;
 if(p.chain){
  const wanted=p.layout==='family'?[d.fixed,...d.extra]:[d.fixed];
  points=points.filter(v=>wanted.includes(v.row[p.b]));
  if(p.layout==='fold'){
   const before=points.length,last=d.policy[p.a].at(-1);
   points=points.filter(v=>v.row[p.a]<=last);foldMissing=before-points.length;
  }
  chainCounts=wanted.map(x=>[x,points.filter(v=>v.row[p.b]===x).length]);
 }
 const faces=p.layout==='surface'?C.mesh(points).length:null;
 const actualLayout=p.layout==='surface'&&points.length>0&&faces===0?'scatter':p.layout;
 const exact=points.filter(v=>v.row[p.a]===p.c).length;
 return {sourceRows:rows.length,validRows:valid.length,gatedRows:gated.length,quantityRows:prepared.points.length,points:points.length,exact,missing:prepared.excluded.missing,flagged:prepared.excluded.flag,parityExcluded:prepared.excluded.parity,chainCounts,foldMissing,faces,actualLayout};
}
function shellCoverageText(c,p){
 return 'Source '+p.source+' · '+c.gatedRows+' in gate / '+c.validRows+' valid source coordinates · '+c.quantityRows+' complete after quantity/flag/parity selection · '+c.points+' plotted candidates · '+c.exact+' on '+p.a+'='+p.c+' · missing quantity '+c.missing+' · excluded flags '+c.flagged+' · excluded parity '+c.parityExcluded+(c.chainCounts.length?' · '+p.b+' chain counts '+c.chainCounts.map(([k,n])=>k+': '+n).join(', '):'')+(c.foldMissing?' · folded coordinate undefined '+c.foldMissing:'')+(c.faces===null?'':' · complete surface cells '+c.faces)+(c.actualLayout!==p.layout?' · no complete adjacent cells: use 3D scatter instead':'')+(p.geo?' · analytical coordinates only; not experimental masses':c.points&&!c.exact?' · no selected record on the stated closure; nearby values only, not a closure measurement':'')+(!c.points?' · NO DATA: widen the gate, change fixed chains, quantity or filters. Current figure is retained.':'');
}
function shellRecipeExamples(){
 const base={schema:'shell-recipe-v1',gate:'true',extra:'',parity:'all',measured:'false',shell_Z:'2;8;20;28;50;82',shell_N:'2;8;20;28;50;82;126'};
 return [
  ['Calcium N=34 · test candidate, three isotope chains',{...base,closure:'geometry_N34',quantity:'gap',view:'family',nMin:'28',nMax:'40',zMin:'18',zMax:'24',fixed:'20',extra:'18;22',shell_N:'2;8;20;28;32;34;50;82;126'}],
  ['Calcium N=34 · folded valence marker view',{...base,closure:'geometry_N34',quantity:'sep',view:'fold',nMin:'28',nMax:'40',zMin:'20',zMax:'20',fixed:'20',shell_N:'2;8;20;28;32;34;50;82;126'}],
  ['Nickel N=50 · separation-energy surface',{...base,closure:'geometry_N50',quantity:'s2n',view:'surface',nMin:'40',nMax:'56',zMin:'26',zMax:'40',fixed:'28'}],
  ['Tin N=82 · exact shell gap band',{...base,closure:'geometry_N82',quantity:'gap',view:'heat-value',nMin:'82',nMax:'82',zMin:'45',zMax:'60',fixed:'50'}],
  ['Lead N=126 · 3D + side projections',{...base,closure:'geometry_N126',quantity:'gap',view:'project',nMin:'118',nMax:'134',zMin:'76',zMax:'88',fixed:'82'}],
  ['Z=50 · isotone chains, proton separation',{...base,closure:'geometry_Z50',quantity:'sep',view:'family',nMin:'64',nMax:'84',zMin:'44',zMax:'56',fixed:'70',extra:'68;72'}],
  ['N=82 · R(N) OES, even-even selection',{...base,closure:'geometry_N82',quantity:'RN_OES',view:'hist3d',nMin:'76',nMax:'88',zMin:'44',zMax:'64',fixed:'50',parity:'ee'}],
  ['N=184 hypothesis · coordinate-only geometry',{...base,closure:'geometry_N184',quantity:'offset',view:'surface',nMin:'176',nMax:'192',zMin:'106',zMax:'118',fixed:'114',shell_N:'2;8;20;28;50;82;126;184'}]
 ];
}
function shellGallery(){
 const items=api.shellCases;if(!items)return;
 const box=mk('details',{class:'ns-controls'});box.dataset.shellGallery='';
 box.style.cssText='padding:.8rem;margin:.5rem 0;border-radius:12px;border:1px solid #4698aa77;background:var(--zg-soft,#6789ab08)';
 box.append(mk('summary',{text:words('Shell explorer · 3D / 2D / chains','壳结构探索 · 三维 / 二维 / 核素链')}));
 const intro=mk('p',{class:'zg-small',text:words('Choose a shell and quantity, edit the inclusive physical N/Z gate, then apply to the existing plot or build a new view in the main Studio. Both use the same gate as CoN. Draft changes do not affect the plot until applied. Plot creates a fresh view with linear axes and no previous reference layers or weights. Gate only keeps the existing view.','选择壳与物理量，编辑包含端点的 N/Z 范围；仅应用筛选或在主 Studio 中生成新图。与核素图共用范围，草稿不会立即改变图。')});box.append(intro);
 function row(title){const area=mk('div',{class:'ns-bar'});area.heading=mk('h4',{text:title});box.append(area.heading,area);return area;}
 function picker(parent,name,pairs){name=localized(name);const lab=mk('label',{text:name+' '}),s=mk('select',{'aria-label':name});for(const [k,t] of pairs)s.add(new Option(localized(t),k));lab.append(s);parent.append(lab);return s;}
 function field(parent,name,value,min,max){name=localized(name);const lab=mk('label',{text:name+' '}),s=mk('input',{type:'number',step:1,min,max,value,'aria-label':name});s.style.width='6rem';lab.append(s);parent.append(lab);return s;}
 const choose=row(words('1. Choose physics and view','1. 选择物理量和视图'));
 const examples=shellRecipeExamples(),exampleSelect=picker(choose,'Load worked example',[['','Choose example…'],...examples.map(([label],i)=>[String(i),label])]);
 const pick=picker(choose,'Closure',items.map(o=>[o.id,o.a+' = '+o.c+(o.candidate?' · hypothesis':' · standard')]));
 const kind=picker(choose,'Quantity',[['gap','Two-nucleon gap (axis dependent)'],...Object.entries(globalThis.ZGMassSurface?.paper||{}).map(([k,f])=>[k,f.label]),['sep','Two-nucleon separation (axis dependent)'],['pair','Three-point pairing (axis dependent)'],['RN',globalThis.ZGMassSurface?.filters?.RN?.label||'Rₙ'],['RN_OES',globalThis.ZGMassSurface?.filters?.RN_OES?.label||'Rᴼᴱˢₙ'],['bea','Binding energy / A'],['me','Mass excess'],['sn','Sₙ'],['sp','Sₚ'],['s2n','S₂ₙ'],['s2p','S₂ₚ'],['d2n','δ₂ₙ'],['d2p','δ₂ₚ'],['qbm','Qβ−'],['qa','Qα'],['radius','Geometry · distance to centre'],['offset','Geometry · signed offset']]);
 const view=picker(choose,'View',[['surface','3D surface'],['hist3d','3D columns'],['stems','3D stems'],['scatter','3D scatter'],['heat-value','2D map'],['project','3D + side projections'],['xz','N projection'],['yz','Z projection'],['chain','Single chain'],['family','Multiple chains'],['fold','Valence X · markers']]);
 const filters=row(words('2. Edit the shared physical gate (inclusive)','2. 编辑共享物理范围（含端点）'));
 const enable=mk('input',{type:'checkbox'});enable.checked=true;const el=mk('label',{text:localized('Enable N/Z gate')+' '});el.append(enable);filters.append(el);
 const bounds=Object.fromEntries([['nMin','N min'],['nMax','N max'],['zMin','Z min'],['zMax','Z max']].map(([k,label])=>[k,field(filters,label,'',0,999)]));
 const gateActions=mk('div',{class:'ns-bar'});box.append(gateActions);
 const parity=picker(filters,'Parity (Z,N)',[['all','All'],['ee','Even-even'],['eo','Even-odd'],['oe','Odd-even'],['oo','Odd-odd']]);
 const measured=mk('input',{type:'checkbox'}),ml=mk('label',{text:localized('Exclude flagged estimates')+' '});ml.append(measured);filters.append(ml);
 const chains=row(words('3. Chain selection (for 1D views)','3. 链选择（一维）'));
 const fixed=field(chains,'Fixed other coordinate','',0,350);
 const extra=mk('input',{type:'text','aria-label':localized('Additional chains'),placeholder:'e.g. 18;22',size:15});const xl=mk('label',{text:localized('Extra fixed coordinates')+' '});xl.append(extra);chains.append(xl);
 const guidance=mk('p',{class:'zg-small','aria-live':'polite'}),activeGate=mk('p',{class:'zg-small',role:'status'}),coverage=mk('p',{class:'zg-small',role:'status','aria-live':'polite','data-shell-coverage':''}),note=mk('p',{class:'zg-small',role:'status','aria-live':'polite'});box.append(guidance,activeGate,coverage);
 const commands=row(words('4. Apply to the main plot','4. 应用到主图'));
 const usePolicy=mk('input',{type:'checkbox','aria-label':localized('Apply draft closure policy')});usePolicy.checked=true;const policyLabel=mk('label',{text:localized('Apply draft closure policy with new plot')+' '});policyLabel.append(usePolicy);commands.append(policyLabel);
 const draftStatus=mk('p',{class:'zg-small','data-shell-draft-status':'',role:'status'});box.append(draftStatus);
 const currentStatus=mk('p',{class:'zg-small','data-shell-current-status':'',role:'status'});box.append(currentStatus);
 const go=mk('button',{type:'button',class:'zg-btn',text:words('Plot example in main Studio','在主工作台绘图'),'data-shell-recipe-action':'plot'});box.append(note);
 const out=row(words('5. Save / load draft setup (does not change plot)','5. 保存／加载草稿（不改变图）'));
 const outputs=row(words('6. Export current rendered plot or reload a session','6. 导出当前图或加载会话'));
 const report=mk('p',{'aria-live':'polite',class:'zg-small',text:localPhrases('Setup = editable draft gate and policy. Current plot exports = rendered data/figure. Complete session = final view and settings. Portable session embeds source tables for reloading in Studio.')});box.append(report);
 const action=(id,label,fn)=>button('shell-'+id,label,outputs,fn);
 const cmd=(id,label,parent,fn)=>button('shell-'+id,label,parent,fn);
 const current=()=>items.find(o=>o.id===pick.value);
 const existingPolicy=()=>window.ZGShells.snapshot();
 let draftPolicy=existingPolicy(),lastAppliedPolicy=existingPolicy(),autoCandidate=null,draftName='Custom selection';
 const samePolicy=(a,b)=>a.Z.join(',')===b.Z.join(',')&&a.N.join(',')===b.N.join(',');
 const effectivePolicy=()=>usePolicy.checked?draftPolicy:existingPolicy();
 function writeGate(g){enable.checked=g.enabled;for(const k in bounds)bounds[k].value=g[k]??'';for(const e of Object.values(bounds))e.disabled=!g.enabled;}
 function presetGate(w=8,along=w){const {a,c,f}=current(),N=a==='N'?c:f,Z=a==='Z'?c:f;writeGate({enabled:true,nMin:Math.max(0,N-(a==='N'?w:along)),nMax:N+(a==='N'?w:along),zMin:Math.max(1,Z-(a==='Z'?w:along)),zMax:Math.min(118,Z+(a==='Z'?w:along))});explain();}
 function explain(){
  coverage.textContent=localPhrases('Preview coverage before plotting (no changes applied).');
  const {a,c,f,candidate}=current(),b=a==='N'?'Z':'N',geo=['radius','offset'].includes(kind.value);
  const usesChain=['chain','family','fold'].includes(view.value);chains.heading.hidden=chains.hidden=!usesChain;chains.style.display=usesChain?'':'none';chains.heading.style.display=usesChain?'':'none';chains.heading.textContent='3. '+localized(a==='N'?'Isotope chains – fixed proton number Z':'Isotone chains – fixed neutron number N');fixed.min=a==='N'?1:0;fixed.max=a==='N'?118:350;extra.disabled=view.value!=='family';measured.disabled=geo;if(geo)measured.checked=false;for(const e of Object.values(bounds))e.disabled=!enable.checked;
  // Geometry has no measured data; prevent an unsupported folded geometry view.
  for(const opt of view.options||[])if(opt.value==='fold')opt.disabled=geo;
  if(geo&&view.value==='fold'){view.value='scatter';note.textContent=localPhrases('Coordinate geometry has no mass-based folded view; selected 3D scatter.');chains.heading.hidden=chains.hidden=true;chains.style.display=chains.heading.style.display='none';}
  if(usePolicy.checked&&view.value==='fold'&&!draftPolicy[a].includes(c)){draftPolicy={...draftPolicy,[a]:[...draftPolicy[a],c].sort((x,y)=>x-y)};note.textContent=localPhrases('Selected closure added to the draft valence policy; it is not applied until Plot.');}
  guidance.textContent=([globalThis.ZGMassSurface?.paper?.[kind.value]?.formula,globalThis.ZGMassSurface?.paper?.[kind.value]?.explanation].filter(Boolean).join(' · '))+' '+(candidate?'Hypothesis':'Standard reference')+' · '+a+' = '+c+' · '+b+' centre '+f+'. '+(geo?'Coordinate-only geometry: source covers ±8 around the original centre; a wider gate cannot create more grid points. No experimental mass data.':'Uses evaluated rows with available neighbours; an observed gap alone does not establish a closure.')+(view.value==='fold'?' Folded valence X uses the draft shell policy (markers; no connecting lines).':'')+(['RN','RN_OES'].includes(kind.value)?' R(N) always uses the neutron stencil, including on Z-selected maps.':'')+' '+(usePolicy.checked?'Draft policy will be applied: ':'Keep applied policy: ')+'Z '+effectivePolicy().Z.join(',')+' / N '+effectivePolicy().N.join(',')+'. '+(usesChain?'X = '+(view.value==='fold'?'signed nearest-shell valence count':a)+'; Y = chosen quantity.': 'Physical horizontal coordinates N and Z; colour/height = chosen quantity.');
  draftStatus.textContent=localPhrases('Draft: '+draftName+' · '+(samePolicy(draftPolicy,existingPolicy())?'policy matches applied policy':usePolicy.checked?'policy differs; Plot will apply it':'policy differs; Plot will keep applied policy')+' · Plot uses draft quantity/view; Apply gate only changes N/Z bounds.');
 }
 for(const e of [enable,...Object.values(bounds),fixed,extra,parity,measured,usePolicy])e.addEventListener?.('change',()=>{explain();note.textContent=localPhrases('Draft edited; preview or plot to use these settings.');});
 function showActive(){const g=root.zgGetCoordinateGate?.();activeGate.textContent=localPhrases(g?.enabled?'Active shared gate: N '+(g.nMin??'any')+'–'+(g.nMax??'any')+' · Z '+(g.zMin??'any')+'–'+(g.zMax??'any')+' (inclusive).':'Active shared gate: off (full domain).');}
 function readGate(){if(!enable.checked)return window.ZGChainPlot.coordinateGate(false,{});if(Object.values(bounds).some(e=>e.validity.badInput))throw Error('Invalid integer gate bound');const raw=Object.fromEntries(Object.entries(bounds).map(([k,e])=>[k,e.value]));const g=window.ZGChainPlot.coordinateGate(true,raw);return {...g,enabled:enable.checked};}
 function draft(){const isChain=['chain','family','fold'].includes(view.value);if(isChain&&fixed.validity.badInput)throw Error('Invalid fixed chain');const g=readGate(),policy=effectivePolicy();return shellRecipe({schema:'shell-recipe-v1',closure:pick.value,quantity:kind.value,view:view.value,gate:String(g.enabled),...Object.fromEntries(Object.keys(bounds).map(k=>[k,String(g[k]??'')])),fixed:isChain?fixed.value:String(current().f),extra:view.value==='family'?extra.value:'',parity:parity.value,measured:String(measured.checked),shell_Z:policy.Z.join(';'),shell_N:policy.N.join(';')},items);}
 function stage(recipe){const {raw,gate,policy}=recipe;pick.value=raw.closure;kind.value=raw.quantity;view.value=raw.view;writeGate(gate);fixed.value=raw.fixed;extra.value=raw.extra;parity.value=raw.parity;measured.checked=raw.measured==='true';draftPolicy=policy;usePolicy.checked=true;autoCandidate=null;explain();}
 function applyGate(g){if(!root.zgSetCoordinateGate?.(g.enabled,g))throw Error('Shared gate rejected');showActive();}
 function jump(){const target=chainActive()?chainPanel:plotHost;target.scrollIntoView({block:'start',behavior:'smooth'});}
 pick.value='geometry_N50';
 function chooseClosure(){draftName='Custom selection';const x=current();if(autoCandidate&&!existingPolicy()[autoCandidate.a].includes(autoCandidate.c)){const {a,c}=autoCandidate;draftPolicy={...draftPolicy,[a]:draftPolicy[a].filter(v=>v!==c)};}autoCandidate=null;if(x.candidate&&!draftPolicy[x.a].includes(x.c)){draftPolicy={...draftPolicy,[x.a]:[...draftPolicy[x.a],x.c].sort((a,b)=>a-b)};autoCandidate={a:x.a,c:x.c};note.textContent=localPhrases('Candidate added to draft reference policy (* hypothesis), not applied until Plot.');}fixed.value=x.f;extra.value=[...new Set([Math.max(x.a==='N'?1:0,x.f-2),Math.min(x.a==='N'?118:350,x.f+2)])].filter(n=>n!==x.f).join(';');if(!kind.value)kind.value='gap';presetGate();}
 chooseClosure();pick.onchange=chooseClosure;kind.onchange=view.onchange=explain;exampleSelect.onchange=()=>{if(exampleSelect.value==='')return;try{draftName=examples[+exampleSelect.value][0];stage(shellRecipe(examples[+exampleSelect.value][1],items));note.textContent=localPhrases('Example staged. Review the bounds and policy; preview, then plot.');}catch(e){note.textContent=localPhrases(e.message);}exampleSelect.value='';};
 root.addEventListener('zg-nz-gate-change',showActive);root.addEventListener('zg-shell-policy-change',e=>{if(samePolicy(draftPolicy,lastAppliedPolicy)||samePolicy(draftPolicy,e.detail)){draftPolicy=e.detail;autoCandidate=null;}lastAppliedPolicy=e.detail;explain();});showActive();
 cmd('gate-narrow','±2 around shell',gateActions,()=>presetGate(2,8));
 cmd('gate-wide','±15 around shell',gateActions,()=>presetGate(15));
 cmd('gate-exact','Exact closure band',gateActions,()=>presetGate(0,8));
 cmd('gate-default','±8 reference window',gateActions,()=>presetGate());
 cmd('gate-read','Copy active gate',gateActions,()=>{writeGate(root.zgGetCoordinateGate());note.textContent=localPhrases('Active gate copied into draft; edit and apply.');});
 cmd('gate-clear','Turn shared gate off',gateActions,()=>{enable.checked=false;for(const e of Object.values(bounds))e.disabled=true;applyGate({enabled:false});note.textContent=localPhrases('Gate off; existing plot axes and other filters retained.');});
 cmd('gate-only','Apply N/Z gate only (keep existing plot)',commands,()=>{applyGate(readGate());note.textContent=localPhrases('Shared gate applied; current plot settings retained. Existing axis limits or other filters can still exclude rows.');});
 cmd('gate-fit','Apply gate + fit physical plot axes',commands,()=>{
  const g=readGate();if(chainActive()){set('chainRangeX',false);fitChain();}else for(const [axis,flag] of [['x','rangeX'],['y','rangeY'],['z','rangeZ']])if(['N','Z','A'].includes(v(axis)))set(flag,false);
  applyGate(g);note.textContent=localPhrases('Gate applied; physical axis windows cleared so the main plot can fit the gated records. Quantity filters retained.');
 });
 async function preflight(d){
  const p=shellPlan(d);
  const descriptor=api.columns(p.source).find(k=>k.key===p.q);if(!descriptor)throw Error('Quantity unavailable for this source');
  const data=await api.read(p.source,['N','Z',p.q],[]);
  if(JSON.stringify(draft().raw)!==JSON.stringify(d.raw))throw Error('Draft changed during preview. Preview again.');
  const c=shellCoverage(d,p,data);coverage.textContent=localPhrases((descriptor.label||p.q)+(descriptor.unit?' ('+descriptor.unit+')':'')+' · '+shellCoverageText(c,p));return {p,c,descriptor};
 }
 const previewCoverageButton=cmd('preview-coverage',words('Preview actual data coverage','预览有效数据覆盖'),commands,async()=>{
  if(loading||!ready){note.textContent=localPhrases('Wait for the current dataset to finish loading.');return;}
  if(go.disabled)return;
  go.disabled=true;coverage.textContent=localPhrases('Reading source data without changing the existing plot…');
  try{const d=draft();await preflight(d);note.textContent=localPhrases('Preview complete. No policy, gate, or figure was changed.');}catch(e){coverage.textContent=localPhrases(e.message);}finally{go.disabled=false;}
 });
 commands.append(go);
 cmd('show-main',words('Go to main plot','转到主图'),commands,jump);
 cmd('policy-read','Copy currently applied shell policy',commands,()=>{draftPolicy=existingPolicy();autoCandidate=null;explain();note.textContent=localPhrases('Current policy copied; draft is now up to date.');});
 cmd('policy-add','Stage this closure in draft policy',commands,()=>{usePolicy.checked=true;const {a,c}=current();draftPolicy={...draftPolicy,[a]:[...new Set([...draftPolicy[a],c])].sort((x,y)=>x-y)};autoCandidate=null;explain();note.textContent=localPhrases('Candidate staged, not applied. Building a view applies the displayed policy.');});
 for(const fmt of ['csv','txt'])cmd('recipe-'+fmt,'Save draft setup '+fmt.toUpperCase(),out,()=>{const d=draft();save(new Blob([W.table(['key','value'],Object.entries(d.raw),fmt==='csv'?',':'\t')],{type:'text/plain;charset=utf-8'}),'shell-setup.'+fmt);});
 const file=mk('input',{type:'file',accept:'.csv,.txt,.tsv','aria-label':localized('Load shell setup'),'data-shell-recipe-file':''});out.append(file);
 file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(f.size>100000)throw Error('Setup file too large');const t=C.readTable(await f.text());if(t.header.join(',')!=='key,value'||new Set(t.rows.map(r=>r[0])).size!==t.rows.length)throw Error('Expected unique key,value rows');const r=shellRecipe(Object.fromEntries(t.rows),items);shellPlan(r);draftName='Imported setup · '+(f.name||'local file');stage(r);note.textContent=localPhrases('Valid setup staged. Apply gate only or build view.');}catch(e){note.textContent=localPhrases(e.message);}finally{file.value='';}};
 function requireCurrentPlot(){if(loading||dirty||!ready||host.dataset.studioState!=='ready'||!(Number(host.dataset.studioRendered)>0))throw Error('No current rendered figure; plot a nonempty example first');}
 function currentDescription(){return (chainActive()?'1D '+v('chainType')+' · '+v('chainQuantity'):(v('plane')||'3d')+' · '+v('mode')+' · '+v('z')+' · export target '+(v('exportView')||'main'))+' · '+sourceLabel();}
 function showCurrent(){currentStatus.textContent=localPhrases(host.dataset.studioState==='ready'&&Number(host.dataset.studioRendered)>0?'Current figure: '+currentDescription()+' · '+host.dataset.studioRendered+' rendered rows.':'Current figure is not ready for export.');}
 if(typeof MutationObserver!=='undefined')new MutationObserver(showCurrent).observe(host,{attributes:true,attributeFilter:['data-studio-state','data-studio-rendered','data-studio-revision','data-studio-workspace']});
 function exportCurrent(format){requireCurrentPlot();const description=currentDescription();chainActive()?exportChain(format):exportPanel(format);currentStatus.textContent=localPhrases('Export requested: '+description+' · '+format.toUpperCase()+'. Draft setup is not exported here.');}
 for(const format of ['csv','txt','xlsx','pdf','svg','png'])action('export-'+format,words('Current plot ','当前图 ')+format.toUpperCase(),()=>exportCurrent(format));
 action('session','Save complete session TXT',()=>{requireCurrentPlot();saveSettings(false);});
 action('portable','Save portable session TXT (data + settings)',()=>{requireCurrentPlot();saveSettings(true);});
  action('report',words('Save scientific report TXT','保存科学报告 TXT'),()=>{
   requireCurrentPlot();
   const p=window.ZGShells?.snapshot(),chain=chainActive(),actual=chain?[v('chainType'),v('chainCoordinate'),v('chainQuantity'),v('chainColour')]:[v('x'),v('y'),v('z'),v('colour')];
   const pairs=[['report_type','shell-explorer-current-view-v1'],['evaluation',root.dataset.activeEvaluation||'2026'],['source',sourceLabel()],['source_id',values()],['plot_mode',v('workspaceMode')],['view',chain?'1d':v('plane')],['actual_coordinates',actual.join(' | ')],['closure_Z',p?.Z.join(';')||''],['closure_N',p?.N.join(';')||''],['plotted_rows',host.dataset.studioPoints||''],['rendered_rows',host.dataset.studioRendered||''],['shared_nz_gate',JSON.stringify(root.zgGetCoordinateGate?.()||{})],['status',chain?chainStatus.textContent:status.textContent],['figure_notes','Candidate closures are hypotheses. Missing values are not zero. Geometry is coordinate-only. Inspect exported row flags and uncertainty basis. This report describes the current view, not necessarily the example selection.']];
   save(new Blob([W.table(['key','value'],pairs,'\t')],{type:'text/plain;charset=utf-8'}),'shell-scientific-report.txt');report.textContent=localPhrases('Download requested; also save plotted data and session.');
  });
  action('load-session',words('Load complete session TXT','加载完整会话 TXT'),()=>settingsFile.click());

 go.onclick=async()=>{
  if(loading||!ready){note.textContent=localPhrases('Wait for the current dataset to finish loading.');return;}
  go.disabled=true;let previous=null;
  try{
   const d=draft();coverage.textContent=localPhrases('Checking actual source coverage…');
   const {p,c:check,descriptor}=await preflight(d);
   if(!check.points){note.textContent=localPhrases('No valid records for this selection. The existing main figure and gate have not been changed.');return;}
   previous=settingsText(false);
   const {a,n,b,chain,geo,q,source}=p,layout=check.actualLayout;
   set('workspaceMode',chain?'chain1d':'studio3d');set('examplePreset','');set('scientificExample','');setGuide(null,null);
   const notation=root.dataset.uncertaintyNotation||'parentheses',showSigma=root.dataset.uncertaintyVisible!=='false';
   resetStyle();root.zgSetUncertaintyDisplay?.(showSigma,notation);clearFilters();set('multi',false);for(const x of overlayKeys)set('ov-'+x[0],false);
   for(const [id,cfg] of referenceSettings)referenceSettings.set(id,{...cfg,enabled:false});rebuildReferenceControls();
   set('source',source);
   if(usePolicy.checked)window.ZGShells.apply(d.policy,{refresh:false,plot:false});
   applyGate(d.gate);await changeSource(true,false);if(dataset?.selectionId!==source)throw Error('Source unavailable');
   const setAll=o=>Object.entries(o).forEach(([k,x])=>set(k,x));
   setAll({x:'N',y:'Z',z:q,colour:'',sizecol:'',weight:'',weightEnabled:false,xscale:'linear',yscale:'linear',zscale:'linear',rangeX:false,rangeY:false,rangeZ:false,parity:d.raw.parity,measured:d.raw.measured==='true',mode:chain||['xz','yz','project'].includes(layout)?'scatter':layout,plane:['xz','yz'].includes(layout)?layout:layout==='heat-value'?'xy':'3d',histMetric:'value',binMode:'unit',palette:'coolwarm',magicGuides:true,magicPoints:true,magicN:true,magicZ:true,sideBasis:'axes',sideMode:'scatter','side-xz':layout==='project','side-yz':layout==='project','side-xy':layout==='project',equalNuclear:true,zAspect:.7,barWidth:.84});
   if(chain){
    setAll(chainDefaults);hiddenChainSeries.clear();fitChain();set('chainType',n?'isotope':'isotone');syncChainType();
    setAll({chainQuantity:q,chainColour:'',chainCoordinate:layout==='fold'?(n?'val_n_signed':'val_p_signed'):a,['chainFixed'+b]:d.fixed,['chainExtra'+b]:layout==='family'?d.extra.join(','):'',chainConnect:layout!=='fold',chainGaps:false,chainRangeX:false,chainMeasured:d.raw.measured==='true',chainParity:d.raw.parity});
   }
   syncWorkspaceUI();syncLayout();await refresh();explain();coverage.textContent=localPhrases((descriptor.label||p.q)+(descriptor.unit?' ('+descriptor.unit+')':'')+' · '+shellCoverageText(check,p));
   if(host.dataset.studioState==='error')throw Error(host.dataset.studioError||'Plot unavailable');
   const count=Number(host.dataset.studioPoints||0),rendered=Number(host.dataset.studioRendered||0);
   if(!count||!rendered||host.dataset.studioState==='empty')throw Error('Source preview found '+check.points+' records but the renderer produced no visible points. Check the main status and refresh; no success claimed.');
   currentStatus.textContent=localPhrases('Current figure: '+currentDescription()+' · '+rendered+' rendered rows. Export or jump to the main plot.');
   draftStatus.textContent=localPhrases('Built from: '+draftName+' · main view updated. Further edits are drafts.');
   note.textContent=localPhrases('Main Studio updated · '+count+' plotted rows / '+rendered+' rendered.'+(layout!==p.layout?' No complete adjacent lattice cells: rendered 3D scatter, not a fabricated surface.':'')+(count!==check.points?' Preview count differs; review the live source and filters.':'')+' Modify the main plot controls and save a complete or portable session.');
   if(!geo&&d.raw.measured==='true')note.textContent+=' Unflagged selection is not an independent measurement-quality certification.';
  }catch(e){const reason=e.message;if(previous!==null){try{await restoreSettings(previous);if(host.dataset.studioState==='error')throw Error(host.dataset.studioError||'Previous view not ready');note.textContent=localPhrases(reason+' · Previous session restored.');}catch(rollback){note.textContent=localPhrases(reason+' · Could not restore previous session: '+rollback.message);}}else note.textContent=localPhrases(reason);}finally{go.disabled=false;}
 };
 content.append(box);return box;
}

const shellExplorerPanel=shellGallery();
function returnToShellExplorer(){if(!shellExplorerPanel)return;shellExplorerPanel.open=true;shellExplorerPanel.scrollIntoView({block:'start',behavior:'smooth'});}

const status=mk('p',{class:'ns-status zg-small',role:'status','aria-live':'polite'});content.append(status);
const sourceInfo=mk('p',{class:'zg-small zg-muted'});content.append(sourceInfo);
const values=()=>control.source?.value||'ame';
const v=k=>control[k]?.value;
const on=k=>!!control[k]?.checked;
const set=(k,x)=>{const a=control[k];if(!a)return;if(a.type==='checkbox')a.checked=!!x;else a.value=String(x);const flag=rangeBoundSwitch[k],toggle=control[flag];if(toggle){if(String(x??'').trim()!=='')toggle.checked=true;else if(C.axisRangeGroups[flag].every(b=>!String(v(b)??'').trim()))toggle.checked=false;}};
const rangeFor=flag=>C.rangeLimits(on(flag),...C.axisRangeGroups[flag].map(v));
const cap=(k,d,lo,hi)=>{const x=C.number(v(k));return x===null?d:Math.max(lo,Math.min(hi,x));};
function state(kind,msg=''){host.dataset.studioState=kind;if(kind==='error')host.dataset.studioError=String(msg);else delete host.dataset.studioError;status.textContent=t({ready:45,loading:46,empty:47,error:48}[kind]??48)+(msg?' · '+msg:'');syncDataHub();}
function clearActionError(){delete host.dataset.studioActionError;if(actionReceipt.dataset.kind==='error'){actionReceipt.textContent='';delete actionReceipt.dataset.kind;}}
function actionError(e){console.warn('Studio action:',e);host.dataset.studioActionError=String(e?.message||e);status.textContent=t(48)+' · '+host.dataset.studioActionError;recordAction('error',host.dataset.studioActionError);}
function fail(e){console.error('Nuclear Studio:',e);loading=false;dirty=true;prepared=[];scenes=[];projectionScenes=[];chainData=null;chainScene=null;selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('error',String(e?.message||e));}
function invalidate(){seq++;loading=false;dirty=true;prepared=[];scenes=[];projectionScenes=[];chainData=null;chainScene=null;selected=null;selectedBin=null;plotHost.replaceChildren();host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';showDetail();state('loading',words('Update required','需要更新'));}
function sourceLabel(){return values()==='local'&&localData?localData.source||draftName:control.source.selectedOptions[0]?.textContent||values();}
function chainView(){return ['chain','residual'].includes(dataset?.selectionId);}
function formatD(d,descriptor='',detailed=false){
 if(d && chainView() && !d.rawV && !d.rawS)
   d={...d,v:Number(C.chainDisplay(d.v)),s:d.s==null?null:Number(C.chainDisplay(d.s))};
 if(!d)return '—';const notation=root.dataset.uncertaintyNotation||'parentheses',visible=root.dataset.uncertaintyVisible!=='false',exact=isPlotInteger(descriptor,descriptor)||/^state index$/i.test(descriptor)||d.basis==='Exact nuclear coordinate',show=visible&&!exact&&d.s!==null&&(d.s>0||d.sigmaEstimated);
 const suffix=detailed&&visible&&!exact?(d.s===null?' · '+words('uncertainty unavailable','不确定度未提供'):d.s===0&&!d.sigmaEstimated?' · '+words('reported σ = 0 (source precision)','原始精度所列 σ = 0'):''):'';

 if(!detailed&&!exact)d=C.labelRounded(d,show);
 const F=window.ZGAMEPrecision?.formatDisplayPair;
 if(F){const a=d.rawV||String(d.v)+(d.estimated?'#':''),b=d.rawS&&d.s!==null?d.rawS:String(d.s??'?')+(d.sigmaEstimated?'#':'');return F([a,b],'?',{notation,show})+suffix;}
 return C.compactUncertainty(d,notation,show,exact)+suffix;
}
select('source',t(0),[['ame','AME / NUBASE']], 'ame',bar);
button('refresh',t(1),bar,()=>changeSource(false));
const oesMaps=mk('details');oesMaps.append(mk('summary',{text:words('OES · 16 AME maps','OES · 16 个 AME 核素图')}));bar.append(oesMaps);
for(const {z,label} of Object.values(W.liveCurvature||{})){
 button('map-'+z,'AME · '+label,z.startsWith('oes_')?oesMaps:bar,async()=>{
  if(!ready||loading)return;
  resetExampleSelections();set('source','ame');set('workspaceMode','studio3d');syncWorkspaceUI();
  await changeSource(true,false);
  if(values()!=='ame'||!dataset?.columns.some(c=>c.key===z))return;
  clearFilters();resetColourConfig();
  for(const [k,val] of Object.entries({x:'N',y:'Z',z,colour:'',xscale:'linear',yscale:'linear',zscale:'linear',mode:'heat-value',plane:'xy',binMode:'unit',equalNuclear:true,palette:'coolwarm'}))set(k,val);
  applyColourConfig(false);syncModeControls();await refresh();
 });
}
button('reset-view',t(18),bar,()=>{resetCameras();scheduleRender();});
button('reset-filters',t(19),bar,()=>{clearFilters();resetChainDataWindows();requestRefresh();});
// Input editor and local mass overlay: no automatic upload/adoption.
const WL=(en,zh,fi,de,ja,fr)=>({en,zh,fi,de,ja,fr})[lang]||en;
const local=section(WL('Edit or import data (draft → Apply)','编辑或导入数据（草稿 → 应用）','Muokkaa tai tuo tietoja (luonnos → käytä)','Daten bearbeiten oder importieren (Entwurf → anwenden)','データの編集・取込（下書き → 適用）','Modifier ou importer (brouillon → appliquer)'));
const file=mk('input',{type:'file',accept:'.csv,.tsv,.txt,.xlsx','data-studio':'local-file','aria-label':t(36)});
const ta=mk('textarea',{rows:8,placeholder:'Z,N,A,nuclide,state,value,sigma,unit\n50,50,100,100Sn,g,32100,32,keV','aria-label':t(36),'data-studio':'local-text'});
const editStatus=mk('p',{class:'zg-small ns-editor-status','data-studio-input-status':'',role:'status'});
local.append(mk('small',{text:WL('Download the immutable example, or copy all currently loaded numeric input rows (not just visible points). Edit the local copy. Save inputs and the settings TXT separately or use the self-contained session. Raw CSV/TXT is for scientific re-import; open spreadsheet text fields as text.','下载原始示例，或复制全部已载入记录（不仅可见点）；编辑本地副本，分别保存数据和设置，或保存自包含会话。CSV/TXT 原始字段请按文本导入表格。','Lataa alkuperäinen tai kopioi kaikki ladatut rivit; muokkaa paikallista kopiota. Tallenna tiedot ja asetukset.','Original herunterladen oder alle geladenen Zeilen kopieren; lokale Kopie bearbeiten, Daten und Einstellungen speichern.','元データまたは全読み込み行をコピーし、ローカル編集。データと設定を保存。','Télécharger la source ou copier toutes les lignes; modifier la copie locale et enregistrer les données et réglages.')}),file,ta,editStatus);
let massRequest=null;
let draftOriginal='',draftMap=null,draftMapSource=null,draftLabel='',draftName='Local table',massInputRaw='',fileEpoch=0,fileWorkbook=null;
const axisKeys=['x','y','z','colour','sizecol','weight','extra1','extra2','extra3','chainQuantity','chainColour','chainXColumn','gate1Key','gate2Key','qualityKey','sigmaKey'];
const localText=(raw,name,label='')=>({...C.importTable(raw,name),inputRaw:raw,observableLabel:label,edition:'local',availability:'local copy',precision:'source',note:words('Local values; original evaluations are unchanged. Numeric columns can be X/Y/Z independently. Check provenance, units, state and uncertainty.','本地数据，原评价不变；检查来源、单位、核态和误差。')});
function openEditor(){local.parentElement.open=true;local.parentElement.scrollIntoView({block:'nearest'});syncDraftPreview();}
function setDraft(raw,name,label='',map=null){
 ta.value=raw;draftOriginal=raw;draftMap=map;draftMapSource=map?dataset?.selectionId||values():null;draftLabel=label;draftName=name;editStatus.textContent=words('Draft loaded; not used until Apply.','草稿已载入；应用前不参与绘图。')+' '+W.parse(raw).rows.length+' '+words('rows','行');syncDataHub();}
function inputSnapshot(){if(!W)throw Error('Input workbench unavailable');return W.snapshot(dataset);}
function copyInput(){if(pendingInput()){openEditor();return;}cancelFileRead();const s=inputSnapshot();setDraft(s.text,sourceLabel()+' — local copy',dataset?.observableLabel||'',s.map);openEditor();}
 // The normal adapter loads only the active plotting columns. An explicit
 // full-source request reads every available column, without changing axes.
 async function fullSourceDataset(d0=dataset){
  const id=values();if(!d0||d0.selectionId!==id||loading||!d0.rows?.length)throw Error('Load a nonempty source first');
  if(d0.inputRaw||id==='local'||id==='mine'||id.startsWith('example:')||id.startsWith('compare:'))return d0;
  const d=await api.read(id,C.scienceBaseKeys(d0.columns.map(c=>c.key)),activeOverlays());
  if(values()!==id||dataset!==d0||loading)throw Error('Source changed during full input read; retry');
  return d;
 }
 async function fullInputSnapshot(){
  const d=await fullSourceDataset();return W.snapshot(d,{includeEmptyColumns:true});
 }
 async function copyAllInput(){if(pendingInput()){openEditor();return;}cancelFileRead();const token=fileEpoch,s=await fullInputSnapshot();if(token!==fileEpoch||pendingInput())return;setDraft(s.text,sourceLabel()+' — all available columns',dataset?.observableLabel||'',s.map);openEditor();}
 async function downloadAllInput(format){const s=await fullInputSnapshot();saveInput(format,s.text,'all-source-columns');}
 async function downloadExampleTXT(){
  const id=values();if(!id.startsWith('example:')&&!id.startsWith('compare:'))return downloadAllInput('txt');
  const name=id.split(':')[1];if(!/^[A-Za-z0-9_]+\.csv$/.test(name))throw Error('Invalid example filename');
  const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase,txt=name.replace(/\.csv$/,'.txt'),url=new URL(txt,new URL(base,document.baseURI));
  if(url.origin!==location.origin)throw Error('Source outside website');
  const response=await fetch(url);
  if(response.ok){const raw=await response.text();W.parse(raw);save(new Blob([raw],{type:'text/plain;charset=utf-8'}),txt);return;}
  if(response.status!==404)throw Error('Example TXT HTTP '+response.status);
  const csvURL=new URL(name,new URL(base,document.baseURI)),csv=await fetch(csvURL);if(!csv.ok)throw Error('Example CSV unavailable');
  saveInput('txt',await csv.text(),name.replace(/\.csv$/,'')+'-converted');
 }
function updateAxisFromName(before){
 for(const [k,a] of Object.entries(before)){if(!a)continue;const candidate=dataset.columns.find(c=>c.label===a.label&&c.unit===a.unit);if(candidate)set(k,candidate.key);}
}
async function applyDraft({mark=true,axisName='',mass=false,comparison=null}={}){
 const actionEpoch=fileEpoch,pendingReceipt=['loaded','edited'].includes(fileReceipt.dataset.state);clearActionError();
 let raw=W.normalizeInput(ta.value).text;
 const context=W.draftContext(draftOriginal,raw,dataset?.inputRaw||'',draftMap,draftMapSource,dataset?.selectionId||values());
 if(mark){if(draftOriginal&&!context.compatible){draftName='Local table';draftLabel='';}raw=W.markEdits(context.compatible?draftOriginal:'',raw);}else W.validate(raw);
 const before=Object.fromEntries(axisKeys.map(k=>[k,dataset?.columns?.find(c=>c.key===v(k))]));
 const remembered=Object.fromEntries(axisKeys.map(k=>[k,v(k)]));
 const filters=Object.fromEntries(['xmin','xmax','ymin','ymax','zmin','zmax','rangeX','rangeY','rangeZ','weightEnabled','parity','measured','xscale','yscale','zscale',...recordFilterKeys].map(k=>[k,control[k].type==='checkbox'?on(k):v(k)]));
 const {map,preserve}=context;
 const nextData=localText(raw,draftName,draftLabel);
 if(!preserve&&!mass){resetChainDataWindows();resetRecordFilters();set('weightEnabled',false);if(!nextData.rows.some(validChainNucleus)&&preferredColumns(nextData.columns).length===2){set('workspaceMode','chain1d');set('chainType','xy');syncWorkspaceUI();}}
 localData=nextData;massRequest=comparison?{...comparison,data:nextData,covariance:root.dataset.covarianceStatus}:null;localRaw=raw;ta.value=raw;draftOriginal=raw;draftMap=null;draftMapSource=null;
 resetExampleSelections();updateSourceOptions();set('source','local');await changeSource(true,false);if(actionEpoch!==fileEpoch||values()!=='local'||dataset?.selectionId!=='local'||dataset.inputRaw!==raw||localRaw!==raw||host.dataset.studioState==='error')return false;
 if(!mass){
  if(preserve)updateAxisFromName(before);
  if(map)for(const k of axisKeys){const value=map[remembered[k]];if(value&&dataset.columns.some(c=>c.key===value))set(k,value);}
  if(preserve){for(const [k,x] of Object.entries(filters))if(!['rangeX','rangeY','rangeZ',...axisKeys].includes(k))set(k,x);for(const k of ['rangeX','rangeY','rangeZ'])set(k,filters[k]);}
  else{clearFilters();resetChainDataWindows();resetColourConfig();for(const k of ['xscale','yscale','zscale'])set(k,'linear');set('multi',false);for(const k of ['extra1','extra2','extra3'])set(k,'');}
  if(!dataset.rows.some(r=>Number.isInteger(r.N)&&Number.isInteger(r.Z)&&r.A===r.N+r.Z)){set('parity','all');set('sideBasis','axes');set('magicGuides',false);set('magicPoints',false);set('referenceNZ',false);set('mode','scatter');set('plane','3d');set('binMode','uniform');set('equalNuclear',false);set('composite',false);}
 }else{
  const k=name=>dataset.columns.find(c=>c.label===name)?.key;
  for(const [name,field] of [['N','x'],['Z','y'],['value','z'],['value','chainQuantity']])if(k(name))set(field,k(name));
  for(const k of ['xmin','xmax','ymin','ymax','rangeX','rangeY'])set(k,filters[k]);set('parity',filters.parity);set('measured',false);set('multi',false);set('colour','');set('zmin','');set('zmax','');set('zscale','linear');
  set('mode',checkedReferences().length?'scatter':'hist3d');set('plane','3d');set('histMetric','value');set('binMode','unit');set('equalNuclear',true);set('palette','coolwarm');
 }
 if(axisName){const k=dataset.columns.find(c=>c.label===axisName)?.key;if(!k)throw Error('Requested comparison column unavailable: '+axisName);set('z',k);set('colour','');set('zmin','');set('zmax','');set('zscale','linear');}
 await refresh();if(actionEpoch!==fileEpoch||values()!=='local'||dataset?.inputRaw!==raw||localRaw!==raw)return false;
 const applied=!dirty&&['ready','empty'].includes(host.dataset.studioState);if(!applied){editStatus.textContent=words('Source loaded; plot not ready. Check the axis and filter settings.','源已载入；图形未就绪，请检查坐标与筛选。');syncDataHub();return false;}
 scheduleRender();editStatus.textContent=words('Applied local input; original source unchanged.','已应用本地输入；原始源不变。')+' '+dataset.rows.length+' '+words('rows','行');
 if(actionEpoch===fileEpoch&&pendingReceipt&&['loaded','edited'].includes(fileReceipt.dataset.state)){const edited=fileReceipt.dataset.state==='edited';fileReceipt.dataset.state='applied';fileReceipt.textContent=edited?draftName+' · '+dataset.rows.length+' '+words('rows','行')+' · '+words('Edited input applied to active table','已将编辑后的输入应用为当前表'):fileReceipt.textContent+' · '+words('Applied to active table','已应用为当前表');}
 recordAction('input',editStatus.textContent);syncDataHub();return true;
}
const fileOptions=mk('div',{class:'ns-grid ns-file-options'});file.after(fileOptions);
check('autoApplyFile',WL('Apply file automatically after successful loading','文件成功载入后自动应用','Käytä tiedostoa automaattisesti','Datei nach dem Laden automatisch anwenden','読込成功後に自動適用','Appliquer automatiquement le fichier'),true,fileOptions);
const sheetSelect=select('inputSheet',WL('Excel worksheet','Excel 工作表','Excel-taulukko','Excel-Arbeitsblatt','Excel ワークシート','Feuille Excel'),[['','—']],'',fileOptions);
sheetSelect.closest('label').hidden=true;
const fileReceipt=mk('p',{'data-studio-file-receipt':'',class:'zg-small','aria-live':'polite'});fileOptions.append(fileReceipt);
// Invalidate outstanding file reads when another input is chosen.
// Keep the last successfully applied data and the previous valid draft.
function cancelFileRead(){fileEpoch++;if(fileReceipt.dataset.state==='loading'){fileWorkbook=null;sheetSelect.closest('label').hidden=true;fileReceipt.dataset.state='cancelled';fileReceipt.textContent=words('File read cancelled; active data unchanged.','文件读取已取消；当前数据未改变。');file.value='';}}
function inputFailure(e){const msg=String(e?.message||e);fileReceipt.textContent=words('Input not applied: ','输入未应用：')+msg;fileReceipt.dataset.state='error';editStatus.textContent=fileReceipt.textContent;actionError(e);syncDataHub();}
async function useSheet(i,epoch){
 const book=fileWorkbook,sheet=book?.sheets[i];if(!sheet||epoch!==fileEpoch)return;
 try{if(sheet.error)throw Error(sheet.error);const parsed=W.normalizeInput(sheet.text);
  const name=book.format==='XLSX'?book.name+' · '+sheet.name:book.name;
  setDraft(parsed.text,name);if(epoch!==fileEpoch)return;
  local.parentElement.open=true;syncDraftPreview();fileReceipt.dataset.state='loaded';
  fileReceipt.textContent=name+' · '+parsed.rows+' '+words('rows','行')+' · '+parsed.columns+' '+words('columns','列')+([...sheet.notes,...parsed.notes].length?' · '+[...sheet.notes,...parsed.notes].join(' · '):'');
  syncDataHub();if(on('autoApplyFile'))await applyDraft();
 }catch(e){if(epoch===fileEpoch)inputFailure(e);}
}
file.onchange=async()=>{const f=file.files?.[0];if(!f)return;const epoch=++fileEpoch;clearActionError();fileWorkbook=null;sheetSelect.closest('label').hidden=true;fileReceipt.dataset.state='loading';fileReceipt.textContent=words('Reading file: ','正在读取文件：')+f.name;syncDataHub();try{const book=await W.readInputFile(f);if(epoch!==fileEpoch)return;fileWorkbook={...book,name:f.name};opts(sheetSelect,book.sheets.map((s,i)=>[String(i),s.name+(s.error?' · '+words('unavailable','不可用'):'')]),'0');sheetSelect.closest('label').hidden=book.format!=='XLSX';await useSheet(0,epoch);}catch(e){if(epoch===fileEpoch)inputFailure(e);}finally{if(epoch===fileEpoch)file.value='';}};
sheetSelect.onchange=()=>{clearActionError();return useSheet(Number(sheetSelect.value),++fileEpoch);};
function saveInput(format,raw=ta.value,stem='input-data'){const t=W.parse(raw);if(format==='xlsx'){save(new Blob([C.xlsx([t.header,...t.rows.map(r=>t.header.map(k=>r[k]))])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),stem+'.xlsx');return;}save(new Blob([W.table(t.header,t.rows,format==='txt'?'\t':',')],{type:format==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}),stem+'.'+format);}
button('copy-current-input',WL('Copy current plotting columns to editor','复制当前输入到编辑区','Kopioi syöte','Eingabe kopieren','入力をコピー','Copier les données'),local,copyInput);
button('download-original-input',WL('Download original CSV','下载原始 CSV','Lataa alkuperäinen CSV','Original-CSV herunterladen','元のCSVを保存','Télécharger le CSV original'),local,async()=>{const id=values();if(id.startsWith('example:')||id.startsWith('compare:')){const name=id.split(':')[1];if(!/^[A-Za-z0-9_]+\.csv$/.test(name))throw Error('Invalid example filename');const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase,url=new URL(name,new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error('Source outside website');const response=await fetch(url);if(!response.ok)throw Error('Example data unavailable');save(new Blob([await response.text()],{type:'text/csv;charset=utf-8'}),name);}else{const s=inputSnapshot();saveInput('csv',s.text,'loaded-input-snapshot');}});
button('copy-all-input',WL('Copy all source columns','复制全部源列','Kopioi kaikki lähdesarakkeet','Alle Quellspalten kopieren','全ソース列をコピー','Copier toutes les colonnes'),local,copyAllInput);
 button('download-all-csv',WL('Download all source columns CSV','下载全部源列 CSV','Kaikki lähdesarakkeet CSV','Alle Quellspalten als CSV','全列 CSV','Toutes les colonnes CSV'),local,()=>downloadAllInput('csv'));
 button('download-all-txt',WL('Download all source columns TXT','下载全部源列 TXT','Kaikki lähdesarakkeet TXT','Alle Quellspalten als TXT','全列 TXT','Toutes les colonnes TXT'),local,()=>downloadAllInput('txt'));
 button('download-original-txt',WL('Download example TXT','下载示例 TXT','Lataa esimerkin TXT','Beispiel-TXT herunterladen','例のTXTを保存','Télécharger le TXT exemple'),local,downloadExampleTXT);
 button('apply-local',WL('Apply draft as active data','将草稿应用为当前数据','Käytä luonnosta aktiivisina tietoina','Entwurf als aktive Daten anwenden','下書きを使用データに適用','Appliquer le brouillon aux données actives'),local,()=>applyDraft());
button('save-input-csv',WL('Save input CSV','保存输入 CSV','Tallenna CSV','CSV speichern','入力CSVを保存','Enregistrer CSV'),local,()=>saveInput('csv'));
button('save-input-txt',WL('Save input TXT','保存输入 TXT','Tallenna TXT','TXT speichern','入力TXTを保存','Enregistrer TXT'),local,()=>saveInput('txt'));
button('save-input-xlsx',WL('Save input XLSX','保存输入 XLSX','Tallenna XLSX','XLSX speichern','入力XLSXを保存','Enregistrer XLSX'),local,()=>saveInput('xlsx'));
button('restore-draft',words('Undo unapplied edits','撤销未应用编辑'),local,()=>{if(draftOriginal)ta.value=draftOriginal;syncDataHub();});
button('clear-local',words('Clear local Studio data','清除本工作台本地数据'),local,()=>{fileEpoch++;fileWorkbook=null;sheetSelect.closest('label').hidden=true;fileReceipt.textContent='';delete fileReceipt.dataset.state;ta.value='';file.value='';draftOriginal='';draftMap=null;draftMapSource=null;draftLabel='';localData=null;localRaw='';if(values()==='local'){resetExampleSelections();updateSourceOptions();set('source','empty');return changeSource(true);}updateSourceOptions();syncDataHub();});
const rowEditor=mk('details',{class:'ns-row-editor'});rowEditor.append(mk('summary',{text:words('Edit / add / delete one input row','编辑 / 添加 / 删除一行输入')}));
const rowFields=mk('div',{class:'ns-grid'});rowEditor.append(rowFields);local.append(rowEditor);
function textField(where,name,label,value='',limit=120){const e=mk('input',{type:'text',value,maxlength:limit,'data-studio':name});control[name]=e;where.append(mk('label',{class:'ns-field'},[mk('span',{text:label}),e]));return e;}
for(const [k,l,val] of [['rowNuclide',words('Nuclide','核素'),'100Sn'],['rowState',words('Exact state','准确核态'),'g'],['rowZ','Z',''],['rowN','N',''],['rowValue',words('New value','新值'),''],['rowSigma',words('Uncertainty (blank = unknown)','误差（空白=未知）'),''],['rowUnit',words('Unit (existing or new row)','原行或新行单位'),''],['rowReference',words('Reference / measurement ID','参考文献 / 测量编号'),''],['rowAnnotation',words('Optional label note','可选标签文字'),'']])textField(rowFields,k,l,val,k==='rowReference'?240:120);
select('rowKind',words('Input status','输入状态'),[['hypothetical',words('Hypothetical — not measured','假设，非实测')],['reported',words('Reported by user — unverified','用户报告，未核实')]],'hypothetical',rowFields);
function rowInput(){return {nuclide:v('rowNuclide'),state:v('rowState'),Z:v('rowZ'),N:v('rowN'),value:v('rowValue'),sigma:v('rowSigma'),unit:v('rowUnit'),reference:v('rowReference'),kind:v('rowKind'),annotation:v('rowAnnotation')};}
function chosenRow(){if(selected?.row)return selected.row;if(selectedBin&&selectedBinRow&&prepared[active]?.prep.points.some(p=>p.row===selectedBinRow))return selectedBinRow;return null;}
button('row-from-selection',words('Use selected nuclide/state','使用所选核素/核态'),rowFields,()=>{const r=chosenRow();if(!r)throw Error('Select one point or single-record bin');if(!ta.value)copyInput();const t=W.parse(ta.value),hits=t.rows.filter(x=>x.nuclide===r.label&&x.state===r.state);if(hits.length!==1)throw Error('Use an unambiguous editable input row');const a=hits[0];for(const [k,val] of Object.entries({rowNuclide:a.nuclide,rowState:a.state,rowZ:a.Z,rowN:a.N,rowValue:a.value,rowSigma:a.sigma||'',rowUnit:a.unit||'',rowReference:'',rowAnnotation:a.annotation||''}))set(k,val);});
for(const [operation,id,label] of [['update','update-input-row',words('Update row in local draft','更新本地草稿行')],['add','add-input-row',words('Add row to local draft','添加本地草稿行')],['remove','delete-input-row',words('Delete row from local draft','从本地草稿删除行')]])button(id,label,rowFields,()=>{if(!ta.value)copyInput();ta.value=W.edit(ta.value,rowInput(),operation);editStatus.textContent=words('Draft changed — Apply to plot or save. Evaluated data unchanged.','草稿已修改；应用或保存。原评价不变。');syncDataHub();});
button('set-row-annotation',words('Add / change / clear row label note','添加 / 修改 / 清除行标签文字'),rowFields,()=>{if(!ta.value)copyInput();ta.value=W.annotate(ta.value,rowInput());editStatus.textContent=words('Label note edited; Apply to plot. Blank note removes it.','标签文字已编辑；应用。空白删除文字。');syncDataHub();});
rowFields.append(mk('small',{text:words('For arbitrary columns use the full text editor. Value and value_raw (and sigma and sigma_raw) must agree. Add/remove changes only the local copy. A deleted row is not a hidden label.','任意列使用完整文本编辑器；数值和原始数值、误差及原始误差必须一致。增删仅改变本地副本；删除数据行不等于隐藏标签。')}));
const massEditor=section(WL('Recalculate from new masses · AME only','新质量重算 · 仅与 AME 比较','Laske uusista massoista · vain AME','Neue Massen berechnen · nur AME','新しい質量で再計算・AMEのみ','Recalcul des masses · AME seul'));
const massText=mk('textarea',{rows:5,'data-studio':'mass-input-text','aria-label':words('Ground-state mass input CSV/TXT','基态质量输入 CSV/TXT'),placeholder:'Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n50,50,100,100Sn,g,me,-57247.859,32,keV,hypothetical,Synthetic example'});
const massFile=mk('input',{type:'file',accept:'.csv,.txt,.tsv,.xlsx','data-studio':'mass-input-file','aria-label':words('Load mass input file','载入质量输入文件')});
massEditor.append(mk('small',{text:words('Use neutral ground-state mass excess (me in keV/MeV) or neutral atomic mass (atomic in u). Recalculate all affected stencils using the current AME edition only. Hypothetical inputs are not experimental adoption. Blank uncertainty remains unknown.','使用中性基态质量过剩 me（keV/MeV）或中性原子质量 atomic（u）；仅当前 AME 版本重算全部受影响组合。假设输入不当作实测采用，空误差仍未知。')}),massFile,massText);
select('massQuantity',words('Quantity to recalculate / compare','重算 / 比较物理量'),Object.entries(W.quantities),'me',massEditor);
select('massCohort',words('Mass scenario rows','质量场景记录'),[['all',words('All complete AME stencils','全部完整 AME 组合')],['affected',words('Affected stencils only','仅受影响组合')],['inputs',words('Changed mass centers only','仅输入质量中心')]],'all',massEditor);
select('comparisonView',words('Compare / display quantity','比较 / 显示物理量'),[['value',words('New + AME / local value','新值 + AME / 本地值')],['ame_value','AME'],['original_value',words('Saved original source','保存的原始源')],['delta',words('New − reference','新值 − 基准')],['stencil_shift',words('Same-stencil shift','相同质量组合差值')]],'value',massEditor);
const massStatus=mk('p',{class:'zg-small ns-editor-status','data-studio-mass-status':'',role:'status'});massEditor.append(massStatus);
let massEpoch=0,massReading=false,massCheckedRaw=null,massParsed=null,massParseError='';
let undoMassRaw=null,massReview=null,massChange=null;
function parseMassDraft(raw){
 const t=W.parse(raw);
 if(!['Z','N','state','quantity','value','unit'].every(k=>t.header.includes(k)))throw Error('Mass draft requires Z,N,state,quantity,value,unit columns');
 return t;
}
function massDraftTable(){
 const raw=massText.value;
 if(raw!==massCheckedRaw){massCheckedRaw=raw;massParsed=null;massParseError='';
  if(raw.trim())try{massParsed=parseMassDraft(raw);}catch(e){massParseError=String(e?.message||e);}
 }
 return massParsed;
}
function syncMassDraft(){
 const table=massDraftTable(),valid=!!table&&!massReading;
 massEditor.dataset.massDraftState=massReading?'reading':!massText.value.trim()?'empty':valid?'draft':'invalid';
 massEditor.dataset.massDraftRows=String(table?.rows.length||0);
 for(const id of ['save-mass-csv','save-mass-txt','save-mass-xlsx','recalculate-mass-inputs','mass-delta-2d','mass-delta-3d']){
  const b=massEditor.querySelector('[data-studio-action="'+id+'"]');
  if(b)b.disabled=!valid||(!id.startsWith('save-')&&loading);
 }
 massReview?.(table);
}
function setMassDraft(raw,message,track=true){
 if(track&&massText.value!==raw)undoMassRaw=massText.value;
 massEpoch++;massReading=false;massFile.value='';massText.value=String(raw??'');
 (massChange||syncMassDraft)();massStatus.textContent=message||massParseError||(massParsed?words('Draft only: ','仅草稿：')+massParsed.rows.length+' '+words('rows','行'):'');
}
massText.addEventListener('input',()=>{
 massEpoch++;massReading=false;massFile.value='';(massChange||syncMassDraft)();
 massStatus.textContent=massParseError||(massParsed?words('Draft only: ','仅草稿：')+massParsed.rows.length+' '+words('rows','行'):'');
});
massFile.onchange=async()=>{
 const f=massFile.files?.[0];if(!f)return;
 const epoch=++massEpoch;massReading=true;clearActionError();syncMassDraft();
 try{
  if(f.size>2000000)throw Error('Mass input exceeds 2 MB');
  const decoded=await W.readInputFile(f);
  if(epoch!==massEpoch)return;
  let raw;
  if(decoded.format==='text'){raw=decoded.sheets[0].text;parseMassDraft(raw);}
  else{
   const valid=decoded.sheets.filter(s=>{if(s.error)return false;try{parseMassDraft(s.text);return true;}catch(_){return false;}});
   if(valid.length!==1)throw Error('Select exactly one compatible mass worksheet (or save the required sheet as CSV/TXT)');
   raw=valid[0].text;parseMassDraft(raw);
  }
  setMassDraft(raw,words('File loaded as draft, not applied: ','文件载入为草稿，尚未应用：')+f.name);
 }catch(e){if(epoch===massEpoch){massStatus.textContent=String(e?.message||e);actionError(e);}}
 finally{if(epoch===massEpoch){massReading=false;massFile.value='';syncMassDraft();}}
};
button('mass-demo-100sn',words('Load 100Sn hypothetical mass template','载入 100Sn 假设质量模板'),massEditor,()=>{const o=api.localMassReference(),a=o.reference(50,50,'me');if(!a)throw Error('100Sn mass unavailable');const header=['Z','N','A','nuclide','state','quantity','value','sigma','unit','input_kind','reference'];setMassDraft(W.table(header,[[50,50,100,'100Sn','g','me',a.v-100,32,'keV','hypothetical','Synthetic −100 keV relative to '+o.edition+'; not measured']]),words('Example only: change value and sigma to your own mass input.','仅示例：将值与误差改为你的质量输入。'));});
// Manual mass row editor writes a private draft, never the evaluated table.
const massRowEditor=mk('details',{class:'ns-row-editor','data-mass-row-editor':''});
massRowEditor.append(mk('summary',{text:WL('Add / edit one new ground-state mass','添加／编辑单个新基态质量','Lisää / muokkaa massaa','Neue Masse hinzufügen / bearbeiten','新しい基底状態質量の編集','Ajouter / modifier une masse')}));
const massFields=mk('div',{class:'ns-grid'}),massRow={},massActions=mk('div',{class:'ns-mass-row-actions ns-bar'}),massRowReceipt=mk('p',{class:'zg-small','data-mass-row-receipt':'',role:'status','aria-live':'polite'});massRowEditor.append(massFields,massActions,massRowReceipt);massEditor.append(massRowEditor);
function massField(k,label,el){el.setAttribute('data-mass-row-field',k);el.setAttribute('aria-label',label);massRow[k]=el;massFields.append(mk('label',{class:'ns-field'},[mk('span',{text:label}),el]));return el;}
massField('Z','Z',mk('input',{type:'number',min:0,step:1,value:50}));
massField('N','N',mk('input',{type:'number',min:0,step:1,value:50}));
const mq=massField('quantity',WL('Mass quantity','质量物理量','Suure','Massengröße','質量の種類','Grandeur'),mk('select'));
opts(mq,[['me',WL('Mass excess','质量过剩','Massaylimäärä','Massenexzess','質量超過','Excès de masse')],['atomic',WL('Neutral atomic mass','中性原子质量','Atomimassa','Neutrale Atommasse','中性原子質量','Masse atomique neutre')]],'me');
const mu=massField('unit',WL('Unit','单位','Yksikkö','Einheit','単位','Unité'),mk('select'));
function syncMassRowUnit(){opts(mu,mq.value==='atomic'?[['u','u']]:[['keV','keV'],['MeV','MeV']],mq.value==='atomic'?'u':'keV');}mq.onchange=syncMassRowUnit;syncMassRowUnit();
massField('value',WL('Value','数值','Arvo','Wert','値','Valeur'),mk('input',{type:'text',placeholder:'-57247.859'}));
massField('sigma',WL('Standard uncertainty (blank = unknown)','标准不确定度（空白=未知）','Epävarmuus','Standardunsicherheit','標準不確かさ','Incertitude type'),mk('input',{type:'text',placeholder:'32'}));
const kind=massField('input_kind',WL('Input kind','输入类型','Syötetyyppi','Eingabeart','入力種別','Type de donnée'),mk('select'));
opts(kind,[['hypothetical',WL('Hypothetical','假设值','Hypoteettinen','Hypothetisch','仮定値','Hypothétique')],['reported',WL('Reported, not independently verified','报告值（未独立核验）','Raportoitu','Berichtet','報告値','Valeur rapportée')]],'hypothetical');
massField('reference',WL('Reference / DOI / note','文献／DOI／备注','Viite','Referenz','出典','Référence'),mk('input',{type:'text',maxlength:500}));
function massRowCoordinates(){const Z=C.number(massRow.Z.value),N=C.number(massRow.N.value);if(!Number.isSafeInteger(Z)||!Number.isSafeInteger(N)||Z<0||N<0||Z+N<1)throw Error('Invalid Z,N');return {Z,N};}
button('load-mass-row',WL('Load existing draft row','读取已有草稿行','Lataa luonnosrivi','Entwurfszeile laden','下書き行を読込','Charger la ligne'),massActions,()=>{
 const {Z,N}=massRowCoordinates(),t=parseMassDraft(massText.value),hits=t.rows.filter(r=>C.number(r.Z)===Z&&C.number(r.N)===N);if(hits.length!==1)throw Error('Exactly one matching mass draft row required');
 const r=hits[0];mq.value=String(r.quantity).toLowerCase();syncMassRowUnit();for(const k of ['unit','value','sigma','input_kind','reference'])massRow[k].value=(k==='sigma'?r.sigma??r.uncertainty:r[k])||(k==='input_kind'?'hypothetical':'');
});
const upsertMassButton=button('upsert-mass-row',WL('Add / update mass draft','添加／更新质量草稿','Lisää / päivitä massa','Massenentwurf aktualisieren','質量下書きを追加・更新','Ajouter / mettre à jour'),massActions,()=>{
 massRowReceipt.dataset.state='validating';massRowReceipt.textContent='';
 try{
  const {Z,N}=massRowCoordinates(),o=api.localMassReference();
  const result=W.upsertMassDraft(massText.value,{Z,N,quantity:mq.value,value:massRow.value.value,sigma:massRow.sigma.value,unit:mu.value,input_kind:kind.value,reference:massRow.reference.value},o.resolve);
  const message=WL('Validated private mass draft; recalculate to apply.','本地质量草稿已核验；重算后应用。','Validoitu yksityinen massaluonnos.','Validierter privater Massenentwurf.','検証済みの質量下書き。','Brouillon de masse privé validé.');
  setMassDraft(result.text,message);
  massRowReceipt.dataset.state='saved';massRowReceipt.dataset.nuclide=result.label;massRowReceipt.dataset.rows=String(result.rows);
  massRowReceipt.textContent=result.label+' · '+message+' ('+result.rows+')';
 }catch(e){massRowReceipt.dataset.state='error';delete massRowReceipt.dataset.nuclide;delete massRowReceipt.dataset.rows;massRowReceipt.textContent=String(e?.message||e);throw e;}
});
// Native keyboard activation is useful on touch/Safari and does not apply the mass.
massFields.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&e.target?.tagName==='INPUT'){e.preventDefault();upsertMassButton.click();}});
button('save-mass-csv',words('Save mass inputs CSV','保存质量输入 CSV'),massEditor,()=>saveInput('csv',massText.value,'mass-inputs'));
button('save-mass-xlsx',WL('Save mass inputs XLSX','保存质量输入 XLSX','Tallenna massat XLSX','Massen XLSX speichern','質量XLSX保存','Enregistrer les masses XLSX'),massEditor,()=>saveInput('xlsx',massText.value,'mass-inputs'));
button('save-mass-txt',words('Save mass inputs TXT','保存质量输入 TXT'),massEditor,()=>saveInput('txt',massText.value,'mass-inputs'));
button('recalculate-mass-inputs',WL('Recalculate with AME','与 AME 重算','Laske AME:n kanssa','Mit AME berechnen','AMEで再計算','Recalculer avec AME'),massEditor,async()=>{
 if(!allowOutputDraft())return;
 const raw=massText.value,q=v('massQuantity'),cohort=v('massCohort'),res=api.recalculateLocalMasses(raw,q,cohort);
 const rows=res.rows.filter(r=>cohort==='all'||(cohort==='affected'?r.affected:r.input_mass_changed));if(!rows.length)throw Error('No rows in requested cohort');
 const output=W.table(Object.keys(res.rows[0]),rows);massInputRaw=raw;setDraft(output,'Local mass scenario · '+q,W.quantities[q]);
 if(!await applyDraft({mark:false,mass:true,comparison:{q,cohort},axisName:'value'}))return;set('comparisonView','value');
 massStatus.textContent=WL('Recalculated','已重算','Laskettu uudelleen','Neu berechnet','再計算済み','Recalculé')+' · '+q+' · '+rows.length+' · '+massUncertaintySummary(rows);
});
massEditor.append(mk('small',{text:words('Small changes can disappear on a full mass surface. Plot only affected nuclei below. These views reset local plot filters and show new minus AME. Save inputs separately from plot data.','全图可能看不出微小变化。下方按钮重置局部筛选，仅显示受影响核素的新值减 AME。请分别保存质量输入和绘图数据。')}));
async function plotMassDifference(mode){
 if(!allowOutputDraft())return;
 const raw=massText.value,q=v('massQuantity'),res=api.recalculateLocalMasses(raw,q,'affected');
 const rows=res.rows.filter(r=>r.affected);
 if(!rows.length)throw Error(words('No complete affected stencil for this quantity. Check neighbouring masses.','此物理量没有完整的受影响组合，请检查相邻质量。'));
 const output=W.table(Object.keys(rows[0]),rows);
 massInputRaw=raw;setDraft(output,'Local mass scenario · '+q,W.quantities[q]);
 set('workspaceMode','studio3d');syncWorkspaceUI();clearFilters();resetColourConfig();
 if(!await applyDraft({mark:false,mass:true,comparison:{q,cohort:'affected'},axisName:'delta'}))return;
 set('comparisonView','delta');set('massCohort','affected');set('mode',mode);set('plane',mode==='scatter'?'3d':'xy');
 set('xscale','linear');set('yscale','linear');set('histMetric','value');set('binMode','unit');set('palette','coolwarm');
 await refresh();scheduleRender();
 massStatus.textContent=words('New − AME · affected rows: ','新值 − AME · 受影响记录：')+rows.length+' · '+q+' · '+massUncertaintySummary(rows)+words(' · Check shared N/Z gates. Export CSV and PNG from the current view.',' · 检查共享 N/Z 范围。从当前视图导出 CSV 和 PNG。');
}
button('mass-delta-2d',words('2D · New − AME','二维 · 新值 − AME'),massEditor,()=>plotMassDifference('heat-value'));
button('mass-delta-3d',words('3D · New − AME','三维 · 新值 − AME'),massEditor,()=>plotMassDifference('scatter'));
button('compare-input-ame',words('Compare edited observable with AME','编辑物理量与 AME 比较'),massEditor,async()=>{
 if(!ta.value)copyInput();const raw=W.markEdits(draftOriginal,ta.value),q=v('massQuantity'),r=api.compareLocalObservable(raw,q);
 setDraft(r.text,'Local observable vs AME',W.quantities[q]);await applyDraft({mark:false,axisName:'delta'});set('comparisonView','delta');massStatus.textContent=words('Matched / unmatched: ','匹配 / 未匹配：')+r.matched+' / '+r.skipped;
 massStatus.textContent+=' · '+WL('your value column was read as this quantity (check that it is)','数值列按此物理量处理（请确认一致）','arvosarake tulkittiin tänä suureena (tarkista)','Wertespalte wurde als diese Größe gelesen (bitte prüfen)','値の列はこの量として扱いました（確認してください）','colonne de valeurs lue comme cette grandeur (à vérifier)')+': '+control.massQuantity.selectedOptions[0].textContent;
});
button('compare-input-original',words('Compare edited observable with saved original','编辑物理量与原始副本比较'),massEditor,async()=>{
 if(!ta.value)copyInput();const raw=W.markEdits(draftOriginal,ta.value),out=W.compareOriginal(raw);
 setDraft(out,draftName,draftLabel);await applyDraft({mark:false,axisName:'delta'});set('comparisonView','delta');
});
button('show-comparison-column',words('Plot selected comparison column','绘制所选比较列'),massEditor,async()=>{const name=v('comparisonView'),k=dataset?.columns.find(c=>c.label===name)?.key;if(!k)throw Error('Calculate or load a comparison first; selected column missing');set('z',k);set('colour','');set('zmin','');set('zmax','');set('zscale','linear');await refresh();});
button('compare-three-panels',words('Show new, AME and difference panels','显示新值、AME 及差值三面板'),massEditor,async()=>{const k=name=>dataset?.columns.find(c=>c.label===name)?.key;const a=k('value'),b=k('ame_value')||k('original_value'),d=k('delta');if(!a||!b||!d)throw Error('Calculate a comparison first');set('workspaceMode','studio3d');syncWorkspaceUI();set('plane','3d');set('mode','scatter');set('z',a);set('extra1',b);set('extra2',d);set('extra3','');set('multi',true);set('common',true);set('colour','');set('zmin','');set('zmax','');set('zscale','linear');await refresh();if(dataCohort()?.length)goTo(plotHost);});
massEditor.append(mk('small',{text:words('For mass-derived quantities, only the affected rows are recalculated; unchanged rows retain AME reference values. The difference is new − AME; no delta uncertainty without covariance. Non-AME observables (Eₓ, μ, radii, etc.) use saved original instead.','质量推导量只重算受影响行；其余保留 AME 值。差值新值减 AME，未知协方差不计算差值误差。非 AME 物理量（Eₓ、μ、半径等）与保存原始源比较。')}));
const exampleControls=section(localized('Scientific figure examples'),true);
const oesExamplePanel=window.ZGMassSurface.examplePicker(document,(r,view)=>root.zgApplyManuscriptExample(r,view));
exampleControls.append(oesExamplePanel);
const plotHelp=mk('details',{'data-paper-help':''});
plotHelp.append(mk('summary',{text:words('How to plot, edit and export · 3D guide','三维绘图、修改与导出指南')}));
for(const [en,zh] of [
['1. Save your current work first. Select AME2026. A shared gate must contain the entire example. Expand it or turn it off if needed.','1. 先保存当前工作。选择 AME2026。共享范围必须包含完整示例，否则请扩大范围或关闭筛选。'],
['2. For the paper figures, choose a Scientific example and load its settings. At K(90.5), the residuals are at 90 and 91 and the gaps are at 89 and 90. E2 excitation energies are separate spectroscopy data.','2. 从科学示例中选择论文图并载入设置。试选 N = 90 附近的 K，K(90.5) 由 90 和 91 处的残差相加得到，比较 89 和 90 处的壳隙，中点为 89.5。E2 激发能属于独立的光谱数据。'],
['3. For a live filter, choose a manuscript region and use 3D columns + projections. Switch to 2D or a chain to check the same region. Choose the colour scale after loading a preset.','3. 要用实时质量筛选器，请选择论文区域和三维柱图与投影。切换二维图或链图进行核对。载入预设后再选色标。'],
['4. Paper tables are snapshots. For a new mass, open the mass editor, load the example CSV, replace the ground-state mass excess and uncertainty in keV, then choose the filter and plot its 2D or 3D change. A missing neighbour can leave a gap.','4. 论文表格为固定数据。修改质量时请打开质量编辑器，载入示例 CSV，替换基态质量过剩及其不确定度（keV），选择筛选器并绘制二维或三维变化图。缺少相邻质量时可能出现空白。'],
['5. Save the input CSV separately. Export the plotted CSV for numerical checks and PNG for the figure. Reload the original example to compare.','5. 单独保存输入 CSV，导出绘图 CSV 核对数值，并保存 PNG 图片。重新载入原示例进行对照。']
])plotHelp.append(mk('p',{text:words(en,zh)}));
exampleControls.prepend(plotHelp);
const ldBase=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;
if(ldBase){
 const ldURL=new URL('../../../oes/ld-fit.html',new URL(ldBase,document.baseURI));
 if(ldURL.origin===location.origin){
  ldURL.searchParams.set('lang',lang);
  exampleControls.prepend(mk('a',{href:ldURL.href,target:'_blank',rel:'noopener',text:words('LD5 / LD9 · Fit masses and plot residuals ↗','LD5 / LD9 · 液滴模型拟合与残差图 ↗'),'data-ld-fit':''}));
  plotHelp.append(mk('p',{text:words('6. LD5 / LD9 opens a separate fit. Enter a ground-state mass excess and σ in keV there. Select frozen or refit, then Apply. The paper R − LD9 table stays unchanged.','6. 进入独立的 LD5 / LD9 拟合页，输入基态质量过剩及其不确定度（keV），选择固定或重新拟合后点击计算。论文 R − LD9 表保持不变。')}));
 }
}

const landscapeButton=button('paper-landscape',words('3D columns + projections','三维柱图与投影'),oesExamplePanel,async()=>{
 const menu=oesExamplePanel.querySelector('select'),r=window.ZGMassSurface.manuscriptExamples.find(x=>x.id===menu.value);
 if(!r)throw Error(words('Select a manuscript region first','请先选择论文区域'));
 await root.zgApplyManuscriptExample(r,'landscape');
});
const paperMenu=oesExamplePanel.querySelector('select');
landscapeButton.disabled=!paperMenu.value;
paperMenu.addEventListener('change',()=>{landscapeButton.disabled=!paperMenu.value});
const pairBox=mk('details',{'data-shell-oes':''});
pairBox.append(mk('summary',{text:words('Shell gap × OES · linked 3D and two projections','壳隙 × 奇偶效应 · 三维与双投影')}));
const pairMenu=mk('select',{'aria-label':words('Isotope or isotone','同位素或同中子素')});
const pairFilter=mk('select',{'aria-label':words('Pairing filter','奇偶效应筛选器')});
const pairChains=[['N',62,80,100,'Sm'],['N',64,80,100,'Gd'],['N',56,80,100,'Ba'],['N',28,34,54,'Ni'],['N',50,50,86,'Sn'],['N',82,112,134,'Pb'],['N',20,18,38,'Ca'],['Z',50,28,50],['Z',82,46,72],['Z',90,54,76],['Z',126,74,92]];
pairChains.forEach(([a,k,l,h,s],i)=>pairMenu.add(new Option((s?s+' · Z = ':'N = ')+k+'  |  '+a+' = '+l+'–'+h,i)));
for(const [k,label] of [['d3','Δ⁽³⁾'],['d5','Δ⁽⁵⁾'],['oes_ro_','Rᴼᴱˢ'],['oes_g_','Gᴼᴱˢ']])pairFilter.add(new Option(label,k));
pairBox.append(mk('p',{text:words('Select a fixed chain and an OES filter. X follows N or Z. XY shows the two-nucleon gap and XZ shows pairing. Both use the same complete points. Rotate the 3D view or export CSV to inspect the values.','选择固定链及奇偶筛选器。横轴为 N 或 Z，XY 显示双核子壳隙，XZ 显示奇偶效应。两图保留相同的有效点。旋转三维图或导出 CSV 核对数值。')}),pairMenu,pairFilter);
exampleControls.insertBefore(pairBox,oesExamplePanel);
button('paired-shell-oes',words('Plot linked views','绘制联动图'),pairBox,async()=>{
 const [axis,k,lo,hi]=pairChains[+pairMenu.value],n=axis==='N',suffix=n?'n':'p',gap='d2'+suffix,oes=pairFilter.value+suffix;
 const available=api.columns('ame').map(c=>c.key);
 if(![gap,oes].every(x=>available.includes(x)))throw Error(words('Filter unavailable','此筛选器不可用'));
 pairMessage.textContent='';await root.zgApplyManuscriptExample({q:oes,id:'pair-'+axis+k+'-'+oes,N:n?[lo,hi]:[k,k],Z:n?[k,k]:[lo,hi]},'paired');
});
const pairMessage=mk('p',{role:'status',class:'zg-small'});
pairBox.append(mk('p',{text:words('For a substitution, enter ground-state masses in the mass editor, then replot here. Use Plot linked views to return to AME. Save inputs separately.','在质量编辑器中输入基态质量，再返回此处重绘。点击绘制联动图恢复 AME。请单独保存输入。')}));
button('paired-mass-input',words('Open mass editor','打开质量编辑器'),pairBox,()=>{for(let a=massText;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;massText.focus();massText.scrollIntoView({block:'center'});});
button('paired-mass-replot',words('Replot with edited masses','使用修改后的质量重绘'),pairBox,async()=>{
 pairMessage.textContent='';
 if(root.dataset.activeEvaluation!=='2026'||root.zgGetCoordinateGate?.()?.enabled||!ready||loading)throw Error(words('Wait for AME2026 and clear the shared gate.','请等待 AME2026 就绪并关闭共享筛选。'));
 const [axis,k,lo,hi]=pairChains[+pairMenu.value],n=axis==='N',suffix=n?'n':'p',gap='d2'+suffix,oes=pairFilter.value+suffix;
 const raw=massText.value,o=api.localMassReference(),inputs=W.massInputs(raw,o.resolve);
 const centres=o.centres.filter(([z,t])=>(n?z:t)===k&&(n?t:z)>=lo&&(n?t:z)<=hi);
 const calc=quantity=>W.massSurface({centres,getMass:o.strict,constants:o.constants,reference:o.reference,inputs,quantity,edition:o.edition}).rows;
 const key=r=>n?r.N:r.Z,other=new Map(calc(oes).map(r=>[key(r),r])),rows=[];
 const y=W.quantities[gap]+' [MeV]',z=pairFilter.selectedOptions[0].text+(n?'ₙ':'ₚ')+' [MeV]';
 const mev=x=>x===''?'':x/1000;
 for(const g of calc(gap)){
  const a=other.get(key(g));if(!a||[g,a].some(v=>[v.value_raw,v.sigma_raw,v.ame_value,v.ame_value_sigma].some(s=>String(s).includes('#'))))continue;
  rows.push({Z:g.Z,N:g.N,A:g.A,nuclide:g.nuclide,state:'g',[y]:mev(g.value),[y+'_sigma']:mev(g.sigma),[z]:mev(a.value),[z+'_sigma']:mev(a.sigma),gap_shift_keV:g.scenario_shift,oes_shift_keV:a.scenario_shift,source_kind:'Local mass substitution',reference:[...new Set([g.reference,a.reference,g.uncertainty_model,a.uncertainty_model])].join(' | ')});
 }
 const changed=rows.filter(r=>r.gap_shift_keV||r.oes_shift_keV).length;
 if(!changed)throw Error(words('No value changed on this chain. Check the isotope and the filter neighbours.','该链的数值未改变，请检查核素与筛选器所需的邻核。'));
 const palette=v('palette');resetStyle();clearFilters();resetColourConfig();set('workspaceMode','studio3d');syncWorkspaceUI();
 massInputRaw=raw;setDraft(W.table(Object.keys(rows[0]),rows),'Local mass substitution · '+oes);
 if(!await applyDraft({mark:false,mass:true,axisName:z}))throw Error('Could not load paired data');
 const id=name=>dataset.columns.find(c=>c.label===name)?.key;
 enableComposite();
 for(const [a,b] of Object.entries({x:id(axis),y:id(y),z:id(z),colour:id(axis),mode:'scatter',plane:'3d',xscale:'linear',yscale:'linear',zscale:'linear',sideBasis:'axes',sideMode:'scatter','composite-yz':false,sharedLegend:true,equalNuclear:false,magicGuides:false,magicPoints:false,palette}))set(a,b);
 await refresh();scheduleRender();
 pairMessage.textContent=changed+' / '+rows.length+words(' points changed. Local inputs use diagonal propagation. Export the plot and save mass inputs separately.',' 个点已改变。局部输入按对角近似传播误差。请分别导出图及质量输入。');
});
pairBox.append(pairMessage);
for(const el of [pairFilter,pairMenu,massText])el.addEventListener('input',()=>{pairMessage.textContent=''});

function checkTemplateWindow(r){
 const g=root.zgGetCoordinateGate?.();
 if(g?.enabled&&!window.ZGMassSurface.fitsExample(r,g))throw Error(words('Expand or disable the shared gate first','请先扩大或关闭共享范围')+' · N '+r.N.join('–')+' · Z '+r.Z.join('–'));
}
function publicationStyle(){
 resetStyle();clearFilters();set('multi',false);
 for(const q of overlayKeys)set('ov-'+q[0],false);
 for(const [id,cfg] of referenceSettings)referenceSettings.set(id,{...cfg,enabled:false});
 rebuildReferenceControls();
 for(const [key,value] of Object.entries({classMethod:'continuous',classRoundOut:true,font:15,size:3.8,margin:.04,
  histMetric:'value',palette:'viridis',zAspect:.72,barWidth:.83,sharedLegend:true,magicGuideLabels:false,
  'labels-xy':false,'labels-xz':false,'labels-yz':false,'layer-font-main':1.08,'layer-font-xy':.94,'layer-font-xz':.94,'layer-font-yz':.94}))set(key,value);
 camera={...defaults.camera,az:-39,el:28};syncCamera();applyColourConfig(false);
}
root.zgApplyManuscriptExample=async(r,view)=>{
 if(root.dataset.activeEvaluation!=='2026')throw Error(words('Select AME2026 first','请先选择 AME2026'));
 checkTemplateWindow(r);
 if(!ready||loading)throw Error(words('Wait until the data are ready','请等待数据就绪'));
 if(!api.columns('ame').some(c=>c.key===r.q))throw Error(words('Observable unavailable','物理量不可用'));
 resetExampleSelections();publicationStyle();set('source','ame');
 set('workspaceMode',view==='chain'?'chain1d':'studio3d');await changeSource(true,false);if(dataset?.selectionId!=='ame')throw Error(words('AME2026 unavailable','AME2026 无法载入'));
 const setAll=o=>Object.entries(o).forEach(([k,x])=>set(k,x));
 setAll({x:'N',y:'Z',z:r.q,colour:'',sizecol:'',weight:'',weightEnabled:false,mode:view==='2d'?'heat-value':'scatter',plane:view==='2d'?'xy':'3d',binMode:'unit',palette:'coolwarm',magicGuides:true,magicPoints:true,measured:true,xscale:'linear',yscale:'linear',zscale:'linear',rangeX:true,rangeY:true,rangeZ:false,xmin:r.N[0],xmax:r.N[1],ymin:r.Z[0],ymax:r.Z[1],errorMode:'z',equalNuclear:true});
 if(view==='paired'){
   const n=r.N[0]!==r.N[1];
   enableComposite();
   setAll({mode:'scatter',plane:'3d',x:n?'N':'Z',y:n?'d2n':'d2p',z:r.q,colour:n?'N':'Z',sideBasis:'axes',sideMode:'scatter','composite-yz':false,sharedLegend:true,equalNuclear:false,magicGuides:false,magicPoints:false,palette:'viridis',rangeX:false,rangeY:false,rangeZ:false,xmin:'',xmax:'',ymin:'',ymax:'',recordFiltersEnabled:true,localNZ:true,nMin:r.N[0],nMax:r.N[1],zMin:r.Z[0],zMax:r.Z[1]});
 }
 if(view==='landscape'){
   setAll({mode:'hist3d',histMetric:'value',palette:'plasma',nuclideLabels:true,labelValues:true,labelBudget:12,heatOverlay:true,zAspect:.70,barWidth:.86});
   enableComposite();set('sideMode','heat-value');set('sharedLegend',true);
 }
 if(view==='chain'){
   setAll(chainDefaults);hiddenChainSeries.clear();fitChain();const n=r.axis==='N',fixed=n?r.Z:r.N,xrange=n?r.N:r.Z;
   set('chainType',n?'isotope':'isotone');syncChainType();const centre=n?r.z:r.n;
   const others=window.ZGMassSurface.exampleWindow(r).fixed.filter(x=>x!==centre);
   setAll({chainQuantity:r.q,chainCoordinate:n?'N':'Z',['chainFixed'+(n?'Z':'N')]:centre,['chainExtra'+(n?'Z':'N')]:others.join(','),chainRangeX:true,chainXMin:xrange[0],chainXMax:xrange[1],chainMeasured:true,chainErrors:true,chainGaps:false});
 }
 syncWorkspaceUI();await refresh();
 if(host.dataset.studioState==='error'||!Number(host.dataset.studioPoints))throw Error(words('No valid plotted rows; check source and filters','无有效绘图数据，请检查来源和筛选'));
 host.dataset.studioManuscriptExample=r.id;
};
const examples=[
 ['e2','Literature_E2plus_NuDat3_78Ni_2019.csv','⁷⁸Ni · E(2₁⁺) · even–even landscape','hist3d','ee','plasma','78Ni'],
 ['e2region','Literature_E2plus_NuDat3_78Ni_2019.csv','⁷⁸Ni · E(2₁⁺) · regional close-up','hist3d','ee','plasma','78Ni'],
 ['e2shared','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · shared-scale composite','hist3d','ee','plasma','78Ni'],
 ['e2frontwalls','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · adjustable foreground walls','hist3d','ee','plasma','78Ni'],
 ['e2composite','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · combined 3D + 2D figure','hist3d','ee','plasma','78Ni'],
 ['e2walls','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 3D projection walls','hist3d','ee','plasma','78Ni'],
 ['d2n_walls','AME2026_derived_d2n.csv','AME2026 · δ₂ₙ gap at N = 82, ¹³²Sn · 3D with projections','hist3d','all','plasma','132Sn'],
 ['s2p','AME2026_two_proton_separation_energy.csv','AME2026 · S₂ₚ cell map','heat-value','all','viridis',''],
 ['qa','AME2026_Q_alpha.csv','AME2026 · signed Q(α) map','heat-value','all','coolwarm',''],
 ['e2markers','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 2D markers and labels','scatter','ee','plasma','78Ni'],
 ['e2cells','Literature_E2plus_NuDat3_78Ni_2019.csv','78Ni · 2D cell maps and guides','heat-value','ee','plasma','78Ni'],
 ['sn','AME2026_neutron_separation_energy.csv','AME2026 · Sₙ columns','hist3d','all','viridis',''],
 ['s2n','AME2026_S2n_scientific_example.csv','AME2026 · S₂ₙ cell map','heat-value','all','viridis',''],
 ['me','AME2026_ground_state_mass_excess.csv','AME2026 · mass excess','hist3d','all','coolwarm',''],
 ['qb','AME2026_Q_beta_minus.csv','AME2026 · signed Q(β⁻)','hist3d','all','coolwarm',''],
 ['r42','NuDat3_R42_energy_ratio.csv','R₄₂ · nuclear structure','hist3d','ee','viridis',''],
 ['beta2','NuDat3_quadrupole_deformation_beta2.csv','β₂ · deformation','heat-value','all','coolwarm',''],
 ['half','NUBASE2026_ground_state_half_life.csv','NUBASE2026 · finite half-life','scatter','all','viridis',''],
 ['ag','JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv','Ag · measured nuclear states','scatter','all','viridis',''],
 ['compare','NuDat3_Q_beta_minus.csv','NuDat / AME · Q(β−) difference','heat-value','all','coolwarm',''],
 ['coverage','JYFLTRAP_2021_2026_scope.csv','JYFLTRAP · measurement coverage','heat-count','all','accessible',''],
 ['generic_mrtof','Synthetic_MRTOF_arbitrary_axes.csv','Synthetic MR-TOF · arbitrary X/Y/Z columns','scatter','all','viridis','']
];
select('examplePreset',words('Figure example (data + layout on Apply)','图形示例（应用时载入数据与布局）'),[['','Empty (Default)'],...examples.map(x=>[x[0],x[2]])],'',exampleControls);
const scientificControl=select('scientificExample',words('Scientific example (data + settings on Apply)','科学示例（应用时载入数据与设置）'),[['','Empty (Default)']],'',exampleControls);
const scientificNote=mk('p',{class:'zg-small','data-studio-scientific-note':'',text:localized('Empty keeps your current figure. A named example loads editable starting settings.')});exampleControls.append(scientificNote);

let exampleGuides=null,guideJob=null,activeGuide=null;
const guidePanel=mk('details',{class:'ns-inline-help ns-example-guide','data-studio-example-guide':''});
guidePanel.append(mk('summary',{text:WL('Example-specific instructions and settings','示例专属操作与设置','Esimerkin ohjeet ja asetukset','Beispielanleitung und Einstellungen','例の操作と設定','Instructions et réglages de l’exemple')}));
const guideText=mk('div',{'data-studio-example-guide-body':''});guidePanel.append(guideText);
function guideLanguage(s){return s?.[lang]||s?.en||'';}
function renderGuide(){
 const chosen=activeGuide&&exampleGuides?.[activeGuide.type]?.[activeGuide.id],mode=exampleGuides?.modes?.[v('mode')];
 const parts=[];
 if(chosen){
  parts.push(mk('strong',{text:guideLanguage(chosen.title)||chosen.label}));
  if(chosen.settings){const a=chosen.settings;parts.push(mk('p',{text:[a.N?'N '+a.N.join('–'):'',a.Z?'Z '+a.Z.join('–'):'',a.parity,a.mode,a.palette,a.observable?(a.observable+' ['+a.unit+']'):''].filter(Boolean).join(' · ')}));}
  parts.push(mk('p',{text:guideLanguage(chosen.hint)}));
  if(chosen.caution)parts.push(mk('p',{text:guideLanguage(chosen.caution)}));
  if(chosen.source)parts.push(mk('p',{text:words('Original input: ','原始输入：')+chosen.source}));
 }else parts.push(mk('p',{text:words('Choose an example to read its starting settings; an empty selection leaves the plot unchanged.','选择示例查看初始设置；空选项不改变绘图。')}));
 if(mode)parts.push(mk('p',{text:words('Current plot type: ','当前图形：')+mode.label+' — '+guideLanguage(mode.hint)}));
 parts.push(mk('p',{text:words('Add/Remove highlight: select one point or single-record cell, or enter comma-separated labels (100Sn, 94Ag[m]). Hide/show label separately. Add/change/clear caption; axis quantities and units remain tied to data. Toggle title, axis tick numbers, ordinary labels, value/σ, magic guides, and independent projection labels in advanced settings.','增删高亮：选择一个数据点或单记录格，或输入逗号分隔核素（100Sn, 94Ag[m]）。独立隐藏/显示标签；增加/修改/清空附注；轴物理量和单位由数据决定。高级设置可开关图题、刻度、普通标签、数值/误差、魔数线与各投影标签。')}));
 parts.push(mk('p',{text:words('Every finite numeric column is independently selectable as X/Y/Z, colour, marker size or weight. Use Current X/Y/Z projections for non-nuclear tables; N/Z/A maps, nuclear chains and magic guides require valid nuclear identities. A matching column_name_sigma or column_name_uncertainty supplies error bars. Missing numeric cells are excluded, not replaced by zero.','每个有限数值列可独立选为 X/Y/Z、色标、点大小或权重。非核数据用当前 X/Y/Z 投影；N/Z/A 图、核素链与魔数线须有效核坐标。对应列名_sigma 或 _uncertainty 提供误差棒；缺失不填零。')}));
 parts.push(mk('p',{text:words('Choose Edit a copy, then Apply draft as active data. Save the input CSV or TXT and the portable session. Export SVG for vector editing; browser PDF is raster. Reapply restores the starting recipe, not your original source file edits.','复制当前输入、编辑、应用，保存 CSV/TXT 和可移植会话。SVG 为矢量编辑，网页 PDF 为栅格。重新应用恢复初始绘图配方，不修改原数据文件。')}));
 const exampleBase=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(exampleBase){const url=new URL('../reproducibility/mass_filters.html',new URL(exampleBase,document.baseURI));url.searchParams.set('lang',lang);if(url.origin===location.origin)parts.push(mk('p',{},[mk('a',{href:url.href,text:words('Mass-filter physics and worked examples · saving and loading','质量滤波原理与示例 · 保存与载入')})]));}
 guideText.replaceChildren(...parts);
 guidePanel.dataset.example=activeGuide?.id||'';
}
function setGuide(type,id){activeGuide=id?{type,id}:null;if(id)guidePanel.open=true;renderGuide();}
async function loadGuides(){
 if(guideJob)return guideJob;
 guideJob=(async()=>{const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)return;const url=new URL('example-guides.json',new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error('Guide outside website');const r=await fetch(url);if(!r.ok)throw Error('Guide HTTP '+r.status);const g=await r.json();if(g.schema!=='studio-example-guides-v1')throw Error('Invalid guides');exampleGuides=g;renderGuide();})().catch(e=>{guideJob=null;console.warn('Optional example instructions:',e);});return guideJob;
}

let scientificPresets=[],scientificBusy=false,scientificJob=null,exampleGeneration=0;
const exampleTextCache=new Map();
async function readExampleText(url){
 const key=url.href;
 if(exampleTextCache.has(key))return exampleTextCache.get(key);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
 try{
  const response=await fetch(url,{signal:controller.signal});
  if(!response.ok)throw Error('Example HTTP '+response.status);
  const raw=await response.text();
  if(!raw.trim()||/^\s*</.test(raw))throw Error(words('Invalid example table. Retry the load.','示例表格无效，请重试。'));
  if(exampleTextCache.size>=6)exampleTextCache.delete(exampleTextCache.keys().next().value);
  if(raw.length<1500000)exampleTextCache.set(key,raw);
  return raw;
 }catch(e){if(controller.signal.aborted)throw Error(words('Example timed out. Retry or reset Studio.','示例载入超时，请重试或重置工作台。'));throw e;}
 finally{clearTimeout(timer);}
}
async function scientificCatalogue(){
 if(scientificJob)return scientificJob;
 scientificJob=(async()=>{const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)throw Error('Example data unavailable');const url=new URL('scientific-presets.json',new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error(WL('The example is not part of this website','该示例不属于本网站','Esimerkki ei kuulu tähän sivustoon','Das Beispiel gehört nicht zu dieser Website','この例は本サイトのものではありません','Cet exemple ne fait pas partie de ce site'));const [response,paper]=await Promise.all([fetch(url),fetch(new URL('paper-presets.json',url)).then(r=>r.ok?r.json():{}).then(p=>p.schema==='studio-paper-examples-v1'?p.presets:[]).catch(()=>[])]);if(!response.ok)throw Error('Scientific examples HTTP '+response.status);const data=await response.json();if(data.schema!=='studio-scientific-examples-v1'||!Array.isArray(data.presets)||data.presets.some(p=>!p.id||!p.file||!p.target||!/^[-A-Za-z0-9_]+\.csv$/.test(p.file)))throw Error('Invalid scientific example catalogue');scientificPresets=[...data.presets.slice(0,1),...[{"id": "paper_view_6", "file": "Paper_view_6.csv", "label": "N = 90 · K · Local shell-gap changes near N = 90", "zh": "K · N = 90 附近的局域壳隙变化", "target": "146Ba", "unit": "keV", "N": [86, 96], "Z": [54, 66], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "K(N + ½) = R(N) + R(N + 1). At 90.5 the gaps are δ₂ₙ(89) and δ₂ₙ(90), centred at 89.5. N = 90 is the gate anchor. The six masses span 87–92.", "notes": {"en": "K(N + ½) = R(N) + R(N + 1). At 90.5 the gaps are δ₂ₙ(89) and δ₂ₙ(90), centred at 89.5. N = 90 is the gate anchor. The six masses span 87–92.", "zh": "K(N + ½) = R(N) + R(N + 1)。横坐标 90.5 比较 89 和 90 处的双中子壳隙，壳隙中点为 89.5。筛选锚点为 N = 90，六个质量覆盖 87–92。"}}, {"id": "paper_view_7", "file": "Paper_view_7.csv", "label": "Kₙ · Shell-gap changes over the whole chart", "zh": "Kₙ · 全核素图的壳隙变化", "target": "132Sn", "unit": "keV", "observable": "Kₙ", "N": [6, 155], "Z": [8, 102], "parity": "all", "mode": "hist3d", "palette": "coolwarm", "composite": true, "magic": true, "note": "K(N + ½) = Rₙ(N) + Rₙ(N + 1). Half the one-step change of δ₂ₙ. Stored at integer N; N_plot = N + ½. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "notes": {"en": "K(N + ½) = Rₙ(N) + Rₙ(N + 1). Half the one-step change of δ₂ₙ. Stored at integer N; N_plot = N + ½. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "zh": "K(N + ½) = Rₙ(N) + Rₙ(N + 1)，即 δ₂ₙ 一步变化的一半。按整数 N 存储，N_plot = N + ½。仅用非外推 AME2026 质量，Z ≥ 8，对角不确定度。"}}, {"id": "paper_view_8", "file": "Paper_view_8.csv", "label": "Āₙ · Parity-averaged OES increment", "zh": "Āₙ · 奇偶平均的奇偶交错增量", "target": "132Sn", "unit": "keV", "observable": "Āₙ", "N": [6, 154], "Z": [8, 102], "parity": "all", "mode": "hist3d", "palette": "coolwarm", "composite": true, "magic": true, "note": "Ā(N + ½) = ½[Rₙᴼᴱˢ(N) + Rₙᴼᴱˢ(N + 1)]. Stored at integer N; N_plot = N + ½. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "notes": {"en": "Ā(N + ½) = ½[Rₙᴼᴱˢ(N) + Rₙᴼᴱˢ(N + 1)]. Stored at integer N; N_plot = N + ½. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "zh": "Ā(N + ½) = ½[Rₙᴼᴱˢ(N) + Rₙᴼᴱˢ(N + 1)]。按整数 N 存储，N_plot = N + ½。仅用非外推 AME2026 质量，Z ≥ 8，对角不确定度。"}}, {"id": "paper_view_9", "file": "Paper_view_9.csv", "label": "Cₙ · Change of the transverse OES contrast", "zh": "Cₙ · 跨链奇偶交错对比量的变化", "target": "132Sn", "unit": "keV", "observable": "Cₙ", "N": [8, 155], "Z": [8, 99], "parity": "all", "mode": "hist3d", "palette": "coolwarm", "composite": true, "magic": true, "note": "Cₙ(Z, N) = Rₙᴼᴱˢ(Z, N) − ½[Rₙᴼᴱˢ(Z − 1, N) + Rₙᴼᴱˢ(Z + 1, N)]. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "notes": {"en": "Cₙ(Z, N) = Rₙᴼᴱˢ(Z, N) − ½[Rₙᴼᴱˢ(Z − 1, N) + Rₙᴼᴱˢ(Z + 1, N)]. Non-extrapolated AME2026 inputs, Z ≥ 8, diagonal uncertainties.", "zh": "Cₙ(Z, N) = Rₙᴼᴱˢ(Z, N) − ½[Rₙᴼᴱˢ(Z − 1, N) + Rₙᴼᴱˢ(Z + 1, N)]。仅用非外推 AME2026 质量，Z ≥ 8，对角不确定度。"}}, {"id": "region_e2_90", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 90 · 152Sm · E(2₁⁺)", "zh": "N = 90 · 152Sm · E(2₁⁺)", "target": "152Sm", "unit": "keV", "N": [80, 100], "Z": [52, 72], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "paper_view_1", "file": "Paper_view_1.csv", "label": "Rᴼᴱˢ · Shell signatures across the nuclear chart", "zh": "Rᴼᴱˢ · 核素图上的闭壳特征", "target": "132Sn", "unit": "keV", "N": [6, 158], "Z": [8, 108], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "The opposite tin extrema at N = 82 and 84 share the same three-point peak. They are correlated.", "notes": {"en": "The opposite tin extrema at N = 82 and 84 share the same three-point peak. They are correlated.", "zh": "锡链 N = 82 和 84 的反向极值来自同一个三点指标峰，二者相关。"}}, {"id": "paper_view_2", "file": "Paper_view_2.csv", "label": "Rᴼᴱˢ(AME2026) − Rᴼᴱˢ(LD9) · Structure beyond the nine-term liquid drop", "zh": "Rᴼᴱˢ(AME2026) − Rᴼᴱˢ(LD9) · 九项液滴模型之外的局域结构", "target": "132Sn", "unit": "keV", "N": [11, 158], "Z": [8, 108], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Subtracting LD9 leaves a sharp tin signal. The residual includes shell effects and other model deficiencies.", "notes": {"en": "Subtracting LD9 leaves a sharp tin signal. The residual includes shell effects and other model deficiencies.", "zh": "扣除 LD9 后锡链仍有尖峰。残差包含壳效应和模型未能描述的其他贡献。"}}, {"id": "paper_view_3", "file": "Paper_view_3.csv", "label": "2026 − 2020 · Changes between mass evaluations", "zh": "2026 − 2020 · 两版质量评价之间的变化", "target": "147Tb", "unit": "keV", "N": [6, 156], "Z": [8, 102], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Only common four-mass combinations enter. Shared inputs prevent a direct significance test of the shifts.", "notes": {"en": "Only common four-mass combinations enter. Shared inputs prevent a direct significance test of the shifts.", "zh": "仅比较两版共有的四质量组合。由于输入相关，不能直接由差值判断显著性。"}}, {"id": "paper_view_4", "file": "Paper_view_4.csv", "label": "Rᴼᴱˢ · Neutron parity along isotopic chains", "zh": "Rᴼᴱˢ · 同位素链上的中子数奇偶性", "target": "132Sn", "unit": "keV", "N": [68, 96], "Z": [44, 60], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "The two sequences sample different neutron numbers. Their separation alone cannot establish a pairing effect.", "notes": {"en": "The two sequences sample different neutron numbers. Their separation alone cannot establish a pairing effect.", "zh": "两组序列对应不同中子数。仅凭分离程度不能确定配对效应。"}}, {"id": "paper_view_5", "file": "Paper_view_5.csv", "label": "100 (σ AMDC / σ diag − 1) · How mass correlations change precision", "zh": "100 (σ AMDC / σ diag − 1) · 质量关联对精度的影响", "target": "135Te", "unit": "%", "N": [9, 152], "Z": [8, 102], "parity": "all", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Only 425 of 2,151 positions have full AMDC coverage. A negative value means a smaller propagated uncertainty.", "notes": {"en": "Only 425 of 2,151 positions have full AMDC coverage. A negative value means a smaller propagated uncertainty.", "zh": "2151 个位置中仅 425 个具有完整 AMDC 协方差。负值表示传播后的不确定度减小。"}}, {"id": "region_e2_8", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 8 · 16O · E(2₁⁺)", "zh": "N = 8 · 16O · E(2₁⁺)", "target": "16O", "unit": "keV", "N": [2, 18], "Z": [2, 18], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_14", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 14 · 22O · E(2₁⁺)", "zh": "N = 14 · 22O · E(2₁⁺)", "target": "22O", "unit": "keV", "N": [4, 24], "Z": [2, 18], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_16", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 16 · 24O · E(2₁⁺)", "zh": "N = 16 · 24O · E(2₁⁺)", "target": "24O", "unit": "keV", "N": [6, 26], "Z": [2, 18], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_20", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 20 · 40Ca · E(2₁⁺)", "zh": "N = 20 · 40Ca · E(2₁⁺)", "target": "40Ca", "unit": "keV", "N": [10, 30], "Z": [10, 30], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_28", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 28 · 48Ca · E(2₁⁺)", "zh": "N = 28 · 48Ca · E(2₁⁺)", "target": "48Ca", "unit": "keV", "N": [18, 38], "Z": [10, 30], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_32", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 32 · 52Ca · E(2₁⁺)", "zh": "N = 32 · 52Ca · E(2₁⁺)", "target": "52Ca", "unit": "keV", "N": [22, 42], "Z": [10, 30], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_34", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 34 · 54Ca · E(2₁⁺)", "zh": "N = 34 · 54Ca · E(2₁⁺)", "target": "54Ca", "unit": "keV", "N": [24, 44], "Z": [10, 30], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_40", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 40 · 68Ni · E(2₁⁺)", "zh": "N = 40 · 68Ni · E(2₁⁺)", "target": "68Ni", "unit": "keV", "N": [30, 50], "Z": [18, 38], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_50", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 50 · 90Zr · E(2₁⁺)", "zh": "N = 50 · 90Zr · E(2₁⁺)", "target": "90Zr", "unit": "keV", "N": [40, 60], "Z": [30, 50], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_56", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 56 · 96Zr · E(2₁⁺)", "zh": "N = 56 · 96Zr · E(2₁⁺)", "target": "96Zr", "unit": "keV", "N": [46, 66], "Z": [30, 50], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_60", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 60 · 100Zr · E(2₁⁺)", "zh": "N = 60 · 100Zr · E(2₁⁺)", "target": "100Zr", "unit": "keV", "N": [50, 70], "Z": [30, 50], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_64", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 64 · 114Sn · E(2₁⁺)", "zh": "N = 64 · 114Sn · E(2₁⁺)", "target": "114Sn", "unit": "keV", "N": [54, 74], "Z": [40, 60], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_70", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 70 · 120Sn · E(2₁⁺)", "zh": "N = 70 · 120Sn · E(2₁⁺)", "target": "120Sn", "unit": "keV", "N": [60, 80], "Z": [40, 60], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_82", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 82 · 132Sn · E(2₁⁺)", "zh": "N = 82 · 132Sn · E(2₁⁺)", "target": "132Sn", "unit": "keV", "N": [72, 92], "Z": [40, 60], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_88", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 88 · 148Nd · E(2₁⁺)", "zh": "N = 88 · 148Nd · E(2₁⁺)", "target": "148Nd", "unit": "keV", "N": [78, 98], "Z": [50, 70], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_92", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 92 · 156Gd · E(2₁⁺)", "zh": "N = 92 · 156Gd · E(2₁⁺)", "target": "156Gd", "unit": "keV", "N": [82, 102], "Z": [54, 74], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_100", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 100 · 168Er · E(2₁⁺)", "zh": "N = 100 · 168Er · E(2₁⁺)", "target": "168Er", "unit": "keV", "N": [90, 110], "Z": [58, 78], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_104", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 104 · 174Yb · E(2₁⁺)", "zh": "N = 104 · 174Yb · E(2₁⁺)", "target": "174Yb", "unit": "keV", "N": [94, 114], "Z": [60, 80], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_108", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 108 · 180Hf · E(2₁⁺)", "zh": "N = 108 · 180Hf · E(2₁⁺)", "target": "180Hf", "unit": "keV", "N": [98, 118], "Z": [62, 82], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_116", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 116 · 194Pt · E(2₁⁺)", "zh": "N = 116 · 194Pt · E(2₁⁺)", "target": "194Pt", "unit": "keV", "N": [106, 126], "Z": [68, 88], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_126", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 126 · 208Pb · E(2₁⁺)", "zh": "N = 126 · 208Pb · E(2₁⁺)", "target": "208Pb", "unit": "keV", "N": [116, 136], "Z": [72, 92], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}, {"id": "region_e2_152", "file": "Literature_E2plus_NuDat3_78Ni_2019.csv", "label": "N = 152 · 248Cm · E(2₁⁺)", "zh": "N = 152 · 248Cm · E(2₁⁺)", "target": "248Cm", "unit": "keV", "N": [142, 162], "Z": [86, 106], "parity": "ee", "mode": "hist3d", "palette": "plasma", "composite": true, "magic": true, "note": "Even–even excitation energies in keV. NuDat 3 snapshot with a separate 78Ni literature row. A region label is not a shell assignment.", "notes": {"zh": "偶偶核激发能，单位 keV。NuDat 3 快照，另含 ⁷⁸Ni 文献记录。区域标签不表示已确认闭壳。"}}],...data.presets.slice(1)];scientificPresets.splice(scientificPresets.findIndex(p=>p.id==='paper_view_9')+1,0,...paper);opts(scientificControl,[['',localized('Empty (Default)')],...scientificPresets.map(p=>[p.id,p.labels?.[lang]||(lang==='zh'?p.zh:localized(p.label))])],scientificControl.value||'');return scientificPresets;})().catch(e=>{scientificJob=null;console.warn('Optional scientific examples:',e);return [];});return scientificJob;
}
async function applyScientificExample(){
 const id=scientificControl.value;if(!id)return; // Empty is strictly a no-op.
 if(scientificBusy||loading)return;
 const generation=++exampleGeneration;
 try{
  scientificBusy=true;scientificControl.disabled=true;control.examplePreset.disabled=true;syncOutputAvailability();
  scientificNote.textContent=t(46);
  await Promise.all([optionalCatalogue(),scientificCatalogue()]);
  if(generation!==exampleGeneration)return;
  const p=scientificPresets.find(x=>x.id===id);if(!p)throw Error('Scientific example unavailable');const source='example:'+p.file;if(![...control.source.options].some(o=>o.value===source))throw Error('Scientific example data unavailable');checkTemplateWindow(p);
  set('workspaceMode','studio3d');syncWorkspaceUI();set('examplePreset','');setGuide(null,null);publicationStyle();set('source',source);await changeSource(true,false);if(generation!==exampleGeneration||values()!==source||dataset?.selectionId!==source||host.dataset.studioState==='error')return;
  const k=dataset.columns.find(c=>c.label==='value')?.key;if(!k)throw Error('Missing source value column');set('z',k);set('colour','');set('parity',p.parity);set('xmin',p.N[0]);set('xmax',p.N[1]);set('ymin',p.Z[0]);set('ymax',p.Z[1]);set('mode',p.mode);set('plane','3d');set('histMetric','value');set('binMode','unit');set('equalNuclear',true);set('palette',p.palette);set('highlightNuclide',p.target);set('magicGuides',p.magic);set('magicPoints',p.magic);set('nuclideLabels',true);set('labelValues',true);set('labelBudget',12);set('heatOverlay',true);set('zAspect',.70);set('barWidth',.86);set('sideBasis','nuclear');set('sideMode','heat-value');if(p.zscale==='log')set('zscale','log');
  if(p.chain_layout){const key=name=>dataset.columns.find(c=>c.label===name)?.key,x=key(p.chain_layout.x),y=key('Z'),extra=(p.chain_layout.extra||[]).map(key);if(!x||!y||extra.some(k=>!k))throw Error('Missing isotope-chain columns');set('x',x);set('y',y);set('xmin',p.chain_layout.range[0]);set('xmax',p.chain_layout.range[1]);set('ymin',p.Z[0]);set('ymax',p.Z[1]);set('plane',p.chain_layout.plane||'xz');set('mode','scatter');set('composite',false);for(const q of projectionIds){set('side-'+q,false);set('wall-'+q,false);}set('sideBasis','axes');set('sideLayout','wide');set('equalNuclear',false);set('errorMode','z');set('legend',false);set('multi',extra.length>0);set('common',false);set('connect',false);set('nuclideLabels',false);set('labelBudget',6);set('marker','circle');set('size',4.5);set('plotHeight',420);for(let i=1;i<=3;i++)set('extra'+i,extra[i-1]||'');}else if(p.composite){enableComposite();set('sideMode',p.mode==='scatter'?'scatter':'heat-value');set('sideBasis','nuclear');set('sharedLegend',true);}else{set('sideMode','scatter');for(const q of projectionIds)set('side-'+q,true);}
  if(p.height){set('zmin',p.height[0]);set('zmax',p.height[1]);}
  if(p.colour)set('classMethod','continuous');set('classMin',p.colour?.[0]??'');set('classMax',p.colour?.[1]??'');applyColourConfig(false);
  if(p.id==='paper_view_7'||p.id==='paper_view_8'||p.labels&&p.observable){for(const layer of ['main','xy','xz','yz'])set('axis-caption-'+layer+'-z',p.observable);}
  if(p.id==='paper_view_6'){
    set('xmin',p.N[0]+0.5);set('xmax',p.N[1]+0.5);
    set('sideBasis','axes');set('sideMode','scatter');set('side-mode-xy','heat-value');
    set('magicGuides',false);set('magicPoints',false);
    for(const layer of ['main','xy','xz','yz']){
      set('axis-caption-'+layer+'-x','N + ½');
      set('axis-caption-'+layer+'-z','Kₙ');
    }
  }
  await refresh();
  if(generation!==exampleGeneration||host.dataset.studioState==='error')return;
  const hits=prepared[0]?.prep.points.filter(q=>q.row.label===p.target)||[];
  scientificNote.textContent=(p.notes?.[lang]||p.note)+(root.zgGetCoordinateGate?.()?.enabled?words(' · Existing shared N/Z gate remains active.',' · 共享 N/Z 范围筛选仍启用。'):'')+(hits.length?' · '+p.target+': '+formatD(hits[0].ds[2])+' '+p.unit:words(' · Target outside current cohort or unavailable.',' · 目标不在当前样本中或无法获得。'));
  host.dataset.studioScientificExample=id;host.dataset.studioScientificTarget=String(hits.length);setGuide('scientific',id);loadGuides();
 }catch(e){if(generation===exampleGeneration){scientificNote.textContent=e.message;throw e;}}
 finally{if(generation===exampleGeneration){scientificBusy=false;scientificControl.disabled=false;control.examplePreset.disabled=false;syncOutputAvailability();}}

}
scientificControl.onchange=()=>{if(scientificControl.value){set('examplePreset','');scientificNote.textContent=DH.examplePending;}else scientificNote.textContent='';syncOutputAvailability();};
control.examplePreset.onchange=()=>{if(v('examplePreset')){set('scientificExample','');scientificNote.textContent=DH.examplePending;}else scientificNote.textContent='';syncOutputAvailability();};
button('reapply-scientific',WL('Load scientific example + settings','载入科学示例与设置','Lataa esimerkki ja asetukset','Wissenschaftsbeispiel und Einstellungen laden','科学例と設定を読込','Charger exemple et réglages'),exampleControls,applyScientificExample);
button('apply-example-preset',localized('Apply figure example'),exampleControls,async()=>{
 const ex=examples.find(x=>x[0]===v('examplePreset'));if(!ex||loading||scientificBusy)return;
 const generation=++exampleGeneration;
 scientificNote.textContent=t(46);
 await optionalCatalogue();if(generation!==exampleGeneration)return;const id=(ex[0]==='compare'?'compare:':'example:')+ex[1];if(![...control.source.options].some(o=>o.value===id))throw Error('Example data unavailable');
 set('workspaceMode','studio3d');syncWorkspaceUI();set('scientificExample','');setGuide(null,null);publicationStyle();set('source',id);await changeSource(true,false);if(generation!==exampleGeneration||values()!==id||dataset?.selectionId!==id||host.dataset.studioState==='error')return;
 set('mode',ex[3]);set('plane',ex[3].startsWith('heat-')?'xy':'3d');set('histMetric','value');set('binMode','unit');set('equalNuclear',true);set('parity',ex[4]);set('palette',ex[5]);set('highlightNuclide',ex[6]);set('magicGuides',ex[0].startsWith('e2'));set('zAspect',.70);set('barWidth',.86);
 if(ex[0]==='generic_mrtof'){const key=name=>dataset.columns.find(c=>c.label===name)?.key;set('x',key('laps'));set('y',key('Flight time [µs]'));set('z',key('Resolving power'));set('sideBasis','axes');set('binMode','uniform');set('equalNuclear',false);set('magicGuides',false);set('magicPoints',false);set('parity','all');}
 if(ex[0]==='half'){set('zscale','log');set('classMethod','quantile');}if(ex[0].startsWith('e2')){camera={...defaults.camera,az:-30,el:22};syncCamera();if(ex[0]==='e2'){set('xmin',8);set('ymin',8);}else{set('xmin',26);set('xmax',64);set('ymin',18);set('ymax',42);}}
 if(['e2markers','e2cells'].includes(ex[0])){set('plane','xy');set('magicPoints',true);set('nuclideLabels',true);set('labelValues',true);set('heatOverlay',true);set('labelBudget',10);set('sideBasis','nuclear');set('sideMode',ex[3]);for(const q of ['xy','xz','yz']){set('side-'+q,true);set('labels-'+q,true);set('mark-'+q,true);set('side-mode-'+q,'inherit');}}
 if(['e2composite','e2shared'].includes(ex[0])){enableComposite();set('nuclideLabels',true);set('labelValues',true);set('magicPoints',true);set('labelBudget',18);set('sideMode','heat-value');set('heatOverlay',true);if(ex[0]==='e2shared'){set('sharedLegend',true);set('labelBudget',12);}}
 if(['e2walls','e2frontwalls'].includes(ex[0])){set('plane','3d');set('wallIndependent',true);set('wallLabels',true);for(const [i,q] of projectionIds.entries()){set('wall-'+q,true);set('wall-offset-'+q,.05+i*.07);if(ex[0]==='e2frontwalls'){set('wall-size-'+q,2.6-i*.3);set('wall-line-'+q,1.1);set('wall-opacity-'+q,.72);set('wall-outline-'+q,true);set('wall-front-'+q,q==='xy');set('wall-shape-'+q,['square','circle','diamond'][i]);}}}
 if(ex[0]==='d2n_walls'){camera={...defaults.camera,az:-38,el:26};syncCamera();set('plane','3d');set('magicGuides',true);set('magicPoints',true);set('wallIndependent',true);set('wallLabels',false);for(const [i,q] of projectionIds.entries()){set('wall-'+q,true);set('wall-offset-'+q,.06+i*.07);set('wall-size-'+q,2.4);set('wall-opacity-'+q,.8);set('wall-outline-'+q,true);}}
 await refresh();if(generation!==exampleGeneration||host.dataset.studioState==='error')return;
 delete host.dataset.studioScientificExample;delete host.dataset.studioScientificTarget;
 setGuide('visual',ex[0]);scientificNote.textContent=DH.exampleApplied+' '+sourceLabel();loadGuides();
});
const axes=section(words('Axes, colour and filters','坐标轴、颜色及筛选'),true);
const scaleItems=[['linear','Linear'],['log','log₁₀'],['symlog','Symmetric log (threshold = 1 axis unit)']];
for(const [i,n] of ['x','y','z'].entries()){select(n,t(2+i),[],'',axes);select(n+'scale',n.toUpperCase()+' · '+t(9),scaleItems,'linear',axes);num(n+'min',n.toUpperCase()+' '+t(10),'','','','any',axes);num(n+'max',n.toUpperCase()+' '+t(11),'','','','any',axes);}
select('colour',t(5),[],'',axes);select('sizecol',t(6),[['','—']],'',axes);
check('weightEnabled',WL('Use a weight column','使用权重列','Käytä painosaraketta','Gewichtsspalte verwenden','重み列を使用','Utiliser une colonne de poids'),false,axes);
select('weight',words('Weight column for weighted mean','加权平均的权重列'),[['','Unit weight']],'',axes);
axes.append(mk('small',{text:words('Only positive finite weights contribute. Invalid weights remain in the raw point count; aggregate uncertainty is not inferred.','仅正有限权重参与加权。无效权重保留在原始点计数中；不推断聚合不确定度。')}));
select('parity',t(67),[['all',t(12)],['ee',t(13)],['eo',t(14)],['oe',t(15)],['oo',t(16)]],'all',axes);
check('measured',t(17),false,axes).title=localized('Excludes rows with an extrapolated selected-axis value or uncertainty (#).');
 axes.append(mk('small',{text:localized('Log axes require positive values. Use symmetric log for signed quantities. Column-height scaling leaves physical statistics and bin counts unchanged.')}));
const recordDefaults={scienceNonExtrapolated:true,scienceExtrapolated:true,scienceOther:true,scienceMissing:true,scienceSigmaFlag:'all',scienceStateGate:'all',scienceAssignmentGate:'all',scienceLifeGate:'all',recordFiltersEnabled:false,gate1Enabled:false,gate1Key:'',gate1Kind:'value',gate1Min:'',gate1Max:'',gate2Enabled:false,gate2Key:'',gate2Kind:'value',gate2Min:'',gate2Max:'',qualityFilter:'all',qualityKey:'',sigmaKey:'',sigmaMax:'',stateGate:'all',localNZ:false,nMin:'',nMax:'',zMin:'',zMax:'',aMin:'',aMax:'',pairingGate:'all',nuclearCategory:'all'};
const recordFilterKeys=Object.keys(recordDefaults);
const recordFilterPanel=mk('section',{class:'ns-range-area ns-record-filters','data-studio-record-filters':''});
const recordGrid=mk('div',{class:'ns-grid'});
recordFilterPanel.append(mk('h4',{text:WL('Scientific data filters','科研数据筛选','Tieteelliset tietosuodattimet','Wissenschaftliche Datenfilter','科学データフィルター','Filtres de données scientifiques')}),recordGrid);
check('recordFiltersEnabled',WL('Use additional data filters','启用附加数据筛选','Käytä lisäsuodattimia','Zusatzfilter verwenden','追加フィルターを使用','Utiliser les filtres supplémentaires'),false,recordGrid);
for(const i of [1,2]){
 const k='gate'+i,card=mk('div',{class:'ns-record-card'});
 check(k+'Enabled',WL('Use numeric filter','使用数值筛选','Numeerinen suodatin','Numerischen Filter nutzen','数値フィルター','Filtre numérique')+' '+i,false,card);
 const grid=mk('div',{class:'ns-grid'});card.append(grid);
 select(k+'Key',words('Data column','数据列'),[['','—']],'',grid);
 select(k+'Kind',words('Filter quantity','筛选物理量'),[['value',words('Value','数值')],['abs',words('Absolute value','绝对值')],['sigma',words('Standard uncertainty σ','标准不确定度 σ')]],'value',grid);
 for(const a of ['Min','Max'])num(k+a,a==='Min'?t(10):t(11),'','','','any',grid);
 recordGrid.append(card);
}
select('qualityKey',words('Quality / uncertainty column','质量标记 / 不确定度列'),[['','—']],'',recordGrid);
select('qualityFilter',words('Data availability / quality','数据有效性 / 质量'),[['all',t(12)],['available',words('Finite value','有限值')],['measured',words('Not extrapolated','非外推')],['extrapolated',words('Extrapolated value or σ','外推数值或误差')],['known_sigma',words('Known uncertainty','已知误差')],['unknown_sigma',words('Unknown uncertainty','未知误差')],['missing',words('Missing value','缺失值')]],'all',recordGrid);
select('sigmaKey',words('Maximum uncertainty column','最大误差对应列'),[['','—']],'',recordGrid);
num('sigmaMax',words('Maximum σ (column units)','最大 σ（列单位）'),'','0','','any',recordGrid);
select('stateGate',words('Record state','记录核态'),[['all',t(12)],['ground',words('Ground','基态')],['isomer',words('Explicit excited / isomer','明确激发态 / 同核异能态')],['coordinate',words('Coordinate only','仅坐标')],['other',words('Other / unspecified','其他 / 未指定')]],'all',recordGrid);
select('pairingGate',WL('3-/5-point pairing availability','三点 / 五点配对滤波可用性','3-/5-pisteen paritus','3-/5-Punkt-Paarung','3点・5点の対相関','Appariement à 3/5 points'),[['all',t(12)],['p3n','Δₙ⁽³⁾'],['p3p','Δₚ⁽³⁾'],['p5n','Δₙ⁽⁵⁾'],['p5p','Δₚ⁽⁵⁾'],['p5both','Δₙ⁽⁵⁾ + Δₚ⁽⁵⁾']],'all',recordGrid);
select('nuclearCategory',words('Nuclear category','核素类别'),[['all',t(12)],['nz','N = Z'],['nz1','|N − Z| = 1'],['nz2','|N − Z| ≤ 2'],['prich','N < Z'],['nrich','N > Z'],['magicN',words('Magic N','幻数 N')],['magicZ',words('Magic Z','幻数 Z')],['magic',words('Magic N or Z','幻数 N 或 Z')],['evenA',words('Even A','偶 A')],['oddA',words('Odd A','奇 A')],['ee',t(13)],['eo',t(14)],['oe',t(15)],['oo',t(16)]],'all',recordGrid);
const localNZCard=mk('div',{class:'ns-record-card'});check('localNZ',words('Use Studio-only N/Z/A window','启用工作台独立 N/Z/A 范围'),false,localNZCard);
const localNZGrid=mk('div',{class:'ns-grid'});for(const k of ['n','z','a'])for(const end of ['Min','Max'])num(k+end,k.toUpperCase()+' '+(end==='Min'?t(10):t(11)),'','0','','1',localNZGrid);
localNZCard.append(localNZGrid);recordGrid.append(localNZCard);

const scientificReview=mk('section',{class:'ns-record-card','data-studio-scientific-review':''});
scientificReview.append(mk('h4',{text:words('Scientific qualification (before plotting)','科学数据质量检查（绘图前）')}));
check('scienceNonExtrapolated',words('Include evaluated non-extrapolated values','包含评价非外推值'),true,scientificReview);
check('scienceExtrapolated',words('Include extrapolated values (#)','包含外推数值（#）'),true,scientificReview);
check('scienceOther',words('Include model / hypothetical / unknown evidence','包含模型 / 假设 / 未知证据'),true,scientificReview);
check('scienceMissing',words('Include missing values in source selection','源数据筛选保留缺失值'),true,scientificReview);
select('scienceSigmaFlag',words('Independent uncertainty flag','独立误差标记'),[['all','All'],['unflagged','Known, not extrapolated'],['extrapolated','Extrapolated σ (#)'],['unknown','Unknown σ']],'all',scientificReview);
select('scienceStateGate',words('Explicit nuclear-state kind','明确核态类型'),[['all','All'],['ground','Ground'],['isomer','Isomer'],['coordinate','Coordinate only'],['other','Other / unspecified']],'all',scientificReview);
select('scienceAssignmentGate',words('Independent state assignment','独立核态归属'),[['all','All'],['confirmed','Confirmed'],['questioned','Questioned'],['unspecified','Unspecified'],['withdrawn','Withdrawn']],'all',scientificReview);
select('scienceLifeGate',words('Lifetime status','寿命状态'),[['all','All'],['stable','Stable'],['finite','Finite'],['qualified','Qualified / limit'],['unknown','Unknown']],'all',scientificReview);
const scienceSummary=mk('p',{'data-science-summary':'','aria-live':'polite',class:'zg-small'});
scientificReview.append(scienceSummary,mk('small',{text:words('Choose the quality column in the additional filters. Non-extrapolated does not prove direct measurement. Availability and lifetime codes are categorical, never physical zero or infinite half-life.','在附加筛选中选择质量列；非外推不等于直接测量。可用性和寿命编码仅为类别，不代表物理零值或无限寿命。')}));
const mapGuide=mk('p',{class:'zg-small',style:'border-inline-start:3px solid #16877e;padding:.6rem;line-height:1.55'});
mapGuide.textContent=words('Choose q above or leave the field blank to use the height column. Choosing q alone does not turn on additional filters. Each cell represents N and Z. Absolute σ is the reported standard uncertainty in the units of q. Relative uncertainty is 100 σ/|q|. For q = −500 keV and σ = 2 keV this gives 0.4%. At q = 0 the percentage is undefined. Missing σ stays blank. For mass excess this percentage refers to mass excess, not atomic mass.','在上方选择质量标记对应的物理量 q，默认使用高度列。每格对应 N、Z。绝对 σ 与 q 同单位，相对值为 100 σ/|q|。例如 q = −500 keV、σ = 2 keV 时为 0.4%。q 为零时百分比无定义，缺少 σ 时留空。质量过剩的相对不确定度与原子质量的相对不确定度不同。');
const mapStyle=mk('select',{'aria-label':words('Uncertainty plot style','不确定度绘图方式')});
mapStyle.add(new Option(words('2D · colour by uncertainty','二维 · 用颜色表示不确定度'),'flat'));
mapStyle.add(new Option(words('3D · height + three projections','三维 · 柱高与三个投影'),'columns'));
const mapFeedback=mk('p',{role:'status',class:'zg-small'});
scientificReview.append(mapGuide,mapStyle,mapFeedback);
for(const [id,title,mode] of [['science-sigma',words('Absolute σ map','绝对误差图'),'sigma'],['science-relative',words('Relative σ/|q| (%) map','相对误差图'),'relative'],['science-missing',words('Missing-data map','缺失数据图'),'present'],['science-stable',words('Lifetime status map','寿命状态图'),'life'],['science-physical',words('Selected nuclear observable map','核物理量图'),'physical']]){
 button(id,title,scientificReview,async()=>{if(pendingInput())throw Error(words('Apply the edited rows first.','请先应用修改的数据。'));const key=(v('qualityKey')||v('z')).replace(/^__science:(?:sigma|relative|present):/,''),k=mode==='life'?'__science:life':mode==='physical'?key:'__science:'+key.replace(/^__science:(?:sigma|relative|present):/,'');
  const target=mode==='life'||mode==='physical'?k:'__science:'+mode+':'+key.replace(/^__science:(?:sigma|relative|present):/,'');
  const z=cols().find(c=>c.key===target),n=cols().find(c=>c.key==='N'||c.label==='N'),p=cols().find(c=>c.key==='Z'||c.label==='Z');
  if(!z||!n||!p)throw Error('Select a physical quality column and nuclear coordinates first');
  const keepXY=v('x')===n.key&&v('y')===p.key;
  set('workspaceMode','studio3d');syncWorkspaceUI();set('x',n.key);set('y',p.key);set('z',z.key);set('colour','');set('mode','heat-value');set('plane','xy');set('binMode','unit');set('equalNuclear',true);set('xscale','linear');set('yscale','linear');set('zscale','linear');set('measured',false);set('common',false);
  // Map buttons define colours for the selected observable, never reuse unrelated physical edges.
  resetColourConfig();set('palette',defaults.palette);
  const base=cols().find(c=>c.key===key.replace(/^__science:(?:sigma|relative|present):/,''));
  if(mode==='sigma'&&z.unit==='keV'&&(base?.key==='me'||/^mass excess(?:\s*\[keV\])?$/i.test(base?.label||'')||/^mass excess(?:\s*\[keV\])?$/i.test(dataset?.observableLabel||''))){set('classMethod','manual');set('classEdges','0.1, 1, 2, 5, 10, 50, 100, 200');}
  if(mode==='present'||mode==='life'){set('classMethod','manual');set('classCount',mode==='present'?2:4);set('classEdges',mode==='present'?'0.5':'0.5, 1.5, 2.5');set('classColours',mode==='present'?'#9ca3af,#15803d':'#9ca3af,#15803d,#2563eb,#d97706');}
  const bars=mapStyle.value==='columns'&&['sigma','relative','physical'].includes(mode);
  set('multi',false);set('composite',false);set('weightEnabled',false);
  for(const k of keepXY?['rangeZ']:['rangeZ','rangeX','rangeY'])set(k,false);
  for(const k of keepXY?['zmin','zmax']:['xmin','xmax','ymin','ymax','zmin','zmax'])set(k,'');
  if(bars){
    set('histBase','xy');set('histHeightScale','linear');set('mode','hist3d');set('histMetric','value');set('palette','viridis');
    set('barWidth',.86);set('zAspect',.72);enableComposite();set('sideMode','heat-value');set('sharedLegend',true);
  }
  mapFeedback.textContent=(bars?'3D · N–Z / N–A / Z–A':'2D · N–Z')+' · '+z.label+(z.unit?' ['+z.unit+']':'');
  applyColourConfig(false);syncModeControls();syncLayout();await refresh();
  if(host.dataset.studioState==='ready')goTo(plotHost);
  else mapFeedback.textContent+=' · '+words('Check the N/Z gate, source values and available uncertainties.','请检查 N/Z 范围、源数据和不确定度。');
 });
}
recordFilterPanel.append(scientificReview);
// Source coordinates are exact only for confirmed nuclear identities.
// Imported Cartesian Z, empty measurement errors and quoted zero remain distinct.
function axisSigmaStats(points,keys){
 const integer=keys.map(k=>C.integerColumn(k,col(k).label));
 let unknown=0,flagged=0;
 const axes=[0,0,0];
 for(const p of points){
  let missing=false,flag=false;
  p.ds.forEach((d,i)=>{
   if(d.s===null&&!(integer[i]&&C.validNuclearIdentity(p.row))&&d.basis!=='Exact nuclear coordinate'){axes[i]++;missing=true;}
   if(d.estimated||d.sigmaEstimated)flag=true;
  });
  if(missing)unknown++;
  if(flag)flagged++;
 }
 return {unknown,flagged,axes};
}
// Count the supplied uncertainty_model for the value in each retained source row.
// No covariance inference from the filename, flags, central value or sigma magnitude.
function valueCovariance(points,keys){
 if(!points.length||!values().startsWith('example:AME2026_derived_'))return null;
 const valueKey=keys.find(k=>col(k).label==='value');
 if(!valueKey||points[0].ds&&!points[0].ds.includes(C.field(points[0].row,valueKey)))return null;
 const counts=[0,0,0,0];
 for(const p of points)counts[covarianceGroup(C.field(p.row,valueKey)?.basis)]++;
 return covarianceSummary(counts);
}
function covarianceGroup(basis){
 if(basis==='AME2026 AMDC covariance')return 0;
 if(basis==='AME2026 AMDC covariance + independent uncovered inputs')return 1;
 return String(basis).toLowerCase()==='diagonal primitive covariance; repeated inputs combined'?2:3;
}
function massUncertaintySummary(rows){
 // Read each calculated row, including missing uncertainties and unchanged references.
 const counts=[0,0,0,0];
 for(const r of rows)counts[covarianceGroup(r.uncertainty_model)]++;
 return covarianceSummary(counts).text;
}
function covarianceSummary(counts){
 const names=['AMDC',WL('partial AMDC','部分 AMDC','osittainen AMDC','teilweise AMDC','一部 AMDC','AMDC partielle'),
  WL('diagonal','对角','diagonaalinen','diagonal','対角','diagonale'),WL('other or unknown','其他或未知','muu tai tuntematon','andere oder unbekannt','その他・不明','autre ou inconnue')];
 const used=counts.flatMap((n,i)=>n?[names[i]+' '+n]:[]);
 const title=used.length===1?names[counts.findIndex(Boolean)]:WL('mixed covariance','混合协方差','eri kovarianssit','gemischte Kovarianz','混合共分散','covariance mixte');
 return {counts,title,text:WL('Input covariance','输入协方差','Lähtötietojen kovarianssi','Eingangskovarianz','入力の共分散','Covariance des entrées')+' · '+used.join(' / ')};
}
function viewStats(canvas,prep,keys){
 const {unknown,flagged,axes}=axisSigmaStats(prep.points,keys),cov=valueCovariance(prep.points,keys);
 canvas.dataset.unknownSigmaRows=String(unknown);
 canvas.dataset.covarianceCounts=cov?JSON.stringify(cov.counts):'';
 const nested=/^__science:(sigma|relative):/.test(keys[2])&&unknown>0&&axes[2]===prep.points.length&&!axes[0]&&!axes[1];
 const info=nested?words('Uncertainty plotted directly. No error bars supplied for σ itself.','已直接绘制不确定度。未提供 σ 本身的误差棒。'):t(50)+': '+unknown+(unknown?' (X '+axes[0]+' / Y '+axes[1]+' / Z '+axes[2]+')':'');
 return info+' · '+t(51)+': '+flagged+(cov?' · '+cov.text:'');
}
function reviewScientificRows(rows,keys){
 const selected=[...new Set(keys.filter(Boolean))],q=C.scienceAudit(rows,selected);
 for(const [k,c] of Object.entries(q.columns)){
  if(!C.integerColumn(k,col(k).label))continue;
  c.exact=0;
  for(const row of rows){
   const d=C.field(row,k);
   if(d&&C.validNuclearIdentity(row)&&C.scienceSigma(d)==='unknown'){c.exact++;c.sigmaUnknown--;}
  }
 }
 host.dataset.scienceAudit=JSON.stringify(q);
 const c=Object.entries(q.columns).map(([k,a])=>col(k).label+': '+a.finite+'/'+rows.length+' finite, '+a.extrapolated+' #, '+a.sigmaUnknown+' unknown σ'+(a.exact?', '+a.exact+' '+WL('exact','精确坐标','tarkkaa','exakt','厳密','exactes'):'')).join(' · ');
 scienceSummary.textContent=q.rows+' source records · '+q.coordinateInvalid+' invalid N/Z/A · '+q.duplicateStateRows+' repeated state IDs (review; not automatically deduplicated) · '+q.states.ground+' ground · '+q.states.isomer+' isomer · '+q.assignments.questioned+' questioned · '+q.lifetime.stable+' stable · '+q.lifetime.unknown+' lifetime unknown'+(c?' · '+c:'');
}
function provenanceScene(scene,cov=null){
 const references=[...new Set((dataset?.rows||[]).map(r=>r.referenceEdition).filter(Boolean))];
 return C.scienceProvenance(scene,['Dataset: '+sourceLabel()+' | edition: '+(dataset?.edition||'not specified'),'Reference: '+(dataset?.reference||references.join(', ')||'row-level provenance in data export'),dataset?.note?'Note: '+dataset.note:'Uncertainty: Source marginal uncertainties; missing correlations are not assumed.',cov?.text||'']);
}

const recordStatus=mk('p',{'data-studio-record-filter-status':'',class:'zg-small','aria-live':'polite'});recordFilterPanel.append(recordStatus);
button('reset-record-filters',words('Reset additional filters','重置附加筛选'),recordFilterPanel,()=>{resetRecordFilters();requestRefresh();});
recordFilterPanel.append(mk('small',{text:WL('All filters intersect. Missing data are not zero. Pairing availability requires a finite named 3-/5-point observable in this source; it does not calculate a new mass stencil. The complete source table is retained.','所有筛选取交集；缺失不为零。配对可用性要求当前源存在有限的三点/五点物理量，不重新推导质量组合。完整源表保留。','Suodattimet yhdistetään; puuttuva ei ole nolla.','Alle Filter gelten gemeinsam; fehlend ist nicht null.','全条件の積集合。欠損はゼロではありません。','Intersection des filtres ; une valeur manquante n’est pas zéro.')}));content.append(recordFilterPanel);
function resetRecordFilters(){for(const [k,x] of Object.entries(recordDefaults))set(k,x);}
function recordFilterPlan(){
 if(!on('recordFiltersEnabled'))return null;
 const gates=[];for(const i of [1,2]){const k='gate'+i;if(on(k+'Enabled')){if(!v(k+'Key'))throw Error('Select a column for numeric filter '+i);gates.push(C.numericGate(v(k+'Key'),v(k+'Min'),v(k+'Max'),v(k+'Kind')));}}
 if(String(v('sigmaMax')||'').trim()){if(!v('sigmaKey'))throw Error('Select an uncertainty column');gates.push(C.numericGate(v('sigmaKey'),'',v('sigmaMax'),'sigma'));}
 let coordinates=null;if(on('localNZ')){coordinates={enabled:true};for(const a of ['n','z','a']){const [lo,hi]=C.rangeLimits(true,v(a+'Min'),v(a+'Max'));coordinates[a+'Min']=lo;coordinates[a+'Max']=hi;}}
 const pairingKeys=(C.pairingRequirements[v('pairingGate')]||[]).map(k=>C.physicalColumn(cols(),k,dataset?.pairingQuantity||dataset?.observableLabel));
 if(pairingKeys.some(k=>!k))throw Error('Selected pairing observable is unavailable in this source');
 const flags=[['scienceNonExtrapolated','nonextrapolated'],['scienceExtrapolated','extrapolated'],['scienceOther','other'],['scienceMissing','missing']].filter(([k])=>on(k)).map(([,s])=>s),sf=v('scienceSigmaFlag');
 if((flags.length!==4||sf!=='all')&&!v('qualityKey'))throw Error('Select a quality column for independent value / uncertainty flags');
 return {gates,coordinates,state:v('stateGate'),quality:v('qualityFilter'),qualityKey:v('qualityKey'),pairingKeys,nuclearCategory:v('nuclearCategory'),valueFlags:flags.length===4?null:flags,sigmaFlags:sf==='all'?null:[sf],strictState:v('scienceStateGate'),assignment:v('scienceAssignmentGate'),life:v('scienceLifeGate')};
}
function filterSourceRows(rows){
 const plan=recordFilterPlan();if(!plan){recordStatus.textContent=words('Additional filters off — all source rows retained.','附加筛选已关闭 — 保留全部源记录。');return {rows,excluded:{},total:rows.length};}
 const base=C.scientificCohort(rows,plan),sci=C.scienceSelection(base.rows,plan),q={rows:sci.rows,total:rows.length,excluded:{...base.excluded,...sci.excluded}};recordStatus.textContent=q.rows.length+' / '+rows.length+' '+words('pass additional filters','通过附加筛选')+' · '+Object.entries(q.excluded).filter(([,n])=>n).map(([k,n])=>k+': '+n).join(' · ');
 return q;
}
function populateRecordColumns(choices,previous,resetAxes){
 for(const k of ['gate1Key','gate2Key','qualityKey','sigmaKey'])opts(control[k],[['','—'],...choices],!resetAxes&&choices.some(x=>x[0]===previous[k])?previous[k]:'');
 for(const item of control.pairingGate.options){const req=C.pairingRequirements[item.value];item.disabled=!!req&&req.some(k=>!C.physicalColumn(cols(),k,dataset?.pairingQuantity||dataset?.observableLabel));}
 if(control.pairingGate.selectedOptions[0]?.disabled)set('pairingGate','all');
}
const effectiveWeightKey=()=>on('weightEnabled')?v('weight')||'':'';
const preferredColumns=columns=>{const a=columns.filter(c=>!/(?:_sigma|_uncertainty)$/i.test(c.label)&&!/^(?:sigma|uncertainty|measurement_id|source_line|record_id|state_index|source_state_index)$/i.test(c.label));return a.length?a:columns;};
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
 check('fitScreen',WL('Fit plot to window','绘图区适应窗口','Sovita kuva ikkunaan','Diagramm an Fenster anpassen','ウィンドウに合わせる','Adapter le graphique à la fenêtre'),true,style);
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
select('magicGuideStyle',WL('Magic-number line style','幻数线型','Maagisten lukujen viivatyyli','Linienstil magischer Zahlen','魔法数の線種','Style des lignes magiques'),[['solid','Solid'],['dashed','Dashed'],['double','Double']],'dashed',style);
num('magicGuideWidth',words('Magic-number line width','幻数线宽'),.75,.4,2.5,.05,style);num('magicGuideOpacity',words('Magic-number line opacity','幻数线透明度'),.70,.15,1,.05,style);
 check('magicPoints',words('Mark magic N or Z in 2D','二维幻数标记'),false,style);
 select('magicPointStyle',words('Magic point outline','幻数点轮廓'),[['outline','Same size outline'],['double','Thin double outline']],'outline',style);
 check('highlightLabel','Label highlighted nuclide',true,style);
 check('tickLabels','Axis tick numbers',true,style);
 select('axisTitlePosition',WL('Axis title position','坐标轴标题位置','Akselin otsikon sijainti','Position der Achsentitel','軸タイトルの位置','Position des titres des axes'),[['auto',WL('Automatic (original)','自动（原样）','Automaattinen','Automatisch','自動','Automatique')],['middle',WL('Middle','中间','Keskellä','Mitte','中央','Milieu')],['start',WL('Start','起点','Alku','Anfang','始点','Début')],['end',WL('End','终点','Loppu','Ende','終点','Fin')],['hidden',WL('Hide titles','隐藏标题','Piilota otsikot','Titel ausblenden','タイトル非表示','Masquer les titres')]],'auto',style);
 check('nuclideLabels','Nuclide labels in 2D (collision limited)',false,style);
 check('labelNames',WL('Show nuclide / state names in labels','显示核素 / 核态名称','Näytä nuklidin / tilan nimet','Nuklid- / Zustandsnamen anzeigen','核種・状態名を表示','Afficher les noms des nucléides / états'),true,style);
 check('labelValues',WL('Show numerical values in labels','标签显示数值','Näytä arvot','Zahlenwerte anzeigen','数値を表示','Afficher les valeurs numériques'),false,style);
 check('labelUncertainty',WL('Show uncertainty in numerical labels','数值标签显示误差','Näytä epävarmuus','Unsicherheit anzeigen','数値の不確かさを表示','Afficher les incertitudes'),true,style);
 num('labelBudget',localized('Maximum ordinary 2D labels'),24,1,80,1,style);
 check('autoLabelDensity','Automatic label density',true,style);
 check('magicN','Neutron magic numbers',true,style);check('magicZ','Proton magic numbers',true,style);
 check('referenceNZ','N=Z reference line',false,style);check('deltaGuide','Constant N−Z reference line',false,style);num('deltaNZ','N−Z',0,-200,300,1,style);
 select('chainGuide','Reference chain',[['none','—'],['Z','Z (isotopes)'],['N','N (isotones)'],['A','A (isobars)']],'none',style);num('chainNumber',localized('Chain coordinate'),50,0,350,1,style);
 style.append(mk('small',{text:localized('Labels are display-only. Exact row annotations do not replace cell aggregates; dense labels are limited and selected/highlighted records are prioritized.')}));
 const hi=input('highlightNuclide','text','',{maxlength:512});control.highlightNuclide=hi;style.append(mk('label',{class:'ns-field'},[mk('span',{text:words('Highlight nuclides (comma-separated, e.g. 78Ni, 94Ag[m])','高亮核素（逗号分隔，例如 78Ni, 94Ag[m]）')}),hi]));
 textField(style,'suppressNuclideLabels',words('Hide labels for these nuclides/states','隐藏这些核素/核态标签'),'',512);
 textField(style,'customAnnotation',words('Additional plot caption (blank removes)','附加图题文字（空白删除）'),'',120);
 check('showRowNotes',words('Show user row-label notes','显示用户行标签附注'),false,style);
 const annotationActions=mk('div',{class:'ns-bar ns-annotation-actions'});style.append(annotationActions);
 const tokens=s=>String(s||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
 function labelToken(){const r=chosenRow();if(!r)throw Error('Select one point or a single-record cell');return String(r.label)+(r.state&&r.state!=='coordinate'?'['+r.state+']':'');}
 function changeLabelList(key,op){const token=labelToken(),a=tokens(v(key)),name=token.split('[')[0];let out;if(op==='add')out=[...new Set([...a,token])];else out=a.filter(x=>x.toLowerCase()!==token.toLowerCase()&&x.toLowerCase()!==name.toLowerCase());set(key,out.slice(0,32).join(', '));scheduleRender();}
 button('highlight-selected',words('Add selected highlight','增加所选高亮'),annotationActions,()=>changeLabelList('highlightNuclide','add'));
 button('remove-highlight-selected',words('Remove selected highlight','移除所选高亮'),annotationActions,()=>changeLabelList('highlightNuclide','remove'));
 button('clear-highlights',words('Clear all highlights','清除全部高亮'),annotationActions,()=>{set('highlightNuclide','');scheduleRender();});
 button('hide-selected-label',words('Hide selected label','隐藏所选标签'),annotationActions,()=>changeLabelList('suppressNuclideLabels','add'));
 button('show-selected-label',words('Show selected label','显示所选标签'),annotationActions,()=>{changeLabelList('suppressNuclideLabels','remove');set('highlightLabel',true);set('selectedLabel',true);scheduleRender();});
 button('clear-hidden-labels',words('Restore all hidden labels','恢复所有隐藏标签'),annotationActions,()=>{set('suppressNuclideLabels','');scheduleRender();});
 button('clear-caption',words('Remove extra caption','移除附加图题'),annotationActions,()=>{set('customAnnotation','');scheduleRender();});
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
 de:['Farbbalken','3D-Wandmarkierungen','Ansichtsstil','Standardstil verwenden','Alle drei 1×1-Kernkoordinaten-Säulendiagramme'],
 ja:['カラーバー','3D壁面の重ね合わせ','表示形式','既定の形式','3つの1×1核座標ヒストグラム'],
 fr:['Barre de couleurs','Marqueurs sur la paroi 3D','Style de la vue','Utiliser le style par défaut','Les trois histogrammes nucléaires 1×1 en 3D']
})[lang]||['Colour bar','3D wall overlay markers','View style','Use default style','All three 1×1 nuclear-column histograms'];
const physicalPair={xy:'N–Z',xz:'N–A',yz:'Z–A'};
const projectionIds=['xy','xz','yz'],layerIds=['main',...projectionIds];
const compositeDefaults={histHeightScale:'axis',dragLayers:false,dragTarget:'auto',exportScreenLayout:true,sharedLegend:false,mainGeometry:true,composite:false,compositeLayout:'arranged',compositeMain:true,autoLabelDensity:true,magicN:true,magicZ:true,referenceNZ:false,deltaGuide:false,deltaNZ:0,chainGuide:'none',chainNumber:50,wallIndependent:false,wallLabels:false,...Object.fromEntries(layerIds.flatMap(q=>[['layer-dx-'+q,0],['layer-dy-'+q,0],['layer-scale-'+q,1],['layer-width-'+q,1],['layer-height-'+q,1],['layer-order-'+q,layerIds.indexOf(q)],['layer-font-'+q,1],['layer-line-'+q,1],['manual-size-'+q,false],...['x','y','z'].map(a=>['axis-caption-'+q+'-'+a,'']),['layer-opacity-'+q,1],['layer-bg-'+q,q==='main'?1:.86],['label-x-'+q,0],['label-y-'+q,0]])),...Object.fromEntries(projectionIds.flatMap(q=>[['composite-'+q,true],['wall-offset-'+q,0],['wall-opacity-'+q,.38],['wall-size-'+q,1],['wall-line-'+q,.8],['wall-shape-'+q,'circle'],['wall-outline-'+q,false],['wall-front-'+q,false],['wall-label-'+q,true],['wall-label-x-'+q,0],['wall-label-y-'+q,0],['side-marker-'+q,'inherit'],['side-size-'+q,1],['side-opacity-'+q,1]]))};
const compositeKeys=Object.keys(compositeDefaults);
function resetComposite(){for(const [k,value] of Object.entries(compositeDefaults))set(k,value);}
const compositeControls=section(localized('One figure: main plot + 2D projections'),true);
check('composite','One figure: main plot + 2D projections',false,compositeControls);
select('compositeLayout','Composite layer layout',[['arranged','Automatic arrangement'],['free','Free overlay']],'arranged',compositeControls);
check('compositeMain','Show main plot in composite',true,compositeControls);
check('dragLayers','Drag composite layers',false,compositeControls);select('dragTarget','Layer to move',[['auto','Topmost layer under pointer'],['main',localized('3D / Main')],...projectionIds.map(q=>[q,physicalPair[q]])],'auto',compositeControls);
check('sharedLegend','Share identical colour bars',false,compositeControls);check('exportScreenLayout','Match screen figure on export',true,compositeControls);check('mainGeometry','Show 3D data geometry',true,compositeControls);
compositeControls.append(mk('small',{text:localized('Use drag mode to move a layer; turn it off to rotate the 3D plot. Higher stacking order is drawn in front. Independent width/height reflow the panel without changing nuclear coordinate scales.')}));
check('wallIndependent','Independent 3D wall offsets and opacity',false,compositeControls);check('wallLabels','3D wall labels',false,compositeControls);
compositeControls.append(mk('small',{text:localized('Layer offsets are percentages of the whole figure. Free overlay uses transparent insets; automatic arrangement avoids panel overlap. 3D walls follow displayed axes; physical N–A and Z–A are independent coordinate maps.')}));
select('histHeightScale',localized('Column height scale'),[['axis','Inherit observable axis scale'],...scaleItems],'axis',style);
 compositeControls.append(mk('small',{text:localized('Captions change display only. Enter names without units; original units remain. Z caption applies to the first observable panel.')}));
 const layerCards=mk('div',{class:'ns-plane-cards'});
for(const q of layerIds){
 const card=mk('div',{class:'ns-plane-card'});card.append(mk('strong',{text:q==='main'?localized('3D / Main'):physicalPair[q]+' / '+q.toUpperCase()}));
 if(q!=='main')check('composite-'+q,localized('Include projection in composite')+' · '+physicalPair[q],true,card);
 for(const [prefix,label,min,max,step] of [['layer-dx-','Layer horizontal offset (% canvas)',-100,100,2],['layer-dy-','Layer vertical offset (% canvas)',-100,100,2],['layer-scale-','Layer scale',.25,2.5,.05],['layer-width-','Layer width factor',.5,2,.05],['layer-height-','Layer height factor',.5,2,.05],['layer-order-','Layer stacking order',0,20,1],['layer-font-','Layer font size factor',.75,2,.05],['layer-line-','Layer line width factor',.3,3,.1],['layer-opacity-','Layer content opacity',.05,1,.05],['layer-bg-','Layer background opacity',0,1,.05],['label-x-','Annotation horizontal offset (px)',-120,120,4],['label-y-','Annotation vertical offset (px)',-120,120,4]])num(prefix+q,localized(label),compositeDefaults[prefix+q],min,max,step,card);
 if(q!=='main'){num('wall-offset-'+q,localized('Wall offset (axis span)'),0,0,.25,.01,card);num('wall-opacity-'+q,localized('Wall opacity'),.38,.05,1,.05,card);num('wall-size-'+q,localized('Wall marker size factor'),1,.5,5,.1,card);num('wall-line-'+q,localized('Wall line width (px)'),.8,.2,3,.1,card);select('wall-shape-'+q,'Wall marker shape',['circle','square','triangle','diamond'].map(k=>[k,k]),'circle',card);check('wall-outline-'+q,'Wall marker contrast outline',false,card);check('wall-front-'+q,'Draw wall in foreground',false,card);check('wall-label-'+q,'Show this wall label',true,card);num('wall-label-x-'+q,localized('Wall label horizontal offset (px)'),0,-120,120,4,card);num('wall-label-y-'+q,localized('Wall label vertical offset (px)'),0,-120,120,4,card);select('side-marker-'+q,'Projection marker shape',[['inherit','Use default style'],...['circle','square','triangle','diamond'].map(k=>[k,k])],'inherit',card);num('side-size-'+q,localized('Marker size multiplier'),1,.4,2.5,.05,card);num('side-opacity-'+q,localized('Marker opacity multiplier'),1,.1,1,.05,card);}
 check('manual-size-'+q,localized('Manual point size in this view'),false,card);
 for(const a of ['x','y','z']){const k='axis-caption-'+q+'-'+a,s=input(k,'text','',{maxlength:100,placeholder:localized('Automatic caption')});control[k]=s;card.append(mk('label',{class:'ns-field'},[mk('span',{text:a.toUpperCase()+' · '+localized('Publication axis caption')}),s]));}
 layerCards.append(card);
}
compositeControls.append(layerCards);
button('reset-composite',localized('Reset composite positions'),compositeControls,()=>{for(const [k,value] of Object.entries(compositeDefaults))if(/^(layer-|label-|axis-caption-|manual-size-|wall-offset-|wall-opacity-|wall-size-|wall-line-|wall-shape-|wall-outline-|wall-front-|wall-label-|side-marker-|side-size-|side-opacity-)/.test(k))set(k,value);scheduleRender();});
function enableComposite(free=false){set('composite',true);set('compositeMain',true);set('compositeLayout',free?'free':'arranged');set('sideBasis','nuclear');set('sideMode','heat-value');set('sharedLegend',true);set('binMode','unit');set('equalNuclear',true);for(const q of projectionIds){set('composite-'+q,true);set('side-'+q,false);set('side-mode-'+q,'inherit');}if(v('mode').startsWith('heat-')||v('mode')==='hist1d')set('mode','scatter');set('plane','3d');set('exportView','main');scheduleRender();}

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
 const colourControls=section(WL('Colour mapping','色标映射','Värikartta','Farbskala','色分け','Échelle de couleurs'));
 const colourDefaults={classMethod:'equal',classCount:'9',classRoundOut:true,classEdges:'',classMin:'',classMax:'',classBoundary:'upper',classColours:'',colourStatistic:'single'};
 let appliedColour={...colourDefaults};
 select('classMethod',words('Colour classes','色标分级'),[['continuous','Continuous'],['equal','Equal intervals'],['quantile','Quantiles'],['manual','Manual boundaries'],['zero','Symmetric about zero']],colourDefaults.classMethod,colourControls);
 check('classRoundOut',words('Round range outward','范围向外取整'),true,colourControls);
 num('classCount',words('Number of classes','分级数'),9,2,20,1,colourControls);
 textField(colourControls,'classEdges',words('Class boundaries in physical units','物理单位分级边界'),'',250);
 textField(colourControls,'classMin',words('Colour minimum (blank = auto)','色标最小值（空白=自动）'),'',32);
 textField(colourControls,'classMax',words('Colour maximum (blank = auto)','色标最大值（空白=自动）'),'',32);
 select('classBoundary',words('Boundary inclusion','边界归属'),[['upper','Upper bound included'],['lower','Lower bound included']],'upper',colourControls);
 textField(colourControls,'classColours',words('Manual class colours (#RRGGBB; blank = palette)','自定义分级颜色（空白=配色方案）'),'',200);
 select('colourStatistic',words('Independent binned colour','独立分箱颜色'),[['single','Single record only'],['mean','Mean of finite colour values']],'single',colourControls);
 function colourOptions(config=appliedColour){const continuous=config.classMethod==='continuous';const q={roundOut:config.classRoundOut===true,method:config.classMethod,count:config.classCount,edges:config.classEdges,lo:continuous?config.classMin:'',hi:continuous?config.classMax:'',boundary:config.classBoundary,...(config.classMethod==='manual'&&config.classColours.trim()?{colours:config.classColours.trim().split(/[ ,;]+/)}:{})};return continuous&&!q.roundOut&&!q.lo&&!q.hi?null:q;}
 function syncColourMode(){control.classRoundOut.disabled=v('classMethod')==='manual'||(v('classMethod')==='continuous'&&!!(v('classMin').trim()||v('classMax').trim()));const continuous=v('classMethod')==='continuous';for(const k of ['classMin','classMax'])control[k].disabled=!continuous;for(const k of ['classCount','classEdges','classBoundary','classColours'])control[k].disabled=continuous||(['classEdges','classColours'].includes(k)&&v('classMethod')!=='manual')||(k==='classCount'&&v('classMethod')==='manual');}
 function applyColourConfig(redraw=true){const next=Object.fromEntries(Object.keys(colourDefaults).map(k=>[k,k==='classRoundOut'?on(k):v(k)]));const q=colourOptions(next);if(q)C.colourMapping([0,1],q);appliedColour=next;syncColourMode();if(redraw)scheduleRender();}
 function resetColourConfig(){for(const [k,x] of Object.entries(colourDefaults))set(k,x);appliedColour={...colourDefaults};syncColourMode();}
 for(const key of ['classMin','classMax'])control[key].addEventListener('input',syncColourMode);
 control.classRoundOut.addEventListener('change',()=>{appliedColour={...appliedColour,classRoundOut:on('classRoundOut')};scheduleRender();});
 control.classMethod.addEventListener('change',syncColourMode);syncColourMode();
 colourControls.append(mk('small',{text:words('Choose continuous colour with optional manual limits, OR discrete classes. Auto limits round outward. Uncheck for data min and max. Manual bounds take priority. Apply to update the plot.','选择连续色标（可设范围）或离散分级；默认向外取整，取消后采用实际最小值和最大值。手动边界优先。点击应用更新图形。')}));
 // Recompute the limits from each plot. Preserve the palette and bin statistic.
 for(const [method,label] of [
   ['continuous',WL('Auto · full range','自动 · 全范围','Automaattinen · koko alue','Automatisch · gesamter Bereich','自動 · 全範囲','Auto · étendue complète')],
   ['zero',WL('Auto · centred on zero','自动 · 以零为中心','Automaattinen · nollakeskinen','Automatisch · um null','自動 · ゼロ中心','Auto · centrée sur zéro')],
   ['quantile',WL('Auto · quantiles','自动 · 分位数','Automaattinen · kvantiilit','Automatisch · Quantile','自動 · 分位点','Auto · quantiles')]
 ])button('auto-scale-'+method,label,colourControls,()=>{
   set('classMethod',method);set('classMin','');set('classMax','');
   set('classRoundOut',method==='continuous');set('classCount',9);applyColourConfig();
 });
 button('apply-colour-map',words('Apply colour mapping','应用色标映射'),colourControls,()=>applyColourConfig());
 button('reset-colour-map',words('Reset colour mapping','重置色标'),colourControls,()=>{resetColourConfig();scheduleRender();});
 button('copy-chart-colour',WL('Copy chart colour definition','复制核素图色标定义','Kopioi nuklidikartan värit','Farbdefinition der Nuklidkarte kopieren','核図表の色定義をコピー','Copier les couleurs de la carte'),colourControls,()=>{
  const q=root.zgStudioChartColour?.();if(!q||values()!=='ame')throw Error('Select a supported scalar chart quantity and the AME Studio source first.');
  const d=cols().find(c=>c.key===q.key);if(!d||d.unit!==q.unit)throw Error('Incompatible chart and Studio units');
  resetColourConfig();set('classMin',q.lo);set('classMax',q.hi);set('palette',q.palette);set('classMethod',q.edges.length?'manual':'continuous');if(q.edges.length){set('classMethod','manual');set('classEdges',q.edges.join(', '));set('classBoundary',q.boundary);set('classColours',q.colours.join(', '));}
  set('colour',q.key);applyColourConfig(false);requestRefresh();
 });
 for(const [k,l,z,initial] of [['symbolLegend','Show scientific symbol legend in figure','图中显示科研符号图例',false],['legendFlags','Extrapolation symbols','外推符号',true],['legendErrors','Error bar legend','误差棒图例',true],['legendHighlights','Highlight legend','高亮图例',true],['legendOverlays','Overlay and magic-number legend','叠加层与幻数图例',true],['legendWalls','Projection legend','投影图例',true],['legendMissing','Missing colour legend','缺失颜色图例',true],['legendQuantity','Quantity and unit legend','物理量与单位图例',false]])check(k,k==='legendMissing'?WL('Missing colour legend','缺失颜色图例','Puuttuvan värin selite','Legende fehlender Farbwerte','欠損色の凡例','Légende des couleurs manquantes'):k==='legendQuantity'?WL('Quantity and unit legend','物理量与单位图例','Suureen ja yksikön selite','Legende für Größe und Einheit','物理量と単位の凡例','Légende des grandeurs et unités'):words(l,z),initial,colourControls);
 colourControls.append(mk('small',{text:words('Colour uses its own physical units. With no explicit colour column, bins use their height or cell statistic. Explicit colours use one record per bin, or the selected finite-value mean. Undefined colours are grey. 1D count histograms retain count colours.','颜色使用独立物理单位。未选择颜色列时使用柱高或分箱统计量；选择颜色列后使用单条记录或有限值均值。未定义颜色为灰色。一维计数直方图保留计数配色。')}));

select('marker',t(61),['circle','square','triangle','diamond'].map(k=>[k,k]),defaults.marker,style);
const groupingChoices=[['Z','Z (isotopes)'],['N','N (isotones)'],['A','A (isobars)'],['N-Z','N−Z (neutron excess)'],['dataset','Dataset (no automatic links)'],['state','State (no automatic links)'],['none','None']];
 const lineChoices=[['inherit','Use plot style / Connect checkbox'],['none','No lines'],['all','All nuclear groups'],['selected','Selected nuclear groups']];
 select('group',words('Connect chains by','按核素链连接'),groupingChoices,'Z',style);
 select('projectionLineMode',words('Nuclear chain lines','核素链连线'),lineChoices,'inherit',style);
 textField(style,'projectionSelectedGroups',words('Selected group values (comma separated)','选定组数值（逗号分隔）'),'',250);
 check('projectionGroupColour',words('Colour connecting lines by group (markers retain scalar colours)','按组着色连线（点保持物理量色标）'),false,style);
 check('projectionGroupErrors',words('Restrict enabled error bars to selected groups','已启用误差棒仅限选定组'),false,style);
 let projectionLegendSignature='';
 const projectionGroupLegend=mk('div',{'data-projection-group-legend':'',class:'ns-view-toolbar'});style.append(projectionGroupLegend);
 const projectionGroupKeys=['projectionLineMode','projectionSelectedGroups','projectionGroupColour','projectionGroupErrors'];
 for(const q of projectionIds){
  const sec=mk('fieldset');sec.append(mk('legend',{text:q.toUpperCase()+' · '+words('Projection chain and scales','投影连线与刻度')}));projectionControls.append(sec);
  select('projectionWallGroup-'+q,words('3D wall group','三维壁面分组'),[['inherit','Inherit'],...groupingChoices],'inherit',sec);
  select('projectionWallLines-'+q,words('3D wall lines','三维壁面连线'),[['inherit','Inherit'],...lineChoices.slice(1)],'inherit',sec);
  select('projectionSideGroup-'+q,words('2D group','二维分组'),[['inherit','Inherit'],...groupingChoices],'inherit',sec);
  select('projectionSideLines-'+q,words('2D lines','二维连线'),[['inherit','Inherit'],...lineChoices.slice(1)],'inherit',sec);
  for(const a of ['x','y','z'])select('projectionScale-'+q+'-'+a,a.toUpperCase()+' '+words('scale (separate view only)','刻度（独立图）'),[['inherit','Inherit'],['linear','Linear'],['log','Log10 (positive only)'],['symlog','Signed log']],'inherit',sec);
  projectionGroupKeys.push(...['WallGroup','WallLines','SideGroup','SideLines'].map(k=>'projection'+k+'-'+q),...['x','y','z'].map(a=>'projectionScale-'+q+'-'+a));
 }
 projectionControls.append(mk('small',{text:words('Separate projections rescale the main filtered cohort; points excluded by the main plot are not recovered. N, Z and A remain linear in separate views. 3D walls share the parent scale. Selected group values are shared across views and interpreted using each view’s group variable. Zero and negative values are never replaced for log axes.','独立投影在主图筛选后的数据上重新变换；主图已排除的数据不会恢复。独立图的 N、Z、A 保持线性；三维壁面共享主图刻度。选定组数值在各视图共享，按该视图的分组变量解释。对数轴不会替换零或负数。')}));
 function groupOptions(view,mode){
  const group=view==='main'||v('projectionSideGroup-'+view)==='inherit'?v('group'):v('projectionSideGroup-'+view);
  const local=view==='main'?'inherit':v('projectionSideLines-'+view),global=v('projectionLineMode');
  const lineMode=local!=='inherit'?local:global!=='inherit'?global:(mode==='lines'||on('connect')?'all':'none');
  return {group,lineMode,selectedGroups:v('projectionSelectedGroups'),groupColour:on('projectionGroupColour'),groupErrors:on('projectionGroupErrors'),wallGroup:Object.fromEntries(projectionIds.map(q=>[q,v('projectionWallGroup-'+q)])),wallConnect:Object.fromEntries(projectionIds.map(q=>[q,v('projectionWallLines-'+q)]))};
 }
 function updateProjectionGroups(){
  const p=prepared[active]?.prep;if(!p)return;
  const group=v('group'),selected=new Set(v('projectionSelectedGroups').split(/[ ,;]+/).filter(Boolean));
  const groups=[...new Set(p.points.map(p=>C.projectionGroup(p,group)).filter(x=>x!==null))].sort((a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b)));
  const signature=JSON.stringify([group,groups,[...selected],on('projectionGroupColour')]);if(signature===projectionLegendSignature)return;projectionLegendSignature=signature;
  projectionGroupLegend.replaceChildren();
  if(!['Z','N','A','N-Z'].includes(group))return;
  for(const g of groups.slice(0,160)){const k=String(g),b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost',text:group+'='+k,'aria-pressed':String(selected.has(k))});
   b.onclick=()=>{const set0=new Set(v('projectionSelectedGroups').split(/[ ,;]+/).filter(Boolean));if(set0.has(k))set0.delete(k);else set0.add(k);set('projectionSelectedGroups',[...set0].join(', '));set('projectionLineMode','selected');scheduleRender();};projectionGroupLegend.append(b);}
  if(groups.length>160)projectionGroupLegend.append(mk('small',{text:words('Additional groups can be entered by value.','其他组可直接输入数值。')}));
 }
 for(const k of projectionGroupKeys)control[k].addEventListener('change',scheduleRender);
select('errorMode',t(63),[['none','Off'],['selected','Selected point'],['z','Z only'],['xyz','X / Y / Z']],'selected',style);
num('bins',t(33),24,2,80,1,style);num('size',t(30),defaults.size,1,14,.2,style);num('opacity',t(29),defaults.opacity,.1,1,.05,style);num('line',t(31),defaults.line,.3,5,.1,style);num('font',t(32),12,9,24,1,style);
num('renderLimit',words('Max displayed points (exports retain all)','最大显示点数（导出保留全部）'),12000,100,50000,100,style);
check('legend',words('Show main colour bar','显示主图色标'),true,style);check('selectedLabel',words('Selected-point label','选中点标签'),true,style);check('points',t(24),true,style);check('grid',t(25),true,style);check('axes',t(26),true,style);check('connect',t(27),false,style);check('gaps',t(28),false,style);check('dark',t(62),false,style);
select('template',t(44),[['custom','Custom'],['single','APS-style single · 86 mm'],['double','APS-style double · 172 mm'],['nature-single','Nature-style single · 89 mm'],['nature-double','Nature-style double · 183 mm'],['presentation','Presentation · 16:9'],['poster','Poster']],'custom',style);
num('width',words('Figure export width (px)','导出图宽度（像素）'),2400,600,6000,100,style);
num('ratio',words('Figure width / height','图宽／高'),1.7,.8,3,.1,style);
check('showSigma',t(42),true,style);select('notation',t(43),[['plusminus','±'],['parentheses','( )']],'parentheses',style);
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
if(shellExplorerPanel)button('shell-return-3d','Return to Shell explorer',shortcutBar,returnToShellExplorer);
const keyboard=mk('input',{type:'text',inputmode:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false','data-studio':'shortcut-input','aria-label':words('Studio letter shortcuts','工作台字母快捷键'),placeholder:words('Type r, x, y, z, v, e, m, +, −','输入 r、x、y、z、v、e、m、+、−')});
keyboard.hidden=true;
const keyHelp=mk('span',{class:'zg-small',role:'status','aria-live':'polite'});
const foldKeys=root.zgFoldShortcuts?.(shortcutBar,keyboard);
const showKeyboard=()=>{foldKeys?.(false);keyboard.hidden=false;keyboard.focus();};
button('keyboard',words('Keyboard shortcuts','键盘快捷键'),shortcutBar,showKeyboard);
for(const [id,title,key] of [['left','←','ArrowLeft'],['right','→','ArrowRight'],['up','↑','ArrowUp'],['down','↓','ArrowDown'],['plus','+','+'],['minus','−','-'],['home',words('Fit','复位'),'r'],['xy','XY','x'],['xz','XZ','y'],['yz','YZ','z'],['3d','3D','v'],['bar',words('Colour bar','色标'),'b']])button('key-'+id,title,shortcutBar,()=>studioKey(key));
button('keyboard-close',words('Close keyboard','关闭键盘'),shortcutBar,()=>{keyboard.blur();keyboard.hidden=true;});
shortcutBar.append(keyboard,keyHelp);
shortcutBar.append(mk('small',{class:'zg-small',text:words('Touch: drag to rotate, use arrows/zoom buttons, or double tap a plot for the letter-input field. r fit · x/y/z projections · v 3D · e errors · m markers.','触屏：拖动旋转，或使用箭头及缩放按钮；双击图形打开字母输入。r 复位；x/y/z 投影；v 三维；e 误差棒；m 标记。')}));
const plotHost=mk('div',{class:'ns-panels','data-studio-panels':''});content.append(plotHost);
const detail=mk('div',{class:'ns-detail','data-studio-detail':'','aria-live':'polite'});content.append(detail);
const detailBar=mk('div',{class:'ns-bar','data-studio-detail-bar':''});content.append(detailBar);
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
const settingsFile=mk('input',{type:'file',accept:'.txt,.tsv','data-studio':'settings-file','aria-label':t(47)});exportBar.append(settingsFile);
button('load-settings',t(47),exportBar,()=>settingsFile.click());
let settingsReadEpoch=0;
settingsFile.onchange=async()=>{const f=settingsFile.files?.[0];if(!f)return;const epoch=++settingsReadEpoch,before=seq;clearActionError();
 try{if(f.size>16000000)throw Error('Settings file too large');const text=W.decodeInputText(new Uint8Array(await f.arrayBuffer()));
  if(epoch!==settingsReadEpoch||seq!==before)return;
  await restoreSettings(text,()=>epoch===settingsReadEpoch);
 }catch(e){if(epoch===settingsReadEpoch)actionError(e);}finally{if(epoch===settingsReadEpoch)settingsFile.value='';}
};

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
 for(const k of ['source','scientificExample','examplePreset','x','y','z','colour','mode','plane','histMetric','histHeightScale','binMode','legend','axisTitlePosition','tickLabels','nuclideLabels','labelNames','labelValues','labelUncertainty','composite','sharedLegend','mainGeometry'])moveField(k,quickGrid);

 // Main-plot axes, distinct from physical N–Z side projections and custom captions.
 // Read the prepared panel (the active panel can have its own Z) and reuse its
 // exclusion audit. This preview never changes a setting or scans the data again.
 const axisGuide=mk('div',{class:'ns-mode-hint','data-studio-axis-map':'',role:'status','aria-live':'polite','aria-atomic':'true'});
 axisGuide.style.cssText='grid-column:1/-1;min-width:0;margin:.15rem 0;padding:.3rem .6rem;border-inline-start:3px solid var(--zg-accent,currentColor);overflow-wrap:anywhere';
 const axisHeading=mk('strong',{'data-axis-title':''}),axisMapping=mk('div',{'data-axis-columns':''}),axisAdvice=mk('div',{'data-axis-advice':''});
 axisGuide.append(axisHeading,axisMapping,axisAdvice);
 control.plane.closest('label').after(axisGuide);

 function syncAxisGuide(loaded,points){
  const show=(why,title,columns,note)=>{
   if(axisGuide.dataset.reason!==why)axisGuide.dataset.reason=why;
   // Do not announce a repeated message on rotation, pan or keystrokes.
   for(const [el,text] of [[axisHeading,title],[axisMapping,columns],[axisAdvice,note]])if(el.textContent!==text)el.textContent=text;
  };
  if(!loaded)return show(loading?'loading':'source','','',loading?DH.loading:progressText.choose);
  const chain=chainActive(),xy=chain&&v('chainType')==='xy';
  const panel=dirty?null:prepared[active],prep=chain?chainData:panel?.prep;
  const keys=chain?[v(xy?'chainXColumn':'chainCoordinate'),v('chainQuantity')]:panel?.keys||selections();
  const choice=k=>control[k].selectedOptions[0]?.textContent||'—';
  const names=keys.map((k,i)=>chain&&!xy&&!i?choice('chainCoordinate'):k?label(k):'—');
  const axes='XYZ',parts=names.map((name,i)=>axes[i]+' = '+localized(name));
  const mode=chain?'chain1d':v('mode'),heat=mode.startsWith('heat-'),bars=mode==='hist3d',hist=mode==='hist1d';
  const plane=bars?v('histBase'):heat&&v('plane')==='3d'?'xy':v('plane');
  const metric=bars?v('histMetric'):heat?mode.slice(5).replace(/^weighted$/,'weightedMean'):'';
  const colour=WL('Colour','颜色','Väri','Farbe','色','Couleur');
  let title=chain?choice('chainType'):localized('Main plot')+' · '+choice('mode');
  if(!chain&&!dirty&&prepared.length>1)title+=' · '+t(65)+' '+(active+1);
  if(hist)title+=' · '+axes[Number(v('histAxis'))]+' → '+localized('Count');
  else if(!chain){
   title+=' · '+plane.toUpperCase();
   if(bars||heat){
    const third=[0,1,2].find(i=>!R.planeAxes(plane).includes(i));
    const statistic=localized(C.histogramMetrics[metric])+(metric==='count'?'':'('+axes[third]+')');
    if(bars)parts.push(WL('Height','柱高','Korkeus','Höhe','高さ','Hauteur')+' = '+statistic);
    const binColour=appliedColour.colourStatistic==='mean'?localized('Mean'):localized('Single cell value');
    parts.push(colour+' = '+(v('colour')?binColour+'('+label(v('colour'))+')':statistic));
    if(metric==='weightedMean')parts.push('w = '+(effectiveWeightKey()?label(effectiveWeightKey()):'1'));
   }else parts.push(colour+' = '+(v('colour')?label(v('colour')):names[2]));
  }else if(v('chainColour'))parts.push(colour+' = '+label(v('chainColour')));
  const advise=(reason,note)=>show(reason,title,parts.join(' · '),note);
  if(dirty||host.dataset.studioError||keys.some(k=>!k))return advise('check',WL('Check the axes, ranges and error message before plotting.','请检查坐标轴、范围及错误提示后再绘图。','Tarkista akselit, rajat ja virheilmoitus.','Achsen, Bereiche und Fehlermeldung prüfen.','軸、範囲、エラー表示を確認してください。','Vérifiez les axes, les limites et le message d’erreur.'));
  if(!points){
   const e=prep?.excluded||{};
   if(e.cohort)return advise('cohort',WL('No rows in common. Check the other panels or turn off the shared selection.','各面板无共同行。请检查其他面板或关闭共同筛选。','Ei yhteisiä rivejä. Tarkista muut paneelit tai poista yhteinen valinta.','Keine gemeinsamen Zeilen. Andere Felder prüfen oder gemeinsame Auswahl aufheben.','共通行がありません。他のパネルを確認するか共通選択を解除してください。','Aucune ligne commune. Vérifiez les autres panneaux ou désactivez la sélection commune.'));
   if(e.log)return advise('log',WL('Log axes require positive values. Try a linear scale.','对数轴只接受正值。请尝试线性刻度。','Logaritmi vaatii positiiviset arvot. Kokeile lineaarista asteikkoa.','Logarithmische Achsen erfordern positive Werte. Lineare Skala versuchen.','対数軸には正値が必要です。線形目盛を試してください。','Les axes logarithmiques exigent des valeurs positives. Essayez une échelle linéaire.'));
   if(e.range)return advise('range',WL('Widen the selected ranges or switch them back to automatic.','请扩大坐标范围或改回自动范围。','Laajenna rajoja tai valitse automaattiset rajat.','Bereiche erweitern oder automatische Grenzen wählen.','範囲を広げるか自動設定に戻してください。','Élargissez les limites ou rétablissez les plages automatiques.'));
   if(e.missing){
    const missing=(prep.logAudit||[]).filter(a=>a.missing).map(a=>axes[a.axis]+' × '+a.missing);
    return advise('missing',WL('Choose columns with values in the same rows. Missing entries','请选择在同一行均有值的列。缺失项','Valitse sarakkeet, joissa on arvot samoilla riveillä. Puuttuvat arvot','Spalten mit Werten in denselben Zeilen wählen. Fehlende Werte','同じ行に値がある列を選んでください。欠損値','Choisissez des colonnes renseignées sur les mêmes lignes. Valeurs manquantes')+' · '+(missing.join(', ')||e.missing));
   }
   if(e.coordinateGate||e.sharedCoordinateGate)return advise('gate',WL('Check the shared N/Z limits in the data workspace.','请在数据工作区检查共享的 N/Z 范围。','Tarkista yhteiset N/Z-rajat aineiston asetuksista.','Gemeinsame N/Z-Grenzen im Datenbereich prüfen.','データ画面で共通の N/Z 範囲を確認してください。','Vérifiez les limites N/Z communes dans les données.'));
   return advise('filters',WL('Review the selected data and filters.','请检查所选数据及筛选条件。','Tarkista aineisto ja suodattimet.','Daten und Filter prüfen.','選択データとフィルターを確認してください。','Vérifiez les données et les filtres choisis.'));
  }
  if(chain)return advise('chain',WL('Use X–Y for two columns or select a nuclear chain. No third column is required.','双列数据选 X–Y，也可选择核素链。无需第三列。','Valitse kahdelle sarakkeelle X–Y tai valitse ydinketju. Kolmatta saraketta ei tarvita.','Für zwei Spalten X–Y oder eine Nuklidkette wählen. Eine dritte Spalte entfällt.','2 列には X–Y または核種系列を選択します。3 列目は不要です。','Choisissez X–Y pour deux colonnes ou une chaîne de noyaux. La troisième colonne est facultative.'));
  if(hist||metric==='count')return advise('count',WL('Counts include only filtered rows with all three axis values.','仅统计通过筛选且三个轴值均有效的行。','Vain suodatetut rivit, joilla on kaikki kolme arvoa, lasketaan.','Gezählt werden gefilterte Zeilen mit allen drei Achsenwerten.','絞り込み後に 3 軸の値が揃った行だけを数えます。','Seules les lignes filtrées avec les trois valeurs d’axe sont comptées.'));
  if(new Set(keys).size<3)return advise('repeated',WL('A column is repeated. For two variables use X–Y in the 1D workspace.','所选列有重复。双变量可在一维工作区使用 X–Y。','Sama sarake esiintyy kahdesti. Valitse kahdelle muuttujalle 1D-tilan X–Y.','Spalte mehrfach gewählt. Für zwei Variablen X–Y im 1D-Bereich nutzen.','同じ列が重複しています。2 変数には 1D の X–Y を使用してください。','Une colonne est répétée. Pour deux variables, utilisez X–Y en mode 1D.'));
  if(heat&&v('colour'))return advise('colour',WL('The independent colour replaces the map statistic. Clear the colour column to show that statistic.','独立颜色取代热图统计量。清除颜色列即可显示该统计量。','Erillinen väri korvaa kartan tunnusluvun. Poista värisarake nähdäksesi tunnusluvun.','Eigene Farbe ersetzt die Kartenstatistik. Farbspalte abwählen, um die Statistik zu sehen.','独立した色が統計値の代わりに表示されます。色の列を解除すると統計値に戻ります。','La couleur indépendante remplace la statistique de la carte. Désélectionnez la colonne de couleur pour afficher la statistique.'));
  if(metric==='value')return advise('single',WL('Use one row per cell. Inspect duplicates with a count map.','每格使用一行。用计数热图检查重复项。','Käytä yhtä riviä solua kohti. Tarkista toistot lukumääräkartasta.','Eine Zeile pro Zelle. Mehrfachwerte mit der Häufigkeitskarte prüfen.','1 セルにつき 1 行です。件数マップで重複を確認してください。','Utilisez une ligne par case. Repérez les doublons avec la carte des effectifs.'));
  if(bars||heat)return advise('bins',WL('Each bin combines rows. Use scatter to inspect individual records.','每个分箱汇总多行。查看单条记录请用散点图。','Luokat kokoavat rivejä. Katso yksittäiset rivit pistekuvaajasta.','Klassen fassen Zeilen zusammen. Einzelwerte im Punktdiagramm prüfen.','ビンごとに集計します。各行は散布図で確認できます。','Chaque classe regroupe des lignes. Utilisez un nuage de points pour voir chaque ligne.'));
  if(mode==='surface'||mode==='wireframe')return advise('grid',WL('Use 3D for complete N–Z grid cells. Scatter also shows isolated points.','三维曲面需完整的 N–Z 网格单元。散点图也可显示孤立点。','Käytä 3D:tä täydellisille N–Z-ruuduille. Pistekuvaaja näyttää myös erilliset pisteet.','3D für vollständige N–Z-Zellen nutzen. Das Punktdiagramm zeigt auch isolierte Punkte.','3D 曲面には完全な N–Z 格子セルが必要です。散布図で孤立点も確認できます。','Utilisez la 3D pour les mailles N–Z complètes. Le nuage de points montre aussi les points isolés.'));
  return advise('records',WL('Inspect individual rows here. Select 3D columns to enable height settings.','此处可查看单行记录。选择三维柱图即可启用柱高设置。','Tarkastele yksittäisiä rivejä. Korkeusasetukset avautuvat 3D-pylväillä.','Einzelne Zeilen prüfen. 3D-Säulen aktivieren die Höheneinstellungen.','個別の行を確認できます。高さを設定するには 3D 棒グラフを選択してください。','Examinez chaque ligne. Choisissez les colonnes 3D pour régler la hauteur.'));
 }

 // Visible optional axis ranges: each has its own persistent switch.
 const rangeText=WL('Manual data ranges · unchecked = automatic','手动数据范围 · 未勾选＝自动','Manuaaliset rajat · valitsematon = automaattinen','Manuelle Datenbereiche · ohne Haken = automatisch','手動データ範囲・未選択＝自動','Plages manuelles · décoché = automatique');
 const rangeHint=WL('Enter a limit to enable that axis. Uncheck to use the automatic data range; entered limits are retained. Blank endpoint = unbounded. Values are in the selected column’s units.','输入边界自动启用该轴；取消勾选恢复自动，保留输入值。空边界不限，使用所选列的单位。','Rajan syöttö aktivoi akselin. Poista valinta automaattiseen alueeseen. Tyhjä raja on avoin.','Grenze eingeben aktiviert die Achse. Ohne Haken automatisch; leere Grenze ist offen.','境界入力で有効、チェック解除で自動。空欄は制限なし。','Entrer une limite active l’axe ; décocher pour revenir à l’automatique. Borne vide = libre.');
 const rangeToggle=a=>WL('Use '+a+' range','使用 '+a+' 范围','Käytä '+a+'-rajaa',a+'-Bereich verwenden',a+' 範囲を使う','Utiliser la plage '+a);
 const rangeArea=mk('section',{class:'ns-range-area','data-studio-axis-ranges':''});rangeArea.append(mk('h4',{text:rangeText}),mk('p',{class:'zg-small',text:rangeHint}));const rangeGrid=mk('div',{class:'ns-range-grid'});rangeArea.append(rangeGrid);quick.append(rangeArea);
 function makeRangeCard(parent,flag,axis){const card=mk('div',{class:'ns-range-card','data-range-card':flag});check(flag,rangeToggle(axis),false,card);const pair=mk('div',{class:'ns-range-pair'});for(const k of C.axisRangeGroups[flag])moveField(k,pair);card.append(pair);parent.append(card);return card;}
 for(const a of ['X','Y','Z'])makeRangeCard(rangeGrid,'range'+a,a);
 const weightQuick=mk('section',{class:'ns-range-area','data-studio-weight-controls':''});weightQuick.append(mk('h4',{text:WL('Weights','权重','Painot','Gewichte','重み','Poids')}));const weightGrid=mk('div',{class:'ns-grid'});for(const k of ['weightEnabled','weight'])moveField(k,weightGrid);const weightStatus=mk('p',{class:'zg-small','data-studio-weight-status':'','aria-live':'polite'});weightQuick.append(weightGrid,weightStatus);quick.append(weightQuick,recordFilterPanel);
 const quickActions=mk('div',{class:'ns-quick-actions'});quick.append(quickActions);
 for(const k of ['apply-example-preset','reapply-scientific','refresh','reset-view','reset-filters','save-settings','load-settings'])moveAction(k,quickActions);
 moveField('dragLayers',quickGrid);moveField('dragTarget',quickGrid);
 const compositeQuick=mk('div',{class:'ns-grid','data-studio-composite-quick':''});quick.append(compositeQuick);compositeQuick.hidden=true;compositeQuick.style.display='none';
 for(const k of ['compositeMain','compositeLayout'])moveField(k,compositeQuick);
 button('edit-composite',localized('Composite layer layout'),compositeQuick,()=>{const d=compositeControls.parentElement;d.open=true;d.closest('[data-studio-advanced]').open=true;d.scrollIntoView({block:'nearest'});});
 button('enlarge-plot',localized('Enlarge plot area'),quickActions,()=>{set('fitScreen',false);set('plotHeight',Math.min(1200,Math.max(740,Math.round(window.innerHeight*.84),cap('plotHeight',560,340,1200))));set('sideHeight',Math.min(1200,Math.max(600,cap('sideHeight',480,340,1200))));set('sideLayout','wide');scheduleRender();});
 quick.append(scientificNote,guidePanel);
 quickActions.append(mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-action':'open-input-editor',text:words('Input data / edit / save','输入数据 / 编辑 / 保存')}));quickActions.lastElementChild.onclick=()=>openEditor();
 button('quick-copy-all',words('Copy all source columns to editor','复制全部源列到编辑区'),quickActions,copyAllInput);
 button('open-mass-editor',words('New masses / AME comparison','新质量 / AME 比较'),quickActions,()=>{massEditor.parentElement.open=true;massRowEditor.open=true;goTo(massEditor);});
 button('save-portable-session',WL('Save portable session TXT','保存可移植会话 TXT','Tallenna siirrettävä istunto','Portierbare Sitzung speichern','再現用セッションを保存','Enregistrer la session portable'),quickActions,()=>saveSettings(true));
 const modeHint=mk('p',{class:'ns-mode-hint','data-studio-mode-hint':'','aria-live':'polite'});quick.append(modeHint);
 // Step-by-step guide: each button presses the Studio control that already does the job, so there is one code path per action.
 const steps=mk('details',{class:'ns-inline-help ns-steps','data-studio-steps':''});steps.open=false;
 steps.append(mk('summary',{text:WL('❓ How to save your work, edit it and open it again','❓ 如何保存、修改并重新打开你的工作','❓ Näin tallennat, muokkaat ja avaat työn uudelleen','❓ So speichern, bearbeiten und öffnen Sie Ihre Arbeit erneut','❓ 作業の保存・編集・再表示の方法','❓ Enregistrer, modifier et rouvrir votre travail')}));
 const stepList=mk('ol');steps.append(stepList);
 const press=name=>root.querySelector('[data-studio-action="'+name+'"]')?.click();
 const show=el=>{if(!el)return;for(let d=el.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;el.scrollIntoView({block:'center'});el.focus?.({preventScroll:true});};
 const step=(title,hint,actions)=>{const li=mk('li');li.append(mk('strong',{text:title}),mk('p',{class:'zg-small',text:hint}));const bar=mk('div',{class:'ns-bar'});for(const [name,label,fn] of actions){const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-step':name,text:label});b.onclick=fn;bar.append(b);}li.append(bar);stepList.append(li);};
 step(WL('Load an example or your file','载入示例或自己的文件','Lataa esimerkki tai oma tiedosto','Beispiel oder eigene Datei laden','例または自分のファイルを読込','Charger un exemple ou votre fichier'),
  WL('Choose a figure or scientific example and load it, or open a CSV, TXT or XLSX file. Wait for “Ready”.','选择图形示例或科学示例并载入，或打开 CSV、TXT、XLSX 文件。等待显示就绪。','Valitse esimerkki ja lataa se, tai avaa CSV-, TXT- tai XLSX-tiedosto. Odota valmistumista.','Beispiel wählen und laden, oder eine CSV-, TXT- oder XLSX-Datei öffnen. Auf „Bereit“ warten.','例を選んで読み込むか、CSV・TXT・XLSX ファイルを開きます。準備完了を待ちます。','Choisissez un exemple ou ouvrez un fichier CSV, TXT ou XLSX. Attendez « Prêt ».'),
  [['pick',WL('Choose example','选择示例','Valitse esimerkki','Beispiel wählen','例を選ぶ','Choisir un exemple'),()=>show(control.scientificExample)],['file',WL('Open my file','打开我的文件','Avaa tiedosto','Datei öffnen','ファイルを開く','Ouvrir un fichier'),()=>{show(local);local.click();}]]);
 step(WL('Save the data','保存数据','Tallenna tiedot','Daten speichern','データを保存','Enregistrer les données'),
  WL('CSV and TXT download the numbers only, for Excel, Python or a paper. “Save whole view” downloads one file with the numbers and your plot settings (axes, ranges, colours, labels), so you can open exactly the same picture later.','CSV 和 TXT 只下载数值，用于 Excel、Python 或论文。“保存整个视图”下载一个同时含数值和绘图设置（坐标轴、范围、颜色、标签）的文件，以后打开即可得到完全相同的图。','CSV ja TXT sisältävät vain luvut. ”Tallenna koko näkymä” tallentaa yhteen tiedostoon luvut ja kuvan asetukset, jolloin saat myöhemmin saman kuvan.','CSV und TXT enthalten nur die Zahlen. „Ganze Ansicht speichern“ legt Zahlen und Darstellungseinstellungen in einer Datei ab, damit Sie später dasselbe Bild öffnen können.','CSV と TXT は数値のみです。「表示全体を保存」は数値と作図設定を 1 つのファイルに保存し、後で同じ図を開けます。','CSV et TXT ne contiennent que les nombres. « Enregistrer toute la vue » réunit les nombres et les réglages dans un fichier, pour retrouver exactement la même figure.'),
  [['csv','CSV',()=>press('download-all-csv')],['txt','TXT',()=>press('download-all-txt')],['session',WL('Save whole view','保存整个视图','Tallenna koko näkymä','Ganze Ansicht speichern','表示全体を保存','Enregistrer toute la vue'),()=>press('save-portable-session')]]);
 step(WL('Edit a copy','修改副本','Muokkaa kopiota','Kopie bearbeiten','コピーを編集','Modifier une copie'),
  WL('Copy the data to the editor, change values, then press “Apply draft”. The built-in example is never overwritten.','把数据复制到编辑区，修改数值后点击应用草稿。内置示例不会被覆盖。','Kopioi tiedot muokkaimeen, muuta arvoja ja ota luonnos käyttöön. Valmista esimerkkiä ei muuteta.','Daten in den Editor kopieren, Werte ändern, Entwurf anwenden. Das Beispiel wird nie überschrieben.','エディタにコピーして値を変え、下書きを適用します。元の例は変更されません。','Copiez les données, modifiez-les puis appliquez le brouillon. L’exemple n’est jamais écrasé.'),
  [['edit',WL('Copy to editor','复制到编辑区','Kopioi muokkaimeen','In den Editor','エディタへコピー','Copier dans l’éditeur'),()=>press('quick-copy-all')],['apply',WL('Apply draft','应用草稿','Ota luonnos käyttöön','Entwurf anwenden','下書きを適用','Appliquer'),()=>press('apply-local')]]);
 step(WL('Compare with AME or the original','与 AME 或原始数据比较','Vertaa AME:hen tai alkuperäiseen','Mit AME oder Original vergleichen','AME または元データと比較','Comparer à AME ou à l’original'),
  WL('For any column, compare with the saved original. For masses and mass-derived values, open the AME panel, first choose the matching quantity, then compare.','任意列都可与原始副本比较。质量及质量推导量：打开 AME 面板，先选择对应的物理量，再比较。','Mitä tahansa saraketta voi verrata alkuperäiseen. Massasuureille valitse ensin oikea suure AME-paneelissa.','Jede Spalte lässt sich mit dem Original vergleichen. Bei Massengrößen im AME-Bereich zuerst die passende Größe wählen.','どの列も元データと比較できます。質量関連は AME パネルで対応する量を先に選びます。','Toute colonne se compare à l’original. Pour les masses, choisissez d’abord la bonne grandeur dans le panneau AME.'),
  [['original',WL('Compare with original','与原始数据比较','Vertaa alkuperäiseen','Mit Original vergleichen','元データと比較','Comparer à l’original'),()=>press('compare-input-original')],['ame',WL('Open AME comparison','打开 AME 比较','Avaa AME-vertailu','AME-Vergleich öffnen','AME 比較を開く','Ouvrir la comparaison AME'),()=>press('open-mass-editor')]]);
 step(WL('Reload and keep working','重新载入继续使用','Lataa uudelleen ja jatka','Neu laden und weiterarbeiten','再読込して作業を続ける','Recharger et continuer'),
  WL('“Open saved data” reads a CSV or TXT you downloaded (numbers only). “Open saved view” reads a whole-view file and restores the picture too. “Reload original” brings the built-in example back.','“打开已存数据”读取下载的 CSV 或 TXT（仅数值）。“打开已存视图”读取整个视图文件，同时恢复图像。“重新载入原示例”还原内置示例。','Avaa tallennettu CSV/TXT tai istuntotiedosto. Alkuperäisen esimerkin voi ladata takaisin.','Gespeicherte CSV/TXT oder Sitzungsdatei öffnen. Das Originalbeispiel lässt sich neu laden.','保存した CSV・TXT またはセッションファイルを開きます。元の例はいつでも戻せます。','Ouvrez un CSV/TXT ou une session enregistrés. L’exemple original peut être rechargé.'),
  [['reload',WL('Open saved data','打开已存数据','Avaa tallennettu data','Gespeicherte Daten öffnen','保存データを開く','Ouvrir les données'),()=>{show(local);local.click();}],['restore',WL('Open saved view','打开已存视图','Avaa tallennettu näkymä','Gespeicherte Ansicht öffnen','保存した表示を開く','Ouvrir une vue enregistrée'),()=>{show(settingsFile);settingsFile.click();}],['original-example',WL('Reload original example','重新载入原示例','Lataa alkuperäinen','Original neu laden','元の例を再読込','Recharger l’original'),()=>press(v('scientificExample')?'reapply-scientific':'apply-example-preset')]]);
 quick.prepend(steps);
 const help=mk('details',{class:'ns-inline-help','data-studio-help':''});help.append(mk('summary',{text:localized('Reading and navigating the plots')}));
 for(const line of ['Choose source and axes, then a plot type. For nuclear landscapes choose N, Z and an observable; select unit bins and single cell value.','Drag to rotate. Shift-drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Click or tap a point or cell to inspect it.','Drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Fit restores the full range.','Click or tap an occupied bin. Use the axis filters to select a smaller range.','Hidden colour bars do not change the colour scale. Missing values are not zero; duplicate records need an explicitly chosen statistic.','Screen height is independent of export dimensions. Appearance controls do not change the underlying data.'])help.append(mk('p',{text:localized(line)}));
 quick.append(help,status);quick.append(local.parentElement,massEditor.parentElement,colourControls.parentElement);
 {const note=overlay.querySelector('small'),all=mk('div',{class:'ns-bar','data-studio-overlay-all':''});
  for(const [id,value,text] of [['overlay-all-on',true,WL('Show all markers','全部显示','Näytä kaikki merkit','Alle Marker zeigen','すべて表示','Afficher tous les marqueurs')],['overlay-all-off',false,WL('Hide all markers','全部隐藏','Piilota kaikki merkit','Alle Marker ausblenden','すべて非表示','Masquer tous les marqueurs')]])
   button(id,text,all,()=>{for(const [k] of overlayKeys)set('ov-'+k,value);requestRefresh();});
  overlay.prepend(all);moveField('overlayScale',overlay);moveField('overlayOpacity',overlay);if(note)overlay.append(note);}
 const markerGuide=mk('details',{class:'ns-inline-help','data-studio-marker-guide':''});markerGuide.append(mk('summary',{text:WL('Magic numbers, reference lines and markers','幻数、参考线与标记','Maagiset luvut, viivat ja merkit','Magische Zahlen, Referenzlinien und Marker','魔法数・参照線・マーカー','Nombres magiques, lignes et marqueurs')}));const mg=mk('div',{class:'ns-grid'});markerGuide.append(mg);for(const k of ['magicGuides','magicGuideLabels','magicGuideStyle','magicGuideWidth','magicGuideOpacity','magicPoints','magicPointStyle','magicN','magicZ','referenceNZ','deltaGuide','deltaNZ','chainGuide','chainNumber'])moveField(k,mg);markerGuide.append(mk('small',{text:words('Use guides for shell closures, or small point outlines. Both magic point and magic overlay options share one outline in 2D. Tap a point to inspect its state, source and values.','壳闭合优先使用参考线，也可用小点轮廓。二维幻数与叠加幻数同时开启时共用轮廓。点击数据点查看核态、来源及数值。')}));quick.append(markerGuide);
 // Key buttons get a highlight, and the long stack of setting cards is folded into named folders.
 // Runs after the whole panel is built, because later code still moves buttons and cards into place.
 quick.append(mk('style',{text:'.ns-folder{border:1px solid rgba(127,127,127,.35);border-radius:.6rem;padding:.25rem .6rem;margin:.4rem 0}.ns-folder>summary,.ns-guides>summary{cursor:pointer;font-weight:700;min-height:32px;padding:.2rem 0}.ns-folder:not(:has(>section:not([hidden]))){display:none}button.ns-key{border:2px solid #7c4dff!important;box-shadow:0 0 0 3px rgba(124,77,255,.18);font-weight:700}.ns-steps>summary{font-weight:700;border-left:4px solid #7c4dff;padding-left:.5rem}.ns-steps li::marker{font-weight:700;color:#7c4dff}'}));
 setTimeout(()=>{
  for(const name of ['refresh','apply-example-preset','reapply-scientific','quick-copy-all','open-mass-editor'])root.querySelector('[data-studio-action="'+name+'"]')?.classList.add('ns-key');
  root.querySelector('.ns-data-hub')?.before(steps);
  const cards=[...quick.querySelectorAll(':scope > section.ns-range-area')];
  for(const [id,label,open,match] of [
   ['layout',WL('📐 Layout and shared data','📐 布局与共享数据','📐 Asettelu ja yhteiset tiedot','📐 Layout und gemeinsame Daten','📐 レイアウトと共有データ','📐 Disposition et données communes'),false,(c,n)=>n<2],
   ['ranges',WL('🎚️ Ranges and weights','🎚️ 范围与权重','🎚️ Rajat ja painot','🎚️ Bereiche und Gewichte','🎚️ 範囲と重み','🎚️ Plages et poids'),true,(c,n)=>n>=2&&!c.classList.contains('ns-magic-quick')&&!c.classList.contains('ns-record-filters')],
   ['filters',WL('🔬 Scientific data filters','🔬 科学数据筛选','🔬 Tieteelliset suodattimet','🔬 Wissenschaftliche Filter','🔬 科学データフィルター','🔬 Filtres scientifiques'),false,c=>c.classList.contains('ns-record-filters')],
   ['magic',WL('✨ Magic-number guides','✨ 幻数参考线','✨ Maagiset luvut','✨ Magische Zahlen','✨ 魔法数ガイド','✨ Nombres magiques'),true,c=>c.classList.contains('ns-magic-quick')]]){
   const mine=cards.filter((c,n)=>c.parentElement===quick&&match(c,n));if(!mine.length)continue;
   const folder=mk('details',{class:'ns-folder','data-studio-folder':id});folder.open=open;folder.append(mk('summary',{text:label}));mine[0].before(folder);folder.append(...mine);
  }
 },0);
 const guides=mk('details',{class:'ns-inline-help ns-guides','data-studio-guides':''});guides.append(mk('summary',{text:WL('Guides and help','指南与帮助','Ohjeet','Anleitungen und Hilfe','ガイドとヘルプ','Guides et aide')}));
 markerGuide.before(guides);guides.append(help,markerGuide);
 const provenance=mk('details',{class:'ns-inline-help','data-studio-source-details':''});provenance.append(mk('summary',{text:localized('Source and uncertainty conventions')}),sourceInfo);quick.append(provenance,shortcutBar);
 const appearance=section(localized('Appearance and markers')),columnsStyle=section(localized('Column geometry and nuclear bins')),canvasStyle=section(localized('Canvas and publication output'));
 for(const k of ['palette','marker','size','sizecol','opacity','line','font','autoMarker','points','grid','axes','selectedLabel','highlightLabel','labelBudget','showRowNotes','suppressNuclideLabels','customAnnotation','autoLabelDensity','connect','gaps','dark','errorMode'])moveField(k,appearance);
 const labelQuick=mk('details',{class:'ns-inline-help','data-studio-label-controls':''});labelQuick.append(mk('summary',{text:words('Highlight, add or remove labels and captions','高亮、增删标签与附注')}));const lg=mk('div',{class:'ns-grid'});labelQuick.append(lg);for(const k of ['highlightNuclide','suppressNuclideLabels','customAnnotation','showRowNotes','highlightLabel','selectedLabel','titleVisible','magicGuideLabels','labelBudget'])moveField(k,lg);lg.append(annotationActions);quick.append(labelQuick);labelQuick.append(mk('small',{text:words('Quick setup: Names and numerical values are separate. Uncertainty accompanies the value only; the global uncertainty switch also applies. Turning either off never removes a point, highlight, error bar or source record. Dense labels may be shortened to names; increase canvas width or reduce label density.','快速设置：名称与数值独立；误差仅随数值显示，且受全局误差开关控制。关闭标签不删除点、高亮、误差棒或源记录。密集时可简化为名称；增大画布或减少标签数量。')}));
 for(const k of ['histBase','histTiles','histMarkers','barWidth','columnOpacity','barEdges','zAspect','equalNuclear','bins','histAxis','weight'])moveField(k,columnsStyle);
 for(const k of ['fitScreen','plotHeight','sideHeight','sideLayout','margin','template','width','ratio','renderLimit','notation','showSigma'])moveField(k,canvasStyle);
 const planeCards=mk('div',{class:'ns-plane-cards'});
 for(const q of ['xy','xz','yz']){const card=mk('div',{class:'ns-plane-card'});card.append(mk('strong',{text:q.toUpperCase()+' / '+physicalPair[q]}));for(const p of ['side-','side-mode-','bar-','mark-','labels-','wall-','wall-mark-'])moveField(p+q,card);planeCards.append(card);}
 projectionControls.append(planeCards);
 // Layout is derived from the saved controls, including imported mixed layouts.
 const layoutBox=mk('section',{class:'ns-range-area','data-layout-picker':''});
 const choices=mk('div',{style:'display:flex;flex-wrap:wrap;gap:.45rem'});
 const summaryLine=mk('p',{class:'zg-small','aria-live':'polite'});
 layoutBox.append(mk('h4',{text:WL('Projection layout','投影布局','Projektion asettelu','Projektionslayout','投影レイアウト','Disposition des projections')}),choices,summaryLine);
 quickGrid.after(layoutBox);
 const layouts={main:WL('Main plot only','仅主图','Vain pääkuva','Nur Hauptgrafik','主図のみ','Graphique principal seul'),side:localized('Show three nuclear projections'),arranged:localized('Composite 3D + three projections'),free:localized('Free overlay'),walls:WL('3D walls','三维投影壁','3D-seinät','3D-Wände','3D 壁面','Parois 3D')};
 const radios=new Map();
 function chooseLayout(key){
  set('composite',false);
  for(const q of projectionIds){set('side-'+q,key==='side');set('wall-'+q,key==='walls');}
  if(key==='side'){set('sideBasis','nuclear');set('sideLayout','wide');}
  if(key==='arranged'||key==='free')enableComposite(key==='free');
  if(key==='walls'){
   if(v('mode').startsWith('heat-')||v('mode')==='hist1d')set('mode','scatter');
   set('plane','3d');set('wallIndependent',true);set('wallLabels',true);
  }
  if(key==='main'||key==='walls')set('exportView','main');
  syncLayout();scheduleRender();
 }
 for(const [key,label] of Object.entries(layouts)){
  const radio=mk('input',{type:'radio',name:'ns-projection-layout',value:key});
  radio.onchange=()=>{if(radio.checked)chooseLayout(key);};
  const item=mk('label',{class:'ns-check',style:'cursor:pointer;padding:.4rem .65rem;border:1px solid;border-radius:.55rem'},[radio,document.createTextNode(label)]);
  choices.append(item);radios.set(key,radio);
 }
 const wallBox=mk('div'),sideBox=mk('div',{class:'ns-grid'});
 // One row of tick boxes, right under the layout choices, picks which projections are drawn (side by side or composite).
 const planeRow=mk('div',{'data-layout-planes':'',style:'display:flex;flex-wrap:wrap;gap:.3rem 1rem;align-items:center;margin:.4rem 0'});
 planeRow.append(mk('strong',{text:WL('Show projections:','显示投影：','Näytä projektiot:','Projektionen zeigen:','表示する投影：','Projections affichées :')}));
 const sideProxies=new Map();
 for(const q of projectionIds){
  moveField('composite-'+q,planeRow);control['composite-'+q].closest('label').lastChild.textContent=physicalPair[q];
  const box=mk('input',{type:'checkbox','data-layout-side':q}),item=mk('label',{class:'ns-check'},[box,document.createTextNode(physicalPair[q])]);
  box.onchange=()=>{if(!box.checked&&!projectionIds.some(k=>k!==q&&on('side-'+k))){box.checked=true;return;}set('side-'+q,box.checked);syncLayout();scheduleRender();};
  planeRow.append(item);sideProxies.set(q,{box,item});
 }
 choices.after(planeRow);
 layoutBox.append(wallBox,sideBox,compositeQuick);
 for(const k of ['sideBasis','sideMode'])moveField(k,sideBox);
 const scatterPreset=button('quick-nuclear-scatter',localized('Three 2D scatter planes'),sideBox,()=>nuclearPreset('scatter'));
 // Geometry belongs to the main 3D view, not to the composite-only control group.
 for(const k of ['sharedLegend','dragLayers','dragTarget'])moveField(k,compositeQuick);
 moveField('mainGeometry',layoutBox);
 moveField('composite',compositeControls);
 const wallGrid=mk('div',{class:'ns-plane-cards'}),commonWalls=mk('div',{class:'ns-grid'});
 wallBox.append(commonWalls,wallGrid);
 for(const k of ['wallIndependent','wallLabels','wallPoints','wallOffset','wallOpacity','mark-walls'])moveField(k,commonWalls);
 const cards=new Map();
 for(const q of projectionIds){
  const card=mk('div',{class:'ns-plane-card'}),caption=mk('small'),fields=mk('div',{class:'ns-grid'});
  moveField('wall-'+q,card);card.append(caption,fields);wallGrid.append(card);
  for(const p of ['wall-offset-','wall-opacity-','wall-mark-','wall-front-'])moveField(p+q,fields);
  cards.set(q,{caption,fields});
 }
 const scope=mk('section',{class:'ns-range-area'});rangeArea.before(scope);
 scope.append(mk('h4',{text:WL('Data shared by all views','所有视图共用的数据','Kaikkien näkymien tiedot','Daten aller Ansichten','全ビューの共通データ','Données communes aux vues')}));
 moveField('measured',scope);
 control.measured.closest('label').lastChild.textContent=WL('Exclude extrapolated values or uncertainties (#)','排除外推值或外推不确定度 (#)','Poista ekstrapoloidut arvot tai epävarmuudet (#)','Extrapolierte Werte oder Unsicherheiten ausschließen (#)','外挿値または外挿不確かさを除外 (#)','Exclure les valeurs ou incertitudes extrapolées (#)');
 scope.append(mk('small',{text:words('Checks axes, colour, size and active weight. Unchecked allows flagged rows through this filter. Ranges and record gates below still apply.','检查坐标轴、颜色、大小和启用的权重列。不勾选时此项允许外推数据，仍应用下方范围和记录筛选。')}));
 const visible=(el,yes)=>{el.hidden=!yes;el.style.display=yes?'':'none';};
 function syncLayout(){
  const filters=on('recordFiltersEnabled');
  for(const item of recordGrid.children)if(!item.contains(control.recordFiltersEnabled))visible(item,filters||item.contains(control.pairingGate)||item.contains(control.qualityKey));
  for(const k of ['gate1Enabled','gate2Enabled','localNZ'])visible(control[k].closest('.ns-record-card').querySelector('.ns-grid'),filters&&on(k));
  const chain=chainActive();visible(layoutBox,!chain);visible(scope,!chain);if(chain)return;
  const walls=projectionIds.filter(q=>on('wall-'+q)),side=projectionIds.filter(q=>on('side-'+q)),comp=on('composite');
  const mixed=Number(!!walls.length)+Number(!!side.length)+Number(comp)>1;
  const key=mixed?'mixed':comp?v('compositeLayout'):walls.length?'walls':side.length?'side':'main';
  for(const [k,r] of radios){
   r.checked=k===key;
   r.parentElement.style.borderColor=r.checked?'currentColor':'#8896a866';
   r.parentElement.style.background=r.checked?'#2495bc25':'#89939d0d';
   r.parentElement.style.fontWeight=r.checked?'700':'400';
  }
  for(const k of ['histMetric','histHeightScale'])visible(control[k].closest('label'),[v('mode'),...projectionIds.filter(q=>on('side-'+q)||comp&&on('composite-'+q)).map(sideModeFor)].includes('hist3d'));
  visible(scatterPreset,!!side.length&&!comp);// Keep custom combinations editable in Advanced without duplicating saved controls.
  for(const [box,active] of [[wallBox,walls.length],[sideBox,side.length||comp]]){
   const dest=active?layoutBox:projectionControls;
   if(box.parentElement!==dest)dest.insertBefore(box,active?compositeQuick:null);
  }
  visible(compositeQuick,comp);
  visible(planeRow,comp||!!side.length);
  for(const [q,{box,item}] of sideProxies){visible(item,!comp);box.checked=on('side-'+q);visible(control['composite-'+q].closest('label'),comp);}
  visible(control.mainGeometry.closest('label'),comp||v('mode')==='hist3d'||(v('plane')==='3d'&&!v('mode').startsWith('heat-')&&v('mode')!=='hist1d'));
  const title=k=>control[k].selectedOptions?.[0]?.textContent||v(k);
  const independent=on('wallIndependent');
  for(const k of ['wallOffset','wallOpacity'])visible(control[k].closest('label'),!independent);
  for(const [q,{caption,fields}] of cards){
   caption.textContent=[...q].map(title).join(' × ');visible(fields,!walls.length||on('wall-'+q));
   for(const p of ['wall-offset-','wall-opacity-'])visible(control[p+q].closest('label'),independent);
  }
  const parts=[title('source'),title('mode'),...['x','y','z'].map(a=>a.toUpperCase()+' = '+title(a))];
  if(mixed)parts.unshift(words('Custom combination','自定义组合'));
  if(comp)parts.push(title('compositeLayout'));
  if(side.length||comp)parts.push(title('sideBasis'),...projectionIds.filter(q=>side.includes(q)||comp&&on('composite-'+q)).map(q=>(v('sideBasis')==='nuclear'?physicalPair[q]:q.toUpperCase())+' · '+(v('side-mode-'+q)==='inherit'?title('sideMode'):title('side-mode-'+q))));
  if(walls.length)parts.push(layouts.walls+' '+walls.join(' + ').toUpperCase()+(v('plane')==='3d'&&!v('mode').startsWith('heat-')&&v('mode')!=='hist1d'?'':words(' (inactive outside 3D)','（非三维视图中无效）')));
  if(on('measured'))parts.push('# '+words('excluded','已排除'));
  if(filters)for(const g of ['gate1','gate2'])if(on(g+'Enabled'))parts.push(title(g+'Key')+' · '+title(g+'Kind')+' ['+(v(g+'Min')||'−∞')+', '+(v(g+'Max')||'∞')+']');
  summaryLine.textContent=parts.join('  ·  ');
 }
 const advanced=mk('details',{class:'ns-advanced','data-studio-advanced':''});advanced.append(mk('summary',{text:localized('Advanced settings')}));
 for(const group of [axes,panelControls,appearance,columnsStyle,canvasStyle,style,projectionControls,compositeControls,overlay,cameraControls,exportBar,diff,reset]){const d=group.parentElement;d.open=false;advanced.append(d);}
 if(!exampleControls.children.length)exampleControls.parentElement.remove();else advanced.append(exampleControls.parentElement);
 content.insertBefore(quick,content.firstChild);quick.after(plotHost,detailBar,detail,advanced);
 moveField('selectedLabel',detailBar);
 control.selectedLabel.closest('label').lastChild.textContent=WL('Show selected point label','显示所选核素的标签','Näytä valitun pisteen tunniste','Beschriftung des gewählten Punkts anzeigen','選択点のラベルを表示','Afficher l’étiquette du point sélectionné');
 control.selectedLabel.title=words('Toggle the label in the plot and saved figure. The selection ring and data are unchanged.','切换图中和导出图中的所选标签。保留选中圆环和数据。');
 moveField('exportView',detailBar);
 for(const format of ['png','pdf','svg','csv','txt','xlsx'])moveAction(format,detailBar);
 if(!bar.children.length)bar.remove();else advanced.append(bar);

// Independent 1D workspace. Existing 3D controls remain mounted and retain values.
const chainColourDefaults={chainColourPalette:'con-rainbow',chainColourMethod:'equal',chainColourCount:9,chainRoundOut:true,chainColourEdges:'',chainColourMin:'',chainColourMax:'',chainColourBoundary:'upper',chainColourBar:true};
const chainDefaults={chainExtraZ:'',chainExtraN:'',chainExtraA:'',chainRefErrors:false,chainZoom:1,chainPanX:0,chainPanY:0,chainRing:true,chainPickLabel:false,chainFlagOnly:false,chainParity:'all',chainMaxSigma:'',...chainColourDefaults,chainRangeX:false,chainRangeXYX:false,chainRangeY:false,chainType:'isotope',chainFixedZ:50,chainFixedN:50,chainFixedA:100,chainCoordinate:'N',chainState:'all',chainScale:'linear',chainXScale:'linear',chainXErrors:true,chainXYConnect:false,chainMeasured:false,chainConnect:true,chainGaps:false,chainErrors:true,chainPoints:true,chainLegend:true,chainNames:false,chainValues:false,chainSigma:true,chainXMin:'',chainXMax:'',chainXYXMin:'',chainXYXMax:'',chainYMin:'',chainYMax:'',chainHighlight:'',chainPalette:'accessible',chainFont:12,chainSize:4,chainLine:1.2,chainDark:false,chainGrid:true,chainTicks:true,chainTitleVisible:true};
const chainKeys=['workspaceMode',...Object.keys(chainDefaults),'chainQuantity','chainColour','chainXColumn'];
let chainData=null,chainScene=null,chainPickIndex=-1,hiddenChainSeries=new Set();
const disabled3D=new Map();
const chainActive=()=>v('workspaceMode')==='chain1d';
const CL={
 workspace:WL('Plot workspace','绘图工作区','Kuvaajatyötila','Diagramm-Arbeitsbereich','描画ワークスペース','Espace de tracé'),
 three:WL('3D / 2D Studio','三维 / 二维工作台','3D / 2D -studio','3D / 2D-Studio','3D / 2D スタジオ','Studio 3D / 2D'),
 one:WL('1D / X–Y plots and nuclear chains','一维 / X–Y 图及核素链','1D / X–Y-kuvaajat ja ydinketjut','1D / X–Y-Diagramme und Nuklidketten','1D / X–Y 図と核種系列','Graphiques 1D / X–Y et chaînes nucléaires'),
 xy:WL('General X–Y (two independent columns)','通用 X–Y（两个独立数值列）','Yleinen X–Y (kaksi saraketta)','Allgemein X–Y (zwei Spalten)','一般 X–Y（独立した二列）','X–Y général (deux colonnes)'),
 xColumn:WL('X axis — numerical column','X 轴 — 数值列','X-akseli — numeerinen sarake','X-Achse — numerische Spalte','X 軸 — 数値列','Axe X — colonne numérique'),
 yColumn:WL('Y axis — observable','Y 轴 — 物理量','Y-akseli — suure','Y-Achse — Messgröße','Y 軸 — 物理量','Axe Y — observable'),
 xScale:WL('X axis scale','X 轴标度','X-akselin asteikko','X-Achsenskala','X 軸の尺度','Échelle X'),
 xyConnect:WL('Join points in increasing X order','按 X 递增顺序连线','Yhdistä kasvavan X:n mukaan','Nach steigendem X verbinden','X 昇順に接続','Relier par X croissant'),
 xyHint:WL('Select any two numerical columns. No Z column or nuclear identity is required. Lines are optional and follow increasing X; duplicate X records remain separate.','选择任意两个数值列，无需 Z 列或核素身份。可选连线按 X 递增排列；重复 X 记录保持独立。','Valitse kaksi numeerista saraketta. Z-saraketta ei tarvita.','Zwei numerische Spalten wählen. Keine Z-Spalte erforderlich.','任意の数値二列を選択。Z 列は不要。','Choisir deux colonnes numériques. Aucune colonne Z requise.'),
 xyNone:WL('No matching X–Y records','无匹配 X–Y 记录','Ei vastaavia X–Y-tietueita','Keine passenden X–Y-Daten','該当する X–Y データなし','Aucune donnée X–Y correspondante'),
 type:WL('Chain type','核素链类型','Ketjutyyppi','Kettentyp','核種系列の種類','Type de chaîne'),
 isotope:WL('Isotopic (fixed Z)','同位素链（固定 Z）','Isotooppiketju (Z vakio)','Isotopenkette (Z fest)','同位体鎖（Z 固定）','Isotopes (Z fixe)'),
 isotone:WL('Isotonic (fixed N)','同中子素链（固定 N）','Isotoniketju (N vakio)','Isotonenkette (N fest)','同中性子体鎖（N 固定）','Isotones (N fixe)'),
 isobar:WL('Isobaric (fixed A)','同量异位素链（固定 A）','Isobaariketju (A vakio)','Isobarenkette (A fest)','同重体鎖（A 固定）','Isobares (A fixe)'),
 quantity:WL('Observable','物理量','Suure','Messgröße','物理量','Observable'),
 coordinate:WL('Horizontal coordinate','横坐标','Vaakakoordinaatti','Horizontalkoordinate','横軸','Coordonnée horizontale'),
 state:WL('State selection','核态选择','Tilavalinta','Zustandsauswahl','核状態選択','Sélection des états'),
 all:WL('All states','全部核态','Kaikki tilat','Alle Zustände','すべての状態','Tous les états'),
 ground:WL('Ground states','基态','Perustilat','Grundzustände','基底状態','États fondamentaux'),
 excited:WL('Explicit excited states','明确激发态','Viritystilat','Angeregte Zustände','明示的な励起状態','États excités explicites'),
 unknown:WL('State unspecified','核态未指定','Tila määrittelemätön','Zustand nicht angegeben','状態未指定','État non précisé'),
 scale:WL('Observable scale','物理量标度','Suureen asteikko','Skala der Messgröße','物理量の尺度','Échelle de l’observable'),
 measured:WL('Exclude extrapolated values / σ','排除外推值 / 误差','Poista ekstrapoloidut arvot / σ','Extrapolierte Werte / σ ausschließen','外挿値・σを除外','Exclure les valeurs / σ extrapolés'),
 gaps:WL('Connect across coordinate gaps','跨越缺失坐标连接','Yhdistä aukkojen yli','Über Koordinatenlücken verbinden','欠損座標をまたいで接続','Relier au-delà des lacunes'),
 series:WL('Source / state series visibility','来源 / 核态序列可见性','Lähde- ja tilasarjojen näkyvyys','Sichtbarkeit von Quelle / Zustand','出典・状態系列の表示','Visibilité des séries source / état'),
 showAll:WL('Show all series','显示全部序列','Näytä kaikki sarjat','Alle Reihen anzeigen','全系列を表示','Afficher toutes les séries'),
 record:WL('Inspect exact record','查看准确记录','Tarkasta tietue','Datensatz prüfen','正確な記録を確認','Inspecter un enregistrement'),
 hint:WL('Choose a chain and an observable. Duplicate coordinates remain separate; lines join only unambiguous records from the same source and state. The shared N/Z gate still applies.','选择核素链与物理量。重复坐标保留独立记录；只连接同来源、同核态的无歧义记录。全局 N/Z 门仍生效。','Valitse ketju ja suure. Päällekkäisiä tietueita ei yhdistetä. Yhteinen N/Z-raja pätee.','Kette und Messgröße wählen. Mehrdeutige Datensätze bleiben getrennt. Der gemeinsame N/Z-Filter gilt.','核種系列と物理量を選択。同じ出典・状態の一意な点のみ接続。共通 N/Z 範囲は有効。','Choisir la chaîne et l’observable. Les doublons restent distincts. Le filtre N/Z commun reste actif.'),
 inactive:WL('3D settings are preserved while the 1D workspace is active.','一维工作区激活时保留三维设置。','3D-asetukset säilyvät 1D-tilassa.','3D-Einstellungen bleiben im 1D-Modus erhalten.','1D 使用中も 3D 設定は保持されます。','Les réglages 3D sont conservés en mode 1D.'),
 reset:WL('Reset only 1D settings','仅重置一维设置','Palauta vain 1D-asetukset','Nur 1D-Einstellungen zurücksetzen','1D 設定のみリセット','Réinitialiser uniquement la 1D'),
 none:WL('No matching nuclear records','没有匹配核数据','Ei vastaavia ydintietueita','Keine passenden Nukliddaten','該当する核データなし','Aucune donnée nucléaire correspondante'),
 flag:WL('Open marker: extrapolated value or uncertainty','空心标记：外推值或不确定度','Avoin merkki: ekstrapoloitu arvo tai epävarmuus','Offener Marker: extrapolierter Wert oder Unsicherheit','白抜き：外挿値または不確かさ','Marqueur ouvert : valeur ou incertitude extrapolée'),
 duplicate:WL('Repeated coordinates: distinct records, no connecting line','重复坐标：独立记录，不连线','Toistuvat koordinaatit: erilliset tietueet','Gleiche Koordinaten: getrennte Datensätze','重複座標：別記録、接続線なし','Coordonnées répétées : données distinctes, sans ligne')
};
select('workspaceMode',CL.workspace,[['studio3d',CL.three],['chain1d',CL.one]],'studio3d',quickGrid);
quickGrid.insertBefore(control.workspaceMode.closest('label'),quickGrid.children[1]||null);
const chainPanel=mk('section',{class:'ns-chain-panel ns-panel','data-studio-chain':''});chainPanel.hidden=true;quick.after(chainPanel);
const chainSetup=mk('div',{class:'ns-grid'});chainPanel.append(mk('h4',{text:CL.one}),chainSetup);
if(shellExplorerPanel)button('shell-return-1d','Return to Shell explorer',chainPanel,returnToShellExplorer);
select('chainType',CL.type,[['xy',CL.xy],['isotope',CL.isotope],['isotone',CL.isotone],['isobar',CL.isobar],['nz','N = Z']],'isotope',chainSetup);
num('chainFixedZ','Z',50,0,350,1,chainSetup);num('chainFixedN','N',50,0,350,1,chainSetup);num('chainFixedA','A',100,1,700,1,chainSetup);
select('chainCoordinate',CL.coordinate,[['N','N'],['A','A']],'N',chainSetup);
select('chainXColumn',CL.xColumn,[['','—']],'',chainSetup);
 select('chainQuantity',CL.yColumn,[['','—']],'',chainSetup);
 select('chainXScale',CL.xScale,[['linear','Linear'],['log','Logarithmic'],['symlog','Symmetric log']],'linear',chainSetup);
 const chainColourLabel=WL('Independent numeric marker colour','独立数值颜色','Itsenäinen numeerinen merkkiväri','Unabhängige numerische Markerfarbe','独立数値マーカー色','Couleur numérique indépendante');
 const chainSeriesLabel=WL('Source / state colours','来源 / 核态颜色','Lähde / tilavärit','Quellen- / Zustandsfarben','出典・状態の色','Couleurs source / état');
 select('chainColour',chainColourLabel,[['',chainSeriesLabel]],'',chainSetup);
select('chainState',CL.state,[['all',CL.all],['ground',CL.ground],['excited',CL.excited],['unknown',CL.unknown]],'all',chainSetup);
select('chainScale',CL.scale,[['linear','Linear'],['log','Logarithmic'],['symlog','Symmetric log']],'linear',chainSetup);
check('chainMeasured',CL.measured,false,chainSetup);
const chainHint=mk('p',{class:'zg-small',text:CL.hint});chainPanel.append(chainHint);
const chainAppearance=mk('details',{class:'ns-controls'});chainAppearance.append(mk('summary',{text:localized('Appearance and markers')}));const ca=mk('div',{class:'ns-grid'});chainAppearance.append(ca);chainPanel.append(chainAppearance);
for(const [k,l,val] of [['chainXYConnect',CL.xyConnect,false],['chainConnect',words('Connect points','连接数据点'),true],['chainGaps',CL.gaps,false],['chainXErrors',WL('X uncertainty bars','X 误差棒','X-virhepalkit','X-Fehlerbalken','X 誤差棒','Barres d’incertitude X'),true],['chainErrors',WL('Y uncertainty bars','Y 误差棒','Y-virhepalkit','Y-Fehlerbalken','Y 誤差棒','Barres d’incertitude Y'),true],['chainPoints',words('Show points','显示数据点'),true],['chainLegend',words('Show scientific legend','显示科研图例'),true],['chainNames',words('Show nuclide names','显示核素名'),false],['chainValues',words('Show numerical values','显示数值'),false],['chainSigma',words('Show label uncertainty','显示标签误差'),true],['chainDark',words('Dark plot','深色图形'),false],['chainGrid',words('Grid','网格'),true],['chainTicks',words('Show axis tick labels','显示坐标刻度'),true],['chainTitleVisible',words('Show title','显示标题'),true]])check(k,l,val,ca);
for(const [k,l] of [['chainXMin',words('Chain coordinate min','核素链坐标下限')],['chainXMax',words('Chain coordinate max','核素链坐标上限')],['chainXYXMin',words('X observable min','X 物理量下限')],['chainXYXMax',words('X observable max','X 物理量上限')],['chainYMin','Y min'],['chainYMax','Y max']])textField(ca,k,l,'',32);
const chainRangeArea=mk('section',{class:'ns-range-area','data-studio-chain-ranges':''});chainRangeArea.append(mk('h4',{text:rangeText}),mk('p',{class:'zg-small',text:rangeHint}));const chainRangeGrid=mk('div',{class:'ns-range-grid'});chainRangeArea.append(chainRangeGrid);chainPanel.insertBefore(chainRangeArea,chainAppearance);
 const physicalRangeCard=makeRangeCard(chainRangeGrid,'chainRangeX','X'),generalRangeCard=makeRangeCard(chainRangeGrid,'chainRangeXYX','X');makeRangeCard(chainRangeGrid,'chainRangeY','Y');
textField(ca,'chainHighlight',words('Highlight nuclide','高亮核素'),' ',100);set('chainHighlight','');
select('chainPalette',words('Colour palette','颜色方案'),Object.keys(C.palettes).map(k=>[k,k]),'accessible',ca);
num('chainFont',words('Font size','字体大小'),12,9,24,1,ca);num('chainSize',words('Marker size','标记大小'),4,1,14,.2,ca);num('chainLine',words('Line width','线宽'),1.2,.3,5,.1,ca);
const chainColours=mk('details',{class:'ns-controls'});chainColours.append(mk('summary',{text:chainColourLabel}));const cc=mk('div',{class:'ns-grid'});chainColours.append(cc);chainPanel.append(chainColours);
 select('chainColourPalette',words('Numeric colour palette','数值颜色配色'),Object.keys(C.palettes).map(k=>[k,k]),chainColourDefaults.chainColourPalette,cc);
 select('chainColourMethod',words('Colour classes','色标分级'),[['continuous','Continuous'],['equal','Equal intervals'],['quantile','Quantiles'],['manual','Manual boundaries'],['zero','Symmetric about zero']],chainColourDefaults.chainColourMethod,cc);
 check('chainRoundOut',words('Round range outward','范围向外取整'),true,cc);
 num('chainColourCount',words('Number of classes','分级数'),9,2,20,1,cc);
 textField(cc,'chainColourEdges',words('Class boundaries in physical units','物理单位分级边界'),'',250);
 textField(cc,'chainColourMin',words('Colour minimum (blank = auto)','色标最小值（空白=自动）'),'',32);textField(cc,'chainColourMax',words('Colour maximum (blank = auto)','色标最大值（空白=自动）'),'',32);
 select('chainColourBoundary',words('Boundary inclusion','边界归属'),[['upper','Upper bound included'],['lower','Lower bound included']],'upper',cc);check('chainColourBar',words('Show colour bar','显示色标'),true,cc);
 const chainActions=mk('div',{class:'ns-bar'});chainPanel.append(chainActions);
button('chain-reset',CL.reset,chainActions,()=>{for(const [k,x] of Object.entries(chainDefaults))set(k,x);hiddenChainSeries.clear();chainPickIndex=-1;set('chainColour','');if(dataset?.rows?.length&&!dataset.rows.some(validChainNucleus))set('chainType','xy');syncChainType();scheduleRender();});
for(const f of ['csv','txt','xlsx','svg','png','pdf'])button('chain-'+f,f.toUpperCase(),chainActions,()=>exportChain(f));
 button('chain-bar-csv',words('Colour bar CSV','色标 CSV'),chainActions,()=>exportChain('bar-csv'));button('chain-bar-svg',words('Colour bar SVG','色标 SVG'),chainActions,()=>exportChain('bar-svg'));
const chainStatus=mk('p',{class:'zg-small ns-status','data-studio-chain-status':'',role:'status','aria-live':'polite'}),chainCanvas=mk('canvas',{width:960,height:460,tabindex:'0','data-studio-chain-canvas':'','aria-label':CL.one});chainPanel.append(chainStatus,chainCanvas);
const chainSeriesDetails=mk('details',{class:'ns-controls'}),chainSeriesList=mk('div',{class:'ns-grid ns-chain-series','data-studio-chain-series':''});
chainSeriesDetails.append(mk('summary',{text:CL.series}));button('chain-show-all',CL.showAll,chainSeriesDetails,()=>{hiddenChainSeries.clear();scheduleRender();});chainSeriesDetails.append(chainSeriesList);chainPanel.append(chainSeriesDetails);
const chainInspect=mk('div',{class:'ns-detail','data-studio-chain-detail':''}),chainRecord=select('chainRecord',CL.record,[['','—']],'',chainInspect),chainDetail=mk('p',{'aria-live':'polite'});chainInspect.append(chainDetail);chainPanel.append(chainInspect);
const chainTools=mk('section',{class:'ns-range-area','data-chain-quick':''});
const chainBars=mk('div',{class:'ns-grid'}),chainText=mk('div',{class:'ns-grid'});
chainTools.append(chainBars,chainText);
chainPanel.insertBefore(chainTools,chainActions);
for(const k of ['chainXErrors','chainErrors','chainPoints','chainXYConnect','chainConnect','chainLegend'])moveField(k,chainBars);
for(const k of ['chainNames','chainValues','chainSigma'])moveField(k,chainText);
check('chainRefErrors',words('Include reference error bars','也显示参考数据误差棒'),false,chainBars);
 const chainNotice=mk('small',{'aria-live':'polite'});chainTools.append(chainNotice);
const chainGate=mk('div',{class:'ns-grid'});
chainPanel.insertBefore(chainGate,chainRangeArea);
moveField('chainMeasured',chainGate);
check('chainFlagOnly',words('Only extrapolated values or σ (#)','仅外推值或外推误差 (#)'),false,chainGate);
select('chainParity',words('Nuclear parity filter (Z, N)','核子数奇偶筛选 (Z, N)'),[['all',CL.all],['ee','Even Z · even N'],['eo','Even Z · odd N'],['oe','Odd Z · even N'],['oo','Odd Z · odd N']],'all',chainGate);
num('chainMaxSigma',words('Maximum Y σ (blank = all)','Y 标准不确定度上限（留空不限）'),'','0','','any',chainGate);
for(const axis of ['Z','N','A']){
 textField(chainGate, 'chainExtra'+axis,words('Additional chains','附加核素链')+' · '+axis,'',128);
 control['chainExtra'+axis].placeholder=axis==='A'?'98, 100, 102':'48, 50, 52';
}
const chainFiltersHint=mk('small',{text:words('Both # switches off includes all records. Flags apply to X, Y and selected colour. A σ limit excludes missing Y uncertainties.','两个 # 开关均关闭时包含所有记录。筛选 X、Y 和所选颜色列的标记。设置 σ 上限时排除 Y 不确定度缺失的记录。')});
chainGate.append(chainFiltersHint);
control.showSigma.closest('label').lastChild.textContent=WL('Show uncertainty text','显示不确定度文字','Näytä epävarmuudet tekstinä','Unsicherheiten als Text anzeigen','不確かさの数値を表示','Afficher les incertitudes en texte');
 const chainWindow=mk('details',{class:'ns-controls'});chainRangeArea.before(chainWindow);
chainWindow.append(mk('summary',{text:words('Data ranges and gates','数据范围与筛选')}),chainRangeArea);
const chainNav=mk('div',{class:'ns-bar','data-chain-navigation':''});chainPanel.insertBefore(chainNav,chainActions);
for(const k of ['chainZoom','chainPanX','chainPanY']){
 control[k]=input(k,'hidden',String(chainDefaults[k]));chainNav.append(control[k]);
}
const chainViewState=()=>({zoom:cap('chainZoom',1,1,100),x:cap('chainPanX',0,-.5,.5),y:cap('chainPanY',0,-.5,.5)});
function fitChain(){set('chainZoom',1);set('chainPanX',0);set('chainPanY',0);}
function navigateChain(key){
 const {zoom,x,y}=chainViewState();
 if(['g','Home'].includes(key))fitChain();
 else if(['+','=','-'].includes(key)){
  const z=Math.max(1,Math.min(100,zoom*(key==='-'?1/1.5:1.5)));set('chainZoom',z);
  if(z===1)fitChain();
  else if(z>zoom&&chainScene?.picks.length){
   const f=chainScene.layout.frame;
   const near=p=>((p.x-f.x)/f.w-.5)**2+((p.y-f.y)/f.h-.5)**2;
   const anchor=chainScene.picks.find(p=>p.point.row===chainData.points[chainPickIndex]?.row)||chainScene.picks.reduce((a,b)=>near(a)<near(b)?a:b);
   set('chainPanX',x+((anchor.x-f.x)/f.w-.5)/zoom);set('chainPanY',y+(.5-(anchor.y-f.y)/f.h)/zoom);
  }
 }else if(key.startsWith('Arrow')){
  const dx=key==='ArrowLeft'?-1:key==='ArrowRight'?1:0,dy=key==='ArrowDown'?-1:key==='ArrowUp'?1:0;
  set('chainPanX',Math.max(-.5,Math.min(.5,x+dx*.12/zoom)));set('chainPanY',Math.max(-.5,Math.min(.5,y+dy*.12/zoom)));
 }else return false;
 scheduleRender();return true;
}
for(const [id,title,key] of [['fit',words('G · Fit','G · 适配'),'g'],['in','＋','+'],['out','−','-'],['left','←','ArrowLeft'],['right','→','ArrowRight'],['up','↑','ArrowUp'],['down','↓','ArrowDown']]){
 const b=button('chain-view-'+id,title,chainNav,()=>navigateChain(key));b.setAttribute('aria-label',title+' · '+localized(key));
}
check('chainRing',words('Selection ring','选中圆环'),true,chainNav);
check('chainPickLabel',words('Selected point label','所选数据点标签'),false,chainNav);
chainNav.append(mk('small',{text:words('E · Y bars   L · lines   U · uncertainties   Esc · clear selection','E · Y 误差棒   L · 连线   U · 不确定度   Esc · 取消选择')}));
chainPanel.addEventListener('keydown',e=>{
 if(e.target!==chainCanvas&&!chainNav.contains(e.target)||e.target.matches('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 const toggle={e:'chainErrors',l:v('chainType')==='xy'?'chainXYConnect':'chainConnect',u:'showSigma'}[key];
 if(toggle){if(!e.repeat)control[toggle].click();}
 else if(key==='Escape'){chainInspectRecord(-1);scheduleRender();}
 else if(!navigateChain(key))return;
 e.preventDefault();e.stopPropagation();
});
chainCanvas.addEventListener('dblclick',()=>navigateChain('g'));
chainCanvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();navigateChain(e.deltaY<0?'+':'-');},{passive:false});
function prepareStudioChain(rows,o){
 const max=String(v('chainMaxSigma')).trim(),parity=v('chainParity'),flagOnly=on('chainFlagOnly');
 if(max&&(!Number.isFinite(Number(max))||Number(max)<0))throw Error('Maximum Y σ must be finite and nonnegative');
 const included=rows.filter(row=>{
  const d=C.field(row,o.quantity);
  if(max&&(!Number.isFinite(d?.s)||d.s<0||d.s>Number(max)))return false;
  if(parity!=='all'&&(!validChainNucleus(row)||(row.Z%2?'o':'e')+(row.N%2?'o':'e')!==parity))return false;
  return !flagOnly||[d,o.type==='xy'&&C.field(row,o.xKey),o.colourKey&&C.field(row,o.colourKey)].some(q=>q?.estimated||q?.sigmaEstimated);
 });
 const chain=C.prepareChain(included,o);
 chain.excluded.chainFilters=rows.length-included.length;return chain;
}

function validChainNucleus(r){return C.validNuclearIdentity(r);}
function isPlotInteger(key,label){return C.plotIntegerColumn(key,label,!!dataset?.rows?.some(C.validNuclearIdentity));}
function syncChainType(){
 const type=v('chainType'),generic=type==='xy',axes=C.chainAxes[type]||C.chainAxes.isotope,prior=v('chainCoordinate');if(!generic)opts(control.chainCoordinate,axes.map(k=>[k,k.startsWith('val_')&&window.ZGShells?window.ZGShells.label(k):k]),axes.includes(prior)?prior:axes[0]);
 for(const k of ['chainCoordinate','chainConnect','chainGaps','chainRangeX','chainXMin','chainXMax']){control[k].disabled=generic;control[k].closest('label').hidden=generic;}
 for(const k of ['chainXColumn','chainXScale','chainXErrors','chainXYConnect','chainRangeXYX','chainXYXMin','chainXYXMax']){control[k].disabled=!generic;control[k].closest('label').hidden=!generic;}
 physicalRangeCard.hidden=generic;generalRangeCard.hidden=!generic;chainHint.textContent=generic?CL.xyHint:CL.hint;
 for(const [k,t] of [['chainFixedZ','isotope'],['chainFixedN','isotone'],['chainFixedA','isobar']]){control[k].disabled=type!==t;control[k].closest('label').hidden=type!==t;control['chainExtra'+k.slice(-1)].closest('label').hidden=type!==t;}
 for(const k of Object.keys(chainColourDefaults))control[k].disabled=!v('chainColour');
 control.chainRoundOut.disabled=!v('chainColour')||v('chainColourMethod')==='manual'||!!(v('chainColourMin').trim()||v('chainColourMax').trim());
 control.chainColourEdges.disabled=!v('chainColour')||v('chainColourMethod')!=='manual';control.chainColourBoundary.disabled=control.chainColourEdges.disabled;control.chainColourCount.disabled=!v('chainColour')||!['equal','quantile','zero'].includes(v('chainColourMethod'));
 visible(control.chainRefErrors.closest('label'),checkedReferences().length>0);
 const nuclearRows=dataset?.rows?.some(validChainNucleus);
 visible(control.chainParity.closest('label'),!generic||!!nuclearRows||v('chainParity')!=='all');
 visible(chainColours,!!v('chainColour'));
 for(const id of ['chain-bar-csv','chain-bar-svg'])visible(chainActions.querySelector('[data-studio-action="'+id+'"]'),!!v('chainColour'));
 const sigma=root.dataset.uncertaintyVisible!=='false';
 control.chainSigma.closest('label').hidden=!on('chainValues');
 chainNotice.textContent=sigma?words('Error bars and label text are independent. Data exports keep source uncertainties.','误差棒与标签文字独立，数据导出保留原始不确定度。'):words('Uncertainty text is off. Error bars remain independent.','不确定度文字已关闭。误差棒可单独设置。');
 chainWindow.querySelector('summary').textContent=words('Data ranges','数据范围')+' · '+[on(generic?'chainRangeXYX':'chainRangeX')?'X':'',on('chainRangeY')?'Y':''].filter(Boolean).join(' + ').replace(/^$/,words('Automatic','自动'));
 control.chainGaps.disabled=generic||!on('chainConnect');control.chainSigma.disabled=!on('chainValues')||root.dataset.uncertaintyVisible==='false';
}
function syncWorkspaceUI(){
 syncLayout();
 const active=chainActive();rangeArea.hidden=active;magicQuick.hidden=active;weightQuick.hidden=active;syncFormatOptions();host.dataset.studioWorkspace=active?'chain1d':'studio3d';chainPanel.hidden=!active;plotHost.hidden=active;detail.hidden=active;detailBar.hidden=active;
 for(const k of ['showSigma','notation'])moveField(k,active?chainText:canvasStyle);
 for(const child of quickGrid.children)if(child.matches('label')&&!child.contains(control.workspaceMode))visible(child,!active);
 for(const elem of [labelQuick,markerGuide,colourControls.parentElement,help,modeHint,advanced,detailBar])visible(elem,!active);
 for(const b of quickActions.querySelectorAll('[data-studio-action="enlarge-plot"],[data-studio-action="reset-view"]'))visible(b,!active);
 if(active){
  const keep=new Set([...chainKeys,...recordFilterKeys,'autoApplyFile','source','notation','showSigma','massQuantity','massCohort','comparisonView']);
  const candidates=settingsKeys.filter(k=>!keep.has(k)).map(k=>control[k]);
  const shared=new Set(['refresh','save-settings','load-settings','save-portable-session','open-input-editor','quick-copy-all','open-mass-editor','reset-record-filters','reset-filters']);
  for(const scope of [quickActions,advanced,shortcutBar,annotationActions])for(const b of scope.querySelectorAll('button[data-studio-action]'))if(!shared.has(b.dataset.studioAction))candidates.push(b);
  for(const a of candidates)if(a&&!disabled3D.has(a)){disabled3D.set(a,a.disabled);a.disabled=true;a.dataset.chainDisabled='true';}
 }else{for(const [a,prior] of disabled3D){a.disabled=prior;delete a.dataset.chainDisabled;}disabled3D.clear();}
 syncChainType();shortcutBar.hidden=active;if(!active)syncModeControls();
}
function referenceSources(){return sourceList.filter(s=>s.id==='ame'||s.id==='states'||s.id.startsWith('model:'));}
function referenceStyle(id){return referenceSettings.get(id)||{enabled:false,colour:id==='ame'?'#9ca3af':id==='states'?'#64748b':'#6b7280',opacity:.38,mode:'auto'};}
function checkedReferences(){return referenceSources().filter(s=>referenceStyle(s.id).enabled&&s.id!==values());}
function referenceAliases(){return {...W.quantities,be:W.quantities.BE,bea:W.quantities.BEA,ex:'Excitation energy',half_life_s:'Half-life',me:'Mass excess'};}
function rebuildReferenceControls(){
 if(!referenceList)return;
 referenceList.replaceChildren();
 for(const s of referenceSources()){
  const cfg=referenceStyle(s.id),row=mk('div',{class:'ns-grid','data-reference-source':s.id});
  const box=mk('input',{type:'checkbox',checked:cfg.enabled,'data-reference-check':s.id});
  const colour=mk('input',{type:'color',value:cfg.colour,'aria-label':localized(s.label)+' · '+WL('colour','颜色','väri','Farbe','色','couleur')});
  const opacity=mk('input',{type:'number',min:'.05',max:'1',step:'.05',value:cfg.opacity,'aria-label':localized(s.label)+' · '+WL('opacity','不透明度','peittävyys','Deckkraft','不透明度','opacité')});
  const mode=mk('select',{'aria-label':localized(s.label)+' · '+WL('geometry','形状','muoto','Form','形','forme')});opts(mode,[['auto',WL('Auto: curves / surface','自动：曲线／曲面','Automaattinen','Automatisch','自動','Automatique')],['points',WL('Points','点','Pisteet','Punkte','点','Points')],['line',WL('Curves','曲线','Käyrät','Kurven','曲線','Courbes')],['surface',WL('Surface','曲面','Pinta','Fläche','曲面','Surface')]],cfg.mode);
  const update=reload=>{referenceSettings.set(s.id,{enabled:box.checked,colour:colour.value,opacity:Math.max(.05,Math.min(1,C.number(opacity.value)??.38)),mode:mode.value});if(reload)requestRefresh();else scheduleRender();};
  box.onchange=()=>update(true);colour.onchange=opacity.onchange=mode.onchange=()=>update(false);
  row.append(mk('label',{class:'ns-check'},[box,document.createTextNode(localized(s.label))]),mk('label',{class:'ns-field'},[mk('span',{text:WL('Colour','颜色','Väri','Farbe','色','Couleur')}),colour]),mk('label',{class:'ns-field'},[mk('span',{text:WL('Opacity','透明度','Peittävyys','Deckkraft','不透明度','Opacité')}),opacity]),mode);
  referenceList.append(row);
 }
 const items=[['',WL('Auto — declared quantity only','自动 — 仅已声明物理量','Automaattinen — ilmoitettu suure','Automatisch — deklarierte Größe','自動 — 宣言済み物理量','Auto — grandeur déclarée')],...Object.entries(referenceAliases()).filter(([k])=>k!=='BE'&&k!=='BEA')];
 opts(referenceQuantitySelect,items,referenceQuantity);
}
async function loadReferenceLayers(token){
 const source=dataset,keys=chainActive()?[v('chainQuantity'),v('chainXColumn')]:[v('x'),v('y'),v('z'),...enabledExtras()];
 const results=await Promise.all(checkedReferences().map(async s=>{
  try{
   const columns=api.columns(s.id),mapping=new Map();
   for(const k of [...new Set(keys.filter(Boolean))]){
    const m=C.referenceAxisMapping(source,columns,[k],referenceAliases(),referenceQuantity);
    if(m)mapping.set(k,m[0]);
   }
   const compatible=chainActive()?mapping.has(v('chainQuantity'))&&(v('chainType')!=='xy'||mapping.has(v('chainXColumn'))):[v('z'),...enabledExtras()].some(z=>[v('x'),v('y'),z].every(k=>mapping.has(k)));
   if(!compatible)throw Error('No compatible plotted quantity / unit');
   const fields=[...new Set(['Z','N','A',...[...mapping.values()].map(m=>m.source)])].filter(k=>columns.some(c=>c.key===k)).sort(),cacheKey=s.id+'|'+fields.join(',');
   let promise=referenceCache.get(cacheKey);
   if(!promise){promise=api.read(s.id,fields,[]);referenceCache.set(cacheKey,promise);if(referenceCache.size>12)referenceCache.delete(referenceCache.keys().next().value);}
   let d;try{d=await promise;}catch(e){referenceCache.delete(cacheKey);throw e;}
   if(s.id==='ame'&&d.availability!=='ready')referenceCache.delete(cacheKey);
   return {id:s.id,label:s.label,mapping,rows:C.referenceRows(d.rows,[...mapping.values()],s.id)};
  }catch(e){return {id:s.id,label:s.label,error:String(e?.message||e)};}
 }));
 if(token!==seq)return false;
 mappedReferences=results.filter(x=>!x.error);
 if(referenceStatus)referenceStatus.textContent=results.length?results.map(x=>x.label+': '+(x.error||x.rows.length+' '+WL('source rows','源记录','riviä','Quellzeilen','行','lignes'))).join(' · '):'';
 return true;
}
function referenceGateRows(layer){
 const gate=root.zgGetCoordinateGate?.();
 return layer.rows.filter(r=>!gate?.enabled||C.validNuclearIdentity(r)&&window.ZGChainPlot.inCoordinateGate(gate,r.Z,r.N));
}
function referencePanels(panel,view){
 return mappedReferences.filter(l=>referenceStyle(l.id).enabled&&panel.keys.every(k=>l.mapping.has(k))).map(l=>{
  const p=C.prepare(referenceGateRows(l),{keys:panel.keys,scales:panel.scales,limits:[rangeFor('rangeX'),rangeFor('rangeY'),panel.keys[2]===v('z')?rangeFor('rangeZ'):[]],parity:v('parity'),measured:on('measured'),colourKey:panel.keys[2]});
  const prep=plotViewData({...panel,prep:p},view).prep;
  return {id:l.id,label:l.label,style:referenceStyle(l.id),prep};
 });
}
function chainReferenceLayers(o){
 return mappedReferences.filter(l=>referenceStyle(l.id).enabled&&l.mapping.has(o.quantity)&&(o.type!=='xy'||l.mapping.has(o.xKey))).map(l=>{
  const style=referenceStyle(l.id),rows=referenceGateRows(l);
  const labelled=rows.map(r=>({...r,source:l.label+' · '+r.source}));
  return {id:l.id,label:l.label,style,chain:prepareStudioChain(labelled,{...o,colourKey:'',connectXY:style.mode==='line'||style.mode==='surface'})};
 });
}
function exportReferenceRows(format){
 let data=[];
 if(chainActive()){
  if(!chainData||loading||dirty)throw Error('No prepared chain');
  const o=chainOptions();for(const l of chainReferenceLayers(o)){
   const t=C.chainExportRows(l.chain,o.quantityLabel,o.unit,hiddenChainSeries,{});if(!data.length)data.push(['reference_layer',...t.headers]);for(const r of t.rows)data.push([l.id,...r]);
  }
 }else{
  const p=prepared[active],view=v('exportView')||'main';if(!p||loading||dirty)throw Error('No prepared panel');
  const d=plotViewData(p,view);for(const l of referencePanels(p,view)){
   const [head,...rows]=C.exportRows(l.prep,d.labels,d.units,d.scales);if(!data.length)data.push(['reference_layer',...head]);for(const r of rows)data.push([l.id,...r]);
  }
 }
 if(data.length<2)throw Error('No compatible reference rows for this view');
 if(format==='xlsx')save(new Blob([C.xlsx(data)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'reference-rows.xlsx');
 else save(new Blob([C.delimited(data[0],data.slice(1),format==='txt'?'\t':',')],{type:'text/plain;charset=utf-8'}),'reference-rows.'+format);
}
function chainOptions(){
 const type=v('chainType'),q=col(v('chainQuantity')),c=col(v('chainColour')),x=col(v('chainXColumn'));
 const [xMin,xMax]=rangeFor(type==='xy'?'chainRangeXYX':'chainRangeX'),[yMin,yMax]=rangeFor('chainRangeY');
 const colourConfig={roundOut:on('chainRoundOut'),method:v('chainColourMethod'),count:v('chainColourCount'),edges:v('chainColourEdges'),lo:v('chainColourMin'),hi:v('chainColourMax'),boundary:v('chainColourBoundary')};
 return {extraChains:v({isotope:'chainExtraZ',isotone:'chainExtraN',isobar:'chainExtraA'}[type])||'',referenceErrors:on('chainRefErrors'),viewport:chainViewState(),selectionRing:on('chainRing'),selectionLabel:on('chainPickLabel'),selectedRow:chainData?.points[chainPickIndex]?.row,type,fixed:type==='isotope'?v('chainFixedZ'):type==='isotone'?v('chainFixedN'):v('chainFixedA'),coordinate:v('chainCoordinate'),xKey:v('chainXColumn'),xScale:v('chainXScale'),xErrors:type==='xy'&&on('chainXErrors'),xLabel:displayColumn(x),xUnit:x.unit||'',xInteger:isPlotInteger(x.key,x.label),connectXY:on('chainXYConnect'),quantity:v('chainQuantity'),colourKey:v('chainColour'),numericPalette:v('chainColourPalette'),colourConfig,colourLabel:v('chainColour')?label(v('chainColour')):'',colourUnit:c.unit||'',colourBar:on('chainColourBar'),scale:v('chainScale'),state:v('chainState'),measured:on('chainMeasured'),connectGaps:on('chainGaps')&&on('chainConnect'),xMin,xMax,yMin,yMax,quantityLabel:displayColumn(q),unit:q.unit||'',connect:type==='xy'?on('chainXYConnect'):on('chainConnect'),errors:on('chainErrors'),points:on('chainPoints'),legend:on('chainLegend'),labelNames:on('chainNames'),labelValues:on('chainValues'),labelSigma:on('chainSigma')&&root.dataset.uncertaintyVisible!=='false',notation:root.dataset.uncertaintyNotation||'parentheses',highlight:v('chainHighlight'),palette:v('chainPalette'),font:cap('chainFont',12,9,24),size:cap('chainSize',4,1,14),line:cap('chainLine',1.2,.3,5),dark:on('chainDark'),grid:on('chainGrid'),axisTitlePosition:v('axisTitlePosition'),tickLabels:on('chainTicks'),titleVisible:on('chainTitleVisible'),hiddenSeries:[...hiddenChainSeries],emptyText:type==='xy'?CL.xyNone:CL.none,flagLegend:CL.flag,duplicateLegend:CL.duplicate};
}
function chainInspectRecord(i){
 chainPickIndex=Number.isInteger(i)&&i>=0&&i<(chainData?.points.length||0)?i:-1;set('chainRecord',chainPickIndex<0?'':String(chainPickIndex));
 const p=chainData?.points[chainPickIndex];chainDetail.textContent=p?[p.row.label,p.row.state?'['+p.row.state+']':'',p.row.source,p.row.reference,p.row.id,chainData.type==='xy'?label(chainData.xKey)+': '+formatD(p.xDatum,label(chainData.xKey),true):chainData.coordinate+' = '+p.x,label(chainData.quantity)+': '+formatD(p.datum,label(chainData.quantity),true),p.datum.basis,chainData.colourKey?label(chainData.colourKey)+': '+formatD(p.colourDatum,label(chainData.colourKey),true):''].filter(Boolean).join(' · '):CL.record;
}
chainRecord.onchange=()=>{chainInspectRecord(chainRecord.value===''?-1:Number(chainRecord.value));scheduleRender();};
chainCanvas.onclick=e=>{if(!chainScene)return;const b=chainCanvas.getBoundingClientRect(),p=R.hitTest(chainScene,(e.clientX-b.left)*chainScene.width/b.width,(e.clientY-b.top)*chainScene.height/b.height,18)?.point;chainInspectRecord(p?chainData.points.indexOf(p):-1);chainCanvas.focus({preventScroll:true});scheduleRender();};
function renderChain(){
 if(!chainActive()||!dataset||values()==='empty'||loading||dirty)return;syncChainType();
 try{
  const o=chainOptions(),gate=root.zgGetCoordinateGate?.(),all=dataset.rows||[],nuclear=all.some(validChainNucleus),gateActive=!!gate?.enabled&&(o.type!=='xy'||nuclear),pre=filterSourceRows(all),rows=gateActive?pre.rows.filter(r=>validChainNucleus(r)&&window.ZGChainPlot.inCoordinateGate(gate,r.Z,r.N)):pre.rows;
  const previous=chainData?.points[chainPickIndex]?.row;
  chainData=prepareStudioChain(rows,o);
  chainPickIndex=previous?chainData.points.findIndex(p=>p.row===previous&&!hiddenChainSeries.has(p.seriesId)):-1;
  o.selectedRow=chainData.points[chainPickIndex]?.row;chainData.excluded={...chainData.excluded,...Object.fromEntries(Object.entries(pre.excluded).map(([k,x])=>['data_'+k,x])),sharedCoordinateGate:pre.rows.length-rows.length};
  const w=Math.max(300,Math.round(chainCanvas.getBoundingClientRect().width)||960),h=Math.max(380,Math.round(w*.48)),dpr=Math.min(2,window.devicePixelRatio||1);
  o.referenceChains=chainReferenceLayers(o);chainScene=R.buildChain(chainData,o,w,h);chainCanvas.width=Math.round(chainScene.width*dpr);chainCanvas.height=Math.round(chainScene.height*dpr);chainCanvas.style.aspectRatio=chainScene.width+' / '+chainScene.height;R.canvas(chainScene,chainCanvas.getContext('2d'),dpr);
  const focus=document.activeElement?.dataset?.chainSeriesId;
  chainSeriesList.replaceChildren(...chainScene.series.map(s=>{const box=mk('input',{type:'checkbox',checked:s.visible,'data-chain-series-id':s.id}),l=mk('label',{class:'ns-check'},[box,document.createTextNode(localized(s.label)+' ('+s.count+')')]);box.onchange=()=>{if(box.checked)hiddenChainSeries.delete(s.id);else hiddenChainSeries.add(s.id);scheduleRender();};if(focus===s.id)queueMicrotask(()=>box.focus());return l;}));
  opts(chainRecord,[['','—'],...chainData.points.map((p,i)=>[String(i),p.row.label+' ['+(p.row.state||'?')+'] · '+p.row.source+' · '+p.row.id])],String(chainPickIndex));chainInspectRecord(chainPickIndex);
  const flagged=chainData.points.filter(p=>[p.xDatum,p.datum,p.colourDatum].some(q=>q?.estimated||q?.sigmaEstimated)).length;
  chainStatus.textContent=localPhrases((chainData.points.length&&!chainScene.rendered?words('No points in view. Press G to fit or show hidden series. ','当前视野中无点。按 G 适配或显示隐藏序列。 '):'')+sourceLabel()+' · '+(o.type==='xy'?o.xLabel:o.coordinate)+' × '+o.quantityLabel+' · '+o.viewport.zoom.toFixed(2)+'× · '+flagged+' # · '+chainData.points.length+' / '+all.length+' · '+chainScene.rendered+' visible primary · '+(chainScene.referenceRendered||0)+' reference · '+chainData.series.length+' series · '+chainScene.errorBars+' σ bars (X '+(chainScene.xErrorBars||0)+', Y '+(chainScene.yErrorBars||0)+') · '+chainScene.skippedErrors+' invalid log error intervals · '+chainData.ambiguous+' repeated coordinates'+(gateActive?' · shared N/Z gate active':gate?.enabled?' · N/Z gate not applied to non-nuclear table':''));
  chainCanvas.dataset.chainFlagged=String(flagged);chainCanvas.dataset.chainZoom=String(o.viewport.zoom);chainCanvas.dataset.chainExcluded=JSON.stringify(chainData.excluded);
  chainCanvas.dataset.chainReferenceRendered=String(chainScene.referenceRendered||0);chainCanvas.dataset.chainPoints=String(chainData.points.length);chainCanvas.dataset.chainRendered=String(chainScene.rendered);chainCanvas.dataset.chainSegments=String(chainScene.segments);chainCanvas.dataset.chainErrorBars=String(chainScene.errorBars);chainCanvas.dataset.chainXErrorBars=String(chainScene.xErrorBars||0);chainCanvas.dataset.chainYErrorBars=String(chainScene.yErrorBars||0);chainCanvas.dataset.chainType=chainData.type;chainCanvas.dataset.chainXColumn=chainData.coordinate;chainCanvas.dataset.chainYColumn=chainData.quantity;chainCanvas.dataset.chainDomain=JSON.stringify(chainScene.domains);chainCanvas.dataset.chainSeries=String(chainData.series.length);chainCanvas.dataset.chainColourMissing=String(chainScene.colourMissing);chainCanvas.dataset.chainColourFlagged=String(chainScene.colourFlagged);chainCanvas.dataset.chainColourDomain=JSON.stringify(chainScene.colourBar?.domain||null);chainCanvas.dataset.chainColourMethod=chainScene.colourBar?.mapping?.method||'';chainCanvas.dataset.chainColourClasses=String(chainScene.colourBar?.mapping?.method&&chainScene.colourBar.mapping.method!=='continuous'?chainScene.colourBar.mapping.edges.length+1:0);chainCanvas.dataset.chainExcluded=JSON.stringify(chainData.excluded);
  host.dataset.studioPoints=String(chainData.points.length);host.dataset.studioRendered=String(chainScene.rendered);host.dataset.studioBins='0';host.dataset.studioPanels='1';host.dataset.studioMode='chain1d';host.dataset.studioPlane='1d';host.dataset.studioPhase='complete';host.dataset.studioRevision=String(Number(host.dataset.studioRevision||0)+1);host.dataset.studioGate=root.dataset.nzGate||'';host.dataset.studioProjections='';
  state(chainData.points.length?'ready':'empty',CL.one);setModeHint();
 }catch(e){chainData=null;chainScene=null;for(const k of Object.keys(chainCanvas.dataset))if(k.startsWith('chain'))delete chainCanvas.dataset[k];chainInspectRecord(-1);opts(chainRecord,[['','—']],'');chainSeriesList.replaceChildren();chainCanvas.getContext('2d')?.clearRect(0,0,chainCanvas.width,chainCanvas.height);chainStatus.textContent=String(e?.message||e);host.dataset.studioPoints='0';host.dataset.studioRendered='0';state('error',chainStatus.textContent);}
}
function exportChain(format){
 if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;renderChain();}
 if(!chainActive()||!chainData||loading||dirty)throw Error('No prepared 1D data');
 const o=chainOptions(),table=C.chainExportRows(chainData,o.quantityLabel,o.unit,hiddenChainSeries,{label:o.colourLabel,unit:o.colourUnit});
 if(format==='csv'||format==='txt'){save(new Blob([C.chainDelimited(table,format==='csv'?',':'\t')],{type:'text/plain;charset=utf-8'}),'chain-1d.'+format);return;}
 if(format==='xlsx'){save(new Blob([C.xlsx([table.headers,...table.rows])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'chain-1d.xlsx');return;}
 o.referenceChains=chainReferenceLayers(o);const scene=provenanceScene(R.buildChain(chainData,o,960,560),valueCovariance(chainData.points,[v('chainQuantity')]));
 if(format==='bar-csv'||format==='bar-svg'){if(!scene.colourBar)throw Error('Select a finite independent colour field');if(format==='bar-csv'){const t=R.colourBarTable(scene.colourBar);save(new Blob([C.delimited(t.headers,t.rows)],{type:'text/csv;charset=utf-8'}),'chain-colour-bar.csv');}else save(new Blob([R.svg(R.standaloneColourBar(scene.colourBar,false))],{type:'image/svg+xml;charset=utf-8'}),'chain-colour-bar.svg');return;}
 if(format==='svg'){save(new Blob([R.svg(scene)],{type:'image/svg+xml;charset=utf-8'}),'chain-1d.svg');return;}
 const cv=document.createElement('canvas'),scale=Math.min(3,16384/scene.height,Math.sqrt(64000000/(scene.width*scene.height)));cv.width=Math.round(scene.width*scale);cv.height=Math.round(scene.height*scale);R.canvas(scene,cv.getContext('2d'),scale);
 if(format==='pdf'){window.zgExport.pdf(cv,'nuclide-studio-chain-1d');recordAction('output',words('PDF export requested','已请求 PDF 导出'));return;}
 cv.toBlob(b=>{if(b)save(b,'chain-1d.png');else actionError(Error('PNG export failed'));},'image/png');
}
control.workspaceMode.onchange=()=>{if(chainActive()&&dataset?.rows?.length&&!dataset.rows.some(validChainNucleus)){set('chainType','xy');set('chainState','all');}syncWorkspaceUI();chainPickIndex=-1;requestRefresh();};
control.chainType.onchange=()=>{fitChain();syncChainType();chainPickIndex=-1;scheduleRender();};
control.chainQuantity.onchange=()=>{fitChain();set('chainRangeY',false);set('chainYMin','');set('chainYMax','');set('chainScale','linear');chainPickIndex=-1;requestRefresh();};
 control.chainXColumn.onchange=()=>{set('chainXYXMin','');set('chainXYXMax','');fitChain();set('chainRangeXYX',false);set('chainXScale','linear');chainPickIndex=-1;requestRefresh();};
 control.chainColour.onchange=()=>{for(const [k,x] of Object.entries(chainColourDefaults))set(k,x);syncChainType();chainPickIndex=-1;requestRefresh();};
for(const k of Object.keys(chainDefaults).filter(k=>k!=='chainType'))control[k].onchange=()=>{
 if(['chainMeasured','chainFlagOnly','chainParity','chainMaxSigma','chainState','chainExtraN','chainExtraZ','chainExtraA'].includes(k))fitChain();
 if(k==='chainFlagOnly'&&on(k))set('chainMeasured',false);
 if(k==='chainMeasured'&&on(k))set('chainFlagOnly',false);
 if(['chainScale','chainXScale','chainCoordinate','chainFixedZ','chainFixedN','chainFixedA'].includes(k))fitChain();
 syncChainType();scheduleRender();};

 // Format-only templates, independently applicable to any current dataset.
 const FT={
 title:WL('Reusable figure format — keep current data','可复用图形格式（保留当前数据）','Uudelleenkäytettävä kuvaformaatti','Wiederverwendbares Abbildungsformat','再利用可能な図の形式','Format de figure réutilisable'),
 recipe:WL('Layout / style recipe','布局 / 样式配方','Asettelu / tyyli','Layout / Stil','配置・スタイル','Disposition / style'),
 apply:WL('Apply format only','仅应用格式','Käytä vain formaattia','Nur Format anwenden','形式のみ適用','Appliquer le format uniquement'),
 save:WL('Save figure format TXT','保存图形格式 TXT','Tallenna kuvaformaatti TXT','Abbildungsformat als TXT speichern','図形式 TXT を保存','Enregistrer le format TXT'),
 load:WL('Load figure format TXT','载入图形格式 TXT','Lataa kuvaformaatti TXT','Abbildungsformat TXT laden','図形式 TXT を読み込む','Charger le format TXT'),
 hint:WL('Changes appearance and explicit plot layout only. Source, numeric columns, units, data filters, uncertainty convention, colour mapping boundaries and chain selection stay unchanged. Full scientific examples still load their original source separately.','仅改变外观与明确的绘图布局。来源、数值列、单位、数据筛选、误差约定、色标边界和核素链选择不变。完整科学示例仍可单独载入原始来源。','Muuttaa vain ulkoasua ja kuvaajatyyppiä; lähde, sarakkeet ja rajaukset säilyvät.','Ändert nur Darstellung und Layout; Quelle, Spalten und Filter bleiben erhalten.','外観・配置のみ変更。データ、列、単位、選択条件は保持。','Modifie uniquement la présentation ; source, colonnes, unités et filtres sont conservés.'),
 applied:WL('Format applied; current scientific input retained.','格式已应用；当前科学输入已保留。','Formaatti käytetty; tiedot säilytetty.','Format angewandt; Daten erhalten.','形式を適用。データを保持。','Format appliqué ; données conservées.')
 };
 const formatBox=mk('details',{class:'ns-inline-help','data-studio-figure-format':''}),formatGrid=mk('div',{class:'ns-grid'});
 formatBox.append(mk('summary',{text:FT.title}),mk('p',{class:'zg-small',text:FT.hint}),formatGrid);quick.append(formatBox);
 select('formatRecipe',FT.recipe,[['','—']],'',formatGrid);
 const formatStatus=mk('p',{class:'zg-small',role:'status','data-studio-format-status':''});formatBox.append(formatStatus);
 function formatWorkspace(){return chainActive()?'chain1d':'studio3d';}
 function syncFormatOptions(){
  const entries=[['','—'],...(chainActive()?[]:[['scatter','3D scatter'],['columns','3D columns (current height statistic)'],['heat','2D single-record cell map'],['projection','2D XZ scatter'],['surface','Observed-grid surface'],['composite','3D + three projections']]),['paper','Publication'],['presentation','Presentation']];
  const previous=v('formatRecipe');opts(control.formatRecipe,entries.map(([k,l])=>[k,localized(l)]),entries.some(x=>x[0]===previous)?previous:'');
 }
 function applyFigureFormat(format){
  if(format.workspace!==formatWorkspace())throw Error('Choose the matching 1D or 3D / 2D workspace before applying this format');
  const q=C.validateFigureFormat(format.workspace,format.settings);
  // Validate all option values against the actual controls before changing any.
  for(const [k,x] of Object.entries(q.settings)){const el=control[k];if(!el)throw Error('Format control unavailable: '+k);if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===String(x)))throw Error('Format option unavailable: '+k);}
  for(const [k,x] of Object.entries(q.settings))set(k,x);
  if(!chainActive()){if(v('mode')==='hist3d')set('plane','3d');if(v('mode').startsWith('heat-')&&v('plane')==='3d')set('plane','xy');}
  formatStatus.textContent=FT.applied;scheduleRender();
 }
 button('apply-format-recipe',FT.apply,formatGrid,()=>{if(v('formatRecipe'))applyFigureFormat(C.figureRecipe(v('formatRecipe'),formatWorkspace()));});
 button('save-figure-format',FT.save,formatGrid,()=>{
  const workspace=formatWorkspace(),settings={};
  for(const k of Object.keys(C.figureFormatFields[workspace]))if(control[k])settings[k]=control[k].type==='checkbox'?on(k):v(k);
  // A field with a site-specific value outside the public format contract
  // is omitted, never silently replaced by another scientific setting.
  const safe={};for(const [k,x] of Object.entries(settings)){try{Object.assign(safe,C.validateFigureFormat(workspace,{[k]:x}).settings);}catch(e){console.warn('Format field omitted:',k);}}
  save(new Blob([C.figureFormatText(workspace,safe)],{type:'text/tab-separated-values;charset=utf-8'}),'figure-format-'+workspace+'.txt');
 });
 const formatFile=mk('input',{type:'file',accept:'.txt,.tsv','data-studio':'format-file','aria-label':FT.load});formatGrid.append(formatFile);
 button('load-figure-format',FT.load,formatGrid,()=>formatFile.click());
 let formatReadEpoch=0;
 formatFile.onchange=async()=>{const f=formatFile.files?.[0];if(!f)return;const epoch=++formatReadEpoch,before=seq,workspace=formatWorkspace();clearActionError();
  try{if(f.size>65536)throw Error('Figure format exceeds 64 KiB');const text=W.decodeInputText(new Uint8Array(await f.arrayBuffer()));
   if(epoch!==formatReadEpoch||before!==seq||workspace!==formatWorkspace())return;applyFigureFormat(C.readFigureFormat(text));
  }catch(e){if(epoch===formatReadEpoch)actionError(e);}finally{if(epoch===formatReadEpoch)formatFile.value='';}
 };
 // Reuse a selected visual example without fetching or replacing its dataset.
 button('apply-example-format',WL('Apply selected example layout only','仅应用所选示例的布局','Käytä vain esimerkin asettelua','Nur Beispiellayout anwenden','例の配置のみ適用','Appliquer seulement la disposition'),formatGrid,()=>{
  if(chainActive())throw Error('Example layouts belong to the 3D / 2D workspace');
  const ex=examples.find(x=>x[0]===v('examplePreset'));if(!ex)return;
  const p={mode:ex[3],plane:ex[3].startsWith('heat-')?'xy':'3d',palette:ex[5],zAspect:.70,barWidth:.86,composite:false};
  if(['e2markers','e2cells'].includes(ex[0]))Object.assign(p,{plane:'xy',sideBasis:'nuclear',sideMode:ex[3],'side-xy':true,'side-xz':true,'side-yz':true});
  if(['e2composite','e2shared'].includes(ex[0]))Object.assign(p,{composite:true,compositeMain:true,compositeLayout:'arranged',sideBasis:'nuclear',sideMode:'scatter',sharedLegend:ex[0]==='e2shared','composite-xy':true,'composite-xz':true,'composite-yz':true});
  if(['e2walls','e2frontwalls','d2n_walls'].includes(ex[0]))Object.assign(p,{plane:'3d',wallIndependent:true,wallLabels:true,'wall-xy':true,'wall-xz':true,'wall-yz':true});
  applyFigureFormat(C.validateFigureFormat('studio3d',p));
 });

let chainLastWidth=0;new ResizeObserver(entries=>{const w=Math.round(entries[0].contentRect.width);if(w!==chainLastWidth){chainLastWidth=w;if(chainActive()&&w>0&&ready&&!loading)scheduleRender();}}).observe(chainPanel);

 const modeDisabled=new Map();
 function syncModeControls(){
  if(chainActive())return;
  const modes=[v('mode')];for(const q of projectionIds)if(on('side-'+q)||on('composite')&&on('composite-'+q))modes.push(sideModeFor(q));
  const column=modes.includes('hist3d'),count=modes.includes('hist1d'),binned=column||modes.some(m=>m?.startsWith('heat-'));
  const disable=new Set([...(column?[]:['histMetric','histBase','histHeightScale','histTiles','histMarkers','barWidth','columnOpacity','barEdges']),...(count?[]:['histAxis']),...(binned&&v('colour')?[]:['colourStatistic'])]);
  for(const [k,prior] of modeDisabled)if(!disable.has(k)){control[k].disabled=prior;delete control[k].dataset.modeDisabled;modeDisabled.delete(k);}
  for(const k of disable){const a=control[k];if(a&&!modeDisabled.has(k)){modeDisabled.set(k,a.disabled);a.disabled=true;a.dataset.modeDisabled='true';}}
 }



 const hover=mk('div',{class:'ns-hover-inspect','data-studio-hover':'','aria-hidden':'true'});hover.hidden=true;content.append(hover);
 let selectedView='main';
 function binCaption(b){const range=(lo,hi)=>'['+fmt(lo)+', '+fmt(hi)+']';const parts=[b.x0Raw!=null?'X '+range(b.x0Raw,b.x1Raw):b.loRaw!=null?range(b.loRaw,b.hiRaw):'',b.y0Raw!=null?'Y '+range(b.y0Raw,b.y1Raw):'',localized('Count')+': '+fmt(b.count)];for(const k of ['height','value','height_sigma','single_sigma','mean','weightedMean','median','std','colour_value','colour_sigma','colour_n','colour_missing'])if(Object.hasOwn(b,k))parts.push(k+': '+fmt(b[k]));if(b.value_status==='multiple')parts.push(localized('Single value requires one finite record per cell; duplicates remain undefined. Counts and source rows are preserved.'));return parts.filter(Boolean).join(' · ');}
 function setModeHint(){if(chainActive()){modeHint.textContent=CL.inactive;return;}syncModeControls();control.labelUncertainty.disabled=!on('labelValues')||root.dataset.uncertaintyVisible==='false';const m=v('mode'),p=v('plane');const motion=m.startsWith('heat-')||m==='hist1d'?'Click or tap an occupied bin. Use the axis filters to select a smaller range.':p==='3d'||m==='hist3d'?'Drag to rotate. Shift-drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Click or tap a point or cell to inspect it.':'Drag to pan. Pinch or Ctrl/⌘-wheel to zoom. Fit restores the full range.';modeHint.textContent=(m==='hist3d'?localized(v('histMetric')==='value'?'Single-value columns show one finite source value per cell; grey outlines indicate undefined height.':'Count is records, not abundance. Other aggregates retain the original observable units; aggregate uncertainties are not inferred.')+' ':'')+localized(motion);}
 control.histMetric.title=localized('Count is records, not abundance. Other aggregates retain the original observable units; aggregate uncertainties are not inferred.');
 control.legend.title=localized('Hidden colour bars do not change the colour scale. Missing values are not zero; duplicate records need an explicitly chosen statistic.');
 setModeHint();

function syncCamera(){set('az',camera.az);set('el',camera.el);set('zoom',camera.zoom);set('panX',camera.panX||0);set('panY',camera.panY||0);}
function clearFilters(){resetRecordFilters();for(const k of ['xmin','xmax','ymin','ymax','zmin','zmax'])set(k,'');for(const k of ['rangeX','rangeY','rangeZ'])set(k,false);set('parity','all');set('measured',false);}
function resetStyle(){for(const k of projectionGroupKeys)set(k,k==='projectionSelectedGroups'?'':k==='projectionGroupColour'||k==='projectionGroupErrors'?false:'inherit');set('axisTitlePosition','auto');resetComposite();resetColourConfig();set('symbolLegend',false);for(const k of ['legendFlags','legendErrors','legendHighlights','legendOverlays','legendWalls','legendMissing'])set(k,true);set('legendQuantity',false);set('magicPointStyle','outline');set('magicGuideStyle','dashed');set('magicGuideWidth',.75);set('magicGuideOpacity',.70);set('suppressNuclideLabels','');set('customAnnotation','');set('showRowNotes',false);set('labelNames',true);set('labelUncertainty',true);root.zgSetUncertaintyDisplay?.(true,'parentheses');for(const k of ['mode','plane','palette','marker','size','opacity','line','font','bins','renderLimit','margin','binMode'])set(k,defaults[k]);for(const k of ['points','grid','axes','legend','selectedLabel','tickLabels','highlightLabel','magicGuideLabels'])set(k,true);for(const k of ['connect','gaps','dark','magicPoints','nuclideLabels','labelValues'])set(k,false);set('labelBudget',24);set('template','custom');set('width',2400);set('ratio',1.7);set('titleVisible',true);set('equalNuclear',true);set('exportView','main');set('heatOverlay',false);for(const q of ['xy','xz','yz']){set('side-'+q,false);set('wall-'+q,false);set('mark-'+q,true);set('wall-mark-'+q,true);set('bar-'+q,true);set('labels-'+q,true);set('side-mode-'+q,'inherit');}set('mark-3d',true);set('mark-walls',true);for(const [k,x] of Object.entries({histMetric:'count',histBase:'xy',histTiles:false,histMarkers:false,sideBasis:'axes',sideMode:'scatter',sideLegend:true,wallOffset:0,wallOpacity:.38,wallPoints:true,barOrientation:'horizontal'}))set(k,x);for(const [k,x] of Object.entries({fitScreen:true,plotHeight:560,sideHeight:480,sideLayout:'wide',zAspect:.85,barWidth:.84,columnOpacity:.98,barEdges:true,autoMarker:true,overlayScale:.65,overlayOpacity:.75,magicGuides:false,highlightNuclide:''}))set(k,x);set('histAxis',2);set('errorMode','selected');set('group','Z');resetCameras();}
function selections(){return [v('x'),v('y'),v('z')];}
function enabledExtras(){return on('multi')?[v('extra1'),v('extra2'),v('extra3')].filter(k=>k&&k!==v('z')):[];}
function allKeys(){const p=recordFilterPlan(),extra=p?[...p.gates.map(g=>g.key),p.qualityKey,...p.pairingKeys]:[];return [...new Set(selections().concat(enabledExtras(),v('colour'),v('sizecol'),effectiveWeightKey(),v('chainQuantity'),v('chainColour'),v('chainXColumn'),extra).filter(Boolean))];}
function activeOverlays(){return overlayKeys.map(x=>x[0]).filter(k=>on('ov-'+k));}
function cols(){return dataset?.columns||[];}
function col(k){return cols().find(c=>c.key===k)||{key:k,label:k,unit:''};}
function displayColumn(c){const raw=c.label,name=c.unit&&raw.endsWith(' ['+c.unit+']')?raw.slice(0,-c.unit.length-3):c.unit&&raw.endsWith(' ('+c.unit+')')?raw.slice(0,-c.unit.length-3):raw,q=dataset?.observableLabel||'Observable',edition=dataset?.rows?.find(r=>r.referenceEdition)?.referenceEdition||'AME';return name==='value'&&dataset?.observableLabel?q:name==='ame_value'?edition+' · '+q:name==='ame_value_sigma'?'σ('+edition+' · '+q+')':name==='original_value'?words('Saved original','保存的原值')+' · '+q:name==='delta'?words('New − reference','新值 − 基准')+' · '+q:name==='stencil_shift'?words('Same-stencil shift','相同质量组合差值')+' · '+q:name==='baseline_value'?words('Original input','原输入')+' · '+q:name==='sigma'&&dataset?.observableLabel?'σ('+q+')':C.columnParts(name,c.unit).name;}
function label(k){const c=col(k);return C.columnCaption(displayColumn(c),c.unit,true);}
function populateColumns(columns,resetAxes=false,priorChainColumn=null,priorChainColour=null,priorChainX=null){
 const choices=columns.map(c=>[c.key,C.columnCaption(displayColumn(c),c.unit,true)]);
 if(!choices.length)throw Error('No columns available');
 const previous=Object.fromEntries(axisKeys.map(k=>[k,v(k)]));
 const has=k=>choices.some(x=>x[0]===k);
 // API source descriptors may arrive before their rows. Only the complete
 // N/Z descriptor pair can supply provisional nuclear defaults in that case.
 const nuclear=dataset?.rows?.length?dataset.rows.some(C.validNuclearIdentity):columns.some(c=>c.key==='N')&&columns.some(c=>c.key==='Z');
 const [defX,defY,defZ]=C.defaultPlotAxes(columns,nuclear);
 for(const [k,d] of [['x',defX],['y',defY],['z',defZ]])opts(control[k],choices,!resetAxes&&has(previous[k])?previous[k]:d);
 const compatible=priorChainColumn?columns.find(c=>c.label===priorChainColumn.label&&(c.unit||'')===(priorChainColumn.unit||''))?.key:null;
 const chainKey=!resetAxes&&has(previous.chainQuantity)?previous.chainQuantity:compatible||(v('chainType')==='xy'?defY:defZ);
 opts(control.chainQuantity,choices,chainKey);
 const compatibleX=priorChainX?columns.find(c=>c.label===priorChainX.label&&(c.unit||'')===(priorChainX.unit||''))?.key:null;
 opts(control.chainXColumn,choices,!resetAxes&&has(previous.chainXColumn)?previous.chainXColumn:compatibleX||defX);
 if(resetAxes&&priorChainX&&!compatibleX){set('chainXYXMin','');set('chainXYXMax','');fitChain();set('chainRangeXYX',false);set('chainXScale','linear');}
 const compatibleColour=priorChainColour?columns.find(c=>c.label===priorChainColour.label&&(c.unit||'')===(priorChainColour.unit||''))?.key:null;
 opts(control.chainColour,[['',chainSeriesLabel],...choices],!resetAxes&&has(previous.chainColour)?previous.chainColour:compatibleColour||'');
 if(resetAxes&&priorChainColour&&!compatibleColour)for(const [k,x] of Object.entries(chainColourDefaults))set(k,x);
 if(resetAxes&&priorChainColumn&&!compatible){fitChain();set('chainRangeY',false);set('chainYMin','');set('chainYMax','');set('chainScale','linear');}
 opts(control.colour,[['',localized('Same as panel Z')],...choices],!resetAxes&&has(previous.colour)?previous.colour:'');
 opts(control.sizecol,[['',localized('Fixed size')],...choices],!resetAxes&&has(previous.sizecol)?previous.sizecol:'');
 opts(control.weight,[['',localized('Unit weight')],...choices],!resetAxes&&has(previous.weight)?previous.weight:'');if(resetAxes)set('weightEnabled',false);
 populateRecordColumns(choices,previous,resetAxes);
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
// Explicit physical identifiers for reviewed built-in example files.
function reviewedReferenceQuantity(filename){
 const fixed={
  'AME2026_ground_state_mass_excess.csv':'me','AME2026_binding_energy_per_nucleon.csv':'bea',
  'AME2026_neutron_separation_energy.csv':'sn','AME2026_proton_separation_energy.csv':'sp',
  'AME2026_two_neutron_separation_energy.csv':'s2n','AME2026_S2n_scientific_example.csv':'s2n','AME2026_two_proton_separation_energy.csv':'s2p',
  'AME2026_Q_beta_minus.csv':'qbm','AME2026_Q_electron_capture.csv':'qec','AME2026_Q_beta_plus.csv':'qbp','AME2026_Q_alpha.csv':'qa',
  'AME2026_Q_double_beta_minus.csv':'q2bm','AME2026_Q_double_EC.csv':'q2ec','AME2026_Q_quadruple_beta_minus.csv':'q4bm',
  'AME2026_Q_EC_proton.csv':'qep','AME2026_Q_beta_minus_1n.csv':'qbmn','AME2026_Q_d_alpha.csv':'qda','AME2026_Q_p_alpha.csv':'qpa','AME2026_Q_n_alpha.csv':'qna',
  'NUBASE2026_first_long_lived_isomer.csv':'ex','NUBASE2026_ground_state_half_life.csv':'half_life_s',
  'AME2026_dVpn_94Ag_region.csv':'vpn','Literature_94Ag_dVpn_ft_2026.csv':'vpn','UserScenario_100Sn_S2n.csv':'s2n','UserScenario_94mAg_Ex.csv':'ex',
  'Li6_11_AMe2026_halo_charge_radii.csv':'s2n','LiveChart_ground_state_magnetic_moment.csv':'mu','LiveChart_ground_state_charge_radius.csv':'rms'
 };
 const derived=scientificPresets.find(x=>x.file===filename&&x.mass_filter)?.mass_filter?.quantity;
 return comparisonQuantities[filename]||comparisonSpec[filename]?.[0]||fixed[filename]||(derived&&Object.hasOwn(W.quantities,derived)?derived:'');
}
async function loadExample(id){
 const p=exampleMap.get(id);if(!p)throw Error('Unknown example');
 const base=root.querySelector('[data-nc-example-base]')?.dataset.ncExampleBase;if(!base)throw Error('Example data unavailable');
 if(!/^[A-Za-z0-9_]+\.csv$/.test(p.filename))throw Error('Invalid example filename');
 const url=new URL(p.filename,new URL(base,document.baseURI));if(url.origin!==location.origin)throw Error(WL('The example is not part of this website','该示例不属于本网站','Esimerkki ei kuulu tähän sivustoon','Das Beispiel gehört nicht zu dieser Website','この例は本サイトのものではありません','Cet exemple ne fait pas partie de ce site'));
 const inputRaw=await readExampleText(url);let d={...C.importTable(inputRaw,p.label),inputRaw},note=p.note||'';
 // Older cached catalogues predate AMDC coverage for these 21 snapshots.
 if(p.filename.startsWith('AME2026_derived_'))note=note.replace('diagonal primitive covariance only','AMDC covariance for covered masses and independent uncovered inputs, diagonal when none are covered');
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
 return {...d,referenceQuantityId:reviewedReferenceQuantity(p.filename),edition:p.filename.startsWith('AME2026_')?'AME2026':p.filename.startsWith('NUBASE2026_')?'NUBASE2026':p.filename.startsWith('NuDat3_')?'NuDat3 historical snapshot (exact evaluation edition not asserted)':'snapshot',availability:'source snapshot',precision:'source',note,reference:p.source||'',observableLabel:(scientificPresets.find(x=>x.mass_filter&&x.file===p.filename)?.observable)|| (p.filename.includes('E2plus')?'E(2₁⁺)':({"AME2026_ground_state_mass_excess.csv":"Mass excess","AME2026_binding_energy_per_nucleon.csv":"Binding energy per nucleon","AME2026_Q_beta_minus.csv":"Q(β⁻)","AME2026_two_proton_separation_energy.csv":"S₂ₚ","AME2026_Q_alpha.csv":"Q(α)","AME2026_Q_double_beta_minus.csv":"Q(2β⁻)","AME2026_Q_EC_proton.csv":"Q(ECp)","AME2026_Q_beta_minus_1n.csv":"Q(β⁻n)","AME2026_neutron_separation_energy.csv":"Sₙ","AME2026_proton_separation_energy.csv":"Sₚ","AME2026_Q_quadruple_beta_minus.csv":"Q(4β⁻)","AME2026_Q_d_alpha.csv":"Q(d,α)","AME2026_Q_p_alpha.csv":"Q(p,α)","AME2026_Q_n_alpha.csv":"Q(n,α)","AME2026_Q_electron_capture.csv":"Q(EC)","AME2026_Q_double_EC.csv":"Q(2EC)","AME2026_Q_beta_plus.csv":"Q(β⁺)","NUBASE2026_ground_state_half_life.csv":"Ground-state half-life",'AME2026_dVpn_94Ag_region.csv':'δVₚₙ · AME2026-derived','Literature_94Ag_dVpn_ft_2026.csv':'δVₚₙ · ft-estimated 94Ag ground-state mass (not directly measured)','UserScenario_100Sn_S2n.csv':'S₂ₙ · user-defined scenario (not measured)','UserScenario_94mAg_Ex.csv':'Eₓ · user-defined scenario (not measured)','Li6_11_AMe2026_halo_charge_radii.csv':'S₂ₙ','AME2026_S2n_scientific_example.csv':'S₂ₙ','NUBASE2026_first_long_lived_isomer.csv':'First eligible isomer Eₓ','LiveChart_ground_state_magnetic_moment.csv':'Magnetic moment μ','LiveChart_ground_state_charge_radius.csv':'RMS charge radius'})[p.filename]||p.label.replace(/^NuDat 3 · /,''))};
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
 return {...joined,source:id,edition,precision:'full source values',availability:'matched ground-state coordinates',note:'Both signed differences available: External − reference and reference − external. Cross-source covariance unavailable; marginal uncertainties remain separate.'+(name.startsWith('JYFLTRAP_2021_2026')?' Selected measurement compilation includes provisional entries.':''),reference:p.source||''};
}

async function changeSource(resetAxes=true,renderNow=true){
 if(values()==='empty'){clearActiveData();return;}
 const priorChainColumn=dataset?.columns?.find(c=>c.key===v('chainQuantity')),priorChainColour=dataset?.columns?.find(c=>c.key===v('chainColour')),priorChainX=dataset?.columns?.find(c=>c.key===v('chainXColumn'));if(resetAxes)fitChain();const token=++seq,id=values();loading=true;host.dataset.studioPhase='source';state('loading',sourceLabel());selected=null;selectedBin=null;prepared=[];scenes=[];plotHost.replaceChildren();
 try{
  if(id==='local'){if(!localData)throw Error('Apply a local table first');dataset=localData;}
  else if(id.startsWith('example:')||id.startsWith('compare:')){const d=await (id.startsWith('compare:')?loadComparison(id):loadExample(id));if(token!==seq)return;dataset=d;}
  else dataset={columns:api.columns(id),rows:[],source:id};
  if(token!==seq)return;
  dataset=C.scienceData({...dataset,selectionId:id});if(resetAxes)for(const q of layerIds)for(const a of ['x','y','z'])set('axis-caption-'+q+'-'+a,'');populateColumns(dataset.columns,resetAxes,priorChainColumn,priorChainColour,priorChainX);
  if(resetAxes&&id==='example:Paper_view_6.csv'){
    const x=dataset.columns.find(c=>c.label==='N_plot');
    if(!x)throw Error('Missing K midpoint column N_plot');
    set('x',x.key);set('axis-caption-main-x','N + ½');set('axis-caption-main-z','Kₙ');
  }
  if(resetAxes&&dataset.rows?.length&&!dataset.rows.some(validChainNucleus)){set('chainType','xy');set('chainState','all');}loading=false;if(renderNow)await refresh();
 }catch(e){if(token===seq)fail(e);}
}
async function refresh(){
 if(!ready||!dataset||values()==='empty'||loading)return;
 const token=++seq,id=values();
 try{const keys=allKeys();if(!keys.length){loading=false;state('empty',words('Choose data columns','选择数据列'));return;}loading=true;host.dataset.studioPhase='read';state('loading',sourceLabel());
  if(id!=='local'&&!id.startsWith('example:')&&!id.startsWith('compare:')){const d=await api.read(id,C.scienceBaseKeys(keys),activeOverlays());if(token!==seq)return;dataset=C.scienceData({...d,selectionId:id});}
  if(token!==seq)return;
  if(!await loadReferenceLayers(token)||token!==seq)return;
  host.dataset.studioPhase='prepare';
  reviewScientificRows(dataset.rows||[],[...C.scienceBaseKeys(keys),...keys].filter(k=>(dataset.rows||[]).some(r=>Object.hasOwn(r.values||{},k))));
  if(chainActive()){loading=false;dirty=false;chainPickIndex=-1;sourceInfo.textContent=[t(68)+': '+sourceLabel(),dataset.edition,dataset.precision||'full',dataset.availability,dataset.note,dataset.reference].filter(Boolean).join(' · ');renderChain();return;}
   const limits=['rangeX','rangeY','rangeZ'].map(rangeFor);
  if(limits.some(([a,b])=>a!==null&&b!==null&&a>b))throw Error('Minimum must not exceed maximum');
  const scale=['xscale','yscale','zscale'].map(v),zkeys=[v('z'),...new Set(enabledExtras())];
  const gate=root.zgGetCoordinateGate?.(),sourceRows=dataset.rows;
  const pre=filterSourceRows(sourceRows),nuclear=sourceRows.some(r=>Number.isInteger(r.Z)&&Number.isInteger(r.N)&&r.A===r.Z+r.N),gatedRows=gate?.enabled&&nuclear?pre.rows.filter(r=>window.ZGChainPlot.inCoordinateGate(gate,r.Z,r.N)):pre.rows;
  const gateExcluded=pre.rows.length-gatedRows.length;
  prepared=zkeys.map(z=>{const keys=[v('x'),v('y'),z],colourKey=v('colour')||z,p=C.prepare(gatedRows,{keys,scales:scale,limits:z===v('z')?limits:[limits[0],limits[1],[]],parity:v('parity'),measured:on('measured'),colourKey,extraFlagKeys:[v('sizecol'),effectiveWeightKey()].filter(Boolean)});p.total=sourceRows.length;p.excluded={...p.excluded,...Object.fromEntries(Object.entries(pre.excluded).map(([k,x])=>['data_'+k,x])),coordinateGate:gateExcluded};return {keys,scales:scale,colourKey,prep:p};});
  if(on('common')&&prepared.length>1){for(const q of prepared){q.preCommonCount=q.prep.points.length;q.sourceCount=q.prep.total;}const cohort=new Set(prepared[0].prep.points.map(p=>p.row));for(const q of prepared.slice(1)){const keep=new Set(q.prep.points.map(p=>p.row));for(const row of cohort)if(!keep.has(row))cohort.delete(row);}for(const q of prepared){const before=q.prep;const shared=C.prepare(gatedRows.filter(row=>cohort.has(row)),{keys:q.keys,scales:scale,colourKey:q.colourKey});shared.total=before.total;shared.excluded={...before.excluded,cohort:before.points.length-shared.points.length};q.prep=shared;}}
  const old=Number(v('active'))||0;opts(control.active,prepared.map((p,i)=>[String(i),t(65)+' '+(i+1)+' · '+col(p.keys[2]).label]),String(Math.min(old,prepared.length-1)));active=Number(v('active'))||0;
  selected=null;selectedBin=null;dirty=false;loading=false;sourceInfo.textContent=[t(68)+': '+sourceLabel(),dataset.edition,dataset.precision||'full',dataset.availability,dataset.note,dataset.reference].filter(Boolean).join(' · ');
  rebuildPanels();render();showDetail();
 }catch(e){if(token===seq)fail(e);}
}
function requestRefresh(){syncLayout();if(!ready||!dataset||values()==='empty'||dataset.selectionId!==values())return;seq++;loading=false;refresh();}

function plotViewData(panel,view='main'){
 const keys=panel.keys,labels=keys.map(k=>displayColumn(col(k))),units=keys.map(k=>col(k).unit),scales=panel.scales,integerAxes=keys.map(k=>dataset.selectionId==='example:Paper_view_6.csv'&&col(k).label==='N_plot'?'half':isPlotInteger(k,col(k).label));
 const adjust=(base,names)=>view==='main'?base:base.map((s,i)=>['N','Z','A'].includes(names[i])?'linear':v('projectionScale-'+view+'-'+['x','y','z'][i])==='inherit'?s:v('projectionScale-'+view+'-'+['x','y','z'][i]));
 if(view!=='main'&&v('sideBasis')==='nuclear'){
  const pair={xy:'nz',xz:'na',yz:'za'}[view],xy=C.nuclearPairs[pair];
  if(!xy)throw Error('Unknown physical projection');
  const base=['linear','linear',scales[2]],ss=adjust(base,[...xy,labels[2]]),raw=C.nuclearPlane(panel.prep,pair);return {prep:ss.every((x,i)=>x===base[i])?raw:C.projectionRescale(raw,ss),labels:[...xy,labels[2]],units:['','',units[2]],scales:ss,integerAxes:[true,true,integerAxes[2]],plane:'xy',title:xy.join('–')};
 }
 const ss=adjust(scales,labels);return {prep:ss.every((x,i)=>x===scales[i])?panel.prep:C.projectionRescale(panel.prep,ss),labels,units,scales:ss,integerAxes,plane:view==='main'?'xy':view,title:view==='main'?'Main':view.toUpperCase()};
}
function styleOptions(panel,index,view='main'){
 const d=plotViewData(panel,view),{labels,units,scales,integerAxes}=d,mode=view==='main'?v('mode'):sideModeFor(view),plane=mode==='hist3d'?'3d':view==='main'?v('plane'):d.plane,markPlane=view==='main'?(mode==='hist3d'?v('histBase'):mode.startsWith('heat-')&&plane==='3d'?'xy':plane):view;
 const contextTitle=values()==='local'?words('Local input / scenario','本地输入 / 场景'):values().startsWith('example:AME2026_derived_')?['AME2026-derived',valueCovariance(d.prep.points,panel.keys)?.title].filter(Boolean).join(' · '):values().startsWith('example:AME2026_')?'AME2026':values().startsWith('example:NUBASE2026_')?'NUBASE2026':values().startsWith('example:NuDat3_')?'NuDat snapshot':values().startsWith('example:Synthetic_')?'Synthetic demonstration':values().startsWith('example:UserScenario_')?'Hypothetical — not measured':values().startsWith('example:Literature_94Ag_dVpn')?'Literature ft estimate — not direct':values()==='ame'?String(root.dataset.activeEvaluation||'2026').replace(/^AME/,'AME'):'',overlayKeys=activeOverlays(),markersOn=on('mark-'+markPlane),mainView=view==='main',markerOverride=mainView?'inherit':v('side-marker-'+view),sizeMultiplier=mainView?1:cap('side-size-'+view,1,.4,2.5),opacityMultiplier=mainView?1:cap('side-opacity-'+view,1,.1,1);
 return {referenceLayers:referencePanels(panel,view),camera:{...cameraFor(view)},mode,plane,scales,labels,units,integerAxes,colourOptions:colourOptions(),colourColumnSelected:!!v('colour'),colourKey:panel.colourKey,colourStatistic:appliedColour.colourStatistic,symbolLegend:on('symbolLegend')&&mainView,legendFlags:on('legendFlags'),legendErrors:on('legendErrors'),legendHighlights:on('legendHighlights'),legendOverlays:on('legendOverlays'),legendWalls:on('legendWalls'),legendMissing:on('legendMissing'),legendQuantity:on('legendQuantity'),magicPointStyle:v('magicPointStyle'),magicGuideStyle:v('magicGuideStyle'),magicGuideWidth:cap('magicGuideWidth',.75,.4,2.5),magicGuideOpacity:cap('magicGuideOpacity',.7,.15,1),axisCaptions:['x','y','z'].map((a,i)=>i===2&&index!==0?'':v('axis-caption-'+view+'-'+a)),pointLabelsEnabled:mainView||on('labels-'+view),histHeightScale:v('histHeightScale'),colourInteger:isPlotInteger(panel.colourKey,col(panel.colourKey).label),binMode:v('binMode'),histMetric:v('histMetric'),histBase:view==='main'?v('histBase'):d.plane,histTiles:on('histTiles'),histMarkers:on('histMarkers'),equalNuclear:on('equalNuclear'),wallOffset:cap('wallOffset',0,0,.25),wallOpacity:cap('wallOpacity',.38,.05,1),wallOffsets:on('wallIndependent')?Object.fromEntries(projectionIds.map(q=>[q,cap('wall-offset-'+q,0,0,.25)])):null,wallOpacities:on('wallIndependent')?Object.fromEntries(projectionIds.map(q=>[q,cap('wall-opacity-'+q,.38,.05,1)])):null,wallLabels:on('wallLabels'),wallLabelVisible:Object.fromEntries(projectionIds.map(q=>[q,on('wall-label-'+q)])),wallLabelX:Object.fromEntries(projectionIds.map(q=>[q,cap('label-x-'+q,0,-120,120)+cap('wall-label-x-'+q,0,-120,120)])),wallLabelY:Object.fromEntries(projectionIds.map(q=>[q,cap('label-y-'+q,0,-120,120)+cap('wall-label-y-'+q,0,-120,120)])),wallMarkerSize:Object.fromEntries(projectionIds.map(q=>[q,cap('wall-size-'+q,1,.5,5)])),wallLineWidth:Object.fromEntries(projectionIds.map(q=>[q,cap('wall-line-'+q,.8,.2,3)])),wallMarkerShape:Object.fromEntries(projectionIds.map(q=>[q,v('wall-shape-'+q)])),wallMarkerOutline:Object.fromEntries(projectionIds.map(q=>[q,on('wall-outline-'+q)])),wallForeground:Object.fromEntries(projectionIds.map(q=>[q,on('wall-front-'+q)])),mainGeometry:!mainView||on('mainGeometry'),wallPoints:on('wallPoints'),margin:cap('margin',.03,0,.18),zAspect:cap('zAspect',.85,.35,2.5),barWidth:cap('barWidth',.84,.2,1),barEdges:on('barEdges'),columnOpacity:cap('columnOpacity',.98,.15,1),autoMarker:on('autoMarker')&&!on('manual-size-'+view),overlayScale:cap('overlayScale',.65,.3,2),overlayOpacity:cap('overlayOpacity',.75,.1,1),magicGuides:on('magicGuides'),magicGuideLabels:on('magicGuideLabels'),magicNCaption:WL('N magic numbers','N 幻数','N:n maagiset luvut','Magische N-Zahlen','N 魔法数','Nombres magiques N'),magicZCaption:WL('Z magic numbers','Z 幻数','Z:n maagiset luvut','Magische Z-Zahlen','Z 魔法数','Nombres magiques Z'),magicPoints:on('magicPoints'),magicN:on('magicN'),magicZ:on('magicZ'),referenceNZ:on('referenceNZ'),deltaGuide:on('deltaGuide'),deltaNZ:Math.round(cap('deltaNZ',0,-200,300)),chainGuide:v('chainGuide'),chainNumber:Math.round(cap('chainNumber',50,0,350)),autoLabelDensity:on('autoLabelDensity'),labelOffsetX:cap('label-x-'+view,0,-120,120),labelOffsetY:cap('label-y-'+view,0,-120,120),axisTitlePosition:v('axisTitlePosition'),tickLabels:on('tickLabels'),nuclideLabels:on('nuclideLabels')&&(view==='main'||on('labels-'+view)),labelNames:on('labelNames'),labelValues:on('labelValues'),labelBudget:cap('labelBudget',24,1,80),labelNotation:root.dataset.uncertaintyNotation||'parentheses',labelSigma:on('labelUncertainty')&&root.dataset.uncertaintyVisible!=='false',highlightLabel:on('highlightLabel')&&(view==='main'||on('labels-'+view)),highlightNuclide:v('highlightNuclide'),suppressNuclideLabels:v('suppressNuclideLabels'),customAnnotation:mainView?v('customAnnotation'):'',showRowNotes:on('showRowNotes'),metricLabels:Object.fromEntries(Object.entries(C.histogramMetrics).map(([k,s])=>[k,localized(s)])),titleVisible:on('titleVisible'),wallPlanes:view==='main'?['xy','xz','yz'].filter(k=>on('wall-'+k)):[],wallOverlays:on('mark-walls'),wallOverlayPlanes:['xy','xz','yz'].filter(k=>on('wall-mark-'+k)),markersOn,heatOverlay:on('heatOverlay')&&markersOn,palette:v('palette'),marker:markerOverride==='inherit'?v('marker'):markerOverride,opacity:Math.max(.1,cap('opacity',.85,.1,1)*opacityMultiplier),size:Math.min(14,Math.max(1,cap('size',3.8,1,14)*sizeMultiplier)),line:Math.max(.3,Math.min(5,cap('line',1.3,.3,5)*cap('layer-line-'+view,1,.3,3))),font:Math.max(9,Math.min(24,cap('font',12,9,24)*cap('layer-font-'+view,1,.75,2))),bins:cap('bins',24,2,80),histAxis:Number(v('histAxis')),renderLimit:cap('renderLimit',12000,100,50000),...groupOptions(view,mode),weightKey:effectiveWeightKey(),errorMode:v('errorMode'),axes:on('axes'),grid:on('grid'),points:on('points'),legend:view==='main'?on('legend'):sideBarVisible(view),labelsVisible:on('selectedLabel')&&(view==='main'||on('labels-'+view)),connect:on('connect'),adjacent:!on('gaps'),dark:on('dark'),sizeKey:v('sizecol'),sizeDomain:v('sizecol')?C.extent(panel.prep.points.map(p=>C.field(p.row,v('sizecol'))?.v)):null,selected:index===active?selected?.row.id:null,overlayKeys,title:mode==='heat-count'||(mode==='hist3d'&&v('histMetric')==='count')?(mainView?'':d.title+' · ')+t(21):!mainView&&on('composite')&&on('compositeMain')&&v('sideBasis')==='axes'&&['scatter','heat-value'].includes(mode)?(view==='xy'?labels[0]+'–'+labels[1]+' · '+labels[2]:labels[2]+' ('+labels[view==='xz'?0:1]+')'):(view==='main'?'':d.title+' · ')+(mode==='hist3d'?labels[2]:view==='main'?(plane==='3d'?labels:({xy:[labels[0],labels[1]],xz:[labels[0],labels[2]],yz:[labels[1],labels[2]]}[plane]||labels)).join(' / '):view==='xy'&&v('sideBasis')==='axes'&&mode==='scatter'?labels[1]:labels[2])+(contextTitle&&(mainView||!on('composite')||!on('compositeMain'))?' · '+(values()==='ame'&&!contextTitle.startsWith('AME')?'AME'+contextTitle:contextTitle):''),colourLabel:label(panel.colourKey),emptyText:t(23),countLabel:t(21),meanLabel:t(22)};
}
function mainScene(panel,index,w,h){
 const main={prep:panel.prep,opt:styleOptions(panel,index)};
 if(!on('composite'))return R.build(main.prep,main.opt,w,h);
 const projections=projectionIds.filter(q=>on('composite-'+q)).map(q=>{
  const d=plotViewData(panel,q),style=styleOptions(panel,index,q);
  // The composite insets are 2D only. Keep the separately displayed 3D
  // histogram option intact; use the corresponding 2D single-value/mean map.
  if(style.mode==='hist3d'){const m=style.histMetric;style.mode=({value:'heat-value',count:'heat-count',weightedMean:'heat-weighted',mean:'heat-mean',median:'heat-median',min:'heat-min',max:'heat-max',std:'heat-std',sum:'heat-sum'})[m]||'heat-count';style.plane=d.plane;}
  // A raw profile uses the main column's exact observable. Keep separate
  // legends if filtering, units, colour or the statistic differs.
  if(on('sharedLegend')&&on('compositeMain')&&main.opt.legend&&main.opt.mode==='hist3d'&&main.opt.histMetric==='value'&&main.opt.histBase==='xy'&&main.opt.binMode==='unit'&&
     style.mode==='scatter'&&!style.colourColumnSelected&&d.prep===panel.prep&&main.opt.integerAxes[0]&&main.opt.integerAxes[1]&&
     new Set(panel.prep.points.map(p=>p.raw.slice(0,2).join(','))).size===panel.prep.points.length)
    style.colourLabel=C.columnCaption(style.labels[2],style.units[2]);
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
  const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-view-key':key,text:label,'aria-label':q.toUpperCase()+' · '+localized(key)});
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
  for(const q of ['xy','xz','yz']){const cv=mk('canvas',{width:600,height:420,tabindex:'0','aria-label':q.toUpperCase()+' · '+localized('Projection'),'data-studio-projection':i+'-'+q}),box=mk('div',{class:'ns-side-panel','data-side-plane':q},[mk('div',{class:'ns-panel-title',text:q.toUpperCase()}),projectionToolbar(q),cv]);box.hidden=!on('side-'+q);side.append(box);attachPointer(cv,i,q);}
 });
}
function render(){
 if(chainActive()){renderChain();return;}
 syncLayout();
 if(!prepared.length||dirty||loading)return;
 updateProjectionGroups();host.dataset.studioPhase='render';setModeHint();renderGuide();hover.hidden=true;compositeQuick.hidden=!on('composite');compositeQuick.style.display=on('composite')?'flex':'none';
 const n=prepared.length;
 plotHost.classList.toggle('ns-three-results',n===3&&isMassResult()&&!['xy','xz','yz'].some(key=>on('side-'+key)));
 plotHost.classList.toggle('ns-multi',n>1);plotHost.classList.toggle('ns-wide-projections',v('sideLayout')==='wide');projectionScenes=Array.from({length:n},()=>({}));
 scenes=prepared.map((p,i)=>{
  const canvas=plotHost.querySelector('[data-studio-canvas="'+i+'"]');
  canvas.style.maxWidth='';
  const w=Math.max(300,Math.round(canvas.getBoundingClientRect().width)||960),h=on('fitScreen')?Math.max(340,Math.min(Math.round(window.innerHeight*.76),Math.round(w/cap('ratio',1.7,.8,3)))):Math.max(cap('plotHeight',560,340,1200),Math.round(w/cap('ratio',1.7,.8,3))),scale=Math.min(2,window.devicePixelRatio||1);
  const scene=mainScene(p,i,w,h);
  // Composite legends and projections can expand the final scene. Scale the
  // preview uniformly without changing export coordinates or pointer mapping.
  if(on('fitScreen')&&w>=480&&scene.height>window.innerHeight*.82){
   canvas.style.maxWidth=Math.min(w,Math.max(300,Math.floor(scene.width*window.innerHeight*.82/scene.height)))+'px';
   canvas.style.marginInline='auto';
   canvas.style.display='block';
  }
  canvas.width=Math.round(scene.width*scale);canvas.height=Math.round(scene.height*scale);canvas.style.aspectRatio=scene.width+' / '+scene.height;R.canvas(scene,canvas.getContext('2d'),scale);
  const stats=viewStats(canvas,p.prep,p.keys);
  plotHost.querySelector('[data-studio-note="'+i+'"]').textContent=t(49)+': '+p.prep.points.length+'/'+p.prep.total+' · '+stats+' · '+words('Not in selection','未纳入选择')+': '+Math.max(0,p.prep.total-p.prep.points.length)+' · '+localized('Excluded by log domain')+': '+(p.prep.excluded.log||0)+(p.prep.logAudit||[]).filter(a=>a.scale==='log').map(a=>' · '+['X','Y','Z'][a.axis]+': '+a.zero+' zero / '+a.negative+' negative / '+a.missing+' missing (source counts)').join('')+(p.preCommonCount!=null?' · Common cohort '+p.prep.points.length+' of '+p.preCommonCount+' eligible / '+p.sourceCount+' source rows':'')+' · '+scene.note;
  canvas.dataset.referenceLayers=JSON.stringify(scene.referenceLayers||[]);canvas.dataset.composite=String(!!scene.composition);canvas.dataset.compositeLegendOwners=JSON.stringify(scene.layout?.composite?.legendOwners||{});canvas.dataset.dragLayers=String(on('dragLayers')&&!!scene.composition);canvas.style.cursor=on('dragLayers')&&scene.composition?'move':'';canvas.dataset.compositeLayers=JSON.stringify(scene.layout?.composite?.frames||[]);canvas.dataset.wallPositions=JSON.stringify(scene.wallPositions||{});canvas.dataset.projectedPointsByPlane=JSON.stringify(scene.projectedPointsByPlane||{});canvas.dataset.points=String(p.prep.points.length);canvas.dataset.rendered=String(scene.rendered);canvas.dataset.bins=String(scene.bins.length);canvas.dataset.errorBars=String(scene.errorBars);
  for(const q of ['xy','xz','yz']){
   const side=plotHost.querySelector('[data-studio-projection="'+i+'-'+q+'"]'),box=side?.parentElement;if(!box)continue;box.hidden=!on('side-'+q);if(box.hidden)continue;
   const sw=Math.max(300,Math.round(side.getBoundingClientRect().width)||w),sh=Math.max(cap('sideHeight',480,340,1200),Math.round(sw/cap('ratio',1.7,.8,3)));
   const d=plotViewData(p,q);box.querySelector('.ns-panel-title').textContent=d.title+' · '+sideModeFor(q)+' · '+viewStats(side,d.prep,p.keys)+localPhrases((d.prep.excluded.projectionLog?' · '+d.prep.excluded.projectionLog+' excluded by projection log domain':'')+(d.prep.projectionAudit||[]).filter(a=>a.scale==='log').map(a=>' · '+['X','Y','Z'][a.axis]+': '+a.zero+' zero / '+a.negative+' negative / '+a.missing+' missing').join(''));side.setAttribute('aria-label',WL('Projection','投影','Projektio','Projektion','投影','Projection')+' · '+d.title);
   const sub=R.build(d.prep,styleOptions(p,i,q),sw,sh);side.width=Math.round(sub.width*scale);side.height=Math.round(sub.height*scale);side.style.aspectRatio=sub.width+' / '+sub.height;R.canvas(sub,side.getContext('2d'),scale);projectionScenes[i][q]=sub;side.dataset.points=String(d.prep.points.length);side.dataset.rendered=String(sub.rendered);side.dataset.overlayMarks=String(sub.overlayMarks);side.dataset.magicMarks=String(sub.magicMarks);side.dataset.highlightMarks=String(sub.highlightMarks);side.dataset.pointLabelsEnabled=String(on('labels-'+q));side.dataset.pointLabels=String(sub.pointLabels);side.dataset.pointValueLabels=String(sub.pointValueLabels);side.dataset.compactLabels=String(sub.compactLabels);side.dataset.magicGuideCount=String(sub.magicGuideCount);side.dataset.coordinatePlane=d.title;side.dataset.equalNuclear=String(!!sub.layout?.equalNuclear);side.dataset.layout=JSON.stringify(sub.layout||{});side.dataset.bins=String(sub.bins.length);side.dataset.missingCoordinates=String(d.prep.planeExcluded||0);side.dataset.colourFlagged=String(sub.colourFlagged||0);side.dataset.colourMissing=String(sub.colourMissing||0);side.dataset.colourBar=String(!!sub.colourBar);side.dataset.colourBarVisible=String(sideBarVisible(q)&&!!sub.colourBar);side.dataset.plotMode=sideModeFor(q);side.dataset.camera=JSON.stringify(cameraFor(q));box.querySelector('[data-view-toolbar]').hidden=sideModeFor(q).startsWith('heat-');
  }
  canvas.dataset.symbolLegendLines=String(scene.symbolLegendLines||0);canvas.dataset.symbolLegendDrawn=String(scene.symbolLegendDrawn||0);canvas.dataset.colourFlagged=String(scene.colourFlagged||0);canvas.dataset.colourMissing=String(scene.colourMissing||0);canvas.dataset.colourBar=String(!!scene.colourBar);canvas.dataset.colourBarVisible=String(on('legend')&&!!scene.colourBar);canvas.dataset.histMetric=scene.histMetric||'';canvas.dataset.heightScale=scene.heightScale||'';canvas.dataset.heightBaseline=String(scene.heightBaseline??'');canvas.dataset.invalidLogHeight=String(scene.invalidLogHeight||0);canvas.dataset.missingHeight=String(scene.missingHeight||0);canvas.dataset.overlayMarks=String(scene.overlayMarks);canvas.dataset.magicMarks=String(scene.magicMarks);canvas.dataset.highlightMarks=String(scene.highlightMarks);canvas.dataset.pointLabels=String(scene.pointLabels);canvas.dataset.pointValueLabels=String(scene.pointValueLabels);canvas.dataset.compactLabels=String(scene.compactLabels);canvas.dataset.magicGuideCount=String(scene.magicGuideCount);canvas.dataset.magicGuideCountByAxis=JSON.stringify(scene.magicGuideCountByAxis||{});canvas.dataset.magicLabelsByAxis=JSON.stringify(scene.magicLabelsByAxis||{});canvas.dataset.wallMarks=String(scene.wallMarks);canvas.dataset.wallMarksByPlane=JSON.stringify(scene.wallMarksByPlane);canvas.dataset.projectedPoints=String(scene.projectedPoints);canvas.dataset.integerAxes=JSON.stringify(styleOptions(p,i).integerAxes);canvas.dataset.layout=JSON.stringify(scene.layout||{});canvas.dataset.equalNuclear=String(!!scene.layout?.equalNuclear);
  return scene;
 });
 const p=prepared[active]?.prep,s=scenes[active];
 host.dataset.studioPoints=String(p?.points.length||0);host.dataset.studioRendered=String(s?.rendered||0);host.dataset.studioBins=String(s?.bins.length||0);host.dataset.studioPanels=String(prepared.length);host.dataset.studioMode=v('mode');host.dataset.studioPlane=v('plane');
 host.dataset.studioGate=root.dataset.nzGate||'';host.dataset.studioBinMode=v('binMode');host.dataset.studioProjections=['xy','xz','yz'].filter(k=>on('side-'+k)).join(',');host.dataset.studioMargin=String(cap('margin',.065,0,.18));
 host.dataset.studioPhase='complete';host.dataset.studioRevision=String(Number(host.dataset.studioRevision||0)+1);
  state(p?.points.length?'ready':'empty',t(49)+': '+(p?.points.length||0)+' / '+(p?.total||0));
}
function scheduleRender(){if(renderFrame)return;renderFrame=requestAnimationFrame(()=>{renderFrame=0;try{render();}catch(e){fail(e);}});}
function showDetail(){
 detail.replaceChildren(mk('strong',{text:t(34)}));
 if(selected){
  detail.append(mk('p',{text:selected.row.label+(selected.row.state?' ['+selected.row.state+']':'')+' · '+selected.row.source+(selected.row.reference?' · '+selected.row.reference:'')}));
  if(selected.row.publication_status)detail.append(mk('p',{text:selected.row.publication_status==='provisional_compilation'?words('Provisional compilation; consult the cited publication.','暂定汇编值；请查阅原文。'):words('Published table','已发表表格')}));
  if(selected.row.sourceKind?.startsWith('User-defined hypothetical')){detail.append(mk('p',{text:words('User-defined hypothetical input — not a measurement; original evaluation unchanged.','用户假设输入，非实测；原始评价值保持不变。')}));if(selected.row.evaluatedValueRaw)detail.append(mk('p',{text:words('Evaluated baseline: ','原始评价值：')+formatD(C.measurement(selected.row.evaluatedValueRaw,selected.row.evaluatedSigmaRaw))+' · Δ = '+selected.row.scenarioShift}));}
  if(selected.row.sourceKind&&!selected.row.sourceKind.startsWith('User-defined hypothetical'))detail.append(mk('p',{text:words('Source kind: ','来源类别：')+selected.row.sourceKind}));if(selected.row.annotation)detail.append(mk('p',{text:words('User label note: ','用户标签文字：')+selected.row.annotation}));
  if(selected.row.assignment_status)detail.append(mk('p',{text:words('State assignment: ','核态归属：')+selected.row.assignment_status}));
  const p=prepared[active];if(p){const d=plotViewData(p,selectedView);const hit=d.prep.points.find(q=>q.row===selected.row)||selected;for(let i=0;i<3;i++){const value=hit.ds[i];detail.append(mk('p',{text:d.labels[i]+(d.units[i]?' ('+d.units[i]+')':'')+': '+formatD(value,d.labels[i],true)+(d.integerAxes[i]&&C.validNuclearIdentity(hit.row)?' · '+WL('Exact nuclear coordinate','精确核坐标','Tarkka ydinkoordinaatti','Exakte Kernkoordinate','厳密な核座標','Coordonnée nucléaire exacte'):value?.basis?' · '+value.basis:'')}));}}
  openCard.disabled=!Number.isInteger(selected.row.Z)||!Number.isInteger(selected.row.N);
 }else if(selectedBin){
  detail.append(mk('p',{text:binCaption(selectedBin)}));for(const k of ['height_statistic','height_label','value_status','single_id','single_label'])if(selectedBin[k]!=null)detail.append(mk('p',{text:k+': '+selectedBin[k]}));openCard.disabled=true;
 }else{detail.append(mk('p',{text:words('Select a point or occupied bin.','请选择数据点或非空分箱。')}));openCard.disabled=true;}
}
function selectPick(canvas,i,e,view='main'){const scene=view==='main'?scenes[i]:projectionScenes[i]?.[view];if(!scene)return;const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*scene.width/b.width,y=(e.clientY-b.top)*scene.height/b.height,p=R.hitTest(scene,x,y,18),hitView=scene.composition?(p?.view||'main'):view;
 active=i;selectedView=hitView;set('active',i);set('exportView',scene.composition?'main':view);selected=p?.point?(prepared[i].prep.points.find(x=>x.row===p.point.row)||null):null;selectedBin=p?.bin||null;selectedBinRow=p?.sourceRow||null;showDetail();scheduleRender();}
function studioKey(k){
 if(chainActive()||!ready||!prepared.length)return false;
 const low=String(k).toLowerCase(),view={x:'xy',y:'xz',z:'yz',v:'3d'}[low];
 if(view){set('plane',view);if(v('mode')==='hist3d'&&view!=='3d'||v('mode').startsWith('heat-')&&view==='3d')set('mode','scatter');}
 else if(low==='r'||k==='Home')camera={...defaults.camera};
 else if(k==='+'||k==='=')camera.zoom=Math.min(5,camera.zoom*1.12);
 else if(k==='-'||k==='−')camera.zoom=Math.max(.25,camera.zoom/1.12);
 else if(k==='ArrowLeft'||k==='ArrowRight'){if(v('plane')==='3d')camera.az=((camera.az+(k==='ArrowLeft'?-5:5)+540)%360)-180;else camera.panX+=k==='ArrowLeft'?-12:12;}
 else if(k==='ArrowUp'||k==='ArrowDown'){if(v('plane')==='3d')camera.el=Math.max(-85,Math.min(85,camera.el+(k==='ArrowUp'?5:-5)));else camera.panY+=k==='ArrowUp'?-12:12;}
 else if(low==='g')set('grid',!on('grid'));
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
 canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId)&&e.pointerType==='mouse'&&e.buttons===0){const scene=view==='main'?scenes[i]:projectionScenes[i]?.[view],b=canvas.getBoundingClientRect();const hit=scene&&b.width&&b.height?R.hitTest(scene,(e.clientX-b.left)*scene.width/b.width,(e.clientY-b.top)*scene.height/b.height,14):null;if(hit){const d=plotViewData(prepared[i],scene.composition?hit.view:view);hover.textContent=hit.point?hit.point.row.label+' · '+hit.point.raw.map((x,j)=>d.labels[j]+': '+formatD(hit.point.ds[j],d.labels[j])+(d.units[j]?' '+d.units[j]:'')).join(' · '):binCaption(hit.bin);hover.hidden=false;hover.style.left=Math.max(8,Math.min(window.innerWidth-hover.offsetWidth-8,e.clientX+12))+'px';hover.style.top=Math.max(8,Math.min(window.innerHeight-hover.offsetHeight-8,e.clientY+12))+'px';}else hover.hidden=true;return;}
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

function save(blob,name){window.zgExport.save(blob,'nuclide-studio-'+name);recordAction('output',words('Download requested: ','已请求下载：')+'nuclide-studio-'+name);}
function exportedScene(){
 if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;render();}
 const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');
 const view=v('exportView')||'main',ratio=cap('ratio',1.7,.8,3),widthMm=({single:86,double:172,'nature-single':89,'nature-double':183})[v('template')]||null;
 let w=cap('width',2400,600,6000),logical=900,style=styleOptions(p,active,view);
 if(widthMm){logical=720;w=Math.max(w,Math.ceil(widthMm/25.4*600));} // A template sets starting parameters; never override later user edits during export.
 const d=plotViewData(p,view),height=Math.max(300,Math.round(logical/ratio)),scene=view==='main'?(on('composite')&&on('exportScreenLayout')&&scenes[active]?.composition?scenes[active]:mainScene(p,active,logical,height)):R.build(d.prep,style,logical,height);
 const qualified=provenanceScene(scene,valueCovariance(d.prep.points,p.keys));return {scene:qualified,w,h:Math.round(w*qualified.height/qualified.width),widthMm,view,data:d};
}
function exportPanel(format){
 const p=prepared[active];if(!p||dirty||loading)throw Error('No prepared panel');const rawView=v('exportView')||'main',d=plotViewData(p,rawView),keys=d.labels,units=d.units,suffix='panel-'+(active+1),dataSuffix=suffix+(rawView==='main'?'':'-'+d.title.toLowerCase().replace('–','-'));
 const descriptor=k=>k?{key:k,label:col(k).label,unit:col(k).unit}:null;
 const context={panel:active+1,projectionGroup:groupOptions(rawView,rawView==='main'?v('mode'):sideModeFor(rawView)),colour:descriptor(p.colourKey),weight:descriptor(effectiveWeightKey()),marker_size:descriptor(v('sizecol'))};
 if(format==='csv'||format==='txt'){save(new Blob([C.exportPoints(d.prep,keys,units,d.scales,format==='csv'?',':'\t',context)],{type:'text/plain;charset=utf-8'}),dataSuffix+'.'+format);return;}
 if(format==='xlsx'){save(new Blob([C.xlsx(C.exportRows(d.prep,keys,units,d.scales,context))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),dataSuffix+'.xlsx');return;}
 const {scene,w,h,widthMm,view}=exportedScene();
 const output=suffix+(view==='main'?'':'-'+view);
 if(format==='svg'){let svg=R.svg(scene);if(widthMm)svg=svg.replace('<svg xmlns="http://www.w3.org/2000/svg" width="'+scene.width+'" height="'+scene.height+'"','<svg xmlns="http://www.w3.org/2000/svg" width="'+widthMm+'mm" height="'+(widthMm*scene.height/scene.width).toFixed(3)+'mm"');save(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),output+'.svg');return;}
 const canvas=document.createElement('canvas'),requested=w/scene.width,scale=Math.min(requested,16384/scene.width,16384/scene.height,Math.sqrt(64000000/(scene.width*scene.height)));canvas.width=Math.max(1,Math.floor(scene.width*scale));canvas.height=Math.max(1,Math.floor(scene.height*scale));if(scale<requested)status.textContent=localized('Raster export limited to safe canvas size; use SVG for full vector detail.')+' '+canvas.width+' × '+canvas.height;R.canvas(scene,canvas.getContext('2d'),scale);
 if(format==='pdf'){window.zgExport.pdf(canvas,'nuclide-studio-'+output);recordAction('output',words('PDF export requested','已请求 PDF 导出'));return;}
 canvas.toBlob(b=>{if(!b)fail(Error('PNG export failed'));else save(b,output+'.png');},'image/png');
}

function exportBins(){
 const {scene,view,data}=exportedScene(),bins=scene.bins;if(!bins?.length)throw Error('Choose a histogram or heatmap for the selected export view');
 const order=scene.axisOrder||[0,1,2],labels=order.map(i=>data.labels[i]),units=order.map(i=>data.units[i]);
 const is3=scene.mode==='hist3d',axes=is3?[0,1]:scene.mode==='hist1d'?[Number(v('histAxis'))]:R.planeAxes(scene.plane);
 const rem=[0,1,2].find(i=>!axes.includes(i));
 const head=[...new Set(bins.flatMap(b=>Object.keys(b)).filter(k=>!['sum','scaledWeight','weightScale'].includes(k)))];
 if(bins.some(b=>Object.hasOwn(b,'sum'))&&!head.includes('sum'))head.push('sum');
 const meta=['source','plot_mode','projection','view','x_column','y_column','z_column','weight_column','base_x_column','base_y_column','base_x_unit','base_y_unit','aggregate_column','aggregate_unit','display_height_statistic','selected_colour_column','selected_colour_unit'];
 save(new Blob([C.delimited([...meta,...head],bins.map(b=>[sourceLabel(),scene.mode,scene.plane,view,...labels,effectiveWeightKey()?label(effectiveWeightKey()):'unit weight',labels[axes[0]],axes.length>1?labels[axes[1]]:'',units[axes[0]],axes.length>1?units[axes[1]]:'',axes.length===2?labels[rem]:'',axes.length===2?units[rem]:'',scene.histMetric||'',scene.mode==='hist1d'||!v('colour')?'':col(v('colour')).label,scene.mode==='hist1d'||!v('colour')?'':col(v('colour')).unit,...head.map(k=>b[k]??null)]))],{type:'text/csv;charset=utf-8'}),'bins-'+view+'.csv');
}
function exportBarOnly(format){
 const {scene,view}=exportedScene(),meta=scene.colourBar;if(!meta)throw Error('This view has no defined colour scale');
 const bar=R.standaloneColourBar(meta,v('barOrientation')==='vertical'),name='colour-bar-'+view;
 if(format==='csv'){const table=R.colourBarTable(meta);save(new Blob([C.delimited(table.headers,table.rows)],{type:'text/csv;charset=utf-8'}),name+'.csv');return;}
 if(format==='svg'){save(new Blob([R.svg(bar)],{type:'image/svg+xml;charset=utf-8'}),name+'.svg');return;}
 const cv=document.createElement('canvas'),s=3;cv.width=bar.width*s;cv.height=bar.height*s;R.canvas(bar,cv.getContext('2d'),s);cv.toBlob(b=>{if(b)save(b,name+'.png');else fail(Error('Colour-bar PNG failed'));},'image/png');
}

const settingsKeys=[...projectionGroupKeys,...chainKeys,...recordFilterKeys,'weightEnabled','autoApplyFile','rangeX','rangeY','rangeZ',...compositeKeys,...Object.keys(colourDefaults),'symbolLegend','legendFlags','legendErrors','legendHighlights','legendOverlays','legendWalls','legendMissing','legendQuantity','magicPointStyle','magicGuideStyle','magicGuideWidth','magicGuideOpacity','suppressNuclideLabels','customAnnotation','showRowNotes','massQuantity','massCohort','comparisonView','axisTitlePosition','tickLabels','magicGuideLabels','magicPoints','nuclideLabels','labelNames','labelValues','labelUncertainty','labelBudget','highlightLabel','fitScreen','plotHeight','sideHeight','sideLayout','zAspect','barWidth','columnOpacity','barEdges','autoMarker','overlayScale','overlayOpacity','magicGuides','highlightNuclide','source','x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3','active','mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','template','width','ratio','binMode','margin','titleVisible','heatOverlay','exportView','mark-3d','mark-walls','histMetric','histBase','histTiles','histMarkers','equalNuclear','sideBasis','sideMode','sideLegend','wallOffset','wallOpacity','wallPoints','barOrientation',...['xy','xz','yz'].flatMap(q=>['wall-'+q,'side-'+q,'mark-'+q,'wall-mark-'+q,'bar-'+q,'labels-'+q,'side-mode-'+q]),...overlayKeys.map(x=>'ov-'+x[0])];
function settingsText(portable=false){
 const pairs=[['schema','nuclear-studio-settings-v1'],['edition',root.dataset.activeEvaluation||'2026'],['reference_layers',JSON.stringify([...referenceSettings])],['reference_quantity',referenceQuantity],...settingsKeys.map(k=>[k,Object.hasOwn(appliedColour,k)?appliedColour[k]:control[k].type==='checkbox'?String(on(k)):control[k].type==='number'&&v(k)!==''?C.number(v(k)):v(k)]),...Object.entries(camera).map(([k,x])=>['camera.'+k,x]),...Object.entries(sideCameras).flatMap(([q,c])=>Object.entries(c).map(([k,x])=>['camera.'+q+'.'+k,x])),['notation',root.dataset.uncertaintyNotation||'parentheses'],['showSigma',root.dataset.uncertaintyVisible||'true']];
 const shellPolicy=window.ZGShells?.snapshot();if(shellPolicy)pairs.push(['shell_Z',shellPolicy.Z.join(',')],['shell_N',shellPolicy.N.join(',')]);
 const gate=root.zgGetCoordinateGate?.();if(gate)pairs.push(['nz_gate',JSON.stringify(gate)]);
 if(hiddenChainSeries.size)pairs.push(['chain_hidden_series',JSON.stringify([...hiddenChainSeries])]);
 if(selected?.row){const row=selected.row;pairs.push(['selected_point',JSON.stringify({id:row.id,source:row.source,state:row.state,Z:row.Z,N:row.N,A:row.A})]);}
 if(portable&&values()!=='empty'){
  const s=inputSnapshot();
  for(const pair of pairs){if(pair[0]==='source')pair[1]='local';else if(axisKeys.includes(pair[0])&&pair[1]){const k=s.map[pair[1]];if(!k){if(!chainActive()&&['x','y','z'].includes(pair[0])||chainActive()&&(pair[0]==='chainQuantity'||pair[0]==='chainXColumn'&&v('chainType')==='xy'))throw Error('Cannot freeze missing axis '+pair[0]);pair[1]='';}else pair[1]=k;}}
  pairs.push(['local_table','TABLE\n'+s.text],['local_source_name',dataset.source||sourceLabel()],['local_observable_label',dataset.observableLabel||'']);
 }else if(values()==='local'&&localData&&localRaw)pairs.push(['local_table','TABLE\n'+localRaw],['local_source_name',localData.source||'Local table'],['local_observable_label',localData.observableLabel||'']);
 if(massInputRaw||massText.value)pairs.push(['mass_input_table','TABLE\n'+massText.value],['applied_mass_input_table','TABLE\n'+massInputRaw]);
 if(activeGuide)pairs.push(['example_guide',activeGuide.type+':'+activeGuide.id]);
 if(ta.value&&ta.value!==localRaw)pairs.push(['unapplied_draft','TABLE\n'+ta.value],['draft_original','TABLE\n'+draftOriginal],['draft_name',draftName],['draft_label',draftLabel]);
 const raw=W.table(['key','value'],pairs,'\t');if(raw.length>16000000)throw Error('Session exceeds 16 MB; save input table and normal settings separately');
 return raw;
}
function saveSettings(portable=false){
 save(new Blob([settingsText(portable)],{type:'text/tab-separated-values;charset=utf-8'}),portable?'portable-session.txt':'settings.txt');
}
async function restoreSettings(text,isCurrent=()=>true){
 // Preflight untrusted session contents before touching the active source or guide.
 const p=C.readTable(text);if(p.header.join(',')!=='key,value')throw Error('Invalid settings columns');let map=new Map(p.rows);if(map.size!==p.rows.length||map.get('schema')!=='nuclear-studio-settings-v1')throw Error('Invalid settings schema');map=new Map(Object.entries(C.migrateAxisRangeSettings(C.migrateStudioChainSettings(Object.fromEntries(map)))).map(([k,x])=>[k,String(x)]));
 if(map.get('chainMeasured')==='true'&&map.get('chainFlagOnly')==='true')throw Error('Conflicting extrapolation filters');
 if(map.get('edition')!==(root.dataset.activeEvaluation||'2026'))throw Error('Settings belong to a different evaluation');
 const src=map.get('source');if(![...control.source.options].some(o=>o.value===src))await optionalCatalogue();
 if(!isCurrent())return;
 if(![...control.source.options].some(o=>o.value===src))throw Error('Saved source unavailable');
 let nextLocal=null;
 if(src==='local'){
  const raw=map.get('local_table');if(raw?.startsWith('TABLE\n')){
   const text=raw.slice(6),name=map.get('local_source_name')||'Local table',label=map.get('local_observable_label')||'';
   // Construct and validate the candidate without replacing the editor.
   W.parse(text);nextLocal={text,name,label,data:localText(text,name,label)};
  }else if(!localData)throw Error('Reload the original local table first');
 }
 let savedShell=null;
 if(map.has('shell_Z')||map.has('shell_N')){
  if(!map.has('shell_Z')||!map.has('shell_N')||!window.ZGShells)throw Error('Incomplete saved shell policy');
  const list=k=>map.get(k).split(',').map(x=>/^\d+$/.test(x)?Number(x):NaN);
  savedShell=window.ZGShells.validate({Z:list('shell_Z'),N:list('shell_N')});
 }
 let gate=null;
 if(map.has('nz_gate')){
  const g=JSON.parse(map.get('nz_gate'));if(!g||typeof g.enabled!=='boolean')throw Error('Invalid saved N/Z gate');
  gate=window.ZGChainPlot.coordinateGate(g.enabled,g);
 }
 let savedReferences=[];
 if(map.has('reference_layers')){savedReferences=JSON.parse(map.get('reference_layers'));if(!Array.isArray(savedReferences)||savedReferences.length>100||savedReferences.some(x=>!Array.isArray(x)||x.length!==2||!(/^(ame|states|model:[A-Za-z0-9_.-]+)$/.test(x[0]))||typeof x[1]?.enabled!=='boolean'||!/^#[0-9a-f]{6}$/i.test(x[1].colour)||!Number.isFinite(x[1].opacity)||x[1].opacity<.05||x[1].opacity>1||!['auto','points','line','surface'].includes(x[1].mode)))throw Error('Invalid saved reference layers');}
 let savedSeries=[];
 if(map.has('chain_hidden_series')){
  savedSeries=JSON.parse(map.get('chain_hidden_series'));
  if(!Array.isArray(savedSeries)||savedSeries.length>5000||savedSeries.some(x=>typeof x!=='string'||x.length>1000))throw Error('Invalid saved chain series');
 }
 // Validate active numeric windows independently of any current control values.
 for(const [flag,keys] of Object.entries(C.axisRangeGroups))C.rangeLimits(map.get(flag)==='true',...keys.map(k=>map.get(k)));
 if(map.get('recordFiltersEnabled')==='true'){
  for(const i of [1,2]){const k='gate'+i;if(map.get(k+'Enabled')==='true'){if(!map.get(k+'Key'))throw Error('Missing saved numeric filter column');C.numericGate(map.get(k+'Key'),map.get(k+'Min'),map.get(k+'Max'),map.get(k+'Kind'));}}
  if(String(map.get('sigmaMax')||'').trim()){if(!map.get('sigmaKey'))throw Error('Missing saved uncertainty column');C.numericGate(map.get('sigmaKey'),'',map.get('sigmaMax'),'sigma');}
  if(map.get('localNZ')==='true')for(const a of ['n','z','a'])C.rangeLimits(true,map.get(a+'Min'),map.get(a+'Max'));
 }
 if(!isCurrent())return;
 // A valid session is an explicit action; cancel older pending input reads.
 cancelFileRead();resetExampleSelections();
 if(savedShell)window.ZGShells.apply(savedShell,{refresh:false});
 referenceSettings.clear();for(const [id,cfg] of savedReferences)referenceSettings.set(id,cfg);referenceQuantity=map.get('reference_quantity')||'';rebuildReferenceControls();
 if(nextLocal){localRaw=nextLocal.text;setDraft(nextLocal.text,nextLocal.name,nextLocal.label);localData=nextLocal.data;updateSourceOptions();}
 if(gate&&!root.zgSetCoordinateGate?.(gate.enabled,gate))throw Error('Could not restore N/Z gate');
 set('workspaceMode',map.get('workspaceMode')==='chain1d'?'chain1d':'studio3d');syncWorkspaceUI();
 set('source',src);await changeSource(true);if(!isCurrent()||values()!==src||dataset?.selectionId!==src||host.dataset.studioState==='error')return;
 if(!map.has('binMode'))set('binMode','uniform');
 if(!map.has('equalNuclear'))set('equalNuclear',false); // reproduce historical uniform binning
 for(const q of ['xy','xz','yz'])for(const [prefix,value] of [['wall-',false],['side-',false],['mark-',true],['wall-mark-',true],['bar-',true],['labels-',true],['side-mode-','inherit']])if(!map.has(prefix+q))set(prefix+q,value);
 for(const [k,value] of Object.entries({axisTitlePosition:'auto',tickLabels:true,magicGuideLabels:true,magicPoints:false,nuclideLabels:false,labelNames:true,labelValues:false,labelUncertainty:true,labelBudget:24,highlightLabel:true,fitScreen:false,plotHeight:560,sideHeight:480,sideLayout:'wide',zAspect:.85,barWidth:.84,columnOpacity:.98,barEdges:true,autoMarker:true,overlayScale:.65,overlayOpacity:.75,magicGuides:false,highlightNuclide:'',margin:.065,titleVisible:true,heatOverlay:false,exportView:'main','mark-3d':true,'mark-walls':true,...{histMetric:'count',histBase:'xy',histTiles:false,histMarkers:false,sideBasis:'axes',sideMode:'scatter',sideLegend:true,wallOffset:0,wallOpacity:.38,wallPoints:true,barOrientation:'horizontal'}}))if(!map.has(k))set(k,value);
 for(const [k,value] of Object.entries(compositeDefaults))if(!map.has(k))set(k,k==='histHeightScale'?'linear':value); // legacy sessions used linear column heights
 resetColourConfig();for(const [k,x] of Object.entries({symbolLegend:false,legendFlags:true,legendErrors:true,legendHighlights:true,legendOverlays:true,legendWalls:true,legendMissing:true,legendQuantity:false}))if(!map.has(k))set(k,x);if(!map.has('magicPointStyle'))set('magicPointStyle','outline');for(const [k,x] of Object.entries({magicGuideStyle:'dashed',magicGuideWidth:.75,magicGuideOpacity:.70}))if(!map.has(k))set(k,x);
 for(const [k,value] of Object.entries({suppressNuclideLabels:'',customAnnotation:'',showRowNotes:false,massQuantity:'s2n',massCohort:'all',comparisonView:'value'}))if(!map.has(k))set(k,value);
 for(const [k,x] of Object.entries(chainDefaults))if(!map.has(k))set(k,x);
 if(!map.has('chainColour'))set('chainColour','');
 if(map.has('chainType')&&(map.get('chainType')==='xy'||Object.hasOwn(C.chainAxes,map.get('chainType'))))set('chainType',map.get('chainType'));syncChainType();
 hiddenChainSeries=new Set(savedSeries);
 for(const k of settingsKeys){if(k==='source'||k==='active'||!map.has(k))continue;const a=control[k],value=map.get(k);if(a.type==='checkbox'){if(['true','false'].includes(value))set(k,value==='true');}else if(a.tagName==='SELECT'){if([...a.options].some(o=>o.value===value))set(k,value);}else if(['projectionSelectedGroups','classEdges','classMin','classMax','classColours','chainColourEdges','chainColourMin','chainColourMax'].includes(k))set(k,value.slice(0,250));else if(k.startsWith('axis-caption-'))set(k,value.slice(0,100));else if(['highlightNuclide','suppressNuclideLabels','customAnnotation','chainHighlight'].includes(k))set(k,value.slice(0,k==='chainHighlight'?100:k==='customAnnotation'?120:512));else if(value===''||C.number(value)!==null)set(k,value);}
 // Restore switches after retained bounds; old sessions infer manual windows.
 for(const k of Object.keys(C.axisRangeGroups))set(k,map.get(k)==='true');set('weightEnabled',map.get('weightEnabled')==='true');if(!map.has('autoApplyFile'))set('autoApplyFile',true);
 const raw=Object.fromEntries(['az','el','zoom','panX','panY'].map(k=>[k,C.number(map.get('camera.'+k))]));camera=C.validatedSettings({camera:raw},[]).camera;for(const q of ['xy','xz','yz'])sideCameras[q]=C.validatedSettings({camera:Object.fromEntries(['az','el','zoom','panX','panY'].map(k=>[k,C.number(map.get('camera.'+q+'.'+k))]))},[]).camera;syncCamera();
 syncWorkspaceUI();applyColourConfig(false);root.zgSetUncertaintyDisplay?.(map.get('showSigma')!=='false',map.get('notation')==='parentheses'?'parentheses':'plusminus');await refresh();const i=Number(map.get('active'));if(Number.isInteger(i)&&i>=0&&i<prepared.length){active=i;set('active',i);}
 if(map.has('selected_point')){try{const id=JSON.parse(map.get('selected_point')),hits=prepared[active]?.prep.points.filter(p=>['id','source','state','Z','N','A'].every(k=>p.row[k]===id[k]))||[];if(hits.length===1)selected=hits[0];}catch(_){/* Invalid or absent original identity: do not substitute a different record. */}}
 setMassDraft(map.get('mass_input_table')?.startsWith('TABLE\n')?map.get('mass_input_table').slice(6):'');massInputRaw=map.get('applied_mass_input_table')?.startsWith('TABLE\n')?map.get('applied_mass_input_table').slice(6):'';
 if(map.get('unapplied_draft')?.startsWith('TABLE\n')){ta.value=map.get('unapplied_draft').slice(6);draftOriginal=map.get('draft_original')?.startsWith('TABLE\n')?map.get('draft_original').slice(6):'';draftName=map.get('draft_name')||'Local draft';draftLabel=map.get('draft_label')||'';draftMap=null;draftMapSource=null;}
 const guide=map.get('example_guide')?.match(/^(scientific|visual):([A-Za-z0-9_-]+)$/);if(guide)setGuide(guide[1],guide[2]);else setGuide(null,null);
 selectedView=v('exportView')||'main';showDetail();syncDataHub();scheduleRender();
}
control.source.onchange=()=>{findSource.value='';filterList();cancelFileRead();resetExampleSelections();if(values()==='local'&&!localData){set('source',dataset?.selectionId||'empty');openEditor();syncDataHub();return;}resetChainDataWindows();if(values().startsWith('example:')&&v('workspaceMode')==='studio3d'){publicationStyle();set('mode','scatter');set('plane','3d');}return changeSource(true);};
for(const k of ['x','y','z','xscale','yscale','zscale','xmin','xmax','ymin','ymax','zmin','zmax','colour','sizecol','weight','parity','measured','multi','common','extra1','extra2','extra3',...overlayKeys.map(x=>'ov-'+x[0])])control[k].onchange=requestRefresh;
for(const k of [...compositeKeys,'symbolLegend','legendFlags','legendErrors','legendHighlights','legendOverlays','legendWalls','legendMissing','legendQuantity','magicPointStyle','magicGuideStyle','magicGuideWidth','magicGuideOpacity','suppressNuclideLabels','customAnnotation','showRowNotes','axisTitlePosition','tickLabels','magicGuideLabels','magicPoints','nuclideLabels','labelNames','labelValues','labelUncertainty','labelBudget','highlightLabel','fitScreen','plotHeight','sideHeight','sideLayout','zAspect','barWidth','columnOpacity','barEdges','autoMarker','overlayScale','overlayOpacity','magicGuides','highlightNuclide','mode','plane','histAxis','palette','marker','group','errorMode','bins','size','opacity','line','font','renderLimit','points','grid','axes','legend','selectedLabel','connect','gaps','dark','ratio','binMode','margin','titleVisible','heatOverlay','mark-3d','mark-walls','histMetric','histBase','histTiles','histMarkers','equalNuclear','sideBasis','sideMode','sideLegend','wallOffset','wallOpacity','wallPoints','barOrientation',...['xy','xz','yz'].flatMap(q=>['wall-'+q,'side-'+q,'mark-'+q,'wall-mark-'+q,'bar-'+q,'labels-'+q,'side-mode-'+q])])control[k].onchange=scheduleRender;
for(const [flag,bounds] of Object.entries(C.axisRangeGroups)){
 const chain=flag.startsWith('chain');control[flag].onchange=chain?scheduleRender:requestRefresh;
 for(const k of bounds)control[k].onchange=()=>{if(String(v(k)??'').trim())set(flag,true);else if(bounds.every(b=>!String(v(b)??'').trim()))set(flag,false);if(chain)scheduleRender();else requestRefresh();};
}
control.weight.onchange=()=>{set('weightEnabled',!!v('weight'));requestRefresh();};control.weightEnabled.onchange=()=>{if(!v('weight'))set('weightEnabled',false);requestRefresh();};
 for(const k of recordFilterKeys)control[k].onchange=()=>{if(k!=='qualityKey'&&k!=='recordFiltersEnabled'&&k!=='gate1Enabled'&&k!=='gate2Enabled'&&k!=='localNZ')set('recordFiltersEnabled',true);requestRefresh();};
 for(const k of ['gate1Enabled','gate2Enabled','localNZ'])control[k].onchange=()=>{if(on(k))set('recordFiltersEnabled',true);requestRefresh();};
 for(const k of ['x','y','z'])control[k].onchange=()=>{for(const q of layerIds)for(const a of ['x','y','z'])set('axis-caption-'+q+'-'+a,'');requestRefresh();};
 control.sideBasis.onchange=()=>{for(const q of projectionIds)for(const a of ['x','y','z'])set('axis-caption-'+q+'-'+a,'');scheduleRender();};
 control.composite.onchange=()=>{if(on('composite'))set('exportView','main');compositeQuick.hidden=!on('composite');scheduleRender();};
// Grouped cells hold several nuclides and have no single value (grey), so these styles start with one bin per integer.
const oneCellPerInteger=()=>{const m=v('mode');if(v('binMode')==='integer'&&(m==='heat-value'||m==='hist3d'&&v('histMetric')==='value'))set('binMode','unit');};
control.histMetric.addEventListener('change',()=>{oneCellPerInteger();scheduleRender();});
control.mode.onchange=()=>{oneCellPerInteger();if(v('mode')==='hist3d')set('plane','3d');if(v('mode').startsWith('heat-')&&v('plane')==='3d')set('plane','xy');syncModeControls();scheduleRender();};
control.active.onchange=()=>{active=Number(v('active'))||0;selected=null;selectedBin=null;showDetail();scheduleRender();};
for(const k of ['az','el','zoom','panX','panY'])control[k].oninput=()=>{camera={...camera,az:cap('az',defaults.camera.az,-180,180),el:cap('el',defaults.camera.el,-85,85),zoom:cap('zoom',1,.25,5),panX:cap('panX',0,-2000,2000),panY:cap('panY',0,-2000,2000)};scheduleRender();};
control.template.onchange=()=>{const d={single:[2032,1.35,14,4,1.4],double:[4064,1.7,13,3.8,1.3],'nature-single':[2103,1.35,13,3.5,1.2],'nature-double':[4323,1.7,13,3.5,1.2],presentation:[2560,16/9,16,5,1.8],poster:[4800,1.5,20,6,2]}[v('template')];if(d){for(const [i,k] of ['width','ratio','font','size','line'].entries())set(k,d[i]);if(['single','double','nature-single','nature-double'].includes(v('template'))){set('dark',false);set('titleVisible',false);}scheduleRender();}};
function syncSigma(){set('showSigma',root.dataset.uncertaintyVisible!=='false');set('notation',root.dataset.uncertaintyNotation||'parentheses');control.notation.disabled=!on('showSigma');showDetail();if(ready)scheduleRender();}
control.showSigma.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));control.notation.onchange=()=>root.zgSetUncertaintyDisplay?.(on('showSigma'),v('notation'));
new MutationObserver(syncSigma).observe(root,{attributes:true,attributeFilter:['data-uncertainty-visible','data-uncertainty-notation']});
control.plotHeight.onchange=()=>{set('fitScreen',false);scheduleRender();};
let lastHeight=window.innerHeight;
window.addEventListener('resize',()=>{if(lastHeight===window.innerHeight)return;lastHeight=window.innerHeight;if(host.open&&prepared.length&&on('fitScreen'))scheduleRender();});
let lastWidth=0;new ResizeObserver(entries=>{const width=Math.round(entries[0].contentRect.width);if(width!==lastWidth){lastWidth=width;if(host.open&&prepared.length)scheduleRender();}}).observe(plotHost);
root.addEventListener('zg-studio-my-data-change',()=>{
 updateSourceOptions();if(values()==='mine'&&ready){
  const signature=cols=>JSON.stringify(cols.map(c=>[c.key,c.label,c.unit||'']));
  const compatible=dataset?.selectionId==='mine'&&signature(C.scienceColumns(dataset.columns||[]))===signature(C.scienceColumns(api.columns('mine')));
  changeSource(!compatible);
 }else syncDataHub();
});
let replacingGatedPlot=false;
root.addEventListener('zg-nz-gate-change',()=>{if(!replacingGatedPlot&&ready&&dataset&&dataset.selectionId===values())requestRefresh();});
const reaction=root.querySelector('[data-nc-reaction-status]');
if(reaction)new MutationObserver(()=>{
 // The standalone chart starts a lazy reaction fetch during click capture.
 // Replacing the table at "loading" would detach the clicked row before its
 // handler can run. Refresh only once a reaction result is available.
 if(!['ready','error'].includes(reaction.dataset.ready))return;
 for(const k of referenceCache.keys())if(k.startsWith('ame|'))referenceCache.delete(k);
 if(host.open&&ready&&(values()==='ame'||referenceStyle('ame').enabled))requestRefresh();
}).observe(reaction,{attributes:true,attributeFilter:['data-ready']});

 // R13.1 — one data workspace shared by 1D, 2D and 3D.
 const startText={
  hint:WL('Pick data in one of three ways: press a ready-made example, type a name to search, or choose from the list. To plot your own numbers, press “Input data / edit / save” below, paste or upload a table, then apply it.','三种选数据方式：点现成示例、输入名称搜索、或从列表中选择。要画自己的数据，请点下方“输入数据／编辑／保存”，粘贴或上传表格后应用。','Valitse data kolmella tavalla: esimerkki, haku tai luettelo. Omat luvut: avaa alla oleva syöte-editori, liitä tai lataa taulukko ja ota se käyttöön.','Drei Wege zu Daten: Beispiel drücken, Namen suchen oder aus der Liste wählen. Eigene Zahlen: unten den Daten-Editor öffnen, Tabelle einfügen oder laden und anwenden.','データの選び方は3つ：例を押す、名前で検索、一覧から選択。自分の数値は下の入力エディターで表を貼り付けるか読み込み、適用します。','Trois façons de choisir : un exemple prêt, une recherche par nom ou la liste. Pour vos propres valeurs, ouvrez l’éditeur ci-dessous, collez ou importez un tableau, puis appliquez-le.'),
  search:WL('Find a dataset','查找数据集','Hae aineistoa','Datensatz suchen','データを検索','Rechercher des données'),
  loaded:WL('Loaded','已载入','Ladattu','Geladen','読込済み','Données chargées'),
  rows:WL('rows plotted','行用于绘图','riviä kuvaajassa','Zeilen dargestellt','行を描画','lignes tracées'),
  blocked:WL('Excluded by the shared N/Z range','共享 N/Z 范围排除的记录数','Yhteinen N/Z-rajaus poisti','Durch den gemeinsamen N/Z-Bereich ausgeschlossen','共通 N/Z 範囲で除外','Lignes exclues par la plage N/Z commune'),
  clear:WL('Clear shared N/Z range and replot','取消共享 N/Z 限制并重绘','Poista yhteinen N/Z-rajaus ja piirrä','Gemeinsame N/Z-Grenzen aufheben und neu zeichnen','共通 N/Z 範囲を解除して再描画','Retirer les limites N/Z communes et retracer'),
  blank:WL('No points. Check the axes, filters and missing values.','无绘图点。请检查坐标轴、筛选条件和缺失值。','Ei pisteitä. Tarkista akselit, rajaukset ja puuttuvat arvot.','Keine Punkte. Achsen, Filter und fehlende Werte prüfen.','点がありません。軸、条件、欠損値を確認してください。','Aucun point. Vérifiez les axes, les filtres et les valeurs manquantes.'),
  fit:WL('Reset plot filters and axes','重置绘图筛选与坐标轴','Palauta rajaukset ja akselit','Plotfilter und Achsen zurücksetzen','描画条件と軸をリセット','Réinitialiser les filtres et les axes'),
  plot:WL('Show plot','查看图形','Näytä kuvaaja','Diagramm anzeigen','グラフを表示','Voir le graphique'),
  try:WL('Try','试用','Kokeile','Beispiel','例','Essayer')
 };
 const DH={
 heading:WL('1. Data workspace','1. 数据工作区','1. Datatyötila','1. Datenarbeitsbereich','1. データワークスペース','1. Espace de données'),
 plot:WL('3. Plot setup','3. 绘图设置','3. Kuvaajan asetukset','3. Diagrammeinstellungen','3. 描画設定','3. Réglages du tracé'),
 source:WL('Select & load dataset','选择并载入数据集','Valitse ja lataa aineisto','Datensatz wählen und laden','データセットの選択・読込','Choisir et charger les données'),
 empty:WL('None — start with empty data','无数据 — 从空白开始','Ei aineistoa — aloita tyhjästä','Keine Daten — leer beginnen','なし — 空から開始','Aucune donnée — commencer à vide'),
 local:WL('Applied local input','已应用本地输入','Käytetty paikallinen syöte','Aktive lokale Eingabe','適用済みローカル入力','Entrée locale appliquée'),
 localEmpty:WL('Local input — open editor','本地输入 — 打开编辑器','Paikallinen syöte — editori','Lokale Eingabe — Editor öffnen','ローカル入力 — 編集','Entrée locale — ouvrir l’éditeur'),
 evaluations:WL('Evaluations / models / chain inputs','评价库 / 模型 / 核素链输入','Arvioinnit / mallit / ketjut','Evaluationen / Modelle / Ketten','評価・模型・核種鎖','Évaluations / modèles / chaînes'),
 datasets:WL('Example data files','示例数据文件','Esimerkkiaineistot','Beispieldaten','例データ','Fichiers exemples'),
 comparisons:WL('Comparison datasets','比较数据集','Vertailuaineistot','Vergleichsdaten','比較データ','Données de comparaison'),
 active:WL('Active dataset · used by plot','当前数据集 · 绘图使用中','Aktiivinen aineisto · kuvaajassa','Aktiver Datensatz · im Diagramm','使用中のデータセット','Données actives · utilisées'),
 inactive:WL('No active data','没有当前数据','Ei aktiivista aineistoa','Keine aktiven Daten','使用データなし','Aucune donnée active'),
 loading:WL('Loading selected data…','正在载入所选数据…','Ladataan aineistoa…','Daten werden geladen…','データ読込中…','Chargement des données…'),
 load:WL('Load / reload selection','载入 / 重新载入','Lataa / lataa uudelleen','Auswahl laden / neu laden','選択を読込・再読込','Charger / recharger'),
 clear:WL('Clear active data','清除当前数据','Tyhjennä aktiivinen aineisto','Aktive Daten leeren','使用データを解除','Effacer les données actives'),
 edit:WL('Edit active data — all columns','编辑当前数据 — 全部列','Muokkaa aktiivista aineistoa — kaikki sarakkeet','Aktive Daten bearbeiten — alle Spalten','使用データを編集 — 全列','Modifier les données actives — toutes colonnes'),
 pending:WL('Draft is not used by the plot. Apply it when ready.','草稿尚未用于绘图；准备好后应用。','Luonnos ei ole kuvaajassa; käytä se erikseen.','Entwurf wird noch nicht verwendet.','下書きは未使用。準備後に適用。','Brouillon non utilisé ; appliquer quand il est prêt.'),
 applied:WL('Applied local input matches the editor.','已应用本地输入与编辑区一致。','Käytetty syöte vastaa editoria.','Aktive Eingabe entspricht dem Editor.','適用済み入力は編集内容と一致。','L’entrée appliquée correspond à l’éditeur.'),
 blank:WL('Editor is empty. Paste or upload CSV/TXT.','编辑区为空；粘贴或上传 CSV/TXT。','Editorissa ei ole tietoja.','Editor ist leer; CSV/TXT einfügen.','エディターは空。CSV/TXTを入力。','Éditeur vide ; coller ou importer CSV/TXT.'),
 table:WL('Full active data table (all source rows & columns)','当前完整数据表（全部源行与列）','Koko aktiivinen taulukko','Vollständige aktive Datentabelle','使用データの全行・全列','Table active complète (toutes lignes et colonnes)'),
 cohort:WL('In current plot cohort','属于当前绘图数据集','Kuvaajan valikoimassa','Im aktuellen Diagrammdatensatz','現在の描画対象','Dans la cohorte tracée'),
 only:WL('Show plot cohort only','仅查看绘图数据','Näytä vain kuvaajan aineisto','Nur Diagrammkohorte','描画対象のみ','Cohorte tracée uniquement'),
 search:WL('Search all table columns','搜索表中全部列','Hae kaikista sarakkeista','Alle Tabellenspalten durchsuchen','全列を検索','Rechercher dans toutes les colonnes'),
 example:WL('Optional examples — load data + figure settings','可选示例 — 载入数据与绘图设置','Esimerkit — aineisto ja asetukset','Beispiele — Daten und Diagrammeinstellungen','例 — データと図の設定','Exemples — données et réglages'),
 examplePending:WL('Example selected, not yet applied. Use its Load button.','已选择示例，尚未应用；请点击载入。','Esimerkki valittu, ei vielä käytössä.','Beispiel gewählt, noch nicht angewandt.','例を選択、未適用。読込を押す。','Exemple choisi, non appliqué ; cliquer sur Charger.'),
 exampleApplied:WL('Example applied to active dataset:','示例已应用为当前数据：','Esimerkki käytössä:','Beispiel angewandt:','例を適用：','Exemple appliqué :'),
 tableHint:WL('The table retains all source records. Checked rows pass the active plot filters; unchecked rows are retained but excluded. A blank/indeterminate check indicates unmatched identity. For binned plots, one cell may contain multiple records.','表保留全部源记录。勾选行通过当前筛选；未勾选行仍保留但不参与绘图。无法匹配的记录标记为不确定；一个分箱可含多条记录。','Taulukko säilyttää kaikki lähderivit; valinta tarkoittaa kuvaajan suodatusta.','Alle Quellzeilen bleiben erhalten; Haken zeigt die aktuelle Filterkohorte.','全行を保持。チェックは現在の描画条件を満たす行。','Toutes les lignes sont conservées ; la coche indique la cohorte filtrée.'),
 hint:WL('Selecting a dataset loads it directly. Examples below also apply their figure settings when you press Load. Uploading or editing only changes a draft until Apply. Formatting alone never replaces data.','选择数据集即载入；下方示例点击载入时也应用绘图设置。上传或编辑只改变草稿，应用后才使用。纯格式不替换数据。','Valinta lataa aineiston; luonnos ei muuta kuvaajaa ennen käyttöä.','Die Auswahl lädt Daten; Entwürfe werden erst nach Anwenden genutzt.','選択で読込。下書きは適用まで未使用。','La sélection charge les données ; le brouillon reste inactif avant application.'),
 count:WL('source rows','源记录','lähderiviä','Quellzeilen','元データ行','lignes source'),
 selected:WL('plot cohort','绘图记录','kuvaajakohortti','Diagrammkohorte','描画対象','cohorte tracée'),
 columns:WL('columns','列','saraketta','Spalten','列','colonnes')
 };
 const hub=mk('section',{class:'ns-data-hub','data-studio-data-hub':''});
 const sourceGrid=mk('div',{class:'ns-data-source-grid'}),sourceActions=mk('div',{class:'ns-bar'});
 const activeCheck=mk('input',{type:'checkbox',disabled:'disabled','data-studio-source-used':'','aria-label':DH.active});
 const activeName=mk('strong',{'data-studio-active-source':'',text:DH.inactive}),activeStatus=mk('p',{'data-studio-active-summary':'',class:'zg-small','aria-live':'polite'});
 const draftStatus=mk('p',{'data-studio-draft-summary':'',class:'zg-small','aria-live':'polite'});
 const sourceState=mk('div',{class:'ns-data-status'},[mk('label',{class:'ns-check'},[activeCheck,activeName]),activeStatus,draftStatus]);
 hub.append(mk('h4',{text:DH.heading}),mk('p',{class:'zg-small',text:startText.hint}),sourceGrid,sourceState,sourceActions);
 moveField('source',sourceGrid);control.source.closest('label').querySelector('span').textContent=DH.source;
 moveAction('refresh',sourceActions);sourceActions.querySelector('[data-studio-action=refresh]').textContent=DH.load;
 button('clear-active-source',DH.clear,sourceActions,()=>{resetExampleSelections();set('source','empty');return changeSource(true);});
 moveAction('open-input-editor',sourceActions);moveAction('quick-copy-all',sourceActions);sourceActions.querySelector('[data-studio-action=quick-copy-all]').textContent=DH.edit;
 moveAction('open-mass-editor',sourceActions);
 const exampleShell=exampleControls.parentElement;
 const exampleLoad=mk('details',{class:'ns-controls','data-studio-example-loader':''});exampleLoad.append(mk('summary',{text:DH.example}),exampleControls);exampleControls.append(scientificNote,guidePanel);moveField('examplePreset',exampleControls);moveAction('apply-example-preset',exampleControls);moveField('scientificExample',exampleControls);moveAction('reapply-scientific',exampleControls);
 exampleControls.append(scientificNote,guidePanel);
 if(exampleShell&&exampleShell!==exampleLoad&&!exampleShell.contains(exampleControls))exampleShell.remove();
 scientificNote.setAttribute('role','status');
 referencePanel=mk('details',{class:'ns-controls','data-studio-reference-layers':''});referencePanel.open=false;
 referenceList=mk('div',{'data-studio-reference-list':''});referenceStatus=mk('p',{class:'zg-small','aria-live':'polite','data-studio-reference-status':''});
 referenceQuantitySelect=mk('select',{'aria-label':WL('Quantity for untyped value column','未声明 value 列的物理量','Suure','Größe','物理量','Grandeur')});
 referenceQuantitySelect.onchange=()=>{referenceQuantity=referenceQuantitySelect.value;requestRefresh();};
 const refQuantityLabel=mk('label',{class:'ns-field'},[mk('span',{text:WL('Quantity for generic value column (if not declared)','通用 value 列物理量（若未声明）','Suure yleiselle arvosarakkeelle','Größe für generische Wertespalte','汎用 value 列の物理量','Grandeur pour la colonne value')}),referenceQuantitySelect]);
 referencePanel.append(mk('summary',{text:WL('Reference curves / surfaces — independent checkboxes','参考曲线／曲面 — 独立复选框','Vertailukäyrät / pinnat','Referenzkurven / Flächen','参照曲線・曲面','Courbes / surfaces de référence')}),mk('p',{class:'zg-small',text:WL('Same observable and compatible units only. Reference layers do not change the primary data, bins, or colour scale. Curves and surfaces are shown in scatter, line, surface and wireframe plots; aggregate histograms/heatmaps omit them.','仅同物理量与兼容单位；参考层不改变主数据、分箱或色标。散点、曲线、曲面及线框显示参考层；统计直方图和热图不叠加。','Sama suure ja yhteensopivat yksiköt; vertailu ei muuta pääaineistoa tai tilastoja.','Gleiche Größe und kompatible Einheiten; Referenzen ändern keine Hauptdaten oder Histogramme.','同じ物理量と互換単位のみ。主データ・集計は変更しません。','Même grandeur et unités compatibles ; aucune modification des données ou agrégats.')}),refQuantityLabel,referenceList,referenceStatus);
 button('reference-scatter',WL('Switch to scatter to show references','切换散点图以显示参考层','Näytä vertailu pisteinä','Referenzen als Punkte anzeigen','散布図で参照を表示','Afficher en nuage de points'),referencePanel,()=>{if(chainActive()){set('workspaceMode','studio3d');syncWorkspaceUI();set('mode','scatter');requestRefresh();}else{set('mode','scatter');scheduleRender();}});
 for(const fmt of ['csv','txt','xlsx'])button('reference-download-'+fmt,WL('Save reference data','保存参考数据','Tallenna vertailu','Referenzdaten speichern','参照データ保存','Enregistrer les références')+' '+fmt.toUpperCase(),referencePanel,()=>exportReferenceRows(fmt));
 hub.append(referencePanel,exampleLoad,local.parentElement,massEditor.parentElement,provenance);
 const dataTable=mk('details',{class:'ns-controls','data-studio-data-table':''});
 const tableTitle=mk('summary',{text:DH.table}),tableNote=mk('p',{class:'zg-small',text:DH.tableHint}),tableStatus=mk('p',{class:'zg-small','data-studio-table-status':'','aria-live':'polite'});
 const tableControls=mk('div',{class:'ns-data-table-controls'});
 const tableSearch=mk('input',{type:'search',placeholder:DH.search,'aria-label':DH.search,'data-studio-table-search':''});
 const cohortOnly=mk('input',{type:'checkbox','data-studio-cohort-only':''});
 const pageSize=mk('select',{'aria-label':localized('Rows per page'),'data-studio-table-page-size':''});opts(pageSize,[10,25,50,100].map(n=>[String(n),String(n)]),'25');
 const prev=button('table-prev','‹',tableControls,()=>{tablePageIndex--;drawSourceTable();}),next=button('table-next','›',tableControls,()=>{tablePageIndex++;drawSourceTable();});
 prev.setAttribute('aria-label',localized('Previous data page'));next.setAttribute('aria-label',localized('Next data page'));
 tableControls.prepend(tableSearch,mk('label',{class:'ns-check'},[cohortOnly,document.createTextNode(DH.only)]),pageSize);
 const exports=mk('div',{class:'ns-bar'});
 for(const f of ['csv','txt','xlsx'])button('full-table-'+f,WL('Full table','完整表','Koko taulukko','Vollständige Tabelle','全表','Table complète')+' '+f.toUpperCase(),exports,()=>exportFullSource(f));
 const scroll=mk('div',{class:'ns-data-scroll',tabindex:'0','aria-label':DH.table});
 const tableEl=mk('table',{'data-studio-source-table':''});scroll.append(tableEl);
 dataTable.append(tableTitle,tableNote,tableControls,tableStatus,exports,scroll);hub.append(dataTable);
 const jump=(parent,target,label)=>{
   const link=mk('button',{type:'button',class:'zg-btn','data-jump':'',text:localized(label)});
   link.onclick=()=>{const dest=target===plotHost && chainActive()?chainCanvas:target;if(dest!==chainCanvas)dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});};
   parent.prepend(link);
 };
 const menuStyle=mk('style');
 menuStyle.textContent=`
 [data-nc-studio] select:not([multiple]) {
   appearance:none;box-sizing:border-box;min-height:2.5rem;height:auto;
   font:inherit;line-height:1.4;padding:.45rem 2rem .45rem .6rem;
   color:CanvasText;background-color:Canvas;border:1px solid #8799a5;border-radius:.4rem;
   background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
   background-size:5px 5px;background-position:calc(100% - 14px) center,calc(100% - 9px) center;background-repeat:no-repeat;
 }
 [data-nc-studio] select:disabled{opacity:.65}
 [data-nc-studio] .ns-data-hub [data-plot-reason]:not([hidden]){padding:.7rem;border-inline-start:4px solid #d97706;background:#f59e0b15}
 [data-nc-studio] .ns-data-hub [data-source-search]{border-radius:.5rem;border:1px solid #8799a5}
 [data-nc-studio] button:disabled,[data-nc-studio] [inert]{opacity:.56!important;filter:grayscale(1);cursor:not-allowed!important;box-shadow:none!important}
 [data-nc-studio] [data-next-step]{display:block;padding:.68rem .85rem;border-radius:.5rem;background:#16887b13;border-inline-start:4px solid #16887b;margin:.55rem 0}
 [data-nc-studio] [data-next-step][aria-busy=true]{border-color:#c58520;background:#d79b2615}
 [data-nc-studio] [data-primary-plot]:enabled{background:#08665f!important;color:white!important;border-color:#08665f!important;font-weight:700}
 [data-nc-studio] .ns-data-hub [hidden]{display:none!important}
 `;
 hub.append(menuStyle);
 const starters=mk('div',{class:'ns-bar'}),findSource=mk('input',{type:'search',placeholder:startText.search+' · 132Sn, RIPL, Ag','aria-label':startText.search,'data-source-search':''});
 const found=mk('div',{class:'ns-bar','aria-live':'polite','data-source-results':''});
 const findBox=mk('div',{'data-source-find':''});
 findSource.style.cssText='width:min(100%,26rem);padding:.5rem;box-sizing:border-box';
 const filterList=()=>{
   const q=findSource.value.trim().toLowerCase();let n=0;
   for(const opt of control.source.options){
     const match=!q||[opt.textContent,opt.value].join(' ').toLowerCase().includes(q);
     opt.hidden=!match;if(match)n++;
   }
   for(const group of control.source.querySelectorAll('optgroup'))group.hidden=![...group.children].some(o=>!o.hidden);
   found.replaceChildren();
   if(!q)return;
   const hits=[...control.source.options].filter(o=>!o.hidden&&!o.disabled&&o.value!=='empty');
   found.append(mk('small',{text:hits.length?WL('Click a dataset to plot it','点击数据集即可绘图','Piirrä napsauttamalla aineistoa','Datensatz anklicken zum Zeichnen','クリックして描画','Cliquer sur un jeu pour le tracer')+' ('+hits.length+')':WL('No dataset matches. Try Sn, Q(α), WS4 or half-life.','无匹配数据集。可试 Sn、Q(α)、WS4、half-life。','Ei osumia. Kokeile Sn, Q(α), WS4.','Keine Treffer. Z. B. Sn, Q(α), WS4.','該当なし。Sn、Q(α)、WS4 などで検索。','Aucun résultat. Essayez Sn, Q(α), WS4.')}));
   for(const opt of hits.slice(0,8)){
     const b=mk('button',{type:'button',class:'zg-btn','data-source-hit':opt.value,text:opt.textContent});
     b.onclick=async()=>{if(loading)return;findSource.value='';control.source.value=opt.value;filterList();control.source.value=opt.value;await control.source.onchange();};
     found.append(b);
   }
   if(hits.length>8)found.append(mk('small',{text:'… +'+(hits.length-8)}));
 };
 findSource.oninput=filterList;
 findSource.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();const hits=[...control.source.options].filter(o=>!o.hidden&&!o.disabled);if(hits.length===1){control.source.value=hits[0].value;control.source.onchange();}else control.source.focus();}
 };
 findBox.append(findSource,found);
 const snSource='example:AME2026_derived_d3p.csv';
 const snHint=mk('small',{'data-sn-guide':'',text:WL(
  'Column height and all three maps show Δₚ⁽³⁾ in keV. Red marks ¹³²Sn. Amber edges indicate extrapolated heights.',
  '柱高和三幅投影图均表示 Δₚ⁽³⁾（keV）。红色标出 ¹³²Sn，琥珀色边框表示外推柱高。',
  'Korkeus ja väri kuvaavat suuretta Δₚ⁽³⁾ (keV). Punainen merkitsee ydintä ¹³²Sn. Avoimet ympyrät ovat ekstrapolointeja.',
  'Höhe und Farbe zeigen Δₚ⁽³⁾ (keV). Rot markiert ¹³²Sn, offene Kreise kennzeichnen extrapolierte Werte.',
  '高さと色は Δₚ⁽³⁾ (keV)。赤は ¹³²Sn、白抜きの丸は外挿値です。',
  'Hauteur et couleur indiquent Δₚ⁽³⁾ (keV). Le rouge repère ¹³²Sn, les cercles vides les extrapolations.')});
 const snModes=mk('div',{class:'ns-bar','data-sn-views':''});
 const snButtons=[];
 async function showSnLandscape(layout){
  if(loading)return;
  for(const b of snButtons)b.disabled=true;
  try{
   checkTemplateWindow({N:[74,92],Z:[44,56]});
   await optionalCatalogue();
   if(![...control.source.options].some(o=>o.value===snSource))throw Error('AME2026_derived_d3p.csv');
   set('workspaceMode','studio3d');syncWorkspaceUI();
   findSource.value='';filterList();cancelFileRead();resetExampleSelections();resetChainDataWindows();
   set('source',snSource);await changeSource(true,false);
   if(values()!==snSource||dataset?.selectionId!==snSource||host.dataset.studioState==='error')return;
   publicationStyle();
   if(layout!=='solo')enableComposite();
   const physical=layout==='maps';
   const settings={mode:'hist3d',histMetric:'value',histBase:'xy',binMode:'unit',plane:'3d',multi:false,
    colour:'',sizecol:'',palette:'plasma',classMethod:'continuous',classRoundOut:true,
    zAspect:.70,barWidth:.86,equalNuclear:!physical,barEdges:true,line:1.05,size:3.6,font:15,margin:.04,
    magicGuides:true,magicGuideLabels:false,magicN:true,magicZ:true,highlightNuclide:'132Sn',
    nuclideLabels:true,labelValues:false,labelBudget:6,magicPoints:true,highlightLabel:true,
    sideBasis:physical?'nuclear':'axes',sideMode:physical?'heat-value':'scatter',
    'side-mode-xy':'heat-value',sharedLegend:true,sideLegend:true,heatOverlay:true,
    'labels-xy':false,'labels-xz':false,'labels-yz':false,
    'layer-font-main':1.12,'layer-font-xy':.93,'layer-font-xz':.93,'layer-font-yz':.93};
   for(const [k,val] of Object.entries(settings))set(k,val);
   camera={...defaults.camera,az:-30,el:22};syncCamera();applyColourConfig(false);
   syncModeControls();await refresh();

  }catch(e){fail(e);}finally{for(const b of snButtons)b.disabled=false;}
 }
 for(const [key,title] of [
  ['maps',startText.try+' · ¹³²Sn Δₚ⁽³⁾ · 3D + N–Z, N–A, Z–A'],
  ['profiles','¹³²Sn · 3D + N–Z + Δ(N), Δ(Z)'],
  ['solo','¹³²Sn · 3D']]){
  const b=mk('button',{type:'button',class:'zg-btn','data-sn-view':key,text:title});
  if(key==='maps')b.setAttribute('data-start-sn','');
  b.onclick=()=>showSnLandscape(key);snButtons.push(b);snModes.append(b);
 }
 starters.append(snHint,snModes);starters.prepend(mk('strong',{text:WL('Ready-made ¹³²Sn examples:','现成示例（¹³²Sn）：','Valmiit ¹³²Sn-esimerkit:','Fertige ¹³²Sn-Beispiele:','¹³²Sn の例：','Exemples ¹³²Sn prêts :')}));starters.append(snHint);sourceGrid.before(starters,findBox);
 // Paper plots: one click loads each in the Studio; the links open the figure page, 3D atlas and OES pages.
 const paperBar=mk('div',{class:'nc-paper-links','data-paper-examples':''});
 paperBar.append(mk('strong',{text:WL('Paper plots (click to load here):','论文图（点击即在此载入）：','Artikkelin kuvaajat:','Plots der Arbeit:','論文の図：','Tracés de l’article :')}));
 ['Rᴼᴱˢ','Rᴼᴱˢ − LD9','2026 − 2020','Parity chains','σ correlations','K · N = 90','Kₙ','Āₙ','Cₙ'].forEach((name,index)=>{
   const b=mk('button',{type:'button',class:'zg-btn','data-paper-view':String(index+1),text:(index+1)+' · '+name});
   b.onclick=async()=>{if(loading||scientificBusy)return;b.disabled=true;try{await scientificCatalogue();scientificControl.value='paper_view_'+(index+1);await applyScientificExample();}finally{b.disabled=false;}};
   paperBar.append(b);
 });
 const oesBase=new URL('../oes/',new URL(root.dataset.ame||'../data/x',document.baseURI));
 for(const [file,label] of [['figures.html',WL('All paper figures (47) + CSV','全部论文图（47）+ CSV','Kaikki artikkelin kuvat + CSV','Alle Abbildungen + CSV','論文の全図 + CSV','Toutes les figures + CSV')],['atlas.html?fig=7',WL('Paper 3D plots','论文三维图','Artikkelin 3D-kuvat','3D-Plots der Arbeit','論文の 3D 図','Tracés 3D de l’article')],['index.html',WL('OES laboratory','OES 实验室','OES-laboratorio','OES-Labor','OES ラボ','Laboratoire OES')],['ld.html','LD5 / LD9']]){
   const link=mk('a',{text:label+' ↗',target:'_blank',rel:'noopener'});const url=new URL(file,oesBase);url.searchParams.set('lang',lang);link.href=url.href;paperBar.append(link);
 }
 starters.append(paperBar);
 const actions=mk('div',{class:'ns-bar'}),issue=mk('p',{'role':'status','data-plot-reason':''});
 const removeGate=mk('button',{type:'button',class:'zg-btn','data-remove-gate':'',text:startText.clear});
 removeGate.onclick=()=>root.zgSetCoordinateGate(false,{});
 const fitData=mk('button',{type:'button',class:'zg-btn','data-fit-loaded':'',text:startText.fit});
 fitData.onclick=()=>{
  if(!dataLoaded())return;
  resetChainDataWindows();clearFilters();resetCameras();set('multi',false);
  set('workspaceMode','studio3d');syncWorkspaceUI();set('mode','scatter');set('plane','3d');
  populateColumns(dataset.columns,true);requestRefresh();
 };
 const views=['xy','3d'].map(plane=>{
  const b=mk('button',{type:'button',class:'zg-btn',text:WL('Switch to scatter','切换散点图','Vaihda pisteisiin','Punktdiagramm','散布図に切替','Nuage de points')+' · '+(plane==='xy'?'2D':'3D'),'data-show-plane':plane});
  b.onclick=()=>{set('workspaceMode','studio3d');syncWorkspaceUI();set('mode','scatter');set('plane',plane);requestRefresh();goTo(plotHost);};
  return b;
 });
 actions.append(removeGate,fitData,...views);
 const downloads=['csv','png'].map(fmt=>{
  const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost',text:'↓ '+fmt.toUpperCase(),'data-quick-export':fmt});
  b.onclick=()=>host.querySelector('[data-studio-action="'+(chainActive()?'chain-':'')+fmt+'"]')?.click();
  actions.append(b);return b;
 });
 sourceState.after(issue,actions);
 const stepNote=mk('strong',{'data-next-step':'',role:'status','aria-live':'polite'});
 const inspectRows=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-inspect-rows':'',text:WL('View data','查看数据','Näytä tiedot','Daten anzeigen','データを表示','Voir les données')});
 inspectRows.onclick=()=>{showData.checked=true;setTableChoice();goTo(dataTable);};
 actions.before(stepNote);actions.style.gap='.55rem';actions.prepend(inspectRows);actions.after(dataTable);
 const progressText={
  busy:WL('Loading data and preparing the plot…','正在加载数据并绘图…','Ladataan aineistoa ja piirretään…','Daten und Diagramm werden geladen…','データを読み込み、作図中…','Chargement et préparation du graphique…'),
  choose:WL('Start by choosing a dataset or trying the example.','请先选择数据集或试用示例。','Valitse aineisto tai kokeile esimerkkiä.','Datensatz wählen oder Beispiel testen.','データセットまたは例を選択してください。','Choisissez un jeu de données ou essayez l’exemple.'),
  ready:WL('Plot ready. View the data or open the plot below.','绘图完成。请查看数据或打开下方图形。','Kuvaaja valmis. Katso tiedot tai avaa kuvaaja.','Diagramm bereit. Daten prüfen oder Diagramm öffnen.','作図完了。データまたはグラフを表示できます。','Graphique prêt. Consultez les données ou ouvrez le graphique.'),
  check:WL('Review the data and settings before plotting.','请先检查数据和绘图设置。','Tarkista aineisto ja asetukset.','Daten und Einstellungen prüfen.','データと設定を確認してください。','Vérifiez les données et les réglages.'),
 };
 // Visibility is a preference, independent of source, inclusion and exports.
 const preference='nuclear-studio.show-table.v1';
 const tickBox=(key,caption,box)=>{
  const input=mk('input',{type:'checkbox',[key]:''});
  box.append(mk('label',{class:'ns-check'},[input,document.createTextNode(caption)]));return input;
 };
 const showData=tickBox('data-show-data-table',WL('Show data table','显示数据表','Näytä taulukko','Datentabelle anzeigen','データ表を表示','Afficher le tableau'),actions);
 try{showData.checked=localStorage.getItem(preference)!=='off';}catch{showData.checked=true;}
 function setTableChoice(){
  dataTable.hidden=!showData.checked;dataTable.open=showData.checked;
  try{localStorage.setItem(preference,showData.checked?'on':'off');}catch{}
  syncDataHub();
 }
 dataTable.open=showData.checked;dataTable.hidden=!showData.checked;
 showData.onchange=setTableChoice;
 const expandedCols=tickBox('data-all-columns',WL('All source columns','全部源列','Kaikki sarakkeet','Alle Quellspalten','全列','Toutes les colonnes'),tableControls);
 expandedCols.onchange=()=>{tablePageIndex=0;lastTableDataset=null;syncDataHub();};
 const exactHint=words('Enter a nuclide such as 132Sn for an exact match, or search text','输入 132Sn 等核素精确匹配，或搜索文本');
 tableSearch.placeholder=exactHint;tableSearch.title=exactHint;
 const tableShort=WL('Active data','当前数据','Aktiivinen data','Aktive Daten','使用中のデータ','Données actives');
 tableTitle.textContent=tableShort;

 const tableLinks=mk('div',{class:'ns-bar ns-table-tools'});dataTable.before(tableLinks);
 const draftCopy=button('copy-plot-input',WL('Edit a copy','编辑副本','Muokkaa kopiota','Kopie bearbeiten','コピーを編集','Modifier une copie'),tableLinks,()=>{
  if(pendingInput()){openEditor();goTo(ta);return;}
  copyInput();goTo(draftPreview);
 });
 const massEntry=sourceActions.querySelector('[data-studio-action=open-mass-editor]');
 tableLinks.append(massEntry);
 const backToPlot=where=>{
  const b=mk('button',{type:'button',class:'zg-btn','data-view-current':'',text:WL('View current plot','查看当前图形','Näytä nykyinen kuvaaja','Aktuelles Diagramm','現在の図を表示','Voir le graphique actuel')});
  b.onclick=()=>goTo(chainActive()?chainCanvas:plotHost);where.append(b);return b;
 };
 const seeAfterApply=backToPlot(local),seeAfterMass=backToPlot(massEditor);
 local.querySelector('[data-studio-action=apply-local]').after(seeAfterApply);
 // The site-wide exporter generates a PDF button for every PNG button.
 // These groups already own PDF actions with the correct plot scope.
 for(const id of ['png','chain-png','export-png','bar-png','chain-bar-png']){
  const trigger=content.querySelector('[data-studio-action="'+id+'"]');
  if(trigger&&trigger.parentElement.querySelector('[data-studio-action="'+id.replace('png','pdf')+'"]'))trigger.dataset.pdfReady='true';
 }
 const stepHelp=mk('details',{class:'ns-controls ns-step-help'});
 stepHelp.append(mk('summary',{text:WL('Which data will I plot?','我在绘制哪些数据？','Mitä tietoja piirrän?','Welche Daten werden dargestellt?','どのデータを描画しますか？','Quelles données seront tracées ?')}));
 const helpItems=[
  words('Choose one primary dataset. Chart My Data uses the applied user table only. Reference layers are separate. A shared chart gate can still limit the plotted region.','选择一个主数据源。核图“我的数据”仅使用已应用的用户表。参考图层单独控制。共享核图范围仍可能限制绘图区域。'),
  words('Edit a copy opens a private draft. Select a value in the input preview, edit it and apply the draft. Cancel or undo to recover the prior value. The original source stays intact.','“编辑副本”打开本地草稿。选择输入预览中的数值，编辑后应用。可取消或撤销。原始数据保持不变。'),
  words('New ME opens a separate ground-state mass draft. Add your value and uncertainty, then update the draft. To change only the displayed observable use Edit a copy instead.','“新质量”打开独立的基态质量草稿。输入值和不确定度并更新草稿。如仅修改所示物理量，使用“编辑副本”。'),
  words('Plot inputs only uses your mass excesses in keV. Compare with AME gives new minus reference. A derived quantity such as S₂ₙ takes unchanged neighbours from the named AME edition. No difference σ is inferred from missing covariance.','“仅绘制输入”使用质量过剩（keV）。比较差值为新值减 AME。S₂ₙ 等推导量从所示 AME 版本读取未替换的邻核。缺少协方差时不推断差值误差。'),
  words('View current plot keeps the chosen figure. Switching to scatter changes its style. Save mass inputs separately from result rows. Keep a portable session for the plotted data and settings.','“查看当前图形”保持原图。切换散点图会改变图形样式。质量输入与结果行分别保存，使用便携会话保存绘图数据和设置。')
 ];
 stepHelp.append(mk('ol',{},helpItems.map(text=>mk('li',{text}))));
 const picture=mk('canvas',{'aria-hidden':'true'});
 const mini=mk('button',{type:'button',class:'ns-live-thumbnail','aria-label':seeAfterApply.textContent},[picture,mk('span',{text:seeAfterApply.textContent})]);
 mini.hidden=true;sourceState.prepend(mini);
 mini.onclick=()=>goTo(chainActive()?chainCanvas:plotHost);
 function showThumbnail(enabled){
  const src=chainActive()?chainCanvas:plotHost.querySelector('[data-studio-canvas="'+active+'"]');
  mini.hidden=!enabled||!src?.width||!src?.height;
  if(mini.hidden)return;
  const key=[host.dataset.studioRevision,active].join('/');
  if(mini.dataset.image===key)return;
  const factor=Math.min(440/src.width,290/src.height);
  picture.width=Math.round(src.width*factor);picture.height=Math.round(src.height*factor);
  picture.getContext('2d').drawImage(src,0,0,picture.width,picture.height);
  mini.dataset.image=key;
 }
 const chartSource=mk('div',{class:'ns-chart-choice'});
 const useMine=tickBox('data-use-chart-input',WL('Use Chart My Data','使用核图“我的数据”','Käytä kartan omia tietoja','Eigene Kartendaten nutzen','核図表のマイデータを使用','Utiliser mes données de la carte'),chartSource);
 const mineHint=mk('small',{'data-chart-hint':''});chartSource.append(mineHint);
 sourceGrid.after(chartSource);dataTable.after(stepHelp);
 let previousSource='ame',shownSource=null;
 useMine.onchange=async()=>{
  if(useMine.checked)previousSource=values();
  const id=useMine.checked?'mine':previousSource;
  control.source.value=id;if(!values())control.source.value='empty';
  await control.source.onchange();
 };
 function pendingInput(){
  const raw=ta.value;
  if(!raw.trim()||raw===localRaw)return false;
  // Only a snapshot made by the two Copy actions has a column map.
  // Browsing an untouched copy leaves the current figure exportable.
  // Pasted or imported data still need Apply, even before the first edit.
  return !draftMap||raw!==draftOriginal.replace(/\r\n?/g,'\n');
 }
 function updateWorkControls(loaded,canPlot){
  showThumbnail(canPlot);
  const count=api.myDataStatus?.()?.rows||0;
  if(values()!=='mine')previousSource=values();
  useMine.checked=values()==='mine';useMine.disabled=!!loading||(!count&&!useMine.checked);chartSource.hidden=!count&&!useMine.checked;
  mineHint.textContent=count?count+' · '+words('Applied chart rows only. Uncheck to return to the previous source.','仅使用核图中已应用的数据行。取消勾选返回上一来源。'):words('First apply a table in Chart My Data. For adopted masses use New masses / AME comparison.','先在核图“我的数据”中应用数据表。已采用质量请使用“新质量 / AME 比较”。');
  expandedCols.disabled=!loaded;
  draftCopy.disabled=!loaded||!!loading;
  draftCopy.textContent=pendingInput()?words('Resume input draft','继续编辑输入草稿'):WL('Edit a copy','编辑副本','Muokkaa kopiota','Kopie bearbeiten','コピーを編集','Modifier une copie');
  massEntry.disabled=!!loading;
  tableNote.textContent=words('Ticks show plotted rows. Search filters this table only. Full table exports include every row and column.','勾选标记表示已进入绘图。搜索只筛选此表。完整表导出全部行列。')+
   (hasShift()?words(' The shift holds the formula fixed and substitutes your masses. Δ compares with the published AME quantity and can differ slightly.',' 质量组合差值使用同一公式替换新质量。Δ 与已发表的 AME 量比较，两者可能有微小差异。'):'');
  function hasShift(){return loaded&&dataset.columns.some(c=>c.label==='stencil_shift');}
  seeAfterApply.disabled=!canPlot||pendingInput()||values()!=='local';
  seeAfterMass.disabled=!canPlot||!isMassResult()||staleMassResult();
  tableTitle.textContent=tableShort+(loaded?' · '+dataset.rows.length:'');
  const has=k=>loaded&&dataset.columns.some(c=>c.label===k);
  const stale=staleMassResult();
  const comparison=massEditor.querySelector('[data-studio-action=compare-three-panels]');
  comparison.disabled=!!loading||!!dirty||pendingInput()||stale||(has('ame_value')&&!compareMass.checked)||!has('value')||!has('delta')||!(has('ame_value')||has('original_value'));
  comparison.title=comparison.disabled?words('Calculate a comparison with common rows first.','请先计算含匹配数据行的比较结果。'):'';
  massEditor.querySelector('[data-studio-action=show-comparison-column]').disabled=!!loading||!!dirty||pendingInput()||stale||!has(v('comparisonView'))||(!compareMass.checked&&has('ame_value')&&v('comparisonView')!=='value');
  if(!loading&&(stale||pendingInput()))stepNote.textContent=stale?words('Mass inputs or settings changed. Plot again before exporting. The table still shows the previous result.','质量输入或设置已变更，请重新绘图后导出。当前表格仍为上次结果。'):words('Input draft pending. Apply it to update the plot. The active source is unchanged.','输入草稿尚未应用。请应用后更新绘图，当前数据源保持不变。');
 }
 for(const el of [control.comparisonView,control.massQuantity,control.massCohort])el.addEventListener('change',()=>syncDataHub());
 function staleMassResult(){
  if(!isMassResult())return false;
  if(massInputRaw!==massText.value)return true;
  return !!massRequest&&massRequest.data===localData&&
   (!compareMass.checked||massRequest.covariance!==root.dataset.covarianceStatus||massRequest.q!==v('massQuantity')||massRequest.cohort!==v('massCohort'));
 }
 function isMassResult(){return values()==='local'&&!!massInputRaw&&/^Local mass scenario/.test(localData?.name||localData?.source||draftName);}
 // Build the default view from the data already loaded. Request auxiliary
 // catalogues only for All source columns or a full export.
 function currentTable(){
  const raw=dataset.inputRaw||dataset.sourceTableRaw;
  if(raw){
   const t=C.readTable(raw);
   if(t.rows.length===dataset.rows.length){
    const first=['nuclide','state','Z','N',t.header.includes('value_raw')?'value_raw':'value',t.header.includes('sigma_raw')?'sigma_raw':'sigma','unit','ame_value','ame_value_sigma','delta','stencil_shift','quantity','reference_edition','source_kind','reference'];
    const ids=first.map(k=>t.header.indexOf(k)).filter(i=>i>=0);
    const hidden=new Set();
    for(const key of ['value','sigma']){
     const i=t.header.indexOf(key),j=t.header.indexOf(key+'_raw');
     if(i>=0&&j>=0&&t.rows.every(r=>!r[i]||r[j]))hidden.add(i);
    }
    const order=[...new Set([...ids,...t.header.map((_,i)=>i).filter(i=>!hidden.has(i))])];
    return {header:order.map(i=>t.header[i]),rows:t.rows.map(r=>order.map(i=>r[i])),sourceRows:dataset.rows};
   }
  }
  const axes=[...new Set([...(chainActive()?['chainQuantity','chainXColumn']:['z','x','y']), 'colour','extra1','extra2','extra3'].map(v).filter(k=>k&&!['N','Z','A'].includes(k)))];
  const cols=axes.map(k=>dataset.columns.find(c=>c.key===k)).filter(Boolean);
  const heading=c=>c.label+(c.unit&&!c.label.includes('['+c.unit+']')?' ['+c.unit+']':'');
  const header=[words('Nuclide','核素'),words('State','核态'),'Z','N',...cols.flatMap(c=>[heading(c),'σ · '+heading(c)]),words('Source','数据源')];
  const rows=dataset.rows.map(r=>[r.label,r.state,r.Z,r.N,...cols.flatMap(c=>{
   const d=C.field(r,c.key);
   const token=(n,flag)=>Number.isFinite(n)?String(Number(n.toPrecision(12)))+(flag?'#':''):'—';
   return [token(d?.v,d?.estimated),token(d?.s,d?.sigmaEstimated)];
  }),r.source]);
  return {header,rows,sourceRows:dataset.rows};
 }

 // A draft is private to this tab. The only persisted user choice is table visibility.
 const massBar=mk('div',{class:'ns-bar ns-mass-steps'});
 const massList=mk('div',{class:'ns-data-scroll ns-mass-list','data-mass-list':''});
 const massReadiness=mk('p',{'data-mass-ready':'',role:'status',class:'zg-small ns-mass-note'});
 const chartImport=mk('div',{class:'ns-chart-choice'});
 const allowChart=tickBox('data-chart-masses',WL('Preview adopted chart masses','预览核图已采用质量','Esikatsele kartan massoja','Übernommene Massen prüfen','採用した質量を確認','Vérifier les masses adoptées'),chartImport);
 const transferReport=mk('small',{'data-transfer-summary':'',role:'status'});
 const chartPreview=mk('div',{class:'ns-data-scroll','data-transfer-table':''});
 const transfer=button('copy-chart-masses',WL('Copy selected to draft','将所选行复制到草稿','Kopioi valitut','Auswahl kopieren','選択行をコピー','Copier la sélection'),chartImport,copySelected);
 const chartEdit=button('chart-mass-editor',WL('Edit chart masses','编辑核图质量','Muokkaa kartan massoja','Kartenmassen bearbeiten','核図表の質量を編集','Modifier les masses de la carte'),chartImport,()=>{
  const dest=root.querySelector('.nc-measured');if(!dest)throw Error('Chart mass editor unavailable');goTo(dest);
 });
 chartImport.append(transferReport);
 const resetTransfer=()=>{
  transfer.disabled=true;chartPreview.hidden=true;chartPreview.replaceChildren();chartImport.removeAttribute('data-transfer-open');
  transferReport.textContent=words('Optional one-time copy of adopted ground states. Review the rows first. The chart stays unchanged.','可选操作：预览并一次性复制已采用基态。核图数据保持不变。');
 };
 resetTransfer();
 let review=null;
 function chooseTransfer(){
  review=null;resetTransfer();
  if(!allowChart.checked)return;
  try{
   const snap=api.adoptedStudioMasses();review=snap;
   const boxes=snap.rows.map((r,i)=>mk('input',{type:'checkbox',checked:true,'aria-label':r.nuclide,'data-copy-index':i}));
   const total=()=>boxes.filter(c=>c.checked).length;
   const sync=()=>{
    transfer.disabled=!total()||massReading||loading;
    transferReport.textContent=[snap.edition,snap.policy,total()+' / '+snap.rows.length+' '+words('selected','选中'),
     words('Skipped','已跳过')+' '+snap.skipped.length+(snap.skipped.length?' ('+snap.skipped.join(', ')+')':''),
     words('Invalid','无效')+' '+snap.invalid,
     words('Ground states only. Copied as hypothetical. Existing rows cannot be overwritten.','仅基态。作为假设值复制，禁止覆盖已有行。')].join(' · ');
   };
   boxes.forEach(el=>el.onchange=sync);sync();
   if(boxes.length){
    const tr=mk('tr',{},[words('Use','采用'),words('Nuclide','核素'),'ME (keV)','σ (keV)',words('Reference','来源')].map(text=>mk('th',{text})));
    const body=snap.rows.map((r,i)=>mk('tr',{},[mk('td',{},[boxes[i]]),...[r.nuclide,r.value,r.sigma===''?'—':r.sigma,r.reference].map(text=>mk('td',{text}))]));
    chartPreview.replaceChildren(mk('table',{},[mk('thead',{},[tr]),mk('tbody',{},body)]));chartPreview.hidden=false;
   }
  }catch(e){transferReport.textContent=e.message;}
 }
 allowChart.onchange=chooseTransfer;
 function copySelected(){
  try{
   if(!allowChart.checked||!review||massReading||loading)return;
   if(JSON.stringify(review)!==JSON.stringify(api.adoptedStudioMasses())){
    chooseTransfer();throw Error(words('Chart changed. Review the updated selection before copying.','核图数据已改变，请重新核对选择。'));
   }
   const picks=[...chartPreview.querySelectorAll('input:checked')].map(e=>review.rows[+e.dataset.copyIndex]);
   if(!picks.length)return;
   const existing=massText.value.trim()?parseMassDraft(massText.value):{header:[],rows:[]};
   const overlap=picks.filter(r=>existing.rows.some(x=>Number(x.Z)===r.Z&&Number(x.N)===r.N));
   if(overlap.length)throw Error(words('Already in draft. Clear these selections or edit the existing rows. ','草稿已包含以下核素。请取消选择或编辑已有行。')+overlap.map(r=>r.nuclide).join(', '));
   const raw=W.table([...new Set([...existing.header,...Object.keys(picks[0])])],existing.rows.concat(picks));
   W.massInputs(raw,api.localMassReference().resolve);
   setMassDraft(raw,words('Chart rows copied into private draft','核图数据已复制到本地草稿')+' · '+picks.length);
   allowChart.checked=false;chooseTransfer();goTo(massList);
  }catch(e){transferReport.textContent=e.message;}
 }
 function openMassAt(z,n){
  massEditor.parentElement.open=true;massRowEditor.open=true;
  if(Number.isInteger(z)&&Number.isInteger(n)){
   massRow.Z.value=z;massRow.N.value=n;
   const row=massDraftTable()?.rows.find(r=>Number(r.Z)===z&&Number(r.N)===n);
   massActionsReady();
   if(row)massActions.querySelector('[data-studio-action=load-mass-row]').click();
   else{
    mq.value='me';syncMassRowUnit();kind.value='hypothetical';
    for(const k of ['value','sigma','reference'])massRow[k].value='';
   }
  }
  showReference();goTo(massRowEditor);
 }
 const massReference=mk('p',{class:'ns-mass-note','data-row-ame':'',role:'status'});
 massFields.before(massReference);
 function showReference(){
  if(!ready)return;
  try{
   const {Z,N}=massRowCoordinates(),o=api.localMassReference(),name=o.resolve(Z,N);
   if(!name)throw Error('No matching AME ground state');
   const a=o.reference(Z,N,'me');
   massReference.textContent=name+' [g] · '+o.edition+' · ME = '+prettyMass(a?.v,a?.est)+' · σ = '+prettyMass(a?.e,a?.sigmaEst)+' keV';
  }catch(e){massReference.textContent=e.message;}
 }
 const prettyMass=(x,flag=false)=>Number.isFinite(x)?String(Number(x.toPrecision(13)))+(flag?'#':''):'—';
 for(const key of ['Z','N'])massRow[key].addEventListener('change',()=>{showReference();massActionsReady();});
 massRowEditor.addEventListener('toggle',()=>{if(massRowEditor.open)showReference();});
 const massUndo=button('undo-mass-draft',WL('Undo draft change','撤销质量草稿修改','Kumoa muutos','Änderung rückgängig','元に戻す','Annuler la modification'),massBar,()=>{
  if(undoMassRaw===null)return;
  const raw=undoMassRaw;undoMassRaw=null;setMassDraft(raw,words('Previous draft restored','已恢复上一份草稿'),false);
 });
 const compareMass=tickBox('data-mass-compare',WL('Compare with AME','与 AME 比较','Vertaa AME-arvoihin','Mit AME vergleichen','AME と比較','Comparer à AME'),massBar);
 compareMass.checked=true;compareMass.onchange=()=>{lastMassView=null;syncDataHub();};
 const plotOnly=button('plot-masses-alone',WL('Plot input ME only','仅绘制输入质量过剩','Piirrä syötetyt ME-arvot','Nur ME-Eingaben zeichnen','入力 ME のみ描画','Tracer les ME saisies'),massBar,async()=>{
  if(!allowOutputDraft())return;
  const raw=massText.value;
  const rows=W.massInputs(raw,api.localMassReference().resolve).map(r=>[r.Z,r.N,r.A,r.label,'g','me',r.me,r.e??'','keV',r.kind,r.reference]);
  const out=W.table(['Z','N','A','nuclide','state','quantity','value','sigma','unit','source_kind','reference'],rows);
  massInputRaw=raw;setDraft(out,'Local mass scenario · input ME only','ME');
  set('workspaceMode','studio3d');syncWorkspaceUI();clearFilters();resetColourConfig();
  if(!await applyDraft({mark:false,mass:true,axisName:'value'}))return;
  set('mode','scatter');set('plane','3d');await refresh();scheduleRender();
  massStatus.textContent=words('Input ME only · keV · no reference rows added','仅绘制输入质量过剩 · keV · 未添加参考数据行');
  if(dataCohort()?.length)goTo(plotHost);
 });
 function allowOutputDraft(){
  if(!pendingInput())return true;
  massStatus.textContent=words('Input editor contains a separate draft. Apply or clear it before replacing the result.','输入编辑器中另有草稿。请先应用或清除该草稿。');
  return false;
 }
 let lastMassView=null,massValidated=null,massError='';
 massReview=table=>{reviewMass(table);massActionsReady();syncTabMasses();};
 massChange=syncDataHub;
 massText.addEventListener('focus',()=>{massText.dataset.entryVersion=String(massEpoch);});
massText.addEventListener('beforeinput',()=>{if(massText.dataset.entryVersion===String(massEpoch))undoMassRaw=massText.value;});

 function reviewMass(table){
  const enabled=compareMass.checked;
  const view=[massText.value,enabled,massReading,ready,pendingInput(),staleMassResult()].join('|');
  if(lastMassView===view)return;
  lastMassView=view;massList.replaceChildren();massValidated=null;massError='';
  if(table&&ready&&!massReading){
   try{
    const o=api.localMassReference();
    massValidated=W.massInputs(massText.value,o.resolve);
    const header=[words('Nuclide','核素'),'ME (keV)','σ (keV)',...(enabled?[o.edition+' (keV)','σ · AME (keV)','Δ · '+words('new − AME','新值 − AME')+' (keV)']:[]),words('Reference','来源')];
    const rows=massValidated.map((r,i)=>{
     const ref=enabled?o.reference(r.Z,r.N,'me'):null;
     const edit=mk('button',{type:'button','data-edit-mass':r.label,text:r.label+' ✎'});edit.onclick=()=>openMassAt(r.Z,r.N);
     const cells=[prettyMass(r.me),prettyMass(r.e),...(enabled?[prettyMass(ref?.v,ref?.est),prettyMass(ref?.e,ref?.sigmaEst),prettyMass(ref?Number((r.me-ref.v).toFixed(9)):null,ref?.est)]:[]),r.reference];
     const remove=mk('button',{type:'button','aria-label':words('Remove ','移除 ')+r.label,text:'×','data-remove-mass':r.label});
     remove.onclick=()=>{const remaining=table.rows.filter((_,j)=>j!==i);setMassDraft(remaining.length?W.table(table.header,remaining):'',words('Row removed. Undo restores it.','该行已移除，可撤销。'));};
     return mk('tr',{},[mk('td',{},[edit,remove]),...cells.map(text=>mk('td',{text}))]);
    });
    massList.append(mk('table',{},[mk('thead',{},[mk('tr',{},header.map(text=>mk('th',{text,scope:'col'})))]),mk('tbody',{},rows)]));
   }catch(e){massError=e.message;}
  }
  massList.hidden=!massList.children.length;
  massReadiness.textContent=massReading?progressText.busy:massError||massParseError||(!table?words('Add a ground-state mass or load a draft to enable plotting.','请先添加基态质量或载入草稿以启用绘图。'):enabled?words('Draft comparison in keV. # marks estimates. No σ for Δ without covariance. Recalculating derived quantities uses AME for unchanged neighbours.','草稿比较单位为 keV，# 表示估算。未提供协方差时差值误差留空。推导量重算沿用未修改的 AME 邻核。'):words('Inputs only. Turn on AME comparison to calculate changes or derived quantities.','仅使用输入。启用 AME 比较后才能计算变化和推导量。'));
 }
 function massActionsReady(){
  massUndo.disabled=undoMassRaw===null||massReading||loading;
  const ok=!!massValidated&&!massReading&&!loading&&ready&&!pendingInput();
  plotOnly.disabled=!ok;
  for(const name of ['recalculate-mass-inputs','mass-delta-2d','mass-delta-3d'])massEditor.querySelector('[data-studio-action='+name+']').disabled=!ok||!compareMass.checked;
  control.massCohort.disabled=!!loading||!compareMass.checked;
  control.massQuantity.disabled=!compareMass.checked||!!loading;
  const off=!compareMass.checked;
  massEditor.querySelector('[data-studio-action=compare-input-ame]').disabled=off||!!loading;
  massReference.hidden=off;
  if(staleMassResult()&&massValidated&&!massReading)massReadiness.textContent=words('The figure shows the previous calculation. Plot the current inputs or recalculate to export.','当前图形是上一次的计算结果。请重新绘制输入或重算后再导出。');
  if(pendingInput())massReadiness.textContent=words('Apply or discard the separate input draft first.','请先应用或放弃单独的输入草稿。');
  for(const id of ['save-mass-csv','save-mass-txt','save-mass-xlsx'])massEditor.querySelector('[data-studio-action='+id+']').disabled=!massValidated||!!loading||massReading;
  const existing=massParsed?.rows.some(r=>Number(r.Z)===C.number(massRow.Z.value)&&Number(r.N)===C.number(massRow.N.value));
  massEditor.querySelector('[data-studio-action=load-mass-row]').disabled=!existing;
  const selectShift=control.comparisonView.querySelector('option[value=stencil_shift]');
  selectShift.disabled=!dataset?.columns?.some(c=>c.label==='stencil_shift');
  chartImport.toggleAttribute('inert',!!loading||massReading);
  chartPreview.toggleAttribute('inert',!!loading||massReading);
  massList.toggleAttribute('inert',!!loading||massReading);
  massRowEditor.toggleAttribute('inert',!!loading||massReading);
  syncChartStage();
  syncEditions();
 }
 // One explicit handoff to My Data. Never import into the measurement
 // table or change the applied chart. A second click needs a fresh review.
 const chartStage=mk('div',{class:'ns-chart-choice'});
 const stageOpt=tickBox('data-stage-chart-me',WL('Send input ME to Chart My Data','将输入的质量过剩传到核图“我的数据”','Vie syötetyt ME-arvot kartan omiin tietoihin','ME-Eingaben an eigene Kartendaten senden','入力した ME を核図表のマイデータへ送る','Transférer les ME saisies vers Mes données de la carte'),chartStage);
 const stageButton=button('stage-chart-me',WL('Copy for review','复制并核对','Kopioi tarkistettavaksi','Zur Prüfung kopieren','確認用にコピー','Copier pour vérification'),chartStage,stageMassInputs);
 const stageNote=mk('small',{'data-stage-chart-note':'',role:'status'});
 chartStage.append(stageNote);
 const chartField=root.querySelector('textarea[name=nc-mine-text]');
 const chartFile=root.querySelector('[name=nc-mine-file]');
 const chartRef=root.querySelector('[name=nc-mine-reference]');
 const chartExamples=root.querySelector('[name=nc-mine-use-examples]');
 const stageLabel=WL('Studio ME scenario','工作台 ME 情景','Studion ME-skenaario','Studio-ME-Szenario','スタジオの ME シナリオ','Scénario ME du Studio');
 const checkStage=WL('Review the ground-state ME and σ in keV. Apply in My Data to plot this local scenario. Adopted masses stay unchanged.','核对基态质量过剩和 σ（keV），在“我的数据”中应用后绘制本地情景。已采用的质量保持不变。','Tarkista perustilan ME ja σ (keV). Ota skenaario käyttöön omissa tiedoissa. Hyväksytyt massat säilyvät.','ME und σ des Grundzustands in keV prüfen. Szenario in den eigenen Daten anwenden. Übernommene Massen bleiben unverändert.','基底状態の ME と σ（keV）を確認し、マイデータで適用して描画します。採用済みの質量は変わりません。','Vérifiez ME et σ de l’état fondamental en keV. Appliquez ce scénario dans Mes données pour le tracer. Les masses adoptées restent inchangées.');
 const stageReceipt=mk('small',{'data-chart-stage-receipt':'',role:'status',class:'zg-small'});
 stageReceipt.hidden=true;chartField?.before(stageReceipt);
 let stageRaw=null,stagedCopy=null;
 function syncChartStage(){
  const target=chartField?.isConnected&&root.contains(chartField)&&root.querySelector('[data-nc=mine-apply]');
  const busy=loading||massReading||fileReceipt.dataset.state==='loading'||chartFile?.files?.length;
  const applied=api.myDataStatus?.()?.rows;
  if(applied||!target||chartField.value!==stagedCopy)stagedCopy=null;
  stageReceipt.hidden=stagedCopy===null;
  const reason=!target||!api.myDataStatus||!window.ZGChartUserData||!window.ZGChartTypedData?
    WL('Chart My Data unavailable. Save the input CSV instead.','核图“我的数据”不可用，请保存输入 CSV。','Kartan omat tiedot puuttuvat. Tallenna CSV.','Eigene Kartendaten fehlen. Eingabe als CSV speichern.','マイデータが利用できません。入力 CSV を保存してください。','Mes données est indisponible. Enregistrez le CSV.') :
   busy||!ready?progressText.busy :
   pendingInput()?WL('Apply or discard the separate input draft first.','请先应用或放弃单独的输入草稿。','Hyväksy tai hylkää erillinen luonnos ensin.','Zuerst den separaten Entwurf anwenden oder verwerfen.','先に別の入力下書きを適用または破棄してください。','Appliquez ou abandonnez d’abord le brouillon séparé.') :
   !massValidated?.length?WL('Enter valid ground-state masses first.','请先输入有效的基态质量。','Syötä ensin kelvolliset perustilan massat.','Zuerst gültige Grundzustandsmassen eingeben.','先に有効な基底状態の質量を入力してください。','Saisissez d’abord des masses valides à l’état fondamental.') :
   chartField.disabled||chartField.readOnly||chartExamples?.checked||target.disabled?
    WL('Turn off examples in Chart My Data.','请关闭核图“我的数据”中的示例模式。','Poista esimerkit käytöstä kartan omissa tiedoissa.','Beispiele in eigenen Kartendaten deaktivieren.','マイデータの例示モードを解除してください。','Désactivez les exemples dans Mes données.') :
   stagedCopy!==null?checkStage :
   applied||chartField.value||chartRef?.value?
    WL('My Data already contains input. Save and clear it before copying.','“我的数据”中已有内容，请先保存并清空再复制。','Omissa tiedoissa on sisältöä. Tallenna ja tyhjennä se ensin.','Eigene Daten vor dem Kopieren speichern und leeren.','マイデータの既存の入力を保存し、消去してからコピーしてください。','Enregistrez puis effacez le contenu de Mes données avant de copier.') : '';
  if(reason||stageRaw!==massText.value){stageOpt.checked=false;stageRaw=null;}
  stageOpt.disabled=!!reason;
  stageButton.disabled=!!reason||!stageOpt.checked;
  stageNote.textContent=reason||massValidated.length+' · '+WL('Ground-state ME and σ in keV. Check and copy once. Review before applying in the chart.','基态质量过剩和 σ（keV）。勾选后复制一次，核对后在核图中应用。','Perustilan ME ja σ (keV). Valitse, kopioi ja tarkista ennen käyttöä kartassa.','Grundzustand ME und σ (keV). Ankreuzen, kopieren und vor dem Anwenden prüfen.','基底状態の ME と σ（keV）。選択して一度だけコピーし、確認後に核図表で適用します。','ME et σ de l’état fondamental en keV. Cochez et copiez une fois. Vérifiez avant d’appliquer sur la carte.');
 }
 stageOpt.onchange=()=>{stageRaw=stageOpt.checked?massText.value:null;syncChartStage();};
 for(const e of [chartField,chartRef,chartExamples,chartFile])e?.addEventListener('input',syncChartStage);
 chartExamples?.addEventListener('change',syncChartStage);
 chartFile?.addEventListener('change',syncChartStage);
 if(chartFile){
  const chartStatus=root.querySelector('.nc-mine-status');
  if(chartStatus)new MutationObserver(syncChartStage).observe(chartStatus,{childList:true});
 }
 function stageMassInputs(){
  syncChartStage();
  if(stageButton.disabled)return;
  try{
   const rows=W.massInputs(massText.value,api.localMassReference().resolve);
   const text=W.table(['Z','N','A','nuclide','state',stageLabel,'sigma','unit','quantity','scenario_id','source_kind','reference'],
     rows.map(r=>[r.Z,r.N,r.A,r.label,'g',r.me,r.e??'','keV','me','studio-me',r.kind,r.reference]));
   // Use the chart's actual inference and adoption policy before staging.
   const UD=window.ZGChartUserData,TD=window.ZGChartTypedData;
   const parsed=UD.parse(text),opt=UD.infer(parsed);
   const typed=TD.adapt(parsed,{...opt,quantity:'custom',customUnit:opt.unit,state:'g'});
   if(parsed.errors.length||parsed.duplicates||typed.errors.length||typed.massAdoptable||
      opt.unit!=='keV'||opt.valueColumn!==stageLabel||typed.rows.length!==rows.length||
      typed.rows.some((r,i)=>r.Z!==rows[i].Z||r.N!==rows[i].N||r.value!==rows[i].me||r.sigma!==rows[i].e||r.scenarioId!=='studio-me'))throw Error();
   stageReceipt.textContent=rows.length+' · '+checkStage;
   chartField.value=text;stagedCopy=chartField.value;
   chartField.dispatchEvent(new Event('input',{bubbles:true}));
   goTo(chartField);
  }catch{
   stageOpt.checked=false;stageRaw=null;stageButton.disabled=true;
   stageNote.textContent=WL('The chart could not verify all rows. Save a mass CSV and check the values.','核图无法核对所有行，请保存质量 CSV 并检查数值。','Kaikkia rivejä ei voitu tarkistaa. Tallenna CSV ja tarkista arvot.','Zeilenprüfung fehlgeschlagen. Massen als CSV speichern und Werte prüfen.','全行を検証できません。質量 CSV を保存して値を確認してください。','Échec de la vérification des lignes. Enregistrez le CSV et contrôlez les valeurs.');
  }
 }
 const draftHeader=mk('h4',{text:WL('Ground-state masses','基态质量','Perustilan massat','Grundzustandsmassen','基底状態の質量','Masses des états fondamentaux')});
 const shiftInfo=mk('small',{class:'ns-mass-note',text:words('Δ compares with the published reference. Same-stencil shift compares two calculations using the same mass formula. Small differences can arise from reference precision.','Δ 与发表的参考值比较。同一质量组合差值比较相同公式的两次重算。参考值精度可使两者略有差异。')});
 massEditor.insertBefore(shiftInfo,control.comparisonView.closest('label'));
 const massPrimary=mk('div',{class:'ns-bar ns-mass-steps'});
 for(const key of ['recalculate-mass-inputs','mass-delta-2d','mass-delta-3d','compare-three-panels'])massPrimary.append(massEditor.querySelector('[data-studio-action='+key+']'));
 massPrimary.append(seeAfterMass);
 massEditor.prepend(draftHeader,chartImport,chartPreview,massRowEditor,massBar,massReadiness,massList,massStatus,control.massQuantity.closest('label'),control.massCohort.closest('label'),massPrimary);
 massList.after(chartStage);
 // A side-by-side calculation never replaces the plotted table, draft or chart selection.
 function editionPanel(){
  const L={
   title:WL('Compare AME2020 and AME2026','并排比较 AME2020 和 AME2026','Vertaa AME2020- ja AME2026-arvioita','AME2020 und AME2026 vergleichen','AME2020 と AME2026 を比較','Comparer AME2020 et AME2026'),
   scope:WL('All affected ground states · ME or S₂ₙ · plot unchanged','全部受影响基态 · ME 或 S₂ₙ · 保持原图','Kaikki muuttuvat perustilat · ME tai S₂ₙ · kuvaaja säilyy','Alle betroffenen Grundzustände · ME oder S₂ₙ · Grafik unverändert','影響を受ける全基底状態 · ME または S₂ₙ · グラフを維持','Tous les états fondamentaux concernés · ME ou S₂ₙ · graphique inchangé'),
   choose:WL('Select ME or S₂ₙ above.','请在上方选择 ME 或 S₂ₙ。','Valitse ME tai S₂ₙ.','Oben ME oder S₂ₙ wählen.','上で ME または S₂ₙ を選択してください。','Choisissez ME ou S₂ₙ ci-dessus.'),
   wait:WL('Loading and checking both editions…','正在加载并核对两个版本…','Ladataan ja tarkistetaan molemmat arviot…','Beide Ausgaben werden geladen und geprüft…','両版を読み込み、確認中…','Chargement et vérification des deux éditions…'),
   error:WL('Could not verify both tables. Retry the comparison.','无法核对两个版本，请重新比较。','Taulukoiden tarkistus epäonnistui. Yritä uudelleen.','Prüfung fehlgeschlagen. Vergleich wiederholen.','両版を確認できませんでした。再試行してください。','Échec de la vérification des tables. Relancez la comparaison.'),
   stale:WL('Settings or inputs changed. Compare again.','输入或设置已更改，请重新比较。','Syöte tai asetukset muuttuivat. Vertaa uudelleen.','Eingaben oder Einstellungen geändert. Erneut vergleichen.','入力または設定が変わりました。再比較してください。','Entrées ou paramètres modifiés. Relancez la comparaison.'),
   ref:WL('Reference','参考值','Viite','Referenz','参照値','Référence'),
   value:WL('Scenario','情景值','Skenaario','Szenario','シナリオ','Scénario'),
   delta:WL('New − AME','新值 − AME','Uusi − AME','Neu − AME','新値 − AME','Nouveau − AME'),
   shift:WL('Same formula','同公式位移','Sama kaava','Gleiche Formel','同じ式の差','Même formule'),
   gap:WL('Missing mass','缺质量','Massa puuttuu','Masse fehlt','質量なし','Masse absente'),
   noRef:WL('No tabulated value','无表列值','Ei taulukkoarvoa','Kein Tabellenwert','表値なし','Valeur absente'),
   both:WL('Both references','双版均有参考值','Molemmat viitteet','Beide Referenzen','両版あり','Deux références'),
   missing:WL('Show gaps only','仅显示缺项','Vain puuttuvat','Nur Lücken','欠落のみ表示','Lacunes seules'),
   find:WL('Find nuclide','搜索核素','Etsi nuklidi','Nuklid suchen','核種を検索','Chercher un nucléide'),
   export:WL('All rows','导出全部行','Kaikki rivit','Alle Zeilen','全行','Toutes les lignes'),
   before:WL('Previous','上一页','Edellinen','Zurück','前へ','Précédent'),
   next:WL('Next','下一页','Seuraava','Weiter','次へ','Suivant'),
   legend:WL('± σ · ? unknown · # extrapolated. Same formula uses the unchanged masses as baseline. No difference σ without joint covariance.',
    '± σ · ? 未知 · # 外推。同公式位移以替换前的质量计算值为基准。缺少联合协方差时不报差值 σ。',
    '± σ · ? tuntematon · # ekstrapoloitu. Sama kaava vertaa alkuperäisiin massoihin. Eron σ edellyttää yhteiskovarianssia.',
    '± σ · ? unbekannt · # extrapoliert. Gleiche Formel vergleicht mit den ursprünglichen Massen. Kein σ der Differenz ohne gemeinsame Kovarianz.',
    '± σ · ? 不明 · # 外挿。同じ式の差は変更前の質量を基準とします。差の σ には共分散が必要です。',
    '± σ · ? inconnue · # extrapolé. Même formule compare aux masses initiales. Le σ de la différence exige la covariance conjointe.'),
   diagonal:WL('Diagonal','对角近似','Diagonaalinen','Diagonal','対角近似','Diagonale'),
   partial:WL('AMDC where covered','覆盖项用 AMDC','AMDC soveltuvin osin','AMDC soweit verfügbar','収録分は AMDC','AMDC si disponible')
  };
  const box=mk('section',{class:'ns-editions','data-edition-box':'','aria-label':L.title});
  const top=mk('div',{class:'ns-bar'}),note=mk('small',{'data-edition-note':'',role:'status'});
  const results=mk('div',{'data-edition-results':'',hidden:''});
  const run=button('compare-editions',L.title,top,calculate);
  top.append(note);box.append(top,results);massPrimary.after(box);
  const fields=['reference','value','delta','shift'],years=['AME2020','AME2026'];
  const header=mk('div',{class:'ns-edition-heading'}), tools=mk('div',{class:'ns-bar'});
  const find=mk('input',{type:'search',placeholder:L.find,'aria-label':L.find,'data-edition-find':''});
  const gaps=mk('input',{type:'checkbox','data-edition-gaps':''});
  const counter=mk('span',{role:'status','data-edition-count':''});
  tools.append(find,mk('label',{class:'ns-check'},[gaps,L.missing]),counter);
  const prev=button('edition-previous',L.before,tools,()=>{page--;draw();});
  const next=button('edition-next',L.next,tools,()=>{page++;draw();});
  const grid=mk('table',{'data-edition-table':''});
  const bottom=mk('div',{class:'ns-bar'},[mk('strong',{text:L.export})]);
  const outputs=['csv','txt','xlsx'].map(f=>button('edition-'+f,f.toUpperCase(),bottom,()=>write(f)));
  results.append(header,tools,grid,mk('small',{text:L.legend}),bottom);
  let page=0,job=null,complete=null;
  const cache=new Map(),size=10;
  const valid=()=>!!massValidated?.length&&ready&&compareMass.checked&&!massReading&&!loading&&!pendingInput()&&['me','s2n'].includes(v('massQuantity'));
  const current=t=>t&&valid()&&t.text===massText.value&&t.epoch===massEpoch&&t.q===v('massQuantity')&&t.cov===root.dataset.covarianceStatus;
  function reset(){
   job?.abort.abort();job=null;complete=null;
   grid.replaceChildren();header.replaceChildren();results.hidden=true;
   box.dataset.state='changed';box.removeAttribute('aria-busy');
  }
  function sync(){
   if(job&&!current(job)||complete&&!current(complete))reset();
   box.hidden=!compareMass.checked;
   run.disabled=!!job||!valid();
   for(const b of outputs)b.disabled=!current(complete);
   if(box.dataset.state==='error'&&valid())return;
   note.textContent=job?L.wait:!['me','s2n'].includes(v('massQuantity'))?L.choose:box.dataset.state==='changed'?L.stale:L.scope;
  }
  function pretty(x,flag=false,signed=false){
   if(x===''||x==null)return '—';
   const n=Number(x.toPrecision(11));
   return (signed&&n>0?'+':'')+String(n)+(flag?'#':'');
  }
  function draw(){
   if(!current(complete)){sync();return;}
   const q=find.value.trim().replace(/\s+/g,'').toLowerCase();
   const list=complete.rows.filter(r=>(!gaps.checked||years.some(y=>r[y.toLowerCase()+'_status']!=='ok'))&&r.nuclide.toLowerCase().includes(q));
   const pages=Math.max(1,Math.ceil(list.length/size));
   page=Math.min(Math.max(0,page),pages-1);
   counter.textContent=list.length+' / '+complete.rows.length+' · '+(page+1)+' / '+pages;
   prev.disabled=page===0;next.disabled=page+1===pages;
   prev.hidden=next.hidden=pages===1;
   const tr=mk('tr',{},[mk('th',{scope:'col',text:words('Nuclide','核素')}),
    ...years.map(y=>mk('th',{scope:'col',text:y+' (keV)'})),mk('th',{scope:'col',text:L.ref+' (keV) · 2026 − 2020'})]);
   const body=mk('tbody');
   for(const row of list.slice(page*size,(page+1)*size)){
    const line=mk('tr',{'data-edition-a':row.A,'data-edition-z':row.Z},[
     mk('th',{scope:'row'},[mk('strong',{text:row.nuclide}),mk('small',{text:'Z '+row.Z+' · N '+row.N})])]);
    for(const year of years){
     const key=year.toLowerCase()+'_',status=row[key+'status'];
     const cell=mk('td',{},[mk('b',{class:'ns-ed-name',text:year+' (keV)'})]);
     if(status!=='ok')cell.append(mk('small',{class:'ns-ed-gap',text:status==='missing_mass'?L.gap:L.noRef}));
     if(status!=='missing_mass')for(const field of fields){
      const k=key+field,change=field==='delta'||field==='shift';
      const val=mk('strong',{'data-edition-field':k,text:pretty(row[k],row[k+'_extrapolated'],change)});
      const value=mk('span',{},[val]);
      if(!change&&row[k]!==''){
       const sigma=key+(field==='value'?'sigma':'reference_sigma');
       value.append(mk('span',{class:'ns-ed-sigma','data-edition-field':sigma,text:' ± '+(row[sigma]===''?'?':pretty(Number(row[sigma].toPrecision(6)),row[sigma+'_extrapolated']))}));
      }
      cell.append(mk('div',{class:'ns-ed-line'+(field==='delta'?' ns-ed-delta':'')},[mk('span',{text:field==='reference'?L.ref:L[field]}),value]));
     }
     line.append(cell);
    }
    const change='reference_2026_minus_2020';
    line.append(mk('td',{class:'ns-ed-ref'},[mk('b',{class:'ns-ed-name',text:L.ref+' (keV) · 2026 − 2020'}),mk('strong',{'data-edition-field':change,text:pretty(row[change],row[change+'_extrapolated'],true)})]));
    body.append(line);
   }
   grid.replaceChildren(mk('thead',{},[tr]),body);
  }
  find.oninput=gaps.onchange=()=>{page=0;draw();};
  // Only requested after an explicit S2n comparison. A compact, reproducible
  // TSV preserves the original reference strings. Both upstream pins must match.
  function unpack(text){
   const lines=text.split('\n'),out={AME2020:Object.create(null),AME2026:Object.create(null)};
   for(const y of years){
    const uri=new URL(api.editionSources[y].reactions,document.baseURI);
    if(lines.shift()!==['# '+y,uri.pathname.split('/').pop(),uri.searchParams.get('v')].join('\t'))throw Error('Reaction source mismatch');
   }
   if(lines.shift()!=='edition\tZ\tN\tS2n_keV\tsigma_keV')throw Error('Invalid comparison header');
   const number=s=>['','*','?'].includes(s)?null:Number(s.replace(/#$/,''));
   for(const line of lines){
    if(!line)continue;
    const [year,z,n,raw,err]=line.split('\t'),key=z+','+n,group=out['AME'+year];
    if(!group||group[key]||err==null)throw Error('Invalid S2n identity');
    group[key]={value:number(raw),uncertainty:number(err),raw,raw_uncertainty:err,
     value_extrapolated:raw.endsWith('#'),uncertainty_extrapolated:err.endsWith('#')};
   }
   return out;
  }
  async function source(url,year,kind,signal){
   const key=year+kind;
   if(cache.has(key))return cache.get(key);
   const uri=new URL(url,document.baseURI),digest=uri.searchParams.get('v');
   if(uri.origin!==location.origin||!digest||!crypto.subtle)throw Error('Missing source or checksum');
   const res=await fetch(uri,{signal,credentials:'same-origin'});
   // The incremental university installer updates existing assets only.
   // Retain a checked full-table path on hosts without this new data file.
   if(kind==='paired'&&res.status===404){
    const both={};
    for(const y of years)both[y]=await source(api.editionSources[y].reactions,y,'reactions',signal);
    return both;
   }
   if(!res.ok)throw Error('HTTP '+res.status);
   const data=await res.arrayBuffer();
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==digest)throw Error('Source checksum mismatch');
   const text=new TextDecoder().decode(data);
   let compact;
   if(kind==='paired')compact=unpack(text);
   else{
    const doc=JSON.parse(text);
    if(kind==='masses'){
     if(doc.metadata?.name!==year)throw Error('Incorrect mass edition');
     compact=doc;
    }else{
     if(window.ZGAMEEvaluated.fromData(doc).edition!==year)throw Error('Incorrect reaction edition');
     compact=Object.create(null);
     for(const [zn,record] of Object.entries(doc.records))if(record.values?.s2n)compact[zn]=record.values.s2n;
    }
   }
   if(!signal.aborted)cache.set(key,compact);
   return compact;
  }
  async function calculate(){
   if(!valid()||job)return;
   reset();
   const ticket=job={text:massText.value,epoch:massEpoch,q:v('massQuantity'),cov:root.dataset.covarianceStatus,abort:new AbortController()};
   box.dataset.state='loading';box.setAttribute('aria-busy','true');sync();
   try{
    const inputs=W.massInputs(ticket.text,api.localMassReference().resolve),editions={},signal=ticket.abort.signal;
    const physics=window.ZGPhysics,urls=api.editionSources;
    const historical=root.dataset.activeEvaluation==='2020';
    if(ticket.q==='s2n'&&historical)await physics.ensureCovariance(urls.AME2026.masses);
    if(job!==ticket||!current(ticket))return;
    const pairedURL=new URL('ame-s2n-paired.tsv?v=bf8cec0c817f8b48ab9e3c182b18ded5905052de497781ef25572430bbe97f3f',new URL(urls.AME2026.masses,document.baseURI));
    const tables=ticket.q==='s2n'?await source(pairedURL,'both','paired',signal):null;
    for(const y of years){
     if(job!==ticket||!current(ticket))return;
     const masses=await source(urls[y].masses,y,'masses',signal);
     if(job!==ticket||!current(ticket))return;
     const reactions=tables?.[y]||null;
     editions[y]={masses,reactions,reactionEdition:y};
    }
    if(job!==ticket||!current(ticket))return;
    const rows=W.compareEditions({inputs,quantity:ticket.q,editions});
    if(!rows.length)throw Error('No affected rows');
    for(const row of rows)for(const y of years){
     row[y.toLowerCase()+'_mass_sha256']=new URL(urls[y].masses,document.baseURI).searchParams.get('v');
     row[y.toLowerCase()+'_reaction_sha256']=ticket.q==='s2n'?new URL(urls[y].reactions,document.baseURI).searchParams.get('v'):'';
    }
    complete={...ticket,rows};
    find.value='';gaps.checked=false;page=0;
    const common=rows.filter(r=>r.ame2020_status==='ok'&&r.ame2026_status==='ok').length;
    const info=[L.both+' '+common+'/'+rows.length];
    if(ticket.q==='s2n')info.push('2020 · '+L.diagonal,'2026 · '+(physics.covarianceReady()&&(historical||ticket.cov==='AMDC')?L.partial:L.diagonal));
    header.replaceChildren(mk('strong',{text:(ticket.q==='s2n'?'S₂ₙ':'ME')+' · '+L.title}),mk('small',{text:info.join(' · ')}));
    results.hidden=false;box.dataset.state='ready';draw();
    goTo(results);
   }catch(error){
    if(job!==ticket)return;
    complete=null;results.hidden=true;box.dataset.state='error';note.textContent=L.error;
    console.warn('Edition comparison unavailable',error.message);
   }finally{
    if(job===ticket){job=null;box.removeAttribute('aria-busy');sync();}
   }
  }
  function write(format){
   if(!current(complete)){sync();return;}
   const {rows,q}=complete,keys=Object.keys(rows[0]),name='AME2020-AME2026-'+q;
   const cells=rows.map(r=>keys.map(k=>r[k]));
   if(format==='xlsx'){
    save(new Blob([C.xlsx([keys,...cells])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name+'.xlsx');
    return;
   }
   // Treat nonnumeric text beginning like a spreadsheet expression as text.
   const safe=cells.map(row=>row.map(x=>typeof x==='string'&&/^\s*[=+@-]/.test(x)&&!/^[-+]?[\d.]+#?$/.test(x.trim())?"'"+x:x));
   save(new Blob([W.table(keys,safe,format==='txt'?'\t':',')],{type:format==='txt'?'text/plain;charset=utf-8':'text/csv;charset=utf-8'}),name+'.'+format);
  }
  return sync;
 }
 const syncEditions=editionPanel();


 jump(actions,plotHost,'Jump to plot');
 const openPlot=actions.querySelector('[data-jump]');openPlot.textContent=seeAfterApply.textContent;openPlot.setAttribute('data-primary-plot','');
 openPlot.onclick=()=>goTo(chainActive()?chainCanvas:plotHost);
 jump(shortcutBar,hub,'Back to data');
 jump(chainPanel,hub,'Back to data');
 quick.insertBefore(hub,quick.firstChild);Array.from(quick.children).find(el=>el.tagName==='H4').textContent=DH.plot;
 // Navigation is non-destructive: only expands and focuses existing controls.
 // The same data, renderers, exports and draft/apply contracts remain authoritative.
 const workflowNav=mk('nav',{'data-studio-workflow':'','aria-label':WL('Plot workflow','绘图流程','Kuvaajan työnkulku','Diagrammablauf','描画手順','Étapes du graphique')});
 workflowNav.style.cssText='display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;padding:.65rem;margin:.5rem 0;border:1px solid #8799a566;border-radius:.65rem';
 const goTo=(target)=>{
   const dest=typeof target==='function'?target():target;if(!dest)return;
   for(let p=dest;p&&p!==host;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});
 };
 const editorNext=mk('div',{style:'display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;padding:.7rem;border:1px solid #16877e77;border-radius:.6rem;background:rgba(22,135,126,.06)'});
 const editorHint=mk('span',{role:'status',style:'flex:1 1 17rem;line-height:1.45'});
 const drawInput=mk('button',{type:'button',class:'zg-btn',text:words('Apply edits & show plot','应用修改并查看图形')});
 const chooseAxes=mk('button',{type:'button',class:'zg-btn zg-btn-ghost',text:words('Change axes or plot type','更改坐标轴或绘图类型')});
 const seeUncertainty=mk('button',{type:'button',class:'zg-btn zg-btn-ghost',text:words('Explore uncertainties','查看不确定度')});
 seeUncertainty.onclick=()=>{syncLayout();goTo(control.qualityKey);};
 editorNext.append(editorHint,drawInput,chooseAxes,seeUncertainty);ta.after(editorNext);
 chooseAxes.onclick=()=>goTo(quickGrid);
 drawInput.onclick=async()=>{
   drawInput.disabled=true;
   try{
     if((pendingInput()||values()!=='local')&&!await applyDraft())return;
     if(values()!=='local'||pendingInput())return;
     if(dirty)await refresh();
     if(host.dataset.studioState==='ready')goTo(chainActive()?chainCanvas:plotHost);
     else{editStatus.textContent=words('No plot yet. Check numeric columns and shared N/Z limits in Plot setup.','尚无图形。请检查数值列和共享 N/Z 范围。');goTo(quickGrid);}
   }catch(e){inputFailure(e);}finally{syncDataHub();}
 };
 const flowSteps=[
  ['data',WL('1. Data','1. 数据','1. Aineisto','1. Daten','1. データ','1. Données'),hub],
  ['edit',WL('2. Edit inputs','2. 编辑输入','2. Muokkaa','2. Eingaben','2. 入力編集','2. Modifier'),local],
  ['masses',WL('Masses & AME','质量与 AME','Massat ja AME','Massen und AME','質量と AME','Masses et AME'),massEditor],
  ['examples',WL('Examples','示例','Esimerkit','Beispiele','例','Exemples'),exampleLoad],
  ['setup',WL('3. Plot setup','3. 绘图设置','3. Asetukset','3. Diagrammeinstellung','3. 描画設定','3. Réglages'),quickGrid],
  ['shell',WL('Shell explorer','壳结构探索','Kuoritutkimus','Schalenanalyse','殻構造探索','Exploration des couches'),shellExplorerPanel],
  ['plot',WL('4. Inspect plot','4. 查看图形','4. Kuvaaja','4. Diagramm prüfen','4. 図の確認','4. Examiner'),()=>chainActive()?chainCanvas:plotHost],
  ['export',WL('5. Export','5. 导出','5. Vie','5. Export','5. 出力','5. Exporter'),()=>chainActive()?chainActions:exportBar],
  ['advanced',WL('Advanced controls','高级设置','Lisäasetukset','Erweiterte Einstellungen','詳細設定','Réglages avancés'),advanced]
 ];
 for(const [id,label,target] of flowSteps){
   if(!target)continue;
   const b=mk('button',{type:'button',class:'zg-btn zg-btn-ghost','data-studio-workflow-step':id,text:label});
   b.onclick=()=>{if(id==='masses')massRowEditor.open=true;goTo(target);};workflowNav.append(b);
 }
 quick.insertBefore(workflowNav,quick.firstChild);
 // Remain reachable while the regular workflow is inert during a source read.
 const recovery=mk('div',{class:'ns-bar','data-studio-recovery':''});
 quick.prepend(recovery);
 const gateSummary=mk('span',{class:'zg-small',role:'status'});
 const gateHelp=mk('div',{class:'ns-bar',style:'grid-column:1/-1'});
 const gateHint=mk('span',{class:'zg-small',role:'status'});
 const resetStudio=()=>{
  exampleTextCache.clear();
  if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;}
  findSource.value='';filterList();resetExampleSelections();
  set('workspaceMode','studio3d');set('source','empty');set('multi',false);
  clearActiveData();resetStyle();syncWorkspaceUI();
  for(const [id,cfg] of referenceSettings)referenceSettings.set(id,{...cfg,enabled:false});
  rebuildReferenceControls();syncDataHub();
  if(!ready)init();
 };
 button('reset-studio',WL('Reset 3D / stop loading','重置 3D / 停止载入','Nollaa 3D / pysäytä lataus','3D zurücksetzen / Laden stoppen','3D リセット / 読み込み停止','Réinitialiser 3D / arrêter le chargement'),recovery,resetStudio);
 const clearShared=()=>{if(root.zgGetCoordinateGate?.()?.enabled&&!root.zgSetCoordinateGate?.(false,{}))throw Error('Shared gate rejected');syncRecovery();};
 const clearButton=button('clear-shared-gate',WL('Clear shared N/Z gate','清除共享 N/Z 筛选','Poista yhteinen N/Z-rajaus','N/Z-Filter aufheben','共有 N/Z 制限を解除','Effacer le filtre N/Z partagé'),recovery,clearShared);
 recovery.append(gateSummary);
 const retryGate=button('clear-gate-load',WL('Clear shared gate & load selected example','清除共享筛选并载入所选示例','Poista rajaus ja lataa esimerkki','Filter aufheben und Beispiel laden','制限解除と例の読み込み','Effacer le filtre et charger l’exemple'),gateHelp,()=>{
  const action=v('scientificExample')?'reapply-scientific':'apply-example-preset';
  replacingGatedPlot=true;
  try{clearShared();}finally{replacingGatedPlot=false;}
  content.querySelector('[data-studio-action="'+action+'"]').click();
 });
 gateHelp.prepend(gateHint);
 exampleControls.prepend(gateHelp);
 function syncRecovery(){
  const gate=root.zgGetCoordinateGate?.(),enabled=!!gate?.enabled;
  clearButton.hidden=gateHelp.hidden=!enabled;
  gateHelp.style.display=enabled?'flex':'none';
  clearButton.style.display=enabled?'':'none';
  retryGate.disabled=!!loading||scientificBusy||!(v('scientificExample')||v('examplePreset'));
  gateSummary.textContent=enabled?'N '+(gate.nMin??'…')+'–'+(gate.nMax??'…')+' · Z '+(gate.zMin??'…')+'–'+(gate.zMax??'…')+' · '+words('Shared with CoN and chains','与核素图和链图共享'):words('Shared gate off. Reset keeps editor text.','共享筛选已关闭。重置保留编辑器文本。');
  gateHint.textContent=gateSummary.textContent;
 }
 root.addEventListener('zg-nz-gate-change',syncRecovery);
 syncRecovery();
 // Store a validated input draft only after an explicit choice in this tab.
 // A saved copy from an earlier page always waits for Restore or Forget.
 const syncTabMasses=(()=>{
  const box=mk('div',{class:'ns-chart-choice','data-mass-recovery':''});
  draftHeader.after(box);
  const automatic=tickBox('data-mass-autosave',WL('Autosave valid mass drafts in this tab','在本标签页自动保存有效质量草稿','Tallenna kelvollinen massaluonnos tähän välilehteen','Gültige Massenentwürfe in diesem Tab automatisch sichern','このタブで有効な質量の下書きを自動保存','Enregistrer les brouillons de masses valides dans cet onglet'),box);
  automatic.autocomplete='off';
  massText.autocomplete='off';
  const notice=mk('small',{'data-mass-recovery-note':'',role:'status'});
  const badge=mk('span',{text:' · '+WL('Saved draft','已有草稿','Tallennettu luonnos','Gespeichert','保存済み','Brouillon enregistré')});
  workflowNav.querySelector('[data-studio-workflow-step=masses]').append(badge);
  const restore=button('restore-tab-masses',WL('Restore & resume autosave','恢复并继续自动保存','Palauta ja jatka tallennusta','Laden und weiter sichern','復元して自動保存を再開','Restaurer et reprendre l’enregistrement'),box,restoreCopy);
  const forget=button('forget-tab-masses',WL('Forget saved copy','删除暂存副本','Poista tallenne','Kopie löschen','保存分を削除','Effacer la copie'),box,erase);
  box.append(notice);
  const hint=WL('Reload here to recover. Switching off deletes the copy.','可在此页刷新后恢复。关闭自动保存将删除副本。','Palauta lataamalla sivu uudelleen. Poiskytkentä poistaa kopion.','Nach Neuladen abrufbar. Ausschalten löscht die Kopie.','再読み込み後に復元できます。オフにすると保存分を削除します。','Récupérable après actualisation. Désactiver efface la copie.');
  const saved=WL('Saved in this tab','已暂存到本标签页','Tallennettu välilehteen','Im Tab gesichert','タブに保存済み','Enregistré dans cet onglet');
  const blocked=WL('Empty the mass draft and finish other edits first.','请先清空质量草稿并完成其他编辑。','Tyhjennä massaluonnos ja viimeistele muut muutokset ensin.','Zuerst Entwurf leeren und weitere Änderungen abschließen.','先に質量の下書きを空にし、ほかの編集を終えてください。','Videz le brouillon de masses et terminez les autres modifications.');
  const invalid=WL('Saved draft is incompatible. Recovery is blocked.','已存草稿不兼容，无法恢复。','Tallenne ei sovi tähän versioon.','Inkompatible Kopie. Laden gesperrt.','保存分に互換性がないため復元できません。','Brouillon incompatible. Restauration bloquée.');
  const unsaved=WL('Invalid draft. The last valid copy is unchanged.','草稿无效，最近的有效副本保持不变。','Virheellinen luonnos. Viimeinen kelvollinen kopio säilyy.','Ungültiger Entwurf. Die letzte gültige Kopie bleibt erhalten.','無効な下書きです。前回の有効な保存分は変わりません。','Brouillon invalide. La dernière copie valide reste inchangée.');
  const unavailable=WL('Tab storage unavailable or full. Check saved copies and export a file.','标签页存储不可用或已满。请核对副本并导出文件。','Tallennustila ei ole käytettävissä. Tarkista kopiot ja vie tiedosto.','Tabspeicher nicht verfügbar oder voll. Kopien prüfen und Datei exportieren.','タブの保存領域を利用できません。保存分を確認し、ファイルに出力してください。','Stockage indisponible ou plein. Vérifiez les copies et exportez un fichier.');
  const edition='AME'+root.dataset.activeEvaluation;
  const limit=2000000;
  let key='',stored=null,copy=null,enabled=false,failed=false,checked=false;
  try{
   if(!/^AME(2020|2026)$/.test(edition)||!root.dataset.ame)throw Error();
   // Separate paths on the same origin (Main, IGISOL, Traps).
   const site=new URL('.',new URL(root.dataset.ame,document.baseURI)).href;
   key='nuclear-studio.mass-draft.v1:'+site+':'+edition;
   stored=sessionStorage.getItem(key);
  }catch{failed=true;}
  function validate(text){
   if(!text||text.length>2*limit+1024)throw Error();
   const rec=JSON.parse(text);
   if(rec?.scope!==key||!Number.isSafeInteger(rec.savedAt)||rec.savedAt<=0||rec.savedAt>8640000000000000||
      typeof rec.raw!=='string'||!rec.raw.trim()||rec.raw.length>limit||rec.raw.includes('\r'))throw Error();
   const source=api.localMassReference();
   if(source.edition!==edition)throw Error();
   parseMassDraft(rec.raw);
   if(W.massInputs(rec.raw,source.resolve).length!==rec.rows||!rec.rows)throw Error();
   return rec;
  }
  function occupied(){
   return !ready||loading||massReading||fileReceipt.dataset.state==='loading'||pendingInput()||massText.value!=='';
  }
  function update(next){
   try{
    if(!key||sessionStorage.getItem(key)!==stored)throw Error();
    const text=next?JSON.stringify(next):null;
    if(next)sessionStorage.setItem(key,text);else sessionStorage.removeItem(key);
    stored=text;copy=next;checked=true;failed=false;
   }catch{enabled=false;failed=true;}
  }
  function erase(){
   enabled=false;
   update(null);
   sync();
  }
  function restoreCopy(){
   if(enabled||occupied()||!copy||failed)return;
   try{
    if(sessionStorage.getItem(key)!==stored)throw Error();
    validate(stored);
   }catch{copy=null;failed=true;sync();return;}
   enabled=true;
   setMassDraft(copy.raw,WL('Draft restored. Review before calculating.','草稿已恢复，请核对后重算。','Luonnos palautettu. Tarkista ennen laskentaa.','Entwurf geladen. Vor der Berechnung prüfen.','下書きを復元しました。計算前に確認してください。','Brouillon restauré. Vérifiez avant de calculer.'));
  }
  function sync(){
   if(ready&&stored!==null&&!checked){
    checked=true;
    try{copy=validate(stored);}catch{copy=null;}
   }
   const raw=massText.value;
   if(enabled&&ready&&!massReading&&raw!==copy?.raw){
    if(raw===''&&stored!==null)update(null);
    else if(raw.length<=limit&&massValidated&&raw===massCheckedRaw){
     update({scope:key,savedAt:Date.now(),rows:massValidated.length,raw});
    }
   }
   const waiting=!enabled&&stored!==null;
   automatic.checked=enabled;
   automatic.disabled=failed||waiting||!ready||loading||massReading;
   restore.disabled=!waiting||!copy||failed||occupied();
   forget.disabled=stored===null;
   const show=(el,on)=>{el.hidden=!on;el.style.display=on?'':'none';};
   show(restore,waiting&&!!copy&&!failed);
   show(forget,stored!==null);
   show(badge,waiting&&!!copy);
   const state=failed?'unavailable':waiting?!copy?'invalid':occupied()?'occupied':'available':
    !enabled?'off':raw&&raw!==copy?.raw?'unsaved':copy?'saved':'on';
   const when=copy?edition+' · '+copy.rows+' · '+new Date(copy.savedAt).toLocaleString():'';
   const message={unavailable,invalid,occupied:blocked,available:when,off:hint,on:hint,
    unsaved:raw.length>limit?unavailable:unsaved,saved:saved+' · '+when+' · '+hint}[state];
   box.dataset.recoveryState=state;
   if(notice.textContent!==message)notice.textContent=message;
  }
  automatic.onchange=()=>{
   if(!automatic.checked)return erase();
   if(stored===null&&!failed)enabled=true;
   sync();
  };
  return sync;
 })();



 // Preview is independent of the currently applied table; it is never used
 // as a scientific cohort until Apply has succeeded.
 const draftPreview=mk('details',{class:'ns-controls','data-studio-draft-table':''});draftPreview.open=true;
 const draftPreviewStatus=mk('p',{'data-studio-draft-table-status':'',class:'zg-small','aria-live':'polite'});
 const draftScroll=mk('div',{class:'ns-data-scroll'}),draftTableEl=mk('table',{'data-studio-draft-preview':''});draftScroll.append(draftTableEl);
 const draftControls=mk('div',{class:'ns-bar'});let draftPage=0,draftPreviewRaw=null,draftPreviewTable=null;
 const draftPrev=button('draft-prev','‹',draftControls,()=>{draftPage--;syncDraftPreview(true);}),draftNext=button('draft-next','›',draftControls,()=>{draftPage++;syncDraftPreview(true);});
 draftPreview.append(mk('summary',{text:WL('Input preview — before Apply','输入预览 — 应用前','Syötteen esikatselu','Eingabevorschau','入力プレビュー','Aperçu de l’entrée')}),draftPreviewStatus,draftControls,draftScroll);ta.after(draftPreview);
 // A cell editor only operates on the draft. Scientific value/sigma fields
 // are updated through the same validation and provenance path as row edits.
 // Two deliberately separate paste destinations. Preview is a read-only
 // transaction. No data are used until the user confirms the new draft.
 const sheetLabels={
  review:WL('Review changes','核对更改','Tarkista muutokset','Änderungen prüfen','変更を確認','Vérifier les modifications'),
  accept:WL('Update draft','更新草稿','Päivitä luonnos','Entwurf aktualisieren','下書きを更新','Mettre à jour le brouillon'),
  undo:WL('Undo paste','撤销粘贴','Kumoa liittäminen','Einfügen rückgängig','貼り付けを取り消す','Annuler le collage'),
  before:WL('Before','原值','Ennen','Vorher','変更前','Avant'),
  after:WL('After','新值','Jälkeen','Nachher','変更後','Après'),
  firstRow:WL('First data row','首个数据行','Ensimmäinen tietorivi','Erste Datenzeile','開始データ行','Première ligne de données'),
  firstColumn:WL('First column','首列','Ensimmäinen sarake','Erste Spalte','開始列','Première colonne'),
  cells:WL('Paste cells from Excel','从 Excel 粘贴单元格','Liitä soluja Excelistä','Zellen aus Excel einfügen','Excel のセルを貼り付け','Coller des cellules Excel'),
  masses:WL('Paste several masses','粘贴多条质量数据','Liitä useita massoja','Mehrere Massen einfügen','複数の質量を貼り付け','Coller plusieurs masses'),
  tab:WL('Paste numbers separated by tabs, without headings. A blank σ means unknown.','粘贴以制表符分隔的数值，不含表头。σ 留空表示未知。','Liitä luvut sarkaimin ilman otsikoita. Tyhjä σ on tuntematon.','Zahlen mit Tabulatoren ohne Überschrift einfügen. Leeres σ bedeutet unbekannt.','見出しなしでタブ区切りの数値を貼り付けます。空欄の σ は不明です。','Collez les nombres séparés par des tabulations, sans en-tête. Une case σ vide indique une incertitude inconnue.'),
  apply:WL('Draft updated. Apply to refresh the plot.','草稿已更新，请点击应用以刷新图形。','Luonnos päivitetty. Päivitä kuvaaja ottamalla se käyttöön.','Entwurf aktualisiert. Zum Neuzeichnen anwenden.','下書きを更新しました。適用するとグラフが変わります。','Brouillon mis à jour. Appliquez-le pour actualiser le graphique.'),
  calculate:WL('Mass draft updated. Plot or recalculate to use it.','质量草稿已更新。请重新绘图或重算。','Massaluonnos päivitetty. Piirrä tai laske uudelleen.','Massenentwurf aktualisiert. Neu zeichnen oder berechnen.','質量の下書きを更新しました。再描画または再計算してください。','Masses mises à jour dans le brouillon. Relancez le tracé ou le calcul.'),
  changed:WL('Draft changed. Review again.','草稿已变更，请重新核对。','Luonnos muuttui. Tarkista uudelleen.','Entwurf geändert. Erneut prüfen.','下書きが変わりました。再確認してください。','Le brouillon a changé. Vérifiez à nouveau.'),
  protected:WL('Choose numeric input columns. Identities and comparison results are protected.','请选择数值输入列。核素标识和比较结果受保护。','Valitse lukusarakkeita. Tunnisteet ja vertailut on suojattu.','Numerische Eingaben wählen. Kennungen und Vergleiche sind geschützt.','数値入力列を選択してください。識別子と比較結果は保護されています。','Sélectionnez des colonnes numériques. Les identifiants et résultats sont protégés.'),
  blank:WL('Missing value','缺少数值','Arvo puuttuu','Wert fehlt','値がありません','Valeur manquante'),
  sigma:WL('σ must be nonnegative','σ 必须非负','σ ei saa olla negatiivinen','σ darf nicht negativ sein','σ は非負です','σ doit être positif ou nul'),
  number:WL('Use a finite number with a decimal point','请使用有限数值，小数点用英文句点','Käytä äärellistä lukua ja desimaalipistettä','Endliche Zahl mit Dezimalpunkt eingeben','小数点を使った有限の数値を入力してください','Utilisez un nombre fini avec un point décimal'),
  shape:WL('Unequal row lengths','各行列数不同','Eripituiset rivit','Ungleiche Zeilenlängen','列数が揃っていません','Nombre de colonnes variable'),
  massShape:'Z → N → ME (keV) → σ (keV)',
  bounds:WL('Selection exceeds the draft','超出草稿范围','Valinta ylittää luonnoksen rajat','Auswahl außerhalb des Entwurfs','範囲が下書きを超えています','Sélection hors du brouillon'),
  limit:WL('Use 1–2,000 rows, ≤60 columns and ≤20,000 cells.','请使用 1 至 2000 行，最多 60 列、20000 格。','Käytä 1–2 000 riviä, enintään 60 saraketta ja 20 000 solua.','1–2.000 Zeilen, höchstens 60 Spalten und 20.000 Zellen verwenden.','1～2,000 行、60 列以内、合計 20,000 セル以内です。','Utilisez 1 à 2 000 lignes, 60 colonnes et 20 000 cellules au maximum.'),
  same:WL('No cells changed','单元格无变化','Ei muutoksia','Keine Änderungen','変更なし','Aucune modification'),
  pair:WL('Supply both value and σ for this row','此行请同时提供数值和 σ','Anna riville arvo ja σ','Wert und σ zusammen eingeben','この行には値と σ を一緒に入力してください','Fournissez la valeur et σ pour cette ligne'),
  duplicate:WL('Duplicate. Edit the existing row or remove the repeated entry','核素重复。请修改已有行或移除重复项','Kaksoiskappale. Muokkaa riviä tai poista toisto','Doppelt. Bestehende Zeile ändern oder Duplikat entfernen','重複しています。既存の行を編集するか重複を除いてください','Doublon. Modifiez la ligne existante ou retirez le doublon'),
  identity:WL('Unknown or locked Z, N','Z、N 未知或已锁定','Tuntematon tai lukittu Z, N','Z, N unbekannt oder gesperrt','不明または固定の Z, N','Z, N inconnus ou verrouillés')
 };
 function sheetEditor(mass){
  const L=sheetLabels,source=mass?massText:ta,id=mass?'masses':'cells';
  const box=mk('details',{class:'ns-row-editor ns-sheet','data-sheet':id});
  const title=L[id],fields=mk('div',{class:'ns-bar'}),row=mk('input',{type:'number',min:1,step:1,value:1,'data-sheet-row':''}),key=mk('select',{'data-sheet-key':''});
  const paste=mk('textarea',{rows:4,'aria-label':title,'data-sheet-paste':'',spellcheck:'false',wrap:'off',placeholder:mass?'50\t82\t-76526.541\t1.0':'2.1\t0.2\n2.5\t0.1'});
  const notice=mk('p',{'data-sheet-note':'',role:'status'}),actions=mk('div',{class:'ns-bar'});
  const preview=mk('div',{class:'ns-data-scroll','data-sheet-preview':''});
  const context=mass?WL('Append hypothetical ground states','追加假设基态质量','Lisää hypoteettisia perustiloja','Hypothetische Grundzustände ergänzen','仮定した基底状態を追加','Ajouter des états fondamentaux hypothétiques')+' · '+L.massShape:
   WL('Choose the top left cell in the draft. Check the original units.','选择草稿中的左上角起始格，并核对原单位。','Valitse vasen yläsolu ja tarkista yksiköt.','Linke obere Zelle wählen und Einheiten prüfen.','左上のセルを指定し、単位を確認してください。','Choisissez la première cellule en haut à gauche et vérifiez les unités.');
  if(!mass)fields.append(mk('label',{},[L.firstRow+' ',row]),mk('label',{},[L.firstColumn+' ',key]));
  box.append(mk('summary',{text:title}),mk('strong',{text:context}),mk('small',{text:L.tab}),fields,paste,actions,notice,preview);
  if(mass)massRowEditor.before(box);else draftPreviewStatus.after(box);
  let candidate=null,undo=null,lastTable,model;
  const busy=()=>loading||massReading||fileReceipt.dataset.state==='loading'||!ready;
  const signature=()=>[paste.value,row.value,key.value,mass&&compareMass.checked].join('\0');
  function clear(note=''){candidate=null;notice.textContent=note;preview.replaceChildren();confirm.disabled=true;}
  function check(){
   clear();
   try{
    paste.scrollTop=0;paste.scrollLeft=0;
    const raw=source.value,ref=mass?api.localMassReference():null;
    const plan=mass?W.appendMassCells(raw,paste.value,ref.resolve):W.pasteCells(raw,paste.value,row.valueAsNumber,key.value);
    const head=mass?['Z, N','ME (keV)','σ (keV)',...(compareMass.checked?[ref.edition+' (keV)','ME − AME (keV)']:[])]:['#',t(60),L.before,L.after];
    const tab=mk('table'),body=mk('tbody');
    tab.append(mk('thead',{},[mk('tr',{},head.map(text=>mk('th',{scope:'col',text})))]),body);
    for(const c of plan.changes.slice(0,100)){
     let cells;
     if(mass){
      const r=c.input,base=compareMass.checked?ref.reference(r.Z,r.N,'me'):null;
      cells=[c.label+' ('+r.Z+', '+r.N+')',c.value,c.sigma||'—'];
      if(compareMass.checked)cells.push(prettyMass(base?.v,base?.est),prettyMass(Number.isFinite(base?.v)?Number((r.me-base.v).toFixed(9)):null,base?.est));
     }else cells=[c.row+' '+c.label,c.key,c.before||'—',c.value||'—'];
     body.append(mk('tr',{},cells.map((text,j)=>mk('td',{'data-field':head[j],text}))));
    }
    preview.append(tab);
    const shown=WL('Preview','预览','Esikatselu','Vorschau','プレビュー','Aperçu');
    const changed=mass?WL('new masses','条新增质量','uutta massaa','neue Massen','件の追加質量','masses ajoutées'):WL('changed cells','个单元格更改','muuttunutta solua','geänderte Zellen','件のセル変更','cellules modifiées');
    notice.textContent=plan.rows+' × '+plan.columns+' · '+plan.changes.length+' '+changed+
     (plan.changes.length>100?' · '+shown+' 100 / '+plan.changes.length:'');
    candidate={raw,signature:signature(),next:plan.text,edition:ref?.edition};confirm.disabled=false;
   }catch(e){
    const [code,...where]=e.message.split(' ');
    notice.textContent=Object.hasOwn(L,code)?L[code]+(where.length?' · '+where.join(' '):''):e.message;
   }
  }
  const review=button('review-'+id,L.review,actions,check);
  const example=mass?button('try-three-masses',WL('Try 3 synthetic Sn masses','试用 3 个模拟锡核质量','Kokeile kolmea Sn-esimerkkimassaa','3 fiktive Sn-Massen testen','仮想的な Sn 質量 3 件を試す','Essayer 3 masses fictives de Sn'),actions,()=>{
   if(busy()||paste.value||source.value)return;
   paste.value='50\t81\t-77000\t1.2\n50\t82\t-76500\t\n50\t83\t-71000\t0.8';
   sync();check();
  }):null;
  const confirm=button('accept-'+id,L.accept,actions,()=>{
   if(!candidate||busy()||candidate.raw!==source.value||candidate.signature!==signature()||mass&&candidate.edition!==api.localMassReference().edition)return clear(L.changed);
   const {raw,next}=candidate;
   clear();paste.value='';
   if(mass)setMassDraft(next,L.calculate);
   else{
    undo={raw,next};ta.value=next;ta.dispatchEvent(new Event('input',{bubbles:true}));
   }
   notice.textContent=mass?L.calculate:L.apply;sync();
  });
  const revert=mass?null:button('undo-cells',L.undo,actions,()=>{
   if(!undo||ta.value!==undo.next||busy())return;
   ta.value=undo.raw;undo=null;clear();ta.dispatchEvent(new Event('input',{bubbles:true}));
  });
  function sync(){
   const wait=busy(),current=mass?massText.value:ta.value;
   if(candidate&&(current!==candidate.raw||candidate.signature!==signature()||wait||mass&&candidate.edition!==api.localMassReference().edition))clear(L.changed);
   if(!mass&&lastTable!==draftPreviewTable){
    lastTable=draftPreviewTable;
    model=lastTable?W.editableColumns(lastTable):[];
    row.max=lastTable?.rows.length||1;
    opts(key,model.map(k=>[k,k]),model.includes(key.value)?key.value:model.includes('value')?'value':model[0]);
   }
   const locked=!mass&&!model?.length;
   if(locked&&!candidate)notice.textContent=L.protected;
   else if(notice.textContent===L.protected)notice.textContent='';
   row.disabled=key.disabled=paste.disabled=wait||locked;
   review.disabled=wait||locked||!paste.value.trim();
   if(example)example.hidden=!!(wait||paste.value||current);
   confirm.disabled=wait||!candidate;
   if(undo&&(undo.next!==current||draftOriginal===current&&localRaw===current))undo=null;
   if(revert)revert.disabled=wait||!undo;
  }
  for(const field of [row,key,paste])field.addEventListener('input',()=>{clear();sync();});
  function fromCell(i,k,text){
   if(!model?.includes(k)||busy())return;
   box.open=true;row.value=i+1;key.value=k;paste.value=text;
   clear();sync();check();goTo(box);
  }
  return {sync,fromCell};
 }
 const massSheet=sheetEditor(true),cellSheet=sheetEditor(false);

 function activateCell(cell,t,i,j,allowed){
  const key=t.header[j],nuclear=['Z','N','state','nuclide','value'].every(k=>t.header.includes(k));
  if(!allowed.has(key))return;
  if(nuclear&&!['value','sigma'].includes(key))return;
  if(!nuclear&&(!C.measurement(t.rows[i][j])||['N','Z','A'].includes(key)&&t.header.includes('N')&&t.header.includes('Z')))return;
  const toggle=mk('button',{type:'button',class:'ns-cell-value','data-edit-cell':(i+1)+'-'+key,text:t.rows[i][j]||'—'});
  toggle.title=words('Edit draft row ','编辑草稿行 ')+(i+1)+' · '+key;
  toggle.onclick=()=>{
   if(draftPreviewTable!==t)return;
   const source=ta.value,entry=mk('input',{type:'text',value:t.rows[i][j],'aria-label':toggle.title});
   const save=mk('button',{type:'button',text:'✓','aria-label':words('Save cell','保存单元格')});
   const cancel=mk('button',{type:'button',text:'×','aria-label':words('Cancel','取消')});
   const error=mk('span',{role:'alert'});
   cancel.onclick=()=>{cell.replaceChildren(toggle);toggle.focus();};
   save.onclick=()=>{
    try{
     if(source!==ta.value)throw Error('Draft changed. Open the cell again.');
     if(entry.value.trim()===t.rows[i][j])return cancel.click();
     const token=entry.value.trim();
     if(!token&&!/(^|_)(sigma|uncertainty)$/i.test(key))throw Error(sheetLabels.blank);
     let next;
     try{next=W.pasteCells(source,token,i+1,key).text;}
     catch(e){
      const [code,...args]=e.message.split(' ');
      throw Error(Object.hasOwn(sheetLabels,code)?sheetLabels[code]+' '+args.join(' '):e.message);
     }
     ta.value=next;ta.dispatchEvent(new Event('input',{bubbles:true}));
     editStatus.textContent=words('Draft changed. Apply the draft to update the plot.','草稿已修改。应用后更新绘图。');
    }catch(e){error.textContent=e.message;}
   };
   entry.onpaste=e=>{
    const text=e.clipboardData?.getData('text/plain')||'';
    if(!/[\t\r\n]/.test(text))return;
    e.preventDefault();cancel.click();
    if(source===ta.value)cellSheet.fromCell(i,key,text);
   };
   entry.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();(e.key==='Enter'?save:cancel).click();}};
   cell.replaceChildren(entry,save,cancel,error);entry.focus();entry.select();
  };
  cell.replaceChildren(toggle);
 }

 function syncDraftPreview(force=false){
  const raw=ta.value;
  if(raw!==draftPreviewRaw){force=true;draftPreviewRaw=raw;draftPage=0;draftPreviewTable=null;if(raw.trim())try{const normalized=W.normalizeInput(raw);draftPreviewTable=C.readTable(normalized.text);}catch(e){draftPreviewStatus.textContent=words('Draft not ready: ','草稿尚未就绪：')+String(e.message||e);draftTableEl.replaceChildren();delete draftPreview.dataset.totalRows;draftPrev.disabled=draftNext.disabled=true;return;}}
  const t=draftPreviewTable;if(!t){draftPreviewStatus.textContent=raw.trim()?words('Draft not ready; check the input format.','草稿尚未就绪，请检查输入格式。'):DH.blank;draftTableEl.replaceChildren();delete draftPreview.dataset.totalRows;draftPrev.disabled=draftNext.disabled=true;return;}
  if(!draftPreview.open){draftPreview.dataset.totalRows=String(t.rows.length);draftTableEl.replaceChildren();return;}
  if(!force&&draftPreview.dataset.totalRows===String(t.rows.length)&&draftPreview.dataset.rawRevision===String(draftPreviewRaw.length)&&draftTableEl.children.length&&draftPreview.dataset.page===String(draftPage+1))return;
  const p=W.tablePage(t,t.rows.map(()=>false),{page:draftPage,pageSize:25});draftPage=p.page;
  draftTableEl.replaceChildren(mk('thead',{},[mk('tr',{},[mk('th',{text:'#'}),...t.header.map(h=>mk('th',{text:h}))])]),mk('tbody',{},p.indices.map(i=>mk('tr',{},[mk('td',{text:i+1}),...t.rows[i].map(v=>mk('td',{text:v}))]))));
  const allowed=new Set(W.editableColumns(t));
  if(t.header.length<=60&&!t.header.includes('delta')&&!t.header.includes('ame_value'))for(const [idx,tr] of [...draftTableEl.tBodies[0].rows].entries())for(const [j,cell] of [...tr.cells].slice(1).entries())activateCell(cell,t,p.indices[idx],j,allowed);
  draftPreviewStatus.textContent=t.rows.length+' '+DH.count+' · '+t.header.length+' '+DH.columns+' · '+(p.page+1)+' / '+p.pages;draftPreview.dataset.totalRows=String(t.rows.length);draftPreview.dataset.page=String(p.page+1);draftPreview.dataset.rawRevision=String(raw.length);draftPrev.disabled=p.page===0;draftNext.disabled=p.page>=p.pages-1;
 }
 draftPreview.addEventListener('toggle',()=>{if(draftPreview.open)syncDraftPreview(true);syncOutputAvailability();});
 button('open-chart-my-data',WL('Open chart My Data input','打开核图我的数据输入','Avaa kartan omat tiedot','Kartendateneingabe öffnen','核図表マイデータを開く','Ouvrir les données de la carte'),sourceActions,()=>{const field=root.querySelector('[name=nc-mine-text]');if(!field)throw Error('Chart input unavailable');for(let p=field.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;field.scrollIntoView({block:'center'});field.focus();});

 let tableCache=null,tableLoadingFor=null,tableJob=null,tablePageIndex=0,lastTableDataset=null,lastTableCohort=null;
 function clearSourceTableView(message){
  tableEl.replaceChildren();tableStatus.textContent=message;
  for(const k of ['totalRows','plotRows','columns','page'])delete dataTable.dataset[k];
  for(const e of [prev,next,tableSearch,cohortOnly,pageSize])e.disabled=true;
 }
 function resetChainDataWindows(){for(const flag of ['chainRangeX','chainRangeXYX','chainRangeY']){for(const k of C.axisRangeGroups[flag])set(k,'');set(flag,false);}fitChain();for(const a of ['Z','N','A'])set('chainExtra'+a,'');set('chainMeasured',false);set('chainFlagOnly',false);set('chainMaxSigma','');set('chainParity','all');set('chainState','all');hiddenChainSeries.clear();}
 function resetExampleSelections(){++exampleGeneration;scientificBusy=false;scientificControl.disabled=false;control.examplePreset.disabled=false;set('scientificExample','');set('examplePreset','');setGuide(null,null);scientificNote.textContent='';delete host.dataset.studioScientificExample;delete host.dataset.studioScientificTarget;}
 function clearActiveData(){
  cancelFileRead();seq++;loading=false;dirty=false;dataset={source:'empty',selectionId:'empty',rows:[],columns:[]};prepared=[];scenes=[];projectionScenes=[];selected=null;selectedBin=null;chainData=null;chainScene=null;chainPickIndex=-1;plotHost.replaceChildren();
  chainCanvas.getContext('2d')?.clearRect(0,0,chainCanvas.width,chainCanvas.height);chainStatus.textContent=DH.inactive;chainDetail.textContent=DH.inactive;opts(chainRecord,[['','—']],'');chainSeriesList.replaceChildren();
  for(const k of axisKeys)opts(control[k],[['','—']],'');
  clearFilters();syncLayout();resetChainDataWindows();sourceInfo.textContent=DH.inactive;host.dataset.studioPoints='0';host.dataset.studioRendered='0';host.dataset.studioBins='0';host.dataset.studioPanels='0';host.dataset.studioPhase='complete';host.dataset.studioRevision=String(Number(host.dataset.studioRevision||0)+1);showDetail();state('empty',DH.inactive);
 }
 function dataLoaded(){return !!(dataset&&dataset.selectionId===values()&&values()!=='empty'&&!loading&&dataset.rows?.length);}
 function dataCohort(){return chainActive()?chainData?.points:prepared[active]?.prep.points;}
 function syncDataHub(){
  if(!v('weight'))set('weightEnabled',false);syncDraftPreview();syncOutputAvailability();const loaded=dataLoaded(),rows=loaded?dataset.rows?.length||0:0,points=loaded&&!dirty?(dataCohort()?.length||0):0;
  activeCheck.checked=loaded;activeName.textContent=loaded?DH.active+': '+sourceLabel():loading?DH.loading:DH.inactive;
  activeStatus.textContent=loaded?rows+' '+DH.count+' · '+points+' '+DH.selected+(dirty?' · '+words('plot update required','绘图需要更新'):''):!loading&&values()==='mine'?WL('No applied chart My Data. Open chart input or load a Studio file.','没有已应用的核图我的数据；请打开核图输入或载入工作台文件。','Ei käytettyä kartan omaa aineistoa.','Keine angewandten Kartendaten.','核図表の適用データなし。','Aucune donnée de carte appliquée.'):'';
  const gate=root.zgGetCoordinateGate?.(),excluded=chainActive()?0:prepared[active]?.prep.excluded?.coordinateGate||0;
  draftStatus.hidden=!ta.value.trim();
  if(loaded&&!dirty){
   activeName.textContent=startText.loaded+' · '+sourceLabel();
   activeStatus.textContent=rows+' '+DH.count+' · '+points+' '+startText.rows;
  }
  const empty=loaded&&!dirty&&!points;
  removeGate.hidden=!(loaded&&gate?.enabled&&(excluded||empty));
  fitData.hidden=!loaded||(!empty&&!dirty);
  const canPlot=!!(loaded&&points&&!dirty);
  stepNote.textContent=loading?progressText.busy:canPlot?progressText.ready:loaded||host.dataset.studioError?progressText.check:progressText.choose;
  const needsApply=pendingInput()||values()!=='local';
  drawInput.disabled=loading||fileReceipt.dataset.state==='loading'||!ta.value.trim();
  chooseAxes.disabled=loading||!loaded||needsApply;
  seeUncertainty.hidden=!loaded||needsApply||!dataset?.rows?.some(C.validNuclearIdentity);
  drawInput.textContent=needsApply?words('Apply edits & show plot','应用修改并查看图形'):words('Show current plot','查看当前图形');
  editorHint.textContent=!ta.value.trim()?words('Paste a table with headers or choose a file.','请粘贴带表头的数据或选择文件。'):needsApply?words('Draft only. Apply to plot these rows. X and Y give a curve. Add Z for 3D.','当前为草稿。应用后绘图。X、Y 可绘制曲线，加入 Z 可绘制三维图。'):words('Active rows','当前行数')+' · '+rows+' · '+(chainActive()?'1D':v('plane'))+' · '+(canPlot?points+' '+DH.selected:words('Check axes and gates','检查坐标和范围'));
  updateWorkControls(loaded,canPlot);
  syncAxisGuide(loaded,points);
  stepNote.setAttribute('aria-busy',String(!!loading));
  for(const el of [control.source,actions,starters,findBox,sourceActions,quickGrid,exampleLoad,advanced,exportBar,chainActions])if(el)el.toggleAttribute('inert',!!loading);
  for(const b of workflowNav.querySelectorAll('button')){
   const id=b.dataset.studioWorkflowStep;
   b.disabled=!!loading||(id==='export'&&(pendingInput()||staleMassResult()))||(['plot','export'].includes(id)&&!canPlot)||(id==='setup'&&!loaded);
  }
  inspectRows.disabled=!loaded;
  for(const b of views){b.disabled=!canPlot;b.hidden=canPlot&&!chainActive()&&v('mode')==='scatter'&&b.dataset.showPlane===v('plane');}
  openPlot.disabled=!canPlot;
  for(const b of downloads){
   b.disabled=!canPlot||pendingInput()||(staleMassResult());
   if(b.nextElementSibling?.hasAttribute('data-pdf-export'))b.nextElementSibling.disabled=b.disabled;
  }
  issue.textContent=loading?'':host.dataset.studioError||(
    excluded&&gate?.enabled?startText.blocked+' · '+excluded+' / '+rows+' · N '+(gate.nMin??'…')+'–'+(gate.nMax??'…')+' · Z '+(gate.zMin??'…')+'–'+(gate.zMax??'…'):empty?startText.blank:'');
  issue.hidden=!issue.textContent;
  draftStatus.textContent=ta.value.trim()?(loaded&&values()==='local'&&ta.value===localRaw?DH.applied:DH.pending):DH.blank;
  const weights=C.weightSummary(loaded&&!dirty?(dataCohort()||[]).map(p=>p.row):[],effectiveWeightKey());weightStatus.textContent=effectiveWeightKey()?label(effectiveWeightKey())+' · '+weights.positive+' '+words('positive','正值')+' · '+weights.missing+' '+words('missing','缺失')+' · '+weights.nonpositive+' '+words('nonpositive (excluded from weighted means)','非正值（不参与加权均值）'):words('Unit weights (1 per record). Weighted mean = ordinary mean.','单位权重（每条记录为 1）；加权均值等于普通均值。');weightQuick.dataset.weightEnabled=String(on('weightEnabled'));weightQuick.dataset.effectiveWeight=effectiveWeightKey();
  hub.dataset.activeSource=loaded?dataset.selectionId:'';hub.dataset.sourceRows=String(rows);hub.dataset.plotRows=String(points);hub.dataset.draftStatus=!ta.value.trim()?'empty':loaded&&values()==='local'&&ta.value===localRaw?'applied':'draft';
  const editButton=sourceActions.querySelector('[data-studio-action=quick-copy-all]');if(editButton)editButton.disabled=!loaded||!rows||pendingInput();
 if(loaded&&dirty)activeName.textContent=sourceLabel()+' · '+words('loaded; plot not ready','已载入；绘图尚未就绪');activeCheck.checked=loaded&&!dirty;
  if(!loaded||!rows){clearSourceTableView(loading?DH.loading:DH.inactive);return;}
  if(dataset.selectionId!==shownSource){
   shownSource=dataset.selectionId;tableSearch.value='';cohortOnly.checked=false;tablePageIndex=0;
  }
  if(!showData.checked||!dataTable.open)return;
  if(expandedCols.checked&&tableCache?.owner!==dataset){
   if(tableLoadingFor!==dataset)loadSourceTable();
   return;
  }
  const cohort=dataCohort();if(lastTableDataset!==dataset||lastTableCohort!==cohort||!tableEl.children.length)drawSourceTable();
 }
 function loadSourceTable(){
  const owner=dataset;if(!dataLoaded())return Promise.resolve(null);
  if(tableLoadingFor===owner&&tableJob)return tableJob;
  tableLoadingFor=owner;if(expandedCols.checked)clearSourceTableView(DH.loading);
  const job=(async()=>{
   try{const full=await fullSourceDataset(owner);if(dataset!==owner||!dataLoaded())return null;
    const table=W.sourceTable(full);tableCache={owner,table};if(expandedCols.checked&&dataTable.open){tablePageIndex=0;drawSourceTable();}return table;}
   catch(e){if(dataset===owner&&dataLoaded()){
    expandedCols.checked=false;if(dataTable.open)drawSourceTable();
    tableStatus.textContent+=words(' · Full columns unavailable. Retry with All source columns. ',' · 完整列暂不可用，可重新勾选全部源列。')+String(e?.message||e);
   }return null;}
   finally{if(tableLoadingFor===owner){tableLoadingFor=null;tableJob=null;}}
  })();
  tableJob=job;return job;
 }
 function tableFlags(){
  if(!tableCache||tableCache.owner!==dataset||!dataLoaded())throw Error('Load the current full data table first');
  const current=dataset.rows,full=tableCache.table.sourceRows,used=dirty?[]:(dataCohort()||[]).map(p=>p.row);
  return dirty?full.map(()=>null):W.cohortFlags(current,full,used);
 }
 function drawSourceTable(){
  if(!dataLoaded()||!showData.checked||!dataTable.open)return;
  const full=expandedCols.checked;if(full&&tableCache?.owner!==dataset)return;
  const t=full?tableCache.table:currentTable();
  const flags=full?tableFlags():dirty?dataset.rows.map(()=>null):W.cohortFlags(dataset.rows,dataset.rows,(dataCohort()||[]).map(p=>p.row));
  const term=tableSearch.value.trim(),nuclide=/^[0-9]{1,3}[a-z]{1,3}$/i.test(term)&&t.sourceRows.some(r=>String(r.label).toLowerCase()===term.toLowerCase());
  const display=nuclide?{rows:t.sourceRows.map(r=>[String(r.label).toLowerCase()===term.toLowerCase()?term:''])}:t;
  const p=W.tablePage(display,flags,{query:term,usedOnly:cohortOnly.checked,page:tablePageIndex,pageSize:pageSize.value});
  tablePageIndex=p.page;lastTableDataset=dataset;lastTableCohort=dataCohort();
  const displayHeader=h=>full?h:({value_raw:'value',sigma_raw:'σ',ame_value:'AME',ame_value_sigma:'σ (AME)',delta:words('New − reference','新值 − 基准'),stencil_shift:words('Same-stencil shift','相同质量组合差值')})[h]||h;
  const header=mk('tr',{},[mk('th',{scope:'col',text:'#'}),mk('th',{scope:'col',text:words('Plotted','已绘制'),title:DH.cohort}),...t.header.map(h=>mk('th',{scope:'col',text:displayHeader(h),title:h}))]);
  const body=p.indices.map(i=>{const tick=mk('input',{type:'checkbox',disabled:'disabled',checked:flags[i]===true,'aria-label':DH.cohort});tick.indeterminate=flags[i]===null;return mk('tr',{'data-studio-source-row':i+1,'data-plot-cohort':flags[i]===null?'unknown':String(flags[i])},[mk('td',{text:i+1}),mk('td',{},[tick]),...t.rows[i].map((v,j)=>mk('td',{text:chainView() && j>t.header.indexOf('scenario_shift') && t.header.includes('scenario_shift') ? C.chainDisplay(v) : v}))]);});
  const sourceOwner=dataset;
  const nuclear=p.indices.some(i=>C.validNuclearIdentity(t.sourceRows[i]));
  if(nuclear){
   const actionHead=mk('th',{scope:'col',text:words('Ground state','基态')});
   header.insertBefore(actionHead,header.children[2]);
   for(let ix=0;ix<body.length;ix++){
    const record=t.sourceRows[p.indices[ix]],cell=mk('td');
    const valid=C.validNuclearIdentity(record)&&['g','0','ground','ground state'].includes(String(record.state).trim().toLowerCase())&&!['0,1','1,0','2,2'].includes(record.Z+','+record.N);
    if(valid){
     const edit=mk('button',{type:'button','data-me-at':record.Z+','+record.N,text:words('New ME…','新质量…')});
     edit.setAttribute('aria-label',edit.textContent+' '+record.label);
     edit.onclick=()=>{if(sourceOwner!==dataset||!dataLoaded())return;openMassAt(record.Z,record.N);};
     cell.append(edit);
    }else cell.textContent='—';
    body[ix].insertBefore(cell,body[ix].children[2]);
   }
  }
  tableEl.replaceChildren(mk('thead',{},[header]),mk('tbody',{},body));for(const e of [tableSearch,cohortOnly,pageSize])e.disabled=false;prev.disabled=p.page===0;next.disabled=p.page>=p.pages-1;
  tableStatus.textContent=p.total+' '+DH.count+' · '+t.header.length+' '+DH.columns+' · '+flags.filter(x=>x===true).length+' '+DH.selected+' · '+p.matched+' '+words('matched','匹配')+' · '+(p.page+1)+' / '+p.pages;
  dataTable.dataset.totalRows=String(p.total);dataTable.dataset.plotRows=String(flags.filter(x=>x===true).length);dataTable.dataset.columns=String(t.header.length);dataTable.dataset.page=String(p.page+1);
 }
 async function exportFullSource(format){
  // Bind the export to the dataset selected at the click, not a later load.
  const owner=dataset;if(!dataLoaded())throw Error('No current full source table');
  const t=tableCache?.owner===owner?tableCache.table:await loadSourceTable();
  if(!t||dataset!==owner||!dataLoaded())throw Error('Source changed during full table export; retry');
  // Full-table export is always all source rows, not just the visible page.
  if(format==='xlsx'){save(new Blob([C.xlsx([t.header,...t.rows])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'active-source.xlsx');return;}
  save(new Blob([W.table(t.header,t.rows,format==='txt'?'\t':',')],{type:'text/plain;charset=utf-8'}),'active-source.'+format);
 }
 ta.addEventListener('input',()=>{cancelFileRead();if(['loaded','applied','error'].includes(fileReceipt.dataset.state)){fileReceipt.dataset.state='edited';fileReceipt.textContent=words('Input edited — apply the draft to update the active table.','输入已编辑 — 应用草稿以更新当前表。');}syncDataHub();});dataTable.addEventListener('toggle',()=>{
   if(dataTable.open!==showData.checked){showData.checked=dataTable.open;setTableChoice();}
   else if(dataTable.open)syncDataHub();
 });
 for(const el of [tableSearch,cohortOnly,pageSize])el.addEventListener(el===tableSearch?'input':'change',()=>{tablePageIndex=0;drawSourceTable();});


 const magicQuick=mk('section',{class:'ns-range-area ns-magic-quick','data-studio-magic-quick':''});
 magicQuick.append(mk('h4',{text:WL('N / Z magic-number guides','N / Z 幻数参考线','N / Z maagiset luvut','Magische N- / Z-Zahlen','N / Z 魔法数ガイド','N / Z nombres magiques')}));
 const magicSwitches=mk('div',{class:'ns-grid'});
 for(const k of ['magicGuides','magicGuideLabels','magicN','magicZ'])moveField(k,magicSwitches);
 for(const [k,axis,caption] of [['magicN','N',WL('Neutron N · gold','中子 N · 金色','Neutroni N · kulta','Neutron N · Gold','中性子 N・金','Neutron N · or')],['magicZ','Z',WL('Proton Z · blue','质子 Z · 蓝色','Protoni Z · sininen','Proton Z · Blau','陽子 Z・青','Proton Z · bleu')]]){const box=control[k].closest('label');box.replaceChildren(control[k],mk('span',{class:'ns-magic-swatch','data-magic-axis':axis}),document.createTextNode(caption));}
 magicQuick.append(magicSwitches,mk('small',{text:WL('The floor lines are physical shell closures. Both families retain their complete labelled key below the 3D figure when visible in the selected domain.','底面参考线为真实壳闭合；三维图下方独立列出当前坐标域内的 N、Z 幻数。','Kummankin akselin maagiset luvut näkyvät myös kuvan alla.','Beide Familien bleiben unter der 3D-Grafik beschriftet.','両系列の魔法数を図の下にも表示。','Les deux familles restent indiquées sous la figure 3D.')}));rangeArea.after(magicQuick);


// Contextual training: examples explain first; changing data/settings or
// downloading a file always requires an explicit action.
const learnLabel=WL('Learn how to use','学习如何使用','Opi käyttämään','Bedienung lernen','使い方を学ぶ','Apprendre à utiliser');
const exampleLabel=WL('Example / help topic','示例 / 帮助主题','Esimerkki / ohje','Beispiel / Hilfe','例・ヘルプ','Exemple / aide');
const applyExampleLabel=WL('Apply selected example','应用所选示例','Käytä valittua esimerkkiä','Beispiel anwenden','選択例を適用','Appliquer l’exemple');
const learningPanels=[];let learningOutputSync=()=>{};
const locText=(en,zh,fi,de,ja,fr)=>WL(en,zh,fi,de,ja,fr);
function learningGroup(id,where,topics,run=null,buttonLabel=applyExampleLabel){
 const box=mk('div',{class:'ns-learning','data-studio-learning':id});
 const toggle=mk('input',{type:'checkbox','data-studio-learn':id,'aria-label':learnLabel});
 const menu=mk('select',{'data-studio-example-menu':id,'aria-label':exampleLabel});
 opts(menu,topics.map(q=>[q.id,q.label]),topics[0].id);
 const note=mk('p',{'data-studio-example-help':id,class:'zg-small','aria-live':'polite'});note.hidden=true;
 const top=mk('div',{class:'ns-learning-top'},[mk('label',{class:'ns-check'},[toggle,document.createTextNode(learnLabel)]),mk('label',{class:'ns-field'},[mk('span',{text:exampleLabel}),menu])]);
 box.append(top,note);where.append(box);
 const apply=run?button('learn-apply-'+id,buttonLabel,top,()=>{if(toggle.checked)return run(menu.value);}):null;
 function update(){const p=topics.find(q=>q.id===menu.value);note.hidden=!toggle.checked;note.textContent=p?.help||'';box.dataset.learn=String(toggle.checked);if(apply)apply.disabled=!toggle.checked;for(const b of box.querySelectorAll('[data-learn-required]'))b.disabled=!toggle.checked;if(id==='input'){const plot=box.querySelector('[data-studio-action="plot-input-lesson"]');if(plot)plot.disabled=!toggle.checked||loading||ta.value!==lessonInputs[menu.value];}}
 toggle.onchange=()=>{update();syncLearningMaster();learningOutputSync();};menu.onchange=()=>{toggle.checked=true;update();syncLearningMaster();learningOutputSync();};
 learningPanels.push({toggle,update});update();return {box,toggle,menu,note,apply,update};
}
const topic=(id,label,help)=>({id,label,help});
const learningMaster=mk('input',{type:'checkbox','data-studio-learn-all':'','aria-label':learnLabel});
hub.insertBefore(mk('label',{class:'ns-check ns-learning-master'},[learningMaster,document.createTextNode(WL('Learn how to use all sections','显示全部分区使用帮助','Näytä kaikkien osioiden ohjeet','Hilfe für alle Bereiche','全セクションの使い方','Aide pour toutes les sections'))]),sourceGrid);
sourceActions.after(learningMaster.closest('label'));
function syncLearningMaster(){const n=learningPanels.filter(p=>p.toggle.checked).length;learningMaster.checked=!!learningPanels.length&&n===learningPanels.length;learningMaster.indeterminate=n>0&&n<learningPanels.length;}
learningMaster.onchange=()=>{for(const q of learningPanels){q.toggle.checked=learningMaster.checked;q.update();}syncLearningMaster();learningOutputSync();};
const lessonGrid=(hole=false)=>'X,Y,Height,comment\n'+Array.from({length:25},(_,i)=>{
 const x=i%5-2,y=Math.floor(i/5)-2;
 return hole&&!x&&!y?'': [x,y,9-x*x-y*y,'synthetic demonstration'].join(',')+'\n';
}).join('');
const lessonInputs={...W.inputExamples,
 surface:lessonGrid(),gap:lessonGrid(true),
 signed:'X,Y,Residual [keV],comment\n0,0,-2.31,synthetic demonstration\n1,0,0,synthetic demonstration\n0,1,3.8,synthetic demonstration\n1,1,8.73,synthetic demonstration\n',
 columns:'Z,N,A,nuclide,state,value,sigma,unit,comment\n49,81,130,130In,g,1.1,0.2,MeV,synthetic demonstration\n49,82,131,131In,g,1.6,0.3,MeV,synthetic demonstration\n50,81,131,131Sn,g,1.5,0.1,MeV,synthetic demonstration\n50,82,132,132Sn,g,2.4,0.2,MeV,synthetic demonstration\n'};
const fileTopics=[
 topic('xy',locText('X–Y • Time vs signal with error bars','双列 X–Y 与误差','Kaksi saraketta ja virheet','Zwei Spalten mit Fehlern','二列 X–Y と誤差','Deux colonnes X–Y et incertitudes'),locText('Synthetic example: Time and Signal have independent uncertainty columns. Choose X–Y mode, X = Time and Y = Signal. No Z is required.','合成示例：时间与信号各有误差列；选择 X–Y，X=时间，Y=信号，无需 Z。','Valitse X–Y; kolmatta akselia ei tarvita.','X–Y wählen; keine Z-Achse nötig.','X–Y を選択。Z 不要。','Choisir X–Y ; aucun Z requis.')),
 topic('xyz',locText('3D • X, Y, Z and independent colour','三个独立轴与颜色','Kolme akselia ja väri','Drei Achsen und Farbe','三軸と色','Trois axes et couleur'),locText('Four 3D points. Height = Z (1–4), colour = 10–40. Weight is unused.','四个三维点，高度为 Z（1–4），颜色取 10–40，暂不使用权重。','Valitse X/Y/Z ja väri erikseen.','X/Y/Z und Farbe unabhängig wählen.','X/Y/Z と色を別々に選択。','Sélectionner X/Y/Z et couleur séparément.')),
 topic('weighted',locText('2D • Weighted mean and invalid weights','加权分箱（含无效权重）','Painotetut luokat','Gewichtete Klassen','重み付きビン','Classes pondérées'),locText('At X=Y=0 the values −2 and 2 have weights 1 and 3. Weighted mean = 1; unit-weight mean = 0. Negative/missing weights do not enter weighted means.','X=Y=0 时 −2、2 的权重为 1、3；加权均值=1，单位权重均值=0；负值或缺失权重不参与。','Painotettu keskiarvo 1; yksikköpainoilla 0.','Gewichtetes Mittel 1; mit Einheitsgewichten 0.','重み付き平均1、等重み平均0。','Moyenne pondérée 1 ; poids unitaires 0.')),
 topic('nuclear',locText('Nuclear data • States, flags and pairing','N/Z、核态、标记与配对列','N/Z, tilat ja paritus','N/Z, Zustände und Paarung','N/Z・状態・対相関','N/Z, états et appariement'),locText('Synthetic values only, not evaluated masses. Choose N/Z/value; the d3n/d3p/d5n/d5p columns demonstrate availability filters. # marks extrapolation and ? denotes unknown uncertainty.','仅合成值，非评价质量；选择 N/Z/value；d3n/d3p/d5n/d5p 演示可用性筛选；# 外推，? 未知误差。','Synteettinen aineisto, ei mittauksia.','Synthetische Daten, keine Messwerte.','合成値であり実測ではありません。','Données synthétiques, non mesurées.'))
];
fileTopics.push(
 topic('surface',WL('3D • Complete surface','三维 • 完整曲面','3D • Pinta','3D • Oberfläche','3D • 曲面','3D • Surface'),'5 × 5  ·  z = 9 − x² − y²  ·  z(0,0) = 9'),
 topic('gap',WL('3D • Missing central point','三维 • 缺失中心点','3D • Puuttuva keskipiste','3D • Fehlender Mittelpunkt','3D • 中央の欠測','3D • Centre manquant'),WL('Compare with the complete surface. Leave the hole open.','与完整曲面比较，中心缺失处不插值。','Vertaa pintaan. Älä täytä aukkoa.','Mit der Oberfläche vergleichen. Lücke offen lassen.','完全な曲面と比較。穴は補間しません。','Comparer à la surface complète. Conserver la lacune.')),
 topic('signed',WL('2D • Asymmetric colour range','二维 • 非对称色标','2D • Epäsymmetrinen asteikko','2D • Asymmetrische Farbskala','2D • 非対称の色範囲','2D • Échelle asymétrique'),'[−2.31, 8.73] keV → [−3, 9] keV'),
 topic('columns',WL('3D • One column per nucleus','三维 • 每个核素一根柱','3D • Pylväs nuklidia kohti','3D • Eine Säule pro Nuklid','3D • 核種ごとの棒','3D • Une colonne par nucléide'),'N = 81, 82  ·  Z = 49, 50  ·  1.1–2.4 MeV')
);
const fileLearn=learningGroup('input',fileOptions,fileTopics,id=>{if(pendingInput()&&!Object.values(lessonInputs).includes(ta.value)&&ta.value!==lessonInputs[id]){editStatus.textContent=WL('Save or undo your draft edits first.','请先保存或撤销草稿修改。','Tallenna tai peru muutokset.','Änderungen speichern oder rückgängig machen.','変更を保存または取り消してください。','Enregistrer ou annuler les modifications.');ta.focus();return;}cancelFileRead();fileWorkbook=null;sheetSelect.closest('label').hidden=true;file.value='';setDraft(lessonInputs[id],'Synthetic example · '+id);fileReceipt.dataset.state='loaded';fileReceipt.textContent=words('Example placed in draft; press Apply to use it.','示例已进入草稿；点击应用后使用。');local.parentElement.open=true;draftPreview.open=true;syncDraftPreview(true);syncLesson();},WL('Load example into input editor','载入示例到输入区','Lataa esimerkki editoriin','Beispiel in Editor laden','例を編集欄へ読込','Charger dans l’éditeur'));
// Selecting a lesson previews its schema. Only the explicit second action applies a recipe.
const lessonPreview=mk('div',{'data-lesson-preview':'',style:'display:grid;gap:.45rem;min-width:0;padding:.65rem;border-inline-start:3px solid #21877f;overflow-wrap:anywhere'});
const lessonTitle=mk('strong'),lessonAxes=mk('span'),lessonTable=mk('div',{style:'overflow:auto;max-width:100%;font-size:.87em'});
const lessonSteps=mk('small',{text:WL('Synthetic data · Select → load draft → apply and plot. For edited rows use Apply draft as active data.','合成数据 · 选择 → 载入草稿 → 应用并绘图。修改后请点击“将草稿应用为当前数据”。','Synteettiset tiedot · Valitse → lataa → piirrä.','Beispieldaten · Auswählen → laden → zeichnen.','合成データ · 選択 → 読込 → 描画','Données synthétiques · Choisir → charger → tracer.')});
lessonPreview.append(lessonTitle,lessonAxes,lessonTable,lessonSteps);
fileLearn.box.style.gridColumn='1 / -1';fileLearn.box.style.minWidth='0';
fileLearn.note.after(lessonPreview);
lessonPreview.append(fileLearn.apply);
const lessonPlans={
 xy:['X = Time · Y = Signal · σX, σY','xy'],xyz:['X, Y, Z · C = colour','scatter'],
 weighted:['X, Y · Σ(wZ)/Σw · w > 0','heat-weighted'],nuclear:['N, Z, value · g / m · # / ?','scatter'],
 surface:['X, Y, Height','surface'],gap:['X, Y, Height','wireframe'],
 signed:['X, Y · Residual [keV]','heat-value'],columns:['N, Z, value [MeV]','hist3d']
};
const lessonPlot=button('plot-input-lesson',WL('Apply example and plot','应用示例并绘图','Käytä ja piirrä','Beispiel zeichnen','例を適用して描画','Appliquer et tracer'),lessonPreview,async()=>{
 const id=fileLearn.menu.value,raw=lessonInputs[id];
 if(!fileLearn.toggle.checked||loading||ta.value!==raw)return;
 lessonPlot.disabled=true;
 try{
  if(!await applyDraft()||localRaw!==W.normalizeInput(raw).text||values()!=='local')return;
  resetStyle();clearFilters();resetChainDataWindows();
  const axis=C.defaultPlotAxes(dataset.columns,dataset.rows.some(C.validNuclearIdentity));
  const key=name=>dataset.columns.find(c=>c.label===name)?.key||'';
  const nuclear=['columns','nuclear'].includes(id),weighted=id==='weighted';
  const setup={workspaceMode:id==='xy'?'chain1d':'studio3d',multi:false,colour:id==='xyz'?key('colour'):'',
   x:axis[0],y:axis[1],z:axis[2],plane:weighted||id==='signed'?'xy':'3d',mode:lessonPlans[id][1],
   binMode:nuclear?'unit':'uniform',bins:weighted?3:2,histMetric:'value',palette:'viridis',
   weightEnabled:weighted,weight:weighted?key('w'):'',equalNuclear:nuclear,legend:true,size:5,classMethod:'continuous'};
  if(id==='xy')Object.assign(setup,{mode:'scatter',chainType:'xy',chainXColumn:axis[0],chainQuantity:axis[1],chainXErrors:true,chainErrors:true,chainPoints:true});
  for(const [k,val] of Object.entries(setup))set(k,val);
  applyColourConfig(false);syncWorkspaceUI();syncModeControls();await refresh();
 }finally{syncLesson();}
});
function syncLesson(){
 const id=fileLearn.menu.value,raw=lessonInputs[id],t=C.readTable(raw);
 lessonTitle.textContent=fileLearn.menu.selectedOptions[0].textContent+' · '+t.rows.length+' '+DH.count;
 lessonAxes.textContent=lessonPlans[id][0];
 const table=mk('table',{style:'width:max-content;margin:0'});
 for(const [i,row] of [t.header,...t.rows.slice(0,3)].entries()){
  const tr=mk('tr');for(const cell of row)tr.append(mk(i?'td':'th',{text:cell||'—',style:'padding:.2rem .45rem;white-space:nowrap'}));table.append(tr);
 }
 lessonTable.replaceChildren(table);
 lessonPlot.disabled=!fileLearn.toggle.checked||loading||ta.value!==raw;
}
fileLearn.toggle.checked=true;fileLearn.update();syncLearningMaster();syncLesson();
fileLearn.menu.addEventListener('change',syncLesson);
ta.addEventListener('input',()=>{lessonPlot.disabled=!fileLearn.toggle.checked||loading||ta.value!==lessonInputs[fileLearn.menu.value];});
const demoFormats=mk('select',{'data-studio-example-format':'input','aria-label':words('Example file format','示例文件格式')});opts(demoFormats,[['csv','CSV'],['txt','TXT / TSV'],['xlsx','XLSX']],'csv');
fileLearn.box.append(mk('label',{class:'ns-field'},[mk('span',{text:words('Download example file','下载示例文件')}),demoFormats]));
const demoDownload=button('download-input-example',words('Download selected example','下载所选示例'),fileLearn.box,()=>{if(fileLearn.toggle.checked)return saveInput(demoFormats.value,lessonInputs[fileLearn.menu.value],'synthetic-example-'+fileLearn.menu.value);});demoDownload.dataset.learnRequired='true';fileLearn.update();
learningGroup('source',sourceState,[
 topic('mine',words('My Data / files','我的数据 / 文件'),locText('Studio files are local input. Chart My Data is a separate link to the last successfully applied chart table. Its record count appears in the source menu.','工作台文件为本地输入；核图我的数据链接至最近成功应用的核图表，记录数显示于源菜单。','Tiedostot ja kartan oma aineisto ovat erillisiä.','Dateien und Kartendaten sind getrennt.','ファイルと核図表データは別です。','Les fichiers et les données de carte sont distincts.')),
 topic('empty',words('Start with no data','从空数据开始'),words('Choose None or Clear active data. Upload a file or load an example. The active source checkbox turns on only when records are loaded.','选择无数据或清除当前数据；上传文件或载入示例。数据成功载入后使用状态勾选。')),
 topic('evaluation',words('Evaluated source vs example','评价源与示例'),words('Select AME/NUBASE, a model or a named example file. The optional scientific recipe also changes figure settings; figure-format-only recipes do not change source data.','选择评价库、模型或示例文件；科学示例也改变图形设置；纯格式示例不改变数据。'))
]);
learningGroup('table',dataTable,[
 topic('all',words('Full source vs plot cohort','完整源与绘图记录'),words('Full table includes every accepted source row. The cohort checkbox is read-only and indicates data passing the filters; it is not a delete control.','完整表包含所有接受的源记录；绘图记录勾选仅表示通过筛选，不删除数据。')),
 topic('search',words('Search and page','搜索与分页'),words('Search any column, choose a page size, or show the plot cohort only. Full-table CSV/TXT/XLSX downloads ignore the page and search.','可搜索任意列并分页，也可仅显示绘图记录；完整表下载不受分页和搜索限制。'))
]);
learningGroup('filters',recordFilterPanel,[
 topic('p5n',words('5-point neutron pairing','五点中子配对'),words('Requires a finite d5n / Δₙ⁽⁵⁾ value in the selected dataset. Missing neighbours are never fabricated.','要求当前源存在有限 d5n / Δₙ⁽⁵⁾；不捏造缺失邻核。')),
 topic('p5both',words('Both 5-point pairing quantities','中子和质子五点配对'),words('Keep only records having both d5n and d5p. The original source table remains complete.','仅保留同时具有 d5n 和 d5p 的绘图记录；源表不变。')),
 topic('sigma',words('Known uncertainty','已知不确定度'),words('Select an observable and retain rows with known σ, including reported zero. Add a maximum σ in that column’s own unit if needed.','选择物理量，保留已知 σ（含报告的零）；可按该列单位另设最大 σ。')),
 topic('nz2','|N − Z| ≤ 2',words('Requires valid nuclear coordinates. Intersects other active gates.','要求有效核素坐标，并与其他条件取交集。')),
 topic('reset',words('No additional filters','不启用附加筛选'),words('Turn off the additional filters or reset them; existing X/Y/Z windows are independent.','关闭或重置附加筛选；X/Y/Z 范围独立。'))
],id=>{if(id==='reset'){resetRecordFilters();requestRefresh();return;}if(!dataset?.rows?.length)throw Error('Load a source first');if(id.startsWith('p5')&&(C.pairingRequirements[id]||[]).some(k=>!C.physicalColumn(cols(),k,dataset?.pairingQuantity||dataset?.observableLabel)))throw Error('This source has no requested pairing column. Choose AME or the synthetic nuclear example.');resetRecordFilters();set('recordFiltersEnabled',true);if(id.startsWith('p5'))set('pairingGate',id);else if(id==='sigma'){set('qualityKey',chainActive()?v('chainQuantity'):v('z'));set('qualityFilter','known_sigma');}else set('nuclearCategory','nz2');requestRefresh();});
learningGroup('weights',weightQuick,[
 topic('column',words('Weighted mean using w','使用 w 列加权平均'),words('With the synthetic weighted example, select w and check Use a weight column. Only positive finite weights contribute.','使用合成加权示例时选择 w 并勾选权重；仅正有限权重参与。')),
 topic('unit',words('Unit weights','单位权重'),words('Uncheck Use a weight column to retain the selected column but use weight 1 for every record.','取消勾选，保留所选列，但每条记录使用权重 1。'))
],id=>{if(id==='unit'){set('weightEnabled',false);requestRefresh();return;}const k=cols().find(c=>/^(?:w|weight)(?:\s*\[.*\])?$/i.test(c.label))?.key;if(!k)throw Error('No w or weight column. Load the synthetic weighted example or choose your own weight column.');set('weight',k);set('weightEnabled',true);if(chainActive())set('workspaceMode','studio3d');syncWorkspaceUI();set('mode','heat-weighted');set('plane','xy');set('binMode','uniform');requestRefresh();});
const rangeTopics=[
 topic('auto',words('Automatic range','自动范围'),words('Unchecked means automatic; old entered limits are retained but ignored.','未勾选为自动；保留但忽略旧边界。')),
 topic('manual',words('Manual lower / upper limit','手动上下限'),words('Enter a limit in the original physical unit to activate the axis. Blank endpoints are unrestricted; range gates do not edit the source.','按原物理单位输入边界启用；空边界不限；不修改源数据。'))
];
learningGroup('xyz-ranges',rangeArea,rangeTopics);
learningGroup('xy-ranges',chainRangeArea,rangeTopics);
learningGroup('plot',quickGrid,[
 topic('scatter',words('Raw scatter / surface','原始散点 / 曲面'),words('Select independent numerical axes. Surface connects observed grid facets only; missing cells are not interpolated.','选择独立数值轴；曲面仅连接已有网格，不插补缺失。')),
 topic('hist3d',words('3D value columns','三维数值柱'),words('For N/Z with one value per cell use unit bins and Single cell value. Count measures record frequency; mean aggregates duplicates.','N/Z 单值格点用单位分箱和单格数值；计数是记录数，均值聚合重复记录。')),
 topic('heat',words('2D heatmap and projections','二维热图与投影'),words('Choose XY/XZ/YZ; set the aggregate and independent colour mapping. Projection walls are displayed separately.','选择投影面、聚合和独立颜色；投影壁另行控制。'))
]);
learningGroup('chain',chainPanel,[
 topic('xy',words('Independent X–Y','独立 X–Y'),words('General X–Y needs exactly two numerical columns; X and Y error bars and log scales are independent.','通用 X–Y 只需两个数值列；X/Y 误差棒和对数标度独立。')),
 topic('isotope',words('Isotopic chain','同位素链'),words('Choose fixed Z, coordinate N or A and an observable. Duplicate measurements and states stay separate.','选择固定 Z、N 或 A 坐标与物理量；重复测量和核态保持独立。')),
 topic('isobar',words('Isobaric / isotonic / N=Z','同量异位素 / 同中子素 / N=Z'),words('Choose the physical family and its fixed coordinate. Do not select an arbitrary Z axis in 1D.','选择物理链类型与固定坐标；一维无需任意 Z 轴。'))
]);
learningGroup('colour',colourControls,[
 topic('continuous',words('Continuous colour','连续色标'),words('Select a colour column independently from height. Missing colour is grey, not zero.','颜色列与柱高独立；缺失颜色显示灰色而非零。')),
 topic('manual',words('Manual colour classes','手动色标分级'),words('Enter strictly increasing boundaries in the colour quantity’s units and Apply. Boundary inclusion controls values exactly on an edge.','输入按物理单位严格递增的边界后应用；边界归属控制恰好等于边界的数值。'))
]);
learningGroup('magic',magicQuick,[
 topic('nz',words('Neutron and proton magic labels','中子与质子幻数标签'),words('Gold N and blue Z guides are separate. Their full axis-specific key remains under the rotated 3D figure.','金色 N、蓝色 Z 独立；旋转图下保留两个完整幻数列表。')),
 topic('off',words('Turn off one family','关闭一个系列'),words('Uncheck N or Z independently; the other family remains visible.','分别取消 N 或 Z；另一系列仍显示。'))
]);
learningGroup('projections',projectionControls,[
 topic('walls',words('Projection walls','投影壁'),words('Enable individual XY/XZ/YZ walls and adjust their offsets, opacity and markers. Walls show projections, not new measurements.','分别启用投影壁并调位置、透明度和点；投影不是新测量。')),
 topic('side',words('Independent 2D views','独立二维视图'),words('Side plots have independent camera, marker and colour-bar controls.','侧图相机、点和色标独立。'))
]);
learningGroup('layout',compositeControls,[
 topic('arranged',words('Composite layout','组合布局'),words('Choose arranged main and side figures or free overlay. Each layer has its own display geometry; the source cohort is shared.','选择自动排列或自由叠加；图层显示几何独立、源记录共享。'))
]);
learningGroup('format',formatGrid,[
 topic('paper',words('Publication format only','仅出版图格式'),words('Apply a format recipe to the current dataset. It never replaces your data or changes physical axes.','把格式应用到当前数据，不替换数据或改变物理轴。')),
 topic('session',words('Format vs portable session','格式与可移植会话'),words('Format saves appearance only. Portable session stores plotting data and settings; use the proper file input when restoring.','格式只保存外观；可移植会话保存绘图数据与设置，请使用相应载入控件。'))
]);
learningGroup('row-edit',rowFields,[
 topic('edit',words('Edit one record','编辑单条记录'),words('Use a unique nuclide/state or measurement identity. Edit the local draft, then Apply. Do not silently overwrite an ambiguous measurement.','使用唯一核素/核态或测量身份；编辑草稿后应用；不覆盖有歧义的记录。'))
]);
learningGroup('mass',massEditor,[
 topic('masses',words('Hypothetical new mass input','假设新质量输入'),words('The tutorial is synthetic, not a measured mass. Use neutral ground-state mass excess with units and uncertainty; only an explicit recalculation makes a scenario.','教程为合成假设，非实测质量；输入中性基态质量过剩、单位、误差；明确重算后生成场景。'))
],()=>{setMassDraft(W.inputExamples.masses,words('Synthetic tutorial loaded; no recalculation or adoption has occurred.','已载入合成教程；尚未重算或采用。'));},words('Load mass tutorial','载入质量教程'));
const actionReceipt=mk('p',{'data-studio-action-receipt':'',class:'zg-small ns-action-receipt','aria-live':'polite'});sourceState.append(actionReceipt);
function recordAction(kind,message){if(kind!=='error')delete host.dataset.studioActionError;actionReceipt.dataset.kind=kind;actionReceipt.textContent=String(message||'');}
const outputTopics=[
 topic('full-csv','CSV · '+words('full source table','完整源表'),words('Exports every accepted source row, independent of filters.','导出全部接受的源记录，不受筛选影响。')),
 topic('full-txt','TXT · '+words('full source table','完整源表'),words('Tab-separated scientific table for re-import.','制表符分隔科研表，可重新导入。')),
 topic('full-xlsx','XLSX · '+words('full source table','完整源表'),words('Excel workbook preserving source text tokens.','保留源字符串的 Excel 表。')),
 topic('plot-csv','CSV · '+words('plot data','绘图数据'),words('Exports the current selected plot cohort, not all source rows.','导出当前绘图记录，不是完整源表。')),
 topic('svg','SVG · '+words('vector figure','矢量图'),words('Vector output is preferred for scalable figures.','矢量图适合高质量缩放。')),
 topic('png','PNG · '+words('raster figure','位图'),words('Uses the selected figure size; very large raster output is limited.','使用所选尺寸；超大位图受限制。')),
 topic('pdf','PDF · '+words('figure','图形'),words('Exports the current figure with its labels and guides.','导出当前图形、标签与参考线。')),
 topic('bins','CSV · '+words('bin statistics','分箱统计'),words('Requires a histogram or heatmap. Exports occupied bins and their explicit statistic, not individual measurements.','需直方图或热图；导出分箱及统计量，不是单独测量。')),
 topic('bar','CSV · '+words('colour scale','色标'),words('Exports the defined colour mapping even if the visible colour bar is hidden.','导出已定义色标，即使图中色标隐藏。')),
 topic('session','TXT · '+words('portable session','可移植会话'),words('Saves data and settings for restoration. The dataset remains local.','保存数据和设置供恢复；数据保留在本地。'))
];
const runOutput=id=>{if(id.startsWith('full-'))return exportFullSource(id.slice(5));if(id==='session')return saveSettings(true);if(id==='bins'){if(chainActive())throw Error('Bin export is a histogram / heatmap feature, not a two-column XY plot');return exportBins();}if(id==='bar')return chainActive()?exportChain('bar-csv'):exportBarOnly('csv');const fmt=id==='plot-csv'?'csv':id;return chainActive()?exportChain(fmt):exportPanel(fmt);};
const outputLearn=learningGroup('output',exportBar,outputTopics,runOutput,WL('Export selected output','导出所选输出','Vie valittu tulos','Gewählte Ausgabe exportieren','選択した出力を保存','Exporter la sortie choisie'));
const sharedOutput=mk('div',{class:'ns-bar','data-studio-output-shortcuts':''});sharedOutput.append(mk('strong',{text:WL('Input / output','输入 / 输出','Tulo / lähtö','Eingabe / Ausgabe','入力 / 出力','Entrée / sortie')}));hub.append(sharedOutput);
const quickOutput=learningGroup('quick-output',sharedOutput,outputTopics,runOutput,WL('Export selected output','导出所选输出','Vie valittu tulos','Gewählte Ausgabe exportieren','選択した出力を保存','Exporter la sortie choisie'));
function syncOutputAvailability(){
 syncMassDraft();cellSheet.sync();massSheet.sync();
 const loaded=dataLoaded(),valid=loaded&&!loading&&!dirty&&!pendingInput()&&!staleMassResult()&&['ready','empty'].includes(host.dataset.studioState),one=chainActive(),p=prepared[active],view=v('exportView')||'main';
 let viewScene=null,viewPoints=0;
 if(valid&&!one&&p){
  try{const d=plotViewData(p,view);viewPoints=d.prep.points.length;
   if(viewPoints)viewScene=view==='main'?scenes[active]:projectionScenes[active]?.[view]||R.build(d.prep,styleOptions(p,active,view),900,Math.max(340,Math.round(900/cap('ratio',1.7,.8,3))));
  }catch(e){viewScene=null;viewPoints=0;}
 }
 const plot=one?!!chainData?.points.length:viewPoints>0,figure=one?!!chainScene?.rendered:!!(viewScene?.rendered||viewScene?.bins?.length),hasBins=!!viewScene?.bins?.length,hasBar=one?!!chainScene?.colourBar:!!viewScene?.colourBar;
 const toggle=(id,on)=>{for(const b of content.querySelectorAll('[data-studio-action="'+id+'"]'))b.disabled=!on;};
 for(const f of ['csv','txt','xlsx']){toggle(f,valid&&!one&&plot);toggle('chain-'+f,valid&&one&&plot);toggle('full-table-'+f,loaded);}
 for(const f of ['svg','png','pdf']){toggle(f,valid&&!one&&figure);toggle('chain-'+f,valid&&one&&figure);}
 toggle('bins-csv',valid&&!one&&hasBins);for(const f of ['svg','png','csv'])toggle('bar-'+f,valid&&!one&&hasBar);for(const f of ['svg','csv'])toggle('chain-bar-'+f,valid&&one&&hasBar);
 const canOutput=id=>id.startsWith('full-')?loaded:id==='session'?valid:id==='bins'?valid&&!one&&hasBins:id==='bar'?valid&&hasBar:id==='plot-csv'?valid&&plot:valid&&figure;
 toggle('learn-apply-output',outputLearn.toggle.checked&&canOutput(outputLearn.menu.value));toggle('learn-apply-quick-output',quickOutput.toggle.checked&&canOutput(quickOutput.menu.value));
 for(const id of ['copy-current-input','copy-all-input','quick-copy-all'])toggle(id,loaded&&!pendingInput());
 for(const id of ['download-all-csv','download-all-txt','download-original-input'])toggle(id,loaded);
 toggle('download-original-txt',loaded&&(values().startsWith('example:')||values().startsWith('compare:')));toggle('save-portable-session',valid);
 control.weightEnabled.disabled=one||!loaded||!v('weight');
 const draft=!!draftPreviewTable,reading=fileReceipt.dataset.state==='loading';
 for(const f of ['csv','txt','xlsx'])toggle('save-input-'+f,draft&&!reading);
 toggle('apply-local',draft&&!loading&&!reading);
 toggle('restore-draft',!!draftOriginal&&ta.value!==draftOriginal&&!reading);
 // No-op buttons must not advertise an action without a selected recipe.
 toggle('apply-format-recipe',!!v('formatRecipe')&&!loading);
 toggle('apply-example-format',!one&&!!v('examplePreset')&&!loading);
 toggle('apply-example-preset',!!v('examplePreset')&&!loading&&!scientificBusy);
 toggle('reapply-scientific',!!v('scientificExample')&&!loading&&!scientificBusy);
 syncRecovery();
}
learningOutputSync=syncOutputAvailability;
for(const a of [outputLearn.menu,quickOutput.menu,control.exportView,control.formatRecipe])a.addEventListener('change',syncOutputAvailability);

let optionalSourcesJob=null,optionalExamplesJob=null;
function updateSourceOptions(){
 const current=values(),s=control.source;const mine=api.myDataStatus?.();
 const option=(id,label)=>mk('option',{value:id,text:localized(label)});const group=(label,items)=>mk('optgroup',{label},items.map(([id,text])=>option(id,text)));
 s.replaceChildren(option('empty',DH.empty),group(DH.evaluations,sourceList.map(x=>[x.id,x.id==='mine'?WL('Chart My Data','核图我的数据','Kartan omat tiedot','Karteneigene Daten','核図表マイデータ','Mes données de la carte')+' · '+(mine?.rows||0)+' '+DH.count:x.label])),group(DH.datasets,catalogueList.map(p=>['example:'+p.filename,p.label])),group(DH.comparisons,catalogueList.filter(p=>comparisonSpec[p.filename]).map(p=>['compare:'+p.filename,p.label+' ↔ '+(root.dataset.activeEvaluation==='2020'?'AME2020':'AME2026')])),option('local',localData?WL('My Data / Studio files','我的数据 / 工作台文件','Omat tiedot / Studio','Meine Daten / Studio','マイデータ / Studio','Mes données / Studio')+' · '+localData.source:WL('My Data / Studio files — import','我的数据 / 工作台文件 — 导入','Omat tiedot / tuo','Meine Daten / importieren','マイデータ / 取込','Mes données / importer')));
 s.value=[...s.options].some(o=>o.value===current)?current:'empty';filterList();rebuildReferenceControls();
}
function optionalCatalogue(){
 if(!optionalSourcesJob)optionalSourcesJob=Promise.resolve().then(()=>api.sources()).then(list=>{sourceList=list;updateSourceOptions();host.dataset.studioModels='ready';if(ready&&checkedReferences().some(s=>s.id.startsWith('model:')))requestRefresh();}).catch(e=>{host.dataset.studioModels='error';console.warn('Optional Studio model catalogue:',e);optionalSourcesJob=null;});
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
  optionalCatalogue();scientificCatalogue();loadGuides();
 }catch(e){ready=false;fail(e);}
}

host.addEventListener('toggle',()=>{if(host.open){if(!ready)init();else if(!(chainActive()?chainData:prepared.length)&&!loading)changeSource(false);else scheduleRender();}});
new MutationObserver(()=>{if(host.open&&!ready)init();}).observe(root,{attributes:true,attributeFilter:['data-chart-ready']});
syncWorkspaceUI();syncMassDraft();host.dataset.studioVersion='20261219-Studio-editions';host.dataset.studioMounted='true';host.dataset.studioPhase='mounted';
if(host.open)init();
}
function start(){try{mountStudio();}catch(e){const h=document.querySelector('[data-nc-studio]');if(h){h.dataset.studioState='error';h.dataset.studioPhase='mount';h.dataset.studioError=String(e?.message||e);const p=h.querySelector('[data-studio-content]');if(p)p.textContent='Nuclear Studio initialization failed: '+h.dataset.studioError;}console.error('Nuclear Studio mount:',e);}}
start();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
window.addEventListener?.('load',start,{once:true});
})();
