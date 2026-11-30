// 7-day forecast for Howth, Co. Dublin, via Open-Meteo (free, no API key,
// CORS-enabled — fetched directly from the browser, no proxy worker needed).
const LATITUDE = 53.3898;
const LONGITUDE = -6.0657;
const FORECAST_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
    '&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max,uv_index_max' +
    '&hourly=temperature_2m,precipitation_probability,weathercode' +
    '&timezone=Europe%2FDublin&forecast_days=7';

// Weather labels/icons (WEATHER_LABELS, iconSvg, labelFor) live in
// weather-codes.js, shared with sky.js.

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

function dayLabel(dateStr, index) {
    if (index === 0) return 'Today';
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('en-IE', { weekday: 'short' });
}

function renderHero(daily) {
    const code = daily.weathercode[0];
    setHtml('forecast-hero-icon', iconSvg(code, 22));
    setText('forecast-hero-temp', Math.round(daily.temperature_2m_max[0]));
    setText('forecast-hero-desc', labelFor(code));
    setText('forecast-hero-high', Math.round(daily.temperature_2m_max[0]));
    setText('forecast-hero-low', Math.round(daily.temperature_2m_min[0]));
    setText('forecast-hero-rain', (daily.precipitation_probability_max[0] ?? 0) + '%');
    setText('forecast-hero-wind', Math.round(daily.windspeed_10m_max[0]) + ' km/h');
    setText('forecast-hero-uv', daily.uv_index_max[0] != null ? Math.round(daily.uv_index_max[0]) : '--');
}

// Apple-style day rows: each day's low→high is drawn as a segment of a
// shared temperature scale spanning the whole week's min→max, so days are
// visually comparable at a glance.
function renderDays(daily) {
    const container = document.getElementById('forecast-days');
    if (!container) return;
    const count = Math.min(daily.time.length, 7);
    const lows = daily.temperature_2m_min.slice(0, count);
    const highs = daily.temperature_2m_max.slice(0, count);
    const weekMin = Math.floor(Math.min(...lows));
    const weekMax = Math.ceil(Math.max(...highs));
    const span = Math.max(1, weekMax - weekMin);
    const pct = (t) => ((t - weekMin) / span * 100).toFixed(1) + '%';
    let html = '';
    for (let i = 0; i < count; i++) {
        const code = daily.weathercode[i];
        const rain = daily.precipitation_probability_max[i] ?? 0;
        html += `
            <div class="fc-row${i === 0 ? ' today' : ''}">
                <span class="fc-day">${dayLabel(daily.time[i], i)}</span>
                <span class="fc-icon" title="${labelFor(code)}">${iconSvg(code, 26)}</span>
                <span class="fc-rain">${rain >= 10 ? rain + '%' : ''}</span>
                <span class="fc-lo">${Math.round(lows[i])}°</span>
                <span class="fc-bar" style="--lo:${pct(lows[i])};--hi:${pct(highs[i])}"><span class="fc-bar-fill"></span></span>
                <span class="fc-hi">${Math.round(highs[i])}°</span>
            </div>
        `;
    }
    container.innerHTML = html;
}

let hourlyChart = null;
let lastHourly = null;

function renderHourlyChart(hourly) {
    lastHourly = hourly;
    const canvas = document.getElementById('hourly-trend-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    const count = Math.min(hourly.time.length, 48);
    const labels = hourly.time.slice(0, count).map((t) =>
        new Date(t).toLocaleTimeString('en-IE', { hour: '2-digit' }));
    const temps = hourly.temperature_2m.slice(0, count);
    const rainChance = hourly.precipitation_probability.slice(0, count);

    const styles = getComputedStyle(document.documentElement);
    const text = styles.getPropertyValue('--color-text-dim').trim() || '#a2abb5';
    const grid = styles.getPropertyValue('--color-border').trim() || 'rgba(255,255,255,0.07)';

    if (hourlyChart) hourlyChart.destroy();
    hourlyChart = new Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Temperature (°C)',
                    data: temps,
                    borderColor: '#ea4228',
                    backgroundColor: '#ea422822',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.3,
                    yAxisID: 'y',
                },
                {
                    label: 'Rain chance (%)',
                    data: rainChance,
                    borderColor: '#4a90e2',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [4, 4],
                    pointRadius: 0,
                    fill: false,
                    tension: 0.3,
                    yAxisID: 'y1',
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: true, labels: { color: text, boxWidth: 12, font: { size: 11 } } },
            },
            scales: {
                x: { ticks: { color: text, maxTicksLimit: 12 }, grid: { color: grid } },
                y: { position: 'left', ticks: { color: text }, grid: { color: grid }, title: { display: true, text: '°C', color: text } },
                y1: { position: 'right', min: 0, max: 100, ticks: { color: text }, grid: { display: false }, title: { display: true, text: '%', color: text } },
            },
        },
    });
}

async function fetchForecast() {
    try {
        const response = await fetch(FORECAST_URL);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (!data.daily || !data.hourly) throw new Error('Unexpected forecast response shape');

        renderHero(data.daily);
        renderDays(data.daily);
        renderHourlyChart(data.hourly);

        setText('forecast-updated', 'Updated ' + new Date().toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }));
    } catch (error) {
        console.error('Error fetching forecast:', error);
        setText('forecast-updated', 'Forecast unavailable');
        const days = document.getElementById('forecast-days');
        if (days) days.innerHTML = '<p class="alert-error">Could not load the forecast. Please try again later.</p>';
    }
}

fetchForecast();
document.addEventListener('hws:themechange', () => { if (lastHourly) renderHourlyChart(lastHourly); });
setInterval(fetchForecast, 30 * 60 * 1000);
