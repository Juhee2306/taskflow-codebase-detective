# SEC-03: Require project access to create tasks

**Status:** Tested  
**Severity:** High

## Reproduction evidence

User A created a disposable project. User B, who was neither owner nor member, posted a task using that project ID. `POST /api/tasks` returned **201** with a task ID, and User A’s project task list confirmed the task was created. After User A added B as a member, both A and B successfully created tasks (**201**). Test records were cleaned up; no existing records were deleted.

## Root cause and scope

`server/src/controllers/taskController.js`, `createTask`, validates only that `title` and `project` are present, then creates the task without checking access to the referenced project. `server/src/models/Project.js` stores project `owner` and `members`; `server/src/models/Task.js` references the project. `server/src/routes/taskRoutes.js` applies `protect`, which authenticates requests but does not check project membership.

## Implementation

In `createTask`, after the existing required-field validation and before task creation, the requested project is queried by ID and by owner/member access for `req.user._id`. Missing or inaccessible projects return 404 with `{ message: "Project not found" }`. Successful response format, routes, schemas, and other handlers are unchanged.

## Possible side effects

Authenticated users who previously created tasks in projects they could not access will receive 404 instead. Owners and members retain task creation access.

## Acceptance criteria

- Owner can create tasks in their project.
- Member can create tasks in their project.
- Unrelated authenticated user receives 404.
- Unauthenticated user receives 401 through existing `protect` middleware.
- No task is created after a rejected request.
- Tests use disposable projects and tasks; no existing data is reset or deleted.

## Verification

Ran a focused local API harness against the edited server on port 5005 using dummy accounts and a disposable project. Only tasks and the project created for this check were cleaned up; user records were not modified.

| Check | Result |
|---|---:|
| Owner creates task | 201 |
| Member creates task | 201 |
| Unrelated authenticated user creates task | 404, `Project not found` |
| Unauthenticated create request | 401, `Authentication required` |
| Nonexistent project | 404, `Project not found` |
| Persisted tasks after rejected requests | 2; only owner/member tasks |

The API checks passed. No automated suite was run and no dependencies were installed.

## Out of scope

Changes to task listing, updates, deletion, comments, project authorization, schemas, routes, API response formats, or other security findings.
