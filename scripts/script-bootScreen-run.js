/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-bootScreen-run.js                          │
│ PURPOSE:   plays the BIOS boot screen, then shows the        │
│            desktop                                           │
│ LOADED BY: index.html, after script-buildContact-main.js     │
│ USES:      BOOT_LINES, #boot, #boot-log, #boot-fill,         │
│            #boot-sub, #desktop, startAll                     │
│            (script-main-run.js)                              │
│ PROVIDES:  runBoot, sleep                                    │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ BOOT_LINE_DELAY_MS:  time each line waits at least           │
│ BOOT_LINE_JITTER_MS: random extra wait on top of that        │
│ BOOT_BADGES:         badge text per STATUS, in caps          │
└──────────────────────────────────────────────────────────────┘
*/
const BOOT_LINE_DELAY_MS  = 155;
const BOOT_LINE_JITTER_MS = 125;
const BOOT_END_DELAY_MS   = 500;
const BOOT_BADGES = {
  OK:   '[  OK  ]',
  WARN: '[ WARN ]',
};

/*
┌──────────────────────────────────────────────────────────────┐
│ RUN_BOOT                                                     │
│ Prints BOOT_LINES one by one, fills the bar, then hides      │
│ #boot, shows #desktop and starts the desktop.                │
│ Called by: script-main-run.js, last.                         │
│ Calls:     sleep, startAll.                                  │
└──────────────────────────────────────────────────────────────┘
*/
async function runBoot() {
  const LOG  = document.getElementById('boot-log');
  const FILL = document.getElementById('boot-fill');
  const SUB  = document.getElementById('boot-sub');
  for (let LINE_INDEX = 0; LINE_INDEX < BOOT_LINES.length; LINE_INDEX++) {
    const { TEXT, STATUS } = BOOT_LINES[LINE_INDEX];
    const LINE  = document.createElement('div');
    const BADGE = BOOT_BADGES[STATUS.toUpperCase()] || '';
    LINE.className = 'bl ' + STATUS;
    LINE.innerHTML = `&gt; ${TEXT}${BADGE ? `<span class="s">${BADGE}</span>` : ''}`;
    LOG.appendChild(LINE);
    requestAnimationFrame(() => LINE.style.opacity = '1');
    FILL.style.width = ((LINE_INDEX + 1) / BOOT_LINES.length * 100) + '%';
    SUB.textContent  = TEXT;
    await sleep(BOOT_LINE_DELAY_MS + Math.random() * BOOT_LINE_JITTER_MS);
  }
  await sleep(BOOT_END_DELAY_MS);
  document.getElementById('boot').style.display    = 'none';
  document.getElementById('desktop').style.display = 'block';
  startAll();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SLEEP                                                        │
│ Returns a promise that resolves after MS milliseconds.       │
│ Called by: runBoot.                                          │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function sleep(MS) {
  return new Promise(RESOLVE => setTimeout(RESOLVE, MS));
}
