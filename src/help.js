const licenseLine =
  '<p class="terms">Designs by <a href="https://makerworld.com/en/@zrnnn" target="_blank" rel="noopener">ZRNNN</a> · <a href="https://github.com/zrnnn/skadis-planner/blob/main/LICENSE" target="_blank" rel="noopener">Noncommercial use</a> · No sales of files or prints. Pegboard Workshop is independent of IKEA and is not endorsed by IKEA.</p>';
function faqContent() {
  const entries = [
    [
      'grid-2x2',
      'How do I start a new wall?',
      '<a href="https://github.com/zrnnn/skadis-planner/raw/refs/heads/main/examples/STEP-V3.zip" target="_blank" rel="noopener">Download the V3 STEP files</a> for 41 designs, the test seat and six clips. For a full set, choose <b>Complete library</b> from the project menu and export a Bambu Studio project. Print a fit test first. Check each plate in your slicer.<br><br>Click the project name and choose a new wall or an example. Use <b>Dimensions</b> for gaps and wall screw centers. Use <b>+ Board</b> for IKEA sizes, a custom panel or a row of boards. In Front view, drag a holder onto a free slot.',
    ],
    [
      'scan-line',
      'Will my tools fit?',
      'Select a holder and open <b>Tool clearance</b>. Enter your tool’s overhang, depth and removal travel in mm. The dashed outline shows lift space. Red boxes indicate potential conflicts with another tool or holder, even across panels. These are rectangular estimates. Check grips, neighboring tools in the same holder, clip access and load capacity separately. Use Extra reach to move the working openings outward on supported racks.',
    ],
    [
      'link-2',
      'How do I join boards?',
      'Select the chain icon beside Wall. Choose one or two links per seam. The planner finds available aligned slots on neighboring boards, horizontally or vertically. Check the count after moving holders. Verify hole distances before printing. These links help alignment only. Mount every board independently.',
    ],
    [
      'box',
      'How do I build a drawer cabinet?',
      'Choose <b>Drawer cabinet</b> in the project menu for a 2 × 3 example, or find <b>Mini drawer</b> in Storage. Set width, height, depth and dividers. Start with a 0.45 mm gap per side. Test one pair before printing more. Print the case on its back and the bin upright. Fit both T-clips inside the empty case, then slide in the bin. It pulls out fully. Open drawer only changes the preview.',
    ],
    [
      'move-3d',
      'How do I move or inspect a part?',
      'Drag in Front view. In 3D, drag to orbit, right-drag to pan and scroll to zoom. Hold <b>Ctrl</b> while dragging to reposition a holder. Double-click to inspect it. Press <b>F</b> to fit the wall.',
    ],
    [
      'lock-keyhole',
      'Which clip should I print first?',
      'Measure the board and check <b>Grid &amp; fit</b>. Export the fit test, then try M on the shared seat. Try L if it binds or T if it wobbles. Turn by hand only. Flat T and Compact V3 require matching seats. BRÄNNBOLL dimensions are estimates.',
    ],
    [
      'printer',
      'Why is the Bambu project disabled?',
      'Select your printer at the top. Parts that exceed the usable area appear in the report. Reduce their dimensions or choose a larger machine. Allow extra space for any brim.',
    ],
    [
      'clipboard-check',
      'Which file do I need?',
      '<b>Save</b> keeps your editable wall as JSON. <b>Export</b> offers Bambu 3MF projects, individual geometry and STEP files. Use <b>Plan</b> to check off prints or print the layout. A downloaded checklist is an independent copy.',
    ],
    [
      'triangle-alert',
      'How much weight can a holder carry?',
      'There is no tested load rating. Check your panel, material, layer adhesion, clearance and clip fit. Keep heavy or sharp tools off untested parts.',
    ],
    [
      'hard-drive',
      'Where is my project stored?',
      'Your browser remembers the current wall on this device when storage is available. Save a JSON backup before clearing site data. GitHub Pages serves the site and jsDelivr supplies the CAD library on demand. Geometry is computed locally. The planner does not upload project data.',
    ],
    [
      'shield-check',
      'Can I sell the files or printed parts?',
      'No. ZRNNN designs are available under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>. Share noncommercially with credit, license and change notes. See the <a href="https://github.com/zrnnn/skadis-planner/blob/main/CREDITS.md" target="_blank" rel="noopener">model credits</a>. Separate terms apply to the software.',
    ],
  ];
  return (
    '<div class="faq">' +
    entries
      .map(
        ([symbol, q, a]) =>
          '<details name="helpTopics"><summary>' +
          icon(symbol) +
          '<span>' +
          q +
          '</span>' +
          icon('chevron-down') +
          '</summary><p>' +
          a +
          '</p></details>',
      )
      .join('') +
    '</div>' +
    licenseLine
  );
}
const hints = {
 mounting:'See gaps and screw spacing. Enter the measured offsets for each rail.',
  project: 'Rename your project, start a new wall or open a sample layout.',
  export: 'Get a fit test, 3MF print plates, STEP solids or a complete print kit.',
  printer: 'Choose a 0.4 mm printer and check your parts against its usable bed.',
  printPlan: 'Check off each holder and clip, or print a PDF with mounting positions.',
  settings: 'Set slot spacing, board thickness and twist-lock clearance.',
  help: 'Find setup tips, shortcuts, printing advice and license terms.',
  addBoard: 'Add a panel or arrange several boards in a grid.',
  wallColor: 'Choose a textured background. This does not change the print.',
  holders: 'Drag a holder to the wall or click to find a free position.',
  boards: 'Select a board size or create a custom panel.',
  front: 'Drag holders and boards to arrange the wall.',
  three: 'Drag to orbit. Right-drag to pan. Ctrl-drag to move a holder.',
  lockPreview: 'See the quarter turn and download all three test clips.',
  clipsOnly: 'Export tightly packed, locked clip plates with four walls and 30% gyroid.',
  sample: 'Print one seat and all three clip sizes before making the whole set.',
  one: 'Export one mesh without clips or printer settings.',
  plan: 'Save a separate checklist that opens in your browser.',
  layout: 'Set the number of boards and the gap between them.',
  measure: 'Show or hide the dimensions in Front view.',
  isoView: 'See the whole wall from an angle.',
  step: 'Export the selected solid for further editing in CAD.',
};
const fieldHints = {
  wall: 'Thickness in 0.4 mm increments for the chosen nozzle.',
  dividers: 'One divider creates two compartments.',
  boardT: 'Measure the panel itself, excluding spacers.',
  sidePlay: 'Clearance on each side of the shaft. More clearance makes turning easier.',
  backPlay: 'Gap before cam engagement. Increase it if the clip binds.',
  spacing: 'Distance between neighboring hooks in grid units.',
  pitch: 'Horizontal distance between slot centers in the same row.',
};
const tooltip = document.createElement('div');
tooltip.id = 'controlHint';
tooltip.setAttribute('role', 'tooltip');
tooltip.popover = 'manual';
tooltip.hidden = true;
document.body.append(tooltip);
let hintTarget, hintTimer, oldTitle;
function hideHint() {
  clearTimeout(hintTimer);
  if (!hintTarget) return;
  if (tooltip.matches(':popover-open')) tooltip.hidePopover();
  tooltip.hidden = true;
  if (oldTitle) hintTarget.title = oldTitle;
  hintTarget.removeAttribute('aria-describedby');
  hintTarget = null;
}
function hintFor(event) {
  const target = event.target.closest?.('[data-act],[data-number],[data-slider],[data-fit]');
  if (target === hintTarget) return;
  hideHint();
  if (!target || target.disabled || event.buttons) return;
  const text =
    hints[target.dataset.act] ||
    fieldHints[target.dataset.number || target.dataset.slider] ||
    {
      Loose: 'More clearance for a tight print.',
      Mid: 'Start with this fit.',
      Tight: 'Less clearance if the holder wobbles.',
    }[target.dataset.fit];
  if (!text) return;
  hintTarget = target;
  oldTitle = target.getAttribute('title');
  if (oldTitle) {
    if (!target.textContent.trim() && !target.hasAttribute('aria-label'))
      target.setAttribute('aria-label', oldTitle);
    target.removeAttribute('title');
  }
  tooltip.textContent = text;
  target.setAttribute('aria-describedby', tooltip.id);
  hintTimer = setTimeout(
    () => {
      if (!target.isConnected) return hideHint();
      tooltip.hidden = false;
      tooltip.showPopover?.();
      const r = target.getBoundingClientRect(),
        box = tooltip.getBoundingClientRect();
      tooltip.style.left =
        Math.max(8, Math.min(innerWidth - box.width - 8, r.left + (r.width - box.width) / 2)) + 'px';
      tooltip.style.top =
        (r.bottom + box.height + 16 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - box.height - 8)) +
        'px';
    },
    event.type === 'focusin' ? 150 : 430,
  );
}
document.addEventListener('pointerover', hintFor);
document.addEventListener('focusin', hintFor);
for (const type of ['pointerout', 'focusout'])
  document.addEventListener(type, (e) => {
    if (hintTarget && !hintTarget.contains(e.relatedTarget)) hideHint();
  });
for (const type of ['pointerdown', 'scroll', 'keydown', 'click'])
  document.addEventListener(type, hideHint, true);
window.addEventListener('blur', hideHint);
