/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-beforeAfter-slider.js                      │
│ PURPOSE:   makes the round before/after photo slider in      │
│            about.exe work                                    │
│ LOADED BY: index.html, after script-buildAbout-main.js       │
│ USES:      .ba-slider, .ba-before, .ba-line (built by        │
│            buildAbout)                                       │
│ PROVIDES:  setupBeforeAfter, updateBeforeAfter               │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_BEFORE_AFTER                                           │
│ Finds the slider parts and moves them whenever the slider    │
│ changes.                                                     │
│ Called by: script-main-run.js, after buildAbout.             │
│ Calls:     updateBeforeAfter.                                │
└──────────────────────────────────────────────────────────────┘
*/
function setupBeforeAfter() {
  const SLIDER = document.querySelector('.ba-slider');
  const BEFORE = document.querySelector('.ba-before');
  const LINE   = document.querySelector('.ba-line');

  if (!SLIDER || !BEFORE || !LINE) return;

  SLIDER.addEventListener('input', () => updateBeforeAfter(SLIDER, BEFORE, LINE));
  updateBeforeAfter(SLIDER, BEFORE, LINE);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ UPDATE_BEFORE_AFTER                                          │
│ Sets the revealed photo width and the glowing line to the    │
│ slider value.                                                │
│ Called by: setupBeforeAfter, on load and on every slider     │
│            input.                                            │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function updateBeforeAfter(SLIDER, BEFORE, LINE) {
  const VALUE = SLIDER.value;
  BEFORE.style.width = `${VALUE}%`;
  LINE.style.left    = `${VALUE}%`;
}
