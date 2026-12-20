# Rasterwerk · Quellpaket

Die gebrauchsfertige Datei **Rasterwerk.html** läuft ohne Installation direkt in Chromium oder Firefox. Zur optionalen Bereitstellung im eigenen Browser genügt im Ordner der HTML-Datei ein lokaler statischer Webserver, etwa `python3 -m http.server 8080 --bind 127.0.0.1`. Dann http://127.0.0.1:8080/Rasterwerk.html aufrufen. Der Planer braucht weder Benutzerkonto noch Backend.

## Neu bauen

Getestet mit Node.js 24 und npm. Das erstmalige Installieren der Pakete benötigt Zugang zur npm-Registry. Die Versionsauflösung ist in package-lock.json fixiert.

```sh
npm ci --ignore-scripts
npm run build
```

Der Build erzeugt zuerst die Grundmodelle, überprüft die Raster- und Geometrieregeln und schreibt die Ausgabe nach `build/Rasterwerk.html`. Alle benötigten Laufzeitdateien sind darin eingebettet.

## Aufbau

| Datei | Aufgabe |
|---|---|
| src/model.js | Bibliothek, Abmessungen, Raster, Einrasten, Projektprüfung |
| src/halter.scad | Sämtliche Körper und Befestigungen mit gemeinsamer Profilfunktion |
| src/worker.js | Lokaler OpenSCAD-Aufruf mit Manifold, je Auftrag ein frischer Zustand |
| src/mesh.js | OFF-Import, Volumen- und Kantenprüfung, 3MF-Core-Paket |
| src/render.js | CPU-Rasterung der Dreiecke, Tiefenpuffer, Vorschau und Auftragswarteschlange |
| src/wall.js | Orthografische Wand, Kameramodell, Platten- und Lochzeichnung |
| src/app.js, input.js, dialog.js | Zustand mit Verlauf, Eigenschaften, Zeiger- und Tastaturinteraktion |
| src/export.js | JSON, HTML-Plan und ZIP mit Einzelmodellen |
| src/index.html, style.css | Oberfläche und responsive Darstellung |
| build.mjs | Bündelung von CSS, Skripten, Schrift, Icons, WASM und Lizenzen |

### Halter ergänzen

1. Einen Schlüssel in `types` in src/model.js anlegen. Das Parameterschema ist je Eingabefeld ein Array aus Bezeichnung, Minimum, Maximum, Standardwert, optional Schritt und Einheit. Schieber und Zahlenfelder entstehen daraus. Das Formular erzeugt keine beliebig ausführbaren SCAD-Ausdrücke.
2. In `dims` Breite W, Tiefe D, Höhe H sowie bei Bedarf den zulässigen Hakenabstand span berechnen. Die Rückwand muss für jeden gewählten Haken genügend Material haben. Der linke Anker ist relativ zur linken oberen Plattenecke in mm gespeichert. Die rechte Lochmitte liegt bei X + span.
3. In src/halter.scad ein Modul hinzufügen und im abschließenden union-Block für den neuen Schlüssel aufrufen. X läuft nach rechts, −Y nach vorn, Z nach oben, Unterkante Z = 0. Die Anlagefläche liegt bei Y = 0. Ein integrierter Haken beginnt bei Y = −1, sodass er mit dem Körper volumetrisch überlappt. Die Datei enthält die Module. Eine exportierte Einzeldatei enthält davor den vollständigen Parametersatz.
4. Über `npm run build` Vorschauen erneuern und Grenzwerte prüfen. Danach den Browser- und Slicertest ausführen. Für abweichende Umrisse oder mehrere vertikale Anker die Belegungsprüfung und den Plan erweitern.

## Tests

- `npm test` erzeugt Standard-, Minimal-, Maximal- und Kalibriervarianten sowie 140 deterministische Stichproben.
- `npx playwright install chromium firefox` installiert bei Bedarf Browser für die automatisierten Tests. Alternativ können die Umgebungsvariablen CHROMIUM bzw. FIREFOX auf kompatible lokale Testbrowser zeigen. Die Firefox-Automation benötigt einen Playwright-Build von Firefox. `npm run browser` und `npm run firefox` prüfen jeweils den direkten Dateistart und speichern Testausgaben im Unterordner output.
- Für die unabhängige Prüfung die Python-Pakete aus test/requirements.txt installieren und `python3 test/verify.py build output/playwright/parts output/playwright/original` ausführen. Die Ausgabe nennt Dateiname, Dreieckszahl und Volumen in mm³.
- Optional auf Linux mit Bambu Studio als Flatpak nach dem Chromium-Test `bash test/slice.sh build/*std.3mf output/playwright/original/*.3mf output/playwright/parts/Edited.3mf` ausführen. Die Einstellungen im Verzeichnis slice dienen ausschließlich dem Test. Kein erzeugter G-Code ist für ein reales Gerät freigegeben.
- Die ausgeführten Prüfungen sind in Anleitung.md zusammengefasst. Das Verzeichnis protokoll enthält die kompakten numerischen Ergebnisse ohne G-Code.

## Enthaltene Komponenten

Die vollständigen Texte der npm-Laufzeitpakete stehen in Lizenzen.txt und in der Anwendung unter **Hilfe & Quellen**.

- [openscad-wasm-prebuilt 1.2.0](https://www.npmjs.com/package/openscad-wasm-prebuilt), laut npm GPL-2.0-or-later. [Projekt und Bauanleitung](https://github.com/lorenzowritescode/openscad-wasm), [OpenSCAD](https://github.com/openscad/openscad). Zur Ausführung als klassischer Worker beim Dateistart ersetzt build.mjs im JavaScript-Lader import.meta.url durch self.location.href und entfernt die ES-Modul-Exportzeile. WASM-Binärdaten bleiben unverändert. Anpassung vom 20.12.2026.
- [fflate 0.8.4](https://github.com/101arrowz/fflate), MIT, für ZIP und 3MF.
- [Lucide Static 1.94.0](https://lucide.dev/), ISC und zugehörige Hinweise zu Feather, ausgewählte SVG-Symbole.
- [Manrope Variable 5.3.2](https://fontsource.org/fonts/manrope), SIL OFL 1.1, eingebetteter Latin-Zeichensatz.

Das Paket ist für die lokale Nutzung bestimmt. Es enthält keine IKEA-Fotos und keine von Dritten übernommenen Haltermodelle. Vor einer Weitergabe die Lizenzbedingungen einschließlich der Verfügbarkeit des vollständigen, zum Binärstand gehörenden OpenSCAD-Quelltexts gesondert prüfen.
