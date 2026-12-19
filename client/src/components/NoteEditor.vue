<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useNotesStore } from '../stores/notes'
import { timeAgo, fullDate } from '../utils'

const store = useNotesStore()
const emit = defineEmits(['request-delete'])

// A reference to the title <input> element
const titleInput = ref(null)

// Word count
const words = computed(() => {
  const text = store.draft.content.trim()
  return text ? text.split(/\s+/).length : 0
})

// When a brand-new note opens, put the cursor in the title and select it
watch(
  () => store.selectedId,
  async () => {
    await nextTick()
    const note = store.selectedNote
    if (note && note.title === 'Untitled note' && !note.content) {
      titleInput.value?.focus()
      titleInput.value?.select()
    }
  }
)
</script>

<template>
  <main class="editor">
    <!-- A note is open -->
    <template v-if="store.selectedNote">
      <header class="toolbar">
        <button class="icon-btn back" @click="store.closeNote()" title="Back">←</button>

        <span class="status" :class="{ dirty: store.isDirty }">
          <template v-if="store.saving">Saving…</template>
          <template v-else-if="store.isDirty">● Unsaved changes</template>
          <template v-else>Saved · edited {{ timeAgo(store.selectedNote.updated_at) }}</template>
        </span>

        <div class="actions">
          <button
            class="icon-btn"
            title="Delete note"
            @click="emit('request-delete', store.selectedNote)"
          >
            🗑
          </button>
          <button
            class="btn-primary"
            :disabled="!store.isDirty || store.saving"
            @click="store.saveNote()"
          >
            Save
          </button>
        </div>
      </header>

      <div class="page">
        <input
          ref="titleInput"
          v-model="store.draft.title"
          class="title"
          placeholder="Note title"
          maxlength="200"
        />
        <p class="meta">Created {{ fullDate(store.selectedNote.created_at) }}</p>
        <textarea
          v-model="store.draft.content"
          class="content"
          placeholder="Start writing…"
        ></textarea>
      </div>

      <footer class="footer">
        {{ words }} {{ words === 1 ? 'word' : 'words' }} · {{ store.draft.content.length }} characters
      </footer>
    </template>

    <!-- No note open -->
    <div v-else class="empty">
      <div class="empty-icon">✦</div>
      <h2>Select a note</h2>
      <p>Choose a note from the sidebar, or create a new one.</p>
      <button class="btn-primary" @click="store.createNote()">Create a note</button>
    </div>
  </main>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--paper);
}

/* Toolbar */
.toolbar {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 28px;
  border-bottom: 1px solid var(--line);
}
.back { display: none; }
.status { flex: 1; font-size: 13px; color: var(--faint); }
.status.dirty { color: var(--accent); font-weight: 500; }
.actions { display: flex; align-items: center; gap: 8px; }

/* Writing area */
.page {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 40px 32px 0;
  min-height: 0;
}
.title {
  font-family: var(--serif);
  font-size: 38px;
  font-weight: 600;
  line-height: 1.15;
  border: 0; outline: 0; background: transparent; color: var(--ink);
  width: 100%;
}
.meta { font-size: 13px; color: var(--faint); margin: 10px 0 24px; }
.content {
  flex: 1;
  width: 100%;
  border: 0; outline: 0; resize: none; background: transparent;
  font: inherit; font-size: 17px; line-height: 1.75; color: var(--ink-2);
  padding-bottom: 40px;
}
.title::placeholder, .content::placeholder { color: var(--faint); }

/* Footer */
.footer {
  font-size: 12px; color: var(--faint);
  padding: 10px 28px;
  border-top: 1px solid var(--line);
  text-align: right;
}

/* Empty state */
.empty {
  flex: 1;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; text-align: center; padding: 24px; color: var(--muted);
}
.empty-icon {
  width: 64px; height: 64px; border-radius: 20px;
  display: grid; place-items: center;
  background: var(--accent-soft); color: var(--accent);
  font-size: 28px; margin-bottom: 8px;
}
.empty h2 { font-family: var(--serif); font-size: 24px; color: var(--ink); }
.empty .btn-primary { margin-top: 10px; }
@media (max-width: 760px) {
  .toolbar { padding: 10px 14px; }
  .back { display: grid; }
  .page { padding: 24px 20px 0; }
  .title { font-size: 28px; }
  .footer { padding: 10px 20px; }
}
</style>