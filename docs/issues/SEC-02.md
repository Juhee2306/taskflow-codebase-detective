# SEC-02: Enforce project membership for task and comment access

**Status:** Tested  
**Severity:** Critical

## Policy

Project owners and members may list, access, update, and delete project tasks and read/add their comments. Other authenticated users cannot access those tasks or comments. Unauthenticated requests remain rejected by `protect`.

## Root cause

`protect` authenticates requests but does not authorize project access. The task handlers queried by task ID or optional filters without verifying project ownership or membership. The models link `Project.owner`/`members` to `Task.project`, and `Comment.task` to a task.

## Implementation

Only `server/src/controllers/taskController.js` changed. Added reusable `getAccessibleProjectIds` and `findAccessibleTask` helpers using project owner/member fields. `listTasks` filters to accessible project IDs, preserves status/search filters, and returns 404 for an explicitly requested inaccessible project. `updateTask` and `deleteTask` scope their database mutations to accessible project IDs. `updateTask` also checks any requested destination project against that same accessible-project set before applying the update; reassignment within accessible projects remains possible. `addComment` and `getComments` first verify the task is accessible and return the existing `{ message: "Task not found" }` 404 shape otherwise. Routes, response schemas, models, and `createTask` were unchanged.

## Verification

Executed a local API harness against the edited server on port 5002 using three dummy accounts and disposable projects, tasks, and comments. The owner added one account as a project member for the member-access checks. Test records were cleaned up; existing records were not reset or deleted.

| Check | Result |
|---|---:|
| Owner/member task list | 200; 3 tasks each |
| Unrelated user list for inaccessible project | 404 |
| Existing project/status/search filters | 200; matching task returned |
| Owner/member task update | 200 / 200 |
| Owner/member task delete | 200 / 200 |
| Owner/member add comment | 201 / 201 |
| Owner/member read comments | 200 / 200; both comments returned |
| Unrelated user update/delete/add comment/read comments | 404 for all |
| Rejected update/delete changed no task | Passed; original task remained unchanged |
| Rejected comment persisted | No; owner still saw only the baseline comment |
| Unauthenticated list/update/delete/add/read | 401 for all |

### Reassignment check

On a disposable task in a project shared with the member, the member’s ordinary title update returned **200**. Attempting to move that task into a project owned by another dummy account returned **404**. The task retained its updated title and original project; it did not appear in the destination project’s task list.

No automated suite was run. These were safe local API checks using a Node.js `fetch` harness; no dependencies were installed.

## Out of scope

`createTask` and SEC-03 cross-project task creation authorization; SEC-01 project authorization; schema, route, or API response format changes; unrelated findings.
