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

Vercel runs the `Dockerfile` as a container. Its disk is **not permanent**, so the
deployed app stores notes in **Turso** (hosted SQLite — same SQL, same code).

1. **Push this project to GitHub.**
2. On **vercel.com → Add New → Project**, import the repository.
   Vercel detects the root `Dockerfile` and uses the **Container** preset.
3. Before or after the first deploy, open the project → **Storage** →
   **Turso Cloud** → create a database and connect it to the project.
   This adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` automatically.
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the app picks up the variables.
5. Open your `*.vercel.app` URL. 🎉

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
