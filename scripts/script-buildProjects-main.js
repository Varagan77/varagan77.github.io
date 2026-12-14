/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-buildProjects-main.js                      │
│ PURPOSE:   builds the projects page as an ls -la listing;    │
│            clicking a row prints its README open underneath  │
│            (ascii.rest art, text, tags, link); one open at a │
│            time. No projects: an under-construction notice   │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      PROJECTS_DATA, UNDER_CONSTRUCTION                 │
│            (data-projects-list.js),                          │
│            makeElement, mountPiece, #project-list            │
│ PROVIDES:  buildProjects                                     │
└──────────────────────────────────────────────────────────────┘
*/

import { PROJECTS_DATA, UNDER_CONSTRUCTION } from "./data-projects-list.js";
import { makeElement } from "./script-makeElement-main.js";
import { mountPiece } from "./script-asciiGallery-mount.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const PROJECTS_CONFIG = {
  LIST_ID:     "project-list",
  TOTAL_TEXT:  "total ",
  OWNER:       "varagan77",
  README_NAME: "README.md",
  OPEN_MARK:   "▾",
  SHUT_MARK:   "▸",
  OPEN_TEXT:   "open ↗",
  NO_LINK:     "link: soon",
  TAPE_REPEAT: 8,
};

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_README                                                 │
│ The README panel for one project: art on the left, the text, │
│ tags and link on the right. The art mounts on first open.    │
│ Called by: buildRow.                                         │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildReadme(PROJECT) {
  const PANEL = makeElement("div", "readme");
  const ART = makeElement("div", "readme-art art-fit");
  const TEXT = makeElement("div", "readme-text");
  TEXT.append(makeElement("div", "readme-name", "── " + PROJECTS_CONFIG.README_NAME + " ──"));
  TEXT.append(makeElement("h3", "readme-title", PROJECT.NAME.replace(/\/$/, "")));
  PROJECT.README.forEach(function (LINE) { TEXT.append(makeElement("p", "", LINE)); });
  TEXT.append(makeElement("p", "readme-tags", "tags: " + PROJECT.TAGS.map(function (TAG) { return "#" + TAG; }).join(" ")));
  if (/^https:/.test(PROJECT.HREF)) {
    const LINK = makeElement("a", "readme-link", PROJECTS_CONFIG.OPEN_TEXT);
    LINK.href = PROJECT.HREF;
    LINK.target = "_blank";
    LINK.rel = "noopener noreferrer";
    TEXT.append(LINK);
  } else {
    TEXT.append(makeElement("span", "readme-link dim", PROJECTS_CONFIG.NO_LINK));
  }
  PANEL.append(ART, TEXT);
  return { PANEL, ART };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_ROW                                                    │
│ One ls line as a button, plus its README. ROWS is shared so  │
│ opening one closes the rest.                                 │
│ Called by: buildProjects, once per project.                  │
│ Calls:     makeElement, buildReadme, mountPiece.             │
└──────────────────────────────────────────────────────────────┘
*/
function buildRow(PROJECT, ROWS) {
  const ITEM = makeElement("div", "ls-item reveal");
  ITEM.setAttribute("role", "listitem");
  const LINE = makeElement("button", "ls-row");
  LINE.type = "button";
  const MARK = makeElement("span", "ls-mark", PROJECTS_CONFIG.SHUT_MARK);
  LINE.append(
    makeElement("span", "ls-perms", PROJECT.PERMS),
    makeElement("span", "ls-owner", PROJECTS_CONFIG.OWNER),
    makeElement("span", "ls-size", PROJECT.SIZE),
    makeElement("span", "ls-date", PROJECT.DATE),
    makeElement("span", "ls-name", PROJECT.NAME),
    makeElement("span", "ls-note", PROJECT.STATUS),
    MARK
  );
  const { PANEL, ART } = buildReadme(PROJECT);
  ITEM.append(LINE, PANEL);
  let MOUNTED = false;

  function setOpen(OPEN) {
    ITEM.classList.toggle("open", OPEN);
    LINE.setAttribute("aria-expanded", OPEN ? "true" : "false");
    MARK.textContent = OPEN ? PROJECTS_CONFIG.OPEN_MARK : PROJECTS_CONFIG.SHUT_MARK;
    if (OPEN && !MOUNTED) {
      MOUNTED = true;
      requestAnimationFrame(function () {
        mountPiece(ART, PROJECT.PIECE, {}, true).catch(function () { ART.textContent = PROJECT.NAME; });
      });
    }
  }

  LINE.addEventListener("click", function () {
    const WILL_OPEN = !ITEM.classList.contains("open");
    ROWS.forEach(function (OTHER) { OTHER.setOpen(false); });
    setOpen(WILL_OPEN);
  });
  ROWS.push({ setOpen });
  setOpen(PROJECT.OPEN);
  return ITEM;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_CONSTRUCTION                                           │
│ The stand-in while there are no featured projects: a strip   │
│ of caution tape, then the notice lines.                      │
│ Called by: buildProjects.                                    │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildConstruction() {
  const BOX = makeElement("div", "construction reveal");
  BOX.setAttribute("role", "listitem");
  BOX.append(makeElement("div", "construction-tape", UNDER_CONSTRUCTION.TAPE.repeat(PROJECTS_CONFIG.TAPE_REPEAT)));
  UNDER_CONSTRUCTION.LINES.forEach(function (LINE) {
    BOX.append(makeElement("p", "construction-line", LINE));
  });
  return BOX;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_PROJECTS                                               │
│ Writes "total N" and a row per project into #project-list;   │
│ with no projects, the under-construction notice instead.     │
│ Called by: script-main-run.js.                               │
│ Calls:     makeElement, buildRow, buildConstruction.         │
└──────────────────────────────────────────────────────────────┘
*/
export function buildProjects() {
  const LIST = document.getElementById(PROJECTS_CONFIG.LIST_ID);
  if (!LIST) return;
  if (!PROJECTS_DATA.length) {
    LIST.append(buildConstruction());
    return;
  }
  const ROWS = [];
  LIST.append(makeElement("div", "ls-total dim reveal", PROJECTS_CONFIG.TOTAL_TEXT + PROJECTS_DATA.length));
  PROJECTS_DATA.forEach(function (PROJECT) { LIST.append(buildRow(PROJECT, ROWS)); });
}
