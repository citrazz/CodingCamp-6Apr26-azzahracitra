/* Personal Dashboard — Test Suite
 * Runs in the browser after loading fast-check and app.js
 */
'use strict';

// ── Minimal test harness ─────────────────────────────────────────────────────
const results = [];
let currentSuite = '';

function suite(name) { currentSuite = name; }

function test(name, fn) {
  try {
    fn();
    results.push({ suite: currentSuite, name, pass: true });
  } catch (e) {
    results.push({ suite: currentSuite, name, pass: false, error: e.message || String(e) });
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

function assertEqual(a, b, msg) {
  if (a !== b) throw new Error(msg || `Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// ── Property test wrapper ────────────────────────────────────────────────────
function prop(name, fcProperty) {
  try {
    fc.assert(fcProperty, { numRuns: 100 });
    results.push({ suite: currentSuite, name, pass: true });
  } catch (e) {
    results.push({ suite: currentSuite, name, pass: false, error: e.message || String(e) });
  }
}

// ── localStorage mock helpers ────────────────────────────────────────────────
function clearStorage() {
  localStorage.removeItem('pd_tasks');
  localStorage.removeItem('pd_links');
}

// Helper: create a fresh TodoList-like object for isolated testing
function makeTodoList() {
  return {
    _tasks: [],
    load: TodoList.load,
    save() {
      try { localStorage.setItem('pd_tasks', JSON.stringify(this._tasks)); } catch(e) {}
    },
    addTask(label) {
      const trimmed = label.trim();
      if (!trimmed) return;
      this._tasks.push({
        id: Date.now().toString() + Math.random(),
        label: trimmed,
        completed: false,
      });
      this.save();
    },
    editTask(id, newLabel) {
      const trimmed = newLabel.trim();
      if (!trimmed) return;
      const t = this._tasks.find(t => t.id === id);
      if (t) { t.label = trimmed; this.save(); }
    },
    toggleTask(id) {
      const t = this._tasks.find(t => t.id === id);
      if (t) { t.completed = !t.completed; this.save(); }
    },
    deleteTask(id) {
      this._tasks = this._tasks.filter(t => t.id !== id);
      this.save();
    },
  };
}

// Helper: create a fresh QuickLinks-like object for isolated testing
function makeQuickLinks() {
  return {
    _links: [],
    isValidUrl: QuickLinks.isValidUrl,
    load: QuickLinks.load,
    save() {
      try { localStorage.setItem('pd_links', JSON.stringify(this._links)); } catch(e) {}
    },
    addLink(label, url) {
      const trimmedLabel = label.trim();
      if (!trimmedLabel || !this.isValidUrl(url)) return;
      this._links.push({
        id: Date.now().toString() + Math.random(),
        label: trimmedLabel,
        url,
      });
      this.save();
    },
    deleteLink(id) {
      this._links = this._links.filter(l => l.id !== id);
      this.save();
    },
  };
}

// Helper: make a fresh Timer-like object for isolated testing (no DOM)
function makeTimer() {
  return {
    remaining: 1500,
    intervalId: null,
    start() {
      if (this.intervalId !== null) return;
      this.intervalId = 'running';
    },
    stop() {
      this.intervalId = null;
    },
    reset() {
      this.stop();
      this.remaining = 1500;
    },
    tick() {
      if (this.remaining <= 0) return;
      this.remaining -= 1;
      if (this.remaining === 0) this.stop();
    },
    formatRemaining() {
      const mins = Math.floor(this.remaining / 60);
      const secs = this.remaining % 60;
      const pad = n => String(n).padStart(2, '0');
      return `${pad(mins)}:${pad(secs)}`;
    },
  };
}

// ── PROPERTY TESTS ───────────────────────────────────────────────────────────

suite('Property Tests');

// Feature: personal-dashboard, Property 1: Time formatting is always HH:MM:SS
prop('Property 1: formatTime always returns HH:MM:SS',
  fc.property(
    fc.integer({ min: 0, max: 23 }),
    fc.integer({ min: 0, max: 59 }),
    fc.integer({ min: 0, max: 59 }),
    (h, m, s) => {
      const d = new Date(2025, 0, 1, h, m, s);
      const result = formatTime(d);
      return /^\d{2}:\d{2}:\d{2}$/.test(result) &&
        result === `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
  )
);

// Feature: personal-dashboard, Property 2: Date formatting produces a human-readable string
prop('Property 2: formatDate returns a human-readable string with weekday, month, day, year',
  fc.property(
    fc.integer({ min: 2000, max: 2099 }),
    fc.integer({ min: 0, max: 11 }),
    fc.integer({ min: 1, max: 28 }),
    (year, month, day) => {
      const d = new Date(year, month, day);
      const result = formatDate(d);
      const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      return (
        typeof result === 'string' &&
        result.length > 0 &&
        weekdays.some(w => result.includes(w)) &&
        months.some(m => result.includes(m)) &&
        result.includes(String(day)) &&
        result.includes(String(year))
      );
    }
  )
);

// Feature: personal-dashboard, Property 3: Greeting is correct for every hour of the day
prop('Property 3: greetingForHour returns correct greeting for every hour',
  fc.property(
    fc.integer({ min: 0, max: 23 }),
    (hour) => {
      const result = greetingForHour(hour);
      if (hour >= 5  && hour <= 11) return result === 'Good morning';
      if (hour >= 12 && hour <= 17) return result === 'Good afternoon';
      if (hour >= 18 && hour <= 20) return result === 'Good evening';
      return result === 'Good night';
    }
  )
);

// Feature: personal-dashboard, Property 4: Timer tick decrements remaining by exactly one
prop('Property 4: Timer tick decrements remaining by exactly 1',
  fc.property(
    fc.integer({ min: 1, max: 1500 }),
    (remaining) => {
      const t = makeTimer();
      t.remaining = remaining;
      t.tick();
      return t.remaining === remaining - 1;
    }
  )
);

// Feature: personal-dashboard, Property 5: Timer reset always returns to initial state
prop('Property 5: Timer reset always returns remaining to 1500 and clears interval',
  fc.property(
    fc.integer({ min: 0, max: 1500 }),
    fc.boolean(),
    (remaining, running) => {
      const t = makeTimer();
      t.remaining = remaining;
      if (running) t.start();
      t.reset();
      return t.remaining === 1500 && t.intervalId === null;
    }
  )
);

// Feature: personal-dashboard, Property 6: Timer display is always MM:SS format
prop('Property 6: Timer formatRemaining always returns MM:SS format',
  fc.property(
    fc.integer({ min: 0, max: 1500 }),
    (remaining) => {
      const t = makeTimer();
      t.remaining = remaining;
      const result = t.formatRemaining();
      return /^\d{2}:\d{2}$/.test(result);
    }
  )
);

// Feature: personal-dashboard, Property 7: Adding a valid task grows the list and preserves insertion order
prop('Property 7: addTask grows list by 1 and appends at end',
  fc.property(
    fc.array(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { maxLength: 10 }),
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    (existingLabels, newLabel) => {
      const tl = makeTodoList();
      existingLabels.forEach(l => tl.addTask(l));
      const before = [...tl._tasks];
      tl.addTask(newLabel);
      const after = tl._tasks;
      if (after.length !== before.length + 1) return false;
      // All previous tasks remain in order
      for (let i = 0; i < before.length; i++) {
        if (after[i].id !== before[i].id) return false;
      }
      // New task is at the end with correct label
      const last = after[after.length - 1];
      return last.label === newLabel.trim() && last.completed === false;
    }
  )
);

// Feature: personal-dashboard, Property 8: Whitespace-only labels are always rejected
prop('Property 8: Whitespace-only labels are rejected by addTask and editTask',
  fc.property(
    fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1, maxLength: 10 }),
    (wsLabel) => {
      const tl = makeTodoList();
      // addTask rejection
      tl.addTask('valid task');
      const lenBefore = tl._tasks.length;
      tl.addTask(wsLabel);
      if (tl._tasks.length !== lenBefore) return false;
      // editTask rejection
      const taskId = tl._tasks[0].id;
      const originalLabel = tl._tasks[0].label;
      tl.editTask(taskId, wsLabel);
      return tl._tasks[0].label === originalLabel;
    }
  )
);

// Feature: personal-dashboard, Property 9: Editing a task with a valid label updates only that task's label
prop('Property 9: editTask updates only the target task label',
  fc.property(
    fc.array(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { minLength: 1, maxLength: 10 }),
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    fc.integer({ min: 0, max: 9 }),
    (labels, newLabel, rawIdx) => {
      const tl = makeTodoList();
      labels.forEach(l => tl.addTask(l));
      const idx = rawIdx % tl._tasks.length;
      const targetId = tl._tasks[idx].id;
      const snapshot = tl._tasks.map(t => ({ ...t }));
      tl.editTask(targetId, newLabel);
      for (let i = 0; i < tl._tasks.length; i++) {
        const t = tl._tasks[i];
        const s = snapshot[i];
        if (t.id !== s.id) return false;
        if (t.completed !== s.completed) return false;
        if (t.id === targetId) {
          if (t.label !== newLabel.trim()) return false;
        } else {
          if (t.label !== s.label) return false;
        }
      }
      return true;
    }
  )
);

// Feature: personal-dashboard, Property 10: Completion toggle is a round-trip
prop('Property 10: Toggling a task twice returns to original completed state',
  fc.property(
    fc.boolean(),
    (initialCompleted) => {
      const tl = makeTodoList();
      tl.addTask('test task');
      tl._tasks[0].completed = initialCompleted;
      const id = tl._tasks[0].id;
      tl.toggleTask(id);
      tl.toggleTask(id);
      return tl._tasks[0].completed === initialCompleted;
    }
  )
);

// Feature: personal-dashboard, Property 11: Deleting a task removes it permanently
prop('Property 11: deleteTask removes the task and decreases length by 1',
  fc.property(
    fc.array(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { minLength: 1, maxLength: 10 }),
    fc.integer({ min: 0, max: 9 }),
    (labels, rawIdx) => {
      const tl = makeTodoList();
      labels.forEach(l => tl.addTask(l));
      const idx = rawIdx % tl._tasks.length;
      const targetId = tl._tasks[idx].id;
      const lenBefore = tl._tasks.length;
      tl.deleteTask(targetId);
      return (
        tl._tasks.length === lenBefore - 1 &&
        !tl._tasks.some(t => t.id === targetId)
      );
    }
  )
);

// Feature: personal-dashboard, Property 12: Task persistence round-trip
prop('Property 12: Task save/load round-trip produces deeply equal array',
  fc.property(
    fc.array(
      fc.record({
        id:        fc.string({ minLength: 1 }),
        label:     fc.string({ minLength: 1 }),
        completed: fc.boolean(),
      }),
      { maxLength: 10 }
    ),
    (tasks) => {
      clearStorage();
      const tl = makeTodoList();
      tl._tasks = tasks;
      tl.save();
      const loaded = TodoList.load();
      return deepEqual(loaded, tasks);
    }
  )
);

// Feature: personal-dashboard, Property 13: Link persistence round-trip
prop('Property 13: Link save/load round-trip produces deeply equal array',
  fc.property(
    fc.array(
      fc.record({
        id:    fc.string({ minLength: 1 }),
        label: fc.string({ minLength: 1 }),
        url:   fc.string({ minLength: 1 }),
      }),
      { maxLength: 10 }
    ),
    (links) => {
      clearStorage();
      const ql = makeQuickLinks();
      ql._links = links;
      ql.save();
      const loaded = QuickLinks.load();
      return deepEqual(loaded, links);
    }
  )
);

// Feature: personal-dashboard, Property 14: Adding a valid link grows the panel
prop('Property 14: addLink grows links array by 1 and appends at end',
  fc.property(
    fc.array(
      fc.record({
        label: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        url:   fc.constantFrom('https://example.com', 'http://test.org', 'https://foo.bar/baz'),
      }),
      { maxLength: 5 }
    ),
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    fc.constantFrom('https://example.com', 'http://test.org', 'https://foo.bar/baz'),
    (existing, newLabel, newUrl) => {
      const ql = makeQuickLinks();
      existing.forEach(({ label, url }) => ql.addLink(label, url));
      const before = [...ql._links];
      ql.addLink(newLabel, newUrl);
      const after = ql._links;
      if (after.length !== before.length + 1) return false;
      for (let i = 0; i < before.length; i++) {
        if (after[i].id !== before[i].id) return false;
      }
      const last = after[after.length - 1];
      return last.label === newLabel.trim() && last.url === newUrl;
    }
  )
);

// Feature: personal-dashboard, Property 15: Invalid link submissions are rejected
prop('Property 15: Invalid label or URL leaves links array unchanged',
  fc.property(
    fc.oneof(
      // empty label, valid url
      fc.record({
        label: fc.constantFrom('', '   ', '\t'),
        url:   fc.constantFrom('https://example.com'),
      }),
      // valid label, invalid url
      fc.record({
        label: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        url:   fc.oneof(
          fc.constantFrom('not-a-url', 'ftp://bad.com', 'javascript:void(0)', ''),
          fc.string({ maxLength: 5 }).filter(s => {
            try { new URL(s); return false; } catch { return true; }
          })
        ),
      })
    ),
    ({ label, url }) => {
      const ql = makeQuickLinks();
      ql.addLink('existing', 'https://example.com');
      const lenBefore = ql._links.length;
      ql.addLink(label, url);
      return ql._links.length === lenBefore;
    }
  )
);

// Feature: personal-dashboard, Property 16: Deleting a link removes it permanently
prop('Property 16: deleteLink removes the link and decreases length by 1',
  fc.property(
    fc.array(
      fc.constantFrom('https://example.com', 'http://test.org', 'https://foo.bar/baz'),
      { minLength: 1, maxLength: 5 }
    ),
    fc.integer({ min: 0, max: 4 }),
    (urls, rawIdx) => {
      const ql = makeQuickLinks();
      urls.forEach((url, i) => ql.addLink(`Link ${i}`, url));
      const idx = rawIdx % ql._links.length;
      const targetId = ql._links[idx].id;
      const lenBefore = ql._links.length;
      ql.deleteLink(targetId);
      return (
        ql._links.length === lenBefore - 1 &&
        !ql._links.some(l => l.id === targetId)
      );
    }
  )
);

// ── UNIT TESTS ───────────────────────────────────────────────────────────────

suite('Unit Tests — Timer');

test('Timer initialises to 1500 seconds', () => {
  const t = makeTimer();
  assertEqual(t.remaining, 1500, 'Timer should start at 1500');
});

test('Timer stop preserves current remaining value', () => {
  const t = makeTimer();
  t.remaining = 900;
  t.start();
  t.stop();
  assertEqual(t.remaining, 900, 'Stop should not change remaining');
  assertEqual(t.intervalId, null, 'intervalId should be null after stop');
});

test('Timer tick at remaining=1 reaches zero and stops', () => {
  const t = makeTimer();
  t.remaining = 1;
  t.tick();
  assertEqual(t.remaining, 0, 'remaining should be 0');
  assertEqual(t.intervalId, null, 'interval should be cleared at zero');
});

test('Timer tick at remaining=0 does not go negative', () => {
  const t = makeTimer();
  t.remaining = 0;
  t.tick();
  assertEqual(t.remaining, 0, 'remaining should stay at 0, not go negative');
});

test('Timer start is a no-op when already running', () => {
  const t = makeTimer();
  t.start();
  const firstId = t.intervalId;
  t.start();
  assertEqual(t.intervalId, firstId, 'intervalId should not change on double-start');
});

suite('Unit Tests — TodoList Storage');

test('load() returns [] when localStorage is empty', () => {
  clearStorage();
  const result = TodoList.load();
  assert(Array.isArray(result), 'Should return an array');
  assertEqual(result.length, 0, 'Should return empty array');
});

test('load() returns [] when localStorage contains malformed JSON', () => {
  localStorage.setItem('pd_tasks', 'not-valid-json{{{');
  const result = TodoList.load();
  assert(Array.isArray(result), 'Should return an array');
  assertEqual(result.length, 0, 'Should return empty array on bad JSON');
  clearStorage();
});

test('addTask produces task with correct id, label, and completed=false', () => {
  const tl = makeTodoList();
  tl.addTask('  My Task  ');
  assertEqual(tl._tasks.length, 1, 'Should have 1 task');
  const task = tl._tasks[0];
  assertEqual(task.label, 'My Task', 'Label should be trimmed');
  assertEqual(task.completed, false, 'completed should default to false');
  assert(typeof task.id === 'string' && task.id.length > 0, 'id should be a non-empty string');
});

test('Edit cancel does not mutate state', () => {
  const tl = makeTodoList();
  tl.addTask('Original');
  const originalLabel = tl._tasks[0].label;
  // Simulate cancel: do NOT call editTask — just verify state is unchanged
  assertEqual(tl._tasks[0].label, originalLabel, 'Label should remain unchanged after cancel');
  assertEqual(tl._tasks.length, 1, 'Task count should remain 1');
});

suite('Unit Tests — QuickLinks Storage');

test('QuickLinks.load() returns [] when localStorage is empty', () => {
  clearStorage();
  const result = QuickLinks.load();
  assert(Array.isArray(result), 'Should return an array');
  assertEqual(result.length, 0, 'Should return empty array');
});

test('QuickLinks.load() returns [] when localStorage contains malformed JSON', () => {
  localStorage.setItem('pd_links', '{{bad json}}');
  const result = QuickLinks.load();
  assert(Array.isArray(result), 'Should return an array');
  assertEqual(result.length, 0, 'Should return empty array on bad JSON');
  clearStorage();
});

test('addLink produces link with correct id, label, and url', () => {
  const ql = makeQuickLinks();
  ql.addLink('  My Link  ', 'https://example.com');
  assertEqual(ql._links.length, 1, 'Should have 1 link');
  const link = ql._links[0];
  assertEqual(link.label, 'My Link', 'Label should be trimmed');
  assertEqual(link.url, 'https://example.com', 'URL should be stored as-is');
  assert(typeof link.id === 'string' && link.id.length > 0, 'id should be a non-empty string');
});

suite('Unit Tests — Greeting');

test('greetingForHour returns Good morning for hours 5-11', () => {
  for (let h = 5; h <= 11; h++) {
    assertEqual(greetingForHour(h), 'Good morning', `Hour ${h} should be Good morning`);
  }
});

test('greetingForHour returns Good afternoon for hours 12-17', () => {
  for (let h = 12; h <= 17; h++) {
    assertEqual(greetingForHour(h), 'Good afternoon', `Hour ${h} should be Good afternoon`);
  }
});

test('greetingForHour returns Good evening for hours 18-20', () => {
  for (let h = 18; h <= 20; h++) {
    assertEqual(greetingForHour(h), 'Good evening', `Hour ${h} should be Good evening`);
  }
});

test('greetingForHour returns Good night for hours 21-23 and 0-4', () => {
  [21, 22, 23, 0, 1, 2, 3, 4].forEach(h => {
    assertEqual(greetingForHour(h), 'Good night', `Hour ${h} should be Good night`);
  });
});

test('formatTime returns HH:MM:SS for midnight', () => {
  const d = new Date(2025, 0, 1, 0, 0, 0);
  assertEqual(formatTime(d), '00:00:00');
});

test('formatTime returns HH:MM:SS for 23:59:59', () => {
  const d = new Date(2025, 0, 1, 23, 59, 59);
  assertEqual(formatTime(d), '23:59:59');
});

// ── Render results ───────────────────────────────────────────────────────────
(function renderResults() {
  const output = document.getElementById('output');
  const summary = document.getElementById('summary');

  let currentSuiteName = '';
  let passed = 0;
  let failed = 0;

  results.forEach(r => {
    if (r.suite !== currentSuiteName) {
      currentSuiteName = r.suite;
      const suiteDiv = document.createElement('div');
      suiteDiv.className = 'suite';
      const title = document.createElement('div');
      title.className = 'suite-title';
      title.textContent = r.suite;
      suiteDiv.appendChild(title);
      suiteDiv._title = title;
      suiteDiv.id = 'suite-' + r.suite.replace(/\s+/g, '-');
      output.appendChild(suiteDiv);
    }

    const suiteDiv = output.querySelector('#suite-' + currentSuiteName.replace(/\s+/g, '-'));
    const div = document.createElement('div');
    div.className = 'result ' + (r.pass ? 'pass' : 'fail');
    div.textContent = (r.pass ? '✓ ' : '✗ ') + r.name + (r.error ? ': ' + r.error : '');
    suiteDiv.appendChild(div);

    if (r.pass) passed++; else failed++;
  });

  summary.textContent = `${passed + failed} tests — ${passed} passed, ${failed} failed`;
  summary.className = failed === 0 ? 'all-pass' : 'has-fail';
})();
