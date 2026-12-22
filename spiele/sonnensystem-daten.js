// Wissen zum Sonnensystem: Steckbriefe, Aufbau, Wasser und Leben, Texte zu besonderen Stellungen. Stand Dezember 2026.
// Zahlen: NASA Planetary Fact Sheet und NASA-Mondzahlen, Finsternisse: NASA Eclipse Web Site.
(function () {
'use strict';
// r Radius km, m Masse in Erdmassen, g Schwerkraft gegen Erde, v km/s auf der Bahn, dreh km/h am Äquator, nah/fern Abstand zur Erde in Mio. km
const K = {
  sonne: {n: 'Sonne', typ: 'Unser Stern', satz: 'Ein riesiger Ball aus heissem Gas. Ohne sie gäbe es kein Licht, keine Wärme und kein Leben.', r: 696000, m: 333000, kg: '1,99 Quintillionen kg', g: 28, farbe: '#ffc65a',
    f: {tempo: 'rund 200 km/s um die Mitte der Milchstrasse', tag: 'rund 25 Tage (am Äquator)', jahr: '230 Mio. Jahre pro Runde um die Milchstrasse', temp: '5500 °C aussen, 15 Mio. °C im Kern', monde: '8 Planeten kreisen um sie', sonne: ''},
    stoff: [['Wasserstoff', 73, '#ffd98a'], ['Helium', 25, '#ff9d4a'], ['Anderes', 2, '#a05a3a']], stoffText: 'Anteile am Gewicht',
    schicht: [[.25, 'Kern', 'Hier verschmilzt Wasserstoff zu Helium. Daraus kommt die ganze Energie.', '#fff7d8'], [.7, 'Strahlungszone', 'Das Licht braucht viele Tausend Jahre, bis es hier durch ist.', '#ffc24a'], [1, 'Brodelzone', 'Heisses Gas steigt auf, kühlt ab und sinkt wieder.', '#f0701c']],
    wasser: ['nein', 'Viel zu heiss für flüssiges Wasser.'], leben: ['nein', 'Auf der Sonne kann nichts leben. Aber fast alles Leben auf der Erde braucht ihr Licht.'],
    spezial: ['Sie enthält 99,8 % der Masse des ganzen Sonnensystems.', 'In die Sonne würden rund 1,3 Millionen Erden passen.', 'Ihr Licht braucht 8 Minuten und 20 Sekunden bis zu uns.', 'Jede Sekunde verschmilzt sie rund 600 Millionen Tonnen Wasserstoff.', 'Sie ist 4,6 Milliarden Jahre alt und scheint noch etwa 5 Milliarden Jahre.']},
  merkur: {n: 'Merkur', typ: 'Gesteinsplanet', satz: 'Der kleinste und schnellste Planet. Tags glühend heiss, nachts eiskalt.', r: 2439.7, m: .055, kg: '330 Trilliarden kg', g: .378, v: 47.36, dreh: 11, nah: 77, fern: 222, farbe: '#c9bfb2',
    f: {tag: '176 Tage (eine Drehung: 59 Tage)', jahr: '88 Tage', temp: '−180 bis 430 °C', monde: 'keine', sonne: '58 Mio. km'},
    stoff: [['Eisen und Nickel', 70, '#b9b4ad'], ['Gestein', 30, '#8a6f5a']], stoffText: 'Anteile am Gewicht, ungefähr',
    schicht: [[.83, 'Eisenkern', 'Riesig: Er füllt über vier Fünftel des Radius.', '#e0a060'], [1, 'Mantel und Kruste', 'Eine dünne Schale aus Gestein, voller Krater.', '#7d736a']],
    luft: 'Fast keine Luft, nur einzelne Atome.', wasser: ['spuren', 'Eis liegt in tiefen Kratern an den Polen. Dorthin scheint nie die Sonne.'], leben: ['nein', 'Kein Leben gefunden. Ohne Luft und bei dieser Hitze gilt es als ausgeschlossen.'],
    spezial: ['Ein Tag von Sonnenaufgang zu Sonnenaufgang dauert zwei Merkurjahre.', 'Kein Planet hat grössere Temperatur-Unterschiede: über 600 Grad.', 'Er schrumpft langsam, weil sein Kern abkühlt. Dabei bekommt er Falten wie ein alter Apfel.', 'Er ist nur wenig grösser als unser Mond.']},
  venus: {n: 'Venus', typ: 'Gesteinsplanet', satz: 'Fast so gross wie die Erde, aber ein Backofen unter dicken Wolken.', r: 6051.8, m: .815, kg: '4,87 Quadrillionen kg', g: .905, v: 35.02, dreh: 6.5, nah: 38, fern: 261, farbe: '#f0d79a',
    f: {tag: '117 Tage (eine Drehung: 243 Tage, rückwärts)', jahr: '225 Tage', temp: '464 °C, Tag und Nacht', monde: 'keine', sonne: '108 Mio. km'},
    stoff: [['Gestein', 68, '#b98a52'], ['Eisen und Nickel', 32, '#b9b4ad']], stoffText: 'Anteile am Gewicht, ungefähr',
    schicht: [[.5, 'Eisenkern', 'Ähnlich gross wie der Kern der Erde.', '#f0b060'], [.99, 'Mantel', 'Heisses, zähes Gestein.', '#b5562c'], [1, 'Kruste', 'Voller Vulkane und erstarrter Lava.', '#6e4a34']],
    luft: '96,5 % Kohlendioxid, 3,5 % Stickstoff. Wolken aus Schwefelsäure.', wasser: ['nein', 'Nur Spuren von Wasserdampf. Früher gab es vielleicht Meere, sie wären längst verdampft.'],
    leben: ['offen', 'Kein Leben gefunden. 2020 meldeten Forscher das Gas Phosphin in den Wolken. Das ist bis heute umstritten.'],
    spezial: ['Der heisseste Planet, sogar heisser als Merkur. Die dicke Luft hält die Wärme fest.', 'Der Luftdruck am Boden ist wie bei uns 900 Meter tief im Meer.', 'Sie dreht sich rückwärts: Die Sonne geht im Westen auf.', 'Nach Sonne und Mond ist sie das Hellste am Himmel: der Abendstern und der Morgenstern.', 'Die Sonde Venera 13 hielt dort 127 Minuten durch, länger als jede andere.']},
  erde: {n: 'Erde', typ: 'Gesteinsplanet', satz: 'Unser Zuhause. Der einzige Ort, an dem wir sicher Leben kennen.', r: 6378.1, m: 1, kg: '5,97 Quadrillionen kg', g: 1, v: 29.78, dreh: 1670, farbe: '#6db6ff',
    f: {tag: '24 Stunden (eine Drehung: 23 Stunden 56 Minuten)', jahr: '365 Tage und 6 Stunden', temp: '15 °C im Mittel (−89 bis 57 °C)', monde: '1', sonne: '150 Mio. km'},
    stoff: [['Eisen', 32, '#b9b4ad'], ['Sauerstoff', 30, '#7fc4ff'], ['Silizium', 15, '#d8b98a'], ['Magnesium', 14, '#9ad08a'], ['Anderes', 9, '#8a7a9a']], stoffText: 'Ganze Erde, Anteile am Gewicht',
    schicht: [[.19, 'Innerer Kern', 'Feste Kugel aus Eisen, über 5000 °C heiss.', '#fff2c0'], [.55, 'Äusserer Kern', 'Flüssiges Eisen. Es erzeugt unser Magnetfeld.', '#ffb340'], [.995, 'Mantel', 'Heisses Gestein, das ganz langsam fliesst.', '#c8481c'], [1, 'Kruste', 'Nur 5 bis 70 km dick. Darauf leben wir.', '#5a7a48']],
    luft: '78 % Stickstoff, 21 % Sauerstoff, 0,9 % Argon, 0,04 % Kohlendioxid.',
    wasser: ['ja', '71 % der Oberfläche sind Meer. Nirgends sonst kennen wir Flüsse, Seen und Meere aus flüssigem Wasser an der Oberfläche.'], leben: ['ja', 'Seit mindestens 3,5 Milliarden Jahren. Am Anfang gab es nur winzige Bakterien.'],
    spezial: ['Das Magnetfeld schützt uns vor gefährlichen Teilchen der Sonne.', 'Die Erdplatten bewegen sich ein paar Zentimeter pro Jahr, etwa so schnell wie Fingernägel wachsen.', 'Die Erdachse steht schief. Darum gibt es Sommer und Winter.', 'Du fliegst gerade mit 107 000 km/h um die Sonne.', 'Die Erde ist 4,5 Milliarden Jahre alt.']},
  mond: {n: 'Mond', typ: 'Mond der Erde', satz: 'Unser Begleiter. Der einzige fremde Ort, den Menschen betreten haben.', r: 1737.4, m: .0123, kg: '73 Trilliarden kg', g: .166, v: 1.022, dreh: 17, nah: .356, fern: .407, farbe: '#d9d9de',
    f: {tag: '29,5 Tage (eine Drehung: 27,3 Tage)', jahr: '27,3 Tage um die Erde', temp: '−170 bis 120 °C', monde: 'keine', sonne: '150 Mio. km'},
    stoff: [['Sauerstoff', 43, '#7fc4ff'], ['Silizium', 20, '#d8b98a'], ['Magnesium', 19, '#9ad08a'], ['Eisen', 10, '#b9b4ad'], ['Anderes', 8, '#8a7a9a']], stoffText: 'Anteile am Gewicht, ungefähr',
    schicht: [[.2, 'Kern', 'Klein und aus Eisen.', '#f0c080'], [.975, 'Mantel', 'Festes Gestein.', '#8a7f78'], [1, 'Kruste', 'Rund 40 km dick, bedeckt mit feinem Staub.', '#c9c9cf']],
    luft: 'Keine Luft. Darum ist der Himmel dort auch am Tag schwarz.', wasser: ['spuren', 'Eis liegt in dunklen Kratern an den Polen.'], leben: ['nein', 'Kein Leben gefunden.'],
    spezial: ['Er zeigt uns immer dieselbe Seite.', 'Er entfernt sich jedes Jahr 3,8 cm von uns.', 'Zusammen mit der Sonne macht er Ebbe und Flut.', 'Vermutlich entstand er, als ein Himmelskörper so gross wie der Mars in die junge Erde krachte.', 'Zwölf Menschen liefen zwischen 1969 und 1972 auf ihm.']},
  mars: {n: 'Mars', typ: 'Gesteinsplanet', satz: 'Der rote Planet. Rot, weil sein Staub voller Rost ist.', r: 3396.2, m: .107, kg: '642 Trilliarden kg', g: .38, v: 24.07, dreh: 868, nah: 55, fern: 401, farbe: '#f08a5a',
    f: {tag: '24 Stunden 40 Minuten (eine Drehung: 24 Stunden 37 Minuten)', jahr: '687 Tage', temp: '−65 °C im Mittel (−140 bis 20 °C)', monde: '2 (Phobos und Deimos)', sonne: '228 Mio. km'},
    stoff: [['Gestein', 76, '#c8683c'], ['Eisen, Nickel, Schwefel', 24, '#b9b4ad']], stoffText: 'Anteile am Gewicht, ungefähr',
    schicht: [[.5, 'Kern', 'Flüssiges Eisen mit viel Schwefel. Ganz innen ist er vielleicht fest.', '#f0b060'], [.985, 'Mantel', 'Festes, abgekühltes Gestein.', '#a8482a'], [1, 'Kruste', 'Rund 50 km dick, mit rostigem Staub.', '#d88a5a']],
    luft: '95 % Kohlendioxid, 3 % Stickstoff, 2 % Argon. Über hundertmal dünner als bei uns.', wasser: ['ja', 'Eis an den Polen und im Boden. Früher gab es Flüsse und Seen, das zeigen alte Flussbetten.'],
    leben: ['offen', 'Bis heute kein Leben gefunden. Der Rover Perseverance fand ein Gestein mit Flecken, die von Mikroben stammen könnten. Bewiesen ist das nicht.'],
    spezial: ['Olympus Mons ist der höchste Vulkan im Sonnensystem: rund 22 km hoch, zweieinhalbmal der Mount Everest.', 'Das Tal Valles Marineris ist 4000 km lang und bis über 7 km tief.', 'Sonnenuntergänge sind auf dem Mars blau.', 'Manchmal hüllen Staubstürme den ganzen Planeten ein.']},
  jupiter: {n: 'Jupiter', typ: 'Gasriese', satz: 'Der Grösste von allen. Er ist schwerer als alle anderen Planeten zusammen.', r: 71492, m: 318, kg: '1,9 Quadrilliarden kg', g: 2.36, v: 13.06, dreh: 45300, nah: 588, fern: 968, farbe: '#e8b98a',
    f: {tag: '9 Stunden 56 Minuten', jahr: '11,9 Jahre', temp: '−110 °C (oben in den Wolken)', monde: '115 anerkannte', sonne: '778 Mio. km'},
    stoff: [['Wasserstoff', 90, '#f0d0a0'], ['Helium', 10, '#c88a5a']], stoffText: 'Äussere Gashülle, Anteile nach Teilchen',
    schicht: [[.3, 'Kern', 'Wohl ein unscharfes Gemisch aus Gestein, Eis und Gas.', '#fff0d0'], [.82, 'Metallischer Wasserstoff', 'Unter dem riesigen Druck leitet er Strom wie ein Metall.', '#c08a5a'], [1, 'Gashülle', 'Kein fester Boden: Das Gas wird nach innen immer dichter.', '#e8c8a0']],
    luft: 'Wasserstoff und Helium, Wolken aus Ammoniak.', wasser: ['spuren', 'Etwas Wasserdampf in den Wolken. Spannend ist sein Mond Europa: Unter dem Eis liegt wohl ein tiefes Meer.'],
    leben: ['offen', 'Auf Jupiter kein Leben gefunden. Im Meer von Europa wäre es denkbar. Die Sonde Europa Clipper soll 2030 dort ankommen.'],
    spezial: ['Der Grosse Rote Fleck ist ein Wirbelsturm, grösser als die Erde. Man beobachtet ihn seit fast 200 Jahren.', 'Er dreht sich so schnell, dass er an den Polen platt gedrückt ist.', 'Sein Mond Ganymed ist grösser als der Planet Merkur.', 'Auf seinem Mond Io brechen ständig Vulkane aus.', 'Auch Jupiter hat Ringe, sie sind nur sehr dünn.']},
  saturn: {n: 'Saturn', typ: 'Gasriese', satz: 'Der Planet mit den schönsten Ringen. Sie bestehen aus unzähligen Eisbrocken.', r: 60268, m: 95.2, kg: '568 Quadrillionen kg', g: .92, v: 9.68, dreh: 35500, nah: 1201, fern: 1660, farbe: '#ecd9a4',
    f: {tag: 'rund 10½ Stunden', jahr: '29,4 Jahre', temp: '−140 °C (oben in den Wolken)', monde: '293 bestätigte', sonne: '1,43 Mrd. km'},
    stoff: [['Wasserstoff', 96, '#f4e0b0'], ['Helium und Anderes', 4, '#b8925a']], stoffText: 'Äussere Gashülle, Anteile nach Teilchen',
    schicht: [[.3, 'Kern', 'Gestein und Eis, nach aussen immer mehr mit Gas vermischt.', '#fff0d0'], [.55, 'Metallischer Wasserstoff', 'Leitet Strom und erzeugt das Magnetfeld.', '#b8925a'], [1, 'Gashülle', 'Wasserstoff und Helium, ohne festen Boden.', '#ecd9a4']],
    luft: 'Wasserstoff und Helium, Wolken aus Ammoniak.', wasser: ['ja', 'Die Ringe sind fast reines Wassereis. Sein Mond Enceladus sprüht Wasser aus einem Meer unter dem Eis ins All.'],
    leben: ['offen', 'Auf Saturn kein Leben gefunden. Im Wasser von Enceladus fand man aber viele Stoffe, die Leben braucht.'],
    spezial: ['Saturn ist leichter als Wasser: In einer riesigen Badewanne würde er schwimmen.', 'Die Ringe sind rund 280 000 km breit, aber meist nur etwa 10 Meter dick.', 'Am Nordpol dreht sich ein Sturm in Form eines Sechsecks.', 'Auf seinem Mond Titan gibt es Seen und Regen, aber aus flüssigem Methan.', 'Kein anderer Planet hat so viele Monde.']},
  uranus: {n: 'Uranus', typ: 'Eisriese', satz: 'Der Planet, der auf der Seite liegt und um die Sonne rollt.', r: 25559, m: 14.5, kg: '87 Quadrillionen kg', g: .89, v: 6.79, dreh: 9300, nah: 2580, fern: 3150, farbe: '#a8e6ea',
    f: {tag: '17 Stunden 14 Minuten', jahr: '84 Jahre', temp: '−195 °C (oben in den Wolken)', monde: '29 anerkannte', sonne: '2,87 Mrd. km'},
    stoff: [['Wasserstoff', 83, '#c8f0f2'], ['Helium', 15, '#7ac0cc'], ['Methan', 2, '#3a7a9a']], stoffText: 'Äussere Gashülle, Anteile nach Teilchen',
    schicht: [[.2, 'Kern', 'Gestein und Eisen.', '#d8b48a'], [.75, 'Mantel', 'Vermutlich ein heisses, dichtes Gemisch aus Wasser, Ammoniak, Methan und Gestein.', '#3f8fb0'], [1, 'Gashülle', 'Wasserstoff, Helium und etwas Methan. Das Methan macht ihn blaugrün.', '#a8e6ea']],
    luft: 'Wasserstoff, Helium und Methan.', wasser: ['ja', 'Tief im Innern steckt wohl viel Wasser, aber heiss und unter gewaltigem Druck. Ein Meer zum Baden ist das nicht.'], leben: ['nein', 'Kein Leben gefunden.'],
    spezial: ['Seine Achse ist um 98 Grad gekippt. An den Polen ist es 42 Jahre Tag und dann 42 Jahre Nacht.', 'Die kälteste gemessene Luft aller Planeten: −224 °C.', 'Seine Wolken riechen nach faulen Eiern.', 'Er hat 13 dünne Ringe.', 'Wilhelm Herschel entdeckte ihn 1781 mit dem Fernrohr. Nur eine Sonde war dort: Voyager 2 im Jahr 1986.']},
  neptun: {n: 'Neptun', typ: 'Eisriese', satz: 'Der fernste Planet. Dunkel, kalt und stürmisch.', r: 24764, m: 17.1, kg: '102 Quadrillionen kg', g: 1.12, v: 5.45, dreh: 9700, nah: 4306, fern: 4687, farbe: '#6f9bff',
    f: {tag: '16 Stunden 7 Minuten', jahr: 'rund 165 Jahre', temp: '−200 °C (oben in den Wolken)', monde: '16 bekannte', sonne: '4,5 Mrd. km'},
    stoff: [['Wasserstoff', 80, '#a8c4ff'], ['Helium', 19, '#5a7ad0'], ['Methan', 1, '#2a4a9a']], stoffText: 'Äussere Gashülle, Anteile nach Teilchen',
    schicht: [[.25, 'Kern', 'Gestein und Eisen.', '#d8b48a'], [.8, 'Mantel', 'Vermutlich ein heisses, dichtes Gemisch aus Wasser, Ammoniak, Methan und Gestein.', '#2f5fc0'], [1, 'Gashülle', 'Wasserstoff, Helium und etwas Methan.', '#7fa8ff']],
    luft: 'Wasserstoff, Helium und Methan.', wasser: ['ja', 'Wie bei Uranus: wohl viel Wasser tief im Innern, heiss und unter riesigem Druck.'], leben: ['nein', 'Kein Leben gefunden.'],
    spezial: ['Hier wehen die schnellsten Winde aller Planeten: bis etwa 2000 km/h.', 'Er wurde zuerst berechnet und erst dann gesehen, 1846.', 'Seit seiner Entdeckung hat er die Sonne erst einmal umrundet.', 'In Wirklichkeit ist er blasser, als man ihn meist zeigt. Das kräftige Blau stammt von bearbeiteten Bildern.', 'Sein Mond Triton kreist rückwärts um ihn. Nur Voyager 2 flog vorbei, 1989.']}
};
const FOLGE = ['sonne', 'merkur', 'venus', 'erde', 'mond', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'];
// Monde in der Nahansicht: [Name, Abstand in Planetenradien (gestaucht), Grösse, Umlauf in Tagen, Farbe, Bild, Startwinkel ab Blickrichtung]
const MONDE = {
  mars: [['Phobos', 1.9, .05, .319, 14, -2.05], ['Deimos', 2.7, .035, 1.263, 15, 0.23]],
  jupiter: [['Io', 1.9, .041, 1.769, 1, -1.5], ['Europa', 2.4, .042, 3.551, 2, -3.56], ['Ganymed', 3.1, .074, 7.155, 3, 2.01], ['Kallisto', 3.9, .067, 16.689, 4, 2.25]],
  saturn: [['Enceladus', 2.75, .03, 1.37, 7, -1.6], ['Rhea', 3.2, .04, 4.518, 8, -3.0], ['Titan', 3.9, .08, 15.945, 5, 2.26]],
  uranus: [['Miranda', 2.14, .030, 1.413, 9, 2.21], ['Ariel', 2.30, .046, 2.52, 10, 4.21], ['Umbriel', 2.48, .046, 4.144, 11, 1.56], ['Titania', 2.68, .056, 8.706, 12, 2.86], ['Oberon', 2.90, .054, 13.463, 13, 6.26]],
  neptun: [['Triton', 2.8, .07, -5.877, 6, 3.23]]
};
// Name: Durchmesser, eine Runde, Text, Blickwinkel fürs Bild
const MONDTEXT = {
  Phobos: ['22 km', '7 h 39 min', 'Er kreist schneller, als sich der Mars dreht, und kommt ihm langsam näher. In rund 50 Millionen Jahren zerbricht er.', -.75], Deimos: ['12 km', '30 Stunden', 'Der kleinere. Vom Mars aus sieht er nur aus wie ein heller Stern.', .8],
  Io: ['3640 km', '1,8 Tage', 'Hier spucken rund 400 Vulkane. Schwefel färbt ihn gelb, orange und rot.', -1.7], Europa: ['3120 km', '3,6 Tage', 'Ein Panzer aus Eis. Darunter liegt wohl ein Ozean mit mehr Wasser als auf der ganzen Erde.', 1],
  Ganymed: ['5270 km', '7,2 Tage', 'Der grösste Mond von allen, sogar grösser als der Merkur. Als einziger Mond hat er ein eigenes Magnetfeld.', 2], Kallisto: ['4820 km', '16,7 Tage', 'Übersät mit Kratern. Seine Oberfläche ist rund 4 Milliarden Jahre alt.', -1.1],
  Enceladus: ['500 km', '1,4 Tage', 'Weiss wie Schnee. Am Südpol schiessen Fontänen aus Eis und Wasserdampf ins All.', 1.54], Rhea: ['1530 km', '4,5 Tage', 'Eine Kugel aus Eis und etwas Gestein. Helle Eisklippen ziehen sich über eine Seite.', 1.3],
  Titan: ['5150 km', '15,9 Tage', 'Der einzige Mond mit dicker Lufthülle. Es regnet flüssiges Methan, und es gibt Flüsse und Seen daraus.', .9], Miranda: ['470 km', '1,4 Tage', 'Sie sieht aus wie ein Flickenteppich. Eine Klippe ist wohl bis 20 km hoch.', 1.6],
  Ariel: ['1160 km', '2,5 Tage', 'Der hellste Mond des Uranus, durchzogen von langen Gräben.', -1.5], Umbriel: ['1170 km', '4,1 Tage', 'Der dunkelste. Nur ein heller Ring sticht heraus.', 1.52],
  Titania: ['1580 km', '8,7 Tage', 'Der grösste Mond des Uranus. Ein Graben ist rund 1500 km lang.', 1.25], Oberon: ['1520 km', '13,5 Tage', 'Der äusserste der grossen Uranusmonde. In manchen Kratern liegt dunkles Material.', -2.37],
  Triton: ['2710 km', '5,9 Tage', 'Er kreist verkehrt herum. Bei −235\u00A0°C ist es dort eisig, trotzdem spucken Geysire Stickstoff.', .5]
};
const LUFT = [[12, 'Troposphäre', 'Hier ist das Wetter. Flugzeuge fliegen an ihrem oberen Rand.', '#3f86cf'], [50, 'Stratosphäre', 'Das Ozon hält gefährliche Sonnenstrahlen ab.', '#3270b8'], [85, 'Mesosphäre', 'Hier verglühen die meisten Sternschnuppen.', '#28549a'], [600, 'Thermosphäre', 'Hier leuchten Polarlichter. Die Raumstation ISS kreist auf 400 km.', '#26407e'], [10000, 'Exosphäre', 'Die letzten Teilchen, dann beginnt das leere All.', '#18244c']];
const WASSER = {text: 'Alles Wasser der Erde: 1,39 Milliarden Kubikkilometer', teile: [['Salzwasser', 97.5, '#2f86d8'], ['Süsswasser', 2.5, '#9fe0ff']], suess: 'Vom Süsswasser', teile2: [['Gletscher und Eis', 68.7, '#e4f6ff'], ['Grundwasser', 30.1, '#6fb0c8'], ['Seen, Flüsse, Boden, Luft', 1.2, '#3f8fe0']]};
const ARTEN = {text: 'Beschrieben sind über 2 Millionen Arten. Geschätzt gibt es rund 8,7 Millionen, ohne Bakterien. Die meisten kennt also noch niemand.',
  liste: [['Insekten', 1000000], ['Pflanzen', 426000], ['Pilze', 160000], ['Spinnentiere', 100000], ['Weichtiere', 88000], ['Krebstiere', 83000], ['Fische', 38000], ['Reptilien', 12700], ['Vögel', 11200], ['Amphibien', 9200], ['Säugetiere', 6800]],
  zahl: [['Menschen', 'über 8 Milliarden'], ['Vögel', 'rund 50 Milliarden'], ['Bäume', 'rund 3 Billionen'], ['Ameisen', 'rund 20 Billiarden'], ['Bakterien', 'eine Eins mit 30 Nullen']]};

// ---------- Texte zu besonderen Stellungen ----------
// Wo die Finsternis am schönsten ist (NASA), Datum in Weltzeit
const ORTE = {
  '2027-02-06': ['Chile, Argentinien und Atlantik', '7 min 51 s'], '2027-08-02': ['Südspanien, Marokko, Algerien, Libyen, Ägypten, Saudi-Arabien und Jemen', '6 min 23 s'], '2028-01-26': ['Ecuador, Peru, Brasilien, Portugal und Spanien', '10 min 27 s'],
  '2028-07-22': ['Australien und Neuseeland', '5 min 10 s'], '2030-06-01': ['Algerien, Tunesien, Griechenland, Türkei, Russland, China und Japan', '5 min 21 s'], '2030-11-25': ['Botswana, Südafrika und Australien', '3 min 44 s'],
  '2031-05-21': ['Angola, Kongo, Sambia, Tansania, Indien, Malaysia und Indonesien', '5 min 26 s'], '2031-11-14': ['Pazifik und Panama', '1 min 8 s'], '2032-05-09': ['Südatlantik', '22 s'], '2033-03-30': ['Ostrussland und Alaska', '2 min 37 s'],
  '2034-03-20': ['Nigeria, Kamerun, Tschad, Sudan, Ägypten, Saudi-Arabien, Iran, Pakistan, Indien und China', '4 min 9 s'], '2034-09-12': ['Chile, Bolivien, Argentinien, Paraguay und Brasilien', '2 min 58 s'], '2035-03-09': ['Neuseeland und Pazifik', '48 s'],
  '2035-09-02': ['China, Korea und Japan', '2 min 54 s'], '2037-07-13': ['Australien und Neuseeland', '3 min 58 s'], '2038-01-05': ['Kuba, Dominikanische Republik, Westafrika und Ägypten', '3 min 18 s'], '2038-07-02': ['Kolumbien, Venezuela, Marokko, Mali, Sudan, Äthiopien und Kenia', '1 min'],
  '2038-12-26': ['Australien und Neuseeland', '2 min 18 s'], '2039-06-21': ['Alaska, Kanada, Norwegen, Schweden, Finnland, Estland und Russland', '4 min 5 s'], '2039-12-15': ['Antarktis', '1 min 51 s']
};
// feste Termine (Weltzeit)
const FEST = [
  {z: '1999-08-11T11:03', art: 'sonnenfinsternis', typ: 'total', alt: true, titel: 'Sonnenfinsternis von 1999', warum: 'Der Mondschatten lief über Süddeutschland und Österreich. In der Schweiz war die Sonne je nach Ort zu 91 bis 99 % bedeckt, es wurde mitten am Tag dämmrig.', sehen: 'Die nächste grosse kam erst am 12. August 2026: rund 90 % bedeckt.'},
  {z: '2012-06-06T01:30', art: 'transit', p: 'venus', alt: true, titel: 'Venus vor der Sonne (2012)', warum: 'Venus zog als kleiner schwarzer Punkt genau vor der Sonne durch. Das passiert zweimal innert 8 Jahren, dann über 100 Jahre nicht mehr.', sehen: 'Das nächste Mal ist erst im Dezember 2117.'},
  {z: '2020-12-21T18:20', art: 'begegnung', p: 'jupiter', q: 'saturn', w: .1, el: 30, alt: true, titel: 'Jupiter trifft Saturn (2020)', warum: 'Die beiden Riesen standen nur 0,1 Grad auseinander, fast wie ein einziger Stern. So nah waren sie seit 1623 nicht mehr.', sehen: 'Jupiter überholt Saturn etwa alle 20 Jahre.'},
  {z: '2029-04-13T21:46', art: 'apophis', selten: true, titel: 'Asteroid Apophis fliegt vorbei', warum: 'Ein Brocken von rund 350 Metern saust in nur 32 000 km Höhe an der Erde vorbei. Das ist näher als die Fernseh-Satelliten. Er trifft uns nicht.', sehen: 'Aus Europa sieht man ihn am Abend von blossem Auge als wandernden Lichtpunkt.'},
  {z: '2032-11-13T08:54', art: 'transit', p: 'merkur', selten: true, titel: 'Merkur vor der Sonne', warum: 'Merkur zieht als winziger schwarzer Punkt vor der Sonne durch. Das gibt es nur etwa 13-mal in hundert Jahren.', sehen: 'In der Schweiz am Vormittag sichtbar, aber nur mit Fernrohr und Sonnenfilter. Nie ohne Schutz in die Sonne schauen!'},
  {z: '2061-07-28T17:00', art: 'halley', selten: true, titel: 'Der Halleysche Komet kommt zurück', warum: 'Der berühmteste Komet braucht rund 75 Jahre für eine Runde. Zuletzt war er 1986 da.', sehen: 'Im Sommer 2061 sollte man ihn von blossem Auge sehen, abends tief im Nordwesten.'},
  {z: '2081-09-03T07:41', art: 'sonnenfinsternis', typ: 'total', selten: true, titel: 'Totale Sonnenfinsternis in der Schweiz', warum: 'Der Kernschatten des Mondes läuft mitten über die Schweiz. Am Morgen wird es für ein paar Minuten fast Nacht.', sehen: 'Die erste totale Sonnenfinsternis auf Schweizer Boden seit 1842.'}
];
const N = p => K[p].n;
const JZ = [['Frühlingsanfang', 'Die Sonne steht genau über dem Äquator. Tag und Nacht sind überall fast gleich lang.', 'Ab jetzt sind bei uns die Tage länger als die Nächte.'],
  ['Sommeranfang', 'Die Nordhalbkugel ist der Sonne am stärksten zugeneigt. Die Sonne steht mittags so hoch wie sonst nie.', 'Bei uns ist es der längste Tag des Jahres, knapp 16 Stunden hell.'],
  ['Herbstanfang', 'Die Sonne steht wieder genau über dem Äquator. Tag und Nacht sind fast gleich lang.', 'Ab jetzt sind bei uns die Nächte länger als die Tage.'],
  ['Winteranfang', 'Die Nordhalbkugel ist von der Sonne weggeneigt. Die Sonne steht mittags so tief wie sonst nie.', 'Bei uns ist es der kürzeste Tag, nur gut 8 Stunden hell. Danach werden die Tage wieder länger.']];
const mio = ae => Math.round(ae * 149.5978707);
// stört der Mond in den Stunden nach Mitternacht?
function mondText(e, H, zeitText) {
  if (e.hell < .3) return 'Der Mond stört dieses Mal kaum.'; const oben = t => H.hoehe(H.mond(t).v, t).h > -.5, a = e.d - 2 / 24, n = 54; let unter = null, auf = null;
  for (let i = 0; i < n; i++) { const t = a + i / 288, x = oben(t), y = oben(t + 1 / 288); if (x && !y) unter = t; if (!x && y) auf = t; }
  if (unter) return `Der Mond geht um ${zeitText(unter)} Uhr unter. Danach ist es richtig dunkel.`; if (auf) return `Ab ${zeitText(auf)} Uhr stört der Mond.`;
  if (!oben(e.d)) return 'Der Mond ist dann schon untergegangen.'; return e.hell < .7 ? 'Der Mond stört ein wenig.' : 'Leider ist der Mond hell und stört.';
}
// → {titel, kurz, warum, sehen, gruppe}
function beschreibe(e, H, zeitText) {
  const tag = new Date(H.ms(e.d)).toISOString().slice(0, 10), o = ORTE[tag];
  if (e.titel) return {titel: e.titel, kurz: e.alt ? 'Schon vorbei' : 'Seltenes Ereignis', warum: e.warum, sehen: e.sehen, gruppe: e.art === 'sonnenfinsternis' ? 'finster' : 'selten'};
  const abend = x => x > 0 ? 'abends nach Sonnenuntergang im Westen' : 'morgens vor Sonnenaufgang im Osten';
  switch (e.art) {
    case 'jahreszeit': return {titel: JZ[e.q][0], kurz: ['Tag und Nacht gleich lang', 'Längster Tag des Jahres', 'Tag und Nacht gleich lang', 'Kürzester Tag des Jahres'][e.q], warum: JZ[e.q][1], sehen: JZ[e.q][2], gruppe: 'jahr'};
    case 'sonnennah': return {titel: 'Erde am nächsten bei der Sonne', kurz: mio(e.ae) + ' Mio. km', warum: `Die Bahn der Erde ist kein genauer Kreis. Heute sind es nur ${mio(e.ae)} Millionen Kilometer bis zur Sonne.`, sehen: 'Trotzdem ist bei uns Winter: Für die Jahreszeiten zählt die schiefe Erdachse, nicht der Abstand.', gruppe: 'jahr'};
    case 'sonnenfern': return {titel: 'Erde am weitesten von der Sonne', kurz: mio(e.ae) + ' Mio. km', warum: `Heute sind es ${mio(e.ae)} Millionen Kilometer bis zur Sonne, 5 Millionen mehr als im Januar.`, sehen: 'Und trotzdem ist bei uns Sommer. Schuld ist die schiefe Erdachse.', gruppe: 'jahr'};
    case 'opposition': return {titel: `${N(e.p)} ist der Erde ganz nah`, kurz: mio(e.ae) + ' Mio. km', warum: `Die Erde überholt ${N(e.p)} auf der Innenbahn. Sonne, Erde und ${N(e.p)} stehen in einer Linie. Abstand: ${mio(e.ae)} Millionen Kilometer.`,
      sehen: `${N(e.p)} leuchtet jetzt am hellsten und ist die ganze Nacht zu sehen. Mitten in der Nacht steht er im Süden.${e.p === 'saturn' ? ' Im kleinen Fernrohr siehst du die Ringe.' : e.p === 'jupiter' ? ' Im Feldstecher siehst du seine vier grossen Monde.' : ''}`, gruppe: 'nah'};
    case 'venus': return {titel: e.w > 0 ? 'Venus als Abendstern' : 'Venus als Morgenstern', kurz: Math.round(Math.abs(e.w)) + '° neben der Sonne', warum: `Von uns aus gesehen steht Venus jetzt am weitesten neben der Sonne: ${Math.round(Math.abs(e.w))} Grad. Weiter geht es nicht, weil ihre Bahn kleiner ist als unsere.`,
      sehen: `Sie leuchtet ${abend(e.w)}, heller als jeder Stern. Im Fernrohr sieht sie aus wie ein Halbmond.`, gruppe: 'nah'};
    case 'begegnung': { const n = H.nacht(e.p, e.d), m = H.nacht(e.q, e.d); return {titel: `${N(e.p)} trifft ${N(e.q)}`, kurz: `nur ${e.w < .1 ? '0,1' : e.w.toFixed(1).replace('.', ',')}° auseinander`, warum: `Am Himmel stehen die beiden dicht beisammen${e.w < .5 ? ', enger als der Vollmond breit ist' : ''}. In Wirklichkeit liegen viele Millionen Kilometer zwischen ihnen. Sie stehen nur von uns aus gesehen in der gleichen Richtung.`,
      sehen: n && m ? `Am besten ${abend(e.el)}.` : `Von der Schweiz aus schwierig: Das Paar steht ${e.el > 0 ? 'abends' : 'morgens'} nur ganz tief am Himmel.`, gruppe: 'treffen'}; }
    case 'parade': return {titel: e.bogen < 20 ? 'Alle fünf Planeten ganz eng beisammen' : `Alle fünf Planeten am ${e.abend ? 'Abend' : 'Morgen'}himmel`, kurz: `Merkur bis Saturn in einem Bogen von ${Math.round(e.bogen)}°`, warum: `Merkur, Venus, Mars, Jupiter und Saturn stehen auf der gleichen Seite der Sonne.${e.bogen < 20 ? ' So eng beisammen sieht man sie nur alle paar Jahrhunderte.' : ''} Zusammen nennt man das eine Planetenparade.`,
      sehen: `Such sie ${abend(e.abend ? 1 : -1)}, aufgereiht wie an einer Schnur. Merkur steht am tiefsten.`, gruppe: e.bogen < 20 ? 'selten' : 'treffen'};
    case 'supermond': return {titel: 'Grösster Vollmond des Jahres', kurz: Math.round(e.km).toLocaleString('de-CH').replace(/[’']/g, '\u202F') + ' km', warum: `Der Mond läuft auf einer leicht ovalen Bahn. An diesem Tag ist Vollmond, und er ist uns besonders nah: ${Math.round(e.km).toLocaleString('de-CH').replace(/[’']/g, '\u202F')} Kilometer. Man nennt das Supermond.`, sehen: 'Er wirkt bis zu 14 % grösser als der kleinste Vollmond. Am schönsten ist er beim Aufgehen am Abend.', gruppe: 'nah'};
    case 'sonnenfinsternis': {
      const art = {total: 'Totale Sonnenfinsternis', ring: 'Ringförmige Sonnenfinsternis', hybrid: 'Sonnenfinsternis, halb Ring, halb total', teil: 'Teilweise Sonnenfinsternis'}[e.typ], pz = Math.round(e.ch * 100);
      return {titel: art, kurz: e.ch > .02 ? `In der Schweiz ${pz} % bedeckt` : 'In der Schweiz nicht sichtbar', gruppe: 'finster',
        warum: {total: 'Der Mond steht genau zwischen Sonne und Erde. Sein Schatten trifft die Erde, dort wird es mitten am Tag dunkel.', ring: 'Der Mond steht genau vor der Sonne, ist aber etwas zu weit weg. Darum bleibt ein leuchtender Ring übrig.', hybrid: 'Je nach Ort sieht man einen Ring oder die ganz verdeckte Sonne. Das ist selten.', teil: 'Der Mond verdeckt nur ein Stück der Sonne. Sein Kernschatten geht knapp an der Erde vorbei.'}[e.typ] + (o ? ` Am längsten dauert es ${o[1]}.` : ''),
        sehen: (o ? `Ganz zu sehen in: ${o[0]}. ` : '') + (e.ch > .02 ? `In der Schweiz sind um ${zeitText(e.chZeit)} Uhr ${pz} % der Sonne bedeckt.` : 'In der Schweiz sieht man nichts davon.')};
    }
    case 'mondfinsternis': return {titel: e.typ === 'total' ? 'Totale Mondfinsternis' : 'Teilweise Mondfinsternis', kurz: e.hoch > 0 ? 'In der Schweiz sichtbar' : e.hoch > -14 ? 'In der Schweiz nur am Rand sichtbar' : 'In der Schweiz nicht sichtbar', gruppe: 'finster',
      warum: 'Die Erde steht genau zwischen Sonne und Mond. Der Mond läuft durch den Schatten der Erde.' + (e.typ === 'total' ? ' Er wird dunkelrot, weil nur noch rotes Licht durch unsere Lufthülle zu ihm gelangt.' : ` Ein Teil der Scheibe (${Math.max(1, Math.round(e.teil * 100))} %) wird dunkel.`),
      sehen: e.hoch > 0 ? `In der Schweiz gut zu sehen, am dunkelsten um ${zeitText(e.d)} Uhr. Dafür brauchst du keine Brille.` : e.hoch > -14 ? 'In der Schweiz steht der Mond zur Mitte der Finsternis knapp unter dem Horizont. Ein Teil davon ist beim Auf- oder Untergang zu sehen.' : 'Zur Mitte der Finsternis steht der Mond bei uns unter dem Horizont.'};
    case 'schnuppen': return {titel: 'Sternschnuppen: ' + e.name, kurz: `bis ${e.zahl} pro Stunde`, gruppe: 'jahr', warum: `Die Erde fliegt durch eine Staubspur von ${e.von}. Die Körnchen verglühen hoch oben in der Luft.`,
      sehen: `Am besten nach Mitternacht an einem dunklen Ort. ${mondText(e, H, zeitText)}`};
  }
  return {titel: e.art, kurz: '', warum: '', sehen: '', gruppe: 'jahr'};
}
// Name, Monat, Tag, Anzahl, Herkunft, Ausstrahlungspunkt (Rektaszension in Stunden, Deklination in Grad)
const SCHNUPPEN = [['Quadrantiden', 0, 4, 80, 'einem erloschenen Kometen', 15.33, 49.5], ['Lyriden', 3, 22, 18, 'dem Kometen Thatcher', 18.1, 33.5], ['Perseiden', 7, 13, 100, 'dem Kometen Swift-Tuttle', 3.2, 58], ['Geminiden', 11, 14, 150, 'dem Asteroiden Phaethon', 7.5, 33]];
function alleEreignisse(H, jetzt) {
  const a = jetzt - 1, b = jetzt + 365.25 * 14.1, L = H.ereignisse(a, b);
  const j0 = new Date(H.ms(a)).getUTCFullYear();
  for (let j = j0; j <= j0 + 4; j++) for (const [name, m, t, zahl, von, ra, de] of SCHNUPPEN) { const d = H.tage(Date.UTC(j, m, t, 1)); if (d > a) L.push({d, art: 'schnuppen', name, zahl, von, ra, de, hell: H.mondphase(d).hell}); }
  for (const f of FEST) { const d = H.tage(Date.parse(f.z + ':00Z')); L.push(Object.assign({}, f, {d, ch: 0, chZeit: d})); }
  // feste Termine ersetzen den berechneten am gleichen Tag
  return L.filter(x => x.titel || !L.some(y => y.titel && y.art === x.art && Math.abs(y.d - x.d) < 1)).sort((x, y) => x.d - y.d);
}
// Sonne genauer: Schichten von innen nach aussen, Ausbrüche und Stürme
const SONNE = {
  schicht: [
    ['Kern', '15 Mio. °C', 'Reicht bis zu einem Viertel des Radius. Hier verschmilzt Wasserstoff zu Helium, daraus kommt die ganze Energie. Das Gas ist 13-mal dichter als Blei.', '#fff4cf'],
    ['Strahlungszone', '7 bis 2 Mio. °C', 'Das Licht prallt hier unzählige Male hin und her. Bis es durch ist, dauert es Zehntausende Jahre.', '#ffbf45'],
    ['Brodelzone', '2 Mio. bis 5500 °C', 'Die obersten 200\u202F000 km. Heisses Gas steigt auf wie Wasser im Kochtopf, kühlt oben ab und sinkt wieder.', '#e8661a'],
    ['Oberfläche (Photosphäre)', '5500 °C', 'Nur rund 500 km dick. Von hier kommt das Licht, das wir sehen. Sie besteht aus brodelnden Körnern, jedes etwa 1000 km gross und nur rund 10 Minuten alt.', '#ffcf6a'],
    ['Chromosphäre', '4000 bis 20\u202F000 °C', 'Eine dünne rote Schicht über der Oberfläche. Man sieht sie nur bei einer totalen Sonnenfinsternis als roten Saum.', '#ff5a3a'],
    ['Korona', '1 bis 3 Mio. °C', 'Der Strahlenkranz, Millionen Kilometer weit. Warum er so viel heisser ist als die Oberfläche, ist noch nicht ganz geklärt.', '#f4ecdc']
  ],
  sturm: [
    ['Sonnenflecken', 'Dunkle Stellen, an denen starke Magnetfelder die Hitze bremsen. Sie sind rund 1500 °C kühler als ihre Umgebung und oft grösser als die Erde. Über ihnen entstehen die meisten Ausbrüche.'],
    ['Protuberanzen', 'Riesige Bögen und Fontänen aus glühendem Gas. Sie folgen den Magnetfeldern über den Flecken und werden oft Hunderttausende Kilometer hoch. Darunter hätten viele Erden Platz.'],
    ['Sonneneruption (Flare)', 'Ein Blitz auf der Sonne: In wenigen Minuten wird so viel Energie frei wie bei Milliarden Wasserstoffbomben. Ihr Röntgenlicht ist nach gut 8 Minuten bei der Erde.'],
    ['Koronaler Massenauswurf', 'Eine Wolke aus Milliarden Tonnen Gas reisst sich los und rast mit 300 bis 3000 km/s ins All. Bis zur Erde braucht sie meist 1 bis 4 Tage.'],
    ['Sonnensturm', 'Trifft so eine Wolke die Erde, rüttelt sie an unserem Magnetfeld. Dann leuchten Polarlichter, Funk und GPS stören, Satelliten und Stromnetze können Schaden nehmen. Uns Menschen am Boden schützen Magnetfeld und Lufthülle.'],
    ['Sonnenwind', 'Auch ohne Ausbruch bläst die Sonne ständig Teilchen ins All, mit rund 400 km/s. Er formt die Schweife der Kometen.'],
    ['Der 11-Jahre-Takt', 'Etwa alle 11 Jahre hat die Sonne besonders viele Flecken und Ausbrüche. Das letzte Maximum war um 2024 und 2025, das nächste kommt um 2035.']
  ],
  beruehmt: [['1859', 'Carrington-Sturm: Polarlichter bis in die Karibik, Telegrafenleitungen sprühten Funken.'], ['1989', 'In Québec (Kanada) fiel für 9 Stunden der Strom aus.'], ['Mai 2024', 'Der stärkste Sonnensturm seit 2003: Polarlichter waren auch über der Schweiz zu sehen.']],
  sicher: 'Nie mit Feldstecher oder Fernrohr in die Sonne schauen, auch nicht kurz. Das gebündelte Licht zerstört die Netzhaut sofort und für immer. Sicher geht es so: mit einer geprüften Sonnenfinsternis-Brille (nur mit blossem Auge), mit dem Bild der Sonne auf einem Blatt Papier oder an einer Sternwarte mit Sonnenteleskop. Die roten Bögen sieht man nur mit einem besonderen H-Alpha-Sonnenteleskop oder bei einer totalen Sonnenfinsternis. Die nächste in Europa: am 2. August 2027 in Südspanien.'
};
window.SonnenWissen = {SONNE, K, FOLGE, MONDE, MONDTEXT, LUFT, WASSER, ARTEN, FEST, beschreibe, alleEreignisse};
})();
