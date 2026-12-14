/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-asciiBanner-hero.js                        │
│ PURPOSE:   the boot page: draws the name as an ascii.rest    │
│            banner, the tagline as a split-flap board, and    │
│            the dotted page menu ([2] info ........... man)   │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      vendor/ascii-rest/banner.js (banner),             │
│            vendor/ascii-rest/mount.js (mount), fitPre        │
│            (script-asciiGallery-mount.js), setupSplitFlap    │
│            (script-splitFlap-hero.js),                       │
│            MENU_DATA (data-profile-main.js), makeElement,    │
│            jumpTo (script-bootSequence-intro.js),            │
│            #hero-banner, #hero-tagline, #boot-menu           │
│ PROVIDES:  setupHero                                         │
└──────────────────────────────────────────────────────────────┘
*/

import { banner } from "../vendor/ascii-rest/banner.js";
import { mount } from "../vendor/ascii-rest/mount.js";
import { fitPre } from "./script-asciiGallery-mount.js";
import { setupSplitFlap } from "./script-splitFlap-hero.js";
import { MENU_DATA } from "./data-profile-main.js";
import { makeElement } from "./script-makeElement-main.js";
import { jumpTo } from "./script-bootSequence-intro.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ BANNER: FONT block | slim | tall | bold | round | wide |     │
│ mixed | italic. SHADOW double | single | heavy | rounded |   │
│ ascii | none. EFFECT glint | type | still. PHONE_LINES: the  │
│ name split over lines where PHONE_QUERY matches, so it can   │
│ be drawn bigger on a narrow screen.                          │
└──────────────────────────────────────────────────────────────┘
*/
const HERO_CONFIG = {
  BANNER_ID:  "hero-banner",
  TAGLINE_ID: "hero-tagline",
  MENU_ID:    "boot-menu",
  MENU_TITLE: "MENU SCREEN:",
  PHONE_QUERY: "(max-width: 760px)",
  BANNER: {
    TEXT:        "JOHANNES W. KOTZE",
    PHONE_LINES: ["JOHANNES", "W. KOTZE"],
    FONT:   "block",
    SHADOW: "double",
    EFFECT: "glint",
    SPEED:  1,
  },
};

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_BANNER                                                 │
│ Builds the name banner and draws it into #hero-banner, sized │
│ to the column width: one line, or PHONE_LINES on phones. All │
│ lines share the widest line's size, so the letters match.    │
│ Called by: setupHero.                                        │
│ Calls:     banner (banner.js), mount (mount.js), fitPre.     │
└──────────────────────────────────────────────────────────────┘
*/
function setupBanner() {
  const HOST = document.getElementById(HERO_CONFIG.BANNER_ID);
  if (!HOST) return;
  const B = HERO_CONFIG.BANNER;
  const LINES = matchMedia(HERO_CONFIG.PHONE_QUERY).matches ? B.PHONE_LINES : [B.TEXT];
  const PIECES = LINES.map(function (TEXT) {
    return banner(TEXT, { font: B.FONT, shadow: B.SHADOW, effect: B.EFFECT, speed: B.SPEED });
  });
  const WIDEST = Math.max(...PIECES.map(function (PIECE) { return PIECE.meta.cols || 80; }));
  HOST.setAttribute("role", "img");
  HOST.setAttribute("aria-label", B.TEXT);
  HOST.replaceChildren();
  PIECES.forEach(function (PIECE) {
    const PRE = document.createElement("pre");
    PRE.setAttribute("aria-hidden", "true");
    HOST.append(PRE);
    mount(PRE, PIECE);
    fitPre(HOST, PRE, WIDEST, PIECE.meta.rows || 8, false);
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_MENU                                                   │
│ One link per MENU_DATA entry: [KEY] label ....... command.   │
│ A click flies there, through the zones. Each row pops in.    │
│ Called by: setupHero.                                        │
│ Calls:     makeElement, jumpTo.                              │
└──────────────────────────────────────────────────────────────┘
*/
function buildMenu() {
  const MENU = document.getElementById(HERO_CONFIG.MENU_ID);
  if (!MENU) return;
  MENU.append(makeElement("div", "menu-title reveal", HERO_CONFIG.MENU_TITLE));
  MENU_DATA.forEach(function (ITEM) {
    const ROW = makeElement("a", "menu-row reveal");
    ROW.href = "#" + ITEM.TARGET;
    ROW.addEventListener("click", function (EVENT) {
      EVENT.preventDefault();
      jumpTo(document.getElementById(ITEM.TARGET));
    });
    ROW.append(
      makeElement("span", "menu-key", "[" + ITEM.KEY + "]"),
      makeElement("span", "menu-label", ITEM.LABEL),
      makeElement("span", "leader"),
      makeElement("span", "menu-cmd", ITEM.CMD)
    );
    MENU.append(ROW);
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_HERO                                                   │
│ Draws the banner, the split-flap tagline, builds the menu.   │
│ Called by: script-main-run.js.                               │
│ Calls:     setupBanner, setupSplitFlap, buildMenu.           │
└──────────────────────────────────────────────────────────────┘
*/
export function setupHero() {
  setupBanner();
  buildMenu();
  const TAGLINE = document.getElementById(HERO_CONFIG.TAGLINE_ID);
  if (!TAGLINE) return;
  setupSplitFlap(TAGLINE);
}
