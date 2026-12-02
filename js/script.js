const day = document.querySelector("#day");

if (day) {
    // Show sample hours for the selected day group.
    day.addEventListener("change", function () {
        const weekend = day.value === "weekend";
        document.querySelector("#dining-hours").textContent =
            weekend ? "10:00 AM–7:00 PM" : "7:30 AM–8:00 PM";
        document.querySelector("#westover-hours").textContent =
            weekend ? "12:00 PM–6:00 PM" : "11:00 AM–9:00 PM";
    });
}

const weather = document.querySelector("#weather");
const alerts = document.querySelector("#alerts");
const refresh = document.querySelector("#refresh");

// Limit both requests, including reading the response, to ten seconds.
async function getWeatherData(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
        throw new Error("Weather request failed");
    }

    return response.json();
}

// Get current temperature and wind for Lynchburg from Open-Meteo.
async function loadWeather() {
    weather.textContent = "Loading weather…";
    try {
        const data = await getWeatherData("https://api.open-meteo.com/v1/forecast?latitude=37.40&longitude=-79.18&current=temperature_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph");
        weather.textContent = data.current.temperature_2m + " °F · Wind " +
            data.current.wind_speed_10m + " mph";
    } catch (error) {
        weather.textContent = error.name === "TimeoutError"
            ? "Weather took too long to load. Try refreshing."
            : "Weather is unavailable right now. Try refreshing.";
    }
}

// Check active alerts from the National Weather Service.
async function loadAlerts() {
    try {
        const data = await getWeatherData("https://api.weather.gov/alerts/active?point=37.40,-79.18");
        alerts.textContent = data.features.map(function (alert) {
            return alert.properties.event;
        }).join(", ") || "No active alerts.";
    } catch {
        alerts.textContent = "Weather alerts are unavailable right now.";
    }
}

async function refreshWeather() {
    refresh.disabled = true;
    alerts.textContent = "Checking alerts…";
    try {
        await Promise.all([loadWeather(), loadAlerts()]);
    } finally {
        refresh.disabled = false;
    }
}

if (weather) {
    refresh.addEventListener("click", refreshWeather);
    refreshWeather();
}
