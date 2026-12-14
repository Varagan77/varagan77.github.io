/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      data-projects-list.js                             │
│ PURPOSE:   the featured projects as an ls -la listing, each  │
│            with a README that opens under its row. Empty for │
│            now: the page shows UNDER_CONSTRUCTION instead    │
│            (Termify waits on a test run, BlindScribe is in   │
│            early alpha; see the Kanban backlog)              │
│ LOADED BY: script-buildProjects-main.js,                     │
│            script-bootSequence-intro.js (ES module import)   │
│ USES:      nothing                                           │
│ PROVIDES:  PROJECTS_DATA, UNDER_CONSTRUCTION                 │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ PROJECTS DATA                                                │
│ NAME: as the folder shows in ls. PIECE: the ascii.rest art   │
│ in the README. HREF: empty means no link yet. OPEN: starts   │
│ unfolded. Shape of one entry:                                │
│ { NAME, PERMS, SIZE, DATE, STATUS, PIECE, OPEN, README: [],  │
│   TAGS: [], HREF }                                           │
└──────────────────────────────────────────────────────────────┘
*/
export const PROJECTS_DATA = [];

/*
┌──────────────────────────────────────────────────────────────┐
│ UNDER CONSTRUCTION                                           │
│ What ls shows while PROJECTS_DATA is empty.                  │
└──────────────────────────────────────────────────────────────┘
*/
export const UNDER_CONSTRUCTION = {
  TAPE:  " /// UNDER CONSTRUCTION ",
  LINES: [
    "ls: ~/projects: featured projects are being built",
    "check back soon; meanwhile, the latest from GitHub is below",
  ],
};
