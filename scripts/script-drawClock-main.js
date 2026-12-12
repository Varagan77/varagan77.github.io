/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-drawClock-main.js                          │
│ PURPOSE:   draws the analog SYS_CLOCK widget                 │
│ LOADED BY: index.html, after script-matrixRain-loop.js       │
│ USES:      CONFIG.COLOURS, #clock-canvas                     │
│ PROVIDES:  drawClock                                         │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ Hand LENGTH is a share of the clock radius (0 to 1).         │
└──────────────────────────────────────────────────────────────┘
*/
const CLOCK_PADDING           = 8;
const CLOCK_FACE_FILL         = 'rgba(10,7,0,0.96)';
const CLOCK_RIM_WIDTH         = 1.5;
const CLOCK_MINOR_TICK_COLOUR = '#3a1800';
const CLOCK_MINUTE_COLOUR     = '#ff8c00';
const CLOCK_TICK_MAJOR_LENGTH = 14;
const CLOCK_TICK_MINOR_LENGTH = 8;
const CLOCK_TICK_INSET        = 3;
const CLOCK_TICK_MAJOR_WIDTH  = 2;
const CLOCK_TICK_MINOR_WIDTH  = 1;
const CLOCK_CENTRE_DOT        = 4;
const CLOCK_HOUR_HAND         = { LENGTH: 0.52, WIDTH: 2.5 };
const CLOCK_MINUTE_HAND       = { LENGTH: 0.72, WIDTH: 1.8 };
const CLOCK_SECOND_HAND       = { LENGTH: 0.83, WIDTH: 1   };

/*
┌──────────────────────────────────────────────────────────────┐
│ DRAW_CLOCK                                                   │
│ Clears #clock-canvas and redraws the face, ticks and hands.  │
│ Called by: tickClock (script-showClock-loop.js), every       │
│            second.                                           │
│ Calls:     drawClockHand (x3).                               │
└──────────────────────────────────────────────────────────────┘
*/
function drawClock() {
  const CANVAS   = document.getElementById('clock-canvas');
  const CTX      = CANVAS.getContext('2d');
  const WIDTH    = CANVAS.width;
  const HEIGHT   = CANVAS.height;
  const CENTRE_X = WIDTH / 2;
  const CENTRE_Y = HEIGHT / 2;
  const RADIUS   = WIDTH / 2 - CLOCK_PADDING;
  const NOW      = new Date();
  const HOURS    = NOW.getHours() % 12;
  const MINUTES  = NOW.getMinutes();
  const SECONDS  = NOW.getSeconds();

  CTX.clearRect(0, 0, WIDTH, HEIGHT);

  CTX.beginPath();
  CTX.arc(CENTRE_X, CENTRE_Y, RADIUS, 0, Math.PI * 2);
  CTX.fillStyle = CLOCK_FACE_FILL;
  CTX.fill();
  CTX.strokeStyle = CONFIG.COLOURS.ACCENT_DIM;
  CTX.lineWidth   = CLOCK_RIM_WIDTH;
  CTX.stroke();

  for (let TICK_INDEX = 0; TICK_INDEX < 12; TICK_INDEX++) {
    const ANGLE    = (TICK_INDEX / 12) * Math.PI * 2;
    const IS_MAJOR = TICK_INDEX % 3 === 0;
    const INNER    = RADIUS - (IS_MAJOR ? CLOCK_TICK_MAJOR_LENGTH : CLOCK_TICK_MINOR_LENGTH);
    const OUTER    = RADIUS - CLOCK_TICK_INSET;
    CTX.beginPath();
    CTX.moveTo(CENTRE_X + Math.cos(ANGLE) * INNER, CENTRE_Y + Math.sin(ANGLE) * INNER);
    CTX.lineTo(CENTRE_X + Math.cos(ANGLE) * OUTER, CENTRE_Y + Math.sin(ANGLE) * OUTER);
    CTX.strokeStyle = IS_MAJOR ? CONFIG.COLOURS.ACCENT : CLOCK_MINOR_TICK_COLOUR;
    CTX.lineWidth   = IS_MAJOR ? CLOCK_TICK_MAJOR_WIDTH : CLOCK_TICK_MINOR_WIDTH;
    CTX.stroke();
  }

  drawClockHand(CTX, CENTRE_X, CENTRE_Y, ((HOURS + MINUTES / 60) / 12) * Math.PI * 2 - Math.PI / 2,
    RADIUS * CLOCK_HOUR_HAND.LENGTH, CLOCK_HOUR_HAND.WIDTH, CONFIG.COLOURS.ACCENT);
  drawClockHand(CTX, CENTRE_X, CENTRE_Y, ((MINUTES + SECONDS / 60) / 60) * Math.PI * 2 - Math.PI / 2,
    RADIUS * CLOCK_MINUTE_HAND.LENGTH, CLOCK_MINUTE_HAND.WIDTH, CLOCK_MINUTE_COLOUR);
  drawClockHand(CTX, CENTRE_X, CENTRE_Y, (SECONDS / 60) * Math.PI * 2 - Math.PI / 2,
    RADIUS * CLOCK_SECOND_HAND.LENGTH, CLOCK_SECOND_HAND.WIDTH, CONFIG.COLOURS.GREEN);

  CTX.beginPath();
  CTX.arc(CENTRE_X, CENTRE_Y, CLOCK_CENTRE_DOT, 0, Math.PI * 2);
  CTX.fillStyle = CONFIG.COLOURS.ACCENT;
  CTX.fill();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ DRAW_CLOCK_HAND                                              │
│ Draws one hand from the centre at ANGLE (radians).           │
│ Called by: drawClock (x3).                                   │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function drawClockHand(CTX, CENTRE_X, CENTRE_Y, ANGLE, LENGTH, WIDTH, COLOUR) {
  CTX.beginPath();
  CTX.moveTo(CENTRE_X, CENTRE_Y);
  CTX.lineTo(CENTRE_X + Math.cos(ANGLE) * LENGTH, CENTRE_Y + Math.sin(ANGLE) * LENGTH);
  CTX.strokeStyle = COLOUR;
  CTX.lineWidth   = WIDTH;
  CTX.lineCap     = 'round';
  CTX.stroke();
}
