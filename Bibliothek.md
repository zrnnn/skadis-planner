# Pegboard Workshop · Bibliothek 6

**Browse** öffnet die Galerie. Ein Klick aufs Modell zeigt den Halter in 3D. Über **← Library** geht es zurück zur Suche, mit **+** kommt ein Exemplar auf die aktuelle Wand. Das Seitenmenü unterstützt Drag-and-drop. Suche und Bedienelemente sind englisch.

Vor dem Öffnen eines Beispielprojekts den eigenen Stand speichern. **Maker station** zeigt die zwölf neuen Konstruktionen. **Complete library** enthält alle 28 Standardmodelle genau einmal. Die drei Wände sind ein Katalog. Der Planner prüft den Platz der Halter, die eingesteckten Werkzeuge und den Entnahmeweg musst du zusätzlich berücksichtigen.

## Neue Modelle

| Bereich | Modell | Vor dem Druck prüfen |
|---|---|---|
| Printing | Build plate rack | Breite, Anzahl, Schlitzweite und Einstecktiefe. Die Platten stehen parallel zur Wand in zwei Führungen. Nur für abgekühlte Platten. Traglast und Kippsicherheit offen. |
| Printing | Scraper guard | Klingenbreite und Dicke einschließlich Spiel, Einstecktiefe. Offene Ablage ohne Verriegelung. |
| Printing | Glue bottle caddy | Größten Flaschendurchmesser mit Spiel angeben. Taschen haben einen Boden. |
| Printing | Deburring station | Griff und Ersatzklingen separat messen. Nur für die Ablage geeigneter Teile. |
| Electronics | USB & SD dock | Reihen für USB-A, SD und microSD mit getrennt einstellbaren Stückzahlen. Extra width wird zur Breite und Dicke addiert. Maße sind Startwerte. |
| Electronics | PCB file | Senkrechte Führungen für unbestückte Platinen. Bauteilhöhen, statische Aufladung und Anschlüsse werden nicht geprüft. |
| Electronics | Tweezers rail | Durchgehende, abgerundete Schlitze. Prüfen, ob die Pinzette am breiteren Ende aufliegt. |
| Tools | Hex bit bank | Sacklöcher mit Sechskantprofil. Schlüsselweite ab Werk 6,35 mm plus 0,6 mm Spiel insgesamt. |
| Tools | Hex key rail | Durchgehende Sechskantöffnungen in gleichmäßigen Größenschritten. L-Schlüssel am kurzen Schenkel auflegen. |
| Tools | Socket posts | Vierkantzapfen und Abstand anhand der Stecknüsse einstellen. Keine Kugelrastung. |
| Storage | Zip tie towers | Gestufte Fächer mit geschlossenem Boden. Höhe der Rückwand bestimmt die höchste Kammer. |
| Storage | Tape roll cradle | Je eine Rolle stehend zwischen Trennstegen. Rollendurchmesser, Fachbreite und Anzahl anpassen. |

## Referenzen

Die folgenden Modelle dienten der Bedarfsermittlung. Geometrie, Maße und Quelltext stammen aus dem eigenen parametrischen Modell. Keine fremden Dateien, Logos oder Bilder wurden eingebunden. Die Lizenz eines Vorbilds ist keine Lizenz für eine Übernahme in dieses Projekt.

| MakerWorld-Referenz | Beobachtung |
|---|---|
| [kactum · Skadis tool holders](https://makerworld.com/de/models/610818-skadis-tool-holders) | Wartungszubehör wie Schaber, Kleber und Druckplatten zusammen planen. |
| [dasTimm · Build Plate Holder v2](https://makerworld.com/de/models/2473706-skadis-build-plate-holder-v2) | Beschreibt Probleme mit Stützmaterial an integrierten Haken. Unser Entwurf nutzt die separaten Clips und aufrecht gedruckte Führungen. Die Seite nennt eine Standard-Digitaldateilizenz. |
| [USB, SD und microSD](https://makerworld.com/en/models/210454) | Drei Speicherformate an einem Ort. MakerWorld zeigt eine Exklusivlizenz. |
| [Kabelbinder](https://polyzon.org/en/model/makerworld/mw-2624911) und [Klebeband](https://3dgo.app/models/makerworld/706399) | Über Modellindizes gefunden. Getrennte Zugriffe für verschiedene Größen. Lizenz am Original nicht geprüft. |
| [Innensechskantschlüssel](https://3dgo.app/models/makerworld/1834163) und [Rundhalter](https://3dgo.app/models/makerworld/1446424) | Über Modellindizes gefunden. Schlüsselweiten und Durchmesser als veränderliche Größen. Lizenz am Original nicht geprüft. |

## Prüfumfang und offene Punkte

- 120 Varianten im Geometrietest, dazu 96 Stichproben der zwölf neuen Typen. Die Standardmodelle der neuen Serie wurden mit dem Clip in FreeCAD auf Einführen, Drehen und Anschlag geprüft.
- Komplettset mit 28 Haltern und 53 Clips auf acht Druckplatten. Die erste 3MF-Datei ist ein Bambu-Projekt, das ZIP enthält Einzelgeometrien, STEP, Plan, Passprobe und eine Clipvorlage. Für die komplette Wand die Vorlage entsprechend der Stückliste vervielfältigen.
- Offline-Slicing mit X1 Carbon, 0,4-mm-Düse und 0,2-mm-Schichten. Im G-Code keine Stützbahnen, einzelne Brücken. Im Protokoll des Komplettsets stehen 84 ZFiller-Meldungen, beim Maker-Set 28. Der Slicer meldete Erfolg. Die Ursache ist offen. Die Schichtvorschau vor dem Druck prüfen.
- Der erneute Export über die Kommandozeile behielt Namen, Plattenbelegung und Dreieckszahlen bei. Das Grafikfenster konnte bei diesem automatisierten Test nicht initialisiert werden.
- Keine physische Freigabe. Die Passprobe bleibt identisch zu Beta 4. Keine Belastung mit schweren oder empfindlichen Gegenständen vor einem mechanischen Test. Der Clip besitzt keine Rückdrehsicherung.

Als nächste Erweiterungen bieten sich ein Etikettenhalter für die Fächer, eine abnehmbare Kleinteileschale und eine Aufnahme für kalte Wechsel-Hotends an. Für letztere zuerst die konkreten Hotends vermessen.

## Schrägbox und Kabelwickler

Die [MakerWorld-Suche nach SKÅDIS, sortiert nach Likes](https://makerworld.com/de/search/models?keyword=skadis&orderBy=likeCount) zeigte beim Abruf [parametrische Behälter und Ablagen](https://makerworld.com/de/models/799571-ikea-skadis-add-ons-parametric-bins-and-shelves) mit rund 33.600 Likes und einen [Kabelwickler](https://makerworld.com/de/models/1462919-ergonomic-cable-winder) mit rund 13.700 Likes. Eigene CAD-Konstruktionen ohne importierte Modellgeometrie.

- **Sloped parts bin** hat eine niedrige Entnahmekante und hohe Seiten am Board. Für Schrauben und Muttern die vordere Kante so wählen, dass sich das kleinste Teil gut greifen lässt.
- **Cable winder** hat zwei hohle Trommeln mit ausgestelltem Rand. Der Trommeldurchmesser bestimmt den inneren Biegeradius des Kabels. Den Mindestbiegeradius des Kabelherstellers einhalten.
