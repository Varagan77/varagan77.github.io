/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-applyTheme-main.js                         │
│ PURPOSE:   turns CONFIG colours and sizes into CSS variables │
│ LOADED BY: index.html, after the data files                  │
│ USES:      CONFIG.COLOURS, CONFIG.DONUT, CONFIG.FONT_STACK,  │
│            CONFIG.TASKBAR_HEIGHT, CONFIG.WIDGET_WIDTH,       │
│            CONFIG.WIDGET_FADE_OUT, <style id="theme-vars">   │
│ PROVIDES:  applyTheme, the CSS variables every style file    │
│            reads                                             │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ APPLY_THEME                                                  │
│ Writes the :root CSS variables into <style id="theme-vars">. │
│ Called by: script-main-run.js, first.                        │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function applyTheme() {
  const COLOURS = CONFIG.COLOURS;
  document.getElementById('theme-vars').textContent = `
    :root {
      --ACCENT:            ${COLOURS.ACCENT};
      --ACCENT_DIM:        ${COLOURS.ACCENT_DIM};
      --BG:                ${COLOURS.BG};
      --BG_2:              ${COLOURS.BG_2};
      --BG_3:              ${COLOURS.BG_3};
      --BG_4:              ${COLOURS.BG_4};
      --GREEN:             ${COLOURS.GREEN};
      --TEXT_MUTED:        ${COLOURS.TEXT_MUTED};
      --WIN_BG:            ${COLOURS.WIN_BG};
      --TASKBAR_HEIGHT:    ${CONFIG.TASKBAR_HEIGHT};
      --WIDGET_WIDTH:      ${CONFIG.WIDGET_WIDTH};
      --WIDGET_FADE:       ${CONFIG.WIDGET_FADE_OUT};
      --DONUT_FONT_SIZE:   ${CONFIG.DONUT.FONT_SIZE};
      --DONUT_LINE_HEIGHT: ${CONFIG.DONUT.LINE_HEIGHT};
      --DONUT_OPACITY:     ${CONFIG.DONUT.OPACITY};
      --FONT:              ${CONFIG.FONT_STACK};
    }
  `;
}
