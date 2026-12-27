// Сохранение мест в localStorage. Сам прогноз не сохраняется,
// после перезагрузки он запрашивается заново
var STORAGE_KEY = 'laba4-weather';

function loadSaved() {
  var text = localStorage.getItem(STORAGE_KEY);
  if (text === null) {
    return null;
  }
  var saved;
  try {
    saved = JSON.parse(text);
  } catch (e) {
    return null;
  }
  if (saved === null || !saved.main || !Array.isArray(saved.cities)) {
    return null;
  }
  return saved;
}

function savePlaces(main, cityList, selected) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ main: main, cities: cityList, selectedId: selected }));
}
