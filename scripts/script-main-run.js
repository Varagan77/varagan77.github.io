/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-main-run.js                                │
│ PURPOSE:   runs everything, in order; holds no logic of its  │
│            own                                               │
│ LOADED BY: index.html (type="module")                        │
│ USES:      every setup and build function below              │
│ PROVIDES:  nothing                                           │
│ RUN ORDER: preparePop > setupHero > setupThreeAscii >        │
│            buildWhoami > setupFaceSlider > buildInfo >       │
│            buildProjects > loadRepos > setupStatusLine >     │
│            setupWarpZones > setupColourJourney >             │
│            runBootSequence (waits) >                         │
│            setupSectionNav                                   │
└──────────────────────────────────────────────────────────────┘
*/

import { setupHero } from "./script-asciiBanner-hero.js";
import { setupThreeAscii } from "./script-threeAscii-hero.js";
import { buildWhoami } from "./script-buildWhoami-main.js";
import { setupFaceSlider } from "./script-faceSlider-whoami.js";
import { buildInfo } from "./script-buildInfo-main.js";
import { buildProjects } from "./script-buildProjects-main.js";
import { loadRepos } from "./script-loadRepos-github.js";
import { setupStatusLine } from "./script-statusLine-keys.js";
import { setupColourJourney } from "./script-colourJourney-scroll.js";
import { runBootSequence } from "./script-bootSequence-intro.js";
import { setupWarpZones } from "./script-warpZone-three.js";
import { setupSectionNav } from "./script-sectionNav-scroll.js";
import { preparePop } from "./script-popReveal-effect.js";

/*
┌──────────────────────────────────────────────────────────────┐
│ RUN                                                          │
│ Everything is built behind the boot screen. The section      │
│ watcher starts once the boot is over, so the first page pops │
│ in as the screen clears, and the status line (already        │
│ running) hears its first "pagechange".                       │
└──────────────────────────────────────────────────────────────┘
*/
preparePop();
setupHero();
setupThreeAscii();
buildWhoami();
setupFaceSlider();
buildInfo();
buildProjects();
loadRepos();
setupStatusLine();
setupWarpZones();
setupColourJourney();
await runBootSequence();
setupSectionNav();
