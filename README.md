# Taskly – Interactive To-Do List with LocalStorage

InternCircle Full Stack Web Development Internship – Project 02.
A small productivity app built with HTML5, CSS3 and vanilla JavaScript. Tasks are saved in the browser, so they are still there after a refresh.

## Key features
- Add tasks with the button or the Enter key; empty and whitespace-only tasks are rejected
- Mark tasks done (and back to active) and delete them
- All / Active / Done filters, with helpful messages when a filter has no tasks
- Remaining and total counters
- Clear completed button (asks for confirmation first)
- Duplicate names allowed; each task has its own unique id
- Empty state for first-time visitors
- Responsive layout, labelled controls, keyboard navigation and visible focus rings
- Corrupted LocalStorage data is handled safely

## Technologies used
HTML5, CSS3 (custom properties, flexbox, grid), vanilla JavaScript, browser LocalStorage. No frameworks, backend or paid APIs.

## Folder structure
```
interncircle-project-02/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Run locally (VS Code + Live Server)
1. Install the **Live Server** extension in VS Code (Extensions panel, search "Live Server").
2. Open the `interncircle-project-02` folder with **File > Open Folder**.
3. Right-click `index.html` and choose **Open with Live Server**.
4. The app opens in your browser. Alternatively, double-click `index.html`; it works without a server too.

## How it works

### DOM manipulation
The DOM is the browser's live model of the page. `render()` in `app.js` clears the list and creates a new `<li>` for each task using `document.createElement()`. Task text is added with `textContent`, never `innerHTML`, so anything a user types (even `<b>` or `<script>`) is shown as plain text and cannot run as code.

### Event listeners and event delegation
An event listener runs a function when something happens, such as a click or a form submit. The form's `submit` listener handles both the Add button and the Enter key. Instead of attaching a listener to every task, one listener on the `<ul>` handles all of them. Clicks and changes bubble up from the checkbox or Delete button, and `event.target.closest('.task')` finds which task it came from. This keeps working for tasks added later.

### LocalStorage
LocalStorage stores text under a key in the browser. The `tasks` array is converted to text with `JSON.stringify()` and saved on every change. On startup, `JSON.parse()` turns it back into an array. Parsing sits inside `try/catch`, so broken data falls back to an empty list instead of crashing, and each saved item is checked for the expected shape.

## Testing checklist
- [ ] Add a task (button and Enter)
- [ ] Mark done, then restore to active
- [ ] Delete a task
- [ ] Empty and spaces-only input is rejected
- [ ] Refresh: tasks remain
- [ ] In DevTools > Application > Local Storage, set the value to `{bad` and refresh: app loads with an empty list
- [ ] Counters match the tasks
- [ ] All / Active / Done filters work
- [ ] Clear completed works and asks first
- [ ] Typing `<b>hi</b>` shows literally as text
- [ ] First visit shows the empty state
- [ ] Layout works at mobile, tablet and desktop widths
- [ ] Tab key reaches every control with a visible focus ring

## Future enhancements
Edit task text, due dates, drag-and-drop ordering, dark mode, remembering the selected filter, undo for delete.
