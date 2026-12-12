
async function getWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min",
        forecast_days: "3",
        timezone: "auto",
        wind_speed_unit: "ms"
    });

    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
    );

    if (!response.ok) {
        throw new Error("Не удалось получить прогноз погоды");
    }

    return await response.json();
}

async function searchCities(name) {
    const params = new URLSearchParams({
        name: name,
        count: "6",
        language: "ru",
        format: "json"
    });

    const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?${params}`
    );

    if (!response.ok) {
        throw new Error("Не удалось найти город");
    }

    const data = await response.json();

    return data.results || [];
}
