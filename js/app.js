// Запуск приложения
var statusBox = document.getElementById('status');
var statusText = document.getElementById('statusText');
var weatherBox = document.getElementById('weather');

// Первое место: текущее местоположение или город, который ввёл пользователь
var mainPlace = null;

function showMessage(text) {
  statusText.textContent = text;
  statusBox.hidden = false;
  weatherBox.hidden = true;
}

function showPlace(place) {
  loadForecast(place.lat, place.lon).then(function (data) {
    statusBox.hidden = true;
    weatherBox.hidden = false;
    showFact(place, data);
    showHours(data);
    showDays(data);
  });
}

// Без геопозиции первое место пользователь выбирает сам
function onLocationError(reason) {
  showMessage(reason + ' Укажите город, чтобы увидеть прогноз.');
  openCityForm('Укажите ваш город', reason + ' Покажем прогноз для города, который вы выберете.', function (city) {
    mainPlace = { id: 'main', name: city.name, lat: city.lat, lon: city.lon, geoId: city.id, isGeo: false };
    closeCityForm();
    showPlace(mainPlace);
  });
}

// При первом открытии браузер спрашивает разрешение на геопозицию
function detectLocation() {
  if (!navigator.geolocation) {
    onLocationError('Браузер не поддерживает геолокацию.');
    return;
  }
  showMessage('Определяем местоположение…');
  navigator.geolocation.getCurrentPosition(function (position) {
    mainPlace = {
      id: 'main',
      name: 'Текущее местоположение',
      lat: position.coords.latitude,
      lon: position.coords.longitude,
      isGeo: true
    };
    showPlace(mainPlace);
  }, function (error) {
    if (error.code === error.PERMISSION_DENIED) {
      onLocationError('Доступ к геопозиции запрещён.');
    } else {
      onLocationError('Не удалось определить местоположение.');
    }
  }, { timeout: 10000 });
}

detectLocation();
