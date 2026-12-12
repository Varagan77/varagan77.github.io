/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-donutSpin-loop.js                          │
│ PURPOSE:   spins the ASCII donut in the middle of the        │
│            desktop                                           │
│ LOADED BY: index.html, after script-loadWeather-main.js      │
│ USES:      CONFIG.DONUT, #donut-pre, #donut-btn              │
│ PROVIDES:  setupDonut, startDonut                            │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ TUBE/RING radius and DISTANCE shape the donut; the STEPs set │
│ how many points are drawn (smaller = denser, slower).        │
└──────────────────────────────────────────────────────────────┘
*/
const DONUT_TUBE_RADIUS = 1;
const DONUT_RING_RADIUS = 2;
const DONUT_DISTANCE    = 5;
const DONUT_THETA_STEP  = 0.07;
const DONUT_PHI_STEP    = 0.02;
const DONUT_FULL_TURN   = 6.2832;
const DONUT_LIGHT_SCALE = 0.707;
const DONUT_START_A     = 1.57;
const DONUT_PAUSE_TEXT  = '⏸ PAUSE';
const DONUT_RESUME_TEXT = '▶ RESUME';

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let DONUT_ANGLE_A  = DONUT_START_A;
let DONUT_ANGLE_B  = 0;
let DONUT_PLAYING  = true;
let DONUT_FRAME_ID = null;
let DONUT_PRE      = null;

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_DONUT                                                  │
│ Finds #donut-pre and wires #donut-btn to pause and resume.   │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     startDonut (on resume).                           │
└──────────────────────────────────────────────────────────────┘
*/
function setupDonut() {
  DONUT_PRE = document.getElementById('donut-pre');
  const BUTTON = document.getElementById('donut-btn');
  BUTTON.textContent = DONUT_PAUSE_TEXT;
  BUTTON.addEventListener('click', () => {
    DONUT_PLAYING = !DONUT_PLAYING;
    BUTTON.textContent = DONUT_PLAYING ? DONUT_PAUSE_TEXT : DONUT_RESUME_TEXT;
    if (DONUT_PLAYING) startDonut(); else cancelAnimationFrame(DONUT_FRAME_ID);
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ START_DONUT                                                  │
│ Draws one frame, turns the donut and asks for the next frame │
│ while playing.                                               │
│ Called by: startAll (script-main-run.js), the pause button,  │
│            itself.                                           │
│ Calls:     renderDonut.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function startDonut() {
  DONUT_PRE.textContent = renderDonut(DONUT_ANGLE_A, DONUT_ANGLE_B);
  DONUT_ANGLE_A += CONFIG.DONUT.SPEED_A;
  DONUT_ANGLE_B += CONFIG.DONUT.SPEED_B;
  if (DONUT_PLAYING) DONUT_FRAME_ID = requestAnimationFrame(startDonut);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RENDER_DONUT                                                 │
│ Returns the donut at rotation ANGLE_A/ANGLE_B as COLS x ROWS │
│ text, lit with CONFIG.DONUT.CHARS.                           │
│ Called by: startDonut.                                       │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function renderDonut(ANGLE_A, ANGLE_B) {
  const COLS     = CONFIG.DONUT.COLS;
  const ROWS     = CONFIG.DONUT.ROWS;
  const CHARS    = CONFIG.DONUT.CHARS;
  const SCALE    = COLS * DONUT_DISTANCE * 2 / (8 * (DONUT_TUBE_RADIUS + DONUT_RING_RADIUS));
  const COS_A    = Math.cos(ANGLE_A);
  const SIN_A    = Math.sin(ANGLE_A);
  const COS_B    = Math.cos(ANGLE_B);
  const SIN_B    = Math.sin(ANGLE_B);
  const OUTPUT   = new Array(COLS * ROWS).fill(' ');
  const Z_BUFFER = new Array(COLS * ROWS).fill(0);

  for (let THETA = 0; THETA < DONUT_FULL_TURN; THETA += DONUT_THETA_STEP) {
    const COS_T    = Math.cos(THETA);
    const SIN_T    = Math.sin(THETA);
    const CIRCLE_X = DONUT_RING_RADIUS + DONUT_TUBE_RADIUS * COS_T;
    const CIRCLE_Y = DONUT_TUBE_RADIUS * SIN_T;
    for (let PHI = 0; PHI < DONUT_FULL_TURN; PHI += DONUT_PHI_STEP) {
      const COS_P   = Math.cos(PHI);
      const SIN_P   = Math.sin(PHI);
      const X       = CIRCLE_X * (COS_B * COS_P + SIN_A * SIN_B * SIN_P) - CIRCLE_Y * COS_A * SIN_B;
      const Y       = CIRCLE_X * (SIN_B * COS_P - SIN_A * COS_B * SIN_P) + CIRCLE_Y * COS_A * COS_B;
      const Z       = CIRCLE_X * COS_A * SIN_P + CIRCLE_Y * SIN_A + DONUT_DISTANCE;
      const Z_INV   = 1 / Z;
      const SCREEN_X = (0.5 * COLS + SCALE * Z_INV * X) | 0;
      const SCREEN_Y = (0.5 * ROWS - SCALE * Z_INV * Y) | 0;
      if (SCREEN_X < 0 || SCREEN_X >= COLS || SCREEN_Y < 0 || SCREEN_Y >= ROWS) continue;
      const INDEX = COLS * SCREEN_Y + SCREEN_X;
      const LIGHT = DONUT_LIGHT_SCALE * (COS_P * COS_T * SIN_B - COS_A * COS_T * SIN_P - SIN_A * SIN_T + COS_B * (COS_A * SIN_T - COS_T * SIN_A * SIN_P));
      if (LIGHT < 0 || Z_INV <= Z_BUFFER[INDEX]) continue;
      Z_BUFFER[INDEX] = Z_INV;
      OUTPUT[INDEX]   = CHARS[(LIGHT * CHARS.length) | 0];
    }
  }

  let TEXT = '';
  for (let ROW = 0; ROW < ROWS; ROW++) TEXT += OUTPUT.slice(ROW * COLS, (ROW + 1) * COLS).join('') + '\n';
  return TEXT;
}
