// Окно ввода города и проверка, что такой город существует
var cityModal = document.getElementById('cityModal');
var cityForm = document.getElementById('cityForm');
var cityInput = document.getElementById('cityInput');
var cityError = document.getElementById('cityError');
var cityAddBtn = document.getElementById('cityAddBtn');
var modalTitle = document.getElementById('modalTitle');
var modalText = document.getElementById('modalText');

var onCityChosen = null;   // что делать с городом, который прошёл проверку

function openCityForm(title, text, callback) {
  modalTitle.textContent = title;
  modalText.textContent = text;
  modalText.hidden = text === '';
  onCityChosen = callback;
  cityInput.value = '';
  clearCityError();
  cityModal.hidden = false;
  cityInput.focus();
}

function closeCityForm() {
  cityModal.hidden = true;
}

function showCityError(text) {
  cityError.textContent = text;
  cityInput.classList.add('field__input--error');
}

function clearCityError() {
  cityError.textContent = '';
  cityInput.classList.remove('field__input--error');
}

// Сравниваем без учёта регистра и разницы между е и ё
function normalizeName(text) {
  return text.trim().toLowerCase().replace(/ё/g, 'е');
}

function findByName(list, text) {
  for (var i = 0; i < list.length; i++) {
    if (normalizeName(list[i].name) === normalizeName(text)) {
      return list[i];
    }
  }
  return null;
}

cityInput.addEventListener('input', clearCityError);

cityForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var text = cityInput.value.trim();
  if (text === '') {
    showCityError('Введите название города');
    return;
  }

  cityAddBtn.disabled = true;
  searchCities(text).then(function (list) {
    cityAddBtn.disabled = false;
    var city = findByName(list, text);
    if (city === null) {
      showCityError('Город «' + text + '» не найден');
      return;
    }
    onCityChosen(city);
  }).catch(function () {
    cityAddBtn.disabled = false;
    showCityError('Не удалось проверить город. Попробуйте ещё раз');
  });
});
