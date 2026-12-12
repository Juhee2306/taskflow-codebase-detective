# TaskFlow Issue Register and Rectification Record

Functional and missing-feature IDs that describe the same gap are grouped, not duplicated. Evidence is drawn from the audit records, current implementation, and Git history. “API-tested” describes focused local requests, not an automated suite.

## Functional and missing-feature findings

### BUG-01 / MF-01 — Registration UI

- **Severity:** Medium
- **Original behavior/problem:** README requires registration, but the original auth card exposed login only.
- **Reproduction/evidence:** Initial source review found `Login` in `client/src/App.jsx` submitted only to `/auth/login`; backend registration already existed at `/auth/register`.
- **Root cause / why:** The UI had no registration mode despite an existing endpoint.
- **Affected files/functions:** `client/src/App.jsx`, `Login`; `server/src/routes/authRoutes.js`, `authController.register` (existing endpoint).
- **Rectification:** Added a login/register mode switch, name/email/password fields, registration request, validation/API errors, and success feedback that returns the user to sign-in.
- **Technical detail:** Registration sends `{ name, email, password }`; login token storage and flow remain intact.
- **Verification:** Frontend build passed (Vite transformed 89 modules). Core browser workflow was manually verified; no per-flow test log was retained.
- **Commit:** `537a350` (`feat: add user registration UI`).
- **Final status:** Implemented, build-verified, committed; manual browser verification reported.

### BUG-02 — Email casing at login

- **Severity:** Low
- **Original behavior/problem:** Login may fail when an existing account’s email is entered with different letter casing.
- **Reproduction/evidence:** `authController.login` looks up the supplied email unchanged; `User` schema lowercases stored email. A lowercase registration followed by uppercase login is the source-derived reproduction scenario; no runtime reproduction is recorded.
- **Root cause / why:** The lookup does not normalize the input to the same case used for storage.
- **Affected files/functions:** `server/src/controllers/authController.js`, `login`; `server/src/models/User.js`, `email` schema field.
- **Rectification:** None recorded.
- **Technical detail:** README requires login but does not specify case-insensitive input behavior; the finding remains a suspected usability defect.
- **Verification:** Not runtime-tested.
- **Commit:** None.
- **Final status:** Suspected and unresolved; do not treat as a confirmed defect.

### BUG-03 / MF-02 — Project creation UI

- **Severity:** Medium
- **Original behavior/problem:** README requires creating and listing projects; the initial dashboard only listed projects.
- **Reproduction/evidence:** Initial `Dashboard` showed project rows but no creation form/action. The API already exposed `POST /projects`.
- **Root cause / why:** Project creation UI was absent although the backend controller supported it.
- **Affected files/functions:** `client/src/App.jsx`, `Dashboard`; existing `projectController.createProject` and project route.
- **Rectification:** Added a name/description form that posts to `/projects`, refreshes dashboard data, and displays API errors/success.
- **Technical detail:** Request shape is `{ name, description }`; existing project list refresh is reused.
- **Verification:** Frontend build passed (89 modules transformed). Core browser workflow manually verified; no per-flow test log retained.
- **Commit:** `d385a18` (`feat: add project creation UI`).
- **Final status:** Implemented, build-verified, committed; manual browser verification reported.

### BUG-04 / MF-03 — General task editing UI

- **Severity:** Medium
- **Original behavior/problem:** The initial task UI could mark a task done or delete it, but did not provide general editing.
- **Reproduction/evidence:** Initial `Dashboard.completeTask` sent only `{ status: "done" }`; `updateTask` existed in the API.
- **Root cause / why:** The frontend exposed only a fixed status update instead of an edit form.
- **Affected files/functions:** `client/src/App.jsx`, `Dashboard.editTask`/`saveTaskEdit` (current) and initial `completeTask`; `taskController.updateTask` (existing API).
- **Rectification:** Added an edit action/form for title, description, status, priority, and due date; save uses the existing task update API and reloads dashboard data.
- **Technical detail:** Status choices match `todo`, `in-progress`, and `done`; priority choices match `low`, `medium`, and `high`.
- **Verification:** `PUT /tasks/:id` API compatibility was exercised with disposable data and returned 200 with updated fields. Frontend build passed (89 modules transformed). Core browser workflows manually verified; no per-flow log retained.
- **Commit:** `fcf58c1` (`feat: add task editing and comments UI`); `975d57a` fixes a subsequent React rendering error.
- **Final status:** Editing implemented, API/build-verified, and committed. Assignment is tracked separately as MF-04.

### MF-04 — Task assignment UI

- **Severity:** Medium
- **Original behavior/problem:** README requires assigning tasks to users. The initial task form had no assignee selector.
- **Reproduction/evidence:** The current `client/src/App.jsx` task-create form submits `{ title, project }`; the edit form submits title/description/status/priority/dueDate and no assignee. Current mounted routes contain no user-list endpoint. The Task schema and `createTask` accept an assignee ObjectId, but that does not supply selectable users.
- **Root cause / why:** A user-list source and selector are absent from the current checkout.
- **Affected files/functions:** `client/src/App.jsx`, `Dashboard.addTask` and `saveTaskEdit`; `server/src/routes/` (no user-list route); `server/src/models/Task.js`, `assignee` field.
- **Rectification:** No assignment UI implementation is present in the inspected current source. No backend/API change is in scope for this register.
- **Technical detail:** The current issue prompt states this feature has since been implemented, but current committed source and history do not substantiate that claim. No user-list route or assignee control was found, so it cannot be documented as working.
- **Verification:** No assignment UI test recorded. API-level assignee selection was not tested as a complete user workflow.
- **Commit:** None found for assignment UI; task-edit commit `fcf58c1` does not add an assignee control.
- **Final status:** Discrepancy/unverified in current checkout; do not mark implemented until the feature is present and verifiable.

### BUG-05 / MF-05 — Comment UI

- **Severity:** Medium
- **Original behavior/problem:** README requires adding comments to tasks; the initial dashboard had no comment controls.
- **Reproduction/evidence:** Initial `App.jsx` contained no comment form or comment requests; API routes already exposed comment GET/POST.
- **Root cause / why:** Backend comment handlers were not connected to the dashboard.
- **Affected files/functions:** `client/src/App.jsx`, current `Dashboard.toggleComments`/`addComment`; existing `taskController.getComments`/`addComment`.
- **Rectification:** Added per-task comment display, submission form, error feedback, and refresh after submission.
- **Technical detail:** Uses `GET /tasks/:id/comments` and `POST /tasks/:id/comments` with `{ body }`.
- **Verification:** Local API check: add returned 201; retrieval returned 200 with one disposable comment. Frontend build passed (89 modules transformed). Core browser workflows manually verified; no per-flow log retained.
- **Commit:** `fcf58c1` (`feat: add task editing and comments UI`); rendering correction `975d57a`.
- **Final status:** Implemented, API/build-verified, and committed; manual browser verification reported.

### BUG-06 — Dashboard loading indicator

- **Severity:** Low
- **Original behavior/problem:** The dashboard has no explicit loading indicator while its initial data requests are pending.
- **Reproduction/evidence:** `Dashboard` begins with null/empty data and calls `load` on mount; no loading state is rendered. A delayed-response runtime reproduction is not recorded.
- **Root cause / why:** No loading state was implemented. The README does not require one.
- **Affected files/functions:** `client/src/App.jsx`, `Dashboard.load` and initial state/render.
- **Rectification:** None; the prior requirements review did not establish this as a defect.
- **Technical detail:** Empty/default values can appear during initial requests, but no user-facing requirement or measured impact establishes a bug.
- **Verification:** Source inspection only; no runtime test.
- **Commit:** None.
- **Final status:** Not a confirmed issue; no change made.

## Security findings

### SEC-01 — Project owner authorization

- **Severity:** High
- **Original behavior/problem:** Any authenticated user who knew a project ID could update or delete that project.
- **Reproduction/evidence:** Disposable local project owned by User A: User B's `PUT /projects/:id` returned 200 and changed its name; B's `DELETE /projects/:id` returned 200 and deleted a second disposable project.
- **Root cause / why:** `updateProject` and `deleteProject` originally selected by ID only; `protect` authenticated the caller but did not check project ownership.
- **Affected files/functions:** `server/src/controllers/projectController.js`, `updateProject`, `deleteProject`; routes remain protected by `projectRoutes`.
- **Rectification:** Both database operations now filter by `{ _id, owner: req.user._id }`; inaccessible/missing projects use the existing 404 response.
- **Technical detail:** The owner predicate is part of the mutation query, so authorization occurs before the write/delete. Project schema and response format are unchanged.
- **Verification:** Owner update/delete 200; non-owner member and unrelated user update/delete 404; missing ID 404; unauthenticated 401. Rejected mutation left the project unchanged.
- **Commit:** `70dda04` (`fix(SEC-01): enforce project owner authorization`).
- **Final status:** Implemented, API-tested, committed.

### SEC-02 — Project membership authorization for tasks/comments

- **Severity:** Critical
- **Original behavior/problem:** An unrelated authenticated user could list another project's tasks, update/delete its tasks, and add/read its comments.
- **Reproduction/evidence:** Disposable API reproduction: task list 200 included User A's task; update 200 changed its title; delete 200 removed a second task; comment POST 201 and GET 200 exposed comments.
- **Root cause / why:** `protect` authenticated requests, but task handlers queried by supplied IDs/filters without verifying access to the task's project.
- **Affected files/functions:** `server/src/controllers/taskController.js`, `listTasks`, `updateTask`, `deleteTask`, `addComment`, `getComments`; relationships in Project/Task/Comment models.
- **Rectification:** Added accessible-project lookup using owner/member fields; task list is scoped; update/delete queries require an accessible project; comment handlers first verify the task belongs to an accessible project and return task-not-found 404 otherwise.
- **Technical detail:** Existing project/status/search filters and response formats are preserved. Explicit inaccessible project list requests return 404. `updateTask` also rejects a destination project outside the caller's accessible set, while allowing reassignment to an accessible project.
- **Verification:** Owners/members listed tasks (200), updated/deleted (200), and added/read comments (201/200). Unrelated user received 404 for list/task/comment operations; unauthenticated requests returned 401. Filters passed; denied updates/deletes/comments did not change data. Destination reassignment to inaccessible project returned 404 and left task in source project.
- **Commit:** `396ce2f` (`fix(SEC-02): enforce project membership on tasks`).
- **Final status:** Implemented, API-tested, committed.

### SEC-03 — Project membership authorization for task creation

- **Severity:** High
- **Original behavior/problem:** User B, neither owner nor member, could create a task in User A's project.
- **Reproduction/evidence:** Before the fix, B's `POST /api/tasks` using A's disposable project ID returned 201; A's task list confirmed persistence. Owner and member creation also returned 201.
- **Root cause / why:** `createTask` checked only title/project presence, then created the task without checking project access.
- **Affected files/functions:** `server/src/controllers/taskController.js`, `createTask`; Project owner/members fields.
- **Rectification:** After required-field validation and before task creation, query the project by ID and requester ownership/membership; return 404 `{ message: "Project not found" }` when absent/inaccessible.
- **Technical detail:** The successful task response and schemas are unchanged; route `protect` continues to reject unauthenticated requests.
- **Verification:** Owner/member creation 201; unrelated user 404; unauthenticated 401; nonexistent project 404. Persisted list contained only the two accepted tasks.
- **Commit:** `36fe8a2` (`fix(SEC-03): restrict task creation to project members`).
- **Final status:** Implemented, API-tested, committed.

## Performance findings

### PERF-01 — Unbounded task/project lists

- **Severity:** Medium
- **Original behavior/problem:** List endpoints return all matching records.
- **Evidence/reproduction:** `taskController.listTasks` and `projectController.listProjects` query/sort full result sets without pagination or limit; task list also populates assignee, creator, and project. Confirmed by source inspection; no large-data runtime test.
- **Root cause / why:** No pagination or server-side result cap is implemented.
- **Affected files/functions:** `server/src/controllers/taskController.js`, `listTasks`; `server/src/controllers/projectController.js`, `listProjects`.
- **Rectification/technical detail:** None. Pagination was not implemented; response size and processing grow with result count. No measured latency is available.
- **Verification:** Source-based finding only; not benchmarked.
- **Commit:** Audit report `b7fedda`; no performance fix commit.
- **Final status:** Identified, impact unmeasured.

### PERF-02 — Dashboard processes all created tasks in Node.js

- **Severity:** Medium
- **Original behavior/problem:** Statistics retrieval loads each task document created by the current user and counts statuses in application memory.
- **Evidence/reproduction:** `dashboardController.getDashboard` calls `Task.find({ createdBy })`, then uses array length/filter operations. Source-based; no benchmark.
- **Root cause / why:** The endpoint materializes task documents rather than computing counts in the database.
- **Affected files/functions:** `server/src/controllers/dashboardController.js`, `getDashboard`.
- **Rectification/technical detail:** None. Runtime cost may increase with the user's created-task history; no measured impact or improvement claim.
- **Verification:** Not benchmarked.
- **Commit:** Audit report `b7fedda`; no performance fix commit.
- **Final status:** Identified, impact unmeasured.

### PERF-03 — Redundant project fetch after task mutations

- **Severity:** Low
- **Original behavior/problem:** Task create/complete/delete refreshes the project list although those actions do not modify projects.
- **Evidence/reproduction:** `Dashboard.load` requests dashboard, tasks, and projects. It is called on mount and after task operations. Source-based; no request profiling.
- **Root cause / why:** One shared refresh function reloads all dashboard data for every mutation.
- **Affected files/functions:** `client/src/App.jsx`, `Dashboard.load`, `addTask`, `completeTask`, `removeTask`.
- **Rectification/technical detail:** None. Each task mutation issues an extra project-list request; no measured impact.
- **Verification:** Not profiled or benchmarked.
- **Commit:** Audit report `b7fedda`; no performance fix commit.
- **Final status:** Identified, impact unmeasured.

## Test and history summary

- Focused API checks are recorded per SEC issue above. Core browser workflows were manually verified, but individual browser steps/results were not retained.
- Frontend production builds passed after registration, project creation, and task editing/comments (89 modules transformed each); commits are listed above. `975d57a` records a later React rendering correction.
- The automated test suite was not run. Performance benchmarks/runtime profiles were not run.
- Audit documents and this register contain no measured performance results. `b7fedda` records the missing-feature/performance audit documentation.
