# TaskFlow

A project management and analytics web app built to show a modular, scalable frontend architecture. React, TypeScript and Redux Toolkit, organised with **Feature-Sliced Design (FSD)**.

Assignment 1: *Design and implementation of a modular frontend application architecture*.

![Overview](docs/screenshots/overview.png)

## What the app does

| Module | What you can do |
| --- | --- |
| Authentication and profile | Sign in, keep the session across reloads, edit name, job title and avatar colour, sign out |
| Dashboard and analytics | Summary of open, in-progress and overdue work, a 7-day chart of created and completed tasks, status breakdown, upcoming deadlines, project progress |
| Project and task management | Kanban board per project: create tasks, drag them between columns (or use the move menu), delete with confirmation, search and filter by priority |
| Data visualisation | Bar chart (Recharts), stacked status bar, per-project progress bars |
| Notifications and settings | Inbox with unread count, mark one or all as read, pop-up alerts, light and dark theme, network simulation |

| Board | Inbox | Dark theme |
| --- | --- | --- |
| ![Board](docs/screenshots/board.png) | ![Inbox](docs/screenshots/inbox.png) | ![Dark](docs/screenshots/overview-dark.png) |

## Getting started

Requirements: Node.js 20 or newer, npm 10 or newer.

```bash
git clone https://github.com/mlkad/frontend_s1.git
cd frontend_s1
npm install
npm run dev
```

Open http://localhost:5173 and sign in with the demo account (already filled in):

- email: `demo@taskflow.dev`
- password: `demo123`

The app runs against an in-browser mock REST API, so no backend is needed. Data is stored in `localStorage`; clear it to reset the demo.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run unit and integration tests (Vitest) |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | Oxlint |
| `npm run lint:fsd` | Check FSD import rules with Steiger |

### Using a real REST API

The HTTP layer is injected, so the mock can be swapped for a real server without touching features:

```bash
VITE_API_MODE=rest VITE_API_URL=http://localhost:8080/api npm run dev
```

The server must implement the endpoints listed in [`src/app/mock-server/handlers.ts`](src/app/mock-server/handlers.ts).

### Seeing loading and error states

Open **Settings → Network simulation**. Raise the response delay to see skeletons, or set failed requests to 100% to see error states and rollbacks: drag a task, and it returns to its column with a "Change was undone" alert.

## Architecture

![FSD layers](docs/architecture-layers.png)

The code follows [Feature-Sliced Design](https://feature-sliced.design). Every layer may import only from layers below it, and slices on the same layer never import each other. Each slice exposes a public API through `index.ts`; everything else inside it is private.

| Layer | Responsibility | Slices |
| --- | --- | --- |
| `app` | Composition root: store, dependency injection, cross-slice listeners, router, layout, providers, mock server | `state`, `router`, `layouts`, `bootstrap`, `mock-server`, `styles` |
| `pages` | One slice per route, composes widgets and features | `login`, `overview`, `projects`, `project-board`, `inbox`, `profile`, `settings`, `not-found` |
| `widgets` | Large self-contained UI blocks | `sidebar`, `task-board`, `dashboard-overview`, `notification-feed`, `toast-stack` |
| `features` | User actions that change state | `auth-by-email`, `logout`, `edit-profile`, `create-task`, `move-task`, `delete-task`, `filter-tasks`, `mark-notifications-read`, `toggle-theme`, `toggle-toasts`, `configure-network` |
| `entities` | Business data: types, API calls, slices, selectors, presentational UI | `session`, `project`, `task`, `notification`, `metric`, `preference` |
| `shared` | Reusable code with no business knowledge | `api`, `config`, `lib`, `ui` |

Inside a slice, code is split into **segments** by purpose: `api` (data access), `model` (state, thunks, hooks), `ui` (components), `config` (constants).

### Separation of concerns

- **Data access**: `entities/*/api` modules are the only code that knows endpoints. They receive an `HttpClient` and return typed data.
- **Business logic**: thunks and slices in `model` segments. Optimistic updates, rollbacks and validation live here, not in components.
- **UI**: presentational components in `ui` segments receive data through props (for example `TaskCard`, `ProjectProgress`, `NotificationItem`). Widgets and pages act as containers that connect them to the store through hooks.

### State management

- **Redux Toolkit** holds server data and app-wide state: one slice per entity, combined with `combineSlices`. Collections use `createEntityAdapter`; derived views use memoised `createSelector` (see `makeSelectBoard`).
- **Context API** holds the theme (`shared/lib/theme`). It is pure UI state that no business logic depends on.
- **Local component state** holds transient form state such as input values and the submit status of the login form.

### Dependency injection

`shared/api` defines the `HttpClient` interface. `app/state/services.ts` creates either the mock or the `fetch` client and passes it to every thunk through `thunk.extraArgument`. Features never import a concrete transport, and tests inject a fake client (see `src/app/state/store.test.ts`).

### Asynchronous flow and communication between modules

![Async flow](docs/architecture-flow.png)

Every request goes through the same states: `idle → loading → succeeded | failed`. The `AsyncView` component maps them to a skeleton, the content, or an error with a retry button.

Independent modules communicate without importing each other:

1. `features/logout` dispatches the `sessionCleared` event; every entity slice resets itself in response.
2. Listener middleware in `app/state/listeners.ts` reacts to feature results: completing a task adds a notification, marks analytics as stale and refreshes project counters. The task board never knows the dashboard or the inbox exist.
3. When one entity needs another entity's types, it uses FSD's `@x` cross-import notation (`entities/task/@x/metric.ts`).

## Project structure

```text
src/
├── app/                    composition root
│   ├── bootstrap/          providers, session restore on start
│   ├── layouts/            AppShell (sidebar + content, mobile drawer)
│   ├── mock-server/        fake REST backend with seed data
│   ├── router/             lazy-loaded routes, RequireAuth guard
│   ├── state/              store, DI services, listeners, root reducer
│   └── styles/             design tokens (light/dark), base styles
├── pages/                  login, overview, projects, project-board, inbox, profile, settings, not-found
├── widgets/                sidebar, task-board, dashboard-overview, notification-feed, toast-stack
├── features/
│   ├── move-task/
│   │   ├── model/          moveTask thunk (optimistic + rollback), useTaskDnd
│   │   ├── ui/             MoveTaskMenu
│   │   └── index.ts        public API
│   └── …                   auth-by-email, create-task, delete-task, filter-tasks, …
├── entities/
│   ├── task/
│   │   ├── @x/             cross-import API for the metric entity
│   │   ├── api/            taskApi
│   │   ├── config/         statuses and labels
│   │   ├── model/          taskSlice, selectors, useProjectTasks
│   │   ├── ui/             TaskCard, PriorityMark
│   │   └── index.ts
│   └── …                   session, project, notification, metric, preference
├── shared/
│   ├── api/                HttpClient interface, fetch client, mock client, network simulation
│   ├── config/             environment variables
│   ├── lib/                format, hooks, storage, store helpers, theme context
│   └── ui/                 Button, Panel, Field, Modal, Switch, Segmented, AsyncView, …
└── main.tsx
```

## Design system

The UI is built from tokens in `src/app/styles/tokens.css`: a cool stone background, a cobalt accent for actions, and three status colours (slate, amber, green) used consistently for *To do*, *In progress* and *Done*. One typeface (Onest) with tabular figures for numbers. Radius depends on the element's role: 6px for controls, 10px for panels, pills for counters. The interface works with the keyboard (visible focus, skip link, a move menu as an alternative to drag-and-drop), respects `prefers-reduced-motion` and adapts down to phone width.

## Testing

```bash
npm test
```

15 tests cover the board selectors, the optimistic move with rollback, communication between slices through listeners, the session reset on logout, a custom hook with fake timers, date formatting and the mock API.

## Tech stack

React 19, TypeScript, Redux Toolkit, React Redux, React Router, Recharts, Lucide icons, Vite, Vitest, Testing Library, Oxlint, Steiger.

## Documentation

- Technical report: [Markdown](docs/REPORT.md) or [PDF, 7 pages](docs/TaskFlow_Report.pdf). Architecture decisions, scalability analysis, comparison with alternatives
- [docs/architecture-layers.png](docs/architecture-layers.png), [docs/architecture-flow.png](docs/architecture-flow.png): diagrams
