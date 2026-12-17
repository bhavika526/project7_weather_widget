
"use strict";

/* =========================================
   SMART WEATHER DASHBOARD
   Open-Meteo Fetch API Implementation
========================================= */


/* 1. SELECT HTML ELEMENTS */

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");
const weatherIcon = document.getElementById("weatherIcon");
const description = document.getElementById("description");
const lastUpdated = document.getElementById("lastUpdated");


/* 2. CENTRALIZED UI MESSAGES */

const MESSAGES = {
    EMPTY_INPUT: "Please enter a city name.",
    LOADING: "Loading weather information...",
    SUCCESS: "Weather information updated successfully!",
    CITY_NOT_FOUND: "City not found. Please enter a valid city name.",
    WEATHER_ERROR: "Unable to retrieve weather information. Please try again.",
    NETWORK_ERROR: "Network error. Please check your internet connection."
};


/* 3. WEATHER CODE MAPPING */

const WEATHER_CODES = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Depositing Rime Fog", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Moderate Drizzle", "🌦️"],
    55: ["Dense Drizzle", "🌧️"],
    56: ["Freezing Drizzle", "🌧️"],
    57: ["Heavy Freezing Drizzle", "🌧️"],
    61: ["Slight Rain", "🌦️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    66: ["Freezing Rain", "🌧️"],
    67: ["Heavy Freezing Rain", "🌧️"],
    71: ["Slight Snowfall", "🌨️"],
    73: ["Moderate Snowfall", "❄️"],
    75: ["Heavy Snowfall", "❄️"],
    77: ["Snow Grains", "❄️"],
    80: ["Slight Rain Showers", "🌦️"],
    81: ["Moderate Rain Showers", "🌧️"],
    82: ["Heavy Rain Showers", "⛈️"],
    85: ["Slight Snow Showers", "🌨️"],
    86: ["Heavy Snow Showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm with Hail", "⛈️"]
};


/* 4. DISPLAY STATUS MESSAGES */

const showMessage = (text, type) => {

    message.textContent = text;

    message.className = "message";

    if (["success", "error", "loading"].includes(type)) {
        message.classList.add(type);
    }

};


/* 5. GET WEATHER DESCRIPTION */

const getWeatherInfo = (code, isDay) => {

    const weatherInfo = WEATHER_CODES[code] || [
        "Weather Unavailable",
        "🌡️"
    ];

    if (code === 0 && isDay === 0) {
        return ["Clear Night", "🌙"];
    }

    if (code === 1 && isDay === 0) {
        return ["Mainly Clear Night", "🌙"];
    }

    return weatherInfo;

};


/* 6. FORMAT WEATHER VALUES */

const formatNumber = (value, digits = 1) => {

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "--";
    }

    return number.toFixed(digits);

};


/* 7. RENDER WEATHER DATA */

const renderWeather = (data) => {

    const { current, location } = data;

    const weatherInfo = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    // Update city name
    cityName.textContent =
        `${location.name}, ${location.country || "Unknown Country"}`;

    // Update temperature
    temperature.textContent =
        `${formatNumber(current.temperature_2m)} °C`;

    // Update humidity
    humidity.textContent =
        `${formatNumber(current.relative_humidity_2m, 0)}%`;

    // Update wind speed
    windSpeed.textContent =
        `${formatNumber(current.wind_speed_10m)} km/h`;

    // Update feels-like temperature
    feelsLike.textContent =
        `${formatNumber(current.apparent_temperature)} °C`;

    // Update weather icon
    weatherIcon.textContent = weatherInfo[1];

    weatherIcon.setAttribute(
        "aria-label",
        weatherInfo[0]
    );

    // Update weather description
    description.textContent = weatherInfo[0];

    // Update last updated information
    lastUpdated.textContent =
        `Last updated: ${current.time || "Current observation time"}`;

};


/* 8. FETCH WEATHER INFORMATION */

const fetchWeather = async (city) => {

    // A. Build geocoding API URL

    const geoURL =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    // B. Fetch city coordinates

    const geoResponse = await fetch(geoURL);

    if (!geoResponse.ok) {
        throw new Error(MESSAGES.CITY_NOT_FOUND);
    }

    // C. Convert geocoding response into JSON

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
        throw new Error("CITY_NOT_FOUND");
    }

    // D. Extract city information

    const location = geoData.results[0];

    const latitude = location.latitude;
    const longitude = location.longitude;


    // E. Build complete Open-Meteo weather URL

    const weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;


    // F. Fetch current weather data

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
        throw new Error(MESSAGES.WEATHER_ERROR);
    }

    // G. Parse weather JSON response

    const weatherData = await weatherResponse.json();

    if (!weatherData.current) {
        throw new Error(MESSAGES.WEATHER_ERROR);
    }

    // H. Return combined weather and location data

    return {
        current: weatherData.current,
        location: location
    };

};


/* 9. HANDLE WEATHER SEARCH */

const searchWeather = async () => {

    const city = cityInput.value.trim();

    // Validate empty input

    if (!city) {

        showMessage(
            MESSAGES.EMPTY_INPUT,
            "error"
        );

        cityInput.focus();

        return;
    }

    // Disable button during API request

    searchBtn.disabled = true;

    searchBtn.textContent = "Searching...";

    showMessage(
        MESSAGES.LOADING,
        "loading"
    );

    try {

        // Fetch weather information

        const weatherData = await fetchWeather(city);

        // Display weather information

        renderWeather(weatherData);

        // Display success message

        showMessage(
            MESSAGES.SUCCESS,
            "success"
        );

    }

    catch (error) {

        console.error("Weather Error:", error);

        if (error.message === "CITY_NOT_FOUND") {

            showMessage(
                MESSAGES.CITY_NOT_FOUND,
                "error"
            );

        } else if (
            error instanceof TypeError
        ) {

            showMessage(
                MESSAGES.NETWORK_ERROR,
                "error"
            );

        } else {

            showMessage(
                error.message || MESSAGES.WEATHER_ERROR,
                "error"
            );

        }

    }

    finally {

        // Always restore the Search button

        searchBtn.disabled = false;

        searchBtn.textContent = "Search Weather";

    }

};


/* 10. SEARCH BUTTON EVENT LISTENER */

searchBtn.addEventListener("click", () => {

    searchWeather();

});


/* 11. ENTER KEY EVENT LISTENER */

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !searchBtn.disabled) {

        searchWeather();

    }

});


/* 12. LOAD DEFAULT WEATHER */

cityInput.value = "Nagpur";

searchWeather();
