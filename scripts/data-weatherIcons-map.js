/*
┌──────────────────────────────────────────────────────────────┐
│ FILE:      data-weatherIcons-map.js                          │
│ PURPOSE:   maps Open-Meteo weather codes to pixelarticons    │
│            SVGs in assets/ (licence:                         │
│            data-pixelarticonsLicense-mit.txt). There is no   │
│            rain icon, so rain uses the cloud.                │
│ LOADED BY: index.html, after data-cosmicPlanets-list.js      │
│ USES:      nothing                                           │
│ PROVIDES:  WEATHER_ICON_BASE, WEATHER_ICONS,                 │
│            WEATHER_ICON_DEFAULT                              │
└──────────────────────────────────────────────────────────────┘
*/

/*
┌──────────────────────────────────────────────────────────────┐
│ CONFIG                                                       │
│ WEATHER_ICON_BASE starts with ../ because CSS works out a    │
│ url() inside a variable from the style file in styles/.      │
└──────────────────────────────────────────────────────────────┘
*/
const WEATHER_ICON_BASE    = '../assets/';
const WEATHER_ICON_DEFAULT = 'asset-iconCloud-weather.svg';

const WEATHER_ICONS = {
  '0':  'asset-iconSun-weather.svg',
  '1':  'asset-iconCloudSun-weather.svg',
  '2':  'asset-iconCloudSun-weather.svg',
  '3':  'asset-iconCloud-weather.svg',
  '45': 'asset-iconCloud-weather.svg',
  '48': 'asset-iconCloud-weather.svg',
  '51': 'asset-iconCloud-weather.svg',
  '61': 'asset-iconCloud-weather.svg',
  '71': 'asset-iconSnowflake-weather.svg',
  '80': 'asset-iconCloud-weather.svg',
  '95': 'asset-iconZap-weather.svg',
  '99': 'asset-iconZap-weather.svg',
};
