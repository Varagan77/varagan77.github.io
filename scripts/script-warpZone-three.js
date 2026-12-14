/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-warpZone-three.js                          │
│ PURPOSE:   the ASCII transition zones between pages. Each    │
│            .warp-zone is an empty stretch of scroll; while   │
│            you pass it, a full-screen stage takes over: it   │
│            fades in over the page, plays its three.js scene  │
│            (drawn as line-art ASCII, - | / \) as you scroll, │
│            the colours shift, then it fades out to the next  │
│            page. HUD lines pop in along the way              │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      vendor/three/three.module.js, WARP_SCENES         │
│            (script-warpScenes-three.js), measureCharRatio    │
│            (script-asciiGallery-mount.js), makeElement,      │
│            .warp-zone[data-scene], style-warpZone-main.css   │
│ PROVIDES:  setupWarpZones, zoneColourMix                     │
└──────────────────────────────────────────────────────────────┘
*/

import * as THREE from "../vendor/three/three.module.js";
import { WARP_SCENES } from "./script-warpScenes-three.js";
import { measureCharRatio } from "./script-asciiGallery-mount.js";
import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ CELL_PX: character size (smaller = more detail, more work).  │
│ LUMA_ON: how bright a pixel must be to print. FILL_AT: lit   │
│ neighbours above which a cell is "solid" and uses RAMP       │
│ instead of a line character. DOTS_W: where HUD values line   │
│ up. STILL_P: the frame shown with reduced motion.            │
│ The pass through a zone runs 0-1, from its top entering the  │
│ screen to its bottom leaving it. FADE_IN / FADE_OUT: where   │
│ the stage fades in and out. SCENE: the part the scene plays  │
│ over. COLOUR: where the colours shift to the next page's.    │
│ ZOOM: how much bigger the stage starts and ends (it settles  │
│ in and pushes past you). PHONE_QUERY: screens where the      │
│ zones are skipped (no WebGL; style-warpZone-main.css turns   │
│ them into short colour bands at the same width).             │
│ PHONE_COLOUR: COLOUR for those bands, centred on the band    │
│ crossing the middle of the screen.                           │
└──────────────────────────────────────────────────────────────┘
*/
const ZONE_CONFIG = {
  PHONE_QUERY:   "(max-width: 760px)",
  PHONE_COLOUR:  [0.3, 0.7],
  FADE_IN:       [0.05, 0.2],
  FADE_OUT:      [0.82, 0.96],
  SCENE:         [0.05, 0.96],
  COLOUR:        [0.6, 0.86],
  ZOOM:          0.12,
  ZONE_SELECTOR: ".warp-zone",
  STAGE_CLASS:   "zone-stage",
  PRE_CLASS:     "zone-pre",
  HUD_CLASS:     "zone-hud",
  CELL_PX:       12,
  LINE_HEIGHT:   1.15,
  LUMA_ON:       0.1,
  FILL_AT:       7,
  RAMP:          ".:+*#",
  DOT_DIM:       ".",
  DOT_BRIGHT:    "*",
  BRIGHT:        0.55,
  LINES:         { FLAT: "-", STEEP: "|", FALL: "\\", RISE: "/" },
  DOTS_W:        16,
  FPS:           40,
  STILL_P:       0.5,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ CLAMP / SMOOTH / WITHIN                                      │
│ Keep a number in 0-1; ease it; where VALUE sits inside the   │
│ [FROM, TO] RANGE, as 0-1.                                    │
│ Called by: the functions below.                              │
└──────────────────────────────────────────────────────────────┘
*/
function clamp(VALUE) {
  return Math.min(1, Math.max(0, VALUE));
}

function smooth(VALUE) {
  const X = clamp(VALUE);
  return X * X * (3 - 2 * X);
}

function within(VALUE, RANGE) {
  return clamp((VALUE - RANGE[0]) / (RANGE[1] - RANGE[0]));
}

/*
┌──────────────────────────────────────────────────────────────┐
│ ZONE_PASS                                                    │
│ How far the visitor is through ZONE: 0 as its top enters the │
│ bottom of the screen, 1 as its bottom leaves the top (or, at │
│ the end of the page, when the page can't scroll further).    │
│ Called by: zoneColourMix, paintStage, setupWarpZones.        │
│ Calls:     clamp.                                            │
└──────────────────────────────────────────────────────────────┘
*/
function zonePass(ZONE) {
  const BOX = ZONE.getBoundingClientRect();
  const SCREEN_H = window.innerHeight;
  const LEFT = document.documentElement.scrollHeight - (BOX.top + window.scrollY);
  return clamp((SCREEN_H - BOX.top) / Math.max(1, Math.min(BOX.height + SCREEN_H, LEFT)));
}

/*
┌──────────────────────────────────────────────────────────────┐
│ ZONE_COLOUR_MIX                                              │
│ How far ZONE's colour shift has gone (0 = the page before,   │
│ 1 = the page after): it happens late in the scene, inside    │
│ the COLOUR range of the pass (PHONE_COLOUR on phones).       │
│ Called by: script-colourJourney-scroll.js.                   │
│ Calls:     zonePass, within, smooth.                         │
└──────────────────────────────────────────────────────────────┘
*/
export function zoneColourMix(ZONE) {
  const RANGE = matchMedia(ZONE_CONFIG.PHONE_QUERY).matches ? ZONE_CONFIG.PHONE_COLOUR : ZONE_CONFIG.COLOUR;
  return smooth(within(zonePass(ZONE), RANGE));
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PAINT_STAGE                                                  │
│ Fades zone Z's stage in and out by its pass, zooming it      │
│ slightly as it does; hidden altogether at zero. A zone with  │
│ data-hold="end" (the last one) never fades out.              │
│ Called by: setupWarpZones (on scroll and each frame).        │
│ Calls:     zonePass, within, smooth.                         │
└──────────────────────────────────────────────────────────────┘
*/
function paintStage(Z) {
  const PASS = zonePass(Z.ZONE);
  const IN = smooth(within(PASS, ZONE_CONFIG.FADE_IN));
  const OUT = Z.ZONE.dataset.hold === "end" ? 0 : smooth(within(PASS, ZONE_CONFIG.FADE_OUT));
  const OPACITY = Math.min(IN, 1 - OUT);
  if (Math.abs(OPACITY - Z.OPACITY) < 0.002) return;
  Z.OPACITY = OPACITY;
  const ZOOM = 1 + ZONE_CONFIG.ZOOM * (1 - IN) + ZONE_CONFIG.ZOOM * 0.5 * OUT;
  Z.STAGE.style.opacity = OPACITY.toFixed(3);
  Z.STAGE.style.transform = "scale(" + ZOOM.toFixed(4) + ")";
  Z.STAGE.style.visibility = OPACITY > 0 ? "visible" : "hidden";
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PIXELS_TO_LINE_ART                                           │
│ Turns a COLS x ROWS render into text. A lit cell looks at    │
│ its eight neighbours: if they run left-right it prints "-",  │
│ up-down "|", diagonally "\" or "/". Lone cells are dots,     │
│ crowded cells use RAMP by brightness. WebGL rows come        │
│ bottom-up, so they're read in reverse.                       │
│ Called by: drawZone.                                         │
└──────────────────────────────────────────────────────────────┘
*/
function pixelsToLineArt(PIXELS, COLS, ROWS, LUMA) {
  for (let ROW = 0; ROW < ROWS; ROW++) {
    const FROM = (ROWS - 1 - ROW) * COLS * 4;
    for (let COL = 0; COL < COLS; COL++) {
      const AT = FROM + COL * 4;
      LUMA[ROW * COLS + COL] = (0.2126 * PIXELS[AT] + 0.7152 * PIXELS[AT + 1] + 0.0722 * PIXELS[AT + 2]) / 255;
    }
  }
  const ON = ZONE_CONFIG.LUMA_ON;
  const LINES = ZONE_CONFIG.LINES;
  const RAMP = ZONE_CONFIG.RAMP;
  function lit(COL, ROW) {
    return COL >= 0 && COL < COLS && ROW >= 0 && ROW < ROWS && LUMA[ROW * COLS + COL] > ON ? 1 : 0;
  }
  let TEXT = "";
  for (let ROW = 0; ROW < ROWS; ROW++) {
    for (let COL = 0; COL < COLS; COL++) {
      const VALUE = LUMA[ROW * COLS + COL];
      if (VALUE <= ON) { TEXT += " "; continue; }
      const FLAT = lit(COL - 1, ROW) + lit(COL + 1, ROW);
      const STEEP = lit(COL, ROW - 1) + lit(COL, ROW + 1);
      const FALL = lit(COL - 1, ROW - 1) + lit(COL + 1, ROW + 1);
      const RISE = lit(COL + 1, ROW - 1) + lit(COL - 1, ROW + 1);
      const TOTAL = FLAT + STEEP + FALL + RISE;
      if (TOTAL >= ZONE_CONFIG.FILL_AT) {
        TEXT += RAMP[Math.min(RAMP.length - 1, Math.floor(VALUE * RAMP.length))];
      } else if (TOTAL === 0) {
        TEXT += VALUE > ZONE_CONFIG.BRIGHT ? ZONE_CONFIG.DOT_BRIGHT : ZONE_CONFIG.DOT_DIM;
      } else {
        const BEST = Math.max(FLAT, STEEP, FALL, RISE);
        TEXT += BEST === FLAT ? LINES.FLAT : BEST === STEEP ? LINES.STEEP : BEST === FALL ? LINES.FALL : LINES.RISE;
      }
    }
    TEXT += "\n";
  }
  return TEXT;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_HUD                                                    │
│ The zone's HUD: a title and one hidden line per HUD entry,   │
│ "label ........ value".                                      │
│ Called by: buildZone.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildHud(STAGE, SCENE) {
  const HUD = makeElement("div", ZONE_CONFIG.HUD_CLASS);
  const BOX = makeElement("div", "zone-hud-box");
  BOX.append(makeElement("div", "hud-title", "// " + SCENE.TITLE));
  const LINES = SCENE.HUD.map(function (ENTRY) {
    const LINE = makeElement("div", "hud-line");
    const LABEL = ENTRY.VALUE === "" ? ENTRY.LABEL : (ENTRY.LABEL + " ").padEnd(ZONE_CONFIG.DOTS_W, ".") + " ";
    const VALUE = makeElement("span", "hud-value");
    LINE.append(makeElement("span", "hud-label", LABEL), VALUE);
    BOX.append(LINE);
    return { ENTRY: ENTRY, LINE: LINE, VALUE: VALUE, SHOWN: false };
  });
  HUD.append(BOX);
  STAGE.append(HUD);
  return LINES;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ UPDATE_HUD                                                   │
│ Pops each HUD line in once P passes its AT (and hides it     │
│ again when scrolling back), and refreshes live values.       │
│ Called by: drawZone.                                         │
└──────────────────────────────────────────────────────────────┘
*/
function updateHud(LINES, P) {
  LINES.forEach(function (ITEM) {
    const SHOW = P >= ITEM.ENTRY.AT;
    if (SHOW !== ITEM.SHOWN) {
      ITEM.SHOWN = SHOW;
      ITEM.LINE.classList.toggle("pop", SHOW);
    }
    if (!SHOW) return;
    const VALUE = typeof ITEM.ENTRY.VALUE === "function" ? ITEM.ENTRY.VALUE(P) : ITEM.ENTRY.VALUE;
    if (ITEM.VALUE.textContent !== VALUE) ITEM.VALUE.textContent = VALUE;
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_ZONE                                                   │
│ Fills one .warp-zone: a full-screen stage (hidden until its  │
│ pass) with the ASCII <pre> and the HUD, and its scene from   │
│ WARP_SCENES.                                                 │
│ Called by: setupWarpZones.                                   │
│ Calls:     buildHud, makeElement.                            │
└──────────────────────────────────────────────────────────────┘
*/
function buildZone(ZONE) {
  const BUILD = WARP_SCENES[ZONE.dataset.scene];
  if (!BUILD) return null;
  const STAGE = makeElement("div", ZONE_CONFIG.STAGE_CLASS);
  const PRE = makeElement("pre", ZONE_CONFIG.PRE_CLASS);
  PRE.setAttribute("aria-hidden", "true");
  PRE.style.fontSize = ZONE_CONFIG.CELL_PX + "px";
  PRE.style.lineHeight = String(ZONE_CONFIG.LINE_HEIGHT);
  STAGE.append(PRE);
  ZONE.append(STAGE);
  const SCENE = BUILD();
  return {
    ZONE: ZONE, STAGE: STAGE, PRE: PRE, SCENE: SCENE,
    HUD: buildHud(STAGE, SCENE),
    COLS: 0, ROWS: 0, TARGET: null, PIXELS: null, LUMA: null, VISIBLE: false, OPACITY: -1,
  };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SIZE_ZONE                                                    │
│ Matches the render target to how many characters fit the     │
│ stage, and the camera to its shape.                          │
│ Called by: setupWarpZones (start and on resize).             │
│ Calls:     measureCharRatio.                                 │
└──────────────────────────────────────────────────────────────┘
*/
function sizeZone(Z) {
  const CELL_W = ZONE_CONFIG.CELL_PX * measureCharRatio(Z.STAGE);
  const CELL_H = ZONE_CONFIG.CELL_PX * ZONE_CONFIG.LINE_HEIGHT;
  const COLS = Math.max(20, Math.ceil(Z.STAGE.clientWidth / CELL_W));
  const ROWS = Math.max(10, Math.ceil(Z.STAGE.clientHeight / CELL_H));
  if (COLS === Z.COLS && ROWS === Z.ROWS) return;
  Z.COLS = COLS;
  Z.ROWS = ROWS;
  if (Z.TARGET) Z.TARGET.dispose();
  Z.TARGET = new THREE.WebGLRenderTarget(COLS, ROWS);
  Z.PIXELS = new Uint8Array(COLS * ROWS * 4);
  Z.LUMA = new Float32Array(COLS * ROWS);
  Z.SCENE.CAMERA.aspect = (COLS * CELL_W) / (ROWS * CELL_H);
  Z.SCENE.CAMERA.updateProjectionMatrix();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ DRAW_ZONE                                                    │
│ One frame of zone Z at progress P and time T: moves the      │
│ scene, renders it small, prints it as ASCII, updates HUD.    │
│ Called by: setupWarpZones (frame loop, or once when still).  │
│ Calls:     pixelsToLineArt, updateHud.                       │
└──────────────────────────────────────────────────────────────┘
*/
function drawZone(RENDERER, Z, P, T) {
  Z.SCENE.UPDATE(P, T);
  RENDERER.setRenderTarget(Z.TARGET);
  RENDERER.render(Z.SCENE.SCENE, Z.SCENE.CAMERA);
  RENDERER.readRenderTargetPixels(Z.TARGET, 0, 0, Z.COLS, Z.ROWS, Z.PIXELS);
  RENDERER.setRenderTarget(null);
  Z.PRE.textContent = pixelsToLineArt(Z.PIXELS, Z.COLS, Z.ROWS, Z.LUMA);
  updateHud(Z.HUD, P);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_WARP_ZONES                                             │
│ Builds every zone, fades the stages on scroll, and draws the │
│ zones being passed every frame (capped at FPS), none when    │
│ none are. Reduced motion: one still frame each, shown in     │
│ place (CSS). No WebGL: the zones stay empty. Phones: nothing │
│ is built at all (the zones are CSS colour bands there).      │
│ Called by: script-main-run.js.                               │
│ Calls:     buildZone, sizeZone, drawZone, paintStage,        │
│            zonePass, within.                                 │
└──────────────────────────────────────────────────────────────┘
*/
export function setupWarpZones() {
  const ZONE_ELEMENTS = Array.from(document.querySelectorAll(ZONE_CONFIG.ZONE_SELECTOR));
  if (!ZONE_ELEMENTS.length) return;
  if (matchMedia(ZONE_CONFIG.PHONE_QUERY).matches) return;
  let RENDERER;
  try {
    RENDERER = new THREE.WebGLRenderer({ antialias: false });
  } catch (ERROR) {
    console.warn("no WebGL, the transition zones stay empty", ERROR);
    return;
  }
  const ZONES = ZONE_ELEMENTS.map(buildZone).filter(Boolean);
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let FRAME_ID = 0;
  let LAST_TIME = 0;

  function drawStill() {
    ZONES.forEach(function (Z) { drawZone(RENDERER, Z, ZONE_CONFIG.STILL_P, 0); });
  }

  function tick(NOW) {
    FRAME_ID = requestAnimationFrame(tick);
    if (NOW - LAST_TIME < 1000 / ZONE_CONFIG.FPS) return;
    LAST_TIME = NOW;
    const T = NOW / 1000;
    ZONES.forEach(function (Z) {
      if (!Z.VISIBLE) return;
      paintStage(Z);
      if (Z.OPACITY > 0) drawZone(RENDERER, Z, within(zonePass(Z.ZONE), ZONE_CONFIG.SCENE), T);
    });
  }

  function paintAll() {
    if (!STILL) ZONES.forEach(paintStage);
  }

  function run() {
    const GO = !STILL && !document.hidden && ZONES.some(function (Z) { return Z.VISIBLE; });
    if (GO && !FRAME_ID) FRAME_ID = requestAnimationFrame(tick);
    else if (!GO && FRAME_ID) {
      cancelAnimationFrame(FRAME_ID);
      FRAME_ID = 0;
    }
  }

  function resizeAll() {
    ZONES.forEach(sizeZone);
    if (STILL) drawStill();
  }

  resizeAll();
  paintAll();
  window.addEventListener("resize", function () { requestAnimationFrame(resizeAll); });
  window.addEventListener("scroll", paintAll, { passive: true });
  const WATCHER = new IntersectionObserver(function (ENTRIES) {
    ENTRIES.forEach(function (ENTRY) {
      const Z = ZONES.find(function (ITEM) { return ITEM.ZONE === ENTRY.target; });
      if (Z) Z.VISIBLE = ENTRY.isIntersecting;
    });
    run();
  });
  ZONES.forEach(function (Z) { WATCHER.observe(Z.ZONE); });
  document.addEventListener("visibilitychange", run);
}
