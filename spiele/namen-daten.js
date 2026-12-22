// Vornamen: Herkunft und Bedeutung. Zeile: Namen (nach ~ nur zum Suchen, ! = Namen gehören nur dem Sinn nach zusammen)|Herkunft (? = nicht gesichert)|Bedeutung|Zusatz
(function () {
const HER = {d: 'Althochdeutsch', h: 'Hebräisch', g: 'Griechisch', l: 'Lateinisch', n: 'Altnordisch', k: 'Keltisch', a: 'Arabisch', t: 'Türkisch', s: 'Slawisch', p: 'Persisch', i: 'Altindisch (Sanskrit)', e: 'Englisch', A: 'Aramäisch', b: 'Albanisch', f: 'Französisch', r: 'Italienisch', o: 'Baskisch', G: 'Germanisch', T: 'Tamilisch', J: 'Japanisch', H: 'Hawaiisch', w: 'Schwedisch', B: 'Tupi (Brasilien)', E: 'Etruskisch', u: 'Herkunft umstritten'};
const ROH = `
Aaron,Aron|?h|vielleicht: der Erleuchtete|In der Bibel der Bruder von Mose. Der Name kommt wohl aus dem Ägyptischen.
Abraham,Ibrahim,Ebrahim,Avraham|h|Vater vieler Völker|Stammvater von Juden, Christen und Muslimen.
Adam,Adamo|h|Mensch|Verwandt mit «adama», Erde.
Adelheid,Heidi,Adele,Adelaide,Alice,Alicia,Elke~Heidy,Alizia,Adela|d|von edlem Wesen|Aus «adal» (edel) und «heit» (Art, Wesen).
Adolf,Adolfo,Adolphe,Adolph~Dölf,Dölfi,Dolf,Dölfu,Dolfi|d|edler Wolf|Aus «adal» (edel) und «wolf» (Wolf).
Adrian,Adriana,Adriano,Adrienne,Adrien,Hadrian~Adi,Ädu|l|aus der Stadt Hadria|Nach der Stadt Hadria in Norditalien, die auch der Adria den Namen gab.
Agatha,Agathe,Agata~Agi|g|die Gute|Von «agathos», gut.
Agnes,Agnese,Ines,Inés,Agnieszka~Agnès|g|rein, heilig|Von «hagnos». Ines ist die spanische und portugiesische Form.
Agron|b|König der Illyrer|König Agron herrschte im 3. Jahrhundert vor Christus an der Adria.
Aileen,Eileen,Ilene,Aylin Aileen|?k|vielleicht: die Strahlende|Irische Form von Helena oder Aveline.
!Ainhoa,Itziar,Nerea,Maite,Leire|o|Ort oder Liebe|Ainhoa, Itziar und Leire sind Wallfahrtsorte, Maite heisst geliebt.
Akira|J|hell, klug|
Alain,Alan,Allan,Allen|?k|vielleicht: schön oder Fels|Kam mit den Bretonen nach England.
Alba|l|Morgendämmerung|Von «alba», die Weisse.
Albert,Alberto,Alberta,Albrecht,Adalbert,Bert~Berti,Bärti,Albi|d|edel und glänzend|Aus «adal» (edel) und «beraht» (glänzend).
Alexander,Alexandra,Alex,Sandra,Sandro,Alessandro,Alessandra,Alejandro,Sascha,Alexandre,Alexia,Aleksandar,Aleksandra,Xander,Sanja~Lex,Ale,Sändi,Sändle,Sandy,Aleksander|g|beschützt die Menschen|Aus «alexein» (beschützen) und «aner» (Mann, Mensch).
Alexis,Alessio,Alexej,Aleksej,Alessia,Alexei,Alessya|g|der Helfer, Beschützer|Von «alexein», beschützen.
Alfonso,Alfons,Alphonse,Alonso,Afonso,Alfonsa~Fonsi,Fons,Alfi|G|edel und bereit|Name vieler spanischer Könige.
Alfred,Alfredo,Fred,Freddy~Fredi,Fredy,Alf|G|Rat der Elfen|Altenglisch aus «alf» (Elf, Naturgeist) und «rad» (Rat).
Ali,Aliya,Alia,Alya Ali~Aliyah|a|erhaben, hoch|Name des Schwiegersohns des Propheten Mohammed.
Alina,Aline|?u|edel|Kurzform von Adelina oder von anderen Namen auf -alina.
Alma|l|die Nährende, Gütige|Von «almus». Auf Spanisch heisst «alma» Seele.
Alois,Aloisia,Aloys,Alwis~Wisel,Wisi,Louisi|?d|sehr weise|Aus «al» (ganz) und «wis» (weise). Oft auch als Form von Ludwig verstanden.
Alvaro,Álvaro,Elvis Alvaro|?G|Wächter aller|Westgotischer Name aus Spanien und Portugal.
Alwin,Alvin,Alwine|d|edler Freund|Aus «adal» (edel) und «wini» (Freund).
Amanda|l|die Liebenswerte|Von «amare», lieben.
Amber,Ambra|a|der Bernstein|Von arabisch «anbar».
Amelie,Amalia,Amalie,Amelia,Amélie~Emmely|G|tüchtig, tatkräftig|Vom Geschlecht der Amaler, einer gotischen Königsfamilie.
Amir,Emir,Amira|a|Fürst, Prinzessin|Vom gleichen Wort kommt der Titel Emir.
Amy,Aimée~Aimee|f|die Geliebte|Von «aimer», lieben.
Anand,Ananda,Anandi|i|Freude, Glück|
Anastasia,Nastja,Stasia~Anastasija|g|Auferstehung|Von «anastasis».
Andreas,Andrea,Andrew,Andrin,Andri,Andrej,Andres,André,Andrée,Andrina,Drew,Andi,Andy,Resli~Res,Ändu,Ändu,Andris,Andrei,Ondrej|g|tapfer, mannhaft|Von «andreios». Andri und Andrin sind rätoromanische Formen.
Angela,Angelika,Angelo,Angelina,Angélique,Angie,Engel,Ángel~Geli,Angelica|g|Engel, Bote|Von «angelos», Bote.
Anina,Annina Anina,Ania,Anissa Anina,Anik,Anic|h|Anmut, Gnade|Form von Anna.
Anissa,Anisa,Anis,Anissa|a|freundlich, gesellig|
Anna,Anne,Anja,Annette,Anita,Anouk,Annika,Hanna,Hannah,Annina,Nancy,Anaïs,Anneli,Ann,Ana,Hana~Anni,Änni,Annie,Änneli,Annelie,Nanni,Anya,Antje|h|Anmut, Gnade|Von «Channa». Eine der häufigsten Wurzeln für Mädchennamen.
Anselm,Anselmo|d|unter dem Schutz der Götter|Aus «ans» (Gottheit) und «helm» (Schutz).
Anton,Antonia,Antonio,Antoine,Toni,Tony,Antoinette,Antonella,Antonietta,Anthony,Tonja~Töneli,Tönu,Tonia,Antonija|?E|vom Geschlecht der Antonier|Alte römische Familie, zu der auch Marcus Antonius gehörte. Der Ursprung liegt wohl bei den Etruskern.
Arben,Arbnor,Arbenita,Arbër,Arbana,Arber~Beni Arben|b|der Albaner|Nach dem alten Namen Arbër für Albanien.
Ariane,Ariana,Arianna,Ariadne|g|die Hochheilige|In der Sage half Ariadne mit einem Faden aus dem Labyrinth.
Arjun,Arjuna|i|hell, silbern|Grosser Bogenschütze im indischen Epos Mahabharata.
Armin,Arminio|?G|vielleicht: gross, erhaben|Vom Cheruskerfürsten Arminius, der im Jahr 9 die Römer schlug.
Arnold,Arnaud,Arno,Arnoldo,Noldi~Nöldi|d|herrscht wie ein Adler|Aus «arn» (Adler) und «waltan» (herrschen).
Arthur,Artur,Arturo~Turi,Thuri|?k|vielleicht: der Bär|Durch König Artus bekannt. Keltisch «artos» heisst Bär.
Ashley,Ashlyn|e|Wald mit Eschen|Ursprünglich ein Ortsname.
Asia|?u|Osten, Sonnenaufgang|In Italien beliebt, nach dem Erdteil.
Astrid,Asta,Astri|n|göttlich schön|Aus «ass» (Gottheit) und «fridr» (schön).
Atlas|g|der Tragende|Trägt in der Sage den Himmel.
Attila,Atilla,Etzel|?G|Väterchen|Name des Königs der Hunnen.
Audrey,Audry,Etheldreda|G|edle Kraft|Altenglisch «Æthelthryth».
August,Augustin,Augusto,Augusta,Auguste,Augustine,Agostino,Gustl,Augustus,Agustin,Agostina~Gusti August,Gusti,Göschti,Augi|l|der Erhabene|Ehrenname des ersten römischen Kaisers. Nach ihm heisst der Monat August.
Aurel,Aurelia,Aurelio,Aurelius,Aurélie,Orell~Aurelie|l|golden|Vom Geschlecht der Aurelier, zu «aureus», golden.
Aurora,Aurore|l|Morgenröte|Römische Göttin der Morgenröte.
Ava|?u|Vogel oder Leben|Vielleicht zu lateinisch «avis» (Vogel), oft auch als Form von Eva verstanden.
Aylin,Ayla,Aileen Ay|t|Mondschein|Von «ay», Mond. Ayla heisst Lichthof um den Mond.
Ayse,Aischa,Aisha,Aïcha,Ayşe~Aicha|a|die Lebendige|Name der Frau des Propheten Mohammed.
Azra|a|unberührt|In der Türkei und in Bosnien beliebt.
Balthasar,Baltasar,Baldassare,Balz,Belsazar,Balthazar~Balzli,Balts,Hauser,Balti|?u|Gott schütze sein Leben|Einer der Heiligen Drei Könige. Der Ursprung liegt in Babylonien.
Barbara,Barbla,Babette,Barbra,Varvara~Babs,Bäbeli,Babsi|g|die Fremde|Von «barbaros». So nannten die Griechen alle, die nicht Griechisch sprachen.
Bartholomäus,Bartolomeo,Barthélemy,Bart,Bartosz,Bartlomiej~Barthli,Bartli,Meo,Bartholomeus|A|Sohn des Tolmai|Einer der zwölf Apostel.
Basil,Basilius,Basile,Vasil,Wassili,Basilio,Vasilis,Wassily,Vasile,Vasco Basil~Basi,Baschi,Basileus|g|der Königliche|Von «basileus», König. Auch das Basilikum heisst so.
Beat,Beata,Beate,Beatus~Beätu,Batti,Beda|l|glücklich, selig|Der heilige Beatus lebte der Sage nach in den Höhlen über dem Thunersee.
Beatrice,Beatrix,Bea,Béatrice,Beatriz~Trix,Trixli,Trixi|l|die Glück bringt|Von «beatus», glücklich.
Benedikt,Benedict,Benedetto,Benedetta,Benoît,Bénédicte,Benito~Benoit,Bänz,Bänzli|l|der Gesegnete|Der heilige Benedikt gründete die Benediktiner.
Benjamin,Beniamino,Ben,Benno Ben,Benny~Beni,Benji,Bänni,Benj|h|Sohn der rechten Hand, Glückskind|In der Bibel der jüngste Sohn von Jakob.
Benno|d|Bär|Kurzform von Bernhard.
Bernhard,Bernard,Bernadette,Bernardo,Bernd,Bernarda,Bernardino~Bärni,Berni,Hardi,Päni|d|stark wie ein Bär|Aus «bero» (Bär) und «harti» (stark).
Berta,Bertha,Bertolt,Berthold,Bertrand,Bertram~Berti Berta|d|die Glänzende|Von «beraht», glänzend.
Besnik,Besa,Besarta,Besim,Besart~Besi|b|treu, ehrlich|Zu «besa», dem Ehrenwort der Albaner.
Bianca,Bianka,Blanca,Blanche|r|die Weisse, Glänzende|Vom germanischen «blank».
Björn,Bjarne,Bjørn|n|Bär|
Blerim,Blerina,Blerta,Blerona,Blerina~Blerä|b|frisches Grün, Frühling|Von «blerim», dem Grünen in der Natur.
Bogdan,Bogdana,Božidar,Bozidar,Bozena,Božena|s|von Gott gegeben|Aus «bog» (Gott) und «dan» (gegeben).
Boris|?s|vielleicht: Kämpfer|Oft als Kurzform von Borislaw erklärt, dem ruhmreichen Kämpfer.
Bradley,Brad|e|breite Lichtung|Ursprünglich ein Ortsname.
Brigitte,Birgit,Brigitta,Bridget,Britta,Birgitta,Gitta,Brigit,Birgitte,Britt~Gitti,Brigä|k|die Erhabene|Nach der irischen Göttin und der Heiligen Brigid.
Brooke,Brook|e|der Bach|
Bruno,Bruna|d|der Braune|Vielleicht ein Deckname für den Bären.
Bryce,Brice,Bricius,Brix|?k|gesprenkelt|
Burkhard,Burkard,Burkhart,Burchard~Buri,Burki,Burgi|d|starker Schutz|Aus «burg» (Schutz, Burg) und «harti» (stark).
Can,Canan,Cansu,Caner|t|Seele, Leben|Man spricht es «Dschan». Das Wort kommt aus dem Persischen.
Carina,Karina,Karine|?l|die Liebe, Kleine|Von «carus» (lieb), manchmal auch eine Form von Katharina.
Carmelo,Carmela,Carmelina,Melo~Carmeli|h|vom Berg Karmel|«Karmel» heisst Garten, Weinberg Gottes.
Carmen|?l|Lied oder Weingarten|Geht auf den Berg Karmel zurück («Garten»). Das lateinische «carmen» heisst Lied.
Cassandra,Kassandra|?g|die über Männer strahlt|Sie sah in der Sage den Untergang von Troja voraus, doch niemand glaubte ihr.
Cedric,Cédric~Cedi|?e|Herkunft offen|Der Schriftsteller Walter Scott prägte den Namen 1819 im Roman Ivanhoe.
Chantal|f|steiniger Ort|Nach der heiligen Johanna Franziska von Chantal und ihrem Heimatort.
Chelsea|e|Landeplatz für Kreide|Stadtteil von London.
Chiara,Clara,Klara,Claire,Clarissa,Kiara,Clair~Klärli,Clärli,Kläri|l|hell, klar, berühmt|Von «clarus».
Chloe,Chloé,Chloë,Cloe,Cloé|g|junges Grün|Beiname der Göttin Demeter.
Christian,Christina,Christine,Kristina,Christiane,Christa,Kristin,Kirsten,Kristian,Tina,Cristina,Cristiano,Carsten,Kerstin,Christel,Krystyna,Kersti~Chrigi,Chrigu,Chrigel,Stini,Kristine,Christiana,Hristina,Chris Christian,Christin|g|gehört zu Christus|«Christos» heisst der Gesalbte.
Christoph,Christopher,Christophe,Cristoforo,Kristof,Cristobal,Chris~Christof,Stöffi,Stoffel,Töffel,Krzysztof|g|der Christus trägt|Der heilige Christophorus ist der Schutzpatron der Reisenden.
Claudia,Claudio,Claude,Claudius,Claudine,Claudette~Clodi,Klaudia|l|aus dem Geschlecht der Claudier|Alte römische Familie. Dahinter steckt «claudus», hinkend.
Clemens,Klemens,Clemente,Clementine,Clément|l|mild und gütig|Von «clemens».
Colin,Collin|g|Sieg des Volkes|Englische und französische Kurzform von Nikolaus. In Schottland auch «junger Hund».
Columban,Kolumban,Colombe,Colomba,Colombo|l|die Taube|Der irische Mönch Kolumban zog im 7. Jahrhundert durch die Schweiz.
Corinne,Corina,Corinna,Korinna,Cora~Corine,Corin|g|das Mädchen|Von «kore», Mädchen.
Cornelia,Conny,Kornelia,Cornelius,Cornel,Kornel,Nele,Neele,Cornelis~Corni,Nelia,Corneli|l|aus dem Geschlecht der Cornelier|Alte römische Familie. Vielleicht zu «cornu», Horn.
Corsin,Corsina|?u|Herkunft offen|Rätoromanischer Name, vielleicht «der Korse» oder zu «cursus», Lauf.
Cosima,Cosimo,Kosmas,Cosmo,Cosmin|g|Ordnung, Schmuck|Von «kosmos».
Cyrill,Kyrill,Cyril,Cirillo,Kiril|g|gehört dem Herrn|Von «kyrios», Herr. Nach dem heiligen Kyrill heisst die kyrillische Schrift.
Cyrus,Kyros,Ciro,Kourosh|?p|wie die Sonne|Gründer des Persischen Reichs.
Cäcilia,Cécile,Cecilia,Silke,Cäcilie,Caecilia,Zilla~Cilli,Zili|l|aus dem Geschlecht der Caecilier|Cäcilia ist die Schutzheilige der Musik. Zu «caecus», blind.
Cäsar,Cesar,Cesare,César,Caesar,Cesarina,Cesario~Caesare|l|der Kaiser|Nach Gaius Julius Cäsar. Sein Name wurde zu «Kaiser» und «Zar».
Céline,Celine,Celina,Selina,Marceline Celine|?l|die Himmlische|Von «caelum» (Himmel) oder griechisch «selene» (Mond).
Dagmar|n|Tag und berühmt|Durch eine dänische Königin bekannt. Vielleicht aus dem slawischen Dragomira.
Daisy|e|das Gänseblümchen|Altenglisch «Auge des Tages», weil es sich am Morgen öffnet.
Damian,Damiano,Damien|g|der Bezwinger|Von «damazein». Kosmas und Damian sind die Schutzheiligen der Ärzte.
Dana,Danae,Danaë,Danja Daniel,Danica,Danika|?u|Morgenstern oder Gott ist Richter|Kurzform von Daniela. Danica ist auf Slawisch der Morgenstern.
Daniel,Daniela,Daniele,Danielle,Danilo,Dan,Danijel,Danijela~Dani,Dänu,Danny,Däni|h|Gott ist mein Richter|In der Bibel überlebt Daniel die Löwengrube.
Danja,Dania Danja,Danya|h|Gott ist mein Richter|Form von Daniela.
Daphne,Dafne,Dafina Daphne|g|der Lorbeer|In der Sage verwandelte sich Daphne auf der Flucht vor Apollo in einen Lorbeerbaum.
Dardan,Dardana|b|aus dem Volk der Dardaner|Sie lebten in der Antike im Gebiet des heutigen Kosovo.
Dario,Darius,Daria,Dariusz|p|hält am Guten fest|Name grosser persischer Könige.
Darko,Darka,Darija Darko,Darinka,Dora Darko|s|das Geschenk|Von «dar», Gabe.
David,Davide,Dave,Davina,Davud,Dawid~Dävu,Däve,Davi|h|der Geliebte|Besiegte in der Bibel den Riesen Goliath und wurde König.
Deborah,Debora,Debby|h|die Biene|In der Bibel eine Richterin und Prophetin.
Deepa,Deepak,Dipa,Dipak,Deepika,Dipika|i|Lampe, Licht|Vom gleichen Wort kommt das Lichterfest Diwali.
Delia,Délia|g|von der Insel Delos|Beiname der Göttin Artemis.
Denise,Denis,Dennis,Dionys,Dion,Denys,Deniz Denis|g|gehört dem Dionysos|Dionysos ist der griechische Gott des Weins.
Deniz|t|Meer|
Detlef,Detlev|d|Erbe des Volkes|Aus «diot» (Volk) und «leva» (Hinterlassenschaft).
Diana,Diane,Dijana|l|die Göttliche, Leuchtende|Römische Göttin des Mondes und der Jagd.
Diego|?u|Herkunft offen|Spanischer Name, oft mit Santiago (Jakob) verbunden.
Dietrich,Dieter,Dirk,Dietmar,Theoderich,Thierry,Derek,Till,Tilo,Thilo,Tilman,Tillmann~Didi,Dieti|d|mächtig im Volk|Aus «diot» (Volk) und «rihhi» (mächtig). Dieter: Volk und Heer.
Dilan,Dilara,Dilek Dilan|p|Herzen|Von «dil», Herz. In der Türkei und in Kurdistan beliebt.
Dolores,Lola,Lolita~Doloris|l|die Schmerzen|Zu Ehren von Maria, der Mutter der Schmerzen.
Dominik,Dominique,Dominic,Domenico,Domenica,Dominika,Domingo~Domi,Dömu,Dömi|l|gehört dem Herrn|Von «dominus». Früher gab man ihn gern Sonntagskindern.
Donald,Donal|k|Herrscher der Welt|Schottischer Name.
Donat,Donato,Donatella,Donata|l|von Gott geschenkt|Von «donare», schenken.
Doris,Dorina|g|die aus Doris stammt|Doris ist eine Landschaft in Griechenland und in der Sage eine Meeresnymphe.
Dorothea,Dorothee,Dorothy,Dora,Dorothée,Dorli,Dorit,Thea~Dorli,Dörte,Doro,Theodora,Theodor,Theo,Teodoro,Feodor,Fjodor,Théo|g|Geschenk Gottes|Aus «doron» (Geschenk) und «theos» (Gott). Theodor enthält die gleichen Wörter umgekehrt.
Dragan,Dragana,Draga,Drago,Dragica,Carolina Dragan|s|lieb, teuer|Von «drag», lieb.
Drita,Driton,Dritan,Dritëro,Dritero|b|Licht|
Duncan|k|dunkler Krieger|Schottischer Königsname, bekannt aus «Macbeth».
Dylan,Dillon,Dilan Dylan|k|Sohn der Welle, Flut|Gott des Meeres in den Sagen von Wales.
Eberhard,Everard,Eberhart~Ebi,Hardi Eberhard,Eber|d|stark wie ein Eber|Aus «ebur» (Eber) und «harti» (stark).
Edeltraud,Edeltrud|d|edle Kraft|Aus «adal» (edel) und «trud» (Kraft).
Eden,Éden,Aden|h|Paradies, Wonne|Garten der Bibel.
Edgar,Edgardo|G|schützt den Besitz mit dem Speer|Altenglisch aus «ead» (Besitz) und «gar» (Speer).
Edith,Edita,Editha|G|kämpft um den Besitz|Altenglisch aus «ead» (Besitz, Glück) und «gyth» (Kampf).
Edmund,Edmond,Edmondo,Edmunda~Edmündli|G|Schützer des Besitzes|Altenglisch aus «ead» (Besitz, Glück) und «mund» (Schutz).
Eduard,Edward,Edoardo,Edi,Eduardo,Édouard~Edy,Eddy,Eddie,Ted,Edouard|G|Hüter des Besitzes|Altenglisch aus «ead» (Besitz, Glück) und «weard» (Hüter).
Edwin,Erwin,Edwina~Wini|G|guter Freund|Edwin: Freund des Besitzes. Erwin: aus «heri» (Heer) und «wini» (Freund).
Egon,Eckhard,Eckart,Ekkehard~Ecki,Eckehard|d|scharf wie eine Schwertspitze|Von «ekka», Schneide, Spitze.
Elea,Eleah,Elaya|?u|Herkunft offen|Moderner Name, oft zu Eleonora oder zur griechischen Stadt Elea gestellt.
Eleonora,Eleonore,Leonora,Eleanor,Lenore,Ellinor,Nora,Norah,Eléonore~Nori,Elinor|?u|vielleicht: die Fremde oder Licht|Durch Königin Eleonore von Aquitanien verbreitet. Nora kommt auch von Honora, der Ehre.
Elias,Elia,Eliane,Eliana,Ilja,Elijah,Ilias,Ilyas,Elio Elias,Eliot,Elliot,Elyas~Eli,Elie|h|mein Gott ist Jahwe|In der Bibel ein grosser Prophet.
Elif|t|schlank wie der erste Buchstabe|Alif ist der erste Buchstabe im arabischen Alphabet, ein gerader Strich.
Elio|g|Sonne|Italienische Form von Helios, dem Sonnengott.
Elisabeth,Bettina,Betty,Elsbeth,Lisa,Elisa,Elizabeth,Isabel,Isabelle,Isabella,Elsa,Else,Lisbeth,Elise,Ilse,Liesel,Sissi,Bettina,Babettli,Isabell,Elisabetta,Lise,Betli~Bethli,Bethli,Betti,Lisi,Lisette,Ella Elisabeth,Lis,Lys,Lisbet,Liseli,Bella,Isa,Elisabet,Izabela|h|Gott ist mein Versprechen|Von «Elischeba». Aus dem langen Namen wurden Dutzende kurze.
Ella|?u|die ganz Andere oder Fee|Kurzform vieler Namen wie Eleonora, Elisabeth oder Gabriella.
Elmar,Elmo Elmar,Almar,Ilmar~Elmi|G|berühmt und edel|Aus «agil» (Schwertspitze) oder «adal» (edel) und «mari» (berühmt).
Elvira,Elvire~Elvi|?G|Herkunft offen|Westgotischer Name aus Spanien.
Emanuel,Emmanuel,Manuel,Manuela,Emanuela,Emmanuelle,Manolo~Manu,Mänu,Mani|h|Gott ist mit uns|Von «Immanuel».
Emil,Emilia,Emilio,Emily,Emilie,Émile,Emile,Milo Emil~Migg,Miggel,Emely,Emmi Emilie|l|eifrig, wetteifernd|Vom römischen Geschlecht der Aemilier.
Emine,Emina,Amina,Amin,Emin,Aminata,Amine|a|vertrauenswürdig|Amina hiess die Mutter des Propheten Mohammed.
Emma,Irma,Emmy,Irmgard,Irmela,Irmtraud,Armgard~Emmeli,Emmi,Irmi|d|allumfassend, gross|Von «irmin», allumfassend, erhaben.
Emre,Emrah|?t|Freund, Bruder|Bekannt durch den Dichter Yunus Emre aus dem 13. Jahrhundert.
Enea,Aeneas,Enée,Äneas,Eneas~Eni|?g|der Gelobte|Der Held Aeneas floh aus Troja und wurde Stammvater der Römer.
Engelbert,Ingbert~Engel Engelbert,Berti Engelbert|d|glänzend wie ein Engel|Der erste Teil meinte wohl zuerst das Volk der Angeln.
Enis,Enes|a|vertrauter Freund|
Ennio|?l|Herkunft offen|Von einer alten römischen Familie, zu der der Dichter Ennius gehörte.
Enzo|r|Kurzform anderer Namen|Kommt von Lorenzo, Vincenzo oder vom alten Namen Heinz.
Erasmus,Rasmus,Erasmo,Elmo~Rasi|g|der Liebenswerte|Nach dem heiligen Erasmus heisst das Elmsfeuer.
Erhard,Erhart,Ehrhard|d|stark durch Ehre|Aus «era» (Ehre) und «harti» (stark).
Erich,Erik,Eric,Erika,Erica,Eirik,Érik~Riki,Erigg|n|allein mächtig|Aus «ei» (allein, immer) und «rik» (mächtig).
Erkan|t|Blut eines Helden|Aus «er» (Mann, Held) und «kan» (Blut).
Ernst,Ernesto,Ernestine,Ernest,Erna,Ernesta~Aschi,Ernschtli,Erni,Äschi|d|ernst, entschlossen|Vom Wort «ernust», Ernst, Kampf.
Esmeralda,Smaragda,Emerald|l|der Smaragd|Bekannt aus «Der Glöckner von Notre-Dame».
Esra,Ezra,Esdra,Azra Esra|?u|Hilfe oder nächtliche Reise|Hebräisch: Hilfe, ein Schreiber in der Bibel. Als türkischer Mädchenname: Reise in der Nacht.
Estelle,Stella,Estella,Estrella,Estel~Stelli,Stellä|l|der Stern|Von «stella».
Esther,Ester,Hester~Esthi|?p|Stern|In der Bibel eine jüdische Königin von Persien.
Eugen,Eugenio,Eugenia,Eugène,Eugénie,Gene,Jewgeni~Geni,Genu,Eugenie,Eugene|g|von edler Herkunft|Aus «eu» (gut) und «genos» (Herkunft).
Eva,Eve,Evelyn Eva,Evi,Ewa,Hawa,Havva~Evi,Evita|h|die Leben schenkt|Von «Chawwa».
Evelyn,Eveline,Evelyne,Evelina,Aveline~Evelin|?G|Herkunft offen|Englische Form eines alten normannischen Namens, später oft mit Eva verbunden.
Ewald|d|herrscht nach dem Gesetz|Aus «ewa» (Gesetz, Ordnung) und «waltan» (herrschen).
Ezechiel,Hesekiel,Ezequiel|h|Gott möge stärken|Prophet in der Bibel.
Fabian,Fabienne,Fabio,Fabiana,Fabiola,Fabien,Fabiano,Fabia~Fäbu,Fabi,Fabe|l|aus dem Geschlecht der Fabier|Alte römische Familie. Dahinter steckt «faba», Bohne.
Falk,Falko,Falco|d|der Falke|
Fatima,Fatma,Fatime|a|die Entwöhnende|Name der Tochter des Propheten Mohammed.
Fatmir,Fatlum,Fatos,Fatjona,Fatlinda|b|der Glückliche|Von «fat», Glück, Schicksal.
Fausto,Faust,Fausta,Faustina,Faustino|l|der Glück bringt|Von «faustus».
Felix,Felicitas,Felice,Félix,Felicia,Félicité,Feliks~Fele|l|glücklich, erfolgreich|
Ferdinand,Fernando,Fernanda,Fernand,Hernan,Nando~Ferdi,Ferdy|G|mutiger Reisender|Aus «frith» (Frieden) oder «farth» (Fahrt) und «nanth» (kühn).
Finn,Fynn,Fionn,Finnley,Finley,Finja,Finnja|k|hell, blond|Finn ist ein grosser Held der irischen Sagen.
Fiona,Finja Fiona|k|hell, blond|Von «fionn». Der schottische Dichter James Macpherson machte den Namen bekannt.
Flavia,Flavio,Flavius,Flavien~Flävu|l|die Blonde, der Blonde|Von «flavus», goldgelb.
Florian,Flora,Florence,Florentina,Fiorella,Florin,Florina,Florent,Floriana,Florentin,Fleur,Fiore~Flori,Flöru,Flo|l|blühend|Von «flos», Blume. Florian ist der Schutzheilige gegen Feuer.
Flurin,Flurina,Fluri~Flüru,Fluredi|l|blühend|Rätoromanisch, von «flur», Blume. Flurina ist die Schwester des Schellen-Ursli.
Franz,Franziska,Francesco,Francesca,Frank,François,Françoise,Francisco,Francine,Francis,Franco,Franca,Paco,Fränzi,Frances,Franck,Francisca,Franjo,Ferenc,Pancho~Fränzi,Fränzu,Fränk,Franzi,Ziska,Francoise,Francois,Cisco,Frankie|l|der kleine Franke, der Freie|Franz von Assisi machte den Namen berühmt. Seine Mutter war wohl Französin.
Frederik,Friedrich,Fritz,Friederike,Frédéric,Federico,Federica,Frederic,Frieda,Frida,Frédérique,Frederick,Rike,Fredrik,Friedel~Fridli Friedrich,Frigg,Fritzli,Frede,Fridolin Frieda,Friedi|d|mächtig im Frieden|Aus «fridu» (Frieden, Schutz) und «rihhi» (mächtig).
Freya,Freyja,Freja,Freia|n|die Herrin|Göttin der Liebe. Nach ihr oder der Göttin Frigg heisst der Freitag.
Fridolin,Fridli~Frigi,Fridel|d|der Friedliche|Der heilige Fridolin steht im Wappen des Kantons Glarus.
Friedhelm|d|beschützt den Frieden|Aus «fridu» (Frieden) und «helm» (Schutz).
Fulvio,Fulvia|l|der Rotblonde|Von «fulvus».
Gabriel,Gabriela,Gabriele,Gabrielle,Gabriella,Gabi,Gaby,Dschibril~Gäbu,Gabe,Gäbi,Gavriel|h|Gott ist meine Stärke|Der Erzengel Gabriel überbringt in der Bibel wichtige Botschaften.
Gaetano,Gaetana,Kajetan,Cajetan,Gaétan,Gaëtan,Caetano,Tano|l|Mann aus Gaeta|Hafenstadt südlich von Rom.
Gaia,Gaja,Gea|g|die Erde|Göttin der Erde.
Gallus,Gall|?u|der Gallier oder der Hahn|Der irische Mönch Gallus gründete die Zelle, aus der St. Gallen wurde.
Gaudenz,Gaudenzio,Gaudentius,Gaudenz~Gudenz|l|der sich freut|In Graubünden zuhause. Von «gaudere», sich freuen.
Gavin,Gawain,Gawan,Gauvain|?k|weisser Falke|Ritter der Tafelrunde.
Gemma,Gema|l|der Edelstein|
Gennaro,Januarius,Jenaro|l|im Januar geboren|Stadtheiliger von Neapel.
Georg,Jörg,Jürg,Jürgen,George,Giorgio,Georges,Georgina,Yuri,Jorge,Jordi,Giorgia,Juri,Görg,Györgi,Jörgen,Jiri,Georgia,Georgette,Yorick,Jurek,Gyuri,Đorđe~Schorsch,Jüre,Jüregli,Jürgu,Jörgeli,Jürgeli,Georgi,Georgios,Djordje,Jure|g|der Bauer|Aus «ge» (Erde) und «ergon» (Arbeit). Georg besiegte in der Sage den Drachen.
Gerda,Gerd Gerda|n|die Beschützte|In der nordischen Sage eine schöne Riesin.
Gerhard,Gerard,Gérard,Gerd,Gert,Gerardo,Geert,Gerda Gerhard~Geri,Gerry,Hardy Gerhard|d|stark mit dem Speer|Aus «ger» (Speer) und «harti» (stark).
Gero,Gerold,Gerald,Geraldine,Giraldo~Geri Gerold|d|der Speer|Von «ger», Speer. Gerold: herrscht mit dem Speer.
Gertrud,Gertraud,Gertrude,Trudi,Traudl,Trude~Trudy,Trudeli,Trudle,Gerti|d|stark mit dem Speer|Aus «ger» (Speer) und «trud» (Kraft).
Gideon,Gedeon|h|der Fällende, Krieger|Richter in der Bibel.
Gilbert,Gilberto,Gisbert,Gilberte|d|glänzendes Versprechen|Aus «gisal» (Geisel, Pfand) und «beraht» (glänzend).
!Gioia,Gioele Gioia,Letizia,Laetitia,Leticia,Allegra,Alegra|r|Freude, Fröhlichkeit|Letizia kommt von lateinisch «laetitia», Freude.
Gion,Giachen,Giacumin,Gieri,Gian-Andrea|h|Gott ist gnädig|Rätoromanische Form von Johannes. Giachen gehört zu Jakob, Gieri zu Georg.
Gisela,Gisella,Giselle,Gisèle~Gisi,Gisele|d|das Pfand, die Verbürgte|Kinder von Adligen lebten früher als Pfand für den Frieden an fremden Höfen.
Gloria,Glória|l|Ruhm, Ehre|
Gonçalo,Gonzalo,Goncalo|G|Kampf|
Goran,Gorana,Gordan,Gordana Goran|s|Mann aus den Bergen|Von «gora», Berg.
Gottfried,Götz,Godfrey,Jeffrey,Geoffrey,Goffredo~Godi,Göpf,Göpfi,Gotti,Jeff|d|Gottes Frieden|Aus «got» (Gott) und «fridu» (Frieden).
Gotthard,Gotthold|d|stark durch Gott|Nach dem heiligen Gotthard von Hildesheim heisst der Gotthardpass.
Gottlieb|d|von Gott geliebt|Oder: der Gott liebt.
Grace,Grazia,Graziella,Gratia,Graciela,Graziana,Graziano|l|Anmut, Dank|Von «gratia».
Gregor,Gregory,Grégoire,Gregorio,Grigori,Greg,Grzegorz~Gregi,Grögu,Gregoire|g|der Wachsame|Von «gregorein», wachen.
Griselda,Zelda,Griseldis|?G|graue Heldin|Kurzform von Griselda. Bekannt durch das Videospiel.
Guido,Guy,Vitus Guido,Veit Guido|d|der aus dem Wald|Von «witu», Wald, Holz.
Gustav,Gustavo,Gustaf,Gustave,Gösta~Gusti,Güst,Gust,Guschti|?n|Stab der Goten|Durch schwedische Könige verbreitet.
Gwendolin,Gwendolyn,Gwenda,Gwendoline~Gwen Gwendolin|k|weisser Ring|Aus «gwen» (weiss, hell) und «dolen» (Ring, Bogen).
Gëzim,Gezim,Gzim|b|Freude|
Günter,Günther,Gunther,Gunter,Gunnar,Gunar,Gunda~Günti,Guenter|G|Kämpfer im Heer|Aus «gund» (Kampf) und «heri» (Heer).
Hakan|t|der Herrscher|Vom Titel «Khagan» der alten türkischen Fürsten.
Harald,Harold,Haroldo~Häri,Harry Harald|n|herrscht über das Heer|Aus «herr» (Heer) und «valdr» (Herrscher).
Hartmut,Helmut,Hellmuth,Helmuth~Helmi,Hartmuth|d|mit starkem Mut|Aus «harti» (stark) oder «helm» (Schutz) und «muot» (Mut, Geist).
!Hassan,Hasan,Hussein,Hüseyin,Husain,Hossein~Hassen|a|gut, schön|Namen der beiden Enkel des Propheten Mohammed.
Hazel|e|die Haselnuss|
Heather,Erika Heather|e|die Heide|
Hedwig,Hedi,Hedda,Edwige,Hedy,Jadwiga~Hedle,Hedeli,Hede|d|Kampf um Kampf|Aus «hadu» und «wig», beides heisst Kampf.
Heinrich,Enrico,Heinz,Henri,Henry,Henrik,Heiner,Heini,Henriette,Harry,Heiko,Heike,Henrike,Enrique,Hendrik,Enrica,Rico,Heinrike,Henning,Hinrich,Harriet~Heiri,Heirich,Hene,Heinzli,Henrique,Riek|d|Herrscher im Haus|Aus «heim» (Haus) und «rihhi» (mächtig).
Hektor,Hector,Ettore|g|der Festhaltende|Tapferer Held von Troja.
Helena,Helene,Elena,Ellen,Helen,Hélène,Ilona,Lena,Leni,Elin,Eleni,Jelena,Olena,Alena,Elaine,Helena,Lene,Yelena~Hele,Leneli,Heleen,Helle|?g|die Strahlende|Die schöne Helena löste in der Sage den Trojanischen Krieg aus. Lena kommt auch von Magdalena.
Helga,Olga,Oleg,Helge,Hella,Helgi|n|heilig, geweiht|Olga und Oleg kamen mit den Wikingern nach Russland.
Herbert,Heribert,Aribert,Herberto~Herbi,Herbie|d|glänzend im Heer|Aus «heri» (Heer) und «beraht» (glänzend).
Hermann,Herman,Armand,Armando,Ermanno,Armanda,Herma,Hermine,Hermina~Mändu,Mändi,Hermi,Männi|d|Mann des Heeres|Aus «heri» (Heer) und «man» (Mann).
Hilarius,Hilary,Ilario,Ilaria,Hilaria,Hilaire|l|heiter, fröhlich|Von «hilaris».
Hildegard,Hilda,Hilde,Hildegarde,Mathilda Hilde,Brunhilde,Brunhild~Hildi,Hildy,Hilla|d|schützt im Kampf|Aus «hiltja» (Kampf) und «gard» (Schutz).
Hiltrud|d|Kraft im Kampf|Aus «hiltja» (Kampf) und «trud» (Kraft).
Hiob,Job|h|der Angefeindete|Er behielt in der Bibel trotz allem Unglück den Glauben.
Holger|n|Insel und Speer|Aus «holmr» (Insel) und «geirr» (Speer).
Holly|e|die Stechpalme|
Hope|e|die Hoffnung|
Horst|?d|Gehölz, Gebüsch|Auch das Nest eines Adlers heisst Horst.
Hortensia,Hortense,Ortensia|l|aus dem Geschlecht der Hortensier|Zu «hortus», Garten. Die Blume heisst nach einer Trägerin des Namens.
Hubert,Huberta,Hugo,Hugh,Ugo,Hugues,Uberto,Hubertus,Huber Hubert~Hubi,Hugi,Hügu|d|mit hellem Verstand|Von «hugu», Geist, Verstand. Hubertus ist der Schutzheilige der Jäger.
Hunter|e|der Jäger|
Ida,Idda,Yda~Idi|?G|tätig, eifrig|Die heilige Idda von Toggenburg lebte in Fischingen.
Ignaz,Ignazio,Ignacio,Ignatius,Nacho,Iñigo~Nazi Ignaz,Ignace,Inigo|?l|der Feurige|Man verbindet den Namen mit «ignis», Feuer.
Igor,Ingor|n|Krieger des Gottes Ing|Von Ingvar, kam mit den Wikingern nach Russland.
Ilan,Ilana,Alon Ilan,Elan|h|der Baum|
Ildikó,Ildiko,Kriemhild|G|die Kämpferin|Zu «hild», Kampf. So hiess die letzte Frau von Attila.
Ilir,Ilirjana,Iliriana,Iliri|b|der Illyrer|Die Illyrer lebten in der Antike auf dem westlichen Balkan.
Imani,Iman,Eymen,Ayman Imani|a|der Glaube|Auch in Ostafrika beliebt.
Imelda,Irmhild|G|Kampf im Ganzen|Italienische Form von Irmhild.
Imre,Emmerich,Amerigo,Emerich,Emerico|G|mächtig|Nach Amerigo Vespucci heisst Amerika.
Ina,Ines Ina,Inna,Inja~Ini|?u|kleine Form anderer Namen|Kurzform von Namen auf -ina wie Katharina oder Regina.
Indira,Indra,Indrani|i|zu Indra gehörend, prächtig|Indra ist der Gott des Gewitters.
Inge,Ingrid,Ingeborg,Inga,Ingo,Ingvar,Ingmar,Inka~Ingi|n|unter dem Schutz des Gottes Ing|Ing ist ein alter germanischer Gott. Ingrid: schön durch Ing.
Irene,Irina,Irène,Irena,Ira~Ireni,Irini|g|Frieden|Eirene war die griechische Göttin des Friedens.
Iris|g|Regenbogen|Götterbotin der Griechen. Auch die Schwertlilie und die Farbe im Auge heissen so.
Isaak,Isaac,Ishak,Isak|h|er wird lachen|Seine Mutter Sara lachte, als man ihr im Alter noch ein Kind versprach.
Isidor,Isidora,Isidoro,Isadora,Dorian Isidor|g|Geschenk der Isis|Isis war eine ägyptische Göttin.
Ismael,Ismail,Ishmael,İsmail|h|Gott hört|Sohn von Abraham.
Isolde,Iseult,Isotta,Yseult|?k|Herkunft offen|Tristan und Isolde sind ein berühmtes Liebespaar der Sage.
Ivo,Yves,Yvonne,Yvette,Ivonne,Iwo,Yvo,Iva Yvonne~Yve,Yvon,Ivette|G|die Eibe|Aus Eibenholz machte man früher Bögen.
Ivy|e|der Efeu|
Jade,Giada|?f|der Jadestein|Von spanisch «piedra de ijada», Stein gegen Nierenleiden.
Jakob,Jacob,Jacques,James,Giacomo,Jacqueline,Jaime,Jim,Diego Jakob,Jimmy,Jago,Jacobo,Jakub,Yakup,Jaqueline,Jacopo,Jaap,Jamie,Santiago,Yaqub,Jacky~Köbi,Köbu,Schaaggi,Schaggi,Jake,Joggi,Joggel,Jaggi,Jacqui,Jack Jakob|h|er hält die Ferse|In der Bibel kam Jakob als Zwilling zur Welt und hielt die Ferse seines Bruders.
Jamal,Jamila,Djamila,Cemal,Cemile,Jamel,Djamel,Jamil,Kemal Jamal,Gamal|a|schön|Von «dschamal», Schönheit.
Janna,Yana,Jannah|?u|Gott ist gnädig oder Paradies|Form von Johanna. Auf Arabisch heisst «dschanna» Paradies, Garten.
Jara,Jaro,Jaroslav,Jaroslaw,Jarosław,Jaroslava|s|stark, wie der Frühling|Von «jar», Frühling, Kraft.
Jasmin,Jasmine,Yasmin,Yasemin,Jasmina,Yasmina,Gelsomina,Yasmine,Jessamine~Jasi,Jazmin|p|Jasminblüte|Von «yasaman».
Jasna,Jasna|s|die Klare|
Jason,Iason,Jayson,Giasone~Jase|g|der Heilende|Führte in der Sage die Argonauten zum Goldenen Vlies.
Jaël,Jael,Yael,Yaël|h|der Steinbock|Heldin in der Bibel.
Jennifer,Jenny,Ginevra,Guinevere,Jenna,Gwen,Jenifer~Jenni,Jen|k|die Weisse, Helle|Von Gwenhwyfar, der Frau von König Artus.
Jeremias,Jeremy,Jérémie,Jérémy,Jeremia,Geremia,Jeremie~Jere,Jerry Jeremy|h|Gott richtet auf|In der Bibel ein Prophet.
Jessica,Jessika,Jesse,Jessy~Jessi,Jess|?h|Gott schaut hin|Shakespeare prägte den Namen im «Kaufmann von Venedig».
Joachim,Jochen,Joaquin,Jochem,Achim,Gioacchino,Akim,Jokin,Kim Joachim~Jöchi,Joachin,Kimi|h|Gott richtet auf|Nach der Überlieferung der Vater von Maria.
Joel,Joël,Joëlle,Joelle,Gioele~Jöel|h|Jahwe ist Gott|In der Bibel ein Prophet.
Johannes,Giovanna,Giovanni,Gianni,Gian,Hans,Johann,Johanna,Jan,John,Jean,Jeanne,Jeannette,Juan,Juanita,Ivan,Ivana,Iwan,Jana,Janine,Jannik,Yannick,Yann,Janis,Jens,Sean,Shawn,Ian,Jane,Janet,Jenny Johanna,Hansli,Hannelore Johanna,João,Joana,Joan,Jack,Yahya,Janina,Janick,Janosch,Nino Giovanni,Gianna,Janne,Jannis,Joanna,Evan,Owen Johannes,Yanis,Yanik,Hänsel,Jonna,Jovan,Jovana,Vanja,Gianluca Giovanni,Yannik,Jannick,Juana,Ioannis,Yanick,Johnny,Hansjakob Hans,Hannes~Hansi,Hausi,Housi,Hänsu,Hänseli,Jeannine,Jeanine,Joao,Schang,Schangli,Hanspi Hans,Giannina,Shane,Johan,Jo Johanna,Ivo Ivan,Giovannina|h|Gott ist gnädig|Von «Jochanan». Kein anderer Name hat in Europa so viele Formen.
Jolanda,Yolanda,Iolanda,Yolande,Jolanthe~Jola,Joli,Jole,Yoli|?u|vielleicht: das Veilchen|Oft mit griechisch «ion» (Veilchen) erklärt.
Jonas,Jona,Jonah,Younes,Yunus,Giona,Yunis,Younis~Jöne,Jonny Jonas|h|die Taube|In der Bibel verschluckt ihn ein grosser Fisch.
Jonathan,Jonatan,Nathan,Nathanael,Natan,Jonatha,Nathaniel~Joni,Jon,Nate|h|Gott hat gegeben|In der Bibel der beste Freund von David.
Jordan,Jordana,Giordano,Giordana,Jourdan|h|der Herabfliessende|Nach dem Fluss, in dem Jesus getauft wurde.
Josef,Joseph,Giuseppe,José,Josefine,Josephine,Sepp,Pepe,Giuseppina,Josip,Jussuf,Yusuf,Joe,Josefa,Josepha,Beppe,Youssef,Pino,Jozef,Josiane Josef,Josy,Peppe,Yousef,Joséphine,Jusuf,Josefina,Pina~Seppi,Seppli,Sepi,Jose,Jösi,Fini,Beppo,Giosi,Josette,Jupp|h|Gott möge vermehren|In der Bibel der Mann von Maria und ein Traumdeuter in Ägypten.
Joshua,Josua,Jesus,Giosuè,Josué,Isa Josua~Josh,Giosue,Joschua,Josue,Joschi|h|Gott ist Rettung|Von «Jehoschua». Auch der Name Jesus kommt daher.
Jost,Jobst,Jodok,Jos,Joss,Josse,Jodokus,Joos|?k|der Herr|Vom bretonischen Heiligen Jodokus, im Kanton Luzern sehr beliebt.
Joy,Joyce,Joya|e|Freude|Joyce hat eine andere, bretonische Wurzel.
Judith,Judit,Giuditta,Jutta,Judy~Judi,Jüdi|h|Frau aus Judäa|In der Bibel rettet Judith ihre Stadt.
Julia,Julian,Julius,Giulia,Julie,Juliane,Giuliano,Giuliana,Giulio,Juliette,Jules,Julien,Julio,Juliana,Julienne,Juliet,Jill,Gillian,Uliana,Yulia,Liane,Lian Julian,Iulia,Juliano,Jule,Ulla Julia~Juli,Jüle,Julchen,Julija|l|aus dem Geschlecht der Julier|Die Familie von Julius Cäsar. Nach ihm heisst der Monat Juli.
Juno,Juna|l|Göttin der Ehe|Juno war die höchste Göttin der Römer. Nach ihr heisst der Monat Juni.
Justin,Justus,Justina,Justine,Giustina,Just,Jost Justin,Giusto,Justinian,Justyna,Giustino|l|der Gerechte|Von «iustus».
Jérôme,Jerome,Hieronymus,Geronimo,Girolamo,Jeroen~Jero|g|mit heiligem Namen|Hieronymus übersetzte die Bibel ins Lateinische.
Kaan|t|der Herrscher|Vom Titel «Khan».
Kai,Kay,Kaj,Cai,Kaya Kai~Käi|?u|Herkunft offen|Friesisch vielleicht «Kämpfer» oder Kurzform von Kaimbe. Auf Hawaii heisst «kai» Meer.
Karim,Karima,Kerim,Kareem|a|grosszügig, edel|
Karl,Karla,Carlo,Carla,Carlos,Charles,Charlotte,Karoline,Carolina,Caroline,Carole,Karolina,Lotte,Carl,Charly,Carol,Karel,Karol,Lola Karoline,Carolin,Karolin,Lotti,Charlie,Carola,Carlotta,Carlota,Sharleen,Charlène,Karoly,Charline,Carlito,Karola,Charlott~Kari,Karli,Käru,Chäru,Charlene,Charlot,Line,Lottie,Caro,Caro|d|freier Mann|Von «karal». Nach Karl dem Grossen heisst in vielen slawischen Sprachen der König «kral».
Karsten|g|gehört zu Christus|Niederdeutsche Form von Christian.
Kasimir,Casimir,Kazimierz,Casimiro~Kasi|s|stiftet oder stört den Frieden|Name mehrerer polnischer Könige. Der erste Teil heisst eigentlich zerstören.
Kaspar,Caspar,Gaspard,Jasper,Gasparo,Jesper,Gaspare,Casper,Kasper~Chasper,Chäpp,Chäppi,Käspu,Kasimir Kaspar,Chasperli|p|Schatzmeister|Einer der Heiligen Drei Könige.
Katharina,Karin,Kathrin,Catherine,Caterina,Katja,Katrin,Kate,Käthi,Käthe,Karen,Kati,Catarina,Ekaterina,Kathleen,Trina,Kitty,Kaja,Katinka,Catalina,Cathrine,Cathérine,Nina Katharina,Kathrina,Catrina,Cathy,Katarina,Katarzyna,Kaitlin,Caitlin,Käti,Katya,Catrin,Katherine,Ketterli~Trine,Trini,Käthle,Kathi,Kaethi,Kathy,Kathryn,Cathrin,Karine Katharina,Käthy,Cati,Yekaterina,Kätheli|?g|die Reine|Seit der Antike mit «katharos», rein, verbunden.
Kavitha,Kavita|i|Gedicht|
Kaya|?t|der Fels|Auf Türkisch «kaya», Fels.
Kayla,Kaila,Kayleigh,Kaylee|?u|Herkunft offen|Moderner Name aus den USA.
Kelly,Kelley,Kellie|?k|helle Haare oder Krieg|Ursprünglich ein irischer Familienname.
Kemal,Kamal,Kamil,Kamila Kemal,Kâmil|a|vollkommen|Bekannt durch Kemal Atatürk, den Gründer der Türkei.
Kenneth,Ken,Kenny~Keni|k|schön, feurig|Schottischer Königsname.
Kevin,Kevyn~Käv|k|schön von Geburt|Irisch «Caoimhín». Der heilige Kevin gründete das Kloster Glendalough.
Khaled,Khalid,Halid,Chalid|a|der Bleibende, Ewige|
Kiano,Keanu,Kian,Kiana,Keano~Kianä|?H|kühler Wind|Keanu ist hawaiisch. Kian ist irisch oder persisch: alt, König.
Kilian,Killian,Kylian,Cillian|?k|die kleine Kirche oder kleiner Kämpfer|Irischer Heiliger, Schutzpatron von Würzburg.
Kim,Kimberly~Kimi Kim|?e|Herkunft offen|Kurzform von Kimberly, einem Ort in Südafrika, oder von Joachim.
Kira,Kyra,Cyra,Kiera Kira~Kiri|?g|die Herrin|Weibliche Form von Kyrill oder Kyros.
Klothilde,Clotilde,Chlothilde,Klotilde|d|berühmt im Kampf|Königin der Franken und Heilige.
Konrad,Conrad,Kurt,Corrado,Curt,Corado,Curdin,Radek Konrad~Küre,Chueri,Küde,Köni,Kobi Konrad,Koni,Conny Konrad,Conni,Kurtli|d|kühn im Rat|Aus «kuoni» (kühn) und «rat» (Rat).
Konstantin,Constantin,Constanze,Konstanze,Constance,Costantino,Konstantina,Konstantinos,Costanza,Costa~Kosta,Constanza,Connie,Kostja|l|standhaft|Von «constans». Kaiser Konstantin gründete Konstantinopel, das heutige Istanbul.
Korbinian,Corbinian,Corbin|?l|der Rabe|Zu «corvus», Rabe. Der heilige Korbinian ritt der Sage nach auf einem Bären.
Kordula,Cordula,Cordelia,Kordelia~Cordi,Kordi|l|das Herzchen|Von «cor», Herz.
Kreszentia,Crescentia,Zenz,Kreszenz,Crescenzo~Zenzi|l|die Wachsende|Von «crescere», wachsen.
Kumar,Kumaran,Kumari|i|Prinz, Sohn|Kumari heisst Prinzessin, Mädchen.
Kunigunde,Kuno,Cuno,Kunibert,Konni Kuno|d|kämpft für die Sippe|Aus «kunni» (Sippe) und «gund» (Kampf). Kuno kommt von «kuoni», kühn.
Ladina,Ladin,Ladino|l|die Ladinerin|Nach der Sprache Ladin im Engadin.
Lakshmi,Laxmi,Laksmi|i|Glück, gutes Zeichen|Göttin des Glücks und der Schönheit.
Laleh,Lale,Lala Laleh|p|die Tulpe|
Lara,Larissa,Larisa~Lari|?g|die von der Burg Larissa|Lara ist die Kurzform. Bekannt wurde sie durch den Roman «Doktor Schiwago».
Lea,Lia,Leah,Léa,Lya~Leali|?h|die Wildkuh oder die Müde|In der Bibel die erste Frau von Jakob.
Leander,Leandro,Leandra,Léandre~Leano|g|Mann des Volkes|Aus «laos» (Volk) und «aner» (Mann).
Leila,Leyla,Laila,Layla,Lejla,Leïla,Layli,Leyli~Laïla|a|die Nacht|Leila und Madschnun sind das berühmteste Liebespaar des Orients.
Leo,Leon,Leonie,Léon,Leona,Leonardo Leo,Lion,Leonid,Lio,Leone,Leontine,Léonie,Lionel,Leonidas,Leoni,Léo,Leonel~Löwe,Leonia,Lew,Lev|g|der Löwe, die Löwin|Von «leon», Löwe.
Leonhard,Leonardo,Leonard,Lennard,Lennart,Lenny,Leonarda,Léonard,Lenni,Lienhard~Leni Leonhard,Lieni,Hardi Leonhard|d|stark wie ein Löwe|Aus «leo» (Löwe) und «harti» (stark).
Leopold,Leopoldo,Léopold,Poldi~Leopoldine,Poldy|d|tapfer im Volk|Aus «liut» (Volk) und «bald» (kühn).
Levi,Levy,Lewi|h|verbunden, anhänglich|In der Bibel der Stammvater der Priester.
Levin,Lewin,Liebwin,Lieven~Levi Levin|d|lieber Freund|Aus «liob» (lieb) und «wini» (Freund).
Lilian,Liliane,Lily,Lillian,Lilia,Liliana,Lili,Lillie,Lys Lilian,Lilien,Lilli,Lilly~Lilo,Lil,Lilly Lilian,Liliya|l|die Lilie|Die Lilie steht für Reinheit.
Lina,Line Lina|?u|zart oder kleine Form anderer Namen|Kurzform von Karolina, Angelina und anderen. Auf Arabisch bedeutet Lina zart.
Linda,Lynda,Linde~Lindi|d|sanft oder Linde|Von «lindi», mild. Auf Spanisch heisst «linda» hübsch.
Linus,Lino,Linos|g|der Klagende|Linos war in der Sage ein Sänger. Lino ist auch eine italienische Kurzform.
Liridon,Liridona,Lirim,Lirie|b|Freiheit|Von «liri», Freiheit. Liridon heisst Wunsch nach Freiheit.
Liron,Lior,Liora,Orly,Nir Lior|h|mein Licht|
Livia,Livio,Livius,Olivia Livia~Livi|l|aus dem Geschlecht der Livier|Livia war die Frau von Kaiser Augustus.
!Ljiljana,Ljubica,Ljubomir,Ljuba,Ljubo,Lubomir|s|Lilie oder Liebe|Ljiljana kommt von der Lilie, Ljubica von «ljubav», Liebe.
Loan,Loann,Lohan,Louan|?u|Herkunft offen|Moderner Name, oft als Form von Johannes verstanden.
Logan|k|kleine Mulde|Schottischer Ortsname.
Loredana,Loredano|r|aus dem Ort Loreo|Vom venezianischen Adelsnamen Loredan, bekannt durch Romane.
Lorelei,Loreley|?d|Fels am Rhein|Dichter machten daraus eine Frau, die mit ihrem Gesang die Schiffer ablenkt.
Lorenz,Lars,Laura,Laurent,Lorenzo,Laurin,Laurenz,Laurence,Lorena,Lauren,Lorin,Laurenzo,Loris,Lorenza,Laurentius,Lorraine Lorenz,Lasse,Laurids,Loren,Renzo,Lauri,Lawrence,Larry,Laurina,Rens,Lauretta,Loretta,Lore Laura,Enzo Lorenz~Lenz,Lenzli,Lorli,Lori,Löru|l|der mit dem Lorbeer|Zu «laurus», Lorbeer. Mit Lorbeer kränzte man die Sieger. Laurentius kam aus der Stadt Laurentum.
Luan,Luana,Luena|?b|Löwe|«Luan» heisst auf Albanisch Löwe. Luana ist auch ein Name aus Hawaii: froh, zufrieden.
Ludmilla,Lyudmila,Ljudmila,Mila Ludmilla,Ludmila|s|beliebt beim Volk|Aus «ljud» (Volk) und «mil» (lieb).
Ludwig,Louis,Luis,Luisa,Luise,Louise,Luigi,Louisa,Luigia,Clovis,Lewis,Aloisius,Lutz,Ludovic,Ludovico,Ludovica,Loïs,Loïc,Lou,Luiz,Gigi,Chlodwig,Lajos,Ludvig,Luiza,Lovis,Gino~Lüdi,Ludi,Lüdu,Luggi,Wiggi,Louie,Luzi Louis,Loic,Louisli,Lulu|d|berühmt im Kampf|Aus «hlut» (berühmt) und «wig» (Kampf).
Lukas,Luca,Lucas,Luke,Luka,Luk,Lucca,Łukasz,Loukas,Gianluca Luca~Lüku,Luki,Luggas,Luc,Lucky,Lukasz|g|Mann aus Lukanien|Landschaft in Süditalien. Lukas schrieb eines der vier Evangelien und war Arzt.
Lukretia,Lucrezia,Lukrezia|?l|aus dem Geschlecht der Lucretier|Lucretia ist eine berühmte Frau der römischen Geschichte.
Luna|l|Mond|Römische Göttin des Mondes.
Luzia,Lucia,Lucie,Lucy,Lux,Lucien,Luciano,Luciana,Lucienne,Lucio,Lucija,Luzi,Lucius,Luz,Lucille,Lucilla,Lúcia~Lüzi,Luci,Lusia|l|die Leuchtende|Von «lux», Licht. Das Luziafest am 13. Dezember bringt Licht in die dunkle Zeit.
Lydia,Lidia,Lydie,Lidija~Lydi|g|Frau aus Lydien|Alte Landschaft in der heutigen Türkei.
Lynn,Lin,Linn,Linnea,Linnéa,Lynne~Lynnä|?u|See oder kleine Linde|Kurzform vieler Namen auf -line. Linnea ist in Schweden das Moosglöckchen.
László,Laszlo,Ladislaus,Władysław,Ladislav,Vladislav,Ladislao,Wladyslaw|s|herrscht mit Ruhm|Aus «vlad» (herrschen) und «slava» (Ruhm).
Mael,Maël,Maëlle,Maelle,Maelys,Maëlys|k|Fürst, Anführer|Bretonischer Heiliger.
Magdalena,Madeleine,Maddalena,Magda,Madlen,Malena,Madlaina,Lena Magdalena,Magdalene,Maja Magdalena,Madeline,Magali,Madlene,Malin,Madleina,Magdalini,Leni Magdalena,Madelaine~Leneli Magdalena,Madlä,Madelein,Madlena|h|Frau aus Magdala|Ort am See Genezareth.
Maja,Maia,Maya,Majka~Maiali,Maija|?u|die Grössere, Mutter|Römische Göttin, von der vielleicht der Monat Mai kommt. In Indien heisst «maya» Zauber, Täuschung.
Malar,Malarvizhi,Poongodi|T|Blume|
Malea,Malia,Mele|H|Form von Maria|
Malik,Malek,Melik,Malika~Maleek|a|König|Malika heisst Königin.
Malina|s|die Himbeere|
Manfred,Manfredo,Mani Manfred,Manfredi~Mändel,Mäni,Männel,Manni,Mannfred|d|friedlicher Mann|Aus «man» (Mann) und «fridu» (Frieden).
Mara,Marah|h|die Bittere|So nennt sich in der Bibel Noomi. Auch eine Kurzform von Tamara oder Maria.
Marcel,Marcello,Marcella,Marcelle,Marcelo,Marzell,Marcellino,Marcelina,Marcellus,Marcela~Märsu,Marzel,Mäsi,Mäse|l|gehört dem Kriegsgott Mars|Verkleinerung von Marcus.
Margarete,Greta,Margrit,Margaretha,Margherita,Marguerite,Margot,Margaret,Gret,Gretel,Rita,Grit,Margit,Gitte Margrit,Meret,Maggie,Marga,Merete,Peggy,Megan,Margarita,Grete,Margareta,Madge,Margarethe,Gritli,Margarida,Małgorzata,Gosia~Margret,Margrith,Gretli,Meieli Margrit,Marget,Gretchen,Gredi|g|die Perle|Von «margarites». In der Schweiz klingt auch die Margerite mit.
Maria,Marie,Mia,Marija,Miriam,Mirjam,Mary,Marion,Mariella,Marika,Ria,Myriam,Mariam,Maryam,Mirja,Meryem,Marietta,Mariana,Mariele,Mariana,Mareike,Marijke,Mieke,Moira,Maura Maria,Molly,Polly,Maike,Mariette,Marita,Marinette,Manon,Meike,Maire,Mariola,Mimi,Marilyn,Marielle,Marisa,Mirijam,Miryam,Mizzi,Mitzi,Marieke,Mitza,Marije,Masha,Mascha,Marisol~Mariä,Mieze,Mariechen,Marili,Meieli,Mariuccia,Meriem,Mirj,Marise|?h|vielleicht: die Geliebte oder die Widerspenstige|Von «Mirjam», wohl mit ägyptischer Wurzel. Mutter von Jesus und seit Jahrhunderten der häufigste Name.
Marina,Marino,Marin,Marine,Maris,Marinus,Maren~Mari Marina|l|vom Meer|Von «mare», Meer.
Mario,Marius,Marian,Mariano,Mariusz,Marijan,Maris Mario~Märu|l|aus dem Geschlecht der Marier|Wohl zum Kriegsgott Mars. Kein männliches Gegenstück zu Maria, auch wenn es so klingt.
Markus,Marc,Marco,Mark,Marcus,Marko,Marek,Marcos,Marcia,Marques,Márcio,Marcio~Märku,Kusi,Küsu,Märcu,Mäc,Markos|l|dem Kriegsgott Mars geweiht|Markus schrieb das älteste der vier Evangelien.
Marlene,Marlen,Marlena,Marleen|h|Maria und Magdalena|Kunstname aus beiden Namen, bekannt durch Marlene Dietrich.
Marlon|?u|Herkunft offen|Bekannt durch den Schauspieler Marlon Brando.
Martha,Marta,Marthe,Martje~Marthi,Marteli|A|die Herrin|In der Bibel die fleissige Schwester von Maria und Lazarus.
Martin,Martina,Martino,Martine,Marty,Merten,Marten,Tino Martin,Mårten,Maarten,Martí,Märten,Morten,Martyn,Marcin,Martinus~Tinu,Märtu,Marti,Tineli,Mäthu Martin,Märtel|l|gehört dem Kriegsgott Mars|Der heilige Martin teilte seinen Mantel mit einem Bettler.
Marvin,Mervin,Merlin,Marwin,Mervyn,Myrddin|?k|Festung am Meer|Merlin ist der Zauberer der Artussage.
Mason|e|der Steinmetz|
Mathilde,Mathilda,Matilda,Maud,Mechthild,Tilda,Matilde,Maude,Tilly~Tildi,Thilde,Mechtild|d|mächtig im Kampf|Aus «maht» (Macht) und «hiltja» (Kampf).
Matthias,Mathias,Matteo,Matthäus,Matthew,Mattia,Matti,Mats,Matthieu,Mateo,Mathis,Thies,Mateus,Matias,Mateusz,Mathieu,Matt,Matthis,Mads,Mattis,Matheo,Matej,Mathéo,Mathys,Matija,Tiago Matthias,Mattheo~Mätthu,Mathu,Mäthu,Thise,Hias,Theis,Mätti,Matheus,Mattea|h|Geschenk Gottes|Matthäus schrieb eines der vier Evangelien, Matthias wurde als Ersatz für Judas zum Apostel gewählt.
Maurus,Moritz,Maurice,Maurizio,Mauro,Morris,Mauritius,Maura,Mauricio,Maurin,Maurizia~Möru,Moriz,Morizli|l|der Dunkle, aus Mauretanien|Der heilige Mauritius starb in Saint-Maurice im Wallis.
Maximilian,Max,Massimo,Maxim,Maxime,Massimiliano,Maximilien,Maksim,Maxi,Maximo,Maximiliano~Mäxu,Mäx,Mäxli,Maxli,Maximilan|l|der Grösste|Von «maximus».
Meinrad,Meinhard,Meinolf,Menard~Meiri,Meiredli|d|mit starkem Rat|Aus «megin» (Kraft) und «rat» (Rat). Wo der heilige Meinrad lebte, steht heute das Kloster Einsiedeln.
Melanie,Mélanie,Melania,Melany~Mel,Mele Melanie,Meli,Mäli|g|die Dunkle|Von «melas», schwarz.
Melchior,Melchiorre~Melk,Melch,Melchi|h|mein König ist Licht|Einer der Heiligen Drei Könige. In der Innerschweiz beliebt.
Melissa,Melisa,Mélissa,Melina,Mélisse~Meli Melissa|g|die Biene|Verwandt mit «meli», Honig. Melisa ist auch auf dem Balkan und in der Türkei beliebt.
Mercedes,Merced|l|die Gnaden|Nach «Maria der Gnaden». Die Automarke heisst nach der Tochter des Händlers Emil Jellinek.
Michael,Michaela,Michèle,Michel,Mike,Michelle,Michele,Miguel,Mikael,Micha,Mischa,Mikail,Maik,Michail,Mikaela,Mihai,Micaela,Michal,Mihajlo,Misha,Mika,Mitchell,Michela,Mickael,Mikel,Mihael,Michaël,Mihail,Mick~Michi,Michu,Mitschi,Müge,Mige,Michale,Migi,Mikkel,Micheal,Meik,Mick|h|Wer ist wie Gott?|Der Erzengel Michael besiegt in der Bibel den Drachen.
Milan,Milena,Milo,Mila,Miloš,Milica,Miljana,Milos,Milada,Miro Milan,Milka~Mili,Milosch|s|lieb, geliebt|Von «mil», lieb.
Mildred|G|sanfte Kraft|Altenglisch aus «milde» (sanft) und «thryth» (Kraft).
Miranda,Mira,Mirella,Mireille,Myra~Miri Mira,Mirela|l|die Wunderbare|Von «mirari», staunen. Mira heisst auf Slawisch auch Friede.
Mirko,Miroslav,Miro,Mirosława,Miroslava,Slavko Mirko,Mirco~Mirek,Miroslaw|s|Friede und Ruhm|Aus «mir» (Friede) und «slava» (Ruhm).
Mirta,Myrta,Myrtha,Myrte,Mirtha,Myrtle~Myrti,Mirti|g|die Myrte|Myrtenzweige trugen früher die Bräute.
Mohammed,Muhammad,Mehmet,Mohamed,Mohammad,Muhamed,Ahmed,Ahmet,Mahmud,Mahmoud,Ahmad,Hamid,Mamadou,Muhammed,Hamed~Mo,Momo,Mohamad|a|der Gelobte|Name des Propheten des Islam und einer der häufigsten Namen der Welt.
Mona,Muna,Mouna~Moni Mona|?u|die Edle oder der Wunsch|Irisch «muadh», edel, arabisch «muna», Wünsche. Oft auch die Kurzform von Monika.
Monika,Monica,Monique~Moni|?u|einzigartig|Berühmt durch die Mutter des heiligen Augustinus aus Nordafrika, darum vielleicht ein Berbername. Später verband man ihn mit griechisch «monos» (einzig) und lateinisch «monere» (mahnen).
Morena,Moreno|r|die Dunkelhaarige|
Mose,Moses,Moshe,Mosè,Musa,Moussa,Moïse,Moise|?h|der Herausgezogene|Als Kind wurde er aus dem Nil gerettet. Dahinter steckt wohl ägyptisch «mose», Sohn.
Murat,Murad,Mourad|a|der Wunsch|Name mehrerer Sultane.
Muriel,Meriel|k|glänzendes Meer|Aus «muir» (Meer) und «geal» (hell).
!Mustafa,Mustapha,Moustafa,Mostafa|a|der Auserwählte|Beiname des Propheten Mohammed.
Nabil,Nabila|a|edel, vornehm|
Nadine,Nadja,Nadia,Nadège,Nadezhda,Nada,Nadya,Nadeschda~Nädi,Nadi,Nadin,Nadege|s|Hoffnung|Von russisch «nadeschda».
Nadir,Nadira,Nader|a|selten, kostbar|
Nael,Naël,Nahel,Naïl|a|der Erfolgreiche|Einer, der erreicht, was er will.
Nala|?u|Geschenk, erfolgreich|Bekannt aus dem «König der Löwen».
Natalie,Natascha,Nathalie,Natalia,Natalija,Natasha,Nataša,Natale,Nataly,Natália,Noëlle,Noelle,Noël,Noel,Natalina,Talia Natalie~Nati,Nate Natalie,Nathi,Natasa|l|an Weihnachten geboren|Von «natalis», zur Geburt gehörend. Noël ist das französische Wort für Weihnachten.
Nelly,Nelli,Nella,Nell~Nelle|g|die Strahlende|Kurzform von Helene, Eleonora oder Cornelia.
Nelson,Neil,Nils Neil,Neal,Niall,Nigel,Noel Neil|k|Kämpfer oder Wolke|Von irisch «Niall». Nelson heisst Sohn von Neil.
Nenad,Neno|s|der Unerwartete|
Nevena,Neven|s|die Ringelblume|
Nevin|p|neu, frisch|In der Türkei beliebt.
Nevio,Nevin Nevio,Naevius|l|aus dem Geschlecht der Naevier|Zu «naevus», Muttermal.
Nikolaus,Klaus,Nicolas,Nicole,Nico,Niklaus,Nils,Nikola,Nicola,Nick,Niklas,Nicolai,Niccolò,Nicholas,Nikita,Colette,Coletta,Nikolai,Nicoletta,Nicolò,Claus,Niels,Nicolo,Mikola,Nikolina,Nicoline,Miklós,Nikolas,Niko,Klaas,Nikolaj,Nicklas,Nikolaos,Nicki,Nikki~Chlaus,Chläusi,Klöisu,Chlöisu,Niggi,Niggu,Nik,Nikl,Niculin,Nicolae,Nicolle,Miklos,Niccolo,Claas,Santiglaus|g|Sieg des Volkes|Aus «nike» (Sieg) und «laos» (Volk). Daher kommt auch der Samichlaus.
Nila,Neela,Nilan|T|der Mond|Neela heisst auf Sanskrit blau.
Nilufar,Nilüfer,Nilofar|p|die Seerose|
Nina,Ninetta,Nino,Ninon,Ninja~Ninä|?u|kleine Form anderer Namen|Kurzform von Antonina, Giannina oder Katharina. «Niña» heisst auf Spanisch Mädchen.
Nives,Neva,Nieves|l|Schnee|Nach dem Fest «Maria Schnee».
Noah,Noa,Noè,Noé,Nuh~Noe|h|Ruhe, Trost|Baute in der Bibel die Arche. Noa ist auf Hebräisch ein eigener Mädchenname: Bewegung.
Noemi,Naomi,Noémie,Noémi,Naëmi,Noemie~Näomi,Noe Noemi,Naemi|h|die Liebliche, meine Freude|In der Bibel die Schwiegermutter von Rut.
Norbert,Norberto~Nörbi,Nöbi,Norbi|d|glänzend im Norden|Aus «nord» (Norden) und «beraht» (glänzend).
Nuno|?u|Herkunft offen|Alter portugiesischer Name, vielleicht von «nonus», der Neunte.
Nuria,Núria,Nour,Nur,Noura,Nura,Nuri|?u|Licht oder Ort in den Bergen|Núria ist ein Wallfahrtsort in den Pyrenäen. «Nur» heisst auf Arabisch Licht.
Oktavia,Octavia,Ottavia,Ottavio,Octavio,Octave,Octavian~Okti|l|die Achte|Von «octavus». Kaiser Augustus hiess als junger Mann Octavian.
Olaf,Olav,Ole,Oluf|n|Nachkomme der Ahnen|Name vieler norwegischer Könige.
Oliver,Olivia,Olivier,Oliviero,Olive,Olivera,Oli~Öli,Olli,Ölu,Olivié|?l|der Ölbaum|Der Ölzweig ist ein Zeichen für Frieden. Oliver kommt vielleicht vom nordischen Olaf.
Omar,Umar,Ömer,Omer~Oemer|a|der Langlebige|Name des zweiten Kalifen.
Ombretta,Ombra|r|kleiner Schatten|
Oona,Una,Uma Oona,Oonagh|?k|vielleicht: das Lamm|Königin der Feen in irischen Sagen. Lateinisch «una» heisst die Eine.
Ophelia,Ofelia,Ophélie|g|Hilfe, Nutzen|Bekannt aus dem Hamlet von Shakespeare.
Orhan,Orkan Orhan|t|Herrscher der Stadt|Zweiter Sultan des Osmanischen Reichs.
Oriana,Oriane,Orianna|?l|golden|Heldin alter Ritterromane.
Orion|g|Jäger am Himmel|Nach dem grossen Jäger der Sage heisst das Sternbild.
Ornella|r|die Blumenesche|Der Dichter Gabriele D'Annunzio erfand den Namen.
Oskar,Oscar,Osgar~Osi,Ösi,Oskarli|?G|Speer der Götter|Oder irisch: Freund der Hirsche. Bekannt durch die Gedichte über den Sänger Ossian.
Otto,Ottilie,Odette,Odilo,Ottavio Otto,Odile,Udo,Uta,Ute,Ottokar,Odilia,Oda,Otmar,Othmar,Ottomar~Ottli,Otti,Öttu,Tilly Ottilie,Utta|d|Besitz, Erbe|Von «ot», Reichtum. Name von vier Kaisern. Sankt Otmar gründete das Kloster St. Gallen.
Pamela,Pam~Pami|?g|ganz aus Honig|Der englische Dichter Philip Sidney erfand den Namen im 16. Jahrhundert.
Parisa,Paris Parisa,Pari|p|wie eine Fee|
Pascal,Pascale,Pasquale,Pasqualina,Paschalis,Pasqual,Pascual,Pascalle~Päsku,Päscu,Päscä,Paski|h|an Ostern geboren|Von «Pessach» und dem lateinischen «paschalis».
Patrick,Patrizia,Patricia,Patrice,Patrik,Patrizio,Patric,Paddy,Patricio,Patryk,Pat~Pädu,Pädi,Pädä,Patty,Trisha,Tricia,Patricius|l|von edler Abstammung|Die Patrizier waren der Adel in Rom. Der heilige Patrick ist der Schutzpatron von Irland.
Paul,Paula,Paolo,Pauline,Paola,Pablo,Pavel,Paulina,Paulo,Paulus,Pawel,Pál,Paulette,Pavle,Paolina,Poul,Pol,Pau~Pauli,Päuli,Pöili,Paule,Päul,Pöiu|l|klein, bescheiden|Der Apostel Paulus schrieb viele Briefe der Bibel.
Penelope,Pénélope,Penny|?g|die Weberin|Sie wartete in der Sage zwanzig Jahre auf Odysseus und webte dabei.
Perla,Pearl,Perle|r|die Perle|
Peter,Petra,Pierre,Pietro,Pedro,Piet,Pjotr,Petar,Per,Piero,Pit,Peer,Pierrette,Pieter,Petr,Petros,Pier,Peggy Petra,Petrus,Piotr,Pete,Pernille,Perrine,Petronella,Pesche,Pierina,Pero,Piera,Petronilla,Pär~Päscheli,Peterli,Peschä,Petschi,Peti,Pädi Peter,Pitt,Pesche,Pierangelo,Päde|g|Fels, Stein|Von «petros». Jesus gab dem Apostel Simon diesen Beinamen.
Philipp,Philippe,Filippo,Felipe,Philip,Pippa,Philippa,Phil,Filip,Filippa,Pippo,Philippine,Lippo,Flip,Filipa,Filipe~Fippu,Phippu,Fipsi,Fippe,Filipp,Phillip,Fipu|g|Freund der Pferde|Aus «philos» (Freund) und «hippos» (Pferd).
Phoebe,Phöbe,Febe|g|die Strahlende|Mondgöttin. So heisst auch ein Mond von Saturn.
Phoenix,Phönix|g|der Feuervogel|Er steigt aus seiner Asche neu auf.
Pia,Pius,Pio~Pii|l|fromm, pflichtbewusst|Name von zwölf Päpsten.
!Pilar,Consuelo,Rocio,Rocío,Soledad,Concetta,Concepción,Assunta,Immacolata,Annunziata,Lourdes,Fátima Pilar,Guadalupe|l|zu Ehren von Maria|Beinamen der Mutter von Jesus, etwa Säule, Trost, Tau oder Himmelfahrt.
Pirmin,Pirminius~Pirmi|?u|Herkunft offen|Der heilige Pirmin gründete 724 das Kloster auf der Insel Reichenau.
Placidus,Placi,Placido,Plácido,Plazi|l|sanft, ruhig|Placidus steht am Anfang des Klosters Disentis.
Primo,Secondo,Prima|l|der Erste|So nannte man früher das erste Kind.
Priska,Prisca,Priscilla,Piroska~Priski,Pris,Priscila|l|altehrwürdig|Von «priscus».
Priya,Priyanka,Pria|i|die Geliebte|
Quentin,Quintus,Quinn Quentin,Quintin,Quirin Quentin|l|der Fünfte|Von «quintus».
Quirin,Quirinus,Corin Quirin|?l|mit der Lanze|Quirinus war ein alter Gott der Römer.
Rafael,Raphael,Raffaele,Raphaela,Raffaella,Raphaël,Raffael,Rafaela,Rafał,Raffi,Raphaëlle,Raffaello,Rafaella~Räffu,Räfi,Rafi,Raffa,Räfu,Rafe,Rafal,Raphaelle|h|Gott heilt|Der Erzengel Raphael beschützt in der Bibel einen Reisenden.
Rahel,Rachel,Rachele,Raquel,Rahela,Rachelle~Räheli,Raheli|h|das Mutterschaf|In der Bibel die geliebte Frau von Jakob.
Raimund,Raymond,Ramon,Ramona,Raimondo,Ray,Raimonda,Reimund,Ramón,Raimond~Rämi,Rämu,Mundi Raimund,Raymund|G|schützt mit Rat|Aus «ragin» (Rat, Beschluss) und «munt» (Schutz).
Rainer,Reiner,Rainier,Raniero,Regnier,Ragnar,Rayner~Räini,Rene Rainer,Reini,Rainerli|d|Ratgeber im Heer|Aus «ragin» (Rat, Beschluss) und «heri» (Heer).
Raj,Raja,Rajan,Rajesh,Rajeev Raj,Rajini Raj|i|König|
Ralf,Ralph,Rolf,Raoul,Rodolfo Ralf,Raul,Raúl,Rauli,Radulf~Rolfi,Rölfu,Rälfu,Rölfe,Ralfi|G|Rat und Wolf|Rolf kommt von Rudolf oder nordisch Hrolf, dem ruhmreichen Wolf.
Rami|a|der Bogenschütze|
Rania,Ranja,Ranya|?a|die Betrachtende|So heisst die Königin von Jordanien.
Ravi,Ravindra|i|Sonne|
Rayan,Rayyan,Rayane|a|satt an Wasser, üppig|Name eines Tors zum Paradies.
Rebecca,Rebekka,Rebeca,Rabea Rebecca,Becky,Rivka~Rebi,Beki,Reb,Rebeka|?h|die Verbindende|In der Bibel die Frau von Isaak.
Regina,Régine,Reina,Regine,Régina,Reine,Gina,Ina Regina,Regula Regina~Reggi,Regi,Reg|l|Königin|Von «regina».
Regula,Rägula~Regi Regula,Regle,Regeli,Reguli,Rägi,Regä|l|die Regel, Ordnung|Felix und Regula sind die Stadtheiligen von Zürich. Den Namen gibt es fast nur in der Schweiz.
Reinhard,Reinhart,Reinhold,Reinaldo,Rinaldo,Ronald,Reto Reinhard,Ronaldo,Reynold,Renaud,Reynaldo,Reginald,Ron,Rinald,Renault~Hardi Reinhard,Reini Reinhard,Rönu Ronald,Ronny,Ronni|G|stark im Rat|Aus «ragin» (Rat, Beschluss) und «harti» (stark) oder «waltan» (herrschen).
Remo,Remus,Rémy,Rémi,Remigius,Remy,Remigio,Remi~Remu,Römi Remo|?l|Bruder von Romulus|Die Zwillinge Romulus und Remus stehen in der Sage am Anfang der Stadt Rom.
René,Renate,Renato,Renata,Renée,Renatus,Renatino,Nate Renate~Rene,Renee,Rönu,Rene,Renä,Reni,Renu|l|wiedergeboren|Von «renatus».
Reto,Räto,Retus,Raetus,Rhetus~Rätu,Retä,Retu|l|der Räter|Die Räter lebten in Graubünden. Ein typischer Schweizer Name.
Rhea,Rea|?g|Mutter der Götter|In der Sage die Mutter von Zeus.
Richard,Ricardo,Riccardo,Rick~Richi,Ritschi,Richie,Ricky,Dick|d|mächtig und stark|Aus «rihhi» (mächtig, Herrscher) und «harti» (stark, kühn).
Robert,Roberto,Roberta,Robin,Ruprecht,Rupert,Bob,Robbie,Robyn,Robertino,Bobby,Rob,Robbert,Robby~Röbi,Röbu,Röbeli,Robi,Bert Robert,Ruppi,Bobi|d|glänzend durch Ruhm|Aus «hruod» (Ruhm) und «beraht» (glänzend).
Rocco,Rochus,Roque,Rocky,Roch|?G|Ruhe oder Schlachtruf|Der heilige Rochus half den Pestkranken.
Rodrigo,Roderich,Rui,Ruy,Roderick,Rory Rodrigo~Rodri|G|mächtig durch Ruhm|Aus «hrod» (Ruhm) und «rik» (mächtig).
Roger,Rüdiger,Rutger,Ruggero,Rodger,Hrodgar,Ruggiero,Rogerio,Rogier~Rogi,Rodge,Rüedger,Rödsch,Röschu,Rutschi|d|ruhmreicher Speer|Aus «hruod» (Ruhm) und «ger» (Speer).
Roland,Rolando,Orlando,Rolanda,Rowland,Roldan,Lando~Röle,Rölä,Röli,Roli,Roland,Rölu,Rolly,Rolli|d|berühmt im ganzen Land|Aus «hruod» (Ruhm) und «lant» (Land). Held eines alten französischen Liedes.
Roman,Romana,Romano,Romain,Romaine,Romina,Romanus,Romeo,Roméo,Romane~Römu,Rome,Romi,Romu|l|der Römer, die Römerin|
Romuald,Romualdo|d|herrscht mit Ruhm|Aus «hruom» (Ruhm) und «waltan» (herrschen).
Romy|l|Rose und Maria|Kurzform von Rosemarie, bekannt durch Romy Schneider.
Ronan|k|kleine Robbe|Irischer Heiligenname.
Ronja,Ronya|w|erfundener Name|Astrid Lindgren machte ihn mit «Ronja Räubertochter» bekannt.
Rosa,Rose,Rosalie,Rosina,Rosanna,Rosita,Rosetta,Rosalia,Rosella,Rosy,Rosine,Rosaria,Rosalba,Roselyne,Rösli,Rosangela,Rosana,Rosalina,Rosalinde,Rosalind~Rosi,Rösi,Rosli,Roseli,Rosie,Rosemary Rosa,Rösle,Rosel|l|die Rose|
Roswitha,Roswita,Rosvita~Rosi Roswitha,Wita|d|ruhmreich und stark|Roswitha von Gandersheim war die erste deutsche Dichterin.
Rouven,Ruben,Reuben,Rubén,Rouwen~Ruwen,Rubi|h|Seht, ein Sohn!|Ältester Sohn von Jakob.
Roxane,Roxana,Roxanne~Roxi,Roxy|p|die Leuchtende|Frau von Alexander dem Grossen.
Ruby,Rubina,Rubin|l|der Rubin|Von «ruber», rot.
Rudolf,Ruedi,Rudi,Rodolfo,Rodolphe,Rudolph,Rolf Rudolf,Rolfo,Rodolf,Rodolfa~Rüedu,Ruedeli,Rüedi,Rudy,Ruodi,Dölf Rudolf,Ruedl,Ruodolf,Dolfi Rudolf,Duri Rudolf|d|ruhmreicher Wolf|Aus «hruod» (Ruhm) und «wolf» (Wolf).
Ruth,Rut,Rudh~Ruthli,Ruthi,Ruteli,Ruthle|h|Freundin, Gefährtin|In der Bibel hält Rut treu zu ihrer Schwiegermutter Noomi.
Ryan,Rian,Bryan,Brian,Brayan,Brandon Ryan,Rayan Ryan,Ryanne|?k|kleiner König|Brian heisst eher «hoch, edel».
Sabine,Sabina,Sabrina Sabine,Savina,Sabin,Sabino~Bine,Sabi,Sabä,Binä,Säbi|l|die Sabinerin|Die Sabiner waren Nachbarn der ersten Römer.
Sabrina,Sabryna,Brina~Säbu,Sabri|?k|Name eines Flusses|Prinzessin der Sage, nach der der Fluss Severn in England heissen soll.
Said,Saida,Saïd,Sait,Sayid~Saeed|a|glücklich|
Sakura|J|Kirschblüte|
Salome,Salomé,Salomon,Solomon,Süleyman,Selma Salome,Salomea,Suleiman,Shlomo,Sulejman,Suleyman,Salomo,Sulayman~Salomeli,Sali Salome|h|Frieden|Von «schalom». Süleyman ist die türkische Form von Salomo.
Salvatore,Salvador,Salvatrice,Sauveur,Turi Salvatore,Salva~Toto,Salvi|l|der Retter|Beiname von Jesus.
Samantha,Samanta,Sam Samantha~Sämi Samantha|?u|vielleicht: die Zuhörende|Seit dem 18. Jahrhundert in den USA, wohl zu Samuel gebildet.
Samira,Samir,Sameer,Semir,Samire~Samiira|a|unterhaltsam am Abend|«Samir» ist, wer in geselliger Runde bis in die Nacht erzählt.
Samuel,Samuele,Sam,Samuela,Sami Samuel,Samy,Samantha Samuel,Sammy,Shmuel,Samuil~Sämi,Sämu,Sämeli,Sami,Sämä|h|Gott hat gehört|In der Bibel ein Prophet, der Saul und David zum König salbte.
Santo,Santino,Sante,Santina,Santa,Toussaint|r|heilig|
Sara,Sarah,Sally,Zara,Sahra,Sarina,Sarai,Sare~Säri,Särali,Saraa,Säreli|h|die Fürstin|In der Bibel die Frau von Abraham.
Scarlett,Scarlet|e|die Scharlachrote|Bekannt durch «Vom Winde verweht».
Sebastian,Bastian,Bastien,Sébastien,Sebastiano~Basti,Seba,Sebi,Wastl|g|der Verehrte|Von «sebastos», erhaben. So hiess auf Griechisch auch der Titel Augustus.
Selene,Selena,Séléna|g|der Mond|Göttin des Mondes.
Selma,Salma,Selim,Salim,Salem,Selima,Salima~Selmi|a|unversehrt, friedlich|Im Deutschen auch die Kurzform von Anselma.
Seraphin,Séraphine,Serafina,Serafin,Serafino,Seraphina|h|der Brennende|Die Seraphim sind die höchsten Engel.
Serena,Séréna,Sereina,Seraina,Serenella,Sereno,Serenus~Serä,Serainä|l|heiter, klar|Seraina und Sereina sind im Engadin zuhause.
Sergio,Serge,Sergej,Sergius,Sergei,Serhij,Sergey~Särsch,Sersch|?E|aus dem Geschlecht der Sergier|Alte römische Familie.
Seth,Set|h|der Ersatz|Dritter Sohn von Adam und Eva.
Settimio,Settimo,Septimius|l|der Siebte|
Severin,Séverine,Severina,Severino,Severine,Séverin,Severo~Seve,Sevi|l|ernst, streng|Von «severus».
Sevgi,Sevda,Sevim,Sevil|t|Liebe|
Shania,Shanaya|?u|Herkunft offen|Bekannt durch die Sängerin Shania Twain.
Shirin,Schirin,Şirin,Sirin|p|süss|Heldin einer persischen Liebesgeschichte.
Shpend|b|der Vogel|
Shpetim|b|Rettung|
Shpresa|b|Hoffnung|
Sibel,Sibylle Sibel,Cybele|?t|Regentropfen oder Kybele|Vielleicht nach der alten Muttergöttin Kybele in Anatolien.
Sibylle,Sybille,Sibylla,Sybil,Sibilla,Sybilla~Sibi,Sibyl,Sible,Bille Sibylle|g|die Wahrsagerin|Die Sibyllen sagten in der Antike die Zukunft voraus.
Sidonie,Sidonia,Sydney Sidonie|l|Frau aus Sidon|Hafenstadt im heutigen Libanon.
Siegfried,Sigfried,Sigfrido,Sigrid,Sigi,Sigurd,Sigmund,Siegmund,Sigismund,Siri,Siegbert,Sigisbert~Siggi,Sigg,Sigfrid,Sigä|G|der Sieg|Siegfried: Sieg und Frieden. Sigrid: schön durch Sieg. Sigmund: Schutz durch Sieg.
Sieglinde|d|Sieg und Schild|Aus «sigu» (Sieg) und «linta», dem Schild aus Lindenholz.
!Signe,Signy,Liv,Live|n|Leben, Sieg|Liv heisst Leben, Signe neuer Sieg.
!Sigrun,Gudrun,Heidrun,Runa,Rune,Gudrune|n|geheimes Wissen|Von «run», Geheimnis. Gudrun: Wissen aus dem Kampf.
Silas,Sila,Silvan Silas~Sili|?l|der aus dem Wald oder der Erbetene|Begleiter des Apostels Paulus.
Silja|l|aus dem Geschlecht der Caecilier|Nordische Form von Cäcilia.
Silvia,Sylvia,Silvio,Sylvie,Silvan,Silvana,Silvester,Sylvain,Silvano,Sylvan,Sylvester,Sylviane,Sylvaine,Silvanus,Sylvana,Selvaggia,Silva,Silja Silvia~Silvi,Silv,Silvä,Sivi,Silvie,Silu|l|aus dem Wald|Von «silva», Wald.
Simon,Simone,Simona,Simeon,Shimon,Siméon,Szymon,Simonetta,Ximena,Schimon,Simeone,Semjon~Simi,Simu,Sime,Sime,Simä,Simä|h|Gott hat gehört|Der Apostel Petrus hiess ursprünglich Simon.
Sina,Sinah,Sinja,Zina,Sinä|?u|kleine Form anderer Namen|Kurzform von Namen auf -sina wie Rosina oder Thomasina.
Sita|i|die Ackerfurche|Frau des Helden Rama im Epos Ramayana.
Skadi|?n|Schatten|Göttin der Jagd und des Winters.
Skye,Sky,Skyler|?e|Insel Skye oder Himmel|
Slobodan,Sloboda,Slobodanka,Boban~Slobo|s|der Freie|Von «sloboda», Freiheit.
Snežana,Snezana,Snježana,Snjezana~Sneza|s|die Schneeweisse|Von «sneg», Schnee.
Sofia,Sophie,Sofie,Sophia,Sonja,Sonia,Zofia,Sofija,Sonya,Sofya,Zofie,Sophy~Söfi,Söfeli,Soph,Sönä,Sofi,Sofiya|g|Weisheit|Von «sophia». Sonja ist die russische Kurzform.
Solange|l|die Feierliche|Französische Heilige aus dem Berry.
Solveig,Solvej,Solvey|?n|Weg der Sonne|Oder: Kraft des Hauses. Bekannt aus «Peer Gynt».
Solène,Solenne,Solene|l|feierlich|
Soraya,Süreyya,Suraya,Soraja|a|die Plejaden|Name des Siebengestirns.
Stanislav,Stanislaus,Stanisław,Stanislawa,Stanko,Stanislas,Stan~Stani,Stanislaw|s|standhaft im Ruhm|Aus «stan» (stehen, werden) und «slava» (Ruhm).
Stefan,Stephan,Stefanie,Stéphanie,Stéphane,Stefano,Steven,Stephen,Stefania,Steffen,Steffi,Steve,Stephanie,Esteban,Etienne,Étienne,Štefan,István,Stevan,Stefanija,Stepan,Stjepan,Szczepan,Estefania,Estéban,Stephane~Steffu,Steff,Stifu,Stifi,Stefe,Steffä,Stefi,Istvan,Fanny Stephanie,Stefä|g|der Kranz, die Krone|Von «stephanos». Mit einem Kranz ehrte man die Sieger. Der Stephanstag ist der 26. Dezember.
Summer,Sommer|e|der Sommer|
Sunny|e|sonnig|
!Suresh,Ramesh,Mahesh,Ganesh,Dinesh|i|Herr der Götter|Der Teil «esh» kommt von «isha», Herr. Ganesh ist der Gott mit dem Elefantenkopf.
Susanne,Susanna,Suzanne,Susan,Suse,Susi,Zuzana,Susana,Sue,Sanna,Susann,Zuzanna,Suzana,Susette,Suzette,Shoshana~Susä,Sanni,Susle,Züsi,Züseli,Susy,Suzy,Süsi|h|die Lilie|Von «schoschana».
Sven,Svenja,Swen,Svend,Svenia~Svenni,Svenu|n|junger Krieger|Von «sveinn», junger Mann.
Swetlana,Svetlana,Lana Swetlana~Sveta,Swjeta|s|die Helle|Von «swet», Licht.
Ségolène,Segolene|G|Sieg|Französischer Name mit germanischem «sigu», Sieg.
Tabea,Tabitha,Tabita~Tabi|A|die Gazelle|In der Bibel näht Tabita Kleider für die Armen.
Tamara,Tamar,Thamar,Mara Tamara~Tämi,Tami,Tammy|h|die Dattelpalme|Tamara war eine grosse Königin von Georgien.
Tamina,Tamino~Tamä|?g|die Herrin|Tamino ist der Prinz der «Zauberflöte». Die Tamina ist auch ein Fluss bei Bad Ragaz.
Tanja,Tatjana,Tania,Tatiana,Tanya,Tatyana,Tatjanna,Tiana~Tanji,Täni,Tanjä|?l|aus dem Geschlecht des Tatius|Tatius war ein König der Sabiner. In Russland sehr beliebt.
Tara,Taras|?u|Hügel der Könige oder Stern|Tara ist der alte Königssitz in Irland und in Indien und Tibet eine Göttin.
Tarek,Tarik,Tariq,Tarık|a|der Nachtstern|Gibraltar heisst nach dem Feldherrn Tariq: Dschabal Tariq, Berg des Tariq.
Taylor|e|der Schneider|Ursprünglich ein Familienname.
Tell|?u|Herkunft offen|Durch Wilhelm Tell bekannt. Als Vorname sehr selten.
Teresa,Theres,Theresa,Therese,Theresia,Resi,Teresia,Thérèse,Terry,Tess,Tessa,Tereza,Terezija,Teresina~Resli Theres,Theresli,Thesi,Threes,Thresli,Tresi,Treesli,Terese|?g|die von der Insel Thera|Thera ist heute Santorin. Oder zu «therizein», ernten.
Teuta|b|Königin der Illyrer|Sie führte um 230 vor Christus Krieg gegen Rom.
Theobald,Thibault,Thibaut,Thibaud,Tibor Thibault|d|tapfer im Volk|Aus «diot» (Volk) und «bald» (kühn). Form von Theobald.
Theophil,Théophile,Teofilo,Gottlieb Theophil~Theo Theophil|g|Freund Gottes|Aus «theos» (Gott) und «philos» (Freund).
Thomas,Tom,Tommaso,Tommy,Tomás,Tomas,Tomasz,Tomasso,Tomaso,Thompson,Tomaž,Toma,Tomislav Thomas,Maso~Thömu,Tömu,Tomi,Thömi,Tömi,Tömel,Thomä|A|der Zwilling|Der Apostel Thomas glaubte erst, was er sah.
Thor,Thorsten,Torsten,Thorben,Torben,Thore,Tore,Thoralf,Tor,Torge~Thorste|n|der Donnergott|Thorsten bedeutet Stein des Thor.
Tiago,Thiago~Tiagu|h|er hält die Ferse|Portugiesische Form von Jakob, aus Santiago.
Tibor,Tiberius,Tiberio|l|vom Fluss Tiber|Tibor ist die ungarische Form.
Tiffany,Tiffanie,Epiphania,Befana|g|Erscheinung Gottes|So hiessen Mädchen, die am Dreikönigstag zur Welt kamen.
Timea,Tímea|?g|gutes Geschöpf|Der ungarische Dichter Mór Jókai prägte den Namen.
Timotheus,Tim,Timo,Timothy,Timothée,Timon Tim,Timm,Timothé,Timoteo,Timmy~Timi,Timu,Timothee|g|ehrt Gott|Aus «timan» (ehren) und «theos» (Gott).
Tiziana,Tiziano,Titus,Tito,Tizian,Titian~Tizi,Titä|?l|aus dem Geschlecht der Titier|Tizian war ein grosser Maler aus Venedig.
Tobias,Tobi,Toby,Tobia,Tobiah~Tobä,Tobu,Töbi,Tobe,Töbeli|h|Gott ist gut|In der Bibel reist Tobias mit einem Engel und einem Hund.
Travis|f|der Zöllner|Von «traverser», überqueren.
Tristan,Tristano,Tristram,Drystan|?k|Lärm, Getöse|Ritter der Artussage. Man hörte darin auch das französische «triste», traurig.
Troy|?f|aus der Stadt Troyes|
Tullio,Tullia,Tullius|l|aus dem Geschlecht der Tullier|Zu ihm gehörte der Redner Cicero.
Tyler|e|der Ziegler|Er deckte die Dächer.
Ulrich,Ulrike,Ueli,Ulla,Uli,Urech,Ulrika,Ulrico,Ulf Ulrich,Alrik,Ulli,Udalrich,Ulric,Duri,Riccarda Ulrich~Ule,Üelu,Ueleli,Ülu,Uelä,Uelu|d|reich an Erbe|Aus «uodal» (Erbgut, Heimat) und «rihhi» (mächtig). Duri ist die Form im Engadin.
Ulysses,Odysseus,Ulisse,Ulises|?g|der Zürnende|Held, der nach dem Trojanischen Krieg zehn Jahre heimreist.
!Uma,Parvati,Gauri|i|Name einer Göttin|Alle drei sind Namen der Frau des Gottes Shiva.
Umut,Ümit,Umit|t|Hoffnung|
Urban,Urbano,Urbain,Urbana|l|der Städter|Der heilige Urban ist der Schutzpatron der Winzer.
Uriel,Urija,Uri|h|Gott ist mein Licht|Einer der Erzengel.
Urs,Ursula,Ursina,Orsola,Ursin,Ursulina,Orso,Ursus,Orsina,Uschi,Ursel,Ursli~Ürsu,Ursi,Usch,Ürseli,Ursä,Ursle,Ursi,Ursu|l|der Bär, die kleine Bärin|Der heilige Urs ist der Stadtheilige von Solothurn.
Uwe,Uwen,Ove~Üwe|?G|Schrecken oder Schwertspitze|Friesisch und dänisch, sicher erklärt ist er nicht.
Valentin,Valentina,Valentino,Valerie,Valeria,Valerio,Valérie,Valentine,Walentina,Valère,Valerian,Valery,Valerius,Valeriano~Väli,Valä,Vale,Velten,Vali|l|gesund und stark|Von «valere», stark sein. Der Valentinstag erinnert an einen Märtyrer.
!Valon,Valmir,Valdrin,Valdete|?b|Welle|Von «valë», Welle.
Vanessa,Vanesa,Venessa~Vane,Nessa,Vani|e|erfundener Name|Der Schriftsteller Jonathan Swift bildete ihn um 1713 aus dem Namen einer Freundin. Heute heisst auch ein Schmetterling so.
Vasco|?o|Rabe|Bekannt durch den Seefahrer Vasco da Gama.
Venus,Afrodita,Aphrodite|l|Liebe, Anmut|Römische Göttin der Liebe.
Vera,Wera,Verena Vera,Viera,Vjera~Veri|s|Glaube|Auf Lateinisch heisst «vera» die Wahre.
Verena,Vreni,Vrena,Verene,Varena~Vreneli,Vre,Vrenä,Vrene,Vreny,Fränä,Fränzi Verena|?l|vielleicht: die Scheue|Die heilige Verena pflegte in Zurzach Arme und Kranke. Daher kommt auch das Vreneli.
Veronika,Veronica,Véronique,Vroni,Berenike,Weronika,Bérénice~Vero,Vrone,Vronä,Vroneli,Veronique,Berenice,Ronja Veronika|g|die Sieg bringt|Von «Berenike».
!Vesela,Radoslav,Radmila,Rada,Radovan,Radek,Rade,Radoslaw|s|fröhlich|Vom Stamm «rad» (froh) oder «vesel» (fröhlich).
Vesna|s|Frühling|Slawische Göttin des Frühlings.
Vijay,Vijaya,Vijai|i|Sieg|
Viktor,Viktoria,Victor,Victoria,Vittorio,Vittoria,Vicky,Victoire,Vik,Wiktor,Wiktoria,Vito Viktor,Vittorino,Vittore~Vikti,Vic,Viki,Vigi,Vicki,Vickie|l|Sieger, Sieg|Von «victoria», Sieg.
Vinzenz,Vincent,Vincenzo,Vincenza,Vicente,Vince,Wincent,Enzo Vinzenz,Vincenz,Vinko~Zenz,Vinz,Vinci,Zenzi Vinzenz|l|der Siegende|Von «vincere», siegen.
Viola,Violetta,Violette,Violeta~Violet|l|das Veilchen|
Virginia,Virginie,Virgínia,Ginny~Virgi|l|die Jungfräuliche|Von der Familie der Verginier. Nach Königin Elisabeth heisst der Staat Virginia.
Vito,Vitus,Veit,Vita,Vitali,Vitale,Vital,Vitalij,Vitaly,Vida Vito~Viti|?l|der Lebendige|Man verbindet ihn mit «vita», Leben.
Viviane,Vivian,Vivien,Viviana,Vivienne,Bibiana,Vivianne~Vivi,Vivä,Vivienn|l|die Lebendige|Von «vivus», lebendig.
Vladimir,Wladimir,Vlado,Volodymyr,Vladislav Vladimir,Vladi,Vladimira,Woldemar,Waldemar~Wlad,Vlad,Wolodja|s|gross in der Macht|Aus «vlad» (herrschen) und «mir», das man später als Friede oder Welt verstand.
Volker,Volkmar,Folke,Volkhard,Fulko,Falk Volker|d|Volk und Heer|Aus «folk» (Volk, Schar) und «heri» (Heer).
Walburga,Walpurga,Burga,Valburga~Burgi Walburga|d|Schutz der Herrschenden|Nach ihr heisst die Walpurgisnacht.
Walter,Walther,Gualtiero,Gautier,Wouter,Walti,Valter~Wale,Wälti,Wäutu,Wältu,Wältel,Walo,Wälteli|d|Herrscher über das Heer|Aus «waltan» (herrschen) und «heri» (Heer).
Waltraud,Waltrud~Traudi|d|herrscht mit Kraft|Aus «waltan» (herrschen) und «trud» (Kraft).
Wayne|e|der Wagner|Er baute die Wagen.
Wendelin,Wanda,Wendel,Vanda~Wändu,Wendi|?G|aus dem Volk der Wandalen|Wendelin ist der Schutzheilige der Bauern und Hirten.
Werner,Verner,Wernher,Guarniero,Warner~Werni,Wernä,Wernu,Wernerli,Wärnu,Wärni|d|schützt das Heer|Aus «warin» (Schutz, Wehr) und «heri» (Heer).
Wesley|e|westliche Wiese|Ursprünglich ein Ortsname.
Wiborada,Wibrandis|d|Rat der Frau|Die heilige Wiborada rettete die Bücher von St. Gallen und ist Schutzheilige der Bibliotheken.
Wilfried,Wilfred,Wilfrid,Vilfredo~Wilfi|d|Wille zum Frieden|Aus «willo» (Wille) und «fridu» (Frieden).
Wilhelm,Liam,William,Wilhelmine,Willi,Willy,Guglielmo,Guillaume,Wilma,Wim,Vilma,Willem,Minna,Bill,Will,Guillermo,Billy,Helma,Wilhelmina,Wiliam,Vilhelm,Wilko,Elma,Mina,Bille,Memo,Velma~Willhelm,Wille,Minchen,Helmine,Williams|d|schützt mit festem Willen|Aus «willo» (Wille) und «helm» (Schutz, Helm). Liam ist die irische Kurzform.
Willibald|d|mit kühnem Willen|Aus «willo» (Wille) und «bald» (kühn).
Wojciech,Vojtech,Wojtek|s|der freudige Krieger|Aus «woj» (Krieger) und «ciech» (Freude).
Wolfgang,Wolf,Wulf,Wolfram,Ulf,Volfango~Wolfi,Wölfu,Wolfli,Wölfi|d|der Wolf|Wolfgang: aus «Wolf» und «Gang». Wolfram: aus «Wolf» und «Rabe». Mozart hiess mit Vornamen Wolfgang.
Xaver,Xavier,Saverio,Javier,Xavi,Xaveria,Savier~Veri Xaver,Xaveri,Xavä,Xävi,Vere|o|das neue Haus|Von «Etxeberri», dem Schloss, auf dem der heilige Franz Xaver zur Welt kam.
Xenia,Xénia,Ksenija,Oksana,Ksenia,Xena,Oxana~Xeni,Ksenja|g|die Gastfreundliche|Von «xenia», Gastfreundschaft.
Yara,Iara~Jara Yara|?B|Herrin des Wassers|In brasilianischen Sagen lebt sie im Amazonas.
Yildiz,Yıldız,Yildirim|t|Stern|
Ylva,Ylvi,Ylvie,Ylvä|n|die Wölfin|
Yuki,Yukiko|J|Schnee oder Glück|Je nach Schriftzeichen ändert sich die Bedeutung.
Zacharias,Zacharie,Zaccaria,Zachary,Zekeriya,Zakaria,Sacharja~Zach,Zack|h|Gott hat sich erinnert|Vater von Johannes dem Täufer.
Zahra,Zehra,Zahira,Zuhra|a|die Blühende, Strahlende|Beiname von Fatima.
Zeno,Zenon,Zenobia,Zénon,Xenon~Zeni|g|dem Zeus geweiht|Name mehrerer Philosophen.
Zeynep,Zainab,Zeinab,Zejnep,Zaynab,Zineb|?a|duftende Pflanze|Name einer Tochter des Propheten Mohammed.
Zita,Sita Zita,Cita~Ziti|?r|Mädchen|Die heilige Zita von Lucca ist die Schutzheilige der Hausangestellten.
Zoe,Zoé,Zoey,Zoë,Zoi~Zoeli,Zoee|g|Leben|
Zoltán,Zoltan|t|der Sultan|Ungarischer Fürstenname.
Zoran,Zorana,Zorica,Zora,Zorka|s|Morgenröte|Von «zora». Bekannt ist auch die rote Zora.
Zuri|?u|schön|Auf Suaheli «nzuri», gut, schön.
Özlem,Ozlem|t|Sehnsucht|
`;
const eng = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
const weit = s => eng(s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'));
let KARTE = null; const doppelt = [];
function laden() {
  KARTE = new Map(); const A = [[], [], []], setze = (k, e, q) => { const a = KARTE.get(k); if (!a) KARTE.set(k, e); else if (a !== e) doppelt.push([q, a.haupt, e.haupt]); };
  for (const z of ROH.trim().split('\n')) {
    const nur = z[0] === '!', [n, h, m, x] = z.replace(/^!/, '').split('|'), [zeigen, suchen] = n.split('~'), rein = q => q && !q.includes(' '), S = zeigen.split(',').filter(rein);
    const e = {haupt: S[0], formen: nur ? [] : [...new Set(S)], unsicher: h[0] === '?', art: h.replace('?', ''), sinn: m, mehr: x || ''}; e.her = HER[e.art];
    for (const q of S) { A[0].push([weit(q), e, q]); A[1].push([eng(q), e, q]); } for (const q of (suchen || '').split(',').filter(rein)) { A[2].push([weit(q), e, q]); A[2].push([eng(q), e, q]); }
  }
  A[0].forEach(q => setze(...q)); for (const [k, e] of A[1].concat(A[2])) if (!KARTE.has(k)) KARTE.set(k, e); // richtige Namen gehen vor Kosenamen
}
function einer(w) { if (!KARTE) laden(); const e = KARTE.get(weit(w)) || KARTE.get(eng(w)); return e ? Object.assign({name: w}, e) : null; }
// Eingabe «Hans-Peter», «Anna Maria Keller», «Monika»: Bindestrich = alles Vornamen, bei drei Wörtern gilt das letzte als Familienname
// Zusammengesetzte Namen in ihre Teile
const TEILE = {hanspeter: 'Hans Peter', hanspi: 'Hans Peter', hampi: 'Hans Peter', haempu: 'Hans Peter', hansruedi: 'Hans Ruedi', hansrudolf: 'Hans Rudolf', hansjoerg: 'Hans Jörg', hansjuerg: 'Hans Jürg', hansueli: 'Hans Ueli', hansulrich: 'Hans Ulrich', hansjakob: 'Hans Jakob', hansheinrich: 'Hans Heinrich', hansmartin: 'Hans Martin', karlheinz: 'Karl Heinz', franzjosef: 'Franz Josef', gianluca: 'Gianni Luca', gianmarco: 'Gianni Marco', giancarlo: 'Gianni Carlo', gianpiero: 'Gianni Piero', gianfranco: 'Gianni Franco', pierluigi: 'Piero Luigi', piergiorgio: 'Piero Giorgio', annemarie: 'Anna Maria', annamaria: 'Anna Maria', annamarie: 'Anna Maria', annemie: 'Anna Maria', marianne: 'Maria Anna', marianna: 'Maria Anna', annelies: 'Anna Elisabeth', anneliese: 'Anna Elisabeth', annelis: 'Anna Elisabeth', annalisa: 'Anna Elisabeth', annalena: 'Anna Helena', annarosa: 'Anna Rosa', annerose: 'Anna Rosa', rosmarie: 'Rosa Maria', rosemarie: 'Rosa Maria', roesmarie: 'Rosa Maria', rosemary: 'Rosa Maria', marierose: 'Maria Rosa', marlies: 'Maria Elisabeth', marlis: 'Maria Elisabeth', marlise: 'Maria Elisabeth', marlyse: 'Maria Elisabeth', marielouise: 'Maria Luise', marieclaire: 'Maria Klara', mariateresa: 'Maria Teresa', evamaria: 'Eva Maria', evelies: 'Eva Elisabeth', liselotte: 'Elisabeth Charlotte', lieselotte: 'Elisabeth Charlotte', hannelore: 'Johanna Eleonore', annkathrin: 'Anna Katharina', jeanpierre: 'Jean Pierre', jeanclaude: 'Jean Claude', jeanmarc: 'Jean Marc', jeanluc: 'Jean Luc'};
function finde(text) {
  const w = text.trim().split(/\s+/).filter(q => eng(q)); if (!w.length) return []; const vor = w.length > 2 ? w.slice(0, -1) : w.slice(0, 1), r = [];
  for (const v of vor) { const T = TEILE[weit(v)]; if (T) { T.split(' ').forEach(q => r.push(einer(q))); continue; } const g = einer(v); if (g) r.push(g); else if (/[-–]/.test(v)) for (const t of v.split(/[-–]/)) { const q = einer(t); if (q) r.push(q); } }
  return r.filter((q, i) => r.findIndex(p => p.haupt === q.haupt) === i).slice(0, 3);
}
const kurz = q => q.art === 'u' ? `Herkunft umstritten, ${q.sinn === 'Herkunft offen' ? 'Bedeutung offen' : `vielleicht «${q.sinn.replace('vielleicht: ', '')}»`}` : `${q.her.replace(/^[A-ZÄÖÜ]/, c => c.toLowerCase())}, ${q.sinn === 'Herkunft offen' ? 'Bedeutung offen' : `${q.unsicher ? 'vermutlich ' : ''}«${q.sinn.replace('vielleicht: ', '')}»`}`;
window.Vornamen = {finde, einer, kurz, HER, alle: () => { if (!KARTE) laden(); return {zahl: new Set(KARTE.values()).size, namen: KARTE.size, doppelt, liste: [...new Set(KARTE.values())]}; }};
})();
