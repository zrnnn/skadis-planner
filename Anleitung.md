# Pegboard Workshop für IKEA SKÅDIS

[Planer öffnen](https://zrnnn.github.io/skadis-planner/) · [Bibliothek](Bibliothek.md) · [Lokale Version bauen](PAGES.md)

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

Unter dem Projektnamen gibt es **Workshop essentials** mit zehn Werkzeughaltern, **Drawer cabinet** mit sechs Schubladen und **Complete library** mit allen 41 Modellen. Ein Klick auf einen Bibliothekseintrag sucht nach Platz mit Entnahmeweg. Beim Ziehen kannst du enger planen.

**Tool clearance** reserviert Platz über, unter und neben dem Halter. **Back of tool** ist der Abstand zwischen der Platte und der Rückseite des Werkzeugs. **Tool depth** beschreibt seine Tiefe. **Lift to remove** ist der zusätzliche Hub zum Herausnehmen. Das Symbol neben dem Lineal unten zeigt alle Bereiche. Gestrichelte Linien markieren den Hub. Rot weist auf mögliche Überschneidungen hin. Das sind Hüllkörper mit geschätzten Startwerten. Nachbargriffe im selben Halter, Handfreiheit, Kabel und die tatsächliche Werkzeugform separat prüfen.

**Extra reach** versetzt bei passenden Haltern die Aufnahme nach vorn. Ein größerer Abstand erhöht den Hebel am Clip. Probiere zunächst einen Halter und kontrolliere das Spiel. Verwende ungetestete Halter nicht für schwere, heiße oder scharfkantige Gegenstände.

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
| Befestigung der Platte | 4 gesperrte Positionen | Äußerste Positionen der ersten und letzten Reihe gemäß visueller Ableitung aus Produktfotos und [IKEA-Montageanleitung AA-1891323-4](https://www.ikea.com/us/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf). Im Rasterdialog abschaltbar. |

Die Ränder geben das Mindestmaß bis zur Lochmitte an. Bei 20 mm und dem voreingestellten Langloch bleiben rechnerisch mindestens 17,5 mm bis zur seitlichen Schlitzkante und 12,5 mm bis zur oberen oder unteren Rundung. Bei Sondergrößen enden Reihen am letzten zulässigen Rasterpunkt. Die Frontansicht stellt die Halter maßstäblich ohne seitlichen oder vertikalen Blickwinkel dar. Der Plan enthält die maßgebenden Koordinaten.

## Drucken, Fortschritt und Gravur

- **Plan** öffnet die Wandübersicht und die Abhakliste für jeden Halter und jeden zugehörigen Clip. **Print / PDF** nutzt den Druckdialog des Browsers. Häkchen werden im Projekt und im lokalen Browser gespeichert. Beim Ändern der Geometrie werden die betroffenen Häkchen zurückgesetzt. **Export → Build & print plan** lädt eine unabhängige HTML-Kopie mit eigenem lokalem Fortschritt. Die Kopie synchronisiert sich nicht mit dem Projekt. Lokale Dateispeicherung hängt von den Browsereinstellungen ab.
- **Wall** bietet sechs helle Wandfarben mit Putzstruktur. Das Logo oben links führt zu [ZRNNN auf MakerWorld](https://makerworld.com/en/@zrnnn).
- Der Druckername oben öffnet zehn Bambu-Presets für 0,4-mm-Düsen. **Export** zeigt zu große Bauteile an und sperrt dann den gemeinsamen 3MF-Druckauftrag. Einzelgeometrien und STEP-Dateien bleiben verfügbar. Die Prüfung umfasst 90°-Drehung, Höhe, 4 mm Abstand zum Bettrand und hinterlegte Sperrflächen. Bei H2D wird für das erste Werkzeug vorsichtig mit 325 mm Breite und 320 mm Höhe gerechnet. Brim, Material und maschinenspezifische Einschränkungen vor dem Druck im Slicer kontrollieren.
- **Clip plates** liefert ausschließlich die benötigten Clips. Ihre Platten sind gegen automatisches Umsortieren gesperrt. Die 3MF-Projekte setzen vier Wandlinien und 30 % Gyroid. Für die Halter gelten drei Wandlinien und 15 % Gyroid. Die Materialvorwahl ist PLA. Bei PETG das tatsächliche Filament im Slicer wählen. Einzelne Geometrie-3MFs und STEP übertragen keine Druckeinstellungen.
- Die einstellbaren Wandstärken von Box, Schale, Becher und Regal folgen einem 0,4-mm-Raster. Box und Becher beginnen bei 1,2 mm, Standard 2,4 mm. Trennwände sind bis zu 1,6 mm dick. Beim Öffnen alter Dateien werden Zwischenwerte auf unterstützte Stärken gerundet. Die tatsächlich erzeugten Bahnen können je nach Kontur, Schichthöhe und Slicer abweichen. Funktionsmaße von Clip und Aufnahme bleiben erhalten.
- Die Gravur liegt 0,4 mm tief in der Rückseite. Halter, Verbinder und Testaufnahme tragen den vereinfachten Schriftzug. Der Clip trägt ein Z auf der Innenseite des Griffs. Die sichtbare L/M/T-Prägung kennzeichnet weiterhin die Passung. Lesbarkeit, Belastbarkeit und Passung sind nicht physisch getestet.

## Flat T Cam V5 und BRÄNNBOLL

**Grid & fit → Flat T** ist bei neuen Projekten aktiv. Bestehende Projekte ohne diese Einstellung behalten Compact V3. Für einen Wechsel Halter und Clips passend zueinander drucken. Das Profil gilt für das ganze Projekt. Bei verschiedenen Plattenstärken getrennte Projekte anlegen.

**Export → Fit test** erzeugt die gemeinsame Aufnahme und drei gravierte Clips. M zuerst probieren. Bei Widerstand L, bei Spiel T testen. Senkrecht einsetzen und ohne Gewalt um 90° im Uhrzeigersinn drehen. Der abgerundete SKÅDIS-Griff ist 20,2 mm breit und 5 mm tief und in der Mitte 7,2 mm hoch. Er steht 4 mm vor. Bei 5 mm Schlitzbreite beträgt der Schaftdurchmesser über die Ecken 4,70 mm. Die erhöhte Mitte verhindert das Durchrutschen durch die 5,5 mm breite Öffnung. Es gibt einen Anschlag, keine Rastung. Freiraum hinter der Platte mindestens 5 mm plus rückseitiges Spiel. Die Aufnahme auf der schmalen Kante gegebenenfalls mit Brim drucken.

| Profil | Annahme für Plattendicke | Klemmspalt bei 90° L / M / T |
|---|---:|---:|
| SKÅDIS lackiert | 5,2 mm | 6,61 / 6,51 / 6,41 mm |
| SKÅDIS unlackiert | 4,77 mm | 6,18 / 6,08 / 5,98 mm |
| BRÄNNBOLL | 0,9 mm | 3,3 / 3,2 / 3,1 mm |

Bei SKÅDIS nehmen zwei abgeschrägte Nocken das Spiel beim Drehen auf. Die Angabe „Rear clearance“ gilt vor dem Eingriff. Der effektive Klemmspalt entspricht der eingestellten Plattendicke plus 2 mm Sitz plus 0,6 × Rear clearance minus 0,71 mm abzüglich des zusätzlichen Nockenhubs (L 0,00 mm, M 0,10 mm, T 0,20 mm). Die drei Profile ergeben 0,59 / 0,69 / 0,79 mm geometrisches Übermaß. Die tatsächliche Klemmkraft muss am Druck geprüft werden. Bei Spiel in allen drei Stufen zuerst die Plattendicke messen. Alte Flat-T-Halter mit 2-mm-Sitz können bleiben.

Die Referenzclips für lackierte und unlackierte Platten haben zwischen den ebenen Anlageflächen 7,55 und 7,12 mm Abstand. Der zugehörige Sitz misst 2,40 mm. V5 Loose hat den Klemmspalt von V4 Mid. Bei einem Wechsel zuerst V5 Loose testen. Der Schlitz (6,4 × 1,4 mm, 2 mm tief) ist für eine kleine flache Klinge vorgesehen. Nur vorsichtig von Hand drehen. Der Sitz bleibt 2,00 mm dick. In früheren Projekten können die bisherigen Werte als Custom erscheinen. Die gewünschte V5-Stufe erneut unter Grid & fit wählen und exportieren. Der Wert 4,77 mm ist aus der Differenz von 0,43 mm abgeleitet und keine bestätigte IKEA-Plattendicke.

Die Plattenstärken lassen sich korrigieren. Die Einstellung ändert die Clipgeometrie. Das Projektmenü enthält separat **BRÄNNBOLL · side panel**. Die Entwurfsskizze mit 360 × 360 mm, 17 versetzten Reihen und SKÅDIS-Raster ist aus der [IKEA-Zeichnung](https://www.ikea.com/de/de/assembly_instructions/braennboll-regal-mit-rollen-weiss__AA-2426092-2-2.pdf) geschätzt. Erst die Position von Streben, nutzbaren Schlitzen und den Randabstand am Regal prüfen. Aussparungen wurden nicht modelliert. Die Annahmen folgen einem [Messbericht](https://www.reddit.com/r/3Dprinting/comments/1neln76) und der [Passreihe von OGvncnt](https://makerworld.com/en/models/2674413) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

Vorbild für den Griff ist [Twist Clip von samulski](https://makerworld.com/en/models/859600), basierend auf [LineArcLine](https://www.printables.com/model/256896-skadis-t-clip-system), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Die parametrische Neumodellierung verwendet einen achteckigen Schaft, angefaste Flügel, Gravur, eigene Aufnahme und veränderliche Passungen. Keine fremden Netze im Repository. Für die nichtkommerzielle Weitergabe gelten [Lizenz](LICENSE) und [Quellenangaben](CREDITS.md).

[RobVanBobberts Verbinder](https://makerworld.com/en/models/904229) nutzt zwei runde Einfassungen. Für Halter spart die offene Vertiefung Platz vor dem Werkzeug. **Export → Board connector** erzeugt eine eigene flache Ausrichthilfe mit zwei Clips. Den horizontalen Abstand zwischen den Schlitzmitten über die Fuge messen und eingeben. 40 mm gilt nur bei passenden Rändern und ohne Zwischenraum. Beide Platten müssen unabhängig befestigt sein.


## Verbinder und Montage

Das Kettensymbol neben **Wall** platziert bis zu zwei Verbinder pro Fuge. Der Planer sucht waagerecht oder senkrecht fluchtende Lochmitten mit 30 bis 160 mm Abstand. Bei Platzmangel können Verbinder entfallen. Nach Änderungen im Plan die Anzahl und die Positionen kontrollieren. Die Lochabstände vor dem Druck messen. Verbinder flach auf dem Rücken drucken. Sie dienen der Ausrichtung. Jede Platte braucht ihre eigene Wandbefestigung.

Alle Halter haben glatte Flächen und an tragenden Übergängen zur Rückplatte eine verstärkende 1 × 1 mm Fase. Clipöffnungen und Funktionsflächen bleiben frei. Ältere Projekte öffnen ohne Dekormuster.

**Dimensions** zeigt Plattenabstände und das Lochraster. Für 36, 56 und 76 cm breite SKÅDIS-Platten mit 56 cm Höhe beträgt der Schraubenabstand der Schiene 200, 400 bzw. 600 mm. Neue Anordnungen starten mit 5 mm Fuge. Siehe [IKEA, Seiten 6–7](https://www.ikea.com/om/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf#page=6). Die mittige Schienenposition ist eine Annahme. Vor dem Bohren Höhe und seitlichen Abstand der Lochmitten am montierten Beschlag messen, je Platte eintragen und am Original kontrollieren. Die Planansicht ist keine maßstäbliche Bohrschablone.

## Modelle und Druck

- Box und Sortierschale bieten unabhängig von der Breite bis zu acht bzw. sechs gleichmäßig verteilte Trennwände. Vier Trennwände ergeben fünf Fächer.
- Regal, Stiftebecher, Zangenhalter, Schraubendreher- und Werkzeugleiste nutzen dieselben Clipöffnungen. Die Leistenbreite wird passend zu Anzahl, Bohrung und Stegbreite aufgerundet.
- 1 × entspricht dem jeweiligen 40-mm-Teilraster. Von der gesamten Breite und Höhe gehen jeweils 2 mm als Abstand zum Nachbarteil ab. 10 × ergeben 398 mm und benötigen ein größeres Druckbett. Die Höhe schließt die Befestigungszone ein. Tiefen, Bohrungen und Wandstärken sind in mm einstellbar.
- Die Wendefarben Dunkelblaugrau und Dunkelrot sind für die 36er und 76er Platte auswählbar. Alle Farben sind angenähert. Das Raster ist projektweit einheitlich.


Das Bambu-Projekt enthält die Teile und die erforderlichen Clips. Drucker und Material im Slicer prüfen. Das Beispiel enthält PLA-Einstellungen für den X1 Carbon mit 0,4-mm-Düse und 0,2-mm-Schichten. Die drei Clip-Passungen zuerst im endgültigen Material testen. Die Halter haben keine geprüfte Traglast.

## Designreferenzen

[RedWizard · Various Bins](https://makerworld.com/en/models/721693) und die [TClip-Kollektion](https://makerworld.com/en/collections/2758771) zeigen das Prinzip einer gemeinsamen Befestigung für verschiedene Behälter. Der [indexierte Eintrag](https://3dgo.app/models/makerworld/721693) nennt BY-NC-SA. [Space Saving SKADIS Boxes](https://makerworld.com/en/models/814804) unterscheidet laut [Modellbeschreibung](https://3dsearch.net/model/space-saving-skadis-boxes-mw814804) zwischen Holz und beschichteten Platten. Die Originalseiten waren über die Websuche nicht direkt abrufbar. Die Lizenz des zweiten Sets ist nicht verifiziert. Aus diesen beiden Sets wurden keine Dateien übernommen.

Der Flat-T-Griff ist eine parametrische Adaption. Siehe [Quellen und Lizenzen](CREDITS.md). Die Austauschbarkeit mit anderen T-Clips ist nicht garantiert.
