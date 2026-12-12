/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-main-run.js                                │
│ PURPOSE:   runs everything, in order; holds no logic of its  │
│            own                                               │
│ LOADED BY: index.html, last script                           │
│ USES:      every function from the other script files        │
│ PROVIDES:  startAll                                          │
│ RUN ORDER: applyTheme > fillText > buildAbout > buildSkills  │
│            > buildResume > buildContact > setupBeforeAfter > │
│            setupDonut > setupDragWindow > setupResizeWindow  │
│            > setupDesktopClick > setupWindowEvents >         │
│            setupWeather > runBoot, then after boot:          │
│            startMatrix > startClock > startDonut             │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ START_ALL                                                    │
│ Starts the live desktop parts once the boot screen is done.  │
│ Called by: runBoot (script-bootScreen-run.js).               │
│ Calls:     startMatrix, startClock, startDonut.              │
└──────────────────────────────────────────────────────────────┘
*/
function startAll() {
  startMatrix();
  startClock();
  startDonut();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RUN                                                          │
└──────────────────────────────────────────────────────────────┘
*/
applyTheme();
fillText();
buildAbout();
buildSkills();
buildResume();
buildContact();
setupBeforeAfter();
setupDonut();
setupDragWindow();
setupResizeWindow();
setupDesktopClick();
setupWindowEvents();
setupWeather();
runBoot();
