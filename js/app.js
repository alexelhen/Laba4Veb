// Запуск приложения
// Пока место задано вручную, геолокацию добавлю следующим шагом
var mainPlace = { id: 'main', name: 'Санкт-Петербург', lat: 59.94, lon: 30.31 };

function showPlace(place) {
  loadForecast(place.lat, place.lon).then(function (data) {
    showFact(place, data);
    showHours(data);
    showDays(data);
  });
}

showPlace(mainPlace);
