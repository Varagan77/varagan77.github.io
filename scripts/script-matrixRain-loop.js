/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-matrixRain-loop.js                         │
│ PURPOSE:   draws the falling-character rain behind the       │
│            desktop                                           │
│ LOADED BY: index.html, after script-bootScreen-run.js        │
│ USES:      CONFIG.MATRIX, CONFIG.COLOURS.ACCENT, #matrix     │
│ PROVIDES:  startMatrix                                       │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ MATRIX_DROP_START: how far above the screen drops can start, │
│                    in rows.                                  │
│ MATRIX_RESET_CHANCE: a drop past the bottom restarts when a  │
│ random roll beats this.                                      │
└──────────────────────────────────────────────────────────────┘
*/
const MATRIX_CHARS         = 'アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MATRIX_BRIGHT_COLOUR = '#ffffff';
const MATRIX_MID_COLOUR    = '#ff8c00';
const MATRIX_FADE_RGB      = '8,6,0';
const MATRIX_FONT_FAMILY   = 'monospace';
const MATRIX_COLUMN_GAP    = 2;
const MATRIX_DROP_START    = 60;
const MATRIX_RESET_CHANCE  = 0.975;

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let MATRIX_CANVAS = null;
let MATRIX_CTX    = null;
let MATRIX_DROPS  = [];

/*
┌──────────────────────────────────────────────────────────────┐
│ START_MATRIX                                                 │
│ Sets up the canvas, keeps it full-screen and starts the draw │
│ loop.                                                        │
│ Called by: startAll (script-main-run.js), after boot.        │
│ Calls:     resizeMatrix, resetMatrixDrops, drawMatrixFrame   │
│            every CONFIG.MATRIX.SPEED ms.                     │
└──────────────────────────────────────────────────────────────┘
*/
function startMatrix() {
  MATRIX_CANVAS = document.getElementById('matrix');
  MATRIX_CTX    = MATRIX_CANVAS.getContext('2d');
  MATRIX_CANVAS.style.opacity = CONFIG.MATRIX.OPACITY;

  resizeMatrix();
  window.addEventListener('resize', resizeMatrix);
  resetMatrixDrops();
  window.addEventListener('resize', resetMatrixDrops);

  setInterval(drawMatrixFrame, CONFIG.MATRIX.SPEED);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RESIZE_MATRIX                                                │
│ Makes the canvas the size of the window.                     │
│ Called by: startMatrix, and on window resize.                │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function resizeMatrix() {
  MATRIX_CANVAS.width  = window.innerWidth;
  MATRIX_CANVAS.height = window.innerHeight;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RESET_MATRIX_DROPS                                           │
│ Makes one drop per column, each starting somewhere above the │
│ screen.                                                      │
│ Called by: startMatrix, and on window resize.                │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function resetMatrixDrops() {
  const COLUMN_WIDTH = CONFIG.MATRIX.FONT_SIZE + MATRIX_COLUMN_GAP;
  MATRIX_DROPS = Array.from(
    { length: Math.floor(MATRIX_CANVAS.width / COLUMN_WIDTH) },
    () => Math.random() * -MATRIX_DROP_START
  );
}

/*
┌──────────────────────────────────────────────────────────────┐
│ DRAW_MATRIX_FRAME                                            │
│ Fades the canvas a little, then draws one random character   │
│ per drop and moves every drop down a row.                    │
│ Called by: startMatrix's interval.                           │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function drawMatrixFrame() {
  const SETTINGS     = CONFIG.MATRIX;
  const COLUMN_WIDTH = SETTINGS.FONT_SIZE + MATRIX_COLUMN_GAP;
  MATRIX_CTX.fillStyle = `rgba(${MATRIX_FADE_RGB},${SETTINGS.FADE_ALPHA})`;
  MATRIX_CTX.fillRect(0, 0, MATRIX_CANVAS.width, MATRIX_CANVAS.height);
  MATRIX_CTX.font = `${SETTINGS.FONT_SIZE}px ${MATRIX_FONT_FAMILY}`;
  for (let DROP_INDEX = 0; DROP_INDEX < MATRIX_DROPS.length; DROP_INDEX++) {
    const ROLL = Math.random();
    MATRIX_CTX.fillStyle = ROLL > SETTINGS.BRIGHT_FREQ ? MATRIX_BRIGHT_COLOUR
                         : ROLL > SETTINGS.MID_FREQ    ? MATRIX_MID_COLOUR
                         :                               CONFIG.COLOURS.ACCENT;
    MATRIX_CTX.fillText(
      MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)],
      DROP_INDEX * COLUMN_WIDTH,
      MATRIX_DROPS[DROP_INDEX] * SETTINGS.FONT_SIZE
    );
    if (MATRIX_DROPS[DROP_INDEX] * SETTINGS.FONT_SIZE > MATRIX_CANVAS.height && Math.random() > MATRIX_RESET_CHANCE) {
      MATRIX_DROPS[DROP_INDEX] = 0;
    }
    MATRIX_DROPS[DROP_INDEX]++;
  }
}
