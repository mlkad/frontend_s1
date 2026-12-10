# TaskFlow: Design and Implementation of a Modular Frontend Architecture

**Assignment 1, Modern SPA Architecture**
Author: Malika Dusmagambetova, group CSE-2605
Repository: https://github.com/mlkad/frontend_s1

## 1. Introduction

TaskFlow is a single-page application for managing projects and tasks and following team progress. The goal of the work was not only to build the screens, but to choose and justify an architecture that lets several people develop functional modules at the same time with as few dependencies between them as possible.

The application is written in React 19 and TypeScript. State is managed with Redux Toolkit, and the code is organised with Feature-Sliced Design (FSD). A mock REST API runs inside the browser, so the project works without a backend, but it can be switched to a real server with one environment variable.

## 2. Requirements analysis

### 2.1 Functional requirements

| Module | Requirements |
| --- | --- |
| Authentication and profile | Sign in with email and password; keep the session after reload; protect private routes; edit name, job title and avatar colour; sign out |
| Dashboard and analytics | Show open, in-progress and overdue tasks; tasks created and completed over 7 days; distribution by status; nearest deadlines; progress of each project |
| Project and task management | List projects; show a Kanban board per project; create, move and delete tasks; search and filter by priority |
| Data visualisation | Bar chart, stacked status bar, progress bars |
| Notifications and settings | Inbox with unread counter; mark as read; pop-up alerts for important events; light and dark theme; persisted preferences |

### 2.2 Non-functional requirements

1. **Modularity.** A module can be added, changed or removed without editing other modules.
2. **Predictable state.** Every change to shared data goes through one explicit path and can be traced.
3. **Resilience.** Slow or failing requests must not break the interface; the user always sees what is happening.
4. **Testability.** Business logic can be tested without a browser and without a server.
5. **Replaceable data source.** The mock API can be replaced by a real REST API without changing features.
6. **Usability and accessibility.** Clear visual hierarchy, keyboard support, dark theme, responsive layout.

These requirements drove the architecture: requirement 1 led to FSD, 2 to Redux Toolkit, 3 to a single asynchronous state machine with optimistic updates, and 4 and 5 to dependency injection of the HTTP client.

## 3. Architectural design

### 3.1 Feature-Sliced Design

FSD splits the code along two axes. **Layers** define the level of responsibility, and **slices** inside a layer define the business domain. Each slice is further divided into **segments** by technical purpose: `api`, `model`, `ui`, `config`.

![Figure 1. FSD layers and slices of TaskFlow](architecture-layers.png)

*Figure 1. Layers and slices of TaskFlow.*

| Layer | Responsibility in TaskFlow |
| --- | --- |
| `app` | Composition root: store creation, dependency injection, listeners that connect slices, router, layout, providers, mock server, global styles |
| `pages` | One slice per route; only composes widgets and features |
| `widgets` | Large self-sufficient blocks: sidebar, task board, dashboard overview, notification feed, toast stack |
| `features` | User actions that change data: sign in, sign out, edit profile, create, move and delete a task, filter, mark notifications as read, change theme or preferences |
| `entities` | Business entities: session, project, task, notification, metric, preference. Each contains types, API calls, a Redux slice, selectors, hooks and small presentational components |
| `shared` | Code without business knowledge: HTTP abstraction, environment config, helpers, hooks, theme context, design-system components |

Three rules keep the modules independent:

1. **A layer imports only from layers below it.** A feature may use entities and shared code, but never a widget or page.
2. **Slices of the same layer do not import each other.** `create-task` knows nothing about `move-task`; `task` does not import `notification`.
3. **A slice is accessed only through its public API** (`index.ts`). Internal files can be renamed or restructured without breaking consumers.

The rules are enforced by Steiger, the official FSD linter (`npm run lint:fsd`). The project passes all its checks except one rule that was disabled deliberately (see 6.2).

### 3.2 Component responsibilities and relationships

| Component | Layer | Responsibility | Depends on |
| --- | --- | --- | --- |
| `TaskBoard` | widget | Container: loads a project's tasks, applies the filter, renders three columns, handles drag-and-drop and the "New task" dialog | `entities/task`, `features/create-task`, `move-task`, `delete-task`, `filter-tasks` |
| `TaskCard` | entity UI | Presenter: renders one task from props; actions are passed in as a slot | `shared/ui`, `shared/lib` |
| `moveTask` | feature model | Optimistic status change with rollback on failure | `entities/task`, `shared/api` |
| `DashboardOverview` | widget | Container for analytics, chart, deadlines and project progress | `entities/metric`, `entities/project`, `entities/task` |
| `Sidebar` | widget | Navigation, project list, unread counter, user menu, notification polling | `entities/*`, `features/logout`, `features/toggle-theme` |
| `AsyncView` | shared UI | Maps request state to skeleton, content or error | none |
| `listeners.ts` | app | The only place that knows about several slices at once; connects them through events | features, entities |

The Container/Presenter pattern is applied at every level. Presentational components (`TaskCard`, `ProjectProgress`, `NotificationItem`, everything in `shared/ui`) receive data through props and contain no Redux code. Widgets, pages and small feature components act as containers: they read from the store through hooks such as `useProjects()` or `useProjectTasks()` and pass data down.

## 4. Implementation

### 4.1 Independent functional features

The application contains five functional modules and eleven feature slices. Each feature slice has its own folder and public API and can be removed by deleting the folder and its import in a single page or widget. For example, `filter-tasks` consists of a hook `useTaskFilter` (local state with debounce) and a component `TaskFilterBar`. The board uses both, but the selector that applies the filter lives in the task entity, so the feature itself contains no data logic.

### 4.2 Separation of concerns

Every request goes through three levels:

1. **Data access**: `entities/task/api/taskApi.ts` is the only code that knows the `/tasks` endpoints. It accepts an `HttpClient` and returns typed data.
2. **Business logic**: thunks and reducers in `model` segments. The rules "set `completedAt` when a task is done", "roll back if the server fails" or "do not send a request if the task is already in that column" are written here once.
3. **UI**: components only display state and call actions. `TaskCard` does not know how a task is moved; it simply renders the action buttons given to it.

### 4.3 Shared services and reusable hooks

- `HttpClient` interface with two implementations: `createFetchHttpClient` for a real API and `createMockHttpClient`, which adds latency and a configurable failure rate.
- `storage` and `tokenStorage`: safe wrappers around `localStorage`.
- Generic hooks: `useDebounce`, `useInterval` (notification polling), `useOnClickOutside`, `useDocumentTitle`.
- Entity hooks: `useProjects`, `useProjectTasks`, `useAnalytics`. They load data when it is missing and return the data together with `status`, `error` and `reload`.
- Feature hooks: `useLogin`, `useTaskFilter`, `useTaskDnd`.
- `createAppAsyncThunk`: a pre-typed thunk factory, so every thunk receives `extra.http` and a string error.

### 4.4 Global state management

Global state is held in Redux Toolkit. The root reducer is built with `combineSlices` from six entity slices: `session`, `project`, `task`, `notification`, `metric` and `preference`. Collections are normalised with `createEntityAdapter`, so a task is stored once and looked up by id. Derived data is computed by memoised selectors; `makeSelectBoard` filters, sorts and groups tasks into columns and returns the same object while the inputs do not change, which prevents unnecessary re-renders.

The theme is stored in **Context API** (`shared/lib/theme`). It changes rarely, no business logic depends on it, and it has to be applied to the document root. Putting it into Redux would add boilerplate without benefit. Form input values and the submit status of single forms stay in **local state**, because no other part of the application needs them.

### 4.5 Dependency injection

Redux Toolkit thunks can receive an extra argument. TaskFlow uses it as a small DI container: the app layer creates `ThunkExtra = { http: HttpClient }` and passes it to the store. Features depend only on the interface. This gives three benefits: the mock and the real API are switched by `VITE_API_MODE`; tests pass a fake client with `vi.fn()`; and no feature can bypass the abstraction by importing a concrete transport.

## 5. Asynchronous state management

### 5.1 Data retrieval and request states

All data comes from the REST API (mock by default) with latency between 0 and 2.5 seconds, configurable in Settings. Each request is described by the same state machine:

`idle → loading → succeeded | failed`

The shared `AsyncView` component turns this state into UI:

- no data yet and `loading`: a skeleton shaped like the final content;
- data present and `loading` (refetch): old data stays visible, so the screen does not flicker;
- `failed` without data: an error message with a "Try again" button;
- `failed` with data: the data plus an error notice.

![Figure 2. Asynchronous data flow](architecture-flow.png)

*Figure 2. Asynchronous flow of a task move, including the cross-slice reaction.*

### 5.2 Predictable state updates

1. **Single direction of data.** Components never change state directly; they dispatch actions, reducers compute the new state.
2. **Immutable updates** with Immer inside `createSlice`.
3. **Optimistic updates with rollback.** `moveTask` and `deleteTask` first update the store, then call the server. On failure they restore the saved snapshot and the user sees "Change was undone". This is covered by tests.
4. **Duplicate request protection.** `fetchAnalytics` uses the `condition` option and does not start while another request is running; `moveTask` does nothing if the status is unchanged.
5. **Session resilience.** On start the app restores the session by calling `/auth/me`. Only a `401` response clears the token. A network error shows "Can't reach the server" with a retry button instead of signing the user out. This problem was found during manual testing with a 100% failure rate and fixed.

### 5.3 Communication between independent components

Modules never call each other directly. Two mechanisms are used:

- **Domain events.** `features/logout` dispatches `sessionCleared`. Every entity slice handles it and resets itself. The logout feature does not know which slices exist.
- **Listener middleware** in the app layer. It subscribes to feature results and translates them into actions of other slices. When a task is moved to *Done*, the listener adds a notification "Task completed", shows a toast if alerts are enabled, marks analytics as stale and refreshes project counters. The task board, the dashboard and the inbox stay unaware of each other, yet the dashboard updates as soon as the user returns to it.

## 6. Architectural evaluation

### 6.1 Selected patterns

| Pattern | Where | Why |
| --- | --- | --- |
| Feature-Sliced Design | whole `src` | Standard, documented rules for modularity; automatic checking |
| Container/Presenter | widgets/pages vs entity and shared UI | Presentational components are reusable and easy to test |
| Public API (facade) | `index.ts` of every slice | Hides internals, makes refactoring safe |
| Dependency injection | `thunk.extraArgument` | Swappable data source, testable thunks |
| Observer / event bus | listener middleware, `sessionCleared` | Communication without direct imports |
| Optimistic UI | `moveTask`, `deleteTask`, `markNotificationRead` | Instant feedback with a safe fallback |
| Normalised store | `createEntityAdapter` | No duplicated data, O(1) lookups |
| Lazy loading | routes with `React.lazy` | Each page is a separate chunk; the chart library loads only with the dashboard |

### 6.2 Scalability and maintainability issues

| Issue | Risk | Mitigation in TaskFlow |
| --- | --- | --- |
| Growing number of slices | Hard to find code; arguments about where a file belongs | Clear layer definitions; Steiger checks; segments by purpose |
| Small feature slices | Steiger's *insignificant-slice* rule suggests merging features used by only one page | Disabled on purpose: the assignment requires modules that can be developed independently, and features such as `filter-tasks` are likely to be reused |
| Cross-entity knowledge | Analytics needs the `Task` type | FSD `@x` notation (`entities/task/@x/metric.ts`) makes the dependency explicit and narrow |
| Listener file growth | `listeners.ts` can become a "god file" | Listeners are grouped by event; with more modules they can be split into one file per domain |
| Manual cache handling | Thunks and `stale` flags are written by hand | Acceptable for this size; for a large app RTK Query would add caching and invalidation by tags |
| Static reducer list | All slices are loaded at start | `combineSlices` supports `inject()` for lazy slices when bundle size matters |
| Bundle size | Recharts is about 100 KB gzip | Loaded only with the overview route thanks to code splitting |

### 6.3 Comparison with alternative architectures

**Classic type-based structure** (`components/`, `containers/`, `store/`, `services/`). It is simple for small projects, but code of one feature is spread across many folders, and nothing prevents a component from importing any other component. As the project grows, dependencies become a tangled graph. FSD groups code by business meaning and forbids sideways imports, so a feature can be developed and reviewed in one place.

**Angular with standalone components and hierarchical DI.** Angular gives dependency injection, services and module boundaries out of the box; injectors can scope a service to a route or component. TaskFlow reproduces the important parts manually: the `HttpClient` interface with DI through thunks and Context for UI services. Angular would offer stronger conventions and a built-in HTTP client with interceptors. React was chosen because of a smaller runtime, more freedom in architecture, and because FSD and Redux Toolkit are widely used with it.

**Context API only.** It needs no extra library, but every context change re-renders all consumers, there are no developer tools for tracing actions, and asynchronous logic ends up in components. For six interacting data domains with optimistic updates Redux Toolkit is more predictable. Context is still used where it fits best, for the theme.

**RTK Query or TanStack Query.** These libraries cache server data automatically and remove most loading code. They would reduce code size. Hand-written thunks were chosen to show explicitly how loading, success and error states and rollbacks work, which is a goal of this assignment. Migration is straightforward because data access is isolated in `api` segments.

**Micro-frontends.** They give full independence of deployment, but add runtime integration, shared dependency versions and design consistency problems. For one team and one product this is excessive; FSD gives module independence inside one build.

### 6.4 Justification of technology choices

- **React 19 + TypeScript**: component model and strict typing; types are shared between API, store and UI.
- **Redux Toolkit**: predictable updates, entity adapters, memoised selectors, listener middleware, built-in DI for thunks, developer tools.
- **React Router**: nested routes with a protected layout and lazy pages.
- **Recharts**: declarative SVG charts that accept CSS variables, so charts follow the light and dark themes.
- **Vite**: fast development server and code splitting.
- **Vitest and Testing Library**: same configuration as Vite; tests run in jsdom.
- **Steiger and Oxlint**: automatic architectural and code-style checks.
- **Plain CSS with design tokens**: one source of colours, sizes and radii for both themes; styles live next to the component that owns them.

## 7. Quality assurance

15 automated tests check the most important behaviour:

- board selector: grouping, filtering, sorting and memoisation;
- `moveTask`: optimistic update, rollback on error, skipping duplicate requests;
- communication between slices: completing a task creates a notification and marks analytics as stale;
- logout resets every slice;
- `useDebounce` with fake timers;
- due date wording;
- mock API: authorisation, validation, consistency of analytics.

The interface was also checked in a real browser: drag-and-drop, task creation, failure simulation with rollback, dark theme and a 390 px mobile width. TypeScript, Oxlint and Steiger finish without errors.

## 8. Conclusion

TaskFlow meets the assignment: five functional modules, eleven independent feature slices, separation of data access, business logic and UI, shared services and hooks, global state in Redux Toolkit with Context API for the theme, dependency injection of the HTTP client, consistent handling of asynchronous states, and communication between modules through events and listener middleware. Feature-Sliced Design with automatic checks keeps the dependency graph one-directional, so new modules can be added by creating a new slice without editing existing ones. The main directions for growth are RTK Query for caching, lazy injection of slices, and splitting listeners by domain as the application grows.

## Appendix: running the project

```bash
npm install
npm run dev      # http://localhost:5173, demo@taskflow.dev / demo123
npm test
npm run lint:fsd
```
