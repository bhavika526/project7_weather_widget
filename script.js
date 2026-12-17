
"use strict";

// ========================================
// 1. SELECT HTML ELEMENTS
// ========================================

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


// ========================================
// 2. UI MESSAGES
// ========================================

const MESSAGES = {
    EMPTY_INPUT: "Please enter a city name.",
    LOADING: "Loading weather information...",
    CITY_NOT_FOUND: "City not found. Please try another city.",
    WEATHER_ERROR: "Unable to retrieve weather information.",
    SUCCESS: "Weather information updated successfully!"
};


// ========================================
// 3. WEATHER CODE MAPPING
// ========================================

const WEATHER_CODES = {
    0: ["Clear Sky", "☀️", "🌙"],
    1: ["Mainly Clear", "🌤️", "🌤️"],
    2: ["Partly Cloudy", "⛅", "☁️"],
    3: ["Overcast", "☁️", "☁️"],

    45: ["Foggy", "🌫️", "🌫️"],
    48: ["Depositing Rime Fog", "🌫️", "🌫️"],

    51: ["Light Drizzle", "🌦️", "🌧️"],
    53: ["Moderate Drizzle", "🌦️", "🌧️"],
    55: ["Dense Drizzle", "🌧️", "🌧️"],
    56: ["Freezing Drizzle", "🌧️", "🌧️"],
    57: ["Heavy Freezing Drizzle", "🌧️", "🌧️"],

    61: ["Slight Rain", "🌦️", "🌧️"],
    63: ["Moderate Rain", "🌧️", "🌧️"],
    65: ["Heavy Rain", "🌧️", "🌧️"],
    66: ["Freezing Rain", "🌧️", "🌧️"],
    67: ["Heavy Freezing Rain", "🌧️", "🌧️"],

    71: ["Slight Snowfall", "🌨️", "🌨️"],
    73: ["Moderate Snowfall", "❄️", "❄️"],
    75: ["Heavy Snowfall", "❄️", "❄️"],
    77: ["Snow Grains", "❄️", "❄️"],

    80: ["Slight Rain Showers", "🌦️", "🌧️"],
    81: ["Moderate Rain Showers", "🌧️", "🌧️"],
    82: ["Violent Rain Showers", "⛈️", "⛈️"],

    85: ["Slight Snow Showers", "🌨️", "🌨️"],
    86: ["Heavy Snow Showers", "❄️", "❄️"],

    95: ["Thunderstorm", "⛈️", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️", "⛈️"],
    99: ["Heavy Thunderstorm with Hail", "⛈️", "⛈️"]
};


// ========================================
// 4. GET WEATHER DESCRIPTION
// ========================================

const getWeatherInfo = (code, isDay) => {

    const weather = WEATHER_CODES[code];

    if (!weather) {
        return {
            text: "Weather Unavailable",
            icon: "🌡️"
        };
    }

    return {
        text: weather[0],
        icon: isDay ? weather[1] : weather[2]
    };
};


// ========================================
// 5. DISPLAY WEATHER DATA
// ========================================

const renderWeather = (data, location) => {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    cityName.textContent =
        `${location.name}, ${location.country}`;

    temperature.textContent =
        `${current.temperature_2m} °C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    feelsLike.textContent =
        `${current.apparent_temperature} °C`;

    weatherIcon.textContent = weather.icon;

    description.textContent = weather.text;

    weatherIcon.setAttribute("aria-label", weather.text);

};


// ========================================
// 6. DISPLAY STATUS MESSAGES
// ========================================

const showMessage = (text, type) => {

    message.textContent = text;

    message.className = type;

};


// ========================================
// 7. RESET WEATHER INFORMATION
// ========================================

const resetWeather = () => {

    cityName.textContent = "Weather Not Available";

    temperature.textContent = "-- °C";

    humidity.textContent = "-- %";

    windSpeed.textContent = "-- km/h";

    feelsLike.textContent = "-- °C";

    weatherIcon.textContent = "🌡️";

    weatherIcon.setAttribute(
        "aria-label",
        "Weather unavailable"
    );

    description.textContent = "Please try again";

};


// ========================================
// 8. FETCH CITY COORDINATES
// ========================================

const getWeather = async () => {

    const city = cityInput.value.trim();

    // Validate city input
    if (!city) {

        showMessage(
            MESSAGES.EMPTY_INPUT,
            "error"
        );

        return;
    }

    try {

        // Show loading status
        showMessage(
            MESSAGES.LOADING,
            "loading"
        );

        searchBtn.disabled = true;

        // Geocoding API URL
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        // Fetch city coordinates
        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city information.");
        }

        const geoData = await geoResponse.json();

        // Check if city exists
        if (!geoData.results || geoData.results.length === 0) {

            throw new Error(MESSAGES.CITY_NOT_FOUND);

        }

        const location = geoData.results[0];

        const latitude = location.latitude;

        const longitude = location.longitude;


        // ====================================
        // 9. FETCH WEATHER INFORMATION
        // ====================================

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;

        // Fetch weather data
        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {

            throw new Error(MESSAGES.WEATHER_ERROR);

        }

        // Convert API response into JSON
        const weatherData = await weatherResponse.json();

        if (!weatherData.current) {

            throw new Error(MESSAGES.WEATHER_ERROR);

        }


        // ====================================
        // 10. UPDATE WEATHER INFORMATION
        // ====================================

        renderWeather(weatherData, location);

        showMessage(
            MESSAGES.SUCCESS,
            "success"
        );

    }

    catch (error) {

        console.error("Weather Error:", error);

        resetWeather();

        showMessage(
            error.message || MESSAGES.WEATHER_ERROR,
            "error"
        );

    }

    finally {

        // Always enable the button
        searchBtn.disabled = false;

    }

};


// ========================================
// 11. SEARCH BUTTON EVENT
// ========================================

searchBtn.addEventListener("click", getWeather);


// ========================================
// 12. SEARCH USING ENTER KEY
// ========================================

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        getWeather();

    }

});


// ========================================
// 13. LOAD DEFAULT CITY
// ========================================

cityInput.value = "Nagpur";

getWeather();
