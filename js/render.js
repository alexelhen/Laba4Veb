// Вывод прогноза на страницу
var factBox = document.getElementById('fact');
var factPlace = document.getElementById('factPlace');
var factTime = document.getElementById('factTime');
var factTemp = document.getElementById('factTemp');
var factIcon = document.getElementById('factIcon');
var factCondition = document.getElementById('factCondition');
var factFeels = document.getElementById('factFeels');
var factWind = document.getElementById('factWind');
var factHumidity = document.getElementById('factHumidity');
var factPressure = document.getElementById('factPressure');

var WIND_NAMES = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];

// +3°, −3° или 0°, как на Яндекс Погоде
function formatTemp(value) {
  var t = Math.round(value);
  if (t > 0) {
    return '+' + t + '°';
  }
  if (t < 0) {
    return '−' + Math.abs(t) + '°';
  }
  return '0°';
}

// Направление ветра по градусам: 0 - северный, 90 - восточный
function windName(degrees) {
  return WIND_NAMES[Math.round(degrees / 45) % 8];
}

// Цвет карточки зависит от погоды и времени суток
function factTheme(code, isDay) {
  if (!isDay) {
    return 'night';
  }
  var icon = getWeather(code).icon;
  if (icon === 'clear') {
    return 'clear';
  }
  if (icon === 'snow') {
    return 'snow';
  }
  if (icon === 'rain' || icon === 'drizzle' || icon === 'thunder') {
    return 'rain';
  }
  return 'cloudy';
}

function showFact(place, data) {
  var now = data.current;
  var weather = getWeather(now.weather_code);

  factBox.className = 'fact fact--' + factTheme(now.weather_code, now.is_day);
  factPlace.textContent = place.name;
  // время приходит уже местное для этого места: "2026-12-27T19:15"
  factTime.textContent = 'Сейчас ' + now.time.slice(11, 16);
  factTemp.textContent = formatTemp(now.temperature_2m);
  factIcon.src = getIconPath(now.weather_code, now.is_day);
  factIcon.alt = weather.text;
  factCondition.textContent = weather.text;
  factFeels.textContent = 'Ощущается как ' + formatTemp(now.apparent_temperature);
  factWind.textContent = now.wind_speed_10m.toFixed(1).replace('.', ',') + ' м/с, ' + windName(now.wind_direction_10m);
  factHumidity.textContent = now.relative_humidity_2m + ' %';
  // гектопаскали переводим в миллиметры ртутного столба
  factPressure.textContent = Math.round(now.surface_pressure * 0.750062) + ' мм рт. ст.';
}
