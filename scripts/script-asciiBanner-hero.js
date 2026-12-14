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
│ ascii | none. EFFECT glint | type | still.                   │
└──────────────────────────────────────────────────────────────┘
*/
const HERO_CONFIG = {
  BANNER_ID:  "hero-banner",
  TAGLINE_ID: "hero-tagline",
  MENU_ID:    "boot-menu",
  MENU_TITLE: "MENU SCREEN:",
  BANNER: {
    TEXT:   "JOHANNES W. KOTZE",
    FONT:   "block",
    SHADOW: "double",
    EFFECT: "glint",
    SPEED:  1,
  },
};

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_BANNER                                                 │
│ Builds the name banner piece and draws it into a <pre> in    │
│ #hero-banner, sized to the column width.                     │
│ Called by: setupHero.                                        │
│ Calls:     banner (banner.js), mount (mount.js), fitPre.     │
└──────────────────────────────────────────────────────────────┘
*/
function setupBanner() {
  const HOST = document.getElementById(HERO_CONFIG.BANNER_ID);
  if (!HOST) return;
  const PIECE = banner(HERO_CONFIG.BANNER.TEXT, {
    font:   HERO_CONFIG.BANNER.FONT,
    shadow: HERO_CONFIG.BANNER.SHADOW,
    effect: HERO_CONFIG.BANNER.EFFECT,
    speed:  HERO_CONFIG.BANNER.SPEED,
  });
  const PRE = document.createElement("pre");
  PRE.setAttribute("role", "img");
  PRE.setAttribute("aria-label", HERO_CONFIG.BANNER.TEXT);
  HOST.replaceChildren(PRE);
  mount(PRE, PIECE);
  fitPre(HOST, PRE, PIECE.meta.cols || 80, PIECE.meta.rows || 8, false);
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
