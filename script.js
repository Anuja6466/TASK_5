const apiKey = "a48035943475a1159202440b54c661c9"; // Replace with your OpenWeatherMap key

const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const toggleBtn = document.getElementById("toggle-btn");
const cityInput = document.getElementById("city-input");

let isCelsius = true;
let currentWeatherData = null;
let forecastData = null;

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if(city) getWeatherByCity(city);
  else alert("Enter city name");
});

locationBtn.addEventListener("click", () => {
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(
      (pos) => getWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      () => alert("Location denied")
    );
  } else alert("Geolocation not supported");
});

toggleBtn.addEventListener("click", () => {
  isCelsius = !isCelsius;
  if(currentWeatherData) displayCurrentWeather(currentWeatherData);
  if(forecastData) displayForecast(forecastData);
});

async function getWeatherByCity(city){
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  fetchWeather(url);
}

async function getWeatherByCoords(lat, lon){
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  fetchWeather(url);
}

async function fetchWeather(url){
  try{
    const res = await fetch(url);
    const data = await res.json();
    if(data.cod != 200) { alert(data.message); return; }
    currentWeatherData = data;
    displayCurrentWeather(data);
    fetchForecast(data.coord.lat, data.coord.lon);
    updateBackground(data.weather[0].main);
    addWeatherAnimation(data.weather[0].main);
  }catch(err){ console.error(err); alert("Error fetching data"); }
}

function displayCurrentWeather(data){
  const cw = document.getElementById("current-weather");
  cw.hidden = false;
  document.getElementById("city-name").textContent = `${data.name}, ${data.sys.country}`;
  
  const cityTime = new Date((data.dt + data.timezone) * 1000);
  document.getElementById("city-time").textContent = `🕒 Local Time: ${cityTime.toUTCString().slice(-12, -4)}`;
  
  const temp = isCelsius ? data.main.temp : (data.main.temp*9/5+32);
  const feels = isCelsius ? data.main.feels_like : (data.main.feels_like*9/5+32);
  document.getElementById("temperature").textContent = `${temp.toFixed(1)}°${isCelsius?'C':'F'}`;
  document.getElementById("feels-like").textContent = `Feels like: ${feels.toFixed(1)}°${isCelsius?'C':'F'}`;
  
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `Humidity: ${data.main.humidity}%`;
  document.getElementById("wind").textContent = `Wind: ${data.wind.speed} m/s`;
  
  const sunrise = new Date(data.sys.sunrise*1000);
  const sunset = new Date(data.sys.sunset*1000);
  document.getElementById("sunrise").textContent = `Sunrise: ${sunrise.toLocaleTimeString()}`;
  document.getElementById("sunset").textContent = `Sunset: ${sunset.toLocaleTimeString()}`;
  
  const icon = data.weather[0].icon;
  document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

async function fetchForecast(lat, lon){
  try{
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    forecastData = data;
    displayForecast(data);
  }catch(err){ console.error(err); }
}

function displayForecast(data){
  const fc = document.getElementById("forecast");
  fc.innerHTML = '';
  fc.hidden = false;
  
  for(let i=7; i<=23; i+=8){
    const item = data.list[i];
    const card = document.createElement("div");
    card.className = "forecast-card";
    const temp = isCelsius ? item.main.temp : (item.main.temp*9/5+32);
    card.innerHTML = `
      <p>${new Date(item.dt*1000).toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' })}</p>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
      <p>${temp.toFixed(1)}°${isCelsius?'C':'F'}</p>
      <p>${item.weather[0].main}</p>
    `;
    fc.appendChild(card);
  }
}

function updateBackground(weather){
  const body = document.body;
  switch(weather.toLowerCase()){
    case "clear": body.style.background="linear-gradient(to right, #fceabb, #f8b500)"; break;
    case "clouds": body.style.background="linear-gradient(to right, #bdc3c7, #2c3e50)"; break;
    case "rain":
    case "drizzle": body.style.background="linear-gradient(to right, #00c6ff, #0072ff)"; break;
    case "thunderstorm": body.style.background="linear-gradient(to right, #373B44, #4286f4)"; break;
    case "snow": body.style.background="linear-gradient(to right, #e6dada, #274046)"; break;
    default: body.style.background="linear-gradient(135deg, #74ebd5, #acb6e5)";
  }
}

function addWeatherAnimation(weather){
  document.querySelectorAll('.weather-animation').forEach(el=>el.remove());
  if(weather.toLowerCase() === "rain"){
    for(let i=0; i<50; i++){
      const drop = document.createElement('div');
      drop.className = 'rain weather-animation';
      drop.style.left = Math.random()*100+'%';
      document.body.appendChild(drop);
    }
  }
}
