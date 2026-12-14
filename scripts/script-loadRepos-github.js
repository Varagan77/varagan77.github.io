/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-loadRepos-github.js                        │
│ PURPOSE:   lists the newest public GitHub repos on page 02   │
│            in the same ls style as the projects:             │
│            -rw-r--r--  lang  date  name  ↗                   │
│ LOADED BY: script-main-run.js (ES module import)             │
│ USES:      GitHub API (allowed in the CSP connect-src),      │
│            makeElement, #repo-list                           │
│ PROVIDES:  loadRepos                                         │
└──────────────────────────────────────────────────────────────┘
*/

import { makeElement } from "./script-makeElement-main.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ FALLBACK_TEXT / FALLBACK_HREF: the one link shown instead    │
│ when the API can't be reached (offline, rate limit). HIDE:   │
│ repos left out of the list (names compared without dashes,   │
│ any case) while they aren't ready to show. FETCH / SHOW: how │
│ many repos are asked for, and how many are listed after      │
│ hiding.                                                      │
└──────────────────────────────────────────────────────────────┘
*/
const REPOS_CONFIG = {
  LIST_ID:     "repo-list",
  USER:        "varagan77",
  API_URL:     "https://api.github.com/users/",
  SORT:        "updated",
  FETCH:       20,
  SHOW:        8,
  HIDE:        ["termify", "blindscribe"],
  LINK_PREFIX: "https://github.com/",
  PERMS:       "-rw-r--r--",
  NO_LANG:     "--",
  ARROW:       "↗",
  LOCALE:      "en-GB",
  FALLBACK_TEXT: "see all repos on github.com/varagan77",
  FALLBACK_HREF: "https://github.com/varagan77",
};

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_FALLBACK                                               │
│ The single row shown when the repos can't be loaded: a link  │
│ to the GitHub profile.                                       │
│ Called by: loadRepos.                                        │
│ Calls:     makeElement.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function buildFallback() {
  const ROW = makeElement("a", "ls-row repo");
  ROW.setAttribute("role", "listitem");
  ROW.href = REPOS_CONFIG.FALLBACK_HREF;
  ROW.target = "_blank";
  ROW.rel = "noopener noreferrer";
  ROW.append(
    makeElement("span", "ls-perms", REPOS_CONFIG.PERMS),
    makeElement("span", "ls-name", REPOS_CONFIG.FALLBACK_TEXT),
    makeElement("span", "ls-mark", REPOS_CONFIG.ARROW)
  );
  return ROW;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SHORT_DATE                                                   │
│ "Dec 13" from an ISO date, ls style; "--" when missing.      │
│ Called by: buildRow.                                         │
└──────────────────────────────────────────────────────────────┘
*/
function shortDate(ISO) {
  const DATE = new Date(ISO);
  if (!ISO || Number.isNaN(DATE.getTime())) return "--";
  return DATE.toLocaleDateString(REPOS_CONFIG.LOCALE, { month: "short", day: "2-digit" });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ BUILD_ROW                                                    │
│ One repo line, a link only for github.com addresses. Repo    │
│ text goes in as plain text.                                  │
│ Called by: loadRepos, once per repo.                         │
│ Calls:     makeElement, shortDate.                           │
└──────────────────────────────────────────────────────────────┘
*/
function buildRow(REPO) {
  const URL_TEXT = String(REPO.html_url || "");
  const SAFE = URL_TEXT.startsWith(REPOS_CONFIG.LINK_PREFIX);
  const ROW = makeElement(SAFE ? "a" : "div", "ls-row repo");
  ROW.setAttribute("role", "listitem");
  if (SAFE) {
    ROW.href = URL_TEXT;
    ROW.target = "_blank";
    ROW.rel = "noopener noreferrer";
  }
  ROW.append(
    makeElement("span", "ls-perms", REPOS_CONFIG.PERMS),
    makeElement("span", "ls-owner", REPO.language || REPOS_CONFIG.NO_LANG),
    makeElement("span", "ls-size", "★" + (REPO.stargazers_count || 0)),
    makeElement("span", "ls-date", shortDate(REPO.updated_at)),
    makeElement("span", "ls-name", REPO.name),
    makeElement("span", "ls-note", ""),
    makeElement("span", "ls-mark", SAFE ? REPOS_CONFIG.ARROW : "")
  );
  return ROW;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ LOAD_REPOS                                                   │
│ Fetches the repos, drops the HIDE ones, and writes a row     │
│ each; shows the GitHub profile link instead if anything goes │
│ wrong or nothing is left.                                    │
│ Called by: script-main-run.js.                               │
│ Calls:     fetch (GitHub API), isHidden, buildRow,           │
│            buildFallback.                                    │
└──────────────────────────────────────────────────────────────┘
*/
export async function loadRepos() {
  const LIST = document.getElementById(REPOS_CONFIG.LIST_ID);
  if (!LIST) return;
  let REPOS = [];
  try {
    const RESPONSE = await fetch(REPOS_CONFIG.API_URL + REPOS_CONFIG.USER + "/repos?sort=" + REPOS_CONFIG.SORT + "&per_page=" + REPOS_CONFIG.FETCH);
    const DATA = await RESPONSE.json();
    if (RESPONSE.ok && Array.isArray(DATA)) REPOS = DATA;
  } catch (ERROR) {
    console.warn("github repos: showing the profile link", ERROR);
  }
  const SHOWN = REPOS.filter(function (REPO) { return !isHidden(REPO.name); }).slice(0, REPOS_CONFIG.SHOW);
  if (!SHOWN.length) {
    LIST.replaceChildren(buildFallback());
    return;
  }
  LIST.replaceChildren(...SHOWN.map(buildRow));
}

/*
┌──────────────────────────────────────────────────────────────┐
│ IS_HIDDEN                                                    │
│ True when NAME matches a HIDE entry, ignoring case, dashes,  │
│ dots and underscores ("Blind-Scribe" = "blindscribe").       │
│ Called by: loadRepos.                                        │
└──────────────────────────────────────────────────────────────┘
*/
function isHidden(NAME) {
  const PLAIN = String(NAME || "").toLowerCase().replace(/[-_.\s]/g, "");
  return REPOS_CONFIG.HIDE.some(function (HIDDEN) { return PLAIN.includes(HIDDEN); });
}
