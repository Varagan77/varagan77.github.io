/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-makeElement-main.js                        │
│ PURPOSE:   one small helper every build script uses to make  │
│            elements with plain text (never HTML)             │
│ LOADED BY: the build scripts (ES module import)              │
│ USES:      nothing                                           │
│ PROVIDES:  makeElement                                       │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ MAKE_ELEMENT                                                 │
│ Returns a new TAG element with CLASS_NAME and TEXT set as    │
│ plain text. Empty values are skipped.                        │
│ Called by: buildInfo, buildProjects, loadRepos,              │
│            buildAbout.                                       │
└──────────────────────────────────────────────────────────────┘
*/
export function makeElement(TAG, CLASS_NAME, TEXT) {
  const ELEMENT = document.createElement(TAG);
  if (CLASS_NAME) ELEMENT.className = CLASS_NAME;
  if (TEXT !== undefined && TEXT !== null) ELEMENT.textContent = String(TEXT);
  return ELEMENT;
}
