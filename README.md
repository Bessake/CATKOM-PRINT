# CATKOM-PRINT

Printing Management System for **CATKOM PRINTS VENTURES**.

A full-stack web application for managing print jobs: capture customer orders,
estimate pricing, and track each job through its lifecycle (pending → printing →
ready → completed).

## Tech stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 18 + Vite                     |
| Backend  | Node.js + Express                   |
| Storage  | SQLite (via `better-sqlite3`)       |
| Tooling  | npm workspaces, `concurrently`      |

## Project structure

```
.
├── client/            # React + Vite single-page app
├── server/            # Express REST API + SQLite persistence
├── .cursor/           # Cloud Agent environment configuration
└── package.json       # npm workspaces root
```

## Getting started

Requires Node.js 20+ (developed on Node 22).

```bash
npm install          # install all workspace dependencies
npm run dev          # start API (:3001) and web app (:5173) together
```

Then open http://localhost:5173.

Run the two services independently if preferred:

```bash
npm run dev:server   # backend only  -> http://localhost:3001
npm run dev:client   # frontend only -> http://localhost:5173
```

## Scripts

| Command             | Description                                      |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Run backend and frontend concurrently            |
| `npm run build`     | Build the production frontend bundle             |
| `npm start`         | Run the backend API in production mode           |
| `npm test`          | Run the backend unit tests (`node --test`)       |

## API

Base URL: `http://localhost:3001`

| Method   | Endpoint          | Description                          |
| -------- | ----------------- | ------------------------------------ |
| `GET`    | `/api/health`     | Health check                         |
| `GET`    | `/api/stats`      | Aggregate counts and revenue         |
| `GET`    | `/api/jobs`       | List print jobs (`?status=` filter)  |
| `GET`    | `/api/jobs/:id`   | Fetch a single job                   |
| `POST`   | `/api/jobs`       | Create a print job                   |
| `PATCH`  | `/api/jobs/:id`   | Update a job's status                |
| `DELETE` | `/api/jobs/:id`   | Delete a job                         |

The SQLite database is created automatically at `server/data/catkom.db`
(override with the `CATKOM_DB_PATH` environment variable).
