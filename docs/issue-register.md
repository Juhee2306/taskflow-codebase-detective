# TaskFlow Issue Register

Duplicate functional and missing-feature IDs are grouped in the same row. Status reflects the latest documented implementation and verification state.

| ID | Description | Severity | Final status |
|---|---|---:|---|
| BUG-01 / MF-01 | Registration UI missing | Medium | Implemented and committed (`537a350`); build passed; core browser flow manually verified. |
| BUG-02 | Prior functional-audit ID; supporting details are absent from the inspected reports and Git history. | Unknown | Not independently classified from the permitted sources. |
| BUG-03 / MF-02 | Project creation UI missing | Medium | Implemented and committed (`d385a18`); build passed; core browser flow manually verified. |
| BUG-04 / MF-03 | General task editing UI incomplete | Medium | Editing fields implemented and committed (`fcf58c1`); API exercised; core browser flow manually verified. |
| MF-04 | Task assignment UI | Medium | Blocked: no existing user-list endpoint for the selector. |
| BUG-05 / MF-05 | Comment submission UI missing | Medium | Submission/display implemented and committed (`fcf58c1`); comment API exercised; core browser flow manually verified. |
| BUG-06 | Prior functional-audit ID; supporting details are absent from the inspected reports and Git history. | Unknown | Not independently classified from the permitted sources. |
| SEC-01 | Project update/delete lacked owner authorization | High | Implemented, API-tested, and committed (`70dda04`). |
| SEC-02 | Task and comment access lacked project membership checks | Critical | Implemented, API-tested, and committed (`396ce2f`); destination-project reassignment check also API-tested. |
| SEC-03 | Task creation lacked project membership authorization | High | Implemented, API-tested, and committed (`36fe8a2`). |
| PERF-01 | Unbounded task/project list responses | Medium | Identified; not benchmarked. |
| PERF-02 | Dashboard loads and counts all created tasks in application memory | Medium | Identified; not benchmarked. |
| PERF-03 | Task mutations unnecessarily refetch projects | Low | Identified; not benchmarked. |

**Test summary:** Automated test suite not run. Core browser workflows manually verified. API checks and frontend build results are summarized in `docs/ai-interaction-log.md` and the corresponding issue reports.
