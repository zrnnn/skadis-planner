# Credits and third-party rights

Pegboard Workshop is an independent project by [ZRNNN](https://makerworld.com/en/@zrnnn). The source is available for noncommercial use under the [project license](LICENSE). Please keep the relevant credits with shared exports.

## Models

- The Flat T grip adapts [Twist Clip for SKÅDIS T-Clip System by samulski](https://makerworld.com/en/models/859600), based on [LineArcLine's T-Clip system](https://www.printables.com/model/256896-skadis-t-clip-system). [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). ZRNNN rebuilt the geometry parametrically with an octagonal shaft, beveled wings, a recessed seat, adjustable fit and markings.
- [OGvncnt's BRÄNNBOLL clips](https://makerworld.com/en/models/2674413) informed the steel clearances. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). ZRNNN implemented separate shaft lengths and fit presets.
- [RobVanBobbert's SKÅDIS connector](https://makerworld.com/en/models/904229) inspired the alignment feature. The planner uses its own variable-span bridge. No third-party model files are included.
- Additional references are listed in [Bibliothek.md](Bibliothek.md) and [Anleitung.md](Anleitung.md).

## Software

See [component notices](Lizenzen.txt), also available in the FAQ. [Replicad](https://github.com/sgenoud/replicad) provides the CAD interface. The hosted version requests the unmodified replicad-opencascadejs 1.2.1 library from its npm package via jsDelivr when custom CAD is needed. This includes [Open CASCADE Technology](https://github.com/Open-Cascade-SAS/OCCT) under LGPL 2.1 with the OCCT exception. The [binding package](https://www.npmjs.com/package/replicad-opencascadejs/v/1.2.1) is LGPL 2.1. See the [build sources](https://github.com/sgenoud/replicad/tree/5e4ad9bb5a35bb9ae0571e91c25fa1897ba0570c/packages/replicad-opencascadejs) and [OCCT license information](https://dev.opencascade.org/resources/licensing).

To replace the CAD library, install the locked dependencies, substitute a compatible build in node_modules/replicad-opencascadejs and run npm run build locally. The local build includes the replacement without any external runtime requests. Third-party licenses are unaffected by the project license.

## Privacy

The planner saves the current wall and checklist in browser storage. Save a JSON copy for a durable backup. GitHub Pages serves the site and jsDelivr serves the CAD library. These providers receive normal web requests, including IP addresses. The planner sends neither project files nor custom geometry to these services. It includes no analytics. See [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [jsDelivr's policies](https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net).
