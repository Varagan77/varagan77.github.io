/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      data-bootLines-list.js                            │
│ PURPOSE:   the joke BIOS lines shown on the boot screen, in  │
│            order                                             │
│ LOADED BY: index.html, after config-site-main.js             │
│ USES:      nothing                                           │
│ PROVIDES:  BOOT_LINES                                        │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ TEXT:   the line shown on screen                             │
│ STATUS: '' plain line, 'ok' green [ OK ] badge, 'warn' amber │
│         [ WARN ] badge                                       │
└──────────────────────────────────────────────────────────────┘
*/
const BOOT_LINES = [
  { TEXT: 'VARAGAN77OS BIOS v0.77',                             STATUS: ''     },
  { TEXT: 'Loading Galactic Empire archives...',                STATUS: 'ok'   },
  { TEXT: 'Black Mesa personnel accounted for.',                STATUS: 'ok'   },
  { TEXT: 'HEV suit diagnostics passed.',                       STATUS: 'ok'   },
  { TEXT: 'RED team ready. BLU team complaining.',              STATUS: 'ok'   },
  { TEXT: 'Questioning Mr Anderson',                            STATUS: 'warn' },
  { TEXT: 'Pawnee Parks Department still underfunded.',         STATUS: 'warn' },
  { TEXT: 'Brewing coffee... this may take a while.',           STATUS: 'ok'   },
  { TEXT: 'Calibrating copy-pasting module...',                 STATUS: 'ok'   },
  { TEXT: 'Loading GitHub issues I will definitely fix later.', STATUS: 'warn' },
  { TEXT: 'Initializing orange desktop environment.',           STATUS: 'ok'   },
  { TEXT: 'Spinning donut at nominal velocity.',                STATUS: 'ok'   },
  { TEXT: 'System ready. Welcome, Scroller.',                   STATUS: ''     },
];
