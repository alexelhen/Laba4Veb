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
var hoursBox = document.getElementById('hours');
var daysBox = document.getElementById('days');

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

// Создаёт элемент с классом и текстом. Текст задаётся через textContent
function makeElement(tag, className, text) {
  var element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function makeIcon(className, code, isDay) {
  var img = makeElement('img', className);
  img.src = getIconPath(code, isDay);
  img.alt = getWeather(code).text;
  return img;
}

// Прогноз на 24 часа вперёд, начиная с текущего часа
function showHours(data) {
  var hourly = data.hourly;
  var nowHour = data.current.time.slice(0, 13);   // "2026-12-27T19"
  var start = 0;
  for (var i = 0; i < hourly.time.length; i++) {
    if (hourly.time[i].slice(0, 13) === nowHour) {
      start = i;
      break;
    }
  }

  hoursBox.replaceChildren();
  for (var j = start; j < start + 24 && j < hourly.time.length; j++) {
    var hour = makeElement('div', 'hour');
    var label = hourly.time[j].slice(11, 16);
    var code = hourly.weather_code[j];
    var isDay = hourly.is_day[j];
    var temp = hourly.temperature_2m[j];
    // в первой ячейке показываем то же, что в карточке сверху
    if (j === start) {
      label = 'Сейчас';
      code = data.current.weather_code;
      isDay = data.current.is_day;
      temp = data.current.temperature_2m;
    }
    hour.append(
      makeElement('span', 'hour__time', label),
      makeIcon('hour__icon', code, isDay),
      makeElement('span', 'hour__temp', formatTemp(temp))
    );
    hoursBox.appendChild(hour);
  }
}

// "2026-12-29" -> объект Date в местном времени
function parseDay(text) {
  var parts = text.split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function dayName(index, date) {
  if (index === 0) {
    return 'Сегодня';
  }
  if (index === 1) {
    return 'Завтра';
  }
  var name = date.toLocaleDateString('ru-RU', { weekday: 'long' });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function showDays(data) {
  var daily = data.daily;
  daysBox.replaceChildren();

  for (var i = 0; i < daily.time.length; i++) {
    var date = parseDay(daily.time[i]);
    var code = daily.weather_code[i];

    var when = makeElement('div', 'day__when');
    when.append(
      makeElement('span', 'day__name', dayName(i, date)),
      makeElement('span', 'day__date', date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }))
    );

    var temps = makeElement('div', 'day__temps');
    temps.append(
      makeElement('span', 'day__max', formatTemp(daily.temperature_2m_max[i])),
      makeElement('span', 'day__min', formatTemp(daily.temperature_2m_min[i]))
    );

    var row = makeElement('li', 'day');
    row.append(when, makeIcon('day__icon', code, 1), makeElement('span', 'day__condition', getWeather(code).text), temps);
    daysBox.appendChild(row);
  }
}
