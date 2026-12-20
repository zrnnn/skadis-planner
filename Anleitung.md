# Rasterwerk · SKÅDIS-Planer

Stand 20. Dezember 2026 · Lokale Anwendung für den deutschen Markt

## Start und Arbeitsablauf

1. **Rasterwerk.html** mit einem aktuellen Desktop-Browser öffnen. Die Datei enthält Oberfläche, Schriften, OpenSCAD und den 3MF-Export. Sie funktioniert offline. Die Beispielwand erscheint beim ersten Start.
2. Über den **Projektnamen** oben links eine leere Wand anlegen, umbenennen oder das Beispiel zurückholen. **Speichern** schreibt eine JSON-Datei. **Laden** stellt diese wieder her. Der Browser versucht zusätzlich, den letzten Stand lokal zu behalten. Für eine dauerhafte Kopie die Datei speichern.
3. **+ Platte → Wand anordnen** bietet unter anderem 3 × 1 und 2 × 2. Die Eingaben bezeichnen Spalten × Reihen. Fehlende Platten übernehmen das gewählte Format. Benutzerdefinierte Platten sind von 100 bis 2.000 mm je Seite möglich. Die Obergrenzen pro Projekt sind 16 Platten und 160 Halter.
4. Eine Platte in der Frontansicht am freien Bereich ziehen. Alt löst die Kantenausrichtung. Für genaue Positionen die Platte anklicken und X/Y eingeben. Platten dürfen sich berühren. Bei einer Größenänderung mit zu wenig Platz zuerst die Nachbarplatte verschieben.
5. Halter aus der Bibliothek auf eine Platte ziehen oder anklicken. Die Vorschau rastet an verfügbaren Löchern ein. Eine rote Markierung zeigt einen ungültigen Platz. Halter lassen sich auf andere Platten ziehen, duplizieren, löschen und über das Symbol neben dem Namen in einen anderen Typ umwandeln.
6. Im Eigenschaftenfenster den Halter durch Ziehen drehen. Mit Schiebern oder Zahlenfeldern Maße ändern. Über **Platte … · Abstand …** die linke Lochmitte in Millimetern einstellen oder die Zielplatte wechseln. Die Maße geben Breite × Tiefe × Höhe ohne Haken hinter der Platte an.
7. **Raster & Passung** vor dem Druck anhand der eigenen Wand prüfen. Das Raster gilt gemeinsam für alle Platten. Eine Änderung kann Halter versetzen. Anschließend den Plan kontrollieren.
8. **Exportieren** liefert die Passprobe, eine einzelne 3MF-Datei, den druckbaren HTML-Wandplan oder das komplette ZIP. Für PDF den Wandplan im Browser öffnen und im Druckdialog „Als PDF speichern“ wählen. Im Paket entspricht jede Nummer im Wandplan einer 3MF- und einer eigenständig ausführbaren SCAD-Datei.

**Tastatur und Maus** · Mausrad zoomt am Zeiger. Leer- oder mittlere Maustaste mit Ziehen verschiebt die Ansicht. F passt die Wand ein. H und V schalten zwischen Verschieben und Auswählen um. Pfeiltasten bewegen Halter innerhalb des Teilrasters oder Platten um 1 mm, mit Umschalt um 10 mm. Entf löscht. Strg/Cmd + S, O, D und Z speichern, laden, duplizieren und widerrufen. Strg/Cmd + Umschalt + Z wiederholt.

## Welche Maße sind gesichert?

IKEA Deutschland nennt für die weißen Wandplatten folgende Außenmaße. Die letzten beiden Spalten sind aus dem Modell berechnet. Andere Farben ändern im Planer nur die Darstellung.

| Original mit Quelle | Artikel | kurze / lange Reihe | Lochpositionen gesamt / nach Sperrung |
|---|---|---:|---:|
| [36 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-50320805/) | 503.208.05 | 8 / 9 | 229 / 225 |
| [56 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-00320803/) | 003.208.03 | 13 / 14 | 364 / 360 |
| [76 × 56 cm](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-10321618/) | 103.216.18 | 18 / 19 | 499 / 495 |

**Alle folgenden Maße sind unbestätigte Modellwerte.** In den geprüften IKEA-Unterlagen fand sich keine tolerierte Fertigungszeichnung für Schlitze oder Zubehör. Die Daten lassen sich unter „Raster & Passung“ ändern. Die folgenden Werte sind in Millimetern angegeben.

| Merkmal | Vorgabe | Herkunft und Bedeutung |
|---|---:|---|
| Schlitz | 5 × 15 | Vertikales Langloch, zwei Halbkreise mit Radius 2,5. [VERTEX, Messwerte und Zeichnungen](https://vertex.mintmotive.com.au/learn/skadis) und [Springcraft, Autodesk Marketplace](https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c) |
| Abstand gleicher Reihen oder Spalten | 40 × 40 | Lochmitte zu Lochmitte je Teilraster, gleiche Quellen |
| Versatz | 20 × 20 | Zwei versetzte Raster gemäß [VERTEX](https://vertex.mintmotive.com.au/learn/skadis) |
| Mindestrand bis Lochmitte | je 20 | Aus den drei oben verlinkten IKEA-Produktfotos geschätzt. Auf den Frontansichten stimmt der Kontrast der Lochreihen mit der kürzeren ersten Reihe überein. Fotos erlauben keine exakte Messung. |
| Erste Reihe | X = 40, Y = 20 | Dann X in 40er-Schritten. Zweite Reihe X = 20, Y = 40. Beide wiederholen sich alle 40 mm nach unten. Bei Standardhöhe ergeben sich 14 kurze und 13 lange Reihen. |
| Plattenstärke | 5,2 | [VERTEX](https://vertex.mintmotive.com.au/learn/skadis) nennt ca. 5,2 für lackierte und 4,8 für holzfarbene Platten. Beschichtung und Material prüfen. |
| Hakenpassung | 0,30 seitlich je Seite, 0,40 hinten | Eigene Startwerte für den Probedruck. Daraus folgen 4,4 Stegbreite, 5,6 Durchlass und 8,6 Gesamttiefe hinter der Plattenvorderseite. |
| Befestigung der Platte | 4 gesperrte Positionen | Äußerste Positionen der ersten und letzten Reihe gemäß visueller Ableitung aus Produktfotos und [IKEA-Montageanleitung AA-1891323-4](https://www.ikea.com/us/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf). Im Rasterdialog abschaltbar. |

Die Ränder geben das Mindestmaß bis zur Lochmitte an. Bei 20 mm und dem voreingestellten Langloch bleiben rechnerisch mindestens 17,5 mm bis zur seitlichen Schlitzkante und 12,5 mm bis zur oberen oder unteren Rundung. Bei Sondergrößen enden Reihen am letzten zulässigen Rasterpunkt. Die Frontansicht stellt die Halter leicht von oben dar. Der Plan enthält die maßgebenden Koordinaten.

## Modelle und Druck

| Halter | Veränderliche Werte |
|---|---|
| Box | Breite, Tiefe, Höhe, Wandstärke, 1–5 Fächer |
| Ablage | Breite, Tiefe, Rückenhöhe, Randhöhe, Stärke |
| Stiftebecher | Durchmesser, Höhe, Wandstärke |
| Werkzeugleiste | 2–8 Durchgangsbohrungen, Durchmesser, Stegbreite, Rückenhöhe, Stärke |
| Haken | Ausladung, Rückenhöhe, Armbreite, Höhe der vorderen Nase |

Die Modelle haben integrierte rückseitige Einhängehaken. Der Planer wählt je nach Breite einen oder zwei Haken. Zwei Haken sitzen im ganzzahligen Vielfachen des horizontalen Rasters. Die Simulation prüft beide Lochmitten, Plattengrenzen, Schraubbereiche und rechteckige Grundflächen mit 2 mm seitlichem und 7 mm vertikalem Abstand zwischen Haltern. Haken und Halter sind jeweils ein zusammenhängender Körper. Bei schmalen Haltern mit nur einem Haken ist seitliches Verdrehen möglich.

**Zuerst die kleine Passprobe drucken.** Sie nutzt die gleichen Maße wie die Halter. Die tatsächliche Platte, ihre Stärke und den freien Raum dahinter messen. Die Haken gerade einführen und etwa 6 mm absenken. Falls die Probe klemmt, Spiel schrittweise erhöhen und erneut testen. Die Lage der Montageschiene, Wandabstände, mögliche Kollisionen mit Werkzeugen und der Raum zum Einhängen müssen vor Ort geprüft werden. Der Belegungsplan ist keine Bohrschablone. Für die Verankerung die [Anleitung von IKEA](https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-10321618/) beachten.

Die 3MF-Dateien enthalten ein Dreiecksnetz je Teil in Millimetern. Druckerprofil, Material, Stützen und Filamentfarben werden im Slicer gewählt. Ausgangslage ist aufrecht mit der Unterseite auf Z = 0. Die nach unten greifenden Haken benötigen in dieser Lage Stützen. Im Slicer prüfen, ob diese erreichbar und entfernbar sind. Für den einzelnen Haken auch eine seitliche Orientierung prüfen. Schichtverlauf und Material beeinflussen die Festigkeit. Die Farben im Plan ordnen die Teile zu.

**Keine physische Passungs- oder Lastprüfung.** Das Werkzeug berechnet weder Traglast noch Verankerung. Kein Druckauftrag wurde gesendet. Platten selbst, Schrauben und die Wandmontage sind kein Bestandteil der 3MF-Geometrie.

## Vergleich und technische Entscheidung

| Projekt | Was es abdeckt | Lizenzstand der verlinkten Quelle |
|---|---|---|
| [Mofane Pegboard](https://github.com/mofane-work/pegboard#license) | 3D-Planung mit Zubehör, Raster und Preisberechnung | MIT für eigenen Code, separate Hinweise zu IKEA-Inhalten |
| [SKADIS Air](https://github.com/AlonRR/skadis-air) | Druckbare Platten, Verbinder und Passproben im Browser | MPL-2.0 für Code einschließlich Formdefinitionen |
| [franpoli OpenSCADutil](https://github.com/franpoli/OpenSCADutil/blob/master/libraries/ikea_skadis_pegboard_accessories/ikea_skadis.scad) | Parametrisches Zubehör für OpenSCAD | GPL v3 laut Dateikopf |
| [Springcraft Skadis Generator](https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c) | Fusion-Erweiterung für Verbinder und Langlöcher | Kommerzielles Angebot, nur Maßvergleich |

Die fünf Formen und ihre Befestigungsprofile wurden für Rasterwerk eigenständig entwickelt. Aus den Vergleichsprojekten wurden keine Modelle, Quelltexte oder Produktbilder übernommen. Rasterwerk ist ein unabhängiges Werkzeug. IKEA und SKÅDIS dienen als Produktreferenzen.

[OpenSCAD](https://openscad.org/about.html) wird über [openscad-wasm-prebuilt 1.2.0](https://github.com/lorenzowritescode/openscad-wasm) lokal in einem Browser-Worker ausgeführt. Die Wahl ermöglicht einen gemeinsamen, parametrisierbaren Geometriekern für 3D-Vorschau, exportierbare SCAD-Quellen und Druckmodelle. Die Grundmodelle sind vorab mit derselben Kette berechnet. Bei geänderten Maßen erzeugt der Worker die Geometrie neu. OpenSCAD rendert mit Manifold in ein indiziertes OFF-Netz. Der Export prüft Volumen, Zusammenhang, Dreiecke und gerichtete Kantenpaare. Erst dann verpackt er das Modell mit Build-Eintrag, Beziehungen und Inhaltstypen gemäß [3MF Core](https://3mf.io/spec/).

Das Quellpaket enthält die Lizenztexte und die Hinweise zu den eingebundenen Komponenten. Keine Veröffentlichung oder Freigabe zur Weiterverteilung ist erfolgt. Vor einer öffentlichen Bereitstellung sind unter anderem die Pflichten für den mitgelieferten OpenSCAD-Build und den zugehörigen vollständigen Quelltext zu klären.

## Durchgeführte Prüfungen

- Das Standardraster wurde für alle drei Größen einschließlich der gesperrten Positionen geprüft. Tests decken unter anderem belegte Anker, ungültige Lochpositionen und überlappende Platten ab.
- Die lokale HTML-Datei wurde in Chromium und Firefox geöffnet. Geprüft wurden Drag-and-drop, ungültiges Ablegen, Verschieben per Tastatur, Ankerbearbeitung, Plattenwechsel, 3 × 1, 2 × 2, Sondergrößen, 3D-Drehung, Änderungen der Halter- und Rastermaße, Duplizieren, Löschen, Rückgängig, Wiederholen, JSON-Rundlauf, Einzel- und Paketexport. Eine schmale Bildschirmansicht wurde im Browser getestet.
- 24 Geometrieprüfungen deckten fünf Halter plus Passprobe mit Standard-, Minimal-, Maximal- und verändertem Rasterprofil ab. Die Passprobe hat keine einstellbaren Körpermaße. 140 zusätzliche, reproduzierbar variierte Halter bestanden die interne Netzprüfung.
- lib3mf im strikten Lesemodus und Trimesh prüften 41 Dateien einschließlich wiederholter Formen aus den Browserexporten. Alle waren geschlossen, orientiert und zusammenhängend mit positivem Volumen.
- Bambu Studio 02.09.02.65 erzeugte für 15 Dateien einschließlich Standardmodellen, Passprobe, kompletter Beispielwand und veränderter Box erfolgreich Druckschichten mit Stützen. Verwendet wurde ein lokales Testprofil mit 0,4-mm-Düse und 0,2-mm-Schichthöhe. Druckerspezifischer G-Code wird nicht ausgeliefert.
