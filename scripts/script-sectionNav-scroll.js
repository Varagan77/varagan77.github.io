/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-sectionNav-scroll.js                       │
│ PURPOSE:   watches which full-screen page is on screen:      │
│            tells the status line ("pagechange") and starts   │
│            a page's pop-in load the first time it shows      │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      .page sections (data-label), popPage              │
│            (script-popReveal-effect.js)                      │
│ PROVIDES:  setupSectionNav; sends "pagechange" events        │
└──────────────────────────────────────────────────────────────┘
*/

import { popPage } from "./script-popReveal-effect.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ ENTER_RATIO: how much of a page must show before it loads.   │
│ ACTIVE_MARGIN: a thin band across the middle of the screen;  │
│ the page under it is the current one.                        │
└──────────────────────────────────────────────────────────────┘
*/
const NAV_CONFIG = {
  PAGE_SELECTOR: ".page",
  ENTER_RATIO:   0.2,
  ACTIVE_MARGIN: "-48% 0px -48% 0px",
};

/*
┌──────────────────────────────────────────────────────────────┐
│ ENTER_PAGE                                                   │
│ First time PAGE shows: marks it .in and runs its pop-in.     │
│ Called by: the enter observer in setupSectionNav.            │
│ Calls:     popPage.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function enterPage(PAGE) {
  if (PAGE.classList.contains("in")) return;
  PAGE.classList.add("in");
  popPage(PAGE).catch(function (ERROR) { console.warn(ERROR); });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_SECTION_NAV                                            │
│ Starts two observers: one to load pages as they come in, one │
│ to send "pagechange" with the current page's index and       │
│ label.                                                       │
│ Called by: script-main-run.js, after the boot sequence.      │
│ Calls:     enterPage.                                        │
└──────────────────────────────────────────────────────────────┘
*/
export function setupSectionNav() {
  const PAGES = Array.from(document.querySelectorAll(NAV_CONFIG.PAGE_SELECTOR));

  const ENTER = new IntersectionObserver(function (ENTRIES) {
    ENTRIES.forEach(function (ENTRY) { if (ENTRY.isIntersecting) enterPage(ENTRY.target); });
  }, { threshold: NAV_CONFIG.ENTER_RATIO });

  const ACTIVE = new IntersectionObserver(function (ENTRIES) {
    ENTRIES.forEach(function (ENTRY) {
      if (!ENTRY.isIntersecting) return;
      const INDEX = PAGES.indexOf(ENTRY.target);
      document.dispatchEvent(new CustomEvent("pagechange", { detail: { INDEX: INDEX, LABEL: ENTRY.target.dataset.label } }));
    });
  }, { rootMargin: NAV_CONFIG.ACTIVE_MARGIN });

  PAGES.forEach(function (PAGE) {
    ENTER.observe(PAGE);
    ACTIVE.observe(PAGE);
  });
}
