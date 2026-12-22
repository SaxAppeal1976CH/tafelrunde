// Texte zum Geburtstag: Sternzeichen, Aszendent, Mond, Zahlen, chinesische Tiere, Maya, Geburtsorte, Sterne. Alle Texte selbst geschrieben.
(function () {
'use strict';
const ELEMENT = [
  {n: 'Feuer', f: '#ff8a4a', d: '#c2501c', t: 'Tatendrang und Begeisterung'},
  {n: 'Erde', f: '#9ccb6a', d: '#5b7f2c', t: 'Geduld und Sinn fürs Machbare'},
  {n: 'Luft', f: '#ffe08a', d: '#a8842a', t: 'Neugier und Austausch'},
  {n: 'Wasser', f: '#6fb4ff', d: '#2f6bb0', t: 'Gefühl und Vorstellungskraft'}
];
// n Name, im «steht im …», ab Zeitraum, herr Planet, wort Eigenschaften, S Sonne, A Aszendent, M Mond, w Zeichen als Linien
const ZEICHEN = [
  {n: 'Widder', im: 'im Widder', ab: '21. März – 20. April', herr: 'Mars', wort: 'mutig, direkt, schnell',
    S: 'Du gehst voran. Wo andere noch überlegen, hast du schon angefangen. Du sagst, was du denkst, und bist selten lange böse. Geduld übst du noch.',
    A: 'Auf andere wirkst du wach, sportlich und geradeaus. Du gehst auf Neues einfach zu und wartest nicht, bis dich jemand fragt.', M: 'Gefühle kommen bei dir schnell und ehrlich. Was dich ärgert, muss raus. Danach ist es wieder gut.',
    w: 'M12 21V10M12 10C12 5 9.500 3 7.200 3 4.900 3 4 4.800 4 6.300 4 8 5.200 9 6.300 9M12 10C12 5 14.500 3 16.800 3 19.100 3 20 4.800 20 6.300 20 8 18.800 9 17.700 9'},
  {n: 'Stier', im: 'im Stier', ab: '21. April – 20. Mai', herr: 'Venus', wort: 'ruhig, treu, geniesserisch',
    S: 'Auf dich ist Verlass. Du baust lieber langsam und gut als schnell und wacklig. Gutes Essen, schöne Dinge und ein ruhiger Platz bedeuten dir viel. Umstimmen lässt du dich nicht leicht.',
    A: 'Du wirkst ruhig, warm und bodenständig. In deiner Nähe entspannen sich die Leute. Drängen lässt du dich nicht.', M: 'Du brauchst Sicherheit und Vertrautes. Nähe, Natur und gutes Essen bringen dich ins Gleichgewicht.',
    w: 'M5 3C6 7.500 9 9.500 12 9.500S18 7.500 19 3M17.500 15A5.500 5.500 0 1 1 6.500 15 5.500 5.500 0 1 1 17.500 15'},
  {n: 'Zwillinge', im: 'in den Zwillingen', ab: '21. Mai – 21. Juni', herr: 'Merkur', wort: 'neugierig, gesprächig, wendig',
    S: 'Dein Kopf ist immer unterwegs. Du interessierst dich für alles, verbindest Leute und findest für jede Lage ein Wort. Langeweile ist dein grösster Gegner.',
    A: 'Du wirkst jung, beweglich und gesprächig. Mit dir kommt man sofort ins Reden. Oft machst du zwei Dinge gleichzeitig.', M: 'Du verstehst deine Gefühle, indem du darüber sprichst. Ein gutes Gespräch hilft dir mehr als Ruhe.',
    w: 'M5 4C8.500 6 15.500 6 19 4M5 20C8.500 18 15.500 18 19 20M9 5.300V18.700M15 5.300V18.700'},
  {n: 'Krebs', im: 'im Krebs', ab: '22. Juni – 22. Juli', herr: 'Mond', wort: 'fürsorglich, feinfühlig, zäh',
    S: 'Deine Familie und dein Zuhause sind dein Hafen. Du spürst, wie es anderen geht, bevor sie etwas sagen. Aussen eine feste Schale, innen ein weiches Herz.',
    A: 'Du wirkst freundlich und eher zurückhaltend. Erst wenn du jemandem vertraust, zeigst du dich ganz. Dann aber richtig.', M: 'Dein Mond ist hier zu Hause. Du fühlst tief, vergisst kaum etwas und kümmerst dich gern um deine Liebsten.',
    w: 'M9.500 9A2.700 2.700 0 1 1 4.100 9 2.700 2.700 0 1 1 9.500 9M4.100 8.500C5.500 4.500 14 3.500 20 7M14.500 15A2.700 2.700 0 1 1 19.900 15 2.700 2.700 0 1 1 14.500 15M19.900 15.500C18.500 19.500 10 20.500 4 17'},
  {n: 'Löwe', im: 'im Löwen', ab: '23. Juli – 23. August', herr: 'Sonne', wort: 'herzlich, stolz, grosszügig',
    S: 'Du bringst Wärme und gute Laune mit. Du gibst gern, übernimmst Verantwortung und freust dich über ehrlichen Applaus. Klein machen lässt du dich nicht.',
    A: 'Wenn du den Raum betrittst, merkt man es. Du wirkst selbstsicher, herzlich und ein wenig königlich.', M: 'Du willst mit ganzem Herzen lieben und geliebt werden. Lob tut dir gut, Kälte gar nicht.',
    w: 'M9 14.500A2.700 2.700 0 1 1 3.600 14.500 2.700 2.700 0 1 1 9 14.500M8.500 13C7 10 6 8.500 6 7 6 4.500 8.500 3 11.200 3 14.200 3 16.500 5 16.500 8 16.500 11.500 13.500 14.500 13.500 18 13.500 20 14.800 21 16.500 21 18.200 21 19.500 20 20 18.500'},
  {n: 'Jungfrau', im: 'in der Jungfrau', ab: '24. August – 23. September', herr: 'Merkur', wort: 'genau, hilfsbereit, klug',
    S: 'Du siehst, was anderen entgeht. Du arbeitest sauber, denkst mit und hilfst, ohne grosse Worte zu machen. Mit dir selbst bist du manchmal zu streng.',
    A: 'Du wirkst aufmerksam, gepflegt und ein wenig zurückhaltend. Du schaust zuerst genau hin, bevor du etwas sagst.', M: 'Ordnung beruhigt dich. Du zeigst deine Zuneigung, indem du dich um die kleinen Dinge kümmerst.',
    w: 'M3 5C4.500 5 5 6 5 7.500V18M5 8C5.500 6 6.500 5 7.700 5 9.200 5 9.800 6.200 9.800 8V18M9.800 8C10.300 6 11.300 5 12.500 5 14 5 14.600 6.200 14.600 8V17C14.600 19.500 16 21 18.500 21.500M14.600 10.500C15.500 9 16.500 8.500 17.600 8.500 19.200 8.500 20 9.800 20 11.500 20 15.500 16.500 18.500 12.500 21'},
  {n: 'Waage', im: 'in der Waage', ab: '24. September – 23. Oktober', herr: 'Venus', wort: 'freundlich, gerecht, stilvoll',
    S: 'Du suchst das Gleichgewicht. Du hörst beide Seiten an, vermittelst und hast ein gutes Auge für alles Schöne. Entscheidungen dürfen bei dir etwas länger dauern.',
    A: 'Du wirkst charmant, höflich und stilsicher. Man fühlt sich bei dir willkommen. Streit gehst du lieber aus dem Weg.', M: 'Dir geht es gut, wenn es den anderen gut geht. Du brauchst Harmonie und Menschen um dich.',
    w: 'M4 20H20M4 16H9.500C7.800 14.800 6.800 13 6.800 11 6.800 7.900 9.100 5.500 12 5.500S17.200 7.900 17.200 11C17.200 13 16.200 14.800 14.500 16H20'},
  {n: 'Skorpion', im: 'im Skorpion', ab: '24. Oktober – 22. November', herr: 'Pluto', wort: 'tief, entschlossen, treu',
    S: 'Halbe Sachen gibt es bei dir nicht. Du gehst den Dingen auf den Grund und merkst sofort, wenn etwas nicht stimmt. Wer dein Vertrauen hat, hat es fürs Leben.',
    A: 'Du wirkst ruhig und durchdringend zugleich. Dein Blick sagt oft mehr als deine Worte. Ein kleines Geheimnis bleibt immer.', M: 'Du fühlst alles oder nichts. Was in dir vorgeht, zeigst du nur wenigen Menschen.',
    w: 'M3 5C4.500 5 5 6 5 7.500V18M5 8C5.500 6 6.500 5 7.700 5 9.200 5 9.800 6.200 9.800 8V18M9.800 8C10.300 6 11.300 5 12.500 5 14 5 14.600 6.200 14.600 8V17C14.600 19.300 15.800 20.500 17.500 20.500 19 20.500 20.100 19.500 20.600 17.800M17.900 18.900L20.700 17.500 22 20.200'},
  {n: 'Schütze', im: 'im Schützen', ab: '23. November – 21. Dezember', herr: 'Jupiter', wort: 'offen, fröhlich, freiheitsliebend',
    S: 'Du brauchst Weite. Reisen, Ideen und neue Menschen geben dir Kraft. Du siehst meistens das Gute und bringst andere zum Lachen. Deine Ehrlichkeit trifft manchmal mitten ins Ziel.',
    A: 'Du wirkst offen, fröhlich und unternehmungslustig. Mit dir hat man das Gefühl, gleich gehe eine Reise los.', M: 'Dein Herz braucht Freiheit und Hoffnung. Eingesperrt fühlst du dich nie lange, du findest immer einen Weg.',
    w: 'M4 20L20 4M12 4H20V12M6.500 11.500L12.500 17.500'},
  {n: 'Steinbock', im: 'im Steinbock', ab: '22. Dezember – 20. Januar', herr: 'Saturn', wort: 'ausdauernd, ernsthaft, verlässlich',
    S: 'Du gehst deinen Weg, Schritt für Schritt, bis ganz nach oben. Du übernimmst Verantwortung und hältst dein Wort. Dein trockener Humor überrascht viele.',
    A: 'Du wirkst ernst, erfahren und verlässlich. Mit den Jahren wirst du immer lockerer.', M: 'Du behältst deine Gefühle eher für dich. Du zeigst Liebe, indem du da bist und anpackst.',
    w: 'M3.500 5C5.500 5 6.500 6.500 6.500 9V16M6.500 9.500C7 6.500 8.700 5 10.500 5 12.500 5 13.300 6.500 13.300 9V16.500C13.300 19.500 11.800 21 9.500 21M13.300 15A3.400 3.400 0 1 1 16.700 18.400C15 18.400 13.600 17.300 13.300 15'},
  {n: 'Wassermann', im: 'im Wassermann', ab: '21. Januar – 19. Februar', herr: 'Uranus', wort: 'erfinderisch, eigenständig, frei',
    S: 'Du denkst voraus und machst es auf deine Art. Technik, Ideen und gute Freunde sind dir wichtig. Regeln sind für dich Vorschläge, die man verbessern kann.',
    A: 'Du wirkst originell und freundlich, aber nie wie alle anderen. Man merkt rasch, dass du deinen eigenen Kopf hast.', M: 'Du brauchst Raum für dich. Gefühle betrachtest du zuerst mit etwas Abstand, dann findest du ungewöhnliche Lösungen.',
    w: 'M3 10L6.600 6.500 9 10 12.600 6.500 15 10 18.600 6.500 21 10M3 17L6.600 13.500 9 17 12.600 13.500 15 17 18.600 13.500 21 17'},
  {n: 'Fische', im: 'in den Fischen', ab: '20. Februar – 20. März', herr: 'Neptun', wort: 'verträumt, mitfühlend, fantasievoll',
    S: 'Du spürst Stimmungen, die andere gar nicht bemerken. Fantasie, Musik und Mitgefühl sind deine Stärken. Ab und zu musst du aus dem Traum zurück auf festen Boden.',
    A: 'Du wirkst sanft, verträumt und schwer zu fassen. Menschen erzählen dir rasch, was sie bewegt.', M: 'Du fühlst mit allem mit. Darum brauchst du Zeiten ganz für dich, am besten am Wasser oder mit Musik.',
    w: 'M5.500 3.500C9.500 8 9.500 16 5.500 20.500M18.500 3.500C14.500 8 14.500 16 18.500 20.500M4.500 12H19.500'}
];
const PLANET = {
  sonne: {n: 'Sonne', thema: 'Dein Kern', w: 'M20 12A8 8 0 1 1 4 12 8 8 0 1 1 20 12M12.900 12A.9.9 0 1 1 11.100 12 .9.9 0 1 1 12.900 12'},
  mond: {n: 'Mond', thema: 'Deine Gefühle', w: 'M15.500 3.500A9 9 0 1 0 15.500 20.500 10.500 10.500 0 0 1 15.500 3.500Z'},
  merkur: {n: 'Merkur', thema: 'Denken und Reden', w: 'M16 10.500A4 4 0 1 1 8 10.500 4 4 0 1 1 16 10.500M12 14.500V21.500M9 18.300H15M8 2.500C8.500 5 10 6.500 12 6.500S15.500 5 16 2.500'},
  venus: {n: 'Venus', thema: 'Liebe und Geschmack', w: 'M17 8.500A5 5 0 1 1 7 8.500 5 5 0 1 1 17 8.500M12 13.500V21.500M8.500 17.500H15.500'},
  mars: {n: 'Mars', thema: 'Tatkraft', w: 'M15 14.500A5.500 5.500 0 1 1 4 14.500 5.500 5.500 0 1 1 15 14.500M13.500 10.500L20 4M14.800 4H20V9.200'},
  jupiter: {n: 'Jupiter', thema: 'Glück und Wachstum', w: 'M5 7C5.500 4.500 7 3.500 8.800 3.500 11 3.500 12.300 5.200 12.300 7.500 12.300 11 9 14 5 16H19.500M16 5V21'},
  saturn: {n: 'Saturn', thema: 'Ausdauer', w: 'M8 3V16M5 6.500H12M8 11.500C9 9.800 10.500 9 12.300 9 14.800 9 16.500 10.700 16.500 13 16.500 16 13.500 17 13.500 19.300 13.500 20.500 14.300 21 15.300 21 16.300 21 17 20.500 17.300 19.600'},
  uranus: {n: 'Uranus', thema: 'Freiheit', w: 'M12 3V15.500M6 3V12M18 3V12M6 7.500H18M14.500 18A2.500 2.500 0 1 1 9.500 18 2.500 2.500 0 1 1 14.500 18'},
  neptun: {n: 'Neptun', thema: 'Träume', w: 'M12 3V21M5 5C5 11 8 14 12 14S19 11 19 5M8.500 18H15.500'},
  pluto: {n: 'Pluto', thema: 'Wandel', w: 'M7 21V3H13A4.700 4.700 0 0 1 13 12.400H7M7 21H16'},
  knoten: {n: 'Mondknoten', thema: 'Lebensaufgabe', w: 'M8.200 16.500C5.200 14.300 4.300 11 5.400 8.200 6.500 5.300 9 3.500 12 3.500S17.500 5.300 18.600 8.200C19.700 11 18.800 14.300 15.800 16.500M10.200 18.500A2.200 2.200 0 1 1 5.800 18.500 2.200 2.200 0 1 1 10.200 18.500M18.200 18.500A2.200 2.200 0 1 1 13.800 18.500 2.200 2.200 0 1 1 18.200 18.500'},
  lilith: {n: 'Lilith', thema: 'Ursprüngliche Kraft', w: 'M15.500 3A6 6 0 1 0 15.500 14.500 7.200 7.200 0 0 1 15.500 3ZM10.500 15V21.500M7 18.500H14'},
  chiron: {n: 'Chiron', thema: 'Wunde und Heilung', w: 'M12 3V15.500M12 9.500L17 4.500M12 9.500L17 14.500M15 18.500A3 3 0 1 1 9 18.500 3 3 0 1 1 15 18.500'}
};
// Erklärungen für die Legende beim grossen Horoskop-Rad
const PLANETLANG = {
  sonne: 'Die Sonne zeigt deinen Kern: was dir Kraft gibt und wofür du leuchten willst. Ihr Zeichen ist dein Sternzeichen.',
  mond: 'Der Mond steht für Gefühle und Bedürfnisse. Er zeigt, was dir Geborgenheit gibt und wie du dich erholst.',
  merkur: 'Merkur steht für Denken, Lernen und Reden. Er zeigt, wie du Dinge verstehst und erklärst.',
  venus: 'Venus steht für Liebe, Schönheit und Genuss. Sie zeigt, was dir gefällt und wie du Nähe zeigst.',
  mars: 'Mars steht für Kraft, Mut und Willen. Er zeigt, wie du anpackst und dich durchsetzt.',
  jupiter: 'Jupiter steht für Wachstum, Vertrauen und Sinn. Wo er steht, fällt dir vieles leicht.',
  saturn: 'Saturn steht für Ausdauer, Regeln und Verantwortung. Wo er steht, lernst du langsam, aber gründlich.',
  uranus: 'Uranus steht für Freiheit, neue Ideen und plötzliche Wechsel. Er braucht 84 Jahre für eine Runde und prägt ganze Jahrgänge.',
  neptun: 'Neptun steht für Träume, Fantasie und Mitgefühl. Er braucht 165 Jahre für eine Runde und prägt eine ganze Generation.',
  pluto: 'Pluto steht für tiefe Wandlung und innere Kraft. Er braucht 248 Jahre für eine Runde und prägt eine ganze Generation.',
  knoten: 'Der Mondknoten ist kein Himmelskörper. Er ist der Punkt, an dem die Mondbahn die Sonnenbahn von Süden nach Norden kreuzt. Nur in seiner Nähe gibt es Finsternisse. In der Astrologie zeigt er, wohin du wachsen willst. Der Südknoten gegenüber steht für das, was du schon mitbringst.',
  lilith: 'Lilith, auch Schwarzer Mond genannt, ist der Punkt, an dem die Mondbahn am weitesten von der Erde wegführt. Gerechnet ist der mittlere Punkt. In der Astrologie steht sie für Wildes und Eigenes, das sich nicht zähmen lässt.',
  chiron: 'Chiron ist ein Brocken aus Eis und Gestein zwischen Saturn und Uranus, 1977 entdeckt. Er braucht rund 50 Jahre für eine Runde. In der Astrologie steht er für eine alte Wunde und die Kraft, daraus zu lernen und anderen zu helfen.'
};
const HAUSLANG = [
  'Es beginnt beim Aszendenten und zeigt, wie du auftrittst und Neues anpackst.',
  'Es zeigt, was dir gehört und was dir Sicherheit gibt: Geld, Besitz und deine Talente.',
  'Es steht für Lernen, Reden und kurze Wege, für Geschwister und Nachbarn.',
  'Es beginnt bei der Himmelstiefe und steht für Herkunft, Familie und Zuhause.',
  'Es steht für Freude, Spiel, Kreativität, Verliebtsein und Kinder.',
  'Es steht für Alltag, Arbeit, Ordnung und Gesundheit.',
  'Es beginnt beim Deszendenten und steht für Partnerschaft und alle engen Beziehungen.',
  'Es steht für tiefe Bindungen, Geteiltes, Krisen und Neuanfang.',
  'Es steht für Reisen, Weltbild, Glaube und alles, was den Horizont weitet.',
  'Es beginnt bei der Himmelsmitte und steht für Beruf, Ziele und deinen Platz in der Welt.',
  'Es steht für Freunde, Gruppen und Wünsche für die Zukunft.',
  'Es steht für Rückzug, Stille, Träume und das, was im Verborgenen wirkt.'
];
const ACHSE = {
  AC: ['Aszendent', 'Das Zeichen, das bei der Geburt im Osten aufging. Es zeigt, wie du auf andere wirkst und wie du Neues anfängst.'],
  DC: ['Deszendent', 'Der Punkt gegenüber dem Aszendenten, im Westen. Er zeigt, was du bei anderen Menschen suchst.'],
  MC: ['Himmelsmitte', 'Der höchste Punkt der Sonnenbahn über dem Geburtsort. Er steht für Ziele, Beruf und Ansehen.'],
  IC: ['Himmelstiefe', 'Der Punkt gegenüber der Himmelsmitte, ganz unten. Er steht für Wurzeln, Familie und Zuhause.']
};
const KREUZ = [['kardinal', 'Es beginnt eine Jahreszeit. Kardinale Zeichen ergreifen gern die Initiative.'], ['fix', 'Die Jahreszeit steht in voller Kraft. Fixe Zeichen sind beständig und ausdauernd.'], ['veränderlich', 'Die Jahreszeit geht zu Ende. Veränderliche Zeichen sind beweglich und passen sich an.']];
const HAUS = ['Ich selbst', 'Besitz', 'Austausch', 'Zuhause', 'Freude', 'Alltag', 'Partner', 'Wandel', 'Ferne', 'Beruf', 'Freunde', 'Stille'];
const ASPEKT = {konjunktion: ['stehen zusammen', '#b98a2e'], sextil: ['helfen einander', '#3f7fc4'], trigon: ['verstehen sich gut', '#3f7fc4'], quadrat: ['reiben sich', '#c4472f'], opposition: ['stehen sich gegenüber', '#c4472f']};

const ZAHL = {
  1: ['Der Anfang', 'Du gehst eigene Wege und führst gern. Du brauchst Aufgaben, die du selbst gestalten kannst.'],
  2: ['Das Miteinander', 'Du vermittelst, hörst zu und machst aus Einzelnen ein Team. Dein Feingefühl ist deine Stärke.'],
  3: ['Die Freude', 'Du steckst andere mit deiner guten Laune an. Reden, Erzählen und Gestalten liegen dir.'],
  4: ['Das Fundament', 'Du baust Dinge, die halten. Ordnung, Fleiss und Verlässlichkeit zeichnen dich aus.'],
  5: ['Die Freiheit', 'Du liebst Abwechslung und Bewegung. Neues macht dich lebendig, Stillstand nicht.'],
  6: ['Die Fürsorge', 'Du bist für andere da. Familie, Schönheit und Gerechtigkeit sind dir wichtig.'],
  7: ['Die Suche', 'Du willst verstehen, was hinter den Dingen steckt. Zeit für dich gibt dir Kraft.'],
  8: ['Die Kraft', 'Du denkst gross und setzt Ideen um. Geld, Verantwortung und Gerechtigkeit sind deine Themen.'],
  9: ['Die Weite', 'Du hast ein grosses Herz und siehst das Ganze. Du gibst gern weiter, was du gelernt hast.'],
  11: ['Meisterzahl: die Eingebung', 'Du spürst Dinge, bevor sie jemand ausspricht, und kannst andere begeistern. Darunter liegt die 2, das Miteinander.'],
  22: ['Meisterzahl: der Baumeister', 'Du kannst aus grossen Träumen etwas Festes machen. Darunter liegt die 4, das Fundament.'],
  33: ['Meisterzahl: der Lehrer', 'Du hilfst und erklärst mit Herz. Darunter liegt die 6, die Fürsorge.']
};
const JAHR = {1: 'Neues beginnen', 2: 'Geduld und Zusammenarbeit', 3: 'Freude und Ausdruck', 4: 'Ordnung und Aufbau', 5: 'Bewegung und Veränderung', 6: 'Familie und Zuhause', 7: 'Ruhe und Nachdenken', 8: 'Ernte und Erfolg', 9: 'Aufräumen und loslassen'};

const TIER = [
  ['Ratte', 'klug, sparsam, findig'], ['Büffel', 'stark, geduldig, treu'], ['Tiger', 'mutig, stürmisch, grosszügig'], ['Hase', 'sanft, umsichtig, stilvoll'], ['Drache', 'kraftvoll, stolz, begeisternd'], ['Schlange', 'weise, ruhig, tiefgründig'],
  ['Pferd', 'lebhaft, frei, fleissig'], ['Ziege', 'friedlich, schöpferisch, mitfühlend'], ['Affe', 'schlau, witzig, geschickt'], ['Hahn', 'genau, offen, fleissig'], ['Hund', 'treu, ehrlich, hilfsbereit'], ['Schwein', 'gutmütig, ehrlich, geniesserisch']
];
const STOFF = ['Holz', 'Feuer', 'Erde', 'Metall', 'Wasser'];
const MAYA = [['Imix', 'Krokodil'], ['Ik', 'Wind'], ['Akbal', 'Nacht'], ['Kan', 'Mais'], ['Chicchan', 'Schlange'], ['Cimi', 'Verwandlung'], ['Manik', 'Hirsch'], ['Lamat', 'Stern'], ['Muluc', 'Wasser'], ['Oc', 'Hund'], ['Chuen', 'Affe'], ['Eb', 'Weg'], ['Ben', 'Schilf'], ['Ix', 'Jaguar'], ['Men', 'Adler'], ['Cib', 'Eule'], ['Caban', 'Erde'], ['Etznab', 'Feuerstein'], ['Cauac', 'Sturm'], ['Ahau', 'Sonne']];
const STEIN = ['Granat', 'Amethyst', 'Aquamarin', 'Diamant', 'Smaragd', 'Perle', 'Rubin', 'Peridot', 'Saphir', 'Opal', 'Topas', 'Türkis'];
const STEINF = ['#a3202e', '#8a4fc4', '#7fd3e6', '#dfeffa', '#1f9d5a', '#f3ead9', '#d01c44', '#a8cf3c', '#2a4fc0', '#bfe6e0', '#e8a02c', '#35b7b0'];
const BLUME = ['Nelke', 'Veilchen', 'Osterglocke', 'Gänseblümchen', 'Maiglöckchen', 'Rose', 'Rittersporn', 'Gladiole', 'Aster', 'Ringelblume', 'Chrysantheme', 'Christrose'];
const WOCHE = [['Sonntag', 'der Sonne'], ['Montag', 'dem Mond'], ['Dienstag', 'dem Mars'], ['Mittwoch', 'dem Merkur'], ['Donnerstag', 'dem Jupiter'], ['Freitag', 'der Venus'], ['Samstag', 'dem Saturn']];

// Heller Stern, Sternbild, Entfernung in Lichtjahren (Wikipedia, Stand Dezember 2026)
const STERN = [['Alpha Centauri', 'Zentaur, von der Schweiz aus nie zu sehen', 4.3], ['Sirius', 'Grosser Hund', 8.6], ['Prokyon', 'Kleiner Hund', 11.5], ['Atair', 'Adler', 16.7], ['Achird', 'Kassiopeia', 19.3], ['Wega', 'Leier', 25], ['Tabit', 'Orion', 26.3], ['Chara', 'Jagdhunde', 27.5], ['Pollux', 'Zwillinge', 33.7], ['Zeta im Herkules', 'Herkules', 35.2], ['Arktur', 'Bärenhüter', 36.7], ['Porrima', 'Jungfrau', 38.6], ['Capella', 'Fuhrmann', 42.9], ['Errai', 'Kepheus', 45], ['Ras Alhague', 'Schlangenträger', 46.7], ['Kastor', 'Zwillinge', 49.1], ['Caph', 'Kassiopeia', 54.7], ['Zosma', 'Löwe', 58.4], ['Hamal', 'Widder', 65.8], ['Aldebaran', 'Stier', 67], ['Aljanah', 'Schwan', 72.7], ['Gemma', 'Nördliche Krone', 75], ['Regulus', 'Löwe', 79.3], ['Alioth', 'Grosser Wagen', 82.6], ['Algol', 'Perseus', 94], ['Diphda', 'Walfisch', 96.3], ['Alhena', 'Zwillinge', 109], ['Kochab', 'Kleiner Wagen', 130.9]];
const sternZu = alter => STERN.reduce((a, b) => Math.abs(b[2] - alter) < Math.abs(a[2] - alter) ? b : a);

// ---------- Geburtsorte: Name|Breite|Länge, je Gruppe und Zeitzone ----------
const ORTE = [];
const dazu = (gruppe, land, zone, text) => text.split(',').forEach(x => { const [n, lat, lon, z] = x.trim().split('|'); ORTE.push({id: n + (land ? ', ' + land : ''), name: n, land, zone: z || zone, lat: +lat, lon: +lon, gruppe}); });
dazu('ch', '', 'Europe/Zurich', `Aarau|47.39|8.05, Altdorf|46.88|8.64, Appenzell|47.33|9.41, Arbon|47.52|9.43, Baar|47.2|8.53, Baden|47.47|8.31, Basel|47.56|7.59, Bellinzona|46.19|9.02, Bern|46.95|7.45, Biel|47.14|7.25, Brig|46.32|7.99, Brugg|47.48|8.21, Bülach|47.52|8.54, Bulle|46.62|7.06, Burgdorf|47.06|7.62, Chur|46.85|9.53, Davos|46.8|9.84, Delsberg|47.36|7.34, Einsiedeln|47.13|8.75, Frauenfeld|47.56|8.9, Freiburg|46.81|7.16, Genf|46.2|6.14, Glarus|47.04|9.07, Grenchen|47.19|7.4, Herisau|47.39|9.28, Interlaken|46.69|7.87, Kreuzlingen|47.65|9.17, La Chaux-de-Fonds|47.1|6.83, Langenthal|47.21|7.79, Langnau|46.94|7.79, Laufen|47.42|7.5, Lausanne|46.52|6.63, Lenzburg|47.39|8.18, Liestal|47.48|7.73, Locarno|46.17|8.8, Lugano|46.01|8.96, Luzern|47.05|8.31, Martigny|46.1|7.07, Menziken|47.24|8.19, Montreux|46.43|6.91, Muri|47.27|8.34, Neuenburg|46.99|6.93, Olten|47.35|7.9, Rapperswil|47.23|8.82, Rheinfelden|47.55|7.79, Rorschach|47.48|9.49, Samedan|46.53|9.87, Sarnen|46.9|8.25, Schaffhausen|47.7|8.63, Schwyz|47.02|8.65, Sitten|46.23|7.36, Solothurn|47.21|7.54, St. Gallen|47.42|9.37, Stans|46.96|8.37, Sursee|47.17|8.11, Thun|46.76|7.63, Uster|47.35|8.72, Uznach|47.22|8.98, Visp|46.29|7.88, Wattwil|47.3|9.09, Wil|47.46|9.04, Willisau|47.12|7.99, Winterthur|47.5|8.72, Wolhusen|47.06|8.07, Yverdon|46.78|6.64, Zofingen|47.29|7.95, Zug|47.17|8.52, Zürich|47.38|8.54`);
dazu('nah', 'Deutschland', 'Europe/Berlin', 'Berlin|52.52|13.4, Bremen|53.08|8.8, Dresden|51.05|13.74, Düsseldorf|51.23|6.77, Essen|51.46|7.01, Frankfurt|50.11|8.68, Freiburg im Breisgau|48|7.85, Friedrichshafen|47.65|9.48, Hamburg|53.55|9.99, Hannover|52.37|9.73, Karlsruhe|49.01|8.4, Kiel|54.32|10.12, Köln|50.94|6.96, Konstanz|47.66|9.18, Leipzig|51.34|12.37, Lörrach|47.61|7.66, Mannheim|49.49|8.47, München|48.14|11.58, Nürnberg|49.45|11.08, Rostock|54.09|12.14, Saarbrücken|49.24|6.99, Singen|47.76|8.84, Stuttgart|48.78|9.18, Ulm|48.4|9.99, Waldshut|47.62|8.21');
dazu('nah', 'Österreich', 'Europe/Vienna', 'Bregenz|47.5|9.75, Feldkirch|47.24|9.6, Graz|47.07|15.44, Innsbruck|47.27|11.39, Klagenfurt|46.62|14.31, Linz|48.31|14.29, Salzburg|47.8|13.04, Wien|48.21|16.37');
dazu('nah', 'Liechtenstein', 'Europe/Vaduz', 'Vaduz|47.14|9.52');
dazu('nah', 'Italien', 'Europe/Rome', 'Aosta|45.74|7.32, Bari|41.12|16.87, Bologna|44.49|11.34, Bozen|46.5|11.35, Cagliari|39.22|9.12, Catania|37.5|15.09, Como|45.81|9.08, Florenz|43.77|11.26, Genua|44.41|8.93, Lecce|40.35|18.17, Mailand|45.46|9.19, Neapel|40.85|14.27, Palermo|38.12|13.36, Rom|41.9|12.5, Turin|45.07|7.69, Triest|45.65|13.77, Udine|46.06|13.24, Venedig|45.44|12.32, Verona|45.44|10.99');
dazu('nah', 'Frankreich', 'Europe/Paris', 'Annecy|45.9|6.13, Belfort|47.64|6.86, Besançon|47.24|6.02, Bordeaux|44.84|-0.58, Colmar|48.08|7.36, Dijon|47.32|5.04, Lille|50.63|3.06, Lyon|45.76|4.84, Marseille|43.3|5.37, Mülhausen|47.75|7.34, Nantes|47.22|-1.55, Nizza|43.7|7.27, Paris|48.86|2.35, Strassburg|48.57|7.75, Toulouse|43.6|1.44');
const EU = [['Albanien', 'Europe/Tirane', 'Tirana|41.33|19.82'], ['Belgien', 'Europe/Brussels', 'Brüssel|50.85|4.35'], ['Bosnien', 'Europe/Sarajevo', 'Banja Luka|44.77|17.19, Sarajevo|43.86|18.41'], ['Bulgarien', 'Europe/Sofia', 'Sofia|42.7|23.32'], ['Dänemark', 'Europe/Copenhagen', 'Kopenhagen|55.68|12.57'], ['Finnland', 'Europe/Helsinki', 'Helsinki|60.17|24.94'], ['Griechenland', 'Europe/Athens', 'Athen|37.98|23.73, Thessaloniki|40.64|22.94'], ['Grossbritannien', 'Europe/London', 'Edinburgh|55.95|-3.19, London|51.51|-0.13, Manchester|53.48|-2.24'], ['Irland', 'Europe/Dublin', 'Dublin|53.35|-6.26'], ['Island', 'Atlantic/Reykjavik', 'Reykjavik|64.15|-21.94'], ['Kosovo', 'Europe/Belgrade', 'Pristina|42.66|21.17, Prizren|42.21|20.74'], ['Kroatien', 'Europe/Zagreb', 'Split|43.51|16.44, Zagreb|45.81|15.98'], ['Luxemburg', 'Europe/Luxembourg', 'Luxemburg|49.61|6.13'], ['Niederlande', 'Europe/Amsterdam', 'Amsterdam|52.37|4.9, Rotterdam|51.92|4.48'], ['Nordmazedonien', 'Europe/Skopje', 'Skopje|42|21.43'], ['Norwegen', 'Europe/Oslo', 'Bergen|60.39|5.32, Oslo|59.91|10.75, Tromsö|69.65|18.96'], ['Polen', 'Europe/Warsaw', 'Danzig|54.35|18.65, Krakau|50.06|19.94, Warschau|52.23|21.01'], ['Portugal', 'Europe/Lisbon', 'Braga|41.55|-8.43, Lissabon|38.72|-9.14, Porto|41.15|-8.61'], ['Rumänien', 'Europe/Bucharest', 'Bukarest|44.43|26.1'], ['Russland', 'Europe/Moscow', 'Moskau|55.76|37.62, St. Petersburg|59.94|30.31'], ['Schweden', 'Europe/Stockholm', 'Göteborg|57.71|11.97, Stockholm|59.33|18.07'], ['Serbien', 'Europe/Belgrade', 'Belgrad|44.79|20.45, Novi Sad|45.25|19.85'], ['Slowakei', 'Europe/Bratislava', 'Bratislava|48.15|17.11'], ['Slowenien', 'Europe/Ljubljana', 'Ljubljana|46.06|14.51'], ['Spanien', 'Europe/Madrid', 'Barcelona|41.39|2.17, La Coruña|43.36|-8.41, Madrid|40.42|-3.7, Málaga|36.72|-4.42, Palma|39.57|2.65, Sevilla|37.39|-5.98, Valencia|39.47|-0.38, Teneriffa|28.47|-16.25|Atlantic/Canary'], ['Tschechien', 'Europe/Prague', 'Brünn|49.2|16.61, Prag|50.08|14.44'], ['Türkei', 'Europe/Istanbul', 'Ankara|39.93|32.86, Antalya|36.9|30.7, Istanbul|41.01|28.98, Izmir|38.42|27.14'], ['Ukraine', 'Europe/Kiev', 'Kiew|50.45|30.52, Odessa|46.48|30.73'], ['Ungarn', 'Europe/Budapest', 'Budapest|47.5|19.04']];
EU.forEach(([l, z, t]) => dazu('eu', l, z, t));
const WELT = [['Ägypten', 'Africa/Cairo', 'Kairo|30.04|31.24'], ['Äthiopien', 'Africa/Addis_Ababa', 'Addis Abeba|9.03|38.74'], ['Afghanistan', 'Asia/Kabul', 'Kabul|34.53|69.17'], ['Argentinien', 'America/Argentina/Buenos_Aires', 'Buenos Aires|-34.6|-58.38'], ['Australien', 'Australia/Sydney', 'Brisbane|-27.47|153.03|Australia/Brisbane, Melbourne|-37.81|144.96|Australia/Melbourne, Perth|-31.95|115.86|Australia/Perth, Sydney|-33.87|151.21'], ['Brasilien', 'America/Sao_Paulo', 'Rio de Janeiro|-22.91|-43.17, Salvador|-12.97|-38.5|America/Bahia, São Paulo|-23.55|-46.63'], ['Chile', 'America/Santiago', 'Santiago|-33.45|-70.67'], ['China', 'Asia/Shanghai', 'Hongkong|22.32|114.17|Asia/Hong_Kong, Peking|39.9|116.41, Shanghai|31.23|121.47'], ['Dominikanische Republik', 'America/Santo_Domingo', 'Santo Domingo|18.49|-69.93'], ['Eritrea', 'Africa/Asmara', 'Asmara|15.32|38.93'], ['Ghana', 'Africa/Accra', 'Accra|5.6|-0.19'], ['Indien', 'Asia/Kolkata', 'Chennai|13.08|80.27, Delhi|28.61|77.21, Mumbai|19.08|72.88'], ['Indonesien', 'Asia/Jakarta', 'Jakarta|-6.21|106.85'], ['Irak', 'Asia/Baghdad', 'Bagdad|33.31|44.37'], ['Iran', 'Asia/Tehran', 'Teheran|35.69|51.39'], ['Israel', 'Asia/Jerusalem', 'Tel Aviv|32.09|34.78'], ['Japan', 'Asia/Tokyo', 'Osaka|34.69|135.5, Tokio|35.68|139.69'], ['Kanada', 'America/Toronto', 'Montreal|45.5|-73.57, Toronto|43.65|-79.38, Vancouver|49.28|-123.12|America/Vancouver'], ['Kenia', 'Africa/Nairobi', 'Nairobi|-1.29|36.82'], ['Kolumbien', 'America/Bogota', 'Bogotá|4.71|-74.07'], ['Kuba', 'America/Havana', 'Havanna|23.11|-82.37'], ['Libanon', 'Asia/Beirut', 'Beirut|33.89|35.5'], ['Marokko', 'Africa/Casablanca', 'Casablanca|33.57|-7.59'], ['Mexiko', 'America/Mexico_City', 'Mexiko-Stadt|19.43|-99.13'], ['Neuseeland', 'Pacific/Auckland', 'Auckland|-36.85|174.76'], ['Nigeria', 'Africa/Lagos', 'Lagos|6.52|3.38'], ['Pakistan', 'Asia/Karachi', 'Karatschi|24.86|67.01, Lahore|31.52|74.36'], ['Peru', 'America/Lima', 'Lima|-12.05|-77.04'], ['Philippinen', 'Asia/Manila', 'Manila|14.6|120.98'], ['Singapur', 'Asia/Singapore', 'Singapur|1.35|103.82'], ['Somalia', 'Africa/Mogadishu', 'Mogadischu|2.05|45.32'], ['Sri Lanka', 'Asia/Colombo', 'Colombo|6.93|79.86, Jaffna|9.66|80.01'], ['Südafrika', 'Africa/Johannesburg', 'Johannesburg|-26.2|28.05, Kapstadt|-33.92|18.42'], ['Südkorea', 'Asia/Seoul', 'Seoul|37.57|126.98'], ['Syrien', 'Asia/Damascus', 'Aleppo|36.2|37.13, Damaskus|33.51|36.28'], ['Thailand', 'Asia/Bangkok', 'Bangkok|13.76|100.5, Chiang Mai|18.79|98.98, Phuket|7.89|98.4'], ['Tunesien', 'Africa/Tunis', 'Tunis|36.81|10.18'], ['USA', 'America/New_York', 'Boston|42.36|-71.06, Chicago|41.88|-87.63|America/Chicago, Dallas|32.78|-96.8|America/Chicago, Denver|39.74|-104.99|America/Denver, Honolulu|21.31|-157.86|Pacific/Honolulu, Houston|29.76|-95.37|America/Chicago, Los Angeles|34.05|-118.24|America/Los_Angeles, Miami|25.76|-80.19, New York|40.71|-74.01, San Francisco|37.77|-122.42|America/Los_Angeles, Seattle|47.61|-122.33|America/Los_Angeles, Washington|38.91|-77.04'], ['Venezuela', 'America/Caracas', 'Caracas|10.48|-66.9'], ['Vietnam', 'Asia/Ho_Chi_Minh', 'Hanoi|21.03|105.85, Saigon|10.82|106.63']];
WELT.forEach(([l, z, t]) => dazu('welt', l, z, t));
const ORTGRUPPEN = [['ch', 'Schweiz'], ['nah', 'Nachbarn'], ['eu', 'Europa'], ['welt', 'Welt']];

// Asteroiden und ferne Zwergplaneten: [Name, Gruppe, Tatsache, Deutung]
const PUNKT = {
  ceres: ['Ceres', 'a', 'Der grösste Brocken im Asteroidengürtel, 940 km gross, ein Zwergplanet.', 'Fürsorge und Nahrung'],
  pallas: ['Pallas', 'a', 'Asteroid, 510 km gross, mit stark geneigter Bahn.', 'Klugheit und Weitblick'],
  juno: ['Juno', 'a', 'Asteroid, rund 250 km gross.', 'Partnerschaft und Treue'],
  vesta: ['Vesta', 'a', 'Asteroid, 525 km gross, der hellste von allen.', 'Hingabe und inneres Feuer'],
  eris: ['Eris', 'f', 'Zwergplanet, 2005 entdeckt, fast so gross wie Pluto. Ihretwegen gilt Pluto seit 2006 nicht mehr als Planet.', 'Streit, der die Wahrheit ans Licht bringt'],
  sedna: ['Sedna', 'f', 'Eine der fernsten bekannten Welten. Eine Runde um die Sonne dauert über 11\u202F000 Jahre.', 'Tiefe Kränkung und Neubeginn'],
  haumea: ['Haumea', 'f', 'Zwergplanet, dreht sich in knapp 4 Stunden und ist darum länglich wie ein Rugbyball.', 'Fruchtbarkeit und Neuanfang'],
  makemake: ['Makemake', 'f', 'Zwergplanet, 2005 kurz nach Ostern entdeckt, benannt nach einem Gott der Osterinsel.', 'Schöpferkraft und Natur'],
  gonggong: ['Gonggong', 'f', 'Rötlicher Zwergplanet, benannt nach einem chinesischen Wassergott.', 'Umbruch, aus dem Neues entsteht'],
  quaoar: ['Quaoar', 'f', 'Hat einen Ring, obwohl er so klein ist. Benannt nach dem Schöpfer der Tongva in Kalifornien.', 'Ordnung und Schöpfung'],
  orcus: ['Orcus', 'f', 'Braucht gleich lang für eine Runde wie Pluto, steht aber immer auf der anderen Seite der Sonne.', 'Versprechen und ihre Folgen'],
  varuna: ['Varuna', 'f', 'Benannt nach einem indischen Gott des Himmels und des Wassers.', 'Ansehen und Weite'],
  ixion: ['Ixion', 'f', 'Benannt nach einem König aus den griechischen Sagen, der sich zu viel herausnahm.', 'Grenzen überschreiten'],
  huya: ['Huya', 'f', 'Benannt nach dem Regengott der Wayuu in Südamerika.', 'Erneuerung'],
  salacia: ['Salacia', 'f', 'Benannt nach der römischen Göttin des Meerwassers.', 'Tiefe Gefühle'],
  chaos: ['Chaos', 'f', 'Benannt nach dem Urzustand in den griechischen Sagen, aus dem alles entstand.', 'Ursprung und Formloses']
};
// Fixsterne und galaktische Punkte: [Name, Rektaszension J2000 (h), Deklination (°), Eigenbewegung RA·cos δ, Dekl. (mas/Jahr), Text, galaktisch]
const FIXSTERN = [
  ['Achernar', 1.628568, -57.236753, 87, -38.2, 'Der helle Stern am Ende des Himmelsflusses Eridanus. Überliefert: Erfolg und hohe Ziele.'],
  ['Acrux', 12.443304, -63.099092, -35.8, -14.9, 'Der hellste Stern im Kreuz des Südens. Überliefert: Sinn für Feierliches und Geheimnisvolles.'],
  ['Aldebaran', 4.598678, 16.509303, 63.5, -188.9, 'Das rote Auge des Stiers, einer der vier Königssterne. Überliefert: Mut und Ehre, solange man ehrlich bleibt.'],
  ['Alpha Centauri', 14.660137, -60.833992, -3679.3, 473.7, 'Der nächste Stern, nur 4,4 Lichtjahre entfernt. Überliefert: Freundschaft und Hilfsbereitschaft.'],
  ['Altair', 19.846389, 8.868322, 536.2, 385.3, 'Der Adler im Sommerdreieck. Überliefert: Kühnheit und schneller Aufstieg.'],
  ['Antares', 16.490128, -26.432003, -12.1, -23.3, 'Das rote Herz des Skorpions, ein riesiger Stern und einer der vier Königssterne. Überliefert: Leidenschaft und Kampfgeist.'],
  ['Arcturus', 14.261020, 19.182408, -1093.4, -2000.1, 'Der hellste Stern am Nordhimmel, im Bärenhüter. Überliefert: neue Wege und Wohlstand.'],
  ['Fomalhaut', 22.960846, -29.622236, 329, -164.7, 'Das Maul des Südlichen Fisches, einer der vier Königssterne. Überliefert: Ideale, Fantasie und Ruhm.'],
  ['Orionnebel', 5.588139, -5.391111, 0, 0, 'Eine leuchtende Wolke, in der gerade neue Sterne entstehen. Überliefert: Blick ins Verborgene.'],
  ['Plejaden (Alcyone)', 3.791410, 24.105136, 19.3, -43.7, 'Der hellste Stern des Siebengestirns. Überliefert: Feingefühl und Ehrgeiz.'],
  ['Polarstern', 2.530303, 89.264108, 44.5, -11.9, 'Er zeigt fast genau nach Norden. Überliefert: Orientierung und Beständigkeit.'],
  ['Pollux', 7.755264, 28.026200, -626.6, -45.8, 'Der hellere der beiden Zwillinge. Überliefert: Mut und Durchsetzungskraft.'],
  ['Regulus', 10.139531, 11.967208, -248.7, 5.6, 'Das Herz des Löwen, einer der vier Königssterne. Überliefert: Führung und Erfolg, solange man nicht nachtragend ist.'],
  ['Rigel', 5.242298, -8.201639, 1.3, .5, 'Der blaue Fuss des Orion, ein riesiger Stern. Überliefert: Wissensdurst und Erfindergeist.'],
  ['Sirius', 6.752477, -16.716117, -546, -1223.1, 'Der hellste Stern am Nachthimmel. Überliefert: Ehre, Treue und Ansehen.'],
  ['Spica', 13.419883, -11.161319, -42.4, -30.7, 'Die Ähre in der Hand der Jungfrau. Überliefert: Begabung, Glück und Schutz.'],
  ['Thuban', 14.073153, 64.375850, -56.5, 17.2, 'Der Polarstern zur Zeit der Pyramiden. Überliefert: Hüter von Schätzen und Wissen.'],
  ['Wega', 18.615649, 38.783689, 200.9, 286.2, 'Der hellste Stern der Leier, in 12\u202F000 Jahren wieder Polarstern. Überliefert: Kunst, Musik und Charme.'],
  ['Galaktisches Zentrum', 17.761122, -29.007825, 0, 0, 'Das schwarze Loch in der Mitte unserer Milchstrasse, 26\u202F000 Lichtjahre entfernt. Überliefert: Verbindung zum grossen Ganzen.', 1],
  ['Superhaufen-Zentrum', 12.513728, 12.391111, 0, 0, 'Der Virgo-Haufen, die Mitte unseres Superhaufens aus Tausenden Galaxien. Überliefert: Blick über das Eigene hinaus.', 1],
  ['Grosser Attraktor', 16.250833, -60.9, 0, 0, 'Eine riesige Ansammlung von Masse, zu der unsere Milchstrasse hingezogen wird. Überliefert: eine Kraft, die einen Weg vorgibt.', 1],
  ['Shapley-Superhaufen', 13.465833, -31.483333, 0, 0, 'Die grösste Ansammlung von Galaxien in unserer Gegend des Alls. Überliefert: das ganz Grosse.', 1]
];
// Häuserachsen (Paare gegenüberliegender Häuser)
const HAUSACHSE = [['1–7', 'Ich und Du', 'Wie du auftrittst und was du beim Gegenüber suchst.'], ['2–8', 'Besitz und Bindung', 'Was dir gehört und was du mit anderen teilst.'], ['3–9', 'Wissen und Weltbild', 'Was du lernst und wie du es zu einem grossen Bild fügst.'], ['4–10', 'Wurzeln und Ziele', 'Woher du kommst und wohin du willst.'], ['5–11', 'Liebe und Freundschaft', 'Was dir Freude macht und mit wem du sie teilst.'], ['6–12', 'Alltag und Rückzug', 'Wie du arbeitest und wo du Ruhe findest.']];
window.GeburtWissen = {PUNKT, FIXSTERN, HAUSACHSE, ELEMENT, ZEICHEN, PLANET, PLANETLANG, HAUS, HAUSLANG, ACHSE, KREUZ, ASPEKT, ZAHL, JAHR, TIER, STOFF, MAYA, STEIN, STEINF, BLUME, WOCHE, STERN, sternZu, ORTE, ORTGRUPPEN, ort: id => (id && typeof id === 'object' && isFinite(id.lat) && id.zone) ? id : ORTE.find(o => o.id === id) || ORTE.find(o => o.id === 'Luzern')};
})();
