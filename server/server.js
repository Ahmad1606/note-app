import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import db, { toObjects } from './db.js'

const app = express()
const PORT = process.env.PORT || 3000
const MAX_TITLE = 200
const MAX_CONTENT = 100_000

app.use(cors())
app.use(express.json({ limit: '1mb' }))

// ---------- Helpers ----------
function validate(body) {
  const { title, content } = body ?? {}
  if (typeof title !== 'string' || !title.trim()) return 'Title is required'
  if (title.length > MAX_TITLE) return `Title must be ${MAX_TITLE} characters or less`
  if (content !== undefined && typeof content !== 'string') return 'Content must be text'
  if ((content || '').length > MAX_CONTENT) return 'Content is too long'
  return null
}

async function findNote(id) {
  const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [id] })
  return toObjects(result)[0]
}

// ---------- READ all (optional ?search=) ----------
app.get('/api/notes', async (req, res) => {
  const search = (req.query.search || '').trim()
  const result = search
    ? await db.execute({
        sql: `SELECT * FROM notes
              WHERE title LIKE ? OR content LIKE ?
              ORDER BY updated_at DESC, id DESC`,
        args: [`%${search}%`, `%${search}%`]
      })
    : await db.execute('SELECT * FROM notes ORDER BY updated_at DESC, id DESC')
  res.json(toObjects(result))
})

// ---------- READ one ----------
app.get('/api/notes/:id', async (req, res) => {
  const note = await findNote(req.params.id)
  if (!note) return res.status(404).json({ error: 'Note not found' })
  res.json(note)
})

// ---------- CREATE ----------
app.post('/api/notes', async (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ error })

  const { title, content = '' } = req.body
  const result = await db.execute({
    sql: 'INSERT INTO notes (title, content) VALUES (?, ?) RETURNING *',
    args: [title.trim(), content]
  })
  res.status(201).json(toObjects(result)[0])
})

// ---------- UPDATE ----------
app.put('/api/notes/:id', async (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ error })

  const { title, content = '' } = req.body
  const result = await db.execute({
    sql: `UPDATE notes SET title = ?, content = ?, updated_at = datetime('now')
          WHERE id = ? RETURNING *`,
    args: [title.trim(), content, req.params.id]
  })
  const note = toObjects(result)[0]
  if (!note) return res.status(404).json({ error: 'Note not found' })
  res.json(note)
})

// ---------- DELETE ----------
app.delete('/api/notes/:id', async (req, res) => {
  const result = await db.execute({ sql: 'DELETE FROM notes WHERE id = ?', args: [req.params.id] })
  if (result.rowsAffected === 0) return res.status(404).json({ error: 'Note not found' })
  res.status(204).end()
})

// ---------- Serve the built Vue app (production / Docker) ----------
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = process.env.CLIENT_DIST || path.join(__dirname, '..', 'client', 'dist')

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  // Any other GET that isn't an API call → send index.html (lets Vue handle it)
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// ---------- Errors ----------
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server' })
})

// 0.0.0.0 = accept connections from outside the container
app.listen(PORT, '0.0.0.0', () => console.log(`Notes app running on http://localhost:${PORT}`))
