/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-fillText-main.js                           │
│ PURPOSE:   puts the alias, OS version and GitHub link into   │
│            the page                                          │
│ LOADED BY: index.html, after script-applyTheme-main.js       │
│ USES:      CONFIG.ALIAS, CONFIG.OS_VERSION, CONFIG.GITHUB,   │
│            CONFIG.GITHUB_HANDLE, .j-alias, #boot-ver,        │
│            #username-text, #tb-ghlink                        │
│ PROVIDES:  fillText                                          │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ FILL_TEXT                                                    │
│ Fills every spot in the markup that shows a CONFIG value.    │
│ Called by: script-main-run.js, after applyTheme.             │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function fillText() {
  document.querySelectorAll('.j-alias').forEach(ELEMENT => ELEMENT.textContent = CONFIG.ALIAS);
  document.getElementById('boot-ver').textContent      = CONFIG.OS_VERSION;
  document.getElementById('username-text').textContent = CONFIG.ALIAS;
  document.getElementById('tb-ghlink').href            = CONFIG.GITHUB;
  document.getElementById('tb-ghlink').textContent     = CONFIG.GITHUB_HANDLE;
}
