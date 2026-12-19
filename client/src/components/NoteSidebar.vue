<script setup>
import { watch } from 'vue'
import { useNotesStore } from '../stores/notes'
import { timeAgo, preview } from '../utils'

const store = useNotesStore()
const emit = defineEmits(['request-delete'])

// Search the server once the user pauses typing (debounce)
let timer
watch(
  () => store.search,
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => store.fetchNotes(), 250)
  }
)
</script>

<template>
  <aside class="sidebar">
    <!-- Header -->
    <header class="sidebar-header">
      <div class="brand">
        <span class="logo">✦</span>
        <h1>Notes</h1>
        <span class="count">{{ store.notes.length }}</span>
      </div>
      <button class="btn-primary" @click="store.createNote()">+ New note</button>
    </header>

    <!-- Search -->
    <div class="search">
      <span>🔍</span>
      <input v-model="store.search" type="search" placeholder="Search notes…" />
    </div>

    <!-- List -->
    <div class="list">
      <!-- 1. Loading -->
      <div v-if="store.loading && !store.notes.length">
        <div v-for="i in 4" :key="i" class="skeleton"></div>
      </div>

      <!-- 2. Empty -->
      <div v-else-if="!store.notes.length" class="empty">
        <p v-if="store.search">No notes match “{{ store.search }}”.</p>
        <p v-else>No notes yet.<br />Create your first one!</p>
      </div>

      <!-- 3. Notes -->
      <TransitionGroup v-else name="list" tag="ul">
        <li
          v-for="note in store.notes"
          :key="note.id"
          class="note-item"
          :class="{ active: note.id === store.selectedId }"
          tabindex="0"
          @click="store.selectNote(note.id)"
          @keydown.enter="store.selectNote(note.id)"
        >
          <div class="note-top">
            <h3>
              {{ note.id === store.selectedId ? store.draft.title || 'Untitled' : note.title }}
            </h3>
            <button
              class="icon-btn delete"
              title="Delete note"
              @click.stop="emit('request-delete', note)"
            >
              🗑
            </button>
          </div>
          <p class="preview">{{ preview(note.content) }}</p>
          <span class="time">
            <span v-if="note.id === store.selectedId && store.isDirty" class="dot"></span>
            {{ timeAgo(note.updated_at) }}
          </span>
        </li>
      </TransitionGroup>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--paper-2);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.sidebar-header {
  padding: 22px 20px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand { display: flex; align-items: center; gap: 8px; }
.logo { color: var(--accent); font-size: 18px; }
h1 { font-family: var(--serif); font-size: 26px; font-weight: 600; }
.count {
  font-size: 12px; font-weight: 600; color: var(--muted);
  background: var(--line); padding: 2px 8px; border-radius: 999px;
}

.search {
  margin: 0 20px 12px;
  display: flex; align-items: center; gap: 8px;
  background: var(--paper); border: 1px solid var(--line);
  border-radius: 10px; padding: 0 12px;
}
.search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.search input {
  flex: 1; border: 0; outline: 0; background: transparent;
  padding: 10px 0; font: inherit; color: var(--ink);
}

.list { flex: 1; overflow-y: auto; padding: 4px 12px 20px; }
ul { list-style: none; position: relative; }

.note-item {
  position: relative;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  margin-bottom: 4px;
  transition: background 0.15s;
}
.note-item:hover { background: var(--paper); }
.note-item.active {
  background: var(--paper);
  border-color: var(--line);
  box-shadow: var(--shadow-sm);
}
.note-item.active::before {
  content: '';
  position: absolute; left: 0; top: 14px; bottom: 14px;
  width: 3px; border-radius: 0 3px 3px 0;
  background: var(--accent);
}

.note-top { display: flex; justify-content: space-between; gap: 8px; }
h3 {
  font-size: 15px; font-weight: 600;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.preview {
  font-size: 13.5px; color: var(--muted); margin-top: 4px; line-height: 1.45;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.time { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--faint); margin-top: 8px; }
.dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }

.delete { opacity: 0; margin: -6px -6px 0 0; }
.note-item:hover .delete,
.note-item.active .delete { opacity: 1; }

.empty { text-align: center; color: var(--muted); padding: 48px 16px; line-height: 1.6; }

.skeleton {
  height: 76px; border-radius: 12px; margin-bottom: 8px;
  background: linear-gradient(90deg, var(--line) 25%, var(--paper) 50%, var(--line) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }

.list-move, .list-enter-active, .list-leave-active { transition: all 0.25s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateX(-12px); }
.list-leave-active { position: absolute; width: 100%; }
@media (max-width: 760px) {
  .delete { opacity: 1; }
}
</style>