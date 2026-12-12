/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-showClock-loop.js                          │
│ PURPOSE:   ticks every second: taskbar time and date,        │
│            uptime, analog clock                              │
│ LOADED BY: index.html, after script-drawClock-main.js        │
│ USES:      drawClock, #tb-time, #tb-date, #si-up             │
│ PROVIDES:  startClock                                        │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ CLOCK_DATE_FORMAT keys are browser Intl options and keep     │
│ their names.                                                 │
└──────────────────────────────────────────────────────────────┘
*/
const CLOCK_LOCALE       = 'en-GB';
const CLOCK_TICK_RATE_MS = 1000;
const CLOCK_DATE_FORMAT  = { weekday: 'short', day: '2-digit', month: 'short' };

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
│ BOOT_TIME: when the page loaded, for the SYS_INFO uptime     │
└──────────────────────────────────────────────────────────────┘
*/
const BOOT_TIME = Date.now();

/*
┌──────────────────────────────────────────────────────────────┐
│ START_CLOCK                                                  │
│ Ticks once now, then every CLOCK_TICK_RATE_MS.               │
│ Called by: startAll (script-main-run.js), after boot.        │
│ Calls:     tickClock.                                        │
└──────────────────────────────────────────────────────────────┘
*/
function startClock() {
  tickClock();
  setInterval(tickClock, CLOCK_TICK_RATE_MS);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ TICK_CLOCK                                                   │
│ Updates the taskbar time and date and the uptime, then       │
│ redraws the analog clock.                                    │
│ Called by: startClock.                                       │
│ Calls:     padTwo, drawClock.                                │
└──────────────────────────────────────────────────────────────┘
*/
function tickClock() {
  const NOW    = new Date();
  const UPTIME = Math.floor((Date.now() - BOOT_TIME) / 1000);
  document.getElementById('tb-time').textContent = NOW.toLocaleTimeString(CLOCK_LOCALE);
  document.getElementById('tb-date').textContent = NOW.toLocaleDateString(CLOCK_LOCALE, CLOCK_DATE_FORMAT);
  document.getElementById('si-up').textContent   =
    `${padTwo(Math.floor(UPTIME / 3600))}:${padTwo(Math.floor((UPTIME % 3600) / 60))}:${padTwo(UPTIME % 60)}`;
  drawClock();
}

/*
┌──────────────────────────────────────────────────────────────┐
│ PAD_TWO                                                      │
│ Returns NUMBER as text with a leading zero when it is one    │
│ digit.                                                       │
│ Called by: tickClock.                                        │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function padTwo(NUMBER) {
  return String(NUMBER).padStart(2, '0');
}
