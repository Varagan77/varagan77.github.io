/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-asciiGallery-mount.js                      │
│ PURPOSE:   loads ascii.rest pieces from vendor/ascii-rest,   │
│            draws them as text in a <pre> (so the theme       │
│            colour applies) sized to fit their box; and runs  │
│            the lab page's arcade machine, one piece at a     │
│            time with prev / next                             │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      vendor/ascii-rest/library.js (load),              │
│            vendor/ascii-rest/mount.js (mount), makeElement,  │
│            #arcade, the "arcadestep" event (sent by          │
│            script-statusLine-keys.js for h / l)              │
│ PROVIDES:  measureCharRatio, fitPre, mountPiece, setupArcade │
└──────────────────────────────────────────────────────────────┘
*/

import { load } from "../vendor/ascii-rest/library.js";
import { mount } from "../vendor/ascii-rest/mount.js";
import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ PIECES: the arcade's games, in order. PIECE is the           │
│ ascii.rest name, NOTE says where it could live on the site.  │
└──────────────────────────────────────────────────────────────┘
*/
const ARCADE_CONFIG = {
  ARCADE_ID:     "arcade",
  MARQUEE:       "▓▒░  A S C I I   A R C A D E  ░▒▓",
  PREV_TEXT:     "◄ h",
  NEXT_TEXT:     "l ►",
  LINE_HEIGHT:   1.15,
  MIN_FONT_PX:   3,
  MAX_FONT_PX:   40,
  MEASURE_CHARS: 100,
  MEASURE_FONT:  100,
  PIECES: [
    { PIECE: "synthwave",   NOTE: "neo theme backdrop" },
    { PIECE: "matrix-rain", NOTE: "terminal theme backdrop" },
    { PIECE: "starfield",   NOTE: "cosmic theme backdrop" },
    { PIECE: "galaxy",      NOTE: "cosmic, big" },
    { PIECE: "doom-fire",   NOTE: "ember theme backdrop" },
    { PIECE: "snowfall",    NOTE: "ice theme backdrop" },
    { PIECE: "boot-log",    NOTE: "boot screen" },
    { PIECE: "cpu-meters",  NOTE: "stats" },
    { PIECE: "radar",       NOTE: "stats" },
    { PIECE: "glider-gun",  NOTE: "mini-game idea" },
    { PIECE: "falling-sand", NOTE: "mini-game idea" },
    { PIECE: "maze",        NOTE: "mini-game idea" },
    { PIECE: "cat",         NOTE: "mascot" },
    { PIECE: "fox",         NOTE: "mascot" },
    { PIECE: "glitch",      NOTE: "section titles" },
    { PIECE: "not-found",   NOTE: "404 page" },
  ],
};

/*
┌──────────────────────────────────────────────────────────────┐
│ MEASURE_CHAR_RATIO                                           │
│ Width of one monospace cell divided by the font size, read   │
│ once from a hidden <pre> inside HOST (so it uses the art     │
│ font). Cached for every later call.                          │
│ Called by: fitPre, setupThreeAscii (script-threeAscii-       │
│ hero.js).                                                    │
└──────────────────────────────────────────────────────────────┘
*/
let CHAR_RATIO = 0;

export function measureCharRatio(HOST) {
  if (CHAR_RATIO) return CHAR_RATIO;
  const PROBE = document.createElement("pre");
  PROBE.textContent = "M".repeat(ARCADE_CONFIG.MEASURE_CHARS);
  PROBE.style.position = "absolute";
  PROBE.style.visibility = "hidden";
  PROBE.style.fontSize = ARCADE_CONFIG.MEASURE_FONT + "px";
  HOST.append(PROBE);
  const WIDTH = PROBE.getBoundingClientRect().width;
  PROBE.remove();
  CHAR_RATIO = WIDTH / (ARCADE_CONFIG.MEASURE_CHARS * ARCADE_CONFIG.MEASURE_FONT) || 0.55;
  return CHAR_RATIO;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ FIT_PRE                                                      │
│ Sets PRE's font size so COLS x ROWS characters fill HOST:    │
│ by width, and by height too when USE_HEIGHT. Keeps doing so  │
│ on resize. Returns a function that stops watching.           │
│ Called by: mountPiece, setupBanner (script-asciiBanner-      │
│ hero.js).                                                    │
│ Calls:     measureCharRatio.                                 │
└──────────────────────────────────────────────────────────────┘
*/
export function fitPre(HOST, PRE, COLS, ROWS, USE_HEIGHT) {
  function resize() {
    const RATIO = measureCharRatio(HOST);
    const STYLE = getComputedStyle(HOST);
    const INNER_W = HOST.clientWidth - parseFloat(STYLE.paddingLeft) - parseFloat(STYLE.paddingRight);
    const INNER_H = HOST.clientHeight - parseFloat(STYLE.paddingTop) - parseFloat(STYLE.paddingBottom);
    let SIZE = INNER_W / (COLS * RATIO);
    if (USE_HEIGHT && INNER_H > 0) SIZE = Math.min(SIZE, INNER_H / (ROWS * ARCADE_CONFIG.LINE_HEIGHT));
    SIZE = Math.max(ARCADE_CONFIG.MIN_FONT_PX, Math.min(ARCADE_CONFIG.MAX_FONT_PX, SIZE));
    PRE.style.fontSize = SIZE.toFixed(2) + "px";
  }
  resize();
  const OBSERVER = new ResizeObserver(function () { requestAnimationFrame(resize); });
  OBSERVER.observe(HOST);
  return function () { OBSERVER.disconnect(); };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MOUNT_PIECE                                                  │
│ Loads ascii.rest piece NAME, draws it into a new <pre> in    │
│ HOST with OPTIONS, and fits it. ascii.rest pauses it when    │
│ off screen. Returns a function that stops it for good.       │
│ Called by: setupArcade, buildProjects,                       │
│            setupThreeAscii (fallback when WebGL is missing). │
│ Calls:     load[NAME] (library.js), mount (mount.js),        │
│            fitPre.                                           │
└──────────────────────────────────────────────────────────────┘
*/
export async function mountPiece(HOST, NAME, OPTIONS, USE_HEIGHT) {
  const PIECE = await load[NAME]();
  const PRE = document.createElement("pre");
  PRE.setAttribute("role", "img");
  PRE.setAttribute("aria-label", NAME);
  HOST.replaceChildren(PRE);
  const STOP_ART = mount(PRE, PIECE, OPTIONS || {});
  const STOP_FIT = fitPre(HOST, PRE, PIECE.meta.cols || 80, PIECE.meta.rows || 24, USE_HEIGHT);
  return function () {
    STOP_ART();
    STOP_FIT();
  };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_ARCADE                                                 │
│ Builds the cabinet (marquee, screen, controls, note) in      │
│ #arcade and shows one piece at a time. The arrow buttons and │
│ the "arcadestep" event (h / l keys) move through PIECES;     │
│ the old piece is stopped before the next one starts.         │
│ Called by: script-main-run.js.                               │
│ Calls:     makeElement, mountPiece.                          │
└──────────────────────────────────────────────────────────────┘
*/
export function setupArcade() {
  const ARCADE = document.getElementById(ARCADE_CONFIG.ARCADE_ID);
  if (!ARCADE) return;
  const CABINET = makeElement("div", "arcade-cabinet reveal");
  const MARQUEE = makeElement("div", "arcade-marquee", ARCADE_CONFIG.MARQUEE);
  const SCREEN = makeElement("div", "arcade-screen art-fit");
  const CONTROLS = makeElement("div", "arcade-controls");
  const PREV = makeElement("button", "arcade-button", ARCADE_CONFIG.PREV_TEXT);
  const NEXT = makeElement("button", "arcade-button", ARCADE_CONFIG.NEXT_TEXT);
  PREV.type = "button";
  NEXT.type = "button";
  PREV.setAttribute("aria-label", "previous piece");
  NEXT.setAttribute("aria-label", "next piece");
  const LABEL = makeElement("span", "arcade-label");
  CONTROLS.append(PREV, LABEL, NEXT);
  const NOTE = makeElement("div", "arcade-note dim");
  CABINET.append(MARQUEE, SCREEN, CONTROLS, NOTE);
  ARCADE.append(CABINET);

  const TOTAL = ARCADE_CONFIG.PIECES.length;
  let INDEX = 0;
  let STOP = null;
  let TOKEN = 0;

  async function show(NEW_INDEX) {
    INDEX = (NEW_INDEX + TOTAL) % TOTAL;
    const ENTRY = ARCADE_CONFIG.PIECES[INDEX];
    const MY_TOKEN = ++TOKEN;
    LABEL.textContent = "[ " + String(INDEX + 1).padStart(2, "0") + "/" + String(TOTAL).padStart(2, "0") + " ] " + ENTRY.PIECE;
    NOTE.textContent = "// " + ENTRY.NOTE;
    if (STOP) STOP();
    STOP = null;
    try {
      const NEW_STOP = await mountPiece(SCREEN, ENTRY.PIECE, {}, true);
      if (MY_TOKEN !== TOKEN) NEW_STOP();
      else STOP = NEW_STOP;
    } catch (ERROR) {
      SCREEN.textContent = "could not load " + ENTRY.PIECE;
      console.warn(ERROR);
    }
  }

  PREV.addEventListener("click", function () { show(INDEX - 1); });
  NEXT.addEventListener("click", function () { show(INDEX + 1); });
  document.addEventListener("arcadestep", function (EVENT) { show(INDEX + EVENT.detail.STEP); });
  show(0);
}
