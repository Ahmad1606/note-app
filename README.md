# ✦ Notes — Vue + Node.js/Express + SQLite

A full-stack note manager with full CRUD (Create, Read, Update, Delete).

- **Frontend:** Vue 3 (`<script setup>`), Pinia, Vite — responsive, light/dark mode
- **Backend:** Node.js + Express REST API
- **Database:** SQLite via `@libsql/client` — a local file (`notes.db`) on your PC,
  or [Turso](https://turso.tech) (hosted SQLite) when deployed to Vercel
- **Bonus:** `Dockerfile` + `docker-compose.yml`

**Live demo:** _add your Vercel URL here_

---

## 1. Run locally (development)

Needs **Node.js 20+**. Open two terminals.

```bash
# Terminal 1 — backend (http://localhost:3000)
cd server
npm install
npm run dev
```

```bash
# Terminal 2 — frontend (open http://localhost:5173)
cd client
npm install
npm run dev
```

Vite forwards `/api/...` requests to the backend (`client/vite.config.js`).

## 2. Run with Docker (bonus)

Needs **Docker Desktop**. From the project root:

```bash
docker compose up --build
```

Open **http://localhost:3000**. Notes are stored in the `notes-data` volume, so they
survive `docker compose down` / rebuilds. To stop: `Ctrl+C`, then `docker compose down`.

Without compose:

```bash
docker build -t notes-app .
docker run -p 3000:80 -v notes-data:/app/data notes-app
```

## 3. Deploy to Vercel

The live site uses **Vercel Services** (`vercel.json`): the `client` folder is built
with Vite and served from Vercel's CDN, and the `server` folder runs as an Express
function. Requests to `/api/...` go to the server; everything else goes to the client.
(The `Dockerfile` is for running the app locally — Vercel doesn't use it here.)

Vercel's disk is **not permanent**, so the live app stores notes in **Turso**
(hosted SQLite — same SQL, same code).

1. Push this project to GitHub.
2. On **vercel.com → Add New → Project**, import the repository and deploy.
3. In the project, open **Storage → Turso Cloud**, create a database and connect it.
   This adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` automatically.
4. **Redeploy** so the app picks up the variables.

The table and a welcome note are created automatically on first start.

## Environment variables

| Variable | Purpose | Default |
|----------|---------|---------|
| `TURSO_DATABASE_URL` | Turso database URL (`libsql://…`) | — |
| `TURSO_AUTH_TOKEN` | Turso token | — |
| `DATABASE_URL` | Used when no Turso URL is set | `file:notes.db` |
| `PORT` | Server port | `3000` (`80` in Docker) |

## API

| Method | URL | Does |
|--------|-----|------|
| GET | `/api/notes?search=` | List notes (newest first) |
| GET | `/api/notes/:id` | Get one note |
| POST | `/api/notes` | Create `{ title, content }` |
| PUT | `/api/notes/:id` | Update `{ title, content }` |
| DELETE | `/api/notes/:id` | Delete a note |

## Project structure

```
vercel.json                              Vercel Services config
Dockerfile, docker-compose.yml, .dockerignore
server/
  db.js        SQLite (libSQL) connection + table setup
  server.js    Express REST API + serves the built Vue app
client/
  src/
    api.js               fetch() calls (async/await)
    stores/notes.js      Pinia store: state + CRUD actions
    App.vue              Layout, shortcuts, delete dialog, toasts
    components/          NoteSidebar, NoteEditor, ConfirmDialog
    utils.js, style.css
```

---

## Development Process

I used **Claude (AI assistant)** throughout this project — to learn Vue.js and
Node.js from scratch, to generate a first version, and to help with deployment.
Below are three examples of how I used it and what I changed.

### Example 1 — Generating the first version, then rebuilding it myself

**Prompt:**
> Build a web application for a file management system where users can manage
> text-based notes (e.g., title and content). The app should demonstrate basic CRUD
> (Create, Read, Update, Delete) functionality. You can opt for a clean, minimal UI
> or a fancy, visually stunning design to make it stand out.

**AI output:** A complete project — an Express REST API with SQLite, and a Vue 3
frontend using a Pinia store, a sidebar with search, an editor, a delete
confirmation dialog, toast messages, keyboard shortcuts and dark mode.

**What I changed / how I verified it:**
- I didn't just copy the finished project. I asked the AI to teach me how to build
  it **step by step**, and I rebuilt it myself in 10 stages (setup → database → API
  → connecting Vue → Pinia store → components → styling), testing each stage
  before moving on.
- I tested every API route with the VS Code REST Client (including error cases like
  an empty title → `400` and a missing note → `404`).
- I fixed the errors I hit along the way: running `npm` from the wrong folder
  (`ENOENT`), Pinia not being installed (`Failed to resolve import "pinia"`), and
  a store file in the wrong place.

**Why:** I wanted to understand every part of the code — how the store, the API
layer and the components work together — so I could explain and change it, not
just submit something generated.

### Example 2 — Deploying SQLite to Vercel

**Prompt:**
> can you create the docker and i want deploy it in vercel

**AI output:** A `Dockerfile` and `docker-compose.yml`, plus a warning that
**Vercel's file system isn't permanent**, so a local `notes.db` file would lose all
notes on every restart. It suggested switching from `better-sqlite3` to
`@libsql/client`, which works with a local SQLite file **and** with Turso
(hosted SQLite).

**What I changed / how I verified it:**
- I compared this with the task requirements first: SQLite is the preferred
  database, so I chose to keep SQLite (via Turso) instead of switching to MySQL.
- After the change, my API stopped working. I found that `package.json` had been
  updated but I hadn't run `npm install`, so `@libsql/client` was missing. I
  installed it and re-tested all CRUD operations locally — my existing notes were
  still there, because it's the same SQLite file format.

**Why:** It kept the preferred database (SQLite) while making the live deployment
actually keep its data. It also made every database call use `async/await`.

### Example 3 — Choosing how Vercel should run the app

**Prompt:** Vercel suggested a multi-service `vercel.json` (a Vite `client` service
and an Express `server` service). I gave it to the AI and asked it to configure the
project, then asked: *"did vercel read the docker?"*

**AI output:** It checked the config against my code — the `/api` prefix is kept
when requests reach Express, so my routes needed no changes, and no service
bindings were needed because the browser calls the API directly. It also added a
fallback so the server doesn't crash on Vercel before the database is connected.
It explained that with `vercel.json`, Vercel builds the services and **ignores the
Dockerfile**.

**What I changed / how I verified it:** I compared both options (Vercel Services vs.
the Dockerfile) and kept Services, because the Vue files are served from Vercel's
CDN. I kept the Dockerfile for running the app locally (the bonus requirement) and
documented the difference in this README.

**Why:** I wanted to understand *what* actually runs in production instead of
assuming the Dockerfile was used.
