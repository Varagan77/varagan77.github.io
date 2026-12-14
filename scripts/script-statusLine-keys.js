/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-statusLine-keys.js                         │
│ PURPOSE:   the vim/tmux-style status line pinned to the      │
│            bottom: the only controls on the site. Shows a    │
│            NORMAL badge, the page list (current one lit)     │
│            and a clock; the pages are clickable, and the     │
│            keyboard works too (j k g G 0-9 ?)                │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      .page sections (data-label), makeElement, jumpTo  │
│            (script-bootSequence-intro.js: page jumps fly     │
│            through the zones), the "pagechange" event (from  │
│            script-sectionNav-scroll.js), #status-line        │
│ PROVIDES:  setupStatusLine                                   │
└──────────────────────────────────────────────────────────────┘
*/

import { makeElement } from "./script-makeElement-main.js";
import { jumpTo } from "./script-bootSequence-intro.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ KEYS: what each key does. HELP: the lines in the ? panel.    │
└──────────────────────────────────────────────────────────────┘
*/
const STATUS_CONFIG = {
  LINE_ID:       "status-line",
  PAGE_SELECTOR: ".page",
  BADGE:         "NORMAL",
  CLOCK_MS:      15000,
  HINT:          "? keys",
  KEYS: {
    NEXT:   "j",
    PREV:   "k",
    HELP:   "?",
    CLOSE:  "Escape",
    TOP:    "g",
    BOTTOM: "G",
  },
  HELP: [
    ["j / k",  "next / previous page"],
    ["0 - 9",  "jump to a page"],
    ["g / G",  "first / last page"],
    ["?",      "this help (esc to close)"],
  ],
};

/*
┌──────────────────────────────────────────────────────────────┐
│ MAKE_SEGMENT                                                 │
│ A clickable status line part (a button) with TEXT.           │
│ Called by: setupStatusLine.                                  │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function makeSegment(CLASS_NAME, TEXT, LABEL) {
  const SEGMENT = makeElement("button", "seg " + CLASS_NAME, TEXT);
  SEGMENT.type = "button";
  if (LABEL) SEGMENT.setAttribute("aria-label", LABEL);
  return SEGMENT;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_HELP                                                   │
│ The key list panel that opens above the status line.         │
│ Called by: setupStatusLine.                                  │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildHelp() {
  const PANEL = makeElement("div", "status-help");
  PANEL.hidden = true;
  PANEL.append(makeElement("div", "status-help-title", ":help keys"));
  STATUS_CONFIG.HELP.forEach(function (ROW) {
    const LINE = makeElement("div", "status-help-row");
    LINE.append(makeElement("kbd", "", ROW[0]), makeElement("span", "", ROW[1]));
    PANEL.append(LINE);
  });
  return PANEL;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_STATUS_LINE                                            │
│ Builds the status line, keeps the page list and clock up to  │
│ date, and wires clicks and keys.                             │
│ Called by: script-main-run.js, before setupSectionNav.       │
│ Calls:     makeSegment, buildHelp, makeElement, jumpTo.      │
└──────────────────────────────────────────────────────────────┘
*/
export function setupStatusLine() {
  const LINE = document.getElementById(STATUS_CONFIG.LINE_ID);
  if (!LINE) return;
  const PAGES = Array.from(document.querySelectorAll(STATUS_CONFIG.PAGE_SELECTOR));
  let CURRENT = 0;

  const BADGE = makeElement("span", "seg badge", STATUS_CONFIG.BADGE);
  const LIST = makeElement("span", "seg-list");
  const PAGE_BUTTONS = PAGES.map(function (PAGE, INDEX) {
    const BUTTON = makeSegment("page-seg", "", "go to " + PAGE.dataset.label);
    BUTTON.append(makeElement("span", "seg-num", INDEX + ":"), makeElement("span", "seg-label", PAGE.dataset.label));
    BUTTON.addEventListener("click", function () { goTo(INDEX); });
    LIST.append(BUTTON);
    return BUTTON;
  });
  const FILL = makeElement("span", "seg-fill");
  const HINT = makeSegment("hint", STATUS_CONFIG.HINT, "show keyboard help");
  const CLOCK = makeElement("span", "seg clock");
  const HELP = buildHelp();
  LINE.append(BADGE, LIST, FILL, HINT, CLOCK);
  document.body.append(HELP);

  function paint() {
    PAGE_BUTTONS.forEach(function (BUTTON, INDEX) {
      BUTTON.classList.toggle("active", INDEX === CURRENT);
      if (INDEX === CURRENT) BUTTON.setAttribute("aria-current", "page");
      else BUTTON.removeAttribute("aria-current");
    });
  }

  function tickClock() {
    const NOW = new Date();
    CLOCK.textContent = String(NOW.getHours()).padStart(2, "0") + ":" + String(NOW.getMinutes()).padStart(2, "0");
  }

  function goTo(INDEX) {
    const SAFE_INDEX = Math.max(0, Math.min(PAGES.length - 1, INDEX));
    if (SAFE_INDEX === CURRENT && INDEX !== CURRENT) return;
    jumpTo(PAGES[SAFE_INDEX]);
  }

  function toggleHelp(FORCE) {
    HELP.hidden = FORCE === undefined ? !HELP.hidden : !FORCE;
  }

  HINT.addEventListener("click", function () { toggleHelp(); });

  document.addEventListener("pagechange", function (EVENT) {
    CURRENT = EVENT.detail.INDEX;
    paint();
  });

  document.addEventListener("keydown", function (EVENT) {
    if (EVENT.ctrlKey || EVENT.metaKey || EVENT.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(EVENT.target.tagName)) return;
    const K = STATUS_CONFIG.KEYS;
    const KEY = EVENT.key;
    let HANDLED = true;
    if (KEY === K.NEXT) goTo(CURRENT + 1);
    else if (KEY === K.PREV) goTo(CURRENT - 1);
    else if (KEY === K.TOP) goTo(0);
    else if (KEY === K.BOTTOM) goTo(PAGES.length - 1);
    else if (/^[0-9]$/.test(KEY) && Number(KEY) < PAGES.length) goTo(Number(KEY));
    else if (KEY === K.HELP) toggleHelp();
    else if (KEY === K.CLOSE) toggleHelp(false);
    else HANDLED = false;
    if (HANDLED) EVENT.preventDefault();
  });

  paint();
  tickClock();
  setInterval(tickClock, STATUS_CONFIG.CLOCK_MS);
}
