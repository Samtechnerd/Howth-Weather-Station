// Shared WMO weather-code helpers (labels + line icons), used by sky.js on
// every page and by forecast.js. Codes follow the Open-Meteo / WMO table:
// https://open-meteo.com/en/docs
const WEATHER_LABELS = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Rime fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
    56: 'Freezing drizzle', 57: 'Freezing drizzle',
    61: 'Slight rain', 63: 'Rain', 65: 'Heavy rain',
    66: 'Freezing rain', 67: 'Freezing rain',
    71: 'Slight snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
    80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
    85: 'Snow showers', 86: 'Snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
};

const ICON_PATHS = {
    sun: '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    cloudSun: '<path d="M17 16.6A4.5 4.5 0 0 0 15.5 8h-.9a6 6 0 0 0-11.4 2.6"/><path d="M4 17a3.5 3.5 0 0 0 0 7h11a4 4 0 0 0 .4-8"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="20" y1="12" x2="22" y2="12"/>',
    cloudMoon: '<path d="M13 3.2A5.5 5.5 0 0 0 20.8 11"/><path d="M18 14h-1.26A7 7 0 1 0 10 22h8a4 4 0 0 0 0-8z"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    fog: '<path d="M16 6.34A6 6 0 0 1 17.5 18H6a4.5 4.5 0 0 1 .5-8.97A5 5 0 0 1 16 6.34"/><line x1="3" y1="21" x2="21" y2="21"/><line x1="5" y1="17" x2="19" y2="17"/>',
    drizzle: '<line x1="8" y1="19" x2="8" y2="21"/><line x1="8" y1="13" x2="8" y2="15"/><line x1="16" y1="19" x2="16" y2="21"/><line x1="16" y1="13" x2="16" y2="15"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="12" y1="15" x2="12" y2="17"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>',
    rain: '<line x1="16" y1="13" x2="16" y2="21"/><line x1="8" y1="13" x2="8" y2="21"/><line x1="12" y1="15" x2="12" y2="23"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>',
    snow: '<path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="8" y1="20" x2="8.01" y2="20"/><line x1="12" y1="18" x2="12.01" y2="18"/><line x1="12" y1="22" x2="12.01" y2="22"/><line x1="16" y1="16" x2="16.01" y2="16"/><line x1="16" y1="20" x2="16.01" y2="20"/>',
    storm: '<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-10.02 10"/><polyline points="13 11 9 17 15 17 11 23"/>',
};

const SNOW_CODES = [71, 73, 75, 77, 85, 86];
const RAIN_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82];
const STORM_CODES = [95, 96, 99];

function iconKeyFor(code, isNight) {
    if (code === 0) return isNight ? 'moon' : 'sun';
    if (code === 1) return isNight ? 'cloudMoon' : 'cloudSun';
    if (code === 2 || code === 3) return 'cloud';
    if (code === 45 || code === 48) return 'fog';
    if ([51, 53, 55, 56, 57].includes(code)) return 'drizzle';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
    if (SNOW_CODES.includes(code)) return 'snow';
    if (STORM_CODES.includes(code)) return 'storm';
    return 'cloud';
}

function iconSvg(code, size, isNight) {
    const key = iconKeyFor(code, isNight);
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[key]}</svg>`;
}

function labelFor(code) {
    return WEATHER_LABELS[code] || 'Unsettled';
}

// Maps a weather code + day/night to one of the sky states styled in
// styles.css via <html data-sky="…">.
function skyStateFor(code, isDay) {
    if (STORM_CODES.includes(code)) return 'storm';
    if (SNOW_CODES.includes(code)) return 'snow';
    if (RAIN_CODES.includes(code)) return 'rain';
    if (code === 45 || code === 48) return 'fog';
    if (code === 2 || code === 3) return isDay ? 'cloudy-day' : 'cloudy-night';
    return isDay ? 'clear-day' : 'clear-night';
}
