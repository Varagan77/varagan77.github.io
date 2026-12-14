/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-bootSequence-intro.js                      │
│ PURPOSE:   the first-load boot log (lines popping up, a      │
│            progress bar, then the screen flickers off), and  │
│            page jumps (a fast smooth scroll, so the          │
│            transition zones fly past on the way)             │
│ LOADED BY: script-main-run.js, script-asciiBanner-hero.js,   │
│            script-statusLine-keys.js (ES module import)      │
│ USES:      #boot-screen, #boot-log, PROJECTS_DATA            │
│            (data-projects-list.js), makeElement,             │
│            style-bootSequence-intro.css                      │
│ PROVIDES:  jumpTo, runBootSequence                           │
└──────────────────────────────────────────────────────────────┘
*/

import { PROJECTS_DATA } from "./data-projects-list.js";
import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ LINES: the boot log; VALUE may be a function. DOTS_W: where  │
│ the values line up. SEEN_KEY: the boot plays once per visit  │
│ (sessionStorage). OFF_MS: the flicker-off at the end.        │
└──────────────────────────────────────────────────────────────┘
*/
const BOOT_CONFIG = {
  SCREEN_ID:     "boot-screen",
  LOG_ID:        "boot-log",
  SEEN_KEY:      "test-page-booted",
  BOOTING_CLASS: "booting",
  LEAVING_CLASS: "leaving",
  GONE_CLASS:    "gone",
  TAG:           "[ OK ]",
  DOTS_W:        30,
  LINES: [
    { TEXT: "mounting /home/johannes" },
    { TEXT: "indexing projects", VALUE: function () { return PROJECTS_DATA.length ? PROJECTS_DATA.length + " found" : "under construction"; } },
    { TEXT: "linking github",    VALUE: "varagan77" },
    { TEXT: "loading man page",  VALUE: "varagan77(1)" },
    { TEXT: "colour profile",    VALUE: "orange > cosmic > cyan" },
    { TEXT: "warp drive",        VALUE: "standby (scroll to engage)" },
  ],
  LINE_MS:       150,
  LINE_JITTER:   90,
  BAR_LABEL:     "booting ",
  BAR_CELLS:     24,
  BAR_ON:        "█",
  BAR_OFF:       "░",
  BAR_STEP:      4,
  BAR_STEP_MS:   18,
  HOLD_MS:       200,
  OFF_MS:        320,
  FADE_MS:       260,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ WAIT / IS_STILL                                              │
│ A timed promise; the reduced-motion setting.                 │
│ Called by: the functions below.                              │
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
│ JUMP_TO                                                      │
│ Goes to page TARGET with a smooth scroll: any zone on the    │
│ way plays as it flies past. Reduced motion: straight there.  │
│ Called by: script-statusLine-keys.js (goTo),                 │
│            script-asciiBanner-hero.js (menu clicks).         │
│ Calls:     isStill.                                          │
└──────────────────────────────────────────────────────────────┘
*/
export function jumpTo(TARGET) {
  if (!TARGET) return;
  TARGET.scrollIntoView({ behavior: isStill() ? "instant" : "smooth", block: "start" });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ ALREADY_BOOTED / MARK_BOOTED                                 │
│ sessionStorage, wrapped: if a browser blocks it the boot     │
│ just plays every time.                                       │
│ Called by: runBootSequence.                                  │
└──────────────────────────────────────────────────────────────┘
*/
function alreadyBooted() {
  try { return sessionStorage.getItem(BOOT_CONFIG.SEEN_KEY) === "yes"; } catch (ERROR) { return false; }
}

function markBooted() {
  try { sessionStorage.setItem(BOOT_CONFIG.SEEN_KEY, "yes"); } catch (ERROR) { return; }
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PRINT_LINE                                                   │
│ One boot log line: [ OK ] text ........ value.               │
│ Called by: runBootSequence.                                  │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function printLine(LOG, ENTRY) {
  const LINE = makeElement("div", "boot-line");
  const VALUE = typeof ENTRY.VALUE === "function" ? ENTRY.VALUE() : ENTRY.VALUE;
  LINE.append(makeElement("span", "boot-tag", BOOT_CONFIG.TAG + " "));
  if (VALUE) {
    LINE.append(makeElement("span", "", (ENTRY.TEXT + " ").padEnd(BOOT_CONFIG.DOTS_W, ".") + " "));
    LINE.append(makeElement("span", "boot-value", VALUE));
  } else {
    LINE.append(makeElement("span", "", ENTRY.TEXT));
  }
  LOG.append(LINE);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RUN_BOOT_SEQUENCE                                            │
│ Plays the boot screen: log lines pop up, the bar fills, the  │
│ screen flickers off like an old monitor and the site shows.  │
│ Any key or click skips to the end. Plays once per visit;     │
│ never with reduced motion. Resolves as the screen clears, so │
│ the first page pops in straight away.                        │
│ Called by: script-main-run.js.                               │
│ Calls:     alreadyBooted, markBooted, printLine, wait,       │
│            isStill, makeElement.                             │
└──────────────────────────────────────────────────────────────┘
*/
export async function runBootSequence() {
  const SCREEN = document.getElementById(BOOT_CONFIG.SCREEN_ID);
  const LOG = document.getElementById(BOOT_CONFIG.LOG_ID);
  if (!SCREEN || !LOG) return;
  if (alreadyBooted() || isStill()) {
    SCREEN.remove();
    return;
  }
  markBooted();
  const ROOT = document.documentElement;
  ROOT.classList.add(BOOT_CONFIG.BOOTING_CLASS);
  let SKIPPED = false;
  function skip() { SKIPPED = true; }
  window.addEventListener("keydown", skip, { once: true });
  window.addEventListener("pointerdown", skip, { once: true });

  for (const ENTRY of BOOT_CONFIG.LINES) {
    if (SKIPPED) break;
    printLine(LOG, ENTRY);
    await wait(BOOT_CONFIG.LINE_MS + Math.random() * BOOT_CONFIG.LINE_JITTER);
  }

  const BAR = makeElement("div", "boot-line boot-bar");
  LOG.append(BAR);
  for (let PERCENT = 0; PERCENT <= 100 && !SKIPPED; PERCENT += BOOT_CONFIG.BAR_STEP) {
    const FILLED = Math.round((PERCENT / 100) * BOOT_CONFIG.BAR_CELLS);
    BAR.textContent = BOOT_CONFIG.BAR_LABEL + "[" + BOOT_CONFIG.BAR_ON.repeat(FILLED) + BOOT_CONFIG.BAR_OFF.repeat(BOOT_CONFIG.BAR_CELLS - FILLED) + "] " + String(PERCENT).padStart(3, " ") + "%";
    await wait(BOOT_CONFIG.BAR_STEP_MS);
  }

  window.removeEventListener("keydown", skip);
  window.removeEventListener("pointerdown", skip);
  if (!SKIPPED) {
    await wait(BOOT_CONFIG.HOLD_MS);
    SCREEN.classList.add(BOOT_CONFIG.LEAVING_CLASS);
    await wait(BOOT_CONFIG.OFF_MS);
  }
  SCREEN.classList.add(BOOT_CONFIG.GONE_CLASS);
  ROOT.classList.remove(BOOT_CONFIG.BOOTING_CLASS);
  wait(BOOT_CONFIG.FADE_MS).then(function () { SCREEN.remove(); });
}
