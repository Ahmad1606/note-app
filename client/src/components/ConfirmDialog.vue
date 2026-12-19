<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

defineProps({
  title: String,
  message: String,
  confirmText: { type: String, default: 'Confirm' }
})

const emit = defineEmits(['confirm', 'cancel'])
const cancelBtn = ref(null)

function onKey(e) {
  if (e.key === 'Escape') emit('cancel')
}

onMounted(() => {
  cancelBtn.value?.focus()
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="backdrop" @click.self="emit('cancel')">
    <div class="dialog" role="alertdialog" aria-modal="true">
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
      <div class="buttons">
        <button ref="cancelBtn" class="btn-ghost" @click="emit('cancel')">Cancel</button>
        <button class="btn-danger" @click="emit('confirm')">{{ confirmText }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(28, 25, 23, 0.35);
  backdrop-filter: blur(3px);
  display: grid;
  place-items: center;
  padding: 20px;
  animation: fade 0.15s ease;
}
.dialog {
  background: var(--paper);
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  max-width: 400px;
  box-shadow: var(--shadow-lg);
  animation: pop 0.2s ease;
}
h2 { font-size: 18px; font-weight: 600; word-break: break-word; }
p { color: var(--muted); margin: 8px 0 22px; line-height: 1.5; font-size: 15px; }
.buttons { display: flex; justify-content: flex-end; gap: 8px; }

@keyframes fade { from { opacity: 0; } }
@keyframes pop { from { opacity: 0; transform: scale(0.96) translateY(6px); } }
</style>