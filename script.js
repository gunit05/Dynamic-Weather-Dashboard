const apiKey = "884bc97733fda63832d5f4b1927adcac";
let isCelsius = true;
let currentLat, currentLon;

document.getElementById("unit-toggle").addEventListener("click", () => {
  isCelsius = !isCelsius;
  if (currentLat && currentLon) {
    getWeather(currentLat, currentLon);
  }
});

document.getElementById("refresh").addEventListener("click", () => {
  if (currentLat && currentLon) {
    getWeather(currentLat, currentLon);
  }
});

// Get user location
navigator.geolocation.getCurrentPosition(success, error);

function success(position) {
  currentLat = position.coords.latitude;
  currentLon = position.coords.longitude;
  document.getElementById("coords").innerText = `Lat: ${currentLat.toFixed(2)}, Lon: ${currentLon.toFixed(2)}`;
  getWeather(currentLat, currentLon);
}

function error() {
  document.getElementById("weather").innerText = "Unable to retrieve location.";
}

// Fetch weather data
function getWeather(lat, lon) {
  let units = isCelsius ? "metric" : "imperial";
  let unitSymbol = isCelsius ? "°C" : "°F";

  // Current weather
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${units}`)
    .then(res => res.json())
    .then(data => {
      document.getElementById("weather").innerHTML =
        `🌡️ ${data.main.temp}${unitSymbol} | ${data.weather[0].description}`;
      document.getElementById("last-update").innerText =
        "Last update: " + new Date().toLocaleTimeString();
    });

  // Forecast (next hours & days) using OneCall API
  fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${units}`)
    .then(res => res.json())
    .then(data => {
      renderHourly(data.list.slice(0, 6), unitSymbol); // Next 6 slots (~18 hours)
      renderDaily(data.list, unitSymbol); // Approx daily
    });
}

// Render hourly forecast
function renderHourly(list, unitSymbol) {
  let hourlyDiv = document.getElementById("hourly");
  hourlyDiv.innerHTML = "";
  list.forEach(item => {
    let div = document.createElement("div");
    div.className = "forecast-item";
    div.innerHTML = `
      <p>${new Date(item.dt * 1000).getHours()}:00</p>
      <p>${item.main.temp}${unitSymbol}</p>
      <p>${item.weather[0].main}</p>
    `;
    hourlyDiv.appendChild(div);
  });
}

// Render daily forecast (approx by taking every 8th entry = ~1 day)
function renderDaily(list, unitSymbol) {
  let dailyDiv = document.getElementById("daily");
  dailyDiv.innerHTML = "";
  for (let i = 0; i < list.length; i += 8) {
    let item = list[i];
    let div = document.createElement("div");
    div.className = "forecast-item";
    div.innerHTML = `
      <p>${new Date(item.dt * 1000).toDateString()}</p>
      <p>${item.main.temp}${unitSymbol}</p>
      <p>${item.weather[0].main}</p>
    `;
    dailyDiv.appendChild(div);
  }
}
