// Окно ввода города и проверка, что такой город существует
var cityModal = document.getElementById('cityModal');
var cityForm = document.getElementById('cityForm');
var cityInput = document.getElementById('cityInput');
var cityError = document.getElementById('cityError');
var cityAddBtn = document.getElementById('cityAddBtn');
var modalTitle = document.getElementById('modalTitle');
var modalText = document.getElementById('modalText');
var cityField = document.getElementById('cityField');
var suggestList = document.getElementById('suggest');
var closeModalBtn = document.getElementById('closeModalBtn');

// что делать с городом, который прошёл проверку.
// Функция возвращает текст ошибки или пустую строку
var onCityChosen = null;
var canCloseForm = true;   // первое место выбрать обязательно, окно не закрывается
var selectedCity = null;   // город, выбранный в выпадающем списке
var searchTimer = null;
var searchNumber = 0;      // номер последнего запроса подсказок

function openCityForm(title, text, callback, canClose) {
  canCloseForm = canClose;
  closeModalBtn.hidden = !canClose;
  modalTitle.textContent = title;
  modalText.textContent = text;
  modalText.hidden = text === '';
  onCityChosen = callback;
  cityInput.value = '';
  selectedCity = null;
  hideSuggest();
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

function hideSuggest() {
  // ответы на уже отправленные запросы больше не нужны
  searchNumber = searchNumber + 1;
  suggestList.hidden = true;
  suggestList.replaceChildren();
}

function makeSuggestItem(city) {
  var button = makeElement('button', 'suggest__item');
  button.type = 'button';
  button.append(
    makeElement('span', 'suggest__name', city.name),
    makeElement('span', 'suggest__region', city.region)
  );
  button.addEventListener('click', function () {
    pickCity(city);
  });
  var item = makeElement('li', 'suggest__row');
  item.appendChild(button);
  return item;
}

function showSuggest(list) {
  suggestList.replaceChildren();
  if (list.length === 0) {
    suggestList.appendChild(makeElement('li', 'suggest__empty', 'Ничего не найдено'));
  }
  for (var i = 0; i < list.length; i++) {
    suggestList.appendChild(makeSuggestItem(list[i]));
  }
  suggestList.hidden = false;
}

function pickCity(city) {
  selectedCity = city;
  cityInput.value = city.name;
  hideSuggest();
  clearCityError();
  cityInput.focus();
}

// Ответы приходят не по порядку: ответ на "Мо" может прийти позже ответа на "Москв".
// Показываем только ответ на последний запрос
function runSearch(text) {
  searchNumber = searchNumber + 1;
  var myNumber = searchNumber;
  searchCities(text).then(function (list) {
    if (myNumber !== searchNumber) {
      return;
    }
    showSuggest(list);
  }).catch(function () {
    if (myNumber !== searchNumber) {
      return;
    }
    hideSuggest();
    showCityError('Не удалось загрузить список городов');
  });
}

cityInput.addEventListener('input', function () {
  selectedCity = null;
  clearCityError();
  clearTimeout(searchTimer);
  var text = cityInput.value.trim();
  if (text.length < 2) {
    hideSuggest();
    return;
  }
  // ждём, пока пользователь перестанет печатать, чтобы не слать запрос на каждую букву
  searchTimer = setTimeout(function () {
    runSearch(text);
  }, 300);
});

// клик мимо поля закрывает список
document.addEventListener('click', function (event) {
  if (!cityField.contains(event.target)) {
    hideSuggest();
  }
});

function chooseCity(city) {
  var problem = onCityChosen(city);
  if (problem) {
    showCityError(problem);
  }
}

closeModalBtn.addEventListener('click', closeCityForm);

// окно закрывается по Esc и по клику на затемнение
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !cityModal.hidden && canCloseForm) {
    closeCityForm();
  }
});

cityModal.addEventListener('click', function (event) {
  if (event.target === cityModal && canCloseForm) {
    closeCityForm();
  }
});

cityForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var text = cityInput.value.trim();
  if (text === '') {
    showCityError('Введите название города');
    return;
  }
  hideSuggest();

  // город выбран из списка, проверять его не нужно
  if (selectedCity !== null && normalizeName(selectedCity.name) === normalizeName(text)) {
    chooseCity(selectedCity);
    return;
  }

  // город введён руками: ищем его и принимаем только точное совпадение
  cityAddBtn.disabled = true;
  searchCities(text).then(function (list) {
    cityAddBtn.disabled = false;
    var city = findByName(list, text);
    if (city === null) {
      showCityError('Город «' + text + '» не найден. Выберите город из списка');
      return;
    }
    chooseCity(city);
  }).catch(function () {
    cityAddBtn.disabled = false;
    showCityError('Не удалось проверить город. Попробуйте ещё раз');
  });
});
