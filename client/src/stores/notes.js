import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useNotesStore = defineStore('notes', () => {
  // ================= STATE =================
  const notes = ref([])          // all notes from the server
  const selectedId = ref(null)   // id of the open note (null = none)
  const search = ref('')         // text in the search box
  const loading = ref(true)      // true while loading the list
  const saving = ref(false)      // true while saving
  const toast = ref(null)        // popup message: { message, type }

  // A COPY of the open note that the editor changes
  const draft = ref({ title: '', content: '' })

  // ================= GETTERS =================
  const selectedNote = computed(
    () => notes.value.find((n) => n.id === selectedId.value) || null
  )

  const isDirty = computed(() => {
    const n = selectedNote.value
    if (!n) return false
    return draft.value.title !== n.title || draft.value.content !== n.content
  })

  // ================= HELPERS =================
  let toastTimer
  function showToast(message, type = 'success') {
    toast.value = { message, type }
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast.value = null), 2500)
  }

  function loadDraft(note) {
    draft.value = note
      ? { title: note.title, content: note.content }
      : { title: '', content: '' }
  }

  // ================= ACTIONS (CRUD) =================

  // READ
  async function fetchNotes() {
    loading.value = true
    try {
      notes.value = await api.list(search.value)
    } catch (e) {
      showToast(e.message, 'error')
    } finally {
      loading.value = false
    }
  }

  // Open a note (save the current one first if it has changes)
  async function selectNote(id) {
    if (id === selectedId.value) return
    if (isDirty.value) await saveNote({ quiet: true })
    selectedId.value = id
    loadDraft(selectedNote.value)
  }

  // CREATE
  async function createNote() {
    if (isDirty.value) await saveNote({ quiet: true })
    try {
      const note = await api.create({ title: 'Untitled note', content: '' })
      search.value = ''
      notes.value.unshift(note)
      selectedId.value = note.id
      loadDraft(note)
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  // UPDATE
  async function saveNote({ quiet = false } = {}) {
    const n = selectedNote.value
    if (!n || !isDirty.value) return
    if (!draft.value.title.trim()) {
      showToast('Title cannot be empty', 'error')
      return
    }
    saving.value = true
    try {
      const updated = await api.update(n.id, draft.value)
      notes.value = [updated, ...notes.value.filter((x) => x.id !== n.id)]
      if (selectedId.value === n.id) loadDraft(updated)
      if (!quiet) showToast('Note saved')
    } catch (e) {
      showToast(e.message, 'error')
    } finally {
      saving.value = false
    }
  }

  // DELETE
  async function deleteNote(id) {
    try {
      await api.remove(id)
      notes.value = notes.value.filter((n) => n.id !== id)
      if (selectedId.value === id) {
        selectedId.value = null
        loadDraft(null)
      }
      showToast('Note deleted')
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  function closeNote() {
    selectedId.value = null
    loadDraft(null)
  }

  // Everything returned here can be used by components
  return {
    notes, selectedId, search, loading, saving, toast, draft,
    selectedNote, isDirty,
    fetchNotes, selectNote, createNote, saveNote, deleteNote, closeNote, showToast
  }
})