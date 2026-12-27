// Запуск приложения и работа со списком мест
var statusBox = document.getElementById('status');
var statusText = document.getElementById('statusText');
var weatherBox = document.getElementById('weather');
var placesBox = document.getElementById('places');
var addCityBtn = document.getElementById('addCityBtn');
var refreshBtn = document.getElementById('refreshBtn');
var statusSpinner = document.getElementById('statusSpinner');
var retryBtn = document.getElementById('retryBtn');

// Первое место: текущее местоположение или город, который ввёл пользователь
var mainPlace = null;
var cities = [];          // дополнительные города
var selectedId = 'main';  // какое место сейчас открыто
var cache = {};           // id места -> загруженный прогноз

// kind: 'loading' - крутится загрузка, 'error' - есть кнопка «Повторить», 'info' - просто текст
function showStatus(kind, text) {
  statusText.textContent = text;
  statusSpinner.hidden = kind !== 'loading';
  retryBtn.hidden = kind !== 'error';
  statusBox.hidden = false;
  weatherBox.hidden = true;
}

function showWeather(place, data) {
  statusBox.hidden = true;
  weatherBox.hidden = false;
  showFact(place, data);
  showHours(data);
  showDays(data);
}

function allPlaces() {
  if (mainPlace === null) {
    return cities.slice();
  }
  return [mainPlace].concat(cities);
}

function findPlace(id) {
  var list = allPlaces();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i];
    }
  }
  return null;
}

function makePlaceTab(place) {
  var tab = makeElement('div', 'place');
  if (place.id === selectedId) {
    tab.classList.add('place--active');
  }

  var nameBtn = makeElement('button', 'place__name', place.name);
  nameBtn.type = 'button';
  if (place.isGeo) {
    nameBtn.classList.add('place__name--geo');
  }
  nameBtn.addEventListener('click', function () {
    selectPlace(place.id);
  });
  tab.appendChild(nameBtn);

  // первое место удалить нельзя, остальные можно
  if (place.id !== 'main') {
    var removeBtn = makeElement('button', 'place__remove', '×');
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', 'Удалить ' + place.name);
    removeBtn.addEventListener('click', function () {
      removeCity(place.id);
    });
    tab.appendChild(removeBtn);
  }
  return tab;
}

function renderPlaces() {
  placesBox.replaceChildren();
  var list = allPlaces();
  for (var i = 0; i < list.length; i++) {
    placesBox.appendChild(makePlaceTab(list[i]));
  }
  addCityBtn.disabled = mainPlace === null;
  refreshBtn.disabled = mainPlace === null;
}

function loadPlace(place) {
  showStatus('loading', 'Загружаем прогноз…');
  refreshBtn.disabled = true;
  loadForecast(place.lat, place.lon).then(function (data) {
    cache[place.id] = data;
    refreshBtn.disabled = false;
    // пока шёл запрос, пользователь мог открыть другое место
    if (selectedId === place.id) {
      showWeather(place, data);
    }
  }).catch(function () {
    refreshBtn.disabled = false;
    if (selectedId === place.id) {
      showStatus('error', 'Не удалось загрузить прогноз. Проверьте подключение к интернету и попробуйте ещё раз.');
    }
  });
}

// Уже загруженный прогноз берём из памяти, чтобы не ждать при переключении вкладок
function showPlace(place) {
  if (cache[place.id]) {
    showWeather(place, cache[place.id]);
  } else {
    loadPlace(place);
  }
}

function showSelected() {
  var place = findPlace(selectedId);
  if (place !== null) {
    showPlace(place);
  }
}

function saveAll() {
  savePlaces(mainPlace, cities, selectedId);
}

function selectPlace(id) {
  selectedId = id;
  saveAll();
  renderPlaces();
  showSelected();
}

function addCity(city) {
  var id = 'city-' + city.id;
  if (findPlace(id) !== null || (mainPlace !== null && mainPlace.geoId === city.id)) {
    return 'Этот город уже есть в списке';
  }
  cities.push({ id: id, name: city.name, region: city.region, lat: city.lat, lon: city.lon });
  closeCityForm();
  selectPlace(id);
  return '';
}

function removeCity(id) {
  var rest = [];
  for (var i = 0; i < cities.length; i++) {
    if (cities[i].id !== id) {
      rest.push(cities[i]);
    }
  }
  cities = rest;
  delete cache[id];
  if (selectedId === id) {
    selectedId = 'main';
  }
  saveAll();
  renderPlaces();
  showSelected();
}

function setMainPlace(place) {
  mainPlace = place;
  selectPlace('main');
}

// Без геопозиции первое место пользователь выбирает сам
function onLocationError(reason) {
  showStatus('info', reason + ' Укажите город, чтобы увидеть прогноз.');
  openCityForm('Укажите ваш город', reason + ' Покажем прогноз для города, который вы выберете.', function (city) {
    closeCityForm();
    setMainPlace({ id: 'main', name: city.name, lat: city.lat, lon: city.lon, geoId: city.id, isGeo: false });
    return '';
  }, false);
}

// При первом открытии браузер спрашивает разрешение на геопозицию
function detectLocation() {
  if (!navigator.geolocation) {
    onLocationError('Браузер не поддерживает геолокацию.');
    return;
  }
  showStatus('loading', 'Определяем местоположение…');
  navigator.geolocation.getCurrentPosition(function (position) {
    setMainPlace({
      id: 'main',
      name: 'Текущее местоположение',
      lat: position.coords.latitude,
      lon: position.coords.longitude,
      isGeo: true
    });
  }, function (error) {
    if (error.code === error.PERMISSION_DENIED) {
      onLocationError('Доступ к геопозиции запрещён.');
    } else {
      onLocationError('Не удалось определить местоположение.');
    }
  }, { timeout: 10000 });
}

addCityBtn.addEventListener('click', function () {
  openCityForm('Добавить город', '', addCity, true);
});

// «Обновить» заново отправляет запрос, страница не перезагружается
refreshBtn.addEventListener('click', function () {
  cache = {};
  showSelected();
});

retryBtn.addEventListener('click', showSelected);

// Если места уже сохранены, геопозицию заново не спрашиваем
function start() {
  var saved = loadSaved();
  if (saved === null) {
    renderPlaces();
    detectLocation();
    return;
  }
  mainPlace = saved.main;
  cities = saved.cities;
  selectedId = findPlace(saved.selectedId) !== null ? saved.selectedId : 'main';
  renderPlaces();
  showSelected();
}

start();
