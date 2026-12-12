const cityNameElement = document.querySelector("[data-city-name]");
const locationLabelElement = document.querySelector("[data-location-label]");
const temperatureElement = document.querySelector("[data-temperature]");
const weatherIcon = document.querySelector("[data-weather-icon]");
const conditionElement = document.querySelector("[data-condition]");
const feelsLikeElement = document.querySelector("[data-feels-like]");
const windElement = document.querySelector("[data-wind]");
const humidityElement = document.querySelector("[data-humidity]");
const weatherCat = document.querySelector("[data-weather-cat]");

const cityList = document.querySelector("[data-city-list]");
const cityForm = document.querySelector("[data-city-form]");
const cityInput = document.querySelector("[data-city-input]");
const cityError = document.querySelector("[data-city-error]");
const suggestionsList = document.querySelector("[data-city-suggestions]");
const statusElement = document.querySelector("[data-app-status]");

const refreshButton = document.querySelector("[data-refresh]");
const addCityButton = document.querySelector("[data-toggle-city-form]");

let mainLocation = null;
let cities = [];
let activePlace = null;
let selectedCity = null;
let firstLocationMode = false;
let searchTimer = null;
let searchNumber = 0;
let requestNumber = 0;
let videoNumber = 0;
let catChangeTimer = null;

function saveData() {
    localStorage.setItem("weatherAppData", JSON.stringify({
        mainLocation: mainLocation,
        cities: cities,
        activePlaceId: activePlace ? activePlace.id : null
    }));
}

function showStatus(message, state) {
    statusElement.textContent = message;
    statusElement.dataset.state = state;
}

function renderCities() {
    cityList.replaceChildren();

    const allPlaces = mainLocation
        ? [mainLocation, ...cities]
        : cities;

    allPlaces.forEach(city => {
        const button = document.createElement("button");

        button.type = "button";
        button.classList.add("city-button");
        button.textContent = city.isCurrent
            ? "Текущее местоположение"
            : city.name;

        if (activePlace && String(activePlace.id) === String(city.id)) {
            button.classList.add("city-button--active");
        }

        button.addEventListener("click", () => {
            setActivePlace(city);
        });

        cityList.append(button);
    });
}

function setActivePlace(place) {
    activePlace = place;

    locationLabelElement.textContent = place.isCurrent
        ? "Текущее местоположение"
        : place.country || "Выбранный город";

    cityNameElement.textContent = place.name;

    saveData();
    renderCities();
    loadPlace(place);
}

function clearWeather() {
    temperatureElement.textContent = "--";
    feelsLikeElement.textContent = "--°";
    windElement.textContent = "-- м/с";
    humidityElement.textContent = "--%";
    weatherIcon.hidden = true;

    document.querySelectorAll(".forecast-day").forEach(day => {
        day.querySelector("[data-forecast-temperature]").textContent = "--°";
        day.querySelector("[data-forecast-icon]").hidden = true;
    });
}

async function loadPlace(place) {
    const currentRequest = ++requestNumber;

    showStatus("Загрузка погоды...", "loading");
    conditionElement.textContent = "Загрузка погоды...";
    clearWeather();

    try {
        const data = await getWeather(
            place.latitude,
            place.longitude
        );

        if (currentRequest !== requestNumber) {
            return;
        }

        showWeather(data);
        showStatus("Погода обновлена", "success");

    } catch (error) {
        if (currentRequest !== requestNumber) {
            return;
        }

        conditionElement.textContent = "Нет данных о погоде";
        weatherCat.hidden = true;
        showStatus("Не удалось загрузить погоду. Попробуйте обновить.", "error");
    }
}

function changeCat(temperature, weather) {
    let path;
    let description;

    if (weather === weatherTypes.rain || weather === weatherTypes.thunderstorm) {
        path = "assets/images/cat4.png";
        description = "Котик в дождевике";
    } else if (temperature <= 2) {
        path = "assets/images/cat1.png";
        description = "Котик в зимней шапке и шарфе";
    } else if (temperature >= 17) {
        path = "assets/images/cat2.png";
        description = "Котик в солнечных очках на лежаке";
    } else {
        path = "assets/images/cat3.png";
        description = "Котик в куртке";
    }

    clearTimeout(catChangeTimer);

    if (weatherCat.hidden) {
        weatherCat.src = path;
        weatherCat.alt = description;
        weatherCat.hidden = false;
        return;
    }

    if (weatherCat.getAttribute("src") === path) {
        weatherCat.classList.remove("weather-card__cat--fading");
        return;
    }

    weatherCat.classList.add("weather-card__cat--fading");

    catChangeTimer = setTimeout(() => {
        weatherCat.src = path;
        weatherCat.alt = description;
        weatherCat.classList.remove("weather-card__cat--fading");
    }, 400);
}

function showWeather(data) {
    const current = data.current;
    const weather = getWeatherInfo(current.weather_code);

    changeCat(current.temperature_2m, weather);

    temperatureElement.textContent = Math.round(current.temperature_2m);
    feelsLikeElement.textContent = Math.round(current.apparent_temperature) + "°";
    windElement.textContent = Math.round(current.wind_speed_10m) + " м/с";
    humidityElement.textContent = current.relative_humidity_2m + "%";

    conditionElement.textContent = weather.description;

    weatherIcon.src = weather.icon;
    weatherIcon.alt = weather.description;
    weatherIcon.hidden = false;

    changeBackground(weather.video);

    const forecastDays = document.querySelectorAll(".forecast-day");

    forecastDays.forEach(day => {
        const index = Number(day.dataset.forecastDay);
        const code = data.daily.weather_code[index];
        const dayWeather = getWeatherInfo(code);

        const icon = day.querySelector("[data-forecast-icon]");
        const temperature = day.querySelector("[data-forecast-temperature]");

        const max = Math.round(data.daily.temperature_2m_max[index]);
        const min = Math.round(data.daily.temperature_2m_min[index]);

        icon.src = dayWeather.icon;
        icon.alt = dayWeather.description;
        icon.hidden = false;

        temperature.textContent = `${max}° / ${min}°`;
    });
}

function changeBackground(path) {
    const videos = document.querySelectorAll(".background__video");
    const activeVideo = document.querySelector(".background__video--active");

    const nextVideo = Array.from(videos).find(video => video !== activeVideo);

    if (!activeVideo || !nextVideo || activeVideo.dataset.path === path) {
        return;
    }

    const currentChange = ++videoNumber;

    nextVideo.pause();
    nextVideo.oncanplay = null;
    nextVideo.removeAttribute("src");
    nextVideo.load();

    nextVideo.dataset.path = path;
    nextVideo.src = path;

    nextVideo.oncanplay = () => {
        if (currentChange !== videoNumber) {
            return;
        }

        nextVideo.play().catch(() => {});

        nextVideo.classList.add("background__video--active");
        activeVideo.classList.remove("background__video--active");

        setTimeout(() => {
            if (currentChange !== videoNumber) {
                return;
            }

            activeVideo.pause();
            activeVideo.removeAttribute("src");
            activeVideo.load();
        }, 1900);

        nextVideo.oncanplay = null;
    };

    nextVideo.load();
}

function showFirstLocationForm() {
    firstLocationMode = true;

    cityForm.hidden = false;
    cityInput.placeholder = "Введите ваш город";

    cityNameElement.textContent = "Выберите город";
    locationLabelElement.textContent = "МЕСТОПОЛОЖЕНИЕ";

    showStatus("Не удалось определить местоположение. Введите город.", "error");
    cityInput.focus();
}

function requestLocation() {
    if (!navigator.geolocation) {
        showFirstLocationForm();
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            mainLocation = {
                id: "current",
                name: "Моё местоположение",
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                isCurrent: true
            };

            setActivePlace(mainLocation);
        },
        () => {
            showFirstLocationForm();
        },
        {
            timeout: 12000
        }
    );
}

function clearCityForm() {
    clearTimeout(searchTimer);
    searchNumber++;
    cityInput.value = "";
    cityError.textContent = "";
    suggestionsList.replaceChildren();
    selectedCity = null;
}

addCityButton.addEventListener("click", () => {
    cityForm.hidden = !cityForm.hidden;

    if (!cityForm.hidden) {
        firstLocationMode = !mainLocation;
        cityInput.focus();
    } else {
        clearCityForm();
    }
});

cityInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const currentSearch = ++searchNumber;

    selectedCity = null;
    cityError.textContent = "";
    suggestionsList.replaceChildren();

    const value = cityInput.value.trim();

    if (value.length < 2) {
        return;
    }

    cityError.textContent = "Поиск городов...";

    searchTimer = setTimeout(async () => {
        try {
            const results = await searchCities(value);

            if (currentSearch !== searchNumber) {
                return;
            }

            cityError.textContent = "";

            if (results.length === 0) {
                cityError.textContent = "Город не найден";
                return;
            }

            results.forEach(city => {
                const item = document.createElement("li");

                const cityLabel = [
                    city.name,
                    city.admin1,
                    city.country
                ].filter(Boolean).join(", ");

                item.textContent = cityLabel;

                item.addEventListener("click", () => {
                    clearTimeout(searchTimer);
                    searchNumber++;

                    selectedCity = {
                        id: String(city.id),
                        name: city.name,
                        country: city.country,
                        latitude: city.latitude,
                        longitude: city.longitude,
                        timezone: city.timezone,
                        isCurrent: false
                    };

                    cityInput.value = cityLabel;
                    suggestionsList.replaceChildren();
                    cityError.textContent = "";
                });

                suggestionsList.append(item);
            });

        } catch (error) {
            if (currentSearch === searchNumber) {
                cityError.textContent = "Ошибка поиска города";
            }
        }
    }, 350);
});

cityForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!selectedCity) {
        cityError.textContent = "Выберите город из списка подсказок";
        return;
    }

    const alreadyAdded = cities.some(city =>
        String(city.id) === String(selectedCity.id)
    );

    const isMainLocation = mainLocation &&
        String(mainLocation.id) === String(selectedCity.id);

    if (!firstLocationMode && (alreadyAdded || isMainLocation)) {
        cityError.textContent = "Этот город уже добавлен";
        return;
    }

    if (firstLocationMode || !mainLocation) {
        mainLocation = selectedCity;
        firstLocationMode = false;
    } else {
        cities.push(selectedCity);
    }

    const place = selectedCity;

    cityForm.hidden = true;
    clearCityForm();

    setActivePlace(place);
});

refreshButton.addEventListener("click", () => {
    if (activePlace) {
        loadPlace(activePlace);
    }
});

function startApp() {
    let savedData = null;

    try {
        savedData = JSON.parse(localStorage.getItem("weatherAppData"));
    } catch (error) {
        savedData = null;
    }

    if (savedData) {
        mainLocation = savedData.mainLocation || null;
        cities = Array.isArray(savedData.cities) ? savedData.cities : [];

        renderCities();

        if (mainLocation) {
            activePlace = [mainLocation, ...cities].find(place =>
                String(place.id) === String(savedData.activePlaceId)
            ) || mainLocation;

            setActivePlace(activePlace);
            return;
        }
    }

    requestLocation();
}

startApp();
