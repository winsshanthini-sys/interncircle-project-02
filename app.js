/* Taskly – To-Do List with LocalStorage (vanilla JavaScript) */
(function () {
  'use strict';

  const STORAGE_KEY = 'interncircle-todo-tasks';

  // ---------- State ----------
  let tasks = loadTasks();   // single source of truth: an array of {id, text, done}
  let currentFilter = 'all'; // 'all' | 'active' | 'done'

  // ---------- DOM references ----------
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const message = document.getElementById('form-message');
  const list = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-title');
  const emptyText = document.getElementById('empty-text');
  const remainingCount = document.getElementById('remaining-count');
  const totalCount = document.getElementById('total-count');
  const clearBtn = document.getElementById('clear-completed');
  const filterButtons = document.querySelectorAll('.filter');

  // ---------- Storage ----------
  // Read tasks from LocalStorage. If the data is missing or corrupted, start fresh.
  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(saved)) return [];
      return saved.filter(function (t) {
        return t && typeof t.id === 'string' && typeof t.text === 'string' && typeof t.done === 'boolean';
      });
    } catch (error) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      showMessage('Could not save your tasks. Browser storage may be full or disabled.', true);
    }
  }

  // ---------- Helpers ----------
  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle('is-error', Boolean(isError));
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getVisibleTasks() {
    if (currentFilter === 'active') return tasks.filter(function (t) { return !t.done; });
    if (currentFilter === 'done') return tasks.filter(function (t) { return t.done; });
    return tasks;
  }

  // ---------- Task actions (each one updates the array, saves, then re-renders) ----------
  function addTask(rawText) {
    const text = rawText.trim();
    if (text === '') {
      showMessage('Enter a task before adding it.', true);
      return;
    }
    // Duplicates are allowed: every task gets its own unique id.
    const isDuplicate = tasks.some(function (t) { return t.text.toLowerCase() === text.toLowerCase(); });
    tasks.push({ id: createId(), text: text, done: false });
    showMessage(isDuplicate ? 'Added. A task with this name already exists.' : 'Task added.', false);
    input.value = '';
    saveTasks();
    render();
  }

  function toggleTask(id) {
    const task = tasks.find(function (t) { return t.id === id; });
    if (task) task.done = !task.done;
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    showMessage('Task deleted.', false);
    saveTasks();
    render();
  }

  function clearCompleted() {
    const doneCount = tasks.filter(function (t) { return t.done; }).length;
    if (doneCount === 0) return;
    // Destructive action: ask first.
    if (!window.confirm('Remove ' + doneCount + ' completed task(s)? This cannot be undone.')) return;
    tasks = tasks.filter(function (t) { return !t.done; });
    showMessage('Completed tasks cleared.', false);
    saveTasks();
    render();
  }

  // ---------- Rendering ----------
  function createTaskItem(task) {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' is-done' : '');
    li.dataset.id = task.id;

    const label = document.createElement('label');
    label.className = 'task__label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task__check';
    checkbox.checked = task.done;

    const text = document.createElement('span');
    text.className = 'task__text';
    text.textContent = task.text; // textContent keeps user input as plain text (no HTML injection)

    label.append(checkbox, text);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'task__delete';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', 'Delete task: ' + task.text);

    li.append(label, del);
    return li;
  }

  function updateEmptyState(visibleCount) {
    const show = visibleCount === 0;
    emptyState.hidden = !show;
    if (!show) return;
    if (tasks.length === 0) {
      emptyTitle.textContent = 'No tasks yet';
      emptyText.textContent = 'Add your first task above to get started.';
    } else if (currentFilter === 'active') {
      emptyTitle.textContent = 'Nothing left to do';
      emptyText.textContent = 'All your tasks are done.';
    } else {
      emptyTitle.textContent = 'No completed tasks';
      emptyText.textContent = 'Tick a task to see it here.';
    }
  }

  // Rebuild the whole list from the tasks array.
  function render() {
    const visible = getVisibleTasks();
    list.replaceChildren(...visible.map(createTaskItem));

    const remaining = tasks.filter(function (t) { return !t.done; }).length;
    remainingCount.textContent = remaining;
    totalCount.textContent = tasks.length;
    clearBtn.disabled = tasks.length === remaining; // nothing completed to clear

    filterButtons.forEach(function (btn) {
      const active = btn.dataset.filter === currentFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateEmptyState(visible.length);
  }

  // ---------- Event listeners ----------
  // Submitting the form covers both the button click and the Enter key.
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    addTask(input.value);
    input.focus();
  });

  // Event delegation: one listener on the <ul> handles every task, even ones added later.
  list.addEventListener('change', function (event) {
    if (event.target.classList.contains('task__check')) {
      toggleTask(event.target.closest('.task').dataset.id);
    }
  });
  list.addEventListener('click', function (event) {
    const button = event.target.closest('.task__delete');
    if (button) deleteTask(button.closest('.task').dataset.id);
  });

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearBtn.addEventListener('click', clearCompleted);

  // ---------- Start ----------
  render();
})();
