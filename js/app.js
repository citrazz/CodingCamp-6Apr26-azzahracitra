'use strict';

// ── Greeting Widget ──────────────────────────────────────────────────────────

/**
 * Maps an hour (0–23) to the appropriate greeting string.
 * @param {number} hour
 * @returns {string}
 */
function greetingForHour(hour) {
  if (hour >= 5  && hour <= 11) return 'Good morning';
  if (hour >= 12 && hour <= 17) return 'Good afternoon';
  if (hour >= 18 && hour <= 20) return 'Good evening';
  return 'Good night';
}

/**
 * Formats a Date as HH:MM:SS (24-hour, zero-padded).
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Formats a Date as "Weekday, Month DD, YYYY".
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });
}

const Greeting = {
  _elMessage: null,
  _elTime:    null,
  _elDate:    null,

  init() {
    this._elMessage = document.getElementById('greeting-message');
    this._elTime    = document.getElementById('greeting-time');
    this._elDate    = document.getElementById('greeting-date');
    this._updateClock();
    setInterval(() => this._updateClock(), 1000);
  },

  _updateClock() {
    const now = new Date();
    this._elMessage.textContent = greetingForHour(now.getHours());
    this._elTime.textContent    = formatTime(now);
    this._elDate.textContent    = formatDate(now);
  },
};

// ── Focus Timer Widget ───────────────────────────────────────────────────────
const Timer = {
  remaining:  1500,
  intervalId: null,

  init() {
    document.getElementById('timer-start').addEventListener('click', () => this.start());
    document.getElementById('timer-stop').addEventListener('click',  () => this.stop());
    document.getElementById('timer-reset').addEventListener('click', () => this.reset());
    this.render();
  },

  start() {
    if (this.intervalId !== null) return; // guard against double-interval
    this.intervalId = setInterval(() => this.tick(), 1000);
  },

  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  },

  reset() {
    this.stop();
    this.remaining = 1500;
    this.render();
  },

  tick() {
    if (this.remaining <= 0) return;
    this.remaining -= 1;
    if (this.remaining === 0) {
      this.stop();
      document.getElementById('timer-display').textContent = '00:00';
    } else {
      this.render();
    }
  },

  render() {
    const mins = Math.floor(this.remaining / 60);
    const secs = this.remaining % 60;
    const pad  = (n) => String(n).padStart(2, '0');
    document.getElementById('timer-display').textContent = `${pad(mins)}:${pad(secs)}`;
  },
};

// ── To-Do List Widget ────────────────────────────────────────────────────────
const TodoList = {
  _tasks: [],

  init() {
    this._tasks = this.load();
    this.renderTasks();

    const form  = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const error = document.getElementById('todo-error');

    input.addEventListener('input', () => { error.textContent = ''; });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = input.value;
      const trimmed = label.trim();
      if (!trimmed) {
        error.textContent = 'Task label cannot be empty.';
        return;
      }
      error.textContent = '';
      this.addTask(trimmed);
      input.value = '';
      this.renderTasks();
    });
  },

  renderTasks() {
    const list = document.getElementById('todo-list');
    list.innerHTML = '';

    this._tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      // ── Toggle button ──
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = task.completed ? '✓' : '○';
      toggleBtn.setAttribute('aria-label', task.completed ? 'Mark incomplete' : 'Mark complete');
      toggleBtn.addEventListener('click', () => {
        this.toggleTask(task.id);
        this.renderTasks();
      });

      // ── Label span ──
      const labelSpan = document.createElement('span');
      labelSpan.className = 'task-label';
      labelSpan.textContent = task.label;

      // ── Edit button ──
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', `Edit task: ${task.label}`);
      editBtn.addEventListener('click', () => {
        this._showInlineEdit(li, task);
      });

      // ── Delete button ──
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'btn-danger';
      deleteBtn.setAttribute('aria-label', `Delete task: ${task.label}`);
      deleteBtn.addEventListener('click', () => {
        this.deleteTask(task.id);
        this.renderTasks();
      });

      li.appendChild(toggleBtn);
      li.appendChild(labelSpan);
      li.appendChild(editBtn);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  },

  _showInlineEdit(li, task) {
    // Replace the task-item contents with an inline edit form
    li.innerHTML = '';

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = task.label;
    editInput.setAttribute('aria-label', 'Edit task label');
    editInput.style.flex = '1';

    const validationMsg = document.createElement('span');
    validationMsg.role = 'alert';
    validationMsg.setAttribute('role', 'alert');
    validationMsg.className = 'error-msg';

    editInput.addEventListener('input', () => { validationMsg.textContent = ''; });

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.textContent = 'Save';
    confirmBtn.setAttribute('aria-label', 'Confirm edit');
    confirmBtn.addEventListener('click', () => {
      const newLabel = editInput.value.trim();
      if (!newLabel) {
        validationMsg.textContent = 'Task label cannot be empty.';
        return;
      }
      this.editTask(task.id, newLabel);
      this.renderTasks();
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.setAttribute('aria-label', 'Cancel edit');
    cancelBtn.addEventListener('click', () => {
      // Req 4.4: discard changes, restore original label
      this.renderTasks();
    });

    li.appendChild(editInput);
    li.appendChild(confirmBtn);
    li.appendChild(cancelBtn);
    li.appendChild(validationMsg);

    editInput.focus();
    editInput.select();
  },

  load() {
    try {
      const raw = localStorage.getItem('pd_tasks');
      if (raw === null) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.warn('TodoList.load: failed to parse stored tasks, returning []', e);
      return [];
    }
  },

  save() {
    try {
      localStorage.setItem('pd_tasks', JSON.stringify(this._tasks));
    } catch (e) {
      console.warn('TodoList.save: failed to write tasks to localStorage', e);
    }
  },

  addTask(label) {
    const trimmed = label.trim();
    if (!trimmed) return;
    const task = {
      id:        (typeof crypto !== 'undefined' && crypto.randomUUID)
                   ? crypto.randomUUID()
                   : Date.now().toString(),
      label:     trimmed,
      completed: false,
    };
    this._tasks.push(task);
    this.save();
  },

  editTask(id, newLabel) {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const task = this._tasks.find((t) => t.id === id);
    if (task) {
      task.label = trimmed;
      this.save();
    }
  },

  toggleTask(id) {
    const task = this._tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.save();
    }
  },

  deleteTask(id) {
    this._tasks = this._tasks.filter((t) => t.id !== id);
    this.save();
  },
};

// ── Quick Links Widget ───────────────────────────────────────────────────────
const QuickLinks = {
  _links: [],

  load() {
    try {
      const raw = localStorage.getItem('pd_links');
      if (raw === null) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.warn('QuickLinks.load: failed to parse stored links, returning []', e);
      return [];
    }
  },

  save() {
    try {
      localStorage.setItem('pd_links', JSON.stringify(this._links));
    } catch (e) {
      console.warn('QuickLinks.save: failed to write links to localStorage', e);
    }
  },

  isValidUrl(url) {
    try {
      const u = new URL(url);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  },

  addLink(label, url) {
    const trimmedLabel = label.trim();
    if (!trimmedLabel || !this.isValidUrl(url)) return;
    const link = {
      id:    (typeof crypto !== 'undefined' && crypto.randomUUID)
               ? crypto.randomUUID()
               : Date.now().toString(),
      label: trimmedLabel,
      url,
    };
    this._links.push(link);
    this.save();
  },

  deleteLink(id) {
    this._links = this._links.filter((l) => l.id !== id);
    this.save();
  },

  renderLinks() {
    const list = document.getElementById('links-list');
    list.innerHTML = '';

    this._links.forEach((link) => {
      const li = document.createElement('li');
      li.className = 'link-item';
      li.dataset.id = link.id;

      // ── Link button (opens URL in new tab) ──
      const linkBtn = document.createElement('button');
      linkBtn.type = 'button';
      linkBtn.className = 'link-btn';
      linkBtn.textContent = link.label;
      linkBtn.setAttribute('aria-label', `Open ${link.label}`);
      linkBtn.addEventListener('click', () => {
        window.open(link.url, '_blank', 'noopener,noreferrer');
      });

      // ── Delete button ──
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'btn-danger';
      deleteBtn.setAttribute('aria-label', `Delete link: ${link.label}`);
      deleteBtn.addEventListener('click', () => {
        this.deleteLink(link.id);
        this.renderLinks();
      });

      li.appendChild(linkBtn);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  },

  init() {
    this._links = this.load();
    this.renderLinks();

    const form     = document.getElementById('links-form');
    const labelInput = document.getElementById('links-label');
    const urlInput   = document.getElementById('links-url');
    const error      = document.getElementById('links-error');

    labelInput.addEventListener('input', () => { error.textContent = ''; });
    urlInput.addEventListener('input',   () => { error.textContent = ''; });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = labelInput.value.trim();
      const url   = urlInput.value.trim();

      if (!label || !this.isValidUrl(url)) {
        error.textContent = !label
          ? 'Link label cannot be empty.'
          : 'Please enter a valid http/https URL.';
        return;
      }

      error.textContent = '';
      this.addLink(label, url);
      labelInput.value = '';
      urlInput.value   = '';
      this.renderLinks();
    });
  }
};

// ── Bootstrap ────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Greeting.init();
  Timer.init();
  TodoList.init();
  QuickLinks.init();
});
