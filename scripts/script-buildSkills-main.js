/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildSkills-main.js                        │
│ PURPOSE:   fills the skills.exe window from CONFIG.SKILLS    │
│ LOADED BY: index.html, after script-beforeAfter-slider.js    │
│ USES:      CONFIG.ALIAS, CONFIG.SKILLS, #wb-skills           │
│ PROVIDES:  buildSkills                                       │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const SKILLS_FOOTER = '[LOAD FROM Ego.db]';

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_SKILLS                                                 │
│ Writes one section with tags per CONFIG.SKILLS group into    │
│ #wb-skills.                                                  │
│ Called by: script-main-run.js, after buildAbout.             │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function buildSkills() {
  let HTML = `<div><span class="prompt">C:\\${CONFIG.ALIAS}&gt;</span> skills.exe --list</div><br>`;
  for (const [SECTION, TAGS] of Object.entries(CONFIG.SKILLS)) {
    HTML += `<div class="w-section">&gt; ${SECTION}</div>`;
    HTML += TAGS.map(TAG => `<span class="tag">${TAG}</span>`).join('');
    HTML += '<br>';
  }
  HTML += `<br><div class="dim-t">${SKILLS_FOOTER}</div>`;
  document.getElementById('wb-skills').innerHTML = HTML;
}
