<script setup lang="ts">
import { formatTaskDate } from '../utils/formatTaskDate'
import type { Todo } from '../types/todo'

defineProps<{
  todo: Todo
}>()

const emit = defineEmits<{
  toggle: [id: string]
  remove: [id: string]
}>()
</script>

<template>
  <li class="todo-row" :class="{ 'todo-row-completed': todo.completed }">
    <button
      class="todo-check"
      type="button"
      role="checkbox"
      :aria-checked="todo.completed"
      :aria-label="todo.completed ? `Вернуть задачу «${todo.text}» в активные` : `Отметить задачу «${todo.text}» выполненной`"
      @click="emit('toggle', todo.id)"
    >
      <svg v-if="todo.completed" aria-hidden="true" viewBox="0 0 16 16" fill="none">
        <path d="m4 8.2 2.45 2.45L12 5.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <span class="todo-text">{{ todo.text }}</span>
    <time class="todo-date" :datetime="new Date(todo.createdAt).toISOString()">
      {{ formatTaskDate(todo.createdAt) }}
    </time>
    <button
      class="remove-button"
      type="button"
      :aria-label="`Удалить задачу «${todo.text}»`"
      @click="emit('remove', todo.id)"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
        <path d="M3.25 4.5h9.5M6 4.5V3.25h4V4.5m-5.5 0 .45 8.25h6.1l.45-8.25M6.5 6.5v4m3-4v4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
  </li>
</template>
