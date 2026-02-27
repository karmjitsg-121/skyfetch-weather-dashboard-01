function WeatherApp() {
  this.searchInput = document.getElementById("search-input");
  this.searchBtn = document.getElementById("search-btn");
  this.weatherContainer = document.getElementById("weather-container");
  this.recentContainer = document.getElementById("recent-searches");
  this.clearBtn = document.getElementById("clear-history");

  this.apiKey = "1a32acdcd4beaeb8f5220cb47579d176";

  this.recentCities =
    JSON.parse(localStorage.getItem("recentCities")) || [];
}

WeatherApp.prototype.init = function () {
  this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
  this.clearBtn.addEventListener("click", this.clearHistory.bind(this));

  this.displayRecentCities();
  this.autoLoadLastCity();
  this.showWelcome();
};

WeatherApp.prototype.showWelcome = function () {
  this.weatherContainer.innerHTML = `
    <h2>Welcome to SkyFetch ☁️</h2>
    <p>Search for a city to see current weather and 5-day forecast</p>
  `;
};

WeatherApp.prototype.handleSearch = function () {
  const city = this.searchInput.value.trim();
  if (!city) return;

  this.getWeather(city);
  this.searchInput.value = "";
};

WeatherApp.prototype.getWeather = async function (city) {
  this.showLoading();

  try {
    const currentUrl =
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${this.apiKey}&units=metric`;

    const forecastUrl =
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${this.apiKey}&units=metric`;

    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);

    if (!currentRes.ok || !forecastRes.ok) {
      throw new Error("City not found");
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    this.displayWeather(currentData);

    const processedForecast = this.processForecastData(forecastData.list);
    this.displayForecast(processedForecast);

    // ✅ SAVE TO LOCAL STORAGE
    this.saveRecentCity(city);
    this.displayRecentCities();
    localStorage.setItem("lastCity", city);

  } catch (error) {
    this.showError(error.message);
  }
};

WeatherApp.prototype.processForecastData = function (forecastList) {
  const daily = forecastList.filter(item =>
    item.dt_txt.includes("12:00:00")
  );

  return daily.slice(0, 5);
};

WeatherApp.prototype.displayWeather = function (data) {
  this.weatherContainer.innerHTML = `
    <div class="current-weather">
      <h2>${data.name}</h2>
      <h3>${data.main.temp}°C</h3>
      <p>${data.weather[0].description}</p>
      <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" />
    </div>
    <div id="forecast-container" class="forecast-grid"></div>
  `;
};

WeatherApp.prototype.displayForecast = function (forecastArray) {
  const container = document.getElementById("forecast-container");

  forecastArray.forEach(day => {
    const date = new Date(day.dt_txt);
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });

    container.innerHTML += `
      <div class="forecast-card">
        <h4>${dayName}</h4>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" />
        <p>${day.main.temp}°C</p>
        <p>${day.weather[0].description}</p>
      </div>
    `;
  });
};

WeatherApp.prototype.showLoading = function () {
  this.weatherContainer.innerHTML = "<p>Loading...</p>";
};

WeatherApp.prototype.showError = function (message) {
  this.weatherContainer.innerHTML = `
    <p style="color:red;">${message}</p>
  `;
};



// ================= PART 4 LOCAL STORAGE =================

// Save recent city
WeatherApp.prototype.saveRecentCity = function (city) {
  city = city.toLowerCase();

  this.recentCities = this.recentCities.filter(c => c !== city);
  this.recentCities.unshift(city);

  if (this.recentCities.length > 5) {
    this.recentCities.pop();
  }

  localStorage.setItem(
    "recentCities",
    JSON.stringify(this.recentCities)
  );
};

// Display recent cities
WeatherApp.prototype.displayRecentCities = function () {
  this.recentContainer.innerHTML = "";

  this.recentCities.forEach(city => {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.classList.add("recent-btn");

    btn.addEventListener("click", () => {
      this.getWeather(city);
    });

    this.recentContainer.appendChild(btn);
  });
};

// Clear history
WeatherApp.prototype.clearHistory = function () {
  localStorage.removeItem("recentCities");
  this.recentCities = [];
  this.displayRecentCities();
};

// Auto load last searched city
WeatherApp.prototype.autoLoadLastCity = function () {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    this.getWeather(lastCity);
  }
};



// ================= START APP =================

const app = new WeatherApp();
app.init();