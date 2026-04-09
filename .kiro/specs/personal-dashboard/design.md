# Design Document: Personal Dashboard

## Overview

A single-page personal dashboard built with plain HTML, CSS, and vanilla JavaScript. It runs entirely in the browser — no server, no build step, no dependencies. Four widgets are arranged on one page: a live greeting, a focus timer, a to-do list, and a quick links panel. Data that needs to survive page reloads (tasks and links) is persisted via the browser's `localStorage` API.

The design deliberately avoids frameworks and module bundlers so the app can be opened by double-clicking `index.html`. All logic lives in one JS file; all styles in one CSS file.

---

## Architecture

The app follows a simple **data → render** cycle with no virtual DOM or reactive framework. Each widget owns its own slice of state. When state changes, the relevant render function is called to update the DOM, and (where applicable) the new state is written to `localStorage`.

```mermaid
flowchart TD
    A[index.html loads] --> B[app.js DOMContentLoaded]
    B --> C[Greeting.init]
    B --> D[Timer.init]
    B --> E[TodoList.init]
    B --> F[QuickLinks.init]

    C --> C1[setInterval 1 s → updateClock]
    D --> D1[User controls → start / stop / reset]
    E --> E2[localStorage.getItem tasks]
    E2 --> E3[renderTasks]
    E3 --> E4[User action → mutate state → renderTasks → localStorage.setItem]
    F --> F2[localStorage.getItem links]
    F2 --> F3[renderLinks]
    F3 --> F4[User action → mutate state → renderLinks → localStorage.setItem]
```

Each widget is implemented as a plain JavaScript object (module pattern) with an `init()` method. There is no class hierarchy and no shared mutable global state between widgets.

---

## Components and Interfaces

### Greeting Widget

Responsible for the live clock, date, and time-based greeting string.

```
Greeting.init()
  → starts setInterval(updateClock, 1000)

updateClock()
  → reads new Date()
  → formats time as HH:MM:SS
  → formats date as "Weekday, Month DD, YYYY"
  → derives greeting from hour (see greetingForHour)
  → writes to DOM

greetingForHour(hour: number): string
  → 5–11  → "Good morning"
  → 12–17 → "Good afternoon"
  → 18–20 → "Good evening"
  → 21–4  → "Good night"
```

### Focus Timer

Manages a 25-minute countdown with start, stop, and reset controls.

```
Timer.init()
  → binds click handlers to #timer-start, #timer-stop, #timer-reset
  → renders initial "25:00"

Timer.start()   → sets intervalId, counts down each second
Timer.stop()    → clears intervalId
Timer.reset()   → clears intervalId, resets remaining to 1500, re-renders
Timer.tick()    → decrements remaining; if 0, stops and shows "00:00"
Timer.render()  → formats remaining as MM:SS, writes to #timer-display
```

Internal state: `remaining` (integer seconds), `intervalId` (or null).

### To-Do List

Manages an array of task objects with add, edit, complete, and delete operations.

```
TodoList.init()
  → loads tasks from localStorage
  → renders task list
  → binds submit handler on #todo-form

TodoList.addTask(label: string)
TodoList.editTask(id: string, newLabel: string)
TodoList.toggleTask(id: string)
TodoList.deleteTask(id: string)
TodoList.renderTasks()
TodoList.save()   → JSON.stringify(tasks) → localStorage.setItem
TodoList.load()   → localStorage.getItem → JSON.parse (or [])
```

### Quick Links

Manages an array of link objects with add, delete, and open operations.

```
QuickLinks.init()
  → loads links from localStorage
  → renders link panel
  → binds submit handler on #links-form

QuickLinks.addLink(label: string, url: string)
QuickLinks.deleteLink(id: string)
QuickLinks.renderLinks()
QuickLinks.save()   → JSON.stringify(links) → localStorage.setItem
QuickLinks.load()   → localStorage.getItem → JSON.parse (or [])
QuickLinks.isValidUrl(url: string): boolean
```

---

## Data Models

### Task

```js
{
  id:        string,   // crypto.randomUUID() or Date.now().toString()
  label:     string,   // non-empty, trimmed
  completed: boolean   // default false
}
```

Stored in `localStorage` under the key `"pd_tasks"` as a JSON array.

### Link

```js
{
  id:    string,  // crypto.randomUUID() or Date.now().toString()
  label: string,  // non-empty, trimmed
  url:   string   // valid URL (passes URL constructor without throwing)
}
```

Stored in `localStorage` under the key `"pd_links"` as a JSON array.

### Timer State (in-memory only, not persisted)

```js
{
  remaining:  number,  // seconds remaining, 0–1500
  intervalId: number | null
}
```

### Greeting State (derived, not stored)

The greeting widget derives all its display values from `new Date()` on each tick — nothing is stored.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Time formatting is always HH:MM:SS

*For any* valid `Date` object, the time-formatting function should return a string matching the pattern `HH:MM:SS` where HH is 00–23, MM is 00–59, and SS is 00–59.

**Validates: Requirements 1.1**

---

### Property 2: Date formatting produces a human-readable string

*For any* valid `Date` object, the date-formatting function should return a non-empty string that includes the full weekday name, the full month name, the day number, and the four-digit year (e.g., "Monday, July 14, 2025").

**Validates: Requirements 1.2**

---

### Property 3: Greeting is correct for every hour of the day

*For any* integer hour in [0, 23], `greetingForHour(hour)` should return exactly:
- "Good morning" when hour ∈ [5, 11]
- "Good afternoon" when hour ∈ [12, 17]
- "Good evening" when hour ∈ [18, 20]
- "Good night" when hour ∈ [21, 23] ∪ [0, 4]

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 4: Timer tick decrements remaining by exactly one

*For any* timer state where `remaining > 0`, calling `tick()` should decrease `remaining` by exactly 1 and leave all other state unchanged.

**Validates: Requirements 2.2, 2.3**

---

### Property 5: Timer reset always returns to initial state

*For any* timer state (any value of `remaining` from 0 to 1500, running or stopped), calling `reset()` should set `remaining` to 1500 and clear any active interval.

**Validates: Requirements 2.5**

---

### Property 6: Timer display is always MM:SS format

*For any* integer `remaining` in [0, 1500], the timer render/format function should return a string matching `MM:SS` where both parts are zero-padded to two digits.

**Validates: Requirements 2.7, 2.3**

---

### Property 7: Adding a valid task grows the list and preserves insertion order

*For any* task array and any non-empty (non-whitespace) label string, calling `addTask(label)` should increase the array length by exactly 1, the new task should appear at the end, and all previously existing tasks should remain in their original positions.

**Validates: Requirements 3.1, 3.3**

---

### Property 8: Whitespace-only labels are always rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), both `addTask` and `editTask` should reject the input and leave the task array unchanged.

**Validates: Requirements 3.2, 4.3**

---

### Property 9: Editing a task with a valid label updates only that task's label

*For any* task array, any task id present in that array, and any non-empty label string, calling `editTask(id, newLabel)` should update exactly that task's label to the trimmed new value while leaving all other tasks and the task's `id` and `completed` fields unchanged.

**Validates: Requirements 4.2**

---

### Property 10: Completion toggle is a round-trip

*For any* task, toggling it twice (toggle → toggle) should return `completed` to its original value. Toggling once on an incomplete task sets `completed` to `true`; toggling once on a completed task sets `completed` to `false`.

**Validates: Requirements 5.1, 5.2**

---

### Property 11: Deleting a task removes it permanently

*For any* task array and any task id present in that array, calling `deleteTask(id)` should result in no task with that id remaining in the array, and the length should decrease by exactly 1.

**Validates: Requirements 5.3**

---

### Property 12: Task persistence round-trip

*For any* array of task objects, serializing it to `localStorage` via `save()` and then deserializing it via `load()` should produce an array that is deeply equal to the original. When `localStorage` contains no task data, `load()` should return an empty array.

**Validates: Requirements 6.1, 6.2, 6.3**

---

### Property 13: Link persistence round-trip

*For any* array of link objects, serializing it to `localStorage` via `save()` and then deserializing it via `load()` should produce an array that is deeply equal to the original. When `localStorage` contains no link data, `load()` should return an empty array.

**Validates: Requirements 7.3, 7.4, 8.4**

---

### Property 14: Adding a valid link grows the panel

*For any* links array, any non-empty label, and any string that passes URL validation, calling `addLink(label, url)` should increase the array length by exactly 1 and the new link should appear at the end.

**Validates: Requirements 8.1**

---

### Property 15: Invalid link submissions are rejected

*For any* links array, a submission with an empty label or a string that fails URL validation should leave the links array completely unchanged.

**Validates: Requirements 8.2**

---

### Property 16: Deleting a link removes it permanently

*For any* links array and any link id present in that array, calling `deleteLink(id)` should result in no link with that id remaining in the array, and the length should decrease by exactly 1.

**Validates: Requirements 8.3**

---

## Error Handling

### Input Validation

- `addTask` / `editTask`: trim the label; if the result is empty, do not mutate state and surface an inline validation message in the DOM (e.g., set `textContent` on a `<span role="alert">`).
- `addLink`: trim label and validate URL via `new URL(url)` inside a try/catch. If either check fails, do not mutate state and surface an inline validation message.
- Validation messages are cleared on the next successful submission or when the input field changes.

### localStorage Errors

- `load()` wraps `JSON.parse` in a try/catch. If parsing fails (corrupted data), it returns `[]` and logs a warning to the console — the app continues normally with an empty list.
- `save()` wraps `localStorage.setItem` in a try/catch. If storage is full or unavailable (e.g., private browsing with storage blocked), it logs a warning but does not throw — the in-memory state remains correct for the current session.

### Timer Edge Cases

- `tick()` checks `remaining > 0` before decrementing. When `remaining` reaches 0, the interval is cleared and the display is set to "00:00" — it never goes negative.
- Calling `start()` while already running is a no-op (guard against double-interval).

### URL Validation

`isValidUrl(url)` uses the `URL` constructor:

```js
function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}
```

This accepts any well-formed http/https URL and rejects everything else.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, integration points, and edge cases.
- **Property-based tests** verify universal properties across many randomly generated inputs.

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, no build required when loaded via CDN in a test HTML page, or via npm for a Node test runner).

Each property-based test must run a **minimum of 100 iterations**.

Each test must include a comment tag in the format:

```
// Feature: personal-dashboard, Property N: <property text>
```

Each correctness property listed above must be implemented by exactly one property-based test.

Example skeleton:

```js
// Feature: personal-dashboard, Property 3: Greeting is correct for every hour of the day
fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    const result = greetingForHour(hour);
    if (hour >= 5  && hour <= 11) return result === 'Good morning';
    if (hour >= 12 && hour <= 17) return result === 'Good afternoon';
    if (hour >= 18 && hour <= 20) return result === 'Good evening';
    return result === 'Good night';
  }),
  { numRuns: 100 }
);
```

### Unit Tests

Unit tests (using a lightweight runner such as the browser's built-in `console.assert` or a minimal test harness) should cover:

- Timer initialises to 1500 seconds (Requirement 2.1)
- Timer stop preserves current `remaining` value (Requirement 2.4)
- Timer reaches zero and stops (edge case — Requirement 2.6)
- `load()` returns `[]` when localStorage is empty (edge case — Requirement 6.3, 7.4)
- `load()` returns `[]` when localStorage contains malformed JSON (error handling)
- `addTask` / `addLink` with a valid input produces a task/link with the correct `id`, `label`, and default fields
- Edit cancel does not mutate state (Requirement 4.4)

### Coverage Goals

| Area | Approach |
|---|---|
| `greetingForHour` | Property test (Property 3) |
| Time/date formatting | Property tests (Properties 1, 2) |
| Timer tick / format | Property tests (Properties 4, 6) |
| Timer reset | Property test (Property 5) |
| Task add / order | Property test (Property 7) |
| Whitespace rejection | Property test (Property 8) |
| Task edit | Property test (Property 9) |
| Toggle round-trip | Property test (Property 10) |
| Task delete | Property test (Property 11) |
| Task persistence | Property test (Property 12) |
| Link persistence | Property test (Property 13) |
| Link add | Property test (Property 14) |
| Link validation | Property test (Property 15) |
| Link delete | Property test (Property 16) |
| Timer init / stop / zero | Unit tests |
| Empty storage edge cases | Unit tests |
| Error handling (bad JSON, storage full) | Unit tests |
