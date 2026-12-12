# TaskFlow Performance Audit

**Scope:** Targeted source review of task/project retrieval, dashboard statistics, and frontend refresh calls. No runtime profiling or benchmark was performed.

## PERF-01 — Unbounded task and project list responses

- **Category:** Database retrieval / payload size
- **Severity:** Medium
- **Confidence:** Verified in source; runtime impact is data-volume dependent
- **Files and functions:** `server/src/controllers/taskController.js`, `listTasks`; `server/src/controllers/projectController.js`, `listProjects`
- **Evidence:** Both handlers query all matching records, sort them, and return the full result without pagination or a result limit. `listTasks` also populates assignee, creator, and project fields for every matching task.
- **Impact:** Response time, memory use, and payload size grow with a user's accessible task/project count. The frontend then retains and renders the returned task set.

## PERF-02 — Dashboard reads and processes every created task in application memory

- **Category:** Database processing
- **Severity:** Medium
- **Confidence:** Verified in source; no performance measurement performed
- **File and function:** `server/src/controllers/dashboardController.js`, `getDashboard`
- **Evidence:** `Task.find({ createdBy: req.user._id })` retrieves full task documents without a limit or field projection. The controller counts total, completed, and in-progress tasks by filtering the loaded array in Node.js.
- **Impact:** Database transfer and server memory/CPU work increase with the user's created-task history.

## PERF-03 — Task mutations trigger an unnecessary project-list refresh

- **Category:** Frontend API requests
- **Severity:** Low
- **Confidence:** Verified in source
- **File and function:** `client/src/App.jsx`, `Dashboard.load`, `addTask`, `completeTask`, `removeTask`
- **Evidence:** `load` always requests `/dashboard`, `/tasks`, and `/projects`. It runs on mount and again after task create, complete, or delete. Those task actions do not change project data.
- **Impact:** Each task mutation makes an additional project-list request and transfers project data that the action did not change.

## No further confirmed findings

The inspected frontend makes one initial parallel load for dashboard, tasks, and projects. Its task search filters the already-loaded task array locally on render; without profiling or representative data, no separate performance defect is confirmed. No runtime measurements were made.

## Files inspected

`client/src/App.jsx`, `client/src/api.js`; `server/src/controllers/taskController.js`, `projectController.js`, `dashboardController.js`; `server/src/models/Task.js`, `Project.js`.
