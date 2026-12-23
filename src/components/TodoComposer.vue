<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  add: [text: string]
}>()

const draft = ref('')

function submitTodo() {
  const text = draft.value.trim()
  if (!text) return

  emit('add', text)
  draft.value = ''
}
</script>

<template>
  <form class="composer" @submit.prevent="submitTodo">
    <label class="sr-only" for="new-todo">Новая задача</label>
    <input
      id="new-todo"
      v-model="draft"
      class="composer-input"
      type="text"
      maxlength="140"
      placeholder="Добавить задачу…"
      autocomplete="off"
    />
    <button class="add-button" type="submit" :disabled="!draft.trim()">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
        <path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
      </svg>
      <span>Добавить</span>
    </button>
  </form>
</template>
