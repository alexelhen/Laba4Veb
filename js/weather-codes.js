// Коды погоды WMO, которые возвращает open-meteo: описание и иконка
var WEATHER_CODES = {
  0: { text: 'Ясно', icon: 'clear' },
  1: { text: 'Малооблачно', icon: 'partly' },
  2: { text: 'Облачно с прояснениями', icon: 'partly' },
  3: { text: 'Пасмурно', icon: 'cloudy' },
  45: { text: 'Туман', icon: 'fog' },
  48: { text: 'Туман с изморозью', icon: 'fog' },
  51: { text: 'Слабая морось', icon: 'drizzle' },
  53: { text: 'Морось', icon: 'drizzle' },
  55: { text: 'Сильная морось', icon: 'drizzle' },
  56: { text: 'Ледяная морось', icon: 'drizzle' },
  57: { text: 'Ледяная морось', icon: 'drizzle' },
  61: { text: 'Небольшой дождь', icon: 'rain' },
  63: { text: 'Дождь', icon: 'rain' },
  65: { text: 'Сильный дождь', icon: 'rain' },
  66: { text: 'Ледяной дождь', icon: 'rain' },
  67: { text: 'Ледяной дождь', icon: 'rain' },
  71: { text: 'Небольшой снег', icon: 'snow' },
  73: { text: 'Снег', icon: 'snow' },
  75: { text: 'Сильный снег', icon: 'snow' },
  77: { text: 'Снежная крупа', icon: 'snow' },
  80: { text: 'Небольшой ливень', icon: 'rain' },
  81: { text: 'Ливень', icon: 'rain' },
  82: { text: 'Сильный ливень', icon: 'rain' },
  85: { text: 'Небольшой снегопад', icon: 'snow' },
  86: { text: 'Сильный снегопад', icon: 'snow' },
  95: { text: 'Гроза', icon: 'thunder' },
  96: { text: 'Гроза с градом', icon: 'thunder' },
  99: { text: 'Гроза с градом', icon: 'thunder' }
};

function getWeather(code) {
  return WEATHER_CODES[code] || { text: 'Нет данных', icon: 'cloudy' };
}

// Путь к картинке. Для ясной и малооблачной погоды ночью своя иконка с луной
function getIconPath(code, isDay) {
  var icon = getWeather(code).icon;
  if (icon === 'clear' || icon === 'partly') {
    icon = icon + (isDay ? '-day' : '-night');
  }
  return 'icons/' + icon + '.svg';
}
