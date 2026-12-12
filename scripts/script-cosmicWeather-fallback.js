/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-cosmicWeather-fallback.js                  │
│ PURPOSE:   makes up weather on a random planet when real     │
│            weather fails                                     │
│ LOADED BY: index.html, after script-findLocation-geo.js      │
│ USES:      COSMIC_PLANETS, COSMIC_ICONS                      │
│ PROVIDES:  getCosmicFallbackWeather, randomBetween           │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ COSMIC_HI_LO_SPREAD: [min, max] degrees the high and low sit │
│ from the temperature                                         │
└──────────────────────────────────────────────────────────────┘
*/
const COSMIC_HI_LO_SPREAD = [1, 5];

/*
┌──────────────────────────────────────────────────────────────┐
│ GET_COSMIC_FALLBACK_WEATHER                                  │
│ Picks a random planet, spot, temperature and icon.           │
│ Returns { city, icon, temp, hi, lo }.                        │
│ Called by: showCosmicWeather (script-loadWeather-main.js).   │
│ Calls:     randomBetween.                                    │
└──────────────────────────────────────────────────────────────┘
*/
function getCosmicFallbackWeather() {
  const PLANET = COSMIC_PLANETS[Math.floor(Math.random() * COSMIC_PLANETS.length)];
  const LAT    = randomBetween(-90, 90);
  const LON    = randomBetween(-180, 180);
  const TEMP   = Math.round(randomBetween(PLANET.TEMP_RANGE[0], PLANET.TEMP_RANGE[1]));
  const HI     = TEMP + Math.round(randomBetween(COSMIC_HI_LO_SPREAD[0], COSMIC_HI_LO_SPREAD[1]));
  const LO     = TEMP - Math.round(randomBetween(COSMIC_HI_LO_SPREAD[0], COSMIC_HI_LO_SPREAD[1]));
  const ICON   = COSMIC_ICONS[Math.floor(Math.random() * COSMIC_ICONS.length)];
  return {
    city: `${PLANET.NAME} (${LAT.toFixed(2)}°, ${LON.toFixed(2)}°)`,
    icon: ICON,
    temp: TEMP,
    hi:   HI,
    lo:   LO,
  };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ RANDOM_BETWEEN                                               │
│ Returns a random number from MIN up to MAX.                  │
│ Called by: getCosmicFallbackWeather.                         │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function randomBetween(MIN, MAX) {
  return Math.random() * (MAX - MIN) + MIN;
}
