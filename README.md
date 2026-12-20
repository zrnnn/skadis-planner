<img src="src/pegboard-workshop.svg" width="64" alt="">

# Pegboard Workshop – Planner for IKEA SKÅDIS

**[Open the planner](https://zrnnn.github.io/skadis-planner/)** · [Print guide (DE)](Anleitung.md) · [License](LICENSE) · [Credits](CREDITS.md)

[Download the 30-holder example for Bambu Studio](examples/Pegboard-Workshop-SKADIS-30.3mf) · 30 holders and 57 Cam V3 Mid clips on seven plates for X1 Carbon. Check the layer preview before printing. On my printer Mid fit well and Tight worked best. Test your own printer before printing the set. Print a fit test first using [Painted](examples/Painted-V3.3mf) or [Unpainted](examples/Unpainted-V3.3mf). Measure panel thickness and use the planner for custom sizes.

[Download 37 editable STEP solids](examples/STEP-V3.zip) · [Print kit and editable planner project](examples/Print-Kit-V3.zip)

Arrange IKEA SKÅDIS boards, configure 30 types of holder and export individual STEP solids, 3MF projects and a printable checklist. Built for desktop browsers. No account needed.

1. Choose a board and drag a holder onto a free slot.
2. Set your printer, measure your board and open **Grid & fit**. Print the fit test before a full set.
3. Choose **Export** for the files and **Plan** to track completed prints. Save your project as JSON for backup.

**Noncommercial use only.** No sales of design files or physical prints. ZRNNN designs use [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The original software has a separate [noncommercial license](LICENSE). Third-party licenses remain in effect. The project is independent of IKEA and Bambu Lab. Fit and load capacity need physical testing.

See [deployment instructions](PAGES.md) for the hosted build. The local build runs offline after installation.

## Lokale Version

Die gebrauchsfertige Datei **index.html** läuft ohne Installation direkt in Chromium oder Firefox. Zur optionalen Bereitstellung im eigenen Browser genügt im Ordner der HTML-Datei ein lokaler statischer Webserver, etwa `python3 -m http.server 8080 --bind 127.0.0.1`. Dann http://127.0.0.1:8080/index.html aufrufen. Der Planer braucht weder Benutzerkonto noch Backend.

## Neu bauen

Getestet mit Node.js 24 und npm. Das erstmalige Installieren der Pakete benötigt Zugang zur npm-Registry. Die Versionsauflösung ist in package-lock.json fixiert.

```sh
npm ci --ignore-scripts
npm run build
```

Der Build erzeugt zuerst die Grundmodelle, überprüft die Raster- und Geometrieregeln und schreibt die Ausgabe nach `build/index.html`. Alle benötigten Laufzeitdateien sind darin eingebettet.

## Aufbau

| Datei | Aufgabe |
|---|---|
| src/model.js | Bibliothek, Abmessungen, Raster, Einrasten, Projektprüfung |
| cad/parts.mjs | Sämtliche Körper und Befestigungen mit gemeinsamer Profilfunktion |
| src/worker.js | Replicad, OpenCascade-WASM und STEP-Ausgabe im lokalen Worker |
| src/mesh.js | Volumen- und Kantenprüfung, 3MF-Core-Paket und Bambu-Plattenbelegung |
| src/render.js | CPU-Rasterung der Dreiecke, Tiefenpuffer, Vorschau und Auftragswarteschlange |
| src/wall.js | Orthografische Wand, Kameramodell, Platten- und Lochzeichnung |
| src/app.js, input.js, dialog.js | Zustand mit Verlauf, Eigenschaften, Zeiger- und Tastaturinteraktion |
| src/export.js | JSON, HTML-Plan und ZIP mit Einzelmodellen |
| src/index.html, style.css | Oberfläche und responsive Darstellung |
| build.mjs | Bündelung von CSS, Skripten, Schrift, Icons, WASM und Lizenzen |

### Halter ergänzen

1. Einen Schlüssel in `types` in src/model.js anlegen. Das Parameterschema ist je Eingabefeld ein Array aus Bezeichnung, Minimum, Maximum, Standardwert, optional Schritt und Einheit. Schieber und Zahlenfelder entstehen daraus.
2. In `dims` Breite W, Tiefe D, Höhe H sowie bei Bedarf den zulässigen Clipabstand span berechnen. Die Rückwand muss für jeden gewählten Clip genügend Material haben. Der linke Anker ist relativ zur linken oberen Plattenecke in mm gespeichert. Die rechte Lochmitte liegt bei X + span.
3. In cad/parts.mjs eine Körperfunktion hinzufügen. X läuft nach rechts, −Y nach vorn, Z nach oben, Unterkante Z = 0. Die Anlagefläche liegt bei Y = 0. Die gemeinsame Rückenplatte ist 3 mm stark. Oberhalb der Nutzfläche Platz für den Drehgriff lassen.
4. Über `npm run build` Vorschauen erneuern und Grenzwerte prüfen. Danach den Browser- und Slicertest ausführen. Für abweichende Umrisse oder mehrere vertikale Anker die Belegungsprüfung und den Plan erweitern.

## Tests

- `npm test` erzeugt Standard-, Minimal-, Maximal- und Kalibriervarianten sowie 196 deterministische Stichproben.
- `npx playwright install chromium firefox` installiert bei Bedarf Browser für die automatisierten Tests. Alternativ können die Umgebungsvariablen CHROMIUM bzw. FIREFOX auf kompatible lokale Testbrowser zeigen. Die Firefox-Automation benötigt einen Playwright-Build von Firefox. `npm run browser` und `npm run firefox` prüfen jeweils den direkten Dateistart und speichern Testausgaben im Unterordner output.
- Für die unabhängige Prüfung die Python-Pakete aus test/requirements.txt installieren und `python3 test/verify.py build output/playwright/parts output/playwright/original` ausführen. Die Ausgabe nennt Dateiname, Dreieckszahl und Volumen in mm³.
- Optional auf Linux mit Bambu Studio als Flatpak nach dem Chromium-Test `bash test/slice.sh build/*std.3mf output/playwright/original/*.3mf output/playwright/parts/Edited.3mf` ausführen. Die Einstellungen im Verzeichnis slice dienen ausschließlich dem Test. Kein erzeugter G-Code ist für ein reales Gerät freigegeben.
- Mehrplattenprüfung mit `bash test/plates.sh output/playwright/{Fit-test,Bambu}.3mf` ohne Neuanordnung. Die aktuellen Prüfungen stehen in Anleitung.md. Die bisherigen Protokolle ohne Beta-Präfix beziehen sich auf den Vorgänger.

## Enthaltene Komponenten

Die vollständigen Texte der npm-Laufzeitpakete stehen in Lizenzen.txt und in der Anwendung unter **FAQ & help**.

- Replicad 1.2.2 (MIT) und replicad-opencascadejs 1.2.1 (LGPL-2.1-only), gebündelt mit esbuild.
- [fflate 0.8.4](https://github.com/101arrowz/fflate), MIT, für ZIP und 3MF.
- [Lucide Static 1.94.0](https://lucide.dev/), ISC und zugehörige Hinweise zu Feather, ausgewählte SVG-Symbole.
- [Manrope Variable 5.3.2](https://fontsource.org/fonts/manrope), SIL OFL 1.1, eingebetteter Latin-Zeichensatz.

Das Paket ist für die lokale Nutzung bestimmt. Es enthält keine IKEA-Fotos und keine von Dritten übernommenen Haltermodelle. Vor einer Weitergabe die Lizenzbedingungen einschließlich der Verfügbarkeit des vollständigen, zum Binärstand gehörenden OpenCascade-Quelltexts gesondert prüfen.

## English UI and Bambu project export

Front view uses the same orthographic projection for the panels and installed parts. The separate 3D view can be rotated. The old project schema remains readable.

For a round-trip test, start the built site locally and run the Chromium test with PLANNER_URL pointing at the server. Open output/playwright/Bambu.3mf as a project in Bambu Studio and save another copy without rearranging. Run `python3 test/project.py output/playwright/Bambu.3mf copy.3mf` to compare component paths, triangle counts, part names and plate assignments. Use `bash test/plates.sh output/playwright/Fit-test.3mf output/playwright/Bambu.3mf` to slice without auto-arrange. The test printer is an X1 Carbon. Verify your actual printer, filament, supports and plate before printing.

## CAD Beta 5

The model specifications in src/model.js drive cad/parts.mjs. The same solid feeds preview triangulation and STEP export. Preserve the editable planner JSON. The older OpenSCAD code under legacy is for reference only.

After building, run `python3 cad/check_fit.py build` in an environment with FreeCAD and Part on PYTHONPATH. This checks the default STEP bodies, simulates insertion, tests rotation in 5° steps and writes Workshop.FCStd with a two-slot board sample. The four solids are snapshots. The standard mounting face is 3 mm thick with 0.45 mm perimeter chamfers and R7 upper corners. An open saddle with a sloped underside provides the 2.5 mm recess. A single integral stop limits clockwise motion. Test fit and load on real hardware before use.

Print holders and the test plate upright, clips flat, as exported. Use a brim on the narrow test plate if adhesion is poor. Supports are disabled in both the project and the slicing test. The mesh checks in test/check.mjs and test/sweep.mjs reject downward exterior faces shallower than 45° above the bed, allowing 0.001 mm² total for triangulation noise. The plates script checks for support paths on every plate with test/no-support.py. Internal bridging over infill can still occur. These checks cannot verify adhesion, cooling or strength.

The project menu includes Tool collection with ten holders and 17 clips. The 3D wall uses a fixed orthographic scale during orbit. Use Ctrl-drag to reposition a part and double-click to open the inspector. The inspector supports unrestricted yaw, a centre pivot, wheel zoom, right-drag pan and a separate clip visibility control. The wall draws depth-sorted assemblies, so overlapping silhouettes at steep angles can still have ordering artifacts.

## CAD Beta 6

[Library, sources and validation notes](Bibliothek.md). Choose Browse for searchable previews or open Maker station / Complete library in the project menu. The latter creates three boards with one of each model. Run node test/check.mjs before building to update all 30 default meshes. Run node test/sweep.mjs to test all types or specify individual type names and set SAMPLES to choose a sample size.

## CAD Beta 7

The comparison plate contains one shared seat and three flat clips engraved L, M and T. Select the winning profile in Grid & fit. Manual offsets produce a C mark. See Anleitung.md for the nominal clearances and the Hook bars sample.

Run `node test/fit.mjs`, then `python3 cad/check_fit.py work/fit7 --calibration` with FreeCAD on PYTHONPATH. Run `node test/controls7.mjs` for the fit selector, persistence, bar editing and exports. The standard test plate and hook bar samples were sliced without support paths. Bambu Studio reported 2 and 32 ZFiller messages respectively. The CLI round trip preserved all four comparison parts despite a window initialization warning. Physical grip comfort, fit, strength and resistance to unlocking remain untested.

## CAD Beta 8

Siehe [Anleitung](Anleitung.md) für Passungen, Quellen und Lizenzhinweise. Mit dem Build laufen die Geometrieprüfungen für Compact V3, Flat T und 120 Varianten der 30 Halter. Zusätzliche Tests mit Chromium und FreeCAD im Python-Suchpfad

```sh
node test/plain.mjs
node test/brace.mjs
python3 cad/check_fit.py build/flat --calibration --flat
python3 cad/check_fit.py build/flat --calibration --flat --steel
```

## CAD Beta 9

Die eingebetteten Bambu-Projekte nutzen die lokalen BBL-Profile für 0,4-mm-Düsen. Der Volltest in Bambu Studio verwendet die Projektvorgaben ohne externe Profilüberschreibung. Er läuft unter Linux mit der Flatpak-Installation und sendet nichts zum Drucker.

```sh
node test/watermark.mjs
node test/printers.mjs
node test/workshop.mjs
bash test/printer-slice.sh
```

Die separate FreeCAD-Maßreferenz des gelieferten Fremdclips bleibt außerhalb des Repositorys und der Anwendung.

### Mini drawer · Beta 14

Choose **Project → Drawer cabinet** for six modules, or **Storage → Mini drawer** for one. The example uses 78 × 38 mm cases, 80 mm deep plus an 8 mm pull. Adjust width, height, depth, side clearance and up to four dividers. Opening a drawer only changes its preview.

Print one pair first. The Bambu export separates cases (back down), bins (upright) and clips by plate. Fit both clips before inserting the removable bin. There is no travel stop. Selected 3MF and STEP downloads each contain two files in a ZIP. The 30-holder example and separate V3 archive predate this addition.

Run `node test/drawer-fit.mjs` to check clearances and `node test/drawer.mjs` after building to exercise the browser exports.
