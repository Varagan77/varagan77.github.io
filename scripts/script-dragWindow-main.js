/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-dragWindow-main.js                         │
│ PURPOSE:   lets windows be dragged by their title bar        │
│ LOADED BY: index.html, after script-windowManager-main.js    │
│ USES:      focusWin, updateTaskbar                           │
│ PROVIDES:  dragStart, setupDragWindow                        │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let DRAG_WINDOW   = null;
let DRAG_OFFSET_X = 0;
let DRAG_OFFSET_Y = 0;

/*
┌──────────────────────────────────────────────────────────────┐
│ DRAG_START                                                   │
│ Remembers which window is dragged and where it was grabbed.  │
│ Called by: title bar mousedown (setupWindowEvents).          │
│ Calls:     focusWin, updateTaskbar.                          │
└──────────────────────────────────────────────────────────────┘
*/
function dragStart(EVENT, WINDOW_ID) {
  DRAG_WINDOW = document.getElementById(WINDOW_ID);
  const RECT = DRAG_WINDOW.getBoundingClientRect();
  DRAG_OFFSET_X = EVENT.clientX - RECT.left;
  DRAG_OFFSET_Y = EVENT.clientY - RECT.top;
  focusWin(WINDOW_ID);
  updateTaskbar();
  EVENT.preventDefault();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MOVE_DRAGGED_WINDOW                                          │
│ Moves the dragged window with the mouse, never past the top  │
│ or left edge.                                                │
│ Called by: document mousemove (set up in setupDragWindow).   │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function moveDraggedWindow(EVENT) {
  if (!DRAG_WINDOW) return;
  DRAG_WINDOW.style.left   = Math.max(0, EVENT.clientX - DRAG_OFFSET_X) + 'px';
  DRAG_WINDOW.style.top    = Math.max(0, EVENT.clientY - DRAG_OFFSET_Y) + 'px';
  DRAG_WINDOW.style.right  = 'auto';
  DRAG_WINDOW.style.bottom = 'auto';
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_DRAG_WINDOW                                            │
│ Listens for mouse moves and releases on the whole page.      │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     moveDraggedWindow.                                │
└──────────────────────────────────────────────────────────────┘
*/
function setupDragWindow() {
  document.addEventListener('mousemove', moveDraggedWindow);
  document.addEventListener('mouseup', () => DRAG_WINDOW = null);
}
