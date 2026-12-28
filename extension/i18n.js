'use strict';

function resolveLanguage(choice, uiLocale) {
  const base = uiLocale.toLowerCase().split(/[-_]/)[0];
  if (Object.hasOwn(languages, choice)) return choice;
  return Object.hasOwn(languages, base) ? base : 'en';
}

const picker = document.querySelector('#language');
const automatic = new Option('', 'auto');
picker.add(automatic);
for (const [code, label] of Object.entries(languages)) {
  picker.add(new Option(label.nativeName, code));
}

function renderLanguage() {
  const saved = localStorage.getItem('language');
  picker.value = Object.hasOwn(languages, saved) ? saved : 'auto';
  const code = resolveLanguage(picker.value, chrome.i18n.getUILanguage());
  document.documentElement.lang = code;
  const messages = languages[code];
  automatic.textContent = messages.auto;

  for (const id of ['home', 'language', 'less', 'reset', 'more', 'reload', 'tab']) {
    const element = document.querySelector('#' + id);
    element.title = messages[id];
    element.setAttribute('aria-label', messages[id]);
  }
  document.querySelector('#popup').textContent = messages.popup;
  renderStatus();
}

let failure = null;
function renderStatus() {
  const messages = languages[document.documentElement.lang];
  document.querySelector('h1').textContent = failure ? messages.error : messages.loading;
  document.querySelector('p').textContent = failure ? messages[failure] : '';
}

picker.onchange = () => {
  if (picker.value === 'auto') localStorage.removeItem('language');
  else localStorage.setItem('language', picker.value);
  renderLanguage();
};
window.addEventListener('languagechange', renderLanguage);
window.addEventListener('storage', event => {
  if (event.key === 'language') renderLanguage();
});
renderLanguage();

