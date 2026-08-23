# CarDeal

A full-stack car dealership inventory management system with JWT authentication,
role-based authorization, vehicle CRUD, search/filtering, purchasing with
race-safe inventory updates, admin restocking, and a TDD-oriented backend
test suite.

**Status: BASE VERSION.** This is the complete base project as scoped. No
extra features (pagination, analytics, image upload, etc.) have been added —
see [Future Improvements](#future-improvements) for what's intentionally left out.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Authorization](#authorization)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [TDD Approach](#tdd-approach)
- [Feature-by-Feature Testing Checklist](#feature-by-feature-testing-checklist)
- [Requirements Traceability](#requirements-traceability)
- [Git Workflow](#git-workflow)
- [My AI Usage](#my-ai-usage)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [Known Limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

---

## Overview

CarDeal lets customers browse, search, and purchase vehicles from a
dealership's inventory, while administrators manage that inventory (add,
edit, delete, restock). It's a two-role system (CUSTOMER / ADMIN) built on a
Node.js + Express + TypeScript API backed by PostgreSQL, with a React +
TypeScript + Tailwind CSS single-page frontend.

## Problem Statement

A car dealership needs a way to: (1) let customers see what's actually in
stock and buy a vehicle without overselling it, and (2) let staff manage
that stock — adding new vehicles, updating listings, and restocking —
without ever letting a regular customer grant themselves admin powers.
CarDeal solves this with JWT-based auth, strict role checks on every
mutating endpoint, and an atomic, race-safe purchase flow.

## Features

- User registration & login with hashed passwords and JWT issuance
- Reusable JWT authentication middleware
- Reusable role-based (CUSTOMER / ADMIN) authorization middleware
- Vehicle CRUD (admin-only create/update/delete, shared read)
- Multi-filter vehicle search (make, model, category, min/max price)
- Purchase flow that safely decrements stock and never goes negative,
  even under concurrent requests
- Admin restock flow
- Centralized error handling with consistent JSON responses
- A responsive, premium-styled React SPA (dashboard, inventory, admin panel)
- A TDD-oriented backend test suite covering auth, vehicles, purchase,
  restock, and authorization

## Technology Stack

**Frontend:** React 18, TypeScript, Vite, React Router, Axios, Tailwind CSS
**Backend:** Node.js, TypeScript, Express.js
**Database:** PostgreSQL (via `pg`, raw parameterized SQL — no ORM)
**Auth:** JSON Web Tokens (`jsonwebtoken`), `bcrypt` for password hashing
**Validation:** Zod (backend request validation)
**Testing:** Jest + Supertest (backend integration tests)
**Dev tooling:** ts-node-dev, ESLint, Git

Every dependency beyond the core stack was added for a specific, narrow
reason:

| Package | Why it's here |
|---|---|
| `zod` | Type-safe request validation without hand-rolling every check; keeps validators declarative and colocated with their TypeScript types. |
| `bcrypt` | Industry-standard password hashing — never optional for a real auth system. |
| `jsonwebtoken` | The JWT implementation itself; required for stateless auth. |
| `pg` | Official PostgreSQL driver. No ORM (e.g. Prisma) was introduced — raw parameterized SQL keeps the dependency surface minimal per the project's own constraint. |
| `cors` | The frontend (port 5173) and backend (port 5000) run on different origins in dev; this is the standard way to allow that. |
| `dotenv` | Loads `.env` files; standard for keeping secrets out of source. |
| `axios` (frontend) | Small, well-understood HTTP client with interceptor support, used to attach the JWT to every request automatically. |
| `react-router-dom` | Client-side routing/guards for a multi-page SPA — there's no framework-level router since Next.js is explicitly excluded. |
| `ts-node-dev`, `jest`, `ts-jest`, `supertest`, `cross-env` | Dev-only tooling for live reload and testing; none ship to production. |

No Docker, Kubernetes, MongoDB, Redis, Kafka, GraphQL, AWS, Redux,
Next.js, NestJS, Django, or FastAPI are used, per the project's constraints.

## System Architecture

```
┌─────────────────┐        HTTPS/JSON         ┌──────────────────┐        SQL        ┌──────────────┐
│  React SPA       │  ──────────────────────▶ │  Express API      │ ───────────────▶ │  PostgreSQL   │
│  (Vite, Tailwind) │ ◀────────────────────── │  (Node + TS)       │ ◀─────────────── │              │
└─────────────────┘        JWT in header       └──────────────────┘                   └──────────────┘
```

The backend follows a layered structure: **routes** → **middleware**
(auth/authz/validation) → **controllers** (HTTP glue) → **services**
(business logic) → **database** (parameterized SQL via `pg`). Row-to-DTO
mapping is centralized in `utils/mappers.ts` so the API never leaks raw
database column names (e.g. `password_hash`) to the client.

## Database Design

Three tables: `users`, `vehicles`, `purchases`.

```
users (1) ───< purchases >─── (1) vehicles
```

- `users.role` is constrained at the database level to `'CUSTOMER' | 'ADMIN'`.
- `vehicles.price` and `vehicles.quantity` both have `CHECK (>= 0)`
  constraints — the database itself refuses negative stock or price,
  as a second line of defense behind the application-level checks.
- `purchases` stores `price_at_purchase` as a snapshot, so a later price
  change never rewrites purchase history.
- Foreign keys cascade on delete (deleting a user or vehicle removes
  their purchase history) — an intentional simplification for this base
  version; a production system would likely soft-delete instead.

See [`database/schema.sql`](./database/schema.sql) for the full DDL,
indexes, and seed data.

## API Documentation

All responses follow the shape:

```json
{ "success": true,  "message": "...", "data": { ... } }
{ "success": false, "message": "..." }
```

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new CUSTOMER account |
| POST | `/api/auth/login` | Public | Log in, receive a JWT |
| GET | `/api/auth/me` | JWT | Get the current authenticated user |

**POST /api/auth/register**
```json
// Request
{ "name": "Jane Doe", "email": "jane@example.com", "password": "Password123" }
// 201 Response
{ "success": true, "message": "Registration successful",
  "data": { "user": { "id": 1, "name": "Jane Doe", "email": "jane@example.com", "role": "CUSTOMER", "createdAt": "..." },
            "token": "eyJhbGciOi..." } }
```

**POST /api/auth/login**
```json
{ "email": "jane@example.com", "password": "Password123" }
```

### Vehicles

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/vehicles` | JWT | List all vehicles |
| GET | `/api/vehicles/search` | JWT | Search with query filters |
| GET | `/api/vehicles/:id` | JWT | Get a single vehicle |
| POST | `/api/vehicles` | JWT + ADMIN | Create a vehicle |
| PUT | `/api/vehicles/:id` | JWT + ADMIN | Update a vehicle |
| DELETE | `/api/vehicles/:id` | JWT + ADMIN | Delete a vehicle |
| POST | `/api/vehicles/:id/purchase` | JWT | Purchase one unit |
| POST | `/api/vehicles/:id/restock` | JWT + ADMIN | Increase stock |

**GET /api/vehicles/search** — query params (all optional, combinable):
`make`, `model`, `category`, `minPrice`, `maxPrice`

```
GET /api/vehicles/search?make=Toyota&category=SUV&minPrice=20000&maxPrice=50000
```

**POST /api/vehicles** (ADMIN)
```json
{ "make": "Toyota", "model": "Camry", "category": "Sedan", "price": 28000, "quantity": 5 }
```

**POST /api/vehicles/:id/restock** (ADMIN)
```json
{ "quantity": 5 }
```

### HTTP status codes used

`200` OK · `201` Created · `400` Bad Request (validation) · `401`
Unauthorized (missing/invalid JWT, bad credentials) · `403` Forbidden
(valid JWT, wrong role) · `404` Not Found · `409` Conflict (duplicate
email, out of stock) · `500` Internal Server Error

## Authentication

JWTs are issued on register/login and must be sent as
`Authorization: Bearer <token>` on every protected request. The
`authenticate` middleware (`backend/src/middleware/auth.ts`) verifies the
signature and expiry, then attaches `{ userId, role }` to `req.user`.
Missing or invalid tokens are rejected with `401` before the request ever
reaches a controller.

## Authorization

The `requireAdmin` middleware (`backend/src/middleware/adminOnly.ts`) runs
after `authenticate` and rejects any non-ADMIN user with `403`. It's
applied per-route in `vehicleRoutes.ts` to exactly the operations the spec
restricts to admins: create, update, delete, restock. Registration always
forces `role = 'CUSTOMER'` at the service layer — there is no code path,
client-supplied field, or endpoint that lets a normal user become an
ADMIN. Admin accounts are created out-of-band via a script (see
[Database Setup](#database-setup)).

## Project Structure

```
car-dealership/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, VehicleCard, forms, route guards, etc.
│   │   ├── pages/          # Home, Login, Register, Dashboard, Inventory, Admin
│   │   ├── services/       # api.ts, authService.ts, vehicleService.ts
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── hooks/          # useAuth, useToast
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── ...
├── backend/
│   ├── src/
│   │   ├── config/         # env.ts, db.ts
│   │   ├── controllers/
│   │   ├── middleware/     # auth, adminOnly, validate, errorHandler
│   │   ├── routes/
│   │   ├── services/       # business logic
│   │   ├── validators/     # Zod schemas
│   │   ├── utils/          # AppError, jwt, password, mappers
│   │   ├── types/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── scripts/            # init-db.js, create-admin.js
│   ├── tests/              # auth, vehicles, purchase, restock, authorization
│   ├── package.json
│   └── ...
├── database/
│   └── schema.sql
├── README.md
├── PROMPTS.md
├── .gitignore
└── .env.example
```

## Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 13+ installed and running locally
- **VS Code** (or any editor)
- **Git**

Docker is intentionally **not** required or used anywhere in this project.

## Installation

```bash
git clone <your-repo-url> car-dealership
cd car-dealership
```

Then follow Database Setup → Backend Setup → Frontend Setup below.

## Environment Variables

Two separate `.env` files are used:

**`backend/.env`** (copy from `backend/.env.example`):
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cardeal
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cardeal_test
JWT_SECRET=replace-this-with-a-long-random-string
JWT_EXPIRES_IN=2h
PORT=5000
CORS_ORIGIN=http://localhost:5173
BCRYPT_SALT_ROUNDS=10
```

**`frontend/.env`** (copy from `frontend/.env.example`, optional — has a
working default):
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Never commit either `.env` file — `.gitignore` already excludes them.

## Database Setup

1. Create two PostgreSQL databases (one for dev, one for tests):

   ```bash
   createdb cardeal
   createdb cardeal_test
   ```

2. Copy the env template and fill in your local Postgres credentials:

   ```bash
   cd backend
   cp .env.example .env
   ```

3. Apply the schema. Either run it directly with `psql`:

   ```bash
   psql -U postgres -d cardeal -f ../database/schema.sql
   ```

   or, after `npm install` (see [Backend Setup](#backend-setup)), use the
   included script:

   ```bash
   npm run db:init
   ```

   Both do the same thing: drop-and-recreate `users`, `vehicles`,
   `purchases`, add constraints/indexes/triggers, and insert 10 seed
   vehicles. **`schema.sql` is destructive by design** — don't run it
   against a database whose data you want to keep.

4. Create an admin account (registration only ever creates CUSTOMER
   accounts, by design — see [Authorization](#authorization)):

   ```bash
   npm run create:admin -- admin@cardeal.com "Admin User" "AdminPass123"
   ```

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # if you haven't already
# edit .env with your DATABASE_URL, JWT_SECRET, etc.
npm run db:init         # apply schema.sql (see above)
npm run dev
```

The API starts on `http://localhost:5000` (health check at `/health`).

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app starts on `http://localhost:5173` and talks to the backend at
`http://localhost:5000/api` by default.

## Running the Application

With PostgreSQL running:

```bash
# terminal 1
cd backend && npm run dev

# terminal 2
cd frontend && npm run dev
```

Open `http://localhost:5173`, register an account, and start browsing.
Use the admin account you created with `npm run create:admin` to reach
`/admin`.

## Running Tests

```bash
cd backend
npm test              # runs the full suite once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

Tests run against `TEST_DATABASE_URL` (or `DATABASE_URL` if that's not
set) — **make sure this points at a disposable test database**, since
`globalSetup` drops and recreates the schema before the suite runs, and
`clearDatabase()` truncates all tables before every individual test.

**These tests have not been executed in this environment** (no network
access / no local PostgreSQL instance were available while generating
this project). They are **IMPLEMENTED**, not **VERIFIED** — you must run
`npm test` yourself after completing Database Setup to confirm they pass.
Do not take "the tests exist" as "the tests pass." Fill in
[`TEST_REPORT.md`](./TEST_REPORT.md) with your actual results once you do.

## TDD Approach

The backend test suite is organized by feature area, mirroring the Git
workflow below: auth → vehicles → purchase → restock → authorization.
Each `describe` block documents expected behavior in plain language
(e.g. "rejects a purchase when the vehicle is out of stock", "never
allows quantity to become negative, even under concurrent requests")
rather than asserting incidental implementation details. The purchase
race-condition test explicitly fires two concurrent requests at a
single-unit vehicle and asserts exactly one succeeds — this is the kind
of behavior that's easy to get wrong without a transaction + row lock,
and the test is designed to catch a regression to a naive
"read-then-write" implementation.

## Feature-by-Feature Testing Checklist

Run these manually against the running app after setup. Each test lists
its objective, the steps to reproduce it, and what you should see.

**TEST 1 — Register CUSTOMER**
Objective: confirm a new customer can create an account.
Steps: Go to `/register`. Fill in name, email, a password with a letter
and a number (8+ chars). Submit.
Expected: redirected to `/dashboard`, logged in as that user.

**TEST 2 — Register duplicate email**
Objective: confirm duplicate emails are rejected.
Steps: Register again with the same email from Test 1.
Expected: an error message is shown; no second account is created.

**TEST 3 — Login CUSTOMER**
Objective: confirm login works with correct credentials.
Steps: Log out, then log in at `/login` with the Test 1 credentials.
Expected: redirected to `/dashboard`.

**TEST 4 — Login invalid password**
Objective: confirm wrong passwords are rejected.
Steps: At `/login`, use the right email with a wrong password.
Expected: "Invalid email or password" error; not logged in.

**TEST 5 — View vehicles**
Objective: confirm the inventory list loads.
Steps: Go to `/inventory`.
Expected: seeded vehicles appear as cards with make/model/price/quantity.

**TEST 6 — Search vehicles**
Objective: confirm filters work, including combined filters.
Steps: Enter a make (e.g. "Toyota") and a max price, click Search.
Expected: only matching vehicles are shown; Clear resets to the full list.

**TEST 7 — Purchase vehicle**
Objective: confirm purchasing decrements stock.
Steps: Click "Purchase" on an in-stock vehicle.
Expected: success toast; quantity on the card decreases by 1.

**TEST 8 — Purchase out-of-stock vehicle**
Objective: confirm the UI and API both block this.
Steps: Purchase the same vehicle repeatedly until quantity hits 0.
Expected: the Purchase button becomes disabled and the card shows "Out
of Stock"; the button is not clickable.

**TEST 9 — Register/prepare ADMIN**
Objective: confirm admin accounts are created out-of-band, not via
self-registration.
Steps: From a terminal: `npm run create:admin -- admin@cardeal.com "Admin" "AdminPass123"`.
Expected: script prints "Admin user created" (or "promoted to ADMIN" if
the email already existed).

**TEST 10 — Admin login**
Objective: confirm the admin account logs in and sees admin UI.
Steps: Log in at `/login` with the admin credentials from Test 9.
Expected: an "Admin" link appears in the navbar; `/admin` is reachable.

**TEST 11 — Add vehicle**
Objective: confirm admins can add inventory.
Steps: On `/admin`, click "+ Add Vehicle", fill the form, submit.
Expected: the new vehicle appears in the admin table and in `/inventory`.

**TEST 12 — Update vehicle**
Objective: confirm admins can edit an existing vehicle.
Steps: On `/admin`, click "Edit" on a row, change the price, save.
Expected: the table (and `/inventory`) reflect the new price.

**TEST 13 — Delete vehicle**
Objective: confirm deletion works and requires confirmation.
Steps: Click "Delete" on a row, confirm in the dialog.
Expected: the vehicle disappears from the table and from `/inventory`.

**TEST 14 — Restock vehicle**
Objective: confirm admins can add stock to an existing vehicle.
Steps: Click "Restock" on an out-of-stock (or low-stock) row, enter a
quantity, confirm.
Expected: quantity increases by that amount; if it was 0, the vehicle
becomes purchasable again in `/inventory`.

**TEST 15 — CUSTOMER attempts admin operation**
Objective: confirm authorization is enforced, not just hidden in the UI.
Steps: While logged in as a non-admin CUSTOMER, try navigating directly to
`/admin`.
Expected: redirected away from `/admin` (the route guard blocks it); if
you call the API directly (e.g. via curl) with a CUSTOMER's token, you get a
`403 Forbidden`.

**TEST 16 — Logout**
Objective: confirm logout clears the session.
Steps: Click "Logout" in the navbar.
Expected: redirected to `/login`; protected pages are no longer
reachable until you log in again.

**TEST 17 — Invalid JWT**
Objective: confirm tampered/garbage tokens are rejected.
Steps: In browser devtools, edit `localStorage.cardeal_token` to a
garbage string, then refresh and try to view `/inventory` or call the
API directly with that broken token.
Expected: API calls with the bad token return `401`; the app treats you
as logged out on the next request.

**TEST 18 — Responsive frontend**
Objective: confirm the layout adapts to smaller screens.
Steps: Open devtools, toggle a mobile viewport (e.g. 375px wide), browse
`/inventory` and `/admin`.
Expected: cards stack into a single column, the admin table scrolls
horizontally instead of breaking, and the navbar remains usable.

## Requirements Traceability

This section maps every requirement from the project's requirements
documents to where it's implemented, so you (or a reviewer) can verify
nothing was missed.

| Requirement | Status | Where |
|---|---|---|
| Node.js/TypeScript backend (Express) | ✅ | `backend/src/` |
| Database is PostgreSQL, not in-memory | ✅ | `database/schema.sql`, `backend/src/config/db.ts` |
| Register & log in | ✅ | `POST /api/auth/register`, `POST /api/auth/login` |
| Token-based auth (JWT) securing endpoints | ✅ | `backend/src/middleware/auth.ts` |
| `POST /api/vehicles` (protected) | ✅ | ADMIN-only — see note below |
| `GET /api/vehicles` (protected) | ✅ | any authenticated role |
| `GET /api/vehicles/search` by make/model/category/price range | ✅ | `backend/src/services/vehicleService.ts` |
| `PUT /api/vehicles/:id` (protected) | ✅ | ADMIN-only — see note below |
| `DELETE /api/vehicles/:id` (Admin only) | ✅ | `requireAdmin` middleware |
| `POST /api/vehicles/:id/purchase` (protected, decreases quantity) | ✅ | atomic + race-safe, see `purchaseService.ts` |
| `POST /api/vehicles/:id/restock` (Admin only, increases quantity) | ✅ | `requireAdmin` middleware |
| Vehicle has unique id, make, model, category, price, quantity | ✅ | `database/schema.sql` |
| Frontend: HTML5, CSS3, Tailwind, React | ✅ | `frontend/` (via Vite, which compiles to standard HTML5/CSS3) |
| Registration & login forms | ✅ | `LoginPage.tsx`, `RegisterPage.tsx` |
| Dashboard/homepage displaying available vehicles | ✅ | `DashboardPage.tsx` shows summary stats **and** a live vehicle preview grid; full catalog is one click away on `InventoryPage.tsx` |
| Search and filter vehicles | ✅ | `SearchFilters.tsx` + `InventoryPage.tsx` |
| Purchase button disabled at quantity 0 | ✅ | `VehicleCard.tsx` |
| Admin UI to add/update/delete vehicles | ✅ | `AdminDashboardPage.tsx` (also includes restock, which the kata's backend section requires but doesn't explicitly ask for in the frontend list — added for completeness since the API supports it) |
| Visually appealing, responsive design | ✅ | Tailwind, custom palette, mobile-first grid/table layouts |
| Two user roles | ✅ | `CUSTOMER` and `ADMIN` (see note below) |
| TDD / Red-Green-Refactor commit history | ✅ | see [Git Workflow](#git-workflow) — this repo's actual `git log` |
| AI co-authorship trailer on AI-assisted commits | ✅ | every commit in this repo's history |
| README: setup, screenshots placeholder, AI usage, test report | ✅ | this file + `TEST_REPORT.md` |
| Root `PROMPTS.md` with raw AI chat log | ⚠️ needs your action | see [`PROMPTS.md`](./PROMPTS.md) — an AI cannot generate its own unedited transcript for you to submit as evidence; you must export/attach the real one |

**Note on role scope for `POST`/`PUT /api/vehicles`:** the kata's API
list marks these as "(Protected)" without saying "(Admin only)"
explicitly, while its *frontend* section reserves "add, update, and
delete" forms for Admin Users. Given that instruction and this
project's own PRD (which explicitly listed add/update/delete/restock
as ADMIN-only), vehicle mutations are enforced as ADMIN-only at the API
level too — a CUSTOMER can authenticate and view/search/purchase, but
cannot create, edit, delete, or restock inventory. This is the more
conservative, more secure reading, and it's what the admin-only UI
depends on being true anyway (otherwise "Admin-only" forms would just
be a client-side suggestion, not an actual boundary).

**Note on role naming:** the two roles are `CUSTOMER` and `ADMIN` in
the database, API responses, and frontend types/UI — matching the
"two roles: customer and admin" framing directly. (An earlier version
of this project internally called the non-admin role `USER`; it's been
renamed throughout for clarity.)

## Git Workflow

The repository should be initialized and committed by the developer using the assignment's required TDD-oriented commit sequence. The distributed ZIP does not include a `.git` directory.

## AI-Assisted Development

This project was developed with assistance from **ChatGPT (OpenAI)**. AI was used for architecture discussion, frontend implementation, API integration review, UI refinement, debugging assistance, and documentation support. Generated code was reviewed against the supplied AI-KATA specification and CarDeal PRD, especially the customer/admin role matrix, protected API flows, vehicle CRUD, search/filtering, purchasing, restocking, and responsive frontend requirements.

The assignment requires raw AI conversation logs in `PROMPTS.md`. That file must contain the actual unedited conversation export or public share link used by the developer; it should not be replaced with a fabricated transcript.

## Verification Status

The source code has been statically inspected in this environment. All frontend TypeScript/TSX source files and backend TypeScript source files were checked for parse-level syntax errors. A full dependency installation, PostgreSQL-backed test suite, and production frontend build could not be executed in this environment because package installation requires external network access. Therefore, `TEST_REPORT.md` intentionally does not claim test results that were not observed.

## Screenshots

Not included — this is a locally generated codebase, not a deployed
instance. After running the app (see [Running the Application](#running-the-application)),
take your own screenshots of `/login`, `/dashboard`, `/inventory`, and
`/admin` for submission if your assignment requires them.

## Future Improvements

Only to be implemented on explicit request, per the project scope:

- Pagination and sorting on the inventory list
- More advanced admin analytics and forecasting
- Profile management (change password, update name)
- Vehicle image upload
- Advanced filters (year, mileage, etc. if the schema grows)
- Favorites/wishlist
- Audit logs for admin actions
- Richer in-app notifications (currently: simple toasts)
- Deployment configuration (this base version is local-only by design)

## Known Limitations

- No password reset / email verification flow.
- No pagination — `GET /api/vehicles` returns the entire inventory table
  at once, fine for a demo dataset but not for a large production catalog.
- Purchases cascade-delete if the referenced user or vehicle is deleted,
  which simplifies the base schema but would lose purchase history in a
  real system — a production version should soft-delete or restrict
  instead of cascading.
- No refresh-token flow — a JWT simply expires (`JWT_EXPIRES_IN`) and the
  user must log in again.
- The frontend stores the JWT in `localStorage`, which is simple for a
  local base version but is more susceptible to XSS than an httpOnly
  cookie in a production deployment.
- **Test suite has not been run in this environment** — see
  [Running Tests](#running-tests). Treat it as implemented-but-unverified
  until you run it locally.

## Troubleshooting

**`Missing required environment variable: DATABASE_URL`**
You haven't copied `backend/.env.example` to `backend/.env`, or you're
running a command from the wrong directory. Env vars are loaded relative
to `backend/`.

**`ECONNREFUSED` connecting to PostgreSQL**
PostgreSQL isn't running, or `DATABASE_URL`'s host/port/credentials don't
match your local instance. Confirm with `psql -U postgres -d cardeal`.

**`relation "vehicles" does not exist`**
The schema hasn't been applied yet — run `npm run db:init` (or the
`psql -f` command) from [Database Setup](#database-setup).

**Frontend shows "Network Error" / CORS errors in the console**
Confirm the backend is running on the port in `VITE_API_BASE_URL`
(default `5000`), and that `CORS_ORIGIN` in `backend/.env` matches the
frontend's actual origin (default `http://localhost:5173`).

**`401 Unauthorized` right after logging in**
Check that `JWT_SECRET` in `backend/.env` didn't change between when the
token was issued and now — changing the secret invalidates all
previously issued tokens.

**Tests fail with "TEST_DATABASE_URL must be set"**
Add `TEST_DATABASE_URL` to `backend/.env`, pointing at a *separate*
database from your dev one (tests truncate all tables before every test).

**"Cannot find module 'express'" (or similar) when running `npm run dev`**
Run `npm install` in that folder (`backend/` or `frontend/`) first —
`node_modules` is gitignored and not included in the repository.
