# TaskFlow Missing-Feature Audit

**Scope:** README-required functionality only. Findings below reuse the prior functional audit and verify the frontend gaps against current source. Backend support is distinguished from UI availability. No runtime test was performed.

| ID | README requirement | Classification | Evidence | Impact |
|---|---|---|---|---|
| MF-01 (BUG-01) | “Register and log in” | Registration is missing from the frontend; backend registration exists. | `client/src/App.jsx` renders a login-only `Login` form and has no register action. `server/src/routes/authRoutes.js` maps `POST /register` to `authController.register`. | Users cannot register through the application UI. |
| MF-02 (BUG-03) | “Create and list projects” | Project listing is implemented; project creation UI is missing. Backend create endpoint exists. | `client/src/App.jsx`, `Dashboard`, renders project rows but has no create-project form/action or request to `POST /projects`. `server/src/routes/projectRoutes.js` and `projectController.createProject` provide the endpoint. | Users can view listed projects but cannot create one through the UI. |
| MF-03 (BUG-04) | “Create, list, update and delete tasks” | Task editing is incomplete in the UI. Create/list/delete are present; update is limited to marking a task done. | `client/src/App.jsx`, `Dashboard.completeTask`, sends only `{ status: "done" }`; task cards have no general edit controls. `server/src/controllers/taskController.js`, `updateTask`, accepts task updates. | Users cannot edit task fields or choose a different status through the UI. |
| MF-04 (BUG-04) | “Assign tasks to users” | Assignment UI is missing; backend accepts an assignee. | `client/src/App.jsx`, `Dashboard.addTask`, sends `{ title, project }`; the form has no assignee control. `server/src/controllers/taskController.js`, `createTask`, accepts `assignee`; `Task.js` defines the user reference. | Users cannot assign tasks to teammates through the UI. |
| MF-05 (BUG-05) | “Add comments to tasks” | Comment submission UI is missing; backend endpoint exists. | `client/src/App.jsx` has no comment form or comment request. `server/src/routes/taskRoutes.js` exposes `POST /:id/comments`, handled by `taskController.addComment`. | Users cannot add comments through the UI. |

## Unverified items

None of the five listed gaps is uncertain at the source level. This audit did not exercise the application at runtime.

## Files inspected

`README.md`; `client/src/App.jsx`, `client/src/api.js`; `server/src/routes/authRoutes.js`, `projectRoutes.js`, `taskRoutes.js`; `server/src/controllers/authController.js`, `projectController.js`, `taskController.js`; `server/src/models/Task.js`.
