# Todo Task Manager

A small full-stack to-do application: an **ASP.NET Core (.NET 10)** Web API backed by **SQLite via EF Core**, and a **React + TypeScript + MUI** frontend.

The goal is clean, readable code with a clear architecture rather than maximum features.

---

## Tech stack

| Layer     | Choice                                             |
|-----------|----------------------------------------------------|
| Backend   | ASP.NET Core 10 (controllers) + EF Core + SQLite   |
| Frontend  | React 18, TypeScript, Vite, Material UI (MUI v6)   |
| API docs  | OpenAPI (built-in) + Scalar UI                     |
| Tests     | xUnit (backend) · Vitest + Testing Library (front) |

---

## Project structure

```
todo-task-manager/
├── backend/
│   ├── TodoApi/                # Web API
│   │   ├── Controllers/        # TasksController – thin HTTP layer
│   │   ├── Services/           # TaskService – business logic (unit-tested)
│   │   ├── Data/               # TodoDbContext – EF Core
│   │   ├── Dtos/               # request/response shapes
│   │   ├── Models/             # TaskItem entity + enums
│   │   └── Program.cs          # composition root (DI, CORS, OpenAPI)
│   └── TodoApi.Tests/          # xUnit: TaskService unit tests + API tests
└── frontend/
    └── src/
        ├── api/                # typed fetch client + shared types
        ├── hooks/              # useTasks – state + CRUD (single source of truth)
        ├── components/
        │   ├── atoms/          # StatusChip, PriorityChip, EmptyState
        │   ├── molecules/      # FilterBar, TaskRow, TaskFormFields
        │   └── organisms/      # TaskList, TaskFormDialog
        └── pages/              # TasksPage – composes everything
```

The frontend follows **Atomic Design** (atoms → molecules → organisms → page): small presentational pieces compose into larger ones, and only the page and the `useTasks` hook hold state.

---

## Prerequisites

- **.NET 10 SDK** — https://dotnet.microsoft.com/download
  - No-sudo option: `curl -fsSL https://dot.net/v1/dotnet-install.sh | bash -s -- --channel 10.0`
    then `export DOTNET_ROOT="$HOME/.dotnet" && export PATH="$DOTNET_ROOT:$PATH"`.
- **Node.js 18+** and npm.

---

## Running the app

Open two terminals.

### 1. Backend (port 5174)

```bash
cd backend/TodoApi
dotnet run
```

- API base: `http://localhost:5174/api/tasks`
- Interactive API docs (Scalar): `http://localhost:5174/scalar/v1`
- OpenAPI document: `http://localhost:5174/openapi/v1.json`

The SQLite database (`todo.db`) is created automatically on first run.

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`). The API URL can be overridden with `VITE_API_URL` (see `frontend/.env`).

---

## Running tests

```bash
# Backend
cd backend && dotnet test

# Frontend
cd frontend && npm test
```

- **Backend unit** (`TaskServiceTests`): create defaults, status filtering, priority ordering, update, not-found, delete.
- **Backend API** (`TasksApiTests`): full HTTP pipeline via `WebApplicationFactory` over in-memory SQLite — create/validation (201/400), list + status filter, update, 404, delete.
- **Frontend**: `StatusChip` label rendering, `TaskFormDialog` validation/submit, and `isPastDue` date logic.

Tests are intentionally focused on the logic most worth protecting, not exhaustive coverage.

---

## API

All bodies are JSON. Enums are strings: status = `Todo | InProgress | Done`, priority = `Low | Medium | High`.

| Method   | Route                      | Purpose                              | Success |
|----------|----------------------------|--------------------------------------|---------|
| `GET`    | `/api/tasks?status=`       | List tasks (optional status filter)  | 200     |
| `POST`   | `/api/tasks`               | Create a task                        | 201     |
| `PUT`    | `/api/tasks/{id}`          | Update a task (also toggles status)  | 200/404 |
| `DELETE` | `/api/tasks/{id}`          | Delete a task                        | 204/404 |

Example create:

```bash
POST /api/tasks
{ "title": "Buy groceries", "description": "Milk, eggs", "priority": "High", "dueDate": "2026-06-20T00:00:00Z" }
```

A **Task** has: `id, title, description, status, priority, dueDate, createdAt, updatedAt`.

Results are sorted by priority (High → Low), then by due date.

---

## Design decisions & trade-offs

- **Controllers + a service layer** (over Minimal APIs). The controller stays thin and HTTP-only; `TaskService` owns the logic and is the unit-test seam. Slightly more ceremony, but the layering is obvious to a reader.
- **SQLite over EF Core In-Memory.** Both were allowed. SQLite persists across restarts and exercises a real provider/SQL, so a demo never loses data mid-walkthrough — at no extra setup cost (single file, no server).
- **`EnsureCreated()` over migrations.** One-command startup with zero tooling. The right production choice is EF Core **migrations** (versioned, additive schema changes) — see Future work.
- **Enums stored as text.** The database stays human-readable (`"Done"`, `"High"`). Priority is sorted in memory so order follows severity, not the alphabetical text value.
- **Refetch-after-mutation in `useTasks`.** After each create/update/delete the list is refetched. Simple and always consistent with the server; the trade-off is an extra request vs. optimistic updates (fine at this scale).
- **No global state library.** A single hook covers all state. Redux/Zustand would be premature (YAGNI).
- **4 endpoints only.** No `GET /{id}` — the list already gives the client everything it needs, and `PUT` covers the status toggle.
- **"Past Due" is computed client-side.** A task whose due date is before today and isn't Done is flagged with a red badge. This depends on the viewer's "today" and is purely presentational, so it needs no extra API field or endpoint.

## Assumptions

- **Single user / no auth.** One shared task list; there is no login or per-user ownership.
- Local development on `localhost`; in development the API accepts any localhost origin (CORS is restricted to configured origins in production).
- Task volume is small (personal list), so listing returns everything without pagination.
- HTTP only locally to avoid dev-certificate friction.

## Scalability notes

The current design is appropriate for a single-user MVP. To scale:

- **Database:** swap SQLite for PostgreSQL/SQL Server (EF Core makes this a provider change). Add indexes on `Status` / `DueDate`.
- **Listing:** add pagination, server-side search, and sorting once lists grow beyond a screen.
- **Statelessness:** the API is already stateless, so it can run behind a load balancer and scale horizontally.
- **Frontend data layer:** adopt React Query (or similar) for caching, request de-duplication, and optimistic updates instead of manual refetching.

## What I'd add for production

- **Authentication & authorization** (e.g. OAuth/JWT) with per-user task ownership.
- **EF Core migrations** in place of `EnsureCreated()`.
- **Structured logging, health checks, and centralized error monitoring.**
- **Pagination & filtering** on the list endpoint.
- **CI** (lint, build, test) and **containerization** (Docker) for reproducible builds.
- **More tests:** API integration tests (`WebApplicationFactory`) and a few frontend flow tests.
- **Accessibility & i18n** polish.

---

## Notes

- This project lives **locally only** — nothing is committed or pushed to GitHub, per the brief.
- It is self-contained and unrelated to any other repository on this machine.
