// Current sky conditions for Howth via Open-Meteo. Sets <html data-sky="…">
// on every page (drives the hero backgrounds in styles.css) and, where the
// elements exist (index.html), fills the hero's condition label, today's
// high/low and the next-hours strip. Depends on weather-codes.js.
(function () {
    var LAT = 53.3898;
    var LON = -6.0657;
    var URL = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
        '&current=temperature_2m,weather_code,is_day' +
        '&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
        '&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset' +
        '&timezone=Europe%2FDublin&forecast_days=2';
    var SKY_KEY = 'hwsSky';
    var REFRESH_MS = 10 * 60 * 1000;
    var HOURS_SHOWN = 24;

    function setSky(state) {
        document.documentElement.setAttribute('data-sky', state);
        try { localStorage.setItem(SKY_KEY, state); } catch (e) {}
    }

    function text(id, value) {
        var el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    // No data yet (first visit, or offline): pick a plausible sky from the
    // clock so the hero isn't stuck on a daytime gradient at midnight.
    function fallbackSky() {
        if (document.documentElement.getAttribute('data-sky')) return;
        var h = new Date().getHours();
        setSky(h >= 7 && h < 18 ? 'cloudy-day' : 'cloudy-night');
    }

    function renderHourly(data) {
        var strip = document.getElementById('hourly-strip');
        if (!strip || !data.hourly) return;
        var times = data.hourly.time;
        var nowHour = (data.current && data.current.time ? data.current.time : times[0]).slice(0, 13);
        var start = 0;
        for (var i = 0; i < times.length; i++) {
            if (times[i].slice(0, 13) === nowHour) { start = i; break; }
        }
        var html = '';
        var end = Math.min(times.length, start + HOURS_SHOWN);
        for (var j = start; j < end; j++) {
            var night = data.hourly.is_day ? !data.hourly.is_day[j] : false;
            var rain = data.hourly.precipitation_probability ? data.hourly.precipitation_probability[j] : null;
            var label = j === start ? 'Now' : times[j].slice(11, 13);
            html += '<div class="hour">' +
                '<span class="hour-time">' + label + '</span>' +
                '<span class="hour-icon">' + iconSvg(data.hourly.weather_code[j], 24, night) + '</span>' +
                '<span class="hour-rain">' + (rain != null && rain >= 20 ? rain + '%' : '&nbsp;') + '</span>' +
                '<span class="hour-temp">' + Math.round(data.hourly.temperature_2m[j]) + '°</span>' +
                '</div>';
        }
        strip.innerHTML = html;
    }

    function render(data) {
        var c = data.current || {};
        var isDay = c.is_day !== 0;
        setSky(skyStateFor(c.weather_code, isDay));

        var icon = document.getElementById('hero-cond-icon');
        if (icon) icon.innerHTML = iconSvg(c.weather_code, 22, !isDay);
        text('hero-cond-label', labelFor(c.weather_code));

        if (data.daily) {
            text('hero-high', Math.round(data.daily.temperature_2m_max[0]));
            text('hero-low', Math.round(data.daily.temperature_2m_min[0]));
            var fmt = function (iso) { return iso ? iso.slice(11, 16) : '--'; };
            text('hero-sunrise', fmt(data.daily.sunrise[0]));
            text('hero-sunset', fmt(data.daily.sunset[0]));
        }
        renderHourly(data);
        document.dispatchEvent(new CustomEvent('hws:sky', { detail: data }));
    }

    function load() {
        fetch(URL)
            .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            })
            .then(render)
            .catch(function (err) {
                console.error('Error fetching sky conditions:', err);
                fallbackSky();
                var strip = document.getElementById('hourly-strip');
                if (strip && !strip.children.length) strip.innerHTML = '<p class="hourly-empty">Hourly outlook unavailable</p>';
            });
    }

    load();
    setInterval(load, REFRESH_MS);
})();
