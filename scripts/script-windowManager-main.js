/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-windowManager-main.js                      │
│ PURPOSE:   opens, closes, minimises and focuses the .win     │
│            windows and keeps the taskbar buttons in step     │
│ LOADED BY: index.html, after script-loadProjects-github.js   │
│ USES:      .win, .icon[data-open], #tb-open, #desktop,       │
│            loadProjects                                      │
│ PROVIDES:  openWin, closeWin, minimiseWin, focusWin,         │
│            updateTaskbar, setupDesktopClick,                 │
│            setupWindowEvents                                 │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ WINDOW_Z_START:   z-index the first focused window gets      │
│ WINDOW_LABEL_MAX: longest taskbar button label, in           │
│                   characters                                 │
└──────────────────────────────────────────────────────────────┘
*/
const WINDOW_Z_START   = 200;
const WINDOW_LABEL_MAX = 28;
const WINDOW_ON_OPEN   = {
  'w-projects': () => loadProjects(),
};

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let WINDOW_Z_TOP = WINDOW_Z_START;
const MINIMISED_WINDOWS = {};

/*
┌──────────────────────────────────────────────────────────────┐
│ OPEN_WIN                                                     │
│ Shows a window (also when minimised) and brings it to the    │
│ front.                                                       │
│ Called by: desktop icons (setupWindowEvents), taskbar        │
│            buttons.                                          │
│ Calls:     focusWin, updateTaskbar.                          │
└──────────────────────────────────────────────────────────────┘
*/
function openWin(WINDOW_ID) {
  const WIN = document.getElementById(WINDOW_ID);
  if (MINIMISED_WINDOWS[WINDOW_ID]) {
    WIN.style.display = 'block';
    MINIMISED_WINDOWS[WINDOW_ID] = false;
  }
  WIN.classList.add('show');
  focusWin(WINDOW_ID);
  updateTaskbar();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ CLOSE_WIN                                                    │
│ Hides a window and removes its taskbar button.               │
│ Called by: each close button (setupWindowEvents).            │
│ Calls:     updateTaskbar.                                    │
└──────────────────────────────────────────────────────────────┘
*/
function closeWin(WINDOW_ID) {
  document.getElementById(WINDOW_ID).classList.remove('show');
  updateTaskbar();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ MINIMISE_WIN                                                 │
│ Hides a window but keeps its taskbar button.                 │
│ Called by: each minimise button (setupWindowEvents).         │
│ Calls:     updateTaskbar.                                    │
└──────────────────────────────────────────────────────────────┘
*/
function minimiseWin(WINDOW_ID) {
  document.getElementById(WINDOW_ID).style.display = 'none';
  MINIMISED_WINDOWS[WINDOW_ID] = true;
  updateTaskbar();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ FOCUS_WIN                                                    │
│ Marks one window focused and puts it above the others.       │
│ Called by: openWin, dragStart, taskbar buttons.              │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function focusWin(WINDOW_ID) {
  document.querySelectorAll('.win').forEach(WIN => WIN.classList.remove('focused'));
  const WIN = document.getElementById(WINDOW_ID);
  WIN.classList.add('focused');
  WIN.style.zIndex = ++WINDOW_Z_TOP;
}

/*
┌──────────────────────────────────────────────────────────────┐
│ UPDATE_TASKBAR                                               │
│ Rebuilds #tb-open with a button per open or minimised        │
│ window.                                                      │
│ Called by: openWin, closeWin, minimiseWin, dragStart,        │
│            setupDesktopClick, its own buttons.               │
│ Calls:     openWin, focusWin (from the buttons).             │
└──────────────────────────────────────────────────────────────┘
*/
function updateTaskbar() {
  const TASKBAR = document.getElementById('tb-open');
  TASKBAR.innerHTML = '';
  document.querySelectorAll('.win').forEach(WIN => {
    if (!WIN.classList.contains('show') && !MINIMISED_WINDOWS[WIN.id]) return;
    const LABEL  = WIN.querySelector('.win-bar span');
    const BUTTON = document.createElement('div');
    BUTTON.className   = 'tb-item' + (WIN.classList.contains('focused') ? ' focused' : '');
    BUTTON.textContent = LABEL ? LABEL.textContent.slice(0, WINDOW_LABEL_MAX) : WIN.id;
    BUTTON.onclick = () => {
      if (MINIMISED_WINDOWS[WIN.id]) openWin(WIN.id); else focusWin(WIN.id);
      updateTaskbar();
    };
    TASKBAR.appendChild(BUTTON);
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_DESKTOP_CLICK                                          │
│ Clicking empty desktop unfocuses every window.               │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     updateTaskbar.                                    │
└──────────────────────────────────────────────────────────────┘
*/
function setupDesktopClick() {
  document.getElementById('desktop').addEventListener('mousedown', EVENT => {
    if (EVENT.target.id === 'desktop') {
      document.querySelectorAll('.win').forEach(WIN => WIN.classList.remove('focused'));
      updateTaskbar();
    }
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_WINDOW_EVENTS                                          │
│ Wires the desktop icons (data-open), and each window's title │
│ bar,                                                         │
│ minimise and close buttons and resize corner. Replaces the   │
│ old                                                          │
│ inline onclick handlers so the page can run under a strict   │
│ Content-Security-Policy.                                     │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     openWin, WINDOW_ON_OPEN, dragStart, minimiseWin,  │
│            closeWin, resizeStart.                            │
└──────────────────────────────────────────────────────────────┘
*/
function setupWindowEvents() {
  document.querySelectorAll('.icon[data-open]').forEach(ICON => {
    ICON.addEventListener('click', () => {
      const WINDOW_ID = ICON.dataset.open;
      openWin(WINDOW_ID);
      if (WINDOW_ON_OPEN[WINDOW_ID]) WINDOW_ON_OPEN[WINDOW_ID]();
    });
  });
  document.querySelectorAll('.win').forEach(WIN => {
    WIN.querySelector('.win-bar').addEventListener('mousedown', EVENT => dragStart(EVENT, WIN.id));
    WIN.querySelector('.wbtn.min').addEventListener('click', () => minimiseWin(WIN.id));
    WIN.querySelector('.wbtn.close').addEventListener('click', () => closeWin(WIN.id));
    WIN.querySelector('.resize-br').addEventListener('mousedown', EVENT => resizeStart(EVENT, WIN.id));
  });
}
