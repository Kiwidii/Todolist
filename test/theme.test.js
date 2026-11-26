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

global.document = {
  getElementById(id) {
    return elements[id] || mockElement();
  },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  createElement() { return mockElement(); },
  addEventListener() {},
  body: { appendChild() {} },
  documentElement: { lang: '', dataset: {}, style: {} },
  title: ''
};

let osDark = false;
global.window = {
  addEventListener() {},
  setInterval() {},
  clearInterval() {},
  matchMedia(query) {
    assert.strictEqual(query, '(prefers-color-scheme: dark)');
    return { matches: osDark, addEventListener() {}, addListener() {} };
  }
};

global.localStorage = {
  getItem() { return null; },
  setItem() {}
};

const { AppState, getEffectiveTheme, applyTheme } = require('../app.js');

// Default setting is 'auto' (follow OS)
assert.strictEqual(AppState.settings.theme, 'auto');

// OS dark + auto -> dark
osDark = true;
assert.strictEqual(getEffectiveTheme(), 'dark');
applyTheme();
assert.strictEqual(document.documentElement.dataset.theme, 'dark');
assert.strictEqual(document.documentElement.style.colorScheme, 'dark');

// OS light + auto -> light
osDark = false;
assert.strictEqual(getEffectiveTheme(), 'light');
applyTheme();
assert.strictEqual(document.documentElement.dataset.theme, 'light');
assert.strictEqual(document.documentElement.style.colorScheme, 'light');

// Manual dark overrides a light OS
AppState.settings.theme = 'dark';
assert.strictEqual(getEffectiveTheme(), 'dark');
applyTheme();
assert.strictEqual(document.documentElement.dataset.theme, 'dark');

// Manual light overrides a dark OS
osDark = true;
AppState.settings.theme = 'light';
assert.strictEqual(getEffectiveTheme(), 'light');
applyTheme();
assert.strictEqual(document.documentElement.dataset.theme, 'light');

// Back to auto picks up the dark OS again
AppState.settings.theme = 'auto';
assert.strictEqual(getEffectiveTheme(), 'dark');
applyTheme();
assert.strictEqual(document.documentElement.dataset.theme, 'dark');

console.log('Theme tests passed');
