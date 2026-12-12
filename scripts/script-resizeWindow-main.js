/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-resizeWindow-main.js                       │
│ PURPOSE:   lets windows be resized from the bottom-right     │
│            corner                                            │
│ LOADED BY: index.html, after script-dragWindow-main.js       │
│ USES:      .win-body                                         │
│ PROVIDES:  resizeStart, setupResizeWindow                    │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ RESIZE_BAR_HEIGHT: space kept for the title bar when sizing  │
│                    .win-body                                 │
└──────────────────────────────────────────────────────────────┘
*/
const RESIZE_MIN_WIDTH  = 260;
const RESIZE_MIN_HEIGHT = 140;
const RESIZE_BAR_HEIGHT = 30;

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let RESIZE_WINDOW = null;
let RESIZE_X      = 0;
let RESIZE_Y      = 0;
let RESIZE_WIDTH  = 0;
let RESIZE_HEIGHT = 0;

/*
┌──────────────────────────────────────────────────────────────┐
│ RESIZE_START                                                 │
│ Remembers which window is resized and its size at the start. │
│ Called by: resize corner mousedown (setupWindowEvents).      │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function resizeStart(EVENT, WINDOW_ID) {
  RESIZE_WINDOW = document.getElementById(WINDOW_ID);
  RESIZE_X      = EVENT.clientX;
  RESIZE_Y      = EVENT.clientY;
  RESIZE_WIDTH  = RESIZE_WINDOW.offsetWidth;
  RESIZE_HEIGHT = RESIZE_WINDOW.offsetHeight;
  EVENT.preventDefault();
  EVENT.stopPropagation();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RESIZE_ACTIVE_WINDOW                                         │
│ Sizes the window and its body with the mouse, never below    │
│ the minimums.                                                │
│ Called by: document mousemove (set up in setupResizeWindow). │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function resizeActiveWindow(EVENT) {
  if (!RESIZE_WINDOW) return;
  RESIZE_WINDOW.style.width = Math.max(RESIZE_MIN_WIDTH, RESIZE_WIDTH + (EVENT.clientX - RESIZE_X)) + 'px';
  const NEW_HEIGHT = Math.max(RESIZE_MIN_HEIGHT, RESIZE_HEIGHT + (EVENT.clientY - RESIZE_Y));
  RESIZE_WINDOW.style.maxHeight = NEW_HEIGHT + 'px';
  const BODY = RESIZE_WINDOW.querySelector('.win-body');
  if (BODY) BODY.style.maxHeight = (NEW_HEIGHT - RESIZE_BAR_HEIGHT) + 'px';
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_RESIZE_WINDOW                                          │
│ Listens for mouse moves and releases on the whole page.      │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     resizeActiveWindow.                               │
└──────────────────────────────────────────────────────────────┘
*/
function setupResizeWindow() {
  document.addEventListener('mousemove', resizeActiveWindow);
  document.addEventListener('mouseup', () => RESIZE_WINDOW = null);
}
