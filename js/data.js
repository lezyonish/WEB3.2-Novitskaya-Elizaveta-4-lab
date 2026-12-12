const videoExtension = ".mp4";

const weatherTypes = {
    sun: {
        description: "Ясно",
        icon: "assets/icons/sun.png",
        video: `assets/videos/SUN${videoExtension}`
    },
    clouds: {
        description: "Облачно",
        icon: "assets/icons/clouds.png",
        video: `assets/videos/CLOUDS${videoExtension}`
    },
    fog: {
        description: "Туман",
        icon: "assets/icons/fog.png",
        video: `assets/videos/FOGG${videoExtension}`
    },
    rain: {
        description: "Дождь",
        icon: "assets/icons/rain.png",
        video: `assets/videos/RAIN${videoExtension}`
    },
    snow: {
        description: "Снег",
        icon: "assets/icons/snow.png",
        video: `assets/videos/SNOW${videoExtension}`
    },
    thunderstorm: {
        description: "Гроза",
        icon: "assets/icons/thunderstorm.png",
        video: `assets/videos/MOLNIA${videoExtension}`
    }
};

function getWeatherInfo(code) {
    if (code === 0 || code === 1) {
        return weatherTypes.sun;
    }

    if (code === 2 || code === 3) {
        return weatherTypes.clouds;
    }

    if (code === 45 || code === 48) {
        return weatherTypes.fog;
    }

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return weatherTypes.rain;
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return weatherTypes.snow;
    }

    if ([95, 96, 99].includes(code)) {
        return weatherTypes.thunderstorm;
    }

    return weatherTypes.clouds;
}
