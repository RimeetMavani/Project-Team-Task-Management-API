# Premium Team-Task & Collaboration Management API

A high-performance, strictly isolated REST API for teams to manage projects, tasks, and collaborative workflows. Built with **Node.js, TypeScript, Fastify, PostgreSQL, Drizzle ORM, and Zod**.

---

## 🚀 Technology Stack

- **Runtime**: Node.js & TypeScript
- **HTTP Engine**: Fastify (Fast, low-overhead HTTP engine with native logging)
- **Database ORM**: Drizzle ORM (Type-safe SQL querying with declarative schema migrations)
- **Database**: PostgreSQL
- **Request Validation**: Zod (Strict validation of query params & JSON bodies returning `422 Unprocessable Entity`)
- **Security & Authorization**: JWT (JSON Web Tokens) with strict role-based access control and tenant isolation

---

## 🛠️ Database Setup & Running Locally

### 1. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/team_task_db
JWT_SECRET=super_secure_jwt_secret_key_change_me_in_production
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Generate and Run Database Migrations
Drizzle manages database changes cleanly via declarative SQL migrations (no unsafe auto-syncing in production):
```bash
# 1. Generate SQL migration files from schemas
npm run generate

# 2. Apply migrations to the PostgreSQL database
npm run migrate
```

### 4. Seed the Database
Populate your database with testing data (Sample organization, first admin, member accounts, projects, tasks, comments, and logs):
```bash
npm run seed
```

### 5. Start the Server
* **Development (Hot Reloading)**:
  ```bash
  npm run dev
  ```
* **Production Build & Execution**:
  ```bash
  npm run build
  npm start
  ```

---

## 🛡️ Core Security Architecture

### 1. Multi-Tenant Organization Isolation
All user accounts are bound to an `organization_id`. The application enforces strict data sandboxing across all resource endpoints. 
* A user **cannot** read, list, create, update, delete, or bulk-update any projects, tasks, or comments belonging to another organization.
* High-volume search, task list queries, and bulk updates join tables to verify tenant limits. Any attempted cross-tenant requests return a secure `404 Not Found` to mask resource existence.

### 2. Role-Based Access Control (RBAC)
Every route is guarded by customizable role middlewares:
* `admin`: Full access (only admins can create/update/delete projects, or delete comments by other users).
* `member`: Active access (can create and edit tasks or comments; cannot delete projects).
* `viewer`: Read-only access (cannot perform write/update/delete operations).

---

## 🗄️ Database Design & Advanced Features

### 1. Soft Deletes (`deleted_at`) — Design Justification
We implemented application-level **Soft Deletes** (`deleted_at` timestamp) instead of physical hard deletes (`DELETE`). Here is why:

1. **Audit Trails & Compliance**: In corporate and enterprise workspaces, data must not be permanently purged for compliance, security auditing, and historical metrics tracking.
2. **Accidental Erasure Recovery**: A project or task deleted by mistake can be instantaneously restored in one click by setting `deleted_at = null`, avoiding expensive database restoration from daily cold backups.
3. **Application-Level Cascading Soft Deletes**: In hard cascade deletes, database constraints wipe child tables (`tasks`, `comments`). With soft deletes, we implemented transactional cascading soft deletes in the repository layer:
   * Soft-deleting a project marks the project as soft-deleted (`deleted_at = now()`).
   * Atomically marks all its child tasks and their corresponding comments as soft-deleted inside a **single, secure database transaction**.
   * All list/get queries filter out soft-deleted records (`isNull(deletedAt)`).

---

### 2. Optimistic Concurrency Control (OCC)
To prevent concurrent users from overwriting each other's updates (known as the *lost update problem*), we implemented strict version-based **Optimistic Concurrency Control (OCC)** on task modifications:

```
[Client A]                     [Database (Version 1)]                   [Client B]
    |                                    |                                  |
    |--- 1. Get Task ------------------->|                                  |
    |<-- Returns Task (Version 1) -------|                                  |
    |                                    |<--- 2. Get Task -----------------|
    |                                    |--- Returns Task (Version 1) ---->|
    |                                    |                                  |
    |--- 3. Update (Status = 'done') --->|                                  |
    |    Where version = 1               |                                  |
    |<-- Succeeds (DB Version is now 2) -|                                  |
    |                                    |--- 4. Update (Status = 'todo') --|
    |                                    |    Where version = 1             |
    |                                    |                                  |
    |                                    |🔴 FAILS! (DB is version 2)      |
    |                                    |--- Returns 409 Conflict -------->|
```

* **The Flow**:
  1. Every task row holds a `version` column (defaults to `1`).
  2. The client fetches a task and gets its current `version`.
  3. When sending a `PATCH /tasks/:id` update, the client **must** pass the current `version` in the JSON body.
  4. The update runs: `UPDATE tasks SET version = version + 1 WHERE id = :id AND version = :version`.
  5. If another user updated it first, the database version won't match, 0 rows are modified, and the API throws a `409 Concurrency Conflict` error (`"Task was modified by another process. Please reload and try again."`).

---

## 📡 API Reference & Spec

All authenticated requests require the header: `Authorization: Bearer <your_jwt_token>`.

### Authentication

#### Register Organization & Admin
* **POST** `/auth/register`
* **Body**:
  ```json
  {
    "organizationName": "Acme Corp",
    "name": "Jane Doe",
    "email": "jane@acme.com",
    "password": "secure_password"
  }
  ```
* **Returns**: `201 Created` with JWT access token.

#### User Login
* **POST** `/auth/login`
* **Body**:
  ```json
  {
    "email": "jane@acme.com",
    "password": "secure_password"
  }
  ```
* **Returns**: `200 OK` with JWT access token.

---

### Projects

#### List Projects
* **GET** `/projects?limit=10&offset=0`
* **Returns**: Paginated list of active projects within the user's organization.

#### Get Project by ID
* **GET** `/projects/:id`
* **Returns**: Detailed project metadata along with real-time aggregates of tasks grouped by status (e.g. `todo: 5`, `in_progress: 2`, `done: 12`).

#### Create Project (Admin Only)
* **POST** `/projects`
* **Body**: `{ "name": "Mobile Application", "description": "Build iOS app" }`

#### Update Project (Admin Only)
* **PATCH** `/projects/:id`
* **Body**: `{ "name": "Mobile App v2" }`

#### Delete Project (Admin Only)
* **DELETE** `/projects/:id`
* **Details**: Executes atomic cascading soft deletion of project, tasks, and task comments. Returns `204 No Content`.

---

### Tasks

#### List Project Tasks
* **GET** `/projects/:projectId/tasks`
* **Filters**: `?status=in_progress&priority=high&assigneeId=4`
* **Search**: `?search=navbar` (Text search on task `title` + `description` using SQL ILIKE wildcard matching)
* **Sorting**: `?sortBy=due_date&sortOrder=asc` (Supports sorting by `created_at`, `due_date`, `priority`)
* **Pagination**: `?limit=10&offset=0`
* **Security**: Enforces strict organization limits on parent project.

#### Get Single Task
* **GET** `/tasks/:id`
* **Returns**: Full task details with complete comment history and historical `activity_logs` entries (e.g. when the task was created, updated, status changed, or commented on).

#### Create Task
* **POST** `/projects/:projectId/tasks`
* **Body**:
  ```json
  {
    "title": "Build Authentication Flow",
    "description": "Implement JWT and role middleware",
    "priority": "high",
    "dueDate": "2026-06-30"
  }
  ```
* **Details**: Transactionally inserts task and creates a "created" entry in the `activity_logs` table.

#### Update Task (Optimistic Concurrency Guarded)
* **PATCH** `/tasks/:id`
* **Body**:
  ```json
  {
    "status": "in_progress",
    "version": 1
  }
  ```
* **Returns**: `200 OK` with updated task and version incremented to `2`. Returns `409 Conflict` if the version parameter is stale.

#### Bulk Update Tasks (Transactional)
* **PATCH** `/tasks/bulk`
* **Body**:
  ```json
  {
    "taskIds": [12, 13, 14],
    "status": "done"
  }
  ```
* **Details**: Strict transaction. Validates all task IDs belong to the organization. Atomically updates tasks and transactionally inserts activity logs for each.

#### Delete Task
* **DELETE** `/tasks/:id`
* **Details**: Soft deletes the task. Returns `204 No Content`.

---

### Comments

#### List Task Comments
* **GET** `/tasks/:taskId/comments?limit=10&offset=0`

#### Create Comment
* **POST** `/tasks/:taskId/comments`
* **Body**: `{ "body": "This has been implemented in PR #12" }`
* **Details**: Atomically saves comment and inserts a `"comment_added"` activity log entry.

#### Delete Comment
* **DELETE** `/comments/:id`
* **Access Control**: Author of the comment or admin of the organization only. Soft deletes the comment record.
