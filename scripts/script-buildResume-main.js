/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildResume-main.js                        │
│ PURPOSE:   fills the resume.exe window with resume and CV    │
│            download cards                                    │
│ LOADED BY: index.html, after script-buildSkills-main.js      │
│ USES:      CONFIG.ALIAS, CONFIG.RESUME_URL, CONFIG.CV_URL,   │
│            #wb-resume                                        │
│ PROVIDES:  buildResume, buildResumeCard                      │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ RESUME_ATS_NOTES: lines under > ATS.NOTE, one per entry      │
└──────────────────────────────────────────────────────────────┘
*/
const RESUME_DESCRIPTION  = '1-page resume — ATS keyword optimised';
const CV_DESCRIPTION      = 'Full CV — projects, contributions & detail';
const RESUME_MISSING_TEXT = 'Set CONFIG.RESUME_URL / CONFIG.CV_URL to enable';
const RESUME_ATS_NOTES    = ['', ''];

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_RESUME                                                 │
│ Writes the DOCUMENTS cards and the ATS.NOTE lines into       │
│ #wb-resume.                                                  │
│ Called by: script-main-run.js, after buildSkills.            │
│ Calls:     buildResumeCard (x2).                             │
└──────────────────────────────────────────────────────────────┘
*/
function buildResume() {
  document.getElementById('wb-resume').innerHTML = `
    <div><span class="prompt">C:\\${CONFIG.ALIAS}&gt;</span> resume.exe</div><br>
    <div class="w-section">&gt; DOCUMENTS</div>
    ${buildResumeCard(CONFIG.RESUME_URL, `Resume_${CONFIG.ALIAS}.pdf`, RESUME_DESCRIPTION)}
    ${buildResumeCard(CONFIG.CV_URL,     `CV_${CONFIG.ALIAS}.pdf`,     CV_DESCRIPTION)}
    <div class="w-section">&gt; ATS.NOTE</div>
    ${RESUME_ATS_NOTES.map(NOTE => `<div class="dim-t">${NOTE}</div>`).join('')}
  `;
  document.querySelectorAll('#wb-resume [data-url]').forEach(CARD => {
    CARD.addEventListener('click', () => window.open(CARD.dataset.url, '_blank', 'noopener'));
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_RESUME_CARD                                            │
│ Returns a clickable card when URL is set, else a faded "not  │
│ set" card.                                                   │
│ Called by: buildResume.                                      │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function buildResumeCard(URL, FILENAME, DESCRIPTION) {
  return URL
    ? `<div class="project-card" data-url="${URL}">
         <div class="pn">📄 ${FILENAME}</div>
         <div class="pd">${DESCRIPTION}</div>
         <div class="pm">&rarr; click to download</div>
       </div>`
    : `<div class="project-card off">
         <div class="pn">📄 ${FILENAME}</div>
         <div class="pd">${RESUME_MISSING_TEXT}</div>
       </div>`;
}
