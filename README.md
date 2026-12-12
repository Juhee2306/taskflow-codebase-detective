# TaskFlow

TaskFlow is a local-training project and task management application built with the MERN stack. It is intended for codebase investigation and debugging practice. The repository began with deliberately incomplete and vulnerable behavior; the current implementation includes authentication, project/task workflows, project-scoped authorization, and comments.

> **Training safety:** Use only a disposable local MongoDB database and dummy data. Do not deploy this application publicly, use production data, or reuse the seeded credentials.

## Features and current limits

- Register and log in; public registration creates a member account.
- View dashboard task counts, task list/search, and projects.
- Create/list projects in the dashboard; project owners can also update/delete through the API.
- Create/list/edit/complete/delete tasks in the dashboard. Task data supports title, description, status, priority, due date, project, and optional assignee.
- Read and add task comments in the dashboard.
- **Assignment limitation:** The task schema and API accept an assignee user ID, but the current dashboard has no assignee selector and the API has no user-list endpoint to populate one. A full assignment workflow from the UI is not verified in this checkout.

## Technology and architecture

| Layer | Stack | Responsibility |
|---|---|---|
| Browser | React 18, React Router 6, Vite, Axios | Auth forms, dashboard state, project/task forms, comments, and rendering. |
| API | Node.js ES modules, Express 4 | JSON endpoints, middleware, authorization, and responses. |
| Database | MongoDB, Mongoose 8 | User, project, task, and comment documents and references. |

`client/src/main.jsx` mounts React and `BrowserRouter`; `client/src/App.jsx` contains the auth card and dashboard workflows. `client/src/api.js` configures Axios for `http://localhost:5000/api` and sends `taskflow_token` from local storage as a bearer token. `server/src/server.js` loads environment configuration, configures JSON/CORS middleware, mounts routes, connects to MongoDB, and starts Express after the connection succeeds.

### Repository map

```text
client/src/App.jsx             Auth and dashboard UI
client/src/api.js              Axios client and bearer interceptor
client/src/main.jsx            React entry point/router
client/src/styles.css          UI styling
server/src/server.js           Express and MongoDB startup
server/src/routes/              HTTP route declarations
server/src/controllers/         Request handling and data operations
server/src/middleware/auth.js   JWT authentication/admin helper
server/src/models/              Mongoose schemas
server/src/seed.js              Training-data seeder (destructive)
docs/                           Audits, issue records, handoff docs
```

## Models and data flow

All schemas use `createdAt` and `updatedAt` timestamps. References use MongoDB ObjectIds.

| Model | Fields and relationships |
|---|---|
| `User` | `name` (required, trimmed), `email` (required, unique, lowercased), `password` (required), `role` (`admin`/`member`, default `member`). Registration hashes the password. |
| `Project` | `name` (required, trimmed), `description` (default empty), `owner` (required User ref), `members` (User refs). Creation sets the requester as owner and initial member. |
| `Task` | `title` (required, trimmed), `description` (default empty), `status` (`todo`/`in-progress`/`done`, default `todo`), `priority` (`low`/`medium`/`high`, default `medium`), required `project` Project ref, optional `assignee` User ref, required `createdBy` User ref, optional `dueDate` Date. |
| `Comment` | Required `task` Task ref, `author` User ref, and trimmed `body`. Deleting a task also deletes its comments. |

Relationships: users own and join projects; tasks belong to projects and record creator/optional assignee; comments belong to tasks and record an author. Dashboard metrics count tasks created by the current user, rather than all tasks in their projects. Task list responses selectively populate assignee/creator name and email, project name; comment lists populate author name.

## Authentication and authorization

`POST /api/auth/register` and `POST /api/auth/login` are public. Registration requires name, email, and password, hashes the password with bcrypt, creates a default-member account, and returns a JWT and safe user object. Login compares the password hash and returns the same response shape. The JWT contains user ID/role and expires after seven days. The client stores it in local storage; `protect` verifies it, fetches the user, and attaches `req.user`.

- Missing/invalid authentication returns 401. `adminOnly` exists but is not applied to current routes.
- Project listing is limited to owners/members; only owners can update/delete. Inaccessible and nonexistent projects return 404.
- Task listing and task/comment operations are limited to project owners/members. Task creation checks access to its requested project. Task reassignment is allowed only to another project accessible to the user. Inaccessible project/task requests return 404.
- No user-list route is mounted, so the current UI cannot present all valid assignees.

The server's CORS middleware currently reflects request origins while allowing credentials. `CLIENT_URL` is present in the example environment file but is not used to restrict origins in the current server code.

## API reference

All paths below are prefixed by `/api`. Protected endpoints require `Authorization: Bearer <token>`.

| Method/path | Auth | Request/query | Success | Relevant errors |
|---|---|---|---|---|
| `GET /health` | No | — | 200 `{ "status": "ok" }` | — |
| `POST /auth/register` | No | `{ "name", "email", "password" }` | 201 `{ "token", "user": { "id", "name", "email", "role" } }` | 400 missing fields; 409 duplicate email; 500 registration error. |
| `POST /auth/login` | No | `{ "email", "password" }` | 200 same token/user shape | 401 invalid credentials; 500 login error. |
| `GET /projects` | Yes | — | 200 project array; owner populated with name/email | 401. |
| `POST /projects` | Yes | `{ "name", "description?" }` | 201 created project document | 400 missing/blank name; 401. |
| `PUT /projects/:id` | Owner | Project fields such as `{ "name", "description", "members" }` | 200 updated project document | 404 `{ "message": "Project not found" }`; 401. |
| `DELETE /projects/:id` | Owner | — | 200 `{ "message": "Project deleted" }` | 404 project not found/inaccessible; 401. |
| `GET /tasks` | Yes | Optional `project`, `status`, `search` | 200 tasks newest first; assignee/creator name+email and project name populated | 404 for explicit inaccessible project; 401. |
| `POST /tasks` | Yes, target project owner/member | `{ "title", "project", "description?", "assignee?", "priority?", "dueDate?" }` | 201 created task document | 400 missing title/project; 404 `{ "message": "Project not found" }`; 401. |
| `PUT /tasks/:id` | Yes, task project owner/member | Partial task fields: `title`, `description`, `status`, `priority`, `project`, `assignee`, `dueDate` | 200 updated task document | 404 `{ "message": "Task not found" }` for inaccessible task/destination; 401. |
| `DELETE /tasks/:id` | Yes, task project owner/member | — | 200 `{ "message": "Task deleted" }`; cascades task comments | 404 task not found/inaccessible; 401. |
| `GET /tasks/:id/comments` | Yes, task project owner/member | — | 200 comments oldest first; author name populated | 404 `{ "message": "Task not found" }`; 401. |
| `POST /tasks/:id/comments` | Yes, task project owner/member | `{ "body" }` | 201 created comment document | 400 empty comment; 404 task not found/inaccessible; 401. |
| `GET /dashboard` | Yes | — | 200 `{ "total", "completed", "inProgress", "pending", "completionRate" }` for tasks created by requester | 401. |

Project deletion removes the project document only; unlike task deletion, it does not cascade to tasks that reference that project.

Task search uses a case-insensitive title regex. List endpoints have no pagination. API responses are Mongoose documents/arrays as described; authorization errors use the existing JSON `message` shape.

## Browser workflows

Registration switches the auth card to name/email/password inputs and posts to `/auth/register`; success returns to sign-in with confirmation. Login stores the returned token and opens the dashboard. The dashboard loads stats/tasks/projects concurrently. Project creation posts name/description and reloads dashboard data. Task creation requires title/project; task cards support edit, complete, delete, and comments. Editing submits title, description, status, priority, and due date through `PUT /tasks/:id`. Comments load with GET and are submitted with POST, then reloaded for display. The assignee field exists in the API/model, but the current committed UI does not expose assignment controls.

## Local setup

Requirements: Node.js 18+, npm, and local/disposable MongoDB.

1. Copy `server/.env.example` to `server/.env`. Names are `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`; current code reads the first three. `CLIENT_URL` is present in the example but is not referenced by server code. Use a strong local-only JWT secret; do not commit secrets.
2. Backend:

   ```bash
   cd server
   npm install
   npm run dev
   ```

   Default port is 5000. The API listens only after the MongoDB connection succeeds.
3. Optional seed, only for a disposable database:

   ```bash
   npm run seed
   ```

   **Destructive:** the seed script deletes existing users, projects, tasks, and comments in the configured database before inserting sample data. Never run it against data you need.
4. In another terminal, run the client:

   ```bash
   cd client
   npm install
   npm run dev
   ```

   Vite normally serves port 5173. The client API base URL is fixed to `http://localhost:5000/api`.

Seed accounts for local training only: `admin@taskflow.local` / `Admin123!`; `member@taskflow.local` / `Member123!`; `member2@taskflow.local` / `Member123!`.

### Scripts

| Directory | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` / `npm start` | Run API with nodemon / Node. |
| `server` | `npm run seed` | Replace database contents with training records. |
| `server` | `npm test` | Node test runner (`node --test`). |
| `client` | `npm run dev` | Vite development server. |
| `client` | `npm run build` | Production build. |
| `client` | `npm run preview` | Preview production build. |

## Verification and known limits

- SEC-01/02/03 received focused API checks with dummy accounts and disposable records; details/status codes are in `docs/issues/SEC-01.md` through `SEC-03.md`. Fix commits: `70dda04`, `396ce2f`, `36fe8a2`.
- Frontend builds passed after registration (`537a350`), project creation (`d385a18`), and task editing/comments (`fcf58c1`), each transforming 89 modules. `975d57a` fixed a subsequent React rendering error.
- Task update/comment API compatibility was exercised with disposable data. Core browser workflows were manually verified, but no per-flow test log was retained.
- The automated test suite was not run. No performance benchmarks or runtime profiles were performed.
- Source-based performance concerns: unbounded task/project list responses; dashboard retrieval/counting of all user-created tasks in Node.js; redundant project-list request after task-only mutations. No measured impact or improvement is claimed. Details: `docs/performance-audit-report.md`.

## Debugging workflow

Map the architecture, establish a local baseline, record evidence and reproduction steps, explain root causes before implementation, fix one verified issue at a time, and run focused regression checks. Audit and issue records are under `docs/`.
