# mern-template

A MERN + TypeScript starting point with the "boring infrastructure" already wired up — JWT
auth, password hashing, validation, error handling, linting, and Docker — so interview time
goes to the actual problem instead of setup.

## Stack

- **Backend**: Express 5, TypeScript, MongoDB via Mongoose, Zod validation, JWT + bcryptjs auth
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack Query, Axios, React Hook Form + Zod
- **Tooling**: ESLint, Prettier, Husky + lint-staged, Docker / docker-compose

`backend/` and `frontend/` are two independent apps (their own `package.json`, `node_modules`,
`tsconfig.json`) — not an npm workspaces monorepo. The root `package.json` exists only to hold
Husky/lint-staged/Prettier for the shared pre-commit hook.

## Project structure

```
mern-template/
├── docker-compose.yml       # mongo + backend + frontend, for zero-setup local runs
├── backend/                 # Express API — see backend/src for routes/controllers/models
└── frontend/                # React app — see frontend/src for pages/components/hooks
```

## Prerequisites

- Node.js 22+ and npm
- Docker (optional, but recommended — skips installing MongoDB locally)

## Quick start (Docker — recommended)

This spins up MongoDB, the backend, and the frontend together with one command.

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

- Frontend: http://localhost:8081
- Backend: http://localhost:5000/api/health

`frontend/.env` is not needed for this path — `VITE_API_URL` is passed as a Docker build arg in
`docker-compose.yml`. `MONGO_URI` and `CORS_ORIGIN` in `backend/.env` are automatically
overridden by `docker-compose.yml` to the correct in-network values, so you don't need to edit
them yourself — just make sure `JWT_SECRET` is set.

To stop: `docker compose down` (add `-v` to also wipe the MongoDB volume — see
[Resetting data](#resetting-data)).

## Quick start (without Docker)

1. Start MongoDB locally — either install it, or run just the database via Docker:
   ```bash
   docker run -d --name mern-mongo -p 27017:27017 mongo:7
   ```
2. Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Frontend (in a separate terminal):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Visit http://localhost:5173

## Environment variables

### `backend/.env`

| Variable         | Description                                              | Local dev default                         |
| ---------------- | -------------------------------------------------------- | ----------------------------------------- |
| `NODE_ENV`       | `development` \| `production` \| `test`                  | `development`                             |
| `PORT`           | Port the API listens on                                  | `5000`                                    |
| `MONGO_URI`      | MongoDB connection string                                | `mongodb://localhost:27017/mern_template` |
| `CORS_ORIGIN`    | Origin allowed to call the API (must match the frontend) | `http://localhost:5173`                   |
| `JWT_SECRET`     | Secret used to sign JWTs — **change this**               | _(none — required)_                       |
| `JWT_EXPIRES_IN` | JWT lifetime (e.g. `7d`, `1h`)                           | `7d`                                      |

### `frontend/.env`

| Variable       | Description                            | Local dev default           |
| -------------- | -------------------------------------- | --------------------------- |
| `VITE_API_URL` | Base URL the frontend calls the API on | `http://localhost:5000/api` |

## Scripts

Run from within `backend/` or `frontend/`:

| Script              | Backend                     | Frontend                     |
| ------------------- | --------------------------- | ---------------------------- |
| `npm run dev`       | Start with hot reload (tsx) | Start Vite dev server        |
| `npm run build`     | Compile TypeScript          | Typecheck + production build |
| `npm start`         | Run compiled output         | —                            |
| `npm run preview`   | —                           | Preview the production build |
| `npm run lint`      | ESLint                      | ESLint                       |
| `npm run typecheck` | `tsc --noEmit`              | `tsc -b --noEmit`            |

## Authentication

JWT access token (`Authorization: Bearer <token>`), no refresh tokens or roles — deliberately
kept simple. On register/login the frontend stores the token in `localStorage`; an Axios
interceptor attaches it to every request and clears it on a `401` response.

## Example resource: Tasks

`Task` (title, description, status, priority, owned by the authenticated user) demonstrates a
full authenticated CRUD flow end to end — backend model/validation/routes and frontend
TanStack Query hooks/components. Use it as the pattern to copy for a new resource.

## Docker details

`docker-compose.yml` runs three services:

- `mongo` — `mongo:7` with a named volume (`mongo_data`) for persistence, no auth (local/demo use only)
- `backend` — built from `backend/Dockerfile`, waits for Mongo's healthcheck
- `frontend` — built from `frontend/Dockerfile` (Vite build → nginx with SPA fallback routing), waits for the backend's healthcheck

### Resetting data

```bash
docker compose down       # stop, keep data
docker compose down -v    # stop and wipe the MongoDB volume
```

## Troubleshooting

- **`Invalid environment variables` on backend startup** — a required var (e.g. `JWT_SECRET`,
  `MONGO_URI`) is missing from `backend/.env`. Copy it from `.env.example` if you haven't.
- **CORS errors in the browser console** — `CORS_ORIGIN` in `backend/.env` doesn't match the
  origin the frontend is actually served from.
- **`docker compose up` fails immediately on `backend`** — make sure `backend/.env` exists
  (`cp backend/.env.example backend/.env`); `env_file` requires the file to be present.
- **Port already in use** — something else on your machine is already using `5000`, `5173`,
  `8081`, or `27017`. Stop it, or change the relevant port mapping.

## What's intentionally not included

This template stops at "boring infrastructure" and deliberately excludes anything that adds
architectural complexity beyond what an interview needs: OAuth, Redis, Socket.io, Swagger/
OpenAPI, GraphQL, CI/CD, Kubernetes, message queues, microservices, Prisma, background workers,
feature flags, RBAC, the repository pattern, clean-architecture layering, CQRS, event sourcing,
and automated tests. Add any of these per-interview if a specific problem calls for it.
