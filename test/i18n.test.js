const assert = require('assert');

const mockElement = () => ({
  addEventListener() {},
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  appendChild() {},
  append() {},
  innerHTML: '',
  textContent: '',
  value: '',
  checked: false,
  style: {},
  dataset: {},
  reset() {},
  remove() {}
});

const elements = {
  'children-container': mockElement(),
  'add-child-btn': mockElement(),
  'settings-btn': mockElement(),
  'import-data-btn': mockElement(),
  'export-data-btn': mockElement(),
  'add-child-modal': mockElement(),
  'add-task-modal': mockElement(),
  'settings-modal': mockElement(),
  'task-details-modal': mockElement(),
  'favorites-sidebar': mockElement(),
  'favorites-list': mockElement(),
  'toggle-favorites': mockElement(),
  'alarm-sound': mockElement(),
  'theme-select': mockElement()
};

// Fake static elements carrying data-i18n attributes
const i18nElements = [
  { dataset: { i18n: 'settings' }, textContent: 'Einstellungen' },
  { dataset: { i18n: 'addChild' }, textContent: 'Person hinzufügen' },
  { dataset: { i18n: 'themeDark' }, textContent: 'Dunkel' }
];

global.document = {
  getElementById(id) {
    return elements[id] || mockElement();
  },
  querySelector() { return null; },
  querySelectorAll(selector) {
    return selector === '[data-i18n]' ? i18nElements : [];
  },
  createElement() { return mockElement(); },
  addEventListener() {},
  body: { appendChild() {} },
  documentElement: { lang: '', dataset: {}, style: {} },
  title: ''
};

global.window = {
  addEventListener() {},
  setInterval() {},
  clearInterval() {},
  matchMedia() { return { matches: false, addEventListener() {}, addListener() {} }; }
};

global.localStorage = {
  getItem() { return null; },
  setItem() {}
};

const { AppState, translations, applyStaticTranslations, formatMessage } = require('../app.js');

// German (default): static texts stay German
AppState.settings.defaultLanguage = 'de';
applyStaticTranslations();
assert.strictEqual(i18nElements[0].textContent, 'Einstellungen');
assert.strictEqual(i18nElements[1].textContent, 'Person hinzufügen');
assert.strictEqual(i18nElements[2].textContent, 'Dunkel');

// Switching the settings language retranslates the static UI
AppState.settings.defaultLanguage = 'en';
applyStaticTranslations();
assert.strictEqual(i18nElements[0].textContent, 'Settings');
assert.strictEqual(i18nElements[1].textContent, 'Add Person');
assert.strictEqual(i18nElements[2].textContent, 'Dark');

// French
AppState.settings.defaultLanguage = 'fr';
applyStaticTranslations();
assert.strictEqual(i18nElements[0].textContent, 'Paramètres');
assert.strictEqual(i18nElements[2].textContent, 'Sombre');

// Placeholder replacement
AppState.settings.defaultLanguage = 'de';
assert.strictEqual(formatMessage('pauseActivatedFor', { name: 'Mina' }), 'Pause für Mina aktiviert');
AppState.settings.defaultLanguage = 'en';
assert.strictEqual(formatMessage('alarmFor', { task: 'Putzen', name: 'Mina' }), 'Alarm: Putzen for Mina');

// Every language defines the keys used by data-i18n in index.html
const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
assert.ok(keys.length > 20, 'expected many data-i18n attributes in index.html');
for (const lang of ['de', 'en', 'fr']) {
  for (const key of keys) {
    assert.ok(translations[lang][key], `missing translation "${key}" for ${lang}`);
  }
}

console.log('i18n tests passed');
