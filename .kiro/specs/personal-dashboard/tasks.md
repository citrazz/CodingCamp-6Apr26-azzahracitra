# Implementation Plan: Personal Dashboard

## Overview

Build a single-page personal dashboard using plain HTML, CSS, and vanilla JavaScript. No build tools or dependencies — the app runs by opening `index.html` directly in a browser. Implementation proceeds widget by widget, wiring everything together at the end.

## Tasks

- [x] 1. Set up file structure and HTML skeleton
  - Create `index.html` at the root with semantic markup for all four widget sections: greeting, focus timer, to-do list, and quick links
  - Create `css/style.css` with base reset and layout styles (CSS Grid or Flexbox) that adapts from 320px to 2560px
  - Create `js/app.js` with a `DOMContentLoaded` listener and stub module objects: `Greeting`, `Timer`, `TodoList`, `QuickLinks`
  - _Requirements: 11.1, 11.2, 10.3_

- [x] 2. Implement Greeting widget
  - [x] 2.1 Implement `greetingForHour(hour)` and clock/date formatting functions in `js/app.js`
    - `greetingForHour` maps hour [0–23] to the correct greeting string
    - Time formatter returns `HH:MM:SS`; date formatter returns "Weekday, Month DD, YYYY"
    - `Greeting.init()` starts a `setInterval` of 1000 ms that calls `updateClock` and writes to the DOM
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 2.2 Write property test for time formatting (Property 1)
    - **Property 1: Time formatting is always HH:MM:SS**
    - **Validates: Requirements 1.1**

  - [ ]* 2.3 Write property test for date formatting (Property 2)
    - **Property 2: Date formatting produces a human-readable string**
    - **Validates: Requirements 1.2**

  - [ ]* 2.4 Write property test for greeting mapping (Property 3)
    - **Property 3: Greeting is correct for every hour of the day**
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**

- [ ] 3. Implement Focus Timer widget
  - [x] 3.1 Implement `Timer` object in `js/app.js`
    - Internal state: `remaining` (default 1500) and `intervalId` (default null)
    - `Timer.init()` renders "25:00" and binds click handlers to `#timer-start`, `#timer-stop`, `#timer-reset`
    - `Timer.start()` guards against double-interval; `Timer.stop()` clears interval; `Timer.reset()` resets to 1500 and re-renders
    - `Timer.tick()` decrements `remaining`; stops and shows "00:00" when it reaches 0
    - `Timer.render()` formats `remaining` as MM:SS and writes to `#timer-display`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [ ]* 3.2 Write property test for timer tick (Property 4)
    - **Property 4: Timer tick decrements remaining by exactly one**
    - **Validates: Requirements 2.2, 2.3**

  - [ ]* 3.3 Write property test for timer reset (Property 5)
    - **Property 5: Timer reset always returns to initial state**
    - **Validates: Requirements 2.5**

  - [ ]* 3.4 Write property test for timer display format (Property 6)
    - **Property 6: Timer display is always MM:SS format**
    - **Validates: Requirements 2.7, 2.3**

  - [ ]* 3.5 Write unit tests for timer edge cases
    - Timer initialises to 1500 seconds (Requirement 2.1)
    - Stop preserves current `remaining` value (Requirement 2.4)
    - Timer reaches zero and stops, never goes negative (Requirement 2.6)

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement To-Do List widget
  - [x] 5.1 Implement `TodoList` data operations in `js/app.js`
    - `TodoList.load()` reads `"pd_tasks"` from `localStorage`, wraps `JSON.parse` in try/catch, returns `[]` on failure
    - `TodoList.save()` wraps `localStorage.setItem` in try/catch, logs warning on failure
    - `TodoList.addTask(label)` trims label, rejects empty/whitespace with inline validation message, appends task with `id`, `label`, `completed: false`
    - `TodoList.editTask(id, newLabel)` trims label, rejects empty/whitespace, updates only the matching task's label
    - `TodoList.toggleTask(id)` flips `completed` on the matching task
    - `TodoList.deleteTask(id)` removes the matching task
    - _Requirements: 3.1, 3.2, 3.3, 4.2, 4.3, 5.1, 5.2, 5.3, 6.1_

  - [x] 5.2 Implement `TodoList.renderTasks()` and DOM event wiring
    - `TodoList.init()` calls `load()`, `renderTasks()`, and binds submit handler on `#todo-form`
    - `renderTasks()` rebuilds the task list DOM; each task row has edit, toggle, and delete controls
    - Edit control shows an inline editable field pre-filled with current label; confirm/cancel buttons handle Requirement 4.1 and 4.4
    - Inline validation messages use `<span role="alert">` and are cleared on next successful submission or input change
    - _Requirements: 3.3, 4.1, 4.4, 6.2, 6.3_

  - [ ]* 5.3 Write property test for addTask (Property 7)
    - **Property 7: Adding a valid task grows the list and preserves insertion order**
    - **Validates: Requirements 3.1, 3.3**

  - [ ]* 5.4 Write property test for whitespace rejection (Property 8)
    - **Property 8: Whitespace-only labels are always rejected**
    - **Validates: Requirements 3.2, 4.3**

  - [ ]* 5.5 Write property test for editTask (Property 9)
    - **Property 9: Editing a task with a valid label updates only that task's label**
    - **Validates: Requirements 4.2**

  - [ ]* 5.6 Write property test for completion toggle (Property 10)
    - **Property 10: Completion toggle is a round-trip**
    - **Validates: Requirements 5.1, 5.2**

  - [ ]* 5.7 Write property test for deleteTask (Property 11)
    - **Property 11: Deleting a task removes it permanently**
    - **Validates: Requirements 5.3**

  - [ ]* 5.8 Write property test for task persistence (Property 12)
    - **Property 12: Task persistence round-trip**
    - **Validates: Requirements 6.1, 6.2, 6.3**

  - [ ]* 5.9 Write unit tests for task storage edge cases
    - `load()` returns `[]` when `localStorage` is empty (Requirement 6.3)
    - `load()` returns `[]` when `localStorage` contains malformed JSON (error handling)
    - `addTask` with valid input produces a task with correct `id`, `label`, and `completed: false`
    - Edit cancel does not mutate state (Requirement 4.4)

- [x] 6. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement Quick Links widget
  - [x] 7.1 Implement `QuickLinks` data operations in `js/app.js`
    - `QuickLinks.load()` reads `"pd_links"` from `localStorage`, wraps `JSON.parse` in try/catch, returns `[]` on failure
    - `QuickLinks.save()` wraps `localStorage.setItem` in try/catch, logs warning on failure
    - `QuickLinks.isValidUrl(url)` uses `new URL(url)` in try/catch, accepts only `http:` and `https:` protocols
    - `QuickLinks.addLink(label, url)` trims label, validates URL, rejects invalid input with inline validation message, appends link with `id`, `label`, `url`
    - `QuickLinks.deleteLink(id)` removes the matching link
    - _Requirements: 7.1, 7.2, 8.1, 8.2, 8.3, 8.4_

  - [x] 7.2 Implement `QuickLinks.renderLinks()` and DOM event wiring
    - `QuickLinks.init()` calls `load()`, `renderLinks()`, and binds submit handler on `#links-form`
    - `renderLinks()` rebuilds the links panel; each link renders as a labelled button that opens the URL in a new tab (`target="_blank"`, `rel="noopener noreferrer"`)
    - Each link row includes a delete control
    - Inline validation messages use `<span role="alert">` and are cleared on next successful submission or input change
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.2_

  - [ ]* 7.3 Write property test for addLink (Property 14)
    - **Property 14: Adding a valid link grows the panel**
    - **Validates: Requirements 8.1**

  - [ ]* 7.4 Write property test for invalid link rejection (Property 15)
    - **Property 15: Invalid link submissions are rejected**
    - **Validates: Requirements 8.2**

  - [ ]* 7.5 Write property test for deleteLink (Property 16)
    - **Property 16: Deleting a link removes it permanently**
    - **Validates: Requirements 8.3**

  - [ ]* 7.6 Write property test for link persistence (Property 13)
    - **Property 13: Link persistence round-trip**
    - **Validates: Requirements 7.3, 7.4, 8.4**

  - [ ]* 7.7 Write unit tests for link storage edge cases
    - `load()` returns `[]` when `localStorage` is empty (Requirement 7.4)
    - `load()` returns `[]` when `localStorage` contains malformed JSON (error handling)
    - `addLink` with valid input produces a link with correct `id`, `label`, and `url`

- [ ] 8. Wire all widgets together and finalize styles
  - [x] 8.1 Call `Greeting.init()`, `Timer.init()`, `TodoList.init()`, `QuickLinks.init()` inside the `DOMContentLoaded` handler in `js/app.js`
    - Confirm no shared mutable state leaks between widgets
    - _Requirements: 11.1, 11.2_

  - [x] 8.2 Complete responsive CSS in `css/style.css`
    - Layout adapts from 320px to 2560px with no horizontal scrolling or overlapping content
    - Apply completed-task visual style (e.g., strikethrough + muted color) for toggled tasks
    - _Requirements: 10.3, 5.1_

- [x] 9. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use [fast-check](https://github.com/dubzzz/fast-check) with a minimum of 100 iterations each
- Each property test must include the comment tag: `// Feature: personal-dashboard, Property N: <property text>`
- Unit tests can use a minimal harness (e.g., `console.assert`) or any lightweight runner
- All code lives in exactly three files: `index.html`, `css/style.css`, `js/app.js`
