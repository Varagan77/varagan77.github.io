/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-popReveal-effect.js                        │
│ PURPOSE:   how a page "loads" the first time it shows: its   │
│            commands type out, a one-line loader runs, then   │
│            its blocks pop in one by one with an accent       │
│            flash, short labels decoding from random          │
│            characters into the real text                     │
│ LOADED BY: script-sectionNav-scroll.js (ES module import)    │
│ USES:      .cmd (data-cmd), the page's data-load, .reveal    │
│            items, the .pop / .loader styles in               │
│            style-sections-main.css                           │
│ PROVIDES:  preparePop, popPage                               │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ SCRAMBLE_SELECTOR: short texts that decode as they pop.      │
│ GLYPHS: the random characters they decode from. LOADER_*:    │
│ the loader line's bar and timing. POP_GAP_MS: time between   │
│ two blocks popping.                                          │
└──────────────────────────────────────────────────────────────┘
*/
const POP_CONFIG = {
  READY_CLASS:       "pop-ready",
  CMD_SELECTOR:      ".cmd",
  REVEAL_SELECTOR:   ".reveal",
  SCRAMBLE_SELECTOR: ".man-h, .man-flag, .man-bar span, .ls-name, .menu-label, .menu-key, .hero-kicker, .ls-total, .who-label",
  GLYPHS:            "!<>-_\\/[]{}=+*^?#%$01",
  TYPE_MS:           26,
  CMD_GAP_MS:        220,
  LOADER_PREFIX:     "loading ",
  LOADER_CELLS:      14,
  LOADER_ON:         "▓",
  LOADER_OFF:        "░",
  LOADER_DONE:       " ok",
  LOADER_STEP_MS:    28,
  POP_GAP_MS:        90,
  SCRAMBLE_MS:       320,
  SCRAMBLE_STEP_MS:  30,
  SCRAMBLE_MAX:      60,
  SWEEP_CLASS:       "pop-sweep",
  SWEEP_GLYPHS:      "█▓▒░▄▀■▪",
  SWEEP_LENGTH:      240,
  SWEEP_MIN_PX:      28,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ WAIT / IS_STILL                                              │
│ A promise that resolves after MS; whether the visitor asked  │
│ for reduced motion.                                          │
│ Called by: popPage and the steps below.                      │
└──────────────────────────────────────────────────────────────┘
*/
function wait(MS) {
  return new Promise(function (RESOLVE) { setTimeout(RESOLVE, MS); });
}

function isStill() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ TYPE_COMMAND                                                 │
│ Types CMD's data-cmd one letter at a time, then marks it     │
│ .done (its cursor stops blinking unless it is the last).     │
│ Called by: popPage.                                          │
│ Calls:     wait.                                             │
└──────────────────────────────────────────────────────────────┘
*/
async function typeCommand(CMD) {
  const TEXT = CMD.dataset.cmd || "";
  for (let INDEX = 1; INDEX <= TEXT.length; INDEX++) {
    CMD.textContent = TEXT.slice(0, INDEX);
    await wait(POP_CONFIG.TYPE_MS);
  }
  CMD.classList.add("done");
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RUN_LOADER                                                   │
│ Puts "loading <NAME> ▓▓░░" under AFTER, fills the bar, adds  │
│ "ok". Stays on the page as a printed line.                   │
│ Called by: popPage.                                          │
│ Calls:     wait.                                             │
└──────────────────────────────────────────────────────────────┘
*/
async function runLoader(AFTER, NAME) {
  const LINE = document.createElement("p");
  LINE.className = "loader";
  LINE.setAttribute("aria-hidden", "true");
  AFTER.after(LINE);
  const CELLS = POP_CONFIG.LOADER_CELLS;
  for (let FILLED = 0; FILLED <= CELLS; FILLED++) {
    LINE.textContent = POP_CONFIG.LOADER_PREFIX + NAME + " " + POP_CONFIG.LOADER_ON.repeat(FILLED) + POP_CONFIG.LOADER_OFF.repeat(CELLS - FILLED);
    await wait(POP_CONFIG.LOADER_STEP_MS);
  }
  LINE.textContent += POP_CONFIG.LOADER_DONE;
  LINE.classList.add("done");
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SCRAMBLE                                                     │
│ Shows EL's text as random GLYPHS that settle, left to right, │
│ into the real text. Only for plain, short texts (no child    │
│ elements, at most SCRAMBLE_MAX characters).                  │
│ Called by: popItem.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function scramble(EL) {
  if (EL.children.length) return;
  const TEXT = EL.textContent;
  if (!TEXT.trim() || TEXT.length > POP_CONFIG.SCRAMBLE_MAX) return;
  const GLYPHS = POP_CONFIG.GLYPHS;
  const STEPS = Math.max(1, Math.round(POP_CONFIG.SCRAMBLE_MS / POP_CONFIG.SCRAMBLE_STEP_MS));
  let STEP = 0;
  const TIMER = setInterval(function () {
    STEP++;
    const SETTLED = Math.floor((STEP / STEPS) * TEXT.length);
    let OUT = TEXT.slice(0, SETTLED);
    for (let INDEX = SETTLED; INDEX < TEXT.length; INDEX++) {
      OUT += TEXT[INDEX] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    EL.textContent = OUT;
    if (STEP >= STEPS) {
      clearInterval(TIMER);
      EL.textContent = TEXT;
    }
  }, POP_CONFIG.SCRAMBLE_STEP_MS);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ ADD_SWEEP                                                    │
│ Runs an ASCII print-head line (▓▒░ blocks) down ITEM while   │
│ it prints in; the line removes itself at the bottom. Skipped │
│ for blocks shorter than SWEEP_MIN_PX.                        │
│ Called by: popItem.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function addSweep(ITEM) {
  if (ITEM.offsetHeight < POP_CONFIG.SWEEP_MIN_PX) return;
  const GLYPHS = POP_CONFIG.SWEEP_GLYPHS;
  let TEXT = "";
  for (let INDEX = 0; INDEX < POP_CONFIG.SWEEP_LENGTH; INDEX++) {
    TEXT += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  const SWEEP = document.createElement("span");
  SWEEP.className = POP_CONFIG.SWEEP_CLASS;
  SWEEP.setAttribute("aria-hidden", "true");
  SWEEP.textContent = TEXT;
  SWEEP.addEventListener("animationend", function () { SWEEP.remove(); }, { once: true });
  ITEM.append(SWEEP);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ POP_ITEM                                                     │
│ Shows ITEM with the pop animation (.pop): it prints in from  │
│ the top under an ASCII sweep line, and its short labels      │
│ decode.                                                      │
│ Called by: popPage.                                          │
│ Calls:     addSweep, scramble.                               │
└──────────────────────────────────────────────────────────────┘
*/
function popItem(ITEM) {
  ITEM.classList.add("pop");
  addSweep(ITEM);
  if (ITEM.matches(POP_CONFIG.SCRAMBLE_SELECTOR)) scramble(ITEM);
  ITEM.querySelectorAll(POP_CONFIG.SCRAMBLE_SELECTOR).forEach(scramble);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PREPARE_POP                                                  │
│ Marks <html> .pop-ready: only then do .reveal blocks start   │
│ hidden. If this script never loads, the content just shows.  │
│ Called by: script-main-run.js, first.                        │
└──────────────────────────────────────────────────────────────┘
*/
export function preparePop() {
  document.documentElement.classList.add(POP_CONFIG.READY_CLASS);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ POP_PAGE                                                     │
│ The whole load of one page, once: commands type, the loader  │
│ runs (if the page has data-load), blocks pop in order. With  │
│ reduced motion everything just shows.                        │
│ Called by: enterPage (script-sectionNav-scroll.js).          │
│ Calls:     typeCommand, runLoader, popItem, wait, isStill.   │
└──────────────────────────────────────────────────────────────┘
*/
export async function popPage(PAGE) {
  const COMMANDS = Array.from(PAGE.querySelectorAll(POP_CONFIG.CMD_SELECTOR));
  const ITEMS = Array.from(PAGE.querySelectorAll(POP_CONFIG.REVEAL_SELECTOR));
  if (isStill()) {
    COMMANDS.forEach(function (CMD) { CMD.textContent = CMD.dataset.cmd || ""; CMD.classList.add("done"); });
    ITEMS.forEach(function (ITEM) { ITEM.classList.add("pop"); });
    return;
  }
  if (COMMANDS[0]) {
    await typeCommand(COMMANDS[0]);
    if (PAGE.dataset.load) await runLoader(COMMANDS[0], PAGE.dataset.load);
  }
  const LATER_COMMANDS = COMMANDS.slice(1);
  for (const ITEM of ITEMS) {
    const NEXT_CMD = LATER_COMMANDS[0];
    if (NEXT_CMD && (NEXT_CMD.compareDocumentPosition(ITEM) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      LATER_COMMANDS.shift();
      await wait(POP_CONFIG.CMD_GAP_MS);
      await typeCommand(NEXT_CMD);
    }
    popItem(ITEM);
    await wait(POP_CONFIG.POP_GAP_MS);
  }
  for (const CMD of LATER_COMMANDS) await typeCommand(CMD);
}
