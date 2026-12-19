import { createClient } from '@libsql/client'

// Where the data lives:
//   • Turso (Vercel):  TURSO_DATABASE_URL = libsql://your-db.turso.io  + TURSO_AUTH_TOKEN
//   • Local file:      DATABASE_URL = file:notes.db   (the default)
// On Vercel without Turso, only /tmp is writable (temporary — data is lost on restart)
const fallbackUrl = process.env.VERCEL ? 'file:/tmp/notes.db' : 'file:notes.db'

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || fallbackUrl,
  authToken: process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN
})

// Create the table the first time the app runs
await db.execute(`
  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    content    TEXT    NOT NULL DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`)

// Add a welcome note if the table is empty
const { rows } = await db.execute('SELECT COUNT(*) AS count FROM notes')
if (Number(rows[0].count) === 0) {
  await db.execute({
    sql: 'INSERT INTO notes (title, content) VALUES (?, ?)',
    args: [
      'Welcome to Notes 👋',
      'This is your first note.\n\n' +
        '• Click "New note" to create one\n' +
        '• Click any note in the sidebar to open and edit it\n' +
        '• Press Ctrl+S (or Cmd+S) to save\n' +
        '• Use the trash icon to delete'
    ]
  })
}

// Turn libSQL result rows into plain objects (so res.json() works)
export function toObjects(result) {
  return result.rows.map((row) =>
    Object.fromEntries(result.columns.map((col) => [col, row[col]]))
  )
}

export default db
