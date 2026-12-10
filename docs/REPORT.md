# TaskFlow: Design and Implementation of a Modular Frontend Architecture

**Assignment 1, Modern SPA Architecture**  
Author: Malika Dusmagambetova, group CSE-2605  
Repository: https://github.com/mlkad/frontend_s1

## 1. Introduction

TaskFlow is a single-page application for managing projects and tasks and following team progress. The goal was to choose and justify an architecture in which several people can develop functional modules in parallel with minimal dependencies. It uses React 19, TypeScript, Redux Toolkit and Feature-Sliced Design (FSD); a mock REST API runs in the browser, and one environment variable switches to a real server.

## 2. Requirements analysis

| Module | Functional requirements |
| --- | --- |
| Authentication and profile | Sign in, keep the session after reload, protected routes, edit profile, sign out |
| Dashboard and analytics | Open, in-progress and overdue tasks; 7-day activity; status distribution; deadlines; project progress |
| Project and task management | Project list; Kanban board; create, move, delete, search and filter tasks |
| Data visualisation | Bar chart, stacked status bar, progress bars |
| Notifications and settings | Inbox with unread counter, mark as read, pop-up alerts, theme, persisted preferences |

Non-functional requirements: (1) **modularity**, a module can change without editing others; (2) **predictable state**, every change follows one traceable path; (3) **resilience**, slow or failing requests never break the interface; (4) **testability** without a browser or server; (5) a **replaceable data source**; (6) **usability and accessibility**. Requirement 1 led to FSD, 2 to Redux Toolkit, 3 to one asynchronous state machine with optimistic updates, and 4 and 5 to dependency injection of the HTTP client.

## 3. Architectural design

### 3.1 Feature-Sliced Design

FSD splits code into **layers** (level of responsibility) and **slices** (business domain); each slice is divided into **segments** by purpose: `api`, `model`, `ui`, `config`. `app` is the composition root (store, DI, listeners, router, layout, mock server); `pages` compose one route each; `widgets` are large blocks such as the board or the dashboard; `features` are user actions; `entities` hold business data, API calls, slices, selectors and small presentational components; `shared` has no business knowledge.

![Figure 1. FSD layers and slices of TaskFlow](architecture-layers.png)

*Figure 1. Layers and slices of TaskFlow.*

Three rules keep modules independent: a layer imports only from layers below it; slices of the same layer never import each other; a slice is used only through its public API (`index.ts`). The rules are enforced by Steiger, the official FSD linter (`npm run lint:fsd`).

### 3.2 Component responsibilities and relationships

| Component | Layer | Responsibility | Depends on |
| --- | --- | --- | --- |
| `TaskBoard` | widget | Container: loads tasks, filters, renders columns, drag-and-drop, "New task" dialog | `entities/task`, four task features |
| `TaskCard` | entity UI | Presenter: renders one task; actions come in as a slot | `shared` |
| `moveTask` | feature | Optimistic status change with rollback | `entities/task`, `shared/api` |
| `DashboardOverview` | widget | Container for analytics, chart, deadlines, project progress | `entities/metric`, `project`, `task` |
| `listeners.ts` | app | The only code aware of several slices; connects them through events | features, entities |

Container/Presenter is applied everywhere: presenters (`TaskCard`, `ProjectProgress`, `NotificationItem`, all of `shared/ui`) get data through props and contain no Redux code; widgets and pages read the store through hooks such as `useProjectTasks()` and pass data down.

## 4. Implementation

### 4.1 Independent features and separation of concerns

The app has five functional modules and eleven feature slices; any feature can be removed by deleting its folder and one import. Every request passes three levels. **Data access**: `entities/task/api/taskApi.ts` is the only code that knows the `/tasks` endpoints. **Business logic**: thunks and reducers in `model` segments hold rules such as "set `completedAt` when a task is done" or "roll back if the server fails". **UI**: components only display state and call actions; `TaskCard` does not know how a task is moved.

### 4.2 Shared services and reusable hooks

`shared/api` defines an `HttpClient` interface with a `fetch` implementation and a mock one that adds latency and a configurable failure rate. Generic hooks (`useDebounce`, `useInterval`, `useOnClickOutside`) live in `shared/lib/hooks`. Entity hooks (`useProjects`, `useProjectTasks`, `useAnalytics`) load missing data and return it with `status`, `error` and `reload`; feature hooks (`useLogin`, `useTaskFilter`, `useTaskDnd`) hide action logic from components.

### 4.3 Global state management

Redux Toolkit holds six entity slices combined with `combineSlices`. Collections are normalised with `createEntityAdapter`; `makeSelectBoard` is a memoised selector that filters, sorts and groups tasks and returns the same object while inputs are unchanged. The theme lives in **Context API**: it changes rarely and no business logic depends on it. Form values and single-form submit status stay in **local state**.

### 4.4 Dependency injection

The app layer passes `{ http: HttpClient }` to every thunk through `thunk.extraArgument`. Features depend only on the interface, so `VITE_API_MODE` switches between mock and real API, and tests inject a fake client.

## 5. Asynchronous state management

### 5.1 Data retrieval and request states

Each request follows `idle → loading → succeeded | failed`. The shared `AsyncView` shows a skeleton while there is no data, keeps old data visible during a refetch, and shows an error with "Try again" on failure. Figure 2 shows the full path of one request.

### 5.2 Predictable state updates

Components only dispatch actions; reducers update state immutably with Immer. `moveTask` and `deleteTask` update the store first and restore a snapshot if the server fails, showing "Change was undone". `fetchAnalytics` uses `condition` to avoid parallel duplicates, and `moveTask` skips unchanged statuses. On start only a `401` clears the session token; any other error shows "Can't reach the server" with a retry. This bug was found by testing with a 100% failure rate.

### 5.3 Communication between independent components

`features/logout` dispatches the `sessionCleared` event, and each entity slice resets itself without the feature knowing which slices exist. Listener middleware in the app layer turns feature results into actions of other slices: moving a task to *Done* adds a notification, shows a toast, marks analytics as stale and refreshes project counters, while the board, dashboard and inbox stay unaware of each other.

![Figure 2. Asynchronous data flow](architecture-flow.png)

*Figure 2. Asynchronous flow of a task move, including the cross-slice reaction.*

## 6. Architectural evaluation

### 6.1 Selected patterns

| Pattern | Where | Why |
| --- | --- | --- |
| Feature-Sliced Design | whole `src` | Documented, automatically checked modularity |
| Container/Presenter | widgets vs entity UI | Reusable, testable presenters |
| Public API (facade) | `index.ts` of each slice | Safe internal refactoring |
| Dependency injection | `thunk.extraArgument` | Swappable data source, testable thunks |
| Observer / event bus | listeners, `sessionCleared` | Communication without imports |
| Optimistic UI | move, delete, mark read | Instant feedback with rollback |

### 6.2 Scalability and maintainability issues

| Issue | Risk | Mitigation in TaskFlow |
| --- | --- | --- |
| Small feature slices | Steiger's *insignificant-slice* rule suggests merging features used by only one page | Disabled on purpose: the assignment requires modules that can be developed independently, and features such as `filter-tasks` are likely to be reused |
| Cross-entity knowledge | Analytics needs the `Task` type | FSD `@x` notation (`entities/task/@x/metric.ts`) makes the dependency explicit and narrow |
| Listener file growth | `listeners.ts` can become a "god file" | Listeners are grouped by event; with more modules they can be split into one file per domain |
| Manual cache handling | Thunks and `stale` flags are written by hand | Acceptable for this size; for a large app RTK Query would add caching and invalidation by tags |

### 6.3 Comparison with alternative architectures

**Classic type-based structure** (`components/`, `containers/`, `store/`, `services/`). Simple at first, but one feature's code is spread across many folders and any component may import any other, so dependencies tangle as the project grows. FSD groups code by business meaning and forbids sideways imports.

**Angular with standalone components and hierarchical DI.** Angular provides DI, services and route-scoped injectors out of the box, with stronger conventions and an HTTP client with interceptors. TaskFlow reproduces the important parts by hand: an `HttpClient` interface injected into thunks and Context for UI services. React was chosen for its smaller runtime, architectural freedom and the maturity of FSD and Redux Toolkit in its ecosystem.

**Context API only.** No extra library, but every change re-renders all consumers, actions cannot be traced in developer tools, and async logic drifts into components. For six interacting domains with optimistic updates Redux Toolkit is more predictable; Context is kept for the theme.

**RTK Query or TanStack Query.** They cache server data and remove most loading code. Hand-written thunks were chosen to show loading, error and rollback handling explicitly, as the assignment asks; migration is easy because data access is isolated in `api` segments.

**Micro-frontends.** Independent deployment, at the cost of runtime integration, shared dependency versions and design drift. For one team and one product this is excessive; FSD gives module independence inside one build.

### 6.4 Justification of technology choices

React 19 with TypeScript gives a component model and types shared by the API, store and UI. Redux Toolkit adds predictable updates, entity adapters, memoised selectors, listener middleware and DI for thunks; React Router gives a protected layout with lazy pages; Recharts draws SVG charts that follow the theme through CSS variables. Vite, Vitest, Oxlint and Steiger make building, testing and checking the architecture fast and automatic.

## 7. Quality assurance

15 automated tests cover the board selector (grouping, filtering, sorting, memoisation), `moveTask` (optimistic update, rollback, skipped duplicates), communication between slices (completing a task creates a notification and marks analytics as stale), the reset of every slice on logout, `useDebounce` with fake timers, due date wording, and the mock API (authorisation, validation, consistent analytics). Drag-and-drop, failure simulation with rollback, dark theme and a 390 px mobile width were also checked in a real browser. TypeScript, Oxlint and Steiger finish without errors.

## 8. Conclusion

TaskFlow meets the assignment: five functional modules and eleven independent feature slices, separated data access, business logic and UI, shared services and hooks, Redux Toolkit with Context API for the theme, an injected HTTP client, consistent asynchronous states, and communication between modules through events and listener middleware. FSD with automatic checks keeps dependencies one-directional, so new modules are added as new slices without editing existing ones. Next steps are RTK Query for caching, lazy slice injection and splitting listeners by domain.
