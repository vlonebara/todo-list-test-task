<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { MAIN_LIST_ID } from '../constants/todoLists'
import type { TodoList } from '../types/todo'
import { listNameExists } from '../utils/listNames'

const props = defineProps<{
  lists: TodoList[]
  selectedListId: string
  activeCount: number
  completedCount: number
  progress: number
}>()

const emit = defineEmits<{
  select: [id: string]
  create: [name: string]
  rename: [id: string, name: string]
  delete: [id: string]
}>()

const createFormOpen = ref(false)
const draftName = ref('')
const formError = ref('')
const nameInput = ref<HTMLInputElement | null>(null)
const openMenuId = ref('')
const renameTarget = ref<TodoList | null>(null)
const renameDraft = ref('')
const renameError = ref('')
const renameInput = ref<HTMLInputElement | null>(null)
const deleteTarget = ref<TodoList | null>(null)
const cancelDeleteButton = ref<HTMLButtonElement | null>(null)

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsidePointerDown)
  document.addEventListener('keydown', handleGlobalKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsidePointerDown)
  document.removeEventListener('keydown', handleGlobalKeydown)
})

function handleOutsidePointerDown(event: PointerEvent) {
  const target = event.target
  if (!(target instanceof Element)) return

  const entry = target.closest<HTMLElement>('.sidebar-list-entry')
  if (entry?.dataset.listId !== openMenuId.value) openMenuId.value = ''
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') openMenuId.value = ''
}

function openCreateForm() {
  createFormOpen.value = true
  formError.value = ''
  nextTick(() => nameInput.value?.focus())
}

function closeCreateForm() {
  createFormOpen.value = false
  draftName.value = ''
  formError.value = ''
}

function submitList() {
  const name = draftName.value.trim()
  if (!name) {
    formError.value = 'Введите название списка.'
    return
  }

  if (listNameExists(props.lists, name)) {
    formError.value = 'Список с таким названием уже есть.'
    return
  }

  emit('create', name)
  closeCreateForm()
}

function selectList(id: string) {
  openMenuId.value = ''
  emit('select', id)
}

function toggleListMenu(id: string) {
  openMenuId.value = openMenuId.value === id ? '' : id
}

function startRename(list: TodoList) {
  openMenuId.value = ''
  renameTarget.value = list
  renameDraft.value = list.name
  renameError.value = ''
  nextTick(() => renameInput.value?.focus())
}

function closeRename() {
  renameTarget.value = null
  renameDraft.value = ''
  renameError.value = ''
}

function submitRename() {
  const target = renameTarget.value
  const name = renameDraft.value.trim()
  if (!target) return

  if (!name) {
    renameError.value = 'Введите название списка.'
    return
  }

  if (listNameExists(props.lists, name, target.id)) {
    renameError.value = 'Список с таким названием уже есть.'
    return
  }

  emit('rename', target.id, name)
  closeRename()
}

function requestDelete(list: TodoList) {
  openMenuId.value = ''
  deleteTarget.value = list
  nextTick(() => cancelDeleteButton.value?.focus())
}

function cancelDelete() {
  deleteTarget.value = null
}

function confirmDelete() {
  const target = deleteTarget.value
  if (!target) return

  emit('delete', target.id)
  deleteTarget.value = null
}
</script>

<template>
  <aside class="sidebar" aria-label="Списки и прогресс">
    <div class="sidebar-heading-row">
      <h2 id="lists-heading" class="sidebar-heading">Список задач</h2>
      <button
        class="list-create-toggle"
        type="button"
        :aria-expanded="createFormOpen"
        aria-label="Создать новый список"
        title="Создать список"
        @click="createFormOpen ? closeCreateForm() : openCreateForm()"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
          <path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        </svg>
      </button>
    </div>

    <form v-if="createFormOpen" class="sidebar-create-form" @submit.prevent="submitList">
      <label class="sr-only" for="new-list-name">Название нового списка</label>
      <input
        id="new-list-name"
        ref="nameInput"
        v-model="draftName"
        class="sidebar-create-input"
        type="text"
        maxlength="40"
        placeholder="Название списка"
        autocomplete="off"
        :aria-invalid="Boolean(formError)"
        :aria-describedby="formError ? 'new-list-feedback' : undefined"
        @keydown.esc.prevent="closeCreateForm"
      />
      <p v-if="formError" id="new-list-feedback" class="sidebar-create-error" role="alert">
        {{ formError }}
      </p>
      <div class="sidebar-create-actions">
        <button class="sidebar-create-save" type="submit">Создать</button>
        <button class="sidebar-create-cancel" type="button" @click="closeCreateForm">Отмена</button>
      </div>
    </form>

    <nav class="list-nav" aria-labelledby="lists-heading">
      <div
        v-for="list in lists"
        :key="list.id"
        class="sidebar-list-entry"
        :class="{ 'sidebar-list-entry-current': selectedListId === list.id }"
        :data-list-id="list.id"
      >
        <button
          class="sidebar-link"
          type="button"
          :aria-current="selectedListId === list.id ? 'page' : undefined"
          @click="selectList(list.id)"
        >
          <svg v-if="list.id === MAIN_LIST_ID" aria-hidden="true" viewBox="0 0 16 16" fill="none">
            <path d="M5.25 4h7M5.25 8h7M5.25 12h7M2.5 4h.01M2.5 8h.01M2.5 12h.01" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
          <svg v-else aria-hidden="true" viewBox="0 0 16 16" fill="none">
            <path d="M1.75 4.5a1 1 0 0 1 1-1h3.1l1.35 1.4h6.05a1 1 0 0 1 1 1v6.6a1 1 0 0 1-1 1h-10.5a1 1 0 0 1-1-1V4.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
          </svg>
          <span class="sidebar-link-name">{{ list.name }}</span>
        </button>
        <button
          class="list-menu-toggle"
          type="button"
          :aria-expanded="openMenuId === list.id"
          aria-haspopup="menu"
          :aria-controls="`list-actions-${list.id}`"
          :aria-label="`Действия для списка «${list.name}»`"
          @click.stop="toggleListMenu(list.id)"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="3" cy="8" r="1.15" />
            <circle cx="8" cy="8" r="1.15" />
            <circle cx="13" cy="8" r="1.15" />
          </svg>
        </button>
        <span class="sidebar-count">{{ list.todos.length }}</span>
        <div
          v-if="openMenuId === list.id"
          :id="`list-actions-${list.id}`"
          class="list-action-menu"
          role="menu"
          :aria-label="`Действия для списка «${list.name}»`"
        >
          <button type="button" role="menuitem" @click="startRename(list)">
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
              <path d="m10.75 2.75 2.5 2.5M3 13l2.4-.55 7.3-7.3a1.77 1.77 0 0 0-2.5-2.5l-7.3 7.3L3 13Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Переименовать
          </button>
          <button class="list-action-danger" type="button" role="menuitem" @click="requestDelete(list)">
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
              <path d="M3.25 4.5h9.5M6 4.5V3.25h4V4.5m-5.5 0 .45 8.25h6.1l.45-8.25M6.5 6.5v4m3-4v4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Удалить список
          </button>
        </div>
      </div>
    </nav>

    <section class="progress-card" aria-label="Прогресс по задачам">
      <div class="progress-heading">
        <span>Прогресс</span>
        <span class="progress-percent">{{ progress }}%</span>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        :aria-valuenow="progress"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`Выполнено ${completedCount} из ${activeCount + completedCount} задач`"
      >
        <span class="progress-fill" :style="{ width: `${progress}%` }"></span>
      </div>
      <p>{{ completedCount }} из {{ activeCount + completedCount }} задач выполнено</p>
    </section>
  </aside>

  <Teleport to="body">
    <div
      v-if="renameTarget"
      class="dialog-backdrop"
      @click.self="closeRename"
      @keydown.esc="closeRename"
    >
      <section
        class="list-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-list-title"
      >
        <h2 id="rename-list-title">Переименовать список</h2>
        <form class="list-dialog-form" @submit.prevent="submitRename">
          <label for="rename-list-input">Название списка</label>
          <input
            id="rename-list-input"
            ref="renameInput"
            v-model="renameDraft"
            class="list-dialog-input"
            type="text"
            maxlength="40"
            autocomplete="off"
            :aria-invalid="Boolean(renameError)"
            :aria-describedby="renameError ? 'rename-list-feedback' : undefined"
          />
          <p v-if="renameError" id="rename-list-feedback" class="dialog-error" role="alert">
            {{ renameError }}
          </p>
          <div class="list-dialog-actions">
            <button class="dialog-secondary" type="button" @click="closeRename">Отмена</button>
            <button class="dialog-primary" type="submit">Сохранить</button>
          </div>
        </form>
      </section>
    </div>

    <div
      v-if="deleteTarget"
      class="dialog-backdrop"
      @click.self="cancelDelete"
      @keydown.esc="cancelDelete"
    >
      <section
        class="list-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-list-title"
        aria-describedby="delete-list-description"
      >
        <h2 id="delete-list-title">Удалить список «{{ deleteTarget.name }}»?</h2>
        <p id="delete-list-description" class="dialog-description">
          Список и все задачи в нём будут удалены. Это действие нельзя отменить.
        </p>
        <div class="list-dialog-actions">
          <button
            ref="cancelDeleteButton"
            class="dialog-secondary"
            type="button"
            @click="cancelDelete"
          >
            Отмена
          </button>
          <button class="dialog-danger" type="button" @click="confirmDelete">Удалить список</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>
