/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      data-profile-main.js                              │
│ PURPOSE:   every piece of text for the boot menu, the whoami │
│            page, the man page and the (archived) roguelike   │
│            sheet, in one place; lorem ipsum where unknown    │
│ LOADED BY: script-asciiBanner-hero.js,                       │
│            script-buildWhoami-main.js,                       │
│            script-buildInfo-main.js (ES module import)       │
│ USES:      nothing                                           │
│ PROVIDES:  MENU_DATA, WHOAMI_DATA, MAN_DATA, ROGUE_DATA      │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ MENU DATA                                                    │
│ The boot page menu; TARGET is the section id.                │
└──────────────────────────────────────────────────────────────┘
*/
export const MENU_DATA = [
  { KEY: "1", LABEL: "whoami",     CMD: "cat ~/whoami.txt",  TARGET: "s-whoami" },
  { KEY: "2", LABEL: "info",       CMD: "man varagan77",     TARGET: "s-info" },
  { KEY: "3", LABEL: "projects",   CMD: "ls -la ~/projects", TARGET: "s-projects" },
  { KEY: "4", LABEL: "contact",    CMD: "contact",           TARGET: "s-contact" },
];

/*
┌──────────────────────────────────────────────────────────────┐
│ WHOAMI DATA                                                  │
│ The whoami page. PHOTO: the real photo the ASCII face is     │
│ drawn from. LEAD: the one line up top. FACTS: label / value  │
│ rows. BIO: short paragraphs. Placeholder where not known.    │
└──────────────────────────────────────────────────────────────┘
*/
export const WHOAMI_DATA = {
  PHOTO:     "assets/asset-photoFace-main.jpeg",
  PHOTO_ALT: "Johannes W. Kotze",
  KICKER:    "cat ~/whoami.txt",
  LEAD:      "Johannes W. Kotze. Former chef, now studying IT and learning to build backend, systems and apps.",
  FACTS: [
    { LABEL: "role",     VALUE: "BSc IT student, Eduvos // class of 2027" },
    { LABEL: "handle",   VALUE: "varagan77" },
    { LABEL: "motto",    VALUE: "if it works, it works" },
  ],
  BIO: [
    "I trained as a chef (City & Guilds) and still started out washing dishes, then worked my way up from there. Somewhere along the way I swapped the knife for a keyboard.",
    "Now I'm in my final year of a BSc in IT, building a story-driven game in Godot, and doing 3D printing, websites and IT help on the side through JCORP. Still learning, still breaking things, still fixing them.",
  ],
};

/*
┌──────────────────────────────────────────────────────────────┐
│ MAN DATA                                                     │
│ The info page: highlights only, from the CV, the live site   │
│ and the GitHub profile (no private details: no ID, address,  │
│ birth date or phone numbers). OPTIONS: skills as flags with  │
│ their items. CONTACT: email only, for recruiters. PROFILE:   │
│ public profiles. Both shown in full, as links.               │
└──────────────────────────────────────────────────────────────┘
*/
export const MAN_DATA = {
  TITLE:    "VARAGAN77(1)",
  MANUAL:   "Portfolio Manual",
  VERSION:  "varagan77 v0.77",
  DATE:     "December 2026",
  NAME:     "Johannes W. Kotze - BSc IT student, backend, systems & app development",
  SYNOPSIS: "varagan77 [--hire] [--internship] [--junior] <backend | systems | apps>",
  OPTIONS: [
    { FLAG: "--code",  ITEMS: ["C#", "Python", "SQL"] },
    { FLAG: "--web",   ITEMS: ["JavaScript", "HTML", "CSS"] },
    { FLAG: "--tools", ITEMS: ["Git", "MySQL"] },  ],
  STATUS: [
    { LABEL: "STUDY",     VALUE: "BSc IT, Eduvos" },
    { LABEL: "GRADUATES", VALUE: "December 2027" },
    { LABEL: "BASED",     VALUE: "ZA, Free State, Bloemfontein" },
    { LABEL: "SPEAKS",    VALUE: "English, Afrikaans" },
  ],
  CONTACT: [
    { LABEL: "EMAIL",  TEXT: "johanneswillemkotze@gmail.com", HREF: "mailto:johanneswillemkotze@gmail.com" },
  ],
  PROFILE: [
    { LABEL: "GITHUB", TEXT: "github.com/Varagan77",          HREF: "https://github.com/Varagan77" },
  ],
};

/*
┌──────────────────────────────────────────────────────────────┐
│ ROGUE DATA                                                   │
│ The whoami page as a roguelike screen. MAP: rooms use - | .  │
│ walls and floor, # corridors, + doors, @ is you. LANDMARKS:  │
│ letters on the map and the line logged when @ walks by.      │
└──────────────────────────────────────────────────────────────┘
*/
export const ROGUE_DATA = {
  TITLE: "whoami.exe",
  DEPTH: "lvl 21 // 4650 ft",
  NAME:  "varagan77",
  RACE:  "Lorem-Human",
  CLASS: "Ipsum Mage",
  STATS: [
    { LABEL: "LEVEL", VALUE: "21" },
    { LABEL: "EXP",   VALUE: "6800" },
    { LABEL: "CODE",  VALUE: "18/78" },
    { LABEL: "DEV",   VALUE: "18/64" },
    { LABEL: "ART",   VALUE: "18/55" },
    { LABEL: "CRAFT", VALUE: "18/82" },
    { LABEL: "FOCUS", VALUE: "3/18" },
    { LABEL: "BREW",  VALUE: "18/99" },
  ],
  MAP: [
    " -------           --------          -------",
    " |.....|           |......|          |.....|",
    " |..U..+###########+..G...+##########+..S..|",
    " |.....|           |......|          |.....|",
    " ---+---           ---+----          ---+---",
    "    #                 #                 #   ",
    "    #          -------+--------         #   ",
    "    ###########+..~.....@.....+##########   ",
    "               |.......$......|             ",
    "               ----------------             ",
  ],
  WALKABLE: ".#+",
  LANDMARKS: [
    { CHAR: "U", NAME: "university", LOG: "You enter the university. Final year. Lorem ipsum." },
    { CHAR: "G", NAME: "game lab",   LOG: "You hear a compiler humming. The game lab, dolor." },
    { CHAR: "S", NAME: "workshop",   LOG: "Sawdust and leather. The workshop, sit amet." },
    { CHAR: "~", NAME: "coffee",     LOG: "You drink the coffee. It is very effective!" },
    { CHAR: "$", NAME: "loot",       LOG: "You find 245 gold pieces worth of lorem." },
  ],
  INVENTORY: [
    { KEY: "a", TEXT: "Book of Lorem Ipsum",       WEIGHT: "3.0 lb" },
    { KEY: "b", TEXT: "Wand of Dolor (7 charges)", WEIGHT: "0.5 lb" },
    { KEY: "c", TEXT: "Mechanical Keyboard +2",    WEIGHT: "2.1 lb" },
    { KEY: "d", TEXT: "Sketchbook of Sit Amet",    WEIGHT: "1.2 lb" },
    { KEY: "e", TEXT: "3 Potions of Coffee",       WEIGHT: "1.5 lb" },
    { KEY: "f", TEXT: "Leather Scrap (cursed?)",   WEIGHT: "0.3 lb" },
  ],
  LOG: [
    "Welcome to whoami.exe, adventurer.",
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "You feel like you could build anything. Sed do eiusmod.",
    "You hit the bug. You have slain the bug. It was a typo.",
  ],
  WALK_MS:  420,
  LOG_KEEP: 6,
};
