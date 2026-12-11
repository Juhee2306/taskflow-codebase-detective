# SEC-01: Enforce owner-only project mutations

**Status:** Tested  
**Severity:** High

## Policy

Only the project owner may update or delete a project. Non-owner members and unrelated authenticated users receive 404. Unauthenticated requests continue through the existing authentication middleware and receive 401.

## Implementation

In `server/src/controllers/projectController.js`, `updateProject` now uses `findOneAndUpdate` filtered by both project `_id` and `owner: req.user._id`. `deleteProject` uses `findOneAndDelete` with the same filter. Authorization is enforced by the database query before mutation; no routes, response formats, or schemas changed. A missing or inaccessible project follows the existing 404 response.

## Verification

Executed a local API harness against the edited server on port 5001, using the local dummy accounts and newly created disposable projects. The owner added the member to a disposable project before member checks. Disposable projects were removed by owner deletion or cleanup; no existing records were reset or deleted.

| Check | Result |
|---|---:|
| Owner update | 200 |
| Owner delete | 200 |
| Non-owner member update/delete | 404 / 404 |
| Unrelated user update/delete | 404 / 404 |
| Authenticated missing ID update/delete | 404 / 404 |
| Unauthenticated update/delete | 401 / 401 |
| Project unchanged after rejected mutations | Passed |

No automated test suite was run; these were safe local API checks. The harness was executed with `node --input-type=module -e` against the running local API.
