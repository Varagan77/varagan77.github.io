/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-threeAscii-hero.js                         │
│ PURPOSE:   renders a three.js scene into a tiny off-screen   │
│            target, reads its pixels and writes them as       │
│            ASCII characters into #hero-three; a hidden drag  │
│            spins it (no hint shown), else it drifts          │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      vendor/three/three.module.js, measureCharRatio    │
│            and mountPiece (script-asciiGallery-mount.js),    │
│            #hero-three                                       │
│ PROVIDES:  setupThreeAscii                                   │
└──────────────────────────────────────────────────────────────┘
*/

import * as THREE from "../vendor/three/three.module.js";
import { measureCharRatio, mountPiece } from "./script-asciiGallery-mount.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ RAMP runs dark to light. CELL_PX is the character size;      │
│ smaller means more detail and more work per frame.           │
└──────────────────────────────────────────────────────────────┘
*/
const THREE_CONFIG = {
  PRE_ID:         "hero-three",
  FALLBACK_PIECE: "torus-knot",
  RAMP:           " .:-=+*#%@",
  CELL_PX:        9,
  LINE_HEIGHT:    1.15,
  GAMMA:          0.8,
  FPS:            30,
  IDLE_SPIN_X:    0.12,
  IDLE_SPIN_Y:    0.35,
  DRAG_POWER:     0.008,
  FRICTION:       0.94,
  CAMERA_FOV:     40,
  CAMERA_Z:       8.6,
  KNOT: {
    RADIUS:   1.5,
    TUBE:     0.48,
    SEGMENTS: 160,
    SIDES:    24,
    P:        2,
    Q:        3,
  },
  LIGHT: {
    KEY_COLOUR:  0xffffff,
    KEY_POWER:   2.6,
    KEY_POS:     [3, 4, 5],
    RIM_POWER:   1.2,
    RIM_POS:     [-4, -2, -3],
    AMBIENT:     0.12,
  },
};

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_SCENE                                                  │
│ Makes the scene: a torus knot, a key light, a rim light and  │
│ a little ambient light.                                      │
│ Called by: setupThreeAscii.                                  │
└──────────────────────────────────────────────────────────────┘
*/
function buildScene() {
  const SCENE = new THREE.Scene();
  SCENE.background = new THREE.Color(0x000000);
  const K = THREE_CONFIG.KNOT;
  const GEOMETRY = new THREE.TorusKnotGeometry(K.RADIUS, K.TUBE, K.SEGMENTS, K.SIDES, K.P, K.Q);
  const MESH = new THREE.Mesh(GEOMETRY, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  SCENE.add(MESH);
  const L = THREE_CONFIG.LIGHT;
  const KEY = new THREE.DirectionalLight(L.KEY_COLOUR, L.KEY_POWER);
  KEY.position.set(L.KEY_POS[0], L.KEY_POS[1], L.KEY_POS[2]);
  const RIM = new THREE.DirectionalLight(L.KEY_COLOUR, L.RIM_POWER);
  RIM.position.set(L.RIM_POS[0], L.RIM_POS[1], L.RIM_POS[2]);
  SCENE.add(KEY, RIM, new THREE.AmbientLight(L.KEY_COLOUR, L.AMBIENT));
  return { SCENE, MESH };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PIXELS_TO_TEXT                                               │
│ Turns the RGBA pixels of a COLS x ROWS render into lines of  │
│ RAMP characters. WebGL rows come bottom-up, so it reads them │
│ in reverse.                                                  │
│ Called by: drawFrame (inside setupThreeAscii).               │
└──────────────────────────────────────────────────────────────┘
*/
function pixelsToText(PIXELS, COLS, ROWS) {
  const RAMP = THREE_CONFIG.RAMP;
  const TOP = RAMP.length - 1;
  const LINES = new Array(ROWS);
  for (let ROW = 0; ROW < ROWS; ROW++) {
    let LINE = "";
    const BASE = (ROWS - 1 - ROW) * COLS * 4;
    for (let COL = 0; COL < COLS; COL++) {
      const AT = BASE + COL * 4;
      const LUMA = (0.2126 * PIXELS[AT] + 0.7152 * PIXELS[AT + 1] + 0.0722 * PIXELS[AT + 2]) / 255;
      LINE += RAMP[Math.min(TOP, Math.round(Math.pow(LUMA, THREE_CONFIG.GAMMA) * TOP))];
    }
    LINES[ROW] = LINE;
  }
  return LINES.join("\n");
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_DRAG                                                   │
│ Pointer drag on PRE adds spin to STATE; friction slows it    │
│ back to the idle drift.                                      │
│ Called by: setupThreeAscii.                                  │
└──────────────────────────────────────────────────────────────┘
*/
function setupDrag(PRE, STATE) {
  PRE.addEventListener("pointerdown", function (EVENT) {
    STATE.DRAGGING = true;
    STATE.LAST_X = EVENT.clientX;
    STATE.LAST_Y = EVENT.clientY;
    PRE.setPointerCapture(EVENT.pointerId);
    PRE.classList.add("dragging");
  });
  PRE.addEventListener("pointermove", function (EVENT) {
    if (!STATE.DRAGGING) return;
    STATE.SPIN_Y += (EVENT.clientX - STATE.LAST_X) * THREE_CONFIG.DRAG_POWER;
    STATE.SPIN_X += (EVENT.clientY - STATE.LAST_Y) * THREE_CONFIG.DRAG_POWER;
    STATE.LAST_X = EVENT.clientX;
    STATE.LAST_Y = EVENT.clientY;
  });
  function stop() {
    STATE.DRAGGING = false;
    PRE.classList.remove("dragging");
  }
  PRE.addEventListener("pointerup", stop);
  PRE.addEventListener("pointercancel", stop);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_THREE_ASCII                                            │
│ Starts the renderer, sizes the character grid to #hero-three │
│ and runs the frame loop only while it is on screen and the   │
│ tab is visible. Without WebGL it mounts the ascii.rest       │
│ torus-knot piece instead.                                    │
│ Called by: script-main-run.js.                               │
│ Calls:     buildScene, setupDrag, pixelsToText, mountPiece,  │
│            measureCharRatio.                                 │
└──────────────────────────────────────────────────────────────┘
*/
export function setupThreeAscii() {
  const PRE = document.getElementById(THREE_CONFIG.PRE_ID);
  if (!PRE) return;

  let RENDERER;
  try {
    RENDERER = new THREE.WebGLRenderer({ antialias: false });
  } catch (ERROR) {
    console.warn("no WebGL, using the ascii.rest fallback", ERROR);
    mountPiece(PRE.parentElement, THREE_CONFIG.FALLBACK_PIECE, {}, false);
    return;
  }

  const { SCENE, MESH } = buildScene();
  const CAMERA = new THREE.PerspectiveCamera(THREE_CONFIG.CAMERA_FOV, 1, 0.1, 100);
  CAMERA.position.z = THREE_CONFIG.CAMERA_Z;
  const STATE = { DRAGGING: false, LAST_X: 0, LAST_Y: 0, SPIN_X: 0, SPIN_Y: 0 };
  const GRID = { COLS: 0, ROWS: 0, TARGET: null, PIXELS: null };
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;

  PRE.style.fontSize = THREE_CONFIG.CELL_PX + "px";
  setupDrag(PRE, STATE);

  function resize() {
    const CELL_W = THREE_CONFIG.CELL_PX * measureCharRatio(PRE.parentElement);
    const CELL_H = THREE_CONFIG.CELL_PX * THREE_CONFIG.LINE_HEIGHT;
    const COLS = Math.max(10, Math.floor(PRE.clientWidth / CELL_W));
    const ROWS = Math.max(6, Math.floor(PRE.clientHeight / CELL_H));
    if (COLS === GRID.COLS && ROWS === GRID.ROWS) return;
    GRID.COLS = COLS;
    GRID.ROWS = ROWS;
    if (GRID.TARGET) GRID.TARGET.dispose();
    GRID.TARGET = new THREE.WebGLRenderTarget(COLS, ROWS);
    GRID.PIXELS = new Uint8Array(COLS * ROWS * 4);
    CAMERA.aspect = (COLS * CELL_W) / (ROWS * CELL_H);
    CAMERA.updateProjectionMatrix();
    drawFrame(0);
  }

  function drawFrame(DT) {
    if (!STATE.DRAGGING) {
      STATE.SPIN_X *= THREE_CONFIG.FRICTION;
      STATE.SPIN_Y *= THREE_CONFIG.FRICTION;
    }
    const DRIFT = STILL ? 0 : DT;
    MESH.rotation.x += STATE.SPIN_X + THREE_CONFIG.IDLE_SPIN_X * DRIFT;
    MESH.rotation.y += STATE.SPIN_Y + THREE_CONFIG.IDLE_SPIN_Y * DRIFT;
    if (STATE.DRAGGING) {
      STATE.SPIN_X = 0;
      STATE.SPIN_Y = 0;
    }
    RENDERER.setRenderTarget(GRID.TARGET);
    RENDERER.render(SCENE, CAMERA);
    RENDERER.readRenderTargetPixels(GRID.TARGET, 0, 0, GRID.COLS, GRID.ROWS, GRID.PIXELS);
    RENDERER.setRenderTarget(null);
    PRE.textContent = pixelsToText(GRID.PIXELS, GRID.COLS, GRID.ROWS);
  }

  let VISIBLE = false;
  let FRAME_ID = 0;
  let LAST_TIME = 0;

  function tick(NOW) {
    FRAME_ID = requestAnimationFrame(tick);
    const DT = (NOW - LAST_TIME) / 1000;
    if (DT < 1 / THREE_CONFIG.FPS) return;
    LAST_TIME = NOW;
    drawFrame(Math.min(DT, 0.1));
  }

  function run() {
    const GO = VISIBLE && !document.hidden;
    if (GO && !FRAME_ID) {
      LAST_TIME = performance.now();
      FRAME_ID = requestAnimationFrame(tick);
    } else if (!GO && FRAME_ID) {
      cancelAnimationFrame(FRAME_ID);
      FRAME_ID = 0;
    }
  }

  resize();
  new ResizeObserver(function () { requestAnimationFrame(resize); }).observe(PRE);
  new IntersectionObserver(function (ENTRIES) {
    VISIBLE = ENTRIES[ENTRIES.length - 1].isIntersecting;
    run();
  }).observe(PRE);
  document.addEventListener("visibilitychange", run);
}
