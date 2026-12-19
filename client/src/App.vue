<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useNotesStore } from './stores/notes'
import NoteSidebar from './components/NoteSidebar.vue'
import NoteEditor from './components/NoteEditor.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'

const store = useNotesStore()

// The note waiting to be deleted (null = no dialog)
const noteToDelete = ref(null)

async function confirmDelete() {
  await store.deleteNote(noteToDelete.value.id)
  noteToDelete.value = null
}

// Keyboard shortcuts
function onKeydown(e) {
  const mod = e.ctrlKey || e.metaKey   // Ctrl on Windows, Cmd on Mac

  if (mod && e.key.toLowerCase() === 's') {
    e.preventDefault()
    store.saveNote()
  }

  if (mod && e.altKey && e.key.toLowerCase() === 'n') {
    e.preventDefault()
    store.createNote()
  }
}

// Warn before closing the tab with unsaved changes
function onBeforeUnload(e) {
  if (store.isDirty) e.preventDefault()
}

onMounted(() => {
  store.fetchNotes()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
})
</script>

<template>
  <div class="layout" :class="{ 'has-selection': store.selectedNote }">
    <NoteSidebar @request-delete="noteToDelete = $event" />
    <NoteEditor @request-delete="noteToDelete = $event" />
  </div>

  <ConfirmDialog
    v-if="noteToDelete"
    :title="`Delete “${noteToDelete.title}”?`"
    message="This note will be permanently removed. This can't be undone."
    confirm-text="Delete"
    @confirm="confirmDelete"
    @cancel="noteToDelete = null"
  />

  <Transition name="toast">
    <div v-if="store.toast" class="toast" :class="store.toast.type" role="status">
      {{ store.toast.message }}
    </div>
  </Transition>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  height: 100vh;
  height: 100dvh;
}

.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ink);
  color: var(--paper);
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: var(--shadow-lg);
  z-index: 100;
}
.toast.error { background: var(--danger); color: white; }

.toast-enter-active,
.toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translate(-50%, 12px); }
/* Phones: show either the list or the editor */
@media (max-width: 760px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .layout :deep(.editor) {
    display: none;
  }
  .layout.has-selection :deep(.sidebar) {
    display: none;
  }
  .layout.has-selection :deep(.editor) {
    display: flex;
  }
}
</style>