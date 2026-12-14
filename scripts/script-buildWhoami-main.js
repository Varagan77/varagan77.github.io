/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildWhoami-main.js                        │
│ PURPOSE:   builds the right side of the whoami page: the one │
│            lead line, label / value facts and a short bio,   │
│            each popping in on its own                        │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      WHOAMI_DATA (data-profile-main.js), makeElement,  │
│            #whoami-info                                      │
│ PROVIDES:  buildWhoami                                       │
└──────────────────────────────────────────────────────────────┘
*/

import { WHOAMI_DATA } from "./data-profile-main.js";
import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const WHOAMI_CONFIG = {
  INFO_ID: "whoami-info",
};

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_FACTS                                                  │
│ The label / value rows, one pop each.                        │
│ Called by: buildWhoami.                                      │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildFacts() {
  const LIST = makeElement("dl", "who-facts");
  WHOAMI_DATA.FACTS.forEach(function (FACT) {
    const ROW = makeElement("div", "who-fact reveal");
    ROW.append(makeElement("dt", "who-label", FACT.LABEL), makeElement("dd", "who-value", FACT.VALUE));
    LIST.append(ROW);
  });
  return LIST;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_WHOAMI                                                 │
│ Fills #whoami-info: lead line, facts, bio.                   │
│ Called by: script-main-run.js.                               │
│ Calls:     buildFacts, makeElement.                          │
└──────────────────────────────────────────────────────────────┘
*/
export function buildWhoami() {
  const INFO = document.getElementById(WHOAMI_CONFIG.INFO_ID);
  if (!INFO) return;
  INFO.append(makeElement("p", "who-lead reveal", WHOAMI_DATA.LEAD), buildFacts());
  WHOAMI_DATA.BIO.forEach(function (TEXT) {
    INFO.append(makeElement("p", "who-bio reveal", TEXT));
  });
}
