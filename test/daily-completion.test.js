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
  remove() {},
  focus() {},
  blur() {},
  play() { return Promise.resolve(); },
  pause() {}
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
  'alarm-sound': mockElement()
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
  documentElement: { lang: '' },
  title: ''
};

global.window = {
  addEventListener() {},
  setInterval() {},
  clearInterval() {}
};

global.localStorage = {
  getItem() { return null; },
  setItem() {}
};

const { AppState, toggleTaskCompletion, isTaskCompleted, isTaskLocked, getDateKey, migrateChildrenCompletion } = require('../app.js');

// 2026-08-10 is a Monday, 2026-08-11 a Tuesday
let currentDate = '2026-08-10T10:00:00';
const originalDate = global.Date;
class MockDate extends originalDate {
  constructor(...args) {
    if (args.length === 0) {
      return new originalDate(currentDate);
    }
    return new originalDate(...args);
  }
  static now() {
    return new originalDate(currentDate).getTime();
  }
}
global.Date = MockDate;

AppState.children = [{
  id: 'child-1',
  name: 'Mina',
  nickname: 'Mina',
  language: 'de',
  color: '#ff0000',
  tasks: [
    { id: 'task-a', name: 'Zähne putzen', weekdays: ['monday', 'tuesday'], completedDates: {}, dependency: null },
    { id: 'task-b', name: 'Hausaufgaben', weekdays: ['monday', 'tuesday'], completedDates: {}, dependency: 'task-a' }
  ]
}];
AppState.favorites = [];

// Monday: dependent task is locked until its dependency is ticked
const taskA = AppState.children[0].tasks[0];
const taskB = AppState.children[0].tasks[1];
assert.strictEqual(isTaskLocked('child-1', 'task-b'), true, 'task-b locked on Monday before task-a is done');
assert.strictEqual(isTaskCompleted(taskA), false);

// Tick task-a on Monday
toggleTaskCompletion('child-1', 'task-a');
assert.strictEqual(isTaskCompleted(taskA), true, 'task-a ticked on Monday');
assert.strictEqual(isTaskLocked('child-1', 'task-b'), false, 'task-b unlocked on Monday after task-a done');
assert.deepStrictEqual(taskA.completedDates, { '2026-08-10': true });

// Tuesday: the tick from Monday must NOT carry over
currentDate = '2026-08-11T10:00:00';
assert.strictEqual(isTaskCompleted(taskA), false, 'task-a must appear unticked on Tuesday');
assert.strictEqual(isTaskLocked('child-1', 'task-b'), true, 'task-b locked again on Tuesday (dependency not done that day)');

// Tick task-a on Tuesday as well, then untick it: Monday must stay ticked
toggleTaskCompletion('child-1', 'task-a');
assert.strictEqual(isTaskCompleted(taskA), true, 'task-a ticked on Tuesday');
toggleTaskCompletion('child-1', 'task-a');
assert.strictEqual(isTaskCompleted(taskA), false, 'task-a unticked on Tuesday');
assert.strictEqual(taskA.completedDates['2026-08-10'], true, 'Monday tick preserved');
assert.strictEqual(taskA.completedDates['2026-08-11'], false, 'Tuesday untick recorded per day');

// Back to Monday: still ticked there
currentDate = '2026-08-10T15:00:00';
assert.strictEqual(isTaskCompleted(taskA), true, 'task-a still ticked when viewing Monday again');
assert.strictEqual(getDateKey(), '2026-08-10');

// Legacy migration: a task with the old single `completed: true` flag
// becomes ticked for today only, not for every day
const legacyChildren = [{
  id: 'child-2',
  name: 'Noah',
  tasks: [{ id: 'task-old', name: 'Alt', weekdays: ['monday', 'tuesday'], completed: true }]
}];
migrateChildrenCompletion(legacyChildren, new Date());
const legacyTask = legacyChildren[0].tasks[0];
assert.strictEqual(legacyTask.completed, false);
assert.deepStrictEqual(legacyTask.completedDates, { '2026-08-10': true });
currentDate = '2026-08-11T10:00:00';
assert.strictEqual(isTaskCompleted(legacyTask), false, 'legacy tick must not leak into Tuesday');

global.Date = originalDate;

console.log('Daily completion tests passed');
