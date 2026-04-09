# Requirements Document

## Introduction

A personal dashboard web app built with HTML, CSS, and vanilla JavaScript. It runs entirely in the browser with no backend, using Local Storage for persistence. The dashboard provides four core widgets: a greeting with live time/date, a Pomodoro-style focus timer, a to-do list, and a quick links panel.

## Glossary

- **Dashboard**: The single-page web application containing all widgets.
- **Greeting_Widget**: The component that displays the current time, date, and a time-based greeting message.
- **Focus_Timer**: The countdown timer component set to 25 minutes.
- **Todo_List**: The task management component.
- **Task**: A single to-do item with a text label and a completion state.
- **Quick_Links**: The component that displays user-defined shortcut buttons to external URLs.
- **Link**: A single quick-link entry consisting of a label and a URL.
- **Local_Storage**: The browser's `localStorage` API used for client-side data persistence.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari in a current stable release.

---

## Requirements

### Requirement 1: Live Greeting

**User Story:** As a user, I want to see the current time, date, and a contextual greeting, so that I have an at-a-glance overview when I open the dashboard.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time updated every second.
2. THE Greeting_Widget SHALL display the current date in a human-readable format (e.g., "Monday, July 14, 2025").
3. WHEN the local time is between 05:00 and 11:59, THE Greeting_Widget SHALL display "Good morning".
4. WHEN the local time is between 12:00 and 17:59, THE Greeting_Widget SHALL display "Good afternoon".
5. WHEN the local time is between 18:00 and 20:59, THE Greeting_Widget SHALL display "Good evening".
6. WHEN the local time is between 21:00 and 04:59, THE Greeting_Widget SHALL display "Good night".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can manage focused work sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise with a countdown value of 25 minutes (1500 seconds).
2. WHEN the user activates the start control, THE Focus_Timer SHALL begin counting down one second per real second.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the user activates the stop control, THE Focus_Timer SHALL pause the countdown at the current value.
5. WHEN the user activates the reset control, THE Focus_Timer SHALL return the countdown value to 25 minutes and stop any active countdown.
6. WHEN the countdown reaches zero, THE Focus_Timer SHALL stop automatically and display "00:00".
7. THE Focus_Timer SHALL display the remaining time in MM:SS format.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a user, I want to add tasks to a list, so that I can track what I need to do.

#### Acceptance Criteria

1. WHEN the user submits a non-empty task label, THE Todo_List SHALL append a new Task with that label and a default completion state of false.
2. IF the user submits an empty or whitespace-only task label, THEN THE Todo_List SHALL reject the submission and display an inline validation message.
3. THE Todo_List SHALL display all Tasks in the order they were added.

---

### Requirement 4: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit an existing task's label, so that I can correct or update it.

#### Acceptance Criteria

1. WHEN the user activates the edit control on a Task, THE Todo_List SHALL present an editable field pre-filled with the Task's current label.
2. WHEN the user confirms the edit with a non-empty label, THE Todo_List SHALL update the Task's label to the new value.
3. IF the user confirms the edit with an empty or whitespace-only label, THEN THE Todo_List SHALL reject the update and retain the original label.
4. WHEN the user cancels the edit, THE Todo_List SHALL discard the changes and restore the original label.

---

### Requirement 5: To-Do List — Complete and Delete Tasks

**User Story:** As a user, I want to mark tasks as done and delete tasks, so that I can manage my list as I work through it.

#### Acceptance Criteria

1. WHEN the user activates the completion toggle on a Task, THE Todo_List SHALL set the Task's completion state to true and apply a visual completed style.
2. WHEN the user activates the completion toggle on an already-completed Task, THE Todo_List SHALL set the Task's completion state to false and remove the completed style.
3. WHEN the user activates the delete control on a Task, THE Todo_List SHALL remove that Task from the list permanently.

---

### Requirement 6: To-Do List — Persistence

**User Story:** As a user, I want my tasks to be saved automatically, so that they are still there when I reopen the dashboard.

#### Acceptance Criteria

1. WHEN a Task is added, edited, completed, or deleted, THE Todo_List SHALL write the updated task array to Local_Storage.
2. WHEN the Dashboard loads, THE Todo_List SHALL read the task array from Local_Storage and render all previously saved Tasks.
3. IF no task data exists in Local_Storage, THEN THE Todo_List SHALL render an empty list with no errors.

---

### Requirement 7: Quick Links — Display and Open

**User Story:** As a user, I want to see my saved favourite websites as clickable buttons, so that I can navigate to them quickly.

#### Acceptance Criteria

1. THE Quick_Links SHALL display each saved Link as a labelled button.
2. WHEN the user activates a Link button, THE Quick_Links SHALL open the associated URL in a new browser tab.
3. WHEN the Dashboard loads, THE Quick_Links SHALL read the link array from Local_Storage and render all previously saved Links.
4. IF no link data exists in Local_Storage, THEN THE Quick_Links SHALL render an empty panel with no errors.

---

### Requirement 8: Quick Links — Add and Delete

**User Story:** As a user, I want to add and remove quick links, so that I can keep my shortcuts up to date.

#### Acceptance Criteria

1. WHEN the user submits a Link with a non-empty label and a valid URL, THE Quick_Links SHALL append the new Link to the panel.
2. IF the user submits a Link with an empty label or an invalid URL, THEN THE Quick_Links SHALL reject the submission and display an inline validation message.
3. WHEN the user activates the delete control on a Link, THE Quick_Links SHALL remove that Link from the panel permanently.
4. WHEN a Link is added or deleted, THE Quick_Links SHALL write the updated link array to Local_Storage.

---

### Requirement 9: Cross-Browser Compatibility

**User Story:** As a user, I want the dashboard to work in any modern browser, so that I am not restricted to a specific browser.

#### Acceptance Criteria

1. THE Dashboard SHALL render and function correctly in the current stable release of Chrome, Firefox, Edge, and Safari.
2. THE Dashboard SHALL use only standard Web APIs available in all four Modern_Browsers without polyfills or transpilation.

---

### Requirement 10: Performance and Responsiveness

**User Story:** As a user, I want the dashboard to load fast and respond without lag, so that it does not interrupt my workflow.

#### Acceptance Criteria

1. THE Dashboard SHALL complete initial render within 2 seconds on a standard desktop connection.
2. WHEN the user interacts with any widget control, THE Dashboard SHALL reflect the change in the UI within 100 milliseconds.
3. THE Dashboard SHALL adapt its layout to viewport widths from 320px to 2560px without horizontal scrolling or overlapping content.

---

### Requirement 11: File Structure

**User Story:** As a developer, I want a clean, minimal file structure, so that the codebase is easy to navigate and maintain.

#### Acceptance Criteria

1. THE Dashboard SHALL be structured with exactly one HTML file at the root, one CSS file inside a `css/` directory, and one JavaScript file inside a `js/` directory.
2. THE Dashboard SHALL require no build tools, package managers, or server to run — opening the HTML file directly in a browser SHALL be sufficient.
