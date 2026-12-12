/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-findLocation-geo.js                        │
│ PURPOSE:   asks the browser for the visitor's location and   │
│            finds the city name                               │
│ LOADED BY: index.html, after script-showClock-loop.js        │
│ USES:      navigator.geolocation, OpenStreetMap Nominatim    │
│ PROVIDES:  resolveLocation, reverseGeocode                   │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
└──────────────────────────────────────────────────────────────┘
*/
const GEO_TIMEOUT_MS    = 5000;
const GEO_MAX_AGE_MS    = 600000;
const GEO_REVERSE_URL   = 'https://nominatim.openstreetmap.org/reverse';
const GEO_FALLBACK_CITY = 'Your location';

/*
┌──────────────────────────────────────────────────────────────┐
│ RESOLVE_LOCATION                                             │
│ Returns { real: true, lat, lon, timezone }, or { real: false │
│ } when                                                       │
│ location is blocked, slow or not supported.                  │
│ Called by: loadWeather (script-loadWeather-main.js).         │
│ Calls:     navigator.geolocation.getCurrentPosition.         │
└──────────────────────────────────────────────────────────────┘
*/
async function resolveLocation() {
  if (navigator.geolocation) {
    try {
      const POSITION = await new Promise((RESOLVE, REJECT) => {
        navigator.geolocation.getCurrentPosition(RESOLVE, REJECT, {
          timeout:    GEO_TIMEOUT_MS,
          maximumAge: GEO_MAX_AGE_MS,
        });
      });
      return {
        real:     true,
        lat:      POSITION.coords.latitude,
        lon:      POSITION.coords.longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
    } catch (ERROR) {
      return { real: false };
    }
  }
  return { real: false };
}

/*
┌──────────────────────────────────────────────────────────────┐
│ REVERSE_GEOCODE                                              │
│ Returns the city, town or village at LAT/LON, or             │
│ GEO_FALLBACK_CITY.                                           │
│ Called by: loadWeather (script-loadWeather-main.js).         │
│ Calls:     fetch (Nominatim).                                │
└──────────────────────────────────────────────────────────────┘
*/
async function reverseGeocode(LAT, LON) {
  try {
    const RESPONSE = await fetch(`${GEO_REVERSE_URL}?lat=${LAT}&lon=${LON}&format=json`);
    const DATA     = await RESPONSE.json();
    return DATA.address.city || DATA.address.town || DATA.address.village || GEO_FALLBACK_CITY;
  } catch (ERROR) {
    return GEO_FALLBACK_CITY;
  }
}
