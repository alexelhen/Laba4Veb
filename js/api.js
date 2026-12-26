// Запросы к open-meteo. Ключ API не нужен
var FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
var GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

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

// Ищет города по названию. Если ничего не найдено, в ответе нет поля results
function searchCities(text) {
  var params = new URLSearchParams({ name: text, count: 5, language: 'ru', format: 'json' });
  return getJson(GEOCODING_URL + '?' + params.toString()).then(function (data) {
    var list = data.results || [];
    var cities = [];
    for (var i = 0; i < list.length; i++) {
      cities.push({
        id: list[i].id,
        name: list[i].name,
        region: makeRegion(list[i]),
        lat: list[i].latitude,
        lon: list[i].longitude
      });
    }
    return cities;
  });
}

// Подпись вида "Россия, Татарстан". У некоторых мест страны в ответе нет
function makeRegion(item) {
  var parts = [];
  if (item.country) {
    parts.push(item.country);
  }
  if (item.admin1 && item.admin1 !== item.name) {
    parts.push(item.admin1);
  }
  return parts.join(', ');
}
