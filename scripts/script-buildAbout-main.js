/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildAbout-main.js                         │
│ PURPOSE:   fills the about.exe window                        │
│ LOADED BY: index.html, after script-fillText-main.js         │
│ USES:      CONFIG.NAME, CONFIG.ALIAS, CONFIG.ROLE,           │
│            CONFIG.LOCATION, CONFIG.ABOUT, CONFIG.GITHUB,     │
│            CONFIG.GITHUB_HANDLE, #wb-about, the two photos   │
│            in assets/                                        │
│ PROVIDES:  buildAbout, the .before-after markup used by      │
│            script-beforeAfter-slider.js                      │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ ABOUT_PHOTO_BACK:  photo under the slider                    │
│ ABOUT_PHOTO_FRONT: photo revealed by dragging the slider     │
└──────────────────────────────────────────────────────────────┘
*/
const ABOUT_PHOTO_BACK  = 'assets/asset-photoBefore-main.jpeg';
const ABOUT_PHOTO_FRONT = 'assets/asset-photoAfter-main.jpeg';
const ABOUT_EXIT_TEXT   = '[process exited with code 0]';

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_ABOUT                                                  │
│ Writes the photo slider, profile, SYSTEM.INFO and LINKS into │
│ #wb-about.                                                   │
│ Called by: script-main-run.js, before setupBeforeAfter.      │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function buildAbout() {
  const ABOUT = CONFIG.ABOUT;
  document.getElementById('wb-about').innerHTML = `
    <div><span class="prompt">C:\\${CONFIG.ALIAS}&gt;</span> about.exe</div><br>
    <div class="before-after">
      <img src="${ABOUT_PHOTO_BACK}" alt="Before" class="ba-after">
      <div class="ba-before">
        <img src="${ABOUT_PHOTO_FRONT}" alt="After">
      </div>
      <input type="range" min="0" max="100" value="50" class="ba-slider" aria-label="Before and after comparison">
      <div class="ba-line"></div>
    </div>
    <div class="kv"><span class="k">name:</span><span class="v">${CONFIG.NAME}</span></div>
    <div class="kv"><span class="k">alias:</span><span class="v">${CONFIG.ALIAS}</span></div>
    <div class="kv"><span class="k">role:</span><span class="v">${CONFIG.ROLE}</span></div>
    <div class="kv"><span class="k">location:</span><span class="v">${CONFIG.LOCATION}</span></div>
    <br>
    <div class="w-section">&gt; SYSTEM.INFO</div>
    <div class="kv"><span class="k">specialty:</span><span class="v">${ABOUT.SPECIALTY}</span></div>
    <div class="kv"><span class="k">aesthetic:</span><span class="v">${ABOUT.AESTHETIC}</span></div>
    <div class="kv"><span class="k">philosophy:</span><span class="v">${ABOUT.PHILOSOPHY}</span></div>
    <br>
    <div class="w-section">&gt; LINKS</div>
    <div>&rarr; <a class="ol" href="${CONFIG.GITHUB}" target="_blank">${CONFIG.GITHUB_HANDLE}</a></div>
    <br>
    <div class="dim-t">${ABOUT_EXIT_TEXT}</div>
  `;
}
