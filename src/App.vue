<script setup lang="ts">
import { computed, ref } from 'vue'
import TodoComposer from './components/TodoComposer.vue'
import TodoFilters from './components/TodoFilters.vue'
import TodoItem from './components/TodoItem.vue'
import TodoListsSidebar from './components/TodoListsSidebar.vue'
import { useTodos } from './composables/useTodos'
import type { TodoFilter } from './types/todo'
import { formatCount } from './utils/formatCount'

const {
  lists,
  selectedListId,
  activeList,
  todos,
  activeCount,
  completedCount,
  addTodo,
  toggleTodo,
  removeTodo,
  selectList,
  createList,
  renameList,
  deleteList,
} = useTodos()

const activeFilter = ref<TodoFilter>('all')
const formattedDate = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())

const totalCount = computed(() => todos.value.length)
const activeListName = computed(() => activeList.value?.name ?? 'Мои задачи')
const progress = computed(() =>
  totalCount.value ? Math.round((completedCount.value / totalCount.value) * 100) : 0,
)
const visibleTodos = computed(() => {
  if (activeFilter.value === 'active') return todos.value.filter((todo) => !todo.completed)
  if (activeFilter.value === 'completed') return todos.value.filter((todo) => todo.completed)
  return todos.value
})

const emptyTitle = computed(() => {
  if (activeFilter.value === 'active' && totalCount.value) return 'Активных задач нет'
  if (activeFilter.value === 'completed' && totalCount.value) return 'Пока ничего не завершено'
  return 'Список пока пуст'
})

const emptyDescription = computed(() => {
  if (activeFilter.value === 'active' && totalCount.value) {
    return 'Можно немного выдохнуть или добавить следующий шаг.'
  }
  if (activeFilter.value === 'completed' && totalCount.value) {
    return 'Отмечайте выполненные задачи, и они появятся здесь.'
  }
  return 'Добавьте первую задачу'
})

const capitalizedDate =
  formattedDate.charAt(0).toLocaleUpperCase('ru-RU') + formattedDate.slice(1)
const activeCountLabel = computed(
  () => `${formatCount(activeCount.value, ['задача', 'задачи', 'задач'])} в работе`,
)
const totalCountLabel = computed(() =>
  formatCount(totalCount.value, ['элемент', 'элемента', 'элементов']),
)

function changeList(id: string) {
  selectList(id)
  activeFilter.value = 'all'
}

function addList(name: string) {
  createList(name)
  activeFilter.value = 'all'
}

function removeList(id: string) {
  deleteList(id)
  activeFilter.value = 'all'
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#main" aria-label="todo — список задач">
        todo
      </a>
    </header>

    <div class="workspace">
      <TodoListsSidebar
        :lists="lists"
        :selected-list-id="selectedListId"
        :active-count="activeCount"
        :completed-count="completedCount"
        :progress="progress"
        @select="changeList"
        @create="addList"
        @rename="renameList"
        @delete="removeList"
      />

      <main id="main" class="main-content">
        <div class="page-heading">
          <div>
            <p class="page-date">{{ capitalizedDate }}</p>
            <h1>{{ activeListName }}</h1>
          </div>
          <div class="task-total" aria-live="polite">
            <span class="task-total-value">{{ activeCount }}</span>
            <span>{{ activeCountLabel }}</span>
          </div>
        </div>

        <section class="todo-panel" aria-label="Список задач">
          <div class="panel-topline">
            <span class="panel-indicator" aria-hidden="true"></span>
            <span>Ваш список</span>
          </div>

          <div class="composer-wrap">
            <TodoComposer @add="addTodo" />
            <p class="composer-hint">Нажмите Enter, чтобы добавить задачу</p>
          </div>

          <div class="list-toolbar">
            <TodoFilters
              v-model="activeFilter"
              :active-count="activeCount"
              :completed-count="completedCount"
            />
            <span class="toolbar-summary">{{ totalCountLabel }}</span>
          </div>

          <TransitionGroup
            v-if="visibleTodos.length"
            name="todo"
            tag="ul"
            class="todo-list"
            aria-label="Задачи"
          >
            <TodoItem
              v-for="todo in visibleTodos"
              :key="todo.id"
              :todo="todo"
              @toggle="toggleTodo"
              @remove="removeTodo"
            />
          </TransitionGroup>

          <div v-else class="empty-state">
            <div class="empty-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <rect x="7.25" y="5.25" width="17.5" height="21.5" rx="2.5" stroke="currentColor" stroke-width="1.5" />
                <path d="M12 12h8M12 16h8M12 20h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                <path d="M11 5.5V3.75h10V5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </div>
            <h2>{{ emptyTitle }}</h2>
            <p>{{ emptyDescription }}</p>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>
