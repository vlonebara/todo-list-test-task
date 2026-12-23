<script setup lang="ts">
import type { TodoFilter } from '../types/todo'

defineProps<{
  modelValue: TodoFilter
  activeCount: number
  completedCount: number
}>()

const emit = defineEmits<{
  'update:modelValue': [filter: TodoFilter]
}>()

const filters: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Готово' },
]
</script>

<template>
  <nav class="filter-tabs" aria-label="Фильтр задач">
    <button
      v-for="filter in filters"
      :key="filter.value"
      class="filter-tab"
      :class="{ 'filter-tab-active': modelValue === filter.value }"
      type="button"
      :aria-pressed="modelValue === filter.value"
      @click="emit('update:modelValue', filter.value)"
    >
      <span>{{ filter.label }}</span>
      <span class="filter-count">
        {{ filter.value === 'active' ? activeCount : filter.value === 'completed' ? completedCount : activeCount + completedCount }}
      </span>
    </button>
  </nav>
</template>
