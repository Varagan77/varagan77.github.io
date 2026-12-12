/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      script-loadWeather-main.js                        │
│ PURPOSE:   fills the WEATHER widget: cosmic weather at       │
│            first, real weather once the visitor clicks the   │
│            widget and allows location                        │
│ LOADED BY: index.html, after                                 │
│            script-cosmicWeather-fallback.js                  │
│ USES:      resolveLocation, reverseGeocode,                  │
│            getCosmicFallbackWeather, WEATHER_ICON_BASE,      │
│            WEATHER_ICONS, WEATHER_ICON_DEFAULT,              │
│            #weather-widget, #weather-main                    │
│ PROVIDES:  setupWeather, loadWeather                         │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ WEATHER_HINT_TEXT: shown under the cosmic weather until      │
│                    clicked                                   │
└──────────────────────────────────────────────────────────────┘
*/
const WEATHER_API_URL    = 'https://api.open-meteo.com/v1/forecast';
const WEATHER_UNIT       = '°C';
const WEATHER_HINT_TEXT  = '[click for local weather]';
const WEATHER_FETCH_TEXT = 'Fetching';

/*
┌──────────────────────────────────────────────────────────────┐
│ STATE                                                        │
└──────────────────────────────────────────────────────────────┘
*/
let WEATHER_REQUESTED = false;

/*
┌──────────────────────────────────────────────────────────────┐
│ SETUP_WEATHER                                                │
│ Shows cosmic weather with a hint, and asks for real weather  │
│ only                                                         │
│ when the visitor clicks the widget (once).                   │
│ Called by: script-main-run.js, before runBoot.               │
│ Calls:     showCosmicWeather, showWeatherLoading,            │
│            loadWeather.                                      │
└──────────────────────────────────────────────────────────────┘
*/
function setupWeather() {
  const WIDGET = document.getElementById('weather-widget');
  WIDGET.classList.add('ask');
  showCosmicWeather(true);
  WIDGET.addEventListener('click', () => {
    if (WEATHER_REQUESTED) return;
    WEATHER_REQUESTED = true;
    WIDGET.classList.remove('ask');
    showWeatherLoading();
    loadWeather();
  });
}

/*
┌──────────────────────────────────────────────────────────────┐
│ LOAD_WEATHER                                                 │
│ Gets the location, then today's weather from Open-Meteo.     │
│ Falls back                                                   │
│ to cosmic weather when location or the fetch fails.          │
│ Called by: setupWeather, when the widget is clicked.         │
│ Calls:     resolveLocation, reverseGeocode, showWeather,     │
│            showCosmicWeather.                                │
└──────────────────────────────────────────────────────────────┘
*/
async function loadWeather() {
  const LOCATION = await resolveLocation();

  if (!LOCATION.real) {
    showCosmicWeather(false);
    return;
  }

  const CITY = await reverseGeocode(LOCATION.lat, LOCATION.lon);
  try {
    const RESPONSE = await fetch(`${WEATHER_API_URL}?latitude=${LOCATION.lat}&longitude=${LOCATION.lon}&current=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min&timezone=${encodeURIComponent(LOCATION.timezone)}&forecast_days=1`);
    const DATA     = await RESPONSE.json();
    const TEMP     = Math.round(DATA.current.temperature_2m);
    const CODE     = String(DATA.current.weathercode);
    const HI       = Math.round(DATA.daily.temperature_2m_max[0]);
    const LO       = Math.round(DATA.daily.temperature_2m_min[0]);
    const ICON     = document.createElement('div');
    ICON.className = 'weather-ico';
    ICON.style.setProperty('--ICON_URL', `url("${WEATHER_ICON_BASE}${WEATHER_ICONS[CODE] || WEATHER_ICON_DEFAULT}")`);
    showWeather(ICON, TEMP, HI, LO, CITY, '');
  } catch (ERROR) {
    showCosmicWeather(false);
  }
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SHOW_COSMIC_WEATHER                                          │
│ Shows made-up planet weather, with the click hint when       │
│ WITH_HINT.                                                   │
│ Called by: setupWeather, loadWeather (when location or fetch │
│            fails).                                           │
│ Calls:     getCosmicFallbackWeather, showWeather.            │
└──────────────────────────────────────────────────────────────┘
*/
function showCosmicWeather(WITH_HINT) {
  const FAKE = getCosmicFallbackWeather();
  showWeather(FAKE.icon, FAKE.temp, FAKE.hi, FAKE.lo, FAKE.city, WITH_HINT ? WEATHER_HINT_TEXT : '');
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SHOW_WEATHER_LOADING                                         │
│ Shows the animated "Fetching..." text while real weather     │
│ loads.                                                       │
│ Called by: setupWeather.                                     │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function showWeatherLoading() {
  const LOADING = document.createElement('div');
  LOADING.id          = 'w-loading';
  LOADING.className   = 'ldot';
  LOADING.textContent = WEATHER_FETCH_TEXT;
  document.getElementById('weather-main').replaceChildren(LOADING);
}

/*
┌──────────────────────────────────────────────────────────────┐
│ SHOW_WEATHER                                                 │
│ Writes the icon, temperature, high/low, city and hint into   │
│ #weather-main. ICON is an element or emoji text; all outside │
│ data goes in as plain text.                                  │
│ Called by: loadWeather, showCosmicWeather.                   │
│ Calls:     nothing.                                          │
└──────────────────────────────────────────────────────────────┘
*/
function showWeather(ICON, TEMP, HI, LO, CITY, HINT) {
  const MAIN = document.getElementById('weather-main');
  MAIN.innerHTML = `
    <div id="w-icon"></div>
    <div id="w-temp"><span id="w-unit"></span></div>
    <div id="w-hi-lo"></div>
    <div id="w-city"></div>
    <div id="w-hint"></div>
  `;
  MAIN.querySelector('#w-icon').append(ICON);
  MAIN.querySelector('#w-temp').prepend(String(TEMP));
  MAIN.querySelector('#w-unit').textContent  = WEATHER_UNIT;
  MAIN.querySelector('#w-hi-lo').textContent = `H:${HI}° / L:${LO}°`;
  MAIN.querySelector('#w-city').textContent  = CITY;
  MAIN.querySelector('#w-hint').textContent  = HINT;
}
