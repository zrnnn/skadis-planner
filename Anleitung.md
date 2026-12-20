# SKÅDIS Planner · Testversion

Stand 20. Dezember 2026 · Lokale Anwendung für den deutschen Markt

## Start und Arbeitsablauf

1. **index.html** mit einem aktuellen Desktop-Browser öffnen. Die Datei enthält Oberfläche, Schriften, OpenSCAD und den 3MF-Export. Sie funktioniert offline. Die Beispielwand erscheint beim ersten Start.
2. Über den **Projektnamen** oben links eine leere Wand anlegen, umbenennen oder das Beispiel zurückholen. **Save** schreibt eine JSON-Datei. **Open** stellt diese wieder her. Der Browser versucht zusätzlich, den letzten Stand lokal zu behalten. Für eine dauerhafte Kopie die Datei speichern.
3. **+ Board → Arrange boards** bietet unter anderem 3 × 1 und 2 × 2. Die Eingaben bezeichnen Spalten × Reihen. Fehlende Platten übernehmen das gewählte Format. Benutzerdefinierte Platten sind von 100 bis 2.000 mm je Seite möglich. Die Obergrenzen pro Projekt sind 16 Platten und 160 Halter.
4. Eine Platte in der Frontansicht am freien Bereich ziehen. Alt löst die Kantenausrichtung. Für genaue Positionen die Platte anklicken und X/Y eingeben. Platten dürfen sich berühren. Bei einer Größenänderung mit zu wenig Platz zuerst die Nachbarplatte verschieben.
5. Halter aus der Bibliothek auf eine Platte ziehen oder anklicken. Die Vorschau rastet an verfügbaren Löchern ein. Eine rote Markierung zeigt einen ungültigen Platz. Halter lassen sich auf andere Platten ziehen, duplizieren, löschen und über das Symbol neben dem Namen in einen anderen Typ umwandeln.
6. Im Eigenschaftenfenster den Halter durch Ziehen drehen. Mit Schiebern oder Zahlenfeldern Maße ändern. Über **Board … · Spacing …** die linke Lochmitte in Millimetern einstellen oder die Zielplatte wechseln. Die Maße geben Breite × Tiefe × Höhe ohne Clips an.
7. **Grid & fit** vor dem Druck anhand der eigenen Wand prüfen. Das Raster gilt gemeinsam für alle Platten. Eine Änderung kann Halter versetzen. Anschließend den Plan kontrollieren.
8. **Export** liefert das Bambu-Projekt, die Passprobe, eine einzelne 3MF-Datei, den druckbaren HTML-Wandplan oder das komplette ZIP. Für PDF den Wandplan im Browser öffnen und im Druckdialog „Als PDF speichern“ wählen. Im Paket entspricht jede Nummer im Wandplan einer 3MF- und einer eigenständig ausführbaren SCAD-Datei.

**Tastatur und Maus** · Mausrad zoomt am Zeiger. Leer- oder mittlere Maustaste mit Ziehen verschiebt die Ansicht. F passt die Wand ein. H und V schalten zwischen Verschieben und Auswählen um. Pfeiltasten bewegen Halter innerhalb des Teilrasters oder Platten um 1 mm, mit Umschalt um 10 mm. Entf löscht. Strg/Cmd + S, O, D und Z speichern, laden, duplizieren und widerrufen. Strg/Cmd + Umschalt + Z wiederholt.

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
| Clippassung | 0,30 seitlich je Seite, 0,40 hinten | Eigene Startwerte für den Probedruck. Daraus folgen 4,4 Hüllkreisdurchmesser am Schaft, 9,2 Durchlass inklusive Halterrücken und 8,6 Gesamttiefe hinter der Plattenvorderseite. |
| Befestigung der Platte | 4 gesperrte Positionen | Äußerste Positionen der ersten und letzten Reihe gemäß visueller Ableitung aus Produktfotos und [IKEA-Montageanleitung AA-1891323-4](https://www.ikea.com/us/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf). Im Rasterdialog abschaltbar. |

Die Ränder geben das Mindestmaß bis zur Lochmitte an. Bei 20 mm und dem voreingestellten Langloch bleiben rechnerisch mindestens 17,5 mm bis zur seitlichen Schlitzkante und 12,5 mm bis zur oberen oder unteren Rundung. Bei Sondergrößen enden Reihen am letzten zulässigen Rasterpunkt. Die Frontansicht stellt die Halter maßstäblich ohne seitlichen oder vertikalen Blickwinkel dar. Der Plan enthält die maßgebenden Koordinaten.

## Modelle und Druck

- Box und Sortierschale bieten unabhängig von der Breite bis zu acht bzw. sechs gleichmäßig verteilte Trennwände. Vier Trennwände ergeben fünf Fächer.
- Regal, Stiftebecher, Zangenhalter, Schraubendreher- und Werkzeugleiste nutzen dieselben Clipöffnungen. Die Leistenbreite wird passend zu Anzahl, Bohrung und Stegbreite aufgerundet.
- 1 × entspricht dem jeweiligen 40-mm-Teilraster. Von der gesamten Breite und Höhe gehen jeweils 2 mm als Abstand zum Nachbarteil ab. 10 × ergeben 398 mm und benötigen ein größeres Druckbett. Die Höhe schließt die Befestigungszone ein. Tiefen, Bohrungen und Wandstärken sind in mm einstellbar.
- Die Wendefarben Dunkelblaugrau und Dunkelrot sind für die 36er und 76er Platte auswählbar. Alle Farben sind angenähert. Das Raster ist projektweit einheitlich.

**Zuerst die Passprobe drucken.** Die Plattenstärke messen und im Rasterdialog eintragen. Im Slicer das tatsächliche Druckermodell, PLA oder PETG und die Stützen kontrollieren. Die kleine Rückenplatte bündig anlegen. Den Clip mit senkrechtem Griff durch beide Langlöcher stecken, dann von Hand im Uhrzeigersinn um 90° bis an die zwei Anschläge drehen. Bei Widerstand, Rissen oder zu viel Spiel abbrechen und die Passung korrigieren. Hinter der Lochplatte müssen bei Standardmaßen mindestens 3,4 mm frei sein.

**Prototyp ohne Rastung.** Weder Passung noch Traglast sind physisch geprüft. Der Clip kann sich zurückdrehen. Vor einem belasteten Einsatz sind eine Verdrehsicherung und mechanische Tests vorgesehen.

**Bambu-Projekt** enthält alle Teile einschließlich der passenden Clipanzahl. Referenz ist der X1 Carbon mit 0,4-mm-Düse und 256 × 256 mm mit je 8 mm Rand und ein PLA-Farbplatz. Den tatsächlichen Drucker und das Material vor dem Slicen wählen. Halter über 240 mm werden bei diesem Export abgewiesen. Der Einzelteil-Export und das ZIP bleiben verfügbar. Es gibt noch keine automatische Teilung. Das ZIP enthält eine Clipvorlage zum Vervielfältigen gemäß Stückliste.

## Designreferenzen

[RedWizard · Various Bins](https://makerworld.com/en/models/721693) und die [TClip-Kollektion](https://makerworld.com/en/collections/2758771) zeigen das Prinzip einer gemeinsamen Befestigung für verschiedene Behälter. Der [indexierte Eintrag](https://3dgo.app/models/makerworld/721693) nennt BY-NC-SA. [Space Saving SKADIS Boxes](https://makerworld.com/en/models/814804) unterscheidet laut [Modellbeschreibung](https://3dsearch.net/model/space-saving-skadis-boxes-mw814804) zwischen Holz und beschichteten Platten. Die Originalseiten waren über die Websuche nicht direkt abrufbar. Die Lizenz des zweiten Sets ist nicht verifiziert. Es wurden keine fremden Modelle oder Dateien übernommen.

Die Drehclips mit Griffmulden und zwei Anschlägen sind eine eigene Konstruktion. Keine garantierte Austauschbarkeit mit anderen T-Clips. Die Anschläge begrenzen die Drehung im Uhrzeigersinn, bieten aber keine Sicherung gegen Zurückdrehen. Bei der Passprobe die Supports insbesondere an den beiden kleinen Anschlägen und am oberen Schlitzbogen kontrollieren.

## Vergleich und technische Entscheidung

| Projekt | Was es abdeckt | Lizenzstand der verlinkten Quelle |
|---|---|---|
| [Mofane Pegboard](https://github.com/mofane-work/pegboard#license) | 3D-Planung mit Zubehör, Raster und Preisberechnung | MIT für eigenen Code, separate Hinweise zu IKEA-Inhalten |
| [SKADIS Air](https://github.com/AlonRR/skadis-air) | Druckbare Platten, Verbinder und Passproben im Browser | MPL-2.0 für Code einschließlich Formdefinitionen |
| [franpoli OpenSCADutil](https://github.com/franpoli/OpenSCADutil/blob/master/libraries/ikea_skadis_pegboard_accessories/ikea_skadis.scad) | Parametrisches Zubehör für OpenSCAD | GPL v3 laut Dateikopf |
| [Springcraft Skadis Generator](https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c) | Fusion-Erweiterung für Verbinder und Langlöcher | Kommerzielles Angebot, nur Maßvergleich |

Die sieben Formen und ihre Befestigungsprofile wurden für SKÅDIS Planner eigenständig entwickelt. Aus den Vergleichsprojekten wurden keine Modelle, Quelltexte oder Produktbilder übernommen. SKÅDIS Planner ist ein unabhängiges Werkzeug. IKEA und SKÅDIS dienen als Produktreferenzen.

[OpenSCAD](https://openscad.org/about.html) wird über [openscad-wasm-prebuilt 1.2.0](https://github.com/lorenzowritescode/openscad-wasm) lokal in einem Browser-Worker ausgeführt. Die Wahl ermöglicht einen gemeinsamen, parametrisierbaren Geometriekern für 3D-Vorschau, exportierbare SCAD-Quellen und Druckmodelle. Die Grundmodelle sind vorab mit derselben Kette berechnet. Bei geänderten Maßen erzeugt der Worker die Geometrie neu. OpenSCAD rendert mit Manifold in ein indiziertes OFF-Netz. Der Export prüft Volumen, Zusammenhang, Dreiecke und gerichtete Kantenpaare. Erst dann verpackt er das Modell mit Build-Eintrag, Beziehungen und Inhaltstypen gemäß [3MF Core](https://3mf.io/spec/).

Das Quellpaket enthält die Lizenztexte und die Hinweise zu den eingebundenen Komponenten. Keine Veröffentlichung oder Freigabe zur Weiterverteilung ist erfolgt. Vor einer öffentlichen Bereitstellung sind unter anderem die Pflichten für den mitgelieferten OpenSCAD-Build und den zugehörigen vollständigen Quelltext zu klären.

## Durchgeführte Prüfungen

Chromium prüfte Drag-and-drop, ungültige Positionen, Undo, Wandlayouts, Projektdateien und Exporte. 36 Geometrievarianten und 196 Stichproben bestanden. lib3mf und Trimesh prüften 55 Einzeldateien. Bambu Studio slicte die Passprobe und die Beispielwand mit sieben Haltern und 14 Clips auf vier Platten ohne Neuanordnung. Der Webexport und die in Bambu Studio 02.09.02.65 erneut gespeicherte Datei enthalten jeweils 21 benannte Teile mit 29.030 Dreiecken auf vier Platten. Geprüft wurde der Kommandozeilenimport. Für das Grafikfenster war die lokale OpenGL-Version ungeeignet. Der Slicer meldete beim Set interne ZFiller-Diagnosen. Die Vorschau vor dem Druck prüfen.

## Nächste Schritte

1. Clip in PLA und PETG an echten Platten vermessen, Rastung entwickeln und Belastung prüfen.
2. Druckbettprofile und teilbare breite Boxen ergänzen. Danach Wandoberflächen und Farbvarianten verfeinern.
3. Lizenz- und Quelltextpflichten klären. GitHub Pages erst nach Freigabe aktivieren.
