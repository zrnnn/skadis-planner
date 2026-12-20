# Pegboard Workshop · Testversion

Stand 20. Dezember 2026 · Lokale Anwendung für den deutschen Markt

Die [Bibliothek der Beta 6](Bibliothek.md) beschreibt Galerie, neue Modelle, Referenzen und Drucktests.
## Start und Arbeitsablauf

1. **index.html** mit einem aktuellen Desktop-Browser öffnen. Die Datei enthält Oberfläche, Schriften, Replicad, OpenCascade und den 3MF-Export. Sie funktioniert offline. Die Beispielwand erscheint beim ersten Start.
2. Über den **Projektnamen** oben links eine leere Wand anlegen, umbenennen oder das Beispiel zurückholen. **Save** schreibt eine JSON-Datei. **Open** stellt diese wieder her. Der Browser versucht zusätzlich, den letzten Stand lokal zu behalten. Für eine dauerhafte Kopie die Datei speichern.
3. **+ Board → Arrange boards** bietet unter anderem 3 × 1 und 2 × 2. Die Eingaben bezeichnen Spalten × Reihen. Fehlende Platten übernehmen das gewählte Format. Benutzerdefinierte Platten sind von 100 bis 2.000 mm je Seite möglich. Die Obergrenzen pro Projekt sind 16 Platten und 160 Halter.
4. Eine Platte in der Frontansicht am freien Bereich ziehen. Alt löst die Kantenausrichtung. Für genaue Positionen die Platte anklicken und X/Y eingeben. Platten dürfen sich berühren. Bei einer Größenänderung mit zu wenig Platz zuerst die Nachbarplatte verschieben.
5. Halter aus der Bibliothek auf eine Platte ziehen oder anklicken. Die Vorschau rastet an verfügbaren Löchern ein. Eine rote Markierung zeigt einen ungültigen Platz. Halter lassen sich auf andere Platten ziehen, duplizieren, löschen und über das Symbol neben dem Namen in einen anderen Typ umwandeln.
6. Im Eigenschaftenfenster den Halter durch Ziehen drehen. Mit Schiebern oder Zahlenfeldern Maße ändern. Über **Board … · Spacing …** die linke Lochmitte in Millimetern einstellen oder die Zielplatte wechseln. Die Maße geben Breite × Tiefe × Höhe ohne Clips an.
7. **Grid & fit** vor dem Druck anhand der eigenen Wand prüfen. Das Raster gilt gemeinsam für alle Platten. Eine Änderung kann Halter versetzen. Anschließend den Plan kontrollieren.
8. **Export** liefert das Bambu-Projekt, die Passprobe, eine einzelne 3MF-Datei, den druckbaren HTML-Wandplan oder das komplette ZIP. Für PDF den Wandplan im Browser öffnen und im Druckdialog „Als PDF speichern“ wählen. Im Paket entspricht jede Nummer im Wandplan einer 3MF- und einer STEP-Datei.

**Tastatur und Maus** · Mausrad zoomt am Zeiger. Leer- oder mittlere Maustaste mit Ziehen verschiebt die Ansicht. F passt die Wand ein. H und V schalten zwischen Verschieben und Auswählen um. Pfeiltasten bewegen Halter innerhalb des Teilrasters oder Platten um 1 mm, mit Umschalt um 10 mm. Entf löscht. Strg/Cmd + S, O, D und Z speichern, laden, duplizieren und widerrufen. Strg/Cmd + Umschalt + Z wiederholt.

## Werkzeugwand und 3D

Über den Projektnamen **Tool collection** öffnen. Das Beispiel enthält die neuen Modelle und die bisherige Zangenablage. Vorher die eigene Planung speichern. Unter **Tools**, **Storage** und **Hooks** lassen sich die ersten 16 Halter filtern. Der Kabelkamm liegt unter **Storage**.

In **3D** dreht Ziehen die Wand. Mit der rechten Maustaste verschieben, mit dem Mausrad zoomen. Mit Strg und Ziehen einen vorhandenen Halter versetzen. Neue Halter direkt aus der Bibliothek auf die Platte ziehen. Die Wand zeigt die Vorderseite aus mehreren Winkeln. Für die Rückseite eines Teils dieses doppelklicken oder **Inspect** wählen. Im großen Fenster sind freie Drehung, feste Ansichten, Zoom und Verschieben möglich. **Hide clips** blendet die Clips aus. Doppelklick setzt die Ansicht zurück.

- **Drill bit index** beginnt links mit dem ersten Nenndurchmesser und erhöht ihn je Position um **Diameter step**. Der Zuschlag **Extra diameter** gilt für den gesamten Durchmesser. Die Sacklöcher haben 3 mm Boden.
- **Cable comb** hat vorne offene Schlitze. **Pliers comb** trägt mehrere Zangen an den Köpfen. Breite und Teilung vor dem Druck anhand der Werkzeuge prüfen.
- **Caliper sleeve** ist unten offen. Breite und Tiefe der Messschiene mit Spiel angeben. Der Kopf muss auf der Oberkante aufliegen.
- **Hammer cradle** ist ein Prototyp ohne Traglastnachweis. Bis zur mechanischen Prüfung keinen Hammer einhängen. Gerade, J-förmige und schräge Haken haben nur einen Clip und können sich unter einseitiger Last drehen. Der Doppelhaken hat zwei Clips.

## Welche Maße sind gesichert?

IKEA Deutschland nennt für die weißen Wandplatten folgende Außenmaße. Die letzten beiden Spalten sind aus dem Modell berechnet. Andere Farben ändern im Planer nur die Darstellung.

| Original mit Quelle | Artikel | kurze / lange Reihe | Lochpositionen gesamt / nach Sperrung |
|---|---|---:|---:|
| [36 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-50320805/) | 503.208.05 | 8 / 9 | 229 / 225 |
| [56 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-00320803/) | 003.208.03 | 13 / 14 | 364 / 360 |
| [76 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-10321618/) | 103.216.18 | 18 / 19 | 499 / 495 |

**Alle folgenden Maße sind unbestätigte Modellwerte.** In den geprüften IKEA-Unterlagen fand sich keine tolerierte Fertigungszeichnung für Schlitze oder Zubehör. Die Daten lassen sich unter „Grid & fit“ ändern. Die folgenden Werte sind in Millimetern angegeben.

| Merkmal | Vorgabe | Herkunft und Bedeutung |
|---|---:|---|
| Schlitz | 5 × 15 | Vertikales Langloch, zwei Halbkreise mit Radius 2,5. [VERTEX, Messwerte und Zeichnungen](https://vertex.mintmotive.com.au/learn/skadis) und [Springcraft, Autodesk Marketplace](https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c) |
| Abstand gleicher Reihen oder Spalten | 40 × 40 | Lochmitte zu Lochmitte je Teilraster, gleiche Quellen |
| Versatz | 20 × 20 | Zwei versetzte Raster gemäß [VERTEX](https://vertex.mintmotive.com.au/learn/skadis) |
| Mindestrand bis Lochmitte | je 20 | Aus den drei oben verlinkten IKEA-Produktfotos geschätzt. Auf den Frontansichten stimmt der Kontrast der Lochreihen mit der kürzeren ersten Reihe überein. Fotos erlauben keine exakte Messung. |
| Erste Reihe | X = 40, Y = 20 | Dann X in 40er-Schritten. Zweite Reihe X = 20, Y = 40. Beide wiederholen sich alle 40 mm nach unten. Bei Standardhöhe ergeben sich 14 kurze und 13 lange Reihen. |
| Plattenstärke | 5,2 | [VERTEX](https://vertex.mintmotive.com.au/learn/skadis) nennt ca. 5,2 für lackierte und 4,8 für holzfarbene Platten. Beschichtung und Material prüfen. |
| Clippassung | 0,30 seitlich je Seite, 0,40 hinten | Eigene Startwerte für den Probedruck. Daraus folgen 4,4 Hüllkreisdurchmesser am Schaft, 8,6 Durchlass inklusive Halterrücken und 8,6 Gesamttiefe hinter der Plattenvorderseite. |
| Befestigung der Platte | 4 gesperrte Positionen | Äußerste Positionen der ersten und letzten Reihe gemäß visueller Ableitung aus Produktfotos und [IKEA-Montageanleitung AA-1891323-4](https://www.ikea.com/us/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf). Im Rasterdialog abschaltbar. |

Die Ränder geben das Mindestmaß bis zur Lochmitte an. Bei 20 mm und dem voreingestellten Langloch bleiben rechnerisch mindestens 17,5 mm bis zur seitlichen Schlitzkante und 12,5 mm bis zur oberen oder unteren Rundung. Bei Sondergrößen enden Reihen am letzten zulässigen Rasterpunkt. Die Frontansicht stellt die Halter maßstäblich ohne seitlichen oder vertikalen Blickwinkel dar. Der Plan enthält die maßgebenden Koordinaten.

## Beta 10 · Website und FAQ

[Online öffnen](https://zrnnn.github.io/skadis-planner/). Unter **FAQ & help** stehen Bedienung, Passprobe, Druck, Datenschutz und Nutzungsrechte. Die Onlineversion lädt den CAD-Kern bei Bedarf über jsDelivr. Projekte bleiben im Browser. Vor dem Wechsel von localhost zur Website die JSON-Datei mit **Save** sichern und auf der Website über **Open** laden.

## Beta 9 · Drucken, Fortschritt und Gravur

- **Plan** öffnet die Wandübersicht und die Abhakliste für jeden Halter und jeden zugehörigen Clip. **Print / PDF** nutzt den Druckdialog des Browsers. Häkchen werden im Projekt und im lokalen Browser gespeichert. Beim Ändern der Geometrie werden die betroffenen Häkchen zurückgesetzt. **Export → Build & print plan** lädt eine unabhängige HTML-Kopie mit eigenem lokalem Fortschritt. Die Kopie synchronisiert sich nicht mit dem Projekt. Lokale Dateispeicherung hängt von den Browsereinstellungen ab.
- **Wall** bietet sechs helle Wandfarben mit Putzstruktur. Das Logo oben links führt zu [ZRNNN auf MakerWorld](https://makerworld.com/en/@zrnnn).
- Der Druckername oben öffnet zehn Bambu-Presets für 0,4-mm-Düsen. **Export** zeigt zu große Bauteile an und sperrt dann den gemeinsamen 3MF-Druckauftrag. Einzelgeometrien und STEP-Dateien bleiben verfügbar. Die Prüfung umfasst 90°-Drehung, Höhe, 4 mm Abstand zum Bettrand und hinterlegte Sperrflächen. Bei H2D wird für das erste Werkzeug vorsichtig mit 325 mm Breite und 320 mm Höhe gerechnet. Brim, Material und maschinenspezifische Einschränkungen vor dem Druck im Slicer kontrollieren.
- **Clip plates** liefert ausschließlich die benötigten Clips. Ihre Platten sind gegen automatisches Umsortieren gesperrt. Die 3MF-Projekte setzen vier Wandlinien und 30 % Gyroid. Für die Halter gelten drei Wandlinien und 15 % Gyroid. Die Materialvorwahl ist PLA. Bei PETG das tatsächliche Filament im Slicer wählen. Einzelne Geometrie-3MFs und STEP übertragen keine Druckeinstellungen.
- Die einstellbaren Wandstärken von Box, Schale, Becher und Regal folgen einem 0,4-mm-Raster. Box und Becher beginnen bei 1,2 mm, Standard 2,4 mm. Trennwände sind bis zu 1,6 mm dick. Beim Öffnen alter Dateien werden Zwischenwerte auf unterstützte Stärken gerundet. Die tatsächlich erzeugten Bahnen können je nach Kontur, Schichthöhe und Slicer abweichen. Funktionsmaße von Clip und Aufnahme bleiben erhalten.
- Die Gravur liegt 0,4 mm tief in der Rückseite. Halter, Verbinder und Testaufnahme tragen den vereinfachten Schriftzug. Der Clip trägt ein Z auf der Innenseite des Griffs. Die sichtbare L/M/T-Prägung kennzeichnet weiterhin die Passung. Lesbarkeit, Belastbarkeit und Passung sind nicht physisch getestet.

## Flat T Cam V3 und BRÄNNBOLL

**Grid & fit → Flat T** ist bei neuen Projekten aktiv. Bestehende Projekte ohne diese Einstellung behalten Compact V3. Für einen Wechsel Halter und Clips passend zueinander drucken. Das Profil gilt für das ganze Projekt. Bei verschiedenen Plattenstärken getrennte Projekte anlegen.

**Export → Fit test** erzeugt die gemeinsame Aufnahme und drei gravierte Clips. M zuerst probieren. Bei Widerstand L, bei Spiel T testen. Senkrecht einsetzen und ohne Gewalt um 90° im Uhrzeigersinn drehen. Der abgerundete SKÅDIS-Griff ist 20,2 mm breit und 3,8 mm tief. Er steht 2,8 mm vor. Es gibt einen Anschlag, keine Rastung. Freiraum hinter der Platte mindestens 5 mm plus rückseitiges Spiel. Die Aufnahme auf der schmalen Kante gegebenenfalls mit Brim drucken.

| Profil | Annahme für Plattendicke | Klemmspalt bei 90° L / M / T |
|---|---:|---:|
| SKÅDIS lackiert | 5,2 mm | 6,91 / 6,81 / 6,71 mm |
| SKÅDIS unlackiert | 4,77 mm | 6,48 / 6,38 / 6,28 mm |
| BRÄNNBOLL | 0,9 mm | 3,3 / 3,2 / 3,1 mm |

Bei SKÅDIS nehmen zwei abgeschrägte Nocken das Spiel beim Drehen auf. Die Angabe „Rear clearance“ gilt vor dem Eingriff. Der effektive Klemmspalt entspricht der eingestellten Plattendicke plus 2 mm Sitz plus 0,6 × Rear clearance minus 0,41 mm abzüglich des zusätzlichen Nockenhubs (L 0,00 mm, M 0,10 mm, T 0,20 mm). Die drei Profile ergeben 0,29 / 0,39 / 0,49 mm geometrisches Übermaß. Die tatsächliche Klemmkraft muss am Druck geprüft werden. Bei Spiel in allen drei Stufen zuerst die Plattendicke messen. Alte Flat-T-Halter mit 2-mm-Sitz können bleiben.

Die Referenzclips für lackierte und unlackierte Platten haben zwischen den ebenen Anlageflächen 7,55 und 7,12 mm Abstand. Der zugehörige Sitz misst 2,40 mm. V3 Loose hat die Klemmmaße von V2 Tight. Der Sitz bleibt 2,00 mm dick. In früheren Projekten können die bisherigen Werte als Custom erscheinen. Die gewünschte V3-Stufe erneut unter Grid & fit wählen und exportieren. Der Wert 4,77 mm ist aus der Differenz von 0,43 mm abgeleitet und keine bestätigte IKEA-Plattendicke.

Die Plattenstärken lassen sich korrigieren. Die Einstellung ändert die Clipgeometrie. Das Projektmenü enthält separat **BRÄNNBOLL · side panel**. Die Entwurfsskizze mit 360 × 360 mm, 17 versetzten Reihen und SKÅDIS-Raster ist aus der [IKEA-Zeichnung](https://www.ikea.com/de/de/assembly_instructions/braennboll-regal-mit-rollen-weiss__AA-2426092-2-2.pdf) geschätzt. Erst die Position von Streben, nutzbaren Schlitzen und den Randabstand am Regal prüfen. Aussparungen wurden nicht modelliert. Die Annahmen folgen einem [Messbericht](https://www.reddit.com/r/3Dprinting/comments/1neln76) und der [Passreihe von OGvncnt](https://makerworld.com/en/models/2674413) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

Vorbild für den Griff ist [Twist Clip von samulski](https://makerworld.com/en/models/859600), basierend auf [LineArcLine](https://www.printables.com/model/256896-skadis-t-clip-system), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Die parametrische Neumodellierung verwendet einen achteckigen Schaft, angefaste Flügel, Gravur, eigene Aufnahme und veränderliche Passungen. Keine fremden Netze im Repository. Für die nichtkommerzielle Weitergabe gelten [Lizenz](LICENSE) und [Quellenangaben](CREDITS.md).

[RobVanBobberts Verbinder](https://makerworld.com/en/models/904229) nutzt zwei runde Einfassungen. Für Halter spart die offene Vertiefung Platz vor dem Werkzeug. **Export → Board connector** erzeugt eine eigene flache Ausrichthilfe mit zwei Clips. Den horizontalen Abstand zwischen den Schlitzmitten über die Fuge messen und eingeben. 40 mm gilt nur bei passenden Rändern und ohne Zwischenraum. Beide Platten müssen unabhängig befestigt sein.


FreeCAD prüfte die Drehung rechnerisch an beiden idealisierten Platten. Die Passproben und der 40-mm-Verbinder wurden ohne Stützen geslicet. Vorschau vor dem Drucken kontrollieren. Keine physische Prüfung von Griff, Halt oder Belastbarkeit.

## CAD Beta 7 · Compact Twist-Lock

Unter **Grid & fit** die eigene Plattendicke eintragen. **Export → Fit test** erzeugt eine Druckplatte mit einer gemeinsamen Aufnahme und drei Clips. Der Buchstabe ist 0,5 mm tief in die oben gedruckte Griffseite graviert. Die Prüfkörper sind für 0,4-mm-Düse und 0,2-mm-Schichten ausgelegt. Die seitlichen Werte bezeichnen das Spiel zwischen dem Hüllkreis des Schafts und dem Schlitz je Seite.

| Gravur | Profil | Je Seite | Hinter der Platte | Schaft-Hüllkreis bei 5 mm Schlitz |
|---|---|---|---|---|
| L | Loose | 0,40 mm | 0,60 mm | 4,20 mm |
| M | Mid | 0,30 mm | 0,40 mm | 4,40 mm |
| T | Tight | 0,20 mm | 0,20 mm | 4,60 mm |

Am selben Loch zuerst M testen. Bei Widerstand L, bei Spiel T testen. Nichts mit Kraft drehen. Prüfen, ob der kürzere Griff mit den Fingern erreichbar ist. Die Passung unter **Grid & fit** auswählen und mit **Apply** übernehmen. Abweichende manuelle Einstellungen ergeben **C** für Custom. Die Werte werden im Projekt gespeichert und beim regulären Export für alle Clips verwendet. Für unterschiedliche Drucker jeweils eine Projektkopie speichern. Die Vergleichsplatte enthält immer L, M und T. Der Slicer muss zum eigenen Gerät passen.

**Hook bars** im Projektmenü öffnet vier Achtfachleisten mit 20 mm Abstand und 158 mm Länge. Gerade, J-förmige und schräge Haken sind von 1 bis 8 einstellbar. Doppelhaken werden in Paaren gezählt. Der Abstand ist vom halben bis zum zweifachen Raster einstellbar. Bei breiten Armen vergrößert sich der Abstand automatisch. Ab 240 mm nutzbarer Bettbreite die Abmessungen vor dem Bambu-Export prüfen. Auch lange Leisten haben höchstens zwei Clips. Mehr Haken bedeuten keine höhere zulässige Last.


Einen Halter anklicken und unter **Properties** auf **2 locks · Mid ↗** klicken. Der Regler zeigt die Montagebewegung. Die Clipauflage sitzt 2,5 mm tief in einem lokal erhöhten Rand. Der Griff ragt 5 mm darüber hinaus. Die Rückwand hat oben R7-Ecken, unten 45°-Schrägen und an der Außenkante eine 0,45-mm-Fase. Eine 0,85 mm tiefe rückseitige Tasche zwischen ausreichend weit auseinanderliegenden Clipaufnahmen spart Material. Unter den Aufnahmen bleiben 3 mm stehen.

**Export → STEP** speichert den gewählten Halter als Volumenkörper. Das ZIP enthält zusätzlich Clip und Passprobe. In Workshop.FCStd sind Referenzbox, Plattenausschnitt und beide Clips als einzelne Volumenkörper gespeichert. Die Maße änderst du im Planner über die Projektdatei. Beim Regal gilt für sehr kleine benutzerdefinierte Raster eine Mindesthöhe von 34 mm.

## Modelle und Druck

- Box und Sortierschale bieten unabhängig von der Breite bis zu acht bzw. sechs gleichmäßig verteilte Trennwände. Vier Trennwände ergeben fünf Fächer.
- Regal, Stiftebecher, Zangenhalter, Schraubendreher- und Werkzeugleiste nutzen dieselben Clipöffnungen. Die Leistenbreite wird passend zu Anzahl, Bohrung und Stegbreite aufgerundet.
- 1 × entspricht dem jeweiligen 40-mm-Teilraster. Von der gesamten Breite und Höhe gehen jeweils 2 mm als Abstand zum Nachbarteil ab. 10 × ergeben 398 mm und benötigen ein größeres Druckbett. Die Höhe schließt die Befestigungszone ein. Tiefen, Bohrungen und Wandstärken sind in mm einstellbar.
- Die Wendefarben Dunkelblaugrau und Dunkelrot sind für die 36er und 76er Platte auswählbar. Alle Farben sind angenähert. Das Raster ist projektweit einheitlich.

**Zuerst die Passprobe drucken.** Die Plattenstärke messen und im Rasterdialog eintragen. Im Slicer das tatsächliche Druckermodell und Material wählen. Halter und Passprobe aufrecht lassen, die Clips flach. Die Projekte sind für 0,4-mm-Düse, 0,2-mm-Schichten und ausgeschaltete Stützen ausgelegt. Bei Haftungsproblemen der schmalen Passprobe einen Außenrand (Brim) hinzufügen. Die kleine Rückenplatte bündig anlegen. Den Clip mit senkrechtem Griff durch beide Langlöcher stecken, dann von Hand im Uhrzeigersinn um 90° bis zum Anschlag drehen. Bei Widerstand, Rissen oder zu viel Spiel abbrechen und die Passung korrigieren. Hinter der Lochplatte müssen je nach Profil mindestens 3,2 bis 3,6 mm frei sein.

**Prototyp ohne Rastung.** Weder Passung noch Traglast sind physisch geprüft. Der Clip kann sich zurückdrehen. Vor einem belasteten Einsatz sind eine Verdrehsicherung und mechanische Tests vorgesehen.

**Bambu-Projekt** enthält alle Teile einschließlich der passenden Clipanzahl. Referenz ist der X1 Carbon mit 0,4-mm-Düse und 256 × 256 mm mit je 8 mm Rand und ein PLA-Farbplatz. Den tatsächlichen Drucker und das Material vor dem Slicen wählen. Halter über 240 mm werden bei diesem Export abgewiesen. Der Einzelteil-Export und das ZIP bleiben verfügbar. Es gibt noch keine automatische Teilung. Das ZIP enthält eine Clipvorlage zum Vervielfältigen gemäß Stückliste.

## Designreferenzen

[RedWizard · Various Bins](https://makerworld.com/en/models/721693) und die [TClip-Kollektion](https://makerworld.com/en/collections/2758771) zeigen das Prinzip einer gemeinsamen Befestigung für verschiedene Behälter. Der [indexierte Eintrag](https://3dgo.app/models/makerworld/721693) nennt BY-NC-SA. [Space Saving SKADIS Boxes](https://makerworld.com/en/models/814804) unterscheidet laut [Modellbeschreibung](https://3dsearch.net/model/space-saving-skadis-boxes-mw814804) zwischen Holz und beschichteten Platten. Die Originalseiten waren über die Websuche nicht direkt abrufbar. Die Lizenz des zweiten Sets ist nicht verifiziert. Es wurden keine fremden Modelle oder Dateien übernommen.

Die Drehclips mit Griffmulden sind eine eigene Konstruktion. Keine garantierte Austauschbarkeit mit anderen T-Clips. Die oben offene Aufnahme hat rechts einen durchgehenden Anschlag. Schräge Unterseiten, die dachförmige Schlitzöffnung und eine Rampe in der rückseitigen Tasche vermeiden frei beginnende Schichten.

## Vergleich und technische Entscheidung

| Projekt | Was es abdeckt | Lizenzstand der verlinkten Quelle |
|---|---|---|
| [Mofane Pegboard](https://github.com/mofane-work/pegboard#license) | 3D-Planung mit Zubehör, Raster und Preisberechnung | MIT für eigenen Code, separate Hinweise zu IKEA-Inhalten |
| [SKADIS Air](https://github.com/AlonRR/skadis-air) | Druckbare Platten, Verbinder und Passproben im Browser | MPL-2.0 für Code einschließlich Formdefinitionen |
| [franpoli OpenSCADutil](https://github.com/franpoli/OpenSCADutil/blob/master/libraries/ikea_skadis_pegboard_accessories/ikea_skadis.scad) | Parametrisches Zubehör für OpenSCAD | GPL v3 laut Dateikopf |
| [Springcraft Skadis Generator](https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c) | Fusion-Erweiterung für Verbinder und Langlöcher | Kommerzielles Angebot, nur Maßvergleich |

Die 28 Formen und ihre Befestigungsprofile wurden für Pegboard Workshop eigenständig entwickelt. Aus den Vergleichsprojekten wurden keine Modelle, Quelltexte oder Produktbilder übernommen. Pegboard Workshop ist ein unabhängiges Werkzeug. IKEA und SKÅDIS dienen als Produktreferenzen.

[Replicad](https://github.com/sgenoud/replicad) erzeugt mit OpenCascade direkt im Browser CAD-Körper. Die Grundmodelle sind vorab berechnet. Geänderte Varianten werden lokal erzeugt. Die 3MF-Datei entsteht aus einem auf Zusammenhang, Volumen und gerichtete Kantenpaare geprüften Dreiecksnetz. Die Quelltexte der Beta 2 bleiben als ältere Referenz erhalten.

## Prüfung der Beta 5

72 Modellvarianten und 448 Stichproben bestanden die Geometrieprüfung. FreeCAD hat die STEP-Körper der 16 Standardhalter sowie Clip, Teststück und Referenzrückenplatte eingelesen. Für die neun neuen Halter, die Standardbox und die Passprobe wurden Einführen, Drehen in 5°-Schritten, der Anschlag bei versuchtem Weiterdrehen und die Überdeckung hinter der Platte digital geprüft. Das ist keine Festigkeitsprüfung.

Bambu Studio hat die Passprobe und alle vier Platten der Beispielwand ohne Stützbahnen geslicet. Der Slicer markiert einzelne Brückenbahnen und protokollierte zwei interne ZFiller-Meldungen bei der Passprobe sowie drei beim Set. Alle Platten meldeten Erfolg. Die gespeicherte Vergleichsdatei hatte dieselben 21 Teile, Platten und 38.334 Dreiecke. Es wurde kein Druck gestartet.

Das zusätzliche Bambu-Projekt „Tool collection“ mit 10 Haltern und 17 Clips wurde auf drei Platten ohne Stützbahnen geslicet. Der Slicer markierte Brücken und protokollierte sieben ZFiller-Meldungen. Die physische Passung, Belastbarkeit und Haltbarkeit sind offen.

## Beta 11 · Montage

Alle Halter haben glatte Flächen und an tragenden Übergängen zur Rückplatte eine verstärkende 1 × 1 mm Fase. Clipöffnungen und Funktionsflächen bleiben frei. Ältere Projekte öffnen ohne Dekormuster.

**Dimensions** zeigt Plattenabstände und das Lochraster. Für 36, 56 und 76 cm breite SKÅDIS-Platten mit 56 cm Höhe beträgt der Schraubenabstand der Schiene 200, 400 bzw. 600 mm. Neue Anordnungen starten mit 5 mm Fuge. Siehe [IKEA, Seiten 6–7](https://www.ikea.com/om/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf#page=6). Die mittige Schienenposition ist eine Annahme. Vor dem Bohren Höhe und seitlichen Abstand der Lochmitten am montierten Beschlag messen, je Platte eintragen und am Original kontrollieren. Die Planansicht ist keine maßstäbliche Bohrschablone.
