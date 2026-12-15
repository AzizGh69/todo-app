# todo-app (TP-4, MEAN) — Delivery Plan

## Context
The TP-4 subject (`tp_4.pdf`) asks for a full-stack MEAN app: a MongoDB database `tododb`, an Express backend `todo-services` and an Angular frontend `todo-app` to manage a todo list (CRUD in modals, template-driven and reactive forms, login with a token in localStorage, a hover directive and a deadline pipe). Seed data: `todos.json` (5 todos).

Same method as TP-3 (movie-app): scope first, requirement checklist, one branch per milestone merged with `--no-ff` into `main`, small conventional commits, tests per feature, Postman collection as proof of API testing, README in French.

**Decisions:** one repo `todo-app` (backend + frontend folders); MongoDB Community installed locally (+ Compass); users stored in a Mongo `users` collection; no deployment (local only), code pushed to GitHub at the end.

## Scope
**In:** every part of the PDF (database, backend, frontend, authentication, directive, pipe), a seed script (todos.json + one user), Postman collection, README, unit tests.
**Out:** deployment, sign-up, password hashing (the subject stores plain passwords; noted as a limitation), pagination.

## Repo layout
```
todo-app/
  PLAN.md  README.md  .gitignore  postman/todo-services.postman_collection.json
  todo-services/   package.json  server.js  .env.example
                   db/db.js  model/todo.js  model/user.js
                   controller/controller.js  seed/seed.js  seed/todos.json
  todo-app/        Angular CLI app (standalone)  src/proxy.config.json
```

## Requirements checklist (from the subject)
| # | Requirement | § |
|---|---|---|
| R1 | Mongo `tododb.todos`; todo = id (auto-increment Number), name, description, done (default false), creation_date (default now), end_date | I |
| R2 | `todo-services` via `npm init -y`; express, nodemon, cors, body-parser, mongoose, mongoose-sequence | II a-b |
| R3 | `server.js` on port 3000; `"main": "server.js"`, `"start": "nodemon server.js"` | II c |
| R4 | `db/db.js` connection, imported in `server.js` | II d |
| R5 | `model/todo.js` schema, `id` with mongoose-sequence | II e |
| R6 | `controller/controller.js`: list, get by id, update, delete (+ create) with Express routing, imported in `server.js` | II f |
| R7 | `todo-app` + components head-bar, todo-list, todo-detail, update-todo, todo-template-driven-form, todo-reactive-form; pipe `todo`; directive `todo`; services `todo`, `authorization`; interfaces `todo`, `user` | III-1 |
| R8 | Bootstrap (`@import` in `styles.css`) + Font Awesome | III-1 c-d |
| R9 | `src/proxy.config.json` (`/api` → `http://localhost:3000`) + `proxyConfig` in `angular.json` | III-2 |
| R10 | head-bar (Figure 1): "My Todo List", `btn btn-dark` buttons Todos / New / Sign in, routing | III-3 |
| R11 | TodoService: `getTodos`, `getTodoById`, `updateTodo`, `deleteTodo`, `addTodo` | III-5, 8 |
| R12 | todo-list (Figure 2): faList / faPenToSquare / faTrash; faX red or faCheck green; `deleteTodo(todo)`, `showDetail()` | III-6 |
| R13 | todo-detail modal (Figure 3), child of todo-list, receives the todo; faCheck red/green toggles done via `updateTodo` | III-7 |
| R14 | todo-template-driven-form modal "New task" (Figure 4): title, date, description, Add | III-8 |
| R15 | update-todo modal (Figure 5): same form prefilled, Update | III-9 |
| R16 | users {id, login, password, token}; reactive login form (Figure 7); token saved in localStorage; pages only reachable with a token; Sign in ↔ Sign out; logout removes the token; methods in the auth service | Part 2 |
| R17 | directive `appTodo`: `ElementRef`, `setShadow(shadow)`, `@HostListener` mouseenter / mouseleave, applied to each todo | Part 3 |
| R18 | pipe `todo`: red border when the end date is less than 2 days away, using `getTime()` | Part 4 |

## Architecture
**Backend** (`todo-services`, port 3000)
| Method | Route | Action |
|---|---|---|
| POST | `/api/login` | check login/password → `{ login, token }`, 401 otherwise (password never returned) |
| GET | `/api/todos` | list |
| GET | `/api/todos/:id` | one todo, 404 if missing |
| POST | `/api/todos` | create (id auto-incremented) |
| PUT | `/api/todos/:id` | update |
| DELETE | `/api/todos/:id` | delete |
`/api/todos*` require header `Authorization: Bearer <token>` (401 otherwise). DB URI from `.env` (`MONGO_URI`), default `mongodb://127.0.0.1:27017/tododb`.

**Frontend** (`todo-app`, port 4200, proxy to 3000)
Routes: `''` → redirect `todos` · `todos` → TodoList · `todos/new` → TodoList with the "New task" modal open · `login` → TodoReactiveForm · `**` → redirect. `todos*` protected by `authGuard`; an HTTP interceptor adds the token.
State: signals in services (`AuthorizationService.isLoggedIn`, todo list in TodoList). `provideHttpClient(withFetch(), withInterceptors(...))`.

## Milestones (branch → `--no-ff` merge into `main`)
| # | Branch | Work | Status |
|---|---|---|---|
| M0 | `main` | Repo, .gitignore, PLAN.md (scope) | ✅ done |
| M0.5 | `chore/mongodb` | Install MongoDB Community + Compass, create `tododb` / `todos`, README setup notes | ✅ done: MongoDB 9.0.9 ZIP on D:, `tododb.todos` created |
| M1 | `feat/backend-setup` | `npm init -y`, dependencies, `server.js` (cors, body-parser, port 3000), nodemon, `db/db.js` | ✅ done |
| M2 | `feat/backend-model` | Todo schema + mongoose-sequence, User schema, seed script (todos.json + user) | ✅ done |
| M3 | `feat/backend-api` | Controller routes + login + token middleware, 400/404 handling | ✅ done |
| M3.5 | `chore/api-postman` | Postman collection (login → token variable → CRUD) exported | ✅ done |
| M4 | `feat/front-setup` | `ng new todo-app`, Bootstrap, Font Awesome, proxy, generate all R7 files, interfaces | ✅ done |
| M5 | `feat/todo-service` | TodoService (5 methods) + tests | ✅ done |
| M6 | `feat/head-bar-routing` | Figure 1 + routes | ✅ done |
| M7 | `feat/todo-list` | Figure 2, delete, showDetail | ✅ done (built after M8/M9 so each commit compiles) |
| M8 | `feat/todo-detail` | Figure 3, toggle done | ✅ done |
| M9 | `feat/todo-forms` | Figure 4 add modal + Figure 5 update modal | ✅ done |
| M10 | `feat/auth` | AuthorizationService, Figure 7 reactive form, interceptor, guard, Sign in / Sign out | ✅ done |
| M11 | `feat/directive-pipe` | hover shadow directive, deadline pipe | ✅ done |
| M12 | `chore/polish` | loading/error states, README (French, requirement map, run steps), `ng build`, tag `v1.0.0`, push to GitHub | ✅ done (push to GitHub waits for OK) |

Commits: conventional (`feat(api): add GET /api/todos/:id`), small and per step.

## Subject issues to handle
- "todo_db" vs "tododb" → `tododb`.
- The `npm install` command omits `mongoose-sequence` → installed too.
- No create route in the controller, but the frontend needs `addTodo` → `POST /api/todos` added.
- HTTP verbs swapped (update with `post`, add with `put`) and "update db.json" (json-server leftover) → REST: `POST` create, `PUT` update.
- Users "in db.json" → Mongo `users` collection + `POST /api/login`.
- `app.module.ts` → current Angular is standalone: `app.routes.ts` + `provideRouter`.
- Name mismatches "heard-bar"/"head-bar", "update-todo"/"todo-update", "authorization"/"auth.service.ts" → `head-bar`, `update-todo`, `AuthorizationService`.
- "New" loads the template-driven form, which is also a child of todo-list → route `todos/new` shows the list with the modal open.
- A pipe cannot set a style by itself → the pipe returns whether the todo is due soon, the template binds the red border class.
- Seed dates (Nov–Dec 2026) are mostly past → overdue todos count as "due soon"; one future todo added to the seed to show the difference.
- `@import "node_modules/bootstrap/..."` fails with the current Angular builder → `@import "bootstrap/dist/css/bootstrap.css"`.
- `mongoose-sequence` 6.0.1 (latest) uses the `next()` hook callback removed in Mongoose 9 → Mongoose 8 pinned.
- The pipe also skips todos already done (a red border on a finished task makes no sense).
- Plain-text passwords and fixed tokens follow the subject; noted as a limitation in the README.

## Verification
- Backend: `npm run seed`, `npm start`, Postman: login 200 + token, wrong password 401, CRUD on `/api/todos` (ids increment), no token 401.
- Frontend: `ng test` passes, `ng build` with no errors; both servers running, screens compared with Figures 1–5 and 7; token in localStorage, guard redirect when logged out, Sign in ↔ Sign out, hover shadow, red border on todos due soon.
- Git: one branch per milestone merged with `--no-ff`.
