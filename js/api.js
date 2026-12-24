// Запросы к open-meteo. Ключ API не нужен
var FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function getJson(url) {
  return fetch(url).then(function (response) {
    if (!response.ok) {
      throw new Error('Ошибка сервера: ' + response.status);
    }
    return response.json();
  });
}

// Погода сейчас, по часам и по дням для точки с координатами lat, lon
function loadForecast(lat, lon) {
  var params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: 7
  });
  return getJson(FORECAST_URL + '?' + params.toString());
}
