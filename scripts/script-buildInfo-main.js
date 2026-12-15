/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildInfo-main.js                          │
│ PURPOSE:   builds the info page as a short manual page of    │
│            highlights a skimmer can take in at a glance:     │
│            NAME, SYNOPSIS, then OPTIONS (skills) beside      │
│            STATUS + CONTACT (email) + PROFILE (GitHub)       │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      MAN_DATA (data-profile-main.js), makeElement,     │
│            #man-page                                         │
│ PROVIDES:  buildInfo                                         │
└──────────────────────────────────────────────────────────────┘
*/

import { MAN_DATA } from "./data-profile-main.js";
import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ PAGE_ID: the element the man page is built into.             │
└──────────────────────────────────────────────────────────────┘
*/
const MAN_CONFIG = {
  PAGE_ID: "man-page",
};

/*
┌──────────────────────────────────────────────────────────────┐
│ MAN_SECTION                                                  │
│ A bold heading and an indented body, the way man pages look. │
│ Called by: buildInfo, once per section.                    │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function manSection(TITLE, ...CHILDREN) {
  const SECTION = makeElement("section", "man-section reveal");
  const BODY = makeElement("div", "man-body");
  BODY.append(...CHILDREN);
  SECTION.append(makeElement("h3", "man-h", TITLE), BODY);
  return SECTION;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MAN_BAR                                                      │
│ Three-part line: left, centre, right (header and footer).    │
│ Called by: buildInfo.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function manBar(CLASS_NAME, LEFT, MIDDLE, RIGHT) {
  const BAR = makeElement("div", "man-bar " + CLASS_NAME);
  BAR.append(makeElement("span", "", LEFT), makeElement("span", "", MIDDLE), makeElement("span", "", RIGHT));
  return BAR;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_SYNOPSIS                                               │
│ The synopsis with each word kept whole, so a narrow screen   │
│ wraps between "[--hire]" and "[--internship]", never inside. │
│ Called by: buildInfo.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildSynopsis() {
  const LINE = makeElement("p", "man-synopsis");
  MAN_DATA.SYNOPSIS.split(" ").forEach(function (WORD, INDEX) {
    if (INDEX) LINE.append(" ");
    LINE.append(makeElement("span", "man-word", WORD));
  });
  return LINE;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_OPTIONS                                                │
│ Skills as command-line flags, each with its items as small   │
│ tags: --code  C#  C++  Python ...                            │
│ Called by: buildInfo.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildOptions() {
  const LIST = makeElement("dl", "man-options");
  MAN_DATA.OPTIONS.forEach(function (OPTION) {
    const ROW = makeElement("div", "man-option");
    const ITEMS = makeElement("dd", "man-tags");
    OPTION.ITEMS.forEach(function (ITEM) { ITEMS.append(makeElement("span", "man-tag", ITEM)); });
    ROW.append(makeElement("dt", "man-flag", OPTION.FLAG), ITEMS);
    LIST.append(ROW);
  });
  return LIST;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_STATUS                                                 │
│ LABEL    value pairs, aligned.                               │
│ Called by: buildInfo.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildStatus() {
  const LIST = makeElement("dl", "man-pairs");
  MAN_DATA.STATUS.forEach(function (ROW) {
    LIST.append(makeElement("dt", "", ROW.LABEL), makeElement("dd", "", ROW.VALUE));
  });
  return LIST;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_LINKS                                                  │
│ LABEL    full address, as a link. Only https and mailto      │
│ become links; https ones open in a new tab. Used for both    │
│ CONTACT and PROFILE.                                         │
│ Called by: buildInfo.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildLinks(ITEMS) {
  const LIST = makeElement("dl", "man-pairs man-contact");
  ITEMS.forEach(function (ITEM) {
    const VALUE = makeElement("dd", "");
    if (/^(https:|mailto:)/.test(ITEM.HREF)) {
      const LINK = makeElement("a", "man-link", ITEM.TEXT);
      LINK.href = ITEM.HREF;
      if (ITEM.HREF.startsWith("https:")) {
        LINK.target = "_blank";
        LINK.rel = "noopener noreferrer";
      }
      VALUE.append(LINK);
    } else {
      VALUE.textContent = ITEM.TEXT;
    }
    LIST.append(makeElement("dt", "", ITEM.LABEL), VALUE);
  });
  return LIST;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_INFO                                                   │
│ Assembles the man page into #man-page: NAME and SYNOPSIS on  │
│ top, then two columns (skills / status and contact), then    │
│ the footer.                                                  │
│ Called by: script-main-run.js.                               │
│ Calls:     manBar, manSection, buildSynopsis, buildOptions,  │
│            buildStatus, buildLinks, makeElement.             │
└──────────────────────────────────────────────────────────────┘
*/
export function buildInfo() {
  const PAGE = document.getElementById(MAN_CONFIG.PAGE_ID);
  if (!PAGE) return;
  const COLUMNS = makeElement("div", "man-columns");
  const MAIN = makeElement("div", "man-col");
  const SIDE = makeElement("div", "man-col");
  MAIN.append(manSection("OPTIONS", buildOptions()));
  SIDE.append(
    manSection("STATUS", buildStatus()),
    manSection("CONTACT", buildLinks(MAN_DATA.CONTACT)),
    manSection("PROFILE", buildLinks(MAN_DATA.PROFILE))
  );
  COLUMNS.append(MAIN, SIDE);
  PAGE.append(
    manBar("man-head reveal", MAN_DATA.TITLE, MAN_DATA.MANUAL, MAN_DATA.TITLE),
    manSection("NAME", makeElement("p", "man-name", MAN_DATA.NAME)),
    manSection("SYNOPSIS", buildSynopsis()),
    COLUMNS,
    manBar("man-foot reveal", MAN_DATA.VERSION, MAN_DATA.DATE, MAN_DATA.TITLE)
  );
}
