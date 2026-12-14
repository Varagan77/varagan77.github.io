/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-splitFlap-hero.js                          │
│ PURPOSE:   the boot page tagline as a one-line split-flap    │
│            board: every tile flips forward through its drum  │
│            until it lands on the next phrase                 │
│ LOADED BY: script-asciiBanner-hero.js (ES module import)     │
│ USES:      vendor/ascii-rest/mount.js (mount), fitPre        │
│            (script-asciiGallery-mount.js), #hero-tagline     │
│ PROVIDES:  setupSplitFlap                                    │
└──────────────────────────────────────────────────────────────┘
*/

import { mount } from "../vendor/ascii-rest/mount.js";
import { fitPre } from "./script-asciiGallery-mount.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ PHRASES: shown in order; NEEDS_KNOT ones are skipped where   │
│ the knot is hidden (NO_KNOT_QUERY). DRUM: every card a tile  │
│ can show, in flip order; a phrase may only use these.        │
│ HOLD_S: seconds per phrase. RATE: cards per second.          │
│ STAGGER_S / JITTER_S: how far each tile starts after the     │
│ last. TILE / FALLING: the split under a tile, at rest and    │
│ while a card falls.                                          │
└──────────────────────────────────────────────────────────────┘
*/
const FLAP_CONFIG = {
  PHRASES: [
    { TEXT: "welcome!" },
    { TEXT: "have you spun the trefoil knot? ->", NEEDS_KNOT: true },
    { TEXT: "check out my projects" },
    { TEXT: "scroll down to warp" },
  ],
  NO_KNOT_QUERY: "(max-width: 760px)",
  DRUM:          " abcdefghijklmnopqrstuvwxyz0123456789.,!?'->",
  HOLD_S:        3.6,
  RATE:          36,
  STAGGER_S:     0.03,
  JITTER_S:      0.12,
  FPS:           30,
  GAP:           " ",
  TILE:          " ",
  FALLING:       "▀",
};

/*
┌──────────────────────────────────────────────────────────────┐
│ PICK_PHRASES                                                 │
│ The phrase texts for this screen: drops NEEDS_KNOT ones when │
│ the knot is hidden.                                          │
│ Called by: setupSplitFlap.                                   │
└──────────────────────────────────────────────────────────────┘
*/
function pickPhrases() {
  const NO_KNOT = matchMedia(FLAP_CONFIG.NO_KNOT_QUERY).matches;
  return FLAP_CONFIG.PHRASES
    .filter(function (PHRASE) { return !(NO_KNOT && PHRASE.NEEDS_KNOT); })
    .map(function (PHRASE) { return PHRASE.TEXT; });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ JITTER                                                       │
│ A steady 0..1 number per tile and board, so each flip starts │
│ a touch off its neighbour, the same way every time.          │
│ Called by: makeBoard (frame).                                │
└──────────────────────────────────────────────────────────────┘
*/
function jitter(TILE_INDEX, BOARD) {
  let HASH = Math.imul(TILE_INDEX + 1, 374761393) + Math.imul(BOARD + 1, 668265263);
  HASH = Math.imul(HASH ^ (HASH >>> 13), 1274126177);
  return ((HASH ^ (HASH >>> 16)) >>> 0) / 4294967296;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MAKE_BOARD                                                   │
│ Builds an ascii.rest-style piece (meta + default) for        │
│ PHRASES. Each frame: board k shows phrase k; while changing, │
│ a tile flips forward through DRUM from the old card to the   │
│ new one, with FALLING under it. At t = 0 the first phrase    │
│ sits still, which is also the reduced-motion frame.          │
│ Called by: setupSplitFlap.                                   │
│ Calls:     jitter.                                           │
└──────────────────────────────────────────────────────────────┘
*/
function makeBoard(PHRASES) {
  const C = FLAP_CONFIG;
  const WIDTH = Math.max(...PHRASES.map(function (TEXT) { return TEXT.length; }));
  const PADDED = PHRASES.map(function (TEXT) { return TEXT.padEnd(WIDTH); });
  const COUNT = PADDED.length;
  const LENGTH = C.DRUM.length;
  return {
    meta: { cols: WIDTH * (1 + C.GAP.length) - C.GAP.length, rows: 2, fps: C.FPS, still: 0 },
    default: function () {
      return function (T) {
        const BOARD = Math.floor(T / C.HOLD_S);
        const SINCE = T - BOARD * C.HOLD_S;
        const TO = PADDED[BOARD % COUNT];
        const FROM = BOARD === 0 ? TO : PADDED[(BOARD - 1) % COUNT];
        const TOP = [];
        const BOTTOM = [];
        for (let TILE_INDEX = 0; TILE_INDEX < WIDTH; TILE_INDEX++) {
          const START = Math.max(0, C.DRUM.indexOf(FROM[TILE_INDEX]));
          const END = Math.max(0, C.DRUM.indexOf(TO[TILE_INDEX]));
          let CARD = C.DRUM[END];
          let UNDER = C.TILE;
          if (START !== END) {
            const BEGIN = TILE_INDEX * C.STAGGER_S + jitter(TILE_INDEX, BOARD) * C.JITTER_S;
            const FLIPS = Math.floor(Math.max(0, SINCE - BEGIN) * C.RATE);
            const NEED = (END - START + LENGTH) % LENGTH;
            if (FLIPS < NEED) {
              CARD = C.DRUM[(START + FLIPS) % LENGTH];
              if (SINCE >= BEGIN) UNDER = C.FALLING;
            }
          }
          TOP.push(CARD);
          BOTTOM.push(UNDER);
        }
        return TOP.join(C.GAP) + "\n" + BOTTOM.join(C.GAP);
      };
    },
  };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_SPLIT_FLAP                                             │
│ Draws the board into a <pre> in HOST, sized to its width.    │
│ ascii.rest's mount pauses it off screen and holds it still   │
│ for reduced motion.                                          │
│ Called by: setupHero (script-asciiBanner-hero.js).           │
│ Calls:     pickPhrases, makeBoard, mount (mount.js), fitPre. │
└──────────────────────────────────────────────────────────────┘
*/
export function setupSplitFlap(HOST) {
  const PHRASES = pickPhrases();
  const PIECE = makeBoard(PHRASES);
  const PRE = document.createElement("pre");
  PRE.setAttribute("role", "img");
  PRE.setAttribute("aria-label", PHRASES.join(" / "));
  HOST.replaceChildren(PRE);
  mount(PRE, PIECE);
  fitPre(HOST, PRE, PIECE.meta.cols, PIECE.meta.rows, false);
}
