# Pegboard Workshop for IKEA SKÅDIS

I wanted to see how my SKÅDIS wall would look before printing a pile of holders. Could I still lift my screwdrivers out with a shelf above them? Where would the pliers go? I built Pegboard Workshop to try out different layouts and print the one that worked for me.

**[Open Pegboard Workshop](https://zrnnn.github.io/skadis-planner/)** · Free for personal use on desktop. No sign-up needed.

![Ten holders arranged on a SKÅDIS board in the 3D planner](docs/workshop.png)

## Plan your wall

1. **Start with your boards.** Click the project name to load an example or start fresh. Use **+ Board** to arrange panels and **Dimensions** to check the gaps. The chain icon adds alignment links between independently mounted boards.
2. **Choose from 41 designs.** Drag a holder onto the wall, then change its dimensions in Properties. Try **Workshop essentials** for ten tool holders or **Drawer cabinet** for a set of six pull-out bins.
3. **Leave space for your tools.** Open **Tool clearance** and enter the space your tools need. The dashed outline shows how far you lift them out. Red outlines flag possible conflicts. These are estimates, so check the real tools too.

![Tool clearance highlighting a possible conflict between two holders](docs/clearance.png)

## Print a fit test first

![Cam V5 with the screwdriver slot and rear locking wings](docs/cam-v5.jpg)

Measure the board, choose **Grid & fit**, enter its thickness and click **Apply**. Download **Export → Fit test** and print at 100% in your chosen material.

Try **M (Mid)** first. Hold the test seat against the board, insert the clip vertically and turn it a quarter turn by hand. If it binds, try **L (Loose)**. If the seat wobbles, try **T (Tight)**. Cam V5 closes each V4 gap by another 0.10 mm. When upgrading, try Loose first. A small flat screwdriver can help turn the grip by hand. Never force a clip. Pick the easiest one that holds snugly on yours.

Set your fit in **Grid & fit** and apply it before exporting. Already printed the holders? Use **Export → Clip plates** to replace just the clips.

## Print what you need

Choose your printer, export a Bambu Studio project and slice it again with your actual printer and filament settings. Check the first holder on your wall before printing the rest. The clip plates use four walls and 30% gyroid. Use **Plan** to check off prints and **Save** for an editable JSON backup.

- [Painted SKÅDIS fit test](examples/Painted-V5.3mf) · [Unpainted SKÅDIS fit test](examples/Unpainted-V5.3mf)
- [Ten workshop holders](examples/Workshop.3mf) · [All 41 designs](examples/SKADIS-41.3mf) · [Editable layout](examples/Complete.json)
- [STEP files for CAD](examples/STEP-V5.zip) · [Individual 3MF files and print plan](examples/Print-Kit-V5.zip)

The example projects use Mid clips for a 5.2 mm painted board. The designs have no tested load rating.

**This is a beta.** It’s helped me organize my own wall, and I hope it helps with yours. I’d love to see your prints! If you [spot a bug](https://github.com/zrnnn/skadis-planner/issues), please tell me what happened and which browser you used.

## Project details

[German guide](Anleitung.md) · [Model notes](Bibliothek.md) · [Build and hosting](PAGES.md) · [Credits and privacy](CREDITS.md) · [License](LICENSE)

The original designs use CC BY-NC 4.0. No sales of design files or physical prints. The software has a separate noncommercial license. Pegboard Workshop is independent of IKEA.
