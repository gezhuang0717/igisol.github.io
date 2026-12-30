/* Periodic-table panel (Games page). Logic: periodic-table-core.js; data: data/periodic-table.json. Panel languages: en zh fi de ja fr. */
(() => {
  'use strict';
  const P = window.ZGPeriodicTable, SELF = (document.currentScript && document.currentScript.src) || ''; // address of this file: the physics notes lie beside it
  if (!P) return;
  // embed: only the Contaminants and Bonding tabs, inside another tool (topic-navigation.js puts them into the trap tools).
  let panels = 0;
  const start = (root, embed) => new Promise(ready => {
  const listId = 'pt-el-list' + (embed ? '-' + ++panels : '');
  const LANGS = [['en', 'English'], ['zh', '中文'], ['fi', 'Suomi'], ['de', 'Deutsch'], ['ja', '日本語'], ['fr', 'Français']];
  const UI = {
    en: {tab_table: 'Table', tab_origins: 'Origins', tab_game: 'Find the element', tab_defs: 'Definitions', tab_iso: 'Isotopes', tab_trend: 'Trends', tab_trendz: 'Trends by Z', tab_sources: 'Sources',
      language: 'Language', scheme: 'Colour by', sch_block: 'Chemical block', sch_origin: 'Origin', sch_state: 'State', sch_heat: 'Property heat map', show: 'Show in cells', none_prop: '— symbol only —', unit: 'Unit', fullnames: 'Full names', logscale: 'Log scale', search: 'Search symbol, name or Z', cell: 'Cell size',
      legend_hint: 'Click a class to highlight it', n_el: 'Elements: {n}', all_props: 'All properties', close: 'Close', missing: 'no data', pick_hint: 'Click an element', trace_el: 'Trace only', sel: 'Selected',
      find_target: 'Find', score: 'Score', rounds: 'Found', start: 'Start', stop: 'Stop', timer: 'Timer', seconds: 'Seconds', time_up: 'Time is up!', right: 'Right!', wrong: 'Not quite.', idle: 'Press Start, then click the element.',
      og_title: 'Origin highlight game', og_mode_select: 'Click them all', og_mode_which: 'Which source?', og_select: 'Click every element made (also) by', og_which: 'Which source helped make this element?', og_new: 'New round', og_found: 'Found {n} of {m}', og_done: 'All found!', og_next: 'Next', og_truth: 'Sources of {el}',
      tr_group: 'Group', tr_period: 'Period', tr_index: 'Number', tr_prop: 'Property', tr_lines: 'Lines', tr_log: 'Log y', tr_copy: 'Copy CSV', tr_copied: 'Copied', tr_x_el: 'Element', tr_x_z: 'Proton number Z', tr_gaps: 'No data for: {list}',
      iso_pick: 'Element', iso_none: 'No stable isotopes.', iso_y: 'Natural abundance (%)', iso_sum: 'Sum: {s} %',
      src_caveat: 'Origin classes are qualitative (after Johnson, OSU) and show which processes contribute, not how much. The r-process site is still debated. Ionization energy and electron affinity are in eV; kJ/mol = eV × 96.485.', src_list: 'Sources', prop_label: 'Property',
      timeline: 'Discovery timeline', known_by: 'Known by year', play: 'Play', compare: 'Compare two elements', compare_hint: 'Pick a second element: Shift+click in the table.', difference: 'Difference', bond_hint: 'Electronegativity difference suggests the bond type: <0.4 nonpolar covalent, 0.4–1.7 polar covalent, >1.7 mostly ionic (rule of thumb).', image_scale: 'Image scale', pixels: 'pixels', downloaded: 'Download started', dl_failed: 'Could not create the file',
      tab_data: 'Data table', x_axis: 'X axis', sort_hint: 'Click a column header to sort', rows_n: 'Rows: {n}', kbd_hint: 'Arrow keys move between elements; Enter selects, Shift+Enter marks a second element.', symbol: 'Symbol', name: 'Name',
      origin_about_title: 'How the elements were made', origin_about: 'Hydrogen, helium and a little lithium formed in the first minutes after the Big Bang (Big Bang nucleosynthesis). Almost everything heavier was made in stars: fusion in massive stars builds elements up to the iron group, and the explosions of massive stars (core-collapse supernovae) and of white dwarfs (type Ia supernovae) spread them into space. Asymptotic-giant-branch stars make roughly half of the elements beyond iron by the slow neutron-capture process (s-process); the other half needs the rapid neutron-capture process (r-process), which requires extreme neutron densities. It is established for neutron-star mergers, while other possible sites are still debated. Lithium, beryllium and boron are mostly destroyed in stars. Cosmic-ray spallation makes ⁶Li, beryllium and boron; most ⁷Li comes from the Big Bang and from some stars. Many elements have several sources, so the table shows sets instead of single labels. Masses of exotic nuclei measured with ion traps (for example at IGISOL/JYFLTRAP) give the neutron separation energies that fix the r-process path and the proton separation energies that fix the waiting points of the rp-process: this is the link between nuclear physics and the origin of the elements.',
      sch_country: 'Discovery country', cell_isocount: 'Stable isotopes (count)', cell_origincount: 'Number of origin sources', cell_text: 'Text in cells', localnames: 'Names in the panel language', ex_key: 'Colour key and description in saved images', ex_csv_desc: 'Description lines (#) in the CSV', ex_csv_col: 'Colour columns in the CSV',
      key_block: 'Each cell is coloured by the chemical family of the element.', key_origin: 'Each cell is coloured by the astrophysical or human source(s) of the element; striped cells have several sources and the number counts the elements of each class.',
      key_country: 'Each cell is coloured by the country credited with the discovery; the number counts the elements per country.', key_state: 'Each cell is coloured by the state of matter at room temperature and normal pressure.',
      key_heat: 'The cell colour encodes the value of the shown property from the lowest (left end of the bar) to the highest value (right end){log}; grey cells have no data.',
      key_points: 'Each point is coloured by the chemical family of the element.', save_video: 'Save timeline video', clear_sel: 'Clear selection (Esc)'},
    zh: {tab_table: '周期表', tab_origins: '起源', tab_game: '找元素', tab_defs: '定义', tab_iso: '同位素', tab_trend: '趋势', tab_trendz: '按质子数', tab_sources: '来源',
      language: '语言', scheme: '着色方式', sch_block: '化学类别', sch_origin: '起源', sch_state: '物态', sch_heat: '性质热图', show: '格内显示', none_prop: '— 仅符号 —', unit: '单位', fullnames: '显示全名', logscale: '对数刻度', search: '搜索符号、名称或 Z', cell: '格子大小',
      legend_hint: '点击类别以高亮', n_el: '{n} 个元素', all_props: '全部性质', close: '关闭', missing: '无数据', pick_hint: '点击一个元素', trace_el: '仅痕量', sel: '已选',
      find_target: '找', score: '得分', rounds: '已找到', start: '开始', stop: '停止', timer: '计时', seconds: '秒数', time_up: '时间到！', right: '答对了！', wrong: '差一点。', idle: '点击“开始”，然后点出该元素。',
      og_title: '元素起源高亮游戏', og_mode_select: '全部点出', og_mode_which: '哪个来源？', og_select: '点出所有（也）由下列过程产生的元素：', og_which: '哪个来源参与产生了这个元素？', og_new: '新一轮', og_found: '已找到 {n} / {m}', og_done: '全部找到！', og_next: '下一个', og_truth: '{el} 的来源',
      tr_group: '族', tr_period: '周期', tr_index: '编号', tr_prop: '性质', tr_lines: '连线', tr_log: 'y 取对数', tr_copy: '复制 CSV', tr_copied: '已复制', tr_x_el: '元素', tr_x_z: '质子数 Z', tr_gaps: '无数据：{list}',
      iso_pick: '元素', iso_none: '没有稳定同位素。', iso_y: '天然丰度 (%)', iso_sum: '总和：{s} %',
      src_caveat: '起源类别是定性的（依据 Johnson，OSU），只表示有哪些过程贡献，不表示贡献多少。r 过程的发生地点仍有争议。电离能和电子亲和能以 eV 为单位；kJ/mol = eV × 96.485。', src_list: '来源', prop_label: '性质',
      timeline: '发现时间线', known_by: '截至年份已知', play: '播放', compare: '比较两个元素', compare_hint: '选择第二个元素：在表中按住 Shift 点击。', difference: '差值', bond_hint: '电负性差值提示键型：<0.4 非极性共价，0.4–1.7 极性共价，>1.7 以离子键为主（经验规则）。', image_scale: '图片倍数', pixels: '像素', downloaded: '已开始下载', dl_failed: '无法生成文件',
      tab_data: '数据表', x_axis: 'X 轴', sort_hint: '点击列标题排序', rows_n: '{n} 行', kbd_hint: '方向键在元素间移动；回车选中，Shift+回车标记第二个元素。', symbol: '符号', name: '名称',
      origin_about_title: '元素是如何形成的', origin_about: '氢、氦和少量锂形成于大爆炸后的最初几分钟（大爆炸核合成）。比锂更重的元素几乎都形成于恒星：大质量恒星中的聚变合成直到铁族的元素，大质量恒星的爆炸（核坍缩超新星）和白矮星的爆炸（Ia 型超新星）把它们抛向星际空间。渐近巨星支恒星通过慢中子俘获过程（s 过程）贡献了铁以后大约一半的元素；另一半需要快中子俘获过程（r 过程），它要求极高的中子密度，已在中子星并合中得到证实，其他可能的发生地点仍有争议。锂、铍、硼在恒星中大多被破坏。⁶Li、铍和硼主要来自宇宙射线散裂；⁷Li 则大多来自大爆炸和某些恒星。许多元素有多个来源，因此周期表给出来源集合而不是单一标签。用离子阱测得的奇特核质量（例如在 IGISOL/JYFLTRAP）给出中子分离能和质子分离能：前者决定 r 过程的路径，后者决定 rp 过程的等待点——这是核物理与元素起源之间的联系。',
      sch_country: '发现国家', cell_isocount: '稳定同位素（个数）', cell_origincount: '起源来源数', cell_text: '格内文字大小', localnames: '元素名称使用面板语言', ex_key: '保存的图片中包含颜色图例和说明', ex_csv_desc: 'CSV 中包含说明行（#）', ex_csv_col: 'CSV 中包含颜色列',
      key_block: '每个格子按元素所属的化学类别着色。', key_origin: '每个格子按元素的天体物理或人工来源着色；条纹格子表示有多种来源，数字为各类别的元素个数。',
      key_country: '每个格子按发现该元素的国家着色；数字为各国发现的元素个数。', key_state: '每个格子按室温常压下的物质状态着色。',
      key_heat: '格子颜色表示所示性质的数值，从最低值（色条左端）到最高值（右端）{log}；灰色格子表示无数据。',
      key_points: '每个点按元素所属的化学类别着色。', save_video: '保存时间线视频', clear_sel: '取消选中 (Esc)'},
    fi: {tab_table: 'Taulukko', tab_origins: 'Alkuperä', tab_game: 'Etsi alkuaine', tab_defs: 'Määritelmät', tab_iso: 'Isotoopit', tab_trend: 'Trendit', tab_trendz: 'Trendit Z:n mukaan', tab_sources: 'Lähteet',
      language: 'Kieli', scheme: 'Väritys', sch_block: 'Kemiallinen lohko', sch_origin: 'Alkuperä', sch_state: 'Olomuoto', sch_heat: 'Ominaisuuden lämpökartta', show: 'Näytä ruuduissa', none_prop: '— vain symboli —', unit: 'Yksikkö', fullnames: 'Koko nimet', logscale: 'Logaritminen asteikko', search: 'Hae symbolia, nimeä tai Z:aa', cell: 'Ruudun koko',
      legend_hint: 'Napsauta luokkaa korostaaksesi', n_el: '{n} alkuainetta', all_props: 'Kaikki ominaisuudet', close: 'Sulje', missing: 'ei tietoa', pick_hint: 'Napsauta alkuainetta', trace_el: 'Vain jälkiä', sel: 'Valittu',
      find_target: 'Etsi', score: 'Pisteet', rounds: 'Löydetty', start: 'Aloita', stop: 'Lopeta', timer: 'Ajastin', seconds: 'Sekuntia', time_up: 'Aika loppui!', right: 'Oikein!', wrong: 'Ei aivan.', idle: 'Paina Aloita ja napsauta alkuainetta.',
      og_title: 'Alkuperän korostuspeli', og_mode_select: 'Napsauta kaikki', og_mode_which: 'Mikä lähde?', og_select: 'Napsauta jokainen alkuaine, jonka (myös) tämä synnytti:', og_which: 'Mikä lähde auttoi synnyttämään tämän alkuaineen?', og_new: 'Uusi kierros', og_found: 'Löydetty {n} / {m}', og_done: 'Kaikki löytyi!', og_next: 'Seuraava', og_truth: 'Lähteet ({el})',
      tr_group: 'Ryhmä', tr_period: 'Jakso', tr_index: 'Numero', tr_prop: 'Ominaisuus', tr_lines: 'Viivat', tr_log: 'Log y', tr_copy: 'Kopioi CSV', tr_copied: 'Kopioitu', tr_x_el: 'Alkuaine', tr_x_z: 'Protoniluku Z', tr_gaps: 'Ei tietoa: {list}',
      iso_pick: 'Alkuaine', iso_none: 'Ei vakaita isotooppeja.', iso_y: 'Luonnollinen runsaus (%)', iso_sum: 'Summa: {s} %',
      src_caveat: 'Alkuperäluokat ovat laadullisia (Johnsonin mukaan, OSU): ne kertovat, mitkä prosessit vaikuttavat, eivät sitä, kuinka paljon. R-prosessin paikasta kiistellään yhä. Ionisaatioenergia ja elektroniaffiniteetti ovat eV:nä; kJ/mol = eV × 96,485.', src_list: 'Lähteet', prop_label: 'Ominaisuus',
      timeline: 'Löytöaikajana', known_by: 'Tunnettu vuoteen mennessä', play: 'Toista', compare: 'Vertaa kahta alkuainetta', compare_hint: 'Valitse toinen alkuaine: Shift+napsautus taulukossa.', difference: 'Erotus', bond_hint: 'Elektronegatiivisuuden ero ennustaa sidostyypin: <0,4 pooliton kovalenttinen, 0,4–1,7 poolinen kovalenttinen, >1,7 enimmäkseen ioninen (nyrkkisääntö).', image_scale: 'Kuvan skaalaus', pixels: 'pikseliä', downloaded: 'Lataus alkoi', dl_failed: 'Tiedoston luonti epäonnistui',
      tab_data: 'Datataulukko', x_axis: 'X-akseli', sort_hint: 'Napsauta sarakeotsikkoa lajitellaksesi', rows_n: '{n} riviä', kbd_hint: 'Nuolinäppäimillä siirrytään alkuaineesta toiseen; Enter valitsee, Shift+Enter merkitsee toisen alkuaineen.', symbol: 'Symboli', name: 'Nimi',
      origin_about_title: 'Miten alkuaineet syntyivät', origin_about: 'Vety, helium ja hieman litiumia syntyi ensimmäisten minuuttien aikana alkuräjähdyksen jälkeen (alkuräjähdyksen ydinsynteesi). Lähes kaikki litiumia raskaampi syntyi tähdissä: massiivisten tähtien fuusio rakentaa alkuaineita rautaryhmään asti, ja massiivisten tähtien räjähdykset (ytimen romahtamisen supernovat) sekä valkoisten kääpiöiden räjähdykset (Ia-tyypin supernovat) levittävät ne avaruuteen. AGB-tähdet tuottavat hitaalla neutronikaappauksella (s-prosessi) noin puolet rautaa raskaammista alkuaineista; toinen puoli vaatii nopean neutronikaappauksen (r-prosessi), joka tarvitsee äärimmäisen suuren neutronitiheyden. Se on vahvistettu neutronitähtien yhdistymisissä, mutta muut mahdolliset paikat ovat yhä kiistanalaisia. Litium, beryllium ja boori tuhoutuvat pääosin tähdissä. Kosmisen säteilyn spallaatio tuottaa ⁶Li:n, berylliumin ja boorin; suurin osa ⁷Li:stä on peräisin alkuräjähdyksestä ja eräistä tähdistä. Monella alkuaineella on useita lähteitä, joten taulukko näyttää joukkoja yksittäisten luokkien sijaan. Ioniloukuilla (esim. IGISOL/JYFLTRAP) mitatut eksoottisten ytimien massat antavat neutronien erotusenergiat, jotka määräävät r-prosessin polun, ja protonien erotusenergiat, jotka määräävät rp-prosessin odotuspisteet – tämä yhdistää ydinfysiikan alkuaineiden alkuperään.',
      sch_country: 'Löytömaa', cell_isocount: 'Vakaat isotoopit (lukumäärä)', cell_origincount: 'Alkuperälähteiden lukumäärä', cell_text: 'Tekstin koko ruuduissa', localnames: 'Nimet paneelin kielellä', ex_key: 'Värien selite ja kuvaus tallennettuihin kuviin', ex_csv_desc: 'Kuvausrivit (#) CSV-tiedostoon', ex_csv_col: 'Värisarakkeet CSV-tiedostoon',
      key_block: 'Jokainen ruutu on väritetty alkuaineen kemiallisen ryhmän mukaan.', key_origin: 'Jokainen ruutu on väritetty alkuaineen astrofysikaalisen tai ihmisen tekemän alkuperän mukaan; raidalliset ruudut tarkoittavat useita lähteitä ja luku kertoo luokan alkuaineiden määrän.',
      key_country: 'Jokainen ruutu on väritetty löytömaan mukaan; luku kertoo maan löytämien alkuaineiden määrän.', key_state: 'Jokainen ruutu on väritetty alkuaineen olomuodon mukaan huoneenlämmössä ja normaalipaineessa.',
      key_heat: 'Ruudun väri kuvaa näytettävän ominaisuuden arvoa pienimmästä (palkin vasen pää) suurimpaan (oikea pää){log}; harmaat ruudut eivät sisällä tietoa.',
      key_points: 'Jokainen piste on väritetty alkuaineen kemiallisen ryhmän mukaan.', save_video: 'Tallenna aikajanavideo', clear_sel: 'Poista valinta (Esc)'},
    de: {tab_table: 'Tabelle', tab_origins: 'Herkunft', tab_game: 'Element finden', tab_defs: 'Definitionen', tab_iso: 'Isotope', tab_trend: 'Trends', tab_trendz: 'Trends nach Z', tab_sources: 'Quellen',
      language: 'Sprache', scheme: 'Färben nach', sch_block: 'Chemischer Block', sch_origin: 'Herkunft', sch_state: 'Aggregatzustand', sch_heat: 'Eigenschafts-Heatmap', show: 'In Zellen zeigen', none_prop: '— nur Symbol —', unit: 'Einheit', fullnames: 'Volle Namen', logscale: 'Logarithmische Skala', search: 'Symbol, Name oder Z suchen', cell: 'Zellgröße',
      legend_hint: 'Klasse anklicken, um sie hervorzuheben', n_el: '{n} Elemente', all_props: 'Alle Eigenschaften', close: 'Schließen', missing: 'keine Daten', pick_hint: 'Element anklicken', trace_el: 'Nur Spuren', sel: 'Ausgewählt',
      find_target: 'Gesucht', score: 'Punkte', rounds: 'Gefunden', start: 'Start', stop: 'Stopp', timer: 'Timer', seconds: 'Sekunden', time_up: 'Die Zeit ist um!', right: 'Richtig!', wrong: 'Knapp daneben.', idle: 'Start drücken und das Element anklicken.',
      og_title: 'Herkunfts-Hervorhebungsspiel', og_mode_select: 'Alle anklicken', og_mode_which: 'Welche Quelle?', og_select: 'Jedes Element anklicken, das (auch) entstand durch:', og_which: 'Welche Quelle hat dieses Element mit erzeugt?', og_new: 'Neue Runde', og_found: 'Gefunden {n} von {m}', og_done: 'Alle gefunden!', og_next: 'Weiter', og_truth: 'Quellen von {el}',
      tr_group: 'Gruppe', tr_period: 'Periode', tr_index: 'Nummer', tr_prop: 'Eigenschaft', tr_lines: 'Linien', tr_log: 'Log y', tr_copy: 'CSV kopieren', tr_copied: 'Kopiert', tr_x_el: 'Element', tr_x_z: 'Ordnungszahl Z', tr_gaps: 'Keine Daten für: {list}',
      iso_pick: 'Element', iso_none: 'Keine stabilen Isotope.', iso_y: 'Natürliche Häufigkeit (%)', iso_sum: 'Summe: {s} %',
      src_caveat: 'Die Herkunftsklassen sind qualitativ (nach Johnson, OSU): Sie zeigen, welche Prozesse beitragen, nicht wie stark. Der Ort des r-Prozesses ist weiter umstritten. Ionisierungsenergie und Elektronenaffinität sind in eV; kJ/mol = eV × 96,485.', src_list: 'Quellen', prop_label: 'Eigenschaft',
      timeline: 'Entdeckungs-Zeitleiste', known_by: 'Bekannt bis Jahr', play: 'Abspielen', compare: 'Zwei Elemente vergleichen', compare_hint: 'Zweites Element wählen: Umschalt+Klick in der Tabelle.', difference: 'Differenz', bond_hint: 'Die Elektronegativitätsdifferenz deutet auf den Bindungstyp: <0,4 unpolar kovalent, 0,4–1,7 polar kovalent, >1,7 überwiegend ionisch (Faustregel).', image_scale: 'Bildmaßstab', pixels: 'Pixel', downloaded: 'Download gestartet', dl_failed: 'Datei konnte nicht erstellt werden',
      tab_data: 'Datentabelle', x_axis: 'X-Achse', sort_hint: 'Spaltenkopf anklicken zum Sortieren', rows_n: '{n} Zeilen', kbd_hint: 'Pfeiltasten wechseln das Element; Eingabe wählt, Umschalt+Eingabe markiert ein zweites Element.', symbol: 'Symbol', name: 'Name',
      origin_about_title: 'Wie die Elemente entstanden', origin_about: 'Wasserstoff, Helium und etwas Lithium entstanden in den ersten Minuten nach dem Urknall (primordiale Nukleosynthese). Fast alles Schwerere entstand in Sternen: Die Fusion in massereichen Sternen baut Elemente bis zur Eisengruppe auf; Explosionen massereicher Sterne (Kernkollaps-Supernovae) und Weißer Zwerge (Typ-Ia-Supernovae) verteilen sie im Raum. AGB-Sterne liefern über den langsamen Neutroneneinfang (s-Prozess) etwa die Hälfte der Elemente jenseits von Eisen; die andere Hälfte erfordert den schnellen Neutroneneinfang (r-Prozess) mit extrem hohen Neutronendichten. Er ist für Neutronensternverschmelzungen belegt, weitere mögliche Orte sind noch umstritten. Lithium, Beryllium und Bor werden in Sternen überwiegend zerstört. ⁶Li, Beryllium und Bor entstehen durch Spallation durch kosmische Strahlung; das meiste ⁷Li stammt aus dem Urknall und aus einigen Sternen. Viele Elemente haben mehrere Quellen, deshalb zeigt die Tabelle Mengen statt einzelner Etiketten. Mit Ionenfallen gemessene Massen exotischer Kerne (z. B. bei IGISOL/JYFLTRAP) liefern die Neutronenseparationsenergien, die den Pfad des r-Prozesses bestimmen, und die Protonenseparationsenergien, die die Wartepunkte des rp-Prozesses bestimmen – die Verbindung zwischen Kernphysik und der Herkunft der Elemente.',
      sch_country: 'Entdeckungsland', cell_isocount: 'Stabile Isotope (Anzahl)', cell_origincount: 'Anzahl der Herkunftsquellen', cell_text: 'Textgröße in den Zellen', localnames: 'Namen in der Sprache des Panels', ex_key: 'Farblegende und Beschreibung in gespeicherten Bildern', ex_csv_desc: 'Beschreibungszeilen (#) in der CSV-Datei', ex_csv_col: 'Farbspalten in der CSV-Datei',
      key_block: 'Jede Zelle ist nach der chemischen Familie des Elements gefärbt.', key_origin: 'Jede Zelle ist nach der astrophysikalischen oder menschlichen Quelle des Elements gefärbt; gestreifte Zellen haben mehrere Quellen, die Zahl gibt die Anzahl der Elemente je Klasse an.',
      key_country: 'Jede Zelle ist nach dem Land der Entdeckung gefärbt; die Zahl gibt die Anzahl der Elemente je Land an.', key_state: 'Jede Zelle ist nach dem Aggregatzustand bei Raumtemperatur und Normaldruck gefärbt.',
      key_heat: 'Die Zellfarbe gibt den Wert der angezeigten Eigenschaft vom kleinsten (linkes Ende des Balkens) bis zum größten Wert (rechtes Ende) an{log}; graue Zellen haben keine Daten.',
      key_points: 'Jeder Punkt ist nach der chemischen Familie des Elements gefärbt.', save_video: 'Zeitleisten-Video speichern', clear_sel: 'Auswahl aufheben (Esc)'},
    ja: {tab_table: '周期表', tab_origins: '起源', tab_game: '元素探し', tab_defs: '用語', tab_iso: '同位体', tab_trend: '傾向', tab_trendz: '原子番号別', tab_sources: '出典',
      language: '言語', scheme: '色分け', sch_block: '化学ブロック', sch_origin: '起源', sch_state: '状態', sch_heat: '物性ヒートマップ', show: 'セルに表示', none_prop: '— 記号のみ —', unit: '単位', fullnames: '元素名を表示', logscale: '対数目盛', search: '記号・名前・Zで検索', cell: 'セルの大きさ',
      legend_hint: '分類をクリックして強調', n_el: '{n} 元素', all_props: 'すべての物性', close: '閉じる', missing: 'データなし', pick_hint: '元素をクリック', trace_el: '痕跡量のみ', sel: '選択中',
      find_target: '探す', score: '得点', rounds: '発見', start: '開始', stop: '停止', timer: 'タイマー', seconds: '秒', time_up: '時間切れ！', right: '正解！', wrong: 'おしい。', idle: '「開始」を押して、その元素をクリックしてください。',
      og_title: '起源ハイライトゲーム', og_mode_select: '全部クリック', og_mode_which: 'どの起源？', og_select: '次の起源で（も）作られた元素をすべてクリック：', og_which: 'この元素の生成に関わった起源はどれ？', og_new: '新しいラウンド', og_found: '{m} 個中 {n} 個発見', og_done: '全部見つけた！', og_next: '次へ', og_truth: '{el} の起源',
      tr_group: '族', tr_period: '周期', tr_index: '番号', tr_prop: '物性', tr_lines: '線', tr_log: 'y対数', tr_copy: 'CSVをコピー', tr_copied: 'コピーしました', tr_x_el: '元素', tr_x_z: '原子番号 Z', tr_gaps: 'データなし：{list}',
      iso_pick: '元素', iso_none: '安定同位体はありません。', iso_y: '天然存在比 (%)', iso_sum: '合計：{s} %',
      src_caveat: '起源の分類は定性的（Johnson、OSUに基づく）で、どの過程が寄与するかを示し、寄与の大きさは示しません。r過程の場所は今も議論中です。イオン化エネルギーと電子親和力は eV 単位で、kJ/mol = eV × 96.485 です。', src_list: '出典', prop_label: '物性',
      timeline: '発見の年表', known_by: 'この年までに発見', play: '再生', compare: '2つの元素を比較', compare_hint: '2つ目の元素: 表で Shift+クリック。', difference: '差', bond_hint: '電気陰性度の差は結合の型の目安: <0.4 無極性共有、0.4–1.7 極性共有、>1.7 主にイオン結合（経験則）。', image_scale: '画像の倍率', pixels: 'ピクセル', downloaded: 'ダウンロードを開始しました', dl_failed: 'ファイルを作成できませんでした',
      tab_data: 'データ表', x_axis: 'X軸', sort_hint: '列見出しをクリックして並べ替え', rows_n: '{n} 行', kbd_hint: '矢印キーで元素間を移動、Enter で選択、Shift+Enter で2つ目の元素を指定。', symbol: '記号', name: '名前',
      origin_about_title: '元素はどのようにできたか', origin_about: '水素・ヘリウム・少量のリチウムはビッグバン後の最初の数分間に作られました（ビッグバン元素合成）。それより重い元素のほとんどは恒星で作られます。大質量星の核融合は鉄族までの元素を作り、大質量星の爆発（重力崩壊型超新星）と白色矮星の爆発（Ia型超新星）がそれらを宇宙空間に放出します。AGB星は遅い中性子捕獲（s過程）で鉄より重い元素の約半分を作り、残りの半分には極めて高い中性子密度を必要とする速い中性子捕獲（r過程）が必要です。r過程は中性子星合体で確認されていますが、他の候補天体は今も議論されています。リチウム・ベリリウム・ホウ素は恒星内でほとんど壊されます。⁶Li・ベリリウム・ホウ素は宇宙線による破砕で作られ、⁷Li の大部分はビッグバンと一部の恒星に由来します。多くの元素が複数の起源をもつため、周期表は単一のラベルではなく起源の集合を示します。イオントラップ（例：IGISOL/JYFLTRAP）で測定した不安定核の質量からは中性子分離エネルギーと陽子分離エネルギーが得られます。前者は r過程の経路を、後者は rp過程の待機点を決めます。これが原子核物理と元素の起源をつなぐ接点です。',
      sch_country: '発見国', cell_isocount: '安定同位体（個数）', cell_origincount: '起源の数', cell_text: 'セル内の文字サイズ', localnames: '元素名をパネルの言語で表示', ex_key: '保存画像に色の凡例と説明を含める', ex_csv_desc: 'CSV に説明行（#）を含める', ex_csv_col: 'CSV に色の列を含める',
      key_block: '各セルは元素の化学的な分類で色分けされています。', key_origin: '各セルは元素の天体物理的または人工的な起源で色分けされています。縞模様のセルは複数の起源を持ち、数字は各区分の元素数です。',
      key_country: '各セルは発見した国で色分けされています。数字は国ごとの元素数です。', key_state: '各セルは室温・常圧での物質の状態で色分けされています。',
      key_heat: 'セルの色は、表示している性質の値を最小（バーの左端）から最大（右端）まで表します{log}。灰色のセルはデータがありません。',
      key_points: '各点は元素の化学的な分類で色分けされています。', save_video: '年表の動画を保存', clear_sel: '選択を解除 (Esc)'},
    fr: {tab_table: 'Tableau', tab_origins: 'Origines', tab_game: 'Trouver l’élément', tab_defs: 'Définitions', tab_iso: 'Isotopes', tab_trend: 'Tendances', tab_trendz: 'Tendances selon Z', tab_sources: 'Sources',
      language: 'Langue', scheme: 'Colorier par', sch_block: 'Bloc chimique', sch_origin: 'Origine', sch_state: 'État', sch_heat: 'Carte thermique d’une propriété', show: 'Afficher dans les cases', none_prop: '— symbole seul —', unit: 'Unité', fullnames: 'Noms complets', logscale: 'Échelle log', search: 'Chercher symbole, nom ou Z', cell: 'Taille des cases',
      legend_hint: 'Cliquez sur une classe pour la mettre en évidence', n_el: '{n} éléments', all_props: 'Toutes les propriétés', close: 'Fermer', missing: 'pas de données', pick_hint: 'Cliquez sur un élément', trace_el: 'Traces seulement', sel: 'Sélectionné',
      find_target: 'Trouvez', score: 'Score', rounds: 'Trouvés', start: 'Démarrer', stop: 'Arrêter', timer: 'Minuteur', seconds: 'Secondes', time_up: 'Temps écoulé !', right: 'Juste !', wrong: 'Presque.', idle: 'Appuyez sur Démarrer, puis cliquez sur l’élément.',
      og_title: 'Jeu de mise en évidence des origines', og_mode_select: 'Tous les cliquer', og_mode_which: 'Quelle source ?', og_select: 'Cliquez sur chaque élément formé (aussi) par :', og_which: 'Quelle source a aidé à former cet élément ?', og_new: 'Nouvelle manche', og_found: '{n} trouvé(s) sur {m}', og_done: 'Tous trouvés !', og_next: 'Suivant', og_truth: 'Sources de {el}',
      tr_group: 'Groupe', tr_period: 'Période', tr_index: 'Numéro', tr_prop: 'Propriété', tr_lines: 'Lignes', tr_log: 'Log y', tr_copy: 'Copier le CSV', tr_copied: 'Copié', tr_x_el: 'Élément', tr_x_z: 'Numéro atomique Z', tr_gaps: 'Pas de données pour : {list}',
      iso_pick: 'Élément', iso_none: 'Aucun isotope stable.', iso_y: 'Abondance naturelle (%)', iso_sum: 'Somme : {s} %',
      src_caveat: 'Les classes d’origine sont qualitatives (d’après Johnson, OSU) : elles disent quels processus contribuent, pas dans quelle proportion. Le site du processus r reste débattu. Énergie d’ionisation et affinité électronique sont en eV ; kJ/mol = eV × 96,485.', src_list: 'Sources', prop_label: 'Propriété',
      timeline: 'Chronologie des découvertes', known_by: 'Connus jusqu’en', play: 'Lecture', compare: 'Comparer deux éléments', compare_hint: 'Choisissez un second élément : Maj+clic dans le tableau.', difference: 'Différence', bond_hint: 'La différence d’électronégativité suggère le type de liaison : <0,4 covalente apolaire, 0,4–1,7 covalente polaire, >1,7 surtout ionique (règle empirique).', image_scale: 'Échelle de l’image', pixels: 'pixels', downloaded: 'Téléchargement lancé', dl_failed: 'Impossible de créer le fichier',
      tab_data: 'Tableau de données', x_axis: 'Axe X', sort_hint: 'Cliquez sur un en-tête pour trier', rows_n: '{n} lignes', kbd_hint: 'Les flèches changent d’élément ; Entrée sélectionne, Maj+Entrée marque un second élément.', symbol: 'Symbole', name: 'Nom',
      origin_about_title: 'Comment les éléments se sont formés', origin_about: 'L’hydrogène, l’hélium et un peu de lithium se sont formés pendant les premières minutes après le Big Bang (nucléosynthèse primordiale). Presque tout le reste est né dans les étoiles : la fusion dans les étoiles massives construit les éléments jusqu’au groupe du fer ; les explosions d’étoiles massives (supernovae à effondrement de cœur) et de naines blanches (supernovae de type Ia) les dispersent. Les étoiles AGB fournissent par capture lente de neutrons (processus s) environ la moitié des éléments plus lourds que le fer ; l’autre moitié exige la capture rapide de neutrons (processus r), qui nécessite des densités neutroniques extrêmes. Elle est établie pour les fusions d’étoiles à neutrons, d’autres sites possibles restent débattus. Le lithium, le béryllium et le bore sont surtout détruits dans les étoiles. La spallation par les rayons cosmiques produit ⁶Li, le béryllium et le bore ; l’essentiel de ⁷Li provient du Big Bang et de certaines étoiles. Beaucoup d’éléments ont plusieurs sources ; le tableau montre donc des ensembles et non une étiquette unique. Les masses de noyaux exotiques mesurées avec des pièges à ions (p. ex. à IGISOL/JYFLTRAP) donnent les énergies de séparation des neutrons, qui fixent le chemin du processus r, et celles des protons, qui fixent les points d’attente du processus rp : c’est le lien entre physique nucléaire et origine des éléments.',
      sch_country: 'Pays de découverte', cell_isocount: 'Isotopes stables (nombre)', cell_origincount: 'Nombre de sources d’origine', cell_text: 'Taille du texte dans les cases', localnames: 'Noms dans la langue du panneau', ex_key: 'Légende des couleurs et description dans les images enregistrées', ex_csv_desc: 'Lignes de description (#) dans le CSV', ex_csv_col: 'Colonnes de couleur dans le CSV',
      key_block: 'Chaque case est colorée selon la famille chimique de l’élément.', key_origin: 'Chaque case est colorée selon l’origine astrophysique ou humaine de l’élément ; les cases rayées ont plusieurs origines, le nombre indique les éléments de chaque classe.',
      key_country: 'Chaque case est colorée selon le pays de la découverte ; le nombre indique les éléments par pays.', key_state: 'Chaque case est colorée selon l’état de la matière à température ambiante et pression normale.',
      key_heat: 'La couleur de la case code la valeur de la propriété affichée, de la plus faible (extrémité gauche de la barre) à la plus forte (extrémité droite){log} ; les cases grises n’ont pas de données.',
      key_points: 'Chaque point est coloré selon la famille chimique de l’élément.', save_video: 'Enregistrer la vidéo de la chronologie', clear_sel: 'Désélectionner (Échap)'},
  };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).replace(/\d/g, d => SUP[d]);
  /* Element name outlines from Noto Sans CJK SC Regular
  © 2014-2021 Adobe (http://www.adobe.com/). 
 -----------------------------------------------------------
 SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
 -----------------------------------------------------------
 .
 PREAMBLE
 .
 The goals of the Open Font License (OFL) are to stimulate worldwide
 development of collaborative font projects, to support the font
 creation efforts of academic and linguistic communities, and to provide
 a free and open framework in which fonts may be shared and improved in
 partnership with others.
 .
 The OFL allows the licensed fonts to be used, studied, modified and
 redistributed freely as long as they are not sold by themselves. The
 fonts, including any derivative works, can be bundled, embedded,
 redistributed and/or sold with any software provided that any reserved
 names are not used by derivative works. The fonts and derivatives,
 however, cannot be released under any other type of license. The
 requirement for fonts to remain under this license does not apply to
 any document created using the fonts or their derivatives.
 .
 DEFINITIONS
 .
 "Font Software" refers to the set of files released by the Copyright
 Holder(s) under this license and clearly marked as such. This may
 include source files, build scripts and documentation.
 .
 "Reserved Font Name" refers to any names specified as such after the
 copyright statement(s).
 .
 "Original Version" refers to the collection of Font Software components
 as distributed by the Copyright Holder(s).
 .
 "Modified Version" refers to any derivative made by adding to,
 deleting, or substituting -- in part or in whole -- any of the
 components of the Original Version, by changing formats or by porting
 the Font Software to a new environment.
 .
 "Author" refers to any designer, engineer, programmer, technical writer
 or other person who contributed to the Font Software.
 .
 PERMISSION & CONDITIONS
 .
 Permission is hereby granted, free of charge, to any person obtaining a
 copy of the Font Software, to use, study, copy, merge, embed, modify,
 redistribute, and sell modified and unmodified copies of the Font
 Software, subject to the following conditions:
 .
 1) Neither the Font Software nor any of its individual components, in
 Original or Modified Versions, may be sold by itself.
 .
 2) Original or Modified Versions of the Font Software may be bundled,
 redistributed and/or sold with any software, provided that each copy
 contains the above copyright notice and this license. These can be
 included either as stand-alone text files, human-readable headers or
 in the appropriate machine-readable metadata fields within text or
 binary files as long as those fields can be easily viewed by the user.
 .
 3) No Modified Version of the Font Software may use the Reserved Font
 Name(s) unless explicit written permission is granted by the
 corresponding Copyright Holder. This restriction only applies to the
 primary font name as presented to the users.
 .
 4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
 Software shall not be used to promote, endorse or advertise any
 Modified Version, except to acknowledge the contribution(s) of the
 Copyright Holder(s) and the Author(s) or with their explicit written
 permission.
 .
 5) The Font Software, modified or unmodified, in part or in whole, must
 be distributed entirely under this license, and must not be distributed
 under any other license. The requirement for fonts to remain under this
 license does not apply to any document created using the Font Software.
 .
 TERMINATION
 .
 This license becomes null and void if any of the above conditions are
 not met.
 .
 DISCLAIMER
 .
 THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
 MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
 OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
 COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
 INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
 DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
 OTHER DEALINGS IN THE FONT SOFTWARE.

 */
  const hanPaths = {"氢": "M247 230V286H830V230ZM273 36C225 124 144 208 60 263C76 274 103 298 115 310C163 274 213 227 258 174H902V117H302C316 97 329 77 340 56ZM113 349V406H731C735 727 757 950 874 950C931 950 956 916 964 794C947 788 923 774 907 760C905 847 897 880 880 880C818 881 798 675 802 349ZM172 720V777H380V877H92V936H731V877H450V777H652V720ZM170 464V519H510C413 590 244 631 90 646C102 661 117 686 124 703C229 689 339 666 434 628C521 648 626 682 684 707L726 657C675 637 589 610 511 591C561 563 603 529 634 489L587 461L573 464Z", "氦": "M268 230V278H856V230ZM253 39C207 150 128 257 40 326C57 335 88 357 102 369C158 320 214 253 261 178H931V125H291C303 103 314 81 324 58ZM153 331V385H716C725 714 750 961 887 961C946 961 961 912 968 778C953 769 933 752 918 737C916 829 910 890 892 890C812 891 790 618 786 331ZM344 414C353 433 363 457 371 478H86V535H302C257 569 211 596 195 605C172 617 154 625 137 627C144 644 154 676 157 689C173 683 198 678 375 669C293 715 193 751 89 773C103 786 118 807 126 823C302 780 468 702 558 593L502 569C488 586 471 601 452 616L260 624C306 600 353 569 397 535H689V478H448C438 452 424 418 410 392ZM600 642C498 770 300 860 81 905C95 920 111 944 119 960C248 930 370 886 471 827C542 865 626 917 670 953L714 900C671 868 596 823 530 790C580 754 624 714 659 670Z", "锂": "M529 343H656V478H529ZM722 343H843V478H722ZM529 149H656V282H529ZM722 149H843V282H722ZM418 868V935H955V868H726V721H919V654H726V583H722V543H914V84H461V543H656V583H652V654H461V721H652V868ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H412V154H211C225 124 239 93 250 62ZM61 536V605H212V800C212 849 176 884 156 898C170 910 190 938 198 953C214 935 242 917 430 808C424 793 416 764 412 744L284 815V605H423V536H284V401H394V333H108V401H212V536Z", "铍": "M179 43C149 136 95 226 35 285C47 301 67 339 74 355C109 320 142 275 171 226H410V155H208C223 125 236 93 247 62ZM59 536V605H198V809C198 851 167 876 149 887C161 903 178 934 184 952C199 935 226 918 394 816C387 802 379 772 377 752L268 814V605H399V536H268V401H390V333H110V401H198V536ZM449 195V452C449 592 440 784 351 922C367 929 395 947 407 959C489 832 510 652 514 508C550 610 599 700 662 774C606 830 541 873 474 900C489 914 507 941 516 958C585 926 651 882 709 824C768 882 836 927 914 959C925 940 947 912 963 898C885 870 816 827 757 772C828 686 884 577 915 444L871 428L857 431H719V262H867C856 308 843 355 831 387L890 402C911 352 933 273 950 204L902 192L890 195H719V40H651V195ZM651 262V431H515V262ZM831 497C804 584 761 660 709 723C653 659 608 582 577 497Z", "硼": "M379 77V457C379 600 372 788 293 919C307 927 335 947 346 959C404 865 428 736 438 615H550V856C550 869 546 873 534 873C523 873 488 873 449 873C458 890 467 921 469 939C527 939 562 938 583 925C606 914 613 892 613 857V77ZM443 144H550V311H443ZM443 376H550V548H441L443 457ZM675 77V501C675 634 671 804 612 921C626 929 653 950 664 963C714 870 731 736 737 615H856V866C856 879 852 883 840 883C829 884 793 884 752 882C761 901 771 933 773 952C831 952 868 950 891 939C914 926 922 904 922 867V77ZM739 144H856V311H739ZM739 377H856V548H739V501ZM47 96V161H152C131 330 94 491 26 596C39 613 56 650 62 666C80 638 96 608 111 575V915H170V833H316V396H172C191 322 206 243 218 161H337V96ZM170 458H256V772H170Z", "碳": "M598 519C591 583 572 657 545 703L595 728C624 676 642 593 649 527ZM875 515C861 570 832 649 809 699L855 718C880 669 908 598 934 536ZM640 40V213H491V71H426V275H923V71H856V213H708V40ZM493 295 490 356H379V421H487C473 616 442 778 358 885C374 895 403 919 413 931C502 809 537 635 553 421H961V356H558L561 299ZM713 440C706 692 683 833 484 909C497 921 516 945 523 960C644 912 706 840 739 738C778 838 839 914 932 954C940 937 959 913 974 900C860 859 794 758 763 629C771 573 775 510 777 440ZM42 100V167H159C137 332 98 487 30 590C44 605 66 639 74 654C89 632 102 608 115 582V910H179V827H353V401H181C201 328 217 249 229 167H386V100ZM179 468H289V761H179Z", "氮": "M268 231V282H856V231ZM196 682C177 727 143 780 101 810L151 842C196 807 226 752 247 704ZM211 418C194 463 162 513 122 541L172 574C216 542 244 488 263 440ZM250 40C205 157 128 269 40 341C59 350 90 372 104 384C160 332 215 261 261 181H931V125H292C303 103 313 81 322 58ZM153 335V391H716C726 715 751 959 887 959C946 959 962 910 969 777C954 769 933 751 918 735C917 827 911 888 892 888C813 888 792 619 788 335ZM588 676C567 704 533 744 501 775L402 722C413 686 420 646 425 601H357C340 767 290 861 61 907C74 920 90 945 97 961C256 925 337 866 381 777C487 835 611 911 674 963L727 918C683 885 618 843 549 803C581 775 618 739 650 705ZM585 419C563 449 526 493 493 525C464 511 435 497 407 486C417 459 423 429 428 396H361C343 526 288 595 84 630C96 642 112 668 118 683C264 654 342 608 385 535C472 575 568 631 618 674L665 630C635 605 590 577 541 550C574 521 612 483 645 447Z", "氧": "M254 243V300H853V243ZM252 40C204 151 119 257 28 326C44 339 71 369 82 382C143 332 204 263 255 186H932V127H290C302 105 313 83 323 61ZM151 358V418H720C722 755 738 960 878 960C941 960 956 916 963 782C947 772 926 754 911 737C909 825 904 886 884 886C803 887 794 678 795 358ZM507 420C493 452 466 497 443 529H280L316 517C306 490 283 450 261 420L199 439C217 466 236 502 246 529H98V585H348V646H133V701H348V768H64V827H348V960H421V827H694V768H421V701H643V646H421V585H667V529H518C538 503 559 472 579 441Z", "氟": "M262 230V283H858V230ZM259 40C215 140 137 236 54 297C71 308 100 331 113 343C165 301 216 244 260 180H931V123H297C309 102 320 81 330 59ZM147 335V391H723C732 729 752 961 887 961C947 961 962 911 969 780C953 771 932 751 918 735C916 826 910 888 892 888C818 889 801 632 797 335ZM426 635V700H326L327 669V635ZM116 583C107 639 92 708 79 755H254C238 819 197 869 90 905C105 916 126 942 135 957C262 911 307 843 321 755H426V952H492V755H631C627 805 622 826 615 835C610 840 603 841 593 841C584 841 562 841 536 839C543 853 548 876 550 894C580 896 611 895 625 894C645 892 659 887 671 874C687 856 694 815 700 726C701 717 702 700 702 700H492V635H660V468H492V410H426V468H327V410H262V468H95V521H262V583ZM426 521V583H327V521ZM492 521H594V583H492ZM262 635V669L261 700H157L171 635Z", "氖": "M268 247V299H856V247ZM254 40C207 157 125 269 35 341C54 350 86 373 100 385C158 334 216 263 263 183H931V127H294C306 105 316 82 326 59ZM153 363V422H718C722 758 738 958 881 958C942 958 957 914 963 780C949 772 928 755 914 739C912 828 907 889 886 889C798 889 787 685 788 363ZM128 489V556H240C238 656 217 796 62 906C80 916 105 939 117 954C284 832 306 671 308 556H464C453 616 440 680 428 726H590C583 825 576 865 563 877C556 885 545 886 530 886C512 886 464 885 415 880C426 899 434 926 436 946C487 949 536 950 560 947C589 945 607 939 622 923C644 899 654 838 662 691C663 681 664 661 664 661H513L547 489Z", "钠": "M181 44C150 137 96 226 36 285C49 302 69 340 75 356C110 320 144 274 173 224H416V153H211C225 123 238 93 248 63ZM60 536V605H206V804C206 847 176 874 158 885C171 901 189 932 195 950V951C210 936 236 920 414 826C409 810 403 781 401 762L278 823V605H399V536H278V401H386V333H103V401H206V536ZM656 40V175L655 260H445V958H514V722C533 732 558 750 571 763C628 689 663 608 686 526C728 605 767 689 788 745L851 710C824 640 762 522 707 429C713 396 716 362 719 330H853V861C853 875 848 879 834 880C818 881 768 881 714 879C724 899 734 931 736 951C810 951 857 950 886 938C914 925 923 903 923 862V260H723L724 176V40ZM514 716V330H650C639 459 606 597 514 716Z", "镁": "M481 67C506 100 532 144 546 176H418V238H636V318H440V378H636V464H393V528H952V464H707V378H912V318H707V238H935V176H809C831 142 856 101 878 63L804 40C789 79 761 135 736 176H571L614 155C601 123 572 76 542 41ZM636 539C633 571 629 601 624 629H410V692H607C573 791 504 862 346 905C361 918 380 947 388 963C547 916 625 840 666 736C719 842 803 920 918 959C928 940 948 913 963 899C848 866 762 791 715 692H947V629H695C699 601 703 571 706 539ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H385V154H211C225 124 239 93 250 62ZM61 536V605H196V804C196 852 161 887 142 901C155 912 173 938 181 953C197 936 225 919 407 817C401 802 393 773 390 753L264 820V605H383V536H264V401H367V333H108V401H196V536Z", "铝": "M531 150H813V354H531ZM460 82V422H888V82ZM430 544V958H502V906H846V952H921V544ZM502 837V613H846V837ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H394V154H211C225 124 239 93 250 62ZM61 536V605H200V803C200 852 167 886 149 900C161 912 181 938 188 953C204 935 230 916 398 808C391 794 382 765 378 745L269 811V605H389V536H269V401H372V333H108V401H200V536Z", "硅": "M390 854V924H961V854H720V687H923V618H720V488H646V618H445V687H646V854ZM423 391V461H946V391H722V247H909V179H722V42H648V179H460V247H648V391ZM50 93V162H176C148 315 103 456 31 552C44 571 61 616 66 634C85 609 103 582 119 552V914H184V834H382V401H185C211 326 232 245 247 162H421V93ZM184 469H317V767H184Z", "磷": "M426 84C458 123 491 176 504 212L560 181C547 145 512 94 479 56ZM831 51C810 92 770 153 739 190L791 212C823 178 861 124 895 76ZM51 93V162H173C145 315 100 457 29 552C41 570 57 610 62 628C82 602 99 574 116 543V914H176V834H334V401H177C204 326 224 245 241 162H359V93ZM176 469H272V767H176ZM792 483V544H652V602H792V749H705L722 631L663 626C658 685 648 761 638 810H792V959H854V810H948V749H854V602H933V544H854V483ZM374 227V287H568C510 346 425 402 350 432C364 443 384 466 394 481C470 446 558 384 619 315V498H688V307C746 376 834 439 916 472C926 455 946 431 962 418C885 393 802 343 747 287H916V227H688V40H619V227ZM463 481C437 561 392 638 337 690C351 699 373 719 382 729C414 696 444 654 469 608H568C557 650 542 690 524 725C505 707 482 688 461 673L421 712C445 731 472 756 493 778C453 838 403 884 350 912C363 925 381 949 389 964C506 896 602 760 638 563L600 550L589 552H497C505 533 512 514 519 494Z", "硫": "M625 511V921H692V511ZM778 506V841C778 904 782 919 795 932C808 945 827 949 845 949C855 949 874 949 885 949C901 949 918 946 928 939C939 933 948 921 953 902C958 886 960 836 962 793C945 788 925 778 912 767C912 812 911 846 909 862C907 876 904 884 900 887C897 891 890 892 883 892C876 892 867 892 861 892C855 892 850 890 847 887C844 883 843 870 843 849V506ZM469 507V629C469 723 456 831 333 912C349 923 374 946 385 960C520 869 537 744 537 631V507ZM48 93V162H173C145 315 100 457 29 552C41 572 58 614 63 633C82 608 100 581 116 551V914H180V834H361V401H182C208 326 229 245 245 162H382V93ZM180 469H297V767H180ZM441 473C467 464 509 460 860 439C873 459 885 477 893 493L952 457C921 403 853 315 797 251L742 281C767 310 793 344 818 378L554 391C590 342 635 275 669 224H936V158H740C727 121 703 72 683 35L613 55C629 86 646 124 658 158H413V224H585C551 277 497 354 478 374C461 391 435 398 416 402C424 418 437 455 441 473Z", "氯": "M122 712C157 738 203 775 227 798L267 755C242 733 195 699 160 675ZM255 207V260H853V207ZM176 521V570H551L547 618H55V673H360V757C252 796 144 835 70 859L97 914C173 885 267 848 360 811V889C360 899 356 902 345 903C333 904 294 904 249 902C258 918 267 939 271 956C332 956 371 955 396 947C421 938 428 923 428 890V787C521 833 627 889 686 926L718 876C679 853 621 822 560 792C595 770 633 743 666 715L611 684C586 708 545 741 509 766L428 727V673H711V618H611C618 556 623 483 626 420L578 415L567 419H141V470H558L554 521ZM252 36C206 121 129 205 51 259C69 269 100 290 115 303C163 264 216 211 260 153H919V95H301L323 58ZM138 316V371H726C734 695 756 943 887 943C945 943 961 893 968 761C953 751 932 733 917 717C916 808 910 869 892 869C820 869 802 599 799 316Z", "氩": "M254 241V298H853V241ZM621 592C603 654 569 743 543 798L595 812C624 759 657 677 684 607ZM114 607C146 668 177 750 187 804L248 788C237 734 205 653 171 593ZM250 40C204 160 124 275 35 348C53 357 84 379 98 391C156 338 213 266 259 185H932V127H291C302 105 312 82 321 59ZM144 356V415H720C729 726 753 960 884 960C943 960 958 911 964 782C950 773 929 756 915 740C913 830 907 889 889 889C814 890 793 629 790 356ZM447 877H346V542H447ZM97 486V542H281V877H59V933H731V877H513V542H677V486Z", "钾": "M654 388V569H522V388ZM654 322H522V150H654ZM725 388H852V569H725ZM725 322V150H852V322ZM453 82V693H522V636H654V959H725V636H852V687H924V82ZM182 43C151 136 96 226 34 285C48 301 68 339 74 355C109 319 143 274 173 224H408V153H211C225 123 238 93 249 62ZM63 536V605H209V807C209 854 174 884 156 897C168 910 188 936 195 952C211 934 239 915 426 802C420 787 411 758 408 738L279 813V605H414V536H279V401H394V333H111V401H209V536Z", "钙": "M468 264V588H872C861 773 848 853 825 873C815 882 803 884 785 883C762 883 703 883 643 877C658 898 668 928 670 950C725 953 779 953 808 951C845 950 867 942 888 919C919 886 933 794 948 552C949 542 950 518 950 518H737V367H927V299H737V154H961V83H433V154H664V518H538V264ZM184 43C154 136 100 226 40 285C52 301 72 339 79 355C114 320 147 275 176 226H411V154H214C229 124 241 93 252 62ZM198 953C215 936 243 920 430 822C425 807 420 778 418 758L276 827V605H420V536H276V401H398V333H116V401H204V536H64V605H204V824C204 863 182 880 166 888C178 904 193 935 198 953Z", "钪": "M411 217V288H944V217ZM567 53C592 101 622 166 636 208L708 182C694 142 662 79 636 31ZM176 43C145 133 92 219 32 276C43 295 60 337 65 354C101 319 136 274 166 224H400V157H203C218 127 232 95 243 64ZM57 536V604H192V822C192 865 165 888 148 898C160 912 175 941 180 957C195 939 222 919 389 809C383 794 375 766 371 747L261 816V604H396V536H261V401H383V333H103V401H192V536ZM485 389V573C485 680 468 814 340 910C355 920 383 950 393 966C533 860 560 698 560 574V459H741V831C741 901 747 918 763 932C778 946 802 952 822 952C834 952 861 952 875 952C894 952 915 948 929 939C943 929 952 915 958 891C963 868 966 803 967 750C948 743 924 731 909 718C909 778 908 824 905 845C904 865 900 875 895 879C890 883 880 885 871 885C862 885 848 885 840 885C833 885 827 884 822 880C816 875 815 861 815 834V389Z", "钛": "M638 41C637 126 637 218 631 311H407V383H625C602 590 540 789 364 905C384 918 408 943 420 961C482 918 530 865 568 806C618 845 673 901 700 939L755 887C727 849 669 796 617 758L578 791C627 709 658 615 677 517C728 708 805 867 922 959C934 940 958 914 975 900C842 803 759 607 716 383H960V311H703C709 219 709 127 710 41ZM178 42C148 136 94 225 32 284C46 301 66 339 72 355C108 319 142 272 172 221H397V151H209C223 122 235 92 246 62ZM59 536V605H205V808C205 854 171 886 153 898C165 911 183 938 190 954C207 936 235 918 429 806C423 791 414 762 411 742L275 817V605H409V536H275V401H385V333H110V401H205V536Z", "钒": "M560 364C609 448 668 560 696 626L760 595C731 531 669 421 619 340ZM482 77V508C482 648 469 809 338 920C354 930 383 953 394 968C534 850 552 660 552 508V147H771V829C771 884 775 901 789 916C803 930 823 936 843 936C853 936 875 936 887 936C904 936 922 932 934 922C947 912 955 897 960 873C964 852 967 790 968 741C950 735 928 724 914 711C914 765 913 812 911 831C909 843 905 854 902 859C898 863 890 864 883 864C875 864 867 864 861 864C854 864 849 861 844 857C841 854 839 846 839 837V77ZM169 42C141 135 91 225 34 284C46 301 67 339 73 355C107 319 138 274 166 224H414V154H201C215 124 227 92 237 61ZM58 536V605H208V798C208 841 179 870 160 881C173 897 192 929 198 948C213 929 239 907 423 782C416 767 407 738 403 718L278 798V605H422V536H278V401H386V333H104V401H208V536Z", "铬": "M179 43C149 136 95 226 35 285C47 301 67 339 74 355C109 320 142 275 171 226H407V154H209C224 124 236 93 247 62ZM194 953C211 936 239 920 424 825C419 810 413 780 411 761L272 828V605H398V536H272V401H381V333H111V401H201V536H59V605H201V824C201 863 179 880 163 888C174 904 189 935 194 953ZM478 584V951H549V901H827V949H899V584ZM549 834V651H827V834ZM836 204C799 268 749 324 689 371C637 326 595 273 566 215L573 204ZM584 27C541 140 468 248 387 319C401 333 425 364 434 378C465 349 496 314 525 275C554 324 591 370 634 411C561 459 479 496 394 521C406 536 421 570 426 590C518 559 609 515 689 457C765 516 855 562 953 594C958 574 971 543 983 525C895 502 813 464 744 415C825 346 893 262 936 161L892 133L878 136H611C626 107 640 77 652 47Z", "锰": "M646 218V284H406V348H646V474C646 484 643 488 629 488C615 489 569 489 519 487C529 505 541 532 545 551C608 551 652 550 680 540C708 529 716 511 716 475V348H951V284H716V244C779 209 842 162 887 113L842 80L826 83H469V144H761C729 172 689 199 651 218ZM441 593V867H363V932H967V867H901V593ZM498 867V655H576V867ZM630 867V655H708V867ZM761 867V655H842V867ZM156 39C129 135 83 229 29 291C41 308 62 345 68 361C100 324 131 276 157 224H398V151H190C202 120 213 89 222 57ZM53 534V602H194V796C194 845 159 880 141 893C154 905 172 931 180 945C196 927 223 908 398 799C392 784 382 755 378 735L262 804V602H398V534H262V398H374V330H101V398H194V534Z", "铁": "M184 42C152 136 95 225 32 284C45 300 65 339 71 354C108 319 143 274 173 224H430V152H213C228 123 241 92 252 62ZM59 536V605H211V812C211 854 183 878 164 888C177 904 195 936 201 955C218 938 246 922 432 822C427 807 420 778 417 758L283 826V605H429V536H283V401H404V333H109V401H211V536ZM662 45V220H561C570 178 579 135 585 91L514 80C499 199 470 316 423 394C440 402 471 420 485 431C507 392 527 343 543 289H662V352C662 394 662 440 657 487H447V559H647C624 683 563 811 407 904C425 918 450 944 461 959C594 872 664 761 699 648C743 785 811 895 914 956C925 936 948 909 965 894C852 835 779 710 742 559H953V487H731C735 440 736 395 736 352V289H929V220H736V45Z", "钴": "M184 43C154 136 100 226 40 285C52 301 72 339 79 355C114 320 147 275 176 226H411V154H214C229 124 241 93 252 62ZM198 953C215 936 243 920 430 822C425 807 420 778 418 758L276 827V605H420V536H276V401H398V333H116V401H204V536H64V605H204V824C204 863 182 880 166 888C178 904 193 935 198 953ZM471 539V960H545V906H841V952H918V539H725V331H958V259H725V43H650V259H435V331H650V539ZM545 836V609H841V836Z", "镍": "M509 303H824V366H509ZM509 420H824V485H509ZM509 186H824V248H509ZM399 613V678H586C533 764 449 847 370 890C386 903 407 928 419 945C493 897 572 814 627 724V960H699V734C756 817 832 898 900 944C912 926 934 901 950 888C874 845 786 761 729 678H942V613H699V541H896V129H658C670 105 682 76 694 48L617 38C611 64 599 99 587 129H440V541H627V613ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C110 319 144 273 173 222H401V154H209C224 124 236 93 247 62ZM59 536V605H200V811C200 858 168 887 149 900C162 912 180 938 187 954C203 937 230 919 403 818C398 803 389 774 386 754L269 818V605H391V536H269V401H380V333H111V401H200V536Z", "铜": "M564 254V318H814V254ZM443 86V960H507V154H867V868C867 882 863 886 849 887C834 887 787 888 737 885C747 905 757 938 759 957C825 957 870 956 897 944C924 931 932 909 932 868V86ZM631 478H743V660H631ZM581 417V778H631V720H795V417ZM178 42C148 136 94 225 32 284C46 301 66 339 72 355C108 319 142 272 172 221H408V151H209C223 122 235 92 246 62ZM55 536V605H193V808C193 854 159 886 141 898C153 911 171 938 178 954C194 936 222 919 400 815C394 800 385 771 382 751L263 816V605H396V536H263V401H395V333H106V401H193V536Z", "锌": "M515 260C541 314 565 385 570 432L637 411C630 364 605 295 577 242ZM810 240C796 298 768 381 742 437H438V507H658V647H455V718H658V959H733V718H943V647H733V507H961V437H812C836 385 861 316 883 257ZM623 66C647 95 669 133 681 164H463V233H940V164H730L750 155C738 123 711 75 681 42ZM179 43C149 135 98 223 39 283C51 298 70 335 76 350C108 317 138 276 165 231H411V160H204C219 128 233 95 244 62ZM62 536V605H206V803C206 846 175 874 158 884C170 899 188 930 194 947C209 931 236 914 406 820C401 804 394 776 392 755L275 816V605H417V536H275V401H395V333H106V401H206V536Z", "镓": "M144 42C119 134 78 223 27 284C39 299 58 334 64 348C93 313 120 270 144 223H358V154H174C186 123 197 90 206 58ZM48 536V602H179V804C179 853 148 886 131 899C143 910 163 936 170 950C184 931 209 912 366 801C359 788 348 762 343 744L246 809V602H363V536H246V398H346V333H90V398H179V536ZM599 54C612 84 627 122 637 153H384V312H448V363H610C544 425 449 477 359 511C371 523 391 550 398 562C459 535 524 499 582 457C595 473 607 490 618 508C549 573 439 642 352 677C365 690 382 713 390 730C471 690 571 623 643 559C652 581 660 604 665 627C592 720 455 818 339 863C353 877 368 900 377 916C480 869 598 783 678 696C689 783 676 859 652 883C638 901 623 903 602 903C585 903 558 902 531 899C541 917 545 943 547 959C572 961 597 962 615 961C652 961 677 953 701 927C749 880 765 723 716 579L764 553C797 678 854 797 926 862C937 844 959 821 975 809C902 752 845 641 814 524C850 502 887 478 918 454L870 407C827 445 755 493 696 528C678 490 655 454 627 423C649 404 670 384 688 363H867V300H455V213H869V312H943V153H715C705 120 687 75 669 40Z", "锗": "M59 536V605H200V811C200 858 168 887 149 900C162 912 180 938 187 954C203 937 230 920 404 824C399 808 391 779 388 760L269 822V605H381C395 620 411 640 418 651C449 635 479 618 509 599V956H580V916H832V953H906V520H620C659 489 695 456 729 421H960V353H790C849 282 901 202 942 116L874 94C853 139 829 181 802 222V160H672V40H600V160H439V227H600V353H400V421H629C556 486 473 541 384 585V536H269V401H372V333H111V401H200V536ZM672 227H798C768 272 735 314 698 353H672ZM580 745H832V852H580ZM580 685V584H832V685ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C110 319 144 273 173 222H390V154H209C224 124 236 93 247 62Z", "砷": "M46 93V162H179C151 315 103 457 29 552C41 571 59 614 64 632C84 607 102 579 119 550V904H184V823H366V391H190C215 319 236 241 251 162H388V93ZM184 458H301V757H184ZM504 466H650V604H504ZM504 399V264H650V399ZM866 466V604H717V466ZM866 399H717V264H866ZM648 40V196H436V722H504V671H648V960H719V671H866V712H936V196H720V40Z", "硒": "M403 285V956H469V888H860V952H929V285H765V157H955V87H382V157H556V285ZM621 157H699V285H621ZM469 820V638C481 648 499 667 506 678C601 610 622 511 622 431V352H699V549C699 611 713 626 769 626C780 626 839 626 850 626H860V820ZM469 632V352H565V430C565 496 550 572 469 632ZM755 352H860V564C858 567 855 568 842 568C830 568 785 568 776 568C758 568 755 565 755 548ZM53 94V162H174C146 316 99 457 25 552C37 571 55 613 60 630C81 604 100 576 117 545V911H178V833H341V401H182C209 327 231 246 247 162H361V94ZM178 468H279V767H178Z", "溴": "M92 108C159 137 244 184 285 218L330 153C288 120 201 77 136 51ZM36 371C101 398 184 443 226 476L270 412C227 381 143 339 79 314ZM63 890 133 938C185 843 244 718 289 611L228 564C178 679 111 811 63 890ZM435 308H797V380H435ZM435 431H797V504H435ZM435 185H797V256H435ZM584 570C581 598 577 625 570 649H304V718H544C494 819 399 874 259 903C273 915 292 945 299 963C447 928 549 865 606 755C661 868 763 930 923 955C932 935 951 907 967 892C807 875 705 820 659 718H939V649H840L869 619C844 600 799 575 761 558H870V131H629C643 108 658 81 672 54L589 39C582 65 567 101 553 131H365V558H744L708 593C741 608 780 630 808 649H644C649 626 653 602 656 577Z", "氪": "M247 226V280H830V226ZM212 631H577V701H212ZM273 36C225 124 145 208 62 263C77 274 104 297 116 309C165 272 216 223 261 169H902V114H303C316 95 328 76 339 56ZM113 341V398H743C744 719 759 941 872 941C927 941 951 909 959 787C942 781 919 767 903 753C901 840 894 874 877 874C820 875 807 669 812 341ZM143 576V756H269V779C269 824 239 877 63 910C75 923 93 948 101 963C298 921 337 849 337 782V756H438V868C438 934 456 952 531 952C546 952 630 952 646 952C702 952 722 931 729 847C710 843 681 833 668 822C665 882 660 889 638 889C619 889 552 889 539 889C510 889 505 886 505 867V756H648V576H427V517H689V461H427V403H356V461H84V517H356V576Z", "铷": "M164 43C135 138 86 230 29 291C41 306 60 341 66 356C99 319 131 272 158 221H348V153H191C205 123 217 91 227 60ZM169 926C184 911 210 895 356 819C352 805 347 778 347 758L243 807V605H347V536H243V401H340V333H94V401H176V536H51V605H176V798C176 838 154 860 138 870C148 880 161 901 168 916ZM682 128V940H744V871H864V932H927V128ZM744 801V198H864V801ZM590 313C580 450 559 563 527 654C503 631 478 610 454 589C471 511 490 413 505 313ZM383 610C422 641 463 679 501 718C462 802 411 861 348 899C362 912 380 936 389 952C454 909 507 850 548 769C576 801 600 833 616 860L667 814C647 781 614 742 577 703C620 590 645 442 654 250L616 244L604 246H515C525 176 533 107 538 45L473 42C468 104 461 175 451 246H374V313H441C424 425 403 533 383 610Z", "锶": "M443 84V508H921V84ZM540 592V842C540 916 559 936 638 936C654 936 745 936 762 936C826 936 846 907 854 791C834 786 805 776 791 764C788 858 782 870 754 870C735 870 661 870 646 870C614 870 609 867 609 842V592ZM615 555C662 604 713 673 736 717L792 681C768 636 715 570 668 523ZM817 627C857 705 894 809 906 876L971 851C958 783 920 682 878 604ZM512 326H647V442H512ZM714 326H849V442H714ZM512 149H647V264H512ZM714 149H849V264H714ZM171 41C141 134 87 224 27 283C39 299 59 337 66 353C101 317 135 271 165 221H405V150H202C216 120 229 90 239 60ZM445 594C436 663 418 754 394 821L381 853L436 887C468 812 490 695 501 612ZM52 534V603H193V807C193 851 165 878 149 888C160 904 179 936 185 954C201 937 228 920 394 821C389 807 382 777 380 757L264 822V603H407V534H264V399H387V331H100V399H193V534Z", "钇": "M478 131V203H790C491 689 476 758 476 816C477 882 523 923 627 923H827C915 923 943 887 952 680C932 676 906 666 887 655C883 821 874 852 830 852H625C580 852 551 838 551 806C551 762 570 692 903 162C906 158 909 153 910 148L865 129L848 131ZM186 42C154 136 97 225 33 284C46 300 66 339 72 354C107 320 140 278 169 231H425V160H210C226 128 241 95 253 62ZM61 536V605H209V805C209 852 179 884 161 896C173 908 193 934 200 949C217 933 245 916 432 818C428 803 422 774 419 754L277 824V605H419V536H277V401H390V333H104V401H209V536Z", "锆": "M507 74C490 177 460 282 416 351C433 359 466 376 480 386C499 354 516 314 531 269H663V426H425V494H959V426H736V269H927V200H736V40H663V200H552C563 163 572 125 579 87ZM476 587V958H547V910H837V956H910V587ZM547 842V655H837V842ZM180 43C150 136 96 226 36 285C48 301 68 339 75 355C109 320 142 275 172 226H407V154H210C225 124 237 93 248 62ZM184 953C201 936 229 920 417 823C412 808 406 778 404 759L262 828V605H415V536H262V401H393V333H112V401H190V536H60V605H190V824C190 864 168 881 153 889C164 904 179 936 184 953Z", "铌": "M444 85V394C444 551 437 771 360 928C379 934 411 949 425 960C504 797 515 559 515 394V366H906V85ZM515 152H836V298H515ZM871 459C817 501 733 554 659 595V407H589V835C589 919 612 941 700 941C718 941 838 941 857 941C931 941 952 906 961 782C940 777 912 766 897 754C893 857 887 875 852 875C826 875 725 875 707 875C666 875 659 869 659 835V660C743 620 846 563 923 510ZM59 536V605H192V800C192 843 161 871 142 882C155 897 172 928 178 946C193 931 220 915 397 821C391 806 387 778 385 758L264 817V605H397V536H264V401H383V333H107V401H192V536ZM178 44C147 137 94 226 34 285C46 302 66 340 72 356C107 320 141 275 170 225H400V154H208C222 124 235 94 246 63Z", "钼": "M548 400H836V568H548ZM548 332V157H836V332ZM548 636H836V809H548ZM478 88V953H548V878H836V953H908V88ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H412V154H211C225 124 239 93 250 62ZM61 536V605H210V800C210 849 174 884 154 898C167 910 187 938 195 953C212 936 241 920 431 821C426 805 420 776 418 756L282 823V605H418V536H282V401H381V333H108V401H210V536Z", "锝": "M546 262H829V342H546ZM546 129H829V208H546ZM475 72V399H902V72ZM494 735C536 774 582 831 602 868L661 827C640 790 592 736 551 698ZM179 43C148 136 93 226 32 285C45 301 65 339 71 355C106 320 139 276 169 227H415V156H207C222 125 236 94 247 62ZM193 953C209 938 236 921 421 820C416 805 410 775 408 754L276 821V605H413V536H276V401H397V333H112V401H205V536H60V605H205V816C205 856 178 879 160 888C172 904 188 935 193 953ZM426 618V684H760V879C760 890 756 894 744 895C730 895 688 895 640 894C650 913 662 941 665 961C728 961 771 960 797 949C825 937 832 918 832 880V684H961V618H832V531H951V466H438V531H760V618Z", "钌": "M482 110V182H835C793 251 731 330 676 381V865C676 878 671 882 657 882C641 883 591 883 538 882C549 902 561 934 565 956C635 956 683 954 713 943C743 930 753 909 753 866V398C825 327 902 228 953 141L901 105L885 110ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H442V154H211C225 124 239 93 250 62ZM61 536V605H232V800C232 849 197 884 177 898C190 910 211 938 219 953C235 935 265 919 465 814C460 799 454 770 452 750L304 823V605H457V536H304V401H424V333H108V401H232V536Z", "铑": "M857 544C806 582 720 625 638 659V557C674 519 709 478 742 435H955V365H792C851 279 902 184 945 85L877 64C855 116 830 166 803 215V169H674V40H603V169H461V236H603V365H417V435H651C577 523 493 598 402 657C417 672 441 703 451 719C490 692 528 661 565 628V846C565 927 590 949 683 949C702 949 828 949 849 949C929 949 950 914 959 783C938 778 908 767 892 754C889 865 882 882 843 882C815 882 710 882 690 882C646 882 638 876 638 846V723C734 689 839 644 914 597ZM674 236H791C765 281 737 324 707 365H674ZM160 42C135 134 92 224 40 284C52 301 73 338 79 354C109 319 137 275 162 226H395V154H194C207 123 218 92 227 60ZM64 536V605H199V798C199 846 164 882 145 895C158 908 177 933 185 948C201 930 229 912 405 806C399 791 391 762 387 742L269 810V605H398V536H269V401H378V333H108V401H199V536Z", "钯": "M529 176H651V486H529ZM458 105V799C458 909 491 936 600 936C625 936 810 936 838 936C939 936 963 890 974 753C953 749 924 737 906 725C899 839 889 867 835 867C796 867 635 867 604 867C541 867 529 855 529 800V554H852V612H926V105ZM852 486H719V176H852ZM162 40C133 140 83 237 25 302C37 318 57 356 64 371C99 332 132 281 161 226H413V154H195C208 123 220 90 230 58ZM51 536V605H199V806C199 855 164 889 146 903C159 915 177 941 185 955C201 937 229 918 414 801C407 787 399 757 395 738L267 815V605H406V536H267V401H379V333H97V401H199V536Z", "银": "M829 334V456H536V334ZM829 271H536V150H829ZM460 960C479 947 510 936 717 880C714 864 713 833 713 812L536 855V522H627C675 722 766 877 920 953C931 932 952 903 969 888C891 855 828 799 780 728C835 696 901 651 951 609L903 556C864 594 801 641 749 676C724 629 704 577 689 522H898V84H463V827C463 869 442 889 426 898C437 913 454 943 460 960ZM178 43C148 136 94 226 34 285C46 301 66 339 73 355C108 320 141 275 170 226H405V154H208C223 124 235 93 246 62ZM191 953C209 936 237 920 425 822C420 807 414 778 412 758L270 827V605H414V536H270V401H392V333H110V401H198V536H58V605H198V824C198 863 176 880 160 888C172 904 187 935 191 953Z", "镉": "M510 261H829V355H510ZM445 206V410H897V206ZM392 85V150H952V85ZM173 43C143 136 89 226 29 285C41 301 61 339 68 355C103 320 136 275 165 226H372V154H203C218 124 230 93 241 62ZM172 954C188 936 214 919 381 820C376 805 369 776 366 756L251 820V605H374V536H251V401H364V333H105V401H179V536H53V605H179V825C179 864 158 881 142 889C153 905 167 936 172 954ZM766 541C748 583 716 644 689 686H507V739H634V938H698V739H831V686H746C771 649 797 605 820 564ZM522 559C551 599 584 652 599 686L649 662C635 629 600 577 571 539ZM400 466V960H465V525H869V884C869 895 866 897 855 897C845 898 813 898 777 897C785 915 794 942 796 960C849 960 885 959 907 948C930 937 936 918 936 885V466Z", "铟": "M170 41C141 134 92 224 34 283C47 299 67 337 73 353C106 318 138 273 166 223H372V154H201C215 123 228 92 238 60ZM58 536V605H192V802C192 851 154 886 135 900C148 912 167 938 175 953V954C189 938 216 922 383 830C379 814 373 785 371 765L261 822V605H388V536H261V401H360V333H108V401H192V536ZM644 189V331V357H517V421H641C634 533 605 655 507 755C521 764 543 783 553 796C622 724 660 642 680 560C722 639 761 727 779 785L832 756C808 684 750 567 695 475L700 421H825V357H702V333V189ZM418 86V960H485V906H858V951H927V86ZM485 838V153H858V838Z", "锡": "M530 292H825V384H530ZM530 143H825V234H530ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C109 319 143 274 172 224H418V155H209C223 125 236 93 247 62ZM56 536V605H208V800C208 849 170 883 151 896C163 907 182 932 189 946C204 930 231 915 408 820C403 805 398 776 395 756L272 817V605H407V536H272V401H395V333H106V401H208V536ZM464 82V446H539C498 539 432 623 357 680C373 689 399 711 409 722C452 685 494 638 531 585V591H606C559 699 482 793 395 855C408 865 431 887 440 897C533 824 618 716 670 591H744C704 730 634 846 535 920C549 929 572 950 582 960C684 876 763 748 806 591H872C858 788 842 865 822 885C814 895 805 897 792 896C778 896 746 896 710 892C719 911 726 938 728 958C765 960 800 960 821 958C846 956 863 949 879 930C908 897 925 807 942 560C943 550 944 529 944 529H567C582 502 596 474 609 446H894V82Z", "锑": "M175 43C144 136 89 226 28 285C41 301 61 339 67 355C102 320 136 275 166 225H375V154H204C219 124 231 93 242 62ZM626 454V564H483L497 454ZM437 390C430 466 419 565 408 628H594C533 729 434 823 338 871C354 885 376 909 387 927C475 877 562 791 626 694V960H697V628H881C874 739 866 783 856 795C849 803 842 805 829 805C817 805 789 804 756 801C766 820 773 849 774 871C809 872 844 872 862 869C885 867 899 861 913 845C933 821 942 755 950 594C951 584 952 564 952 564H697V454H919V203H799C824 161 851 109 874 62L801 40C784 89 753 156 724 203H587L617 190C604 149 573 88 541 43L481 67C508 108 535 162 550 203H410V267H626V390ZM697 267H850V390H697ZM187 952C201 936 227 920 388 821C383 805 375 776 373 756L268 815V605H378V536H268V401H367V333H104V401H200V536H55V605H200V814C200 855 171 878 155 888C166 904 182 934 187 952Z", "碲": "M48 93V162H175C147 315 102 457 31 552C43 572 60 614 65 633C84 608 102 581 118 551V914H181V834H354V401H184C210 326 230 245 246 162H382V93ZM181 469H290V767H181ZM498 212C515 253 532 309 537 342L600 325C595 292 577 238 558 197ZM607 53C618 77 628 106 636 132H412V197H778C767 239 746 300 728 342H394V507H462V400H877V506H947V342H793C811 305 830 257 846 215L782 197H931V132H711C703 102 690 66 675 37ZM443 526V855H509V590H631V959H700V590H829V783C829 792 826 796 816 796C805 796 775 796 737 795C746 814 755 840 757 859C808 859 844 858 867 847C890 836 895 817 895 784V526H700V428H631V526Z", "碘": "M544 734C503 801 436 870 371 915C387 926 417 948 430 961C495 910 567 832 613 755ZM725 767C787 826 860 908 893 960L956 924C921 872 845 792 784 736ZM482 484H567V656H482ZM848 484V656H760V484ZM482 420V258H567V420ZM848 420H760V258H848ZM623 484H704V656H623ZM623 420V258H704V420ZM704 41V192H623V43H558V192H419V656H369V723H960V656H913V192H770V41ZM46 93V162H163C136 315 93 456 23 552C34 571 52 614 57 633C76 608 94 579 110 548V914H173V834H339V401H173C198 326 219 245 235 162H367V93ZM173 469H277V767H173Z", "氙": "M254 258V317H853V258ZM253 40C206 157 126 271 36 341C55 352 88 375 103 388C159 338 213 270 259 194H931V133H293C306 109 318 84 328 59ZM154 382V444H715C723 734 749 954 877 954C936 954 951 905 958 781C942 771 921 754 906 737C904 823 900 880 882 880C811 880 792 638 788 382ZM118 557V892H581V943H649V556H581V824H416V484H348V824H187V557Z", "铯": "M665 388V572H536V388ZM731 388H857V572H731ZM762 206C743 247 717 291 693 322H505C532 287 558 248 581 206ZM60 536V605H205V807C205 854 171 884 152 897C165 910 184 937 192 953C208 937 236 921 425 821C419 806 413 777 411 758L277 824V605H422V536H277V401H398V343C415 355 439 375 451 387L467 369V823C467 919 499 943 607 943C631 943 811 943 836 943C933 943 955 904 966 773C946 769 917 757 900 744C894 854 885 876 833 876C795 876 640 876 610 876C548 876 536 867 536 823V637H928V322H770C803 276 837 219 862 168L815 136L801 140H616C631 110 644 79 656 48L586 29C544 144 475 258 398 333H112V401H205V536ZM180 43C150 136 96 226 36 285C48 301 68 339 75 355C110 319 143 274 173 224H426V155H210C224 125 237 93 248 62Z", "钡": "M688 772C771 832 866 909 922 961L971 906C913 855 819 782 732 722ZM644 233C642 654 641 817 355 903C369 916 390 945 398 963C704 867 714 676 716 233ZM461 87V718H529V153H836V718H906V87ZM160 42C133 140 86 235 31 299C43 316 64 353 70 369C104 330 135 281 162 226H406V154H195C207 123 218 92 227 61ZM63 536V605H205V798C205 846 170 882 152 895C163 908 183 933 191 948C207 930 234 912 411 806C405 791 397 762 393 742L275 810V605H417V536H275V401H390V333H109V401H205V536Z", "镧": "M370 251V958H434V251ZM362 92C404 133 458 191 481 227L533 187C508 150 453 96 410 57ZM549 476C562 515 575 565 581 597L615 587C610 556 595 506 582 468ZM729 469C718 502 697 554 680 587L712 598C729 567 749 522 767 482ZM545 91V156H870V877C870 892 865 896 851 897C836 898 787 898 734 896C743 913 752 941 755 957C824 957 870 956 896 946C922 935 931 916 931 877V91ZM482 403V662H597C555 722 493 781 439 812C452 823 470 843 481 857C527 826 579 774 620 719V880H681V712C726 754 769 802 792 836L834 797C807 759 755 706 704 662H824V403H683V340H828V286H683V210H621V286H475V340H621V403ZM530 452H626V613H530ZM676 452H775V613H676ZM138 43C117 134 80 224 34 285C45 299 64 332 70 347C97 312 121 268 142 221H334V154H169C181 123 191 91 199 59ZM51 536V602H164V806C164 854 134 886 117 900C129 910 147 935 155 948C169 930 193 911 348 803C341 790 331 764 326 746L228 811V602H336V536H228V398H311V333H93V398H164V536Z", "铈": "M588 57C614 92 643 138 658 175H430V244H649V377H450V813H519V445H649V958H719V445H862V725C862 734 859 737 849 738C839 739 808 739 771 737C780 757 788 786 791 806C844 806 879 806 903 793C927 781 931 761 931 726V377H719V244H958V175H711L738 164C722 127 690 73 657 33ZM171 43C142 136 92 226 36 285C47 301 66 339 72 355C105 319 137 273 165 223H391V151H201C214 122 225 92 235 62ZM57 536V605H191V808C191 850 161 878 143 889C156 905 173 935 180 953C195 936 222 920 392 824C389 809 382 778 380 758L260 821V605H388V536H260V401H375V333H106V401H191V536Z", "镨": "M408 277C442 315 477 368 492 402L542 369C527 336 489 286 456 249ZM870 248C851 286 814 343 786 377L833 403C862 370 898 322 928 276ZM175 43C146 136 94 226 35 285C47 301 66 339 72 355C106 319 138 273 167 223H388V154H202C216 124 229 93 239 62ZM58 536V605H194V811C194 854 163 881 145 892C158 907 174 936 180 953C196 937 223 921 399 826C394 810 388 781 386 762L261 826V605H388V536H261V401H363V333H106V401H194V536ZM396 433V496H960V433H777V229H928V165H791C812 136 834 100 855 67L790 41C775 77 748 128 725 165H587L621 148C608 118 578 73 549 40L494 65C518 96 544 135 558 165H414V229H562V433ZM626 229H713V433H626ZM523 759H820V846H523ZM523 702V621H820V702ZM457 561V960H523V904H820V952H888V561Z", "钕": "M177 43C146 136 93 226 33 285C46 301 66 339 72 355C107 319 141 273 170 222H406V149H209C222 120 234 91 244 62ZM59 536V605H203V807C203 850 171 877 153 889C165 904 183 935 189 953C205 937 232 919 413 821C408 805 401 776 398 757L274 821V605H412V536H274V401H385V333H103V401H203V536ZM801 342C786 487 756 600 701 689C654 655 606 622 557 591C582 519 609 432 633 342ZM468 610C534 652 600 697 661 743C602 813 522 863 413 900C427 915 447 947 453 963C568 919 654 863 717 786C788 841 851 896 898 942L955 893C904 844 835 787 758 730C820 631 855 505 873 342H955V272H652C671 196 688 120 700 51L624 45C613 115 596 193 575 272H421V342H557C528 443 497 539 468 610Z", "钷": "M696 366H827V631H696ZM632 306V692H893V306ZM935 97H467V916H955V847H538V166H935ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C110 318 144 272 174 220H417V150H211C225 121 237 92 247 62ZM59 536V605H204V815C204 858 173 883 155 893C167 909 183 940 189 957C206 941 234 925 416 830C411 815 405 785 403 765L273 829V605H416V536H273V401H394V333H107V401H204V536Z", "钐": "M813 53C748 138 624 219 515 265C534 280 554 304 567 321C683 268 805 180 883 84ZM857 317C784 414 646 504 518 554C536 569 557 596 569 614C704 554 842 459 928 348ZM895 593C810 732 644 839 457 896C475 913 495 940 505 958C702 892 870 776 966 621ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C109 320 142 275 172 225H451V154H209C224 124 236 93 247 62ZM59 536V605H218V808C218 854 183 885 164 898C176 911 197 938 204 955C221 939 250 922 455 814C449 799 444 771 443 751L292 825V605H459V536H292V401H429V333H111V401H218V536Z", "铕": "M609 42C600 92 589 140 574 185H434V255H549C511 346 459 425 393 483C410 496 438 525 448 540C475 515 499 486 522 455V959H593V739H830V874C830 887 826 890 813 891C801 891 759 891 713 890C723 909 732 939 735 959C800 959 841 958 868 946C895 934 902 914 902 874V358H582C599 326 614 291 627 255H957V185H651C664 143 675 98 684 52ZM830 575V675H593V575ZM830 511H593V424H830ZM182 43C151 136 98 226 37 285C50 301 70 339 76 355C111 320 144 275 174 225H412V154H211C226 124 238 93 249 62ZM62 534V602H208V804C208 853 168 888 149 902C161 914 181 940 188 955C205 939 233 922 417 826C412 811 406 782 404 762L276 825V601H417L416 533H276V406H390V337H109V406H208V534Z", "钆": "M563 53V799C563 903 589 933 681 933C700 933 813 933 833 933C929 933 947 868 957 681C936 676 906 662 888 646C882 820 875 864 828 864C804 864 709 864 689 864C646 864 637 854 637 800V53ZM186 42C154 136 97 225 33 284C46 300 66 339 72 354C109 318 145 271 176 220H491V152H214C229 123 242 92 253 62ZM61 536V605H240V805C240 852 206 882 186 895C200 908 220 936 227 952C245 935 277 921 500 824C496 808 491 777 491 757L313 829V605H475V536H313V401H461V333H117V401H240V536Z", "铽": "M788 84C821 121 858 174 875 209L936 179C919 145 880 95 846 57ZM455 359C509 397 573 452 602 490L654 449C623 411 559 358 504 323ZM390 534C378 597 356 687 329 740L382 763C408 707 427 616 439 552ZM708 40C709 104 710 168 712 230H372V296H715C731 664 777 957 876 957C938 957 959 906 969 736C950 728 926 713 911 697C908 821 900 887 886 887C845 887 798 639 783 296H954V230H781C779 169 778 105 779 40ZM462 493 459 818C458 889 473 910 537 911C550 911 602 911 615 911C670 912 688 881 695 757L744 739C733 682 700 589 666 518L613 535C641 601 670 686 684 744C667 738 647 729 636 719C633 831 629 847 609 847C598 847 557 847 548 847C529 847 526 843 526 819L529 495ZM151 43C126 135 83 224 31 285C44 301 64 339 71 355C101 320 129 275 154 226H349V156H185C198 125 209 93 218 61ZM158 944V943C173 927 200 912 350 831C345 816 339 786 338 767L240 816V605H349V536H240V401H327V333H89V401H171V536H49V605H171V794C171 843 137 878 118 891C130 903 150 929 158 944Z", "镝": "M179 43C149 136 95 226 35 285C47 301 67 339 74 355C109 320 142 275 171 226H376V155H208C223 125 236 93 247 62ZM182 947C196 932 223 916 386 825C381 810 375 781 373 761L265 815V605H378V536H265V401H358V333H106V401H194V536H58V605H194V809C194 849 167 873 149 881C162 897 177 929 182 947ZM613 52C625 74 635 100 642 124H399V187H568L506 203C522 237 538 284 545 314H419V960H485V377H647V467H514V522H647V609H549V858H602V817H801V609H704V522H831V467H704V377H861V875C861 888 857 891 845 892C834 892 795 893 752 891C761 909 771 938 774 957C835 957 873 956 897 945C921 933 929 913 929 877V314H800C816 280 832 237 848 197L810 187H955V124H715C708 96 694 61 678 33ZM568 187H781C770 225 751 277 734 314H552L611 297C604 267 586 221 568 187ZM602 662H747V764H602Z", "钬": "M500 239C491 341 470 450 423 517L484 552C535 479 553 359 564 253ZM871 229C849 314 806 436 771 509L830 532C867 460 911 347 946 254ZM651 49C650 504 661 768 375 904C392 917 415 942 425 959C572 887 646 781 684 637C725 789 797 897 925 956C935 937 956 909 972 895C809 831 742 673 714 457C724 340 724 204 725 49ZM180 43C150 136 96 226 36 285C48 301 68 339 75 355C110 319 143 274 173 224H422V155H210C224 125 237 93 248 62ZM60 536V605H201V807C201 854 167 884 148 897C161 910 181 937 188 953C204 936 232 919 422 813C415 798 408 769 405 749L273 819V605H418V536H273V401H394V333H112V401H201V536Z", "铒": "M186 42C153 136 95 225 31 284C43 300 64 339 70 354C107 319 142 274 173 225H410V154H213C228 124 242 93 254 62ZM66 536V605H216V803C216 850 184 881 165 894C178 906 197 933 204 948C218 931 245 913 425 798C419 783 411 753 408 732L287 804V605H420V536H287V401H394V333H112V401H216V536ZM429 765 438 837 800 790V961H874V780L959 769L958 702L874 713V169H949V98H436V169H495V758ZM568 169H800V307H568ZM568 373H800V515H568ZM568 582H800V722L568 749Z", "铥": "M186 42C154 136 97 225 33 284C46 300 66 339 72 354C108 319 142 275 173 226H409V156H212C227 125 241 94 253 62ZM456 935C483 923 523 916 853 870C870 900 884 928 895 951L955 914C921 845 849 729 791 642L735 672C762 713 791 761 818 807L541 843C590 770 639 679 678 589L652 580H947V511H717V364H921V296H717V155C788 143 855 128 908 109L855 50C760 86 586 111 439 125C448 142 458 170 460 186C519 182 583 175 646 166V296H454V364H646V511H429V580H601C563 682 504 785 485 812C465 843 449 864 432 867C440 886 452 919 456 935ZM193 946C208 929 235 912 418 801C413 786 406 756 403 735L277 806V605H406V536H277V401H391V333H106V401H205V536H60V605H205V808C205 849 177 872 160 880C172 896 188 928 193 946Z", "镱": "M530 557H825V619H530ZM530 450H825V510H530ZM446 731C429 784 399 855 366 897L420 935C455 886 484 810 502 755ZM538 735V868C538 934 557 952 636 952C651 952 747 952 763 952C824 952 843 928 850 833C831 830 804 819 791 809C788 882 783 892 755 892C735 892 658 892 643 892C611 892 605 888 605 868V735ZM815 736C853 796 894 876 911 926L968 896C950 848 908 770 870 711ZM624 52C636 72 648 97 657 119H432V179H934V119H729C720 94 704 62 687 37ZM780 184C771 213 754 255 739 287H582L612 278C605 254 590 213 578 184L512 199C523 226 536 261 543 287H401V349H958V287H812C825 261 840 231 853 203ZM607 697C649 735 698 789 722 823L770 787C745 754 696 704 654 667H895V400H462V667H649ZM175 43C146 136 93 226 34 285C46 301 65 339 71 355C106 319 139 274 168 224H379V154H204C218 124 231 93 241 62ZM177 954V950C194 933 221 916 385 820C381 806 375 777 372 758L248 826V604H370V536H248V401H346V333H105V401H187V536H57V605H187V813C187 862 158 895 141 908C153 918 171 941 177 954Z", "镥": "M397 534V589H940V534ZM466 635V960H532V932H820V958H889V635ZM532 877V810H820V877ZM532 757V690H820V757ZM708 153C694 174 679 196 664 213H514C532 193 549 173 565 153ZM565 40C526 110 455 199 360 266C374 275 394 297 404 312L442 281V490H910V213H737C761 186 784 156 802 127L761 96L747 99H604L633 52ZM508 374H643V441H508ZM709 374H841V441H709ZM508 262H643V328H508ZM709 262H841V328H709ZM177 42C146 136 91 225 29 284C41 300 60 336 66 350C102 314 136 269 166 219H368V154H201C216 124 230 92 241 61ZM58 536V602H186V804C186 853 151 887 132 901C144 913 164 938 172 953C187 935 213 917 381 813C375 798 366 769 363 749L254 813V602H370V536H254V398H344V333H102V398H186V536Z", "铪": "M59 536V605H193V811C193 858 161 887 142 900C154 912 174 938 180 954C196 937 223 920 400 822C395 806 387 777 385 758L262 822V605H391V536H262V401H369L361 407C378 419 404 445 416 460C445 439 472 416 498 391V437H815V379C843 407 871 431 900 450C913 431 937 402 954 388C851 330 748 209 691 88L700 61L628 42C584 180 493 312 372 399V333H111V401H193V536ZM804 368H521C576 309 622 240 658 165C698 239 749 311 804 368ZM449 550V963H522V909H782V960H858V550ZM522 841V618H782V841ZM172 43C141 136 88 226 28 285C40 301 60 339 66 355C102 319 136 273 166 222H396V154H202C217 124 229 93 240 62Z", "钽": "M435 855V927H962V855ZM552 435H828V640H552ZM552 164H828V365H552ZM481 95V709H902V95ZM186 42C154 137 97 229 33 289C46 306 66 344 72 359C109 323 144 276 176 224H421V154H214C229 124 243 93 254 62ZM200 949C215 934 242 918 411 826C405 810 399 781 398 760L284 817V605H416V536H284V401H395V333H108V401H212V536H60V605H212V808C212 848 184 872 166 881C178 898 194 930 200 949Z", "钨": "M432 692V757H805V692ZM835 142H671C685 115 699 84 713 54L632 40C625 68 610 109 597 142H489V582H865C859 782 850 858 833 877C825 886 816 888 798 888C780 888 731 887 679 882C692 902 700 931 702 952C753 955 804 955 830 953C861 950 880 943 897 922C924 891 932 801 940 549C941 539 941 516 941 516H565V209H818C811 314 803 356 790 369C783 377 775 378 761 378C746 378 710 378 670 374C681 392 688 419 689 439C731 441 773 441 794 440C819 437 836 431 851 415C873 390 883 328 892 172C894 162 894 142 894 142ZM181 43C150 136 95 226 33 285C47 301 67 339 73 355C108 320 141 275 171 225H429V155H209C224 125 237 93 248 62ZM60 536V605H201V814C201 853 174 872 156 880C168 896 182 926 188 945L189 951L190 950C207 935 236 918 417 822C413 807 407 778 405 758L271 824V605H424V536H271V401H410V333H110V401H201V536Z", "铼": "M842 258C825 310 791 387 765 434L817 458C844 412 877 344 906 285ZM455 285C481 340 511 412 525 458L583 430C568 385 537 314 509 261ZM428 159V229H637V479H404V548H614C557 661 454 780 358 843C370 860 388 891 396 911C483 850 574 740 637 628V958H710V632C772 731 854 828 926 884C938 866 962 841 978 828C893 769 790 654 730 548H955V479H710V229H935V159H710V43H637V159ZM160 42C132 135 83 224 27 284C39 301 60 338 66 354C98 319 129 275 156 226H383V154H192C205 123 217 92 227 61ZM54 536V605H188V798C188 846 153 882 135 895C147 908 167 933 174 948C190 930 216 912 384 804C378 789 370 760 366 741L258 807V605H386V536H258V401H358V333H103V401H188V536Z", "锇": "M779 103C817 158 857 233 872 280L930 251C915 204 873 132 834 78ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C108 320 140 277 169 229H378V160H206C222 128 236 95 247 62ZM59 536V605H191V810C191 852 170 874 155 884C168 900 187 933 193 951C209 935 236 919 408 826C403 812 397 783 395 763L261 830V605H381V536H261V401H356V333H112V401H191V536ZM863 457C846 526 822 592 792 653C781 582 773 496 767 401H959V336H764C760 246 757 150 757 49H691C693 150 695 246 700 336H573V143C610 131 645 118 675 105L622 49C567 79 471 110 388 131C396 147 406 171 410 186C441 179 473 171 506 163V336H384V401H506V589L379 629L401 697L506 661V875C506 887 503 890 492 891C481 891 447 891 409 890C418 910 427 940 428 959C485 959 520 957 542 945C565 933 573 913 573 875V638L681 601L669 536L573 568V401H703C711 534 723 650 742 741C698 808 646 863 588 899C602 911 622 934 632 950C680 916 724 872 762 820C790 907 827 957 880 959C914 960 948 921 966 775C954 769 927 752 915 739C908 826 897 877 881 876C852 875 828 828 809 748C857 667 894 573 920 471Z", "铱": "M613 62C640 108 666 171 677 209L749 186C738 148 709 88 682 43ZM523 956C541 942 571 928 764 855C757 840 749 813 745 794L606 843V469C624 446 642 422 658 397C708 618 789 816 909 923C921 904 944 878 962 865C889 807 830 711 785 598C834 555 894 495 942 444L884 397C854 439 806 494 762 538C738 468 719 393 704 317L722 280H931V212H427V280H644C586 400 493 505 389 573C403 586 426 618 435 633C470 608 504 579 536 547V816C536 863 504 890 486 902C498 914 516 942 523 956ZM166 43C138 136 90 226 35 285C46 301 64 339 70 355C101 320 132 275 158 226H385V154H194C207 124 218 93 228 62ZM57 536V605H194V799C194 848 158 883 141 896C153 908 172 934 179 948C195 931 223 914 411 806C406 791 401 761 399 741L262 816V605H382V536H262V401H370V333H103V401H194V536Z", "铂": "M637 38C628 88 612 157 596 211H460V960H533V898H841V953H917V211H668C683 162 699 103 713 50ZM533 827V583H841V827ZM533 516V281H841V516ZM160 42C134 143 88 241 33 307C45 324 65 361 72 377C105 338 135 288 161 234H422V163H192C206 129 217 95 227 60ZM63 544V613H214V799C214 848 179 883 161 896C173 908 193 934 200 948C217 930 244 912 421 806C414 791 406 762 403 742L283 811V613H423V544H283V410H394V342H110V410H214V544Z", "金": "M198 662C236 719 275 798 291 846L356 818C340 769 299 693 260 638ZM733 637C708 693 663 773 628 823L685 847C721 801 767 728 804 665ZM499 31C404 180 219 297 30 358C50 376 70 405 82 427C136 407 190 383 241 354V410H458V546H113V615H458V862H68V931H934V862H537V615H888V546H537V410H758V347C812 378 867 404 919 423C931 403 954 374 972 358C820 310 642 206 544 98L569 62ZM746 340H266C354 288 435 224 501 151C568 220 655 287 746 340Z", "汞": "M858 438C803 491 712 561 636 609C594 551 561 485 537 415V375H940V303H538V171H881V101H132V171H461V303H61V375H462V869C462 885 457 889 440 890C423 891 362 891 298 889C309 910 320 941 323 961C406 961 461 960 493 949C526 937 537 916 537 871V579C621 737 745 855 914 914C926 893 949 861 967 845C848 809 751 744 675 658C754 612 850 545 924 486ZM71 494V562H312C260 698 157 794 35 846C51 859 73 892 82 911C228 843 352 712 406 511L360 491L346 494Z", "铊": "M178 42C148 136 94 225 32 284C46 301 66 339 72 355C108 319 142 272 172 221H397V151H209C223 122 235 92 246 62ZM59 536V605H205V808C205 854 171 886 153 898C165 911 183 938 190 954C208 937 236 921 434 817C429 802 423 773 421 753L275 825V605H409V536H275V401H385V333H110V401H205V536ZM628 58C653 100 682 157 695 194L768 165C754 131 724 76 697 35ZM428 194V392H497V261H879V392H950V194ZM853 444C785 488 679 541 588 580V359H514V838C514 933 543 958 645 958C667 958 817 958 840 958C935 958 958 914 968 761C947 756 916 743 898 730C892 862 885 888 836 888C803 888 676 888 651 888C598 888 588 879 588 838V649C688 612 816 553 909 498Z", "铅": "M479 528V962H550V901H816V958H889V528ZM550 834V593H816V834ZM521 90V206C521 289 505 394 403 471C418 480 444 505 455 519C566 433 589 306 589 207V158H770V374C770 444 783 472 846 472C859 472 899 472 912 472C928 472 948 471 960 467C957 451 955 427 954 410C942 413 922 414 911 414C900 414 865 414 855 414C842 414 839 405 839 376V90ZM181 42C149 136 92 225 29 284C42 300 62 339 68 354C105 318 140 273 171 222H421V153H209C224 123 238 93 249 62ZM56 536V605H209V807C209 855 174 890 154 904C166 916 186 943 194 958C211 941 238 925 424 828C419 813 413 784 411 765L280 830V605H411V536H280V401H393V333H102V401H209V536Z", "铋": "M461 372C453 467 435 590 404 665L464 686C494 610 510 481 519 386ZM533 89C601 132 685 197 725 240L772 185C731 142 644 81 578 40ZM840 92C792 274 729 439 645 580V254H572V689C512 768 443 838 364 895C381 907 412 932 425 946C478 904 527 857 572 805V828C572 918 595 942 680 942C697 942 798 942 816 942C892 942 912 899 920 756C900 752 871 740 855 726C851 851 846 876 810 876C788 876 706 876 689 876C651 876 645 869 645 828V711C710 618 765 514 813 398C852 486 886 599 895 672L964 651C952 574 915 457 871 369L818 385C853 297 884 204 911 105ZM160 42C135 134 92 224 40 284C52 301 73 338 79 354C109 319 137 275 162 226H406V154H194C207 123 218 92 227 60ZM63 536V605H205V798C205 846 169 882 151 895C163 908 183 933 191 948C206 930 232 912 402 802C396 789 386 760 382 741L275 806V605H405V536H275V401H381V333H106V401H205V536Z", "钋": "M578 47V959H659V404C741 475 842 564 892 621L952 565C896 506 781 410 697 342L659 374V47ZM193 42C161 136 104 225 41 284C54 301 75 341 81 358C117 323 151 280 181 231H473V160H221C237 128 251 96 263 63ZM234 948C250 930 280 912 495 792C489 776 481 746 479 726L315 813V608H483V536H315V403H456V333H118V403H241V536H68V608H241V799C241 845 210 876 192 887C205 901 226 931 234 948Z", "砹": "M41 93V162H175C148 315 103 457 31 552C43 572 61 614 65 633C85 608 103 580 119 550V914H182V834H367V401H184C210 326 231 245 247 162H369V93ZM182 469H303V767H182ZM379 165V233H507V351H578V233H739V349H809V233H953V165H809V54H739V165H578V54H507V165ZM802 369C768 487 718 586 651 669C584 583 532 481 497 371L432 391C473 516 530 629 603 722C531 795 443 852 338 894C352 909 375 941 384 956C488 910 576 851 650 777C722 854 808 916 908 957C919 938 942 911 959 896C858 859 771 800 699 723C775 631 833 520 874 384Z", "氡": "M261 767C353 781 468 813 532 840L561 789C496 764 381 734 291 721ZM159 879C307 896 492 934 595 965L628 911C523 882 338 845 194 829ZM247 239V296H830V239ZM113 358V414H315C255 477 163 534 74 570C89 580 113 603 124 615C152 601 181 585 210 568C242 593 282 616 326 637C235 665 136 685 46 695C57 710 71 737 78 754C184 738 301 710 407 669C496 700 597 722 694 734C703 717 720 692 734 678C650 670 563 656 484 635C559 599 623 555 668 503L626 474L615 477H333C353 459 371 440 387 421L368 414H727C734 727 771 956 879 956C934 956 959 921 968 796C949 789 924 776 909 762C906 845 899 885 884 886C833 886 798 669 800 358ZM256 537 265 531H554C513 561 460 588 402 610C343 590 293 566 256 537ZM271 33C222 124 138 211 53 268C69 279 96 303 109 317C157 281 207 234 251 181H899V119H299C314 98 328 76 340 54Z", "钫": "M621 53C639 102 660 166 669 205L746 182C736 146 712 83 694 36ZM169 42C141 135 91 225 34 284C46 301 67 339 73 355C107 319 138 274 166 224H390V154H201C215 124 227 92 237 61ZM58 536V605H196V798C196 841 166 870 148 881C161 897 179 929 186 948C201 929 227 908 412 784C405 769 396 740 392 720L266 800V605H399V536H266V401H362V333H104V401H196V536ZM423 214V286H570C564 531 547 778 379 910C398 923 422 946 434 963C559 860 609 702 631 526H827C818 762 808 851 788 873C779 883 769 885 753 885C734 885 687 885 636 880C649 900 657 931 658 953C708 955 757 955 784 952C815 950 834 943 851 921C880 886 891 781 902 491C902 480 902 456 902 456H638C643 400 645 343 647 286H950V214Z", "镭": "M474 343V396H609V343ZM449 456V509H612V456ZM743 343V396H880V343ZM742 455V509H907V455ZM411 219V370H473V278H645V543H711V278H882V370H947V219H711V151H919V90H439V151H645V219ZM646 774V864H512V774ZM710 774H845V864H710ZM646 719H512V634H646ZM710 719V634H845V719ZM446 576V960H512V921H845V957H914V576ZM177 42C146 136 91 225 29 284C41 300 60 336 66 350C101 315 134 271 164 222H374V153H202C217 123 230 92 241 61ZM55 536V605H192V804C192 853 157 887 138 901C150 913 170 938 177 953C192 935 219 917 387 813C381 798 372 769 368 749L260 812V605H382V536H260V401H353V333H102V401H192V536Z", "锕": "M41 536V605H152V805C152 848 122 875 105 885C118 901 135 929 141 946V948C155 930 180 910 330 806C324 792 315 764 311 745L217 806V605H313V536H217V398H295V333H82C104 300 125 262 144 222H321V156H171C183 123 194 90 203 56L140 39C116 136 75 232 24 296C35 312 55 346 61 361L70 349V398H152V536ZM349 77V959H410V143H497C482 217 462 304 439 394C494 489 515 550 515 608C515 641 511 677 498 687C492 692 483 695 473 695C462 695 445 695 428 693C439 711 444 737 444 754C463 755 484 755 498 752C515 751 530 745 541 735C566 714 576 664 576 609C576 548 552 481 498 387C526 283 552 182 572 98L526 75L517 77ZM586 87V158H849V860C849 875 844 880 829 880C813 881 764 882 708 879C718 899 730 932 732 952C801 952 847 950 875 938C903 926 911 902 911 861V158H961V87ZM654 625V340H734V625ZM602 272V762H654V693H788V272Z", "钍": "M178 42C148 136 94 225 32 284C46 301 66 339 72 355C108 319 142 272 172 221H411V151H209C223 122 235 92 246 62ZM55 536V605H197V808C197 854 163 886 146 898C158 911 176 938 183 954C199 935 228 917 422 800C416 785 407 756 403 736L267 814V605H405V536H267V401H398V333H106V401H197V536ZM646 51V355H444V429H646V843H409V917H959V843H722V429H941V355H722V51Z", "镤": "M418 90C446 127 475 179 485 213L543 187C532 152 502 103 474 66ZM862 62C847 100 815 159 790 195L841 218C867 184 898 134 927 88ZM176 43C146 136 93 226 33 285C45 301 65 338 71 353C106 318 138 274 167 225H390V156H203C218 125 231 94 242 62ZM57 536V605H193V809C193 852 162 879 144 890C156 905 173 935 179 953C195 936 222 920 394 829C388 813 382 784 380 764L262 823V605H388V536H262V401H363V333H108V401H193V536ZM399 650V708H615C590 781 521 854 342 905C358 919 379 945 389 960C560 905 640 828 676 749C728 851 812 923 929 958C939 938 961 910 977 894C860 867 775 800 729 708H953V650H702L704 607V580H913V523H704V455H936V397H795C810 370 826 337 841 305L795 290H952V230H763V40H703V230H632V40H572V230H392V290H556L504 307C520 334 536 369 545 397H419V455H630V523H434V580H630V606C630 620 630 635 628 650ZM563 290H774C763 321 743 365 727 397H605L611 395C605 366 585 323 563 290Z", "铀": "M654 600V814H513V600ZM654 531H513V324H654ZM724 600H861V814H724ZM724 531V324H861V531ZM447 253V948H513V885H861V936H930V253H724V53H654V253ZM178 43C148 136 96 226 37 285C49 301 69 340 75 357C110 321 143 275 171 225H410V156H207C222 126 234 94 245 63ZM59 536V605H202V800C202 844 172 875 155 886C167 900 184 928 192 945V948L193 947C208 932 236 916 410 823C406 808 400 779 398 759L273 821V605H403V536H273V401H388V333H110V401H202V536Z", "镎": "M494 363H801V422H494ZM432 313V472H866V313ZM633 23C578 113 465 198 339 253C354 264 377 287 386 301C433 279 479 253 520 225V266H784V223C833 255 884 282 928 301C939 283 960 258 976 245C877 210 751 139 681 71L698 45ZM769 213H536C577 184 613 151 644 116C680 149 723 183 769 213ZM862 490C756 512 563 526 409 531C416 545 422 566 425 580C486 579 554 577 621 572V634H399V689H621V754H383V810H621V885C621 896 618 899 606 899C594 900 556 900 514 899C523 916 533 940 537 957C595 957 634 956 658 947C684 937 691 921 691 886V810H956V754H691V689H919V634H691V567C768 560 841 551 896 538ZM177 43C147 136 94 226 35 285C47 301 67 339 73 355C108 318 142 271 172 219H374V149H208C221 120 233 91 243 62ZM59 536V605H189V808C189 851 158 878 141 890C154 905 171 935 178 953C192 937 218 921 377 830C373 814 367 786 364 767L258 824V605H377V536H258V401H355V333H110V401H189V536Z", "钚": "M186 42C154 136 97 225 33 284C46 300 66 339 72 354C107 320 140 278 170 231H406V160H211C227 128 242 95 254 62ZM200 948C215 931 243 915 432 808C426 794 419 765 416 745L281 816V605H416V536H281V401H390V333H111V401H208V536H61V605H208V799C208 845 176 876 158 887C171 901 193 931 200 948ZM446 104V177H684C628 353 538 513 424 614C441 628 470 656 482 671C542 612 596 537 644 452V957H719V380C785 465 860 580 893 652L953 604C919 534 839 422 774 339L719 378V296C735 257 749 218 762 177H934V104Z", "镅": "M534 426V960H602V916H854V960H925V426ZM602 856V768H854V856ZM602 712V627H854V712ZM602 571V486H854V571ZM423 77V463C423 605 417 792 343 921C360 928 390 946 403 958C481 820 492 613 492 463V340H934V77ZM492 142H641V275H492ZM709 142H863V275H709ZM177 42C146 136 91 225 29 284C40 300 60 335 66 350C101 315 134 271 164 222H374V153H202C217 123 230 92 241 61ZM55 536V605H188V804C188 853 153 887 134 901C146 913 166 938 173 953C188 935 214 916 381 808C374 794 364 765 360 745L256 808V605H378V536H256V401H351V333H102V401H188V536Z", "锔": "M61 536V605H195V805C195 854 160 888 141 901C154 913 173 938 180 953C195 934 221 917 381 813C366 852 347 889 323 922C340 929 370 949 383 961C477 831 498 640 501 488H869C863 764 856 864 839 886C831 897 821 899 806 899C789 899 746 899 698 894C709 912 716 940 717 959C765 961 811 961 837 959C866 956 885 949 901 927C927 893 934 783 940 456C940 447 940 423 940 423H501V337H913V81H431V442C431 549 426 681 386 797C381 781 375 758 372 742L262 810V605H382V536H262V401H358V333H108V401H195V536ZM501 146H839V272H501ZM540 558V845H598V800H792V558ZM598 616H735V742H598ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H377V154H211C225 124 239 93 250 62Z", "锫": "M470 249C496 305 523 380 533 429L598 406C589 359 561 285 533 229ZM389 434V501H959V434H801C830 382 863 311 889 251L814 231C795 292 759 377 728 434ZM608 48C624 81 639 122 650 157H419V224H932V157H727C715 120 695 71 677 33ZM164 43C136 135 89 225 33 285C46 301 65 339 72 355C104 320 135 275 161 225H382V154H195C209 124 220 93 230 62ZM59 536V605H184V811C184 853 153 878 135 889C147 905 164 935 170 953C185 937 212 922 381 830C376 815 370 786 368 766L254 823V605H380V536H254V401H354V333H92V401H184V536ZM455 594V958H528V913H818V955H893V594ZM528 845V658H818V845Z", "锎": "M403 71C440 119 485 184 507 223L563 187C541 149 493 86 456 40ZM400 228V960H464V228ZM575 81V143H869V878C869 889 865 893 853 893C843 894 807 894 769 892C778 910 787 939 789 955C843 955 881 954 903 943C926 932 933 913 933 877V81ZM716 315V506H637V315ZM508 506V568H582C578 650 561 766 509 844C523 853 543 869 552 880C612 791 631 654 636 568H716V880H772V568H846V506H772V315H824V253H527V315H583V506ZM171 42C140 135 87 224 27 284C39 299 58 336 64 351C97 317 129 275 157 228H365V159H195C210 127 224 93 236 60ZM49 536V604H179V811C179 852 159 874 144 884C157 899 175 932 181 950C196 935 221 920 373 837C368 823 362 794 360 774L248 829V604H365V536H248V399H342V331H102V399H179V536Z", "锿": "M515 353H813V477H515ZM600 51C612 81 624 119 633 151H403V219H941V151H715C704 117 688 72 674 36ZM486 968C502 954 530 941 711 864C707 849 704 820 704 801L564 856V650C595 622 624 592 649 561C699 734 789 870 925 939C935 919 955 891 970 877C904 848 848 800 803 740C851 707 912 660 959 617L904 571C871 607 817 654 770 690C744 645 722 594 707 540H888V291H445V540H581C522 608 433 665 349 702C360 718 378 756 384 771C422 752 461 728 499 701V836C499 874 474 893 457 900C469 918 481 950 486 968ZM159 42C132 135 86 224 31 284C44 300 64 338 71 354C104 317 134 271 161 220H369V154H192C205 123 216 92 226 61ZM58 536V605H185V798C185 841 156 870 137 881C150 897 169 929 175 948C189 932 216 914 383 821C377 806 370 777 368 756L255 814V605H373V536H255V401H344V333H102V401H185V536Z", "镄": "M636 627V710C636 770 615 857 387 910C402 922 421 946 430 960C673 894 703 791 703 711V627ZM699 844C773 878 870 929 919 963L954 912C904 880 806 831 733 799ZM566 286C565 310 562 333 554 354H471L484 286ZM627 286H713V354H619C624 332 627 310 627 286ZM431 232C424 289 412 359 400 407H525C499 439 458 467 393 489C407 501 428 524 438 538L453 532V811H519V589H827V810H896V531H456C534 498 578 456 601 407H713V505H774V407H889C887 430 884 441 880 446C877 451 871 452 864 452C857 452 841 452 820 449C827 462 832 480 832 492C853 493 876 493 888 492C907 492 919 487 929 477C941 463 945 435 948 376C949 368 949 354 949 354H774V286H917V126H774V45H713V126H628V45H567V126H420V179H567V232ZM628 179H713V232H628ZM774 179H861V232H774ZM163 43C137 135 91 224 38 285C51 300 70 336 76 352C108 316 137 271 163 221H378V153H195C207 123 219 92 228 61ZM59 536V605H196V806C196 849 164 879 146 891C159 906 176 936 182 954C197 936 223 917 400 806C395 792 387 765 383 747L263 816V605H387V536H263V401H354V333H106V401H196V536Z", "钔": "M451 75C492 133 539 213 559 261L618 225C596 178 547 99 506 43ZM441 242V960H515V242ZM632 77V146H854V861C854 877 848 882 832 883C815 884 760 885 703 882C712 902 724 934 727 954C805 954 857 953 887 941C917 928 928 906 928 860V77ZM160 42C135 134 92 224 40 284C52 301 73 338 79 354C109 319 137 275 162 226H392V154H194C207 123 218 92 227 60ZM63 536V605H199V799C199 848 164 883 146 896C159 908 177 934 185 948C201 930 229 912 405 806C399 791 391 762 387 742L267 811V605H397V536H267V401H368V333H109V401H199V536Z", "锘": "M769 40V140H595V40H526V140H420V206H526V306H595V206H769V306H839V206H954V140H839V40ZM620 287C612 326 603 363 592 399H412V468H567C525 573 464 659 382 719C398 732 424 759 434 774C463 750 490 723 514 693V960H580V916H846V957H915V606H575C600 564 622 518 641 468H963V399H664C673 367 682 334 689 299ZM580 850V673H846V850ZM179 43C149 136 95 226 35 285C47 301 67 339 74 355C110 319 144 273 173 222H387V154H209C224 124 236 93 247 62ZM59 536V605H193V811C193 858 161 887 142 900C154 912 174 938 180 954C196 937 224 919 403 820C398 804 391 775 388 756L262 822V605H386V536H262V401H368V333H111V401H193V536Z", "铹": "M405 347V508H468V413H876V508H942V347ZM388 143V211H529V302H597V211H761V302H830V211H958V143H830V41H761V143H597V41H529V143ZM619 469C616 502 613 535 608 567H427V631H595C565 748 503 847 359 903C374 915 394 940 402 956C564 886 632 771 664 631H830C813 791 796 858 774 877C765 887 756 888 739 888C723 888 683 888 640 883C651 902 658 929 659 950C704 952 746 952 769 950C796 948 814 942 831 923C862 892 882 809 903 599C904 589 905 567 905 567H676C681 535 685 503 688 469ZM151 42C125 135 82 226 30 287C43 303 62 340 69 356C100 320 128 276 153 226H358V154H185C198 123 209 91 218 60ZM54 536V605H178V792C178 840 141 877 121 891C134 904 156 932 164 948C180 929 208 910 397 790C391 775 382 745 379 726L248 806V605H373V536H248V401H354V333H91V401H178V536Z", "𬬻": "M451 301V527C451 648 440 810 339 925C356 932 388 951 401 964C485 867 513 728 521 609H840V660H914V301H705V195H933V132H705V45H633V301ZM840 538H523V528V373H840ZM179 42C148 136 93 225 32 284C44 301 64 338 70 354C105 319 139 274 168 225H391V154H207C222 124 235 93 246 62ZM182 954C196 939 222 923 387 833C382 818 377 788 375 768L264 823V605H392V536H264V400H374V332H100V400H194V536H58V605H194V816C194 857 166 879 149 889C161 904 176 936 182 954Z", "𬭊": "M438 40V234H333V306H429C408 439 365 601 318 683C329 700 346 731 354 751C385 690 415 593 438 491V959H501V446C524 495 548 550 559 580L605 527C590 498 527 384 501 342V306H600V234H501V40ZM729 45V357H601V429H729V844H559V917H960V844H796V429H931V357H796V45ZM152 43C126 137 82 228 30 290C42 305 61 341 68 355C99 319 127 273 152 223H331V154H183C195 123 206 91 215 60ZM53 537V605H169V816C169 862 137 891 119 902C130 914 148 937 154 951C168 935 191 919 334 831C329 818 321 792 318 775L230 825V605H332V537H230V401H316V333H90V401H169V537Z", "𬭳": "M521 388H820V466H521ZM151 42C125 134 82 224 30 284C43 301 63 338 69 354C99 319 128 275 153 226H374V154H185C198 123 209 92 218 60ZM54 536V605H178V794C178 841 141 878 122 891C135 905 156 933 164 948C180 930 208 911 392 794C384 779 377 749 373 730L246 807V605H376V536H246V401H356V333H99V401H178V536ZM447 727V960H513V930H836V957H904V727ZM513 876V781H836V876ZM630 39V112H393V169H630V233H428V288H914V233H701V169H949V112H701V39ZM455 336V517H556L509 532C524 557 540 590 548 615H382V673H959V615H788L839 530L785 517H889V336ZM577 615 611 603C603 580 585 545 567 517H767C758 544 741 582 727 609L749 615Z", "𬭛": "M354 96C393 136 440 192 462 227L514 189C490 156 442 102 403 64ZM334 371C377 409 431 463 458 495L507 455C480 423 425 372 382 337ZM313 910 372 940C407 852 448 730 478 629L425 599C393 708 347 834 313 910ZM700 239V427H595V418V239ZM530 175V417C530 565 521 774 430 923C446 929 475 944 488 955C568 822 589 637 594 489H604C628 594 662 688 710 766C660 827 603 875 542 906C557 919 575 944 584 959C644 925 699 879 748 822C793 880 848 925 914 956C924 938 944 913 960 900C891 872 835 826 789 768C849 680 895 571 921 439L879 424L867 427H764V239H869C856 276 842 312 830 339L881 365C904 320 930 250 952 188L907 171L898 175H764V42H700V175ZM844 489C823 572 790 646 750 709C712 645 684 570 664 489ZM129 40C109 132 75 221 29 283C42 298 61 334 67 349C95 313 120 267 141 217H338V153H166C177 121 186 89 194 57ZM48 536V605H165V809C165 851 133 881 115 892C127 907 145 936 151 954C164 936 187 914 347 796C340 784 330 758 325 739L230 805V605H336V536H230V399H311V333H85V399H165V536Z", "𬭶": "M514 208C533 255 551 316 557 356L602 342C596 301 578 242 556 195ZM550 783C566 837 578 908 580 954L639 944C637 899 623 829 606 775ZM673 782C700 834 726 904 736 950L793 933C782 888 756 820 728 769ZM801 772C844 829 893 908 914 959L972 931C951 881 902 804 856 747ZM449 758C431 812 400 885 364 927L421 961C457 914 487 839 506 784ZM774 191C764 235 742 302 725 343L766 358C784 321 807 260 829 210ZM482 154H635V389H482ZM693 154H849V389H693ZM380 669V733H949V669H700V580H909V518H700V447H917V96H417V447H628V518H419V580H628V669ZM179 43C148 136 95 226 35 285C47 300 66 336 72 351C107 315 140 270 169 221H368V153H205C219 123 232 92 243 61ZM59 536V605H191V804C191 847 159 877 140 889C153 905 172 935 178 954C192 937 217 919 386 815C381 801 375 774 371 756L260 818V605H380V536H260V401H351V333H110V401H191V536Z", "鿏": "M642 40V119H420V183H642V262H455V324H642V409H411V473H580C543 552 473 638 368 698C386 709 411 732 424 749C465 722 501 693 533 661C560 711 593 755 631 794C553 843 463 878 372 898C387 914 404 942 412 960C507 934 602 896 684 841C750 892 827 930 917 954C928 933 949 902 966 887C882 869 808 838 746 796C819 736 878 662 915 570L866 546L854 549H622C638 524 651 498 663 473H957V409H714V324H911V262H714V183H944V119H714V40ZM690 752C646 711 610 664 584 611H814C783 665 741 712 690 752ZM168 40C140 135 91 228 34 289C46 306 66 343 72 359C105 323 137 278 164 228H384V160H197C212 127 224 93 235 60ZM62 536V605H194V805C194 844 165 866 147 874C159 893 173 927 179 947C194 932 221 915 399 818C393 803 387 775 384 755L263 816V605H383V536H263V401H368V333H105V401H194V536Z", "𫟼": "M343 116C376 172 415 247 432 295L495 262C476 216 437 143 403 87ZM492 384H326V454H424V798C387 813 347 849 307 892L356 962C392 910 432 858 459 858C480 858 508 882 544 905C599 938 661 951 744 951C804 951 903 948 952 944C954 923 963 885 971 866C907 873 806 878 746 878C668 878 607 868 558 839C530 823 510 808 492 799ZM540 285V357H701C688 486 649 636 530 755C548 766 574 788 585 803C676 707 725 595 750 487C805 596 858 717 881 796L942 757C913 661 838 507 768 384L771 357H944V285H776L778 206V39H707V206L706 285ZM138 43C117 134 80 224 33 285C45 300 66 336 72 351C100 315 125 270 146 221H326V154H173C184 123 194 91 202 60ZM51 536V602H161V801C161 850 130 883 113 896C125 908 145 934 153 948C166 929 191 909 351 791C343 779 332 753 326 734L229 803V602H332V536H229V398H302V333H93V398H161V536Z", "𬬭": "M54 536V605H203V808C203 850 170 875 152 885C164 902 181 934 188 952C205 936 233 919 428 821C424 806 418 777 416 757L275 824V605H419V536H275V401H383L374 408C392 420 415 446 427 463C536 376 616 268 672 162C738 278 830 391 914 458C926 439 951 413 968 400C874 335 768 207 709 88L724 52L645 38C604 150 521 290 394 392V333H105V401H203V536ZM817 453C757 502 666 561 586 605V408H512V822C512 909 538 933 635 933C655 933 787 933 808 933C894 933 915 895 924 757C904 752 873 739 856 727C852 844 845 865 803 865C775 865 664 865 642 865C595 865 586 859 586 822V683C675 639 787 573 870 516ZM178 43C147 136 93 226 33 285C46 301 66 339 72 355C108 319 142 272 172 221H415V148H210C223 120 235 91 245 62Z", "鿔": "M548 266H681V373H548ZM486 214V424H745V214ZM184 35C149 145 89 251 21 322C33 338 53 376 59 392C102 347 143 289 177 225H411V154H212C227 121 240 88 251 54ZM402 486V548H284V407H400V339H108V407H212V548H61V616H212V800C212 849 176 884 156 898C170 910 190 938 198 953C214 936 242 917 430 808C424 793 416 764 412 744L284 815V616H423V553H820V887C820 900 816 904 803 904C789 905 743 905 691 903C700 920 710 945 713 962C783 962 828 962 855 951C882 943 891 925 891 889V553H967V486H880V156H958V90H427V156H809V486ZM481 622V883H548V839H753V622ZM548 678H688V784H548Z", "鿭": "M506 439C485 554 447 666 392 741C409 750 439 771 451 782C507 702 551 578 577 453ZM782 451C825 558 868 698 883 790L952 768C936 677 893 539 847 432ZM184 39C151 138 94 232 30 294C43 310 63 348 70 365C107 328 142 280 172 228H408V160H209C225 127 239 93 251 59ZM196 948C209 933 233 916 389 820C383 805 377 776 373 757L277 811V606H407V537H277V403H385V335H109V403H203V537H58V606H203V799C203 845 172 876 153 887C167 901 188 931 196 948ZM539 42C509 181 457 319 388 407C405 418 436 441 449 453C486 402 520 336 549 262H647V869C647 883 643 886 628 887C614 888 566 888 516 886C527 906 539 938 544 958C609 958 655 956 683 945C711 933 721 912 721 869V262H870C855 297 836 337 819 371L884 387C912 331 942 263 965 203L917 188L905 192H574C588 148 601 103 612 58Z", "𫓧": "M644 40V230H460V301H644V337C644 388 642 440 635 492H420V564H622C591 689 521 810 363 905C380 918 404 946 414 963C566 871 643 755 681 633C729 777 804 893 912 959C924 938 949 908 967 893C853 833 775 710 731 564H947V492H709C715 440 717 388 717 337V301H906V230H717V40ZM179 43C149 136 97 226 38 285C51 301 70 338 76 353C111 317 144 271 173 221H390V153H208C222 123 235 93 245 62ZM59 536V605H192V804C192 847 160 877 141 889C154 905 172 935 178 954C193 936 219 918 395 810C391 795 383 768 381 749L260 816V605H392V536H260V401H369V333H110V401H192V536Z", "镆": "M525 459H838V536H525ZM525 330H838V406H525ZM414 120V185H538V256H608V185H753V256H824V185H949V120H824V40H753V120H608V40H538V120ZM456 276V591H637C634 619 631 644 627 668H421V734H609C577 816 513 869 377 901C390 916 409 943 416 960C568 920 641 855 677 756C724 856 805 927 919 961C929 942 949 914 966 899C858 875 780 816 739 734H947V668H699C703 644 706 618 709 591H910V276ZM183 42C151 136 96 225 34 284C46 301 66 338 72 354C107 319 141 274 171 225H375V154H211C225 124 239 93 250 62ZM61 536V605H194V802C194 851 159 885 139 899C152 911 172 938 179 953C195 935 224 917 412 808C405 793 397 764 394 744L265 815V605H385V536H265V401H356V333H108V401H194V536Z", "𫟷": "M431 222V293H933V222ZM491 372C523 511 554 695 563 799L634 777C623 676 589 496 555 356ZM597 55C616 105 637 170 645 212L716 190C707 148 685 85 665 37ZM183 42C151 145 95 245 31 311C44 328 64 365 70 381C110 339 147 285 180 225H411V154H214C228 124 240 93 250 62ZM55 548V616H212V800C212 849 176 884 156 898C170 910 190 938 198 953C214 935 242 917 430 808C424 793 416 764 412 744L284 815V616H422V548H284V407H399V339H107V407H212V548ZM394 846V920H959V846H767C804 712 844 514 870 361L794 348C775 497 736 711 700 846Z", "鿬": "M49 97V166H175C147 319 102 460 30 556C43 575 60 619 65 638C84 613 102 584 119 554V918H183V838H387V405H184C210 330 231 249 247 166H406V97ZM183 473H321V771H183ZM660 165V459H527V165ZM725 165H855V459H725ZM527 528H660V830H527ZM855 528V830H725V528ZM460 95V953H527V901H855V946H926V95Z", "鿫": "M219 206V257H792V206ZM236 494C265 516 295 547 311 570L350 542C335 520 303 492 273 472ZM528 468C511 490 477 526 453 548L488 566C515 546 546 518 573 488ZM449 656C485 679 529 712 551 734L590 704C566 683 521 652 486 630ZM422 864C507 893 619 937 676 964L718 920C657 893 544 852 463 825ZM246 33C196 125 111 213 24 270C40 281 66 304 77 315C132 275 189 220 237 159H879V105H277C288 88 299 71 309 53ZM132 407V750H189V460H614V750H672V407H393L426 360H738C740 711 760 957 888 957C948 957 972 922 981 793C964 787 939 773 923 759C920 852 912 887 894 887C826 888 805 661 810 306H102V360H360C352 376 343 393 333 407ZM377 730C374 745 370 758 364 771H73V821H332C286 870 202 897 51 912C61 923 74 947 79 959C257 937 350 897 397 821H718V771H421C425 758 429 745 432 730ZM378 474V576H215V621H332C296 654 245 687 202 705C213 715 226 733 232 745C281 718 340 675 378 634V717H427V621H588V576H427V474Z"};
  // Identical outlines on screen and in saved graphics, including CJK extensions.
  function elementNameNode(name) {
    return hanPaths[name] ? h('svg:svg',{viewBox:'0 0 1000 1000',width:'1em',height:'1em',style:{display:'block',width:'1em',height:'1em',maxWidth:'none',pointerEvents:'none'},'aria-hidden':'true'},
      h('svg:title',{},name),h('svg:path',{fill:'currentColor',d:hanPaths[name]})) : name;
  }
  // Strings of the Ions and Bonding tabs and of the phone popup option.
  const MORE_UI = {
 "en": {
  "tab_ions": "Ions",
  "tab_bond": "Bonding",
  "loading": "Loading…",
  "ion_title": "Successive ionization energies (charge states: {n})",
  "ion_note": "Folders group the states by the shell the electron comes from. Energy to strip every electron: {total}.",
  "ion_shell": "Shell n = {n} · states {a}–{b}",
  "ion_all": "States {a}–{b}",
  "ion_missing": "Ionization-energy data could not be loaded.",
  "ion_nodata": "No data for this selection.",
  "ion_prev": "Previous",
  "ion_next": "Next",
  "ion_element": "Element",
  "ion_like": "like",
  "ion_source": "Energy to remove the k-th electron from the ground state of the (k−1)+ ion. Data: NIST ASD / CRC Handbook values via the mendeleev package; heavy highly charged states are partly calculated. Z > 103 is not tabulated.",
  "ions_intro": "Highly charged ions: the energy needed to remove each successive electron. Thousands of states are shown as a colour matrix, a plot, or folded lists.",
  "ions_mode": "View",
  "ions_m_matrix": "Matrix: element × charge state",
  "ions_m_element": "One element",
  "ions_m_iso": "Isoelectronic sequence",
  "ions_hint": "Colour = energy to remove the k-th electron (log scale). Click a cell for details in a popup.",
  "ions_hint_el": "Dashed lines mark shell closures. Click a point for details in a popup.",
  "ions_hint_iso": "Same number of electrons, rising Z. Click a point for details in a popup.",
  "ions_electrons": "Electrons left in the ion",
  "ions_idle": "Move over or tap the matrix.",
  "ions_x": "Electron removed (k)",
  "ions_y": "Energy (eV)",
  "ions_xz": "Atomic number Z",
  "auto_details": "Show details in a popup when I tap an element",
  "bond_intro": "Pick two elements: electronegativity difference gives the bond type and the listed oxidation states give charge-balanced formulas.",
  "bond_a": "Element A",
  "bond_b": "Element B",
  "bond_formulas": "Charge-balanced formulas",
  "bond_none": "No charge-balanced formula from the listed oxidation states (two metals form alloys instead).",
  "bond_caveat": "A rule of thumb from electronegativity and listed oxidation states; it does not prove that a compound exists or is stable.",
  "bond_nonpolar": "Nonpolar covalent",
  "bond_polar": "Polar covalent",
  "bond_ionic": "Mostly ionic",
  "ionic_char": "Ionic character (Pauling estimate)",
  "bond_nochi": "No electronegativity value for one of these elements.",
  "bond_molecule": "molecule {a}₂",
  "bond_props": "Property comparison",
  "more_n": "{n} more"
 },
 "zh": {
  "tab_ions": "离子",
  "tab_bond": "成键",
  "loading": "加载中…",
  "ion_title": "逐级电离能（{n} 个电荷态）",
  "ion_note": "折叠组按电子所在壳层分组。剥去全部电子所需能量：{total}。",
  "ion_shell": "壳层 n = {n} · 第 {a}–{b} 级",
  "ion_all": "第 {a}–{b} 级",
  "ion_missing": "无法加载电离能数据。",
  "ion_nodata": "所选内容没有数据。",
  "ion_prev": "上一级",
  "ion_next": "下一级",
  "ion_element": "元素",
  "ion_like": "类",
  "ion_source": "从 (k−1)+ 离子基态移去第 k 个电子所需能量。数据：NIST ASD / CRC 手册（经 mendeleev 软件包）；重元素高电荷态部分为计算值。不含 Z > 103。",
  "ions_intro": "高电荷离子：依次移去每个电子所需的能量。数千个电荷态以颜色矩阵、曲线或折叠列表呈现。",
  "ions_mode": "视图",
  "ions_m_matrix": "矩阵：元素 × 电荷态",
  "ions_m_element": "单个元素",
  "ions_m_iso": "等电子序列",
  "ions_hint": "颜色 = 移去第 k 个电子的能量（对数）。点击格子在弹窗中查看详情。",
  "ions_hint_el": "虚线为壳层闭合。点击数据点在弹窗中查看详情。",
  "ions_hint_iso": "电子数相同，Z 递增。点击数据点在弹窗中查看详情。",
  "ions_electrons": "离子中剩余电子数",
  "ions_idle": "移动指针或点按矩阵。",
  "ions_x": "移去的电子序号 k",
  "ions_y": "能量 (eV)",
  "ions_xz": "原子序数 Z",
  "auto_details": "点按元素时用弹窗显示详情",
  "bond_intro": "选择两个元素：电负性差给出键型，所列氧化态给出电荷平衡的化学式。",
  "bond_a": "元素 A",
  "bond_b": "元素 B",
  "bond_formulas": "电荷平衡的化学式",
  "bond_none": "按所列氧化态无法得到电荷平衡的化学式（两种金属通常形成合金）。",
  "bond_caveat": "这是基于电负性和所列氧化态的经验规则，并不证明该化合物存在或稳定。",
  "bond_nonpolar": "非极性共价",
  "bond_polar": "极性共价",
  "bond_ionic": "以离子键为主",
  "ionic_char": "离子性（Pauling 估计）",
  "bond_nochi": "其中一个元素没有电负性数据。",
  "bond_molecule": "分子 {a}₂",
  "bond_props": "性质对比",
  "more_n": "另外 {n} 个"
 },
 "fi": {
  "tab_ions": "Ionit",
  "tab_bond": "Sidokset",
  "loading": "Ladataan…",
  "ion_title": "Peräkkäiset ionisaatioenergiat (varaustiloja: {n})",
  "ion_note": "Kansiot ryhmittelevät tilat elektronin kuoren mukaan. Kaikkien elektronien irrotus vaatii: {total}.",
  "ion_shell": "Kuori n = {n} · tilat {a}–{b}",
  "ion_all": "Tilat {a}–{b}",
  "ion_missing": "Ionisaatioenergiadataa ei voitu ladata.",
  "ion_nodata": "Valinnalle ei ole dataa.",
  "ion_prev": "Edellinen",
  "ion_next": "Seuraava",
  "ion_element": "Alkuaine",
  "ion_like": "kaltainen",
  "ion_source": "Energia k:nnen elektronin irrotukseen (k−1)+-ionin perustilasta. Data: NIST ASD / CRC Handbook mendeleev-paketin kautta; raskaiden ionien korkeat varaustilat osin laskettuja. Z > 103 ei taulukoitu.",
  "ions_intro": "Voimakkaasti varautuneet ionit: kunkin peräkkäisen elektronin irrotusenergia. Tilat näytetään värimatriisina, kuvaajana tai taitettuina listoina.",
  "ions_mode": "Näkymä",
  "ions_m_matrix": "Matriisi: alkuaine × varaustila",
  "ions_m_element": "Yksi alkuaine",
  "ions_m_iso": "Isoelektroninen sarja",
  "ions_hint": "Väri = k:nnen elektronin irrotusenergia (logaritminen). Napsauta ruutua nähdäksesi tiedot ponnahdusikkunassa.",
  "ions_hint_el": "Katkoviivat osoittavat suljetut kuoret. Napsauta pistettä.",
  "ions_hint_iso": "Sama elektronimäärä, kasvava Z. Napsauta pistettä.",
  "ions_electrons": "Ionissa jäljellä olevat elektronit",
  "ions_idle": "Siirrä osoitin matriisin päälle tai napauta.",
  "ions_x": "Irrotettu elektroni (k)",
  "ions_y": "Energia (eV)",
  "ions_xz": "Järjestysluku Z",
  "auto_details": "Näytä tiedot ponnahdusikkunassa, kun napautan alkuainetta",
  "bond_intro": "Valitse kaksi alkuainetta: elektronegatiivisuuseron perusteella saadaan sidostyyppi ja hapetusluvuista varaustasapainoiset kaavat.",
  "bond_a": "Alkuaine A",
  "bond_b": "Alkuaine B",
  "bond_formulas": "Varaustasapainoiset kaavat",
  "bond_none": "Listatuista hapetusluvuista ei saada varaustasapainoista kaavaa (kaksi metallia muodostaa seoksen).",
  "bond_caveat": "Nyrkkisääntö elektronegatiivisuudesta ja hapetusluvuista; ei todista yhdisteen olemassaoloa tai pysyvyyttä.",
  "bond_nonpolar": "Pooliton kovalenttinen",
  "bond_polar": "Poolinen kovalenttinen",
  "bond_ionic": "Pääosin ioninen",
  "ionic_char": "Ionisuus (Paulingin arvio)",
  "bond_nochi": "Toiselle alkuaineelle ei ole elektronegatiivisuutta.",
  "bond_molecule": "molekyyli {a}₂",
  "bond_props": "Ominaisuuksien vertailu",
  "more_n": "{n} lisää"
 },
 "de": {
  "tab_ions": "Ionen",
  "tab_bond": "Bindung",
  "loading": "Lädt…",
  "ion_title": "Aufeinanderfolgende Ionisierungsenergien ({n} Ladungszustände)",
  "ion_note": "Ordner gruppieren die Zustände nach der Schale des Elektrons. Energie, um alle Elektronen zu entfernen: {total}.",
  "ion_shell": "Schale n = {n} · Zustände {a}–{b}",
  "ion_all": "Zustände {a}–{b}",
  "ion_missing": "Ionisierungsdaten konnten nicht geladen werden.",
  "ion_nodata": "Keine Daten für diese Auswahl.",
  "ion_prev": "Vorherige",
  "ion_next": "Nächste",
  "ion_element": "Element",
  "ion_like": "artig",
  "ion_source": "Energie zum Entfernen des k-ten Elektrons aus dem Grundzustand des (k−1)+-Ions. Daten: NIST ASD / CRC Handbook über das Paket mendeleev; schwere hochgeladene Zustände teils berechnet. Z > 103 nicht tabelliert.",
  "ions_intro": "Hochgeladene Ionen: Energie für jedes weitere Elektron. Die vielen Zustände erscheinen als Farbmatrix, Diagramm oder in Ordnern.",
  "ions_mode": "Ansicht",
  "ions_m_matrix": "Matrix: Element × Ladungszustand",
  "ions_m_element": "Ein Element",
  "ions_m_iso": "Isoelektronische Reihe",
  "ions_hint": "Farbe = Energie für das k-te Elektron (logarithmisch). Klick auf eine Zelle öffnet Details im Pop-up.",
  "ions_hint_el": "Gestrichelte Linien markieren Schalenabschlüsse. Punkt anklicken.",
  "ions_hint_iso": "Gleiche Elektronenzahl, steigendes Z. Punkt anklicken.",
  "ions_electrons": "Verbleibende Elektronen im Ion",
  "ions_idle": "Über die Matrix fahren oder tippen.",
  "ions_x": "Entferntes Elektron (k)",
  "ions_y": "Energie (eV)",
  "ions_xz": "Ordnungszahl Z",
  "auto_details": "Details im Pop-up zeigen, wenn ich ein Element antippe",
  "bond_intro": "Zwei Elemente wählen: Die Elektronegativitätsdifferenz gibt den Bindungstyp, die Oxidationsstufen ladungsneutrale Formeln.",
  "bond_a": "Element A",
  "bond_b": "Element B",
  "bond_formulas": "Ladungsneutrale Formeln",
  "bond_none": "Mit den gelisteten Oxidationsstufen ergibt sich keine ladungsneutrale Formel (zwei Metalle bilden Legierungen).",
  "bond_caveat": "Faustregel aus Elektronegativität und gelisteten Oxidationsstufen; sie beweist weder Existenz noch Stabilität einer Verbindung.",
  "bond_nonpolar": "Unpolar kovalent",
  "bond_polar": "Polar kovalent",
  "bond_ionic": "Überwiegend ionisch",
  "ionic_char": "Ionischer Charakter (Pauling-Schätzung)",
  "bond_nochi": "Für eines der Elemente fehlt die Elektronegativität.",
  "bond_molecule": "Molekül {a}₂",
  "bond_props": "Eigenschaftsvergleich",
  "more_n": "{n} weitere"
 },
 "ja": {
  "tab_ions": "イオン",
  "tab_bond": "結合",
  "loading": "読み込み中…",
  "ion_title": "逐次イオン化エネルギー（電荷状態 {n} 個）",
  "ion_note": "フォルダーは電子の殻ごとに価数をまとめます。全電子を剥がすエネルギー：{total}。",
  "ion_shell": "殻 n = {n} · {a}–{b} 番目",
  "ion_all": "{a}–{b} 番目",
  "ion_missing": "イオン化エネルギーのデータを読み込めませんでした。",
  "ion_nodata": "この選択のデータはありません。",
  "ion_prev": "前",
  "ion_next": "次",
  "ion_element": "元素",
  "ion_like": "様",
  "ion_source": "(k−1)+ イオンの基底状態から k 番目の電子を取り除くエネルギー。データ：NIST ASD / CRC Handbook（mendeleev パッケージ経由）。重い元素の高価数は一部計算値。Z > 103 は未収録。",
  "ions_intro": "多価イオン：電子を順に 1 つずつ取り除くエネルギー。多数の状態を色マトリクス、グラフ、折りたたみリストで表示します。",
  "ions_mode": "表示",
  "ions_m_matrix": "マトリクス：元素 × 価数",
  "ions_m_element": "1 元素",
  "ions_m_iso": "等電子系列",
  "ions_hint": "色 = k 番目の電子を取り除くエネルギー（対数）。セルをクリックするとポップアップで詳細を表示。",
  "ions_hint_el": "破線は閉殻。点をクリックすると詳細を表示。",
  "ions_hint_iso": "電子数が同じで Z が増加。点をクリックすると詳細を表示。",
  "ions_electrons": "イオンに残る電子数",
  "ions_idle": "マトリクスにカーソルを合わせるか、タップしてください。",
  "ions_x": "取り除く電子 (k)",
  "ions_y": "エネルギー (eV)",
  "ions_xz": "原子番号 Z",
  "auto_details": "元素をタップしたらポップアップで詳細を表示",
  "bond_intro": "2 つの元素を選択：電気陰性度の差で結合の種類、酸化数で電荷の釣り合う化学式を表示します。",
  "bond_a": "元素 A",
  "bond_b": "元素 B",
  "bond_formulas": "電荷の釣り合う化学式",
  "bond_none": "記載された酸化数からは電荷の釣り合う化学式は得られません（金属どうしは合金）。",
  "bond_caveat": "電気陰性度と酸化数に基づく経験則で、化合物の存在や安定性を保証するものではありません。",
  "bond_nonpolar": "無極性共有結合",
  "bond_polar": "極性共有結合",
  "bond_ionic": "主にイオン結合",
  "ionic_char": "イオン性（Pauling の推定）",
  "bond_nochi": "片方の元素に電気陰性度の値がありません。",
  "bond_molecule": "分子 {a}₂",
  "bond_props": "性質の比較",
  "more_n": "他 {n} 件"
 },
 "fr": {
  "tab_ions": "Ions",
  "tab_bond": "Liaison",
  "loading": "Chargement…",
  "ion_title": "Énergies d’ionisation successives ({n} états de charge)",
  "ion_note": "Les dossiers regroupent les états selon la couche de l’électron. Énergie pour arracher tous les électrons : {total}.",
  "ion_shell": "Couche n = {n} · états {a}–{b}",
  "ion_all": "États {a}–{b}",
  "ion_missing": "Impossible de charger les données d’ionisation.",
  "ion_nodata": "Aucune donnée pour cette sélection.",
  "ion_prev": "Précédent",
  "ion_next": "Suivant",
  "ion_element": "Élément",
  "ion_like": "like",
  "ion_source": "Énergie pour arracher le k-ième électron à l’ion (k−1)+ dans son état fondamental. Données : NIST ASD / CRC Handbook via le paquet mendeleev ; états très chargés des éléments lourds en partie calculés. Z > 103 non tabulé.",
  "ions_intro": "Ions très chargés : énergie pour arracher chaque électron successif. Les nombreux états sont montrés en matrice de couleurs, en courbe ou en dossiers repliés.",
  "ions_mode": "Vue",
  "ions_m_matrix": "Matrice : élément × état de charge",
  "ions_m_element": "Un élément",
  "ions_m_iso": "Séquence isoélectronique",
  "ions_hint": "Couleur = énergie du k-ième électron (échelle log). Cliquez sur une case pour les détails dans une fenêtre.",
  "ions_hint_el": "Les pointillés marquent les fermetures de couche. Cliquez sur un point.",
  "ions_hint_iso": "Même nombre d’électrons, Z croissant. Cliquez sur un point.",
  "ions_electrons": "Électrons restant dans l’ion",
  "ions_idle": "Survolez ou touchez la matrice.",
  "ions_x": "Électron arraché (k)",
  "ions_y": "Énergie (eV)",
  "ions_xz": "Numéro atomique Z",
  "auto_details": "Afficher les détails dans une fenêtre quand je touche un élément",
  "bond_intro": "Choisissez deux éléments : la différence d’électronégativité donne le type de liaison, les degrés d’oxydation donnent des formules équilibrées.",
  "bond_a": "Élément A",
  "bond_b": "Élément B",
  "bond_formulas": "Formules à charge équilibrée",
  "bond_none": "Aucune formule équilibrée avec les degrés d’oxydation listés (deux métaux forment des alliages).",
  "bond_caveat": "Règle empirique fondée sur l’électronégativité et les degrés d’oxydation ; elle ne prouve ni l’existence ni la stabilité d’un composé.",
  "bond_nonpolar": "Covalente apolaire",
  "bond_polar": "Covalente polaire",
  "bond_ionic": "Surtout ionique",
  "ionic_char": "Caractère ionique (estimation de Pauling)",
  "bond_nochi": "Pas d’électronégativité pour l’un des éléments.",
  "bond_molecule": "molécule {a}₂",
  "bond_props": "Comparaison des propriétés",
  "more_n": "{n} de plus"
 }
};
  for (const l of Object.keys(MORE_UI)) Object.assign(UI[l], MORE_UI[l]);
  // Strings of the Contaminants tab. English and Chinese are complete; other languages fall back to English except the tab name.
  const CONT_UI = {
    en: {tab_contam: 'Contaminants', c_intro: 'Which molecular ions or ions in other charge states lie near your ion of interest in an MR-TOF or a Penning trap? Choose the target, the elements that may be present, and your instrument settings.', c_target: 'Target element', c_typed: 'Type the target nucleus by name', c_nucleus: 'Target nucleus', c_nucleus_hint: 'e.g. 132Sn, Sn-132m, caesium 133, 133Cs2+', c_nucleus_bad: 'Not recognised: write an element symbol or name with a mass number.', c_nucleus_noa: 'No AME2026 mass for {el} with A = {a}.', c_nucleus_nostate: 'NUBASE2026 lists no state "{s}" for this nucleus; the ground state is used.', c_state: 'State', c_ground: 'ground state', c_custom: 'custom energy', c_attach: 'Target is a molecule with (optional)', c_attach_bad: 'Write atoms such as F, OH, F2 or 19F.', c_combine: 'Add presets together', c_clear: 'Clear', c_now: 'Target ion', c_mass: 'neutral mass', c_p_hyd: 'Hydrides', c_p_water: 'Water clusters', c_p_fl: 'Fluorides', c_p_cl: 'Chlorides', c_p_bri: 'Bromides / iodides', c_p_nc: 'Nitrides / carbides', c_p_s: 'Sulfides / sulfates', c_p_fc: 'Fluorocarbons (CF₄)', c_p_ng: 'Ar, Kr, Xe adducts', c_p_cc: 'Carbon clusters', c_p_al: 'Alkali adducts', c_a: 'Mass number A', c_q: 'Charge state q', c_exc: 'Isomer energy (keV)', c_elements: 'Elements that can form molecules (largest number of atoms of each)', c_add: 'Add another element (name or symbol)', c_count: 'How many', c_addbtn: 'Add', c_remove: 'Remove', c_unknown: 'No element with that name or symbol.', c_noiso: '{el} has no naturally occurring isotope, so it cannot be a building block. Choose it as the target, or use the core-nuclide option.', c_trunc: 'Too many combinations: the search was cut short. Lower the atom numbers or use fewer elements.', c_presets: 'Presets', c_p_gas: 'Residual gas', c_p_ox: 'Oxides / hydroxides', c_p_hal: 'Halides', c_p_buf: 'Buffer gas', c_p_hc: 'Hydrocarbons', c_atoms: 'Most atoms attached', c_minor: 'Include minor isotopes (e.g. D, ¹³C, ¹⁸O)', c_core: 'Core nuclide the atoms attach to', c_core_none: 'None (molecules of the chosen elements only)', c_core_nat: 'Naturally occurring isotopes', c_core_all: 'Any AME2026 nuclide (beam and reaction products)', c_qmax: 'Contaminant charge up to', c_ppm: 'Search window ± (ppm of target m/q)', c_rmr: 'MR-TOF mass resolving power', c_b: 'Penning trap field B (T)', c_t: 'Excitation time (ms)', c_run: 'Find contaminants', c_busy: 'Calculating…', c_none: 'No ion of this kind lies inside the window.', c_found: 'Ions inside the window: {n}.', c_tline: 'Target: m/q = {mz} u · cyclotron frequency {nu} · MR-TOF FWHM {f1} ppm · Penning FWHM {f2} ppm', c_ion: 'Ion', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: 'R needed', c_mr: 'MR-TOF', c_pt: 'Penning', c_ab: 'Isotope fraction', c_yes: 'separated', c_no: 'overlaps', c_ex: 'mass extrapolated', c_plot: 'Simulated peaks (equal heights; real yields differ)', c_plot_mr: 'Peaks as seen by MR-TOF', c_plot_pt: 'Peaks as seen by the Penning trap', c_how: 'How this is calculated', c_how_text: 'Ion m/q = (sum of atomic masses − q electron masses) / q, with atomic masses from AME2026 mass excesses. Ionization energies are included for bare atomic ions; molecular binding energies (a few eV) are neglected. MR-TOF: peaks count as separated when R needed ≤ your resolving power (one FWHM apart). Penning: ν = qeB/(2πm) and FWHM ≈ 0.8 / excitation time (single quadrupole pulse). The list shows which ions are possible by mass, not which are produced: formation depends on chemistry, the ion source and the gas purity.', c_src: 'Data sources and further reading', c_cite: 'Please cite the mass evaluation and the data you use.'},
    zh: {tab_contam: '污染离子', c_intro: '在 MR-TOF 或彭宁阱中，哪些分子离子或其他电荷态会靠近目标离子？请选择目标、可能存在的元素以及仪器参数。', c_target: '目标元素', c_typed: '按名称输入目标核素', c_nucleus: '目标核素', c_nucleus_hint: '如 132Sn、Sn-132m、铯133、133Cs2+', c_nucleus_bad: '无法识别：请输入元素符号或名称及质量数。', c_nucleus_noa: 'AME2026 中没有 {el} A = {a} 的质量。', c_nucleus_nostate: 'NUBASE2026 中该核素没有“{s}”态；按基态处理。', c_state: '能态', c_ground: '基态', c_custom: '自定义能量', c_attach: '目标为分子离子时附加的原子（可选）', c_attach_bad: '请输入原子式，如 F、OH、F2 或 19F。', c_combine: '预设可叠加', c_clear: '清空', c_now: '目标离子', c_mass: '中性质量', c_p_hyd: '氢化物', c_p_water: '水团簇', c_p_fl: '氟化物', c_p_cl: '氯化物', c_p_bri: '溴化物/碘化物', c_p_nc: '氮化物/碳化物', c_p_s: '硫化物/硫酸根', c_p_fc: '氟碳化合物 (CF₄)', c_p_ng: 'Ar、Kr、Xe 加合物', c_p_cc: '碳团簇', c_p_al: '碱金属加合物', c_a: '质量数 A', c_q: '电荷态 q', c_exc: '同核异能态能量 (keV)', c_elements: '可形成分子的元素（每种元素的最多原子数）', c_add: '添加其他元素（名称或符号）', c_count: '个数', c_addbtn: '添加', c_remove: '移除', c_unknown: '没有这个名称或符号的元素。', c_noiso: '{el} 没有天然同位素，不能作为组成单元。请将其选为目标，或使用“被附加的核素”选项。', c_trunc: '组合过多：搜索已截断。请减少原子数或元素种类。', c_presets: '预设', c_p_gas: '残余气体', c_p_ox: '氧化物/氢氧化物', c_p_hal: '卤化物', c_p_buf: '缓冲气体', c_p_hc: '碳氢化合物', c_atoms: '最多附加原子数', c_minor: '包含低丰度同位素（如 D、¹³C、¹⁸O）', c_core: '被附加的核素', c_core_none: '无（仅所选元素组成的分子）', c_core_nat: '天然同位素', c_core_all: 'AME2026 任意核素（束流与反应产物）', c_qmax: '污染离子最高电荷', c_ppm: '搜索窗口 ±（目标 m/q 的 ppm）', c_rmr: 'MR-TOF 质量分辨本领', c_b: '彭宁阱磁场 B (T)', c_t: '激发时间 (ms)', c_run: '查找污染离子', c_busy: '计算中…', c_none: '窗口内没有这类离子。', c_found: '窗口内有 {n} 种离子。', c_tline: '目标：m/q = {mz} u · 回旋频率 {nu} · MR-TOF 半高宽 {f1} ppm · 彭宁阱半高宽 {f2} ppm', c_ion: '离子', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: '所需 R', c_mr: 'MR-TOF', c_pt: '彭宁阱', c_ab: '同位素丰度占比', c_yes: '可分辨', c_no: '重叠', c_ex: '质量为外推值', c_plot: '模拟峰形（高度相同；实际产额不同）', c_plot_mr: 'MR-TOF 中的峰', c_plot_pt: '彭宁阱中的峰', c_how: '计算方法', c_how_text: '离子 m/q =（原子质量之和 − q 个电子质量）/ q，原子质量取自 AME2026 质量过剩。裸原子离子计入电离能；忽略分子结合能（几 eV）。MR-TOF：当所需 R ≤ 仪器分辨本领（相隔一个半高宽）视为可分辨。彭宁阱：ν = qeB/(2πm)，半高宽 ≈ 0.8 / 激发时间（单个四极脉冲）。列表给出的是按质量可能出现的离子，并不表示一定产生：是否形成取决于化学性质、离子源和气体纯度。', c_src: '数据来源与延伸阅读', c_cite: '请引用所使用的质量评价与数据。'},
    fi: {tab_contam: 'Epäpuhtaudet'}, de: {tab_contam: 'Verunreinigungen'}, ja: {tab_contam: '汚染イオン'}, fr: {tab_contam: 'Contaminants'}
  };
  Object.assign(CONT_UI.en, {orb_total: "Electrons", orb_unpaired: "Unpaired electrons", orb_note: "Boxes: subshells in the usual filling order, from bottom to top; the heights are not to scale. Each box is an orbital, each arrow an electron with its spin. Rings: they only count the electrons of each shell. Real electrons do not run on rings."});
  Object.assign(CONT_UI.zh, {orb_total: "电子数", orb_unpaired: "未成对电子", orb_note: "方框图：各亚层按通常的填充次序自下而上排列，高度不按比例。每个方框是一个轨道，每个箭头是一个电子及其自旋。圆环图：圆环只表示各壳层的电子数，电子并不沿圆环运动。"});
  Object.assign(CONT_UI.fi, {orb_total: "Elektroneja", orb_unpaired: "Parittomia elektroneja", orb_note: "Ruudut: alikuoret tavallisessa täyttymisjärjestyksessä alhaalta ylös; korkeudet eivät ole mittakaavassa. Jokainen ruutu on orbitaali ja jokainen nuoli elektroni spineineen. Renkaat: ne kertovat vain kunkin kuoren elektronien määrän. Oikeat elektronit eivät kierrä renkaita pitkin."});
  Object.assign(CONT_UI.de, {orb_total: "Elektronen", orb_unpaired: "Ungepaarte Elektronen", orb_note: "Kästchen: Unterschalen in der üblichen Reihenfolge der Besetzung, von unten nach oben; die Höhen sind nicht maßstäblich. Jedes Kästchen ist ein Orbital, jeder Pfeil ein Elektron mit seinem Spin. Ringe: Sie zählen nur die Elektronen jeder Schale. Wirkliche Elektronen laufen nicht auf Ringen."});
  Object.assign(CONT_UI.ja, {orb_total: "電子数", orb_unpaired: "不対電子", orb_note: "箱の図：副殻を通常の占有順に下から上へ並べたもので、高さは実際の比率ではありません。箱は軌道、矢印はスピンをもつ電子を表します。円の図：円は各電子殻の電子数だけを示します。実際の電子が円の上を回っているわけではありません。"});
  Object.assign(CONT_UI.fr, {orb_total: "Électrons", orb_unpaired: "Électrons non appariés", orb_note: "Cases : sous-couches dans l’ordre habituel de remplissage, de bas en haut ; les hauteurs ne sont pas à l’échelle. Chaque case est une orbitale, chaque flèche un électron avec son spin. Anneaux : ils indiquent seulement le nombre d’électrons de chaque couche. Les électrons réels ne tournent pas sur des anneaux."});
  Object.assign(CONT_UI.en, {c_lines: 'Centre lines', c_shapes: 'Peak shapes', c_count_peaks: 'Peaks drawn', hover_pop: 'Popup on hover', hover_shells: 'Electrons per shell', c_lib: 'Include known gases, solvents and their fragments (C₃F₈, CF₃⁺, …)', c_what: 'What it is', c_frag: 'fragment of', c_all: 'Show all {n} ions', c_key: 'Peaks by number',
    m_title: 'Molecules and their fragments', m_pick: 'Molecule', m_type: 'or type a formula', m_mass: 'Monoisotopic mass', m_comp: 'Composition by mass', m_frags: 'Common fragment ions (1+)', m_ion: 'Ion', m_lost: 'Lost from the molecule', m_bad: 'Write atoms such as C3F8 or C2H5OH.', m_note: 'The drawing shows which atoms are present; it is schematic, not the measured structure. Fragment intensities depend on the ion source and are not given.'});
  Object.assign(CONT_UI.zh, {c_lines: '峰中心线', c_shapes: '峰形', c_count_peaks: '绘制峰数', hover_pop: '悬停弹出性质', hover_shells: '各壳层电子数', c_lib: '包含常见气体、溶剂及其碎片（C₃F₈、CF₃⁺ 等）', c_what: '名称／来源', c_frag: '碎片，来自', c_all: '显示全部 {n} 个离子', c_key: '按编号对照峰',
    m_title: '分子及其碎片', m_pick: '分子', m_type: '或输入化学式', m_mass: '单同位素质量', m_comp: '质量组成', m_frags: '常见碎片离子（1+）', m_ion: '离子', m_lost: '从分子中失去', m_bad: '请输入如 C3F8 或 C2H5OH 的原子组成。', m_note: '图仅示意所含原子，并非实测分子结构。碎片强度取决于离子源，此处不给出。'});
  // Contaminants tab, molecule panel and hover popup in the other panel languages.
  Object.assign(CONT_UI.fi, {c_intro: 'Mitkä molekyyli-ionit tai muut varaustilat ovat lähellä tutkittavaa ionia MR-TOF-laitteessa tai Penningin loukussa? Valitse kohde, mahdolliset alkuaineet ja laitteen asetukset.', c_target: 'Kohdealkuaine', c_typed: 'Kirjoita kohdeytimen nimi', c_nucleus: 'Kohdeydin', c_nucleus_hint: 'esim. 132Sn, Sn-132m, 133Cs2+', c_nucleus_bad: 'Ei tunnistettu: kirjoita alkuaineen tunnus tai nimi ja massaluku.', c_nucleus_noa: 'AME2026 ei sisällä massaa: {el}, A = {a}.', c_nucleus_nostate: 'NUBASE2026 ei sisällä tilaa ”{s}” tälle ytimelle; käytetään perustilaa.', c_state: 'Tila', c_ground: 'perustila', c_custom: 'oma energia', c_attach: 'Kohde on molekyyli, jossa on lisäksi (valinnainen)', c_attach_bad: 'Kirjoita atomit, esim. F, OH, F2 tai 19F.', c_combine: 'Yhdistä esivalintoja', c_clear: 'Tyhjennä', c_now: 'Kohdeioni', c_mass: 'neutraalin massa', c_p_hyd: 'Hydridit', c_p_water: 'Vesiklusterit', c_p_fl: 'Fluoridit', c_p_cl: 'Kloridit', c_p_bri: 'Bromidit / jodidit', c_p_nc: 'Nitridit / karbidit', c_p_s: 'Sulfidit / sulfaatit', c_p_fc: 'Fluorihiilet (CF₄)', c_p_ng: 'Ar-, Kr- ja Xe-adduktit', c_p_cc: 'Hiiliklusterit', c_p_al: 'Alkaliadduktit', c_a: 'Massaluku A', c_q: 'Varaustila q', c_exc: 'Isomeerin energia (keV)', c_elements: 'Molekyylejä muodostavat alkuaineet (kunkin suurin atomimäärä)', c_add: 'Lisää muu alkuaine (nimi tai tunnus)', c_count: 'Määrä', c_addbtn: 'Lisää', c_remove: 'Poista', c_unknown: 'Tällä nimellä tai tunnuksella ei ole alkuainetta.', c_noiso: 'Alkuaineella {el} ei ole luonnollista isotooppia, joten sitä ei voi käyttää rakenneosana. Valitse se kohteeksi tai käytä keskusnuklidin valintaa.', c_trunc: 'Liikaa yhdistelmiä: haku katkaistiin. Pienennä atomimääriä tai vähennä alkuaineita.', c_presets: 'Esivalinnat', c_p_gas: 'Jäännöskaasu', c_p_ox: 'Oksidit / hydroksidit', c_p_hal: 'Halidit', c_p_buf: 'Puskurikaasu', c_p_hc: 'Hiilivedyt', c_atoms: 'Liittyviä atomeja enintään', c_minor: 'Ota mukaan harvinaiset isotoopit (esim. D, ¹³C, ¹⁸O)', c_core: 'Keskusnuklidi, johon atomit liittyvät', c_core_none: 'Ei mitään (vain valittujen alkuaineiden molekyylit)', c_core_nat: 'Luonnossa esiintyvät isotoopit', c_core_all: 'Mikä tahansa AME2026-nuklidi (suihku ja reaktiotuotteet)', c_qmax: 'Epäpuhtauden varaus enintään', c_ppm: 'Hakuikkuna ± (ppm kohteen m/q-arvosta)', c_rmr: 'MR-TOF-massaerotuskyky', c_b: 'Penningin loukun kenttä B (T)', c_t: 'Viritysaika (ms)', c_run: 'Etsi epäpuhtaudet', c_busy: 'Lasketaan…', c_none: 'Ikkunassa ei ole tällaista ionia.', c_found: 'Ikkunassa on {n} ionia.', c_tline: 'Kohde: m/q = {mz} u · syklotronitaajuus {nu} · MR-TOF FWHM {f1} ppm · Penning FWHM {f2} ppm', c_ion: 'Ioni', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: 'Tarvittava R', c_mr: 'MR-TOF', c_pt: 'Penning', c_ab: 'Isotooppiosuus', c_yes: 'erottuu', c_no: 'päällekkäin', c_ex: 'ekstrapoloitu massa', c_plot: 'Simuloidut piikit (samankorkuiset; todelliset tuotot vaihtelevat)', c_plot_mr: 'Piikit MR-TOF-laitteessa', c_plot_pt: 'Piikit Penningin loukussa', c_how: 'Laskentatapa', c_how_text: 'Ionin m/q = (atomimassojen summa − q elektronin massaa) / q; atomimassat perustuvat AME2026:n massaylijäämiin. Ionisaatioenergiat otetaan huomioon paljaille atomi-ioneille; molekyylien sidosenergiat (muutama eV) jätetään pois. MR-TOF: piikit erottuvat, kun tarvittava R ≤ laitteen erotuskyky (yhden FWHM:n etäisyys). Penning: ν = qeB/(2πm) ja FWHM ≈ 0,8 / viritysaika (yksi kvadrupolipulssi). Luettelo kertoo, mitkä ionit ovat massan puolesta mahdollisia, ei sitä, mitä todella syntyy: se riippuu kemiasta, ionilähteestä ja kaasun puhtaudesta.', c_src: 'Tietolähteet ja lisälukemista', c_cite: 'Viittaa käyttämääsi massa-arviointiin ja aineistoihin.', c_lines: 'Keskiviivat', c_shapes: 'Piikkien muodot', c_count_peaks: 'Piirrettyjä piikkejä', hover_pop: 'Ponnahdusikkuna osoitettaessa', hover_shells: 'Elektronit kuorittain', c_lib: 'Ota mukaan tunnetut kaasut, liuottimet ja niiden fragmentit (C₃F₈, CF₃⁺, …)', c_what: 'Mikä se on', c_frag: 'fragmentti, emomolekyyli:', c_all: 'Näytä kaikki {n} ionia', c_key: 'Piikit numeroittain', m_title: 'Molekyylit ja niiden fragmentit', m_pick: 'Molekyyli', m_type: 'tai kirjoita kaava', m_mass: 'Monoisotooppinen massa', m_comp: 'Koostumus massan mukaan', m_frags: 'Tavalliset fragmentti-ionit (1+)', m_ion: 'Ioni', m_lost: 'Molekyylistä irronnut', m_bad: 'Kirjoita atomit, esim. C3F8 tai C2H5OH.', m_note: 'Kuva näyttää, mitä atomeja molekyylissä on; se on kaaviokuva eikä mitattu rakenne. Fragmenttien voimakkuudet riippuvat ionilähteestä, eikä niitä anneta.', ame_fail: 'AME2026-tietoja ei voitu ladata.'});
  Object.assign(CONT_UI.de, {c_intro: 'Welche Molekülionen oder Ionen in anderen Ladungszuständen liegen im MR-TOF oder in einer Penning-Falle nahe am gesuchten Ion? Ziel, mögliche Elemente und Geräteeinstellungen wählen.', c_target: 'Zielelement', c_typed: 'Zielkern eingeben', c_nucleus: 'Zielkern', c_nucleus_hint: 'z. B. 132Sn, Sn-132m, 133Cs2+', c_nucleus_bad: 'Nicht erkannt: Elementsymbol oder -name mit Massenzahl eingeben.', c_nucleus_noa: 'Keine AME2026-Masse für {el} mit A = {a}.', c_nucleus_nostate: 'NUBASE2026 enthält für diesen Kern keinen Zustand „{s}“; der Grundzustand wird verwendet.', c_state: 'Zustand', c_ground: 'Grundzustand', c_custom: 'eigene Energie', c_attach: 'Ziel ist ein Molekül mit (optional)', c_attach_bad: 'Atome eingeben, z. B. F, OH, F2 oder 19F.', c_combine: 'Vorgaben kombinieren', c_clear: 'Leeren', c_now: 'Zielion', c_mass: 'Neutralmasse', c_p_hyd: 'Hydride', c_p_water: 'Wassercluster', c_p_fl: 'Fluoride', c_p_cl: 'Chloride', c_p_bri: 'Bromide / Iodide', c_p_nc: 'Nitride / Carbide', c_p_s: 'Sulfide / Sulfate', c_p_fc: 'Fluorkohlenstoffe (CF₄)', c_p_ng: 'Ar-, Kr-, Xe-Addukte', c_p_cc: 'Kohlenstoffcluster', c_p_al: 'Alkali-Addukte', c_a: 'Massenzahl A', c_q: 'Ladungszustand q', c_exc: 'Isomerenergie (keV)', c_elements: 'Elemente, die Moleküle bilden können (jeweils größte Atomzahl)', c_add: 'Weiteres Element hinzufügen (Name oder Symbol)', c_count: 'Anzahl', c_addbtn: 'Hinzufügen', c_remove: 'Entfernen', c_unknown: 'Kein Element mit diesem Namen oder Symbol.', c_noiso: '{el} hat kein natürlich vorkommendes Isotop und kann daher kein Baustein sein. Bitte als Ziel wählen oder die Option „Zentrales Nuklid“ verwenden.', c_trunc: 'Zu viele Kombinationen: Die Suche wurde abgebrochen. Atomzahlen verringern oder weniger Elemente wählen.', c_presets: 'Vorgaben', c_p_gas: 'Restgas', c_p_ox: 'Oxide / Hydroxide', c_p_hal: 'Halogenide', c_p_buf: 'Puffergas', c_p_hc: 'Kohlenwasserstoffe', c_atoms: 'Höchstzahl angelagerter Atome', c_minor: 'Seltene Isotope einbeziehen (z. B. D, ¹³C, ¹⁸O)', c_core: 'Zentrales Nuklid, an das sich die Atome anlagern', c_core_none: 'Keines (nur Moleküle der gewählten Elemente)', c_core_nat: 'Natürlich vorkommende Isotope', c_core_all: 'Jedes AME2026-Nuklid (Strahl und Reaktionsprodukte)', c_qmax: 'Ladung der Verunreinigung bis', c_ppm: 'Suchfenster ± (ppm des Ziel-m/q)', c_rmr: 'MR-TOF-Massenauflösungsvermögen (m/Δm)', c_b: 'Magnetfeld der Penning-Falle B (T)', c_t: 'Anregungszeit (ms)', c_run: 'Verunreinigungen suchen', c_busy: 'Berechnung läuft…', c_none: 'Kein solches Ion liegt im Fenster.', c_found: '{n} Ionen im Fenster.', c_tline: 'Ziel: m/q = {mz} u · Zyklotronfrequenz {nu} · MR-TOF-Halbwertsbreite {f1} ppm · Penning-Halbwertsbreite {f2} ppm', c_ion: 'Ion', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: 'Nötiges R', c_mr: 'MR-TOF', c_pt: 'Penning', c_ab: 'Isotopenanteil', c_yes: 'getrennt', c_no: 'überlappt', c_ex: 'Masse extrapoliert', c_plot: 'Simulierte Peaks (gleiche Höhe; reale Ausbeuten weichen ab)', c_plot_mr: 'Peaks im MR-TOF', c_plot_pt: 'Peaks in der Penning-Falle', c_how: 'Berechnungsweise', c_how_text: 'Ionen-m/q = (Summe der Atommassen − q Elektronenmassen) / q, mit Atommassen aus den AME2026-Massenexzessen. Ionisierungsenergien werden für einzelne Atomionen berücksichtigt; molekulare Bindungsenergien (einige eV) werden vernachlässigt. MR-TOF: Peaks gelten als getrennt, wenn das nötige R ≤ dem Auflösungsvermögen ist (Abstand einer Halbwertsbreite). Penning: ν = qeB/(2πm), Halbwertsbreite ≈ 0,8 / Anregungszeit (ein Quadrupolpuls). Die Liste zeigt, welche Ionen nach der Masse möglich sind, nicht, welche entstehen: Das hängt von Chemie, Ionenquelle und Gasreinheit ab.', c_src: 'Datenquellen und weiterführende Literatur', c_cite: 'Bitte die verwendete Massenauswertung und die Daten zitieren.', c_lines: 'Mittellinien', c_shapes: 'Peakformen', c_count_peaks: 'Gezeichnete Peaks', hover_pop: 'Pop-up beim Überfahren', hover_shells: 'Elektronen pro Schale', c_lib: 'Bekannte Gase, Lösungsmittel und ihre Fragmente einbeziehen (C₃F₈, CF₃⁺, …)', c_what: 'Was es ist', c_frag: 'Fragment von', c_all: 'Alle {n} Ionen anzeigen', c_key: 'Peaks nach Nummer', m_title: 'Moleküle und ihre Fragmente', m_pick: 'Molekül', m_type: 'oder Formel eingeben', m_mass: 'Monoisotopische Masse', m_comp: 'Massenanteile', m_frags: 'Häufige Fragmentionen (1+)', m_ion: 'Ion', m_lost: 'Vom Molekül abgespalten', m_bad: 'Atome eingeben, z. B. C3F8 oder C2H5OH.', m_note: 'Die Zeichnung zeigt, welche Atome vorhanden sind; sie ist schematisch und nicht die gemessene Struktur. Fragmentintensitäten hängen von der Ionenquelle ab und werden nicht angegeben.', ame_fail: 'AME2026-Daten konnten nicht geladen werden.'});
  Object.assign(CONT_UI.ja, {c_intro: 'MR-TOF やペニングトラップで、目的のイオンの近くに現れる分子イオンや他の電荷状態のイオンはどれでしょうか。目的イオン、存在しうる元素、装置の設定を選んでください。', c_target: '目的イオンの元素', c_typed: '目的核種を入力', c_nucleus: '目的核種', c_nucleus_hint: '例：132Sn、Sn-132m、133Cs2+', c_nucleus_bad: '認識できません。元素記号または元素名と質量数を入力してください。', c_nucleus_noa: 'AME2026 に {el}（A = {a}）の質量はありません。', c_nucleus_nostate: 'NUBASE2026 にはこの核種の状態「{s}」がないため、基底状態を使用します。', c_state: '状態', c_ground: '基底状態', c_custom: 'エネルギーを指定', c_attach: '目的イオンが分子の場合に付く原子（任意）', c_attach_bad: 'F、OH、F2、19F のように原子を入力してください。', c_combine: 'プリセットを重ねて追加', c_clear: 'クリア', c_now: '目的イオン', c_mass: '中性質量', c_p_hyd: '水素化物', c_p_water: '水クラスター', c_p_fl: 'フッ化物', c_p_cl: '塩化物', c_p_bri: '臭化物・ヨウ化物', c_p_nc: '窒化物・炭化物', c_p_s: '硫化物・硫酸塩', c_p_fc: 'フルオロカーボン（CF₄）', c_p_ng: 'Ar・Kr・Xe 付加物', c_p_cc: '炭素クラスター', c_p_al: 'アルカリ付加物', c_a: '質量数 A', c_q: '電荷状態 q', c_exc: '核異性体のエネルギー (keV)', c_elements: '分子を作りうる元素（それぞれの最大原子数）', c_add: '他の元素を追加（元素名または記号）', c_count: '個数', c_addbtn: '追加', c_remove: '削除', c_unknown: 'その名前または記号の元素はありません。', c_noiso: '{el} には天然同位体がないため、構成要素にできません。目的イオンとして選ぶか、「中心核種」の設定を使ってください。', c_trunc: '組み合わせが多すぎるため、検索を途中で打ち切りました。原子数か元素の数を減らしてください。', c_presets: 'プリセット', c_p_gas: '残留ガス', c_p_ox: '酸化物・水酸化物', c_p_hal: 'ハロゲン化物', c_p_buf: 'バッファーガス', c_p_hc: '炭化水素', c_atoms: '付加する原子の最大数', c_minor: '存在比の小さい同位体を含める（D、¹³C、¹⁸O など）', c_core: '原子が付く中心核種', c_core_none: 'なし（選んだ元素の分子のみ）', c_core_nat: '天然同位体', c_core_all: 'AME2026 の全核種（ビームと反応生成物）', c_qmax: '汚染イオンの最大電荷', c_ppm: '検索範囲 ±（目的イオンの m/q に対する ppm）', c_rmr: 'MR-TOF の質量分解能', c_b: 'ペニングトラップの磁場 B (T)', c_t: '励起時間 (ms)', c_run: '汚染イオンを検索', c_busy: '計算中…', c_none: '範囲内に該当するイオンはありません。', c_found: '範囲内に {n} 種のイオンがあります。', c_tline: '目的イオン：m/q = {mz} u · サイクロトロン周波数 {nu} · MR-TOF 半値全幅 {f1} ppm · ペニング半値全幅 {f2} ppm', c_ion: 'イオン', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: '必要な R', c_mr: 'MR-TOF', c_pt: 'ペニング', c_ab: '同位体の割合', c_yes: '分離可能', c_no: '重なる', c_ex: '質量は外挿値', c_plot: '模擬ピーク（高さは同一。実際の収量は異なります）', c_plot_mr: 'MR-TOF でのピーク', c_plot_pt: 'ペニングトラップでのピーク', c_how: '計算方法', c_how_text: 'イオンの m/q =（原子質量の和 − 電子質量 × q）/ q。原子質量は AME2026 の質量超過から求めます。単原子イオンではイオン化エネルギーを考慮し、分子の結合エネルギー（数 eV）は無視します。MR-TOF：必要な R が装置の分解能以下（半値全幅 1 つ分の間隔）なら分離可能とします。ペニング：ν = qeB/(2πm)、半値全幅 ≈ 0.8 / 励起時間（単一の四重極パルス）。この一覧は質量の点で可能なイオンを示すもので、実際に生成するとは限りません。生成は化学的性質、イオン源、ガスの純度によります。', c_src: 'データの出典と参考文献', c_cite: '使用した質量評価とデータを引用してください。', c_lines: '中心線', c_shapes: 'ピーク形状', c_count_peaks: '表示するピーク数', hover_pop: 'ポインターを重ねて表示', hover_shells: '殻ごとの電子数', c_lib: '既知のガス・溶剤とそのフラグメントを含める（C₃F₈、CF₃⁺ など）', c_what: '名称・由来', c_frag: 'フラグメント、親分子：', c_all: '全 {n} イオンを表示', c_key: '番号とピークの対応', m_title: '分子とそのフラグメント', m_pick: '分子', m_type: 'または化学式を入力', m_mass: 'モノアイソトピック質量', m_comp: '質量組成', m_frags: '代表的なフラグメントイオン（1+）', m_ion: 'イオン', m_lost: '分子から失われた部分', m_bad: 'C3F8 や C2H5OH のように入力してください。', m_note: '図は含まれる原子を示す模式図で、実測の構造ではありません。フラグメントの強度はイオン源によるため、示していません。', ame_fail: 'AME2026 のデータを読み込めませんでした。'});
  Object.assign(CONT_UI.fr, {c_intro: 'Quels ions moléculaires ou autres états de charge sont proches de l’ion étudié dans un MR-TOF ou un piège de Penning ? Choisissez la cible, les éléments possibles et les réglages de l’instrument.', c_target: 'Élément cible', c_typed: 'Saisir le noyau cible', c_nucleus: 'Noyau cible', c_nucleus_hint: 'p. ex. 132Sn, Sn-132m, 133Cs2+', c_nucleus_bad: 'Non reconnu : saisissez le symbole ou le nom de l’élément avec le nombre de masse.', c_nucleus_noa: 'Pas de masse AME2026 pour {el} avec A = {a}.', c_nucleus_nostate: 'NUBASE2026 ne donne pas d’état « {s} » pour ce noyau ; l’état fondamental est utilisé.', c_state: 'État', c_ground: 'état fondamental', c_custom: 'énergie choisie', c_attach: 'La cible est une molécule avec (facultatif)', c_attach_bad: 'Saisissez des atomes, p. ex. F, OH, F2 ou 19F.', c_combine: 'Cumuler les préréglages', c_clear: 'Effacer', c_now: 'Ion cible', c_mass: 'masse neutre', c_p_hyd: 'Hydrures', c_p_water: 'Agrégats d’eau', c_p_fl: 'Fluorures', c_p_cl: 'Chlorures', c_p_bri: 'Bromures / iodures', c_p_nc: 'Nitrures / carbures', c_p_s: 'Sulfures / sulfates', c_p_fc: 'Fluorocarbures (CF₄)', c_p_ng: 'Adduits Ar, Kr, Xe', c_p_cc: 'Agrégats de carbone', c_p_al: 'Adduits alcalins', c_a: 'Nombre de masse A', c_q: 'État de charge q', c_exc: 'Énergie de l’isomère (keV)', c_elements: 'Éléments pouvant former des molécules (nombre maximal d’atomes de chacun)', c_add: 'Ajouter un autre élément (nom ou symbole)', c_count: 'Nombre', c_addbtn: 'Ajouter', c_remove: 'Retirer', c_unknown: 'Aucun élément ne porte ce nom ou ce symbole.', c_noiso: '{el} n’a pas d’isotope naturel et ne peut donc pas servir de constituant. Choisissez-le comme cible ou utilisez l’option « nucléide central ».', c_trunc: 'Trop de combinaisons : la recherche a été interrompue. Réduisez le nombre d’atomes ou d’éléments.', c_presets: 'Préréglages', c_p_gas: 'Gaz résiduel', c_p_ox: 'Oxydes / hydroxydes', c_p_hal: 'Halogénures', c_p_buf: 'Gaz tampon', c_p_hc: 'Hydrocarbures', c_atoms: 'Nombre maximal d’atomes liés', c_minor: 'Inclure les isotopes rares (p. ex. D, ¹³C, ¹⁸O)', c_core: 'Nucléide central auquel les atomes se lient', c_core_none: 'Aucun (molécules des éléments choisis seulement)', c_core_nat: 'Isotopes naturels', c_core_all: 'Tout nucléide AME2026 (faisceau et produits de réaction)', c_qmax: 'Charge maximale du contaminant', c_ppm: 'Fenêtre de recherche ± (ppm du m/q cible)', c_rmr: 'Pouvoir de résolution en masse du MR-TOF', c_b: 'Champ B du piège de Penning (T)', c_t: 'Durée d’excitation (ms)', c_run: 'Chercher les contaminants', c_busy: 'Calcul en cours…', c_none: 'Aucun ion de ce type dans la fenêtre.', c_found: '{n} ions dans la fenêtre.', c_tline: 'Cible : m/q = {mz} u · fréquence cyclotron {nu} · largeur à mi-hauteur MR-TOF {f1} ppm · Penning {f2} ppm', c_ion: 'Ion', c_mz: 'm/q (u)', c_dppm: 'Δ (ppm)', c_dnu: 'Δν (Hz)', c_need: 'R nécessaire', c_mr: 'MR-TOF', c_pt: 'Penning', c_ab: 'Fraction isotopique', c_yes: 'séparé', c_no: 'recouvrement', c_ex: 'masse extrapolée', c_plot: 'Pics simulés (hauteurs égales ; les rendements réels diffèrent)', c_plot_mr: 'Pics vus par le MR-TOF', c_plot_pt: 'Pics vus par le piège de Penning', c_how: 'Méthode de calcul', c_how_text: 'm/q de l’ion = (somme des masses atomiques − q masses d’électron) / q, avec les masses atomiques tirées des excès de masse AME2026. Les énergies d’ionisation sont prises en compte pour les ions atomiques seuls ; les énergies de liaison moléculaires (quelques eV) sont négligées. MR-TOF : deux pics sont séparés si le R nécessaire ≤ votre pouvoir de résolution (écart d’une largeur à mi-hauteur). Penning : ν = qeB/(2πm) et largeur ≈ 0,8 / durée d’excitation (une seule impulsion quadripolaire). La liste indique les ions possibles d’après leur masse, non ceux qui sont produits : cela dépend de la chimie, de la source d’ions et de la pureté du gaz.', c_src: 'Sources des données et lectures complémentaires', c_cite: 'Veuillez citer l’évaluation des masses et les données utilisées.', c_lines: 'Lignes centrales', c_shapes: 'Formes des pics', c_count_peaks: 'Pics tracés', hover_pop: 'Fenêtre au survol', hover_shells: 'Électrons par couche', c_lib: 'Inclure les gaz et solvants connus et leurs fragments (C₃F₈, CF₃⁺, …)', c_what: 'Nature', c_frag: 'fragment de', c_all: 'Afficher les {n} ions', c_key: 'Pics par numéro', m_title: 'Molécules et leurs fragments', m_pick: 'Molécule', m_type: 'ou saisir une formule', m_mass: 'Masse monoisotopique', m_comp: 'Composition en masse', m_frags: 'Ions fragments courants (1+)', m_ion: 'Ion', m_lost: 'Perdu par la molécule', m_bad: 'Saisissez des atomes, p. ex. C3F8 ou C2H5OH.', m_note: 'Le dessin montre les atomes présents ; il est schématique et ne représente pas la structure mesurée. Les intensités des fragments dépendent de la source d’ions et ne sont pas données.', ame_fail: 'Les données AME2026 n’ont pas pu être chargées.'});
  CONT_UI.en.ame_fail = 'AME2026 data could not be loaded.'; CONT_UI.zh.ame_fail = '无法加载 AME2026 数据。';
  // Panel title and introduction (same text as layouts/_partials/zg/periodic-table.html), so that they follow the language menu.
  Object.assign(CONT_UI.en, {p_title: 'Periodic table & origin of the elements', p_intro: 'Colour the table by chemical block, by astrophysical origin (several sources per element), by state or as a property heat map; then play the origin highlight game.'});
  Object.assign(CONT_UI.zh, {p_title: '元素周期表与元素的起源', p_intro: '按化学族块、天体物理起源（一个元素可有多个来源）、物态或某个性质的热图给周期表着色，然后玩“元素起源”高亮游戏。'});
  Object.assign(CONT_UI.fi, {p_title: 'Jaksollinen järjestelmä ja alkuaineiden alkuperä', p_intro: 'Väritä taulukko kemiallisen lohkon, tähtitieteellisen alkuperän (useita lähteitä alkuainetta kohti), olomuodon tai ominaisuuden lämpökartan mukaan ja pelaa alkuperäpeli.'});
  Object.assign(CONT_UI.de, {p_title: 'Periodensystem & Herkunft der Elemente', p_intro: 'Das Periodensystem nach chemischem Block, astrophysikalischer Herkunft (mehrere Quellen je Element), Aggregatzustand oder als Eigenschafts-Heatmap einfärben und das Herkunftsspiel spielen.'});
  Object.assign(CONT_UI.ja, {p_title: '周期表と元素の起源', p_intro: '化学ブロック、天体物理的な起源（元素ごとに複数）、状態、または物性のヒートマップで色分けし、起源ハイライトゲームで遊べます。'});
  Object.assign(CONT_UI.fr, {p_title: 'Tableau périodique et origine des éléments', p_intro: 'Colorez les éléments selon leur bloc chimique, leur origine astrophysique, leur état ou une propriété physique. Explorez ensuite leurs origines avec le jeu de repérage.'});
  // Strings of the many-element Bonding builder.
  const BOND_KEYS = ['bond_intro', 'b_el', 'b_add', 'b_remove', 'b_net', 'b_known', 'b_known_none', 'b_pred', 'b_pred_none', 'b_mass', 'b_real', 'b_lookup', 'b_problem', 'b_steps', 'b_go', 'b_refs', 'b_try', 'b_subset'];
  const BOND_UI = {
    en: ['Choose two to six elements. The network shows the bond type of every pair, and below it are known compounds and all charge-balanced formulas of these elements.', 'Element', 'Add element', 'Remove', 'Bond network: Δχ of every pair', 'Known compounds of these elements', 'None in the built-in list. Use the database links below.', 'Charge-balanced formulas with every element', 'No charge-balanced formula up to 14 atoms from the listed oxidation states.', 'Mass and fragments', 'known', 'Search databases for', 'How to find a problem compound (unknown peak or contaminant)',
      ['Convert the peak to m/z and note its uncertainty and charge state.', 'List what can be in the beam line: buffer gas, residual gas (H, C, N, O), cleaning solvents, fluorinated gases or oils (C, F), target and ion-source materials.', 'Choose those elements here and press the button below: the Contaminants tab lists every combination near your target mass.', 'Check the isotope pattern: Cl, Br, S and metals must also show their other isotopes in the natural ratio.', 'Look for the usual fragments of the parent molecule, and compare with the mass spectra in the NIST WebBook.', 'Confirm by changing one thing: another gas, a bake-out, a different charge state or a longer flight time.'],
      'Search these elements in Contaminants', 'References', 'Try', 'uses only some of the elements'],
    zh: ['选择两到六种元素。网络图给出每一对元素的键型，下方列出已知化合物以及这些元素的全部电荷平衡化学式。', '元素', '添加元素', '移除', '成键网络：每对元素的 Δχ', '这些元素的已知化合物', '内置列表中没有，请使用下方数据库链接。', '含全部所选元素的电荷平衡化学式', '按所列氧化态，14 个原子以内没有电荷平衡的化学式。', '质量与碎片', '已知', '在数据库中检索', '如何查找问题化合物（未知峰或污染离子）',
      ['将峰换算为 m/z，并记下不确定度和电荷态。', '列出束线中可能存在的物质：缓冲气体、残余气体（H、C、N、O）、清洗溶剂、含氟气体或油（C、F）、靶和离子源材料。', '在此选择这些元素并按下方按钮：“污染离子”页会列出目标质量附近的所有组合。', '检查同位素分布：Cl、Br、S 和金属还应按天然比例出现其他同位素。', '寻找母体分子的常见碎片，并与 NIST WebBook 质谱比较。', '改变一个条件加以确认：更换气体、烘烤、改变电荷态或延长飞行时间。'],
      '在“污染离子”中检索这些元素', '参考文献', '试试', '只含部分所选元素'],
    fi: ['Valitse kahdesta kuuteen alkuainetta. Verkko näyttää jokaisen parin sidostyypin; alla ovat tunnetut yhdisteet ja kaikki varaustasapainoiset kaavat.', 'Alkuaine', 'Lisää alkuaine', 'Poista', 'Sidosverkko: jokaisen parin Δχ', 'Näiden alkuaineiden tunnetut yhdisteet', 'Ei sisäisessä luettelossa. Käytä alla olevia tietokantalinkkejä.', 'Varaustasapainoiset kaavat, joissa on kaikki alkuaineet', 'Ei varaustasapainoista kaavaa 14 atomiin asti.', 'Massa ja fragmentit', 'tunnettu', 'Hae tietokannoista', 'Ongelmayhdisteen etsiminen (tuntematon piikki tai epäpuhtaus)',
      ['Muunna piikki m/z-arvoksi ja kirjaa epävarmuus ja varaustila.', 'Luettele mahdolliset aineet: puskurikaasu, jäännöskaasu (H, C, N, O), liuottimet, fluoratut kaasut tai öljyt (C, F), kohtio- ja ionilähdemateriaalit.', 'Valitse alkuaineet tässä ja paina alla olevaa painiketta: Epäpuhtaudet-välilehti luettelee yhdistelmät kohdemassan lähellä.', 'Tarkista isotooppikuvio: Cl, Br, S ja metallit näkyvät myös muina isotooppeina luonnollisessa suhteessa.', 'Etsi emomolekyylin tavalliset fragmentit ja vertaa NIST WebBookin massaspektreihin.', 'Varmista muuttamalla yhtä asiaa: kaasu, kuumennus, varaustila tai lentoaika.'],
      'Hae näitä alkuaineita epäpuhtauksista', 'Viitteet', 'Kokeile', 'sisältää vain osan alkuaineista'],
    de: ['Zwei bis sechs Elemente wählen. Das Netz zeigt den Bindungstyp jedes Paares; darunter stehen bekannte Verbindungen und alle ladungsneutralen Formeln.', 'Element', 'Element hinzufügen', 'Entfernen', 'Bindungsnetz: Δχ jedes Paares', 'Bekannte Verbindungen dieser Elemente', 'Keine in der eingebauten Liste. Bitte die Datenbank-Links unten nutzen.', 'Ladungsneutrale Formeln mit allen Elementen', 'Keine ladungsneutrale Formel bis 14 Atome aus den gelisteten Oxidationsstufen.', 'Masse und Fragmente', 'bekannt', 'In Datenbanken suchen:', 'Eine Störverbindung finden (unbekannter Peak oder Verunreinigung)',
      ['Den Peak in m/z umrechnen; Unsicherheit und Ladungszustand notieren.', 'Mögliche Stoffe auflisten: Puffergas, Restgas (H, C, N, O), Lösungsmittel, fluorierte Gase oder Öle (C, F), Target- und Ionenquellenmaterial.', 'Diese Elemente hier wählen und den Knopf unten drücken: Der Reiter „Verunreinigungen“ listet jede Kombination nahe der Zielmasse.', 'Isotopenmuster prüfen: Cl, Br, S und Metalle müssen auch ihre anderen Isotope im natürlichen Verhältnis zeigen.', 'Übliche Fragmente des Muttermoleküls suchen und mit Massenspektren im NIST WebBook vergleichen.', 'Durch eine einzelne Änderung bestätigen: anderes Gas, Ausheizen, anderer Ladungszustand oder längere Flugzeit.'],
      'Diese Elemente bei „Verunreinigungen“ suchen', 'Literatur', 'Beispiele', 'enthält nur einen Teil der Elemente'],
    ja: ['2～6 種類の元素を選択します。ネットワークは各組の結合の種類を示し、その下に既知の化合物と電荷の釣り合う化学式を表示します。', '元素', '元素を追加', '削除', '結合ネットワーク：各組の Δχ', 'これらの元素の既知化合物', '内蔵リストにはありません。下のデータベースリンクを利用してください。', '全元素を含む電荷の釣り合う化学式', '記載の酸化数では 14 原子以内に電荷の釣り合う化学式がありません。', '質量とフラグメント', '既知', 'データベースで検索', '問題となる化合物の探し方（未知ピーク・汚染イオン）',
      ['ピークを m/z に換算し、不確かさと電荷状態を記録します。', '存在しうる物質を挙げます：バッファーガス、残留ガス（H、C、N、O）、洗浄溶剤、フッ素系ガスや油（C、F）、標的・イオン源の材料。', 'その元素をここで選び、下のボタンを押すと、「汚染イオン」タブに目的イオンの質量付近の組み合わせが表示されます。', '同位体パターンを確認します：Cl、Br、S、金属では他の同位体も天然比で現れます。', '親分子の代表的なフラグメントを探し、NIST WebBook の質量スペクトルと比較します。', '条件を一つ変えて確認します：ガス、ベーキング、電荷状態、飛行時間。'],
      'これらの元素を「汚染イオン」タブで検索', '参考文献', '例', '一部の元素のみを含む'],
    fr: ['Choisissez deux à six éléments. Le réseau montre le type de liaison de chaque paire ; en dessous, les composés connus et toutes les formules neutres.', 'Élément', 'Ajouter un élément', 'Retirer', 'Réseau de liaisons : Δχ de chaque paire', 'Composés connus de ces éléments', 'Aucun dans la liste intégrée. Utilisez les liens ci-dessous.', 'Formules neutres contenant tous les éléments', 'Aucune formule neutre jusqu’à 14 atomes avec les degrés d’oxydation listés.', 'Masse et fragments', 'connu', 'Chercher dans les bases', 'Trouver un composé gênant (pic inconnu ou contaminant)',
      ['Convertir le pic en m/z ; noter l’incertitude et l’état de charge.', 'Lister ce qui peut être présent : gaz tampon, gaz résiduel (H, C, N, O), solvants, gaz ou huiles fluorés (C, F), matériaux de cible et de source.', 'Choisir ces éléments ici puis cliquer sur le bouton ci-dessous : l’onglet Contaminants liste toutes les combinaisons proches de la masse cible.', 'Vérifier le motif isotopique : Cl, Br, S et les métaux doivent montrer leurs autres isotopes dans le rapport naturel.', 'Chercher les fragments habituels de la molécule mère et comparer aux spectres du NIST WebBook.', 'Confirmer en changeant un seul paramètre : gaz, étuvage, état de charge ou temps de vol.'],
      'Chercher ces éléments dans Contaminants', 'Références', 'Essayer', 'ne contient qu’une partie des éléments']
  };
  const BOND_REFS = [
    ['L. Pauling, The nature of the chemical bond. IV. The energy of single bonds and the relative electronegativity of atoms, J. Am. Chem. Soc. 54, 3570 (1932)', 'https://doi.org/10.1021/ja01348a011'],
    ['P. Karen, P. McArdle and J. Takats, Comprehensive definition of oxidation state (IUPAC Recommendations 2016), Pure Appl. Chem. 88, 831 (2016)', 'https://doi.org/10.1515/pac-2015-1204'],
    ['D. W. Davies et al., Computational screening of all stoichiometric inorganic materials, Chem 1, 617 (2016)', 'https://doi.org/10.1016/j.chempr.2016.09.010'],
    ['T. Kind and O. Fiehn, Seven golden rules for heuristic filtering of molecular formulas obtained by accurate mass spectrometry, BMC Bioinformatics 8, 105 (2007)', 'https://doi.org/10.1186/1471-2105-8-105'],
    ['S. Kim et al., PubChem 2023 update, Nucleic Acids Res. 51, D1373 (2023)', 'https://doi.org/10.1093/nar/gkac956'],
    ['A. Jain et al., The Materials Project, APL Mater. 1, 011002 (2013)', 'https://doi.org/10.1063/1.4812323'],
    ['NIST Chemistry WebBook: mass spectra and ion thermochemistry', 'https://webbook.nist.gov/chemistry/']];
  const BOND_COLOUR = {nonpolar: '#2e8b57', polar: '#2b59c3', ionic: '#c2510c', none: '#8a94a3'}, BOND_DASH = {nonpolar: null, polar: '9 4', ionic: '2 5', none: '1 7'};
  // Instrument settings, timing columns and simulated spectrum of the Contaminants tab.
  const MRT_KEYS = "x_set x_calc x_tof x_width x_lap x_laps x_t0 x_grow x_sep x_thr x_ptn x_rpt x_ptcalc x_reset x_nsep x_hard x_v_tof x_zoom x_auto x_counts x_n x_ratio x_sum x_again x_ycount x_axis x_curve x_r_l x_dt_l x_log x_need x_pair x_use x_never x_c_tof x_c_dt x_c_sep x_c_ov x_c_w x_c_lap x_c_dl x_c_mint x_c_minl x_c_ptt x_ref x_g_mr x_g_pt x_g_info x_cand x_how c_plot b_scale m_spec".split(' '), MRT_UI = {
    en: ["Instrument settings (results follow at once)", "Calculate R from time of flight and width", "Time of flight of the ion of interest (µs)", "Peak width, FWHM (µs)", "Time of one lap (µs)", "Laps", "Time offset t₀ (µs)", "Extra width per lap (ps)", "Separated from", "Flight before and after the laps: {t} µs", "Penning trap", "Penning trap resolving power", "Calculate R from field and excitation time", "Reset settings", "{n} of {k} separated", "Hardest ion to separate", "Time-of-flight peaks (MR-TOF)", "Zoom", "all drawn peaks", "Simulated counts", "Counts in the main peak", "Each contaminant relative to the main peak", "Sum curve", "New sample", "Counts per bin", "Time of flight − ion of interest", "What more laps bring", "Resolving power", "Time difference and width", "Log scale", "needed", "Compare with", "Use the fewest laps", "not at any number of laps", "TOF (µs)", "ΔT to ref. (µs)", "Separation (FWHM)", "Overlap (%)", "Width (µs)", "One lap (µs)", "Lap difference", "Shortest TOF to separate (µs)", "Fewest laps to separate", "Shortest excitation (ms)", "ref.", "MR-TOF columns", "Penning columns", "Composition columns", "These are candidates by mass, not identified peaks.", "Timing: t = t_d + t₀ + laps × lap time. t₀ is the flight outside the laps and t_d the electronic delay; everything except t_d scales with √(m/q). Resolving power: R = (t − t_d) / (2 × FWHM). With the check box off, the width follows from R; with it on, R follows from the width you enter. Fewest laps and shortest time of flight assume that the ion bunch keeps its present width (plus the extra width per lap) and that both ions are on the same lap. The exit mirror opens half a lap before the ion of interest leaves, so ions with a clearly different m/q leave on another lap and can fall on top of it; the Laps column shows this. Overlap is the shared area of two equal Gaussian peaks: 24 % at a distance of one FWHM.", "Simulated peaks (heights are assumed; real yields differ)", "Electronegativity difference on one scale", "Fragment positions in m/z (heights carry no meaning)"],
    zh: ["仪器参数（结果即时更新）", "由飞行时间和峰宽计算 R", "目标离子的飞行时间 (µs)", "峰宽，半高宽 (µs)", "单圈时间 (µs)", "圈数", "时间零点偏移 t₀ (µs)", "每圈额外展宽 (ps)", "可分辨的最小间隔", "圈外飞行时间：{t} µs", "彭宁阱", "彭宁阱分辨本领", "由磁场和激发时间计算 R", "恢复默认参数", "{k} 个中可分辨 {n} 个", "最难分开的离子", "飞行时间峰 (MR-TOF)", "缩放", "全部所绘峰", "模拟计数", "主峰计数", "每种污染离子与主峰之比", "总和曲线", "重新抽样", "每道计数", "飞行时间 − 目标离子", "增加圈数的效果", "分辨本领", "时间差与峰宽", "对数坐标", "所需", "对比离子", "采用最少圈数", "任何圈数都无法分开", "飞行时间 (µs)", "与参考的 ΔT (µs)", "间隔（半高宽）", "重叠 (%)", "峰宽 (µs)", "单圈时间 (µs)", "圈数差", "分开所需最短飞行时间 (µs)", "分开所需最少圈数", "最短激发时间 (ms)", "参考", "MR-TOF 列", "彭宁阱列", "组成列", "这些是按质量列出的候选离子，并非已鉴定的峰。", "计时：t = t_d + t₀ + 圈数 × 单圈时间。t₀ 为圈外飞行时间，t_d 为电子学延迟；除 t_d 外都与 √(m/q) 成正比。分辨本领：R = (t − t_d) / (2 × 半高宽)。未勾选时峰宽由 R 得出；勾选后 R 由输入的峰宽得出。最少圈数和最短飞行时间假设离子团保持当前宽度（加上每圈额外展宽），并且两种离子处于同一圈。出口反射镜在目标离子离开前半圈打开，因此 m/q 明显不同的离子会在另一圈离开，并可能与目标峰重叠；“圈数”列会显示这一点。重叠是两个相同高斯峰的共有面积：相距一个半高宽时为 24 %。", "模拟峰形（峰高为假设值；实际产额不同）", "电负性差标尺", "碎片的 m/z 位置（高度没有意义）"],
    fi: ["Laitteen asetukset (tulokset päivittyvät heti)", "Laske R lentoajasta ja leveydestä", "Tutkittavan ionin lentoaika (µs)", "Piikin leveys, FWHM (µs)", "Yhden kierroksen aika (µs)", "Kierrokset", "Aikasiirtymä t₀ (µs)", "Lisäleveys kierrosta kohti (ps)", "Erottuu, kun etäisyys on", "Lento ennen kierroksia ja niiden jälkeen: {t} µs", "Penningin loukku", "Penningin loukun erotuskyky", "Laske R kentästä ja viritysajasta", "Palauta asetukset", "{n}/{k} erottuu", "Vaikeimmin erotettava ioni", "Lentoaikapiikit (MR-TOF)", "Zoomaus", "kaikki piirretyt piikit", "Simuloidut pulssimäärät", "Pääpiikin pulssit", "Kukin epäpuhtaus suhteessa pääpiikkiin", "Summakäyrä", "Uusi otos", "Pulsseja kanavaa kohti", "Lentoaika − tutkittava ioni", "Mitä lisäkierrokset tuovat", "Erotuskyky", "Aikaero ja leveys", "Logaritminen asteikko", "tarvitaan", "Vertaa ioniin", "Käytä pienintä kierrosmäärää", "ei millään kierrosmäärällä", "Lentoaika (µs)", "ΔT viitteeseen (µs)", "Etäisyys (FWHM)", "Päällekkäisyys (%)", "Leveys (µs)", "Yksi kierros (µs)", "Kierrosero", "Lyhin erottava lentoaika (µs)", "Vähiten kierroksia erotukseen", "Lyhin viritysaika (ms)", "viite", "MR-TOF-sarakkeet", "Penning-sarakkeet", "Koostumussarakkeet", "Nämä ovat massan mukaisia ehdokkaita, eivät tunnistettuja piikkejä.", "Ajoitus: t = t_d + t₀ + kierrokset × kierrosaika. t₀ on lento kierrosten ulkopuolella ja t_d elektroniikan viive; kaikki paitsi t_d on verrannollinen suureeseen √(m/q). Erotuskyky: R = (t − t_d) / (2 × FWHM). Kun valintaruutu on tyhjä, leveys lasketaan R:stä; kun se on valittu, R lasketaan antamastasi leveydestä. Pienin kierrosmäärä ja lyhin lentoaika olettavat, että ionipaketin leveys pysyy nykyisenä (lisättynä kierroskohtaisella lisäleveydellä) ja että ionit ovat samalla kierroksella. Ulostulopeili avautuu puoli kierrosta ennen tutkittavan ionin lähtöä, joten ionit, joiden m/q on selvästi erilainen, lähtevät eri kierroksella ja voivat osua sen päälle; Kierrokset-sarake näyttää tämän. Päällekkäisyys on kahden samanlaisen Gaussin piikin yhteinen pinta-ala: 24 % yhden FWHM:n etäisyydellä.", "Simuloidut piikit (korkeudet ovat oletuksia; todelliset tuotot vaihtelevat)", "Elektronegatiivisuusero yhdellä asteikolla", "Fragmenttien m/z-paikat (korkeuksilla ei ole merkitystä)"],
    de: ["Geräteeinstellungen (Ergebnisse folgen sofort)", "R aus Flugzeit und Breite berechnen", "Flugzeit des gesuchten Ions (µs)", "Peakbreite, Halbwertsbreite (µs)", "Zeit für einen Umlauf (µs)", "Umläufe", "Zeitversatz t₀ (µs)", "Zusatzbreite pro Umlauf (ps)", "Getrennt ab", "Flug vor und nach den Umläufen: {t} µs", "Penning-Falle", "Auflösungsvermögen der Penning-Falle", "R aus Feld und Anregungszeit berechnen", "Zurücksetzen", "{n} von {k} getrennt", "Am schwersten zu trennen", "Flugzeit-Peaks (MR-TOF)", "Zoom", "alle gezeichneten Peaks", "Simulierte Zählung", "Ereignisse im Hauptpeak", "Jede Verunreinigung relativ zum Hauptpeak", "Summenkurve", "Neue Stichprobe", "Ereignisse pro Kanal", "Flugzeit − gesuchtes Ion", "Was mehr Umläufe bringen", "Auflösungsvermögen", "Zeitdifferenz und Breite", "Logarithmisch", "nötig", "Vergleichen mit", "Kleinste Umlaufzahl nehmen", "bei keiner Umlaufzahl", "Flugzeit (µs)", "ΔT zur Ref. (µs)", "Abstand (Halbwertsbreiten)", "Überlapp (%)", "Breite (µs)", "Ein Umlauf (µs)", "Umlaufdifferenz", "Kürzeste Flugzeit zur Trennung (µs)", "Kleinste Umlaufzahl zur Trennung", "Kürzeste Anregung (ms)", "Ref.", "MR-TOF-Spalten", "Penning-Spalten", "Spalten zur Zusammensetzung", "Dies sind nach der Masse mögliche Kandidaten, keine identifizierten Peaks.", "Zeiten: t = t_d + t₀ + Umläufe × Umlaufzeit. t₀ ist der Flug außerhalb der Umläufe, t_d die elektronische Verzögerung; alles außer t_d skaliert mit √(m/q). Auflösungsvermögen: R = (t − t_d) / (2 × Halbwertsbreite). Ohne Häkchen folgt die Breite aus R, mit Häkchen folgt R aus der eingegebenen Breite. Kleinste Umlaufzahl und kürzeste Flugzeit setzen voraus, dass das Ionenpaket seine jetzige Breite behält (plus Zusatzbreite pro Umlauf) und beide Ionen im selben Umlauf sind. Der Ausgangsspiegel öffnet einen halben Umlauf, bevor das gesuchte Ion austritt; Ionen mit deutlich anderem m/q treten daher in einem anderen Umlauf aus und können auf dem gesuchten Peak liegen. Das zeigt die Spalte Umläufe. Überlapp ist die gemeinsame Fläche zweier gleicher Gauß-Peaks: 24 % bei einer Halbwertsbreite Abstand.", "Simulierte Peaks (angenommene Höhen; reale Ausbeuten weichen ab)", "Elektronegativitätsdifferenz auf einer Skala", "Lage der Fragmente in m/z (die Höhe hat keine Bedeutung)"],
    ja: ["装置の設定（結果はすぐに更新）", "飛行時間と幅から R を計算", "目的イオンの飛行時間 (µs)", "ピーク幅、半値全幅 (µs)", "1 周の時間 (µs)", "周回数", "時間オフセット t₀ (µs)", "1 周ごとの追加の広がり (ps)", "分離とみなす間隔", "周回以外の飛行時間：{t} µs", "ペニングトラップ", "ペニングトラップの分解能", "磁場と励起時間から R を計算", "設定を戻す", "{k} 個中 {n} 個を分離", "最も分離しにくいイオン", "飛行時間のピーク (MR-TOF)", "ズーム", "描いたすべてのピーク", "模擬カウント", "主ピークのカウント数", "主ピークに対する各汚染イオンの比", "合計曲線", "再サンプリング", "ビンごとのカウント", "飛行時間 − 目的イオン", "周回数を増やす効果", "分解能", "時間差と幅", "対数目盛", "必要", "比較するイオン", "最少の周回数にする", "周回数を増やしても不可", "飛行時間 (µs)", "基準との ΔT (µs)", "間隔（半値全幅）", "重なり (%)", "幅 (µs)", "1 周の時間 (µs)", "周回数の差", "分離に必要な最短飛行時間 (µs)", "分離に必要な最少周回数", "最短励起時間 (ms)", "基準", "MR-TOF の列", "ペニングの列", "組成の列", "質量から見た候補であり、同定されたピークではありません。", "時間：t = t_d + t₀ + 周回数 × 1 周の時間。t₀ は周回以外の飛行時間、t_d は電子回路の遅延です。t_d 以外はすべて √(m/q) に比例します。分解能：R = (t − t_d) / (2 × 半値全幅)。チェックなしでは幅を R から求め、チェックありでは入力した幅から R を求めます。最少周回数と最短飛行時間は、バンチが現在の幅（1 周ごとの追加の広がりを加えたもの）を保ち、両方のイオンが同じ周回にあると仮定します。出口ミラーは目的イオンが出る半周前に開くため、m/q が大きく異なるイオンは別の周回で出て、目的のピークに重なることがあります。これは「周回数」の列でわかります。重なりは同じガウス型ピーク 2 本の共有面積で、半値全幅 1 つ分の間隔では 24 % です。", "模擬ピーク（高さは仮定。実際の収量は異なります）", "電気陰性度の差の目盛", "フラグメントの m/z 位置（高さに意味はありません）"],
    fr: ["Réglages de l’instrument (résultats immédiats)", "Calculer R à partir du temps de vol et de la largeur", "Temps de vol de l’ion étudié (µs)", "Largeur du pic à mi-hauteur (µs)", "Durée d’un tour (µs)", "Tours", "Décalage temporel t₀ (µs)", "Élargissement par tour (ps)", "Séparé à partir de", "Vol avant et après les tours : {t} µs", "Piège de Penning", "Pouvoir de résolution du piège de Penning", "Calculer R à partir du champ et de la durée d’excitation", "Réinitialiser", "{n} sur {k} séparés", "Ion le plus difficile à séparer", "Pics en temps de vol (MR-TOF)", "Zoom", "tous les pics tracés", "Comptage simulé", "Coups dans le pic principal", "Chaque contaminant par rapport au pic principal", "Courbe somme", "Nouveau tirage", "Coups par canal", "Temps de vol − ion étudié", "Effet de tours supplémentaires", "Pouvoir de résolution", "Écart de temps et largeur", "Échelle logarithmique", "nécessaire", "Comparer avec", "Prendre le minimum de tours", "à aucun nombre de tours", "Temps de vol (µs)", "ΔT à la réf. (µs)", "Écart (largeurs)", "Recouvrement (%)", "Largeur (µs)", "Un tour (µs)", "Différence de tours", "Temps de vol minimal pour séparer (µs)", "Tours minimaux pour séparer", "Excitation minimale (ms)", "réf.", "Colonnes MR-TOF", "Colonnes Penning", "Colonnes de composition", "Ce sont des candidats d’après la masse, pas des pics identifiés.", "Temps : t = t_d + t₀ + tours × durée d’un tour. t₀ est le vol hors des tours et t_d le retard électronique ; tout sauf t_d varie comme √(m/q). Pouvoir de résolution : R = (t − t_d) / (2 × largeur à mi-hauteur). Case décochée, la largeur découle de R ; case cochée, R découle de la largeur saisie. Le nombre minimal de tours et le temps de vol minimal supposent que le paquet d’ions garde sa largeur actuelle (plus l’élargissement par tour) et que les deux ions sont au même tour. Le miroir de sortie s’ouvre un demi-tour avant la sortie de l’ion étudié : les ions de m/q nettement différent sortent donc à un autre tour et peuvent tomber sur son pic ; la colonne Tours le montre. Le recouvrement est l’aire commune de deux pics gaussiens égaux : 24 % à une largeur à mi-hauteur de distance.", "Pics simulés (hauteurs supposées ; les rendements réels diffèrent)", "Différence d’électronégativité sur une échelle", "Position des fragments en m/z (la hauteur n’a pas de sens)"]};
  for (const l of Object.keys(MRT_UI)) MRT_KEYS.forEach((k, i) => { CONT_UI[l][k] = MRT_UI[l][i]; });
  // Trap simulations (TOF-ICR, PI-ICR, playback) of the Contaminants tab.
  const SIM_KEYS = "s_play s_stop s_progress s_icr s_pi s_axis_icr s_mean s_ionspp s_pr s_ps s_sketch s_phase s_ptpi s_send s_pnote s_exctime s_simnote".split(' '), SIM_UI = {
    en: ["Play", "Stop", "Progress", "TOF-ICR resonance", "PI-ICR phase spots", "Excitation frequency − ν(ion of interest)", "Mean time of flight (µs)", "Ions per point", "Spot radius on the detector (mm)", "Spot width σ (mm)", "sketch, distances enlarged", "Phase difference (°)", "Shortest PI-ICR time (ms)", "Open these ions in the simulation", "Angle = 360° × Δν × time. Angles repeat after each full turn, so a distant ion can land on the same spot. The small mass dependence of the magnetron frequency is neglected.", "Excitation / phase time", "The points are simulated. Dashed: ion of interest alone; solid: all drawn ions together."],
    zh: ["播放", "停止", "进度", "TOF-ICR 共振", "PI-ICR 相位斑点", "激发频率 − ν（目标离子）", "平均飞行时间 (µs)", "每点离子数", "探测器上的斑点半径 (mm)", "斑点宽度 σ (mm)", "示意图，间距已放大", "相位差 (°)", "PI-ICR 最短时间 (ms)", "在模拟中打开这些离子", "角度 = 360° × Δν × 时间。每转一整圈角度重复，因此质量相差较远的离子也可能落在同一位置。忽略了磁控频率对质量的微弱依赖。", "激发 / 相位积累时间", "数据点为模拟结果。虚线：仅目标离子；实线：所绘全部离子。"],
    fi: ["Toista", "Pysäytä", "Edistyminen", "TOF-ICR-resonanssi", "PI-ICR-vaihetäplät", "Viritystaajuus − ν(tutkittava ioni)", "Keskimääräinen lentoaika (µs)", "Ioneja pistettä kohti", "Täplän säde ilmaisimella (mm)", "Täplän leveys σ (mm)", "luonnos, etäisyydet suurennettu", "Vaihe-ero (°)", "Lyhin PI-ICR-aika (ms)", "Avaa nämä ionit simulaatiossa", "Kulma = 360° × Δν × aika. Kulmat toistuvat joka kierroksella, joten massaltaan kaukainen ioni voi osua samaan kohtaan. Magnetronitaajuuden pieni massariippuvuus on jätetty pois.", "Viritys- tai vaiheaika", "Pisteet ovat simuloituja. Katkoviiva: vain tutkittava ioni; yhtenäinen: kaikki piirretyt ionit yhdessä."],
    de: ["Abspielen", "Stopp", "Fortschritt", "TOF-ICR-Resonanz", "PI-ICR-Phasenbild", "Anregungsfrequenz − ν(gesuchtes Ion)", "Mittlere Flugzeit (µs)", "Ionen pro Punkt", "Radius auf dem Detektor (mm)", "Fleckbreite σ (mm)", "Skizze, Abstände vergrößert", "Phasendifferenz (°)", "Kürzeste PI-ICR-Zeit (ms)", "Diese Ionen in der Simulation öffnen", "Winkel = 360° × Δν × Zeit. Winkel wiederholen sich nach jeder vollen Drehung, daher kann ein weit entferntes Ion auf derselben Stelle landen. Die kleine Massenabhängigkeit der Magnetronfrequenz ist vernachlässigt.", "Anregungs- / Phasenzeit", "Die Punkte sind simuliert. Gestrichelt: nur das gesuchte Ion; durchgezogen: alle gezeichneten Ionen zusammen."],
    ja: ["再生", "停止", "進み具合", "TOF-ICR 共鳴", "PI-ICR の位相スポット", "励起周波数 − ν（目的イオン）", "平均飛行時間 (µs)", "1 点あたりのイオン数", "検出器上のスポット半径 (mm)", "スポット幅 σ (mm)", "概略図、間隔は拡大表示", "位相差 (°)", "PI-ICR の最短時間 (ms)", "このイオンをシミュレーションで開く", "角度 = 360° × Δν × 時間。1 回転ごとに角度は繰り返すため、質量が離れたイオンも同じ位置に来ることがあります。マグネトロン周波数のわずかな質量依存性は無視しています。", "励起・位相蓄積時間", "点は模擬データです。破線は目的イオンのみ、実線は描いたすべてのイオンの合計です。"],
    fr: ["Lire", "Arrêter", "Progression", "Résonance TOF-ICR", "Taches de phase PI-ICR", "Fréquence d’excitation − ν(ion étudié)", "Temps de vol moyen (µs)", "Ions par point", "Rayon de la tache sur le détecteur (mm)", "Largeur σ de la tache (mm)", "schéma, distances agrandies", "Différence de phase (°)", "Temps PI-ICR minimal (ms)", "Ouvrir ces ions dans la simulation", "Angle = 360° × Δν × temps. Les angles se répètent à chaque tour : un ion de masse éloignée peut donc tomber au même endroit. La faible dépendance en masse de la fréquence magnétron est négligée.", "Durée d’excitation / de phase", "Les points sont simulés. Tirets : ion étudié seul ; trait plein : tous les ions tracés ensemble."]};
  for (const l of Object.keys(SIM_UI)) SIM_KEYS.forEach((k, i) => { CONT_UI[l][k] = SIM_UI[l][i]; });
  // MR-TOF timing model: names of its terms (t0 outside the turns, electronic delay) and the width growth.
  const TIME_UI = {
    en: ['Electronic delay t_d (µs)', 'Flight outside the laps t₀ (µs)', 'Width added per lap δt (ps)', 'Limit for many laps', 'Empty t₀: the remainder of the flight time. Typing a width or a width per lap makes R follow from them.'],
    zh: ['电子学延迟 t_d (µs)', '圈外飞行时间 t₀ (µs)', '每圈增加的峰宽 δt (ps)', '圈数很多时的极限', 't₀ 留空时取飞行时间的余数。输入峰宽或每圈峰宽后，R 由它们计算。'],
    fi: ['Elektroniikan viive t_d (µs)', 'Lento kierrosten ulkopuolella t₀ (µs)', 'Leveyden kasvu kierrosta kohti δt (ps)', 'Raja suurella kierrosmäärällä', 'Tyhjä t₀: lentoajan jäännös. Kun annat leveyden tai kierroskohtaisen kasvun, R lasketaan niistä.'],
    de: ['Elektronische Verzögerung t_d (µs)', 'Flug außerhalb der Umläufe t₀ (µs)', 'Zusatzbreite pro Umlauf δt (ps)', 'Grenzwert bei vielen Umläufen', 'Leeres t₀: Rest der Flugzeit. Wird eine Breite oder eine Zusatzbreite eingegeben, folgt R daraus.'],
    ja: ['電子回路の遅延 t_d (µs)', '周回以外の飛行時間 t₀ (µs)', '1 周ごとに増える幅 δt (ps)', '周回数が多いときの極限', 't₀ が空欄のときは飛行時間の余りを使います。幅または 1 周ごとの幅を入力すると、R はそこから計算されます。'],
    fr: ['Retard électronique t_d (µs)', 'Vol hors des tours t₀ (µs)', 'Largeur ajoutée par tour δt (ps)', 'Limite pour de nombreux tours', 't₀ vide : le reste du temps de vol. Saisir une largeur ou un élargissement par tour fait calculer R à partir de ceux-ci.']
  };
  const HAND_UI = {
    en: ['Range by hand', 'Left', 'Right', 'Choose peaks by hand', 'Tick all', 'Untick all', 'Draw this peak'],
    zh: ['手动设定范围', '左端', '右端', '手动选择峰', '全选', '全不选', '绘制此峰'],
    fi: ['Alue käsin', 'Vasen', 'Oikea', 'Valitse piikit käsin', 'Valitse kaikki', 'Poista valinnat', 'Piirrä tämä piikki'],
    de: ['Bereich von Hand', 'Links', 'Rechts', 'Peaks von Hand wählen', 'Alle anhaken', 'Alle abwählen', 'Diesen Peak zeichnen'],
    ja: ['範囲を手動で指定', '左端', '右端', 'ピークを手動で選択', 'すべて選択', 'すべて解除', 'このピークを描く'],
    fr: ['Plage manuelle', 'Gauche', 'Droite', 'Choisir les pics à la main', 'Tout cocher', 'Tout décocher', 'Tracer ce pic']
  };
  const RATIO_UI = {
    en: ['Ratio to the ion of interest', 'Same ratio for all', 'Purity within ±1 FWHM of the ion of interest', 'largest contribution', 'among the drawn ions'],
    zh: ['与目标离子之比', '全部恢复相同比例', '目标离子 ±1 个半高宽内的纯度', '最大污染来源', '仅计入已绘制的离子'],
    fi: ['Suhde tutkittavaan ioniin', 'Sama suhde kaikille', 'Puhtaus ±1 FWHM:n sisällä tutkittavasta ionista', 'suurin osuus', 'piirrettyjen ionien joukossa'],
    de: ['Verhältnis zum gesuchten Ion', 'Gleiches Verhältnis für alle', 'Reinheit innerhalb von ±1 Halbwertsbreite um das gesuchte Ion', 'größter Beitrag', 'unter den gezeichneten Ionen'],
    ja: ['目的イオンに対する比', 'すべて同じ比に戻す', '目的イオンの ±1 半値全幅内の純度', '最大の混入', '描いたイオンのみで計算'],
    fr: ['Rapport à l’ion étudié', 'Même rapport pour tous', 'Pureté à ±1 largeur à mi-hauteur de l’ion étudié', 'plus forte contribution', 'parmi les ions tracés']
  };
  const AXIS_UI = {en: ['Vertical axis', 'linear', 'logarithmic'], zh: ['纵轴', '线性', '对数'], fi: ['Pystyakseli', 'lineaarinen', 'logaritminen'], de: ['Senkrechte Achse', 'linear', 'logarithmisch'], ja: ['縦軸', '線形', '対数'], fr: ['Axe vertical', 'linéaire', 'logarithmique']};
  const PLAY_KEYS = ["g_unit", "g_gap", "g_off", "g_star", "g_next", "g_pair", "g_share", "g_tail", "g_bg", "f_fit", "f_off", "f_one", "f_known", "f_auto", "f_width", "f_title", "f_peak", "f_centre", "f_dev", "f_counts", "f_true", "f_shift", "f_limit", "f_bad", "f_ok", "f_none", "f_twin", "f_repeat", "f_mean", "f_note", "f_wfit", "f_resid", "f_more", "f_poor"], PLAY_UI = {
    en: ["Unit of the axis", "Separations", "off", "from the ion of interest", "between neighbours", "Peak pair", "Shared area", "Tail to later times (× σ)", "Background (counts per bin)", "Fit of the counts", "no fit", "one peak at the ion of interest", "all drawn ions", "find the peaks", "Fit the width too", "Fit result", "Peak", "Centre", "Shift from the true position", "Counts", "true", "Shift of the measured mass of {ion}", "Statistical limit FWHM / (2.355 √N)", "The shift is larger than 3 σ: a peak hidden under this one distorts the measured mass.", "The shift agrees with zero within 3 σ.", "Too few counts for a fit.", "Two or more of these peaks lie so close together that the counts cannot separate them; fit fewer peaks.", "Repeat 100 times", "Mean of {n} repeated measurements: {v} ± {e} keV; scatter of one measurement {s} keV", "Maximum-likelihood fit for Poisson counts; the peak shape is the simulated one. “One peak” uses only the counts within ±2.5 FWHM of the ion of interest, as when nobody knows about the contaminant.", "fitted width / set width", "(counts − fit) / √fit", "Separations of the drawn peaks", "The fit does not describe the counts (χ² far above ndf): peaks are missing or the peak shape is wrong. Do not use its positions."],
    zh: ["横轴单位", "峰间距", "关", "相对目标离子", "相邻峰之间", "峰对", "重叠面积", "后沿拖尾（× σ）", "本底（每道计数）", "计数拟合", "不拟合", "目标离子处单峰", "所有画出的离子", "自动寻峰", "同时拟合峰宽", "拟合结果", "峰", "中心", "相对真实位置的偏移", "计数", "真值", "{ion} 测得质量的偏移", "统计极限 FWHM / (2.355 √N)", "偏移超过 3 σ：藏在该峰下的峰使质量失真。", "偏移在 3 σ 内与零一致。", "计数太少，无法拟合。", "其中有些峰靠得太近，现有计数无法区分；请减少拟合的峰。", "重复 100 次", "{n} 次重复测量的平均：{v} ± {e} keV；单次测量的离散 {s} keV", "对泊松计数的最大似然拟合；峰形与模拟相同。“单峰”只用目标离子 ±2.5 FWHM 内的计数，相当于不知道有污染离子。", "拟合峰宽 / 设定峰宽", "(计数 − 拟合) / √拟合", "所画各峰的间距", "拟合不能描述计数（χ² 远大于 ndf）：缺少峰或峰形不对。请勿使用所得峰位。"],
    fi: ["Akselin yksikkö", "Erotukset", "ei", "tutkittavasta ionista", "naapurien välillä", "Piikkipari", "Yhteinen pinta-ala", "Häntä myöhempiin aikoihin (× σ)", "Tausta (pulssia kanavaa kohti)", "Pulssien sovitus", "ei sovitusta", "yksi piikki tutkittavan ionin kohdalla", "kaikki piirretyt ionit", "etsi piikit", "Sovita myös leveys", "Sovituksen tulos", "Piikki", "Keskikohta", "Siirtymä todellisesta paikasta", "Pulssit", "todellinen", "Mitatun massan siirtymä: {ion}", "Tilastollinen raja FWHM / (2,355 √N)", "Siirtymä on yli 3 σ: tämän piikin alle jäänyt piikki vääristää massaa.", "Siirtymä on nolla 3 σ:n tarkkuudella.", "Liian vähän pulsseja sovitukseen.", "Osa piikeistä on niin lähekkäin, etteivät pulssit erota niitä; sovita vähemmän piikkejä.", "Toista 100 kertaa", "{n} toistetun mittauksen keskiarvo: {v} ± {e} keV; yhden mittauksen hajonta {s} keV", "Suurimman uskottavuuden sovitus Poisson-jakautuneille pulsseille; piikin muoto on sama kuin simulaatiossa. ”Yksi piikki” käyttää vain pulsseja ±2,5 FWHM:n sisällä, kuten silloin kun epäpuhtaudesta ei tiedetä.", "sovitettu leveys / asetettu leveys", "(pulssit − sovitus) / √sovitus", "Piirrettyjen piikkien erotukset", "Sovitus ei kuvaa pulsseja (χ² paljon suurempi kuin ndf): piikkejä puuttuu tai piikin muoto on väärä. Älä käytä sen paikkoja."],
    de: ["Einheit der Achse", "Abstände", "aus", "vom gesuchten Ion", "zwischen Nachbarn", "Peakpaar", "Gemeinsame Fläche", "Ausläufer zu späteren Zeiten (× σ)", "Untergrund (Ereignisse pro Kanal)", "Anpassung an die Ereignisse", "keine Anpassung", "ein Peak beim gesuchten Ion", "alle gezeichneten Ionen", "Peaks suchen", "Auch die Breite anpassen", "Ergebnis der Anpassung", "Peak", "Mitte", "Verschiebung gegen die wahre Lage", "Ereignisse", "wahr", "Verschiebung der gemessenen Masse von {ion}", "Statistische Grenze FWHM / (2,355 √N)", "Die Verschiebung ist größer als 3 σ: Ein verdeckter Peak verfälscht die Masse.", "Die Verschiebung ist innerhalb von 3 σ mit null verträglich.", "Zu wenige Ereignisse für eine Anpassung.", "Einige dieser Peaks liegen so dicht beieinander, dass die Ereignisse sie nicht trennen; weniger Peaks anpassen.", "100-mal wiederholen", "Mittel aus {n} wiederholten Messungen: {v} ± {e} keV; Streuung einer Messung {s} keV", "Maximum-Likelihood-Anpassung für Poisson-verteilte Ereignisse; die Peakform ist die simulierte. „Ein Peak“ nutzt nur Ereignisse innerhalb von ±2,5 FWHM um das gesuchte Ion, als wäre die Verunreinigung unbekannt.", "angepasste Breite / eingestellte Breite", "(Ereignisse − Anpassung) / √Anpassung", "Abstände der gezeichneten Peaks", "Die Anpassung beschreibt die Ereignisse nicht (χ² weit über ndf): Peaks fehlen oder die Peakform stimmt nicht. Die Lagen bitte nicht verwenden."],
    ja: ["横軸の単位", "ピーク間隔", "なし", "目的イオンから", "隣どうし", "ピークの組", "重なり面積", "遅い側の裾（× σ）", "バックグラウンド（1ビンあたり計数）", "計数のフィット", "フィットなし", "目的イオンに1ピーク", "描いた全イオン", "ピークを探す", "幅もフィットする", "フィット結果", "ピーク", "中心", "真の位置からのずれ", "計数", "真値", "{ion} の測定質量のずれ", "統計限界 FWHM / (2.355 √N)", "ずれが 3 σ を超えています。このピークに隠れたピークが質量を狂わせています。", "ずれは 3 σ 以内でゼロと一致します。", "計数が少なすぎてフィットできません。", "近すぎて計数では分離できないピークがあります。フィットするピークを減らしてください。", "100回くり返す", "{n} 回の測定の平均：{v} ± {e} keV、1回の測定のばらつき {s} keV", "ポアソン計数に対する最尤フィット。ピーク形状はシミュレーションと同じです。「1ピーク」は目的イオンの ±2.5 FWHM 内の計数だけを使い、汚染イオンを知らない場合に相当します。", "フィット幅 / 設定幅", "(計数 − フィット) / √フィット", "描いたピークの間隔", "フィットは計数を再現していません（χ² が ndf よりはるかに大きい）。ピークが足りないか、形が違います。得られた位置は使わないでください。"],
    fr: ["Unité de l’axe", "Écarts", "aucun", "depuis l’ion étudié", "entre voisins", "Paire de pics", "Aire commune", "Traîne vers les temps longs (× σ)", "Fond (coups par canal)", "Ajustement des coups", "aucun ajustement", "un pic à l’ion étudié", "tous les ions tracés", "chercher les pics", "Ajuster aussi la largeur", "Résultat de l’ajustement", "Pic", "Centre", "Décalage par rapport à la vraie position", "Coups", "vrai", "Décalage de la masse mesurée de {ion}", "Limite statistique FWHM / (2,355 √N)", "Le décalage dépasse 3 σ : un pic caché sous celui-ci fausse la masse.", "Le décalage est compatible avec zéro à 3 σ.", "Trop peu de coups pour un ajustement.", "Certains de ces pics sont trop proches pour être séparés par les coups ; ajustez moins de pics.", "Répéter 100 fois", "Moyenne de {n} mesures répétées : {v} ± {e} keV ; dispersion d’une mesure {s} keV", "Ajustement par maximum de vraisemblance pour des coups de Poisson ; la forme du pic est celle de la simulation. « Un pic » n’utilise que les coups à ±2,5 FWHM de l’ion étudié, comme si le contaminant était inconnu.", "largeur ajustée / largeur réglée", "(coups − ajustement) / √ajustement", "Écarts des pics tracés", "L’ajustement ne décrit pas les coups (χ² bien supérieur à ndf) : il manque des pics ou leur forme est fausse. N’utilisez pas ses positions."]};
  for (const l of Object.keys(PLAY_UI)) PLAY_KEYS.forEach((k, i) => { CONT_UI[l][k] = PLAY_UI[l][i]; });
  for (const l of Object.keys(AXIS_UI)) ['a_axis', 'a_lin', 'a_log'].forEach((k, i) => { CONT_UI[l][k] = AXIS_UI[l][i]; });
  for (const l of Object.keys(RATIO_UI)) ['r_ratio', 'r_same', 'r_pure', 'r_worst', 'r_drawn'].forEach((k, i) => { CONT_UI[l][k] = RATIO_UI[l][i]; });
  for (const l of Object.keys(HAND_UI)) ['h_range', 'h_left', 'h_right', 'h_pick', 'h_all', 'h_none', 'h_draw'].forEach((k, i) => { CONT_UI[l][k] = HAND_UI[l][i]; });
  for (const l of Object.keys(TIME_UI)) ['x_t0', 'x_out', 'x_grow', 'x_limit', 'x_tip'].forEach((k, i) => { CONT_UI[l][k] = TIME_UI[l][i]; });
  // Kinds of ions in the Contaminants tab, names of the MR-TOF settings, heading of the physics notes.
  const KIND_KEYS = ["i_title", "i_isobar", "i_isomer", "i_mol", "i_life", "i_hand", "i_hint", "i_bad", "i_kind", "i_half", "k_isobar", "k_isomer", "k_atomic", "k_molecule", "k_hand", "i_note", "x_time", "x_wid", "x_width", "x_lap", "x_grow", "x_laps_n", "x_tof", "ph_title", "x_set", "ph_fail"], KIND_UI = {
    en: ["Which ions to look for", "Isobars from AME2026 (same A, same charge)", "Isomers of the same nucleus (NUBASE2026)", "Molecules made of the elements below", "Shortest half-life (ms)", "Add ions by hand", "e.g. 132Sb, 116Sn16O, C3F8, 40Ar 2+", "Not recognised: {x}", "Kind", "Half-life", "isobar", "isomer", "other nuclide or charge", "molecule", "by hand", "Nuclides with a shorter half-life are left out; 0 keeps all. A charge above 1 needs a space: 40Ar 2+.", "Timing of the laps", "Width of the peaks", "Initial bunch width Δt₀, FWHM (ns)", "One lap T of the ion of interest (µs)", "Broadening per lap δt (ps)", "Number of laps N", "Total time of flight t (µs)", "Physics, step by step", "MR-TOF instrument settings and Penning trap", "Physics notes could not be loaded."],
    zh: ["要查找哪些离子", "AME2026 同量异位素（A 相同、电荷相同）", "同一原子核的同核异能态（NUBASE2026）", "由下列元素组成的分子", "最短半衰期 (ms)", "手动添加离子", "例如 132Sb、116Sn16O、C3F8、40Ar 2+", "无法识别：{x}", "类型", "半衰期", "同量异位素", "同核异能态", "其他核素或电荷态", "分子", "手动添加", "半衰期更短的核素不列出；填 0 保留全部。电荷大于 1 时请加空格：40Ar 2+。", "圈数与时间", "峰宽", "初始束团宽度 Δt₀，FWHM (ns)", "目标离子的单圈时间 T (µs)", "每圈展宽 δt (ps)", "圈数 N", "总飞行时间 t (µs)", "物理原理，逐步讲解", "MR-TOF 与彭宁阱仪器设置", "无法加载物理说明。"],
    fi: ["Mitä ioneja etsitään", "Isobaarit, AME2026 (sama A, sama varaus)", "Saman ytimen isomeerit (NUBASE2026)", "Molekyylit alla olevista alkuaineista", "Lyhin puoliintumisaika (ms)", "Lisää ioneja käsin", "esim. 132Sb, 116Sn16O, C3F8, 40Ar 2+", "Ei tunnistettu: {x}", "Laji", "Puoliintumisaika", "isobaari", "isomeeri", "muu nuklidi tai varaus", "molekyyli", "käsin", "Lyhytikäisemmät nuklidit jätetään pois; 0 säilyttää kaikki. Yli 1:n varaus vaatii välilyönnin: 40Ar 2+.", "Kierrosten ajoitus", "Piikkien leveys", "Paketin alkuleveys Δt₀, FWHM (ns)", "Tutkittavan ionin kierrosaika T (µs)", "Levenemä kierrosta kohti δt (ps)", "Kierrosten määrä N", "Kokonaislentoaika t (µs)", "Fysiikka vaihe vaiheelta", "MR-TOF-laitteen ja Penningin loukun asetukset", "Fysiikan selityksiä ei voitu ladata."],
    de: ["Welche Ionen gesucht werden", "Isobare aus AME2026 (gleiches A, gleiche Ladung)", "Isomere desselben Kerns (NUBASE2026)", "Moleküle aus den Elementen unten", "Kürzeste Halbwertszeit (ms)", "Ionen von Hand hinzufügen", "z. B. 132Sb, 116Sn16O, C3F8, 40Ar 2+", "Nicht erkannt: {x}", "Art", "Halbwertszeit", "Isobar", "Isomer", "anderes Nuklid oder andere Ladung", "Molekül", "von Hand", "Kurzlebigere Nuklide entfallen; 0 behält alle. Eine Ladung über 1 braucht ein Leerzeichen: 40Ar 2+.", "Zeiten der Umläufe", "Breite der Peaks", "Anfängliche Paketbreite Δt₀, FWHM (ns)", "Umlaufzeit T des gesuchten Ions (µs)", "Verbreiterung pro Umlauf δt (ps)", "Zahl der Umläufe N", "Gesamte Flugzeit t (µs)", "Physik Schritt für Schritt", "Einstellungen von MR-TOF und Penning-Falle", "Die Physik-Erklärungen konnten nicht geladen werden."],
    ja: ["探すイオンの種類", "AME2026 の同重体（A と電荷が同じ）", "同じ原子核の核異性体（NUBASE2026）", "下の元素からできる分子", "最短の半減期 (ms)", "イオンを手入力で追加", "例：132Sb、116Sn16O、C3F8、40Ar 2+", "認識できません：{x}", "種類", "半減期", "同重体", "核異性体", "他の核種・電荷状態", "分子", "手入力", "これより短寿命の核種は除きます。0 ならすべて残します。電荷が 2 以上のときは空白を入れます：40Ar 2+。", "周回の時間", "ピークの幅", "初期バンチ幅 Δt₀、FWHM (ns)", "目的イオンの 1 周の時間 T (µs)", "1 周あたりの広がり δt (ps)", "周回数 N", "全飛行時間 t (µs)", "物理をステップごとに", "MR-TOF とペニングトラップの設定", "物理の解説を読み込めませんでした。"],
    fr: ["Quels ions rechercher", "Isobares d’AME2026 (même A, même charge)", "Isomères du même noyau (NUBASE2026)", "Molécules formées des éléments ci-dessous", "Demi-vie la plus courte (ms)", "Ajouter des ions à la main", "p. ex. 132Sb, 116Sn16O, C3F8, 40Ar 2+", "Non reconnu : {x}", "Type", "Demi-vie", "isobare", "isomère", "autre nucléide ou autre charge", "molécule", "à la main", "Les nucléides de demi-vie plus courte sont écartés ; 0 les garde tous. Une charge supérieure à 1 demande une espace : 40Ar 2+.", "Durée des tours", "Largeur des pics", "Largeur initiale du paquet Δt₀, FWHM (ns)", "Durée d’un tour T de l’ion étudié (µs)", "Élargissement par tour δt (ps)", "Nombre de tours N", "Temps de vol total t (µs)", "La physique pas à pas", "Réglages du MR-TOF et du piège de Penning", "Les explications de physique n’ont pas pu être chargées."]};
  for (const l of Object.keys(KIND_UI)) KIND_KEYS.forEach((k, i) => { CONT_UI[l][k] = KIND_UI[l][i]; });
  // Uncertainties, decay losses and the plan of a measurement.
  const PLAN_KEYS = ["p_unc", "p_left_mr", "p_left_pt", "c_maybe", "pl_title", "pl_want", "pl_rate", "pl_eff", "pl_dead", "pl_most", "pl_c", "pl_hours", "pl_method", "pl_time", "pl_left", "pl_sep", "pl_sees", "pl_ions", "pl_beam", "pl_after", "pl_now", "pl_best", "pl_use", "pl_life", "pl_curve", "pl_stable", "pl_note", "pl_edge", "pl_ideal", "pl_more", "pl_load", "pl_share", "pl_refn", "pl_syst", "pl_bestshare", "pl_sepbest", "pl_never", "pl_ame", "pl_gain", "pl_low", "pl_view", "pl_beamx", "pl_floor", "pl_tip", "pl_notip", "pl_add", "pl_list", "pl_setup", "pl_total", "pl_remove", "pl_clear", "pl_empty", "pl_noref", "pl_systmr", "pl_floormr", "pl_got", "pl_one", "pl_stat", "pl_sysc", "pl_how", "pl_sysnote", "pl_edit", "pl_timems"], PLAN_UI = {
    en: ["Uncertainty of the distance (keV)", "Left after the flight (%)", "Left after the excitation (%)", "not certain", "Plan the measurement: ions, beam time, best measuring time", "Wanted uncertainty (keV)", "Ions delivered per second", "Detected fraction (%)", "Dead time per cycle (ms)", "Most ions per cycle", "TOF-ICR constant c", "Beam time (h)", "Method", "Measuring time", "Left after it (%)", "Separated from the drawn ions", "Detected per cycle", "Ions needed", "Beam time needed", "Total after {h} h (keV)", "your setting", "best time", "Use this time", "Half-life of {ion}: {x}", "Uncertainty after {h} h of beam", "stable", "Statistics of the ion of interest. The reference ion counts once you give it a share of the cycles; field drifts and other systematic errors count only as the number you enter. One ion gives a mass uncertainty of m/(2.355 R) in an MR-TOF, c m/(ν T) in TOF-ICR and 2σ m/(2π r ν T) in PI-ICR (two spots with half of the ions each). c = 0.9 is only a start value without a source: enter your own. For one pulse scanned over ±2/T, c ≈ 1.14 s/D, with s the spread of the flight times and D the depth of the resonance; the ideal curve of this page would allow 0.15. Ions are collected during the whole cycle and decay while they wait and while they fly. The best time gives the smallest uncertainty for the same beam time; check in the column of separated ions that it is also long enough.", "longest time considered; longer is still better", "MR-TOF: the broadening per lap is 0 here, so R grows without limit and the MR-TOF rows are too good. Enter the measured value of your instrument under ② above.", "Contaminants and reference ion", "Unwanted ions per ion of interest in the trap", "Cycles for the reference ion (%)", "Reference ions detected per cycle", "Penning trap: systematic uncertainty (ppb of the mass)", "Use the best share: {x} %", "best time that separates all", "not reachable", "Mass uncertainty in AME2026: {x} keV", "AME2026 uncertainty ÷ this", "Lowest rate for {w} keV in {h} h (ions/s)", "Plot against", "Beam time", "Systematic uncertainty alone: MR-TOF {a} keV, Penning trap {b} keV", "Least beam time with all drawn ions separated: {m}, {s}, {b} of beam.", "No setting in this table separates all drawn ions and reaches the wanted uncertainty.", "Add to list", "Beam-time list", "Setup time per ion (h)", "Total: {h} h (shifts of 8 h: {n})", "Remove", "Clear the list", "Press “Add to list” in a row above to collect several ions.", "The reference ion is not counted while its share is 0.", "MR-TOF: systematic uncertainty (ppb of the mass)", "MR-TOF: systematic uncertainty at least (keV)", "Ions detected in {h} h", "One ion (keV)", "Statistics (keV)", "Systematic (keV)", "How to read the table: {r} ions per second are delivered (the number you entered) and the detected fraction is {e} %. Statistics = one ion ÷ √(ions detected); total = √(statistics² + systematic²). More ions per second make only the statistics smaller.", "Start values of the systematic uncertainty: 8 ppb for the Penning trap (the residual value reported for ISOLTRAP in 2003) and 30 ppb, but at least 1 keV, for the MR-TOF (a typical size, not from one source). Enter the values of your own instrument.", "In the rows “your setting” you can type the measuring time and the systematic uncertainty directly into the table; the boxes above follow.", "Measuring time (ms)"],
    zh: ["间距的不确定度 (keV)", "飞行后剩余 (%)", "激发后剩余 (%)", "不确定", "规划测量：离子数、束流时间、最佳测量时间", "所需不确定度 (keV)", "每秒送入的离子数", "探测到的比例 (%)", "每个周期的死时间 (ms)", "每个周期最多离子数", "TOF-ICR 常数 c", "束流时间 (h)", "方法", "测量时间", "之后剩余 (%)", "与已绘制离子分开", "每个周期探测到", "所需离子数", "所需束流时间", "{h} h 后的总不确定度 (keV)", "当前设置", "最佳时间", "采用此时间", "{ion} 的半衰期：{x}", "{h} h 束流后的不确定度", "稳定", "这里计入目标离子的统计误差。给参考离子分配周期后才计入参考离子；磁场漂移和其他系统误差只按您输入的数值计入。单个离子给出的质量不确定度：MR-TOF 为 m/(2.355 R)，TOF-ICR 为质量的 c/(ν T)，PI-ICR 为质量的 2σ/(2π r ν T)（两个斑点各用一半离子）。c = 0.9 只是没有文献依据的初始值，请输入您自己的数值。单脉冲、扫描范围 ±2/T 时，c ≈ 1.14 s/D，其中 s 是飞行时间的离散，D 是共振深度；本页的理想曲线可达 0.15。离子在整个周期内持续收集，等待和飞行时都会衰变。最佳时间是指同样束流时间下不确定度最小的时间；请在“与已绘制离子分开”一栏确认它也足够长。", "所考虑的最长时间；更长仍然更好", "MR-TOF：这里每圈展宽为 0，R 会无限增大，因此 MR-TOF 两行过于理想。请在上方 ② 中输入您仪器的实测值。", "污染离子、参考离子", "阱中每个目标离子对应的无用离子数", "用于参考离子的周期 (%)", "每个周期探测到的参考离子数", "彭宁阱：系统不确定度（质量的 ppb）", "采用最佳比例：{x} %", "能分开全部离子的最佳时间", "无法达到", "AME2026 中的质量不确定度：{x} keV", "AME2026 不确定度 ÷ 本值", "{h} h 内达到 {w} keV 的最低产额（离子/秒）", "横轴", "束流时间", "仅系统不确定度：MR-TOF {a} keV，彭宁阱 {b} keV", "分开全部已绘制离子且束流时间最短：{m}，{s}，束流 {b}。", "表中没有任何设置能既分开全部已绘制离子又达到所需不确定度。", "加入列表", "束流时间列表", "每种离子的准备时间 (h)", "合计：{h} h = {n} 个 8 h 班次", "删除", "清空列表", "在上表某一行点击“加入列表”，可汇集多种离子。", "参考离子的比例为 0 时不计入参考离子。", "MR-TOF：系统不确定度（质量的 ppb）", "MR-TOF：系统不确定度下限 (keV)", "{h} h 内探测到的离子数", "单个离子 (keV)", "统计 (keV)", "系统 (keV)", "读表方法：每秒送来 {r} 个离子（你填的数），探测到的比例为 {e} %。统计不确定度 = 单个离子的不确定度 ÷ √(探测到的离子数)；总不确定度 = √(统计² + 系统²)。每秒离子数增加只会减小统计部分。", "系统不确定度的初始值：彭宁阱 8 ppb（ISOLTRAP 2003 年报道的剩余值）；MR-TOF 30 ppb 且不小于 1 keV（典型量级，并非出自单一文献）。请填入你自己仪器的数值。", "在“当前设置”各行中，可以直接在表格里填写测量时间和系统不确定度；上方的输入框会随之更新。", "测量时间 (ms)"],
    fi: ["Etäisyyden epävarmuus (keV)", "Jäljellä lennon jälkeen (%)", "Jäljellä virityksen jälkeen (%)", "epävarma", "Suunnittele mittaus: ionit, suihkuaika, paras mittausaika", "Haluttu epävarmuus (keV)", "Ioneja sekunnissa", "Havaittu osuus (%)", "Kuollut aika jaksoa kohti (ms)", "Enintään ioneja jaksossa", "TOF-ICR-vakio c", "Suihkuaika (h)", "Menetelmä", "Mittausaika", "Jäljellä sen jälkeen (%)", "Erottuu piirretyistä ioneista", "Havaittu jaksossa", "Tarvittavat ionit", "Tarvittava suihkuaika", "Yhteensä {h} h jälkeen (keV)", "nykyinen asetus", "paras aika", "Käytä tätä aikaa", "Puoliintumisaika, {ion}: {x}", "Epävarmuus {h} h suihkuajan jälkeen", "stabiili", "Tutkittavan ionin tilastollinen virhe. Vertailuioni lasketaan mukaan, kun annat sille osuuden jaksoista; kentän ryömintä ja muut systemaattiset virheet ovat mukana vain antamasi luvun verran. Yksi ioni antaa MR-TOF-laitteessa m/(2,355 R), TOF-ICR:ssä massasta osuuden c/(ν T) ja PI-ICR:ssä 2σ/(2π r ν T) (kaksi täplää, kummassakin puolet ioneista). c = 0,9 on vain alkuarvo, jolle ei ole lähdettä: anna oma arvosi. Yhdelle pulssille ja pyyhkäisylle ±2/T pätee c ≈ 1,14 s/D, missä s on lentoaikojen hajonta ja D resonanssin syvyys; tämän sivun ihannekäyrä sallisi arvon 0,15. Ioneja kerätään koko jakson ajan, ja ne hajoavat odottaessaan ja lennon aikana. Paras aika antaa pienimmän epävarmuuden samalla suihkuajalla; tarkista erottuvien ionien sarakkeesta, että se on myös riittävän pitkä.", "pisin tarkasteltu aika; pidempi olisi vielä parempi", "MR-TOF: levenemä kierrosta kohti on tässä 0, joten R kasvaa rajatta ja MR-TOF-rivit ovat liian hyviä. Anna laitteesi mitattu arvo yllä kohdassa ②.", "Epäpuhtaudet ja vertailuioni", "Muita ioneja loukussa tutkittavaa ionia kohti", "Vertailuionin jaksot (%)", "Havaittuja vertailuioneja jaksossa", "Penning-loukku: systemaattinen epävarmuus (ppb massasta)", "Käytä parasta osuutta: {x} %", "paras aika, joka erottaa kaikki", "ei saavutettavissa", "Massan epävarmuus AME2026:ssa: {x} keV", "AME2026-epävarmuus ÷ tämä", "Pienin tuotto: {w} keV, {h} h (ionia/s)", "Vaaka-akseli", "Suihkuaika", "Pelkkä systemaattinen epävarmuus: MR-TOF {a} keV, Penning-loukku {b} keV", "Lyhin suihkuaika, kun kaikki piirretyt ionit erottuvat: {m}, {s}, suihkua {b}.", "Mikään taulukon asetus ei sekä erota kaikkia piirrettyjä ioneja että saavuta haluttua epävarmuutta.", "Lisää listaan", "Suihkuaikalista", "Valmisteluaika ionia kohti (h)", "Yhteensä: {h} h = {n} kahdeksan tunnin vuoroa", "Poista", "Tyhjennä lista", "Kerää useita ioneja painamalla yllä rivin painiketta ”Lisää listaan”.", "Vertailuionia ei lasketa mukaan, kun sen osuus on 0.", "MR-TOF: systemaattinen epävarmuus (ppb massasta)", "MR-TOF: systemaattinen epävarmuus vähintään (keV)", "Havaitut ionit {h} tunnissa", "Yksi ioni (keV)", "Tilastollinen (keV)", "Systemaattinen (keV)", "Taulukon lukeminen: ioneja tulee {r} sekunnissa (antamasi luku) ja havaittu osuus on {e} %. Tilastollinen epävarmuus = yhden ionin epävarmuus ÷ √(havaitut ionit); kokonaisepävarmuus = √(tilastollinen² + systemaattinen²). Suurempi ionimäärä sekunnissa pienentää vain tilastollista osaa.", "Systemaattisen epävarmuuden alkuarvot: Penning-loukulle 8 ppb (ISOLTRAPille vuonna 2003 ilmoitettu jäännösarvo) ja MR-TOF:lle 30 ppb, kuitenkin vähintään 1 keV (tyypillinen suuruus, ei yhdestä lähteestä). Anna oman laitteesi arvot.", "Riveillä ”nykyinen asetus” voit kirjoittaa mittausajan ja systemaattisen epävarmuuden suoraan taulukkoon; yllä olevat kentät päivittyvät.", "Mittausaika (ms)"],
    de: ["Unsicherheit des Abstands (keV)", "Übrig nach dem Flug (%)", "Übrig nach der Anregung (%)", "nicht sicher", "Messung planen: Ionen, Strahlzeit, beste Messzeit", "Gewünschte Unsicherheit (keV)", "Gelieferte Ionen pro Sekunde", "Nachgewiesener Anteil (%)", "Totzeit pro Zyklus (ms)", "Max. Ionen pro Zyklus", "TOF-ICR-Konstante c", "Strahlzeit (h)", "Methode", "Messzeit", "Danach übrig (%)", "Getrennt von den gezeichneten Ionen", "Nachgewiesen pro Zyklus", "Benötigte Ionen", "Benötigte Strahlzeit", "Gesamt nach {h} h (keV)", "Ihre Einstellung", "beste Zeit", "Diese Zeit verwenden", "Halbwertszeit von {ion}: {x}", "Unsicherheit nach {h} h Strahlzeit", "stabil", "Statistik des gesuchten Ions. Das Referenzion zählt mit, sobald Sie ihm einen Anteil der Zyklen geben; Drift des Magnetfelds und andere systematische Fehler zählen nur mit dem Wert, den Sie eingeben. Ein Ion liefert im MR-TOF m/(2,355 R), bei TOF-ICR den Bruchteil c/(ν T) der Masse und bei PI-ICR 2σ/(2π r ν T) (zwei Flecken mit je der Hälfte der Ionen). c = 0,9 ist nur ein Startwert ohne Quelle: Geben Sie Ihren eigenen Wert ein. Für einen Puls und einen Scan über ±2/T gilt c ≈ 1,14 s/D, mit der Streuung s der Flugzeiten und der Tiefe D der Resonanz; die ideale Kurve dieser Seite ließe 0,15 zu. Die Ionen werden während des ganzen Zyklus gesammelt und zerfallen beim Warten und im Flug. Die beste Zeit ergibt die kleinste Unsicherheit bei gleicher Strahlzeit; prüfen Sie in der Spalte der getrennten Ionen, ob sie auch lang genug ist.", "längste betrachtete Zeit; länger wäre noch besser", "MR-TOF: Die Verbreiterung pro Umlauf ist hier 0, R wächst also unbegrenzt und die MR-TOF-Zeilen sind zu gut. Geben Sie oben unter ② den gemessenen Wert Ihres Geräts ein.", "Verunreinigungen und Referenzion", "Unerwünschte Ionen pro gesuchtem Ion in der Falle", "Zyklen für das Referenzion (%)", "Nachgewiesene Referenzionen pro Zyklus", "Penningfalle: systematische Unsicherheit (ppb der Masse)", "Besten Anteil verwenden: {x} %", "beste Zeit, die alle trennt", "nicht erreichbar", "Massenunsicherheit in AME2026: {x} keV", "AME2026-Unsicherheit ÷ dieser Wert", "Kleinste Rate für {w} keV in {h} h (Ionen/s)", "Auftragen gegen", "Strahlzeit", "Systematische Unsicherheit allein: MR-TOF {a} keV, Penningfalle {b} keV", "Kürzeste Strahlzeit, bei der alle gezeichneten Ionen getrennt sind: {m}, {s}, {b} Strahlzeit.", "Keine Einstellung in dieser Tabelle trennt alle gezeichneten Ionen und erreicht die gewünschte Unsicherheit.", "Zur Liste", "Strahlzeitliste", "Vorbereitung pro Ion (h)", "Summe: {h} h (Schichten zu 8 h: {n})", "Entfernen", "Liste leeren", "Mit „Zur Liste“ in einer Zeile oben sammeln Sie mehrere Ionen.", "Das Referenzion wird nicht mitgerechnet, solange sein Anteil 0 ist.", "MR-TOF: systematische Unsicherheit (ppb der Masse)", "MR-TOF: systematische Unsicherheit mindestens (keV)", "Nachgewiesene Ionen in {h} h", "Ein Ion (keV)", "Statistik (keV)", "Systematik (keV)", "So liest man die Tabelle: {r} Ionen pro Sekunde werden geliefert (Ihre Eingabe), der nachgewiesene Anteil ist {e} %. Statistik = ein Ion ÷ √(nachgewiesene Ionen); gesamt = √(Statistik² + Systematik²). Mehr Ionen pro Sekunde verkleinern nur die Statistik.", "Startwerte der systematischen Unsicherheit: 8 ppb für die Penningfalle (der 2003 für ISOLTRAP berichtete Restwert) und 30 ppb, mindestens aber 1 keV, für das MR-TOF (typische Größe, nicht aus einer einzelnen Quelle). Tragen Sie die Werte Ihres eigenen Geräts ein.", "In den Zeilen „Ihre Einstellung“ können Sie die Messzeit und die systematische Unsicherheit direkt in die Tabelle eintragen; die Felder oben folgen.", "Messzeit (ms)"],
    ja: ["間隔の不確かさ (keV)", "飛行後の残り (%)", "励起後の残り (%)", "不確実", "測定の計画：イオン数、ビーム時間、最適な測定時間", "目標の不確かさ (keV)", "毎秒届くイオン数", "検出される割合 (%)", "1 サイクルの不感時間 (ms)", "1 サイクルの最大イオン数", "TOF-ICR の定数 c", "ビーム時間 (h)", "方法", "測定時間", "測定後の残り (%)", "描いたイオンとの分離", "1 サイクルの検出数", "必要なイオン数", "必要なビーム時間", "{h} h 後の合計 (keV)", "現在の設定", "最適な時間", "この時間を使う", "{ion} の半減期：{x}", "ビーム {h} h 後の不確かさ", "安定", "目的イオンの統計誤差です。参照イオンはサイクルの割合を与えると計算に入ります。磁場の変動やその他の系統誤差は、入力した値だけが入ります。イオン 1 個が与える質量の不確かさは、MR-TOF では m/(2.355 R)、TOF-ICR では質量の c/(ν T)、PI-ICR では質量の 2σ/(2π r ν T) です（2 つのスポットに半分ずつ）。c = 0.9 は出典のない初期値にすぎません。ご自分の値を入力してください。1 パルスで ±2/T を走査する場合は c ≈ 1.14 s/D です（s は飛行時間のばらつき、D は共鳴の深さ）。このページの理想的な曲線なら 0.15 まで可能です。イオンはサイクルの間ずっと集められ、待つ間も飛行中も崩壊します。最適な時間とは、同じビーム時間で不確かさが最小になる時間です。分離の列で、その時間が十分に長いことも確かめてください。", "計算した範囲で最長の時間。さらに長いほうがよい", "MR-TOF：ここでは 1 周あたりの広がりが 0 なので R が限りなく増え、MR-TOF の行は良すぎる値になります。上の ② に装置の実測値を入力してください。", "汚染イオン、参照イオン", "目的イオン 1 個あたりのトラップ内の不要イオン数", "参照イオンに使うサイクル (%)", "1 サイクルで検出される参照イオン数", "ペニングトラップ：系統的な不確かさ（質量の ppb）", "最適な割合を使う：{x} %", "すべてを分離できる最適な時間", "到達できません", "AME2026 の質量の不確かさ：{x} keV", "AME2026 の不確かさ ÷ この値", "{h} h で {w} keV に必要な最低レート（イオン/秒）", "横軸", "ビーム時間", "系統的な不確かさだけ：MR-TOF {a} keV、ペニングトラップ {b} keV", "描いたイオンをすべて分離できる最短のビーム時間：{m}、{s}、ビーム {b}。", "この表には、描いたイオンをすべて分離し、かつ目標の不確かさに届く設定がありません。", "リストに追加", "ビーム時間リスト", "イオンごとの準備時間 (h)", "合計：{h} h = 8 h シフト {n} 回", "削除", "リストを空にする", "上の表の行で「リストに追加」を押すと、複数のイオンをまとめられます。", "割合が 0 の間、参照イオンは計算に入りません。", "MR-TOF：系統的な不確かさ（質量の ppb）", "MR-TOF：系統的な不確かさの下限 (keV)", "{h} h で検出されるイオン数", "イオン1個 (keV)", "統計 (keV)", "系統 (keV)", "表の読み方：毎秒 {r} 個のイオンが届き（入力した値）、検出される割合は {e} % です。統計的不確かさ = イオン1個の不確かさ ÷ √(検出イオン数)、合計 = √(統計² + 系統²)。毎秒のイオン数を増やしても小さくなるのは統計の部分だけです。", "系統的な不確かさの初期値：ペニングトラップは 8 ppb（2003 年に ISOLTRAP で報告された残留値）、MR-TOF は 30 ppb、ただし 1 keV 以上（典型的な大きさで、単一の文献の値ではありません）。ご自分の装置の値を入力してください。", "「現在の設定」の行では、測定時間と系統的な不確かさを表に直接入力できます。上の入力欄も合わせて変わります。", "測定時間 (ms)"],
    fr: ["Incertitude de l’écart (keV)", "Restant après le vol (%)", "Restant après l’excitation (%)", "incertain", "Préparer la mesure : ions, temps de faisceau, meilleure durée", "Incertitude voulue (keV)", "Ions fournis par seconde", "Fraction détectée (%)", "Temps mort par cycle (ms)", "Ions par cycle au plus", "Constante TOF-ICR c", "Temps de faisceau (h)", "Méthode", "Durée de mesure", "Restant ensuite (%)", "Séparé des ions tracés", "Détectés par cycle", "Ions nécessaires", "Temps de faisceau nécessaire", "Total après {h} h (keV)", "votre réglage", "meilleure durée", "Utiliser cette durée", "Demi-vie de {ion} : {x}", "Incertitude après {h} h de faisceau", "stable", "Statistique de l’ion étudié. L’ion de référence compte dès que vous lui donnez une part des cycles ; la dérive du champ et les autres erreurs systématiques ne comptent que par la valeur saisie. Un ion donne m/(2,355 R) dans un MR-TOF, la fraction c/(ν T) de la masse en TOF-ICR et 2σ/(2π r ν T) en PI-ICR (deux taches avec la moitié des ions chacune). c = 0,9 n’est qu’une valeur de départ sans source : saisissez la vôtre. Pour une impulsion et un balayage de ±2/T, c ≈ 1,14 s/D, où s est la dispersion des temps de vol et D la profondeur de la résonance ; la courbe idéale de cette page permettrait 0,15. Les ions sont accumulés pendant tout le cycle et décroissent pendant l’attente et le vol. La meilleure durée donne la plus petite incertitude pour le même temps de faisceau ; vérifiez dans la colonne des ions séparés qu’elle est aussi assez longue.", "plus longue durée considérée ; plus long serait encore mieux", "MR-TOF : l’élargissement par tour vaut 0 ici, R augmente donc sans limite et les lignes MR-TOF sont trop bonnes. Saisissez la valeur mesurée de votre appareil sous ② ci-dessus.", "Contaminants et ion de référence", "Ions indésirables par ion étudié dans le piège", "Cycles pour l’ion de référence (%)", "Ions de référence détectés par cycle", "Piège de Penning : incertitude systématique (ppb de la masse)", "Utiliser la meilleure part : {x} %", "meilleure durée qui sépare tout", "inaccessible", "Incertitude de masse dans AME2026 : {x} keV", "Incertitude AME2026 ÷ cette valeur", "Taux minimal pour {w} keV en {h} h (ions/s)", "Tracer en fonction de", "Temps de faisceau", "Incertitude systématique seule : MR-TOF {a} keV, piège de Penning {b} keV", "Temps de faisceau le plus court avec tous les ions tracés séparés : {m}, {s}, {b} de faisceau.", "Aucun réglage de ce tableau ne sépare tous les ions tracés tout en atteignant l’incertitude voulue.", "Ajouter à la liste", "Liste de temps de faisceau", "Préparation par ion (h)", "Total : {h} h = {n} postes de 8 h", "Retirer", "Vider la liste", "Appuyez sur « Ajouter à la liste » dans une ligne ci-dessus pour réunir plusieurs ions.", "L’ion de référence n’est pas compté tant que sa part est 0.", "MR-TOF : incertitude systématique (ppb de la masse)", "MR-TOF : incertitude systématique au moins (keV)", "Ions détectés en {h} h", "Un ion (keV)", "Statistique (keV)", "Systématique (keV)", "Lecture du tableau : {r} ions par seconde sont livrés (votre valeur) et la fraction détectée est de {e} %. Statistique = un ion ÷ √(ions détectés) ; total = √(statistique² + systématique²). Plus d’ions par seconde ne réduit que la partie statistique.", "Valeurs de départ de l’incertitude systématique : 8 ppb pour le piège de Penning (valeur résiduelle rapportée pour ISOLTRAP en 2003) et 30 ppb, mais au moins 1 keV, pour le MR-TOF (ordre de grandeur typique, sans source unique). Entrez les valeurs de votre propre instrument.", "Dans les lignes « votre réglage », vous pouvez saisir le temps de mesure et l’incertitude systématique directement dans le tableau ; les cases ci-dessus suivent.", "Temps de mesure (ms)"]};
  for (const l of Object.keys(PLAN_UI)) PLAN_KEYS.forEach((k, i) => { CONT_UI[l][k] = PLAN_UI[l][i]; });
  for (const l of Object.keys(CONT_UI)) Object.assign(UI[l], CONT_UI[l]);
  for (const l of Object.keys(BOND_UI)) BOND_KEYS.forEach((k, i) => { UI[l][k] = BOND_UI[l][i]; });
  let notesPromise = null;
  const loadNotes = () => (window.ZGPhysicsNotes ? Promise.resolve(window.ZGPhysicsNotes) : notesPromise || (notesPromise = new Promise((ok, no) => { const el = document.createElement('script'); el.src = SELF.replace('periodic-table.js', 'physics-notes.js'); el.onload = () => ok(window.ZGPhysicsNotes); el.onerror = () => { notesPromise = null; no(new Error('physics-notes.js')); }; document.head.append(el); })));
  const ATOM_COLOUR = {H: '#f4f6f8', C: '#454b54', N: '#2b59c3', O: '#d63a32', F: '#3fa34d', Cl: '#1f7a5c', Br: '#8b3a2a', I: '#6a2c91', S: '#d9b310', P: '#e07b1f', Si: '#b98d52', B: '#d98880'};
  const PEAK_COLOURS = ['#c0392b', '#d35400', '#7d3c98', '#117a65', '#9a7d0a', '#a93262', '#5d6d7e', '#1e8449'];
  const subNum = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const formulaText = f => f.replace(/([A-Za-z])(\d+)/g, (_, a, n) => a + subNum(n));
  const NS = 'http://www.w3.org/2000/svg';
  function h(tag, attrs = {}, ...kids) {
    const el = tag.startsWith('svg:') ? document.createElementNS(NS, tag.slice(4)) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (v === null || v === undefined || v === false) continue; if (k === 'class') el.setAttribute('class', v); else if (k === 'style' && typeof v === 'object') { for (const [prop, val] of Object.entries(v)) { if (prop.startsWith('--')) el.style.setProperty(prop, val); else el.style[prop] = val; } } else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
    for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }
  const fill = (el, ...kids) => { el.replaceChildren(...kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false)); return el; };
  const pageLang = (document.documentElement.lang || root.dataset.lang || 'en').toLowerCase().startsWith('zh') ? 'zh' : (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();

  fetch(root.dataset.src).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(init).catch(err => {
    const s = root.querySelector('[data-pt-status]'); if (s) s.textContent = 'Periodic-table data could not be loaded (' + err.message + ').';
  });

  function init(data) {
    const m = P.createModel(data), app = root.querySelector('[data-pt-app]');
    const S = {lang: LANGS.some(l => l[0] === pageLang) ? pageLang : 'en', tab: 'table', scheme: 'block', prop: '', unit: 'eV', full: true, log: false, cell: 0, sel: 'Fe', mark: '', timeline: false, year: 2020, playTimer: 0, imgScale: 4, textScale: 1, exKey: true, exCsvDesc: false, exCsvColour: false, note: '', filter: null, query: '',
      trend: {kind: 'group', index: 1, prop: 'mass', lines: true, log: false}, trendz: {prop: 'mass', lines: true, log: false}, iso: 'Fe', find: null, findTimer: 0, findMsg: '', findSeconds: 60, findUseTimer: false, og: null, ogMode: 'select', ogMsg: ''};
    // The outline of the selected element is shown only after the user picks an element (or marks one); Esc or the "Clear selection" button hides it, so saved figures stay clean.
    let selValue = S.sel; Object.defineProperty(S, 'sel', {get: () => selValue, set: v => { selValue = v; S.showSel = true; }, enumerable: true}); S.showSel = false;
    try { S.autoDetails = localStorage.getItem('zg-pt-auto-details') !== '0'; } catch (_) { S.autoDetails = true; }
    Object.assign(S, {ions: {mode: 'matrix', log: true, n: 1}, bond: {els: ['Na', 'Cl']}});
    let ION = null, ionDone = false; // successive ionization energies, loaded beside the main table
    fetch(root.dataset.src.split('?')[0].replace(/periodic-table\.json$/, 'ionization-energies.json')).then(r => (r.ok ? r.json() : null)).catch(() => null).then(d => { ION = d; ionDone = true; if (S.tab === 'ions') show(); });
    const t = (key, vars = {}) => (UI[S.lang][key] || UI.en[key] || key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    const name = e => P.displayName(e, S.lang);
    const nameLang = () => S.lang;
    const fullNamesLabel = () => t('fullnames');
    const cellWords = () => ({
      en:['No extra value','Heatmap value','Colour scale','Missing'],
      zh:['不显示附加值','热图数值','色标','缺失'],
      de:['Kein Zusatzwert','Wert der Heatmap','Farbskala','Fehlend'],
      fr:['Aucune valeur','Valeur de la carte','Échelle','Absent'],
      fi:['Ei lisäarvoa','Lämpökartan arvo','Väriasteikko','Puuttuu'],
      ja:['追加の値なし','ヒートマップの値','色尺度','欠損']
    })[S.lang];
    S.showAutoValue = true;
    const autoValue = () => S.scheme==='heat' ? heatProperty() : S.scheme==='country' ? 'country' : '';
    const displayedValue = () => S.prop || (S.showAutoValue ? autoValue() : '');
    function valueControl(rebuildValueBar) {
      const options = propOptions(true);
      options[0] = ['',cellWords()[0]];
      if (autoValue()) options.unshift(['@auto', S.scheme==='heat' ? cellWords()[1] : P.label(m,S.lang,'country')+' · Auto']);
      return select(t('show'), !S.prop && S.showAutoValue && autoValue() ? '@auto' : S.prop, options,
        v=>{S.showAutoValue=v==='@auto'; S.prop=S.showAutoValue?'':v; rebuildValueBar();}, {'data-pt-value':''});
    }
    const cellName = e => P.displayName(e, nameLang());
    const TABS = ['table', 'origins', 'game', 'defs', 'iso', 'ions', 'bond', 'contam', 'trend', 'trendz', 'data', 'sources'];
    const palettes = {
      Viridis: P.RAMP, Plasma: ['#0d0887','#7e03a8','#cc4778','#f89540','#f0f921'],
      Inferno: ['#000004','#57106e','#bc3754','#f98e09','#fcffa4'],
      Cividis: ['#00224e','#434e6c','#7d7c78','#bcae6c','#fee838'],
      Blues: ['#f7fbff','#c6dbef','#6baed6','#2171b5','#08306b'],
      Greys: ['#fafafa','#cfcfcf','#959595','#525252','#111111']
    };
    const heatWords = {
      en:['Heatmap property','Follow numeric cell value','Palette','Reverse colours','Log scale requires positive values'],
      zh:['热图属性','跟随单元格数值','配色','反转色阶','对数刻度要求所有数值均为正'],
      de:['Heatmap-Eigenschaft','Zahlenwert der Zelle','Farbskala','Farben umkehren','Logarithmus nur für positive Werte'],
      fi:['Lämpökartan suure','Solun lukuarvo','Väriasteikko','Käännä värit','Logaritmi edellyttää positiivisia arvoja'],
      fr:['Propriété de la carte','Valeur numérique des cases','Palette','Inverser les couleurs','Échelle logarithmique pour valeurs positives uniquement'],
      ja:['ヒートマップの物性','セルの数値に合わせる','配色','色を反転','対数目盛には正の値が必要です']
    };
    Object.assign(S,{heatProp:'', palette:'Viridis', reverseHeat:false});
    const heatProperty = () => S.heatProp || (P.NUMERIC.includes(S.prop) ? S.prop : 'mass');
    const heatScale = key => {
      const ramp = palettes[S.palette] || P.RAMP;
      return P.heatScale(m, key, S.unit, S.log, S.reverseHeat ? [...ramp].reverse() : ramp);
    };
    // Move the existing detail panel above the table if the 3-row gap is too small.
    function fitDetails(grid) {
      requestAnimationFrame(() => {
        if (!grid.isConnected || mobile.matches) return;
        const card = grid.querySelector('.pt-card'), outer = grid.closest('.pt-scroll')?.parentElement;
        const above = outer?.querySelector(':scope > .pt-card-narrow');
        if (!card || !above) return;
        card.classList.remove('pt-outside');
        above.classList.remove('pt-above');
        if (card.clientWidth && (card.scrollHeight > card.clientHeight+1 || card.scrollWidth > card.clientWidth+1)) {
          card.classList.add('pt-outside');
          above.classList.add('pt-above');
        }
      });
    }
    const numProps = P.NUMERIC;

    // ---- shared pieces -----------------------------------------------------------------------
    const mobile=matchMedia('(max-width:760px), (max-width:960px) and (pointer:coarse)');
    const phoneLabels={
      en:['Display','Save','Clear','Groups','Swipe across · tap a cell','Find'],
      zh:['显示设置','保存','清除','族','左右滑动，点按元素查看详情','查找'],
      de:['Anzeige','Speichern','Löschen','Gruppen','Wischen und Element antippen','Suche'],
      fi:['Näyttö','Tallenna','Tyhjennä','Ryhmät','Pyyhkäise ja napauta alkuainetta','Hae'],
      ja:['表示設定','保存','解除','族','左右にスワイプして元素をタップ','検索'],
      fr:['Affichage','Exporter','Effacer','Groupes','Balayez puis touchez un élément','Chercher']
    };
    root.append(h('style',{},`
    .pt-root .pt-card-head{flex-wrap:wrap}
    .pt-root .pt-card-head .pt-card-text{flex:1 1 8rem;overflow-wrap:anywhere}
    .pt-root .pt-grid .pt-card.pt-outside{display:none}
    .pt-root .pt-card-narrow.pt-above{display:flex}
    .pt-root .pt-bar-row .pt-field{max-width:100%;min-width:0;box-sizing:border-box}
    .pt-root .pt-bar-row .pt-field select{min-width:0;max-width:100%}
    @media(max-width:350px){.pt-root .pt-phone-row.pt-phone-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:760px),(max-width:960px) and (pointer:coarse){
      .pt-root,.pt-root .pt-app,.pt-root .pt-panel,.pt-root .pt-body,.pt-root .pt-head{min-width:0;max-width:100%;box-sizing:border-box}
      .pt-root .pt-head .zg-local-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));width:100%;max-width:100%;gap:5px}
      .pt-root .pt-head .zg-local-tabs button{min-width:0;width:100%;margin:0;white-space:normal;overflow-wrap:anywhere}
      .pt-root .pt-head .pt-field{flex-direction:row;align-items:center;justify-content:space-between}
      .pt-root .pt-head .pt-field select{width:auto}
      .pt-root :is(.zg-btn,select,.pt-search,.pt-check,summary){min-height:44px!important;box-sizing:border-box;touch-action:manipulation}
      .pt-root :is(select,.pt-search){font-size:16px;min-width:0}
      .pt-root .pt-scroll{overscroll-behavior-x:contain;max-width:100%;scrollbar-width:thin}
      .pt-root .pt-cell:hover{transform:none}
      .pt-root .pt-phone-row{display:flex;gap:5px;align-items:center;margin:5px 0;flex-wrap:wrap}
      .pt-root .pt-phone-row .pt-search{flex:1 1 5rem;width:0;min-width:0}
      .pt-root .pt-phone-row .zg-btn,.pt-root .pt-export .zg-btn{padding:6px 9px;font-size:14px}
      .pt-root .pt-phone-nav .zg-btn{flex:1;min-width:44px!important}
      .pt-root .pt-phone-nav .zg-btn[aria-pressed=true]{color:var(--zg-card);background:var(--zg-ink)}
      .pt-root .pt-phone-head{display:flex;align-items:center;gap:6px;margin:.45rem 0}
      .pt-root .pt-phone-head strong{flex:1;overflow-wrap:anywhere}
      .pt-root .pt-phone-head .zg-btn{font-size:13px;padding:5px 8px}
      .pt-root .pt-export{scroll-margin-top:6rem}
      .pt-root .pt-check{white-space:normal;max-width:100%;overflow-wrap:anywhere}
      .pt-root .pt-field{min-width:0}
      .pt-root .pt-card{display:none}
      .pt-root .pt-phone-settings summary{display:flex;align-items:center;cursor:pointer;font-weight:600}
      .pt-root .pt-phone-settings summary::before{content:'＋';margin-right:.45rem}
      .pt-root .pt-phone-settings[open] summary::before{content:'−'}
    }`));
    root.append(h('style',{},`
    .pt-root .pt-fold{border:1px solid var(--zg-line,#cbd5e1);border-radius:.6rem;padding:.25rem .7rem;margin:.35rem 0}
    .pt-root .pt-fold>summary{cursor:pointer;font-weight:600;min-height:34px;display:flex;align-items:center}
    .pt-root .pt-fold-in,.pt-dialog .pt-fold-in{margin-inline-start:.5rem}.pt-dialog .pt-fold{border:1px solid var(--zg-line,#cbd5e1);border-radius:.6rem;padding:.25rem .7rem;margin:.3rem 0}
    .pt-dialog .pt-fold>summary{cursor:pointer;font-weight:600;min-height:34px;display:flex;align-items:center}
    .pt-hit{background:rgba(37,99,235,.18)}.pt-ion-big{font-size:1.5rem;margin:0}
    .pt-root .pt-ion-svg{width:100%;height:auto;max-width:720px;color:var(--zg-ink,#111)}
    .pt-root .pt-ion-canvas{display:block;max-width:none;touch-action:manipulation;cursor:crosshair}
    .pt-root .pt-ion-key{position:relative;max-width:420px;margin:.4rem 0 1.5rem}.pt-root .pt-ion-ramp{display:block;height:10px;border-radius:5px}
    .pt-root .pt-ion-ticks{position:relative;display:block;height:1rem;font-size:11px}.pt-root .pt-ion-ticks>span{position:absolute;transform:translateX(-50%);white-space:nowrap}
    .pt-root .pt-els{border:1px solid var(--zg-line,#cbd5e1);border-radius:.6rem;margin:.5rem 0;min-width:0}
    .pt-root .pt-els-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(4.2rem,1fr));gap:.45rem}
    .pt-root .pt-els-grid .pt-el{flex-direction:column;justify-content:flex-start;padding:.35rem .25rem;border:1px solid var(--zg-line,#cbd5e1);border-radius:.55rem}
    .pt-root .pt-els-grid .pt-el:has(input:not([value="0"])){border-color:#2457a5;background:rgba(36,87,165,.09)}
    .pt-root .pt-contam table.pt-data{width:100%}.pt-root .pt-key{display:flex;flex-wrap:wrap;gap:.35rem;margin:.3rem 0 .8rem;padding:0;list-style:none}
    .pt-root .pt-key li{border:1px solid var(--zg-line,#cbd5e1);border-left-width:.45rem;border-radius:.4rem;padding:.15rem .5rem;font-size:.85rem}
    .pt-root .pt-mol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem;align-items:start;border:1px solid var(--zg-line,#cbd5e1);border-radius:.8rem;padding:.8rem}
    .pt-root .pt-mol svg{width:100%;height:auto;max-height:17rem;color:var(--zg-ink,#111)}.pt-root .pt-mol-name{font-size:1.9rem;font-weight:700;margin:0}
    .pt-root .pt-comp{display:flex;height:1.1rem;border-radius:.5rem;overflow:hidden;margin:.3rem 0}.pt-root .pt-comp span{display:block;border-right:2px solid var(--zg-card,#fff)}
    .pt-root .pt-el{display:flex;align-items:center;justify-content:space-between;gap:.3rem;font-weight:650}
    .pt-root .pt-el input{width:3.4rem;min-height:36px;font-size:16px}
    .pt-root .pt-el .pt-el-x{min-height:32px!important;padding:0 .45rem}
    .pt-root .pt-add{margin-top:.6rem;align-items:flex-end}.pt-root .pt-add input{min-height:40px;font-size:16px;max-width:100%}.pt-root .pt-add input[type=number]{width:5rem}
    .pt-root .pt-contam .pt-field input[type=number]{width:8rem;max-width:100%;min-height:36px;font-size:16px}
    .pt-root .pt-contam .pt-field{overflow-wrap:anywhere;hyphens:auto}.pt-root .pt-contam .pt-field select{max-width:100%}
    .pt-root .pt-contam .pt-field input[type=text]{min-height:36px;font-size:16px;max-width:100%;box-sizing:border-box;padding:0 .5rem;border:1px solid var(--zg-line,#c9ced8);border-radius:.4rem;background:transparent;color:inherit}.pt-root .pt-contam .pt-nucleus{width:18rem}.pt-root .pt-contam .pt-target{margin-bottom:.5rem}.pt-root .pt-contam .pt-live{margin:.4rem 0 0;overflow-wrap:anywhere}
    .pt-root .pt-plan-do{display:flex;gap:.3rem;white-space:nowrap}.pt-root .pt-tip{border-inline-start:4px solid #1b7f3b;padding-inline-start:.6rem}
    .pt-root .pt-run{margin:.4rem 0;min-height:44px}.pt-root .pt-ok{color:#1b7f3b;white-space:nowrap}.pt-root .pt-bad{color:#c0392b;white-space:nowrap}.pt-root .pt-maybe{color:#a85b00;white-space:nowrap}
    .pt-root .pt-contam .pt-data-scroll{overflow:auto;max-height:30rem}.pt-root .pt-contam table td,.pt-root .pt-contam table th{white-space:nowrap;padding-inline:.4rem}
    .pt-root .pt-player{align-items:center;flex-wrap:wrap}.pt-root .pt-player .pt-slide{flex:1 1 12rem;width:auto}.pt-root .pt-moment{flex:1 1 15rem;font-variant-numeric:tabular-nums}
    .pt-root .pt-contam .pt-hand{width:24rem}
    .pt-root .pt-gearbox h5{margin:.55rem 0 .1rem;font-size:.95rem}
    .pt-root .pt-gears{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:.8rem}.pt-root .pt-gearbox{border:1px solid var(--zg-line,#cbd5e1);border-top:5px solid var(--el);border-radius:.8rem;padding:.5rem .8rem;min-width:0}.pt-root .pt-gearbox h4{margin:.1rem 0 .4rem}
    .pt-root .pt-fields{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,8rem),1fr));gap:.5rem .7rem;align-items:end;margin:.4rem 0}.pt-root .pt-contam .pt-fields .pt-field{display:flex;flex-direction:column;justify-content:flex-end;gap:.2rem}.pt-root .pt-contam .pt-fields .pt-field input{width:100%;box-sizing:border-box}
    .pt-root input.pt-derived{background:var(--zg-soft,#f1f5f9);border-style:dashed;opacity:.85}.pt-root .pt-slide{width:100%;min-height:32px;accent-color:#7d3c98}
    .pt-root .pt-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.6rem;margin:.6rem 0}.pt-root .pt-tile{display:flex;flex-direction:column;gap:.1rem;border:1px solid var(--zg-line,#cbd5e1);border-left:6px solid var(--el);border-radius:.7rem;padding:.5rem .8rem;min-width:0;overflow-wrap:anywhere}.pt-root .pt-tile strong{font-size:1.25rem}
    .pt-root input.pt-ratio{width:5.5rem;max-width:100%;min-height:2.2rem}
    .pt-root .pt-picker{border:1px solid rgba(128,128,128,.35);border-radius:.6rem;padding:.4rem .6rem;margin:.3rem 0}.pt-root .pt-picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,11rem),1fr));gap:.1rem .7rem;max-height:14rem;overflow:auto}.pt-root .pt-picks label.pt-check{display:flex;gap:.35rem;align-items:center;min-height:2rem;overflow-wrap:anywhere}
    .pt-root .pt-eq{display:block;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    .pt-root .pt-seg{display:flex;flex-wrap:wrap;gap:.35rem;margin:.4rem 0}.pt-root .pt-contam table .pt-refrow :is(th,td){background:rgba(36,87,165,.12);font-weight:650}.pt-root .pt-otherlap{color:#d35400}
    .pt-root .pt-contam-table table{border-collapse:separate;border-spacing:0}.pt-root .pt-contam-table thead th{position:sticky;top:0;z-index:2;background:var(--zg-card,#fff);white-space:normal!important;min-width:4.5rem;vertical-align:bottom}.pt-root .pt-contam-table tr>th:first-child{position:sticky;left:0;z-index:1;background:var(--zg-card,#fff)}.pt-root .pt-contam-table thead tr>th:first-child{z-index:3}
    .pt-root .pt-contam-table thead .pt-g-mr{box-shadow:inset 0 3px #7d3c98}.pt-root .pt-contam-table thead .pt-g-pt{box-shadow:inset 0 3px #117a65}.pt-root .pt-contam-table thead .pt-g-info{box-shadow:inset 0 3px #9a7d0a}
    .pt-root .pt-atoms{display:inline-flex;margin-right:.5rem;vertical-align:middle}.pt-root .pt-atoms i{width:.85rem;height:.85rem;border-radius:50%;border:1px solid #0005;margin-right:-.22rem}.pt-root .pt-chiscale{display:block;width:100%;max-width:30rem;height:auto;margin:.5rem 0;color:var(--zg-ink,#111)}
    .pt-root .pt-frag{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:1rem;align-items:start}.pt-root .pt-sticks{width:100%;height:auto;color:var(--zg-ink,#111)}
    .pt-root .pt-formulas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,24rem),1fr));gap:.5rem}.pt-root .pt-formulas li{border:1px solid var(--zg-line,#cbd5e1);border-radius:.7rem;padding:.45rem .7rem!important}.pt-root .pt-formulas li .pt-links{display:flex;margin:.3rem 0 0}.pt-root .pt-formulas li.pt-known{border-left:5px solid #1f7a4d}
    .pt-root .pt-peaks{overflow-x:auto}.pt-root .pt-peaks svg{max-width:none;min-width:640px}
    .pt-root .pt-hover-opt{display:inline-flex;align-items:center;gap:.3rem;font-size:.8rem;cursor:pointer;white-space:nowrap}
    .pt-orbitals.pt-orbitals{max-height:none;overflow:visible;border:1px solid var(--zg-line);border-radius:.6rem;padding:.4rem .7rem}.pt-orbitals p{margin:.2rem 0}.pt-orb-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:.8rem;align-items:center}.pt-orb-svg{width:100%;height:auto;max-height:26rem}
    .pt-orb-grid .pt-pop-shells{text-align:center;min-width:0}.pt-orb-grid .pt-pop-shells svg{width:100%;height:auto}.pt-sub-keys{display:flex;gap:.7rem;justify-content:center;font-size:.75rem}.pt-sub-key i{display:inline-block;width:.6rem;height:.6rem;border-radius:50%;margin-inline-end:.25rem}
    @media (max-width:480px){.pt-orb-grid{grid-template-columns:1fr}.pt-orb-grid .pt-pop-shells{max-width:15rem;margin:auto}}
    .pt-root .pt-pop{position:fixed;z-index:60;width:min(30rem,calc(100vw - 12px));pointer-events:none;background:var(--zg-card,#fff);color:var(--zg-ink,#111);border:1px solid var(--zg-line,#cbd5e1);border-radius:.9rem;box-shadow:0 14px 40px rgba(0,0,0,.28);overflow:hidden;font-size:.8rem;line-height:1.3}
    .pt-root .pt-pop-head{display:flex;gap:.7rem;align-items:center;padding:.5rem .7rem}.pt-root .pt-pop-head strong{font-size:1.15rem}
    .pt-root .pt-pop-sym{display:flex;flex-direction:column;align-items:center;min-width:3rem}.pt-root .pt-pop-sym b{font-size:1.8rem;line-height:1}
    .pt-root .pt-pop>:not(.pt-pop-head):not(.pt-pop-body){padding:.3rem .7rem 0}
    .pt-root .pt-pop-body{display:grid;grid-template-columns:1fr 10rem;gap:.5rem;padding:.4rem .7rem .6rem}.pt-root .pt-pop-body table{border-collapse:collapse;width:100%;margin:0}
    .pt-root .pt-pop-body th{text-align:left;font-weight:600;opacity:.75;padding:.08rem .3rem .08rem 0;vertical-align:top}.pt-root .pt-pop-body td{padding:.08rem 0;overflow-wrap:anywhere}
    .pt-root .pt-pop-shells{display:flex;flex-direction:column;align-items:center;gap:.2rem;text-align:center}.pt-root .pt-pop-shells svg{width:100%;height:auto}
    .pt-root .pt-formulas{list-style:none;padding:0;margin:0}.pt-root .pt-formulas li{padding:.2rem 0}.pt-root .pt-formula{font-size:1.25rem;font-weight:650}
    .pt-root .pt-bond-els{display:flex;flex-wrap:wrap;gap:.6rem;align-items:end;margin:.6rem 0}.pt-root .pt-bond-el{display:flex;align-items:end;gap:.25rem;border:1px solid var(--zg-line,#cbd5e1);border-top:5px solid var(--el);border-radius:.7rem;padding:.4rem .5rem;max-width:100%}.pt-root .pt-bond-el select{max-width:12rem}
    .pt-root .pt-net-box{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1rem;align-items:center;border:1px solid var(--zg-line,#cbd5e1);border-radius:.8rem;padding:.6rem .8rem;margin:.5rem 0}.pt-root .pt-net{width:100%;height:auto;max-height:19rem;color:var(--zg-ink,#111)}.pt-root .pt-chi{width:auto}.pt-root .pt-chi td,.pt-root .pt-chi th{padding:.2rem .5rem;text-align:center}.pt-root .pt-net-key{list-style:none;padding:0;margin:.4rem 0}
    .pt-root .pt-tag{margin-left:.4rem;padding:.05rem .45rem;border-radius:1rem;background:#1f7a4d;color:#fff;font-size:.75rem;white-space:nowrap}.pt-root .pt-links{display:inline-flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:center;margin-left:.6rem}.pt-root p.pt-links{display:flex;margin-left:0}.pt-root .pt-links .zg-btn{padding:.15rem .6rem;min-height:0;font-size:.8rem}
    .pt-root .pt-bond-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.4rem 0}
    @media(max-width:760px){.pt-dialog{margin:auto 0 0;width:100vw;max-width:100vw;max-height:88vh;border-radius:1rem 1rem 0 0}.pt-dialog .pt-fold>summary,.pt-dialog .zg-btn{min-height:44px}}
    `));
    mobile.addEventListener?.('change',()=>{if(S.tab==='table')show()});
    function autoCell() { const w = app.clientWidth || 640; return Math.max(26, Math.min(64, Math.floor((w - 26) / 18) - 2)); }
    function grid(opts) { // opts: scheme, prop, unit, full, highlight(Set), onPick, selected, plain, found(Set), flash(sym, cls)
      const size = mobile.matches ? Math.max(50,S.cell || 54) : opts.full && nameLang()==='zh' ? Math.max(50,S.cell || autoCell()) : S.cell || autoCell(), scale = opts.scheme === 'heat' ? heatScale(opts.heatKey || 'mass') : null;
      const g = h('div', {class: 'pt-grid', style: {'--pt-cell': size + 'px'}, role: 'group', 'aria-label': t('tab_table')});
      for (let c = 1; c <= 18; c++) g.append(h('span', {class: 'pt-axis', style: {gridRow: 1, gridColumn: c + 1}}, c));
      for(const [period,range] of P.seriesMarkers||[])if(!m.elements.some(e=>e.row===period&&e.col===3))
        g.append(h('span',{class:'pt-axis pt-series',style:{gridRow:period+1,gridColumn:4,fontSize:Math.max(7,Math.min(12,size/5.1))+'px'}},range));
      for (const [r, label] of [[2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [7, 6], [8, 7], [10, '6*'], [11, '7*']]) g.append(h('span', {class: 'pt-axis', style: {gridRow: r, gridColumn: 1}}, label));
      for (const e of m.elements) {
        const base = opts.plain && !(opts.found && opts.found.has(e.sym)) ? {background: 'var(--zg-soft)', color: 'var(--zg-ink)', striped: false, dim: false}
          : P.cellStyle(m, e, opts.plain ? 'origin' : opts.scheme, {key: opts.heatKey || 'mass', unit: opts.unit, scale, highlight: opts.highlight});
        const nameTxt = opts.full && !opts.hideName ? cellName(e) : '', valTxt = opts.prop && !opts.hideValue ? P.cellText(m, e, opts.prop, S.lang, opts.unit) : '';
        const L = P.cellLayout(size, {uniform:true,cjk:nameLang()==='zh',reserveValue:!!opts.prop&&!opts.hideValue,textScale: S.textScale, sym: e.sym, z: e.z, name: nameTxt, value: valTxt, flag: opts.prop === 'country'});
        const at = (item, extra) => ({left: item.cx + 'px', top: item.cy + 'px', fontSize: item.px + 'px', ...extra});
        const cell = h('button', {type: 'button', class: 'pt-cell' + (base.striped ? ' striped' : '') + (base.dim ? ' dim' : '') + (opts.selected === e.sym ? ' sel' : '') + (opts.marked === e.sym ? ' mark' : ''), 'data-sym': e.sym, tabindex: (opts.selected || 'H') === e.sym ? 0 : -1,
          style: {gridRow: e.row + 1, gridColumn: e.col + 1, background: base.background, color: base.color},
          title: `${e.z} ${cellName(e)}` + (valTxt && !opts.hideName ? `: ${valTxt}` : ''), 'aria-label': `${e.z} ${e.sym} ${name(e)}`, onclick: ev => opts.onPick(e.sym, ev.shiftKey || ev.ctrlKey || ev.metaKey)},
          h('span', {class: 'pt-z', style: at(L.z,{transform:'translate(-50%,-50%)',textAlign:'center',fontVariantNumeric:'tabular-nums'})}, e.z), h('span', {class: 'pt-sym', style: at(L.sym)}, e.sym),
          L.name ? h('span', {class: 'pt-name', 'data-element-name':nameTxt, style: at(L.name)}, elementNameNode(nameTxt)) : null, L.val ? h('span', {class: 'pt-val', style: at(L.val)}, valTxt) : null);
        g.append(cell);
      }
      g.addEventListener('keydown', ev => { // arrow keys walk the table; Enter / Space (native click) selects, Shift+Enter marks
        const dirs = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}, d = dirs[ev.key], cur = ev.target.closest && ev.target.closest('.pt-cell');
        if (!d || !cur) return;
        const next = P.neighbor(m, cur.dataset.sym, d[0], d[1]); if (!next) return;
        ev.preventDefault(); cur.tabIndex = -1; const to = g.querySelector(`[data-sym="${next}"]`); to.tabIndex = 0; to.focus();
      });
      return {el: g, scale};
    }
    function legend(scheme, scale, prop, unit, onClick, activeFilter) {
      const box = h('div', {class: 'pt-legend'});
      if (scheme === 'heat' && scale) {
        const stops = (scale.ramp || P.RAMP).join(', ');
        const missing=m.elements.filter(e=>P.value(m,e,prop,unit)===null).length;
        const mid=scale.log ? Math.sqrt(scale.min*scale.max) : (scale.min+scale.max)/2;
        const row=()=>h('div',{style:{display:'flex',flexWrap:'wrap',justifyContent:'space-between',gap:'.4rem',alignItems:'center'}});
        const head=row(),ticks=row();
        head.append(h('strong',{},P.label(m,S.lang,prop)+' '+P.unitFor(m,prop,unit)),
          h('span',{class:'zg-small'},S.palette+(S.reverseHeat?' ←':' →')+(scale.log?' · log':'')+(missing?' · '+cellWords()[3]+' '+missing:'')));
        for(const v of [scale.min,mid,scale.max])ticks.append(h('span',{class:'zg-small'},P.formatNumber(v,S.lang,5)));
        box.append(h('div',{style:{display:'grid',width:'100%',gap:'.3rem',padding:'.5rem 0',fontVariantNumeric:'tabular-nums'}},head,
          h('span',{class:'pt-bar',style:{width:'100%',maxWidth:'none',height:'.9rem',background:'linear-gradient(90deg, '+stops+')'}}),ticks));
      } else if (scheme === 'origin') {
        const counts = P.legendCounts(m);
        for (const c of m.i18n.origins.order) box.append(h('button', {type: 'button', class: 'pt-chip' + (activeFilter === c ? ' on' : ''), 'aria-pressed': String(activeFilter === c), title: P.originDesc(m, S.lang, c), onclick: () => onClick(c)},
          h('i', {style: {background: m.i18n.origins.color[c]}}), P.originLabel(m, S.lang, c), h('b', {}, counts[c])));
      } else if (scheme === 'country') {
        const counts = P.countryCounts(m);
        for (const c of m.i18n.countries.order) box.append(h('button', {type: 'button', class: 'pt-chip' + (activeFilter === c ? ' on' : ''), 'aria-pressed': String(activeFilter === c), onclick: () => onClick(c)}, h('i', {style: {background: m.i18n.countries.color[c]}}), `${m.i18n.countries.flag[c]} ${P.countryLabel(m, S.lang, c)}`, h('b', {}, counts[c])));
      } else if (scheme === 'state') {
        for (const s of m.i18n.states.order) box.append(h('span', {class: 'pt-chip static'}, h('i', {style: {background: m.i18n.states.color[s]}}), P.stateLabel(m, S.lang, s)));
      } else {
        for (const b of m.i18n.groups.order) box.append(h('button', {type: 'button', class: 'pt-chip' + (activeFilter === b ? ' on' : ''), 'aria-pressed': String(activeFilter === b), onclick: () => onClick(b)}, h('i', {style: {background: m.i18n.groups.color[b]}}), P.groupLabel(m, S.lang, b)));
      }
      return box;
    }
    function originChips(e) {
      return h('span', {class: 'pt-chips'}, e.origin.map(c => h('span', {class: 'pt-chip static', title: P.originDesc(m, S.lang, c)}, h('i', {style: {background: m.i18n.origins.color[c]}}), P.originLabel(m, S.lang, c))));
    }
    // Optional popup while the mouse (or keyboard focus) is on an element box: properties and a shell picture.
    const hoverOn = () => { if (S.hover === undefined) { try { S.hover = localStorage.getItem('zg-pt-hover') === '1'; } catch (_) { S.hover = false; } } return S.hover; };
    function setHover(on) {
      S.hover = on; try { localStorage.setItem('zg-pt-hover', on ? '1' : '0'); } catch (_) {}
      for (const box of root.querySelectorAll('[data-hover-pop] input')) box.checked = on;
      if (!on) hidePop();
    }
    let pop = null;
    const hidePop = () => { if (pop) { pop.remove(); pop = null; } };
    const SUB_COLOR = ['#2a6fbb', '#d35400', '#1b8a5a', '#8e44ad'], SHELL_LETTER = 'KLMNOPQ';
    // Electrons drawn on one ring per shell, coloured by subshell (s, p, d, f); electrons of one subshell stand side by side.
    function shellSvg(e, legend = false) {
      const subs = P.subshells(m, e.sym), shells = [];
      for (const x of subs) (shells[x.n - 1] = shells[x.n - 1] || []).push(x);
      shells.forEach(list => list.sort((a, b) => a.l - b.l));
      const count = shells.map(list => list.reduce((n, x) => n + x.e, 0)), last = shells.length - 1, C = 100, step = Math.min(17, 70 / Math.max(1, last)), edge = Math.max(62, 24 + last * step + 6), kids = [];
      shells.forEach((list, i) => { const r = 24 + i * step;
        kids.push(h('svg:circle', {cx: C, cy: C, r, fill: 'none', stroke: 'currentColor', 'stroke-opacity': i === last ? 0.75 : 0.3, 'stroke-width': i === last ? 1.3 : 0.8}));
        let k = 0; for (const x of list) for (let j = 0; j < x.e; j++, k++) { const a = 2 * Math.PI * k / count[i] - Math.PI / 2; kids.push(h('svg:circle', {cx: C + r * Math.cos(a), cy: C + r * Math.sin(a), r: i === last ? 3.2 : 2.5, fill: SUB_COLOR[x.l], stroke: 'var(--zg-card,#fff)', 'stroke-width': 0.6})); }
      });
      kids.push(h('svg:circle', {cx: C, cy: C, r: 15, fill: '#2b3a55'}), h('svg:text', {x: C, y: C - 1, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff'}, e.sym), h('svg:text', {x: C, y: C + 9, 'text-anchor': 'middle', 'font-size': 8, fill: '#fff'}, `+${e.z}`));
      const key = [...new Set(subs.map(x => x.l))].sort().map(l => h('span', {class: 'pt-sub-key'}, h('i', {style: {background: SUB_COLOR[l]}}), 'spdf'[l]));
      return h('div', {class: 'pt-pop-shells'}, h('svg:svg', {viewBox: `${C - edge} ${C - edge} ${2 * edge} ${2 * edge}`, role: 'img', 'aria-label': `${t('hover_shells')}: ${count.join(', ')}`, xmlns: NSURI}, ...kids),
        h('small', {}, `${t('hover_shells')}: ${count.map((n, i) => (legend ? SHELL_LETTER[i] + '\u00a0' : '') + n).join(' · ')}`), h('div', {class: 'pt-sub-keys'}, key));
    }
    function showPop(cell) {
      const e = m.bySym[cell.dataset.sym]; if (!e || (pop && pop.dataset.for === e.sym)) return;
      hidePop();
      const bg = P.cellStyle(m, e, 'block'), keys = m.i18n.properties.order.filter(k => !['origin', 'name', 'symbol', 'z', 'number'].includes(k)).slice(0, 14);
      pop = h('div', {class: 'pt-pop', role: 'tooltip', 'data-for': e.sym},
        h('div', {class: 'pt-pop-head', style: {background: bg.background, color: bg.color}}, h('span', {class: 'pt-pop-sym'}, h('small', {}, e.z), h('b', {}, e.sym)), h('span', {}, h('strong', {}, name(e)), h('br'), P.groupLabel(m, S.lang, e.block) + ' · ' + P.stateLabel(m, S.lang, e.state))),
        originChips(e),
        h('div', {class: 'pt-pop-body'}, h('table', {}, h('tbody', {}, keys.map(k => h('tr', {}, h('th', {}, P.label(m, S.lang, k)), h('td', {}, P.formatValue(m, e, k, S.lang, S.unit)))))), shellSvg(e)));
      app.append(pop);
      const c = cell.getBoundingClientRect(), w = pop.offsetWidth, height = pop.offsetHeight;
      const left = c.right + 10 + w <= window.innerWidth ? c.right + 10 : Math.max(6, c.left - 10 - w);
      pop.style.left = left + 'px'; pop.style.top = Math.max(6, Math.min(c.top - 20, window.innerHeight - height - 6)) + 'px';
    }
    // Not in the games: the popup would give the answers away.
    const popCell = target => (hoverOn() && (S.tab === 'table' || S.tab === 'origins') && !target.closest?.('.pt-game') && target.closest?.('.pt-cell[data-sym]')) || null;
    app.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse') return; const cell = popCell(ev.target); if (cell) showPop(cell); else hidePop(); });
    app.addEventListener('pointerleave', hidePop);
    app.addEventListener('focusin', ev => { const cell = popCell(ev.target); if (cell && cell.matches(':focus-visible')) showPop(cell); else hidePop(); });
    app.addEventListener('pointerdown', hidePop);
    window.addEventListener('scroll', hidePop, {passive: true, capture: true});
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') hidePop(); });
    function elementCard(e, compact) { // compact = card inside the table gap (little room): no trace note
      const bg = P.cellStyle(m, e, 'origin');
      return [h('div', {class: 'pt-card-head'}, h('span', {class: 'pt-big' + (bg.striped ? ' striped' : ''), style: {background: bg.background, color: bg.color}}, h('small', {}, e.z), h('b', {}, e.sym)),
        h('div', {class: 'pt-card-text'}, h('strong', {}, name(e)), h('div', {class: 'zg-small zg-muted'}, P.groupLabel(m, S.lang, e.block) + ' · ' + P.stateLabel(m, S.lang, e.state) + ' · ' + P.formatValue(m, e, 'mass', S.lang))),
        h('button', {type: 'button', class: 'zg-btn zg-btn-ghost pt-more', onclick: () => openDialog(e)}, t('all_props')),
        h('label', {class: 'pt-hover-opt', 'data-hover-pop': ''}, h('input', {type: 'checkbox', checked: hoverOn(), onchange: ev => setHover(ev.target.checked)}), t('hover_pop'))),
        originChips(e), !compact && e.trace ? h('div', {class: 'zg-small zg-muted'}, m.i18n.origins.trace[S.lang]) : null];
    }
    // Level scheme: filling order from bottom to top, one column for s, p, d and f; boxes are orbitals, arrows are electrons (Hund's rule).
    function orbitalDiagram(e) {
      const subs = P.subshells(m, e.sym), total = subs.reduce((n, x) => n + x.e, 0), ROW = 19, W = [60, 124, 212, 330][Math.max(...subs.map(x => x.l))], H = subs.length * ROW + 22, COL = [30, 72, 138, 232], BOX = 13;
      const unpaired = subs.reduce((n, x) => n + P.orbitalFill(x.l, x.e).filter(b => b.up && !b.down).length, 0), kids = [];
      subs.forEach((x, i) => { const y = H - 20 - (i + 1) * ROW + 4, x0 = COL[x.l], color = SUB_COLOR[x.l], open = x.e < 4 * x.l + 2;
        kids.push(h('svg:text', {x: x0 - 4, y: y + 10.5, 'text-anchor': 'end', 'font-size': 10, 'font-weight': open ? 700 : 400, fill: 'currentColor'}, `${x.n}${x.letter}`));
        P.orbitalFill(x.l, x.e).forEach((b, k) => { const bx = x0 + k * BOX;
          kids.push(h('svg:rect', {x: bx, y, width: BOX, height: BOX, fill: color, 'fill-opacity': b.up ? (open ? 0.38 : 0.16) : 0, stroke: color, 'stroke-width': 1}));
          const arrow = (ax, up) => h('svg:path', {d: up ? `M${ax} ${y + 11}V${y + 2.5}m-1.8 2.4l1.8-2.4l1.8 2.4` : `M${ax} ${y + 2}V${y + 10.5}m-1.8-2.4l1.8 2.4l1.8-2.4`, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.1});
          if (b.up) kids.push(arrow(bx + (b.down ? 4 : 6.5), true)); if (b.down) kids.push(arrow(bx + 9, false)); });
      });
      'spdf'.split('').forEach((c, l) => { if (subs.some(x => x.l === l)) kids.push(h('svg:text', {x: COL[l] + (2 * l + 1) * BOX / 2, y: H - 5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: SUB_COLOR[l]}, c)); });
      return h('div', {class: 'pt-orbitals'}, h('p', {}, h('b', {}, e.config), ` · ${t('orb_total')}: ${total} · ${t('orb_unpaired')}: ${unpaired}`),
        h('div', {class: 'pt-orb-grid'}, shellSvg(e, true), h('svg:svg', {class: 'pt-orb-svg', style: {maxWidth: W * 1.5 + 'px'}, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${P.label(m, S.lang, 'config')}: ${e.config}`, xmlns: NSURI}, ...kids)),
        h('p', {class: 'zg-small zg-muted'}, t('orb_note')));
    }
    function openDialog(e) {
      const dlg = h('dialog', {class: 'pt-dialog', 'aria-label': name(e)});
      const rows = m.i18n.properties.order.filter(k => k !== 'origin').map(k => h('tr', {title: P.definition(m, S.lang, k)}, h('th', {}, P.label(m, S.lang, k)), h('td', {}, P.formatValue(m, e, k, S.lang, S.unit))));
      dlg.append(h('div', {class: 'pt-dialog-body'}, ...elementCard(e).slice(0, 1), h('h3', {}, P.label(m, S.lang, 'origin')),
        originChips(e), ...e.origin.map(c => h('p', {class: 'zg-small'}, h('b', {}, P.originLabel(m, S.lang, c) + ': '), P.originDesc(m, S.lang, c))), e.trace ? h('p', {class: 'zg-small zg-muted'}, m.i18n.origins.trace[S.lang]) : null,
        h('h3', {}, P.label(m, S.lang, 'config')), orbitalDiagram(e),
        h('table', {class: 'pt-table'}, h('tbody', {}, rows)), ION ? ionFolders(e) : null, h('button', {type: 'button', class: 'zg-btn', onclick: () => { dlg.close(); dlg.remove(); }}, t('close'))));
      showDialog(dlg);
    }
    const select = (label, value, options, onchange, extra = {}) => h('label', {class: 'pt-field'}, label, h('select', {onchange: ev => onchange(ev.target.value), ...extra}, options.map(([v, text]) => h('option', {value: v, selected: String(v) === String(value)}, text))));
    const check = (label, on, onchange) => h('label', {class: 'pt-field pt-check'}, h('input', {type: 'checkbox', checked: on, onchange: ev => onchange(ev.target.checked)}), label);
    const extraLabel = k => (k === 'group' ? t('tr_group') : k === 'period' ? t('tr_period') : k === 'iso_n' ? t('cell_isocount') : k === 'origin_n' ? t('cell_origincount') : P.label(m, S.lang, k));
    const propOptions = (withNone) => [...(withNone ? [['', t('none_prop')]] : []), ...numProps.filter(k => k !== 'z' || withNone).map(k => [k, P.label(m, S.lang, k)]), ...(withNone ? P.CELL_EXTRAS.map(k => [k, extraLabel(k)]) : [])];
    const unitSelect = prop => (prop === 'ie' || prop === 'ea') ? select(t('unit'), S.unit, [['eV', 'eV'], ['kJ/mol', 'kJ/mol']], v => { S.unit = v; refresh(); }) : null;

    // ---- exports: PNG / SVG / CSV downloads (same geometry as the desktop version of this table) --------------------
    const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', NSURI = 'http://www.w3.org/2000/svg';
    const esc = x => String(x).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
    function note(text) { S.note = text; const out = root.querySelector('[data-pt-note]'); if (out) out.textContent = text; }
    function download(blob, filename) { // starts a browser download of a Blob
      const url = URL.createObjectURL(blob), a = h('a', {href: url, download: filename});
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      note(t('downloaded') + ': ' + filename);
    }
    const attempt = fn => { try { fn(); } catch (err) { note(t('dl_failed') + ': ' + err.message); } };
    const dlBtn = (label, title, fn) => h('button', {type: 'button', 'data-pdf-ready':label==='PNG'?'true':null, class: 'zg-btn zg-btn-ghost', title, onclick: () => attempt(fn)}, label);
    const stamp = () => `${S.lang}`;
    function cellData(e, snap) { // style, texts and layout of one cell for the export (cell edge 48 logical px)
      const st = P.cellStyle(m, e, snap.scheme, {key: snap.heatKey || 'mass', unit: snap.unit, scale: snap.scale, highlight: snap.hl}), nameTxt = snap.full ? P.displayName(e, snap.nameLang || S.lang) : '';
      const valTxt = snap.prop && !snap.hideValue ? P.cellText(m, e, snap.prop, S.lang, snap.unit) : '';
      return {st, name: nameTxt, value: valTxt, L: P.cellLayout(48, {uniform:true,cjk:(snap.nameLang||S.lang)==='zh',reserveValue:!!snap.prop&&!snap.hideValue,textScale: snap.textScale || 1, sym: e.sym, z: e.z, name: nameTxt, value: valTxt, flag: snap.prop === 'country'})};
    }
    function roundRect(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function drawCell(ctx, r, e, snap, c) { // one element cell on a canvas (logical pixels; the context carries the pixel scale)
      const d = cellData(e, snap), st = d.st, fills = st.fills, L = d.L;
      ctx.save(); if (st.dim) ctx.globalAlpha = 0.2;
      roundRect(ctx, r.x, r.y, c, c, c * 0.12);
      if (fills.length === 1) ctx.fillStyle = fills[0];
      else { const g = ctx.createLinearGradient(r.x, r.y, r.x + c, r.y + c), n = fills.length, eps = 0.002; fills.forEach((col, i) => { g.addColorStop(i === 0 ? 0 : i / n + eps, col); g.addColorStop(i === n - 1 ? 1 : (i + 1) / n - eps, col); }); ctx.fillStyle = g; }
      ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = Math.max(0.6, c * 0.015); ctx.stroke();
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = `700 ${L.sym.px}px ${FONT}`;
      if (st.striped) { const w = ctx.measureText(e.sym).width + c * 0.14; ctx.fillStyle = 'rgba(255,255,255,.84)'; roundRect(ctx, r.x + L.sym.cx - w / 2, r.y + L.sym.y + L.sym.h * 0.08, w, L.sym.h * 0.86, c * 0.07); ctx.fill(); }
      ctx.fillStyle = st.color; ctx.fillText(e.sym, r.x + L.sym.cx, r.y + L.sym.cy);
      ctx.textAlign = 'center'; ctx.font = `${L.z.px}px ${FONT}`; ctx.fillText(String(e.z), r.x + L.z.cx, r.y + L.z.cy);
      ctx.textAlign = 'center';
      if (L.name && hanPaths[d.name]) {
        const {cx,cy,px}=L.name;
        ctx.save();ctx.translate(r.x+cx-px/2,r.y+cy-px/2);ctx.scale(px/1000,px/1000);
        ctx.fill(new Path2D(hanPaths[d.name]));ctx.restore();
      } else if (L.name) { ctx.font = `${L.name.px}px ${FONT}`; ctx.fillText(d.name, r.x + L.name.cx, r.y + L.name.cy); }
      if (L.val) { ctx.font = `${L.val.px}px ${FONT}`; ctx.fillText(d.value, r.x + L.val.cx, r.y + L.val.cy); }
      ctx.restore();
      if (snap.mark === e.sym) { ctx.save(); ctx.setLineDash([c * 0.1, c * 0.06]); ctx.strokeStyle = '#e5484d'; ctx.lineWidth = Math.max(1.5, c * 0.045); roundRect(ctx, r.x + c * 0.03, r.y + c * 0.03, c * 0.94, c * 0.94, c * 0.1); ctx.stroke(); ctx.restore(); }
      if (snap.sel === e.sym) { ctx.save(); ctx.strokeStyle = '#111111'; ctx.lineWidth = Math.max(1.5, c * 0.05); roundRect(ctx, r.x + c * 0.02, r.y + c * 0.02, c * 0.96, c * 0.96, c * 0.11); ctx.stroke(); ctx.restore(); }
    }
    const PERIOD_LABELS = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [9, '6*'], [10, '7*']];
    // Colour key of a saved image: title, legend chips (or the heat-map bar) and a wrapped description. It is built as drawing
    // primitives (text / rect / grad, coordinates relative to the key origin) that the canvas and the SVG writer both use.
    let measureCtx = null;
    const measurer = (px, weight = '') => { measureCtx = measureCtx || document.createElement('canvas').getContext('2d'); measureCtx.font = `${weight} ${px}px ${FONT}`.trim(); return s => measureCtx.measureText(s).width; };
    const schemeName = scheme => ({block: t('sch_block'), origin: t('sch_origin'), country: t('sch_country'), state: t('sch_state'), heat: t('sch_heat')}[scheme] || '');
    function tableKey(snap, width, c) { // width in logical px, c = cell edge of the image; returns {h, prims}
      const px = c * 0.3, items = P.legendItems(m, snap.scheme, S.lang, {heatKey: snap.heatKey, unit: snap.unit, scale: snap.scale}), prims = [], log = items.bar && items.bar.log ? ' (log)' : '';
      let top = 0; // top edge of the next block
      prims.push({k: 'text', x: 0, y: top + px * 0.7, px: px * 1.15, bold: true, txt: `${t('scheme')}: ${schemeName(snap.scheme)}${snap.scheme === 'heat' ? ' – ' + P.label(m, S.lang, snap.heatKey || 'mass') : ''}`}); top += px * 1.5;
      if (items.bar) {
        const b = items.bar, bw = Math.min(width * 0.6, c * 8);
        prims.push({k: 'grad', x: 0, y: top, w: bw, h: px, stops: snap.scale?.ramp || b.ramp}, {k: 'text', x: bw + px * 0.6, y: top + px / 2, px, txt: `${P.formatNumber(b.lo, S.lang, 4)} … ${P.formatNumber(b.hi, S.lang, 4)} ${b.unit}${log}`}); top += px * 1.6;
      } else {
        const lay = P.layoutChips(items.chips, width, px, measurer(px));
        for (const it of lay.items) prims.push({k: 'rect', x: it.x, y: top + it.y + (it.h - it.dot) / 2, w: it.dot, h: it.dot, fill: it.chip.fills[0]}, {k: 'text', x: it.x + it.dot + px * 0.3, y: top + it.y + it.h / 2, px, txt: it.text});
        top += lay.height + px * 0.3;
      }
      const desc = snap.scheme==='heat' && !snap.points ? heatDescription(snap) : t(snap.points ? 'key_points' : 'key_' + snap.scheme, {log}) + (snap.scheme === 'origin' ? ' ' + t('src_caveat') : ''); // charts: "each point", not "each cell"
      for (const line of P.wrapText(desc, width, measurer(px * 0.92))) { prims.push({k: 'text', x: 0, y: top + px * 0.65, px: px * 0.92, muted: true, txt: line}); top += px * 1.3; }
      return {h: top, prims};
    }
    function drawKey(ctx, kb) { // canvas writer of the key primitives
      ctx.save(); ctx.translate(kb.x, kb.y); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      for (const p of kb.key.prims) {
        if (p.k === 'text') { ctx.font = `${p.bold ? '700 ' : ''}${p.px}px ${FONT}`; ctx.fillStyle = p.muted ? '#555555' : '#222222'; ctx.fillText(p.txt, p.x, p.y); }
        else if (p.k === 'rect') { roundRect(ctx, p.x, p.y, p.w, p.h, p.w * 0.2); ctx.fillStyle = p.fill; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; ctx.stroke(); }
        else { const g = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0); p.stops.forEach((col, i) => g.addColorStop(i / (p.stops.length - 1), col)); ctx.fillStyle = g; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.6; ctx.strokeRect(p.x, p.y, p.w, p.h); }
      }
      ctx.restore();
    }
    function keySvg(prims, ink = '#222', muted = '#555') { // SVG writer of the key primitives (ink colours for a dark chart background)
      return prims.map(p => (p.k === 'text' ? `<text x="${p.x.toFixed(2)}" y="${p.y.toFixed(2)}" font-size="${p.px.toFixed(2)}"${p.bold ? ' font-weight="700"' : ''} fill="${p.muted ? muted : ink}" dominant-baseline="middle">${esc(p.txt)}</text>`
        : p.k === 'rect' ? `<rect x="${p.x.toFixed(2)}" y="${p.y.toFixed(2)}" width="${p.w.toFixed(2)}" height="${p.h.toFixed(2)}" rx="${(p.w * 0.2).toFixed(2)}" fill="${p.fill}" stroke="rgba(128,128,128,.6)" stroke-width=".6"/>`
        : `<defs><linearGradient id="keybar">${p.stops.map((col, i) => `<stop offset="${(i / (p.stops.length - 1)).toFixed(3)}" stop-color="${col}"/>`).join('')}</linearGradient></defs><rect x="${p.x.toFixed(2)}" y="${p.y.toFixed(2)}" width="${p.w.toFixed(2)}" height="${p.h.toFixed(2)}" fill="url(#keybar)" stroke="rgba(128,128,128,.6)" stroke-width=".6"/>`)).join('');
    }
    function imageSize(snap, scale, withKey) { // geometry of the table image with or without the colour key below the table
      const c = 48, L = P.tableLayout(m, c), kb = withKey ? {key: tableKey(snap, L.width - L.left, c), x: L.left, y: L.height + 2 + c * 0.35} : null;
      return {c, L, kb, W: Math.ceil((L.width + 2) * scale), H: Math.ceil((L.height + 2 + (kb ? c * 0.35 + kb.key.h + 4 : 0)) * scale), vw: Math.ceil(L.width + 2), vh: Math.ceil(L.height + 2 + (kb ? c * 0.35 + kb.key.h + 4 : 0))};
    }
    function tableCanvas(snap, scale, withKey = true) { // the table (and optionally its colour key) as a canvas of (width x scale) pixels
      const {c, L, kb, W, H} = imageSize(snap, scale, withKey);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d'); if (!ctx) throw new Error('canvas');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.scale(scale, scale);
      ctx.fillStyle = '#555555'; ctx.font = `${c * 0.24}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let col = 1; col <= 18; col++) ctx.fillText(String(col), L.left + (col - 1) * L.pitch + c / 2, L.top / 2);
      ctx.textAlign = 'right'; for (const [row, label] of PERIOD_LABELS) ctx.fillText(label, L.left * 0.85, L.top + P.rowOffset(row) * L.pitch + c / 2);
      for (const e of m.elements) drawCell(ctx, L.rects[e.sym], e, snap, c);
      if (kb) drawKey(ctx, kb);
      return cv;
    }
    function tableSvg(snap, withKey = true) { // the table (and optionally its colour key) as scalable vector graphics
      const {c, L, kb, vw: W, vh: H} = imageSize(snap, 1, withKey), defs = new Map(), parts = [];
      const gradient = fills => { const key = fills.join(''); if (!defs.has(key)) defs.set(key, `<linearGradient id="g${defs.size}" x1="0" y1="0" x2="1" y2="1">${fills.map((col, i) => `<stop offset="${i === 0 ? 0 : (i / fills.length + 0.002).toFixed(4)}" stop-color="${col}"/><stop offset="${i === fills.length - 1 ? 1 : ((i + 1) / fills.length - 0.002).toFixed(4)}" stop-color="${col}"/>`).join('')}</linearGradient>`); return `url(#g${[...defs.keys()].indexOf(key)})`; };
      for (let col = 1; col <= 18; col++) parts.push(`<text x="${(L.left + (col - 1) * L.pitch + c / 2).toFixed(2)}" y="${(L.top / 2).toFixed(2)}" text-anchor="middle" dominant-baseline="middle" font-size="${c * 0.24}" fill="#555">${col}</text>`);
      for (const [row, label] of PERIOD_LABELS) parts.push(`<text x="${(L.left * 0.85).toFixed(2)}" y="${(L.top + P.rowOffset(row) * L.pitch + c / 2).toFixed(2)}" text-anchor="end" dominant-baseline="middle" font-size="${c * 0.24}" fill="#555">${label}</text>`);
      for (const e of m.elements) {
        const r = L.rects[e.sym], d = cellData(e, snap), st = d.st, Y = d.L, g = [`<g${st.dim ? ' opacity="0.2"' : ''}>`, `<rect x="${r.x.toFixed(2)}" y="${r.y.toFixed(2)}" width="${c}" height="${c}" rx="${c * 0.12}" fill="${st.fills.length === 1 ? st.fills[0] : gradient(st.fills)}" stroke="rgba(0,0,0,.22)" stroke-width="${Math.max(0.6, c * 0.015)}"/>`];
        const T = (x, y, px, extra, txt, anchor = 'middle') => `<text x="${(r.x + x).toFixed(2)}" y="${(r.y + y).toFixed(2)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${px.toFixed(2)}" fill="${st.color}"${extra}>${esc(txt)}</text>`;
        if (st.striped) { const w = Y.sym.px * 0.62 * e.sym.length + c * 0.14; g.push(`<rect x="${(r.x + Y.sym.cx - w / 2).toFixed(2)}" y="${(r.y + Y.sym.y + Y.sym.h * 0.08).toFixed(2)}" width="${w.toFixed(2)}" height="${(Y.sym.h * 0.86).toFixed(2)}" rx="${c * 0.07}" fill="rgba(255,255,255,.84)"/>`); }
        g.push(T(Y.sym.cx, Y.sym.cy, Y.sym.px, ' font-weight="700"', e.sym), T(Y.z.cx, Y.z.cy, Y.z.px, '', String(e.z), 'middle'));
        if (Y.name && hanPaths[d.name]) {
          const {cx,cy,px}=Y.name;
          g.push(`<path fill="${st.color}" transform="translate(${r.x+cx-px/2} ${r.y+cy-px/2}) scale(${px/1000})" d="${hanPaths[d.name]}"><title>${d.name}</title></path>`);
        } else if (Y.name) g.push(T(Y.name.cx, Y.name.cy, Y.name.px, '', d.name));
        if (Y.val) g.push(T(Y.val.cx, Y.val.cy, Y.val.px, '', d.value));
        g.push('</g>');
        if (snap.mark === e.sym) g.push(`<rect x="${(r.x + c * 0.03).toFixed(2)}" y="${(r.y + c * 0.03).toFixed(2)}" width="${c * 0.94}" height="${c * 0.94}" rx="${c * 0.1}" fill="none" stroke="#e5484d" stroke-width="${Math.max(1.5, c * 0.045)}" stroke-dasharray="${c * 0.1} ${c * 0.06}"/>`);
        if (snap.sel === e.sym) g.push(`<rect x="${(r.x + c * 0.02).toFixed(2)}" y="${(r.y + c * 0.02).toFixed(2)}" width="${c * 0.96}" height="${c * 0.96}" rx="${c * 0.11}" fill="none" stroke="#111" stroke-width="${Math.max(1.5, c * 0.05)}"/>`);
        parts.push(g.join(''));
      }
      if (kb) parts.push(`<g id="periodic-legend" transform="translate(${kb.x.toFixed(2)} ${kb.y.toFixed(2)})">${keySvg(kb.key.prims)}</g>`);
      return `<svg xmlns="${NSURI}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family='${FONT.replace(/"/g, '&quot;')}'><rect width="${W}" height="${H}" fill="#fff"/><defs>${[...defs.values()].join('')}</defs>${parts.join('')}</svg>`;
    }
    function inlineSvg(svg, withKey = false) { // copy of a chart SVG with the computed colours and fonts written into it (CSS variables resolved); withKey adds the block colour key below a chart that marks it (data-key)
      const clone = svg.cloneNode(true), src = [svg, ...svg.querySelectorAll('*')], dst = [clone, ...clone.querySelectorAll('*')];
      src.forEach((node, i) => { const cs = getComputedStyle(node); for (const prop of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-size', 'font-family', 'font-weight', 'opacity']) dst[i].style.setProperty(prop, cs.getPropertyValue(prop)); });
      const vb = svg.viewBox.baseVal, card = svg.closest('.zg-card'), bg = document.createElementNS(NSURI, 'rect');
      let extra = 0, keyG = null; // height added for the colour key
      if (withKey && svg.getAttribute('data-key') === 'block') {
        const kk = tableKey({scheme: 'block', points: true}, vb.width - 24, 40), tick = svg.querySelector('text'), ink = tick ? getComputedStyle(tick).fill : '#222222';
        extra = kk.h + 14; keyG = document.createElementNS(NSURI, 'g'); keyG.setAttribute('transform', `translate(12 ${vb.height + 6})`); keyG.innerHTML = keySvg(kk.prims, ink, ink);
      }
      clone.setAttribute('xmlns', NSURI); clone.setAttribute('width', vb.width); clone.setAttribute('height', vb.height + extra); clone.setAttribute('viewBox', `0 0 ${vb.width} ${vb.height + extra}`);
      clone.setAttribute('font-family', FONT);
      bg.setAttribute('width', vb.width); bg.setAttribute('height', vb.height + extra); bg.setAttribute('fill', card ? getComputedStyle(card).backgroundColor : '#ffffff'); clone.insertBefore(bg, clone.firstChild);
      if (keyG) clone.append(keyG);
      return {text: new XMLSerializer().serializeToString(clone), w: vb.width, h: vb.height + extra};
    }
    function svgPng(svg, scale, filename, pdf=false) { // chart -> PNG with (viewBox width x scale) pixels
      const {text, w, h: hh} = inlineSvg(svg, S.exKey), img = new Image();
      img.onload = () => { const cv = document.createElement('canvas'); cv.width = Math.round(w * scale); cv.height = Math.round(hh * scale); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); if(pdf){window.zgExport.pdf(cv,filename);return;} cv.toBlob(b => (b ? download(b, filename) : note(t('dl_failed'))), 'image/png'); };
      img.onerror = () => note(t('dl_failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
    }
    const scaleSelect = after => select(t('image_scale'), S.imgScale, [1, 2, 3, 4, 6, 8].map(x => [x, x + '×']), v => { S.imgScale = Number(v); if (after) after(); });
    const chartButtons = (chart, stem) => { const now = typeof chart === 'function' ? chart : () => chart, svg = now(); return [scaleSelect(), svg.getAttribute('data-key') ? check(t('ex_key'), S.exKey, v => { S.exKey = v; }) : null, dlBtn('PNG', 'PNG', () => svgPng(now(), S.imgScale, `${stem}-${stamp()}.png`)), window.zgExport?.pdf ? dlBtn('PDF', 'PDF', () => svgPng(now(),S.imgScale,stem,true)) : null, dlBtn('SVG', 'SVG', () => download(new Blob([inlineSvg(now(), S.exKey).text], {type: 'image/svg+xml'}), `${stem}-${stamp()}.svg`))]; };
    const csvDownload = (rows, stem, comments = []) => download(new Blob(['﻿' + P.toCsv(rows, comments)], {type: 'text/csv;charset=utf-8'}), `${stem}-${stamp()}.csv`);
    // Description lines for the colour columns of the CSV: scheme, its explanation and the colour of every class.
    function heatDescription(snap) {
      return cellWords()[2]+' · '+P.label(m,S.lang,snap.heatKey)+(snap.scale?.log?' (log)':'')+' · '+t('show')+' · '+(snap.prop?extraLabel(snap.prop):cellWords()[0])+' · '+cellWords()[3]+' #e5e7eb';
    }
    function colourNotes(snap) {
      const items = P.legendItems(m, snap.scheme, S.lang, {heatKey: snap.heatKey, unit: snap.unit, scale: snap.scale});
      return [`${t('scheme')}: ${schemeName(snap.scheme)}`, (items.bar ? heatDescription(snap) : t('key_' + snap.scheme, {log:''})) + ' [colour_class, colour_hex]',
        ...(items.bar ? [`${P.formatNumber(items.bar.lo, S.lang, 6)} ... ${P.formatNumber(items.bar.hi, S.lang, 6)} ${items.bar.unit}: ${(snap.scale?.ramp || items.bar.ramp).join(' -> ')}; no data: #e5e7eb`] : items.chips.map(c => `${c.fills[0]} = ${c.label} (${c.count})`))];
    }
    function tableCsv() { // data export of the whole table; options: colour columns and # description lines (both off by default)
      const heatKey = heatProperty(), snap = S.snap || {scheme: S.scheme, heatKey, unit: S.unit, scale: S.scheme === 'heat' ? heatScale(heatKey) : null};
      const rows = P.csvRows(m, S.lang, {nameLang: nameLang(), colour: S.exCsvColour ? {scheme: snap.scheme, key: snap.heatKey || 'mass', unit: snap.unit, scale: snap.scale || undefined} : null});
      csvDownload(rows, 'periodic-table-data', S.exCsvDesc ? P.csvComments(m, S.lang, m.i18n.properties.order, S.exCsvColour ? colourNotes(snap) : []) : []);
    }

    // ---- tabs --------------------------------------------------------------------------------
    const tabs = {};
    tabs.table = () => {
      const host = h('div'), bar = h('div', {class: 'pt-bar-row'}), body = h('div', {class: 'pt-body'}), cardEl = h('div', {class: 'pt-card'}), narrow = h('div', {class: 'pt-card pt-card-narrow'});
      const phone=mobile.matches, words=phoneLabels[S.lang]||phoneLabels.en;
      const phoneRow=h('div',{class:'pt-phone-row'});
      const button=(label,fn)=>h('button',{type:'button',class:'zg-btn zg-btn-ghost',onclick:fn},label);
      let offset=S.scrollLeft||0;
      let yearIn = null, yearOut = null;
      S.drawTable = () => draw();
      function chartLink() {
        const isotope = P.searchIsotope?.(m,S.query);
        if (!isotope || !document.querySelector('[data-nuclide-chart]')) return null;
        const url = new URL(location.href);
        url.hash = 'nuclide-chart';
        url.searchParams.set('nuclide',isotope.name);
        if (isotope.state) url.searchParams.set('state',isotope.state);
        else url.searchParams.delete('state');
        const label = {en:'Find on nuclear chart',zh:'在核素图中查找',fi:'Hae nuklidikartalta',ja:'核図表で検索',fr:'Rechercher sur la carte des nucléides',de:'In der Nuklidkarte suchen'};
        return h('a',{class:'zg-btn zg-btn-ghost',href:url.href,'data-pt-nuclide-link':''},
          (label[S.lang] || label.en)+' · '+isotope.name+(isotope.state?'['+isotope.state+']':''));
      }
      const selectSearch=()=>{const r=P.search(m,S.query);if(!S.query.trim()||!r.length)return;S.sel=r[0];search.blur();draw();const cell=body.querySelector('[data-sym="'+S.sel+'"]');cell?.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'});};
      const search = h('input', {type: 'search', class: 'pt-search', enterkeyhint:'search', placeholder: t('search'), 'aria-label': t('search'), value: S.query, oninput: ev => { S.query = ev.target.value; draw(); }, onkeydown: ev => { if (ev.key === 'Enter'&&!ev.isComposing) {ev.preventDefault();selectSearch();} }});
      const pickSearch=h('button',{type:'button',class:'zg-btn pt-select-result',onclick:selectSearch},({en:'Select result',zh:'选择搜索结果',fi:'Valitse hakutulos',de:'Suchergebnis auswählen',ja:'検索結果を選択',fr:'Sélectionner le résultat'})[S.lang]||'Select result');
      const stopPlay = () => { clearInterval(S.playTimer); S.playTimer = 0; };
      function togglePlay() {
        if (S.playTimer) { stopPlay(); return; }
        if (S.year >= 2020) S.year = 1650;
        S.playTimer = setInterval(() => { S.year = Math.min(2020, S.year + 3); if (yearIn) yearIn.value = S.year; draw(); if (S.year >= 2020) stopPlay(); }, 90);
      }
      // Save the discovery timeline (the same steps as Play) as a video; a header band shows the year, the number of known elements and a progress bar.
      function recordTimeline(btn) {
        if (!window.zgExport || !window.zgExport.record) { note(t('dl_failed')); return; }
        stopPlay();
        const years = P.timelineYears(1650, 2020, 3), base = {...S.snap, sel: '', mark: '', hl: null}, scale = 1.4, label = btn.textContent;
        const frame = year => tableCanvas({...base, hl: P.knownBy(m, year)}, scale, S.exKey);
        const first = frame(years[0]), band = Math.round(78 * scale), cv = document.createElement('canvas');
        cv.width = first.width; cv.height = first.height + band;
        const ctx = cv.getContext('2d');
        const paint = year => {
          const known = P.knownBy(m, year), tc = frame(year), pad = 14 * scale, barW = cv.width - 2 * pad, barY = 46 * scale, frac = (year - 1650) / 370;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.fillStyle = '#222222'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `700 ${24 * scale}px system-ui, sans-serif`;
          ctx.fillText(`${t('known_by')}: ${year}`, pad, 22 * scale);
          ctx.textAlign = 'right'; ctx.font = `600 ${18 * scale}px system-ui, sans-serif`; ctx.fillText(`${known.size} / ${m.elements.length}`, cv.width - pad, 22 * scale);
          ctx.fillStyle = '#e5e7eb'; ctx.fillRect(pad, barY, barW, 9 * scale);
          ctx.fillStyle = '#3b82f6'; ctx.fillRect(pad, barY, barW * frac, 9 * scale);
          ctx.fillStyle = '#1e3a8a'; ctx.fillRect(pad + barW * frac - 1.5 * scale, barY - 4 * scale, 3 * scale, 17 * scale);
          ctx.fillStyle = '#555555'; ctx.font = `${11 * scale}px system-ui, sans-serif`; ctx.textAlign = 'center';
          for (const y of [1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000, 2020]) ctx.fillText(String(y), pad + barW * (y - 1650) / 370, barY + 24 * scale);
          ctx.drawImage(tc, 0, band);
        };
        const stepMs = 90, hold = 8, frames = [...Array(hold).fill(years[0]), ...years, ...Array(hold).fill(years[years.length - 1])];
        paint(frames[0]);
        const rec = window.zgExport.record(cv, frames.length * stepMs / 1000 + 0.8, 'periodic-table-timeline', on => { btn.disabled = on; btn.textContent = on ? '… ' + t('save_video') : label; }, {fps: 30, bitrate: 8e6});
        if (!rec) return;
        let i = 0; const timer = setInterval(() => { i += 1; if (i >= frames.length) { clearInterval(timer); return; } paint(frames[i]); }, stepMs);
      }
      function heatControls() {
        if (S.scheme !== 'heat') return [];
        const words = heatWords[S.lang] || heatWords.en;
        const log = check(t('logscale'), S.log, v => { S.log = v; draw(); });
        if (heatScale(heatProperty()).min <= 0) {
          const input = log.querySelector('input');
          input.disabled = true; input.checked = false;
          log.append(h('small',{},words[4]));
        }
        return [
          select(words[0], S.heatProp, [['','Auto · '+P.label(m,S.lang,P.NUMERIC.includes(S.prop)?S.prop:'mass')], ...numProps.map(k=>[k,P.label(m,S.lang,k)])],
            v => { S.heatProp=v; rebuildBar(); draw(); }, {'data-pt-heat-property':''}),
          select(words[2], S.palette, Object.keys(palettes).map(k=>[k,k]),
            v => { S.palette=v; draw(); }, {'data-pt-palette':''}),
          check(words[3],S.reverseHeat,v=>{ S.reverseHeat=v; draw(); }), log
        ];
      }
      function rebuildBar() {
        const videoBtn = S.timeline ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-timeline-video': '', onclick: () => recordTimeline(videoBtn)}, '🎬 ' + t('save_video')) : null;
        yearIn = S.timeline ? h('input', {type: 'range', min: 1650, max: 2020, step: 1, value: S.year, 'aria-label': t('known_by'), oninput: ev => { S.year = Number(ev.target.value); draw(); }}) : null;
        yearOut = S.timeline ? h('output', {class: 'pt-year'}) : null;
        fill(bar, select(t('scheme'), S.scheme, [['block', t('sch_block')], ['origin', t('sch_origin')], ['country', t('sch_country')], ['state', t('sch_state')], ['heat', t('sch_heat')]], v => { S.scheme = v; S.filter = null; rebuildBar(); draw(); }),
          valueControl(()=>{rebuildBar();draw();}), unitSelect(S.scheme === 'heat' && ['ie','ea'].includes(heatProperty()) ? heatProperty() : S.prop), check(fullNamesLabel(), S.full, v => { S.full = v; rebuildBar(); draw(); }), 
          ...heatControls(),
          check(t('timeline'), S.timeline, v => { S.timeline = v; if (!v) stopPlay(); rebuildBar(); draw(); }), yearIn, yearOut, S.timeline ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: togglePlay}, '▶ ' + t('play')) : null, videoBtn,
          h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-clear-selection': '', title: t('clear_sel'), onclick: clearSelection}, '✕ ' + t('clear_sel')),
          h('label', {class: 'pt-field'}, t('cell'), h('input', {type: 'range', min: 24, max: 80, step: 1, value: S.cell || autoCell(), oninput: ev => { S.cell = Number(ev.target.value); draw(); }})),
          h('label', {class: 'pt-field'}, `${t('cell_text')} (${Math.round(S.textScale * 100)} %)`, h('input', {type: 'range', min: 50, max: 200, step: 5, value: Math.round(S.textScale * 100), 'aria-label': t('cell_text'), oninput: ev => { S.textScale = Number(ev.target.value) / 100; rebuildBar(); draw(); }})), phone?null:search,phone?null:pickSearch);
        if(phone){
          pickSearch.textContent=words[5];
          fill(phoneRow,search,pickSearch,button(words[2],clearSelection),
            button(words[1],()=>body.querySelector('.pt-export')?.scrollIntoView({block:'center'})));
        }
      }
      function compareBox() { // second element: Shift/Ctrl/Cmd+click in the table
        if (!S.mark) return h('p', {class: 'zg-small zg-muted'}, t('compare_hint'));
        const A = m.bySym[S.sel], B = m.bySym[S.mark], rows = P.compareRows(m, S.sel, S.mark, S.unit), delta = A.chi !== null && B.chi !== null ? Math.abs(B.chi - A.chi) : null;
        return h('div', {class: 'pt-compare'}, h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, h('th', {}, t('compare')), h('th', {}, `${A.z} ${A.sym}`), h('th', {}, `${B.z} ${B.sym}`), h('th', {}, t('difference')))),
          h('tbody', {}, rows.map(r => h('tr', {}, h('td', {}, P.label(m, S.lang, r.key)), h('td', {}, P.formatValue(m, A, r.key, S.lang, S.unit)), h('td', {}, P.formatValue(m, B, r.key, S.lang, S.unit)), h('td', {}, r.diff === null ? '' : P.formatNumber(r.diff, S.lang, 4)))))),
          delta === null ? null : h('p', {class: 'zg-small'}, `Δχ = ${P.formatNumber(delta, S.lang, 3)} – ${t('bond_hint')}`), h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { S.mark = ''; draw(); }}, '× ' + t('close')));
      }
      function draw() {
        const prop = displayedValue(), heatKey = heatProperty(), found = S.query ? new Set(P.search(m, S.query)) : null, known = S.timeline ? P.knownBy(m, S.year) : null;
        let hl = found && found.size ? found : null;
        if (S.filter) hl = new Set(m.elements.filter(e => S.scheme === 'origin' ? e.origin.includes(S.filter) : S.scheme === 'country' ? e.cc.includes(S.filter) : e.block === S.filter).map(e => e.sym));
        if (known) hl = hl ? new Set([...hl].filter(x => known.has(x))) : known;
        const hideValue = !prop;
        const g = grid({scheme: S.scheme, prop, heatKey, unit: S.unit, full: S.full, highlight: hl, selected: S.showSel ? S.sel : '', marked: S.mark, onPick: (sym, shift) => { S.showSel = true; if (shift) S.mark = S.mark === sym ? '' : sym; else S.sel = sym; draw(); if (mobile.matches && S.autoDetails && !shift) openDialog(m.bySym[sym]); }, hideValue});
        S.snap = {scheme: S.scheme, prop, heatKey, textScale: S.textScale, unit: S.unit, full: S.full, nameLang: nameLang(), hl, sel: S.showSel ? S.sel : '', mark: S.mark, scale: g.scale, hideValue};
        if (yearOut) yearOut.textContent = `${t('known_by')}: ${S.year} (${known.size})`;
        const e = m.bySym[S.sel], sizeText = () => { const sz = imageSize(S.snap, S.imgScale, S.exKey); return `→ ${sz.W} × ${sz.H} ${t('pixels')}`; };
        const sizeLabel = h('span', {class: 'zg-small zg-muted'}, sizeText()), updateSize = () => { sizeLabel.textContent = sizeText(); }; // pixel size of the image follows scale and colour-key option
        fill(cardEl, ...elementCard(e, true)); fill(narrow, ...elementCard(e));
        g.el.append(cardEl); fitDetails(g.el);
        const oldScroll=body.querySelector('.pt-scroll');
        if(oldScroll)offset=oldScroll.scrollLeft;
        const scroller=h('div',{class:'pt-scroll',tabindex:0,'aria-label':t('tab_table')},g.el);
        const nav=h('div',{class:'pt-phone-row pt-phone-nav'});
        if(phone){
          const jump=col=>{scroller.scrollLeft=col===1?0:g.el.querySelector('[data-sym="'+m.elements.find(x=>x.col===col).sym+'"]').offsetLeft-4};
          for(const [a,b] of [[1,3],[4,6],[7,9],[10,12],[13,15],[16,18]]){
            const btn=button(a+'–'+b,()=>jump(a));btn.setAttribute('aria-label',words[3]+' '+a+'–'+b);btn.style.padding='4px 2px';btn.style.fontSize='12px';nav.append(btn);
          }
          function remember(){
            if(!scroller.isConnected)return;
            offset=S.scrollLeft=scroller.scrollLeft;
            const pitch=parseFloat(g.el.style.getPropertyValue('--pt-cell'))+2;
            const current=offset>0 && offset+scroller.clientWidth>=scroller.scrollWidth-2 ? 5 : Math.min(5,Math.round(offset/(pitch*3)));
            [...nav.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
          }
          scroller.addEventListener('scroll',remember,{passive:true});
          requestAnimationFrame(()=>{if(scroller.isConnected){scroller.scrollLeft=offset;remember()}});
        }
        const info=phone?h('div',{},h('div',{class:'pt-phone-head'},h('strong',{},S.showSel?e.z+' · '+e.sym+' · '+name(e):words[4]),S.showSel?button(t('all_props'),()=>openDialog(e)):null),check(t('auto_details'),S.autoDetails,v=>{S.autoDetails=v;try{localStorage.setItem('zg-pt-auto-details',v?'1':'0')}catch(_){}})):narrow;
        fill(body, chartLink(),info,phone?nav:null,scroller, legend(S.scheme, g.scale, heatKey, S.unit, c => { S.filter = S.filter === c ? null : c; draw(); }, S.filter),
          (S.scheme === 'block' || S.scheme === 'origin' || S.scheme === 'country') ? h('p', {class: 'zg-small zg-muted'}, S.scheme === 'origin' ? t('legend_hint') + ' · ' + t('src_caveat') : t('legend_hint')) : null, found ? h('p', {class: 'zg-small'}, t('n_el', {n: found.size})) : null,
          h('p', {class: 'zg-small zg-muted'}, t('kbd_hint')),
          compareBox(),
          h('div', {class: 'pt-bar-row pt-export'}, scaleSelect(updateSize), sizeLabel,
            dlBtn('PNG', t('image_scale'), () => tableCanvas({...S.snap,sel:'',mark:''}, S.imgScale, S.exKey).toBlob(b => (b ? download(b, `periodic-table-${S.scheme}-${stamp()}.png`) : note(t('dl_failed'))), 'image/png')),
            window.zgExport?.pdf ? dlBtn('PDF','PDF',()=>window.zgExport.pdf(tableCanvas({...S.snap,sel:'',mark:''},S.imgScale,S.exKey),'periodic-table-'+S.scheme)) : null,
            dlBtn('SVG', 'SVG', () => download(new Blob([tableSvg({...S.snap,sel:'',mark:''}, S.exKey)], {type: 'image/svg+xml'}), `periodic-table-${S.scheme}-${stamp()}.svg`)),
            dlBtn('CSV', 'CSV', tableCsv)),
          h('div', {class: 'pt-bar-row pt-export'}, check(t('ex_key'), S.exKey, v => { S.exKey = v; updateSize(); }), check(t('ex_csv_desc'), S.exCsvDesc, v => { S.exCsvDesc = v; }), check(t('ex_csv_col'), S.exCsvColour, v => { S.exCsvColour = v; })),
          h('p', {class: 'zg-small zg-muted', role: 'status', 'data-pt-note': ''}, S.note));
      }
      rebuildBar(); draw();
      if(phone)host.append(phoneRow,h('details',{class:'pt-phone-settings'},h('summary',{},words[0]),bar),body);
      else host.append(bar,body);
      return host;
    };

    tabs.origins = () => {
      const host = h('div'), top = h('div'), game = h('div', {class: 'pt-game'});
      function drawTop() {
        const gr = grid({scheme: 'origin', full: S.full, selected: S.showSel ? S.sel : '', highlight: S.filter ? new Set(m.elements.filter(e => e.origin.includes(S.filter)).map(e => e.sym)) : null, hideValue: true, onPick: sym => { S.sel = sym; drawTop(); if (mobile.matches && S.autoDetails) openDialog(m.bySym[sym]); }});
        const e = m.bySym[S.sel], cards = h('div', {class: 'pt-origin-cards'}, m.i18n.origins.order.map(c => h('button', {type: 'button', class: 'pt-origin-card' + (S.filter === c ? ' on' : ''), style: {'--pt-oc': m.i18n.origins.color[c]}, onclick: () => { S.filter = S.filter === c ? null : c; drawTop(); }}, h('b', {}, P.originLabel(m, S.lang, c)), h('span', {}, P.originDesc(m, S.lang, c)))));
        gr.el.append(h('div', {class: 'pt-card'}, ...elementCard(e, true).filter(Boolean))); fitDetails(gr.el);
        fill(top, h('div', {class: 'pt-bar-row'}, check(fullNamesLabel(), S.full, v => { S.full = v; drawTop(); }), h('label', {class: 'pt-field'}, `${t('cell_text')} (${Math.round(S.textScale * 100)} %)`, h('input', {type: 'range', min: 50, max: 200, step: 5, value: Math.round(S.textScale * 100), 'aria-label': t('cell_text'), oninput: ev => { S.textScale = Number(ev.target.value) / 100; drawTop(); }}))), h('div', {class: 'pt-card pt-card-narrow'}, ...elementCard(e).filter(Boolean)), h('div', {class: 'pt-scroll'}, gr.el), h('p', {class: 'zg-small zg-muted'}, t('legend_hint')), cards, h('p', {class: 'zg-small zg-muted'}, t('src_caveat')));
      }
      function drawGame() {
        if (!S.og || S.og.mode !== S.ogMode) { S.og = P.createOriginGame(m, {mode: S.ogMode}); S.ogMsg = ''; }
        const g = S.og, head = h('div', {class: 'pt-bar-row'}, h('strong', {}, t('og_title')),
          h('button', {type: 'button', class: 'zg-btn' + (S.ogMode === 'select' ? '' : ' zg-btn-ghost'), onclick: () => { S.ogMode = 'select'; S.og = null; drawGame(); }}, t('og_mode_select')),
          h('button', {type: 'button', class: 'zg-btn' + (S.ogMode === 'which' ? '' : ' zg-btn-ghost'), onclick: () => { S.ogMode = 'which'; S.og = null; drawGame(); }}, t('og_mode_which')),
          h('span', {class: 'pt-score'}, `${t('score')}: ${g.score}`));
        if (g.mode === 'select') {
          const gr = grid({scheme: 'origin', plain: true, found: g.found, hideValue: true, onPick: sym => {
            const r = g.click(sym); S.ogMsg = r.ignored ? S.ogMsg : r.correct ? (r.done ? t('og_done') : t('right')) : t('wrong'); drawGame(); }});
          fill(game, head, h('p', {}, t('og_select') + ' ', h('span', {class: 'pt-chip static big'}, h('i', {style: {background: m.i18n.origins.color[g.target]}}), P.originLabel(m, S.lang, g.target))),
            h('p', {class: 'zg-small zg-muted'}, P.originDesc(m, S.lang, g.target)), h('div', {class: 'pt-scroll'}, gr.el),
            h('p', {role: 'status', 'aria-live': 'polite'}, t('og_found', {n: g.found.size, m: g.members.size}) + (S.ogMsg ? ' · ' + S.ogMsg : '')),
            h('button', {type: 'button', class: 'zg-btn', onclick: () => { g.restart(); S.ogMsg = ''; drawGame(); }}, t('og_new')));
        } else {
          const q = g.question, e = m.bySym[q.sym];
          fill(game, head, h('p', {}, t('og_which')), h('div', {class: 'pt-card-head'}, h('span', {class: 'pt-big', style: {background: 'var(--zg-soft)', color: 'var(--zg-ink)'}}, h('small', {}, e.z), h('b', {}, e.sym)), h('strong', {}, name(e))),
            h('div', {class: 'pt-options'}, q.options.map(c => h('button', {type: 'button', class: 'pt-chip big', onclick: () => {
              const r = g.answer(c); S.ogMsg = (r.correct ? t('right') : t('wrong')) + ' ' + t('og_truth', {el: name(m.bySym[r.element])}) + ': ' + m.bySym[r.element].origin.map(x => P.originLabel(m, S.lang, x)).join(' + '); drawGame(); }},
              h('i', {style: {background: m.i18n.origins.color[c]}}), P.originLabel(m, S.lang, c)))), h('p', {role: 'status', 'aria-live': 'polite', class: 'zg-small'}, S.ogMsg));
        }
      }
      drawTop(); drawGame(); host.append(top, h('details', {class: 'pt-about'}, h('summary', {}, t('origin_about_title')), h('p', {}, t('origin_about'))), game); return host;
    };

    tabs.game = () => {
      const host = h('div'), out = h('div');
      function stop() { clearInterval(S.findTimer); S.findTimer = 0; }
      function start() { stop(); S.find = P.createFindGame(m, {seconds: S.findUseTimer ? S.findSeconds : 0}); S.findMsg = ''; if (S.findUseTimer) S.findTimer = setInterval(() => { S.find.tick(1); if (S.find.finished) { stop(); S.findMsg = t('time_up'); } draw(); }, 1000); draw(); }
      function draw() {
        const g = S.find, active = g && !g.finished;
        const gr = grid({scheme: 'block', full: false, hideValue: true, hideName: true, onPick: sym => { if (!active) return; const r = g.guess(sym); S.findMsg = r.correct ? t('right') : t('wrong'); draw();
          const cell = out.querySelector(`[data-sym="${sym}"]`); if (cell) { cell.classList.add(r.correct ? 'ok' : 'bad'); setTimeout(() => cell.classList.remove('ok', 'bad'), 500); } }});
        fill(out, h('div', {class: 'pt-bar-row'},
          check(t('timer'), S.findUseTimer, v => { S.findUseTimer = v; }), h('label', {class: 'pt-field'}, t('seconds'), h('input', {type: 'number', min: 5, max: 600, step: 1, value: S.findSeconds, onchange: ev => { S.findSeconds = Math.max(5, Math.min(600, Number(ev.target.value) || 60)); }})),
          h('button', {type: 'button', class: 'zg-btn', onclick: start}, t('start')), h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { stop(); if (S.find) S.find.finished = true; draw(); }}, t('stop'))),
          h('p', {class: 'pt-target', role: 'status', 'aria-live': 'polite'}, active ? `${t('find_target')}: ${name(m.bySym[g.target])}` : t('idle')),
          h('p', {}, `${t('score')}: ${g ? g.score : 0} · ${t('rounds')}: ${g ? g.rounds : 0}` + (g && g.timeLeft !== null ? ` · ${g.timeLeft}s` : '') + (S.findMsg ? ' · ' + S.findMsg : '')),
          h('div', {class: 'pt-scroll'}, gr.el));
      }
      draw(); host.append(out); return host;
    };

    tabs.defs = () => h('dl', {class: 'pt-defs'}, m.i18n.properties.order.map(k => [h('dt', {}, P.label(m, S.lang, k) + (m.i18n.properties.unit[k] && k !== 'iso' ? ` (${k === 'ie' || k === 'ea' ? 'eV · kJ/mol' : m.i18n.properties.unit[k]})` : '')), h('dd', {}, P.definition(m, S.lang, k))]));

    tabs.iso = () => {
      const host = h('div'), out = h('div');
      function draw() {
        const e = m.bySym[S.iso], list = m.elements.filter(x => x.iso.length);
        const pick = select(t('iso_pick'), S.iso, m.elements.map(x => [x.sym, `${x.z} ${x.sym} – ${name(x)}${x.iso.length ? '' : ' ∅'}`]), v => { S.iso = v; draw(); });
        const step = d => { const i = m.elements.indexOf(e); S.iso = m.elements[(i + d + 118) % 118].sym; draw(); };
        const bar = h('div', {class: 'pt-bar-row'}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'aria-label': '←', onclick: () => step(-1)}, '◀'), pick, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'aria-label': '→', onclick: () => step(1)}, '▶'));
        if (!e.iso.length) { fill(out, bar, h('p', {}, `${name(e)}: ${t('iso_none')}`)); return; }
        const W = 640, H = 320, L = 56, R = 12, T = 22, B = 44, max = Math.max(...e.iso.map(i => i.pct)), ticks = P.niceTicks(0, max * 1.12, 6), top = ticks[ticks.length - 1];
        const bw = Math.min(56, (W - L - R) / e.iso.length * 0.7), x = i => L + (i + 0.5) * (W - L - R) / e.iso.length, y = v => T + (H - T - B) * (1 - v / top);
        const svg = h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-svg', role: 'img', 'aria-label': t('iso_y')},
          ticks.map(v => [h('svg:line', {x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'pt-gridline'}), h('svg:text', {x: L - 6, y: y(v) + 4, class: 'pt-tick', 'text-anchor': 'end'}, v)]),
          e.iso.map((i, k) => [h('svg:rect', {x: x(k) - bw / 2, y: y(i.pct), width: bw, height: y(0) - y(i.pct), class: 'pt-iso-bar', rx: 3}, h('svg:title', {}, `${i.a}${e.sym}: ${P.formatNumber(i.pct, S.lang, 4)} %`)),
            h('svg:text', {x: x(k), y: y(i.pct) - 5, class: 'pt-tick', 'text-anchor': 'middle'}, P.formatNumber(i.pct, S.lang, 4)), h('svg:text', {x: x(k), y: H - B + 18, class: 'pt-tick big', 'text-anchor': 'middle'}, sup(i.a) + e.sym)]),
          h('svg:text', {x: 14, y: (T + H - B) / 2, class: 'pt-axis-title', 'text-anchor': 'middle', transform: `rotate(-90 14 ${(T + H - B) / 2})`}, t('iso_y')));
        fill(out, bar, svg, h('p', {class: 'zg-small zg-muted'}, t('iso_sum', {s: P.formatNumber(e.iso.reduce((s, i) => s + i.pct, 0), S.lang, 5)})), originChips(e), h('div', {class: 'pt-bar-row'}, ...chartButtons(svg, `isotopes-${e.sym}`)), h('p', {class: 'zg-small zg-muted', role: 'status', 'data-pt-note': ''}, S.note));
      }
      draw(); host.append(out); return host;
    };

    function trendView(cfg, kind) { // cfg: {kind,index,prop,lines,log}; kind 'z' uses all elements
      const host = h('div'), out = h('div');
      function draw() {
        const isZ = kind === 'z', xKey = isZ ? (cfg.x || 'z') : 'z', scat = isZ && xKey !== 'z';
        const pts = scat ? P.scatter(m, xKey, cfg.prop, S.unit, S.unit).map((p, i) => ({...p, i})) : P.trend(m, isZ ? 'z' : cfg.kind, cfg.index, cfg.prop, S.unit), vals = pts.filter(p => p.y !== null).map(p => p.y);
        const useLog = cfg.log && vals.length && vals.every(v => v > 0), f = v => (useLog ? Math.log10(v) : v);
        const controls = h('div', {class: 'pt-bar-row'}, isZ ? null : select(t('tr_group') + ' / ' + t('tr_period'), cfg.kind, [['group', t('tr_group')], ['period', t('tr_period')]], v => { cfg.kind = v; cfg.index = 1; draw(); }),
          isZ ? null : select(t('tr_index'), cfg.index, Array.from({length: cfg.kind === 'group' ? 18 : 7}, (_, i) => [i + 1, i + 1]), v => { cfg.index = Number(v); draw(); }),
          isZ ? select(t('x_axis'), xKey, numProps.map(k => [k, P.label(m, S.lang, k)]), v => { cfg.x = v; cfg.lines = v === 'z'; draw(); }) : null,
          select(t('tr_prop'), cfg.prop, numProps.filter(k => k !== 'z').map(k => [k, P.label(m, S.lang, k)]), v => { cfg.prop = v; draw(); }), unitSelect(cfg.prop),
          check(t('tr_lines'), cfg.lines, v => { cfg.lines = v; draw(); }), check(t('tr_log'), cfg.log, v => { cfg.log = v; draw(); }));
        const gaps = pts.filter(p => p.y === null).map(p => p.sym);
        const csv = () => ['Z,symbol,' + (scat ? xKey + ',' : '') + cfg.prop + (P.unitFor(m, cfg.prop, S.unit) ? ` [${P.unitFor(m, cfg.prop, S.unit)}]` : ''), ...pts.map(p => `${p.z},${p.sym},${scat ? p.x + ',' : ''}${p.y === null ? '' : p.y}`)].join('\n');
        const readout = h('p', {class: 'zg-small', 'aria-live': 'polite'}, ' ');
        let svg = h('p', {class: 'zg-muted'}, t('missing'));
        if (vals.length) {
          const W = 720, H = 360, L = 64, R = 14, T = 16, B = 48;
          let lo = Math.min(...vals.map(f)), hi = Math.max(...vals.map(f)); if (lo === hi) { lo -= 1; hi += 1; }
          const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
          const yt = useLog ? Array.from({length: Math.floor(hi) - Math.ceil(lo) + 1}, (_, i) => Math.ceil(lo) + i) : P.niceTicks(lo, hi, 6);
          const zmax = Math.max(...pts.map(p => p.z)), zmin = Math.min(...pts.map(p => p.z));
          let xlo = 0.5, xhi = 118.5; if (scat) { xlo = Math.min(...pts.map(p => p.x)); xhi = Math.max(...pts.map(p => p.x)); if (xlo === xhi) { xlo -= 1; xhi += 1; } const xp = (xhi - xlo) * 0.04; xlo -= xp; xhi += xp; }
          const x = p => isZ ? L + ((scat ? p.x : p.z) - xlo) / (xhi - xlo) * (W - L - R) : L + (p.i + 0.5) / pts.length * (W - L - R), y = v => T + (H - T - B) * (1 - (f(v) - lo) / (hi - lo));
          const segs = []; let run = []; for (const p of pts) { if (p.y === null) { if (run.length) segs.push(run); run = []; } else run.push(p); } if (run.length) segs.push(run);
          svg = h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-svg', role: 'img', 'aria-label': P.label(m, S.lang, cfg.prop), 'data-key': 'block'},
            yt.map(v => [h('svg:line', {x1: L, x2: W - R, y1: T + (H - T - B) * (1 - (v - lo) / (hi - lo)), y2: T + (H - T - B) * (1 - (v - lo) / (hi - lo)), class: 'pt-gridline'}),
              h('svg:text', {x: L - 6, y: T + (H - T - B) * (1 - (v - lo) / (hi - lo)) + 4, class: 'pt-tick', 'text-anchor': 'end'}, useLog ? P.formatNumber(10 ** v, S.lang, 3) : P.formatNumber(v, S.lang, 4))]),
            isZ ? (scat ? P.niceTicks(xlo, xhi, 8) : P.niceTicks(zmin, zmax + 1, 13).filter(v => v >= 1 && v <= 118)).map(v => h('svg:text', {x: x({z: v, x: v}), y: H - B + 16, class: 'pt-tick', 'text-anchor': 'middle'}, P.formatNumber(v, S.lang, 4))) : pts.map(p => h('svg:text', {x: x(p), y: H - B + 16, class: 'pt-tick big', 'text-anchor': 'middle'}, p.sym)),
            cfg.lines ? segs.map(seg => h('svg:polyline', {points: seg.map(p => `${x(p)},${y(p.y)}`).join(' '), class: 'pt-line'})) : null,
            pts.filter(p => p.y !== null).map(p => h('svg:circle', {cx: x(p), cy: y(p.y), r: isZ ? 3.2 : 5, fill: m.i18n.groups.color[p.block], class: 'pt-dot', tabindex: 0,
              onmouseenter: () => { readout.textContent = `${p.z} ${p.sym} (${name(m.bySym[p.sym])}): ${scat ? P.formatNumber(p.x, S.lang, 5) + ', ' : ''}${P.formatNumber(p.y, S.lang, 5)} ${P.unitFor(m, cfg.prop, S.unit)}`; }, onfocus: () => { readout.textContent = `${p.z} ${p.sym}: ${P.formatNumber(p.y, S.lang, 5)}`; }}, h('svg:title', {}, `${p.z} ${p.sym}: ${scat ? P.formatNumber(p.x, S.lang, 5) + ', ' : ''}${P.formatNumber(p.y, S.lang, 5)}`))),
            h('svg:text', {x: (L + W - R) / 2, y: H - 6, class: 'pt-axis-title', 'text-anchor': 'middle'}, scat ? `${P.label(m, S.lang, xKey)}${P.unitFor(m, xKey, S.unit) ? ' (' + P.unitFor(m, xKey, S.unit) + ')' : ''}` : isZ ? t('tr_x_z') : t('tr_x_el')),
            h('svg:text', {x: 14, y: (T + H - B) / 2, class: 'pt-axis-title', 'text-anchor': 'middle', transform: `rotate(-90 14 ${(T + H - B) / 2})`}, `${P.label(m, S.lang, cfg.prop)} ${P.unitFor(m, cfg.prop, S.unit) ? '(' + P.unitFor(m, cfg.prop, S.unit) + ')' : ''}`));
        }
        const copy = h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: ev => { const b = ev.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(csv()) : Promise.reject()).then(() => { b.textContent = t('tr_copied'); setTimeout(() => { b.textContent = t('tr_copy'); }, 1500); }).catch(() => { b.textContent = '⚠'; }); }}, t('tr_copy'));
        const table = h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, h('th', {}, 'Z'), h('th', {}, ''), scat ? h('th', {}, P.label(m, S.lang, xKey)) : null, h('th', {}, P.label(m, S.lang, cfg.prop)))),
          h('tbody', {}, pts.map(p => h('tr', {}, h('td', {}, p.z), h('td', {}, p.sym), scat ? h('td', {}, P.formatNumber(p.x, S.lang, 5)) : null, h('td', {}, p.y === null ? '–' : P.formatNumber(p.y, S.lang, 5))))));
        fill(out, controls, svg, readout, gaps.length ? h('p', {class: 'zg-small zg-muted'}, t('tr_gaps', {list: gaps.join(', ')})) : null,
          h('div', {class: 'pt-bar-row'}, copy, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => attempt(() => csvDownload([['Z', 'symbol', 'name', ...(scat ? [`${xKey} [${P.unitFor(m, xKey, S.unit)}]`] : []), `${cfg.prop} [${P.unitFor(m, cfg.prop, S.unit)}]`], ...pts.map(p => [String(p.z), p.sym, cellName(m.bySym[p.sym]), ...(scat ? [String(p.x)] : []), p.y === null ? '' : String(p.y)])], `periodic-table-${scat ? xKey + '-vs-' : ''}${cfg.prop}`))}, 'CSV'), ...(vals.length ? chartButtons(svg, `periodic-table-${cfg.prop}`) : [])), h('p', {class: 'zg-small zg-muted', role: 'status', 'data-pt-note': ''}, S.note), h('details', {}, h('summary', {}, t('tab_trend')), table));
      }
      draw(); host.append(out); return host;
    }
    tabs.trend = () => trendView(S.trend, 'ptz-group');
    tabs.trendz = () => trendView(S.trendz, 'z');

    tabs.data = () => {
      const host = h('div'), out = h('div'); let key = 'z', asc = true, filter = '';
      const cols = P.DATA_COLUMNS, headLabel = k => (k === 'sym' ? t('symbol') : k === 'name' ? t('name') : P.label(m, S.lang, k === 'sym' ? 'z' : k)) + ((k === 'ie' || k === 'ea') ? ` (${S.unit})` : (m.i18n.properties.unit[k] && !['z', 'year'].includes(k) ? ` (${m.i18n.properties.unit[k]})` : ''));
      const fmt = (k, v) => (v === null || v === undefined || v === '' ? '–' : typeof v === 'number' ? (k === 'z' || k === 'year' ? String(v) : P.formatNumber(v, S.lang, 5)) : String(v));
      function draw() {
        let rows = P.sortRows(P.dataRows(m, S.lang, S.unit).map(r => ({...r, name: cellName(m.bySym[r.sym])})), key, asc, S.lang); // names follow the "names in the panel language" option
        if (filter) { const f = filter.toLowerCase(); rows = rows.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(f))); }
        const head = h('tr', {}, cols.map(k => h('th', {scope: 'col', 'aria-sort': key === k ? (asc ? 'ascending' : 'descending') : 'none', class: 'pt-sortable', tabindex: 0, onclick: () => { if (key === k) asc = !asc; else { key = k; asc = true; } draw(); }, onkeydown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.target.click(); } }}, headLabel(k) + (key === k ? (asc ? ' ▲' : ' ▼') : ''))));
        const bar = h('div', {class: 'pt-bar-row'}, h('input', {type: 'search', class: 'pt-search', placeholder: t('search'), 'aria-label': t('search'), value: filter, oninput: ev => { filter = ev.target.value; draw(); const i = out.querySelector('.pt-search'); if (i) { i.focus(); i.setSelectionRange(filter.length, filter.length); } }}), unitSelect('ie'),
          h('span', {class: 'zg-small zg-muted'}, t('rows_n', {n: rows.length}) + ' · ' + t('sort_hint')), dlBtn('CSV', 'CSV', tableCsv), check(t('ex_csv_desc'), S.exCsvDesc, v => { S.exCsvDesc = v; }), check(t('ex_csv_col'), S.exCsvColour, v => { S.exCsvColour = v; }));
        fill(out, bar, h('div', {class: 'pt-data-scroll'}, h('table', {class: 'pt-table pt-data'}, h('thead', {}, head), h('tbody', {}, rows.map(r => h('tr', {onclick: () => { S.sel = r.sym; }}, cols.map(k => h('td', {class: typeof r[k] === 'number' ? 'num' : ''}, fmt(k, r[k])))))))),
          h('p', {class: 'zg-small zg-muted', role: 'status', 'data-pt-note': ''}, S.note));
      }
      draw(); host.append(out); return host;
    };

    tabs.sources = () => {
      const meta = m.data.meta;
      return h('div', {}, h('p', {}, t('src_caveat')), h('h3', {}, t('src_list')), h('ul', {}, meta.sources.filter(x => x.id !== 'gui').map(x => h('li', {}, x.url ? h('a', {href: x.url, rel: 'noopener', target: '_blank'}, x.text) : x.text))));
    };

    // ---- Ions (highly charged ions) and Bonding tabs ------------------------------------------------------------
    const SUP = {0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
    const chg = q => (q === 0 ? '' : (q === 1 ? '' : String(q).replace(/\d/g, d => SUP[d])) + '⁺');
    const ionLabel = (sym, k) => `${sym}${chg(k - 1)} → ${sym}${chg(k)}`;
    const fmtEv = v => (v >= 1e4 ? P.formatNumber(v / 1000, S.lang, 5) + ' keV' : P.formatNumber(v, S.lang, 5) + ' eV');
    const LIKE = {1: 'H', 2: 'He', 3: 'Li', 4: 'Be', 5: 'B', 6: 'C', 7: 'N', 8: 'O', 9: 'F', 10: 'Ne', 11: 'Na', 12: 'Mg', 13: 'Al', 14: 'Si', 15: 'P', 16: 'S', 17: 'Cl', 18: 'Ar', 19: 'K', 20: 'Ca', 26: 'Fe', 28: 'Ni', 36: 'Kr'};
    function ionFolders(e, focusK) { // one closed folder for all charge states, then one folder per electron shell (long lists stay out of sight)
      const ser = P.ionSeries(ION, e.sym); if (!ser) return null;
      return h('details', {class: 'pt-fold', open: focusK ? true : null}, h('summary', {}, '💡 ' + t('ion_title', {n: ser.length})),
        h('p', {class: 'zg-small zg-muted'}, t('ion_note', {total: fmtEv(P.ionTotal(ser))})),
        P.ionGroups(m, e.sym).map(g => h('details', {class: 'pt-fold pt-fold-in', open: focusK && focusK >= g.from && focusK <= g.to ? true : null},
          h('summary', {}, (g.n ? t('ion_shell', {n: g.n, a: g.from, b: g.to}) : t('ion_all', {a: g.from, b: g.to})).replace(/\b(\d+)–\1\b/, '$1')),
          h('table', {class: 'pt-table'}, h('tbody', {}, ser.slice(g.from - 1, g.to).map((v, i) => { const k = g.from + i;
            return h('tr', {class: k === focusK ? 'pt-hit' : null}, h('th', {}, ionLabel(e.sym, k)), h('td', {}, fmtEv(v))); }))))));
    }
    function showDialog(dlg) {
      dlg.addEventListener('click', ev => { if (ev.target === dlg) { dlg.close(); dlg.remove(); } });
      dlg.addEventListener('close', () => dlg.remove());
      document.body.append(dlg); dlg.showModal();
    }
    function openIonDialog(sym, k) { // popup for one charge state, with the folders of the whole series
      const e = m.bySym[sym], ser = P.ionSeries(ION, sym), ev = ser[k - 1], prev = k > 1 ? ser[k - 2] : null, next = k < ser.length ? ser[k] : null;
      const dlg = h('dialog', {class: 'pt-dialog', 'aria-label': ionLabel(sym, k)});
      dlg.append(h('div', {class: 'pt-dialog-body'}, h('h3', {}, `${e.z} · ${name(e)}`), h('p', {class: 'pt-ion-big'}, ionLabel(sym, k)),
        h('p', {}, h('strong', {}, fmtEv(ev)), ` · ${P.formatNumber(ev * m.evToKj, S.lang, 5)} kJ/mol`),
        h('p', {class: 'zg-small zg-muted'}, [prev !== null ? `${t('ion_prev')}: ${fmtEv(prev)} (×${P.formatNumber(ev / prev, S.lang, 3)})` : null, next !== null ? `${t('ion_next')}: ${fmtEv(next)} (×${P.formatNumber(next / ev, S.lang, 3)})` : null].filter(Boolean).join(' · ')),
        ionFolders(e, k), h('div', {class: 'pt-bar-row'}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { dlg.close(); openDialog(e); }}, t('all_props')),
          h('button', {type: 'button', class: 'zg-btn', onclick: () => { dlg.close(); dlg.remove(); }}, t('close')))));
      showDialog(dlg);
    }
    function niceTicksLin(lo, hi) { const span = (hi - lo) || 1, raw = span / 5, pow = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pow, step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pow, out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(v); return out; }
    function plotSvg(pts, o) { // pts [{x, y, click}]; o {xLabel, yLabel, log, marks: [{x, text}], title}
      const W = 640, H = 330, L = 62, R = 14, T = 14, B = 46, xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), f = o.log ? Math.log10 : (v => v);
      let a = f(Math.min(...ys)), b = f(Math.max(...ys)); if (o.log) { a = Math.floor(a); b = Math.ceil(b); } else { a = Math.min(0, a); }
      const X = x => L + (x1 === x0 ? 0.5 : (x - x0) / (x1 - x0)) * (W - L - R), Y = y => T + (1 - (f(y) - a) / ((b - a) || 1)) * (H - T - B);
      const yt = o.log ? Array.from({length: b - a + 1}, (_, i) => Math.pow(10, a + i)) : niceTicksLin(a, b), xt = niceTicksLin(x0, x1).filter(v => Number.isInteger(v));
      const kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H, fill: 'var(--zg-card,#fff)'})];
      yt.forEach(v => kids.push(h('svg:line', {x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#8885', 'stroke-width': 1}), h('svg:text', {x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'currentColor'}, o.log ? (v >= 1000 ? v / 1000 + 'k' : String(v)) : P.formatNumber(v, 'en', 3))));
      xt.forEach(v => kids.push(h('svg:line', {x1: X(v), x2: X(v), y1: H - B, y2: H - B + 4, stroke: 'currentColor'}), h('svg:text', {x: X(v), y: H - B + 17, 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor'}, String(v))));
      (o.marks || []).forEach(mk => kids.push(h('svg:line', {x1: X(mk.x), x2: X(mk.x), y1: T, y2: H - B, stroke: '#c0392b', 'stroke-dasharray': '4 3', 'stroke-width': 1}), h('svg:text', {x: X(mk.x) - 3, y: T + 10, 'text-anchor': 'end', 'font-size': 10, fill: '#c0392b'}, mk.text)));
      kids.push(h('svg:path', {d: pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(''), fill: 'none', stroke: '#2457a5', 'stroke-width': 1.6}));
      pts.forEach(p => kids.push(h('svg:circle', {cx: X(p.x), cy: Y(p.y), r: pts.length > 60 ? 2.6 : 3.8, fill: '#2457a5', style: {cursor: 'pointer'}, tabindex: 0, role: 'button', 'aria-label': p.label || '', onclick: p.click, onkeydown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); p.click(); } }}, h('svg:title', {}, p.label || ''))));
      kids.push(h('svg:line', {x1: L, x2: L, y1: T, y2: H - B, stroke: 'currentColor'}), h('svg:line', {x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'currentColor'}),
        h('svg:text', {x: (L + W - R) / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, o.xLabel),
        h('svg:text', {x: 14, y: (T + H - B) / 2, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor', transform: `rotate(-90 14 ${(T + H - B) / 2})`}, o.yLabel));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-ion-svg', role: 'group', 'aria-label': o.title, xmlns: NSURI}, ...kids);
    }
    let ionRange = null;
    const ionMinMax = () => { if (!ionRange) { let lo = Infinity, hi = 0; for (const s of Object.values(ION.series)) for (const v of s) { if (v < lo) lo = v; if (v > hi) hi = v; } ionRange = [Math.log10(lo), Math.log10(hi)]; } return ionRange; };
    tabs.ions = () => {
      const host = h('div', {class: 'pt-ions'}), I = S.ions;
      if (!ION) { fill(host, h('p', {class: 'zg-muted', role: 'status'}, ionDone ? t('ion_missing') : t('loading'))); return host; }
      const syms = m.elements.filter(e => P.ionSeries(ION, e.sym));
      if (!P.ionSeries(ION, S.sel)) S.sel = 'Fe';
      const out = h('div'), ctrl = h('div', {class: 'pt-bar-row'});
      function draw() {
        const e = m.bySym[S.sel], ser = P.ionSeries(ION, S.sel), N = syms.length, bar = h('div', {class: 'pt-bar-row'});
        fill(ctrl, select(t('ions_mode'), I.mode, [['matrix', t('ions_m_matrix')], ['element', t('ions_m_element')], ['iso', t('ions_m_iso')]], v => { I.mode = v; draw(); }),
          I.mode !== 'iso' ? select(t('ion_element'), S.sel, syms.map(x => [x.sym, `${x.z} · ${x.sym} · ${name(x)}`]), v => { S.sel = v; draw(); }) : select(t('ions_electrons'), I.n, Object.keys(Array.from({length: 54})).map(i => Number(i) + 1).map(n => [n, LIKE[n] ? `${n} (${S.lang === 'zh' ? '类 ' + LIKE[n] : LIKE[n] + '-' + t('ion_like').replace(/^-/, '')})` : String(n)]), v => { I.n = Number(v); draw(); }),
          I.mode === 'matrix' ? null : check(t('logscale'), I.log, v => { I.log = v; draw(); }));
        let main, rows;
        if (I.mode === 'matrix') {
          const avail = Math.max(300, (app.clientWidth || 640) - 12), cs = Math.max(mobile.matches ? 4 : 2, Math.min(6, Math.floor((avail - 34) / N))), pad = 32, W = pad + N * cs, H = N * cs + pad, dpr = Math.min(2, window.devicePixelRatio || 1);
          const cv = h('canvas', {class: 'pt-ion-canvas', role: 'img', 'aria-label': t('ions_m_matrix'), tabindex: 0}); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
          const g = cv.getContext('2d'), [lo, hi] = ionMinMax(); g.scale(dpr, dpr); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
          for (const x of syms) { const s = P.ionSeries(ION, x.sym); for (let k = 1; k <= s.length; k++) { g.fillStyle = P.rampColor((Math.log10(s[k - 1]) - lo) / (hi - lo)); g.fillRect(pad + (k - 1) * cs, (N - x.z) * cs, cs, cs); } }
          g.strokeStyle = '#111'; g.lineWidth = 1.2; g.strokeRect(pad + 0.5, (N - e.z) * cs + 0.5, e.z * cs, cs); g.fillStyle = '#111'; g.font = '10px sans-serif'; g.textAlign = 'center';
          for (let v = 10; v <= N; v += 10) { g.fillText(String(v), pad + (v - 0.5) * cs, N * cs + 12); g.textAlign = 'right'; g.fillText(String(v), pad - 4, (N - v + 0.5) * cs + 3); g.textAlign = 'center'; }
          g.fillText('k →', pad + N * cs / 2, N * cs + 26); g.save(); g.translate(9, N * cs / 2); g.rotate(-Math.PI / 2); g.fillText('Z →', 0, 0); g.restore();
          const read = h('p', {class: 'zg-small', role: 'status'}, t('ions_idle'));
          const hit = ev => { const r = cv.getBoundingClientRect(), k = Math.floor((ev.clientX - r.left - pad) / cs) + 1, z = N - Math.floor((ev.clientY - r.top) / cs); return k >= 1 && z >= 1 && z <= N && k <= z ? {z, k, sym: m.byZ[z].sym} : null; };
          cv.addEventListener('pointermove', ev => { const x = hit(ev); read.textContent = x ? `${ionLabel(x.sym, x.k)} : ${fmtEv(P.ionSeries(ION, x.sym)[x.k - 1])}` : t('ions_idle'); });
          cv.addEventListener('click', ev => { const x = hit(ev); if (x) { S.sel = x.sym; draw(); openIonDialog(x.sym, x.k); } });
          cv.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); openIonDialog(S.sel, ser.length); } });
          const key = h('div', {class: 'pt-ion-key'}, h('span', {class: 'pt-ion-ramp', style: {background: 'linear-gradient(90deg,' + P.RAMP.join(',') + ')'}}),
            h('span', {class: 'pt-ion-ticks'}, [10, 100, 1000, 1e4, 1e5].map(v => h('span', {style: {left: ((Math.log10(v) - lo) / (hi - lo) * 100) + '%'}}, v >= 1000 ? v / 1000 + ' keV' : v + ' eV'))));
          main = h('div', {}, h('p', {class: 'zg-small zg-muted'}, t('ions_hint')), h('div', {class: 'pt-scroll'}, cv), key, read);
          bar.append(dlBtn('PNG', t('image_scale'), () => cv.toBlob(b => (b ? download(b, `ionization-matrix-${stamp()}.png`) : note(t('dl_failed'))), 'image/png')));
        } else {
          const pts = I.mode === 'element' ? ser.map((v, i) => ({x: i + 1, y: v, label: `${ionLabel(e.sym, i + 1)}: ${fmtEv(v)}`, click: () => openIonDialog(e.sym, i + 1)}))
            : P.isoelectronic(ION, m, I.n).map(p => ({x: p.z, y: p.ev, label: `${p.sym}${chg(p.charge)} → ${p.sym}${chg(p.charge + 1)}: ${fmtEv(p.ev)}`, click: () => openIonDialog(p.sym, p.charge + 1)}));
          const marks = I.mode === 'element' ? P.ionGroups(m, e.sym).slice(0, -1).reverse().map(gr => ({x: gr.to + 0.5, text: 'n=' + gr.n})) : [];
          const svg = pts.length ? plotSvg(pts, {log: I.log, xLabel: I.mode === 'element' ? t('ions_x') : t('ions_xz'), yLabel: t('ions_y'), marks, title: I.mode === 'element' ? e.sym : t('ions_m_iso')}) : h('p', {}, t('ion_nodata'));
          main = h('div', {}, h('p', {class: 'zg-small zg-muted'}, I.mode === 'element' ? t('ions_hint_el') : t('ions_hint_iso')), svg);
          bar.append(dlBtn('SVG', 'SVG', () => download(new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml'}), `ionization-${I.mode}-${stamp()}.svg`)));
          rows = [[I.mode === 'element' ? 'k' : 'Z', 'symbol', 'charge_before', 'energy_eV'], ...pts.map(p => (I.mode === 'element' ? [p.x, e.sym, p.x - 1, p.y] : [p.x, m.byZ[p.x].sym, p.x - I.n, p.y]))];
        }
        rows = rows || [['k', 'symbol', 'charge_before', 'energy_eV', 'energy_kJ_mol'], ...ser.map((v, i) => [i + 1, e.sym, i, v, v * m.evToKj])];
        bar.append(dlBtn('CSV', 'CSV', () => csvDownload(rows, 'ionization-' + (I.mode === 'iso' ? 'iso' + I.n : e.sym))));
        fill(out, main, bar, I.mode === 'iso' ? null : ionFolders(e), h('p', {class: 'zg-small zg-muted'}, t('ion_source')));
      }
      draw(); fill(host, h('p', {class: 'zg-muted'}, t('ions_intro')), ctrl, out); return host;
    };
    const subTxt = n => (n > 1 ? h('sub', {}, n) : null);
    // Schematic drawing: non-halogen atoms form the backbone (or ring), the rest sit around them.
    function moleculeSvg(atoms, ring) {
      const list = atoms.flatMap(p => Array(p.n).fill(p.sym)), rank = {C: 0, Si: 0, S: 0, P: 0, B: 0, N: 1, O: 3};
      let centres = list.filter(s => !['H', 'F', 'Cl', 'Br', 'I'].includes(s)), subs = list.filter(s => ['H', 'F', 'Cl', 'Br', 'I'].includes(s));
      if (centres.filter(s => s !== 'O').length === 1) { subs = [...centres.filter(s => s === 'O'), ...subs]; centres = centres.filter(s => s !== 'O'); }
      if (!centres.length) { centres = subs; subs = []; }
      centres.sort((a, b) => (rank[a] ?? 2) - (rank[b] ?? 2));
      const n = centres.length, step = 62, isRing = ring && n >= ring;
      const pos = centres.map((_, i) => { if (isRing && i < ring) { const a = 2 * Math.PI * i / ring; return [Math.cos(a) * 62, Math.sin(a) * 62]; } return isRing ? [62 + (i - ring + 1) * step, 0] : [(i - (n - 1) / 2) * step, 0]; });
      const own = centres.map(() => []), cap = i => (n === 1 ? 99 : isRing ? (i < ring ? 1 : 3) : i === 0 || i === n - 1 ? 3 : 2);
      let k = 0; for (let round = 0; k < subs.length; round++) for (let i = 0; i < n && k < subs.length; i++) if (own[i].length < cap(i) || round > 6) own[i].push(subs[k++]);
      const bonds = [], balls = [], ball = (s, x, y, r) => balls.push(h('svg:circle', {cx: x, cy: y, r, fill: ATOM_COLOUR[s] || '#8e7cc3', stroke: '#00000055'}), h('svg:text', {x, y: y + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: s === 'H' || s === 'S' ? '#111' : '#fff'}, s));
      const line = (a, b) => bonds.push(h('svg:line', {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#8a94a3', 'stroke-width': 5}));
      pos.forEach((p, i) => {
        if (i) line(pos[i - 1], p); if (isRing && i === ring - 1) line(p, pos[0]);
        const count = own[i].length;
        own[i].forEach((s, j) => {
          const angle = isRing && i < ring ? Math.atan2(p[1], p[0]) + (j - (count - 1) / 2) * 0.7 : n === 1 ? -Math.PI / 2 + 2 * Math.PI * j / count
            : (i === 0 ? [Math.PI, -Math.PI / 2, Math.PI / 2] : i === n - 1 ? [0, -Math.PI / 2, Math.PI / 2] : [-Math.PI / 2, Math.PI / 2])[j] ?? (Math.PI / 4 + j * Math.PI / 2);
          const q = [p[0] + Math.cos(angle) * 48, p[1] + Math.sin(angle) * 48]; line(p, q); ball(s, q[0], q[1], s === 'H' ? 11 : 14);
        });
      });
      pos.forEach((p, i) => ball(centres[i], p[0], p[1], 18));
      const xs = [-80, ...pos.map(p => p[0] - 66), ...pos.map(p => p[0] + 66)], ys = [-80, ...pos.map(p => p[1] - 66), ...pos.map(p => p[1] + 66)];
      const x0 = Math.min(...xs), y0 = Math.min(...ys), svg = h('svg:svg', {viewBox: `${x0} ${y0} ${Math.max(...xs) - x0} ${Math.max(...ys) - y0}`, role: 'img', 'aria-label': atoms.map(p => p.sym + p.n).join(' '), xmlns: NSURI}, ...bonds, ...balls);
      return svg;
    }
    function moleculePanel(B) {
      const card = h('div', {'aria-live': 'polite'}), msg = h('span', {class: 'zg-small pt-bad', role: 'alert'});
      const counts = atoms => atoms.reduce((o, p) => { o[p.sym] = (o[p.sym] || 0) + p.n; return o; }, {});
      const written = o => Object.entries(o).filter(([, v]) => v > 0).map(([s, v]) => s + (v > 1 ? v : '')).join('');
      function show() {
        const set = AME && P.moleculeSet(m, AME, B.mol);
        msg.textContent = set || !AME ? '' : t('m_bad'); if (!set) return;
        const atoms = P.parseFormula(m, B.mol), mol = P.MOLECULES.find(x => x.formula === B.mol), all = counts(atoms), total = set.mass;
        const share = set.parts.map(([sp, k]) => ({sym: sp.sym, pct: 100 * k * sp.mass / total}));
        fill(card, h('div', {class: 'pt-mol'}, moleculeSvg(atoms, mol ? mol.ring : 0), h('div', {},
          h('p', {class: 'pt-mol-name'}, formulaText(B.mol)), mol ? h('p', {}, h('strong', {}, P.compoundName(mol, S.lang))) : null,
          h('p', {}, `${t('m_mass')}: ${set.mass.toFixed(6)} u · m/z (1+) ${P.ionMz(set.mass, 1).toFixed(6)}`),
          h('p', {class: 'zg-small'}, t('m_comp')), h('div', {class: 'pt-comp'}, share.map(x => h('span', {style: {width: x.pct + '%', background: ATOM_COLOUR[x.sym] || '#8e7cc3'}, title: x.sym}))),
          h('p', {class: 'zg-small'}, share.map(x => `${x.sym} ${P.formatNumber(x.pct, S.lang, 3)} %`).join(' · ')))),
          mol ? [h('h4', {}, t('m_frags')), h('div', {class: 'pt-frag'}, fragmentSticks(B.mol, mol.fragments), h('div', {class: 'pt-data-scroll'}, h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, h('th', {}, t('m_ion')), h('th', {}, 'm/z'), h('th', {}, t('m_lost')))),
            h('tbody', {}, mol.fragments.map(f => ({f, set: P.moleculeSet(m, AME, f)})).filter(x => x.set).sort((a, b) => b.set.mass - a.set.mass).map(x => {
              const left = {...all}; for (const [s, v] of Object.entries(counts(P.parseFormula(m, x.f)))) left[s] = (left[s] || 0) - v;
              return h('tr', {}, h('th', {}, formulaText(x.f) + '⁺'), h('td', {}, P.ionMz(x.set.mass, 1).toFixed(6)), h('td', {}, formulaText(written(left))));
            })))))] : null,
          h('p', {class: 'zg-small zg-muted'}, t('m_note')));
      }
      const typed = h('input', {type: 'text', value: B.mol, autocomplete: 'off', spellcheck: 'false', 'aria-label': t('m_type'), onchange: ev => { B.mol = ev.target.value.replace(/\s+/g, ''); show(); }});
      const list = select(t('m_pick'), B.mol, P.MOLECULES.map(x => [x.formula, `${formulaText(x.formula)} · ${P.compoundName(x, S.lang)}`]), v => { B.mol = typed.value = v; show(); });
      B.showMol = f => { B.mol = typed.value = f; const known = P.MOLECULES.some(x => x.formula === f); list.querySelector('select').value = known ? f : ''; show(); };
      const chips = h('div', {class: 'pt-bond-chips'}, ['C3F8', 'CF4', 'SF6', 'C2F6', 'H2O', 'CO2', 'N2', 'C6H6', 'C3H6O', 'C12F27N'].map(f => h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { B.mol = typed.value = f; list.querySelector('select').value = f; show(); }}, formulaText(f))));
      loadAme().then(show).catch(() => fill(card, h('p', {role: 'alert'}, t('ame_fail'))));
      return h('section', {}, h('h3', {}, t('m_title')), chips, h('div', {class: 'pt-bar-row'}, list, h('label', {class: 'pt-field'}, t('m_type'), typed), msg), card);
    }
    // Ring of the chosen elements; every line is one pair, coloured and dashed by bond type, with its electronegativity difference.
    function bondNetwork(els, chiDelta) {
      const n = els.length, R = n === 2 ? 95 : 105, W = 420, H = n === 2 ? 130 : n === 3 ? 230 : 300, cx = W / 2, cy = n === 3 ? 145 : H / 2, lines = [], tags = [], balls = [];
      const pos = els.map((_, i) => { const a = n === 2 ? Math.PI * (1 - i) : -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + Math.cos(a) * R * 1.35, cy + (n === 2 ? 0 : Math.sin(a) * R)]; });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const d = chiDelta(els[i], els[j]), cls = P.bondClass(d) || 'none', [x1, y1] = pos[i], [x2, y2] = pos[j];
        const x = (x1 + x2) / 2, y = (y1 + y2) / 2, text = d === null ? '?' : d.toFixed(2);
        lines.push(h('svg:line', {x1, y1, x2, y2, stroke: BOND_COLOUR[cls], 'stroke-width': 4, 'stroke-dasharray': BOND_DASH[cls]}, h('svg:title', {}, `${els[i]}–${els[j]}: ${d === null ? t('bond_nochi') : t('bond_' + cls) + ', Δχ = ' + text}`)));
        if (n < 4) tags.push(h('svg:rect', {x: x - 19, y: y - 10, width: 38, height: 20, rx: 6, fill: 'var(--zg-card,#fff)', stroke: BOND_COLOUR[cls]}), h('svg:text', {x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': 12.5, fill: 'currentColor'}, text));
      }
      pos.forEach(([x, y], i) => { const s0 = els[i], light = s0 === 'H' || s0 === 'S'; balls.push(h('svg:circle', {cx: x, cy: y, r: 25, fill: ATOM_COLOUR[s0] || '#7b68b5', stroke: '#00000055', 'stroke-width': 1.5}), h('svg:text', {x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: light ? '#111' : '#fff'}, s0)); });
      return h('svg:svg', {class: 'pt-net', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('b_net'), xmlns: NSURI}, ...lines, ...tags, ...balls);
    }
    // Formula as a row of coloured atoms (at most six of each element are drawn).
    const atomDots = counts => h('span', {class: 'pt-atoms', 'aria-hidden': 'true'}, Object.entries(counts).flatMap(([s0, n]) => Array.from({length: Math.min(6, n)}, () => h('i', {style: {background: ATOM_COLOUR[s0] || '#7b68b5'}}))));
    // All pairs of the chosen elements on one electronegativity-difference scale; labels that would touch go to the next row.
    function chiScale(els, chiDelta) {
      const pairs = els.flatMap((a, i) => els.slice(i + 1).map(b => ({name: `${a}–${b}`, d: chiDelta(a, b)}))).filter(p => p.d !== null).sort((p, q) => p.d - q.d); if (!pairs.length) return null;
      const W = 420, L = 12, max = Math.max(3.4, pairs.at(-1).d), X = v => L + v / max * (W - 2 * L), rows = [];
      for (const p of pairs) { p.x = Math.max(L + p.name.length * 3.6, Math.min(W - L - p.name.length * 3.6, X(p.d))); const wide = p.name.length * 7.4 + 6; let r = rows.findIndex(end => p.x - wide / 2 > end); if (r < 0) r = rows.push(0) - 1; rows[r] = p.x + wide / 2; p.r = r; }
      const top = rows.length * 17 + 8, zone = (a, b, k) => h('svg:rect', {x: X(a), y: top, width: X(b) - X(a) - 1.5, height: 12, rx: 3, fill: BOND_COLOUR[k]}, h('svg:title', {}, t('bond_' + k)));
      return h('svg:svg', {class: 'pt-chiscale', viewBox: `0 0 ${W} ${top + 32}`, role: 'img', 'aria-label': t('b_scale'), xmlns: NSURI}, zone(0, 0.4, 'nonpolar'), zone(0.4, 1.7, 'polar'), zone(1.7, max, 'ionic'),
        ...pairs.map(p => h('svg:path', {d: `M${X(p.d)} ${top + 12}V${top - p.r * 17 - 2}`, stroke: 'currentColor', 'stroke-width': 1.2, fill: 'none'})), ...pairs.map(p => h('svg:text', {x: p.x, y: top - p.r * 17 - 5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 650, fill: 'currentColor', stroke: 'var(--zg-card,#fff)', 'stroke-width': 4, 'paint-order': 'stroke'}, p.name)),
        ...[0, 0.4, 1.7, 3].map(v => h('svg:text', {x: X(v), y: top + 27, 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor'}, P.formatNumber(v, S.lang, 2))));
    }
    // Fragment ions of a molecule as sticks of equal height on an m/z axis.
    function fragmentSticks(formula, fragments) {
      const list = [formula, ...fragments].map(f => ({f, set: P.moleculeSet(m, AME, f)})).filter(x => x.set).map(x => ({f: x.f, mz: P.ionMz(x.set.mass, 1)})).sort((a, b) => a.mz - b.mz), W = 520, H = 250, L = 16, base = H - 40, lo = 0, hi = list.at(-1).mz * 1.06, X = v => L + (v - lo) / (hi - lo) * (W - 2 * L);
      const gap = Math.min(15, (W - 2 * L) / list.length); list.forEach((p, i) => { p.x = X(p.mz); p.lx = Math.max(p.x, i ? list[i - 1].lx + gap : L); }); for (let i = list.length - 1; i >= 0; i--) list[i].lx = Math.min(list[i].lx, i === list.length - 1 ? W - 10 : list[i + 1].lx - gap);
      return h('div', {}, h('svg:svg', {class: 'pt-sticks', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('m_spec'), xmlns: NSURI}, ...niceTicksLin(lo, hi).filter(v => v <= hi).map(v => h('svg:text', {x: X(v), y: base + 16, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, fmtNum(v, 4))),
        h('svg:line', {x1: L, x2: W - L, y1: base, y2: base, stroke: 'currentColor'}), h('svg:text', {x: W / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, 'm/z'),
        ...list.flatMap(p => { const col = p.f === formula ? '#2457a5' : '#7d3c98'; return [h('svg:path', {d: `M${p.x} ${base}V104L${p.lx} 92`, stroke: col, 'stroke-width': 2, fill: 'none'}, h('svg:title', {}, `${formulaText(p.f)}⁺ ${p.mz.toFixed(6)}`)), h('svg:text', {x: p.lx + 4, y: 88, transform: `rotate(-90 ${p.lx + 4} 88)`, 'font-size': 12.5, 'font-weight': p.f === formula ? 700 : 500, fill: 'currentColor'}, formulaText(p.f) + '⁺')]; })),
        h('p', {class: 'zg-small zg-muted'}, t('m_spec')));
    }
    // Explanations with derivations and small calculators (physics-notes.js); one language file is loaded.
    function physicsNotes(tab) {
      const box = h('section', {class: 'pt-notes', 'data-notes': tab}, h('h3', {}, '📖 ' + t('ph_title')), h('p', {class: 'zg-small zg-muted', role: 'status'}, t('loading')));
      loadNotes().then(N => N.mount(box, {tab, lang: S.lang, title: '📖 ' + t('ph_title'), model: m, ion: () => ION, core: P, state: S.cont, data: root.dataset.src})).catch(err => { console.error(err); box.lastChild.textContent = t('ph_fail'); });
      return box;
    }
    tabs.bond = () => {
      const host = h('div', {class: 'pt-bond'}), B = S.bond, out = h('div'), ctrl = h('div', {class: 'pt-bond-els'}), MAX = 6;
      const opts = m.elements.map(x => [x.sym, `${x.z} · ${x.sym} · ${name(x)}`]);
      if (!B.mol) B.mol = 'C3F8';
      const panel = moleculePanel(B);
      const chiDelta = (a, b) => (m.bySym[a].chi !== null && m.bySym[b].chi !== null ? Math.round(Math.abs(m.bySym[a].chi - m.bySym[b].chi) * 100) / 100 : null);
      const link = (text, url) => h('a', {href: url, target: '_blank', rel: 'noopener'}, text);
      const flat = counts => Object.entries(counts).map(([s0, n]) => s0 + (n > 1 ? n : '')).join('');
      const nice = f => f.split(/(\d+)/).map((x, i) => (i % 2 ? h('sub', {}, x) : x));
      const pretty = (c, extra) => h('li', {class: extra.known ? 'pt-known' : null}, atomDots(c.counts), h('span', {class: 'pt-formula'}, nice(c.text)), extra.name ? h('span', {}, ' ' + extra.name) : null, extra.known ? h('span', {class: 'pt-tag'}, '✓ ' + t('b_real')) : null,
        extra.note ? h('span', {class: 'zg-small zg-muted'}, ' ' + extra.note) : null, h('span', {class: 'pt-links zg-small'},
          h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { B.showMol(flat(c.counts)); panel.scrollIntoView({block: 'start', behavior: 'smooth'}); }}, t('b_mass')), link('PubChem', 'https://pubchem.ncbi.nlm.nih.gov/#query=' + encodeURIComponent(flat(c.counts))), link('NIST', `https://webbook.nist.gov/cgi/cbook.cgi?Formula=${encodeURIComponent(flat(c.counts))}&NoIon=on&Units=SI`)));
      const charge = q => (Math.abs(q) > 1 ? String(Math.abs(q)).replace(/\d/g, d => SUP[d]) : '') + (q > 0 ? '⁺' : '⁻');
      const fold = (items, n) => [h('ul', {class: 'pt-formulas'}, items.slice(0, n)), items.length > n ? h('details', {class: 'pt-fold'}, h('summary', {}, t('more_n', {n: items.length - n})), h('ul', {class: 'pt-formulas'}, items.slice(n))) : null];
      function draw() {
        const els = B.els, uniq = [...new Set(els)], pair = els.length === 2, delta = pair ? chiDelta(els[0], els[1]) : null, cls = P.bondClass(delta);
        fill(ctrl, els.map((sym, i) => h('div', {class: 'pt-bond-el', style: {'--el': ATOM_COLOUR[sym] || '#7b68b5'}}, select(`${t('b_el')} ${'ABCDEF'[i]}`, sym, opts, v => { els[i] = v; draw(); }),
          els.length > 2 ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost pt-el-x', 'aria-label': t('b_remove') + ' ' + sym, onclick: () => { els.splice(i, 1); draw(); }}, '×') : null)),
          h('button', {type: 'button', class: 'zg-btn', 'data-bond-add': '', disabled: els.length >= MAX, onclick: () => { els.push(['O', 'H', 'C', 'N', 'F', 'S', 'Cl'].find(x => !els.includes(x))); draw(); ctrl.querySelectorAll('select')[els.length - 1].focus(); }}, '＋ ' + t('b_add')));
        // Existing substances first, then every formula that balances the listed oxidation states.
        const known = P.knownCompounds(uniq), byKey = new Map(known.map(k => [k.key, k])), title = k => P.compoundName(k, S.lang);
        const single = uniq.length === 1 ? P.formulas(m, uniq[0], uniq[0]) : [], made = uniq.length > 1 ? (uniq.length === 2 ? P.formulas(m, uniq[0], uniq[1]).map(f => { const counts = {[f.a]: f.na, [f.b]: f.nb}; return {counts, key: P.formulaKey(counts), states: [[f.a, f.na, f.qa], [f.b, f.nb, f.qb]]}; }) : P.balancedFormulas(m, uniq)) : [];
        made.sort((a, b) => byKey.has(b.key) - byKey.has(a.key));
        const rows = made.slice(0, 60).map(f => { const k = byKey.get(f.key); return pretty({text: k ? k.formula : flat(Object.fromEntries(f.states)), counts: f.counts}, {known: !!k, name: k ? title(k) : '', note: '(' + f.states.map(([s0, , q]) => s0 + charge(q)).join(' ') + ')'}); });
        const knownRows = known.map(k => pretty({text: k.formula, counts: k.counts}, {known: true, name: title(k), note: k.full ? '' : '· ' + t('b_subset')}));
        const chem = uniq.join('-');
        fill(out, h('div', {class: 'pt-bond-chips'}, h('span', {class: 'zg-small zg-muted'}, t('b_try') + ':'), ['Na Cl', 'H O', 'Si O', 'Fe O', 'Ca C O', 'H S O', 'K Mn O', 'Ba Ti O', 'Na Al F', 'C H O', 'Li Fe P O', 'Ca P O H', 'Y Ba Cu O', 'K Al Si O'].map(x => h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { B.els = x.split(' '); draw(); }}, x.replace(/ /g, '–')))),
          uniq.length > 1 ? h('div', {class: 'pt-net-box'}, bondNetwork(uniq, chiDelta), h('div', {}, h('strong', {}, t('b_net')),
            h('ul', {class: 'pt-net-key'}, ['nonpolar', 'polar', 'ionic'].map(k => h('li', {}, h('svg:svg', {viewBox: '0 0 34 8', width: 34, height: 8, 'aria-hidden': 'true'}, h('svg:line', {x1: 1, x2: 33, y1: 4, y2: 4, stroke: BOND_COLOUR[k], 'stroke-width': 4, 'stroke-dasharray': BOND_DASH[k]})), ` ${t('bond_' + k)} (Δχ ${{nonpolar: '< 0.4', polar: '0.4–1.7', ionic: '> 1.7'}[k]})`))),
            uniq.length > 3 ? h('table', {class: 'pt-table pt-chi'}, h('thead', {}, h('tr', {}, h('th', {}, 'Δχ'), uniq.slice(1).map(x => h('th', {scope: 'col'}, x)))), h('tbody', {}, uniq.slice(0, -1).map((a, i) => h('tr', {}, h('th', {scope: 'row'}, a),
              uniq.slice(1).map((b, j) => { if (j < i) return h('td', {}); const d = chiDelta(a, b), k = P.bondClass(d) || 'none'; return h('td', {title: `${a}–${b}: ` + t(d === null ? 'bond_nochi' : 'bond_' + k), style: {borderLeft: '5px solid ' + BOND_COLOUR[k]}}, d === null ? '?' : d.toFixed(2)); }))))) : null,
            chiScale(uniq, chiDelta), uniq.some(x => m.bySym[x].chi === null) ? h('p', {class: 'zg-small'}, '? = ' + t('bond_nochi')) : null,
            pair && delta !== null ? h('p', {}, h('strong', {}, t('bond_' + cls)), ` · Δχ = ${P.formatNumber(delta, S.lang, 3)} · ${t('ionic_char')}: ${Math.round((1 - Math.exp(-delta * delta / 4)) * 100)} %`) : null)) : null,
          single.length ? h('p', {}, h('span', {class: 'pt-formula'}, uniq[0], h('sub', {}, 2)), ' ', t('bond_molecule', {a: uniq[0]})) : null,
          h('h3', {}, t('b_known') + (known.length ? ` (${known.length})` : '')), known.length ? fold(knownRows, 8) : h('p', {class: 'zg-muted'}, t('b_known_none')),
          uniq.length > 1 ? [h('h3', {}, (uniq.length > 2 ? t('b_pred') : t('bond_formulas')) + (made.length ? ` (${made.length > 60 ? '60 / ' : ''}${made.length})` : '')), made.length ? fold(rows, 8) : h('p', {class: 'zg-muted'}, uniq.length > 2 ? t('b_pred_none') : t('bond_none'))] : null,
          h('p', {class: 'pt-links'}, h('strong', {}, `${t('b_lookup')} ${chem}: `), link('Materials Project', 'https://next-gen.materialsproject.org/materials?chemsys=' + encodeURIComponent(chem)), link('NIST WebBook', 'https://webbook.nist.gov/chemistry/form-ser/'), link('PubChem', 'https://pubchem.ncbi.nlm.nih.gov/'), link('Crystallography Open Database', 'https://www.crystallography.net/cod/search.html')),
          h('details', {class: 'pt-fold', open: B.help || null, ontoggle: ev => { B.help = ev.target.open; }}, h('summary', {}, '🔎 ' + t('b_problem')), h('ol', {}, UI[S.lang].b_steps.map(x => h('li', {}, x))),
            h('button', {type: 'button', class: 'zg-btn', 'data-bond-contam': '', onclick: () => { S.cont.els = Object.fromEntries(uniq.map(x => [x, 3])); S.cont.atoms = Math.max(4, uniq.length); S.cont.result = null; if (embed) root.dispatchEvent(new CustomEvent('zg-pt-tab', {bubbles: true, detail: 'contam'})); else { S.tab = 'contam'; show(); } }}, t('b_go') + ' (' + uniq.join(', ') + ')')),
          h('details', {class: 'pt-fold'}, h('summary', {}, '💡 ' + t('bond_props')), h('div', {class: 'pt-data-scroll'}, h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, h('th', {}, ''), uniq.map(x => h('th', {}, x)))),
            h('tbody', {}, P.NUMERIC.map(key => h('tr', {}, h('td', {}, P.label(m, S.lang, key)), uniq.map(x => h('td', {}, P.formatValue(m, m.bySym[x], key, S.lang, S.unit))))))))),
          h('details', {class: 'pt-fold'}, h('summary', {}, '📚 ' + t('b_refs')), h('ul', {class: 'zg-small'}, BOND_REFS.map(([text, url]) => h('li', {}, link(text, url))))),
          h('p', {class: 'zg-small zg-muted'}, t('bond_hint')), h('p', {class: 'zg-small zg-muted'}, t('bond_caveat')));
      }
      draw(); fill(host, h('p', {class: 'zg-muted'}, t('bond_intro')), physicsNotes('bond'), ctrl, out, panel); return host;
    };

    // ---- Contaminants tab: molecular and charge-state ions near a target in MR-TOF / Penning traps -------------
    let AME = null, amePromise = null; const ISOMERS = new Map(), LIFE = new Map(), LIFE_TEXT = new Map(), STATES = new Map(); // half-lives by "Z,A"; "Z,A" -> [[label, E keV, half-life, Jπ, …]]
    const loadAme = () => amePromise || (amePromise = fetch(root.dataset.src.split('?')[0].replace(/periodic-table\.json$/, 'ame2026.json'))
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(async d => {
        // isomers from NUBASE2026; the panel still works without them
        const nb = await fetch(root.dataset.src.split('?')[0].replace(/periodic-table\.json$/, 'nubase2026.json')).then(r => (r.ok ? r.json() : null)).catch(() => null);
        for (const r of (nb && nb.rows) || []) { LIFE_TEXT.set(r[0] + ',' + (r[0] + r[1]), r[7]); const sec = P.lifeSeconds(r[7]); if (sec !== undefined) LIFE.set(r[0] + ',' + (r[0] + r[1]), sec); if (r[11] && r[11].length) { const key = r[0] + ',' + (r[0] + r[1]), list = r[11].filter(x => Number.isFinite(x[1])); ISOMERS.set(key, list); STATES.set(key, list.map(x => ({state: x[0], keV: x[1], life: P.lifeSeconds(x[2]), dE: x[4] || 0}))); } }
        AME = P.nuclides(d); return AME; }).catch(err => { amePromise = null; throw err; }));
    const ELEM_CHOICES = ['H', 'He', 'C', 'N', 'O', 'F', 'Ne', 'Si', 'S', 'Cl', 'Ar', 'Br', 'Kr', 'Xe'];
    // preset -> [largest atom count of each element, most atoms attached]
    const PRESETS = {c_p_gas: [{H: 2, C: 2, N: 2, O: 2}, 4], c_p_hyd: [{H: 3}, 3], c_p_ox: [{H: 2, O: 3}, 4], c_p_water: [{H: 6, O: 3}, 9],
      c_p_fl: [{F: 6}, 6], c_p_cl: [{Cl: 4, H: 1, O: 1}, 4], c_p_bri: [{Br: 2, I: 2}, 4], c_p_hal: [{H: 1, O: 1, F: 3, Cl: 1}, 4],
      c_p_nc: [{N: 3, C: 4}, 5], c_p_s: [{S: 2, O: 3, H: 1}, 4], c_p_hc: [{H: 8, C: 4}, 8], c_p_fc: [{C: 2, F: 6}, 8],
      c_p_buf: [{He: 2, Ne: 1, Ar: 1}, 4], c_p_ng: [{Ar: 2, Kr: 2, Xe: 1}, 2], c_p_cc: [{C: 10}, 10], c_p_al: [{Na: 1, K: 1, Rb: 1, Cs: 1}, 2]};
    const CONT_SET = {rmr: 100000, mrCalc: false, tof: 10000, width: 0.01, lap: 20, t0: 0, out: null, grow: 0, sep: 1, rpt: 1000000, ptCalc: false, b: 7, t: 100}; // instrument settings and their defaults
    S.cont = {z: 55, a: 133, q: 1, exc: 0, els: {...PRESETS.c_p_gas[0]}, atoms: 4, typed: false, text: '', state: '', attach: '', combine: false, minor: false, core: 'natural', qmax: 2, ppm: 1000, ...CONT_SET, view: 'tof', zoom: 0, counts: true, n: 400, ratio: 1, sum: true, seed: 1, curve: 'R', log: false, pr: 10, ps: 0.6, f: 1, pick: '', cols: {mr: true, pt: true, info: true}, lib: true, isob: true, isom: true, mol: true, life: 10, extra: '', open_gear: true, all: false, lines: true, shapes: true, peaks: 15, hand: false, range: {}, handPeaks: false, chosen: [], ratios: {}, logy: false, axis: {pt: 'Hz', mr: 'ppm'}, gap: 'star', tail: 0, bg: 0, fit: 'off', fitw: false, gapOpen: false, pl_want: 5, pl_rate: 100, pl_eff: 30, pl_dead: 20, pl_most: 5, pl_c: 0.9, pl_hours: 1, pl_load: 0, pl_share: 0, pl_refn: 1.5, pl_syst: 8, pl_systmr: 30, pl_floormr: 1, pl_setup: 2, pl_view: 'time', pl_list: [], open_plmore: false, open_plan: true, result: null};
    const SOURCES = [
      ['AME2026 (I): input data and adjustment, Chinese Phys. C 50, 120002 (2026)', 'https://doi.org/10.1088/1674-1137/aebcec'],
      ['AME2026 (II): tables and references, Chinese Phys. C 50, 120003 (2026)', 'https://doi.org/10.1088/1674-1137/aebceb'],
      ['AMDC mass tables (IMP, Lanzhou)', 'https://amdc.impcas.ac.cn/'],
      ['CODATA 2022 fundamental constants (NIST)', 'https://physics.nist.gov/cuu/Constants/'],
      ['NIST Atomic Spectra Database: ionization energies', 'https://physics.nist.gov/asd'],
      ['NIST Chemistry WebBook: molecular and ion thermochemistry', 'https://webbook.nist.gov/chemistry/'],
      ['K. Blaum, High-accuracy mass spectrometry with stored ions, Phys. Rep. 425, 1 (2006)', 'https://doi.org/10.1016/j.physrep.2005.10.011'],
      ['L. S. Brown and G. Gabrielse, Geonium theory, Rev. Mod. Phys. 58, 233 (1986)', 'https://doi.org/10.1103/RevModPhys.58.233'],
      ['M. König et al., Quadrupole excitation of stored ion motion at the true cyclotron frequency, Int. J. Mass Spectrom. Ion Processes 142, 95 (1995)', 'https://doi.org/10.1016/0168-1176(95)04146-C'],
      ['T. Eronen et al., JYFLTRAP: a Penning trap for precision mass spectroscopy and isobaric purification, Eur. Phys. J. A 48, 46 (2012)', 'https://doi.org/10.1140/epja/i2012-12046-1'],
      ['R. N. Wolf et al., ISOLTRAP’s multi-reflection time-of-flight mass separator/spectrometer, Int. J. Mass Spectrom. 349–350, 123 (2013)', 'https://doi.org/10.1016/j.ijms.2013.03.020'],
      ['W. R. Plaß, T. Dickel and C. Scheidenberger, Multiple-reflection time-of-flight mass spectrometry, Int. J. Mass Spectrom. 349–350, 134 (2013)', 'https://doi.org/10.1016/j.ijms.2013.06.005']];
    const supNum = n => String(n).replace(/\d/g, d => SUP[d]);
    const STATE_MARK = {g: 'ᵍ', m: 'ᵐ', n: 'ⁿ', p: 'ᵖ', r: 'ʳ', x: 'ˣ'}, ionText = c => (c.core ? supNum(c.core.a) + (c.state ? STATE_MARK[c.state] || c.state : '') + c.core.sym : '') + c.parts.map(([sp, n]) => (sp.main ? '' : supNum(sp.a)) + sp.sym + (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('') + chg(c.q);
    const fmtNum = (v, d) => (Number.isFinite(v) ? P.formatNumber(v, S.lang, d) : '∞');
    const rngOf = seed => { let a = seed >>> 0; return () => { a += 0x6D2B79F5; let v = a; v = Math.imul(v ^ v >>> 15, v | 1); v ^= v + Math.imul(v ^ v >>> 7, v | 61); return ((v ^ v >>> 14) >>> 0) / 4294967296; }; };
    function poisson(mean, random) {
      if (mean > 40) return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(random() || 1e-12)) * Math.cos(2 * Math.PI * random())));
      let k = 0; for (let p = random(), limit = Math.exp(-mean); p > limit; k++) p *= random(); return k;
    }
    // Gaussian peaks around the ion of interest. ax: {at(c) position, fwhm(c) width, main width of the reference, title, unit}
    // TOF-ICR resonance: mean time of flight of the detected ions against the excitation frequency (one rectangular pulse of length T).
    function icrPlot(C, ax) {
      const {near, lo, hi, T, unit, f} = ax, W = 900, H = 420, L = 62, R = 14, top = 140, B = 44, base = H - B, X = v => L + (v - lo) / (hi - lo) * (W - L - R);
      const ions = [{x: 0, n: 1}, ...near.map(c => ({x: ax.at(c), n: ratioOf(C, c)}))], sum = ions.reduce((a, p) => a + p.n, 0), one = d => P.icrMean(P.icrConversion(d, T));
      const mix = v => ions.reduce((a, p) => a + p.n * one(v - p.x), 0) / sum, w = 1 / T, inside = v => v >= lo && v <= hi;
      const grid = [...new Set([...Array.from({length: 401}, (_, i) => lo + (hi - lo) * i / 400), ...ions.flatMap(p => Array.from({length: 97}, (_, i) => p.x + (i - 48) / 16 * w))].filter(inside))].sort((a, b) => a - b);
      const low = Math.min(...grid.map(one).concat(grid.map(mix))), strip = gapStrip(C, ax, {W, H, L, R, X}), kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H + strip.height, fill: 'var(--zg-card,#fff)'}), ...strip.kids], span = [Math.floor((low - 8) / 10) * 10, 280];
      const Yv = v => base - (v - span[0]) / (span[1] - span[0]) * (base - top), curve = fn => grid.map((x, i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Yv(fn(x)).toFixed(1)).join('');
      for (const v of niceTicksLin(lo, hi).filter(inside)) kids.push(h('svg:line', {x1: X(v), x2: X(v), y1: base, y2: base + 4, stroke: 'currentColor'}), h('svg:text', {x: X(v), y: base + 17, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, fmtNum(Math.abs(v) < (hi - lo) * 1e-9 ? 0 : v, 4)));
      for (const v of niceTicksLin(span[0], span[1]).filter(v => v >= span[0] && v <= span[1])) kids.push(h('svg:line', {x1: L, x2: W - R, y1: Yv(v), y2: Yv(v), stroke: 'currentColor', opacity: 0.12}), h('svg:text', {x: L - 6, y: Yv(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: 'currentColor'}, fmtNum(v, 4)));
      kids.push(...peakTags(C, near, c => X(ax.at(c)), X(0), top, base, c => `${ionText(c)}  ${signedNum(ax.at(c), 4)} ${unit}`));
      if (C.shapes) kids.push(h('svg:path', {d: curve(one), fill: 'none', stroke: '#2457a5', 'stroke-width': 1.6, 'stroke-dasharray': '6 4', class: 'pt-icr-one'}));
      if (C.sum) kids.push(h('svg:path', {d: curve(mix), fill: 'none', stroke: 'currentColor', 'stroke-width': 2, class: 'pt-sum'}));
      if (C.counts) { // means of C.n detected ions per frequency step, with their standard errors
        const random = rngOf(C.seed * 7919), gauss = () => Math.sqrt(-2 * Math.log(random() || 1e-12)) * Math.cos(2 * Math.PI * random());
        for (let i = 0; i <= 80; i++) { const x = lo + (hi - lo) * (i + 0.5) / 81, mean = mix(x), sq = ions.reduce((a, p) => a + p.n * P.icrSquare(P.icrConversion(x - p.x, T)), 0) / sum, se = Math.sqrt(Math.max(0, sq - mean * mean) / C.n), y = mean + se * gauss();
          kids.push(h('svg:path', {d: `M${X(x).toFixed(1)} ${Yv(y - se).toFixed(1)}V${Yv(y + se).toFixed(1)}`, stroke: '#7d3c98', 'stroke-width': 1.2}), h('svg:circle', {cx: X(x).toFixed(1), cy: Yv(y).toFixed(1), r: 2.6, fill: '#7d3c98', class: 'pt-icr-point'})); }
      }
      kids.push(h('svg:line', {x1: L, x2: W - R, y1: base, y2: base, stroke: 'currentColor'}), h('svg:text', {x: (L + W - R) / 2, y: H - 7, 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor'}, `${t('s_axis_icr')} (${unit})`),
        h('svg:text', {x: 14, y: (top + base) / 2, transform: `rotate(-90 14 ${(top + base) / 2})`, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, t('s_mean')));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H + strip.height}`, class: 'pt-ion-svg pt-icr', role: 'img', 'aria-label': t('s_icr'), xmlns: NSURI}, ...kids);
    }
    // PI-ICR: spots on the position-sensitive detector. The ion of interest points up; the others are turned by 360° × Δν × time.
    function phasePlot(C, ax) {
      const {near, T} = ax, W = 900, H = 520, cx = W / 2, cy = H / 2, ring = 150, scale = ring / C.pr, s = C.ps * scale, random = rngOf(C.seed * 7919), gauss = () => Math.sqrt(-2 * Math.log(random() || 1e-12)) * Math.cos(2 * Math.PI * random());
      const spots = [{c: null, turn: 0, n: 1}, ...near.map((c, i) => ({c, i, turn: ax.dnu(c) * T, n: ratioOf(C, c)}))].map(p => { const a = Math.PI / 2 + 2 * Math.PI * (p.turn % 1); return {...p, x: cx + ring * Math.cos(a), y: cy - ring * Math.sin(a), col: p.c ? PEAK_COLOURS[p.i % PEAK_COLOURS.length] : '#2457a5'}; });
      const outer = Math.min(H / 2 - 12, ring + Math.max(4 * s, 40)), kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H, fill: 'var(--zg-card,#fff)'}), h('svg:circle', {cx, cy, r: outer, fill: 'none', stroke: 'currentColor', opacity: 0.45}), h('svg:circle', {cx, cy, r: ring, fill: 'none', stroke: 'currentColor', opacity: 0.25, 'stroke-dasharray': '3 4'}), h('svg:path', {d: `M${cx - 6} ${cy}H${cx + 6}M${cx} ${cy - 6}V${cy + 6}`, stroke: 'currentColor'})];
      const dots = Math.max(20, Math.min(400, C.n)), limit = spots.length * dots > 4000 ? 4000 / spots.length : dots;
      for (const p of [...spots].reverse()) {
        const tip = p.c ? `${ionText(p.c)}  ${signedNum(p.turn * 360, 5)}°` : t('c_now');
        if (C.shapes) kids.push(h('svg:circle', {cx: p.x, cy: p.y, r: Math.max(2, 1.1774 * s), fill: p.col, 'fill-opacity': 0.16, stroke: p.col, 'stroke-width': p.c ? 1.4 : 2.4, class: 'pt-spot'}, h('svg:title', {}, tip)));
        if (C.counts) { let d = ''; for (let i = 0, k = Math.min(2000, Math.max(1, Math.round(limit * Math.min(5, p.n)))); i < k; i++) d += `M${(p.x + s * gauss()).toFixed(1)} ${(p.y + s * gauss()).toFixed(1)}h0`; kids.push(h('svg:path', {d, stroke: p.col, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.55})); }
        if (C.lines) kids.push(h('svg:line', {x1: cx, y1: cy, x2: p.x, y2: p.y, stroke: p.col, 'stroke-width': p.c ? 1 : 2, 'stroke-dasharray': p.c ? '4 3' : ''}));
      }
      for (const side of [1, -1]) { // names in a column on each side, joined to their spot
        const list = spots.filter(p => (p.x >= cx - 0.01 ? 1 : -1) === side).sort((a, b) => a.y - b.y), gap = Math.min(17, (H - 24) / Math.max(1, list.length));
        list.forEach((p, i) => { p.ly = Math.max(p.y, i ? list[i - 1].ly + gap : 14); }); for (let i = list.length - 1; i >= 0; i--) list[i].ly = Math.min(list[i].ly, i === list.length - 1 ? H - 10 : list[i + 1].ly - gap);
        for (const p of list) { const x = cx + side * (outer + 34); kids.push(h('svg:path', {d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${x - side * 14} ${p.ly.toFixed(1)}H${x - side * 3}`, fill: 'none', stroke: p.col, opacity: 0.7}), h('svg:text', {x, y: p.ly + 4, 'text-anchor': side > 0 ? 'start' : 'end', 'font-size': Math.min(13, gap), 'font-weight': p.c ? 500 : 700, fill: p.col}, p.c ? `${p.i + 1} ${ionText(p.c)} ${signedNum(((p.turn * 360 + 180) % 360 + 360) % 360 - 180, 3)}°` : ax.goal)); }
      }
      return h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-ion-svg pt-phase', role: 'img', 'aria-label': t('s_pi'), xmlns: NSURI}, ...kids);
    }
    const signedNum = (v, d) => (v > 0 ? '+' : '') + fmtNum(v, d);
    // Names of the drawn ions above the plot, moved apart sideways, each joined to its position.
    function peakTags(C, near, at, zero, T, base, tip) {
      const W = 900, tags = [...near.map((c, i) => ({c, i, x: at(c)})), {x: zero}].filter(p => p.x > 0 && p.x < W).sort((p, q) => p.x - q.x), gap = Math.min(16, (W - 70) / tags.length), out = [];
      tags.forEach((p, i) => { p.lx = Math.max(p.x, i ? tags[i - 1].lx + gap : 10); }); for (let i = tags.length - 1; i >= 0; i--) tags[i].lx = Math.min(tags[i].lx, i === tags.length - 1 ? W - 8 : tags[i + 1].lx - gap);
      for (const p of tags) { const col = p.c ? PEAK_COLOURS[p.i % PEAK_COLOURS.length] : '#2457a5', title = p.c ? tip(p.c) : t('c_now');
        if (C.lines) out.push(h('svg:line', {x1: p.x, x2: p.x, y1: T, y2: base, stroke: col, 'stroke-width': p.c ? 1.2 : 2, 'stroke-dasharray': p.c ? '4 3' : '', opacity: 0.55}, h('svg:title', {}, title)));
        out.push(h('svg:path', {d: `M${p.lx} ${T - 22}L${p.x} ${T - 4}L${p.x} ${T}`, fill: 'none', stroke: col}), h('svg:text', {x: p.lx + 4, y: T - 26, transform: `rotate(-90 ${p.lx + 4} ${T - 26})`, 'font-size': 12, 'font-weight': p.c ? 500 : 700, fill: col}, p.c ? `${p.i + 1} ${ionText(p.c)}` : `★ ${supNum(S.cont.a)}${m.byZ[S.cont.z].sym}${S.cont.q > 1 ? supNum(S.cont.q) : ''}⁺`, h('svg:title', {}, title))); }
      return out;
    }
    // MR-TOF sketch: bunches bouncing between the two mirrors. Their distance is enlarged; it grows with the number of laps.
    function mirrorSketch(near, f, laps) {
      const W = 900, H = 96, a = 90, b = 640, y = 44, phase = f >= 1 ? 0 : f * 9 % 1, list = [...near].slice(0, 8).sort((p, q) => p.mr.dT - q.mr.dT), before = list.filter(c => c.mr.dT < 0).length;
      const where = lag => { if (f >= 1) return {x: 800 - lag * 11, y}; let u = ((phase - lag * f * 0.022) % 1 + 1) % 1; return u < 0.5 ? {x: a + 2 * u * (b - a), y: y - 6} : {x: b - (2 * u - 1) * (b - a), y: y + 6}; };
      const ball = (lag, col, r, tip) => { const p = where(lag); return h('svg:circle', {cx: p.x.toFixed(1), cy: p.y, r, fill: col, stroke: 'var(--zg-card,#fff)'}, h('svg:title', {}, tip)); }, mirror = (x, dir) => [0, 1, 2, 3].map(i => h('svg:path', {d: `M${x + dir * i * 12} ${y - 30}v18M${x + dir * i * 12} ${y + 12}v18`, stroke: 'currentColor', 'stroke-width': 5, opacity: 0.35 + i * 0.15}));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-ion-svg pt-mirrors', role: 'img', 'aria-label': t('s_sketch'), xmlns: NSURI}, h('svg:rect', {x: 0, y: 0, width: W, height: H, fill: 'var(--zg-card,#fff)'}), ...mirror(a - 10, -1), ...(f >= 1 ? mirror(b + 10, 1).map(n => { n.setAttribute('opacity', 0.15); return n; }) : mirror(b + 10, 1)),
        h('svg:path', {d: `M${a} ${y}H${f >= 1 ? 840 : b}`, stroke: 'currentColor', opacity: 0.25, 'stroke-dasharray': '4 5'}), h('svg:rect', {x: 842, y: y - 26, width: 8, height: 52, fill: '#5d6d7e'}),
        ...list.map((c, i) => ball(c.mr.dT < 0 ? i - before : i - before + 1, PEAK_COLOURS[near.indexOf(c) % PEAK_COLOURS.length], 6, ionText(c))), ball(0, '#2457a5', 8, t('c_now')),
        h('svg:text', {x: (a + b) / 2, y: 90, 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor'}, `${t('x_laps')}: ${laps} · ${t('s_sketch')}`));
    }
    function peakPlot(C, ax) {
      const {near, lo, hi} = ax, shape = P.peakShape(ax.tailed ? C.tail : 0), end = 6 + 8 * shape.tail, unit = z => shape.pdf(z) * Math.sqrt(2 * Math.PI);
      const sym = m.elements.find(e => e.z === Number(C.z))?.sym || '', goal = `★ ${supNum(C.a)}${sym}${C.q > 1 ? supNum(C.q) : ''}⁺`;
      const W = 900, H = 420, L = C.counts ? 58 : 14, R = 14, T = 140, B = 44, base = H - B, X = v => L + (v - lo) / (hi - lo) * (W - L - R), clip = v => Math.max(lo, Math.min(hi, v));
      const peaks = [{x: 0, w: ax.main, n: C.n}, ...near.map(c => ({x: ax.at(c), w: ax.fwhm(c), n: C.n * ratioOf(C, c)}))].map(p => ({...p, s: p.w / 2.354820045}));
      // Channels: at least six per peak width where the picture allows it.
      const bins = Math.round(Math.max(120, Math.min(900, (hi - lo) / ax.main * 6))), bw = (hi - lo) / bins, high = p => (C.counts ? p.n * bw / (p.s * Math.sqrt(2 * Math.PI)) : p.n / C.n);
      const spectrum = {lo, bw, bins, peaks, background: C.bg, tail: shape.tail}, hist = C.counts ? P.countSpectrum(spectrum, rngOf(C.seed * 7919), poisson) : null, value = x => peaks.reduce((a, p) => { const z = (x - p.x) / p.s; return z < -6 || z > end ? a : a + high(p) * unit(z); }, C.counts ? C.bg : 0);
      const fit = ax.fitted = hist && C.fit !== 'off' && !ax.moving ? fitSpectrum(C, spectrum, hist, ax.main) : null;
      // Curve points sit where the peaks are, so that even very narrow peaks keep their full height.
      const fine = C.logy ? 24 : 6, local = p => Array.from({length: Math.ceil((6 + end) * fine) + 1}, (_, i) => p.x + p.s * (i / fine - 6)).filter(x => x >= lo && x <= hi), grid = [...new Set([lo, hi, ...peaks.flatMap(local)])].sort((a, b) => a - b), total = grid.map(value);
      const peak = Math.max(...(hist || [0]), ...(C.sum ? total : []), ...(C.shapes ? peaks.map(high) : []), C.counts ? 1 : 0.01), floor = C.counts ? 0.5 : peak * 1e-4, top = C.logy ? Math.max(peak * 1.3, floor * 10) : 1.06 * peak;
      const Y = C.logy ? v => base - Math.log(Math.max(v, floor) / floor) / Math.log(top / floor) * (base - T) : v => base - v / top * (base - T);
      const path = (xs, f) => xs.map((x, i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1)).join(''), bell = p => path([clip(p.x - 6 * p.s), ...local(p), clip(p.x + end * p.s)], x => high(p) * unit((x - p.x) / p.s));
      const room = fit?.mu ? 78 : 0, strip = gapStrip(C, ax, {W, H: H + room, L, R, X}), kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H + room + strip.height, fill: 'var(--zg-card,#fff)'}), ...strip.kids];
      for (const v of niceTicksLin(lo, hi).filter(v => v >= lo && v <= hi)) kids.push(h('svg:line', {x1: X(v), x2: X(v), y1: base, y2: base + 4, stroke: 'currentColor'}), h('svg:text', {x: X(v), y: base + 17, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, fmtNum(Math.abs(v) < (hi - lo) * 1e-9 ? 0 : v, 4)));
      if (hist) {
        for (const v of C.logy ? Array.from({length: 1 + Math.floor(Math.log10(top))}, (_, i) => 10 ** i) : niceTicksLin(0, top).filter(v => v <= top && Number.isInteger(v))) kids.push(h('svg:line', {x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'currentColor', opacity: 0.12}), h('svg:text', {x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: 'currentColor'}, fmtNum(v, 4)));
        kids.push(h('svg:path', {d: hist.map((v, i) => (v ? `M${X(lo + i * bw).toFixed(2)} ${base}V${Y(v).toFixed(1)}H${X(lo + (i + 1) * bw).toFixed(2)}V${base}Z` : '')).join(''), fill: 'currentColor', opacity: 0.28, class: 'pt-hist'}),
          h('svg:text', {x: 14, y: (T + base) / 2, transform: `rotate(-90 14 ${(T + base) / 2})`, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, t('x_ycount')));
      }
      const shown = near.map((c, i) => ({c, i, x: X(ax.at(c))}));
      // Every drawn peak gets its name, written upwards; labels are moved apart sideways and joined to their peak by a leader.
      const tags = [...shown, {x: X(0), target: true}].sort((p, q) => p.x - q.x), gap = Math.min(16, (W - L - 8) / tags.length);
      tags.forEach((p, i) => { p.lx = Math.max(p.x, i ? tags[i - 1].lx + gap : 10); });
      for (let i = tags.length - 1; i >= 0; i--) tags[i].lx = Math.min(tags[i].lx, i === tags.length - 1 ? W - 8 : tags[i + 1].lx - gap);
      if (C.shapes) kids.push(h('svg:path', {d: bell(peaks[0]), fill: 'rgba(36,87,165,.18)', stroke: '#2457a5', 'stroke-width': 2}, h('svg:title', {}, t('c_now'))));
      if (C.sum) kids.push(h('svg:path', {d: path(grid, value), fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-dasharray': '5 3', class: 'pt-sum'}));
      if (fit?.mu) {
        const xs = fit.mu.map((_, i) => fit.lo + (i + 0.5) * bw), y0 = H + 40, pull = fit.counts.map((n, i) => Math.max(-5, Math.min(5, (n - fit.mu[i]) / Math.sqrt(Math.max(fit.mu[i], 0.25)))));
        kids.push(h('svg:path', {d: xs.map((x, i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(fit.mu[i]).toFixed(1)).join(''), fill: 'none', stroke: '#c0392b', 'stroke-width': 2.2, class: 'pt-fit'}, h('svg:title', {}, t('f_title'))),
          h('svg:path', {d: xs.map((x, i) => (pull[i] ? `M${X(x).toFixed(1)} ${y0}V${(y0 - 5.4 * pull[i]).toFixed(1)}` : '')).join(''), stroke: '#c0392b', 'stroke-width': Math.max(0.8, Math.min(5, (W - L - R) / bins - 0.4)), opacity: 0.7}),
          h('svg:line', {x1: L, x2: W - R, y1: y0, y2: y0, stroke: 'currentColor', opacity: 0.5}), ...[-3, 3].map(v => h('svg:line', {x1: L, x2: W - R, y1: y0 - 5.4 * v, y2: y0 - 5.4 * v, stroke: 'currentColor', opacity: 0.25, 'stroke-dasharray': '3 3'})),
          ...[-3, 0, 3].map(v => h('svg:text', {x: L - 6, y: y0 - 5.4 * v + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'currentColor'}, String(v).replace('-', '−'))), h('svg:text', {x: L + 4, y: H + 9, 'font-size': 11, fill: 'currentColor'}, t('f_resid')));
      }
      const place = c => `${ax.at(c) > 0 ? '+' : ''}${fmtNum(ax.at(c), 4)} ${ax.unit}`;
      for (const p of tags) {
        const col = p.target ? '#2457a5' : PEAK_COLOURS[p.i % PEAK_COLOURS.length], label = p.target ? goal : `${p.i + 1} ${ionText(p.c)}`, tip = p.target ? t('c_now') : `${ionText(p.c)}  ${place(p.c)}`;
        if (C.shapes && !p.target) kids.push(h('svg:path', {d: bell(peaks[p.i + 1]), fill: 'none', stroke: col, 'stroke-width': 1.5, opacity: 0.9}, h('svg:title', {}, tip)));
        if (C.lines) kids.push(h('svg:line', {x1: p.x, x2: p.x, y1: T, y2: base, stroke: col, 'stroke-width': p.target ? 2 : 1.2, 'stroke-dasharray': p.target ? '' : '4 3', opacity: C.shapes ? 0.55 : 1}, h('svg:title', {}, tip)));
        kids.push(h('svg:path', {d: `M${p.lx} ${T - 22}L${p.x} ${T - 4}L${p.x} ${T}`, fill: 'none', stroke: col, 'stroke-width': 1}),
          h('svg:text', {x: p.lx + 4, y: T - 26, transform: `rotate(-90 ${p.lx + 4} ${T - 26})`, 'font-size': 12, 'font-weight': p.target ? 700 : 500, fill: col}, label, h('svg:title', {}, tip)));
      }
      kids.push(h('svg:line', {x1: L, x2: W - R, y1: base, y2: base, stroke: 'currentColor'}), h('svg:text', {x: (L + W - R) / 2, y: H - 7, 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor'}, `${ax.title} (${ax.unit})`));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H + room + strip.height}`, class: 'pt-ion-svg', role: 'img', 'aria-label': t('c_plot'), xmlns: NSURI}, ...kids);
    }
    // Pairs whose separation is shown: every drawn peak with the ion of interest (null), or each peak with the next one along the axis.
    function gapPairs(C, near, at) {
      if (C.gap === 'star') return near.map(c => [null, c]);
      if (C.gap !== 'next') return [];
      const all = [null, ...near].sort((a, b) => (a ? at(a) : 0) - (b ? at(b) : 0)); return all.slice(1).map((c, i) => [all[i], c]);
    }
    const withSign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + fmtNum(Math.abs(v), 4);
    // Double arrows with the separations, drawn under the axis so that they never cover a peak.
    function gapStrip(C, ax, {W, H, L, R, X}) {
      const pairs = ax.gapText ? gapPairs(C, ax.near, ax.at).slice(0, 12) : [], kids = [];
      pairs.forEach(([a, b], i) => {
        const x1 = X(a ? ax.at(a) : 0), x2 = X(b ? ax.at(b) : 0), from = Math.min(x1, x2), to = Math.max(x1, x2), y = H + 12 + i * 19, mark = c => (c ? ax.near.indexOf(c) + 1 : '★'), col = PEAK_COLOURS[ax.near.indexOf(b || a) % PEAK_COLOURS.length], text = `${mark(a)}–${mark(b)}: ${ax.gapText(a, b)}`, wide = 6.7 * text.length;
        const tip = (x, s) => `M${(x + s * 5).toFixed(1)} ${y - 3.5}L${x.toFixed(1)} ${y}L${(x + s * 5).toFixed(1)} ${y + 3.5}`, side = to + 8 + wide <= W ? [to + 8, 'start'] : from - 8 - wide >= 0 ? [from - 8, 'end'] : [(from + to) / 2, 'middle'];
        kids.push(h('svg:path', {d: `M${from.toFixed(1)} ${y}H${to.toFixed(1)}` + (to - from > 12 ? tip(from, 1) + tip(to, -1) : `M${from.toFixed(1)} ${y - 4}v8M${to.toFixed(1)} ${y - 4}v8`), fill: 'none', stroke: col, 'stroke-width': 1.5, class: 'pt-gap'}));
        if (side[1] === 'middle') kids.push(h('svg:rect', {x: side[0] - wide / 2 - 3, y: y - 8, width: wide + 6, height: 16, fill: 'var(--zg-card,#fff)'}));
        kids.push(h('svg:text', {x: side[0], y: y + 4, 'text-anchor': side[1], 'font-size': 12, fill: 'currentColor', class: 'pt-gap-text'}, text));
      });
      return {kids, height: pairs.length ? pairs.length * 19 + 10 : 0};
    }
    // ---- fit of the simulated counts ----
    function fitSpectrum(C, sp, counts, main) {
      const options = {bw: sp.bw, freeWidth: C.fitw, tail: sp.tail, background: sp.background > 0}, S2F = 2.354820045;
      let from = 0, to = counts.length;
      if (C.fit === 'one') { from = Math.max(0, Math.floor((-2.5 * main - sp.lo) / sp.bw)); to = Math.min(counts.length, Math.ceil(((2.5 + sp.tail) * main - sp.lo) / sp.bw)); }
      const cut = counts.slice(from, to), lo = sp.lo + from * sp.bw, n = cut.reduce((a, b) => a + b, 0), hi = lo + cut.length * sp.bw, known = [];
      // Peaks closer than 0.15 of their width cannot be told apart; they are fitted as one.
      for (const p of sp.peaks.map((p, i) => ({...p, i})).filter(p => p.n > 0 && p.x > lo && p.x < hi).sort((a, b) => a.x - b.x)) { const last = known[known.length - 1]; if (last && p.x - last.x < 0.15 * S2F * p.s) { last.x = (last.x * last.n + p.x * p.n) / (last.n + p.n); last.n += p.n; last.all.push(p.i); } else known.push({...p, all: [p.i]}); }
      const r = n < 3 ? null : C.fit === 'one' ? P.fitPeaks({...options, lo, counts: cut, starts: [{x: 0, n, w: main}]}) : C.fit === 'auto' ? P.findPeaks({...options, lo, counts: cut, width: main}) : known.length ? P.fitPeaks({...options, lo, counts: cut, starts: known.map(p => ({x: p.x, n: p.n, w: p.s * S2F}))}) : null;
      return r ? {...r, lo, counts: cut, known: C.fit === 'known' ? known : null} : {none: true};
    }
    // The fitted peak that would be taken for the ion of interest, and every other fitted peak with its nearest true peak.
    function fitMatch(fit, peaks, main) {
      if (fit.known) return fit.known.map(p => Math.min(...p.all));
      const far = fit.peaks.map(p => peaks.reduce((best, q, i) => (q.n > 0 && Math.abs(q.x - p.x) < Math.abs(peaks[best].x - p.x) ? i : best), 0)), own = fit.peaks.reduce((best, p, i) => (Math.abs(p.x) < Math.abs(fit.peaks[best].x) ? i : best), 0);
      if (Math.abs(fit.peaks[own].x) < 1.5 * main) far[own] = 0;
      return far.map((k, i) => (Math.abs(peaks[k].x - fit.peaks[i].x) < 1.5 * main && (k || i === own) ? k : -1));
    }
    function fitReport(C, ax, goal, keV) {
      const fit = ax.fitted; if (!fit) return null;
      if (fit.none) return h('p', {class: 'pt-bad', role: 'status', 'data-fit': 'none'}, t('f_none'));
      const peaks = [{x: 0, w: ax.main, n: C.n}, ...ax.near.map(c => ({x: ax.at(c), w: ax.fwhm(c), n: C.n * ratioOf(C, c)}))].map(p => ({...p, s: p.w / 2.354820045}));
      const match = fitMatch(fit, peaks, ax.main), slope = Math.abs(ax.toPpm(ax.main / 100) - ax.toPpm(0)) / (ax.main / 100), one = k => (k < 0 ? '—' : k ? `${k} ${ionText(ax.near[k - 1])}` : '★ ' + goal), name = i => (fit.known ? fit.known[i].all.map(one).join(' + ') : one(match[i])), truth = i => (fit.known && match[i] ? fit.known[i].x : peaks[match[i]].x), wanted = i => (fit.known ? fit.known[i].n : peaks[match[i]].n), sig = e => (e === null ? '∞' : fmtNum(e, 2)), shift = i => ax.toPpm(fit.peaks[i].x) - ax.toPpm(truth(i));
      const own = match.indexOf(0), p0 = fit.peaks[own], ds = p0 ? shift(own) * keV : 0, es = p0 && p0.ex !== null ? p0.ex * slope * keV : null, off = es !== null && Math.abs(ds) > 3 * es, limit = p0 ? ax.main / 2.354820045 / Math.sqrt(Math.max(1, p0.n)) * slope * keV : 0;
      const cell = (tag, v) => h(tag, {}, v), said = h('output', {class: 'zg-small', 'data-fit-repeat': ''});
      const again = () => {
        const bins = Math.round((ax.hi - ax.lo) / ax.bw), sp = {lo: ax.lo, bw: ax.bw, bins, peaks, background: C.bg, tail: ax.tailed ? C.tail : 0}, got = [], stop = performance.now() + 4000;
        for (let i = 1; i <= 100 && performance.now() < stop; i++) { const f = fitSpectrum(C, sp, P.countSpectrum(sp, rngOf(C.seed * 7919 + i * 104729), poisson), ax.main); if (f.none || !f.determined) continue; const m = fitMatch(f, peaks, ax.main).indexOf(0); if (m >= 0) got.push(ax.toPpm(f.peaks[m].x) * keV); }
        if (got.length < 3) { said.textContent = t('f_none'); return; }
        const mean = got.reduce((a, b) => a + b, 0) / got.length, sd = Math.sqrt(got.reduce((a, b) => a + (b - mean) ** 2, 0) / (got.length - 1));
        said.textContent = t('f_mean', {n: got.length, v: withSign(mean), e: fmtNum(sd / Math.sqrt(got.length), 2), s: fmtNum(sd, 3)});
      };
      return h('div', {'data-fit': fit.determined ? 'ok' : 'twin'}, h('h3', {}, t('f_title')), fit.determined ? null : h('p', {class: 'pt-bad', role: 'status'}, t('f_twin')),
        fit.determined && fit.ndf > 0 && fit.chi2 > fit.ndf + 5 * Math.sqrt(2 * fit.ndf) ? h('p', {class: 'pt-bad', role: 'status', 'data-fit-poor': ''}, t('f_poor')) : null,
        p0 && fit.determined ? h('p', {}, h('strong', {}, `${t('f_shift', {ion: goal})}: ${withSign(ds)} ± ${sig(es)} keV`), ` (${withSign(shift(own))} ± ${sig(es === null ? null : es / keV)} ppm) · `, h('span', {class: off ? 'pt-bad' : 'pt-ok'}, t(off ? 'f_bad' : 'f_ok'))) : null,
        h('div', {class: 'pt-data-scroll'}, h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, [t('f_peak'), `${t('f_centre')} (${ax.unit})`, `${t('f_dev')} (keV)`, t('f_counts'), `${t('f_counts')} (${t('f_true')})`].map(v => cell('th', v)))),
          h('tbody', {}, fit.peaks.map((p, i) => h('tr', {}, cell('td', name(i)), cell('td', `${withSign(p.x)} ± ${sig(p.ex)}`), cell('td', match[i] < 0 ? '—' : `${withSign(shift(i) * keV)} ± ${sig(p.ex === null ? null : p.ex * slope * keV)}`), cell('td', `${fmtNum(p.n, 5)} ± ${sig(p.en)}`), cell('td', match[i] < 0 ? '—' : fmtNum(wanted(i), 5))))))),
        h('p', {class: 'zg-small'}, `χ² / ndf = ${fmtNum(fit.chi2, 4)} / ${fit.ndf} · ${t('f_limit')}: ${fmtNum(limit, 3)} keV`, fit.escale !== null ? ` · ${t('f_wfit')}: ${fmtNum(fit.scale, 4)} ± ${sig(fit.escale)}` : '', C.bg > 0 ? ` · ${t('g_bg')}: ${fmtNum(fit.background, 3)} ± ${sig(fit.ebackground)}` : ''),
        h('div', {class: 'pt-bar-row'}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-repeat': '', onclick: again}, '🎲 ' + t('f_repeat')), said), h('p', {class: 'zg-small zg-muted'}, t('f_note')));
    }
    // Left and right end of the drawn axis, typed in the unit of the plot and kept in the unit of the calculation.
    function rangeByHand(C) {
      const {lo, hi, unit, us} = C.shown, now = C.range[C.view] || [lo / us, hi / us];
      const end = (i, key) => h('label', {class: 'pt-field'}, `${t(key)} (${unit})`, h('input', {type: 'number', step: 'any', 'data-range': i ? 'right' : 'left', value: Number((now[i] * us).toPrecision(6)), onchange: ev => {
        const v = Number(ev.target.value); if (ev.target.value === '' || !Number.isFinite(v)) { C.redraw(); return; }
        const next = [...now]; next[i] = v / us; if (next[0] < next[1]) C.range[C.view] = next; C.redraw(); }}));
      return [h('label', {class: 'pt-field pt-check'}, h('input', {type: 'checkbox', 'data-hand': 'range', checked: C.hand, onchange: ev => { C.hand = ev.target.checked; C.range = C.hand ? {[C.view]: [lo / us, hi / us]} : {}; C.redraw(); }}), t('h_range')), C.hand ? [end(0, 'h_left'), end(1, 'h_right')] : null];
    }
    // Amount of one ion relative to the ion of interest: its own value from the table, else the common one.
    const ratioOf = (C, c) => C.ratios[ionText(c)] ?? C.ratio;
    // Share of the ion of interest among all drawn ions inside a window of +-1 FWHM around its peak (Gaussian peaks).
    function purity(C, near, at, fwhm, main, tail = 0) {
      const {cdf} = P.peakShape(tail), part = (x, w) => { const s = w / 2.354820045; return cdf((main - x) / s) - cdf((-main - x) / s); };
      const own = part(0, main), rest = near.map(c => ({c, v: ratioOf(C, c) * part(at(c), fwhm(c))})), sum = rest.reduce((a, x) => a + x.v, own);
      return {share: own / sum, worst: rest.filter(x => x.v / sum > 1e-4).sort((a, b) => b.v - a.v)[0], sum};
    }
    function gapTable(C, near, at, fwhm, main, dnu, keV, goal) {
      const pairs = gapPairs(C, near, at); if (!pairs.length || C.view === 'pi') return null;
      const name = c => (c ? `${near.indexOf(c) + 1} ${ionText(c)}` : '★ ' + goal), diff = (a, b, g) => (b ? g(b) : 0) - (a ? g(a) : 0);
      return h('details', {class: 'pt-fold', 'data-gap-table': '', open: C.gapOpen, ontoggle: ev => { C.gapOpen = ev.target.open; }}, h('summary', {}, t('f_more')), h('div', {class: 'pt-data-scroll'}, h('table', {class: 'pt-table'}, h('thead', {}, h('tr', {}, [t('g_pair'), 'Δ(m/q) (ppm)', 'Δm c² (keV)', 'Δν_c (Hz)', 'ΔT (ns)', 'Δ / FWHM', t('g_share')].map(v => h('th', {}, v)))),
        h('tbody', {}, pairs.map(([a, b]) => { const d = Math.abs(diff(a, b, at)) / (((a ? fwhm(a) : main) + (b ? fwhm(b) : main)) / 2); return h('tr', {}, [`${name(a)} – ${name(b)}`, withSign(diff(a, b, c => c.ppm)), withSign(diff(a, b, c => c.ppm) * keV), withSign(diff(a, b, dnu)), withSign(diff(a, b, c => c.mr.dT) * 1000), fmtNum(d, 3), P.peakOverlap(d) < 1e-4 ? '< 0.01 %' : `${fmtNum(P.peakOverlap(d) * 100, 3)} %`].map(v => h('td', {}, v))); })))));
    }
    function choosePeak(C, name, on) {
      if (!C.handPeaks) { C.handPeaks = true; C.chosen = [...C.shown.names]; }
      C.chosen = on ? [...new Set([...C.chosen, name])] : C.chosen.filter(x => x !== name); C.redraw();
    }
    function peaksByHand(C) {
      return [C.handPeaks ? null : h('label', {class: 'pt-field'}, t('c_count_peaks'), h('input', {type: 'number', min: 1, max: 50, step: 1, value: C.peaks, 'data-peaks': '', onchange: ev => { const v = Math.round(Number(ev.target.value)); if (v >= 1) C.peaks = Math.min(50, v); C.redraw(); }})),
        h('label', {class: 'pt-field pt-check'}, h('input', {type: 'checkbox', 'data-hand': 'peaks', checked: C.handPeaks, onchange: ev => { C.handPeaks = ev.target.checked; C.chosen = C.handPeaks ? [...C.shown.names] : []; C.redraw(); }}), t('h_pick'))];
    }
    function peakPicker(C, sorted) {
      if (!C.handPeaks) return null;
      const list = sorted.filter((c, i) => i < 50 || C.chosen.includes(ionText(c)));
      const all = names => () => { C.chosen = names; C.redraw(); };
      return h('div', {class: 'pt-picker'}, h('div', {class: 'pt-bar-row'}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: all(list.map(ionText))}, t('h_all')), h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: all([])}, t('h_none'))),
        h('div', {class: 'pt-picks'}, list.map(c => { const name = ionText(c); return h('label', {class: 'pt-check'}, h('input', {type: 'checkbox', 'data-pick': name, checked: C.chosen.includes(name), onchange: ev => choosePeak(C, name, ev.target.checked)}), ' ' + name); })));
    }
    const AXES = {pt: ['Hz', 'ppm', 'keV'], mr: ['ppm', 'keV']};
    function plotControls(C) {
      const set = (key, number) => v => { C[key] = number ? Number(v) : v; C.redraw(); };
      const size = (key, label, max) => h('label', {class: 'pt-field'}, label, h('input', {type: 'number', min: 0.05, max, step: 'any', value: C[key], 'data-set': key, onchange: ev => { const v = Number(ev.target.value); if (v > 0) C[key] = Math.min(max, Math.max(0.05, v)); ev.target.value = C[key]; C.redraw(); }}));
      const amount = (key, label, max) => h('label', {class: 'pt-field'}, label, h('input', {type: 'number', min: 0, max, step: 'any', value: C[key], 'data-set': key, onchange: ev => { const v = Number(ev.target.value); C[key] = v >= 0 ? Math.min(max, v) : C[key]; C.redraw(); }}));
      return h('div', {}, h('div', {class: 'pt-bar-row'}, C.view === 'pi' ? [size('pr', t('s_pr'), 40), size('ps', t('s_ps'), 10)] : [C.hand ? null : select(t('x_zoom'), C.zoom, [[0, t('x_auto')], ...[100, 30, 10, 3].map(n => [n, `± ${n} FWHM`])], set('zoom', true)), rangeByHand(C)], peaksByHand(C),
          check(t('c_lines'), C.lines, set('lines')), check(t('c_shapes'), C.shapes, set('shapes')), C.view === 'pi' ? null : check(t('x_sum'), C.sum, set('sum')), check(t('x_counts'), C.counts, set('counts')), C.view === 'icr' || C.view === 'pi' ? null : select(t('a_axis'), C.logy ? 'log' : 'lin', [['lin', t('a_lin')], ['log', t('a_log')]], v => { C.logy = v === 'log'; C.redraw(); })),
        h('div', {class: 'pt-bar-row', 'data-play-options': ''}, AXES[C.view] ? select(t('g_unit'), C.axis[C.view], AXES[C.view].map(u => [u, u === 'Hz' ? 'Hz (Δν_c)' : u]), v => { C.axis[C.view] = v; delete C.range[C.view]; C.redraw(); }, {'data-axis-unit': ''}) : null, C.view === 'pi' ? null : select(t('g_gap'), C.gap, [['off', t('g_off')], ['star', t('g_star')], ['next', t('g_next')]], set('gap'), {'data-gap': ''}),
          C.view === 'tof' || C.view === 'mr' ? amount('tail', t('g_tail'), 10) : null, C.counts && C.view !== 'icr' && C.view !== 'pi' ? [amount('bg', t('g_bg'), 1000), select(t('f_fit'), C.fit, [['off', t('f_off')], ['one', t('f_one')], ['known', t('f_known')], ['auto', t('f_auto')]], set('fit'), {'data-fit-mode': ''}), C.fit === 'off' ? null : check(t('f_width'), C.fitw, set('fitw'))] : null),
        h('div', {class: 'pt-bar-row'}, C.counts ? select(t(C.view === 'icr' ? 's_ionspp' : 'x_n'), C.n, [100, 400, 2000, 10000].map(n => [n, String(n)]), set('n', true)) : null, select(t('x_ratio'), C.ratio, [[1, '1 : 1'], [0.5, '0.5 : 1'], [0.2, '0.2 : 1'], [0.05, '0.05 : 1'], [0.01, '0.01 : 1'], [2, '2 : 1'], [5, '5 : 1'], [20, '20 : 1']], set('ratio', true)),
          C.counts ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { C.seed++; C.redraw(); }}, '🎲 ' + t('x_again')) : null));
    }
    // Resolving power, or time difference and width, against the number of laps for one pair; the present lap number is the dot.
    // Plan of the measurement: the three methods with the present and with the best measuring time, and the uncertainty against that time.
    const PLAN_COLOUR = {mr: '#7d3c98', icr: '#117a65', pi: '#2457a5'}, PLAN_NAME = {mr: 'MR-TOF', icr: 'TOF-ICR', pi: 'PI-ICR'}, PLAN_TOP = {mr: 1, icr: 10, pi: 10};
    const timeText = s => (!Number.isFinite(s) ? '∞' : s < 1 ? fmtNum(s * 1000, 4) + ' ms' : s < 120 ? fmtNum(s, 3) + ' s' : s < 7200 ? fmtNum(s / 60, 3) + ' min' : s < 172800 ? fmtNum(s / 3600, 3) + ' h' : fmtNum(s / 86400, 3) + ' d');
    function planPlot(C, plans, o, floor, ame) { // against the measuring time (for the beam time given), or against the beam time in hours (at the best time of each method)
      const byBeam = C.pl_view === 'beam', W = 900, H = 330, L = 74, R = 16, T = 34, B = 46, lo = byBeam ? -2 : -3, hi = byBeam ? 3 : 1, xs = Array.from({length: 241}, (_, i) => 10 ** (lo + (hi - lo) * i / 240)), hours = C.pl_hours * 3600;
      const curves = plans.map(p => ({...p, pts: byBeam ? xs.filter(x => x * 3600 >= p.best.first).map(x => [x, p.best.after(x * 3600)]).filter(v => Number.isFinite(v[1])) : xs.filter(x => x >= floor[p.key] && x <= PLAN_TOP[p.key]).map(x => [x, P.measurementPlan(p.key, x, o).after(hours)]).filter(v => Number.isFinite(v[1]) && v[1] > 0)}));
      const all = curves.flatMap(c => c.pts.map(v => v[1])).concat(ame > 0 ? [ame] : []), low = Math.min(...all, o.want), y0 = Math.floor(Math.log10(low)), y1 = Math.max(y0 + 1, Math.min(y0 + 5, Math.ceil(Math.log10(Math.max(...all, o.want))))), X = v => L + (Math.log10(v) - lo) / (hi - lo) * (W - L - R), Y = v => H - B - (Math.max(y0, Math.min(y1, Math.log10(v))) - y0) / (y1 - y0) * (H - B - T);
      const kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H, fill: 'var(--zg-card,#fff)'})], word = (x, y, text, extra = {}) => h('svg:text', {x, y, 'font-size': 13, fill: 'currentColor', ...extra}, text);
      for (let v = y0; v <= y1; v++) kids.push(h('svg:line', {x1: L, x2: W - R, y1: Y(10 ** v), y2: Y(10 ** v), stroke: 'currentColor', opacity: 0.12}), word(L - 8, Y(10 ** v) + 4, P.formatNumber(10 ** v, S.lang, 3), {'text-anchor': 'end', 'font-size': 12}));
      for (let v = lo; v <= hi; v++) kids.push(h('svg:line', {x1: X(10 ** v), x2: X(10 ** v), y1: T, y2: H - B, stroke: 'currentColor', opacity: 0.08}), word(X(10 ** v), H - B + 17, byBeam ? `${fmtNum(10 ** v, 3)} h` : timeText(10 ** v), {'text-anchor': v === hi ? 'end' : 'middle', 'font-size': 12}));
      kids.push(h('svg:line', {x1: L, x2: W - R, y1: Y(o.want), y2: Y(o.want), stroke: '#c0392b', 'stroke-dasharray': '6 4'}), word(W - R - 4, Y(o.want) - 6, `${fmtNum(o.want, 3)} keV`, {'text-anchor': 'end'}));
      if (!byBeam && o.life >= 10 ** lo && o.life <= 10 ** hi) kids.push(h('svg:line', {x1: X(o.life), x2: X(o.life), y1: T, y2: H - B, stroke: '#d35400', 'stroke-dasharray': '2 3'}), word(X(o.life) + (X(o.life) > W - 90 ? -5 : 5), T + 14, 'T½', {'text-anchor': X(o.life) > W - 90 ? 'end' : 'start'}));
      curves.forEach((c, i) => { const col = PLAN_COLOUR[c.key]; const pts = c.pts.filter(v => v[1] <= 10 ** y1); if (pts.length) kids.push(h('svg:path', {d: pts.map((v, j) => (j ? 'L' : 'M') + X(v[0]).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join(''), fill: 'none', stroke: col, 'stroke-width': 2.5}));
        kids.push(h('svg:line', {x1: L + 6 + i * 130, x2: L + 32 + i * 130, y1: 16, y2: 16, stroke: col, 'stroke-width': 3}), word(L + 38 + i * 130, 20, PLAN_NAME[c.key]));
        const dot = (p, hollow) => { const at = byBeam ? C.pl_hours : p.seconds; if (at >= 10 ** lo && at <= 10 ** hi && Number.isFinite(p.after(hours)) && (!byBeam || hollow)) kids.push(h('svg:circle', {cx: X(at), cy: Y(p.after(hours)), r: 5.5, fill: hollow ? 'var(--zg-card,#fff)' : col, stroke: hollow ? col : 'var(--zg-card,#fff)', 'stroke-width': 2}, h('svg:title', {}, `${PLAN_NAME[c.key]} · ${timeText(p.seconds)} · ${fmtNum(p.after(hours), 3)} keV`))); }; dot(c.best, true); dot(c.now, false); });
      if (ame > 0 && Math.log10(ame) >= y0 && Math.log10(ame) <= y1) kids.push(h('svg:line', {x1: L, x2: W - R, y1: Y(ame), y2: Y(ame), stroke: 'currentColor', opacity: 0.6, 'stroke-dasharray': '2 4', 'data-ame': ''}), word(L + 6, Y(ame) + (Math.abs(Y(ame) - Y(o.want)) < 18 && ame < o.want ? 15 : -6), `AME2026: ${fmtNum(ame, 3)} keV`, {stroke: 'var(--zg-card,#fff)', 'stroke-width': 4, 'paint-order': 'stroke'}));
      kids.push(...(byBeam ? [] : [h('svg:circle', {cx: L + 420, cy: 16, r: 5, fill: 'currentColor'}), word(L + 430, 20, t('pl_now'))]), h('svg:circle', {cx: L + 600, cy: 16, r: 5, fill: 'none', stroke: 'currentColor', 'stroke-width': 2}), word(L + 610, 20, t('pl_best')));
      kids.push(h('svg:line', {x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'currentColor'}), word((L + W - R) / 2, H - 8, t(byBeam ? 'pl_beamx' : 'pl_time'), {'text-anchor': 'middle'}), h('svg:text', {x: 14, y: (T + H - B) / 2, transform: `rotate(-90 14 ${(T + H - B) / 2})`, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, 'σ (keV)'));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-ion-svg pt-planplot', role: 'img', 'aria-label': t('pl_curve', {h: fmtNum(C.pl_hours, 3)}), xmlns: NSURI}, ...kids);
    }
    function planner(C, {inst, nu, life, lifeText, goal, near, dnu, Tpt, use}) {
      const o = {inst, nu, c: C.pl_c, blur: C.ps / C.pr, mass: C.result.targetMz * C.q * P.U_KEV, want: C.pl_want, rate: C.pl_rate, eff: C.pl_eff / 100, dead: C.pl_dead / 1000, most: C.pl_most, life, load: C.pl_load, share: C.pl_share / 100, refIons: C.pl_refn, syst: C.pl_syst * 1e-9, systMr: C.pl_systmr * 1e-9, floorMr: C.pl_floormr}, first = (inst.offset + inst.through) * 1e-6, floor = {mr: first, icr: 1e-3, pi: 1e-3};
      const at = {mr: inst.total * 1e-6, icr: Tpt, pi: Tpt}, R = {mr: x => P.mrResolvingAt(inst, Math.max(0, (x - first) * 1e6 / inst.lap)), icr: x => P.ptResolving(nu, x), pi: x => 2 * Math.PI * nu * x / (2.354820045 * o.blur)};
      const apart = (key, x) => near.filter(c => (key === 'mr' ? P.mrIon(P.mrInstrument({total: x * 1e6, lap: inst.lap, offset: inst.offset, outside: inst.through, width: inst.base, fromWidth: true, perLap: inst.perLap}), C.result.targetMz, c.mz, C.sep).separated : key === 'icr' ? c.resolving * C.sep <= R.icr(x) : x >= P.phaseTime(Math.abs(dnu(c)), o.blur, C.sep))).length;
      const plans = ['mr', 'icr', 'pi'].map(key => { const b = P.bestTime(key, o, Math.max(floor[key], 1e-6), Math.max(PLAN_TOP[key], 2 * floor[key])); let sec = b.seconds; if (key === 'mr') sec = first + Math.max(0, Math.round((sec - first) * 1e6 / inst.lap)) * inst.lap * 1e-6;
        const whole = x => apart(key, x) === near.length, p = {key, now: P.measurementPlan(key, at[key], o), best: P.measurementPlan(key, sec, o), edge: b.edge, sep: null}; // sep: the best time is too short for the drawn ions
        if (near.length && !whole(sec)) { let x = P.timeApart(whole, sec, Math.max(PLAN_TOP[key], 2 * sec)); if (key === 'mr' && Number.isFinite(x)) x = first + Math.ceil((x - first) * 1e6 / inst.lap - 1e-6) * inst.lap * 1e-6; p.sep = Number.isFinite(x) ? P.measurementPlan(key, x, o) : 'never'; }
        return p; });
      const row = AME.find(n => n.z === C.z && n.a === C.a), iso = C.state && (ISOMERS.get(C.z + ',' + C.a) || []).find(x => x[0] === C.state), ame = row ? Math.hypot(row.unc * P.U_KEV, iso && Number(iso[4]) > 0 ? Number(iso[4]) : 0) : 0;
      const rows = plans.flatMap(p => [['now', p.now], ['best', p.best], ...(p.sep ? [['sep', p.sep]] : [])].map(([kind, x]) => ({p, kind, x}))), word = {now: 'pl_now', best: 'pl_best', sep: 'pl_sepbest'}, low = (key, x) => P.lowestRate(key, x.seconds, o, C.pl_hours * 3600);
      const good = rows.filter(r => r.x.beam < Infinity && apart(r.p.key, r.x.seconds) === near.length).sort((a, b) => a.x.beam - b.x.beam)[0], share = (() => { // at the best time the share and the time depend on each other: a few rounds settle both
        if (good && good.kind !== 'best') return P.bestShare(good.x.detected, C.pl_refn);
        const key = good ? good.p.key : 'pi'; let f = o.share; for (let i = 0; i < 8; i++) { const x = {...o, share: f}, b = P.bestTime(key, x, Math.max(floor[key], 1e-6), Math.max(PLAN_TOP[key], 2 * floor[key])); f = P.bestShare(P.measurementPlan(key, b.seconds, x).detected, C.pl_refn); } return f; })();
      const list = C.pl_list.map(v => { const [who, how, sec, want, rate, beam] = String(v).split('|'); return {raw: v, who, how, sec: Number(sec), want: Number(want), rate: Number(rate), beam: Number(beam)}; }).filter(v => v.who && v.how && [v.sec, v.want, v.rate, v.beam].every(x => Number.isFinite(x) && x > 0)), total = list.reduce((a, v) => a + v.beam / 3600 + C.pl_setup, 0);
      const hours = C.pl_hours * 3600, set = (key, label, lo, hi) => h('label', {class: 'pt-field'}, label, h('input', {type: 'number', step: 'any', min: lo, max: hi, value: C[key], 'data-plan': key, onchange: ev => { const v = Number(ev.target.value); if (ev.target.value !== '' && Number.isFinite(v)) C[key] = Math.min(hi, Math.max(lo, v)); use(); }}));
      const cells = (p, x, best) => [timeText(x.seconds) + (best && p.edge ? ' *' : ''), Math.round(R[p.key](x.seconds)).toLocaleString(S.lang), life === undefined ? '—' : fmtNum(100 * x.left, 4), t('x_nsep', {n: apart(p.key, x.seconds), k: near.length}), fmtNum(x.detected, 3), Number.isFinite(x.ions) ? Math.ceil(x.ions - 1e-9).toLocaleString(S.lang) : '—', Number.isFinite(x.beam) ? timeText(x.beam) : t('pl_never'), Math.round(x.got(hours)).toLocaleString(S.lang), fmtNum(x.one, 3), fmtNum(x.stat(hours), 3), fmtNum(x.sys, 3), h('strong', {}, fmtNum(x.after(hours), 3)), ame > 0 ? fmtNum(ame / x.after(hours), 3) : '—', (r => (Number.isFinite(r) ? fmtNum(r, 3) : t('pl_never')))(low(p.key, x))];
      const box = (name, label, value, lo, hi, done) => h('input', {type: 'number', step: 'any', min: lo, max: hi, value: Number(value.toPrecision(5)), 'data-plan-cell': name, 'aria-label': label, style: {width: '6.5em'}, onchange: ev => { const v = Number(ev.target.value); if (ev.target.value !== '' && Number.isFinite(v) && v >= lo && v <= hi) done(v); else use(); }});
      // Cells of the rows "your setting" that can be typed: 0 measuring time (ms), 10 systematic uncertainty (keV).
      const cellBox = {0: (p, x) => [box(p.key + '-time', `${PLAN_NAME[p.key]}: ${t('pl_timems')}`, x.seconds * 1000, 1e-3, 1e7, v => use(p.key, v / 1000)), ' ms'],
        10: (p, x) => box(p.key + '-syst', `${PLAN_NAME[p.key]}: ${t('pl_sysc')}`, x.sys, 0, 1e6, v => { const ppb = Number(Math.min(1e6, v / o.mass * 1e9).toPrecision(4)); if (p.key === 'mr') { C.pl_systmr = ppb; C.pl_floormr = Math.min(C.pl_floormr, v); } else C.pl_syst = ppb; use(); })};
      const head = [t('pl_method'), '', t('pl_time'), 'R', t('pl_left'), t('pl_sep'), t('pl_sees'), t('pl_ions'), t('pl_beam'), t('pl_got', {h: fmtNum(C.pl_hours, 3)}), t('pl_one'), t('pl_stat'), t('pl_sysc'), t('pl_after', {h: fmtNum(C.pl_hours, 3)}), t('pl_gain'), t('pl_low', {w: fmtNum(o.want, 3), h: fmtNum(C.pl_hours, 3)}), ''], svg = planPlot(C, plans, o, floor, ame);
      const csv = [['method', 'setting', 'measuring_time_s', 'resolving_power', 'left_fraction', 'separated_drawn_ions', 'drawn_ions', 'detected_per_cycle', 'ions_needed', 'beam_time_s', 'ions_detected_in_beam_time', 'one_ion_keV', 'statistics_keV', 'systematic_keV', 'uncertainty_after_beam_keV', 'ame2026_uncertainty_keV', 'lowest_rate_per_s'], ...rows.filter(r => r.x !== 'never').map(({p, kind, x}) => [PLAN_NAME[p.key], {now: 'your setting', best: 'best time', sep: 'best time that separates all'}[kind], x.seconds, R[p.key](x.seconds), life === undefined ? '' : x.left, apart(p.key, x.seconds), near.length, x.detected, Number.isFinite(x.ions) ? Math.ceil(x.ions - 1e-9) : '', Number.isFinite(x.beam) ? x.beam : '', x.got(hours), x.one, Number.isFinite(x.stat(hours)) ? x.stat(hours) : '', x.sys, Number.isFinite(x.after(hours)) ? x.after(hours) : '', ame || '', Number.isFinite(low(p.key, x)) ? low(p.key, x) : ''])];
      const info = [`ion of interest ${goal}; half-life ${lifeText}`, `wanted ${o.want} keV; ${o.rate} ions/s; detected fraction ${o.eff}; dead time ${o.dead} s; at most ${o.most} ions per cycle; TOF-ICR c ${o.c}; PI-ICR sigma/r ${o.blur}; beam time ${C.pl_hours} h`, `${o.load} unwanted ions per ion; share of the cycles for the reference ${o.share}; ${o.refIons} reference ions detected per cycle; systematic uncertainty: Penning trap ${C.pl_syst} ppb; MR-TOF ${C.pl_systmr} ppb, at least ${C.pl_floormr} keV`];
      return h('details', {class: 'pt-fold pt-plan', 'data-planner': '', open: C.open_plan ? '' : null, ontoggle: ev => { C.open_plan = ev.target.open; }}, h('summary', {}, '🗓️ ' + t('pl_title')),
        h('div', {class: 'pt-fields'}, set('pl_want', t('pl_want'), 1e-6, 1e6), set('pl_rate', t('pl_rate'), 1e-6, 1e9), set('pl_eff', t('pl_eff'), 1e-4, 100), set('pl_dead', t('pl_dead'), 0, 1e6), set('pl_most', t('pl_most'), 1e-3, 1e6), set('pl_c', t('pl_c'), 0.05, 20), set('pl_hours', t('pl_hours'), 1e-3, 1e4)),
        h('div', {class: 'pt-fields', 'data-plan-systs': ''}, set('pl_systmr', t('pl_systmr'), 0, 1e6), set('pl_floormr', t('pl_floormr'), 0, 1e6), set('pl_syst', t('pl_syst'), 0, 1e6)),
        h('details', {class: 'pt-fold', 'data-plan-more': '', open: C.open_plmore ? '' : null, ontoggle: ev => { C.open_plmore = ev.target.open; }}, h('summary', {}, t('pl_more')),
          h('div', {class: 'pt-fields'}, set('pl_load', t('pl_load'), 0, 1e9), set('pl_share', t('pl_share'), 0, 95), set('pl_refn', t('pl_refn'), 1e-3, 1e6)),
          h('div', {class: 'pt-bar-row'}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-plan-share': '', onclick: () => { C.pl_share = Number((100 * Math.min(0.95, share)).toPrecision(3)); use(); }}, t('pl_bestshare', {x: fmtNum(100 * Math.min(0.95, share), 3)}))),
          C.pl_share > 0 ? null : h('p', {class: 'zg-small zg-muted'}, t('pl_noref'))),
        h('p', {}, h('strong', {}, t('pl_life', {ion: goal, x: life === Infinity ? t('pl_stable') : lifeText})), ame > 0 ? h('span', {'data-plan-ame': ''}, ' · ' + t('pl_ame', {x: fmtNum(ame, 3) + (row.extrapolated ? ' #' : '')})) : null, ' · ', h('span', {'data-plan-syst': ''}, t('pl_floor', {a: fmtNum(Math.max(o.systMr * o.mass, o.floorMr), 3), b: fmtNum(o.syst * o.mass, 3)}))),
        h('p', {class: 'zg-small', 'data-plan-how': ''}, t('pl_how', {r: fmtNum(o.rate, 3), e: fmtNum(C.pl_eff, 3)}), ' ', t('pl_edit')),
        h('p', {class: 'pt-tip', 'data-plan-tip': ''}, good ? ['✓ ', t('pl_tip', {m: PLAN_NAME[good.p.key], s: timeText(good.x.seconds), b: timeText(good.x.beam)})] : ['✗ ', t('pl_notip')]),
        h('div', {class: 'pt-data-scroll', tabindex: '0'}, h('table', {class: 'pt-table pt-data'}, h('thead', {}, h('tr', {}, head.map(x => h('th', {}, x)))), h('tbody', {}, rows.map(({p, kind, x}) => h('tr', {'data-plan-row': p.key + (kind === 'now' ? '' : '-' + kind)}, kind === 'now' ? h('th', {rowspan: p.sep ? 3 : 2, style: {borderInlineStart: `5px solid ${PLAN_COLOUR[p.key]}`}}, PLAN_NAME[p.key]) : null, h('td', {}, t(word[kind])),
          x === 'never' ? h('td', {colspan: 15}, t('pl_never')) : [...cells(p, x, kind === 'best').map((v, i) => h('td', {}, kind === 'now' && cellBox[i] ? cellBox[i](p, x) : v)), h('td', {}, h('div', {class: 'pt-plan-do'}, kind === 'now' ? null : h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-plan-use': p.key + (kind === 'sep' ? '-sep' : ''), 'aria-label': `${t('pl_use')}: ${PLAN_NAME[p.key]}`, onclick: () => use(p.key, x.seconds)}, t('pl_use')),
            Number.isFinite(x.beam) ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-plan-add': p.key + '-' + kind, 'aria-label': `${t('pl_add')}: ${PLAN_NAME[p.key]}, ${t(word[kind])}`, onclick: () => { C.pl_list = [...C.pl_list, [goal, PLAN_NAME[p.key], ...[x.seconds, o.want, o.rate, x.beam].map(v => Number(v.toPrecision(6)))].join('|')].slice(-100); use(); }}, t('pl_add')) : null))]))))),
        inst.perLap > 0 ? null : h('p', {class: 'zg-small pt-ideal'}, '⚠ ' + t('pl_ideal')), plans.some(p => p.edge) ? h('p', {class: 'zg-small zg-muted'}, '* ' + t('pl_edge')) : null, h('label', {class: 'pt-field', style: {maxWidth: '18rem', marginTop: '.8rem'}}, t('pl_view'), h('select', {'data-plan-view': '', onchange: ev => { C.pl_view = ev.target.value; use(); }}, [['time', 'pl_time'], ['beam', 'pl_beamx']].map(([v, k]) => h('option', {value: v, selected: C.pl_view === v ? '' : null}, t(k))))), C.pl_view === 'beam' ? null : h('h4', {}, t('pl_curve', {h: fmtNum(C.pl_hours, 3)})), h('div', {class: 'pt-peaks'}, svg),
        h('div', {class: 'pt-bar-row'}, chartButtons(svg, `measurement-plan-${C.a}${m.byZ[C.z].sym}`), dlBtn('CSV', 'CSV', () => csvDownload(csv, `measurement-plan-${C.a}${m.byZ[C.z].sym}-${C.q}plus`, info))), h('p', {class: 'zg-small zg-muted'}, t('pl_note')), h('p', {class: 'zg-small zg-muted'}, t('pl_sysnote')),
        h('h4', {}, t('pl_list')), list.length ? h('div', {'data-plan-list': ''}, h('div', {class: 'pt-data-scroll', tabindex: '0'}, h('table', {class: 'pt-table pt-data'}, h('thead', {}, h('tr', {}, [t('c_ion'), t('pl_method'), t('pl_time'), t('pl_want'), t('pl_rate'), t('pl_beam'), ''].map(x => h('th', {}, x)))),
          h('tbody', {}, list.map(v => h('tr', {}, h('th', {}, v.who), [v.how, timeText(v.sec), fmtNum(v.want, 3), fmtNum(v.rate, 3), timeText(v.beam)].map(x => h('td', {}, x)), h('td', {}, h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'aria-label': `${t('pl_remove')}: ${v.who}`, onclick: () => { const j = C.pl_list.indexOf(v.raw); C.pl_list = C.pl_list.filter((_, k) => k !== j); use(); }}, t('pl_remove')))))))),
          h('div', {class: 'pt-fields'}, set('pl_setup', t('pl_setup'), 0, 1e3)), h('p', {}, h('strong', {'data-plan-total': ''}, t('pl_total', {h: fmtNum(total, 4), n: fmtNum(Math.ceil(total / 8 - 1e-9), 4)}))),
          h('div', {class: 'pt-bar-row'}, dlBtn('CSV', 'CSV', () => csvDownload([['ion', 'method', 'measuring_time_s', 'wanted_keV', 'ions_per_s', 'beam_time_h', 'setup_h'], ...list.map(v => [v.who, v.how, v.sec, v.want, v.rate, v.beam / 3600, C.pl_setup])], 'beam-time-list', [`total ${total} h`])), h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-plan-clear': '', onclick: () => { C.pl_list = []; use(); }}, t('pl_clear')))) : h('p', {class: 'zg-small zg-muted'}, t('pl_empty')));
    }
    function lapPlot(inst, C, c, k) {
      const x = c.mr, last = Number.isFinite(x.minLaps) && x.minLaps < 20 * Math.max(50, inst.laps) ? x.minLaps : 0, N = Math.ceil(1.25 * Math.max(50, inst.laps, last)), W = 900, H = 280, L = 84, R = 16, T = 26, B = 46;
      const s = Math.abs(Math.sqrt(c.mz / C.result.targetMz) - 1), width = n => Math.hypot(inst.base, n * inst.perLap), dT = n => s * (inst.through + n * inst.lap), power = C.curve === 'R';
      const lines = power ? [{f: n => P.mrResolvingAt(inst, n), col: '#7d3c98', name: t('x_r_l')}, {f: () => c.resolving * k, col: '#c0392b', dash: '6 4', name: `${ionText(c)}: ${t('x_need')}`}] : [{f: dT, col: '#c0392b', name: `ΔT ${ionText(c)}`}, {f: n => k * width(n), col: '#2457a5', dash: '6 4', name: k === 1 ? 'FWHM' : `${k} × FWHM`}];
      const xs = Array.from({length: 241}, (_, i) => N * i / 240), all = lines.flatMap(l => xs.map(l.f)).filter(v => Number.isFinite(v) && v > 0), tr = v => (C.log ? Math.log10(Math.max(v, 1e-12)) : v);
      let lo = C.log ? Math.floor(tr(Math.min(...all))) : 0, hi = C.log ? Math.ceil(tr(Math.max(...all))) : 1.08 * Math.max(...all); if (hi <= lo) hi = lo + 1;
      const X = n => L + n / N * (W - L - R), Y = v => H - B - (Math.max(lo, Math.min(hi, tr(v))) - lo) / (hi - lo) * (H - B - T), kids = [h('svg:rect', {x: 0, y: 0, width: W, height: H, fill: 'var(--zg-card,#fff)'})];
      for (const v of C.log ? Array.from({length: hi - lo + 1}, (_, i) => lo + i) : niceTicksLin(lo, hi).filter(v => v <= hi)) { const y = Y(C.log ? 10 ** v : v); kids.push(h('svg:line', {x1: L, x2: W - R, y1: y, y2: y, stroke: 'currentColor', opacity: 0.12}), h('svg:text', {x: L - 8, y: y + 4, 'text-anchor': 'end', 'font-size': 12, fill: 'currentColor'}, C.log ? '10' + (v < 0 ? '⁻' : '') + supNum(Math.abs(v)) : fmtNum(v, 4))); }
      for (const v of niceTicksLin(0, N).filter(v => v <= N)) kids.push(h('svg:text', {x: X(v), y: H - B + 17, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, fmtNum(v, 5)));
      lines.forEach((l, i) => { const pts = xs.filter(n => Number.isFinite(l.f(n))); if (pts.length) kids.push(h('svg:path', {d: pts.map((n, j) => (j ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(l.f(n)).toFixed(1)).join(''), fill: 'none', stroke: l.col, 'stroke-width': 2, 'stroke-dasharray': l.dash || ''}));
        kids.push(h('svg:line', {x1: L + 6 + i * 300, x2: L + 34 + i * 300, y1: 12, y2: 12, stroke: l.col, 'stroke-width': 3, 'stroke-dasharray': l.dash || ''}), h('svg:text', {x: L + 40 + i * 300, y: 16, 'font-size': 13, fill: 'currentColor'}, l.name)); });
      kids.push(h('svg:line', {x1: X(inst.laps), x2: X(inst.laps), y1: T, y2: H - B, stroke: '#d35400', 'stroke-dasharray': '2 3'}), h('svg:circle', {cx: X(inst.laps), cy: Y(lines[0].f(inst.laps)), r: 5.5, fill: '#d35400', stroke: 'var(--zg-card,#fff)', 'stroke-width': 2}),
        h('svg:line', {x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: 'currentColor'}), h('svg:text', {x: (L + W - R) / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor'}, t('x_laps')),
        h('svg:text', {x: 14, y: (T + H - B) / 2, transform: `rotate(-90 14 ${(T + H - B) / 2})`, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor'}, power ? 'R' : 'µs'));
      return h('svg:svg', {viewBox: `0 0 ${W} ${H}`, class: 'pt-ion-svg pt-lapplot', role: 'img', 'aria-label': t('x_curve'), xmlns: NSURI}, ...kids);
    }
    tabs.contam = () => {
      const host = h('div', {class: 'pt-contam'}), C = S.cont, form = h('div'), gear = h('div'), out = h('div');
      const num = (label, key, attrs = {}) => h('label', {class: 'pt-field'}, label, h('input', {type: 'number', value: C[key], ...attrs, onchange: ev => { const v = Number(ev.target.value), lo = attrs.min === undefined ? -Infinity : Number(attrs.min), hi = attrs.max === undefined ? Infinity : Number(attrs.max); if (ev.target.value !== '' && Number.isFinite(v)) C[key] = Math.min(hi, Math.max(lo, v)); ev.target.value = C[key]; if (C.result) draw(); }}));
      const clampCount = v => Math.max(0, Math.min(12, Math.round(Number(v) || 0)));
      const findElement = text => { const q = String(text).trim().toLowerCase(); return q ? m.elements.find(x => x.sym.toLowerCase() === q) || m.elements.find(x => Object.values(x.names).some(n => n.toLowerCase() === q) || String(x.z) === q) : undefined; };
      function addRow() { // any element, typed by symbol, name (any of the six languages) or Z, with its largest count
        const msg = h('span', {class: 'zg-small pt-bad', role: 'alert'});
        const who = h('input', {type: 'text', list: listId, autocomplete: 'off', placeholder: `Ta, ${name(m.bySym.Ta)}, 73`, 'aria-label': t('c_add')}), n = h('input', {type: 'number', min: 1, max: 12, step: 1, value: 1, 'aria-label': t('c_count')});
        const add = () => {
          const x = findElement(who.value);
          if (!x) { msg.textContent = t('c_unknown'); return; }
          if (!(x.iso || []).length) { msg.textContent = t('c_noiso', {el: x.sym}); return; }
          C.els[x.sym] = clampCount(n.value) || 1; C.atoms = Math.max(C.atoms, Math.min(10, C.els[x.sym])); drawForm();
        };
        for (const el of [who, n]) el.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); add(); } });
        return h('div', {class: 'pt-bar-row pt-add'}, h('label', {class: 'pt-field'}, t('c_add'), who), h('label', {class: 'pt-field'}, t('c_count'), n),
          h('button', {type: 'button', class: 'zg-btn', onclick: add}, t('c_addbtn')), h('datalist', {id: listId}, m.elements.filter(x => (x.iso || []).length).map(x => h('option', {value: x.sym}, name(x)))), msg);
      }
      const massesOf = z => AME.filter(n => n.z === z);
      const stableA = z => { const e = m.byZ[z], masses = massesOf(z), iso = (e && e.iso) || []; if (iso.length) return iso.reduce((x, y) => (y.pct > x.pct ? y : x)).a; return masses.length ? masses.reduce((b, n) => (n.mass - n.a < b.mass - b.a ? n : b)).a : 0; };
      const attached = () => P.parseFormula(m, C.attach);
      const maxCharge = () => C.z + (attached() || []).reduce((t, p) => t + m.bySym[p.sym].z * p.n, 0);
      const resetState = () => { C.state = ''; C.exc = 0; };
      function setNucleus(z, a) { if (z !== C.z || a !== C.a) resetState(); C.z = z; C.a = a; C.q = Math.max(1, Math.min(C.q, maxCharge())); C.result = null; fill(out); }
      const targetText = () => `${C.a}${m.byZ[C.z].sym}${C.state}`;
      function targetBlock() {
        const msg = h('span', {class: 'zg-small pt-bad', role: 'alert'}), pick = h('div', {class: 'pt-bar-row'}), rest = h('div', {class: 'pt-bar-row'}), live = h('p', {class: 'zg-small pt-live', 'aria-live': 'polite'});
        if (!massesOf(C.z).some(n => n.a === C.a)) C.a = stableA(C.z);
        C.q = Math.max(1, Math.min(C.q, maxCharge()));
        function readout() {
          const extra = attached(); if (extra !== null) try { sync(); } catch (_) { /* the message below explains an impossible ion */ }
          if (extra === null) { fill(live, h('span', {class: 'pt-bad'}, t('c_attach_bad'))); return; }
          try {
            const ion = P.targetIon(AME, {z: C.z, a: C.a, q: C.q, excitationKeV: C.exc, attached: extra}, ION), nu = P.cyclotronHz(ion.mz, C.b);
            const label = supNum(C.a) + (C.exc > 0 ? 'ᵐ' : '') + m.byZ[C.z].sym + ion.parts.map(([sp, n]) => supNum(sp.a) + sp.sym + (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('') + chg(C.q);
            fill(live, h('strong', {}, `${t('c_now')}: ${label}`), ` · ${t('c_mass')} ${ion.mass.toFixed(7)} u${ion.extrapolated ? ' #' : ''} · m/q ${ion.mz.toFixed(7)} u · ν(${C.b} T) ${nu >= 1e6 ? fmtNum(nu / 1e6, 7) + ' MHz' : fmtNum(nu / 1e3, 6) + ' kHz'}`);
          } catch (err) { fill(live, h('span', {class: 'pt-bad'}, err.message)); }
        }
        function details() { // A, charge, state and excitation energy follow the chosen nucleus
          const masses = massesOf(C.z), iso = ISOMERS.get(C.z + ',' + C.a) || [], e = m.byZ[C.z];
          const stateValue = C.state || (C.exc > 0 ? 'custom' : '');
          fill(rest, select(t('c_a'), C.a, masses.map(n => [n.a, `${n.a}${e.sym}${n.extrapolated ? ' #' : ''}`]), v => { setNucleus(C.z, Number(v)); if (who) who.value = C.text = targetText(); details(); }),
            h('label', {class: 'pt-field'}, t('c_q'), h('input', {type: 'number', min: 1, max: maxCharge(), step: 1, value: C.q, onchange: ev => { C.q = Math.max(1, Math.min(maxCharge(), Math.round(Number(ev.target.value) || 1))); ev.target.value = C.q; C.result = null; fill(out); readout(); }})),
            select(t('c_state'), stateValue, [['', t('c_ground')], ...iso.map(x => [x[0], `${x[0]} · ${x[1]} keV · ${x[2] || '?'}${x[5] ? ' #' : ''}`]), ['custom', t('c_custom')]], v => {
              const hit = iso.find(x => x[0] === v); C.state = hit ? v : ''; if (v !== 'custom') C.exc = hit ? hit[1] : 0; C.result = null; fill(out); if (who) who.value = C.text = targetText(); details(); }),
            h('label', {class: 'pt-field'}, t('c_exc'), h('input', {type: 'number', min: 0, step: 'any', value: C.exc, onchange: ev => { const v = Number(ev.target.value); C.exc = Number.isFinite(v) && v > 0 ? v : 0; C.state = ''; C.result = null; fill(out); details(); }})),
            h('label', {class: 'pt-field'}, t('c_attach'), h('input', {type: 'text', value: C.attach, placeholder: 'F, OH, F2 …', autocomplete: 'off', onchange: ev => { C.attach = ev.target.value.trim(); C.q = Math.max(1, Math.min(C.q, maxCharge())); C.result = null; fill(out); details(); }})));
          readout();
        }
        let who = null;
        if (C.typed) {
          if (!C.text) C.text = targetText();
          const apply = () => {
            C.text = who.value; const p = P.parseNuclide(m, who.value);
            if (!p) { msg.textContent = who.value.trim() ? t('c_nucleus_bad') : ''; return; }
            const z = p.element.z, a = p.a === null ? stableA(z) : p.a;
            if (!massesOf(z).some(n => n.a === a)) { msg.textContent = t('c_nucleus_noa', {el: p.element.sym, a}); return; }
            msg.textContent = ''; setNucleus(z, a);
            if (p.q !== null) C.q = Math.max(1, Math.min(maxCharge(), p.q));
            if (p.state) { const hit = (ISOMERS.get(z + ',' + a) || []).find(x => x[0] === p.state); if (hit) { C.state = hit[0]; C.exc = hit[1]; } else { resetState(); msg.textContent = t('c_nucleus_nostate', {s: p.state}); } }
            else if (C.state) resetState();
            details();
          };
          who = h('input', {type: 'text', value: C.text, autocomplete: 'off', spellcheck: 'false', placeholder: t('c_nucleus_hint'), class: 'pt-nucleus', oninput: apply, onkeydown: ev => { if (ev.key === 'Enter') { ev.preventDefault(); apply(); run(); } }});
          fill(pick, h('label', {class: 'pt-field'}, `${t('c_nucleus')} (${t('c_nucleus_hint')})`, who), msg);
        } else {
          fill(pick, select(t('c_target'), C.z, m.elements.filter(x => AME.some(n => n.z === x.z)).map(x => [x.z, `${x.z} · ${x.sym} · ${name(x)}`]), v => { setNucleus(Number(v), stableA(Number(v))); details(); }));
        }
        details();
        return h('fieldset', {class: 'pt-els pt-target'}, h('legend', {}, t('c_now')),
          check(t('c_typed'), C.typed, v => { C.typed = v; C.text = ''; drawForm(); }), pick, rest, live);
      }
      // Every group of contaminants can be switched on and off by itself; the result follows at once.
      function sourceBlock() {
        const bad = h('span', {class: 'zg-small pt-bad', role: 'alert'}), box = (key, k) => { const el = check(t(key), C[k], v => { C[k] = v; run(); }); (el.matches('input') ? el : el.querySelector('input')).dataset.source = k; return el; };
        const typed = h('input', {type: 'text', class: 'pt-nucleus pt-hand', value: C.extra, autocomplete: 'off', spellcheck: 'false', placeholder: t('i_hint'), 'data-source': 'extra', onchange: ev => { C.extra = ev.target.value.trim(); warn(); run(); }});
        const warn = () => { const no = handIons().filter(x => !x.ion).map(x => x.text); bad.textContent = no.length ? t('i_bad', {x: no.join(', ')}) : ''; };
        const block = h('fieldset', {class: 'pt-els pt-sources'}, h('legend', {}, '🔎 ' + t('i_title')), h('div', {class: 'pt-bar-row'}, box('i_isobar', 'isob'), box('i_isomer', 'isom'), box('i_mol', 'mol'), box('c_lib', 'lib')),
          h('div', {class: 'pt-bar-row'}, h('label', {class: 'pt-field'}, t('i_life'), h('input', {type: 'number', min: 0, step: 'any', value: C.life, 'data-source': 'life', onchange: ev => { const v = Number(ev.target.value); if (ev.target.value !== '' && v >= 0 && Number.isFinite(v)) C.life = v; ev.target.value = C.life; run(); }})), h('label', {class: 'pt-field'}, t('i_hand'), typed), bad), h('p', {class: 'zg-small zg-muted'}, t('i_note')));
        warn(); return block;
      }
      const handIons = () => C.extra.split(/[,;、，；]/).map(x => x.trim()).filter(Boolean).slice(0, 40).map(text => ({text, ion: P.parseIon(m, AME, text)}));
      function usePreset(k) {
        const [els, atoms] = PRESETS[k];
        if (C.combine) { for (const [sym, n] of Object.entries(els)) C.els[sym] = Math.max(C.els[sym] || 0, n); C.atoms = Math.max(C.atoms, atoms); }
        else { C.els = {...els}; C.atoms = atoms; }
        drawForm();
      }
      // Inside a trap tool the long lists are folded, so that the simulation follows soon after the ion of interest.
      const folded = (key, title, ...kids) => (embed ? h('details', {class: 'pt-fold', open: C['open_' + key] ? '' : null, 'data-fold': key, ontoggle: ev => { C['open_' + key] = ev.target.open; }}, h('summary', {}, title), ...kids) : kids);
      function drawForm() {
        fill(form, targetBlock(), sourceBlock(), folded('els', '🧪 ' + t('c_elements'),
          h('fieldset', {class: 'pt-els'}, embed ? null : h('legend', {}, t('c_elements')),
            h('div', {class: 'pt-bond-chips'}, h('span', {class: 'zg-small zg-muted'}, t('c_presets') + ':'), Object.keys(PRESETS).map(k => h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => usePreset(k)}, t(k))),
              h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { C.els = {}; drawForm(); }}, t('c_clear')), check(t('c_combine'), C.combine, v => { C.combine = v; })),
            h('div', {class: 'pt-els-grid'}, [...ELEM_CHOICES, ...Object.keys(C.els).filter(x => !ELEM_CHOICES.includes(x))].map(sym => h('label', {class: 'pt-el', title: name(m.bySym[sym])}, sym, h('input', {type: 'number', min: 0, max: 12, step: 1, value: C.els[sym] || 0, 'aria-label': sym, onchange: ev => { C.els[sym] = clampCount(ev.target.value); ev.target.value = C.els[sym]; }}),
              ELEM_CHOICES.includes(sym) ? null : h('button', {type: 'button', class: 'zg-btn zg-btn-ghost pt-el-x', 'aria-label': t('c_remove') + ' ' + sym, onclick: ev => { ev.preventDefault(); delete C.els[sym]; drawForm(); }}, '×')))), addRow()),
          h('div', {class: 'pt-bar-row'}, num(t('c_atoms'), 'atoms', {min: 0, max: 10, step: 1}), check(t('c_minor'), C.minor, v => { C.minor = v; }),
            select(t('c_core'), C.core, [['none', t('c_core_none')], ['natural', t('c_core_nat')], ['all', t('c_core_all')]], v => { C.core = v; }), num(t('c_qmax'), 'qmax', {min: 1, max: 5, step: 1}), num(t('c_ppm'), 'ppm', {min: 1, max: 20000, step: 'any'}))),
          h('button', {type: 'button', class: 'zg-btn pt-run', onclick: run}, t('c_run')));
        drawSettings();
      }
      function run() {
        fill(out, h('p', {role: 'status'}, t('c_busy')));
        setTimeout(() => {
          try {
            const species = P.ligandSpecies(m, AME, Object.entries(C.mol ? C.els : {}).map(([sym, max]) => ({sym, max})), C.minor);
            const natural = new Set(m.elements.flatMap(x => (x.iso || []).map(i => x.sym + i.a)));
            C.result = P.contaminants({nuclides: AME, species, maxAtoms: C.atoms, core: C.core, natural, target: {z: C.z, a: C.a, q: C.q, excitationKeV: C.exc, excitationUnc: ((ISOMERS.get(C.z + ',' + C.a) || []).find(x => x[0] === C.state) || [])[4] || 0, attached: attached() || []}, qMax: C.qmax, ppm: C.ppm, ionization: ION, limit: 200, library: C.lib ? P.libraryIons(m, AME) : null, life: LIFE, minLife: C.life / 1000, isobars: C.isob, states: C.isom ? STATES : null, extra: handIons().map(x => x.ion).filter(Boolean),
              isomers: C.isom ? [{state: 'g', keV: 0, life: LIFE.get(C.z + ',' + C.a)}, ...(ISOMERS.get(C.z + ',' + C.a) || []).map(x => ({state: x[0], keV: x[1], life: P.lifeSeconds(x[2]), dE: x[4] || 0}))] : []});
          C.all = false;
            draw();
          } catch (err) { fill(out, h('p', {role: 'alert'}, err.message)); }
        }, 20);
      }
      const MAX_TOF = 1e7, tidy = v => Number(v.toPrecision(10));
      const instrument = () => { const i = P.mrInstrument({total: C.tof, lap: C.lap, offset: C.t0, outside: C.out ?? null, width: C.width, resolving: C.rmr, fromWidth: C.mrCalc, perLap: C.grow * 1e-6}); C.tof = tidy(i.total); return i; };
      const targetNu = () => P.cyclotronHz(C.result ? C.result.targetMz : P.targetIon(AME, {z: C.z, a: C.a, q: C.q, excitationKeV: C.exc, attached: attached() || []}, ION).mz, C.b);
      const penningR = nu => (C.ptCalc ? P.ptResolving(nu, C.t / 1000) : C.rpt);
            let sync = () => {}, queued = 0;
      const redraw = () => { sync(); if (C.result) { cancelAnimationFrame(queued); queued = requestAnimationFrame(draw); } };
      function setLaps(n) { const i = instrument(); C.tof = tidy(Math.min(MAX_TOF, i.offset + i.through + Math.max(0, Math.round(n)) * i.lap)); }
      function drawSettings() { // two cards; the inputs stay in place while values change, so that the slider can be dragged
        const low = text => String(text).split(/(t_d)/).map(x => (x === 't_d' ? ['t', h('sub', {}, 'd')] : x)), field = (label, input) => h('label', {class: 'pt-field'}, low(label), input), box = {};
        const entry = (key, lo, hi, after) => box[key] = h('input', {type: 'number', step: 'any', min: lo, max: hi, 'data-set': key, onchange: ev => { const v = Number(ev.target.value); if (ev.target.value !== '' && Number.isFinite(v)) { C[key] = Math.min(hi, Math.max(lo, v)); if (after) after(); } redraw(); }});
        const laps = h('input', {type: 'number', min: 0, step: 1, 'data-set': 'laps', onchange: ev => { if (ev.target.value !== '') setLaps(Number(ev.target.value)); redraw(); }}), slide = h('input', {type: 'range', min: 0, max: 1000, step: 1, 'aria-label': t('x_laps'), class: 'pt-slide', oninput: ev => { setLaps(Number(ev.target.value)); sliding = true; redraw(); sliding = false; }});
        let sliding = false; const mrNote = h('p', {class: 'zg-small pt-live'}), ptNote = h('p', {class: 'zg-small pt-live'});
        const mrBox = check(t('x_calc'), C.mrCalc, v => { C.mrCalc = v; redraw(); }), tick = mrBox.matches('input') ? mrBox : mrBox.querySelector('input'), ptBox = check(t('x_ptcalc'), C.ptCalc, v => { C.ptCalc = v; redraw(); });
        const keepOffset = () => { C.t0 = Math.min(C.t0, C.tof * 0.99); };
        // A typed width or width per lap describes the bunch, so R has to follow from it; the width that is not typed is kept.
        const inNs = h('input', {type: 'number', step: 'any', min: 0.001, max: 500000, 'data-set': 'width', onchange: ev => { const v = Number(ev.target.value); if (ev.target.value !== '' && v > 0 && Number.isFinite(v)) { C.width = tidy(Math.min(500, Math.max(1e-6, v / 1000))); fromWidth('width'); } redraw(); }}); // stored in µs, shown in ns
        const fromWidth = key => { if (C.mrCalc) return; const was = C[key]; C[key] = 0; const i = P.mrInstrument({total: C.tof, lap: C.lap, offset: C.t0, outside: C.out ?? null, resolving: C.rmr}); if (key === 'grow') C.width = tidy(Math.max(1e-6, Math.min(500, i.base))); else C.grow = 0; C[key] = was; C.mrCalc = true; tick.checked = true; };
        const outside = h('input', {type: 'number', step: 'any', min: 0.001, max: 1e6, 'data-set': 'out', onchange: ev => { const v = Number(ev.target.value); if (ev.target.value === '') C.out = null; else if (v > 0 && Number.isFinite(v)) { const n = instrument().laps; C.out = Math.min(1e6, v); C.tof = tidy(Math.min(MAX_TOF, C.t0 + C.out + n * C.lap)); } redraw(); }});
        fill(gear, h('fieldset', {class: 'pt-els pt-gear'}, embed ? null : h('legend', {}, '⚙ ' + t('x_set')), h('div', {class: 'pt-gears'},
          h('section', {class: 'pt-gearbox', style: {'--el': '#7d3c98'}}, h('h4', {}, 'MR-TOF'), mrBox, h('h5', {}, '① ' + t('x_time')), h('div', {class: 'pt-fields'}, field(t('x_lap'), entry('lap', 0.1, 10000)), field(t('x_laps_n'), laps), field(t('x_out'), outside), field(t('x_t0'), entry('t0', 0, 1e6, keepOffset)), field(t('x_tof'), entry('tof', 1, MAX_TOF, keepOffset))),
            h('h5', {}, '② ' + t('x_wid')), h('div', {class: 'pt-fields'}, field(t('x_width'), inNs), field(t('x_grow'), entry('grow', 0, 1e6, () => fromWidth('grow'))), field(t('c_rmr'), entry('rmr', 100, 1e8))), slide, mrNote, h('p', {class: 'zg-small zg-muted'}, t('x_tip'))),
          h('section', {class: 'pt-gearbox', style: {'--el': '#117a65'}}, h('h4', {}, t('x_ptn')), ptBox, h('div', {class: 'pt-fields'}, field(t('x_rpt'), entry('rpt', 100, 1e10)), field(t('c_b'), entry('b', 0.1, 30)), field(t('c_t'), entry('t', 0.1, 1e6))), ptNote,
            h('div', {class: 'pt-bar-row'}, select(t('x_sep'), C.sep, [1, 1.5, 2, 3].map(n => [n, `${P.formatNumber(n, S.lang, 2)} FWHM`]), v => { C.sep = Number(v); redraw(); }), h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { Object.assign(C, CONT_SET); drawSettings(); redraw(); }}, '↺ ' + t('x_reset')))))));
        sync = () => {
          const i = instrument(), nu = targetNu(), R = penningR(nu), put = (el, v, locked) => { if (el !== document.activeElement || el.type === 'range' || locked) el.value = tidy(v); else if (Number(el.value) !== tidy(v)) el.value = tidy(v); el.readOnly = !!locked; el.classList.toggle('pt-derived', !!locked); };
          put(box.rmr, C.mrCalc ? Math.round(i.resolving) : C.rmr, C.mrCalc); put(box.tof, C.tof); put(inNs, Number((i.base * 1000).toPrecision(8))); put(box.lap, C.lap); put(box.t0, C.t0); put(box.grow, C.mrCalc ? C.grow : 0); if (C.out == null) { outside.value = ''; outside.placeholder = fmtNum(i.through, 6); } else put(outside, C.out); put(laps, i.laps);
          if (!sliding) slide.max = Math.max(1000, 2 * i.laps); slide.value = i.laps;
          put(box.rpt, C.ptCalc ? Math.round(R) : C.rpt, C.ptCalc); put(box.b, C.b); put(box.t, C.ptCalc ? C.t : Number((P.ptTime(nu, R) * 1000).toPrecision(5)), !C.ptCalc);
          const line = (name, text) => h('span', {class: 'pt-eq'}, h('b', {}, name), low(text));
          fill(mrNote, line('t', ` = t_d + t₀ + N·T = ${fmtNum(i.offset, 6)} + ${fmtNum(i.through, 6)} + ${i.laps} × ${fmtNum(i.lap, 7)} = ${fmtNum(i.total, 9)} µs`),
            line('Δt', ` = √(Δt₀² + (N·δt)²) = √(${fmtNum(i.base * 1000, 5)}² + ${fmtNum(i.laps * i.perLap * 1000, 5)}²) = ${fmtNum(i.fwhm * 1000, 5)} ns`),
            line('R', ` = (t₀ + N·T) / (2·Δt) = ${Math.round(i.resolving).toLocaleString(S.lang)}`), Number.isFinite(i.limit) ? line(t('x_limit'), `: R = T / (2·δt) = ${Math.round(i.limit).toLocaleString(S.lang)}`) : null);
          fill(ptNote, h('strong', {}, `R = ν·T / 0.8 = ${Math.round(R).toLocaleString(S.lang)}`), ` · ν = ${nu >= 1e6 ? fmtNum(nu / 1e6, 7) + ' MHz' : fmtNum(nu / 1e3, 6) + ' kHz'} · FWHM ${fmtNum(nu / R, 3)} Hz`);
        };
        sync();
      }
      const isotopes = parts => parts.map(([sp, n]) => sp.a + sp.sym + (n > 1 ? n : '')).join('');
      function sender() { // only inside a trap tool, and only for ground states: the target of that tool receives the same ions
        const chosen = () => { const near = C.result.list.filter(c => !c.state).sort((a, b) => Math.abs(a.ppm) - Math.abs(b.ppm)), pick = near.find(c => ionText(c) === C.pick); return [...new Set([pick, ...near].filter(Boolean))].slice(0, 2).map(c => ({text: (c.core ? c.core.a + c.core.sym : '') + isotopes(c.parts), q: c.q, w: Math.min(1000, 50 * ratioOf(C, c))})); };
        return embed && !C.exc && embed.send?.(null) ? h('button', {type: 'button', class: 'zg-btn', 'data-send': '', onclick: () => { const own = P.targetIon(AME, {z: C.z, a: C.a, q: C.q, attached: attached() || []}, ION), i = instrument(), nu = targetNu();
          embed.send({ions: [{text: C.a + m.byZ[C.z].sym + isotopes(own.parts), q: C.q, w: 50}, ...chosen()], scale: Math.sqrt(own.mz / 100), mr: {laps: i.laps, lap: i.lap, through: i.through, offset: i.offset, widthNs: i.base * 1000, broadeningPs: i.perLap * 1e6}, B: C.b, ms: (C.ptCalc ? C.t / 1000 : P.ptTime(nu, C.rpt)) * 1000, radius: C.pr, spot: C.ps}); }}, '🚀 ' + t('s_send')) : null;
      }
      function draw() {
        const res = C.result; C.redraw = draw; if (!res) { fill(out); return; }
        sync(); const old = out.querySelector('.pt-contam-table'), scroll = old ? [old.scrollTop, old.scrollLeft] : null;
        const stateOf0 = st => (ISOMERS.get(C.z + ',' + C.a) || []).find(x => x[0] === st), nu = P.cyclotronHz(res.targetMz, C.b), rPt = penningR(nu), inst = instrument(), k = C.sep; for (const c of res.list) c.mr = P.mrIon(inst, res.targetMz, c.mz, k);
        const mrOk = c => c.mr.separated, ptOk = c => c.resolving * k <= rPt, dnu = c => P.cyclotronHz(c.mz, C.b) - nu, ptMs = c => P.ptTime(nu, c.resolving * k) * 1000, phaseOf = c => { const d = dnu(c) * (C.ptCalc ? C.t / 1000 : P.ptTime(nu, C.rpt)) * 360; return ((d + 180) % 360 + 360) % 360 - 180; }, piMs = c => P.phaseTime(Math.abs(dnu(c)), C.ps / C.pr, k) * 1000, flag = (ok, near) => (near ? h('span', {class: 'pt-maybe'}, '≈ ' + t('c_maybe')) : h('span', {class: ok ? 'pt-ok' : 'pt-bad'}, ok ? '✓ ' + t('c_yes') : '✗ ' + t('c_no')));
        // The masses themselves are uncertain: a verdict is open when one standard deviation can turn it round.
        const mrOpen = c => Math.abs(c.mr.separation - k) < c.sigma * inst.resolving, ptOpen = c => Math.abs(rPt / c.resolving - k) < c.sigma * rPt, keVof = c => c.sigma * res.targetMz * C.q * P.U_KEV, Tpt = C.ptCalc ? C.t / 1000 : P.ptTime(nu, C.rpt), ownLife = C.state ? P.lifeSeconds((stateOf0(C.state) || [])[2]) : LIFE.get(C.z + ',' + C.a), left = (sec, life) => (life === undefined ? '—' : fmtNum(100 * P.survival(sec, life), 4));
        const what = c => { const x = c.molecule; if (!x) return ''; const nm = y => `${formulaText(y.formula)} ${P.compoundName(y, S.lang)}`; return [x.is ? nm(x.is) : null, x.of.length ? `${t('c_frag')} ${x.of.slice(0, 2).map(nm).join(', ')}` : null].filter(Boolean).join('; '); };
        const stateOf = (z, a, st) => (ISOMERS.get(z + ',' + a) || []).find(x => x[0] === st), lifeText = c => (c.state && c.state !== 'g' ? (stateOf(c.core.z, c.core.a, c.state) || [])[2] : c.core && LIFE_TEXT.get(c.core.z + ',' + c.core.a)) || '', lifeOwn = () => (C.state ? (stateOf(C.z, C.a, C.state) || [])[2] : LIFE_TEXT.get(C.z + ',' + C.a)) || '—';
        const signed = (v, d) => (v > 0 ? '+' : '') + fmtNum(v, d), whole = v => (Number.isFinite(v) ? v.toLocaleString(S.lang) : '∞');
        // [group, heading, cell, CSV heading, CSV value, cell of the ion of interest]
        const ref = {tof: C.tof, width: inst.fwhm, resolving: inst.resolving, lap: inst.lap, laps: inst.laps}, COLS = [
          ['', t('r_ratio'), c => h('input', {type: 'number', class: 'pt-ratio', min: 0, max: 1e6, step: 'any', value: ratioOf(C, c), 'data-ratio': ionText(c), 'aria-label': `${t('r_ratio')}: ${ionText(c)}`, onchange: ev => { const v = Number(ev.target.value), name = ionText(c); if (ev.target.value === '') delete C.ratios[name]; else if (v >= 0 && v <= 1e6) C.ratios[name] = v; draw(); }}), 'ratio_to_ion_of_interest', c => ratioOf(C, c), '1'],
          ['', 'q', c => c.q, 'charge', c => c.q, C.q], ['', t('c_mz'), c => c.mz.toFixed(7), 'm_over_q_u', c => c.mz, res.targetMz.toFixed(7)], ['', t('c_dppm'), c => signed(c.ppm, 4), 'delta_ppm', c => c.ppm, '0'], ['', 'Δm c² (keV)', c => signed(c.delta * C.q * P.U_KEV, 7), 'delta_m_keV', c => c.delta * C.q * P.U_KEV, '0'], ['', t('p_unc'), c => fmtNum(keVof(c), 3), 'delta_m_uncertainty_keV', keVof, '—'], ['', t('c_need'), c => fmtNum(c.resolving, 3), 'resolving_power_needed', c => c.resolving, '—'],
          ['mr', t('c_mr'), c => flag(mrOk(c), mrOpen(c)), 'mrtof_separated', mrOk, '—'], ['mr', t('x_c_tof'), c => c.mr.tof.toFixed(4), 'tof_us', c => c.mr.tof, ref.tof.toFixed(4)], ['mr', t('x_c_dt'), c => signed(c.mr.dT, 4), 'delta_tof_to_ref_us', c => c.mr.dT, '0'],
          ['mr', t('x_c_sep'), c => fmtNum(c.mr.separation, 3), 'separation_fwhm', c => c.mr.separation, '—'], ['mr', t('x_c_ov'), c => (c.mr.overlap < 1e-4 ? '< ' + P.formatNumber(0.01, S.lang, 1) : fmtNum(c.mr.overlap * 100, 3)), 'peak_overlap_fraction', c => c.mr.overlap, '—'],
          ['mr', t('x_c_w'), c => fmtNum(c.mr.width, 4), 'fwhm_us', c => c.mr.width, fmtNum(ref.width, 4)], ['mr', 'R', c => whole(Math.round(c.mr.resolving)), 'resolving_power', c => c.mr.resolving, whole(Math.round(ref.resolving))],
          ['mr', t('x_c_lap'), c => c.mr.lap.toFixed(6), 'lap_time_us', c => c.mr.lap, ref.lap.toFixed(6)], ['mr', 't₀ (µs)', c => fmtNum(inst.through * c.mr.lap / inst.lap, 7), 'outside_laps_t0_us', c => inst.through * c.mr.lap / inst.lap, fmtNum(inst.through, 7)], ['mr', ['t', h('sub', {}, 'd'), ' (µs)'], () => fmtNum(C.t0, 6), 'electronic_delay_us', () => C.t0, fmtNum(C.t0, 6)], ['mr', t('x_laps'), c => (c.mr.laps === inst.laps ? c.mr.laps : h('strong', {class: 'pt-otherlap'}, `${c.mr.laps} (${signed(c.mr.laps - inst.laps, 4)})`)), 'laps', c => c.mr.laps, ref.laps],
          ['mr', t('x_c_dl'), c => signed(c.mr.lapDifference, 3), 'lap_difference_to_ref', c => c.mr.lapDifference, '0'], ['mr', t('x_c_mint'), c => fmtNum(c.mr.minTof, 6), 'shortest_tof_to_separate_us', c => c.mr.minTof, '—'], ['mr', t('x_c_minl'), c => whole(c.mr.minLaps), 'fewest_laps_to_separate', c => c.mr.minLaps, '—'], ['mr', t('p_left_mr'), c => left(c.mr.tof * 1e-6, c.life), 'left_after_flight_fraction', c => (c.life === undefined ? '' : P.survival(c.mr.tof * 1e-6, c.life)), left(C.tof * 1e-6, ownLife)],
          ['pt', t('c_pt'), c => flag(ptOk(c), ptOpen(c)), 'penning_separated', ptOk, '—'], ['pt', t('c_dnu'), c => signed(dnu(c), 4), 'delta_nu_Hz', dnu, '0'], ['pt', t('x_c_ptt'), c => fmtNum(ptMs(c), 4), 'shortest_excitation_ms', ptMs, '—'],
          ['pt', t('s_phase'), c => signed(phaseOf(c), 4), 'pi_icr_phase_difference_deg', phaseOf, '0'], ['pt', t('s_ptpi'), c => fmtNum(piMs(c), 4), 'shortest_pi_icr_time_ms', piMs, '—'], ['pt', t('p_left_pt'), c => left(Tpt, c.life), 'left_after_excitation_fraction', c => (c.life === undefined ? '' : P.survival(Tpt, c.life)), left(Tpt, ownLife)],
          ['info', t('i_kind'), c => t('k_' + c.kind) + (c.hand ? ` (${t('k_hand')})` : ''), 'kind', c => c.kind + (c.hand ? ' by hand' : ''), '—'], ['info', t('i_half'), lifeText, 'half_life', lifeText, lifeOwn()],
          ['info', t('c_ab'), c => (c.parts.length ? fmtNum(c.abundance * 100, 3) + ' %' : '—'), 'ligand_isotope_fraction', c => c.abundance, '—'], ['info', t('c_what'), what, 'molecule', what, t('c_now')]];
        const cols = COLS.filter(c => !c[0] || C.cols[c[0]]), goal = supNum(C.a) + (C.exc > 0 ? 'ᵐ' : '') + m.byZ[C.z].sym + (C.attach ? '·' + formulaText(C.attach) : '') + chg(C.q);
        const rows = [h('tr', {class: 'pt-refrow'}, h('th', {}, `★ ${goal} (${t('x_ref')})`), cols.map(c => h('td', {class: c[0] ? 'pt-g-' + c[0] : null}, c[5]))), ...(C.all ? res.list : [...res.list.filter(c => c.hand), ...res.list.filter(c => !c.hand).slice(0, Math.max(0, 25 - res.list.filter(c => c.hand).length))]).map(c => h('tr', {}, h('th', {}, h('input', {type: 'checkbox', class: 'pt-rowpick', 'data-row': ionText(c), 'aria-label': `${t('h_draw')}: ${ionText(c)}`, title: t('h_draw'), onchange: ev => choosePeak(C, ionText(c), ev.target.checked)}), ' ', ionText(c), c.extrapolated ? h('span', {class: 'zg-muted', title: t('c_ex')}, ' #') : null), cols.map(k0 => h('td', {class: k0[0] ? 'pt-g-' + k0[0] : null}, k0[2](c)))))];
        const finite = v => (typeof v === 'number' && !Number.isFinite(v) ? '' : v), csv = [['ion', ...COLS.map(c => c[3]), 'mass_extrapolated'], ...res.list.map(c => [ionText(c), ...COLS.map(k0 => finite(k0[4](c))), c.extrapolated])];
        const comments = [`ion of interest ${goal}; m/q ${res.targetMz} u`, `MR-TOF: TOF ${C.tof} us; electronic delay ${C.t0} us; lap ${inst.lap} us; laps ${inst.laps}; t0 outside laps ${inst.through} us; initial FWHM ${inst.base} us; width per lap ${inst.perLap} us; FWHM ${inst.fwhm} us; R ${inst.resolving}`, `Penning trap: B ${C.b} T; R ${rPt}; separation criterion ${k} FWHM; excitation or phase time ${(C.ptCalc ? C.t / 1000 : P.ptTime(nu, C.rpt)) * 1000} ms; PI-ICR spot radius ${C.pr} mm, sigma ${C.ps} mm`];
        const tile = (head, big, small, col) => h('div', {class: 'pt-tile', style: {'--el': col}}, h('span', {class: 'zg-small'}, head), h('strong', {}, big), h('span', {class: 'zg-small zg-muted'}, small));
        const count = ok => t('x_nsep', {n: res.list.filter(ok).length, k: res.list.length}), byTime = [...res.list].sort((a, b) => a.mr.separation - b.mr.separation), hard = byTime[0], pick = res.list.find(c => ionText(c) === C.pick) || hard;
        const Tsec = C.ptCalc ? C.t / 1000 : P.ptTime(nu, C.rpt), view = C.view, sorted = [...res.list].sort((a, b) => (view === 'tof' ? Math.abs(a.mr.dT) - Math.abs(b.mr.dT) : Math.abs(a.ppm) - Math.abs(b.ppm))), wanted = C.handPeaks ? sorted.filter(c => C.chosen.includes(ionText(c))) : sorted, small = Math.max(...wanted.slice(0, C.handPeaks ? wanted.length : C.peaks).map(c => Math.abs(c.mr.dT)), 0) <= 5 || (C.zoom && !C.hand), us = small ? 1000 : 1;
        // Everything a view needs at the moment f of the run (0–1): laps in the MR-TOF, excitation time in the Penning trap.
        const keV = res.targetMz * C.q * P.U_KEV / 1e6, axis = view === 'pt' || view === 'mr' ? C.axis[view] : view === 'icr' ? 'Hz' : 'ppm', per = axis === 'keV' ? keV : 1, axisTitle = axis === 'Hz' ? 'Δν_c' : axis === 'keV' ? 'Δm c²' : 'Δ(m/q)';
        const MAIN = {tof: inst.fwhm * us, mr: 1e6 / inst.resolving * per, pt: axis === 'Hz' ? nu / rPt : 1e6 / rPt * per, icr: 0.8 / Tsec, pi: 1}[view], AT = {tof: c => c.mr.dT * us, mr: c => c.ppm * per, pt: axis === 'Hz' ? dnu : c => c.ppm * per, icr: dnu, pi: c => c.ppm}[view];
        const typed = C.hand && view !== 'pi' ? C.range[view] : null, half = C.zoom && !C.hand && view !== 'pi' ? C.zoom * MAIN : Infinity, scaleBy = view === 'tof' ? us : 1, inside = c => (typed ? AT(c) >= typed[0] * scaleBy && AT(c) <= typed[1] * scaleBy : Math.abs(AT(c)) <= half);
        const near = wanted.filter(inside).slice(0, C.handPeaks ? wanted.length : C.peaks), ends = [0, ...near.map(AT)], pad = (view === 'icr' ? 4 : 1.5) * MAIN, lo = typed ? typed[0] * scaleBy : half < Infinity ? -half : Math.min(...ends) - pad, hi = typed ? typed[1] * scaleBy : half < Infinity ? half : Math.max(...ends) + pad;
        C.shown = {lo, hi, us: scaleBy, unit: view === 'tof' ? (small ? 'ns' : 'µs') : axis, names: near.map(ionText)};
        const plotAt = f => {
          const n = Math.round(f * inst.laps), at = f >= 1 ? inst : P.mrInstrument({total: inst.offset + inst.through + n * inst.lap, lap: inst.lap, offset: inst.offset, outside: inst.through, width: inst.base, fromWidth: true, perLap: inst.perLap}), T = Math.max(1e-6, f * Tsec), scan = {near, lo, hi, main: MAIN, goal: '★ ' + goal, moving: frame !== 0, tailed: view === 'tof' || view === 'mr'};
          // Text of one separation: the unit of the axis first, then the frequency or mass, then the number of peak widths.
          const text = ax => { const v = (a, b, g) => (b ? g(b) : 0) - (a ? g(a) : 0); ax.gapText = (a, b) => { const d = v(a, b, ax.at), w = (ax.fwhm ? (a ? ax.fwhm(a) : ax.main) + (b ? ax.fwhm(b) : ax.main) : 2 * MAIN) / 2; return [`${withSign(d)} ${ax.unit}`, view === 'pt' && ax.unit !== 'Hz' ? `${withSign(v(a, b, dnu))} Hz` : null, ax.unit !== 'ppm' ? `${withSign(v(a, b, c => c.ppm))} ppm` : null, `${fmtNum(Math.abs(d) / w, 3)} FWHM`].filter(Boolean).join(' · '); };
            ax.toPpm = view === 'tof' ? x => ((1 + x / us / at.flight) ** 2 - 1) * 1e6 : ax.unit === 'Hz' ? x => (nu / (nu + x) - 1) * 1e6 : x => x / per; const bins = Math.round(Math.max(120, Math.min(900, (hi - lo) / ax.main * 6))); ax.bw = (hi - lo) / bins; return ax; };
          if (view === 'icr') return {svg: icrPlot(C, text({...scan, T, unit: 'Hz', at: dnu})), T};
          if (view === 'pi') return {svg: phasePlot(C, {...scan, T, dnu}), T};
          if (view === 'pt') { const w = axis === 'Hz' ? nu / P.ptResolving(nu, T) : 1e6 / P.ptResolving(nu, T) * per, ax = text({...scan, at: AT, fwhm: () => w, title: axisTitle, unit: axis, main: w}); return {svg: peakPlot(C, ax), T, ax}; }
          if (view === 'mr') { const w = 1e6 / at.resolving * per, ax = text({...scan, at: AT, fwhm: () => w, title: axisTitle, unit: axis, main: w}); return {svg: peakPlot(C, ax), at, ax}; }
          const now = new Map(near.map(c => [c, f >= 1 ? c.mr : P.mrIon(at, res.targetMz, c.mz, k)]));
          const ax = text({...scan, at: c => now.get(c).dT * us, fwhm: c => now.get(c).width * us, main: at.fwhm * us, title: t('x_axis'), unit: small ? 'ns' : 'µs'}); return {svg: peakPlot(C, ax), at, ax, sketch: true};
        };
        let frame = 0;
        const report = h('div', {'data-fit-report': ''}), stage = h('div', {class: 'pt-peaks'}), sketch = h('div', {class: 'pt-peaks'}), say = h('output', {class: 'zg-small pt-moment'}), slider = h('input', {type: 'range', min: 0, max: 1000, step: 1, class: 'pt-slide', 'aria-label': t('s_progress'), 'data-progress': '', oninput: ev => { C.stop(); C.f = Number(ev.target.value) / 1000; paint(); }}), playText = on => (on ? '■ ' + t('s_stop') : '▶ ' + t('s_play'));
        const pureLine = h('p', {class: 'zg-small', 'data-purity': ''});
        const showPurity = at => {
          if (view === 'icr' || view === 'pi') { fill(pureLine); return; }
          const x = view === 'tof' ? at.tof : AT, w = view === 'tof' ? at.width : () => MAIN, u = purity(C, near, x, w, view === 'tof' ? inst.fwhm : MAIN, view === 'pt' ? 0 : C.tail);
          fill(pureLine, h('strong', {}, `${t('r_pure')}: ${fmtNum(u.share * 100, 4)} %`), ` (${t('r_drawn')})`, u.worst ? ` · ${t('r_worst')}: ${ionText(u.worst.c)} ${fmtNum(u.worst.v / u.sum * 100, 3)} %` : '');
        };
        showPurity({tof: c => c.mr.dT, width: c => c.mr.width});
        const paint = () => { const r = plotAt(C.f); fill(stage, r.svg); fill(report, r.ax ? fitReport(C, r.ax, goal, keV) : null); fill(sketch, r.sketch ? mirrorSketch(near, C.f, r.at.laps) : null); slider.value = Math.round(C.f * 1000); say.textContent = r.at ? `${t('x_laps')}: ${r.at.laps} · ${fmtNum(r.at.total, 6)} µs · R ${whole(Math.round(r.at.resolving))}` : `${t('s_exctime')}: ${fmtNum(r.T * 1000, 4)} ms · R ${whole(Math.round(P.ptResolving(nu, r.T)))}`; };
        C.stop?.();
        const player = h('button', {type: 'button', class: 'zg-btn', 'data-play': '', onclick: () => { if (frame) { C.stop(); return; } const from = C.f >= 1 ? 0 : C.f, begun = performance.now(); let last = 0; player.textContent = playText(true);
          const step = now => { if (!stage.isConnected || !stage.getClientRects().length) { C.stop(); return; } C.f = Math.min(1, from + Math.max(0, now - begun) / 8000); if (now - last > 60 || C.f >= 1) { last = now; paint(); } if (C.f < 1) frame = requestAnimationFrame(step); else { C.stop(); paint(); } }; frame = requestAnimationFrame(step); }}, playText(false));
        C.stop = () => { cancelAnimationFrame(frame); frame = 0; player.textContent = playText(false); };
        paint();
        const useful = pick && Number.isFinite(pick.mr.minLaps) && inst.offset + inst.through + pick.mr.minLaps * inst.lap <= MAX_TOF, lapSvg = pick ? lapPlot(inst, C, pick, k) : null;
        fill(out, h('p', {}, h('strong', {}, t('c_tline', {mz: res.targetMz.toFixed(7), nu: nu >= 1e6 ? fmtNum(nu / 1e6, 7) + ' MHz' : fmtNum(nu / 1e3, 6) + ' kHz', f1: fmtNum(1e6 / inst.resolving, 3), f2: fmtNum(1e6 / rPt, 3)}))),
          res.truncated ? h('p', {class: 'pt-bad', role: 'alert'}, t('c_trunc')) : null,
          res.list.length ? [h('div', {class: 'pt-tiles'}, tile('MR-TOF', count(mrOk), `R ${whole(Math.round(inst.resolving))} · FWHM ${fmtNum(inst.fwhm, 4)} µs`, '#7d3c98'), tile(t('x_ptn'), count(ptOk), `R ${whole(Math.round(rPt))} · FWHM ${fmtNum(nu / rPt, 3)} Hz`, '#117a65'),
              tile(t('x_hard') + ' (MR-TOF)', ionText(hard), `ΔT ${signed(hard.mr.dT, 3)} µs · ${fmtNum(hard.mr.separation, 3)} FWHM`, '#c0392b')),
            h('p', {class: 'zg-small zg-muted'}, t('c_found', {n: res.total, s: res.list.length}) + ' ' + t('x_cand')),
            h('h3', {}, t('c_plot')), h('div', {class: 'pt-seg', role: 'group', 'aria-label': t('ions_mode')}, [['tof', 'x_v_tof'], ['icr', 's_icr'], ['pi', 's_pi'], ['mr', 'c_plot_mr'], ['pt', 'c_plot_pt']].map(([v, key]) => h('button', {type: 'button', class: 'zg-btn' + (C.view === v ? '' : ' zg-btn-ghost'), 'aria-pressed': String(C.view === v), 'data-view': v, onclick: () => { C.view = v; C.f = 1; draw(); }}, t(key) + (AXES[v] ? ` (${C.axis[v]})` : '')))), plotControls(C), peakPicker(C, sorted),
              h('div', {class: 'pt-bar-row pt-player'}, player, slider, say), sketch, stage, pureLine, report, gapTable(C, near, view === 'tof' ? c => c.mr.dT : AT, view === 'tof' ? c => c.mr.width : () => MAIN, view === 'tof' ? inst.fwhm : MAIN, dnu, keV, goal), view === 'icr' || view === 'pi' ? h('p', {class: 'zg-small zg-muted'}, t(view === 'icr' ? 's_simnote' : 's_pnote')) : null,
              h('div', {class: 'pt-bar-row'}, chartButtons(() => stage.querySelector('svg'), `contaminants-${view}-${C.a}${m.byZ[C.z].sym}`), sender()),
              h('details', {class: 'pt-fold'}, h('summary', {}, t('c_key')), h('ol', {class: 'pt-key'}, near.map((c, i) => h('li', {style: {borderLeftColor: PEAK_COLOURS[i % PEAK_COLOURS.length]}}, `${i + 1} · ${ionText(c)} · ${signed(AT(c), 4)} ${view === 'tof' ? (small ? 'ns' : 'µs') : axis}`)))),
            h('h3', {}, t('x_curve')), h('div', {class: 'pt-bar-row'}, select(t('x_pair'), ionText(pick), [...new Set([ionText(pick), ...byTime.slice(0, 50).map(ionText)])].map(x => [x, x]), v => { C.pick = v; draw(); }), select(t('ions_mode'), C.curve, [['R', t('x_r_l')], ['dT', t('x_dt_l')]], v => { C.curve = v; draw(); }), check(t('x_log'), C.log, v => { C.log = v; draw(); }),
              h('button', {type: 'button', class: 'zg-btn', 'data-fewest': '', disabled: !useful, onclick: () => { C.width = tidy(Math.max(0.001, Math.min(500, inst.base))); if (!C.mrCalc) C.grow = 0; C.pick = ionText(pick); C.mrCalc = true; C.tof = tidy(inst.offset + inst.through + pick.mr.minLaps * inst.lap); drawSettings(); const on = gear.querySelector('input[type=checkbox]'); if (on) on.checked = true; draw(); }}, t('x_use'))),
            h('p', {class: 'zg-small', 'data-pair': ''}, h('strong', {}, `${goal} – ${ionText(pick)}: `), `ΔT ${signed(pick.mr.dT, 4)} µs · ${fmtNum(pick.mr.separation, 3)} FWHM · R ${t('x_need')} ${whole(Math.ceil(pick.resolving * k))} · ${t('x_c_minl')}: ${Number.isFinite(pick.mr.minLaps) ? whole(pick.mr.minLaps) : t('x_never')} · ${t('x_c_mint')}: ${fmtNum(pick.mr.minTof, 6)} · ${t('x_c_ptt')}: ${fmtNum(ptMs(pick), 4)}`),
            h('div', {class: 'pt-peaks'}, lapSvg), h('div', {class: 'pt-bar-row'}, chartButtons(lapSvg, `mrtof-laps-${C.a}${m.byZ[C.z].sym}`)),
            planner(C, {inst, nu, life: ownLife, lifeText: lifeOwn(), goal, near, dnu, Tpt, use: (key, sec) => { if (key === 'mr' && !C.mrCalc) { C.width = tidy(Math.max(1e-6, Math.min(500, inst.base))); C.grow = 0; C.mrCalc = true; } if (key === 'mr') setLaps((sec * 1e6 - inst.offset - inst.through) / inst.lap); else if (key) { C.t = tidy(sec * 1000); C.ptCalc = true; } if (key) drawSettings(); draw(); }}),
            h('div', {class: 'pt-bar-row'}, [['mr', 'x_g_mr'], ['pt', 'x_g_pt'], ['info', 'x_g_info']].map(([g, key]) => check(t(key), C.cols[g], v => { C.cols[g] = v; draw(); }))),
            h('div', {class: 'pt-data-scroll pt-contam-table', tabindex: '0'}, h('table', {class: 'pt-table pt-data'}, h('thead', {}, h('tr', {}, h('th', {}, t('c_ion')), cols.map(c => h('th', {class: c[0] ? 'pt-g-' + c[0] : null}, c[1])))), h('tbody', {}, rows))),
            h('div', {class: 'pt-bar-row'}, !C.all && res.list.length > 25 ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', onclick: () => { C.all = true; draw(); }}, t('c_all', {n: res.list.length})) : null, Object.keys(C.ratios).length ? h('button', {type: 'button', class: 'zg-btn zg-btn-ghost', 'data-same': '', onclick: () => { C.ratios = {}; draw(); }}, '↺ ' + t('r_same')) : null, dlBtn('CSV', 'CSV', () => csvDownload(csv, `contaminants-${C.a}${m.byZ[C.z].sym}-${C.q}plus`, comments)))] : h('p', {}, t('c_none')));
        for (const box of out.querySelectorAll('.pt-rowpick')) box.checked = C.handPeaks ? C.chosen.includes(box.dataset.row) : C.shown.names.includes(box.dataset.row);
        for (const box of [stage, sketch]) box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; // narrow screens start at the ion of interest
        const table = out.querySelector('.pt-contam-table'); if (table && scroll) [table.scrollTop, table.scrollLeft] = scroll;
      }
      const foot = h('div', {}, h('details', {class: 'pt-fold'}, h('summary', {}, '💡 ' + t('c_how')), h('p', {class: 'zg-small'}, t('c_how_text')), h('p', {class: 'zg-small'}, t('x_how').split('t_d').flatMap((x, i) => (i ? ['t', h('sub', {}, 'd'), x] : [x])))),
        h('details', {class: 'pt-fold'}, h('summary', {}, '📚 ' + t('c_src')), h('p', {class: 'zg-small'}, t('c_cite')), h('ul', {class: 'zg-small'}, SOURCES.map(([text, url]) => h('li', {}, h('a', {href: url, target: '_blank', rel: 'noopener'}, text))))));
      fill(host, h('p', {class: 'zg-muted'}, t('c_intro')), physicsNotes('contam'), form, folded('gear', '⚙ ' + t('x_set'), gear), out, foot);
      fill(form, h('p', {role: 'status'}, t('loading')));
      loadAme().then(() => { drawForm(); if (C.result) draw(); else run(); }).catch(() => fill(form, h('p', {role: 'alert'}, t('ame_fail'))));
      return host;
    };

    // ---- shell -------------------------------------------------------------------------------
    function show() {
      clearInterval(S.findTimer); S.findTimer = 0; clearInterval(S.playTimer); S.playTimer = 0; S.cont.stop?.();
      const head = h('div', {class: 'pt-head'}, h('div', {class: 'zg-local-tabs', role: 'tablist'}, TABS.map(k => h('button', {type: 'button', role: 'tab', class: 'zg-btn' + (S.tab === k ? '' : ' zg-btn-ghost'), 'aria-selected': String(S.tab === k), onclick: () => { S.tab = k; show(); }}, t('tab_' + k)))),
        select(t('language'), S.lang, LANGS, v => { S.lang = v; S.full=true; show(); }));
      const title = root.querySelector(':scope > h2'), intro = root.querySelector(':scope > p.zg-muted');
      if (title) title.textContent = (title.textContent.startsWith('🧪') ? '🧪 ' : '') + t('p_title');
      if (intro) intro.textContent = t('p_intro');
      fill(app, embed ? null : head, h('div', {class: 'pt-panel', role: 'tabpanel'}, tabs[S.tab]()));
      const active=head.querySelector('[aria-selected=true]');
      if(mobile.matches&&active)active.parentNode.scrollLeft=Math.max(0,active.offsetLeft-active.parentNode.offsetLeft-12);
    }
    function clearSelection() { S.showSel = false; S.mark = ''; S.query=''; S.filter=null; if(S.snap){S.snap.sel='';S.snap.mark='';S.snap.hl=null;}
      const searchBox=root.querySelector('.pt-search');if(searchBox)searchBox.value='';
      if (S.tab === 'table' && S.drawTable) S.drawTable(); else show(); }
    document.addEventListener('keydown', ev => { // Esc: from the page body (a click re-renders the table and drops the focus) or from inside the panel; not from other fields
      if (ev.key !== 'Escape' || !root.getClientRects().length || !root.isConnected || ev.isComposing || root.querySelector('dialog[open]') || !(S.showSel || S.mark || S.query || S.filter)) return;
      if (ev.target !== document.body && !root.contains(ev.target)) return;
      ev.preventDefault(); clearSelection();
    });
    function refresh() { show(); }
    if (embed) { S.tab = embed.tab || 'contam'; if (embed.view) S.cont.view = embed.view; Object.assign(S.cont, embed.from || {}); }
    show();
    if (typeof ResizeObserver !== 'undefined') { let w = app.clientWidth; new ResizeObserver(() => { if (!S.cell && Math.abs(app.clientWidth - w) > 24 && ['table', 'origins'].includes(S.tab)) { w = app.clientWidth; show(); } }).observe(app); }
    // ---- save and load (setup-store.js): only known fields of the right type are taken from a file ----
    const count = v => Number.isInteger(v) && v >= 0 && v <= 12, text = (v, n = 200) => typeof v === 'string' && v.length <= n;
    const FREE = {els: (k, v) => !!m.bySym[k] && count(v), ratios: (k, v) => k.length < 80 && Number.isFinite(v) && v >= 0, range: (k, v) => k.length < 12 && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)};
    const LIMIT = {pl_want: [1e-6, 1e6], pl_rate: [1e-6, 1e9], pl_eff: [1e-4, 100], pl_dead: [0, 1e6], pl_most: [1e-3, 1e6], pl_c: [0.05, 20], pl_hours: [1e-3, 1e4], pl_load: [0, 1e9], pl_share: [0, 95], pl_refn: [1e-3, 1e6], pl_syst: [0, 1e6], pl_systmr: [0, 1e6], pl_floormr: [0, 1e6], pl_setup: [0, 1e3], atoms: [1, 12], qmax: [1, 6], peaks: [1, 50], n: [1, 1e7], z: [1, 118], a: [1, 400], q: [1, 118], ppm: [0.001, 1e6], cell: [0, 200], imgScale: [1, 10], textScale: [0.5, 3]};
    const plain = o => Object.fromEntries(Object.entries(o).filter(([k, v]) => !['result', 'shown', 'ranks', 'stop', 'redraw', 'playTimer', 'findTimer', 'snap', 'filter', 'find', 'note', 'og', 'lang', 'cont', 'bond', 'ions'].includes(k) && typeof v !== 'function' && !(v instanceof Node)).map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) ? plain(v) : v]));
    function take(own, from, top = {}) {
      if (!from || typeof from !== 'object') return;
      for (const k of Object.keys(plain(own))) {
        if (!Object.hasOwn(from, k)) continue; const v = from[k], o = own[k];
        if (FREE[k] && !Array.isArray(o)) { if (v && typeof v === 'object') own[k] = Object.fromEntries(Object.entries(v).slice(0, 200).filter(([x, y]) => FREE[k](x, y))); }
        else if (Array.isArray(o)) { if (Array.isArray(v)) own[k] = v.filter(x => text(x, 80)).slice(0, 200); }
        else if (o && typeof o === 'object') take(o, v);
        else if (o === null || top[k] === null) { if (v === null || Number.isFinite(v)) own[k] = v; }
        else if (typeof v === typeof o && (typeof v !== 'number' || (Number.isFinite(v) && (!LIMIT[k] || (v >= LIMIT[k][0] && v <= LIMIT[k][1])))) && (typeof v !== 'string' || text(v))) own[k] = v;
      }
    }
    const EMPTY = {out: null}, whole = () => ({tab: S.tab, page: embed ? null : plain(S), cont: plain(S.cont), bond: {els: [...(S.bond.els || [])], mol: S.bond.mol || ''}, ions: plain(S.ions)});
    const put = d => {
      if (!embed) take(S, d.page); take(S.cont, d.cont, EMPTY); take(S.ions, d.ions);
      if (d.bond && Array.isArray(d.bond.els)) S.bond.els = d.bond.els.filter(x => m.bySym[x]).slice(0, 6); if (d.bond && text(d.bond.mol, 60) && d.bond.mol) S.bond.mol = d.bond.mol;
      S.cont.result = null; if (tabs[d.tab] && (!embed || S.tab === d.tab)) S.tab = d.tab; show();
    };
    root.zgSetup = {get: whole, set: d => { const old = JSON.parse(JSON.stringify(whole())); try { put(d); } catch (e) { put(old); throw e; } }};
    root.__pt = {open(tab, view) { S.tab = tab; if (view) S.cont.view = view; show(); }, state: S, model: m, tableCanvas, tableSvg, inlineSvg, download}; ready(root.__pt);
  }
  });
  P.embed = (root, options) => start(root, options || {});
  const main = document.querySelector('[data-periodic-table]');
  if (main) start(main, null);
})();
