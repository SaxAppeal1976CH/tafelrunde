// Lektionen des Schachlehrers. Jeder Schritt: sag (Text, wird vorgelesen), optional
// fen (neue Stellung), zeig/rot (Felder leuchten gold/rot, 'e*' = Linie, '*4' = Reihe), pfeile/rotpfeile,
// ziele (zeigt alle Züge der Figur auf diesem Feld), zug (Lehrer zieht vor), merke (kommt auf den Merkzettel),
// namen (Feldnamen zeigen), mach (Aufgabe): tippe, zuege, nach, art (schach, matt, schlagen, rochade,
// umwandeln, keinPatt, figur, egal, sammeln, mattSetzen), sterne, figur, antwort {uci: uci}, richtig, falsch, tipp.
(function () {
'use strict';
const LEER = '8/8/8/8/8/8/8/8 w - - 0 1';
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const ZIEHEN = ' Tippe die Figur an und dann das Zielfeld, oder zieh sie einfach hin.';

window.SchachLektionen = [
// ───────────── Das Brett ─────────────
{id: 'brett', kap: 'Das Brett', titel: 'Das Schachbrett', text: 'Felder, Linien und Reihen', fen: LEER, schritte: [
  {sag: 'Willkommen beim Schachlehrer! Ich zeige dir Schritt für Schritt, wie Schach gespielt wird. Wir beginnen mit dem Brett: Es hat 64 Felder, abwechselnd hell und dunkel.'},
  {sag: 'Das Brett liegt immer so, dass unten rechts ein helles Feld ist. Merke dir: Hell ist rechts.', zeig: ['h1'], merke: 'Unten rechts liegt immer ein helles Feld.'},
  {sag: 'Die senkrechten Reihen heissen Linien. Sie tragen Buchstaben, von a ganz links bis h ganz rechts. Hier leuchtet die Linie e.', zeig: ['e*'], merke: 'Linien (senkrecht) heissen a bis h.'},
  {sag: 'Die waagrechten Reihen tragen Zahlen, von 1 unten bis 8 oben. Hier leuchtet die Reihe 4.', zeig: ['*4'], merke: 'Reihen (waagrecht) heissen 1 bis 8.'},
  {sag: 'Wo sich die Linie e und die Reihe 4 kreuzen, liegt das Feld e4. So hat jedes Feld einen Namen: zuerst der Buchstabe, dann die Zahl.', zeig: ['e4'], namen: true, merke: 'Jedes Feld hat einen Namen, zum Beispiel e4.'},
  {sag: 'Jetzt du: Tippe auf das Feld d5.', mach: {tippe: 'd5'}},
  {sag: 'Und jetzt auf das Feld g2.', mach: {tippe: 'g2'}},
  {sag: 'Noch eines: Tippe auf b7.', mach: {tippe: 'b7'}},
  {sag: 'Sehr gut, du kennst jetzt das Brett. In der nächsten Lektion stellen wir die Figuren auf.'}
]},
{id: 'aufstellung', kap: 'Das Brett', titel: 'Die Aufstellung', text: 'Wo jede Figur am Anfang steht', fen: LEER, schritte: [
  {fen: 'r6r/8/8/8/8/8/8/R6R w - - 0 1', sag: 'Jetzt stellen wir die Figuren auf. Weiss steht unten, Schwarz oben. In die vier Ecken kommen die Türme.', zeig: ['a1', 'h1', 'a8', 'h8'], merke: 'Die Türme kommen in die Ecken.'},
  {fen: 'rn4nr/8/8/8/8/8/8/RN4NR w - - 0 1', sag: 'Neben die Türme kommen die Springer. Sie sehen aus wie Pferde.', zeig: ['b1', 'g1', 'b8', 'g8']},
  {fen: 'rnb2bnr/8/8/8/8/8/8/RNB2BNR w - - 0 1', sag: 'Dann folgen die Läufer.', zeig: ['c1', 'f1', 'c8', 'f8'], merke: 'Von aussen nach innen: Turm, Springer, Läufer.'},
  {fen: 'rnbq1bnr/8/8/8/8/8/8/RNBQ1BNR w - - 0 1', sag: 'Die Dame kommt auf ein Feld in der Mitte, und zwar auf ihre eigene Farbe: die weisse Dame auf das helle Feld d1, die schwarze Dame auf das dunkle Feld d8.', zeig: ['d1', 'd8'], merke: 'Die Dame steht auf ihrer eigenen Farbe.'},
  {fen: 'rnbqkbnr/8/8/8/8/8/8/RNBQKBNR w - - 0 1', sag: 'Der König bekommt das letzte freie Feld daneben.', zeig: ['e1', 'e8']},
  {fen: START, sag: 'Vor die Figuren kommen die Bauern, acht auf jeder Seite. Fertig ist die Grundstellung!', zeig: ['*2', '*7']},
  {sag: 'Weiss macht immer den ersten Zug. Danach wird abgewechselt: Jeder macht genau einen Zug.', merke: 'Weiss beginnt, dann wird abgewechselt.'},
  {sag: 'Jetzt du: Tippe auf die weisse Dame.', mach: {tippe: 'd1'}},
  {sag: 'Und jetzt auf den schwarzen König.', mach: {tippe: 'e8'}},
  {sag: 'Prima! Als Nächstes lernst du, wie jede einzelne Figur zieht.'}
]},
// ───────────── Die Figuren ─────────────
{id: 'turm', kap: 'Die Figuren', titel: 'Der Turm', text: 'Gerade, so weit er will', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', schritte: [
  {sag: 'Das ist der Turm. Er zieht gerade: nach vorne, nach hinten, nach links und nach rechts, so weit er will. Die Punkte zeigen alle Felder, die er erreichen kann.', ziele: 'd4', merke: 'Turm: gerade, so weit er will.'},
  {sag: 'Zum Beispiel ganz nach oben auf d8.', zug: 'd4d8'},
  {sag: 'Oder quer hinüber nach a8.', zug: 'd8a8'},
  {fen: '8/8/8/8/3R2P1/8/8/8 w - - 0 1', sag: 'Über andere Figuren springen darf der Turm nicht. Steht eine eigene Figur im Weg, ist dort Schluss.', ziele: 'd4'},
  {fen: '8/8/8/8/3R2p1/8/8/8 w - - 0 1', sag: 'Eine gegnerische Figur darf er aber schlagen: Er zieht auf ihr Feld, und sie verschwindet vom Brett.', ziele: 'd4', merke: 'Geschlagen wird, indem man auf das Feld der gegnerischen Figur zieht.'},
  {sag: 'So.', zug: 'd4g4'},
  {fen: '8/8/8/8/8/8/8/R7 w - - 0 1', sag: 'Jetzt du: Sammle mit dem Turm alle Sterne ein.' + ZIEHEN, mach: {sterne: ['a5', 'e5', 'e8']}},
  {fen: '1n6/8/8/8/1R2p3/8/8/4b3 w - - 0 1', sag: 'Und jetzt schlage alle schwarzen Figuren. Sie bleiben stehen und wehren sich nicht.', mach: {art: 'sammeln'}},
  {sag: 'Super! Der Turm ist eine starke Figur. Man sagt, er ist etwa fünf Bauern wert.', merke: 'Ein Turm ist etwa 5 Bauern wert.'}
]},
{id: 'laeufer', kap: 'Die Figuren', titel: 'Der Läufer', text: 'Schräg, immer auf seiner Farbe', fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', schritte: [
  {sag: 'Das ist der Läufer. Er zieht schräg, also diagonal, so weit er will.', ziele: 'd4', merke: 'Läufer: schräg, so weit er will.'},
  {sag: 'Zum Beispiel von d4 nach g7.', zug: 'd4g7'},
  {sag: 'Ist dir etwas aufgefallen? Der Läufer bleibt immer auf der gleichen Farbe. Dieser hier wandert nur über dunkle Felder.', ziele: 'g7', merke: 'Ein Läufer bleibt immer auf seiner Farbe.'},
  {fen: '8/8/8/8/8/8/8/2B2B2 w - - 0 1', sag: 'Darum hat jede Seite zwei Läufer: einen für die dunklen und einen für die hellen Felder.', zeig: ['c1', 'f1']},
  {fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', sag: 'Jetzt du: Sammle mit dem Läufer alle Sterne ein.', mach: {sterne: ['a3', 'e7', 'h4']}},
  {fen: '4n3/8/8/1p5r/8/8/8/5B2 w - - 0 1', sag: 'Und jetzt schlage alle schwarzen Figuren mit möglichst wenigen Zügen.', mach: {art: 'sammeln'}},
  {sag: 'Sehr gut! Ein Läufer ist etwa drei Bauern wert.', merke: 'Ein Läufer ist etwa 3 Bauern wert.'}
]},
{id: 'dame', kap: 'Die Figuren', titel: 'Die Dame', text: 'Die stärkste Figur', fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', schritte: [
  {sag: 'Die Dame ist die stärkste Figur. Sie zieht wie Turm und Läufer zusammen: gerade und schräg, so weit sie will.', ziele: 'd4', merke: 'Dame: gerade und schräg, so weit sie will.'},
  {sag: 'Zum Beispiel schräg nach h8,', zug: 'd4h8'},
  {sag: 'und dann gerade nach a8.', zug: 'h8a8'},
  {fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', sag: 'Jetzt du: Sammle mit der Dame alle Sterne ein.', mach: {sterne: ['a4', 'e8', 'h5', 'c2']}},
  {fen: '8/1r4p1/8/8/3n4/8/8/Q7 w - - 0 1', sag: 'Und jetzt schlage alle schwarzen Figuren.', mach: {art: 'sammeln'}},
  {sag: 'Klasse! Die Dame ist etwa neun Bauern wert. Pass gut auf sie auf.', merke: 'Eine Dame ist etwa 9 Bauern wert.'}
]},
{id: 'koenig', kap: 'Die Figuren', titel: 'Der König', text: 'Die wichtigste Figur', fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', schritte: [
  {sag: 'Der König ist die wichtigste Figur. Er zieht in jede Richtung, aber immer nur ein Feld weit.', ziele: 'd4', merke: 'König: in jede Richtung, aber nur ein Feld.'},
  {sag: 'Wird er gefangen, ist die Partie verloren. Darum schützt man ihn besser als alles andere.'},
  {fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', sag: 'Jetzt du: Sammle mit dem König alle Sterne ein.', mach: {sterne: ['e3', 'g4', 'g2']}},
  {fen: '8/8/8/3k4/8/3K4/8/8 w - - 0 1', sag: 'Wichtig: Ein König darf nie auf ein Feld ziehen, das angegriffen wird. Darum dürfen sich zwei Könige nie berühren.', ziele: 'd3', rot: ['c4', 'd4', 'e4'], merke: 'Der König darf nie auf ein angegriffenes Feld.'},
  {sag: 'Die rot markierten Felder c4, d4 und e4 sind für beide Könige verboten.', rot: ['c4', 'd4', 'e4']},
  {sag: 'Gut gemacht! Weil man den König nicht hergeben kann, hat er keinen Punktwert. Er ist unbezahlbar.'}
]},
{id: 'springer', kap: 'Die Figuren', titel: 'Der Springer', text: 'Springt im L über alles', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', schritte: [
  {sag: 'Der Springer zieht ganz besonders: zwei Felder gerade und dann eines zur Seite. Das sieht aus wie ein L.', ziele: 'd4', merke: 'Springer: zwei Felder gerade, eines zur Seite, wie ein L.'},
  {sag: 'Zum Beispiel von d4 nach e6.', zug: 'd4e6'},
  {fen: '8/8/8/2PPP3/2PNP3/2PPP3/8/8 w - - 0 1', sag: 'Als einzige Figur darf er über andere springen. Selbst wenn er ganz eingemauert ist, kommt er heraus.', ziele: 'd4', merke: 'Nur der Springer darf über Figuren springen.'},
  {fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', sag: 'Und noch ein Trick: Steht der Springer auf einem hellen Feld, landet er immer auf einem dunklen, und umgekehrt.', ziele: 'd4'},
  {fen: '8/8/8/8/8/8/8/6N1 w - - 0 1', sag: 'Jetzt du: Sammle mit dem Springer alle Sterne ein.', mach: {sterne: ['f3', 'e5', 'g6']}},
  {fen: '8/8/5p2/3p4/8/2p5/8/1N6 w - - 0 1', sag: 'Und jetzt schlage alle schwarzen Bauern.', mach: {art: 'sammeln'}},
  {sag: 'Toll! Ein Springer ist etwa drei Bauern wert, genau wie ein Läufer.', merke: 'Ein Springer ist etwa 3 Bauern wert.'}
]},
{id: 'bauer', kap: 'Die Figuren', titel: 'Der Bauer', text: 'Klein, aber mit Geheimnis', fen: '8/8/8/8/8/4P3/8/8 w - - 0 1', schritte: [
  {sag: 'Der Bauer zieht nur nach vorne, immer ein Feld. Zurück darf er nie.', ziele: 'e3', merke: 'Bauer: ein Feld nach vorne, nie zurück.'},
  {fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', sag: 'Steht er noch auf seinem Startfeld, darf er beim ersten Zug auch zwei Felder auf einmal vorrücken.', ziele: 'e2', merke: 'Vom Startfeld darf er zwei Felder vorrücken.'},
  {sag: 'So.', zug: 'e2e4'},
  {fen: '8/8/8/3p1p2/4P3/8/8/8 w - - 0 1', sag: 'Der Bauer schlägt anders, als er zieht: schräg nach vorne, ein Feld weit.', ziele: 'e4', merke: 'Der Bauer schlägt schräg nach vorne.'},
  {fen: '8/8/8/4p3/4P3/8/8/8 w - - 0 1', sag: 'Steht direkt vor ihm eine Figur, ist er blockiert. Geradeaus schlagen kann er nicht.', ziele: 'e4', rot: ['e5']},
  {fen: '8/8/8/3p1n2/4P3/8/8/8 w - - 0 1', sag: 'Jetzt du: Dein Bauer kann einen Bauern oder einen Springer schlagen. Schlag die wertvollere Figur!', mach: {zuege: ['e4f5'], falsch: 'Der Springer ist mehr wert als der Bauer. Versuch es nochmals.'}},
  {fen: '8/8/8/1p6/2p5/3p4/4P3/8 w - - 0 1', sag: 'Und jetzt schlage mit deinem Bauern alle schwarzen Bauern.', mach: {art: 'sammeln'}},
  {sag: 'Prima! Der Bauer ist einen Punkt wert, die kleinste Einheit. Aber er hat ein Geheimnis: Erreicht er die letzte Reihe, darf er sich verwandeln. Das lernst du später.', merke: 'Ein Bauer ist 1 Punkt wert.'}
]},
// ───────────── Schach und Matt ─────────────
{id: 'schach', kap: 'Schach und Matt', titel: 'Schach!', text: 'Den König angreifen und retten', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', schritte: [
  {sag: 'Greift eine Figur den gegnerischen König an, nennt man das Schach. Schau, was der weisse Turm macht.'},
  {sag: 'Turm nach a8: Schach! Der schwarze König wird angegriffen.', zug: 'a1a8', merke: 'Schach heisst: Der König wird angegriffen.'},
  {sag: 'Wer im Schach steht, muss das sofort beenden. Dafür gibt es drei Möglichkeiten: wegziehen, etwas dazwischenstellen oder den Angreifer schlagen.', merke: 'Aus dem Schach: wegziehen, dazwischenstellen oder schlagen.'},
  {fen: 'R3k3/8/8/8/8/8/8/4K3 b - - 0 1', sag: 'Erstens: wegziehen. Der König geht auf ein sicheres Feld.', zug: 'e8e7'},
  {fen: 'R3k3/8/8/8/8/8/2r5/4K3 b - - 0 1', sag: 'Zweitens: dazwischenstellen. Der schwarze Turm sperrt den Weg.', zug: 'c2c8'},
  {fen: 'R3k3/8/8/8/8/8/6b1/4K3 b - - 0 1', sag: 'Drittens: den Angreifer schlagen. Der Läufer nimmt den Turm.', zug: 'g2a8'},
  {fen: '4k3/8/8/8/8/8/8/4K2R w - - 0 1', sag: 'Jetzt du: Gib dem schwarzen König Schach!', mach: {art: 'schach', falsch: 'Damit greifst du den König noch nicht an. Versuch es nochmals.'}},
  {fen: '4k3/8/8/8/8/8/8/r3K3 w - - 0 1', sag: 'Jetzt steht dein König im Schach durch den schwarzen Turm. Rette ihn!', mach: {art: 'egal', richtig: 'Gerettet!'}},
  {sag: 'Merke: Einen Zug, nach dem der eigene König im Schach steht, darf man gar nicht machen.', merke: 'Den eigenen König darf man nie im Schach stehen lassen.'}
]},
{id: 'matt', kap: 'Schach und Matt', titel: 'Schachmatt', text: 'So gewinnt man', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', schritte: [
  {sag: 'Kann sich der König aus dem Schach nicht mehr retten, ist er schachmatt. Dann ist die Partie sofort vorbei: Wer mattsetzt, gewinnt.', merke: 'Schachmatt: Schach ohne Rettung. Die Partie ist gewonnen.'},
  {sag: 'Schau genau hin: Der Turm zieht nach a8.', zug: 'a1a8'},
  {sag: 'Der König steht im Schach. Wegziehen geht nicht, seine eigenen Bauern versperren den Weg. Dazwischenstellen oder schlagen geht auch nicht. Das ist Schachmatt!', rot: ['f8', 'h8'], merke: 'Achtung Grundreihe: Der König ist hinter den eigenen Bauern gefangen.'},
  {fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1', sag: 'Jetzt du: Setze den schwarzen König mit einem Zug matt.', mach: {art: 'matt', falsch: 'Das ist noch nicht matt. Schau nochmals genau hin.'}},
  {fen: 'k7/8/1K6/8/8/8/8/7Q w - - 0 1', sag: 'Noch eins: Hier setzt die Dame matt. Findest du den Zug?', mach: {art: 'matt', falsch: 'Das ist noch nicht matt. Wohin kann der König noch fliehen?'}},
  {fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', sag: 'Und zum Schluss ein besonderes Matt mit dem Springer. Man nennt es ersticktes Matt, weil der König zwischen seinen eigenen Figuren keine Luft mehr hat. Findest du es?', mach: {art: 'matt', falsch: 'Noch nicht. Welcher Springerzug greift den König an?'}},
  {sag: 'Ausgezeichnet! Mattsetzen ist das Ziel jeder Partie.'}
]},
{id: 'patt', kap: 'Schach und Matt', titel: 'Patt', text: 'Kein Zug mehr, aber unentschieden', fen: '7k/8/6Q1/8/8/8/8/K7 b - - 0 1', schritte: [
  {sag: 'Jetzt etwas Kniffliges. Schwarz ist am Zug und steht nicht im Schach. Aber jedes Feld rund um den König wird angegriffen: Er hat keinen einzigen erlaubten Zug. Das nennt man Patt.', rot: ['g8', 'g7', 'h7'], merke: 'Patt: kein Schach, aber auch kein erlaubter Zug.'},
  {sag: 'Bei Patt endet die Partie unentschieden, auch wenn eine Seite viel mehr Figuren hat. Für Weiss ist das hier sehr ärgerlich!', merke: 'Patt ist unentschieden.'},
  {fen: '7k/8/8/6Q1/8/8/8/K7 w - - 0 1', sag: 'Pass also auf, dass der Gegner immer noch einen Zug hat. Hier wäre die Dame nach g6 ein Fehler, denn das wäre genau das Patt von vorhin.', rotpfeile: ['g5g6']},
  {sag: 'Jetzt du: Zieh die Dame so, dass Schwarz nicht patt ist, und ohne dass sie geschlagen werden kann.', mach: {art: 'keinPatt', falsch: 'Achtung! Das wäre Patt oder die Dame ginge verloren. Versuch es nochmals.'}},
  {sag: 'Gut aufgepasst! Übrigens: Wer schlecht steht, kann auf ein Patt hoffen. So wird aus einer Niederlage noch ein Unentschieden.'}
]},
// ───────────── Besondere Züge ─────────────
{id: 'rochade', kap: 'Besondere Züge', titel: 'Die Rochade', text: 'König und Turm ziehen zusammen', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', schritte: [
  {sag: 'Die Rochade ist ein besonderer Zug: König und Turm ziehen gleichzeitig. Sie bringt den König in Sicherheit und den Turm ins Spiel.', merke: 'Rochade: König zwei Felder zum Turm, der Turm springt über ihn.'},
  {sag: 'Bei der kurzen Rochade geht der König zwei Felder nach rechts, und der Turm springt auf die andere Seite des Königs.', zug: 'e1g1'},
  {fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', sag: 'Bei der langen Rochade geht der König zwei Felder nach links, Richtung Dame.', zug: 'e1c1'},
  {fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', sag: 'Rochieren darf man nur, wenn König und Turm noch nie gezogen haben, wenn alle Felder dazwischen leer sind und wenn der König nicht im Schach steht und auch nicht über ein angegriffenes Feld ziehen muss.', merke: 'Rochade nur, wenn König und Turm nie gezogen haben, der Weg frei ist und der König nicht durch Schach geht.'},
  {fen: 'r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1', sag: 'Hier darf Weiss nicht kurz rochieren: Der König müsste über f1 ziehen, und f1 wird vom schwarzen Turm angegriffen.', rot: ['f1'], rotpfeile: ['f2f1']},
  {sag: 'Jetzt du: Rochiere so, wie es hier erlaubt ist.', mach: {zuege: ['e1c1'], falsch: 'Das war keine Rochade. Zieh den König zwei Felder Richtung Turm.'}},
  {sag: 'Perfekt! In den meisten Partien rochiert man früh, meistens kurz.'}
]},
{id: 'umwandlung', kap: 'Besondere Züge', titel: 'Die Umwandlung', text: 'Aus dem Bauern wird eine Dame', fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', schritte: [
  {sag: 'Erreicht ein Bauer die letzte Reihe, verwandelt er sich. Du darfst wählen: Dame, Turm, Läufer oder Springer. Fast immer nimmt man die Dame.', zeig: ['b8'], merke: 'Bauer auf der letzten Reihe: verwandeln, meistens in eine Dame.'},
  {sag: 'So wird aus einem kleinen Bauern eine mächtige Dame.', zug: 'b7b8q'},
  {fen: '8/3P2k1/8/8/8/8/8/4K3 w - - 0 1', sag: 'Jetzt du: Zieh den Bauern nach vorne und mach eine Dame daraus.', mach: {zuege: ['d7d8q'], falsch: 'Eine Dame wäre hier viel stärker. Versuch es nochmals.'}},
  {sag: 'Wunderbar! Darum lohnt es sich, Bauern nach vorne zu bringen.'}
]},
{id: 'enpassant', kap: 'Besondere Züge', titel: 'En passant', text: 'Schlagen im Vorbeigehen', fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', schritte: [
  {sag: 'Diese Regel kennen viele nicht. Schau: Schwarz zieht seinen Bauern zwei Felder vor, direkt neben den weissen Bauern.', zug: 'd7d5'},
  {sag: 'Jetzt darf der weisse Bauer ihn schlagen, als wäre er nur ein Feld gezogen. Das heisst en passant, französisch für im Vorbeigehen.', pfeile: ['e5d6'], merke: 'En passant: Zieht ein Bauer zwei Felder neben deinen Bauern, darfst du ihn im Vorbeigehen schlagen.'},
  {sag: 'Jetzt du: Schlage en passant!', mach: {zuege: ['e5d6'], falsch: 'Der Bauer schlägt schräg nach d6. Versuch es nochmals.'}},
  {sag: 'Genau! Wichtig: Das geht nur sofort im nächsten Zug. Wartest du, ist die Chance vorbei.', merke: 'En passant geht nur sofort im nächsten Zug.'}
]},
// ───────────── Gut spielen ─────────────
{id: 'werte', kap: 'Gut spielen', titel: 'Was Figuren wert sind', text: 'Gute und schlechte Tauschgeschäfte', fen: '8/8/8/8/1PNBRQ2/8/8/8 w - - 0 1', schritte: [
  {sag: 'Damit du weisst, ob sich ein Tausch lohnt, gibt man den Figuren Punkte: Bauer eins, Springer drei, Läufer drei, Turm fünf und Dame neun.', zeig: ['*4'], merke: 'Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9'},
  {sag: 'Ein Tausch lohnt sich, wenn du mehr bekommst, als du hergibst. Gibst du einen Springer für einen Turm, gewinnst du zwei Punkte.'},
  {fen: 'k7/8/3r4/8/4N3/2p5/8/K7 w - - 0 1', sag: 'Jetzt du: Dein Springer kann einen Bauern oder einen Turm schlagen. Was ist besser?', mach: {zuege: ['e4d6'], falsch: 'Der Turm ist fünf Punkte wert, der Bauer nur einen. Versuch es nochmals.'}},
  {fen: 'k7/8/8/2p5/3p4/8/8/K2Q4 w - - 0 1', sag: 'Vorsicht vor gedeckten Figuren! Schlägt die Dame den Bauern auf d4, schlägt der andere Bauer zurück. Dann hast du neun Punkte für einen hergegeben.', pfeile: ['d1d4'], rotpfeile: ['c5d4'], merke: 'Vor dem Schlagen prüfen: Ist die Figur gedeckt?'},
  {fen: 'k7/2p5/3n4/8/8/8/8/K2R3b w - - 0 1', sag: 'Jetzt du: Welche Figur kann dein Turm gefahrlos schlagen?', mach: {zuege: ['d1h1'], falsch: 'Der Springer ist vom Bauern gedeckt. Dann wäre dein Turm weg. Schau dich weiter um.'}},
  {sag: 'Super! Zähle vor jedem Schlag kurz nach: Was gewinne ich, und was kann ich verlieren?'}
]},
{id: 'eroeffnung', kap: 'Gut spielen', titel: 'Gut beginnen', text: 'Drei goldene Regeln für den Start', fen: START, schritte: [
  {sag: 'Für den Anfang einer Partie gibt es drei goldene Regeln. Erstens: Besetze die Mitte mit einem Bauern.', zeig: ['d4', 'e4', 'd5', 'e5'], zug: 'e2e4', merke: 'Regel 1: Die Mitte besetzen.'},
  {sag: 'Schwarz macht dasselbe.', zug: 'e7e5'},
  {sag: 'Zweitens: Bring deine Springer und Läufer schnell ins Spiel. Man sagt: entwickeln.', zug: ['g1f3', 'b8c6', 'f1c4', 'f8c5'], merke: 'Regel 2: Springer und Läufer früh entwickeln.'},
  {sag: 'Drittens: Bring deinen König mit der Rochade in Sicherheit.', zug: 'e1g1', merke: 'Regel 3: Früh rochieren.'},
  {sag: 'Und noch ein Tipp: Hol die Dame nicht zu früh heraus, sonst wird sie von den kleineren Figuren gejagt.', merke: 'Die Dame nicht zu früh herausholen.'},
  {fen: START, sag: 'Jetzt du: Mach einen guten ersten Zug für Weiss.', mach: {zuege: ['e2e4', 'd2d4', 'g1f3', 'c2c4', 'b1c3'], antwort: {e2e4: 'e7e5', d2d4: 'd7d5', g1f3: 'g8f6', c2c4: 'e7e5', b1c3: 'd7d5'},
    falsch: 'Kein schlimmer Zug, aber besser ist ein Bauer in die Mitte oder ein Springer. Versuch es nochmals.'}},
  {sag: 'Schwarz hat geantwortet. Jetzt entwickle einen Springer oder einen Läufer.', mach: {art: 'figur', figur: 'NB', falsch: 'Bring jetzt einen Springer oder einen Läufer ins Spiel.'}},
  {sag: 'Sehr gut! Mit diesen Regeln startest du in jede Partie gut.'}
]},
{id: 'gabel', kap: 'Gut spielen', titel: 'Die Gabel', text: 'Zwei Figuren auf einmal angreifen', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', schritte: [
  {sag: 'Eine Gabel ist ein Angriff auf zwei Figuren gleichzeitig. Der Gegner kann nur eine davon retten.', merke: 'Gabel: eine Figur greift zwei auf einmal an.'},
  {sag: 'Schau: Springer nach c7.', zug: 'b5c7'},
  {sag: 'Schach, und gleichzeitig wird der Turm angegriffen! Der König muss weg, und dann frisst der Springer den Turm.', pfeile: ['c7e8', 'c7a8']},
  {sag: 'So.', zug: ['e8d7', 'c7a8']},
  {fen: '2q3k1/8/8/3N4/8/8/8/4K3 w - - 0 1', sag: 'Jetzt du: Finde die Springergabel gegen König und Dame!', mach: {zuege: ['d5e7'], antwort: {d5e7: 'g8f7'}, falsch: 'Dieser Zug greift nicht beide an. Such ein Feld, von dem aus der Springer König und Dame trifft.'}},
  {sag: 'Der König ist ausgewichen. Und jetzt hol dir die Dame!', mach: {zuege: ['e7c8']}},
  {sag: 'Gabeln gibt es mit jeder Figur, am häufigsten mit Springer, Bauer und Dame.'}
]},
{id: 'fesselung', kap: 'Gut spielen', titel: 'Die Fesselung', text: 'Eine Figur, die nicht weg darf', fen: '4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1', schritte: [
  {sag: 'Hier steht der schwarze Springer genau zwischen dem weissen Läufer und seinem König. Zöge er weg, stünde sein König im Schach. Darum darf er nicht ziehen: Er ist gefesselt.', pfeile: ['b5e8'], ziele: 'c6', merke: 'Fesselung: Eine Figur darf nicht weg, weil sonst ihr König angegriffen wäre.'},
  {sag: 'Eine gefesselte Figur kann man in Ruhe angreifen, zum Beispiel mit einem Bauern.'},
  {fen: '4k3/3n4/8/8/8/8/8/4KB2 w - - 0 1', sag: 'Jetzt du: Fessle den schwarzen Springer an seinen König.', mach: {zuege: ['f1b5'], falsch: 'Stell den Läufer so, dass der Springer genau zwischen Läufer und König steht.'}},
  {sag: 'Genau so! Fesselungen machen dem Gegner das Leben schwer.'}
]},
{id: 'schaefer', kap: 'Gut spielen', titel: 'Das Schäfermatt', text: 'Ein berühmter Trick, und wie man ihn abwehrt', fen: START, schritte: [
  {sag: 'Ein berühmter Anfängertrick heisst Schäfermatt. Es lohnt sich, ihn zu kennen, damit er dir nie passiert.'},
  {sag: 'Weiss holt Läufer und Dame früh heraus. Beide zielen auf das Feld f7.', zug: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6']},
  {sag: 'Das Feld f7 schützt nur der schwarze König. Schwarz hat gerade den Springer nach f6 gezogen und übersehen, was droht.', pfeile: ['c4f7', 'h5f7'], rot: ['f7']},
  {sag: 'Jetzt du: Findest du das Matt?', mach: {art: 'matt', falsch: 'Das ist noch nicht matt. Schlag auf dem schwachen Feld f7.'}},
  {fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', sag: 'So wehrst du dich als Schwarz: Schütze das Feld f7, bevor es zu spät ist. Zum Beispiel greift der Bauer auf g6 die Dame an und versperrt ihr den Weg.', zug: 'g7g6', merke: 'Gegen das Schäfermatt: das Feld f7 schützen.'},
  {fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', sag: 'Jetzt du als Schwarz: Verteidige das Feld f7!', mach: {zuege: ['g7g6', 'd8e7', 'd8f6', 'g8h6'], falsch: 'Damit ist f7 noch nicht geschützt. Versuch es nochmals.'}},
  {sag: 'Gut verteidigt! Lass dich nie von einer frühen Dame überrumpeln.'}
]},
// ───────────── Matt setzen ─────────────
{id: 'damematt', kap: 'Matt setzen', titel: 'Matt mit der Dame', text: 'König und Dame gegen König', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', schritte: [
  {sag: 'Bleiben am Schluss nur König und Dame gegen einen König übrig, kannst du immer gewinnen. So geht es.'},
  {sag: 'Mit der Dame sperrst du den König in einen immer kleineren Bereich ein. Sie hält dabei etwa einen Springerzug Abstand, damit sie nicht geschlagen wird.', merke: 'Mit der Dame einsperren, Abstand wie ein Springerzug.'},
  {sag: 'Ist der König am Rand, holst du deinen eigenen König zur Hilfe. Dann setzt die Dame matt.', merke: 'Am Rand: den eigenen König holen, dann matt.'},
  {fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', sag: 'Zum Beispiel so.', zug: 'c1c8'},
  {fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', sag: 'Jetzt du! Setze den schwarzen König matt, ich spiele Schwarz. Lass ihm aber immer einen Zug übrig, sonst ist es Patt.', mach: {art: 'mattSetzen'}},
  {sag: 'Hervorragend! Mit einer Dame mehr gewinnst du jetzt jede Partie.'}
]},
{id: 'turmmatt', kap: 'Matt setzen', titel: 'Matt mit zwei Türmen', text: 'Das Treppenmatt', fen: '8/8/3k4/8/8/8/7R/K5R1 w - - 0 1', schritte: [
  {sag: 'Mit zwei Türmen geht das Matt besonders schön, wie eine Treppe: Die Türme schieben den König Reihe um Reihe an den Rand.', merke: 'Treppenmatt: Die Türme schieben den König abwechselnd an den Rand.'},
  {sag: 'Der erste Turm gibt Schach.', zug: 'g1g6'},
  {sag: 'Der König weicht nach oben aus.', zug: 'd6d7'},
  {sag: 'Der zweite Turm gibt Schach auf der nächsten Reihe.', zug: 'h2h7'},
  {sag: 'Der König muss auf den Rand.', zug: 'd7d8'},
  {sag: 'Und der erste Turm setzt matt!', zug: 'g6g8'},
  {fen: '8/8/8/3k4/8/8/7R/K5R1 w - - 0 1', sag: 'Jetzt du: Setze mit den beiden Türmen matt. Ich spiele Schwarz. Achte darauf, dass der König deine Türme nicht schlagen kann.', mach: {art: 'mattSetzen'}},
  {sag: 'Wunderbar! Jetzt kennst du alles, was du für eine richtige Partie brauchst.'}
]}
];
})();
