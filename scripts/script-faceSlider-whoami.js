/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-faceSlider-whoami.js                       │
│ PURPOSE:   the round face on the whoami page: the real photo │
│            with an ASCII version of the same photo over it,  │
│            and a line you drag to slide between ASCII me     │
│            (left) and real me (right). The ASCII is drawn    │
│            live from the photo, so it lines up exactly and   │
│            takes the current accent colour                   │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      WHOAMI_DATA (data-profile-main.js), makeElement,  │
│            measureCharRatio (script-asciiGallery-mount.js),  │
│            #face-slider, style-whoami-main.css               │
│ PROVIDES:  setupFaceSlider                                   │
└──────────────────────────────────────────────────────────────┘
*/

import { WHOAMI_DATA } from "./data-profile-main.js";
import { makeElement } from "./script-makeElement-main.js";
import { measureCharRatio } from "./script-asciiGallery-mount.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ COLS: characters across the face (more = finer). RAMP runs   │
│ dark to light. CONTRAST / LIFT shape the photo's brightness  │
│ before it becomes characters. START / REST: the slider       │
│ opens fully ASCII, then sweeps to REST when the page pops.   │
│ GRIP: the little arrows on the line that say "slide me".     │
└──────────────────────────────────────────────────────────────┘
*/
const FACE_CONFIG = {
  HOST_ID:      "face-slider",
  GRIP:         "<- ->",
  COLS:         96,
  LINE_HEIGHT:  1,
  RAMP:         "  .,:;=+*#%@",
  CONTRAST:     1.8,
  LIFT:         0.06,
  START:        100,
  REST:         50,
  SWEEP_MS:     1400,
  SWEEP_DELAY:  500,
  SHOW_AT:      0.55,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ LOAD_IMAGE                                                   │
│ The photo as a decoded <img>, as a promise.                  │
│ Called by: setupFaceSlider.                                  │
└──────────────────────────────────────────────────────────────┘
*/
function loadImage(SRC) {
  return new Promise(function (RESOLVE, REJECT) {
    const IMAGE = new Image();
    IMAGE.onload = function () { RESOLVE(IMAGE); };
    IMAGE.onerror = REJECT;
    IMAGE.src = SRC;
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PHOTO_TO_ASCII                                               │
│ Draws the centre square of IMAGE (the same crop the photo    │
│ shows, object-fit: cover) onto a COLS x ROWS canvas and      │
│ turns each pixel's brightness into a RAMP character.         │
│ Called by: drawAscii (inside setupFaceSlider).               │
└──────────────────────────────────────────────────────────────┘
*/
function photoToAscii(IMAGE, COLS, ROWS) {
  const CANVAS = document.createElement("canvas");
  CANVAS.width = COLS;
  CANVAS.height = ROWS;
  const CONTEXT = CANVAS.getContext("2d", { willReadFrequently: true });
  const SIDE = Math.min(IMAGE.naturalWidth, IMAGE.naturalHeight);
  const FROM_X = (IMAGE.naturalWidth - SIDE) / 2;
  const FROM_Y = (IMAGE.naturalHeight - SIDE) / 2;
  CONTEXT.drawImage(IMAGE, FROM_X, FROM_Y, SIDE, SIDE, 0, 0, COLS, ROWS);
  const PIXELS = CONTEXT.getImageData(0, 0, COLS, ROWS).data;
  const RAMP = FACE_CONFIG.RAMP;
  const TOP = RAMP.length - 1;
  let TEXT = "";
  for (let ROW = 0; ROW < ROWS; ROW++) {
    for (let COL = 0; COL < COLS; COL++) {
      const AT = (ROW * COLS + COL) * 4;
      const LUMA = (0.2126 * PIXELS[AT] + 0.7152 * PIXELS[AT + 1] + 0.0722 * PIXELS[AT + 2]) / 255;
      const SHAPED = Math.min(1, Math.max(0, (LUMA - 0.5) * FACE_CONFIG.CONTRAST + 0.5 + FACE_CONFIG.LIFT));
      TEXT += RAMP[Math.round(SHAPED * TOP)];
    }
    TEXT += "\n";
  }
  return TEXT;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_FACE_SLIDER                                            │
│ Builds the photo, the ASCII layer, the line, the <- -> grip  │
│ under the circle (it follows the line) and an invisible      │
│ range input over it all (so mouse, touch and keyboard all    │
│ work). Redraws the ASCII to fit when the face resizes. When  │
│ the face first comes on screen the line sweeps from ASCII to │
│ REST, unless the visitor got there first. No photo: the      │
│ figure hides.                                                │
│ Called by: script-main-run.js.                               │
│ Calls:     loadImage, photoToAscii, measureCharRatio,        │
│            makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
export async function setupFaceSlider() {
  const HOST = document.getElementById(FACE_CONFIG.HOST_ID);
  if (!HOST) return;

  const PHOTO = makeElement("img", "face-photo");
  PHOTO.src = WHOAMI_DATA.PHOTO;
  PHOTO.alt = WHOAMI_DATA.PHOTO_ALT;
  const ASCII = makeElement("pre", "face-ascii");
  ASCII.setAttribute("aria-hidden", "true");
  const LINE = makeElement("div", "face-line");
  const FIGURE = HOST.parentElement;
  const GRIP = makeElement("span", "face-grip", FACE_CONFIG.GRIP);
  GRIP.setAttribute("aria-hidden", "true");
  FIGURE.append(GRIP);
  const RANGE = makeElement("input", "face-range");
  RANGE.type = "range";
  RANGE.min = "0";
  RANGE.max = "100";
  RANGE.value = String(FACE_CONFIG.START);
  RANGE.setAttribute("aria-label", "slide between ASCII me and real me");
  HOST.append(PHOTO, ASCII, LINE, RANGE);

  let TOUCHED = false;
  function place(VALUE) {
    FIGURE.style.setProperty("--FACE_SPLIT", VALUE + "%");
  }
  RANGE.addEventListener("input", function () {
    TOUCHED = true;
    place(RANGE.value);
  });
  place(RANGE.value);

  let IMAGE;
  try {
    IMAGE = await loadImage(WHOAMI_DATA.PHOTO);
  } catch (ERROR) {
    console.warn("face photo missing", ERROR);
    HOST.closest("figure").hidden = true;
    return;
  }

  let LAST_SIZE = 0;
  function drawAscii() {
    const SIZE = HOST.clientWidth;
    if (!SIZE || SIZE === LAST_SIZE) return;
    LAST_SIZE = SIZE;
    const FONT_PX = SIZE / (FACE_CONFIG.COLS * measureCharRatio(HOST));
    const ROWS = Math.round(SIZE / (FONT_PX * FACE_CONFIG.LINE_HEIGHT));
    ASCII.style.fontSize = FONT_PX.toFixed(3) + "px";
    ASCII.style.lineHeight = String(FACE_CONFIG.LINE_HEIGHT);
    ASCII.textContent = photoToAscii(IMAGE, FACE_CONFIG.COLS, ROWS);
  }
  drawAscii();
  new ResizeObserver(function () { requestAnimationFrame(drawAscii); }).observe(HOST);

  function sweep() {
    const STARTED = performance.now() + FACE_CONFIG.SWEEP_DELAY;
    function step(NOW) {
      if (TOUCHED) return;
      const T = Math.min(1, Math.max(0, (NOW - STARTED) / FACE_CONFIG.SWEEP_MS));
      const EASED = 1 - Math.pow(1 - T, 3);
      const VALUE = FACE_CONFIG.START + (FACE_CONFIG.REST - FACE_CONFIG.START) * EASED;
      RANGE.value = String(Math.round(VALUE));
      place(VALUE.toFixed(2));
      if (T < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    RANGE.value = String(FACE_CONFIG.REST);
    place(FACE_CONFIG.REST);
    return;
  }
  const WATCHER = new IntersectionObserver(function (ENTRIES) {
    if (!ENTRIES[ENTRIES.length - 1].isIntersecting) return;
    WATCHER.disconnect();
    sweep();
  }, { threshold: FACE_CONFIG.SHOW_AT });
  WATCHER.observe(HOST);
}
