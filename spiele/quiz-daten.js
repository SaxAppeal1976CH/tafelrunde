// Schweiz-Quiz: je Zeile Frage|richtig|falsch|falsch|falsch|Erklärung (kann leer sein)
(function (W) {
'use strict';
const D = {
Land: `Wie heisst der höchste Gipfel der Schweiz?|Dufourspitze|Matterhorn|Jungfrau|Piz Bernina|4634 Meter, im Monte-Rosa-Massiv im Wallis.
Wie viele Kantone hat die Schweiz?|26|23|22|28|Der jüngste ist der Jura, seit 1979.
Welcher Kanton ist der grösste?|Graubünden|Bern|Wallis|Waadt|Rund 7100 Quadratkilometer.
Welcher Kanton ist der flächenmässig kleinste?|Basel-Stadt|Zug|Appenzell Innerrhoden|Nidwalden|Nur 37 Quadratkilometer.
Wie heisst der Hauptort des Kantons Uri?|Altdorf|Andermatt|Schwyz|Flüelen|Dort steht das Telldenkmal.
Wie heisst der Hauptort des Kantons Graubünden?|Chur|Davos|St. Moritz|Ilanz|Chur gilt als älteste Stadt der Schweiz.
Wie heisst der Hauptort des Kantons Tessin?|Bellinzona|Lugano|Locarno|Chiasso|Bekannt für seine drei Burgen.
Wie heisst der Hauptort des Kantons Jura?|Delémont|Porrentruy|Saignelégier|Biel|Auf Deutsch Delsberg.
Wie heisst der Hauptort des Kantons Thurgau?|Frauenfeld|Weinfelden|Kreuzlingen|Arbon|
Wie heisst der Hauptort des Kantons Obwalden?|Sarnen|Stans|Engelberg|Alpnach|
Wie heisst der Hauptort des Kantons Nidwalden?|Stans|Sarnen|Hergiswil|Buochs|
Wie heisst der Hauptort des Kantons Basel-Landschaft?|Liestal|Sissach|Muttenz|Allschwil|
Welcher See liegt ganz in der Schweiz und ist dabei der grösste?|Neuenburgersee|Genfersee|Bodensee|Zürichsee|Genfersee und Bodensee teilt man sich mit den Nachbarn.
Welcher Fluss fliesst durch den Genfersee?|Rhone|Aare|Rhein|Reuss|Sie entspringt am Rhonegletscher.
Welcher Fluss fliesst durch Bern?|Aare|Reuss|Limmat|Saane|Sie legt sich in einer Schleife um die Altstadt.
Wo ist der tiefste Punkt der Schweiz an der Oberfläche?|am Lago Maggiore|am Genfersee|in Basel|am Bodensee|193 Meter über Meer.
In welches Meer fliesst am Ende das Wasser des Inns?|ins Schwarze Meer|in die Nordsee|ins Mittelmeer|in die Ostsee|Über die Donau.
Mit wie vielen Ländern hat die Schweiz eine Grenze?|5|4|3|6|Deutschland, Österreich, Liechtenstein, Italien, Frankreich.
Wie heisst der längste Gletscher der Alpen?|Aletschgletscher|Rhonegletscher|Gornergletscher|Morteratschgletscher|Rund 20 Kilometer lang.
Bei welcher Stadt stürzt der Rheinfall in die Tiefe?|Schaffhausen|Basel|Konstanz|Stein am Rhein|Er ist etwa 23 Meter hoch.
Wie lang ist der Gotthard-Basistunnel?|57 Kilometer|34 Kilometer|17 Kilometer|75 Kilometer|Der längste Eisenbahntunnel der Welt.
Welche Stadt hat am meisten Einwohner?|Zürich|Genf|Basel|Bern|Danach folgen Genf und Basel.
Auf welchen Berg fährt die steilste Zahnradbahn der Welt?|Pilatus|Rigi|Gornergrat|Schynige Platte|Bis 48 Prozent Steigung.
Wie hoch ist das Matterhorn?|4478 Meter|3970 Meter|4634 Meter|4158 Meter|
Welcher Berg heisst auch «Königin der Berge»?|Rigi|Titlis|Säntis|Napf|
Welche drei Kantone treffen sich auf dem Säntis?|beide Appenzell und St. Gallen|St. Gallen, Glarus, Thurgau|Appenzell, Zürich, Thurgau|Glarus, Schwyz, Uri|
Wo endet der Bernina Express in Italien?|Tirano|Como|Domodossola|Mailand|
Welche Sprache sprechen am wenigsten Leute als Hauptsprache?|Rätoromanisch|Italienisch|Französisch|Deutsch|Etwa ein halbes Prozent.
Welches Schloss steht im Wasser bei Montreux?|Chillon|Thun|Tarasp|Rapperswil|
Welcher italienische Ort liegt mitten im Tessin?|Campione|Como|Varese|Livigno|Am Ufer des Luganersees.`,
Geschichte: `Auf welches Jahr datiert man den Bundesbrief?|1291|1315|1499|1848|Darum feiern wir am 1. August.
Wann ist der Nationalfeiertag?|1. August|1. Juli|15. August|12. September|
Seit wann gibt es den Bundesstaat mit eigener Verfassung?|1848|1798|1815|1874|
Seit wann dürfen Frauen auf Bundesebene abstimmen?|1971|1945|1959|1984|
Welcher Kanton führte als letzter das Stimmrecht für Frauen ein?|Appenzell Innerrhoden|Uri|Glarus|Obwalden|1990, nach einem Entscheid des Bundesgerichts.
Wer gab den Anstoss zur Gründung des Roten Kreuzes?|Henry Dunant|Jean Calvin|Guillaume-Henri Dufour|Jean-Jacques Rousseau|Nach der Schlacht von Solferino.
Was traf Wilhelm Tell laut der Sage auf dem Kopf seines Sohns?|einen Apfel|einen Hut|eine Birne|eine Feder|
Wie heisst der Landvogt in der Tellsage?|Gessler|Stauffacher|Fürst|Winkelried|
Wofür steht CH?|Confoederatio Helvetica|Canton Helvetia|Christliche Heimat|Chur|Lateinisch, damit keine Landessprache bevorzugt wird.
Wann trat die Schweiz der UNO bei?|2002|1945|1986|1992|Nach einer Volksabstimmung.
Welche Schlacht fand 1315 statt?|Morgarten|Sempach|Marignano|Murten|
Wo wurden die Eidgenossen 1515 geschlagen?|Marignano|Grandson|Laupen|Näfels|
Wer reformierte die Kirche in Zürich?|Huldrych Zwingli|Johannes Calvin|Martin Luther|Niklaus von Flüe|
Wer reformierte die Kirche in Genf?|Johannes Calvin|Huldrych Zwingli|Erasmus|Philipp Melanchthon|
Wo arbeitete Albert Einstein, als er berühmt wurde?|im Patentamt in Bern|an der Börse in Zürich|bei der Post in Basel|im Spital in Genf|1905 schrieb er dort seine wichtigsten Arbeiten.
Wie viele Mitglieder hat der Bundesrat?|7|5|9|12|
Wie viele Sitze hat der Nationalrat?|200|100|246|150|
Wie viele Sitze hat der Ständerat?|46|26|50|100|
Wer war die erste Bundesrätin?|Elisabeth Kopp|Ruth Dreifuss|Ruth Metzler|Micheline Calmy-Rey|Gewählt 1984.
Seit wann gibt es den Franken als einheitliche Währung?|1850|1291|1798|1907|
Wann fuhr der erste Zug durch den alten Gotthardtunnel?|1882|1847|1910|1936|
Welche Truppe bewacht seit 1506 den Papst?|die Schweizergarde|die Tellschützen|die Eidgenössische Wache|die Winkelriedgarde|
Welcher Einsiedler vermittelte 1481 zwischen den Eidgenossen?|Niklaus von Flüe|Arnold Winkelried|Beatus|Ulrich Zwingli|Auch Bruder Klaus genannt.
Welcher Kanton ist der jüngste?|Jura|Genf|Aargau|Thurgau|Vorher gehörte das Gebiet zu Bern.
Was ist an der Schweizer Fahne besonders?|Sie ist quadratisch|Sie hat zwei Seiten|Sie ist dreieckig|Sie trägt Schrift|Sonst nur noch beim Vatikan.
In welchem Jahr fand die Expo im Drei-Seen-Land statt?|2002|1998|1964|2012|Mit Bauten auf und an drei Seen.
Wer opferte sich laut der Sage in der Schlacht bei Sempach?|Winkelried|Tell|Stauffacher|Gessler|Er soll die Speere auf sich gezogen haben.`,
Essen: `Welche zwei Käse kommen ins Fondue moitié-moitié?|Greyerzer und Vacherin|Emmentaler und Tilsiter|Appenzeller und Sbrinz|Raclette und Brie|
Womit schabt man die Tête de Moine?|mit der Girolle|mit dem Raclettemesser|mit der Röstiraffel|mit dem Sparschäler|So entstehen kleine Rosetten.
Wer erfand das Birchermüesli?|der Arzt Bircher-Benner|der Koch Escoffier|der Bauer Bircher|der Apotheker Nestlé|Um 1900 in Zürich.
Woraus wird Rivella gemacht?|aus Milchserum|aus Apfelsaft|aus Gerste|aus Trauben|
Woher kommt die berühmte Kirschtorte?|Zug|Luzern|Basel|Thun|
Aus welcher Stadt kommen die Läckerli?|Basel|Bern|Luzern|Genf|Ein Gebäck mit Honig, Mandeln und Kirsch.
Was steckt in Capuns?|Spätzliteig in Mangold|Reis in Kohl|Käse in Brotteig|Kartoffeln in Speck|Ein Gericht aus Graubünden.
Was isst man am 6. Dezember?|Grittibänz|Dreikönigskuchen|Osterfladen|Fasnachtschüechli|
Was versteckt sich im Dreikönigskuchen?|eine kleine Figur|eine Münze aus Gold|eine Haselnuss|ein Zettel|Wer sie findet, ist einen Tag lang König.
Was ist eine Cholera im Wallis?|ein gedeckter Gemüsekuchen|ein scharfer Schnaps|eine Suppe|ein süsser Zopf|Mit Lauch, Kartoffeln, Käse und Äpfeln.
Wer stellte in Vevey um 1875 die erste Milchschokolade her?|Daniel Peter|Rodolphe Lindt|Philippe Suchard|Theodor Tobler|
Welche Form haben die Zacken der Toblerone?|dreieckig|rund|quadratisch|sechseckig|
Was lassen St. Galler bei ihrer Bratwurst weg?|den Senf|das Bürli|die Haut|das Fleisch|
Welcher Käse hat die grössten Löcher?|Emmentaler|Sbrinz|Greyerzer|Appenzeller|
Was ist ein Café crème?|Kaffee mit Rahm|Kaffee mit Eis|Kaffee mit Schnaps|Kaffee ohne Koffein|
Was gehört in Älplermagronen?|Teigwaren und Käse|Reis und Fisch|Linsen und Speck|Hirse und Kürbis|Dazu gibt es Apfelmus.
Woraus macht man eine echte Polenta?|aus Mais|aus Weizen|aus Kartoffeln|aus Kastanien|
Welche Frucht ist für das Tessin im Herbst typisch?|Marroni|Bananen|Datteln|Kiwi|
Was ist Bündnerfleisch?|luftgetrocknetes Rindfleisch|geräucherter Lachs|gekochter Schinken|gebratenes Huhn|
Was ist drin in einem Papet vaudois?|Lauch, Kartoffeln und Wurst|Reis und Huhn|Käse und Brot|Fisch und Zitrone|
Aus welcher Gegend kommt die Nusstorte mit Caramel?|aus dem Engadin|aus dem Emmental|aus dem Jura|aus dem Fricktal|
Woran erkennt man den Zopf am Sonntag?|Er ist geflochten|Er ist rund|Er ist schwarz|Er hat ein Loch|
Wie nennt man die Kruste, die im Fonduetopf übrig bleibt?|Grossmutter|Grossvater|Tante|Götti|Viele streiten sich darum.
Was verkauft man am Berner Zibelemärit vor allem?|Zwiebeln|Zimt|Ziegen|Zitronen|Am vierten Montag im November.`,
Natur: `Wo liegt der Schweizerische Nationalpark?|in Graubünden|im Wallis|im Tessin|im Berner Oberland|Gegründet 1914.
Welcher Baum verliert im Herbst seine Nadeln?|Lärche|Arve|Fichte|Föhre|Vorher leuchtet sie goldgelb.
Welches Tier kreist seit 1991 wieder ausgewildert über den Alpen?|Bartgeier|Seeadler|Uhu|Kolkrabe|Seine Flügel spannen fast drei Meter.
Wie lange schläft das Murmeltier im Winter?|rund sechs Monate|zwei Wochen|zwei Monate|gar nicht|
Was für ein Hund war der Lebensretter Barry?|Bernhardiner|Appenzeller|Schäfer|Dackel|Er lebte auf dem Grossen Sankt Bernhard.
Welches Tier steht im Wappen von Graubünden?|Steinbock|Bär|Stier|Löwe|
Welches Tier steht im Wappen von Uri?|Stier|Steinbock|Bär|Widder|
Welches Tier steht im Wappen von Bern?|Bär|Wolf|Stier|Adler|
Welche Kühe kämpfen im Wallis um den Rang?|Eringer|Simmentaler|Braunvieh|Holsteiner|Die Siegerin heisst Königin.
Was ist der Föhn?|ein warmer Fallwind|ein kalter Nebel|ein Bergbach|eine Wolke aus Schnee|
Wo entspringt der Rhein?|am Tomasee|am Bodensee|am Walensee|am Thunersee|Beim Oberalppass in Graubünden.
Welche Gegend im Kanton Luzern ist ein Biosphärenreservat der UNESCO?|Entlebuch|Seetal|Rottal|Wiggertal|Seit 2001.
Was ist ein Alpenglühen?|rote Gipfel im Abendlicht|ein Waldbrand|ein Feuerwerk|eine Blume|
Welche Farbe hat der Enzian auf den Alpwiesen am bekanntesten?|Blau|Rot|Weiss|Orange|
Welche Katze mit Pinselohren lebt wieder in unseren Wäldern?|Luchs|Puma|Ozelot|Panther|Seit den 1970er-Jahren.
Wie heisst das weiss-schwarze Schaf mit dem schwarzen Gesicht?|Walliser Schwarznasenschaf|Engadinerschaf|Spiegelschaf|Juraschaf|
Wo steht die berühmte Felsarena Creux du Van?|im Jura|im Tessin|im Säntisgebiet|in Uri|Zwischen Neuenburg und Waadt.
Welcher See ist der tiefste, an dem die Schweiz Anteil hat?|Lago Maggiore|Zürichsee|Bielersee|Hallwilersee|Über 370 Meter.
Welcher Vogel versteckt die Nüsschen der Arve als Vorrat?|Tannenhäher|Kuckuck|Mauersegler|Bergdohle|Aus vergessenen Verstecken wachsen neue Bäume.
Wozu tragen Kühe auf der Alp Glocken?|damit man sie findet|gegen Fliegen|zur Zierde im Stall|gegen den Wind|
Welche Blume wächst hoch oben, ist weiss und filzig?|Edelweiss|Schneeglöckchen|Margerite|Krokus|
Wie heisst das Moor- und Seengebiet am Südufer des Neuenburgersees?|Grande Cariçaie|Kaltbrunner Riet|Bolle di Magadino|Rothenthurm|`,
Sport: `Welchen Preis bekommt der Schwingerkönig?|einen Muni|ein Auto|einen Pokal|eine Uhr|Ein stattlicher junger Stier.
Wie oft findet das Eidgenössische Schwingfest statt?|alle drei Jahre|jedes Jahr|alle vier Jahre|alle zehn Jahre|
Wie oft gewann Roger Federer in Wimbledon das Einzel?|8-mal|5-mal|6-mal|10-mal|
Wie viele Grand-Slam-Titel im Einzel holte Roger Federer?|20|14|18|24|
Wo findet das Lauberhornrennen statt?|Wengen|Davos|Adelboden|Zermatt|Die längste Abfahrt im Weltcup.
Wo waren 1928 und 1948 Olympische Winterspiele?|St. Moritz|Davos|Zermatt|Gstaad|
Wo hat das Internationale Olympische Komitee seinen Sitz?|Lausanne|Genf|Zürich|Bern|
Wo hat die FIFA ihren Sitz?|Zürich|Nyon|Lausanne|Basel|Die UEFA sitzt in Nyon.
In welchem Jahr war die Fussball-WM in der Schweiz?|1954|1938|1966|2008|Mit dem «Wunder von Bern».
Wie viele Karten braucht es zum Jassen?|36|52|32|40|
Womit fängt man beim Hornussen den Hornuss ab?|mit der Schindel|mit dem Netz|mit dem Hut|mit dem Schläger|
Wie schwer ist der Unspunnenstein?|83,5 Kilogramm|50 Kilogramm|120 Kilogramm|33,5 Kilogramm|
Wer gewann vier olympische Goldmedaillen im Skispringen?|Simon Ammann|Andreas Küttel|Walter Steiner|Gregor Deschwanden|2002 und 2010 je zwei.
Welcher Skifahrer aus Andermatt holte 1972 Abfahrtsgold?|Bernhard Russi|Pirmin Zurbriggen|Franz Heinzer|Peter Müller|
Wo wird der Engadin Skimarathon gelaufen?|von Maloja nach S-chanf|von Davos nach Klosters|von Chur nach Arosa|von Scuol nach Zernez|
Was trägt ein Schwinger über der langen Hose?|eine kurze Hose aus Zwilch|einen Gurt aus Gold|eine Schürze|einen Kilt|
Was ist die Cresta Run in St. Moritz?|eine Eisbahn für Skeleton|ein Pferderennen|ein Berglauf|eine Loipe|
Aus welcher Stadt stammt Roger Federer?|Basel|Bern|Zürich|Luzern|
Wie heissen beim Jassen die vier Deutschschweizer Farben?|Schellen, Schilten, Eicheln, Rosen|Herz, Karo, Pik, Kreuz|Sonne, Mond, Stern, Kreuz|Rot, Grün, Blau, Gelb|`,
Kultur: `Wer schrieb «Heidi»?|Johanna Spyri|Selina Chönz|Astrid Lindgren|Lisa Tetzner|Erschienen 1880.
Wer zeichnete die Bilder zum «Schellen-Ursli»?|Alois Carigiet|Albert Anker|Hans Fischer|Ferdinand Hodler|
Wer schrieb «Der Besuch der alten Dame»?|Friedrich Dürrenmatt|Max Frisch|Robert Walser|Gottfried Keller|
Wer schrieb «Homo faber»?|Max Frisch|Friedrich Dürrenmatt|Hermann Hesse|Peter Bichsel|
Um welche Zeit beginnt der Morgestraich in Basel?|um 4 Uhr|um 6 Uhr|um Mitternacht|um 5 Uhr|Dann geht in der Stadt das Licht aus.
Wie heisst der Schneemann, der in Zürich verbrannt wird?|Böögg|Bänz|Fritschi|Globi|Am Sechseläuten.
Welches Tier gibt es am Filmfestival Locarno als Preis?|Leopard|Löwe|Bär|Adler|
Welche Stadt ist für ihr Jazzfestival am Genfersee bekannt?|Montreux|Vevey|Nyon|Morges|
Wem ist in Bern ein Museum mit drei Wellen gewidmet?|Paul Klee|Alberto Giacometti|Jean Tinguely|Ferdinand Hodler|Gebaut von Renzo Piano.
Wer baute Maschinen, die klappern und Wasser spritzen?|Jean Tinguely|Paul Klee|Le Corbusier|Max Bill|Sein Brunnen steht in Basel.
In welcher Stadt kam Le Corbusier zur Welt?|La Chaux-de-Fonds|Genf|Lausanne|Neuenburg|
Welche Schrift aus der Schweiz ist weltberühmt?|Helvetica|Times|Garamond|Comic Sans|
Wer erfand den Klettverschluss?|George de Mestral|Auguste Piccard|Hans Hilfiker|Nicolas Hayek|Kletten im Fell seines Hundes brachten ihn darauf.
Wo wurde das World Wide Web erfunden?|am CERN|an der ETH|an der Uni Basel|in Lausanne|Durch Tim Berners-Lee, 1989.
Welche Farbe hat der Sekundenzeiger der Bahnhofsuhr?|Rot|Gelb|Blau|Grün|Er wartet oben kurz auf die volle Minute.
Wie heisst der blaue Vogel mit Karohose und Béret?|Globi|Pingu|Papa Moll|Wendelin|
Aus welchem Kanton kommt das Victorinox-Messer?|Schwyz|Uri|Jura|Solothurn|Aus Ibach.
Welche Nummer ruft die Sanität?|144|117|118|112|117 ist die Polizei, 118 die Feuerwehr.
Welche Nummer hat die Rega?|1414|1811|143|163|
Welche Schweizer Banknote hat den höchsten Wert?|1000 Franken|200 Franken|500 Franken|100 Franken|
Welches Fest feiert man in Genf mit einem Suppentopf aus Schokolade?|Escalade|Chästeilet|Zibelemärit|Fête des Vignerons|Eine Frau soll heisse Suppe auf die Angreifer geschüttet haben.
Wie heisst die Brücke mit dem Wasserturm in Luzern?|Kapellbrücke|Spreuerbrücke|Münsterbrücke|Seebrücke|
In welcher Stadt steht der Zytglogge?|Bern|Solothurn|Zug|Aarau|
Woher kommen die Silvesterchläuse?|aus dem Appenzellerland|aus dem Wallis|aus dem Tessin|aus dem Jura|
Welche Uhr aus Plastik kam 1983 auf den Markt?|Swatch|Rolex|Omega|Mondaine|`,
Mundart: `Was ist Anke?|Butter|Honig|Rahm|Speck|
Was sind Finken an den Füssen?|Hausschuhe|Wollsocken|Turnschuhe|Holzschuhe|
Was ist ein Chuchichäschtli?|ein Küchenschränklein|ein Kuchenblech|ein Vogelhaus|ein Knopf|
Was ist ein Müntschi?|ein Kuss|eine Münze|ein kleiner Mund|eine Katze|So sagt man in Bern.
Was ist eine Gigampfi?|eine Wippe|eine Giesskanne|eine Handtasche|ein Dampfer|
Was ist ein Bünzli?|ein Spiesser|ein Brötchen|ein Kaninchen|ein Bündel|
Was ist ein Estrich im Haus?|der Dachboden|der Keller|der Gang|der Balkon|In Deutschland ist es ein Bodenbelag.
Was ist ein Töff?|ein Motorrad|ein Traktor|ein Topf|ein Schwächling|
Was ist ein Traktandum?|ein Punkt der Tagesordnung|ein Landgerät|ein Vertrag|ein Abendmahl|
Was sind Peperoni auf dem Schweizer Markt?|Paprikaschoten|scharfe Würste|kleine Gurken|Pfefferkörner|
Was isst man zum Znüni?|einen Imbiss am Vormittag|das Abendessen|das Mittagessen|einen Mitternachtshappen|
Was ist ein Rüebli?|eine Karotte|eine Rübe für Kühe|ein Radieschen|ein Raubtier|
Was heisst «es schiffet»?|es regnet stark|jemand rudert|es schneit|es windet|
Was ist ein Nuggi?|ein Schnuller|ein Bonbon|ein Goldklumpen|ein Nickerchen|
Was ist ein Trottinett?|ein Tretroller|ein Gehsteig|ein Pferdewagen|ein Tanz|
Was ist in Basel ein Bebbi-Sagg?|ein Abfallsack|ein Rucksack|ein Schlafsack|ein Geldsack|
Was bedeutet «poschte»?|einkaufen|Briefe verschicken|kochen|aufräumen|
Was ist ein Gschtältli?|ein Klettergurt|eine Gestalt|ein Geschenk|ein Kleiderbügel|
Was ist ein Hahnenburger?|Leitungswasser|ein Poulet im Brot|ein Bauer|ein Wetterhahn|
Was ist ein Lismer?|ein gestrickter Pullover|ein Leser|ein Lift|ein Kuchen|
Was heisst «Grüezi mitenand»?|guten Tag zusammen|gute Nacht|auf Wiedersehen|danke schön|
Was ist ein Schoggistängeli?|ein Schokoladenstab|ein Regenschirm|ein Tannenzweig|ein Trinkhalm|
Was bedeutet «gäng wie gäng»?|wie immer|Schritt für Schritt|nie wieder|ganz schnell|So sagt man in Bern.
Was ist ein Hosensack?|eine Hosentasche|ein Wäschesack|eine alte Hose|ein Rucksack|`};
W.Quiz = {themen: Object.keys(D), D: Object.fromEntries(Object.entries(D).map(([k, t]) => [k, t.split('\n').map((z, i) => { const a = z.split('|'); return {id: k[0] + k[1] + i, k, f: a[0], r: a[1], a: a.slice(1, 5), e: a[5] || ''}; })]))};
W.Quiz.alle = Object.values(W.Quiz.D).flat();
})(window);
