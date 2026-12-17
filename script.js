
// =====================================
// SMART WEATHER DASHBOARD
// Fetch API Weather Application
// =====================================

// Get HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");


// =====================================
// WEATHER CONDITION FUNCTION
// =====================================

function getWeatherInfo(code, isDay) {

    if (code === 0) {
        return {
            text: "Clear Sky",
            icon: isDay ? "☀️" : "🌙"
        };
    }

    if (code === 1) {
        return {
            text: "Mainly Clear",
            icon: "🌤️"
        };
    }

    if (code === 2) {
        return {
            text: "Partly Cloudy",
            icon: "⛅"
        };
    }

    if (code === 3) {
        return {
            text: "Overcast",
            icon: "☁️"
        };
    }

    if ([45, 48].includes(code)) {
        return {
            text: "Foggy",
            icon: "🌫️"
        };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return {
            text: "Drizzle",
            icon: "🌦️"
        };
    }

    if ([61, 63, 65, 66, 67].includes(code)) {
        return {
            text: "Rainy",
            icon: "🌧️"
        };
    }

    if ([71, 73, 75, 77].includes(code)) {
        return {
            text: "Snowfall",
            icon: "❄️"
        };
    }

    if ([80, 81, 82].includes(code)) {
        return {
            text: "Rain Showers",
            icon: "🌧️"
        };
    }

    if ([85, 86].includes(code)) {
        return {
            text: "Snow Showers",
            icon: "🌨️"
        };
    }

    if (code === 95 || code === 96 || code === 99) {
        return {
            text: "Thunderstorm",
            icon: "⛈️"
        };
    }

    return {
        text: "Weather Unavailable",
        icon: "🌡️"
    };
}


// =====================================
// FETCH CITY COORDINATES
// =====================================

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        message.className = "error";
        return;
    }

    try {

        // Display loading message
        message.textContent = "Loading weather information...";
        message.className = "loading";

        searchBtn.disabled = true;

        // Geocoding API
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        // Fetch city information
        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const geoData = await geoResponse.json();

        // Check city availability
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city name.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // =====================================
        // FETCH WEATHER INFORMATION
        // =====================================

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Get current weather
        const current = weatherData.current;

        // Get weather description and icon
        const weather = getWeatherInfo(
            current.weather_code,
            current.is_day
        );

        // =====================================
        // DISPLAY WEATHER DATA DYNAMICALLY
        // =====================================

        cityName.textContent =
            `${location.name}, ${location.country}`;

        weatherIcon.textContent = weather.icon;

        temperature.textContent =
            `${current.temperature_2m} °C`;

        description.textContent = weather.text;

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        windSpeed.textContent =
            `${current.wind_speed_10m} km/h`;

        feelsLike.textContent =
            `${current.apparent_temperature} °C`;

        // Success message
        message.textContent = "Weather information updated successfully!";
        message.className = "success";

    }

    catch (error) {

        // Handle errors
        message.textContent = error.message;
        message.className = "error";

        // Reset weather information
        cityName.textContent = "Weather Not Available";
        weatherIcon.textContent = "❌";
        temperature.textContent = "-- °C";
        description.textContent = "Please try another city";

        humidity.textContent = "-- %";
        windSpeed.textContent = "-- km/h";
        feelsLike.textContent = "-- °C";

    }

    finally {

        // Enable search button
        searchBtn.disabled = false;

    }

}


// =====================================
// SEARCH BUTTON EVENT
// =====================================

searchBtn.addEventListener("click", getWeather);


// Search using Enter key
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});


// Load initial weather
cityInput.value = "Nagpur";
getWeather();
