/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildContact-main.js                       │
│ PURPOSE:   fills the contact.exe window                      │
│ LOADED BY: index.html, after script-buildResume-main.js      │
│ USES:      CONFIG.ALIAS, CONFIG.GITHUB,                      │
│            CONFIG.GITHUB_HANDLE, CONFIG.EMAIL, #wb-contact   │
│ PROVIDES:  buildContact                                      │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ CONTACT_LINES: dim lines under the links, HTML allowed       │
└──────────────────────────────────────────────────────────────┘
*/
const CONTACT_LINES = [
  'Available for backend roles &amp; collabs.',
  'Response time: &lt; 24h',
];

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_CONTACT                                                │
│ Writes the GitHub and email links and CONTACT_LINES into     │
│ #wb-contact.                                                 │
│ Called by: script-main-run.js, after buildResume.            │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function buildContact() {
  document.getElementById('wb-contact').innerHTML = `
    <div><span class="prompt">C:\\${CONFIG.ALIAS}&gt;</span> contact.exe</div><br>
    <div class="kv"><span class="k">GitHub:</span><span class="v"><a class="ol" href="${CONFIG.GITHUB}" target="_blank">${CONFIG.GITHUB_HANDLE}</a></span></div>
    <div class="kv"><span class="k">Email:</span><span class="v"><a class="ol" href="mailto:${CONFIG.EMAIL}">${CONFIG.EMAIL}</a></span></div>
    <br>
    ${CONTACT_LINES.map(LINE => `<div class="dim-t">${LINE}</div>`).join('')}
  `;
}
