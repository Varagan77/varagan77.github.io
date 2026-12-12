/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      data-cosmicPlanets-list.js                        │
│ PURPOSE:   fake planets and emoji used when real weather is  │
│            not available                                     │
│ LOADED BY: index.html, after data-bootLines-list.js          │
│ USES:      nothing                                           │
│ PROVIDES:  COSMIC_PLANETS, COSMIC_ICONS                      │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ NAME:       planet shown as the weather city                 │
│ TEMP_RANGE: [lowest, highest] temperature in °C              │
└──────────────────────────────────────────────────────────────┘
*/
const COSMIC_PLANETS = [
  { NAME: 'Kepler-442b',        TEMP_RANGE: [-40, 15]    },
  { NAME: 'Proxima Centauri b', TEMP_RANGE: [-90, 30]    },
  { NAME: 'TRAPPIST-1e',        TEMP_RANGE: [-60, 20]    },
  { NAME: 'Gliese 581g',        TEMP_RANGE: [-30, 40]    },
  { NAME: 'HD 40307g',          TEMP_RANGE: [-70, 10]    },
  { NAME: 'Mars',               TEMP_RANGE: [-125, -20]  },
  { NAME: 'Titan',              TEMP_RANGE: [-180, -170] },
  { NAME: 'Kepler-186f',        TEMP_RANGE: [-85, 5]     },
];

const COSMIC_ICONS = ['☀️', '🌤', '⛅', '☁️', '🌫', '🌦', '🌧', '🌨', '⛈', '🌌', '☄️'];
