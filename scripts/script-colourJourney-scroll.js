/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-colourJourney-scroll.js                    │
│ PURPOSE:   scroll-linked look: the colours blend from page   │
│            to page (orange > cosmic > cyan), and every page  │
│            fades and drifts in and out as it enters or       │
│            leaves, both ways. Visitors can't change it: the  │
│            journey is the only theme                         │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      the palettes in style-themes-main.css (read from  │
│            a hidden probe), .page sections (data-label) and  │
│            their .doc column, .warp-zone and zoneColourMix   │
│            (script-warpZone-three.js), html[data-mode]       │
│ PROVIDES:  setupColourJourney                                │
└──────────────────────────────────────────────────────────────┘
*/

import { zoneColourMix } from "./script-warpZone-three.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ STOPS: the palette each page wears, by data-label. VARS: the │
│ colour variables that blend. BLEND_ZONE: how much of the     │
│ screen height a page edge travels while colours blend.       │
│ FADE_ZONE: same, for a page fading in or out. FADE_MIN: the  │
│ faintest a page gets. FADE_SHIFT_PX: how far it drifts.      │
└──────────────────────────────────────────────────────────────┘
*/
const JOURNEY_CONFIG = {
  PAGE_SELECTOR: ".page",
  ZONE_SELECTOR: ".warp-zone",
  DOC_SELECTOR:  ".doc",
  STOPS: {
    boot:       "terminal",
    info:       "cosmic",
    projects:   "ice",
    contact:    "ember",
    whoami:     "neo",
    lab:        "ember",
  },
  FALLBACK_STOP: "terminal",
  VARS:          ["--BG", "--BG_2", "--FG", "--ACCENT", "--ACCENT_2", "--ACCENT_DIM", "--MUTED", "--LINE", "--GLOW"],
  BLEND_ZONE:    0.7,
  FADE_ZONE:     0.45,
  FADE_MIN:      0.06,
  FADE_SHIFT_PX: 36,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ CLAMP / SMOOTH / MIX                                         │
│ Small maths helpers: keep 0-1, ease in and out, blend two    │
│ numbers.                                                     │
│ Called by: blendPosition, paintColours, fadePages.           │
└──────────────────────────────────────────────────────────────┘
*/
function clamp(VALUE) {
  return Math.min(1, Math.max(0, VALUE));
}

function smooth(VALUE) {
  const T = clamp(VALUE);
  return T * T * (3 - 2 * T);
}

function mix(FROM, TO, AMOUNT) {
  return FROM + (TO - FROM) * AMOUNT;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PARSE_COLOUR                                                 │
│ "rgb(1, 2, 3)" or "rgba(1, 2, 3, 0.5)" into [r, g, b, a].    │
│ Called by: readPalette.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function parseColour(TEXT) {
  const PARTS = (TEXT.match(/[\d.]+/g) || ["0", "0", "0"]).map(Number);
  return [PARTS[0] || 0, PARTS[1] || 0, PARTS[2] || 0, PARTS.length > 3 ? PARTS[3] : 1];
}

/*
┌──────────────────────────────────────────────────────────────┐
│ READ_PALETTE                                                 │
│ Puts a hidden probe with data-theme=THEME data-mode=MODE in  │
│ the page and reads every VARS colour off it, so the palettes │
│ only live in the CSS.                                        │
│ Called by: loadPalettes.                                     │
│ Calls:     parseColour.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function readPalette(THEME, MODE) {
  const PROBE = document.createElement("div");
  PROBE.dataset.theme = THEME;
  PROBE.dataset.mode = MODE;
  PROBE.hidden = true;
  const SWATCH = document.createElement("span");
  PROBE.append(SWATCH);
  document.body.append(PROBE);
  const PALETTE = {};
  JOURNEY_CONFIG.VARS.forEach(function (VAR_NAME) {
    SWATCH.style.color = "var(" + VAR_NAME + ")";
    PALETTE[VAR_NAME] = parseColour(getComputedStyle(SWATCH).color);
  });
  PROBE.remove();
  return PALETTE;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ LOAD_PALETTES                                                │
│ One palette per page, in page order, for MODE.               │
│ Called by: setupColourJourney (start and on a mode change).  │
│ Calls:     readPalette.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function loadPalettes(PAGES, MODE) {
  const CACHE = {};
  return PAGES.map(function (PAGE) {
    const THEME = JOURNEY_CONFIG.STOPS[PAGE.dataset.label] || JOURNEY_CONFIG.FALLBACK_STOP;
    if (!CACHE[THEME]) CACHE[THEME] = readPalette(THEME, MODE);
    return CACHE[THEME];
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BLEND_POSITION                                               │
│ Where the journey is, as a number: 0 on the first page, 1 on │
│ the second, 1.5 halfway between. With transition zones, each │
│ zone between two pages adds its colour shift, which happens  │
│ late in its animation; without them, each page top           │
│ adds its share as it crosses the middle of the screen.       │
│ Called by: paintColours.                                     │
│ Calls:     smooth, zoneColourMix.                            │
└──────────────────────────────────────────────────────────────┘
*/
function blendPosition(PAGES, ZONES) {
  let POSITION = 0;
  if (ZONES.length) {
    ZONES.slice(0, PAGES.length - 1).forEach(function (ZONE) { POSITION += zoneColourMix(ZONE); });
    return POSITION;
  }
  const SCREEN_H = window.innerHeight;
  const MIDDLE = SCREEN_H / 2;
  for (let INDEX = 1; INDEX < PAGES.length; INDEX++) {
    const EDGE = PAGES[INDEX].getBoundingClientRect().top;
    POSITION += smooth((MIDDLE - EDGE) / (SCREEN_H * JOURNEY_CONFIG.BLEND_ZONE) + 0.5);
  }
  return POSITION;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PAINT_COLOURS                                                │
│ Blends the two palettes either side of the journey position  │
│ and writes every VARS colour onto <html>.                    │
│ Called by: update.                                           │
│ Calls:     blendPosition, mix.                               │
└──────────────────────────────────────────────────────────────┘
*/
function paintColours(PAGES, ZONES, PALETTES) {
  const POSITION = blendPosition(PAGES, ZONES);
  const FROM = PALETTES[Math.min(PALETTES.length - 1, Math.floor(POSITION))];
  const TO = PALETTES[Math.min(PALETTES.length - 1, Math.ceil(POSITION))];
  const AMOUNT = POSITION - Math.floor(POSITION);
  const ROOT = document.documentElement;
  JOURNEY_CONFIG.VARS.forEach(function (VAR_NAME) {
    const A = FROM[VAR_NAME];
    const B = TO[VAR_NAME];
    const RED = Math.round(mix(A[0], B[0], AMOUNT));
    const GREEN = Math.round(mix(A[1], B[1], AMOUNT));
    const BLUE = Math.round(mix(A[2], B[2], AMOUNT));
    const ALPHA = mix(A[3], B[3], AMOUNT).toFixed(3);
    ROOT.style.setProperty(VAR_NAME, "rgba(" + RED + ", " + GREEN + ", " + BLUE + ", " + ALPHA + ")");
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ FADE_PAGES                                                   │
│ Each page's .doc fades and drifts up while its top comes in  │
│ from the bottom of the screen, and fades and drifts up again │
│ while its bottom leaves at the top. Off for reduced motion.  │
│ Called by: update.                                           │
│ Calls:     clamp, smooth, mix.                               │
└──────────────────────────────────────────────────────────────┘
*/
function fadePages(PAGES, STILL) {
  const SCREEN_H = window.innerHeight;
  const ZONE = SCREEN_H * JOURNEY_CONFIG.FADE_ZONE;
  PAGES.forEach(function (PAGE) {
    const DOC = PAGE.querySelector(JOURNEY_CONFIG.DOC_SELECTOR);
    if (!DOC) return;
    if (STILL) {
      DOC.style.opacity = "";
      DOC.style.transform = "";
      return;
    }
    const BOX = PAGE.getBoundingClientRect();
    const ENTER = smooth((SCREEN_H - BOX.top) / ZONE);
    const LEAVE = smooth(BOX.bottom / ZONE);
    const AMOUNT = Math.min(ENTER, LEAVE);
    const SHIFT = ENTER < LEAVE ? (1 - ENTER) * JOURNEY_CONFIG.FADE_SHIFT_PX : -(1 - LEAVE) * JOURNEY_CONFIG.FADE_SHIFT_PX;
    DOC.style.opacity = mix(JOURNEY_CONFIG.FADE_MIN, 1, AMOUNT).toFixed(3);
    DOC.style.transform = "translateY(" + SHIFT.toFixed(1) + "px)";
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_COLOUR_JOURNEY                                         │
│ Reads the palettes, then on every scroll and resize frame    │
│ blends the colours and fades the pages.                      │
│ Called by: script-main-run.js, after the pages are built.    │
│ Calls:     loadPalettes, paintColours, fadePages.            │
└──────────────────────────────────────────────────────────────┘
*/
export function setupColourJourney() {
  const PAGES = Array.from(document.querySelectorAll(JOURNEY_CONFIG.PAGE_SELECTOR));
  const ZONES = Array.from(document.querySelectorAll(JOURNEY_CONFIG.ZONE_SELECTOR))
    .filter(function (ZONE) { return ZONE.offsetHeight > 0; });
  if (!PAGES.length) return;
  const STILL_QUERY = matchMedia("(prefers-reduced-motion: reduce)");
  const PALETTES = loadPalettes(PAGES, document.documentElement.dataset.mode);
  let QUEUED = false;

  function update() {
    QUEUED = false;
    paintColours(PAGES, ZONES, PALETTES);
    fadePages(PAGES, STILL_QUERY.matches);
  }

  function queue() {
    if (QUEUED) return;
    QUEUED = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  STILL_QUERY.addEventListener("change", queue);
  update();
}
